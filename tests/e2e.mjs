// Prueba de punta a punta de W01 con un navegador real, como la haría una tester nueva.
//
// Arma las dos piezas como en el taller y las prueba juntas:
//   · la plataforma (este repositorio), construida con scripts/build.mjs y servida con las MISMAS cabeceras que
//     vercel.json (CSP incluida), en su propio origen;
//   · una copia limpia del repositorio de ejercicios (origami-agent-workshop), con su servidor local en otro puerto y
//     su terminal real (python comprobar.py …). El código se escribe en los archivos reales.
//
// Modos:
//   --modo publico (predeterminado) · SIMULA el despliegue: la plataforma se sirve por HTTPS en https://origami-prueba.test
//       y Chrome la trata como una dirección pública (--ip-address-space-overrides). Así se activa de verdad la regla de
//       Chrome «acceso a la red local» al leer http://127.0.0.1. El permiso se concede o se niega por CDP, como lo haría
//       la persona en el aviso del navegador. Es una simulación: no reemplaza probar el dominio real de Vercel.
//   --modo local · la plataforma en http://127.0.0.1:PUERTO (desarrollo en tu computadora; sin permiso de red local).
//
// Escenarios: A primera visita y preparación · B microdesafíos con fallos y correcciones · C visualización (ver 1) ·
// D persistencia, ventana privada, reinicio del servidor y del recorrido · E permiso de red local concedido y negado.
//
// Requiere Node 22+ (WebSocket incluido), Google Chrome o Chromium, Python 3.11+ y openssl (solo modo publico).
// Uso:  node tests/e2e.mjs [--modo publico|local] [--workshop ruta] [--capturas carpeta] [--chrome ruta] [--python python3]
//       --workshop: la carpeta del repositorio de ejercicios (predeterminado: la copia generada en
//       ../origami-agent-workshop/entregas/participante/origami-agent-workshop).
// Salida: 0 todo bien · 1 alguna comprobación falló · 2 falta Chrome, Node, Python u openssl.
import { spawn, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer as servidorTcp } from "node:net";
import { tmpdir } from "node:os";
import { inflateSync } from "node:zlib";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { crearServidor } from "../scripts/servir.mjs";

const RAIZ = dirname(dirname(fileURLToPath(import.meta.url)));
const argumento = (nombre) => { const i = process.argv.indexOf(nombre); return i > 0 ? process.argv[i + 1] : undefined; };
const MODO = argumento("--modo") || "publico";
const PYTHON = argumento("--python") || process.env.PYTHON || (process.platform === "win32" ? "python" : "python3");
const CAPTURAS = argumento("--capturas") ? resolve(argumento("--capturas")) : null;
const WORKSHOP = resolve(argumento("--workshop") || join(RAIZ, "..", "origami-agent-workshop", "entregas", "participante", "origami-agent-workshop"));
const CHROME = [argumento("--chrome"), process.env.CHROME,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser"].filter(Boolean).find((r) => existsSync(r));
const DOMINIO = "origami-prueba.test";
const REPO_URL = "https://github.com/ejemplo-tester/origami-agent-workshop";

if (!["publico", "local"].includes(MODO)) { console.error("--modo debe ser publico o local."); process.exit(2); }
if (typeof WebSocket === "undefined") { console.error("Hace falta Node 22 o más nuevo (WebSocket incluido)."); process.exit(2); }
if (!CHROME) { console.error("No encontré Chrome ni Chromium. Pasa la ruta con --chrome."); process.exit(2); }
if (!existsSync(join(WORKSHOP, "comprobar.py"))) {
  console.error("No encuentro el repositorio de ejercicios en " + WORKSHOP + ". Genéralo con python3 herramientas/generar_entregas.py o usa --workshop.");
  process.exit(2);
}

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
const TMP = mkdtempSync(join(tmpdir(), "origami-e2e-"));
const COPIA = join(TMP, "origami-agent-workshop");
const DIST = join(TMP, "dist");
if (CAPTURAS) mkdirSync(CAPTURAS, { recursive: true });
const MAPA = JSON.parse(readFileSync(join(WORKSHOP, "tests", "microdesafios.json"), "utf8"));
const LECCION = JSON.parse(readFileSync(join(RAIZ, "src", "leccion_w01.json"), "utf8"));
const CURSOS = JSON.parse(readFileSync(join(RAIZ, "src", "cursos.json"), "utf8"));
const taller = CURSOS.cursos.find(c => c.id === "workshop-01");
const catalogo = CURSOS.cursos.filter(c=>c.estado==="disponible");

let fallas = 0;
let paso = 0;
const procesos = new Set();
function ok(texto) { console.log("  ✓ " + texto); }
function mal(texto) { fallas += 1; console.log("  ✗ " + texto); }
function comprobar(condicion, texto, detalle = "") { condicion ? ok(texto) : mal(texto + (detalle ? " · " + detalle : "")); }
function titulo(texto) { paso += 1; console.log("\n" + paso + ". " + texto); }

async function puertoLibre() {
  return new Promise((listo) => { const s = servidorTcp(); s.listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => listo(p)); }); });
}

// --- 1. La plataforma: build real y servidor estático con las cabeceras de vercel.json ---------------------------------
const PUERTO_WEB = await puertoLibre();
const PLATAFORMA = MODO === "publico" ? "https://" + DOMINIO + ":" + PUERTO_WEB : "http://127.0.0.1:" + PUERTO_WEB;
const build = spawnSync(process.execPath, [join(RAIZ, "scripts", "build.mjs")], {
  encoding: "utf8", env: { ...process.env, ORIGAMI_REPO_URL: REPO_URL, ORIGAMI_DIST: DIST, VERCEL: "" } });
if (build.status !== 0) { console.error("El build falló:\n" + build.stdout + build.stderr); process.exit(2); }
let tls = null;
if (MODO === "publico") {
  const cert = join(TMP, "cert.pem");
  const clave = join(TMP, "clave.pem");
  const r = spawnSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "1", "-subj", "/CN=" + DOMINIO,
    "-keyout", clave, "-out", cert], { encoding: "utf8" });
  if (r.status !== 0) { console.error("No pude crear el certificado de prueba con openssl:\n" + r.stderr); process.exit(2); }
  tls = { cert: readFileSync(cert), key: readFileSync(clave) };
}
const web = crearServidor({ dir: DIST, https: tls });
await new Promise((listo) => web.listen(PUERTO_WEB, "127.0.0.1", listo));

// --- 2. El repositorio de ejercicios, como lo clona la tester, con plataforma.json completado por quien facilita ----
cpSync(WORKSHOP, COPIA, { recursive: true, filter: (r) => !/[\\/](\.origami|\.respaldos|__pycache__|\.env)$/.test(r) });
writeFileSync(join(COPIA, "plataforma.json"), JSON.stringify({ plataforma_url: PLATAFORMA, origenes_permitidos: [] }, null, 2) + "\n");
const entornoPython = { ...process.env, PYTHONIOENCODING: "utf-8", NO_COLOR: "1" };
delete entornoPython.API_KEY;
delete entornoPython.MODEL_ID;
function cli(...argumentos) {
  const r = spawnSync(PYTHON, ["comprobar.py", ...argumentos], { cwd: COPIA, encoding: "utf8", env: entornoPython, timeout: 120000 });
  return { codigo: r.status, salida: (r.stdout || "") + (r.stderr || "") };
}
function lineasDe(ruta) { return readFileSync(ruta, "utf8").split("\n"); }
function limitesRegion(lineas, funcion) {
  const def = lineas.findIndex((l) => l.trimStart().startsWith("def " + funcion + "("));
  const inicio = lineas.findIndex((l, i) => i > def && l.includes(">>> TODO W01"));
  const fin = lineas.findIndex((l, i) => i > inicio && l.includes("<<< TODO W01"));
  if (def < 0 || inicio < 0 || fin < 0) throw new Error("No encuentro la región de " + funcion);
  return { inicio, fin, sangria: lineas[inicio].match(/^\s*/)[0] };
}
function retoDe(clave) { return clave.startsWith("extra-") ? MAPA.extras[clave.slice(6)] : MAPA.retos[clave]; }
function ponerRegion(clave, cuerpo) {
  const reto = retoDe(clave);
  const ruta = join(COPIA, reto.archivo);
  const lineas = lineasDe(ruta);
  const { inicio, fin, sangria } = limitesRegion(lineas, reto.funcion);
  lineas.splice(inicio + 1, fin - inicio - 1, ...cuerpo.map((l) => (l ? sangria + l : l)));
  writeFileSync(ruta, lineas.join("\n"));
}
// La solución de W01: checkpoints.dat en el repositorio de la alumna (zlib + base64), checkpoints/ en el de facilitación.
function textoCheckpoint(archivo, etapa = "w01") {
  const paquete = join(COPIA, "checkpoints.dat");
  if (!existsSync(paquete)) return readFileSync(join(COPIA, "checkpoints", etapa, archivo), "utf8");
  const cuerpo = readFileSync(paquete, "utf8").split("\n").filter((l) => l.trim() && !l.startsWith("#")).join("");
  return JSON.parse(inflateSync(Buffer.from(cuerpo, "base64")).toString("utf8"))[etapa][archivo];
}
function solucion(clave) {
  const reto = retoDe(clave);
  const lineas = textoCheckpoint(reto.archivo, clave.startsWith("extra-") ? "extra" : "w01").split("\n");
  const { inicio, fin, sangria } = limitesRegion(lineas, reto.funcion);
  return lineas.slice(inicio + 1, fin).map((l) => (l.startsWith(sangria) ? l.slice(sangria.length) : l));
}

const PUERTO_LOCAL = await puertoLibre();
// La primera búsqueda también debe apuntar al servidor temporal, aunque W01 ya esté abierto en 8765.
const archivoConfig = join(DIST, "config.json");
const configPrueba = JSON.parse(readFileSync(archivoConfig, "utf8"));
configPrueba.puerto_predeterminado = PUERTO_LOCAL;
writeFileSync(archivoConfig, JSON.stringify(configPrueba));
const SERVIDOR = "http://127.0.0.1:" + PUERTO_LOCAL;
let servidor = null;
async function iniciarServidor() {
  const proceso = spawn(PYTHON, ["-u", "visualizer/server.py", "--puerto", String(PUERTO_LOCAL)], { cwd: COPIA, env: entornoPython });
  procesos.add(proceso);
  const datos = await new Promise((listo, falla) => {
    let texto = "";
    const tope = setTimeout(() => falla(new Error("El servidor local no imprimió el enlace:\n" + texto)), 15000);
    proceso.stdout.on("data", (d) => {
      texto += d;
      const m = texto.match(/(\S+#conectar=(\d+)-([0-9a-f]{32}))/);
      if (m && texto.includes("Ctrl+C")) { clearTimeout(tope); listo({ enlace: m[1], codigo: m[2] + "-" + m[3], token: m[3], texto }); }
    });
  });
  servidor = { proceso, ...datos };
  return servidor;
}
async function detenerServidor() {
  if (!servidor) return;
  const fin = new Promise((listo) => servidor.proceso.once("close", listo));
  servidor.proceso.kill();
  await fin;
  procesos.delete(servidor.proceso);
  servidor = null;
}

// --- 3. Chrome por CDP (sesiones planas: una conexión, varias páginas y contextos) ---------------------------------------
const PUERTO_CDP = await puertoLibre();
const banderas = ["--headless=new", "--remote-debugging-port=" + PUERTO_CDP, "--user-data-dir=" + join(TMP, "perfil"),
  "--no-first-run", "--no-default-browser-check", "--use-mock-keychain", "--window-size=1440,900"];
if (MODO === "publico") {
  banderas.push("--host-resolver-rules=MAP " + DOMINIO + " 127.0.0.1", "--ignore-certificate-errors",
    "--ip-address-space-overrides=127.0.0.1:" + PUERTO_WEB + "=public,[::1]:" + PUERTO_WEB + "=public");
}
const chrome = spawn(CHROME, [...banderas, "about:blank"], { stdio: "ignore" });
procesos.add(chrome);
let urlWs;
for (let i = 0; i < 75 && !urlWs; i++) {
  try {
    const r = await fetch("http://127.0.0.1:" + PUERTO_CDP + "/json/version");
    if (r.ok) urlWs = (await r.json()).webSocketDebuggerUrl;
  } catch { /* todavía arranca */ }
  if (!urlWs) await dormir(200);
}
if (!urlWs) { console.error("Chrome no respondió."); terminar(2); }
const ws = new WebSocket(urlWs);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let idCdp = 0;
const pendientes = new Map();
const sesiones = new Map();
ws.addEventListener("message", (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pendientes.has(d.id)) {
    const { listo, falla } = pendientes.get(d.id);
    pendientes.delete(d.id);
    d.error ? falla(new Error(JSON.stringify(d.error))) : listo(d.result);
  } else if (d.sessionId && sesiones.has(d.sessionId)) {
    sesiones.get(d.sessionId).evento(d.method, d.params);
  }
});
const cdp = (method, params = {}, sessionId) => new Promise((listo, falla) => {
  const id = ++idCdp;
  pendientes.set(id, { listo, falla });
  ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
});

class Pagina {
  constructor(sessionId, nombre) {
    this.sessionId = sessionId;
    this.nombre = nombre;
    this.errores = [];
    this.peticiones = [];
    this.fallidas = [];
    sesiones.set(sessionId, this);
  }
  evento(metodo, p) {
    if (metodo === "Runtime.exceptionThrown") this.errores.push("excepción: " + (p.exceptionDetails.exception?.description || p.exceptionDetails.text));
    else if (metodo === "Runtime.consoleAPICalled" && ["error", "warning", "assert"].includes(p.type)) this.errores.push(p.type + ": " + p.args.map((a) => a.value ?? a.description).join(" "));
    else if (metodo === "Log.entryAdded" && ["error", "warning"].includes(p.entry.level)) this.errores.push(p.entry.source + ": " + p.entry.text + (p.entry.url ? " · " + p.entry.url : ""));
    else if (metodo === "Network.requestWillBeSent") this.peticiones.push({ id: p.requestId, metodo: p.request.method, url: p.request.url });
    else if (metodo === "Network.loadingFailed") this.fallidas.push({ id: p.requestId, error: p.errorText, cors: p.corsErrorStatus?.corsError || "" });
  }
  cdp(metodo, params) { return cdp(metodo, params, this.sessionId); }
  async js(expresion) {
    const r = await this.cdp("Runtime.evaluate", { expression: expresion, awaitPromise: true, returnByValue: true, userGesture: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + " · " + expresion.slice(0, 100));
    return r.result.value;
  }
  async esperar(expresion, descripcion, limite = 10000) {
    const fin = Date.now() + limite;
    let ultimo;
    while (Date.now() < fin) {
      try { ultimo = await this.js(expresion); } catch (e) { ultimo = e.message; }
      if (ultimo === true) { ok(descripcion); return true; }
      await dormir(150);
    }
    mal(descripcion + " (no ocurrió en " + limite / 1000 + " s)");
    return false;
  }
  // Carga completa, como al abrir el enlace en una pestaña nueva (no solo un cambio de #).
  async abrir(url) {
    await this.cdp("Page.navigate", { url: "about:blank" });
    await dormir(100);
    await this.cdp("Page.navigate", { url });
    const fin = Date.now() + 10000;
    while (Date.now() < fin) {
      try { if (await this.js("document.readyState === 'complete' && !!document.querySelector('#contenido h1')")) return; } catch { /* navegando */ }
      await dormir(150);
    }
  }
  async ir(ruta) {
    await this.js("location.hash = " + JSON.stringify(ruta) + "; window.scrollTo(0, 0); true");
    await dormir(400);
  }
  async pulsar(selector, texto) {
    const hecho = await this.js(`(() => {
      const b = [...document.querySelectorAll(${JSON.stringify(selector)})].find((e) => e.innerText.includes(${JSON.stringify(texto)}));
      if (!b) return false;
      b.scrollIntoView({ block: "center" });
      b.click();
      return true;
    })()`);
    comprobar(hecho, "Pulsé «" + texto + "»");
    await dormir(250);
  }
  async escribir(selector, texto) {
    await this.js(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); e.focus(); e.value = ""; return true; })()`);
    await this.cdp("Input.insertText", { text: texto });
  }
  async tecla(key, code, keyCode) {
    for (const type of ["keyDown", "keyUp"]) await this.cdp("Input.dispatchKeyEvent", { type, key, code, windowsVirtualKeyCode: keyCode });
    await dormir(150);
  }
  async tamano(ancho, alto, movil = false) {
    await this.cdp("Emulation.setDeviceMetricsOverride", { width: ancho, height: alto, deviceScaleFactor: 1, mobile: movil });
  }
}

async function nuevaPagina(nombre, contexto) {
  const { targetId } = await cdp("Target.createTarget", { url: "about:blank", ...(contexto ? { browserContextId: contexto } : {}) });
  const { sessionId } = await cdp("Target.attachToTarget", { targetId, flatten: true });
  const pagina = new Pagina(sessionId, nombre);
  pagina.targetId = targetId;
  for (const m of ["Page.enable", "Runtime.enable", "Log.enable", "Network.enable"]) await pagina.cdp(m);
  await pagina.tamano(1440, 900);
  return pagina;
}

// El permiso «acceso a la red local» de Chrome para 127.0.0.1 («loopback-network», Chrome 145+). Se fija por CDP,
// como si la persona respondiera el aviso del navegador.
let nombrePermiso = null;
async function permisoRedLocal(estado, contexto) {
  for (const nombre of ["loopback-network", "local-network-access"]) {
    try {
      await cdp("Browser.setPermission", { permission: { name: nombre }, setting: estado, origin: PLATAFORMA, ...(contexto ? { browserContextId: contexto } : {}) });
      nombrePermiso = nombre;
      return nombre;
    } catch { /* esta versión de Chrome no lo conoce con ese nombre */ }
  }
  return null;
}

let numCaptura = 0;
async function captura(pagina, nombre) {
  if (!CAPTURAS) return;
  numCaptura += 1;
  const { data } = await pagina.cdp("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(CAPTURAS, String(numCaptura).padStart(2, "0") + " - " + nombre + ".png"), Buffer.from(data, "base64"));
}
const contiene = (texto) => "document.querySelector('#contenido').innerText.includes(" + JSON.stringify(texto) + ")";
const conexion = (texto) => "document.querySelector('#estado-conexion').innerText.includes(" + JSON.stringify(texto) + ")";

function terminar(codigo) {
  for (const p of procesos) { try { p.kill(); } catch { /* ya terminó */ } }
  try { ws.close(); } catch { /* sin conexión */ }
  try { web.close(); } catch { /* cerrado */ }
  setTimeout(() => { rmSync(TMP, { recursive: true, force: true }); process.exit(codigo); }, 600);
}

console.log("ORIGAMI · prueba de punta a punta de W01 · modo " + MODO + (MODO === "publico" ? " (SIMULACIÓN del despliegue HTTPS)" : ""));
console.log("  plataforma: " + PLATAFORMA + " · servidor local de la tester: " + SERVIDOR);
console.log("  repositorio de ejercicios: " + WORKSHOP);
const pag = await nuevaPagina("principal");

try {
  // ==============================================================================================================
  titulo("A · Primera visita: la portada, después «Prepara tu entorno», sin darse por conectada");
  if (MODO === "publico") {
    const nombre = await permisoRedLocal("granted");
    comprobar(Boolean(nombre), "Permiso de red local concedido para la plataforma (como al aceptar el aviso)", "nombre: " + nombre);
  }
  await pag.abrir(PLATAFORMA + "/");
  await pag.esperar("location.hash === '#/' && !!document.querySelector('.portada-hero h1')", "Una visita nueva llega a la portada, antes de cualquier curso");
  await pag.esperar("getComputedStyle(document.getElementById('lateral')).display === 'none' && getComputedStyle(document.getElementById('estado-conexion')).display === 'none'",
    "La portada no muestra la barra del curso ni el estado de la conexión");
  await pag.esperar("!document.querySelector('.portada .ide') && !document.querySelector('.portada-metricas') && !document.querySelector('.curso-etapas')",
    "La portada no mezcla el contenido de un curso: sin editor, cifras ni etapas");
  await pag.esperar("document.documentElement.scrollWidth <= document.documentElement.clientWidth",
    "La portada no se desborda hacia los lados");
  await pag.esperar("document.getElementById('error-conexion').hidden", "La portada no muestra el aviso «Sin conexión»: todavía no hay nada que conectar");
  await pag.esperar("document.querySelectorAll('.formacion .pin').length === " + (CURSOS.portada.cursos.recorrido.length+1) +
    " && document.querySelectorAll('.formacion .pin.open').length === " + catalogo.length,
    "El mapa incluye la ruta y distingue las ofertas disponibles");
  await pag.esperar("document.querySelector('.formacion .detail a').hash === '#/cursos/python-foundations' && document.querySelector('.formacion .detail img').naturalWidth > 0",
    "La ficha inicial muestra su portada y enlaza a Foundations I");
  await pag.esperar("document.querySelectorAll('.pasos-como .paso-como').length === " + CURSOS.portada.como.pasos.length +
    " && document.querySelector('#muestra-metodo').innerText.includes('comprobar.py 1.1')",
    "Cómo funciona muestra la práctica de Python y su comando");
  await pag.esperar("document.querySelector('.hero-centro a').hash === '#/cursos/python-foundations' && document.querySelectorAll('.hero-cisne a').length === 1",
    "El hero tiene una sola acción principal, empezar desde cero con Python Foundations I");
  await pag.esperar("document.querySelector('.rotulo-origami')?.naturalWidth > 0 && document.querySelector('.mezcla-cisne input').value === '100'",
    "La entrada muestra el nombre de Origami y termina con el cisne plegado", 4000);
  await pag.esperar(`(() => {
    const rect = selector => document.querySelector(selector).getBoundingClientRect();
    const portada = rect('.hero-cisne');
    const centro = portada.left + portada.width / 2;
    return ['.rotulo-origami', '.pieza-cisne', '.mezcla-cisne', '.hero-centro h1', '.hero-centro a'].every(selector => {
      const r = rect(selector);
      return Math.abs(r.left + r.width / 2 - centro) < 2;
    }) && rect('.pieza-cisne').bottom < rect('.hero-centro h1').top;
  })()`, "El nombre, el cisne, los controles y el título comparten el centro sin tapar el texto");
  await pag.esperar("(() => { const c = document.querySelector('.pieza-cisne canvas'); if (!c || !c.getAttribute('aria-label')) return false;" +
    " const r = c.getBoundingClientRect(), h = c.parentElement.getBoundingClientRect(); return Math.abs(r.width-h.width)<1 && Math.abs(r.height-h.height)<1 && c.width >= r.width;" +
    " })()", "El cisne ocupa su espacio y tiene descripción accesible");
  const pintado = selector => "(() => { const c = document.querySelector("+JSON.stringify(selector)+"); const d = c.getContext('2d').getImageData(0,0,c.width,c.height).data;" +
    " for(let i=3;i<d.length;i+=16)if(d[i]>0)return true;return false;})()";
  await pag.esperar(pintado(".pieza-cisne canvas"), "Se dibuja el cisne en el hero");
  await pag.esperar(pintado(".formacion canvas"), "El relieve se dibuja solo en el mapa");
  await pag.esperar("document.querySelector('#muestra-metodo samp').textContent === " + JSON.stringify("✓ " + CURSOS.portada.como.pasos[1].salida_ok), "La demostración muestra la salida de Python Foundations");
  // Las transiciones entre secciones (D-149): el título del hero entra palabra por palabra sin que cambie su texto, y lo
  // que está más abajo espera a entrar en pantalla.
  const tituloHero = CURSOS.portada.titulo + " " + CURSOS.portada.titulo_tenue;
  await pag.esperar("document.querySelector('.portada').classList.contains('rv-activo') && document.querySelectorAll('.hero-centro h1 .rv-palabra').length === " +
    tituloHero.split(" ").length + " && document.querySelector('.hero-centro h1').textContent === " + JSON.stringify(tituloHero),
    "El título del hero entra palabra por palabra y su texto queda idéntico");
  await pag.esperar("document.querySelector('.hero-centro h1').classList.contains('rv-fin') && getComputedStyle(document.querySelector('.hero-centro .acceso-fila')).opacity === '1'",
    "Terminada la entrada, el título, el subtítulo y los botones del hero se ven completos", 4000);
  comprobar(await pag.js("[...document.querySelectorAll('.paso-como')].every((p) => !p.classList.contains('rv-visible') && getComputedStyle(p).opacity === '0')"),
    "Lo que está más abajo («Cómo funciona») espera a entrar en pantalla");
  const contarCuadros = (ms) => "new Promise((fin) => { const o = window.requestAnimationFrame; let n = 0; window.requestAnimationFrame = (f) => { n++; return o(f); };" +
    " setTimeout(() => { window.requestAnimationFrame = o; fin(n); }, " + ms + "); })";
  await pag.pulsar(".mezcla-cisne button","Código");
  await pag.esperar("document.querySelector('.mezcla-cisne input').value === '0'", "El cisne se convierte en caracteres");
  await pag.pulsar(".mezcla-cisne button","Papel");
  await pag.esperar("document.querySelector('.mezcla-cisne input').value === '100'", "El papel queda completo");
  const punto = await pag.js(`(() => {
    const c = document.querySelector('.pieza-cisne canvas').getBoundingClientRect();
    return { x: c.left + c.width / 2, y: c.top + c.height / 2 };
  })()`);
  for (const type of ["mousePressed", "mouseReleased"]) {
    await pag.cdp("Input.dispatchMouseEvent", { type, ...punto, button:"left", clickCount:1 });
  }
  comprobar((await pag.js(contarCuadros(500))) > 3, "Al tocar el cisne se anima de nuevo");
  await pag.esperar("document.querySelector('.mezcla-cisne input').value === '0'", "El toque despliega el papel");
  await pag.js("document.querySelector('.mezcla-cisne input').focus(); true");
  for (const [key, code, num, valor] of [["ArrowRight","ArrowRight",39,"1"], ["End","End",35,"100"]]) {
    await pag.tecla(key, code, num);
    await pag.esperar("document.querySelector('.mezcla-cisne input').value === " + JSON.stringify(valor),
      "El teclado ajusta el plegado con " + key);
  }
  await captura(pag,"Cisne");
  await pag.tamano(320, 568, true);
  await pag.abrir(PLATAFORMA + "/");
  await pag.esperar(`(() => {
    const fila = document.querySelector('.hero-centro .acceso-fila');
    const rect = fila.getBoundingClientRect();
    return window.scrollY === 0 && rect.bottom <= window.innerHeight && getComputedStyle(fila).opacity === '1'
      && document.documentElement.scrollWidth <= document.documentElement.clientWidth;
  })()`, "En 320 × 568 se puede empezar sin desplazar la portada");
  await pag.tamano(1440, 900);
  await pag.cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await pag.abrir(PLATAFORMA + "/");
  await dormir(500);
  comprobar((await pag.js(contarCuadros(700))) === 0, "Con «menos movimiento» en el sistema, el cisne queda quieto");
  comprobar(await pag.js("!document.querySelector('.rv-activo') && !document.querySelector('.rv-palabra') && getComputedStyle(document.querySelector('.escena-cisne')).animationName === 'none'" +
    " && [...document.querySelectorAll('.paso-como, .formacion .detail')].every((e) => getComputedStyle(e).opacity === '1')"),
    "…y nada se oculta ni entra animado: las secciones se ven quietas desde el principio");
  await pag.esperar(pintado(".pieza-cisne canvas"),"Se dibuja aunque el movimiento esté reducido");
  await pag.esperar("getComputedStyle(document.querySelector('.formacion .beam')).display==='none'","Sin pulsos en el mapa");
  await pag.cdp("Emulation.setEmulatedMedia", { features: [] });
  await pag.abrir(PLATAFORMA + "/");
  await pag.pulsar("#nav-portada button", "Cursos");
  await pag.esperar("document.activeElement && document.activeElement.id === 'titulo-cursos' && window.scrollY > 0", "«Ver los cursos» baja al catálogo");
  await pag.esperar("document.getElementById('titulo-cursos').classList.contains('rv-fin') && document.getElementById('titulo-cursos').textContent === " + JSON.stringify(CURSOS.portada.cursos.titulo),
    "La cabecera del mapa conserva el texto durante la transición",4000);
  await pag.pulsar(".terrain-foot .icon","");
  await pag.esperar("getComputedStyle(document.querySelector('.formacion .beam')).animationPlayState==='paused'","El mapa se puede pausar");
  await pag.pulsar(".terrain-foot .icon","");
  await pag.esperar("getComputedStyle(document.querySelector('.formacion .beam')).animationPlayState==='running'","Los pulsos se reanudan");
  for (const curso of catalogo) {
    const selector = ".formacion .pin[data-curso='" + curso.id + "']";
    const seleccionado = await pag.js("document.querySelector(" + JSON.stringify(selector) + ").getAttribute('aria-pressed') === 'true'");
    if (!seleccionado) await pag.pulsar(selector, "");
    await pag.esperar("document.querySelector('.formacion .detail a')?.hash === '#/cursos/" + curso.id + "'", "Acceso al curso " + curso.titulo);
  }
  if (await pag.js("CSS.supports('animation-timeline: view()')")) {
    comprobar(Number(await pag.js("getComputedStyle(document.querySelector('.escena-cisne')).opacity")) < 0.2,
      "El cisne se desvanece al pasar del hero al mapa");
  }
  await captura(pag, "A · Portada");
  await pag.pulsar(".paso-como","Teoría");
  await pag.esperar("document.querySelector('#muestra-metodo').innerText.includes('Hola')", "Ejemplo de teoría");
  await pag.pulsar(".paso-como","Preguntas de repaso");
  await pag.pulsar("#muestra-metodo summary","Ver respuesta");
  await pag.esperar("document.querySelector('#muestra-metodo details').open", "Se revela la explicación");
  await pag.pulsar(".paso-como","Práctica");
  await pag.esperar("document.querySelector('#muestra-metodo samp').innerText.includes('superado')", "Se recupera el ejemplo de práctica");

  titulo("A · La página del curso, en su propia dirección");
  await pag.pulsar(".formacion .extras a", "Workshop");
  await pag.esperar("location.hash === '#/cursos/" + taller.id + "' && document.querySelector('#contenido h1').innerText === " + JSON.stringify(taller.titulo) +
    " && document.title.startsWith(" + JSON.stringify(taller.titulo) + ") && window.scrollY === 0",
    "La tarjeta abre la página del curso arriba de todo, con su título en la pestaña");
  await pag.esperar("getComputedStyle(document.getElementById('lateral')).display === 'none' && document.getElementById('error-conexion').hidden",
    "La página del curso todavía no muestra la barra del curso ni el aviso «Sin conexión»");
  await pag.esperar("document.querySelector('.pagina-curso').classList.contains('rv-activo') && document.querySelector('.pagina-curso .portada-hero h1').classList.contains('rv-fin')" +
    " && document.querySelector('.pagina-curso .pf-portada')?.naturalWidth > 0 && getComputedStyle(document.querySelector('.pagina-curso .ide')).opacity === '1'", "La página del curso entra con las mismas transiciones", 4000);
  await dormir(300);
  comprobar(!(await pag.js("!!document.querySelector('.pieza-cisne canvas, .formacion .terrain')")) && (await pag.js(contarCuadros(700))) === 0,
    "Fuera de la portada no queda el relieve ni su animación");
  await pag.esperar("[...document.querySelectorAll('#nav-portada a')].some((a) => a.getAttribute('href') === '#/' && a.innerText.includes(" + JSON.stringify(CURSOS.portada.pagina_curso.volver) + "))",
    "El menú ofrece «" + CURSOS.portada.pagina_curso.volver + "»");
  await pag.esperar("document.querySelectorAll('.ruta-agente a').length === 4 && !document.querySelector('.recurso-taller[open]')", "El recorrido aparece antes del material técnico plegado");
  await captura(pag, "Workshop - Inicio");
  await pag.pulsar(".ver-ruta", "Ver recorrido");
  await pag.esperar("document.activeElement.id === 'titulo-etapas'", "El acceso al recorrido lleva al título");
  await dormir(900);
  await captura(pag, "Workshop - Recorrido");
  await pag.pulsar(".recurso-taller summary", "Proyecto y código");
  await pag.esperar("document.querySelector('.ide').getBoundingClientRect().height > 0", "Se despliega el proyecto");
  await pag.esperar("(() => { const v = document.querySelector('.pagina-curso .ide'); return !!v && v.getAttribute('aria-label').length > 40" +
    " && document.querySelector('.ide-editor .codigo').innerText.includes('raise NotImplementedError')" +
    " && !document.querySelector('.ide-editor .codigo').innerText.includes('payload = {'); })()",
    "La página del curso muestra su repositorio: provider.py con la región sin resolver, nunca la solución");
  await pag.esperar("document.documentElement.scrollWidth <= document.documentElement.clientWidth",
    "La página del curso no se desborda hacia los lados");
  await pag.esperar("(() => { const b = document.querySelector('.portada-hero .boton-principal'); return b.getAttribute('href') === '#/preparar' && b.innerText.includes('Empezar'); })()",
    "Sin recorrido previo ofrece «Empezar», que lleva a «Prepara tu entorno»");
  {
    const ide = taller.ide;
    const reales = lineasDe(join(WORKSHOP, ide.archivo)).slice(ide.inicio - 1, ide.inicio - 1 + ide.codigo.length);
    comprobar(JSON.stringify(reales) === JSON.stringify(ide.codigo),
      "El editor de la página del curso copia " + ide.archivo + " sin resolver (líneas " + ide.inicio + "–" + (ide.inicio + ide.codigo.length - 1) + ")");
    const raiz = new Set(readdirSync(WORKSHOP, { withFileTypes: true }).map((e) => e.name + (e.isDirectory() ? "/" : "")));
    const faltanArchivos = ide.archivos.filter((a) => !raiz.has(a));
    comprobar(faltanArchivos.length === 0, "El árbol de archivos lista archivos que existen en el repositorio", faltanArchivos.join(", "));
    const marcas = lineasDe(join(WORKSHOP, ide.archivo)).filter((l) => l.includes(">>> TODO W01")).length;
    comprobar(String(marcas) === ide.marcas[ide.archivo], "La insignia de " + ide.archivo + " cuenta sus regiones de W01 (" + marcas + ")");
    // La salida de la terminal, en una copia aparte sin empezar: no toca el recorrido que sigue la página.
    const aparte = join(TMP, "portada-sin-empezar");
    cpSync(WORKSHOP, aparte, { recursive: true, filter: (o) => !/[\\/]\.origami($|[\\/])/.test(o) });
    const sinEmpezar = spawnSync(PYTHON, ["comprobar.py", "1.1"], { cwd: aparte, encoding: "utf8", env: entornoPython, timeout: 120000 });
    const lineasReales = ((sinEmpezar.stdout || "") + (sinEmpezar.stderr || "")).split("\n");
    const faltanLineas = ide.salida.filter((l) => !lineasReales.includes(l));
    comprobar(sinEmpezar.status === 4 && faltanLineas.length === 0, "La terminal de la página del curso copia la salida real de comprobar.py 1.1 sin empezar (→ 4)", faltanLineas.join(" | "));
  }
  await pag.pulsar(".recurso-taller summary", "Programa completo");
  await pag.esperar("document.querySelectorAll('.curso-etapas .etapa-fila').length === " + taller.etapas.length + " && document.querySelectorAll('.curso-etapas .pieza-fila').length === 3",
    "La tabla del curso muestra sus etapas y los 3 microdesafíos de W01");
  await pag.esperar("document.querySelectorAll('.portada-metricas li').length === " + taller.metricas.length +
    " && [...document.querySelectorAll('.metrica-valor')].map((e) => e.textContent).join(' ') === '0 3 " + taller.etapas.length + " $0'",
    "Las cifras del curso: dependencias, microdesafíos y etapas calculados de la lección y del catálogo");
  await pag.esperar(contiene(taller.pregunta) + " && document.querySelectorAll('.curso-ficha dt').length === " + taller.ficha.length,
    "«Qué vas a construir»: la pregunta del agente y la ficha del curso");
  await pag.esperar("document.querySelector('.portada-cierre .boton-principal').getAttribute('href') === '#/preparar'", "El cierre de la página del curso también lleva a «Prepara tu entorno»");
  await captura(pag, "A · Página del curso");
  await pag.pulsar(".portada-hero .boton-principal", "Empezar");
  await pag.esperar("location.hash === '#/preparar' && document.querySelector('h1').innerText === 'Prepara tu entorno'", "«Empezar» abre «Prepara tu entorno»");
  await pag.esperar("document.querySelector('.lateral .volver-cursos').getAttribute('href') === '#/'", "Dentro del curso, la barra lateral vuelve a «Todos los cursos»");
  await pag.esperar("!" + conexion("Servidor disponible"), "Sin servidor conectado, la cabecera no dice «Servidor disponible»");
  await pag.esperar("document.querySelectorAll('.pasos-preparar li').length === 7", "Los 7 pasos de preparación");
  await pag.esperar(`JSON.parse(localStorage.getItem("origami-v1") || "{}").ultima_ruta === "#/preparar"`, "localStorage guarda la última pantalla");
  await captura(pag, "A · Prepara tu entorno");

  await pag.ir("#/preparar/1");
  await pag.pulsar(".selector-sistema button", "Windows");
  await pag.esperar(contiene("py -3 --version"), "En Windows los comandos usan py -3");
  await pag.pulsar(".selector-sistema button", "macOS");
  await pag.esperar(contiene("python3 --version"), "En macOS usan python3");
  await pag.ir("#/preparar/2");
  await pag.esperar(contiene("git clone " + REPO_URL), "El paso 2 muestra el git clone con la dirección configurada en el build");
  await pag.ir("#/preparar/4");
  await pag.esperar(contiene("No hay nada que instalar") + " && !" + contiene("pip install -r"), "El paso 4 dice que no hay nada que instalar");
  await pag.ir("#/preparar/5");
  await pag.esperar(contiene("Todavía no puedo leer tu terminal"), "Sin conexión, el paso 5 no inventa un resultado");

  let r = cli("entorno");
  comprobar(r.codigo === 0, "python comprobar.py entorno → 0 (entorno listo)", r.salida.slice(-300));
  servidor = await iniciarServidor();
  comprobar(servidor.enlace.startsWith(PLATAFORMA + "/#conectar=" + PUERTO_LOCAL + "-"), "El servidor imprime el enlace a la plataforma con el código", servidor.enlace.split("#")[0]);
  comprobar(servidor.texto.includes("Solo lectura"), "El servidor anuncia que solo lee");

  await pag.ir("#/preparar/7");
  await pag.escribir("#codigo-conexion", PUERTO_LOCAL + "-" + "0".repeat(32));
  await pag.pulsar(".codigo-fila button", "Conectar");
  await pag.esperar(conexion("Error de conexión") + " && " + contiene("el código de conexión no coincide"), "Un código equivocado: «Error de conexión», el código no coincide");
  await captura(pag, "A · Código equivocado");

  await pag.abrir(servidor.enlace);
  await pag.esperar("location.hash === '#/preparar/7'", "El enlace #conectar abre el paso 7 y el código sale de la barra de direcciones");
  await pag.esperar(conexion("Servidor disponible"), "Con el enlace, la cabecera dice «Servidor disponible»");
  await pag.esperar(contiene("✓ Entorno listo") + " && " + contiene("Todo listo · empezar W01"), "Lee el diagnóstico de la terminal y ofrece empezar W01");
  await pag.esperar("!JSON.stringify(localStorage).includes('superado')", "localStorage no guarda aprobaciones");
  await captura(pag, "A · Conectada y lista");

  // ==============================================================================================================
  titulo("B · Microdesafíos: la aprobación sale solo de la terminal");
  await pag.js(`(() => { const e = JSON.parse(localStorage.getItem("origami-v1")); e.cache = { secuencia: 999, leido: new Date().toISOString(),
    retos: { "1.1": { estado: "superado", intentos: 1 }, "1.2": { estado: "superado", intentos: 1 }, "1.3": { estado: "superado", intentos: 1 } },
    entorno: { ok: true } }; localStorage.setItem("origami-v1", JSON.stringify(e)); return true; })()`);
  await pag.abrir(PLATAFORMA + "/#/w01");
  await pag.esperar(conexion("Servidor disponible") + " && document.querySelector('header').innerText.includes('0 de 3')", "Un localStorage manipulado («3 superados») no aprueba nada: manda la terminal (0 de 3)");
  await pag.esperar(contiene(LECCION.etapa.pregunta), "La introducción muestra la pregunta de la etapa");
  for (const [i, c] of LECCION.conceptos.entries()) {
    await pag.ir("#/w01/aprende/" + (i + 1));
    await pag.esperar(`document.querySelector('h1') && document.querySelector('h1').innerText.includes(${JSON.stringify(c.titulo)})`, "Aprende " + (i + 1) + " · " + c.titulo);
  }
  for (const [i, p] of (LECCION.python || []).entries()) {
    const sinMarcas = p.titulo.replace(/`/g, "");
    await pag.ir("#/python/" + (i + 1));
    await pag.esperar(`document.querySelector('h1') && document.querySelector('h1').innerText.includes(${JSON.stringify(sinMarcas)})`, "El Python de W01 · " + (i + 1) + " · " + sinMarcas);
  }
  if (LECCION.python) {
    await pag.ir("#/python/1");
    await pag.pulsar("section[aria-label='¿Ya lo sabes?'] .opciones button", LECCION.python[0].sabes.opciones[LECCION.python[0].sabes.correcta].replace(/`/g, ""));
    await pag.esperar(contiene("Lo sabes: puedes"), "«¿Ya lo sabes?» acertado ofrece saltar la parte");
  }

  await pag.ir("#/w01/1");
  await pag.esperar(contiene("La solución se habilita después de tu primer intento"), "W01.1 · antes de intentar, la solución está bloqueada");
  // Las etiquetas se ven en mayúsculas (CSS): se comparan por textContent, que no aplica text-transform.
  await pag.esperar(`(() => { const t = [...document.querySelectorAll("#contenido .etiqueta")].map((e) => e.textContent);
    return ["1 · Lee", "2 · Predice antes de escribir", "3 · Repasa el Python", "4 · Planifica", "5 · Escribe",
      "7 · Explica tu código"].every((x) => t.includes(x))
      && document.querySelector(".panel-cabecera").textContent.includes("6 · Comprueba · lo que dijo tu terminal"); })()`,
    "W01.1 · los siete pasos: lee, predice, repasa, planifica, escribe, comprueba, explica");
  await pag.esperar("document.querySelectorAll('#paso-7 textarea, .explica textarea').length >= 2",
    "W01.1 · «Explica tu código» (la decisión y el recorrido) se ve antes del primer intento");
  ponerRegion("1.1", ['payload = {"modelo": cfg["modelo"], "mensajes": messages}']);
  await pag.esperar(contiene('"mensajes": messages'), "«Tu código ahora» muestra lo que se escribió en el archivo, sin recargar", 6000);
  r = cli("1.1");
  comprobar(r.codigo === 1, "python comprobar.py 1.1 con claves en español → 1");
  await pag.esperar("!!document.querySelector('.veredicto.mal')", "El panel muestra el fallo que dio la terminal", 6000);
  await pag.esperar(contiene('no tiene "model" ni "messages"'), "Explica qué faltó, en palabras");
  await captura(pag, "B · W01.1 falla");
  await pag.pulsar(".pistas button", "Ver pista 1");
  await pag.pulsar(".pistas button", "Ver pista 2");
  await pag.pulsar(".pistas button", "Ver la solución de esta región");
  await pag.esperar("!!document.querySelector('.pista-solucion') && document.querySelector('.pista-solucion').innerText.includes('\"model\"')", "Tras un intento, la solución se ve");
  ponerRegion("1.1", [...solucion("1.1"), 'raise NotImplementedError("TODO W01: completa la parte marcada en construir_payload")']);
  r = cli("1.1");
  comprobar(r.codigo === 1, "W01.1 · código correcto con el raise debajo → 1");
  await pag.esperar(contiene("sigue en tu región (línea"), "Explica que el raise quedó debajo de tu código y en qué línea", 6000);
  ponerRegion("1.1", solucion("1.1"));
  await pag.esperar(contiene("Cambiaste tu región después de esta comprobación"), "Al cambiar el archivo, avisa que falta volver a comprobar", 6000);
  r = cli("1.1");
  comprobar(r.codigo === 0, "python comprobar.py 1.1 con la solución → 0", r.salida.slice(-300));
  comprobar(r.salida.split("\n").includes("✓ W01.1 superado."), "El comprobador de W01 confirma el primer reto");
  {
    const codigo = "import json, agent, provider\nprint(json.dumps(provider.construir_payload([agent.mensaje_sistema(), " +
      "{'role': 'user', 'content': agent.PREGUNTA_BASE}]), ensure_ascii=False))";
    const real = spawnSync(PYTHON, ["-c", codigo], { cwd: COPIA, encoding: "utf8", env: entornoPython, timeout: 60000 });
    let igual = false;
    try { igual = JSON.stringify(JSON.parse(real.stdout)) === JSON.stringify(taller.ide.payload); } catch { /* se informa abajo */ }
    comprobar(igual, "El payload de la página del curso es el que arma construir_payload() con W01.1 resuelto", (real.stderr || real.stdout || "").slice(-300));
  }
  await pag.esperar("!!document.querySelector('.celebracion')", "La página celebra W01.1 superado, sin recargar", 6000);
  await pag.esperar("!!document.querySelector('.cambio') && document.querySelector('.cambio').innerText.includes('Ahora pasa')", "Muestra qué cambió desde la comprobación anterior");
  await pag.escribir(".explica textarea", "Porque la API espera esas claves en inglés.");
  await pag.esperar(`(JSON.parse(localStorage.getItem("origami-v1")).explicaciones["1.1"] || {}).texto === "Porque la API espera esas claves en inglés."`,
    "«Explica tu código» guarda lo escrito solo en este navegador");

  await pag.ir("#/w01/2");
  await pag.pulsar("button.ruta", "Desde cero");
  ponerRegion("1.2", ["with urllib.request.urlopen(solicitud) as respuesta:", "    cuerpo = respuesta.read()"]);
  r = cli("1.2");
  comprobar(r.codigo === 1, "W01.2 · sin tiempo máximo ni tope de lectura → 1");
  await pag.esperar(contiene("sin tiempo máximo"), "Explica el tiempo máximo que falta", 6000);
  ponerRegion("1.2", ["with urllib.request.urlopen(solicitud, timeout=10) as respuesta:", "    cuerpo = respuesta.read(MAX_BYTES + 1)"]);
  r = cli("1.2");
  comprobar(r.codigo === 1, "timeout=10 escrito a mano → 1");
  await pag.esperar(contiene("Pasar a «Con huecos»"), "Tras dos fallos seguidos sugiere «Con huecos»", 6000);
  await pag.pulsar("button.boton-enlace", "Pasar a «Con huecos»");
  await pag.esperar("document.querySelector('.ruta-contenido').innerText.includes('___')", "«Con huecos» muestra la plantilla");
  await pag.esperar(`JSON.parse(localStorage.getItem("origami-v1")).rutas["1.2"] === "huecos"`, "localStorage guarda la ruta elegida");
  ponerRegion("1.2", solucion("1.2"));
  r = cli("1.2");
  comprobar(r.codigo === 0, "python comprobar.py 1.2 con la solución → 0", r.salida.slice(-300));
  await pag.esperar("!!document.querySelector('.celebracion')", "La página celebra W01.2 superado", 6000);

  await pag.ir("#/w01/3");
  ponerRegion("1.3", ['opcion = respuesta["choices"][0]',
    'return {"message": opcion["message"], "finish_reason": opcion["finish_reason"], "usage": respuesta["usage"]}']);
  r = cli("1.3");
  comprobar(r.codigo === 1, "W01.3 · respuesta[\"usage\"] sin .get → 1");
  await pag.esperar("!!document.querySelector('.error-linea')", "La línea que falló queda marcada en «Tu código ahora»", 6000);
  ponerRegion("1.3", solucion("1.3"));
  r = cli("1.3");
  comprobar(r.codigo === 0, "python comprobar.py 1.3 con la solución → 0", r.salida.slice(-300));
  await pag.esperar("!!document.querySelector('.celebracion')", "La página celebra W01.3 superado", 6000);
  await pag.esperar("document.querySelector('header').innerText.includes('3 de 3')", "La cabecera marca 3 de 3");
  await captura(pag, "B · W01.3 superado");

  // ==============================================================================================================
  titulo("C · Observa al agente: eventos reales de python comprobar.py ver 1");
  await pag.ir("#/w01/ver");
  await pag.esperar("!!document.querySelector('.estado-corrida.vacia')", "Sin corridas, la página lo dice (no inventa una)");
  const ver = spawn(PYTHON, ["comprobar.py", "ver", "1"], { cwd: COPIA, env: entornoPython });
  procesos.add(ver);
  let salidaVer = "";
  ver.stdout.on("data", (d) => { salidaVer += d; });
  const finVer = new Promise((listo) => ver.on("close", listo));
  await pag.esperar("!!document.querySelector('.estado-corrida.pausa')", "«En vivo · en pausa» mientras el agente espera Enter", 15000);
  await pag.esperar("![...document.querySelectorAll('.linea-tiempo button')].some((b) => b.className.includes('tipo-provider_request'))", "En la pausa todavía no salió ninguna petición");
  await captura(pag, "C · En pausa");
  ver.stdin.write("\n");
  const codigoVer = await finVer;
  procesos.delete(ver);
  comprobar(codigoVer === 0, "python comprobar.py ver 1 + Enter → 0", salidaVer.slice(-300));
  await pag.esperar("!!document.querySelector('.estado-corrida.repaso')", "Al terminar pasa a «Repaso · ejecución terminada»", 6000);
  await pag.esperar("document.querySelectorAll('.linea-tiempo button').length === 9", "Los 9 eventos reales en la línea de tiempo");
  await pag.pulsar(".linea-tiempo button", "Vuelve la respuesta");
  await pag.esperar(contiene("gen-sim-001"), "El detalle muestra el JSON que llegó del proveedor simulado");
  await captura(pag, "C · Repaso con JSON");
  r = cli("ver", "1", "--continuo", "--escenario", "error_401");
  comprobar(r.codigo === 5, "Experimento error_401 → 5 (sin respuesta final)");
  await pag.esperar("!!document.querySelector('.linea-tiempo button.tipo-provider_error') && !document.querySelector('.linea-tiempo button.tipo-final_response')", "Muestra «Falla la API» y no inventa una respuesta final", 6000);
  await pag.esperar(`(() => { const hechas = [...document.querySelectorAll(".fallo-estado.hecho")];
    return hechas.length === 1 && hechas[0].closest("article, li, section").innerText.includes("error_401"); })()`,
    "«Provoca un fallo»: solo la tarjeta de error_401 dice que ya lo ejecutaste", 6000);
  await pag.ir("#/w01/cierre");
  await pag.esperar("!!document.querySelector('.aviso-exito')", "Cierre: «W01 completo»");
  await captura(pag, "C · Cierre");
  await pag.esperar(contiene("La solución se habilita después de tu primer intento"), "Extra · antes de intentar, la solución está bloqueada");
  r = cli("extra", "1");
  comprobar(r.codigo === 4, "python comprobar.py extra 1 sin empezar → 4", r.salida.slice(-300));
  ponerRegion("extra-1", ['return {"message": respuesta["content"][0], "finish_reason": respuesta["stop_reason"]}']);
  r = cli("extra", "1");
  comprobar(r.codigo === 1, "Extra · sin traducir stop_reason → 1");
  await pag.esperar("!!document.querySelector('.extra .veredicto.mal')", "El Cierre muestra el resultado del extra que dio la terminal", 6000);
  await pag.pulsar(".extra button", "Ver una solución posible");
  await pag.esperar("!!document.querySelector('.extra .pista-solucion') && document.querySelector('.extra .pista-solucion').innerText.includes('MOTIVOS')", "Extra · tras un intento, la solución se ve");
  ponerRegion("extra-1", solucion("extra-1"));
  r = cli("extra", "1");
  comprobar(r.codigo === 0, "python comprobar.py extra 1 con la solución → 0", r.salida.slice(-300));
  await pag.esperar("!!document.querySelector('.extra .veredicto.ok')", "Extra superado, sin recargar", 6000);
  await pag.esperar("!!document.querySelector('.aviso-exito') && document.querySelector('header').innerText.includes('3 de 3')", "El extra no cambia el progreso de W01");
  await captura(pag, "C · Extra superado");

  // ==============================================================================================================
  titulo("D · Persistencia, ventana privada y reinicios");
  await pag.abrir(PLATAFORMA + "/");
  await pag.esperar("location.hash === '#/' && document.querySelector('.formacion .progreso-especializacion').innerText.includes('3 de 3')",
    "Al volver a abrir, la portada muestra el avance que leyó de la terminal: 3 de 3", 8000);
  await pag.pulsar(".formacion .extras a", "Workshop");
  await pag.esperar("location.hash === '#/cursos/" + taller.id + "' && document.querySelector('.portada-hero .boton-principal').getAttribute('href') === '#/w01/cierre'",
    "La página del curso ofrece «Continuar» en la última pantalla (#/w01/cierre)");
  await pag.esperar("document.querySelector('.pagina-curso .zona-avance').innerText.includes('3 de 3')", "La página del curso también muestra 3 de 3");
  await pag.pulsar(".portada-hero .boton-principal", "Continuar");
  await pag.esperar("location.hash === '#/w01/cierre'", "«Continuar» retoma la última pantalla");
  await pag.esperar(conexion("Servidor disponible") + " && document.querySelector('header').innerText.includes('3 de 3')", "Sigue conectada sin volver a pegar el código, con 3 de 3");

  await detenerServidor();
  await pag.esperar(conexion("Sin conexión"), "Al cerrar el servidor, la cabecera dice «Sin conexión»", 8000);
  await pag.esperar("document.querySelector('header').innerText.includes('último estado conocido')", "Sin conexión, el progreso se rotula «último estado conocido»");
  await captura(pag, "D · Servidor cerrado");
  servidor = await iniciarServidor();
  await pag.esperar(conexion("Servidor disponible"), "Al reiniciar el servidor, la página se reconecta sola (el código se conserva)", 10000);

  const { browserContextId } = await cdp("Target.createBrowserContext");
  if (MODO === "publico") await permisoRedLocal("granted", browserContextId);
  const privada = await nuevaPagina("ventana privada", browserContextId);
  await privada.abrir(PLATAFORMA + "/#/cursos/" + taller.id);
  await privada.esperar("location.hash === '#/cursos/" + taller.id + "' && document.querySelector('.portada-hero .boton-principal').innerText.includes('Empezar')" +
    " && (!localStorage.getItem('origami-v1') || !JSON.parse(localStorage.getItem('origami-v1')).conexion)",
    "Una ventana privada abre la página del curso con «Empezar», sin recorrido ni conexión guardados");
  await privada.ir("#/preparar");
  await privada.esperar("!" + conexion("Servidor disponible") + " && document.querySelector('header').innerText.includes('0 de 3')", "Allí no está conectada ni muestra progreso ajeno");
  await cdp("Target.closeTarget", { targetId: privada.targetId });
  await cdp("Target.disposeBrowserContext", { browserContextId });

  await pag.pulsar(".boton-reiniciar", "Reiniciar recorrido");
  await pag.esperar("!!document.querySelector('dialog[open]')", "«Reiniciar recorrido» pide confirmación");
  await pag.esperar("document.querySelector('dialog[open]').innerText.includes('No toca tu código ni tus resultados')", "Explica qué borra y qué no");
  await captura(pag, "D · Reiniciar recorrido");
  await pag.pulsar("dialog button", "Reiniciar en este navegador");
  await dormir(800);
  await pag.esperar("location.hash === '#/preparar' && !!document.querySelector('#contenido h1')", "Vuelve a «Prepara tu entorno»");
  await pag.esperar("!JSON.parse(localStorage.getItem('origami-v1') || '{}').conexion", "Borró la conexión y la navegación guardadas");
  await pag.esperar("!" + conexion("Servidor disponible"), "Sin el código, ya no está conectada");
  r = cli("estado");
  comprobar(r.codigo === 0 && (r.salida.match(/W01\.\d .*· superado ·/g) || []).length === 3 && /Extra 1 .*opcional · superado/.test(r.salida),
    "Los resultados de la terminal siguen intactos (python comprobar.py estado), el extra aparte");
  await pag.abrir(servidor.enlace);
  await pag.esperar(conexion("Servidor disponible") + " && document.querySelector('header').innerText.includes('3 de 3')", "Con el enlace se reconecta y recupera el progreso real de la terminal");

  // ==============================================================================================================
  if (MODO === "publico") {
    titulo("E · Despliegue simulado: HTTPS, dirección pública y permiso de red local");
    await pag.esperar("location.protocol === 'https:' && window.isSecureContext", "La plataforma corre en HTTPS (contexto seguro)");
    const estadoPermiso = await pag.js("navigator.permissions.query({ name: 'loopback-network' }).then((r) => r.state, (e) => 'error: ' + e.message)");
    comprobar(estadoPermiso === "granted", "navigator.permissions informa loopback-network = granted", estadoPermiso);
    const ctx = (await cdp("Target.createBrowserContext")).browserContextId;
    const nombre = await permisoRedLocal("denied", ctx);
    const negada = await nuevaPagina("permiso negado", ctx);
    await negada.abrir(servidor.enlace);
    await negada.esperar("navigator.permissions.query({ name: 'loopback-network' }).then((r) => r.state === 'denied', () => false)", "En otra ventana con el permiso negado, el navegador lo informa (" + nombre + ")");
    await negada.esperar(conexion("Sin conexión") + " && document.querySelector('#contenido').innerText.includes('bloqueado el acceso de esta página a tu red local')",
      "Con el permiso negado, la página explica cómo permitirlo (no dice «conectada»)", 12000);
    const bloqueadas = negada.fallidas.filter((f) => negada.peticiones.some((p) => p.id === f.id && p.url.startsWith(SERVIDOR)));
    comprobar(bloqueadas.length > 0, "Chrome bloqueó de verdad las lecturas al servidor local", JSON.stringify(bloqueadas.slice(0, 1)));
    comprobar(negada.errores.some((e) => /loopback|local network|address space/i.test(e)), "La consola muestra el bloqueo de red local", negada.errores.slice(0, 2).join(" | "));
    await captura(negada, "E · Permiso de red local negado");
    await cdp("Target.closeTarget", { targetId: negada.targetId });
    await cdp("Target.disposeBrowserContext", { browserContextId: ctx });
  }

  // ==============================================================================================================
  titulo("Python Foundations · Unidad 01");
  await pag.ir("#/cursos/python-foundations");
  await pag.esperar("document.querySelector('.ficha-python .pf-portada')?.naturalWidth > 0", "Cargó la portada de Python");
  await pag.esperar("document.querySelector('.ficha-python h1.rv-fin') && document.querySelector('.portada-hero .boton-principal').hash === '#/foundations/00/1'", "La ficha nueva empieza en la unidad 00");
  await captura(pag, "Python - Curso");
  await pag.pulsar(".ver-ruta", "Ver recorrido");
  await pag.esperar("document.activeElement.id === 'titulo-etapas' && document.querySelectorAll('.unidades-python li').length === 13 && document.querySelectorAll('.unidades-python nav a').length === 36", "Trece unidades y tres accesos dentro de cada unidad de estudio");
  for (const id of ["01","02","03","04","05","06","07","08","09","10","11","12"]) {
    const pliegue = ".proyecto-python [data-unidad='"+id+"']";
    await pag.js(`document.querySelector(${JSON.stringify(pliegue)}).dispatchEvent(new MouseEvent("click",{bubbles:true}))`);
    await pag.esperar(`document.querySelectorAll('.proyecto-python [aria-pressed="true"]').length === 1 && document.querySelector(${JSON.stringify(pliegue)}).getAttribute('aria-pressed') === 'true'`, "Selección única en el abanico · "+id);
    await pag.esperar(`document.querySelectorAll('.unidades-python .detalle-unidad:not([hidden])').length === 1 && !document.querySelector('#detalle-unidad-${id}').hidden`, "Descripción sincronizada · "+id);
    if(id==="12"){
      await pag.esperar("document.querySelector('.proyecto-python pre').textContent.includes('Acciones: 4') && document.querySelector('.proyecto-python a').hash === '#/foundations/12/practica'", "Acceso a la entrega final");
      continue;
    }
    if(id==="11"){
      await pag.esperar("document.querySelector('.proyecto-python pre').textContent.includes('Pruebas correctas.') && document.querySelector('.proyecto-python a').hash === '#/foundations/11/practica'", "Acceso a calidad y módulos");
      continue;
    }
    if(id==="10"){
      await pag.esperar("document.querySelector('.proyecto-python pre').textContent.includes('Temperatura inválida.') && document.querySelector('.proyecto-python a').hash === '#/foundations/10/practica'", "Recuperación y acceso a la unidad 10");
      continue;
    }
    if(id==="09"){
      await pag.esperar("document.querySelector('.proyecto-python pre').textContent.includes('convertir(25)') && document.querySelector('.proyecto-python a').hash === '#/foundations/09/practica'", "Funciones y acceso a la unidad 09");
      continue;
    }
    if(id==="08"){
      await pag.esperar("document.querySelector('.proyecto-python pre').textContent.includes('Acciones: 2') && document.querySelector('.proyecto-python a').hash === '#/foundations/08/practica'", "Historial y acceso a la unidad 08");
      continue;
    }
    if(id==="07"){
      await pag.esperar("document.querySelector('.proyecto-python pre').textContent.includes('Fahrenheit: 77.0') && document.querySelector('.proyecto-python a').hash === '#/foundations/07/practica'", "Menú y acceso a la unidad 07");
      continue;
    }
    if(id==="06"){
      await pag.esperar("document.querySelector('.proyecto-python pre').textContent.includes('Informe de Ana Sol') && document.querySelector('.proyecto-python a').hash === '#/foundations/06/practica'", "Sesión interactiva y acceso a la unidad 06");
      continue;
    }
    const ancho=id==="01"?36:id==="02"?44:id==="03"?48:64;
    await pag.esperar("document.querySelector('.proyecto-python pre').textContent.split(String.fromCharCode(10))[0].length === "+ancho+" && document.querySelector('.proyecto-python a').hash === '#/foundations/"+id+"/practica'", "Marco y enlace de práctica para la unidad "+id);
  }
  await dormir(900);
  await pag.esperar("document.querySelectorAll('.fan [aria-disabled=true]').length === 0 && !document.querySelector('.proyecto-python [data-pieza]')","Abanico completo y sin bloques");
  await captura(pag, "Python - Recorrido");
  await pag.pulsar(".recurso-taller summary", "Programa completo");
  await pag.esperar("document.querySelectorAll('.recurso-taller[open] .pf-fila').length === 13", "El programa de Python incluye las 13 unidades");
  await pag.pulsar(".unidades-python h3 button", "Salida con print()");
  await pag.esperar(`!!document.querySelector('.proyecto-python [data-unidad="01"][aria-pressed=true]')`, "El índice selecciona el pliegue 01");
  await pag.pulsar("#detalle-unidad-01 nav a", "Teoría");
  await pag.esperar("document.querySelectorAll('.u-print .tarjeta-concepto').length === 8", "Hay ocho microlecciones");
  await captura(pag, "Python - Mapa");
  await pag.pulsar(".tarjeta-concepto[href$='/teoria/3']", "");
  await pag.esperar("!!document.querySelector('.v-codigo')", "Se puede explorar el código");
  await captura(pag, "Python - Teoria");
  await pag.ir("#/foundations/01/practica/1");
  await pag.esperar("!!document.querySelector('#pf-estado')", "La práctica muestra la conexión");
  await pag.ir("#/foundations/01/repaso/1");
  await pag.pulsar(".opciones button", "Tres");
  await pag.esperar("!!document.querySelector('.opciones .correcta') && !!document.querySelector('.explicacion')", "El repaso explica la respuesta");
  await captura(pag, "Python - Repaso");

  titulo("Python Foundations · Unidad 02");
  await pag.ir("#/cursos/python-foundations");
  await pag.pulsar(".unidades-python h3 button", "Texto y formato");
  await pag.esperar(`!!document.querySelector('.proyecto-python [data-unidad="02"][aria-pressed=true]')`, "El índice selecciona el pliegue 02");
  await pag.pulsar("#detalle-unidad-02 nav a", "Teoría");
  await pag.esperar("location.hash === '#/foundations/02/teoria' && document.querySelectorAll('.tarjeta-concepto').length === 8", "Ocho temas de formato");
  await captura(pag, "Formato - Mapa");
  await pag.pulsar(".tarjeta-concepto", "Centrar");
  await pag.esperar("document.querySelector('.v-codigo')?.innerText.includes('center')", "Anatomía de center");
  await captura(pag, "Formato - Teoria");
  await pag.ir("#/foundations/02/teoria/9");
  await pag.esperar("document.querySelector('.v-res')?.innerText.includes('36')", "El visor indica el ancho inicial");
  await captura(pag, "Formato - Visor");
  await pag.ir("#/foundations/02/practica/1");
  await pag.esperar("document.querySelector('#pf-archivo')?.dataset.reto === '1.2'", "El reto 2.1 reutiliza ambas barras del estudiante");
  await pag.ir("#/foundations/02/practica/12");
  await pag.esperar("document.querySelector('#pf-archivo')?.dataset.archivo === '02.8'", "Consulta el laboratorio 02.8");
  await pag.ir("#/foundations/02/repaso/10");
  await pag.pulsar(".opciones button", "5");
  await pag.esperar("document.querySelector('.v-res')?.innerText.includes('1/5')", "La evaluación guarda el progreso de la segunda unidad");
  titulo("Python Foundations · Unidad 03");
  await pag.ir("#/cursos/python-foundations");
  await pag.pulsar(".unidades-python h3 button", "Variables");
  await pag.esperar(`!!document.querySelector('.proyecto-python [data-unidad="03"][aria-pressed=true]')`, "El índice selecciona el pliegue 03");
  await pag.pulsar("#detalle-unidad-03 nav a", "Teoría");
  await pag.esperar("location.hash === '#/foundations/03/teoria' && document.querySelectorAll('.tarjeta-concepto').length === 8","Mapa de variables");
  await captura(pag,"Variables - Mapa");
  await pag.pulsar(".tarjeta-concepto","Valores derivados");
  await pag.esperar("document.querySelector('.v-codigo')?.innerText.includes('titulo')","Anatomía de la asignación");
  await pag.ir("#/foundations/03/teoria/9");
  for(let i=0;i<4;i++) await pag.pulsar(".u-tools button","Siguiente");
  await pag.esperar("document.querySelector('.valores-py').innerText.includes('1.1') && document.querySelector('.valores-py').innerText.includes('LAB v1.0')","El título conserva el valor anterior");
  await captura(pag,"Variables - Visor");
  for(let i=0;i<3;i++) await pag.pulsar(".u-tools button","Siguiente");
  await pag.esperar("document.querySelector('.u-terminal').innerText.includes('LAB v1.1')","La segunda impresión muestra la nueva versión");
  await pag.ir("#/foundations/03/practica/2");
  await pag.esperar("document.querySelector('#pf-archivo')?.dataset.archivo === 'main'","Se continúa en main.py");
  await pag.ir("#/foundations/03/practica/12");
  await pag.esperar("document.querySelector('#pf-archivo')?.dataset.archivo === '03.8'","Laboratorio de cabecera configurable");
  await pag.ir("#/foundations/03/repaso/10");
  await pag.pulsar(".opciones button","8");
  await pag.esperar("document.querySelector('.v-res')?.innerText.includes('1/5')","Evaluación de variables independiente");

  titulo("Python Foundations · Unidad 04");
  await pag.ir("#/foundations/04/teoria");
  await pag.esperar("document.querySelectorAll('.tarjeta-concepto').length === 8","Mapa de tipos");
  await pag.ir("#/foundations/04/teoria/9");
  await pag.pulsar(".u-tools button","ancho");
  await pag.pulsar(".u-tools button","Siguiente línea");
  await pag.pulsar(".u-tools button","Siguiente línea");
  await pag.esperar("document.querySelector('.u-terminal')?.innerText.includes('ValueError')","Conversión inválida");
  await pag.ir("#/foundations/04/practica/4");
  await pag.esperar("document.querySelector('.u-terminal')?.innerText.includes('0.75')","Perfil final de Sofia");
  titulo("Python Foundations · Unidad 05");
  await pag.ir("#/foundations/05/teoria");
  await pag.esperar("document.querySelectorAll('.tarjeta-concepto').length === 8","Mapa de operadores");
  await pag.ir("#/foundations/05/teoria/9");
  await pag.pulsar(".u-tools button","Orden invertido");
  await pag.pulsar(".u-tools button","Siguiente paso");
  await pag.esperar("document.querySelector('.v-res')?.innerText.includes('ZeroDivisionError')","División por cero");
  await pag.ir("#/foundations/05/practica/4");
  await pag.esperar("document.querySelector('#pf-archivo')?.dataset.archivo === 'main'","Calculadora en el mismo archivo");
  titulo("Python Foundations · Unidad 06");
  await pag.ir("#/foundations/06/teoria");
  await pag.esperar("document.querySelectorAll('.tarjeta-concepto').length === 8","Mapa de entrada");
  await pag.ir("#/foundations/06/teoria/9");
  await pag.esperar("document.querySelector('.entrada-form input')?.placeholder === 'Ana Sol'","Visor de entrada");
  await pag.ir("#/foundations/06/practica/4");
  await pag.esperar("document.querySelector('#pf-archivo')?.dataset.archivo === 'main'","Tres sesiones en el mismo archivo");
  titulo("Python Foundations · Unidad 07");
  await pag.ir("#/foundations/07/teoria");
  await pag.esperar("document.querySelectorAll('.tarjeta-concepto').length === 8","Mapa de condicionales");
  await pag.ir("#/foundations/07/teoria/9");
  await pag.pulsar(".u-tools button","Divisor cero");
  for(let i=0;i<6;i++)await pag.pulsar(".u-tools button","Siguiente paso");
  await pag.esperar("document.querySelector('.u-terminal')?.innerText.includes('Revisar')","El else interior evita dividir por cero");
  await pag.ir("#/foundations/07/practica/4");
  await pag.esperar("document.querySelector('#pf-archivo')?.dataset.archivo === 'main'","Misión del menú");
  titulo("Python Foundations · Unidad 08");
  await pag.ir("#/foundations/08/teoria");
  await pag.esperar("document.querySelectorAll('.tarjeta-concepto').length === 8","Mapa de listas y bucles");
  await pag.ir("#/foundations/08/teoria/9");
  await pag.pulsar(".u-tools button","Salir directamente");
  for(let i=0;i<10;i++)await pag.pulsar(".u-tools button","Siguiente paso");
  await pag.esperar("document.querySelector('.u-terminal')?.innerText.endsWith('\\n0')","Salida con historial vacío");
  await pag.ir("#/foundations/08/practica/4");
  await pag.esperar("document.querySelector('#pf-archivo')?.dataset.archivo === 'main'","Misión con historial");
  titulo("Python Foundations · Unidad 09");
  await pag.ir("#/foundations/09/teoria");
  await pag.esperar("document.querySelectorAll('.tarjeta-concepto').length === 8","Mapa de funciones");
  await pag.ir("#/foundations/09/teoria/9");
  await pag.pulsar(".u-tools button","Mostrar 8");
  for(let i=0;i<5;i++)await pag.pulsar(".u-tools button","Siguiente paso");
  await pag.esperar("document.querySelector('.u-terminal')?.innerText.endsWith('8\\nNone')","Diferencia entre imprimir y devolver");
  await pag.ir("#/foundations/09/practica/4");
  await pag.esperar("document.querySelector('#pf-archivo')?.dataset.archivo === 'main'","Misión de funciones");
  titulo("Python Foundations · Unidad 10");
  await pag.ir("#/foundations/10/teoria");
  await pag.esperar("document.querySelectorAll('.tarjeta-concepto').length === 8","Mapa de validación");
  await pag.ir("#/foundations/10/teoria/9");
  await pag.pulsar(".u-tools button","Cero piezas");
  for(let i=0;i<6;i++)await pag.pulsar(".u-tools button","Siguiente paso");
  await pag.esperar("document.querySelector('.u-terminal')?.innerText === '[0]'","Cero piezas es válido");
  await pag.ir("#/foundations/10/practica/4");
  await pag.esperar("document.querySelector('#pf-archivo')?.dataset.archivo === 'main' && !!document.querySelector('#u-informe')","Misión de recuperación");
  titulo("Python Foundations · Unidad 11");
  await pag.ir("#/foundations/11/teoria");
  await pag.esperar("document.querySelectorAll('.tarjeta-concepto').length === 8","Mapa de módulos");
  await pag.ir("#/foundations/11/teoria/9");
  await pag.pulsar(".u-tools button","Importar módulo");
  await pag.pulsar(".u-tools button","Siguiente paso");
  await pag.esperar("document.querySelector('.v-res')?.innerText.includes('Terminal vacía')","Importación silenciosa");
  await pag.ir("#/foundations/11/practica/4");
  await pag.pulsar("summary","Consultar mis archivos guardados");
  await pag.pulsar(".u-tools button","operaciones.py");
  await pag.esperar("document.querySelector('#pf-archivo')?.dataset.archivo === 'operaciones' && !!document.querySelector('#u-informe')","Consulta de archivos de la misión");
  titulo("Python Foundations · Unidad 12");
  await pag.ir("#/foundations/12/teoria");
  await pag.esperar("document.querySelectorAll('.tarjeta-concepto').length === 8","Mapa de entrega final");
  await pag.ir("#/foundations/12/teoria/9");
  await pag.pulsar(".u-tools button","Leo");
  await pag.pulsar(".u-tools button","Ver cierre");
  await pag.esperar("document.querySelector('.v-res')?.innerText.includes('Acciones: 2')","El historial de Leo omite los errores");
  await pag.ir("#/foundations/12/practica/4");
  await pag.pulsar("summary","Consultar mis archivos guardados");
  await pag.pulsar(".u-tools button","README.md");
  await pag.esperar("document.querySelector('#pf-archivo')?.dataset.archivo === 'final-readme' && !!document.querySelector('#u-informe')","Consulta de la guía de entrega");
  titulo("Celular (375 px): nada se desborda");
  await pag.tamano(375, 812, true);
  for (const ruta of ["#/foundations/12/teoria", "#/foundations/12/teoria/9", "#/foundations/12/practica/4", "#/foundations/12/repaso/10", "#/foundations/11/teoria", "#/foundations/11/teoria/9", "#/foundations/11/practica/4", "#/foundations/11/repaso/10", "#/foundations/10/teoria", "#/foundations/10/teoria/9", "#/foundations/10/practica/4", "#/foundations/10/repaso/10", "#/foundations/09/teoria", "#/foundations/09/teoria/9", "#/foundations/09/practica/4", "#/foundations/09/repaso/10", "#/foundations/08/teoria", "#/foundations/08/teoria/9", "#/foundations/08/practica/4", "#/foundations/08/repaso/10", "#/foundations/07/teoria", "#/foundations/07/teoria/9", "#/foundations/07/practica/4", "#/foundations/07/repaso/10", "#/foundations/06/teoria", "#/foundations/06/teoria/9", "#/foundations/06/practica/4", "#/foundations/06/repaso/10", "#/foundations/05/teoria", "#/foundations/05/teoria/9", "#/foundations/05/practica/4", "#/foundations/05/repaso/10", "#/foundations/04/teoria", "#/foundations/04/teoria/9", "#/foundations/04/practica/4", "#/foundations/04/repaso/10", "#/foundations/03/teoria", "#/foundations/03/teoria/9", "#/foundations/03/practica", "#/foundations/03/practica/3", "#/foundations/03/repaso/10", "#/foundations/02/teoria", "#/foundations/02/teoria/9", "#/foundations/02/practica", "#/foundations/02/practica/3", "#/foundations/02/repaso/10", "#/cursos/python-foundations", "#/foundations/00/1", "#/foundations/01/teoria", "#/foundations/01/teoria/3", "#/foundations/01/practica", "#/foundations/01/practica/1", "#/foundations/01/repaso/1", "#/", "#/cursos/" + taller.id, "#/preparar", "#/preparar/1", "#/preparar/7", "#/python", "#/python/4", "#/w01", "#/w01/mapa", "#/w01/aprende/4", "#/w01/1", "#/w01/2", "#/w01/3", "#/w01/ver", "#/w01/cierre"]) {
    await pag.ir(ruta);
    await dormir(250);
    const anchos = await pag.js("({ pagina: document.documentElement.scrollWidth, vista: window.innerWidth })");
    comprobar(anchos.pagina <= anchos.vista && anchos.vista === 375, ruta + " cabe en " + anchos.vista + " px", JSON.stringify(anchos));
  }
  await pag.pulsar(".indice-taller .pf-temas", "Temas del workshop");
  await pag.pulsar("#practica-w01 summary", "Práctica");
  await pag.esperar("document.querySelector('#practica-w01 a')?.offsetWidth > 0 && document.documentElement.scrollWidth <= 375", "El menú móvil muestra los retos sin desbordar");
  await captura(pag, "Celular · Temas del workshop");
  await pag.pulsar("#practica-w01 a", "W01.1");
  await pag.esperar("location.hash === '#/w01/1' && document.querySelector('.pf-temas').getAttribute('aria-expanded') === 'false'", "Elegir un reto móvil cierra el índice");
  await captura(pag, "Celular · Primer reto");
  await pag.tamano(1440, 900);

  // ==============================================================================================================
  titulo("La página solo lee, y solo de la plataforma y de 127.0.0.1");
  const alServidor = pag.peticiones.filter((p) => p.url.startsWith("http://127.0.0.1:") && !p.url.startsWith(PLATAFORMA));
  const noLectura = alServidor.filter((p) => !["GET", "OPTIONS"].includes(p.metodo));
  comprobar(noLectura.length === 0, "Todas las peticiones al servidor local son de lectura (" + alServidor.length + ")", JSON.stringify(noLectura.slice(0, 3)));
  const permitidas = /^\/api\/(salud|servidor|curso\/(retos|progreso|codigo|solucion|corrida|corridas))$/;
  const raras = [...new Set(alServidor.map((p) => new URL(p.url).pathname).filter((p) => !permitidas.test(p)))];
  comprobar(raras.length === 0, "Solo pide rutas de lectura conocidas", raras.join(", "));
  const ajenas = pag.peticiones.filter((p) => !p.url.startsWith(PLATAFORMA) && !p.url.startsWith("http://127.0.0.1:") && !/^(about|data|blob):/.test(p.url));
  comprobar(ajenas.length === 0, "Ninguna petición sale a otro sitio", ajenas.slice(0, 3).map((p) => p.url).join(", "));
  const tokenEnUrl = pag.peticiones.filter((p) => servidor && p.url.includes(servidor.token) && !p.url.startsWith(PLATAFORMA + "/#"));
  comprobar(tokenEnUrl.length === 0, "El código de conexión nunca viaja en una URL al servidor (va en la cabecera X-Origami-Token)");

  titulo("Consola del navegador");
  // Mientras el servidor estuvo cerrado (a propósito) Chrome anota las lecturas rechazadas: son esperables.
  // El código equivocado del escenario A da un 401 a propósito.
  const errores = pag.errores.filter((e) => !/ERR_CONNECTION_REFUSED/.test(e) && !/status of 401/.test(e));
  comprobar(errores.length === 0, "Sin errores ni avisos en la consola (CSP incluida)", errores.slice(0, 5).join(" | "));
} catch (e) {
  mal("La prueba se interrumpió: " + e.message);
}

console.log("\n" + (fallas ? "✗ " + fallas + " comprobación(es) fallaron." : "✓ W01 de punta a punta en el navegador (modo " + MODO + "): todo en orden."));
if (MODO === "publico") console.log("  Nota: el modo publico es una SIMULACIÓN local del despliegue. Falta la prueba en el dominio real de Vercel.");
if (CAPTURAS) console.log("Capturas en " + CAPTURAS);
terminar(fallas ? 1 : 0);
