// ORIGAMI · plataforma del workshop W01 (repositorio origami-agent-playground).
// La terminal ejecuta, la página enseña (D-76, D-77): esta página no inicia procesos ni escribe archivos.
// Vive publicada (HTTPS) y lee, a través del servidor local de cada alumna (http://127.0.0.1:PUERTO), lo que dejó
// `python comprobar.py`: el resultado de cada comprobación, el código actual de sus regiones y los eventos reales.
// La aprobación de un microdesafío sale siempre de ese servidor; este navegador solo guarda la navegación (D-108).
// Todo el texto se inserta con textContent: nada de lo que llega del servidor se interpreta como HTML.

import { campoConstelaciones } from "./constelaciones.js";
import { activarTransiciones } from "./revelar.js";

const INTERVALO_MS = 1500;          // Con el servidor conectado: cada cuánto se lee el progreso.
const INTERVALO_BUSQUEDA_MS = 3000; // Sin conexión: cada cuánto se busca el servidor.
const CLAVE_ESTADO = "origami-v1";  // Lo único que esta página guarda en este navegador (localStorage).
const SIN_NOVEDADES_MS = 170000; // Más que el tiempo activo máximo de una corrida (150 s).
const RE_CONECTAR = /^#conectar=(\d{4,5})-([0-9a-f]{32})$/;

const estado = {
  config: null,
  cursos: null,
  leccion: null,
  mapa: null,
  progreso: null,
  firmaProgreso: "",
  facilitacion: false,
  pagina: null,
  corrida: { run: null, meta: null, eventos: [] },
  cursor: -1,
  seguir: true,
  corridaElegida: null,
  corridas: [],
};

// Conexión con el servidor local: sin_conexion · conectando · falta_codigo · conectado · error (D-107).
const conexion = { fase: "conectando", motivo: "", puerto: null, revisada: null, ultimoContacto: null, permiso: null };

// --- Utilidades de DOM ------------------------------------------------------------------------
function el(etiqueta, props, ...hijos) {
  const nodo = document.createElement(etiqueta);
  for (const [clave, valor] of Object.entries(props || {})) {
    if (valor === null || valor === undefined || valor === false) continue;
    if (clave === "class") nodo.className = valor;
    else if (clave.startsWith("on") && typeof valor === "function") nodo.addEventListener(clave.slice(2), valor);
    else if (typeof valor === "boolean") nodo[clave] = valor;
    else nodo.setAttribute(clave, String(valor));
  }
  for (const hijo of hijos.flat(Infinity)) {
    if (hijo === null || hijo === undefined || hijo === false) continue;
    nodo.append(hijo instanceof Node ? hijo : document.createTextNode(String(hijo)));
  }
  return nodo;
}

// Marcas mínimas del contenido: `código`, **negrita** y ⟨n⟩ (enlace a «Parte por parte»).
function rico(texto) {
  const fragmento = document.createDocumentFragment();
  for (const parte of String(texto ?? "").split(/(`[^`]+`|\*\*[^*]+\*\*|⟨\d+⟩)/)) {
    if (!parte) continue;
    if (parte.length > 1 && parte.startsWith("`") && parte.endsWith("`")) fragmento.append(el("code", null, parte.slice(1, -1)));
    else if (parte.startsWith("**") && parte.endsWith("**")) fragmento.append(el("strong", null, parte.slice(2, -2)));
    else if (/^⟨\d+⟩$/.test(parte)) fragmento.append(marca(parte.slice(1, -1)));
    else fragmento.append(document.createTextNode(parte));
  }
  return fragmento;
}

function marca(n) {
  return el("span", { class: "marca-num", "data-marca": n, "aria-label": "parte " + n }, n);
}

// Como replaceChildren, pero sin pintar null ni false como texto.
function poner(nodo, ...hijos) {
  nodo.replaceChildren(...hijos.flat(Infinity).filter((h) => h !== null && h !== undefined && h !== false));
}

function anunciar(texto) {
  const zona = document.getElementById("anuncio");
  zona.textContent = "";
  setTimeout(() => { zona.textContent = texto; }, 50);
}

function hora(iso) {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "";
  return fecha.toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function plural(n, uno, varios) {
  return n + " " + (n === 1 ? uno : varios);
}

// --- Resaltado sencillo de Python, JSON y HTTP ---------------------------------------------------
const PALABRAS = new Set(("def return with as if elif else raise try except finally for in not and or is None True False " +
  "import from while pass lambda class true false null POST").split(" "));

function partirHuecos(texto, clase) {
  const fragmento = document.createDocumentFragment();
  for (const parte of texto.split(/(_{3,})/)) {
    if (!parte) continue;
    fragmento.append(/^_{3,}$/.test(parte) ? el("span", { class: "tk-hueco" }, parte) : el("span", { class: clase }, parte));
  }
  return fragmento;
}

function resaltar(linea) {
  const fragmento = document.createDocumentFragment();
  const patron = /(#.*$)|("(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?)|(_{3,})|(\b\d[\d_]*(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)/g;
  let anterior = 0;
  let m;
  while ((m = patron.exec(linea))) {
    if (m.index > anterior) fragmento.append(linea.slice(anterior, m.index));
    if (m[1]) fragmento.append(el("span", { class: "tk-com" }, m[0]));
    else if (m[2]) {
      const esClave = /^\s*:/.test(linea.slice(m.index + m[0].length));
      fragmento.append(partirHuecos(m[0], esClave ? "tk-key" : "tk-str"));
    } else if (m[3]) fragmento.append(el("span", { class: "tk-hueco" }, m[0]));
    else if (m[4]) fragmento.append(el("span", { class: "tk-num" }, m[0]));
    else fragmento.append(PALABRAS.has(m[5]) ? el("span", { class: "tk-kw" }, m[0]) : m[0]);
    anterior = m.index + m[0].length;
    if (m[0].length === 0) patron.lastIndex++;
  }
  if (anterior < linea.length) fragmento.append(linea.slice(anterior));
  return fragmento;
}

// Un bloque de código. Una línea que termina en ⟨n⟩ lleva la marca n de «Parte por parte».
function bloqueCodigo(lineas, { inicio = 1, numeros = true, claseDe = () => "", etiqueta = "Código", tope = 0 } = {}) {
  const pre = el("pre", { class: "codigo" + (numeros ? "" : " sin-numeros"), tabindex: "0", "aria-label": etiqueta });
  const visibles = tope && lineas.length > tope ? lineas.slice(0, tope) : lineas;
  visibles.forEach((texto, i) => {
    const n = inicio + i;
    const marcas = [];
    const limpio = String(texto).replace(/\s*((?:⟨\d+⟩\s*)+)$/, (_, grupo) => {
      for (const m of grupo.matchAll(/⟨(\d+)⟩/g)) marcas.push(m[1]);
      return "";
    });
    const fila = el("span", { class: ("linea " + claseDe(n, limpio)).trim(), "data-marca": marcas.length ? marcas.join(" ") : null });
    if (numeros) fila.append(el("span", { class: "numero", "aria-hidden": "true" }, String(n)));
    fila.append(el("span", { class: "texto" }, resaltar(limpio), marcas.map((m) => [" ", marca(m)]), "\n"));
    pre.append(fila);
  });
  if (visibles.length < lineas.length) {
    pre.append(el("span", { class: "linea recorte" }, el("span", { class: "texto" }, "… " + plural(lineas.length - visibles.length, "línea más", "líneas más") + "\n")));
  }
  return pre;
}

function bloqueJSON(valor, etiqueta, tope = 60) {
  return bloqueCodigo(JSON.stringify(valor, null, 2).split("\n"), { numeros: false, etiqueta, tope });
}

function comando(original) {
  const texto = adaptar(original);
  const codigo = el("code", null, texto);
  const boton = el("button", { type: "button", class: "copiar", "aria-label": "Copiar: " + texto }, "Copiar");
  boton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(texto);
      boton.textContent = "Copiado ✓";
      anunciar("Copiado. Pégalo en tu terminal.");
    } catch {
      const rango = document.createRange();
      rango.selectNodeContents(codigo);
      const seleccion = getSelection();
      seleccion.removeAllRanges();
      seleccion.addRange(rango);
      boton.textContent = "Seleccionado: copia";
    }
    setTimeout(() => { boton.textContent = "Copiar"; }, 1800);
  });
  return el("div", { class: "comando" }, el("span", { class: "prompt", "aria-hidden": "true" }, "$"), codigo, boton);
}

// Un bloque con su etiqueta visible: teoría, ejemplo, tu turno, resultado… (la etiqueta dice qué tipo de contenido es).
function bloque(tipo, etiqueta, titulo, ...hijos) {
  return el("section", { class: "bloque bloque-" + tipo },
    el("p", { class: "etiqueta etiqueta-" + tipo }, etiqueta),
    titulo ? el("h2", null, rico(titulo)) : null,
    ...hijos);
}

// --- Iconos ---------------------------------------------------------------------------------
function icono(tipo) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 20 20");
  svg.setAttribute("class", "icono icono-" + tipo);
  svg.setAttribute("aria-hidden", "true");
  const forma = (nombre, atributos) => {
    const nodo = document.createElementNS(ns, nombre);
    for (const [k, v] of Object.entries(atributos)) nodo.setAttribute(k, v);
    svg.append(nodo);
  };
  const trazo = { fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" };
  switch (tipo) {
    case "superado":
    case "visto":
      forma("circle", { cx: 10, cy: 10, r: 9, fill: "currentColor" });
      forma("path", { d: "M6 10.5l2.6 2.6L14 7.6", fill: "none", stroke: "#fff", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" });
      break;
    case "al_dia_por_checkpoint":
      forma("circle", { cx: 10, cy: 10, r: 8.5, ...trazo, "stroke-dasharray": "3 2.4" });
      forma("path", { d: "M6 10.5l2.6 2.6L14 7.6", ...trazo });
      break;
    case "en_curso":
      forma("circle", { cx: 10, cy: 10, r: 8.5, ...trazo });
      forma("path", { d: "M10 1.5a8.5 8.5 0 0 1 0 17z", fill: "currentColor" });
      break;
    case "bloqueado":
      forma("rect", { x: 4.5, y: 9, width: 11, height: 8.5, rx: 1.5, ...trazo });
      forma("path", { d: "M7 9V6.5a3 3 0 0 1 6 0V9", ...trazo });
      break;
    case "ver":
      forma("path", { d: "M1.5 10s3.2-5.5 8.5-5.5S18.5 10 18.5 10s-3.2 5.5-8.5 5.5S1.5 10 1.5 10z", ...trazo });
      forma("circle", { cx: 10, cy: 10, r: 2.4, fill: "currentColor" });
      break;
    case "cierre":
      forma("path", { d: "M4.5 18V2.5M4.5 3h10l-2.5 3.5 2.5 3.5h-10", ...trazo });
      break;
    case "prep":
      forma("rect", { x: 1.5, y: 3, width: 17, height: 14, rx: 2, ...trazo });
      forma("path", { d: "M5 8l3 2.5L5 13M10 13h4.5", ...trazo });
      break;
    case "leccion":
      forma("path", { d: "M2 4.5c3-1 5.5-1 8 .8 2.5-1.8 5-1.8 8-.8V16c-3-1-5.5-1-8 .8-2.5-1.8-5-1.8-8-.8z", ...trazo });
      forma("path", { d: "M10 5.3v11.5", ...trazo });
      break;
    case "concepto":
      forma("circle", { cx: 10, cy: 10, r: 8.5, ...trazo });
      forma("path", { d: "M10 9v5M10 6.2v.1", ...trazo });
      break;
    default:
      forma("circle", { cx: 10, cy: 10, r: 8.5, ...trazo });
  }
  return svg;
}

// --- Lo que guarda este navegador (localStorage): navegación, preferencias y la conexión, nunca aprobaciones -------
// iniciado: cuándo entraste a W01 · ultima_ruta y ultima_titulo: la última pantalla de un curso · rutas: Con huecos / Desde cero por microdesafío ·
// pistas, soluciones, predicciones, conceptos: lo que abriste y leíste · sistema: preferencia de interfaz ·
// conexion: puerto y código del servidor local · cache: copia del último progreso que leyó del servidor (solo para
// mostrarlo sin conexión, rotulado como tal; con conexión manda siempre el servidor).
function basePrefs() {
  return { version: 1, iniciado: null, ultima_ruta: null, ultima_titulo: null, rutas: {}, pistas: {}, soluciones: {}, predicciones: {}, conceptos: {},
    python: {}, explicaciones: {}, actividades: {}, sistema: null, conexion: null, cache: null };
}

function leerPrefs() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_ESTADO) || "{}");
    return guardado && typeof guardado === "object" && guardado.version === 1 ? { ...basePrefs(), ...guardado } : basePrefs();
  } catch {
    return basePrefs();
  }
}

function guardarPrefs(cambio) {
  const prefs = { ...leerPrefs(), ...cambio };
  try { localStorage.setItem(CLAVE_ESTADO, JSON.stringify(prefs)); } catch { /* sin almacenamiento: no pasa nada */ }
  return prefs;
}

function reiniciarRecorrido() {
  try { localStorage.removeItem(CLAVE_ESTADO); } catch { /* nada que borrar */ }
  location.hash = "#/preparar";
  location.reload();
}

// --- Sistema operativo: los comandos cambian (python3 en macOS y Linux, py -3 en Windows) ---------------------------
function detectarSistema() {
  const texto = ((navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || navigator.userAgent || "").toLowerCase();
  if (texto.includes("win")) return "windows";
  if (texto.includes("linux") || texto.includes("x11")) return "linux";
  return "mac";
}

function sistema() {
  return leerPrefs().sistema || detectarSistema();
}

function pythonDe(so = sistema()) {
  return so === "windows" ? "py -3" : "python3";
}

// Los textos de la lección escriben `python comprobar.py …`: en pantalla se muestra el comando de tu sistema.
function adaptar(texto) {
  const C = estado.config || {};
  return String(texto)
    .replace(/\{python\}/g, pythonDe())
    .replace(/^python (?=\S)/, pythonDe() + " ")
    .replace(/\{repo_url\}/g, C.repo_url || "(dirección del repositorio sin configurar)")
    .replace(/\{repo_nombre\}/g, C.repo_nombre || "origami-agent-workshop");
}

// --- Conexión con el servidor local (solo lectura, otro origen: CORS explícito y token) -------------------------
// El servidor imprime un enlace a esta página con #conectar=PUERTO-CÓDIGO. El código se guarda en este navegador:
// si reinicias el servidor, la página se reconecta sola; en otra ventana privada o en otro navegador hay que conectarla.
function tomarConexionDeHash() {
  const m = location.hash.match(RE_CONECTAR);
  if (!m) return false;
  guardarPrefs({ conexion: { puerto: Number(m[1]), token: m[2] } });
  history.replaceState(null, "", location.pathname + "#/preparar/7");
  return true;
}

function leerCodigo(texto) {
  const m = String(texto || "").trim().match(/(?:#conectar=)?(\d{4,5})-([0-9a-f]{32})$/);
  return m && Number(m[1]) >= 1024 && Number(m[1]) <= 65535 ? { puerto: Number(m[1]), token: m[2] } : null;
}

function datosConexion() {
  const c = leerPrefs().conexion;
  return c && Number.isInteger(c.puerto) && /^[0-9a-f]{32}$/.test(c.token || "") ? c : null;
}

function puertoActual() {
  const c = datosConexion();
  return c ? c.puerto : (estado.config ? estado.config.puerto_predeterminado : 8765);
}

function errorDeConexion(tipo, mensaje, status) {
  const error = new Error(mensaje);
  error.tipo = tipo;
  error.status = status;
  return error;
}

async function pedir(ruta, conToken) {
  const c = datosConexion();
  const opciones = { cache: "no-store", credentials: "omit", mode: "cors", headers: {} };
  if (conToken) {
    if (!c) throw errorDeConexion("sin_codigo", "Falta el código de conexión.");
    opciones.headers["X-Origami-Token"] = c.token;
  }
  let respuesta;
  try {
    respuesta = await fetch("http://127.0.0.1:" + puertoActual() + ruta, opciones);
  } catch {
    throw errorDeConexion("red", "No hay respuesta del servidor local.");
  }
  let datos = null;
  try { datos = await respuesta.json(); } catch { datos = null; }
  if (!respuesta.ok) throw errorDeConexion(respuesta.status === 401 ? "token" : "http", (datos && datos.error) || "HTTP " + respuesta.status, respuesta.status);
  return datos;
}

// Las páginas leen con api(): si no hay conexión, falla enseguida sin hacer peticiones.
async function api(ruta) {
  if (conexion.fase !== "conectado") throw errorDeConexion("sin_conexion", "Sin conexión con el servidor local.");
  try {
    return await pedir(ruta, true);
  } catch (e) {
    if (e.tipo === "red" || e.tipo === "token") {
      cambiarFase(e.tipo === "token" ? "error" : "sin_conexion", e.tipo === "token" ? "token" : "perdida");
    }
    throw e;
  }
}

async function permisoRedLocal() {
  // Chrome 145+ y Firefox 150+ piden permiso para que una página publicada lea 127.0.0.1 («loopback-network»).
  // Solo se consulta ese nombre: el nombre antiguo puede romper versiones viejas de Chrome.
  if (!navigator.permissions || !navigator.permissions.query) return null;
  try {
    return (await navigator.permissions.query({ name: "loopback-network" })).state;
  } catch {
    return null;
  }
}

function paginaLocal() {
  return ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
}

// Safari (WebKit) bloquea como «contenido mixto» que una página HTTPS lea http://127.0.0.1 (WebKit bug 171934).
function esSafari() {
  const ua = navigator.userAgent || "";
  return /Safari\//.test(ua) && !/(Chrome|Chromium|CriOS|Edg|OPR|Firefox|FxiOS)\//.test(ua);
}

function cambiarFase(fase, motivo = "") {
  const cambio = fase !== conexion.fase || motivo !== conexion.motivo;
  conexion.fase = fase;
  conexion.motivo = motivo;
  if (cambio) {
    pintarConexion();
    if (estado.leccion && estado.mapa) { pintarNavegacion(); pintarProgresoGlobal(); }
    if (estado.pagina && estado.pagina.alConectar) estado.pagina.alConectar();
  }
  return cambio;
}

// Una revisión completa: ¿hay un servidor ORIGAMI en el puerto? ¿Es compatible? ¿El código coincide?
async function revisarConexion() {
  conexion.revisada = Date.now();
  conexion.puerto = puertoActual();
  let salud;
  try {
    salud = await pedir("/api/salud", false);
  } catch (e) {
    if (esSafari() && location.protocol === "https:") return cambiarFase("error", "safari");
    // El permiso de red local solo cuenta si esta página está publicada (si también corre en tu computadora, no aplica).
    // Un fetch rechazado no dice si fue el permiso o un servidor apagado: el texto menciona las dos cosas.
    conexion.permiso = paginaLocal() ? null : await permisoRedLocal();
    return cambiarFase("sin_conexion", conexion.permiso === "denied" ? "permiso" : "");
  }
  if (!salud || salud.origami !== "servidor-local") return cambiarFase("error", "otro_programa");
  if (salud.api !== estado.config.api_compatible) return cambiarFase("error", "version");
  if (!datosConexion()) return cambiarFase("falta_codigo");
  try {
    const servidor = await pedir("/api/servidor", true);
    estado.facilitacion = Boolean(servidor.facilitacion);
    const [mapa, corridas] = await Promise.all([pedir("/api/curso/retos", true), pedir("/api/curso/corridas", true)]);
    estado.mapa = mapa;
    estado.corridas = corridas.corridas || [];
    conexion.ultimoContacto = Date.now();
    return cambiarFase("conectado");
  } catch (e) {
    return cambiarFase(e.tipo === "token" ? "error" : "sin_conexion", e.tipo === "token" ? "token" : "");
  }
}

const FASES = {
  conectando: ["espera", "Conectando…"],
  sin_conexion: ["mal", "Sin conexión"],
  falta_codigo: ["espera", "Servidor encontrado · falta conectarlo"],
  conectado: ["ok", "Servidor disponible"],
  error: ["mal", "Error de conexión"],
};

function textoConexion() {
  const puerto = conexion.puerto || puertoActual();
  const motivos = {
    permiso: "No encuentro tu servidor local en 127.0.0.1:" + puerto + ". Revisa que esté abierto (paso 6). Además, tu navegador tiene " +
      "bloqueado el acceso de esta página a tu red local: permítelo en el candado de la barra de direcciones y recarga.",
    safari: "Safari no deja que una página publicada lea tu servidor local. Usa Chrome, Edge o Firefox para el taller.",
    token: "El servidor respondió, pero el código de conexión no coincide. Usa el enlace que imprimió la última vez que lo iniciaste.",
    version: "Tu copia del repositorio es de otra versión que esta página. Actualízala (git pull) o pide la versión correcta a quien facilita.",
    otro_programa: "En el puerto " + puerto + " responde otro programa, no el servidor de ORIGAMI.",
    perdida: "Se perdió la conexión: ¿cerraste el servidor? Vuelve a iniciarlo y esta página se reconecta sola.",
  };
  if (conexion.fase === "conectado") return "Conectada a tu servidor local en 127.0.0.1:" + puerto + ". Lo que hagas en tu terminal aparece aquí solo.";
  if (conexion.fase === "falta_codigo") return "Hay un servidor de ORIGAMI en 127.0.0.1:" + puerto + ". Abre el enlace que imprimió o pega el código de conexión.";
  if (conexion.fase === "conectando") return "Buscando tu servidor local en 127.0.0.1:" + puerto + "…";
  if (motivos[conexion.motivo]) return motivos[conexion.motivo];
  return "No encuentro tu servidor local en 127.0.0.1:" + puerto + ". Inícialo en tu terminal (paso 6) y deja esa terminal abierta.";
}

function pintarConexion() {
  const zona = document.getElementById("estado-conexion");
  if (!zona) return;
  const [tipo, texto] = FASES[conexion.fase];
  zona.className = "estado-conexion " + tipo;
  zona.title = textoConexion();
  poner(zona, el("span", { class: "punto-conexion", "aria-hidden": "true" }), el("span", null, texto));
  const aviso = document.getElementById("error-conexion");
  const enPreparar = location.hash.startsWith("#/preparar");
  // En la portada todavía no hay nada que conectar: el aviso aparece al entrar al curso.
  const enPortada = document.body.classList.contains("en-portada");
  if (conexion.fase === "conectado" || conexion.fase === "conectando" || enPreparar || enPortada) {
    aviso.hidden = true;
  } else {
    poner(aviso, texto + ". ", textoConexion(), " ", el("a", { href: "#/preparar/7" }, "Ver la conexión"));
    aviso.hidden = false;
  }
}

function mostrarError(error) {
  if (error && (error.tipo === "sin_conexion" || error.tipo === "red" || error.tipo === "token")) return; // Ya lo muestra el estado de conexión.
  const zona = document.getElementById("error-conexion");
  zona.textContent = "El servidor local respondió: " + ((error && error.message) || "error desconocido");
  zona.hidden = false;
}

function ocultarError() {
  if (conexion.fase === "conectado") document.getElementById("error-conexion").hidden = true;
}

// Copia del último progreso que leyó del servidor: solo para mostrar algo sin conexión, siempre rotulado.
function guardarCache(progreso) {
  const retos = {};
  for (const [clave, r] of Object.entries(progreso.retos || {})) retos[clave] = { estado: r.estado || "sin_empezar", intentos: r.intentos || 0 };
  guardarPrefs({ cache: { secuencia: progreso.secuencia || 0, leido: new Date().toISOString(), retos,
    entorno: progreso.entorno ? { ok: Boolean(progreso.entorno.ok), fecha: progreso.entorno.fecha } : null } });
}

function progresoDeCache() {
  const cache = leerPrefs().cache;
  if (!cache || typeof cache !== "object") return null;
  return { retos: cache.retos || {}, entorno: cache.entorno || null, secuencia: cache.secuencia || 0, desde_cache: cache.leido };
}

// --- Estado de los microdesafíos ------------------------------------------------------------------
const ESTADOS = {
  sin_empezar: "Sin empezar",
  en_curso: "En curso",
  superado: "Superado",
  al_dia_por_checkpoint: "Al día por checkpoint",
};

const RE_EXTRA = /^extra-([1-9])$/;

function guardadoDe(clave) {
  const p = estado.progreso;
  if (!p) return {};
  const extra = RE_EXTRA.exec(clave);
  if (extra) return (p.extras && p.extras[extra[1]]) || {};
  return (p.retos && p.retos[clave]) || {};
}

function estadoDe(clave) {
  return guardadoDe(clave).estado || "sin_empezar";
}

function cumplido(clave) {
  return ["superado", "al_dia_por_checkpoint"].includes(estadoDe(clave));
}

function nombreReto(clave) {
  const extra = RE_EXTRA.exec(clave);
  if (extra) return "Extra " + extra[1];
  const [etapa, n] = clave.split(".");
  return "W0" + etapa + "." + n;
}

function insignia(clave) {
  const valor = estadoDe(clave);
  return el("span", { class: "insignia insignia-" + valor }, icono(valor), ESTADOS[valor]);
}

// El paso 7 de un microdesafío pide dos explicaciones: la decisión y el recorrido del dato. Quedan en este navegador.
function explicacionCompleta(clave) {
  const e = leerPrefs().explicaciones || {};
  return [clave, clave + "_flujo"].every((k) => ((e[k] || {}).texto || "").trim());
}

function retosW01() {
  return estado.mapa.etapas["1"].retos;
}

const RUTA_DE_RETO = { "1.1": "#/w01/1", "1.2": "#/w01/2", "1.3": "#/w01/3" };

function conceptos() {
  return estado.leccion.conceptos;
}

function indiceConcepto(id) {
  return conceptos().findIndex((c) => c.id === id);
}

function rutaConcepto(id) {
  return "#/w01/aprende/" + (indiceConcepto(id) + 1);
}

function conceptoVisto(id) {
  return Boolean(leerPrefs().conceptos[id]);
}

function enlaceConcepto(id, prefijo = "") {
  const i = indiceConcepto(id);
  if (i < 0) return null;
  return el("a", { class: "chip-concepto", href: rutaConcepto(id) }, icono("concepto"), prefijo + "Aprende " + (i + 1) + " · " + conceptos()[i].titulo);
}

// --- El Python de W01: las piezas de Python, antes del taller (D-116) ----------------------------------------
function partesPython() {
  return estado.leccion.python || [];
}

function rutaPython(n) {
  return "#/python/" + n;
}

function sinMarcas(texto) {
  return String(texto).replace(/`/g, "");
}

// Una parte cuenta como vista si la abriste o si acertaste su «¿Ya lo sabes?».
function pythonVisto(n) {
  const prefs = leerPrefs();
  const parte = partesPython()[n - 1];
  return Boolean(prefs.python[n]) || Boolean(parte && parte.sabes && prefs.predicciones["py" + n + "_sabes"] === parte.sabes.correcta);
}

function chipPython(n, corto = false) {
  const parte = partesPython()[n - 1];
  if (!parte) return null;
  return el("a", { class: "chip-python" + (pythonVisto(n) ? " vista" : "") + (corto ? " chip-corto" : ""), href: rutaPython(n),
    title: corto ? "Python " + n + " · " + sinMarcas(parte.titulo) : null },
  pythonVisto(n) ? icono("visto") : null, corto ? "Python " + n : ["Python " + n + " · ", rico(parte.titulo)]);
}

function corridasW01() {
  return estado.corridas.filter((c) => !c.etapa || c.etapa === "W01");
}

function corridaNormalTerminada() {
  return corridasW01().some((c) => c.estado === "terminada" && (c.escenario || "normal") === "normal");
}

function experimentoProbado() {
  return corridasW01().some((c) => c.escenario && c.escenario !== "normal" && !["en_curso", "en_pausa"].includes(c.estado));
}

// --- Barra lateral y progreso global ----------------------------------------------------------------
function itemNav(href, iconoTipo, texto, sub, clase = "") {
  const actual = location.hash === href;
  return el("li", null, el("a", { class: ("item-nav " + clase).trim(), href, "aria-current": actual ? "page" : null },
    icono(iconoTipo), el("span", { class: "item-texto" }, el("span", { class: "item-titulo" }, texto), sub ? el("span", { class: "sub" }, sub) : null)));
}

function pintarNavegacion() {
  const lateral = document.getElementById("lateral");
  const enfocado = lateral.contains(document.activeElement) ? document.activeElement.getAttribute("href") : null;
  const retos = retosW01();
  const hechos = retos.filter(cumplido).length;
  const vistos = conceptos().filter((c) => conceptoVisto(c.id)).length;
  const pasos = estado.leccion.preparar.pasos;
  const listos = pasos.filter((_, i) => estadoPaso(i + 1) === "superado").length;
  const mostrarPasos = location.hash.startsWith("#/preparar") || !preparado();
  const partes = partesPython();
  const vistasPython = partes.filter((_, i) => pythonVisto(i + 1)).length;
  poner(lateral,
    el("a", { class: "item-nav volver-cursos", href: "#/" }, el("span", { class: "flecha-volver", "aria-hidden": "true" }, "←"),
      el("span", { class: "item-texto" }, el("span", { class: "item-titulo" }, "Todos los cursos"))),
    el("p", { class: "grupo-nav" }, "Antes de empezar"),
    el("ol", null, itemNav("#/preparar", preparado() ? "superado" : listos ? "en_curso" : "prep", "Prepara tu entorno",
      preparado() ? "Listo y conectado" : listos + " de " + pasos.length + " pasos")),
    mostrarPasos ? el("ol", { class: "sub-lista", "aria-label": "Pasos para preparar tu entorno" }, pasos.map((paso, i) =>
      itemNav("#/preparar/" + (i + 1), estadoPaso(i + 1), (i + 1) + " · " + paso.titulo, null, "hijo"))) : null,
    partes.length ? el("ol", null, itemNav("#/python", vistasPython === partes.length ? "superado" : vistasPython ? "en_curso" : "concepto",
      "El Python de W01", vistasPython + " de " + partes.length + " partes · a tu ritmo")) : null,
    partes.length && location.hash.startsWith("#/python") ? el("ol", { class: "sub-lista", "aria-label": "Partes de El Python de W01" },
      partes.map((p, i) => itemNav(rutaPython(i + 1), pythonVisto(i + 1) ? "visto" : "concepto", (i + 1) + " · " + sinMarcas(p.titulo), null, "hijo"))) : null,
    el("p", { class: "grupo-nav" }, "W01 · El proveedor"),
    el("ol", null,
      itemNav("#/w01", "leccion", "Introducción", "Qué vas a construir"),
      itemNav("#/w01/mapa", "leccion", "El recorrido del dato", "provider.py de principio a fin"),
      itemNav("#/w01/aprende/1", vistos === conceptos().length ? "superado" : vistos ? "en_curso" : "concepto", "Aprende",
        vistos + " de " + conceptos().length + " ideas")),
    el("ol", { class: "sub-lista", "aria-label": "Ideas de W01" }, conceptos().map((c, i) =>
      itemNav("#/w01/aprende/" + (i + 1), conceptoVisto(c.id) ? "visto" : "concepto", (i + 1) + " · " + c.titulo, null, "hijo"))),
    el("ol", null, itemNav(RUTA_DE_RETO[retos[0]], hechos === retos.length ? "superado" : hechos ? "en_curso" : "prep",
      "Construye", hechos + " de " + retos.length + " microdesafíos")),
    el("ol", { class: "sub-lista", "aria-label": "Microdesafíos de W01" }, retos.map((clave) =>
      itemNav(RUTA_DE_RETO[clave], estadoDe(clave), nombreReto(clave) + " · " + estado.mapa.retos[clave].titulo, ESTADOS[estadoDe(clave)], "hijo"))),
    el("ol", null,
      itemNav("#/w01/ver", corridaNormalTerminada() ? "superado" : "ver", "Observa al agente",
        corridaNormalTerminada() ? "Ya lo ejecutaste" : "Con tu código"),
      itemNav("#/w01/cierre", "cierre", "Cierre de W01", null)),
    el("p", { class: "grupo-nav" }, "Próximas etapas"),
    el("ol", { class: "proximas" }, estado.leccion.proximas.map((p) =>
      el("li", null, el("span", { class: "item-nav inactivo", "aria-disabled": "true" }, icono("bloqueado"),
        el("span", { class: "item-texto" }, el("span", { class: "item-titulo" }, p.id + " · " + p.titulo))))),
      el("li", { class: "nota-proximas" }, "Próximamente: no disponibles en esta versión.")),
    el("div", { class: "pie-lateral" },
      el("button", { type: "button", class: "boton-enlace boton-reiniciar", onclick: abrirReinicio }, "Reiniciar recorrido"),
      el("p", { class: "nota" }, "Este navegador guarda tu navegación; tus resultados vienen de tu terminal.")));
  if (enfocado) {
    const destino = lateral.querySelector('a[href="' + enfocado + '"]');
    if (destino) destino.focus();
  }
}

function pintarProgresoGlobal() {
  const retos = retosW01();
  const hechos = retos.filter(cumplido).length;
  const barra = el("span", { class: "barra-progreso", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": String(retos.length),
    "aria-valuenow": String(hechos), "aria-label": "Microdesafíos de W01 superados" }, el("span", { class: "p" + hechos }));
  const viejo = conexion.fase !== "conectado" && estado.progreso;
  poner(document.getElementById("progreso-global"),
    el("span", { class: "progreso-etiqueta" }, "W01"), barra, el("span", null, hechos + " de " + retos.length),
    viejo ? el("span", { class: "progreso-viejo", title: "Sin conexión: es lo último que leyó esta página de tu terminal." }, "· último estado conocido") : null);
}

// --- Reiniciar el recorrido en este navegador ---------------------------------------------------------------
function abrirReinicio() {
  const dialogo = el("dialog", { class: "dialogo", "aria-labelledby": "titulo-reinicio" },
    el("h2", { id: "titulo-reinicio" }, "¿Reiniciar el recorrido en este navegador?"),
    el("p", null, "Borra lo que esta página guardó aquí: la última pantalla, las ideas leídas, las rutas elegidas, las pistas y " +
      "predicciones que abriste y la conexión con tu servidor (tendrás que volver a conectarla)."),
    el("p", null, "No toca tu código ni tus resultados: esos viven en tu repositorio. Para empezar también el código desde cero, en tu terminal:"),
    comando("python comprobar.py reiniciar"),
    el("p", { class: "nota" }, "Ese comando guarda una copia de tu código en .respaldos/ antes de reiniciarlo."),
    el("div", { class: "acciones-dialogo" },
      el("button", { type: "button", class: "boton-secundario", onclick: () => { dialogo.close(); dialogo.remove(); } }, "Cancelar"),
      el("button", { type: "button", class: "boton-peligro", onclick: reiniciarRecorrido }, "Reiniciar en este navegador")));
  dialogo.addEventListener("close", () => dialogo.remove());
  document.body.append(dialogo);
  dialogo.showModal();
}

// --- Piezas compartidas -----------------------------------------------------------------------------
// Una pregunta de opción múltiple, sin puntaje. etiqueta: qué tipo de pregunta es. alAcertar / alFallar: lo que se muestra
// después de responder (un nodo). La respuesta elegida se guarda en este navegador para no volver a preguntarla.
function prediccion(clave, datos, { etiqueta = "Predice antes de seguir", alAcertar = null, alFallar = null, nota = null, alResponder = null } = {}) {
  const caja = el("section", { class: "prediccion", "aria-label": etiqueta });
  function pintar() {
    const elegida = leerPrefs().predicciones[clave];
    const respondida = elegida !== undefined;
    const opciones = datos.opciones.map((texto, i) => el("button", {
      type: "button",
      class: respondida && i === datos.correcta ? "correcta" : respondida && i === elegida ? "elegida" : "",
      "aria-pressed": String(elegida === i),
      onclick: () => {
        const prefs = leerPrefs();
        guardarPrefs({ predicciones: { ...prefs.predicciones, [clave]: i } });
        pintar();
        anunciar(i === datos.correcta ? "Coincide con lo que pasa." : "Mira la explicación.");
        if (alResponder) alResponder(i);
      },
    }, el("span", { class: "letra", "aria-hidden": "true" }, "ABC"[i]), el("span", null, rico(texto))));
    poner(caja,
      el("p", { class: "etiqueta etiqueta-prediccion" }, etiqueta),
      el("h2", null, rico(datos.pregunta)),
      datos.codigo ? bloqueCodigo(datos.codigo.split("\n"), { numeros: false, etiqueta: "Código de la pregunta" }) : null,
      datos.fuente ? el("p", { class: "nota" }, rico(datos.fuente)) : null,
      el("div", { class: "opciones" }, opciones),
      respondida
        ? [el("p", { class: "explicacion" }, el("strong", null, elegida === datos.correcta ? "Coincide. " : "La respuesta es otra. "), rico(datos.explicacion)),
          elegida === datos.correcta ? alAcertar : alFallar]
        : el("p", { class: "nota" }, nota || "Elige una opción. No hay puntaje: sirve para comparar lo que esperabas con lo que pasa."));
  }
  pintar();
  return caja;
}

function pieNavegacion(anterior, siguiente) {
  return el("nav", { class: "pie-navegacion", "aria-label": "Anterior y siguiente" },
    anterior ? el("a", { class: "pie-anterior", href: anterior[0] }, el("span", { class: "pie-dir" }, "← Anterior"), anterior[1]) : el("span"),
    siguiente ? el("a", { class: "pie-siguiente", href: siguiente[0] }, el("span", { class: "pie-dir" }, "Siguiente →"), siguiente[1]) : el("span"));
}

function cabecera(antetitulo, titulo, lead, extra) {
  return el("header", { class: "cabecera-pagina" },
    el("p", { class: "antetitulo" }, antetitulo),
    el("div", { class: "cabecera-fila" }, el("h1", null, rico(titulo)), extra || null),
    lead ? el("p", { class: "lead" }, rico(lead)) : null);
}

// --- Piezas de estudio: los 7 niveles de cada tema (D-127) y las actividades (D-135) ------------------------
// Definiciones formales: término y significado.
function listaDefiniciones(defs) {
  if (!defs || !defs.length) return null;
  return el("dl", { class: "definiciones" }, defs.map((x) => el("div", { class: "definicion" }, el("dt", null, rico(x.termino)), el("dd", null, rico(x.texto)))));
}

// Ejecución paso a paso: qué había antes, qué operación ocurre y qué valor (y tipo) queda después.
function tablaTrazado(t, { resaltar = null, clase = "tabla-trazado" } = {}) {
  if (!t) return null;
  const columnas = t.columnas || ["Instrucción", "Antes", "Operación", "Después: valor y tipo"];
  const tabla = el("div", { class: "tabla-envoltura" }, el("table", { class: "tabla " + clase },
    t.titulo ? el("caption", null, rico(t.titulo)) : null,
    el("thead", null, el("tr", null, columnas.map((c) => el("th", { scope: "col" }, rico(c))))),
    el("tbody", null, t.filas.map((fila) => el("tr", { class: resaltar && resaltar(fila) ? "fila-tuya" : null },
      fila.map((celda, i) => i === 0 ? el("th", { scope: "row" }, rico(celda)) : el("td", null, rico(celda))))))));
  return t.nota ? [tabla, el("p", { class: "nota" }, rico(t.nota))] : tabla;
}

// Dónde aparece en provider.py: por qué está, qué recibe, qué produce, qué depende de eso y qué pasa si cambia (condición A).
function fichaProvider(x) {
  const filas = [["Por qué está ahí", x.por_que], ["Qué recibe", x.entra], ["Qué produce", x.sale],
    ["Qué depende de esto", x.depende], ["Si lo cambias o lo quitas", x.si_cambia]].filter(([, texto]) => texto);
  if (!filas.length) return null;
  return el("dl", { class: "ficha" }, filas.map(([t, texto]) => el("div", { class: "ficha-fila" }, el("dt", null, t), el("dd", null, rico(texto)))));
}

// Líneas para escribir en Python y lo que muestra el intérprete (siempre salida real: lo comprueba test_curso.py).
function lineasYSalida(lineas, veras, { revelar = false } = {}) {
  const salida = [el("p", { class: "codigo-titulo" }, "Verás"), bloqueCodigo(veras.split("\n"), { numeros: false, etiqueta: "Lo que muestra Python" })];
  return [
    el("p", { class: "codigo-titulo" }, "Escribe"),
    el("div", { class: "con-copiar" }, bloqueCodigo(lineas.split("\n"), { numeros: false, etiqueta: "Líneas para escribir en Python" }),
      botonCopiarTexto(lineas, "Copiar")),
    revelar ? el("details", { class: "revelar" }, el("summary", null, "Predice y después mira qué muestra Python"), salida) : salida,
  ];
}

function pruebaEnTerminal(prueba, etiqueta, titulo) {
  return bloque("prueba", etiqueta, titulo,
    prueba.intro ? el("p", null, rico(prueba.intro)) : null,
    comando("{python}"),
    lineasYSalida(prueba.lineas, prueba.veras),
    el("p", { class: "nota" }, "Para salir de Python: ", el("code", null, "exit()"), "."));
}

function listaVariaciones(lista) {
  if (!lista || !lista.length) return null;
  return el("div", { class: "variaciones" }, lista.map((v) => el("article", { class: "variacion" },
    el("h3", null, rico(v.titulo)),
    lineasYSalida(v.lineas, v.veras, { revelar: true }),
    el("p", { class: "variacion-explica" }, rico(v.explicacion)))));
}

function listaOjo(lista, titulo = "Ojo: no confundir") {
  if (!lista || !lista.length) return null;
  return el("div", { class: "ojo" }, el("p", { class: "ojo-titulo" }, titulo), el("ul", null, lista.map((x) => el("li", null, rico(x)))));
}

// Clasificar: una lista desplegable por fila; al elegir, la respuesta y su explicación aparecen enseguida. Sin puntaje.
function actividadClasificar(clave, c) {
  const filas = c.filas.map((fila, i) => {
    const resultado = el("td", { class: "clasificar-resultado", "aria-live": "polite" });
    const correctas = fila.correctas || [fila.correcta];
    const pintar = () => {
      const elegida = ((leerPrefs().actividades || {})[clave] || {})[i];
      if (elegida === undefined) { poner(resultado, el("span", { class: "nota" }, "—")); return; }
      const coincide = correctas.includes(elegida);
      poner(resultado, el("span", { class: coincide ? "coincide" : "otra" }, coincide ? "Coincide. " : "La respuesta es: ",
        coincide ? null : rico(correctas.map((j) => c.opciones[j]).join(" o ")), coincide ? null : ". "), rico(fila.explicacion));
    };
    const id = "clasificar-" + clave.replace(/[^\w-]/g, "-") + "-" + i;
    const guardada = ((leerPrefs().actividades || {})[clave] || {})[i];
    const select = el("select", { id, onchange: (ev) => {
      const valor = ev.target.value === "" ? undefined : Number(ev.target.value);
      const todas = leerPrefs().actividades || {};
      const propias = { ...(todas[clave] || {}) };
      if (valor === undefined) delete propias[i]; else propias[i] = valor;
      guardarPrefs({ actividades: { ...todas, [clave]: propias } });
      pintar();
    } }, el("option", { value: "" }, "Elige…"), c.opciones.map((o, j) => el("option", { value: String(j), selected: guardada === j }, sinMarcas(o).replace(/\*\*/g, ""))));
    pintar();
    return el("tr", null, el("th", { scope: "row" }, el("label", { for: id }, rico(fila.texto))), el("td", null, select), resultado);
  });
  return el("div", { class: "tabla-envoltura clasificar" }, el("table", { class: "tabla tabla-clasificar" },
    el("thead", null, el("tr", null, el("th", { scope: "col" }, c.columna || "Situación"), el("th", { scope: "col" }, c.columna_respuesta || "Tu respuesta"),
      el("th", { scope: "col" }, "Respuesta y por qué"))),
    el("tbody", null, filas)));
}

// Una pregunta para responder con tus palabras. El texto queda solo en este navegador; «Comparar» muestra qué menciona una buena respuesta.
function preguntaAbierta(clave, datos, { etiqueta = "Explícalo con tus palabras", numero = null } = {}) {
  const id = "abierta-" + clave.replace(/[^\w-]/g, "-");
  const area = el("textarea", { id, rows: "3", maxlength: "800", placeholder: "Una o dos frases, con tus palabras." });
  const guardada = leerPrefs().explicaciones[clave] || {};
  area.value = guardada.texto || "";
  const actualizar = (cambio) => guardarPrefs({ explicaciones: { ...leerPrefs().explicaciones, [clave]: { ...(leerPrefs().explicaciones[clave] || {}), ...cambio } } });
  area.addEventListener("input", () => actualizar({ texto: area.value.slice(0, 800) }));
  const zona = el("div");
  function pintarComparacion() {
    const comparada = (leerPrefs().explicaciones[clave] || {}).comparada;
    poner(zona, comparada
      ? el("div", { class: "comparacion" },
        el("p", null, el("strong", null, datos.titulo_puntos || "Una buena respuesta menciona:")),
        el("ul", null, datos.puntos.map((x) => el("li", null, rico(x)))),
        el("p", { class: "nota" }, "Compárala con la tuya. Si te faltó algo, vuelve a mirar el código: no hay puntaje."))
      : el("button", { type: "button", class: "boton-suave", onclick: () => { actualizar({ comparada: true }); pintarComparacion(); } },
        "Comparar con una respuesta posible"));
  }
  pintarComparacion();
  return el("section", { class: "explica", "aria-label": etiqueta },
    el("p", { class: "etiqueta etiqueta-prediccion" }, numero ? numero + " · " + etiqueta : etiqueta),
    el("label", { for: id }, el("strong", null, rico(datos.pregunta))),
    area,
    el("p", { class: "nota" }, "Lo que escribes queda solo en este navegador: no se envía a ninguna parte."),
    zona);
}

// Actividad para comprobar la comprensión: código, preguntas con respuesta inmediata, clasificación y una explicación propia.
function bloqueActividad(clave, act, etiqueta = "Comprueba tu comprensión") {
  if (!act) return null;
  const preguntas = act.preguntas || [];
  return bloque("actividad", etiqueta, act.titulo,
    act.intro ? el("p", null, rico(act.intro)) : null,
    act.codigo ? bloqueCodigo(act.codigo.split("\n"), { numeros: false, etiqueta: "Código de la actividad" }) : null,
    act.codigo_doble ? ejemploConcepto({ tipo: "codigo_doble", ...act.codigo_doble }) : null,
    act.clasificar ? [].concat(act.clasificar).map((c, i) => actividadClasificar(clave + "_clasificar" + (i ? "_" + (i + 1) : ""), c)) : null,
    preguntas.map((q, i) => prediccion(clave + "_p" + (i + 1), q, {
      etiqueta: preguntas.length > 1 ? "Pregunta " + (i + 1) + " de " + preguntas.length : "Pregunta",
      nota: "Elige una opción: la respuesta y su explicación aparecen enseguida. No hay puntaje." })),
    act.prueba ? el("details", { class: "revelar" }, el("summary", null, "Compruébalo en Python · opcional"), comando("{python}"), lineasYSalida(act.prueba.lineas, act.prueba.veras)) : null,
    act.explica ? preguntaAbierta(clave + "_explica", act.explica) : null);
}

// Índice de los niveles de una página: botones que llevan a cada sección (no cambian la dirección de la página).
function indiceNiveles(niveles) {
  return el("nav", { class: "niveles", "aria-label": "En esta página" }, el("span", { class: "niveles-titulo" }, "En esta página"),
    el("ol", null, niveles.filter(Boolean).map(([id, texto]) => el("li", null, el("button", { type: "button", class: "boton-enlace",
      onclick: () => { const destino = document.getElementById(id); if (destino) { destino.scrollIntoView({ behavior: "smooth", block: "start" }); destino.focus({ preventScroll: true }); } },
    }, texto)))));
}

function conId(id, nodo) {
  if (!nodo) return null;
  nodo.id = id;
  nodo.tabIndex = -1;
  return nodo;
}

// --- Prepara tu entorno: 7 pasos antes de W01 --------------------------------------------------------------
function entornoOk() {
  const en = estado.progreso && estado.progreso.entorno;
  return Boolean(en && en.ok);
}

// Preparado = servidor conectado y diagnóstico del entorno en verde, leído del servidor (no de la copia local).
function preparado() {
  return conexion.fase === "conectado" && entornoOk() && !(estado.progreso && estado.progreso.desde_cache);
}

function estadoPaso(n) {
  const visto = Boolean(leerPrefs().preparar && leerPrefs().preparar[n]);
  // Los pasos 5 a 7 se marcan hechos solo con evidencia (el diagnóstico o la conexión), no por haberlos leído.
  if (n === 5) return entornoOk() ? "superado" : (estado.progreso && estado.progreso.entorno) || visto ? "en_curso" : "prep";
  if (n === 6) return ["conectado", "falta_codigo"].includes(conexion.fase) ? "superado" : visto ? "en_curso" : "prep";
  if (n === 7) return conexion.fase === "conectado" ? "superado" : visto ? "en_curso" : "prep";
  return visto ? "superado" : "prep";
}

function selectorSistema(alCambiar) {
  const actual = sistema();
  return el("div", { class: "selector-sistema", role: "group", "aria-label": "Tu sistema operativo" },
    el("span", { class: "selector-titulo" }, "Comandos para"),
    [["mac", "macOS"], ["windows", "Windows"], ["linux", "Linux"]].map(([id, texto]) => el("button", {
      type: "button", "aria-pressed": String(actual === id),
      onclick: () => { guardarPrefs({ sistema: id }); alCambiar(); anunciar("Comandos para " + texto + "."); },
    }, texto)));
}

function listaComandos(comandos) {
  return el("ol", { class: "lista-comandos" }, comandos.map((c) => el("li", null,
    comando(c.cmd), el("p", { class: "comando-que" }, rico(adaptar(c.que))))));
}

function problemas(lista) {
  if (!lista || !lista.length) return null;
  return el("details", { class: "problemas" }, el("summary", null, "Si algo sale distinto"),
    el("dl", null, lista.map((x) => [el("dt", null, rico(adaptar(x.si))), el("dd", null, rico(adaptar(x.haz)))])));
}

function pintarDiagnostico(zona) {
  const en = estado.progreso && estado.progreso.entorno;
  const actividad = estado.progreso && estado.progreso.actividad;
  if (conexion.fase !== "conectado") {
    poner(zona, el("p", { class: "veredicto espera" }, "Todavía no puedo leer tu terminal"),
      el("p", { class: "panel-texto" }, en ? "Último resultado que leí: " + (en.ok ? "entorno listo" : "con fallas") + " (" + hora(en.fecha) + "). " +
        "Conecta el servidor para ver el actual." : "Cuando conectes el servidor (pasos 6 y 7), aquí aparece el resultado de este comando."));
    return;
  }
  if (actividad && actividad.orden === "entorno" && actividad.estado === "en_curso") {
    poner(zona, el("p", { class: "veredicto espera" }, el("span", { class: "pulso", "aria-hidden": "true" }), "Tu terminal está comprobando el entorno…"));
    return;
  }
  if (!en) {
    poner(zona,
      el("p", { class: "veredicto espera" }, el("span", { class: "pulso", "aria-hidden": "true" }), "Esperando tu terminal"),
      el("p", { class: "panel-texto" }, "Todavía no comprobaste el entorno. Ejecuta el comando: el resultado aparece aquí solo."));
    return;
  }
  const filas = Array.isArray(en.comprobaciones) ? en.comprobaciones
    : (Array.isArray(en.salida) ? en.salida : []).map((l) => { const m = String(l).match(/^(OK|FALLA|AVISO)\s*·\s*(.+)$/); return m ? { estado: m[1], que: m[2] } : null; }).filter(Boolean);
  poner(zona,
    el("p", { class: "veredicto " + (en.ok ? "ok" : "mal") }, en.ok ? "✓ Entorno listo" : "✗ El entorno tiene fallas"),
    el("p", { class: "panel-texto" }, "Python " + (en.python || "?") + " · comprobado a las " + hora(en.fecha)),
    el("ul", { class: "resultado-lista" }, filas.map((f) => {
      const tipo = f.estado === "FALLA" ? "mal" : f.estado === "AVISO" ? "aviso" : "ok";
      return el("li", { class: tipo }, el("span", { class: "marca-" + tipo, "aria-label": f.estado.toLowerCase() }, tipo === "mal" ? "✗" : tipo === "aviso" ? "!" : "✓"),
        el("span", null, f.que, f.como ? el("span", { class: "como-resolver" }, "→ " + f.como) : null));
    })),
    en.ok ? null : el("p", { class: "panel-pie" }, "Resuelve las líneas marcadas y vuelve a ejecutar el comando."));
}

function panelConexion() {
  const zona = el("div", { class: "panel-conexion", "aria-live": "polite" });
  const entrada = el("input", { type: "text", id: "codigo-conexion", class: "campo-codigo", autocomplete: "off", spellcheck: "false",
    placeholder: "8765-…", "aria-describedby": "ayuda-codigo" });
  const mensaje = el("p", { class: "nota", id: "ayuda-codigo" }, "Es la última línea que imprimió el servidor: un número, un guion y un código.");
  function conectar() {
    const datos = leerCodigo(entrada.value);
    if (!datos) {
      mensaje.textContent = "Ese código no tiene la forma esperada: número de puerto, guion y 32 letras y números (por ejemplo 8765-3f2a…).";
      mensaje.className = "nota nota-error";
      return;
    }
    guardarPrefs({ conexion: datos });
    entrada.value = "";
    mensaje.textContent = "Código guardado en este navegador. Conectando…";
    mensaje.className = "nota";
    cambiarFase("conectando");
    reintentarAhora();
  }
  entrada.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); conectar(); } });
  const formulario = el("div", { class: "codigo-form" },
    el("label", { for: "codigo-conexion" }, "Código de conexión"),
    el("div", { class: "codigo-fila" }, entrada, el("button", { type: "button", class: "boton-principal", onclick: conectar }, "Conectar")),
    mensaje);
  function pintar() {
    const [tipo, texto] = FASES[conexion.fase];
    const checks = [
      [conexion.fase === "conectado", "Servidor local conectado", "#/preparar/6"],
      [entornoOk() && conexion.fase === "conectado", "Entorno comprobado (paso 5)", "#/preparar/5"],
    ];
    poner(zona,
      el("p", { class: "estado-grande " + tipo }, el("span", { class: "punto-conexion", "aria-hidden": "true" }), texto),
      el("p", { class: "panel-texto" }, textoConexion()),
      el("p", { class: "nota" }, "Esta página: ", el("code", null, location.origin), " · servidor buscado en ", el("code", null, "127.0.0.1:" + puertoActual())),
      conexion.fase === "conectado" ? null : formulario,
      conexion.fase === "conectado" ? null : el("p", { class: "acciones-panel" }, el("button", { type: "button", class: "boton-secundario",
        onclick: () => { cambiarFase("conectando"); reintentarAhora(); } }, "Probar de nuevo")),
      el("ul", { class: "checklist" }, checks.map(([ok, t, href]) => el("li", { class: ok ? "ok" : "" }, icono(ok ? "superado" : "prep"), el("a", { href }, t),
        el("span", { class: "solo-lector" }, ok ? " (listo)" : " (pendiente)")))),
      preparado()
        ? el("p", { class: "acciones" }, el("a", { class: "boton-principal", href: "#/w01" }, "Todo listo · empezar W01 →"))
        : el("p", { class: "nota" }, "El botón para empezar aparece cuando el servidor está conectado y el entorno comprobado. Mientras tanto, puedes leer la lección."));
  }
  pintar();
  return { nodo: zona, pintar };
}

function paginaPrepararInicio() {
  const P = estado.leccion.preparar;
  const nodo = el("div", { class: "pagina-lectura" },
    cabecera("Antes de empezar", P.titulo, P.subtitulo),
    esSafari() ? el("p", { class: "aviso aviso-error" }, rico(P.pasos[6].navegadores)) : null,
    el("div", { class: "trio" },
      el("div", { class: "pieza pieza-editor" }, el("p", null, rico(P.como[1]))),
      el("div", { class: "pieza pieza-terminal" }, el("p", null, rico(P.como[2]))),
      el("div", { class: "pieza pieza-pagina" }, el("p", null, rico(P.como[0])))),
    el("ol", { class: "pasos-preparar" }, P.pasos.map((paso, i) => el("li", { class: "paso-" + estadoPaso(i + 1) },
      el("a", { href: "#/preparar/" + (i + 1) }, icono(estadoPaso(i + 1)), el("span", { class: "paso-num" }, String(i + 1)),
        el("span", { class: "tarjeta-texto" }, el("strong", null, paso.titulo), el("span", { class: "sub" }, rico(adaptar(paso.lead.split(". ")[0] + ".")))))))),
    el("p", { class: "acciones" }, preparado()
      ? el("a", { class: "boton-principal", href: "#/w01" }, "Ya está todo listo · empezar W01 →")
      : el("a", { class: "boton-principal", href: "#/preparar/1" }, "Empezar: paso 1 →")),
    pieNavegacion(null, ["#/preparar/1", "Paso 1 · " + P.pasos[0].titulo]));
  return { titulo: P.titulo, nodo, alConectar: () => navegar(false, true), refrescar: (cambio) => { if (cambio) navegar(false, true); } };
}

function paginaPreparar(n) {
  const P = estado.leccion.preparar;
  const paso = P.pasos[n - 1];
  const cuerpo = el("div");
  const zonaDiagnostico = el("div", { "aria-live": "polite" });
  const conexionPanel = n === 7 ? panelConexion() : null;
  function pintar() {
    const so = sistema();
    const partes = [];
    if (paso.comandos) partes.push(bloque("turno", "En tu terminal", null, listaComandos(paso.comandos),
      paso.espera ? el("p", { class: "espera" }, el("strong", null, "Lo que deberías ver: "), rico(adaptar(paso.espera))) : null));
    if (paso.prerrequisitos) {
      const pr = paso.prerrequisitos;
      partes.push(bloque("teoria", "Requisito del taller", pr.titulo,
        el("p", null, rico(pr.intro)),
        el("ol", { class: "lista-requisitos" }, pr.lista.map((x) => el("li", null, rico(x)))),
        el("p", null, rico(pr.no_supone)),
        el("p", { class: "nota" }, rico(pr.diagnostico), " ", el("a", { href: "#/python" }, "Ir al diagnóstico de entrada →"))));
    }
    if (paso.alternativa) partes.push(el("p", { class: "nota" }, rico(paso.alternativa), " ",
      estado.config.repo_url ? el("a", { href: estado.config.repo_url, rel: "noopener noreferrer", target: "_blank" }, "Abrir el repositorio ↗") : null));
    if (n === 2 && !estado.config.repo_url) partes.push(el("p", { class: "aviso aviso-error" },
      "La dirección del repositorio no está configurada en esta plataforma (ORIGAMI_REPO_URL). Avisa a quien facilita."));
    if (n === 2 && estado.config.repo_url) partes.push(el("p", null, "Repositorio: ",
      el("a", { href: estado.config.repo_url, rel: "noopener noreferrer", target: "_blank" }, estado.config.repo_url + " ↗")));
    const nota = paso.notas && (paso.notas[so] || paso.notas.todos);
    if (nota) partes.push(el("p", { class: "aviso" }, rico(adaptar(nota))));
    if (paso.opcional) partes.push(bloque("ejemplo", "Opcional", paso.opcional.titulo, el("p", null, rico(paso.opcional.texto)),
      listaComandos(paso.opcional.comandos[so] || paso.opcional.comandos.mac), el("p", { class: "nota" }, rico(paso.opcional.pie))));
    if (n === 7) {
      partes.push(el("p", { class: "aviso" }, rico(paso.permiso)));
      partes.push(el("p", { class: esSafari() ? "aviso aviso-error" : "nota" }, rico(paso.navegadores)));
    }
    partes.push(problemas(paso.problemas));
    poner(cuerpo, ...partes);
  }
  pintar();
  pintarDiagnostico(zonaDiagnostico);
  const anterior = n > 1 ? ["#/preparar/" + (n - 1), "Paso " + (n - 1) + " · " + P.pasos[n - 2].titulo] : ["#/preparar", P.titulo];
  const siguiente = n < P.pasos.length ? ["#/preparar/" + (n + 1), "Paso " + (n + 1) + " · " + P.pasos[n].titulo] : ["#/w01", "Introducción de W01"];
  const lateral = n === 5
    ? el("aside", { class: "panel-lateral", "aria-label": "Resultado de la comprobación del entorno" },
      el("div", { class: "panel-terminal" },
        el("div", { class: "panel-cabecera" }, el("span", { class: "puntos", "aria-hidden": "true" }), el("strong", null, "Lo que dijo tu terminal")),
        el("div", { class: "panel-cuerpo" }, comando("python comprobar.py entorno"), zonaDiagnostico)))
    : n === 7 ? el("aside", { class: "panel-lateral", "aria-label": "Estado de la conexión" },
      el("div", { class: "panel-terminal" },
        el("div", { class: "panel-cabecera" }, el("span", { class: "puntos", "aria-hidden": "true" }), el("strong", null, "Conexión con tu servidor")),
        el("div", { class: "panel-cuerpo" }, conexionPanel.nodo, el("h3", { class: "subtitulo" }, "Diagnóstico del entorno"), zonaDiagnostico)))
      : null;
  const nodo = el("div", { class: lateral ? "pagina-con-panel" : "pagina-lectura" },
    el("div", { class: "columna-principal" },
      cabecera("Prepara tu entorno · paso " + n + " de " + P.pasos.length, paso.titulo, adaptar(paso.lead), selectorSistema(pintar)),
      cuerpo,
      pieNavegacion(anterior, siguiente)),
    lateral);
  return {
    titulo: "Paso " + n + " · " + paso.titulo,
    nodo,
    alConectar: () => { if (conexionPanel) conexionPanel.pintar(); pintarDiagnostico(zonaDiagnostico); pintarNavegacion(); },
    refrescar: (cambio) => { if (cambio) { if (conexionPanel) conexionPanel.pintar(); pintarDiagnostico(zonaDiagnostico); } },
  };
}

// --- Página: introducción de W01 ------------------------------------------------------------------------
function flujoW01(pasos) {
  return el("ol", { class: "flujo-mini", "aria-label": "Lo que hace tu programa en W01" }, pasos.map((p, i) =>
    el("li", { class: "flujo-paso flujo-" + p.id }, el("span", { class: "flujo-num", "aria-hidden": "true" }, String(i + 1)),
      el("strong", null, p.titulo), el("span", null, p.texto))));
}

function tarjetasRetos() {
  const lista = el("ol", { class: "lista-retos" });
  function pintar() {
    poner(lista, retosW01().map((clave, i) => el("li", null,
      el("a", { class: "tarjeta-reto", href: RUTA_DE_RETO[clave] },
        el("span", { class: "numero-reto", "aria-hidden": "true" }, String(i + 1)),
        el("span", { class: "tarjeta-texto" },
          el("strong", null, nombreReto(clave) + " · " + estado.mapa.retos[clave].titulo),
          el("span", { class: "sub" }, rico(estado.leccion.retos[clave].mision)),
          el("span", { class: "sub" }, el("code", null, estado.mapa.retos[clave].funcion + "()"))),
        insignia(clave)))));
  }
  pintar();
  return { lista, pintar };
}

function paginaIntro() {
  const E = estado.leccion.etapa;
  const retos = tarjetasRetos();
  const nodo = el("div", { class: "pagina-lectura" },
    cabecera("Etapa 1 de 6 · " + E.duracion + " · archivo " + E.archivo, E.titulo, E.construiras),
    el("blockquote", { class: "cita" }, el("span", { class: "cita-etiqueta" }, "La pregunta de esta etapa"), rico(E.pregunta)),
    bloque("ejemplo", "Lo que vas a construir", "Tu programa, de la pregunta a la respuesta", flujoW01(E.flujo),
      el("p", { class: "nota" }, "Los pasos 2, 3 y 4 son tus tres microdesafíos. Lo demás ya viene preparado.")),
    el("section", { class: "seccion" },
      el("h2", null, "Cómo se recorre esta lección"),
      el("ol", { class: "recorrido" }, E.recorrido.map(([t, x], i) => el("li", null, el("span", { class: "recorrido-num" }, String(i + 1)),
        el("strong", null, t), el("span", null, x))))),
    E.tiempo ? el("p", { class: "aviso aviso-ambar" }, el("strong", null, "Sobre el tiempo. "), rico(E.tiempo)) : null,
    E.cadena ? bloque("teoria", "La idea de todo W01", E.cadena.titulo,
      el("p", null, rico(E.cadena.texto)),
      el("ol", { class: "cadena" }, E.cadena.pasos.map((x) => el("li", null, rico(x)))),
      el("p", { class: "nota" }, rico(E.cadena.nota), " ", el("a", { href: "#/w01/mapa" }, "Míralo en el código: El recorrido del dato →"))) : null,
    partesPython().length ? el("section", { class: "seccion" },
      el("h2", null, "Antes del taller · El Python de W01"),
      el("p", null, "Cada línea que escribes en W01 junta varias piezas de Python. Empieza por el diagnóstico de entrada, sin nota: te dice qué partes conviene reforzar."),
      tarjetasPython()) : null,
    el("section", { class: "seccion" },
      el("h2", null, "El recorrido del dato"),
      el("p", null, rico("`provider.py` completo, en el orden en que se ejecuta: qué hace cada función, qué tipo de dato pasa de una a otra y dónde están tus tres regiones.")),
      el("p", null, el("a", { class: "boton-suave", href: "#/w01/mapa" }, "Abrir El recorrido del dato →"))),
    el("section", { class: "seccion" },
      el("h2", null, "Aprende · 6 ideas"),
      el("p", null, "No hace falta saber de APIs, HTTP ni JSON: cada idea parte de un problema y termina en el lugar del código donde la usas."),
      el("ol", { class: "rejilla-conceptos" }, conceptos().map((c, i) => el("li", null,
        el("a", { class: "tarjeta-concepto" + (conceptoVisto(c.id) ? " vista" : ""), href: "#/w01/aprende/" + (i + 1) },
          el("span", { class: "concepto-num" }, String(i + 1)),
          el("span", { class: "tarjeta-texto" }, el("strong", null, c.titulo), el("span", { class: "sub" }, c.resumen)),
          conceptoVisto(c.id) ? el("span", { class: "visto" }, icono("visto"), el("span", { class: "solo-lector" }, "leída")) : null))))),
    prediccion("w01_minimo", E.prediccion),
    el("section", { class: "seccion" },
      el("h2", null, "Construye · 3 microdesafíos"),
      el("p", null, "Los tres están en ", el("code", null, E.archivo), ". Hazlos en orden: siguen el camino del dato, de armar el pedido a leer la respuesta. Cada uno se comprueba solo en tu terminal, sin esperar a los otros."),
      retos.lista),
    el("div", { class: "rejilla-2" },
      el("div", { class: "tarjeta" }, el("h3", null, "Al terminar W01"), el("p", null, rico(E.resultado.intro)),
        el("ul", null, E.resultado.lista.map((o) => el("li", null, rico(o)))), el("p", { class: "nota" }, rico(E.resultado.nota))),
      el("div", { class: "tarjeta" }, el("h3", null, "Ya viene preparado"), el("p", null, rico(E.preparado)),
        el("h3", null, "Lo que W01 no cubre"), el("p", { class: "nota" }, rico(E.fuera)))),
    el("p", { class: "acciones" }, el("a", { class: "boton-principal", href: "#/w01/mapa" }, "Siguiente: El recorrido del dato →")),
    pieNavegacion(partesPython().length ? ["#/python", "El Python de W01"] : ["#/preparar", "Prepara tu entorno"], ["#/w01/mapa", "El recorrido del dato"]));
  return { titulo: "W01 · " + E.titulo, nodo, refrescar: (cambio) => { if (cambio) retos.pintar(); } };
}

// --- Página: El recorrido del dato (D-129) ------------------------------------------------------------------
// provider.py de principio a fin, en orden de ejecución. Con #/w01/mapa/1.x resalta los pasos de ese microdesafío.
function paginaMapa(resaltado = null) {
  const M = estado.leccion.mapa;
  const etiquetaReto = (clave) => "W01." + clave.split(".")[1];
  const esTuyo = (texto) => resaltado ? String(texto).includes(etiquetaReto(resaltado)) : /W01\.\d/.test(String(texto));
  const tramos = el("ol", { class: "tramos" }, M.tramos.map((t, i) => {
    const tuyo = t.quien !== "preparado";
    const enfocado = resaltado && t.quien === resaltado;
    return el("li", { class: "tramo" + (tuyo ? " tramo-tuyo" : "") + (enfocado ? " tramo-enfocado" : ""), id: enfocado ? "tramo-enfocado" : null, tabindex: enfocado ? "-1" : null },
      el("div", { class: "tramo-cabecera" }, el("span", { class: "tramo-num" }, String(i + 1)), el("h3", null, rico(t.donde)),
        tuyo ? el("a", { class: "insignia-tuya", href: RUTA_DE_RETO[t.quien] }, "Tu " + etiquetaReto(t.quien) + " →") : el("span", { class: "insignia-preparado" }, "Preparado")),
      el("p", null, rico(t.que)),
      el("p", { class: "tramo-tipos" }, el("span", null, el("strong", null, "Entra: "), rico(t.entra)), el("span", { "aria-hidden": "true" }, "→"),
        el("span", null, el("strong", null, "Sale: "), rico(t.sale))),
      bloqueCodigo(t.codigo.split("\n"), { numeros: false, etiqueta: "Fragmento real de provider.py" }));
  }));
  const nodo = el("div", { class: "pagina-lectura pagina-mapa" },
    cabecera("W01 · antes de Aprende", M.titulo, M.lead),
    resaltado ? el("p", { class: "aviso" }, "Resaltados: los pasos de tu ", el("strong", null, etiquetaReto(resaltado)), ". ",
      el("a", { href: RUTA_DE_RETO[resaltado] }, "Volver al microdesafío →"), " · ", el("a", { href: "#/w01/mapa" }, "Ver sin resaltar")) : null,
    indiceNiveles([["mapa-adaptador", "El adaptador"], ["mapa-tramos", "El camino, función por función"], ["mapa-responsables", "Quién hace qué"],
      ["mapa-pasos", "Los 13 pasos"], ["mapa-comprueba", "Comprueba"]]),
    conId("mapa-adaptador", bloque("teoria", "La pieza que construyes", "Un adaptador entre dos sistemas",
      el("p", null, rico(M.adaptador.texto)),
      el("ol", { class: "capas" }, M.adaptador.capas.map(([n, x]) => el("li", null, el("strong", null, rico(n)), el("span", null, rico(x))))))),
    conId("mapa-tramos", el("section", { class: "seccion" },
      el("h2", null, "El camino, función por función"),
      el("p", null, "En el orden en que se ejecuta. Tus tres regiones están marcadas; el resto ya viene escrito y puedes leerlo en tu editor."),
      tramos)),
    conId("mapa-responsables", bloque("relacion", "Responsabilidades", M.responsabilidades.titulo,
      tablaTrazado(M.responsabilidades, { resaltar: (fila) => esTuyo(fila[1]), clase: "tabla-mapa" }))),
    conId("mapa-pasos", bloque("partes", "Paso a paso", M.pasos.titulo,
      el("p", null, "Cada fila es una expresión del camino: qué tipo de valor había antes, qué operación ocurre y qué tipo queda después."),
      tablaTrazado(M.pasos, { resaltar: (fila) => esTuyo(fila[4]), clase: "tabla-mapa" }),
      el("h3", { class: "subtitulo" }, "Una línea, de adentro hacia afuera"),
      bloqueCodigo([M.adentro_afuera.codigo], { numeros: false, etiqueta: "Línea de enviar()" }),
      el("p", null, rico(M.adentro_afuera.texto)))),
    prediccion("mapa_loads", M.prediccion),
    conId("mapa-comprueba", bloqueActividad("mapa_act", M.actividad)));
  nodo.append(pieNavegacion(["#/w01", "Introducción de W01"], ["#/w01/aprende/1", "Aprende 1 · " + conceptos()[0].titulo]));
  if (resaltado) requestAnimationFrame(() => { const t = document.getElementById("tramo-enfocado"); if (t) t.scrollIntoView({ block: "start" }); });
  return { titulo: M.titulo + (resaltado ? " · " + etiquetaReto(resaltado) : ""), nodo, refrescar: () => {} };
}

// --- Página: un concepto ---------------------------------------------------------------------------------
function ejemploConcepto(ej) {
  const etiqueta = (t) => el("p", { class: "codigo-titulo" }, rico(t));
  switch (ej.tipo) {
    case "diagrama":
      return el("div", { class: "diagrama-lados", role: "img", "aria-label": ej.izquierda.titulo + " y " + ej.derecha.titulo },
        el("div", { class: "caja caja-python" }, el("strong", null, ej.izquierda.titulo), el("span", null, ej.izquierda.texto)),
        el("div", { class: "ida-vuelta" }, el("span", { class: "ida" }, rico(ej.ida), " →"), el("span", { class: "vuelta" }, "← ", rico(ej.vuelta))),
        el("div", { class: "caja caja-modelo" }, el("strong", null, ej.derecha.titulo), el("span", null, ej.derecha.texto)));
    case "codigo_doble":
      return el("div", { class: "rejilla-2 ejemplo-doble" },
        el("div", null, etiqueta(ej.izquierda.titulo), bloqueCodigo(ej.izquierda.codigo.split("\n"), { numeros: false, etiqueta: ej.izquierda.titulo })),
        el("div", null, etiqueta(ej.derecha.titulo), bloqueCodigo(ej.derecha.codigo.split("\n"), { numeros: false, etiqueta: ej.derecha.titulo })));
    case "tabla":
      return el("div", { class: "tabla-envoltura" }, el("table", { class: "tabla" },
        ej.titulo ? el("caption", null, rico(ej.titulo)) : null,
        el("thead", null, el("tr", null, ej.columnas.map((c) => el("th", { scope: "col" }, rico(c))))),
        el("tbody", null, ej.filas.map((fila) => el("tr", null, fila.map((celda, i) => i === 0 ? el("th", { scope: "row" }, rico(celda)) : el("td", null, rico(celda))))))));
    default:
      return el("div", null, ej.titulo ? etiqueta(ej.titulo) : null,
        bloqueCodigo(ej.codigo.split("\n"), { numeros: false, etiqueta: ej.titulo || "Ejemplo" }),
        ej.nota ? el("p", { class: "nota" }, rico(ej.nota)) : null);
  }
}

// Pasar el puntero o el foco por una parte resalta sus marcas en el ejemplo.
function enlazarMarcas(raiz) {
  const activar = (n, si) => {
    for (const nodo of raiz.querySelectorAll("[data-marca]")) {
      if (String(nodo.dataset.marca).split(" ").includes(n)) nodo.classList.toggle("resaltada", si);
    }
  };
  for (const item of raiz.querySelectorAll(".partes li[data-parte]")) {
    const n = item.dataset.parte;
    item.addEventListener("mouseenter", () => activar(n, true));
    item.addEventListener("mouseleave", () => activar(n, false));
    item.addEventListener("focusin", () => activar(n, true));
    item.addEventListener("focusout", () => activar(n, false));
  }
}

function paginaConcepto(n) {
  const lista = conceptos();
  const c = lista[n - 1];
  guardarPrefs({ conceptos: { ...leerPrefs().conceptos, [c.id]: true } });
  const puntos = el("ol", { class: "puntos-avance", "aria-label": "Ideas de W01" }, lista.map((x, i) =>
    el("li", null, el("a", { href: "#/w01/aprende/" + (i + 1), class: i + 1 === n ? "actual" : conceptoVisto(x.id) ? "vista" : "",
      "aria-current": i + 1 === n ? "step" : null, "aria-label": "Aprende " + (i + 1) + ": " + x.titulo }, String(i + 1)))));
  const retosQueLoUsan = c.aplicacion.retos.map((clave) => el("a", { class: "chip-reto", href: RUTA_DE_RETO[clave] },
    nombreReto(clave) + " · " + estado.mapa.retos[clave].titulo + " →"));
  const hayVariaciones = (c.variaciones && c.variaciones.length) || (c.ojo && c.ojo.length);
  const niveles = [["nivel-1", "1 · Problema"], ["nivel-2", "2 · Concepto"], ["nivel-3", "3 · Ejemplo"], c.trazado ? ["nivel-4", "4 · Paso a paso"] : null,
    ["nivel-5", "5 · En provider.py"], hayVariaciones ? ["nivel-6", "6 · Variaciones y errores"] : null, c.actividad ? ["nivel-7", "7 · Comprueba"] : null];
  const nodo = el("div", { class: "pagina-lectura pagina-concepto" },
    el("div", { class: "cabecera-concepto" }, el("p", { class: "antetitulo" }, "W01 · Aprende " + n + " de " + lista.length), puntos),
    el("h1", null, rico(c.titulo)),
    indiceNiveles(niveles),
    conId("nivel-1", bloque("problema", "1 · El problema", null, el("p", { class: "lead" }, rico(c.problema)))),
    conId("nivel-2", bloque("teoria", "2 · El concepto", null, c.concepto.map((p) => el("p", null, rico(p))),
      c.definiciones ? [el("h3", { class: "subtitulo" }, "Definiciones"), listaDefiniciones(c.definiciones)] : null,
      c.tabla_tipos ? tablaTrazado(c.tabla_tipos, { clase: "tabla-tipos" }) : null)),
    conId("nivel-3", bloque("ejemplo", "3 · Ejemplo", null, ejemploConcepto(c.ejemplo),
      el("h3", { class: "subtitulo" }, "Parte por parte"),
      el("ol", { class: "partes" }, c.partes.map((p) => el("li", { "data-parte": p.marca || null, tabindex: p.marca ? "0" : null },
        p.marca ? marca(p.marca) : el("span", { class: "marca-vacia", "aria-hidden": "true" }),
        el("span", null, el("strong", null, rico(p.termino)), " — ", rico(p.texto))))),
      c.partes.some((p) => p.marca) ? el("p", { class: "nota" }, "Pasa el puntero (o el foco del teclado) por una parte para verla marcada en el ejemplo.") : null)),
    c.trazado ? conId("nivel-4", bloque("partes", "4 · Paso a paso", null, tablaTrazado(c.trazado))) : null,
    conId("nivel-5", bloque("aplicacion", "5 · En tu provider.py", null,
      el("p", null, rico(c.aplicacion.texto)),
      bloqueCodigo(c.aplicacion.codigo.split("\n"), { numeros: false, etiqueta: "Fragmento real de provider.py" }),
      retosQueLoUsan.length ? el("p", { class: "chips" }, retosQueLoUsan) : null,
      el("h3", { class: "subtitulo" }, "Cómo se conecta"),
      el("p", null, rico(c.relacion)))),
    hayVariaciones ? conId("nivel-6", el("section", { class: "nivel" },
      el("p", { class: "etiqueta etiqueta-problema" }, "6 · Variaciones y errores"),
      c.variaciones && c.variaciones.length ? el("section", { class: "bloque bloque-variaciones" },
        el("h2", null, "¿Qué pasa si…?"),
        el("p", { class: "nota" }, "Predice qué muestra Python y después ábrelo. Puedes probarlo en tu terminal con ", el("code", null, adaptar("{python}")), "."),
        listaVariaciones(c.variaciones)) : null,
      listaOjo(c.ojo))) : null,
    c.actividad ? conId("nivel-7", bloqueActividad("aprende_" + c.id, c.actividad, "7 · Comprueba tu comprensión")) : null,
    pieNavegacion(
      n > 1 ? ["#/w01/aprende/" + (n - 1), "Aprende " + (n - 1) + " · " + lista[n - 2].titulo] : ["#/w01/mapa", "El recorrido del dato"],
      n < lista.length ? ["#/w01/aprende/" + (n + 1), "Aprende " + (n + 1) + " · " + lista[n].titulo]
        : [RUTA_DE_RETO["1.1"], "Construye · W01.1 · " + estado.mapa.retos["1.1"].titulo]));
  enlazarMarcas(nodo);
  return { titulo: "Aprende " + n + " · " + c.titulo, nodo, refrescar: () => {} };
}

// --- Páginas: El Python de W01 (antes del taller) -----------------------------------------------------------
function tarjetasPython() {
  return el("ol", { class: "rejilla-conceptos rejilla-python" }, partesPython().map((p, i) => el("li", null,
    el("a", { class: "tarjeta-concepto tarjeta-python" + (pythonVisto(i + 1) ? " vista" : ""), href: rutaPython(i + 1) },
      el("span", { class: "concepto-num" }, String(i + 1)),
      el("span", { class: "tarjeta-texto" }, el("strong", null, rico(p.titulo)), el("span", { class: "sub" }, rico(p.resumen)),
        el("span", { class: "sub" }, "Lo usas en " + p.retos.map(nombreReto).join(", "))),
      pythonVisto(i + 1) ? el("span", { class: "visto" }, icono("visto"), el("span", { class: "solo-lector" }, "vista")) : null))));
}

// Diagnóstico de entrada (05 §10): tareas, sin nota. Orienta hacia las partes que conviene reforzar (D-126).
function bloqueDiagnostico() {
  const D = estado.leccion.diagnostico;
  if (!D) return null;
  const zonaOrienta = el("div", { class: "orienta", "aria-live": "polite" });
  const zonaEjecutar = el("div", { class: "tarea-ejecutar" });
  const enlaceDe = (r) => r.python ? chipPython(r.python) : r.aprende ? enlaceConcepto(r.aprende) : null;
  function pintar() {
    const resp = leerPrefs().predicciones;
    const respondidas = D.tareas.filter((t) => resp["diag_" + t.id] !== undefined);
    const falladas = D.tareas.filter((t) => resp["diag_" + t.id] !== undefined && resp["diag_" + t.id] !== t.correcta);
    poner(zonaEjecutar, el("p", { class: entornoOk() ? "aviso aviso-exito" : "aviso" },
      el("strong", null, "Tarea 5 de 5 · ejecutar un archivo. "),
      entornoOk() ? "Hecha: tu terminal ejecutó python comprobar.py entorno y el entorno está listo." : rico(adaptar(D.ejecutar)), " ",
      entornoOk() ? null : el("a", { href: "#/preparar/5" }, "Ir al paso 5 →")));
    if (respondidas.length < D.tareas.length) {
      poner(zonaOrienta, el("p", { class: "nota" }, "Responde las " + D.tareas.length + " tareas de arriba para ver por dónde conviene empezar."));
      return;
    }
    if (!falladas.length) {
      poner(zonaOrienta, el("p", { class: "aviso aviso-exito" }, "Las " + D.tareas.length + " coincidieron. Puedes recorrer las cinco partes en orden, " +
        "o usar la pregunta «¿Ya lo sabes?» de cada una para decidir cuáles leer."));
      return;
    }
    const vistos = new Set();
    const enlaces = falladas.map((t) => t.refuerza).filter((r) => { const k = JSON.stringify(r); if (vistos.has(k)) return false; vistos.add(k); return true; });
    poner(zonaOrienta, el("div", { class: "aviso aviso-ambar" },
      el("p", null, el("strong", null, "Por dónde empezar: ")),
      el("p", { class: "chips" }, enlaces.map(enlaceDe)),
      el("p", null, rico(D.si_falta))));
  }
  const tareas = D.tareas.map((t, i) => prediccion("diag_" + t.id, t, {
    etiqueta: "Tarea " + (i + 1) + " de " + (D.tareas.length + 1),
    nota: "Elige una opción. No hay nota: solo sirve para orientarte.",
    alResponder: pintar,
  }));
  pintar();
  const nodo = bloque("diagnostico", "Antes de empezar · sin nota", D.titulo, el("p", null, rico(D.intro)), tareas, zonaEjecutar, zonaOrienta);
  return { nodo, pintar };
}

function paginaPythonInicio() {
  const partes = partesPython();
  const diagnostico = bloqueDiagnostico();
  const nodo = el("div", { class: "pagina-lectura" },
    cabecera("Antes del taller · a tu ritmo", "El Python de W01",
      "Las piezas de Python que usa `provider.py`, una por una, antes de juntarlas en los microdesafíos."),
    bloque("problema", "Por qué esta parte", null,
      el("p", { class: "lead" }, rico("En W01 escribes pocas líneas, pero cada una junta varias piezas: la función de un módulo, un argumento con nombre, un `with`, bytes. Si las ves todas por primera vez dentro del microdesafío, son demasiadas a la vez."))),
    diagnostico ? diagnostico.nodo : null,
    el("section", { class: "seccion" },
      el("h2", null, "Cómo se recorre cada parte"),
      el("p", null, "Empieza con una pregunta, «¿Ya lo sabes?», por si ya dominas esa pieza. Después, siempre en el mismo orden:"),
      el("ol", { class: "recorrido" }, [
        ["El problema", "qué falla en provider.py si no conoces la pieza."],
        ["El concepto", "la idea y sus definiciones formales."],
        ["Ejemplo resuelto", "un ejemplo independiente, con cada paso rotulado."],
        ["Paso a paso", "qué valor y qué tipo hay antes y después de cada instrucción."],
        ["En tu provider.py", "dónde aparece, qué recibe, qué produce y qué pasa si cambia."],
        ["Variaciones y errores", "predice, prueba en tu terminal y mira qué falla."],
        ["Comprueba tu comprensión", "una actividad con respuesta inmediata y una explicación con tus palabras."],
      ].map(([t, x], i) => el("li", null, el("span", { class: "recorrido-num" }, String(i + 1)), el("strong", null, t), el("span", null, x))))),
    el("section", { class: "seccion" }, el("h2", null, "Las " + partes.length + " partes"), tarjetasPython()),
    el("p", { class: "nota" }, "Esta parte no es un curso de Python: cubre solo lo que usa W01. Sus actividades no tienen nota y lo que respondes queda en este navegador."),
    el("p", { class: "acciones" }, el("a", { class: "boton-principal", href: rutaPython(1) }, "Empezar: Python 1 →")),
    pieNavegacion(["#/preparar", "Prepara tu entorno"], [rutaPython(1), "Python 1 · " + sinMarcas(partes[0].titulo)]));
  return { titulo: "El Python de W01", nodo, alConectar: () => diagnostico && diagnostico.pintar(), refrescar: () => diagnostico && diagnostico.pintar() };
}

function paginaPython(n) {
  const partes = partesPython();
  const p = partes[n - 1];
  guardarPrefs({ python: { ...leerPrefs().python, [n]: true } });
  const puntos = el("ol", { class: "puntos-avance", "aria-label": "Partes de El Python de W01" }, partes.map((x, i) =>
    el("li", null, el("a", { href: rutaPython(i + 1), class: i + 1 === n ? "actual" : pythonVisto(i + 1) ? "vista" : "",
      "aria-current": i + 1 === n ? "step" : null, "aria-label": "Python " + (i + 1) + ": " + sinMarcas(x.titulo) }, String(i + 1)))));
  const siguiente = n < partes.length ? [rutaPython(n + 1), "Python " + (n + 1) + " · " + sinMarcas(partes[n].titulo)] : ["#/w01", "W01 · Introducción"];
  const niveles = [["nivel-1", "1 · Problema"], ["nivel-2", "2 · Concepto"], ["nivel-3", "3 · Ejemplo"], p.trazado ? ["nivel-4", "4 · Paso a paso"] : null,
    ["nivel-5", "5 · En provider.py"], ["nivel-6", "6 · Variaciones y errores"], p.actividad ? ["nivel-7", "7 · Comprueba"] : null];
  const nodo = el("div", { class: "pagina-lectura pagina-concepto pagina-python" },
    el("div", { class: "cabecera-concepto" }, el("p", { class: "antetitulo" }, "El Python de W01 · parte " + n + " de " + partes.length), puntos),
    el("h1", null, rico(p.titulo)),
    el("p", { class: "chips" }, el("span", { class: "chips-titulo" }, "Lo usas en:"),
      p.retos.map((clave) => el("a", { class: "chip-reto", href: RUTA_DE_RETO[clave] }, nombreReto(clave) + " · " + estado.mapa.retos[clave].titulo))),
    prediccion("py" + n + "_sabes", p.sabes, {
      etiqueta: "¿Ya lo sabes?",
      nota: "Una pregunta para saber si necesitas esta parte. No hay puntaje.",
      alAcertar: el("p", { class: "aviso aviso-exito" }, "Lo sabes: puedes ", el("a", { href: siguiente[0] }, "saltar a " + siguiente[1] + " →"),
        " o seguir: la actividad del final (nivel 7) te dice si de verdad la dominas."),
      alFallar: el("p", { class: "aviso" }, "Esta parte es para ti: sigue leyendo."),
    }),
    indiceNiveles(niveles),
    conId("nivel-1", bloque("problema", "1 · El problema", null, el("p", { class: "lead" }, rico(p.problema || p.resumen)))),
    conId("nivel-2", bloque("python", "2 · El concepto", null, p.idea.map((x) => el("p", null, rico(x))),
      p.definiciones ? [el("h3", { class: "subtitulo" }, "Definiciones"), listaDefiniciones(p.definiciones)] : null)),
    conId("nivel-3", bloque("ejemplo", "3 · Ejemplo resuelto", p.ejemplo.titulo,
      bloqueCodigo(p.ejemplo.codigo.split("\n"), { numeros: false, etiqueta: sinMarcas(p.ejemplo.titulo) }),
      el("ol", { class: "partes pasos-ejemplo" }, p.ejemplo.pasos.map((x) => el("li", { "data-parte": x.marca, tabindex: "0" }, marca(x.marca),
        el("span", null, el("strong", null, x.etiqueta), " — ", rico(x.texto))))),
      el("p", { class: "nota" }, "Cada número une un paso con su línea. Pasa el puntero (o el foco del teclado) por un paso para verla marcada."))),
    p.trazado ? conId("nivel-4", bloque("partes", "4 · Paso a paso", null, tablaTrazado(p.trazado))) : null,
    conId("nivel-5", bloque("aplicacion", "5 · En tu provider.py", p.en_provider.titulo,
      bloqueCodigo(p.en_provider.codigo.split("\n"), { numeros: false, etiqueta: "Fragmento de provider.py" }),
      el("p", null, rico(p.en_provider.texto)),
      fichaProvider(p.en_provider))),
    conId("nivel-6", el("section", { class: "nivel" },
      el("p", { class: "etiqueta etiqueta-problema" }, "6 · Variaciones y errores"),
      prediccion("py" + n + "_predice", p.predice),
      pruebaEnTerminal(p.prueba, "Pruébalo · opcional", "En tu terminal"),
      p.variaciones ? el("section", { class: "bloque bloque-variaciones" },
        el("h2", null, "¿Qué pasa si…?"),
        el("p", { class: "nota" }, "Lee cada caso, predice qué muestra Python y después ábrelo. Todas las salidas son las reales del intérprete."),
        listaVariaciones(p.variaciones)) : null,
      listaOjo(p.ojo))),
    p.actividad ? conId("nivel-7", bloqueActividad("py" + n + "_act", p.actividad, "7 · Comprueba tu comprensión")) : null,
    pieNavegacion(n > 1 ? [rutaPython(n - 1), "Python " + (n - 1) + " · " + sinMarcas(partes[n - 2].titulo)] : ["#/python", "El Python de W01"], siguiente));
  enlazarMarcas(nodo);
  return { titulo: "Python " + n + " · " + sinMarcas(p.titulo), nodo, refrescar: () => {} };
}

// --- Página: microdesafío --------------------------------------------------------------------------------
function filaFallo(fila) {
  const concepto = fila.concepto ? enlaceConcepto(fila.concepto, "Repasa: ") : null;
  return el("li", { class: "fallo" },
    el("p", { class: "fallo-titulo" }, el("span", { class: "marca-mal", "aria-label": "falla" }, "✗"),
      el("span", null, el("span", { class: "fallo-etiqueta" }, "Se esperaba"), fila.que)),
    el("dl", { class: "fallo-detalle" },
      el("dt", null, "Ocurrió"), el("dd", null, fila.explicacion || "La prueba no pasó."),
      fila.donde ? [el("dt", null, "Dónde"), el("dd", null, fila.donde.archivo + ", línea " + fila.donde.linea + ", en " + fila.donde.funcion + "(): ",
        el("code", null, fila.donde.codigo || ""))] : null,
      fila.subcasos && fila.subcasos.length ? [el("dt", null, "Casos"), el("dd", null, fila.subcasos.join(", "))] : null,
      fila.si_falla ? [el("dt", null, "Prueba esto"), el("dd", null, fila.si_falla)] : null),
    concepto ? el("p", { class: "fallo-concepto" }, concepto) : null);
}

// Varias comprobaciones pueden fallar por la misma causa (por ejemplo, un nombre que no existe): se muestra una vez (D-121).
function gruposDeFallas(malas) {
  const grupos = [];
  for (const f of malas) {
    const clave = (f.explicacion || "") + "|" + (f.donde ? f.donde.archivo + ":" + f.donde.linea : "");
    const grupo = grupos.find((g) => g.clave === clave);
    if (grupo) grupo.filas.push(f);
    else grupos.push({ clave, filas: [f] });
  }
  return grupos;
}

function filaCausa(grupo, i, total) {
  const f = grupo.filas[0];
  if (grupo.filas.length === 1 && total === 1) return filaFallo(f);
  const concepto = f.concepto ? enlaceConcepto(f.concepto, "Repasa: ") : null;
  return el("li", { class: "fallo" },
    el("p", { class: "fallo-titulo" }, el("span", { class: "marca-mal", "aria-label": "falla" }, "✗"),
      el("span", null, el("span", { class: "fallo-etiqueta" }, total > 1 ? "Causa " + (i + 1) + " de " + total : "Una causa"),
        grupo.filas.length > 1 ? "Hace fallar " + grupo.filas.length + " comprobaciones:" : f.que)),
    grupo.filas.length > 1 ? el("ul", { class: "afectadas" }, grupo.filas.map((x) => el("li", null, x.que))) : null,
    el("dl", { class: "fallo-detalle" },
      el("dt", null, "Ocurrió"), el("dd", null, f.explicacion || "La prueba no pasó."),
      f.donde ? [el("dt", null, "Dónde"), el("dd", null, f.donde.archivo + ", línea " + f.donde.linea + ", en " + f.donde.funcion + "(): ",
        el("code", null, f.donde.codigo || ""))] : null,
      f.si_falla ? [el("dt", null, "Prueba esto"), el("dd", null, f.si_falla)] : null),
    concepto ? el("p", { class: "fallo-concepto" }, concepto) : null);
}

// Qué cambió desde la comprobación anterior de este microdesafío (lo calcula la terminal, no esta página).
function cambioDesdeAntes(ultimo) {
  const antes = ultimo.antes;
  if (!antes || antes.total == null) return null;
  const c = ultimo.cambios || {};
  if (antes.pasan === ultimo.pasan && !(c.ahora_pasan || []).length && !(c.dejaron || []).length) return null; // Nada cambió.
  return el("div", { class: "cambio" },
    el("p", null, el("strong", null, "Desde tu comprobación anterior: "), antes.pasan + " de " + antes.total + " → " + (ultimo.pasan ?? 0) + " de " + (ultimo.total ?? 0) + "."),
    lista("cambio-bien", "✓ Ahora pasa", c.ahora_pasan), lista("cambio-mal", "✗ Dejó de pasar", c.dejaron));
  // Hasta dos se nombran; más, solo se cuentan (la lista completa está en las comprobaciones).
  function lista(clase, titulo, cuales) {
    if (!(cuales || []).length) return null;
    return el("p", { class: clase }, titulo + ": " + (cuales.length > 2 ? cuales.length + " comprobaciones" : cuales.join(" · ")));
  }
}

function sinConexionPanel(que) {
  return [el("p", { class: "veredicto espera" }, FASES[conexion.fase][1]),
    el("p", { class: "panel-texto" }, "Para ver " + que + ", esta página necesita tu servidor local. ", el("a", { href: "#/preparar/7" }, "Ver la conexión →"))];
}

function pintarResultado(zona, clave) {
  const guardado = guardadoDe(clave);
  const ultimo = guardado.ultimo;
  const region = guardado.region || {};
  const partes = [];
  if (conexion.fase !== "conectado") {
    partes.push(...sinConexionPanel("lo que dijo tu terminal"));
    if (guardado.estado) partes.push(el("p", { class: "panel-pie" }, "Último estado conocido: " + (ESTADOS[guardado.estado] || guardado.estado) + "."));
    poner(zona, ...partes);
    return;
  }
  const actividad = estado.progreso && estado.progreso.actividad;
  if (actividad && actividad.orden === "comprobar" && actividad.estado === "en_curso" && [clave, clave.split(".")[0]].includes(actividad.objetivo)) {
    partes.push(el("p", { class: "veredicto espera" }, el("span", { class: "pulso", "aria-hidden": "true" }), "Tu terminal está comprobando " + nombreReto(clave) + "…"));
    partes.push(el("p", { class: "panel-texto" }, "Las pruebas se ejecutan en tu computadora. El resultado aparece aquí en cuanto terminen."));
    poner(zona, ...partes);
    return;
  }
  if (!ultimo) {
    partes.push(el("p", { class: "veredicto espera" }, el("span", { class: "pulso", "aria-hidden": "true" }), "Esperando tu terminal"));
    partes.push(el("p", { class: "panel-texto" }, region.estado === "sin_empezar" || !region.estado
      ? "Tu región todavía tiene raise NotImplementedError. Escribe tu código en el editor, guarda y ejecuta el comando."
      : "Ya escribiste en tu región. Ejecuta el comando: el resultado aparece aquí solo."));
    poner(zona, ...partes);
    return;
  }
  if (region.cambio_sin_comprobar) {
    partes.push(el("p", { class: "aviso-panel" }, "↻ Cambiaste tu región después de esta comprobación. Vuelve a ejecutar el comando para ver el resultado nuevo."));
  }
  if (ultimo.sintaxis) {
    const s = ultimo.sintaxis;
    partes.push(el("p", { class: "veredicto mal" }, "✗ " + s.archivo + " todavía no es Python válido"));
    partes.push(el("dl", { class: "fallo-detalle" },
      el("dt", null, "Dónde"), el("dd", null, "Línea " + s.linea + ": ", el("code", null, s.codigo || "")),
      el("dt", null, "Python dice"), el("dd", null, s.mensaje),
      el("dt", null, "Prueba esto"), el("dd", null, "Revisa paréntesis, comillas, dos puntos y sangría en esa línea y la anterior.")));
  } else if (ultimo.sin_marcas) {
    partes.push(el("p", { class: "veredicto mal" }, "✗ No encuentro tu región"));
    partes.push(el("p", { class: "panel-texto" }, "Las marcas # >>> TODO W01 y # <<< TODO W01 ubican tu parte: no las borres."));
  } else {
    const evidencia = ultimo.evidencia || [];
    const buenas = evidencia.filter((f) => f.ok);
    const malas = evidencia.filter((f) => !f.ok);
    const contexto = ultimo.contexto || [];
    const contextoMal = contexto.filter((f) => !f.ok);
    partes.push(el("p", { class: "veredicto " + (ultimo.ok ? "ok" : "mal") }, ultimo.ok
      ? "✓ " + nombreReto(clave) + " superado"
      : malas.length === 0 && contextoMal.length
        ? "✗ Tu parte pasa, pero se rompió algo que ya funcionaba"
        : "✗ Todavía no: " + buenas.length + " de " + evidencia.length + " comprobaciones pasan"));
    partes.push(el("div", { class: "medidor", "aria-hidden": "true" },
      evidencia.map((f) => el("span", { class: f.ok ? "ok" : "mal" }))));
    partes.push(cambioDesdeAntes(ultimo));
    if (malas.length) {
      const grupos = gruposDeFallas(malas);
      partes.push(el("p", { class: "titulo-grupo" }, grupos.length === 1
        ? "Lo que falta corregir · " + (malas.length === 1 ? "1 comprobación" : "una causa, " + malas.length + " comprobaciones")
        : "Lo que falta corregir · " + grupos.length + " causas · empieza por la 1"));
      partes.push(el("ul", { class: "lista-fallos" }, grupos.map((g, i) => filaCausa(g, i, grupos.length))));
    }
    if (buenas.length) {
      const lista = el("ul", { class: "resultado-lista" }, buenas.map((f) => el("li", { class: "ok" },
        el("span", { class: "marca-ok", "aria-label": "pasa" }, "✓"), el("span", null, f.que))));
      partes.push(malas.length > 0 && buenas.length > 2
        ? el("details", { class: "funciona" }, el("summary", null, "Lo que ya funciona · " + buenas.length), lista)
        : [el("p", { class: "titulo-grupo" }, "Lo que ya funciona · " + buenas.length), lista]);
    }
    if (contexto.length) {
      partes.push(el("p", { class: "titulo-grupo" }, "Código preparado · no debe romperse"));
      partes.push(el("ul", { class: "resultado-lista" }, contexto.map((f) => f.ok
        ? el("li", { class: "ok" }, el("span", { class: "marca-ok", "aria-label": "pasa" }, "✓"), el("span", null, f.que))
        : filaFallo(f))));
    }
    if (!ultimo.ok && ultimo.nuevo_intento === false && !region.cambio_sin_comprobar) {
      partes.push(el("p", { class: "panel-pie" }, "Era el mismo código que tu intento anterior: no contó como intento nuevo."));
    }
  }
  const intentos = guardado.intentos || 0;
  partes.push(el("p", { class: "panel-pie" }, "Comprobado a las " + hora(ultimo.fecha) + " · " + plural(intentos, "intento", "intentos")));
  poner(zona, ...partes);
}

function pintarVisor(zona, datos, clave) {
  if (!datos) {
    poner(zona, el("p", { class: "nota" }, "Cargando tu código…"));
    return;
  }
  const guardado = guardadoDe(clave);
  const ultimo = guardado.ultimo || {};
  const region = datos.region;
  const pendiente = datos.estado_region === "sin_empezar";
  const fallos = new Set();
  if (ultimo.evidencia && !(guardado.region || {}).cambio_sin_comprobar) {
    for (const fila of ultimo.evidencia) {
      if (!fila.ok && fila.donde && fila.donde.archivo === datos.archivo) fallos.add(fila.donde.linea);
    }
  }
  if (datos.error_sintaxis) fallos.add(datos.error_sintaxis.linea);
  const claseDe = (n) => {
    const clases = [];
    if (region && n >= region.inicio && n <= region.fin) {
      clases.push("region");
      if (pendiente) clases.push("pendiente");
      if (n === region.inicio || n === region.fin) clases.push("marca");
    }
    if (fallos.has(n)) clases.push("error-linea");
    return clases.join(" ");
  };
  const estadoTexto = {
    sin_empezar: "tu región todavía no tiene código",
    modificada: "ya escribiste en tu región",
    sin_marcas: "no encuentro las marcas de tu región",
  }[datos.estado_region] || "";
  poner(zona,
    el("p", { class: "codigo-cabecera" },
      el("span", null, el("strong", null, datos.archivo), " · " + datos.funcion + "() · líneas " + datos.inicio + "–" + datos.fin),
      el("span", { class: "estado-region estado-" + datos.estado_region }, estadoTexto)),
    datos.error_sintaxis ? el("p", { class: "aviso aviso-error" }, "Tu archivo tiene un error de sintaxis en la línea " +
      datos.error_sintaxis.linea + ": " + datos.error_sintaxis.mensaje + ".") : null,
    bloqueCodigo(datos.lineas, { inicio: datos.inicio, claseDe, etiqueta: "Tu código actual en " + datos.archivo }),
    el("p", { class: "nota" }, "Solo lectura: se actualiza cuando guardas el archivo en tu editor. ",
      region ? "Tu región: líneas " + region.inicio + " a " + region.fin + "." : "",
      fallos.size ? " En rojo, la línea donde falló la última comprobación." : ""));
}

function paginaReto(clave) {
  const L = estado.leccion.retos[clave];
  const R = estado.mapa.retos[clave];
  const retos = retosW01();
  const posicion = retos.indexOf(clave);
  const comandoReto = "python comprobar.py " + clave;

  const zonaInsignia = el("span");
  const zonaLineas = el("span", null, "…");
  const zonaVisor = el("div");
  const zonaRuta = el("div");
  const zonaPistas = el("div", { class: "pistas" });
  const zonaLogro = el("div", { "aria-live": "polite" });
  const zonaResultado = el("div", { "aria-live": "polite" });
  let codigo = null;
  let firmaCodigo = "";
  let solucion = null;
  let ultimaFecha = (guardadoDe(clave).ultimo || {}).fecha;
  // Paso 7 (D-132): visible desde el comienzo. Se crea una vez: lo escrito no se pierde al refrescar.
  const cajaExplica = L.explica ? preguntaAbierta(clave, L.explica, { etiqueta: "La decisión" }) : null;
  const cajaFlujo = L.explica_flujo ? preguntaAbierta(clave + "_flujo", L.explica_flujo, { etiqueta: "El recorrido del dato" }) : null;
  const explicado = () => explicacionCompleta(clave);

  function pintarRuta() {
    const prefs = leerPrefs();
    const ruta = prefs.rutas[clave] || L.ruta_sugerida;
    const fallosSeguidos = guardadoDe(clave).fallos_seguidos || 0;
    const cambiar = (valor) => { guardarPrefs({ rutas: { ...leerPrefs().rutas, [clave]: valor } }); pintarRuta(); };
    const boton = (valor, texto, ayuda) => el("button", {
      type: "button", class: "ruta", "aria-pressed": String(ruta === valor), onclick: () => cambiar(valor),
    }, el("strong", null, texto), el("span", null, ayuda), L.ruta_sugerida === valor ? el("span", { class: "sugerida" }, "Sugerida") : null);
    const requisitos = el("ul", { class: "requisitos" }, L.requisitos.map((r) => el("li", null, rico(r))));
    poner(zonaRuta,
      el("div", { class: "rutas", role: "group", "aria-label": "Cómo quieres resolverlo" },
        boton("huecos", "Con huecos", "una plantilla con espacios para completar"),
        boton("cero", "Desde cero", "solo el objetivo y los requisitos")),
      ruta === "huecos"
        ? el("div", { class: "ruta-contenido" },
          el("p", null, "Escribe esto en tu región, en tu editor, y completa cada ", el("code", { class: "tk-hueco" }, "___"),
            ". La plantilla es una guía: esta página no escribe en tus archivos."),
          el("div", { class: "con-copiar" }, bloqueCodigo(L.plantilla.split("\n"), { numeros: false, etiqueta: "Plantilla con huecos" }),
            botonCopiarTexto(L.plantilla, "Copiar plantilla")),
          el("details", null, el("summary", null, "Ver los requisitos"), requisitos))
        : el("div", { class: "ruta-contenido" },
          el("p", null, "Escribe tu región a partir de estos requisitos:"),
          requisitos,
          el("p", { class: "esperado" }, el("strong", null, "Resultado esperado: "), rico(L.esperado)),
          fallosSeguidos >= 2
            ? el("p", { class: "aviso aviso-ambar" }, "Llevas " + fallosSeguidos + " intentos seguidos sin superarlo. ",
              el("button", { type: "button", class: "boton-enlace", onclick: () => cambiar("huecos") }, "Pasar a «Con huecos»"),
              " te muestra la forma, con espacios para completar.")
            : null));
  }

  function pintarPistas() {
    const vistas = leerPrefs().pistas[clave] || 0;
    const guardado = guardadoDe(clave);
    const habilitada = (guardado.intentos || 0) >= 1 || cumplido(clave);
    const verPista = (n) => () => {
      guardarPrefs({ pistas: { ...leerPrefs().pistas, [clave]: Math.max(n, leerPrefs().pistas[clave] || 0) } });
      pintarPistas();
    };
    const pista = (n, titulo) => vistas >= n
      ? el("div", { class: "pista" }, el("h3", null, "Pista " + n + " · " + titulo), el("p", null, rico(L.pistas[n - 1])))
      : el("button", { type: "button", class: "boton-suave", disabled: vistas < n - 1, onclick: verPista(n) },
        "Ver pista " + n + " · " + titulo, vistas < n - 1 ? " (después de la pista " + (n - 1) + ")" : "");
    let bloqueSolucion;
    if (solucion && solucion.disponible) {
      bloqueSolucion = el("div", { class: "pista pista-solucion" },
        el("h3", null, "Solución de referencia · checkpoints/" + solucion.checkpoint),
        el("div", { class: "con-copiar" }, bloqueCodigo(solucion.lineas, { numeros: false, etiqueta: "Solución de referencia" }),
          botonCopiarTexto(solucion.lineas.join("\n"), "Copiar")),
        el("p", { class: "nota" }, "Antes de copiarla, compárala con la tuya y busca la diferencia. Hay otras formas correctas: las comprobaciones miran lo que hace tu código, no cómo está escrito."));
    } else if (habilitada) {
      bloqueSolucion = el("button", {
        type: "button", class: "boton-suave",
        onclick: async () => {
          try {
            solucion = await api("/api/curso/solucion?reto=" + encodeURIComponent(clave));
            guardarPrefs({ soluciones: { ...leerPrefs().soluciones, [clave]: true } });
          } catch (e) { mostrarError(e); }
          pintarPistas();
        },
      }, "Ver la solución de esta región");
    } else {
      bloqueSolucion = el("p", { class: "nota con-icono" }, icono("bloqueado"),
        el("span", null, "La solución se habilita después de tu primer intento: escribe algo en tu región y ejecuta ", el("code", null, comandoReto), "."));
    }
    poner(zonaPistas, pista(1, "dónde mirar"), pista(2, "la forma"), bloqueSolucion);
  }

  function pintarLogro() {
    const valor = estadoDe(clave);
    poner(zonaInsignia, insignia(clave));
    if (!cumplido(clave)) {
      poner(zonaLogro);
      return;
    }
    const siguiente = retos.slice(posicion + 1).concat(retos.slice(0, posicion)).find((r) => !cumplido(r));
    poner(zonaLogro, el("div", { class: "celebracion" },
      el("p", { class: "celebracion-titulo" }, "✓ " + nombreReto(clave) + (valor === "superado" ? " superado" : " al día por checkpoint")),
      valor === "al_dia_por_checkpoint" ? el("p", null, "Tu región es la del checkpoint que recuperaste.") : null,
      el("p", { class: "llevate" }, el("strong", null, "Llévate: "), rico(L.llevate)),
      explicado() ? null : el("p", { class: "aviso" }, el("strong", null, "Falta el paso 7. "),
        "La comprobación dice que tu código hace lo esperado; explicarlo dice que lo entiendes. ",
        el("button", { type: "button", class: "boton-enlace", onclick: () => { const d = document.getElementById("paso-7"); if (d) { d.scrollIntoView({ behavior: "smooth" }); d.focus({ preventScroll: true }); } } }, "Ir a «Explica tu código»"), "."),
      el("p", null, siguiente
        ? el("a", { class: "boton-principal", href: RUTA_DE_RETO[siguiente] }, "Siguiente: " + nombreReto(siguiente) + " →")
        : el("a", { class: "boton-principal", href: "#/w01/ver" }, "Observa al agente con tu código →"))));
  }

  async function cargarCodigo() {
    try {
      const datos = await api("/api/curso/codigo?reto=" + encodeURIComponent(clave));
      const firma = JSON.stringify(datos);
      if (firma !== firmaCodigo) {
        firmaCodigo = firma;
        codigo = datos;
        pintarVisor(zonaVisor, codigo, clave);
        zonaLineas.textContent = codigo.region ? "líneas " + codigo.region.inicio + "–" + codigo.region.fin : "busca la marca";
      }
    } catch (e) {
      firmaCodigo = "";
      if (conexion.fase !== "conectado") poner(zonaVisor, el("p", { class: "nota" }, "Tu código aparece aquí cuando la página está conectada a tu servidor local. ",
        el("a", { href: "#/preparar/7" }, "Ver la conexión →")));
      else mostrarError(e);
    }
  }

  pintarRuta();
  pintarPistas();
  pintarLogro();
  pintarResultado(zonaResultado, clave);
  pintarVisor(zonaVisor, null, clave);
  if (leerPrefs().soluciones[clave] && ((guardadoDe(clave).intentos || 0) >= 1 || cumplido(clave))) {
    api("/api/curso/solucion?reto=" + encodeURIComponent(clave)).then((s) => { solucion = s; pintarPistas(); }).catch(() => {});
  }
  cargarCodigo();

  const anterior = posicion > 0 ? [RUTA_DE_RETO[retos[posicion - 1]], nombreReto(retos[posicion - 1]) + " · " + estado.mapa.retos[retos[posicion - 1]].titulo]
    : ["#/w01/aprende/" + conceptos().length, "Aprende " + conceptos().length];
  const siguiente = posicion < retos.length - 1 ? [RUTA_DE_RETO[retos[posicion + 1]], nombreReto(retos[posicion + 1]) + " · " + estado.mapa.retos[retos[posicion + 1]].titulo]
    : ["#/w01/ver", "Observa al agente"];
  const nodo = el("div", { class: "pagina-con-panel" },
    el("div", { class: "columna-principal" },
      cabecera("W01 · Construye · microdesafío " + (posicion + 1) + " de " + retos.length, nombreReto(clave) + " · " + R.titulo, L.mision, zonaInsignia),
      el("p", null, rico(L.por_que)),
      el("div", { class: "necesitas" },
        L.conceptos && L.conceptos.length ? el("p", { class: "chips" }, el("span", { class: "chips-titulo" }, "Ideas que usa:"), L.conceptos.map((id) => enlaceConcepto(id))) : null,
        L.python && L.python.length ? el("p", { class: "chips" }, el("span", { class: "chips-titulo" }, "Python que usa:"), L.python.map((n) => chipPython(n))) : null),
      zonaLogro,
      bloque("teoria", "1 · Lee", "La función que vas a tocar: `" + R.funcion + "()` en `" + R.archivo + "`",
        el("ol", { class: "lectura" }, (L.lectura || []).map((x) => el("li", { class: x.tuya ? "tuya" : "" },
          el("code", null, x.codigo), el("span", null, x.tuya ? el("strong", null, "Tu parte. ") : null, rico(x.que))))),
        L.preguntas_lectura ? [el("h3", { class: "subtitulo" }, "Antes de seguir, respóndete"),
          el("div", { class: "preguntas-lectura" }, L.preguntas_lectura.map((q) => el("details", { class: "revelar" },
            el("summary", null, rico(q.pregunta)), el("p", null, rico(q.respuesta)))))] : null,
        el("p", { class: "nota" }, "¿Dónde queda esta función en el camino completo? ",
          el("a", { href: "#/w01/mapa/" + clave }, "Míralo en El recorrido del dato →"))),
      L.predice ? prediccion("reto_" + clave + "_predice", L.predice, { etiqueta: "2 · Predice antes de escribir" }) : null,
      L.tabla_python ? bloque("python", "3 · Repasa el Python", "Las piezas de Python de esta región",
        tablaTrazado(L.tabla_python, { clase: "tabla-python" }),
        L.python && L.python.length ? el("p", { class: "chips" }, el("span", { class: "chips-titulo" }, "Si una pieza no te suena:"), L.python.map((n) => chipPython(n))) : null) : null,
      L.plan ? bloque("relacion", "4 · Planifica", "El plan, paso a paso",
        el("ol", { class: "plan" }, L.plan.map((x) => el("li", null, el("span", null, rico(x.paso)),
          el("span", { class: "plan-partes" }, x.partes.map((n) => chipPython(n, true)))))),
        el("p", { class: "nota" }, "Son los pasos, sin el código. Si una pieza no te suena, su parte de «El Python de W01» la explica.")) : null,
      bloque("turno", "5 · Escribe", "Escribe tu parte en tu editor",
        el("ol", { class: "pasos pasos-compactos" },
          el("li", null, "Abre ", el("code", null, R.archivo), " en VS Code (o tu editor)."),
          el("li", null, "Busca la función ", el("code", null, R.funcion + "()"), " y la marca ", el("code", null, "# >>> TODO " + R.region), " · ", zonaLineas, "."),
          el("li", { class: "paso-clave" }, el("strong", null, "Borra la línea "), el("code", null, "raise NotImplementedError(...)"),
            el("strong", null, " y escribe tu código en su lugar"), ", entre las dos marcas. Si la dejas debajo de tu código, Python se detiene ahí. No borres las marcas. Guarda."),
          el("li", null, "Comprueba en tu terminal (paso 6):", comando(comandoReto))),
        el("h3", { class: "subtitulo" }, "Cómo lo resuelves"),
        zonaRuta),
      el("section", { class: "seccion" }, el("h2", null, "Tu código ahora"), zonaVisor),
      conId("paso-7", bloque("actividad", "7 · Explica tu código", "Explica tus decisiones y el recorrido del dato",
        el("p", null, "Pasar la comprobación dice que tu código hace lo esperado; no dice que lo entiendes. Escribe tu explicación ",
          el("strong", null, "cuando quieras: antes, durante o después de escribir el código"), ". Después compárala con una respuesta posible."),
        cajaExplica, cajaFlujo)),
      el("section", { class: "seccion" }, el("h2", null, "Si te atoras"),
        el("p", { class: "nota" }, "Primero la pista 1, después la 2. La solución se habilita tras tu primer intento."), zonaPistas),
      pieNavegacion(anterior, siguiente)),
    el("aside", { class: "panel-lateral", "aria-label": "Resultado de la comprobación" },
      el("div", { class: "panel-terminal" },
        el("div", { class: "panel-cabecera" }, el("span", { class: "puntos", "aria-hidden": "true" }), el("strong", null, "6 · Comprueba · lo que dijo tu terminal")),
        el("div", { class: "panel-cuerpo" }, comando(comandoReto), zonaResultado))));

  return {
    titulo: nombreReto(clave) + " · " + R.titulo,
    nodo,
    alConectar: () => { pintarResultado(zonaResultado, clave); pintarPistas(); firmaCodigo = ""; cargarCodigo(); },
    refrescar: async (cambio) => {
      if (cambio) {
        const fecha = (guardadoDe(clave).ultimo || {}).fecha;
        if (fecha && fecha !== ultimaFecha) {
          ultimaFecha = fecha;
          const u = guardadoDe(clave).ultimo;
          anunciar(u.ok ? nombreReto(clave) + " superado." : "Nueva comprobación: " + (u.pasan ?? 0) + " de " + (u.total ?? 0) + " pasan.");
        }
        pintarResultado(zonaResultado, clave);
        pintarLogro();
        pintarPistas();
        pintarRuta();
        firmaCodigo = "";
      }
      await cargarCodigo();
    },
  };
}

function botonCopiarTexto(texto, etiqueta) {
  const boton = el("button", { type: "button", class: "copiar copiar-bloque" }, etiqueta);
  boton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(texto);
      boton.textContent = "Copiado ✓";
      anunciar("Copiado. Pégalo en tu región, en tu editor.");
    } catch {
      boton.textContent = "No se pudo copiar: selecciónalo";
    }
    setTimeout(() => { boton.textContent = etiqueta; }, 1800);
  });
  return boton;
}

// --- Página: observa al agente ----------------------------------------------------------------------------
const ESTADO_CORRIDA = {
  en_curso: "en curso",
  en_pausa: "en pausa, esperando tu Enter",
  terminada: "terminó con respuesta final",
  sin_respuesta_final: "terminó sin respuesta final válida",
  cancelada: "se canceló en una pausa",
  interrumpida: "se interrumpió con Ctrl+C",
  tiempo_agotado: "se detuvo por tiempo agotado",
  todo_pendiente: "se detuvo: falta completar un TODO",
  error: "terminó con un error del proceso",
};

const NODO_DE_FUNCION = { construir_payload: "payload", enviar: "proveedor", extraer: "extraer" };

function infoEvento(e) {
  return (estado.leccion.observar.eventos || {})[e.tipo] || { titulo: e.tipo, donde: "", que_pasa: e.resumen || "", por_que: "" };
}

// Qué nodos del flujo toca un evento (solo eventos reales; los de sistema no tocan ninguno).
function nodosDe(e) {
  if (!e) return [];
  switch (e.tipo) {
    case "user_request": return ["usuario"];
    case "history_updated": return ["historial"];
    case "provider_request": return ["payload"];
    case "provider_response": return ["proveedor", "extraer"];
    case "provider_error": return ["proveedor"];
    case "final_response": return ["final"];
    case "run_error": return ["final"];
    case "todo_pending": return [NODO_DE_FUNCION[(e.codigo || {}).funcion] || "payload"];
    default: return [];
  }
}

function textoBreve(texto, n = 90) {
  const t = String(texto ?? "");
  return t.length > n ? t.slice(0, n - 1) + "…" : t;
}

function estadoFlujo(eventos, cursor) {
  const s = { nodos: {}, textos: {}, aristas: {}, pausa: false };
  for (let i = 0; i <= cursor && i < eventos.length; i++) {
    const e = eventos[i];
    const d = e.datos || {};
    switch (e.tipo) {
      case "user_request": s.nodos.usuario = "hecho"; s.textos.usuario = textoBreve(d.pregunta || e.resumen, 70); break;
      case "history_updated":
        s.nodos.historial = "hecho"; s.aristas["usuario-historial"] = "hecha";
        s.textos.historial = plural(d.total ?? 1, "mensaje", "mensajes") + " en la lista";
        break;
      case "gate_waiting": s.pausa = i === cursor; break;
      case "provider_request":
        s.nodos.payload = "hecho"; s.aristas["historial-payload"] = "hecha"; s.aristas["payload-proveedor"] = "hecha";
        s.textos.payload = "model: " + (d.model ?? "—") + " · " + plural(d.num_mensajes ?? 0, "mensaje", "mensajes");
        break;
      case "provider_response":
        s.nodos.proveedor = "hecho"; s.nodos.extraer = "hecho"; s.aristas["proveedor-extraer"] = "hecha";
        s.textos.proveedor = "respondió · " + ((d.usage && d.usage.total_tokens) != null ? d.usage.total_tokens + " tokens" : "usage no informado");
        s.textos.extraer = "finish_reason: " + (d.finish_reason ?? "—");
        break;
      case "provider_error":
        s.nodos.proveedor = "error"; s.aristas["payload-proveedor"] = "error";
        s.textos.proveedor = "fallo: " + (d.tipo_error || "") + (d.estado_http ? " · HTTP " + d.estado_http : "");
        s.nodos.extraer = "saltado"; s.textos.extraer = "no hay respuesta que leer";
        break;
      case "final_response":
        s.nodos.final = "hecho"; s.aristas["extraer-final"] = "hecha"; s.textos.final = textoBreve(d.contenido || e.resumen, 80);
        break;
      case "run_error":
        s.nodos.final = "error"; s.aristas["extraer-final"] = "error"; s.textos.final = "sin respuesta final válida";
        break;
      case "todo_pending": {
        const nodo = nodosDe(e)[0];
        s.nodos[nodo] = "error"; s.textos[nodo] = "falta tu TODO";
        break;
      }
      default: break;
    }
  }
  for (const id of nodosDe(eventos[cursor])) s.nodos[id] = s.nodos[id] === "error" ? "error activo" : "activo";
  return s;
}

function contenidoMensaje(m) {
  return el("li", { class: "mensaje rol-" + (m.role || "otro") }, el("span", { class: "rol" }, m.role || "?"),
    el("span", { class: "mensaje-texto" }, m.content != null ? String(m.content) : "(sin texto)"));
}

function datoNoDisponible(que) {
  return el("p", { class: "no-disponible" }, "No disponible: ", que);
}

// Lo que se muestra de cada tipo de evento sale de sus datos reales; si un dato falta, se dice.
function datosDeEvento(e, contexto = {}) {
  const d = e.datos || {};
  switch (e.tipo) {
    case "run_started":
      return el("dl", { class: "datos" },
        el("dt", null, "Comando"), el("dd", null, el("code", null, d.comando || "—")),
        el("dt", null, "Escenario"), el("dd", null, e.escenario + (d.escenario_descripcion ? " · " + d.escenario_descripcion : "")),
        el("dt", null, "Python"), el("dd", null, d.python || "—"));
    case "user_request":
      return el("blockquote", { class: "cita cita-usuario" }, d.pregunta || e.resumen);
    case "history_updated":
      return [el("p", { class: "datos-titulo" }, "Lo que se agregó a ", el("code", null, "messages"), " (" + plural(d.total ?? 0, "mensaje", "mensajes") + " en total)"),
        Array.isArray(d.agregados) ? el("ol", { class: "mensajes" }, d.agregados.map(contenidoMensaje)) : datoNoDisponible("el evento no trae los mensajes agregados.")];
    case "gate_waiting": {
      const siguiente = contexto.siguiente;
      const espera = siguiente && siguiente.t_ms != null && e.t_ms != null ? (siguiente.t_ms - e.t_ms) / 1000 : null;
      const continuo = contexto.meta && contexto.meta.paso_a_paso === false;
      return el("dl", { class: "datos" },
        el("dt", null, "Antes de"), el("dd", null, el("code", null, d.antes_de || "—")),
        el("dt", null, "La liberó"), el("dd", null, continuo ? "comprobar.py, al instante (corrida con --continuo)"
          : siguiente ? "tu Enter en la terminal" : "todavía nadie: el agente sigue esperando tu Enter"),
        el("dt", null, "Duró"), el("dd", null, espera === null ? "sigue en pausa" : espera.toFixed(1).replace(".", ",") + " s"));
    }
    case "provider_request":
      return [
        el("div", { class: "entrada-salida" },
          el("div", null, el("p", { class: "datos-titulo" }, "Recibe ", el("code", null, "messages")),
            d.payload_abreviado && Array.isArray(d.payload_abreviado.messages)
              ? el("ol", { class: "mensajes" }, d.payload_abreviado.messages.map(contenidoMensaje)) : datoNoDisponible("el evento no trae los mensajes.")),
          el("div", null, el("p", { class: "datos-titulo" }, "Produce el JSON que sale"),
            d.payload_abreviado ? bloqueJSON(d.payload_abreviado, "Payload enviado") : datoNoDisponible("el evento no trae el payload."))),
        el("dl", { class: "datos" },
          el("dt", null, "Dirección"), el("dd", null, el("code", null, d.endpoint || "—")),
          el("dt", null, "Límite de salida"), el("dd", null, d.limite_salida ? el("code", null, d.limite_salida.campo + ": " + d.limite_salida.valor) : "—")),
        el("p", { class: "nota" }, "Los textos de más de 160 caracteres se muestran recortados. La clave nunca aparece: viaja en una cabecera.")];
    case "provider_response":
      return [
        el("div", { class: "entrada-salida" },
          el("div", null, el("p", { class: "datos-titulo" }, "El JSON que llegó · ", el("code", null, "enviar()")),
            d.respuesta_cruda !== undefined && d.respuesta_cruda !== null
              ? bloqueJSON(d.respuesta_cruda, "JSON que devolvió el proveedor")
              : datoNoDisponible("este registro es de una versión anterior que no guardaba el JSON crudo.")),
          el("div", { class: "flecha-transformacion", "aria-hidden": "true" }, "→"),
          el("div", null, el("p", { class: "datos-titulo" }, "Lo que devolvió tu ", el("code", null, "extraer()")),
            d.extraido ? bloqueJSON(d.extraido, "Lo que extrajo extraer()") : datoNoDisponible("este registro no guarda lo extraído."))),
        el("dl", { class: "datos" },
          el("dt", null, "finish_reason"), el("dd", null, el("code", null, String(d.finish_reason ?? "—"))),
          el("dt", null, "Tokens"), el("dd", null, d.usage ? (d.usage.prompt_tokens ?? "?") + " de entrada + " + (d.usage.completion_tokens ?? "?") + " de salida = " + (d.usage.total_tokens ?? "?") : "usage no informado"),
          el("dt", null, "Atendió"), el("dd", null, d.atendido_por || "—"),
          el("dt", null, "Duración"), el("dd", null, d.duracion_ms != null ? d.duracion_ms + " ms" : "—"))];
    case "provider_error":
      return [
        el("dl", { class: "datos" },
          el("dt", null, "Tipo"), el("dd", null, el("code", null, d.tipo_error || "—")),
          el("dt", null, "Estado HTTP"), el("dd", null, d.estado_http != null ? String(d.estado_http) : "no hubo (el fallo no fue HTTP)"),
          el("dt", null, "Mensaje"), el("dd", null, d.mensaje || "—")),
        el("p", { class: "datos-titulo" }, "Cuerpo que devolvió ", el("code", null, "enviar()")),
        d.respuesta_cruda !== undefined ? bloqueJSON(d.respuesta_cruda, "Cuerpo recibido")
          : datoNoDisponible("enviar() no devolvió ningún cuerpo: el fallo ocurrió antes de tener una respuesta.")];
    case "final_response":
      return [el("blockquote", { class: "cita cita-modelo" }, d.contenido || e.resumen),
        el("dl", { class: "datos" },
          el("dt", null, "finish_reason"), el("dd", null, el("code", null, String(d.finish_reason ?? "—"))),
          d.nota ? [el("dt", null, "Nota"), el("dd", null, d.nota)] : null)];
    case "run_error":
      return el("dl", { class: "datos" }, el("dt", null, "Código"), el("dd", null, el("code", null, d.codigo || "—")),
        el("dt", null, "Mensaje"), el("dd", null, d.mensaje || e.resumen));
    case "todo_pending":
      return el("dl", { class: "datos" }, el("dt", null, "Archivo"), el("dd", null, el("code", null, (d.archivo || "?") + ", línea " + (d.linea ?? "?"))),
        el("dt", null, "Función"), el("dd", null, el("code", null, (d.funcion || "?") + "()")));
    case "run_finished":
      return el("dl", { class: "datos" }, el("dt", null, "Estado"), el("dd", null, d.estado || "—"),
        el("dt", null, "Duración"), el("dd", null, d.duracion_ms != null ? d.duracion_ms + " ms (incluye el tiempo en pausa)" : "—"),
        el("dt", null, "Peticiones al modelo"), el("dd", null, String(d.peticiones ?? "—")));
    default:
      return null;
  }
}

function paginaObservar() {
  const O = estado.leccion.observar;
  const zonaEstado = el("div", { "aria-live": "polite" });
  const zonaAvisos = el("div");
  const zonaFlujo = el("div", { class: "flujo", role: "img", "aria-label": "Diagrama del flujo de W01" });
  const zonaLinea = el("ol", { class: "linea-tiempo", "aria-label": "Eventos de la corrida" });
  const zonaDetalle = el("div", { class: "detalle-evento" });
  const zonaControles = el("div", { class: "controles-repaso" });
  const zonaCorridas = el("div", { class: "corridas" });
  let firmaCorrida = "";

  function vivo() {
    const meta = estado.corrida.meta;
    return Boolean(meta) && ["en_curso", "en_pausa"].includes(meta.estado);
  }

  function pintarEstado() {
    const { meta, eventos } = estado.corrida;
    if (!meta && conexion.fase !== "conectado") {
      poner(zonaEstado, el("div", { class: "estado-corrida vacia" }, ...sinConexionPanel("los eventos de tu agente")));
      return;
    }
    if (!meta) {
      poner(zonaEstado, el("div", { class: "estado-corrida vacia" },
        el("p", { class: "estado-titulo" }, "Sin corridas todavía"),
        el("p", { class: "estado-detalle" }, "Ejecuta el comando en tu terminal. Aquí aparecen los eventos reales que deja el agente; la página no inventa ninguno.")));
      return;
    }
    const ultimoEvento = eventos[eventos.length - 1];
    const quieta = vivo() && meta.estado !== "en_pausa" && ultimoEvento && Date.now() - Date.parse(ultimoEvento.ts) > SIN_NOVEDADES_MS;
    let clase;
    let titulo;
    let detalle;
    if (quieta) {
      clase = "problema"; titulo = "Sin novedades";
      detalle = "La terminal no informó nada en casi 3 minutos. Si la cerraste, esta corrida quedó a medias.";
    } else if (meta.estado === "en_pausa") {
      clase = "pausa"; titulo = "En vivo · en pausa";
      detalle = "El agente está detenido de verdad: " + ((meta.puerta && meta.puerta.resumen) || "en una pausa") + ". Pulsa Enter en tu terminal para que siga.";
    } else if (vivo()) {
      clase = "vivo"; titulo = meta.paso_a_paso ? "En vivo · paso a paso" : "En vivo · sin pausas";
      detalle = "Los eventos aparecen a medida que el agente los emite.";
    } else {
      clase = meta.estado === "terminada" && !meta.conflicto_seq ? "repaso" : "problema";
      titulo = "Repaso · ejecución terminada";
      detalle = "La corrida " + (ESTADO_CORRIDA[meta.estado] || meta.estado) + ". Lo que recorres ya ocurrió: estos controles no mueven al agente.";
    }
    poner(zonaEstado, el("div", { class: "estado-corrida " + clase },
      el("p", { class: "estado-titulo" }, clase === "vivo" || clase === "pausa" ? el("span", { class: "pulso", "aria-hidden": "true" }) : null,
        clase === "repaso" ? el("span", { class: "simbolo", "aria-hidden": "true" }, "⟲") : null, titulo),
      el("p", { class: "estado-detalle" }, detalle),
      el("p", { class: "estado-meta" }, el("code", null, meta.comando || ""), " · empezó a las " + hora(meta.inicio) + " · " +
        plural(eventos.length, "evento", "eventos") + (meta.conflicto_seq ? ", no todos confiables" : " reales"))));
    const avisos = [];
    if (meta.conflicto_seq) {
      avisos.push(el("p", { class: "aviso aviso-error" }, "Dos líneas dijeron ser el mismo evento: una la imprimió tu programa. ",
        "Este registro no es confiable y el diagrama puede mostrar algo que el agente no hizo. Quita los print que imitan eventos ",
        el("code", null, "@@ORIGAMI@@"), " y vuelve a ejecutar."));
    } else if (meta.rechazadas && meta.rechazadas.length) {
      avisos.push(el("p", { class: "aviso aviso-ambar" }, plural(meta.rechazadas.length, "línea", "líneas") +
        " de tu programa parecían eventos pero no lo eran: quedaron fuera del registro y no se dibujan."));
    }
    if (meta.lineas_programa) {
      avisos.push(el("p", { class: "aviso" }, "Tu programa imprimió " + plural(meta.lineas_programa, "línea propia", "líneas propias") +
        ". Se ven en tu terminal como «[tu programa]»; no son eventos del agente."));
    }
    if (!vivo() && meta.incompleto && !(meta.rechazadas && meta.rechazadas.length)) {
      avisos.push(el("p", { class: "aviso aviso-ambar" }, "Registro incompleto: la corrida no llegó a cerrarse."));
    }
    if (meta.error_proceso) {
      avisos.push(el("details", { class: "aviso aviso-error" }, el("summary", null, "El proceso de Python terminó con un error"),
        bloqueCodigo(String(meta.error_proceso).split("\n").slice(-14), { numeros: false, etiqueta: "Error del proceso" })));
    }
    poner(zonaAvisos, ...avisos);
  }

  function pintarFlujo() {
    const { eventos } = estado.corrida;
    const s = estadoFlujo(eventos, estado.cursor);
    const piezas = [];
    O.nodos.forEach((n, i) => {
      if (i > 0) {
        const clave = O.nodos[i - 1].id + "-" + n.id;
        const pausa = s.pausa && clave === "historial-payload";
        piezas.push(el("div", { class: "arista " + (s.aristas[clave] || "") + (pausa ? " pausa" : ""), "aria-hidden": "true" },
          pausa ? el("span", { class: "arista-pausa" }, "‖ pausa") : null));
      }
      const valor = s.nodos[n.id] || "";
      piezas.push(el("div", { class: ("nodo nodo-" + n.color + " " + valor).trim() },
        el("span", { class: "rol" }, n.rol), el("p", { class: "nodo-titulo" }, n.titulo),
        el("p", { class: "nodo-dato" }, s.textos[n.id] || (valor === "saltado" ? "" : "—"))));
    });
    poner(zonaFlujo, ...piezas);
    const actual = eventos[estado.cursor];
    zonaFlujo.setAttribute("aria-label", actual
      ? "Diagrama del flujo de W01 en el evento " + actual.seq + ": " + infoEvento(actual).titulo
      : "Diagrama del flujo de W01, sin eventos");
  }

  function pintarLinea() {
    const { eventos } = estado.corrida;
    poner(zonaLinea, ...eventos.map((e, i) => el("li", null, el("button", {
      type: "button",
      class: (i > estado.cursor ? "futuro " : "") + "tipo-" + e.tipo,
      "aria-current": i === estado.cursor ? "step" : null,
      onclick: () => irA(i),
    }, el("span", { class: "seq" }, String(e.seq)), el("span", { class: "linea-texto" },
      el("span", { class: "tipo" }, infoEvento(e).titulo), el("span", { class: "resumen" }, textoBreve(e.resumen, 80)))))));
    const actual = zonaLinea.querySelector('[aria-current="step"]');
    if (actual && estado.seguir) actual.scrollIntoView({ block: "nearest" });
  }

  function pintarDetalle() {
    const e = estado.corrida.eventos[estado.cursor];
    if (!e) {
      poner(zonaDetalle, el("p", { class: "etiqueta etiqueta-ejemplo" }, "Detalle del evento"),
        el("p", { class: "nota" }, "Cuando haya una corrida, aquí verás qué hizo el agente en cada paso: qué función actuó, qué recibió, qué produjo y por qué."));
      return;
    }
    const info = infoEvento(e);
    const funcion = e.codigo && e.codigo.funcion ? e.codigo.archivo + " · " + e.codigo.funcion + "()" : null;
    const datos = datosDeEvento(e, { meta: estado.corrida.meta, siguiente: estado.corrida.eventos[estado.cursor + 1] });
    const total = estado.corrida.eventos.length;
    poner(zonaDetalle,
      el("p", { class: "etiqueta etiqueta-ejemplo" }, "Evento " + (estado.cursor + 1) + " de " + total + " · " + e.tipo),
      el("h3", { class: "detalle-titulo" }, info.titulo),
      el("dl", { class: "datos datos-cabecera" },
        el("dt", null, "Componente"), el("dd", null, e.componente || "—"),
        el("dt", null, "Función"), el("dd", null, funcion ? el("code", null, funcion) : el("span", null, info.donde || "no informada por el evento")),
        el("dt", null, "Momento"), el("dd", null, (e.t_ms ?? "—") + " ms desde el inicio")),
      el("div", { class: "que-por-que" },
        el("div", null, el("p", { class: "mini-titulo" }, "Qué pasa"), el("p", null, rico(info.que_pasa))),
        info.por_que ? el("div", null, el("p", { class: "mini-titulo" }, "Por qué"), el("p", null, rico(info.por_que))) : null),
      datos ? el("div", { class: "datos-evento" }, el("p", { class: "mini-titulo" }, "Datos reales de este evento"), datos) : null,
      el("details", { class: "evento-completo" }, el("summary", null, "Ver el evento completo, tal como lo guardó la terminal"),
        bloqueJSON(e, "Evento completo", 120)));
  }

  function irA(n) {
    const total = estado.corrida.eventos.length;
    if (!total) return;
    estado.cursor = Math.max(0, Math.min(total - 1, n));
    estado.seguir = estado.cursor === total - 1;
    pintarTodo();
  }

  function pintarControles() {
    const total = estado.corrida.eventos.length;
    poner(zonaControles,
      el("button", { type: "button", disabled: estado.cursor <= 0, onclick: () => irA(0), "aria-label": "Primer evento" }, "⏮"),
      el("button", { type: "button", disabled: estado.cursor <= 0, onclick: () => irA(estado.cursor - 1) }, "◀ Anterior"),
      el("span", { class: "contador", "aria-live": "polite" }, total ? "Evento " + (estado.cursor + 1) + " de " + total : "Sin eventos"),
      el("button", { type: "button", disabled: estado.cursor >= total - 1, onclick: () => irA(estado.cursor + 1) }, "Siguiente ▶"),
      el("button", { type: "button", class: "boton-suave", disabled: estado.seguir || !total, onclick: () => irA(total - 1) },
        vivo() ? "Seguir en vivo" : "Ir al último"),
      el("p", { class: "nota" }, "Teclado: ← y → recorren los eventos. ", vivo()
        ? "Estos botones recorren eventos que ya ocurrieron; el agente avanza con Enter en tu terminal."
        : "Es un repaso: no controla al agente."));
  }

  function pintarCorridas() {
    const lista = corridasW01();
    if (!lista.length) {
      poner(zonaCorridas);
      return;
    }
    poner(zonaCorridas,
      el("h3", null, "Corridas recientes"),
      el("ul", { class: "corridas-recientes" }, lista.slice(0, 6).map((c) => el("li", null, el("button", {
        type: "button",
        "aria-current": c.run === estado.corrida.run ? "true" : null,
        onclick: () => {
          estado.corridaElegida = c.run;
          estado.corrida = { run: null, meta: null, eventos: [] };
          estado.seguir = true;
          refrescarCorrida(true);
        },
      }, el("span", { class: "corrida-hora" }, hora(c.inicio)), el("span", null, (c.escenario && c.escenario !== "normal" ? "escenario " + c.escenario : "normal") + " · " + (ESTADO_CORRIDA[c.estado] || c.estado)))))),
      estado.corridaElegida ? el("button", {
        type: "button", class: "boton-enlace",
        onclick: () => { estado.corridaElegida = null; estado.corrida = { run: null, meta: null, eventos: [] }; estado.seguir = true; refrescarCorrida(true); },
      }, "Volver a la corrida más reciente") : null);
  }

  function pintarTodo() {
    pintarEstado();
    pintarFlujo();
    pintarLinea();
    pintarDetalle();
    pintarControles();
    pintarCorridas();
    pintarFallos();
  }

  async function refrescarCorrida(forzar = false) {
    try {
      const id = estado.corridaElegida || "actual";
      const previa = estado.corrida;
      const desde = previa.run ? previa.eventos.length : 0;
      let r = await api("/api/curso/corrida?id=" + encodeURIComponent(id) + "&desde=" + desde);
      if (r.run && r.run !== previa.run && desde > 0) {
        r = await api("/api/curso/corrida?id=" + encodeURIComponent(r.run) + "&desde=0");
      }
      const lista = await api("/api/curso/corridas");
      estado.corridas = lista.corridas || [];
      let eventos;
      if (!r.run) eventos = [];
      else if (r.run === previa.run) eventos = previa.eventos.concat(r.eventos || []);
      else { eventos = r.eventos || []; estado.seguir = true; }
      const nueva = { run: r.run || null, meta: r.meta || null, eventos };
      const firma = JSON.stringify([nueva.run, nueva.meta, eventos.length, estado.corridas.length]);
      estado.corrida = nueva;
      if (estado.seguir) estado.cursor = eventos.length - 1;
      if (firma !== firmaCorrida || forzar) {
        firmaCorrida = firma;
        pintarTodo();
        pintarNavegacion();
      } else {
        pintarEstado();
      }
    } catch (e) {
      if (conexion.fase !== "conectado") pintarEstado();
      else mostrarError(e);
    }
  }

  // Provoca un fallo por capa (D-133): predice → ejecuta en tu terminal → analiza la corrida real. Las tarjetas se crean una vez;
  // solo su línea de estado cambia cuando llega una corrida con ese escenario.
  const estadosFallo = {};
  const verCorrida = (run) => { estado.corridaElegida = run; estado.corrida = { run: null, meta: null, eventos: [] }; estado.seguir = true;
    refrescarCorrida(true); const v = document.querySelector(".visualizacion"); if (v) v.scrollIntoView({ behavior: "smooth" }); };
  function pintarFallos() {
    for (const f of O.fallos) {
      const zona = estadosFallo[f.escenario];
      const hecha = corridasW01().find((c) => c.escenario === f.escenario && !["en_curso", "en_pausa"].includes(c.estado));
      poner(zona, hecha
        ? el("p", { class: "fallo-estado hecho" }, icono("visto"), " Ya lo ejecutaste (" + hora(hecha.inicio) + "). ",
          el("button", { type: "button", class: "boton-enlace", onclick: () => verCorrida(hecha.run) }, "Ver esa corrida en el diagrama"))
        : el("p", { class: "fallo-estado" }, "Todavía no hay una corrida con este escenario."));
    }
  }
  const tarjetasFallo = O.fallos.map((f) => {
    estadosFallo[f.escenario] = el("div", { "aria-live": "polite" });
    return el("li", { class: "tarjeta fallo" },
      el("p", { class: "fallo-capa" }, "Capa · " + f.capa),
      el("h3", null, rico(f.titulo)),
      prediccion("fallo_" + f.escenario + "_predice", f.predice, { etiqueta: "1 · Predice", nota: "Antes de ejecutar. No hay puntaje." }),
      el("p", { class: "fallo-paso" }, el("strong", null, "2 · Ejecuta"), " en tu terminal:"), comando(f.comando),
      estadosFallo[f.escenario],
      prediccion("fallo_" + f.escenario + "_analiza", f.analiza, { etiqueta: "3 · Analiza la corrida", nota: "Mira el detalle del evento en el diagrama y responde." }));
  });
  pintarFallos();
  const nodo = el("div", { class: "pagina-ancha" },
    cabecera("W01 · Observa", O.titulo, O.intro),
    bloque("turno", "Tu turno", "Ejecuta al agente desde tu terminal",
      el("div", { class: "rejilla-2" },
        el("div", null, el("p", null, el("strong", null, "Paso a paso"), " · se detiene antes de enviar la petición:"), comando(O.comando)),
        el("div", null, el("p", null, el("strong", null, "Sin pausas"), " · si Enter no funciona en tu terminal:"), comando(O.comando_continuo))),
      el("p", { class: "nota" }, rico(O.como))),
    prediccion("w01_catalogo", O.prediccion),
    zonaEstado,
    zonaAvisos,
    el("section", { class: "visualizacion", "aria-label": "Visualización de la corrida" },
      zonaFlujo,
      zonaControles,
      el("div", { class: "observar" },
        el("div", { class: "columna-linea" }, el("p", { class: "mini-titulo" }, "Eventos, en orden"), zonaLinea, zonaCorridas),
        zonaDetalle)),
    bloque("ejemplo", "Experimenta", "Provoca un fallo por capa",
      el("p", null, rico(O.fallos_intro), " ", enlaceConcepto("fallos")),
      el("p", { class: "nota" }, "Si Enter no funciona en tu terminal, agrega ", el("code", null, "--continuo"), " al final del comando."),
      el("ol", { class: "fallos" }, tarjetasFallo)),
    pieNavegacion([RUTA_DE_RETO["1.3"], "W01.3 · " + estado.mapa.retos["1.3"].titulo], ["#/w01/cierre", "Cierre de W01"]));
  estado.cursor = -1;
  estado.seguir = true;
  refrescarCorrida(true);
  return {
    titulo: O.titulo,
    nodo,
    alConectar: () => refrescarCorrida(true),
    refrescar: () => refrescarCorrida(false),
    tecla: (evento) => {
      if (evento.key === "ArrowLeft") { irA(estado.cursor - 1); return true; }
      if (evento.key === "ArrowRight") { irA(estado.cursor + 1); return true; }
      return false;
    },
  };
}

// --- Página: cierre ---------------------------------------------------------------------------------------
function paginaCierre() {
  const C = estado.leccion.cierre;
  const F = C.actividad_f;
  const retos = retosW01();
  const EXTRA = "extra-1";
  const zonaResumen = el("div");
  const zonaExtraResultado = el("div", { class: "panel-resultado", "aria-live": "polite" });
  const zonaExtraVisor = el("div");
  const zonaExtraSolucion = el("div");
  let solucionExtra = null;
  let firmaCodigoExtra = "";
  const hayExtra = () => Boolean(estado.mapa && estado.mapa.extras && estado.mapa.extras["1"]);

  // Lo que respalda una ejecución real (terminal o corrida) cuenta para completar W01. Las explicaciones son tuyas:
  // se muestran aparte, para tu revisión, porque la página no puede saber si entendiste (condición D).
  function pintar() {
    const entorno = estado.progreso && estado.progreso.entorno;
    const vistas = conceptos().filter((c) => conceptoVisto(c.id)).length;
    const items = [
      [Boolean(entorno && entorno.ok), "Comprobaste tu entorno", "#/preparar/5"],
      [vistas === conceptos().length, "Leíste las " + conceptos().length + " ideas de Aprende (" + vistas + " de " + conceptos().length + ")", "#/w01/aprende/1"],
      ...retos.map((clave) => [cumplido(clave), nombreReto(clave) + " · " + estado.mapa.retos[clave].titulo, RUTA_DE_RETO[clave]]),
      [corridaNormalTerminada(), "Ejecutaste al agente con tu código y llegó a una respuesta final", "#/w01/ver"],
      [experimentoProbado(), "Provocaste un fallo con un escenario de Observa", "#/w01/ver"],
    ];
    const hechos = items.filter(([ok]) => ok).length;
    const explicaciones = retos.map((clave) => [explicacionCompleta(clave), nombreReto(clave) + " · la decisión y el recorrido del dato", RUTA_DE_RETO[clave]]);
    const faltan = explicaciones.filter(([ok]) => !ok).length;
    const extra = guardadoDe(EXTRA);
    poner(zonaResumen,
      conexion.fase !== "conectado" ? el("p", { class: "aviso" }, "Sin conexión con tu servidor: esta lista usa lo último que leyó esta página. ",
        el("a", { href: "#/preparar/7" }, "Ver la conexión →")) : null,
      el("p", { class: hechos === items.length ? "aviso aviso-exito" : "aviso" }, hechos === items.length
        ? "W01 completo: hiciste todo el recorrido." + (faltan ? " Te " + plural(faltan, "falta una explicación", "faltan " + faltan + " explicaciones") + ": están abajo." : "")
        : "Llevas " + hechos + " de " + items.length + ". Puedes volver a cualquier paso: ninguno se bloquea."),
      el("ul", { class: "checklist" }, items.map(([ok, texto, href]) => el("li", { class: ok ? "ok" : "" },
        icono(ok ? "superado" : "prep"), el("a", { href }, texto), el("span", { class: "solo-lector" }, ok ? " (hecho)" : " (pendiente)")))),
      el("p", { class: "titulo-grupo" }, "Explica tu código · para tu revisión, no es nota"),
      el("ul", { class: "checklist" }, explicaciones.map(([ok, texto, href]) => el("li", { class: ok ? "ok" : "" },
        icono(ok ? "visto" : "prep"), el("a", { href: href }, texto), el("span", { class: "solo-lector" }, ok ? " (escrita)" : " (pendiente)")))),
      el("p", { class: "nota" }, "Las comprobaciones dicen que tu código hace lo esperado; tus explicaciones, si lo entiendes. Quedan solo en este navegador."),
      hayExtra() ? el("p", { class: "nota" }, "Ejercicio extra (opcional, no cuenta): ",
        el("strong", null, extra.estado === "superado" ? "superado" : extra.intentos ? "en curso" : "sin empezar"), ".") : null);
  }

  function pintarSolucionExtra() {
    const g = guardadoDe(EXTRA);
    const habilitada = (g.intentos || 0) >= 1 || g.estado === "superado";
    if (solucionExtra && solucionExtra.disponible) {
      poner(zonaExtraSolucion, el("div", { class: "pista pista-solucion" },
        el("h3", null, "Una solución posible"),
        el("div", { class: "con-copiar" }, bloqueCodigo(solucionExtra.lineas, { numeros: false, etiqueta: "Solución de referencia" }),
          botonCopiarTexto(solucionExtra.lineas.join("\n"), "Copiar")),
        el("p", { class: "nota" }, "Compárala con la tuya antes de copiarla. Hay otras formas correctas: las comprobaciones miran lo que hace tu código, no cómo está escrito.")));
    } else if (habilitada) {
      poner(zonaExtraSolucion, el("button", {
        type: "button", class: "boton-suave",
        onclick: async () => {
          try { solucionExtra = await api("/api/curso/solucion?reto=" + EXTRA); } catch (e) { mostrarError(e); }
          pintarSolucionExtra();
        },
      }, "Ver una solución posible"));
    } else {
      poner(zonaExtraSolucion, el("p", { class: "nota con-icono" }, icono("bloqueado"),
        el("span", null, "La solución se habilita después de tu primer intento: escribe algo en tu región y ejecuta ",
          el("code", null, adaptar(F.extra.comando)), ".")));
    }
  }

  async function cargarExtra() {
    if (!hayExtra()) return;
    try {
      const datos = await api("/api/curso/codigo?reto=" + EXTRA);
      const firma = JSON.stringify(datos);
      if (firma !== firmaCodigoExtra) {
        firmaCodigoExtra = firma;
        pintarVisor(zonaExtraVisor, datos, EXTRA);
      }
    } catch (e) {
      firmaCodigoExtra = "";
      if (conexion.fase !== "conectado") poner(zonaExtraVisor, el("p", { class: "nota" }, "Tu código aparece aquí cuando la página está conectada a tu servidor local."));
      else mostrarError(e);
    }
  }

  function pintarExtra() {
    if (!hayExtra()) {
      poner(zonaExtraResultado, el("p", { class: "nota" }, conexion.fase === "conectado"
        ? "Tu copia del repositorio no trae este ejercicio. Actualízala (git pull) y vuelve a iniciar el servidor local."
        : "El resultado aparece aquí cuando la página está conectada a tu servidor local."));
      return;
    }
    pintarResultado(zonaExtraResultado, EXTRA);
    pintarSolucionExtra();
  }

  pintar();
  pintarExtra();
  const comparacion = { ...C.comparacion, titulo: null };
  const nodo = el("div", { class: "pagina-lectura" },
    cabecera("W01 · Cierre", C.titulo, null),
    zonaResumen,
    bloque("teoria", "Lo que ahora sabes", null, el("ul", null, C.puntos.map((p) => el("li", null, rico(p))))),
    bloque("aplicacion", "Llévate", null, el("ul", { class: "lista-llevate" }, retos.map((clave) => el("li", null,
      el("strong", null, nombreReto(clave) + ": "), rico(estado.leccion.retos[clave].llevate))))),
    conId("cierre-repaso", bloque("teoria", "Repasa", C.repaso.titulo,
      el("p", null, rico(C.repaso.intro)),
      el("div", { class: "preguntas-lectura" }, C.repaso.preguntas.map((q, i) => el("details", { class: "revelar" },
        el("summary", null, (i + 1) + ". ", rico(q.pregunta)), el("p", null, rico(q.respuesta))))),
      listaOjo(C.ojo, "Ojo: no confundir"))),
    conId("cierre-comparacion", bloque("relacion", "Con otro proveedor", C.comparacion.titulo,
      el("p", null, rico(C.comparacion.intro)),
      tablaTrazado(comparacion, { clase: "tabla-mapa" }),
      el("p", null, rico(C.transferir)))),
    conId("cierre-transferencia", bloque("actividad", "Actividad F", F.titulo,
      el("p", null, rico(F.intro)),
      bloqueCodigo(F.codigo.split("\n"), { numeros: false, etiqueta: "JSON · respuesta de la API Messages" }),
      el("p", { class: "nota" }, rico(F.fuente)),
      F.preguntas.map((q, i) => prediccion("cierre_f" + (i + 1), q, { etiqueta: "Consigna " + (i + 1),
        nota: "La respuesta y su explicación aparecen al elegir. No hay puntaje." })),
      el("section", { class: "extra" },
        el("p", { class: "etiqueta etiqueta-actividad" }, "Consigna 4 · " + F.extra.titulo),
        el("p", null, rico(F.extra.texto)),
        el("ol", { class: "pasos-reto" }, F.extra.pasos.map((x) => el("li", null, rico(x)))),
        comando(F.extra.comando),
        zonaExtraResultado,
        zonaExtraVisor,
        zonaExtraSolucion),
      preguntaAbierta("cierre_f5", F.explica, { etiqueta: "Consigna 5 · Explícalo" }))),
    conId("cierre-revision", bloque("actividad", "Para tu revisión", C.evaluacion.titulo,
      el("p", null, rico(C.evaluacion.intro)),
      C.evaluacion.preguntas.map((q, i) => preguntaAbierta("cierre_rev_" + q.id, q, { etiqueta: "Pregunta " + (i + 1) })))),
    el("section", { class: "seccion" },
      C.otra_forma ? el("p", { class: "nota" }, rico(C.otra_forma)) : null,
      el("p", { class: "etiqueta etiqueta-prediccion" }, "Pregunta que conecta con W02"),
      el("blockquote", { class: "cita" }, rico(C.conecta)),
      el("p", { class: "nota" }, "Siguiente: " + C.siguiente + " · no disponible en esta versión de la plataforma."),
      el("p", { class: "nota" }, "¿Quieres repetir W01 desde cero? En tu terminal: ", el("code", null, adaptar("python comprobar.py reiniciar")),
        " (guarda una copia de tu código en ", el("code", null, ".respaldos/"), "). Y en esta página: ",
        el("button", { type: "button", class: "boton-enlace", onclick: abrirReinicio }, "Reiniciar recorrido"), ".")),
    pieNavegacion(["#/w01/ver", "Observa al agente"], null));
  cargarExtra();
  return {
    titulo: C.titulo,
    nodo,
    alConectar: () => { pintar(); pintarExtra(); cargarExtra(); },
    refrescar: async (cambio) => {
      try {
        const lista = await api("/api/curso/corridas");
        const firma = JSON.stringify(lista.corridas || []);
        if (cambio || firma !== JSON.stringify(estado.corridas)) {
          estado.corridas = lista.corridas || [];
          pintar();
        }
        if (cambio) pintarExtra();
        cargarExtra();
      } catch (e) { mostrarError(e); }
    },
  };
}

// --- Portada (#/): lo primero que se ve, antes de cualquier curso --------------------------------------------
// El catálogo sale de cursos.json: un curso nuevo es una entrada más. El avance que muestra es el mismo de la cabecera
// (lo que leyó de tu terminal, o el último estado conocido sin conexión); la portada no aprueba ni guarda nada.
function rutaDeCurso(curso, ruta) {
  return Boolean(ruta) && (curso.rutas || []).some((p) => ruta === p || ruta.startsWith(p + "/"));
}

function continuarCurso(curso) {
  const prefs = leerPrefs();
  return rutaDeCurso(curso, prefs.ultima_ruta) && paginaDe(prefs.ultima_ruta) ? { ruta: prefs.ultima_ruta, titulo: prefs.ultima_titulo } : null;
}

function accesoCurso(curso, { conNombre = false, junto = null } = {}) {
  if (curso.estado !== "disponible") return el("p", { class: "nota" }, "Próximamente: todavía no está disponible.");
  const seguir = continuarCurso(curso);
  const nombre = conNombre ? " el " + curso.numero : "";
  return el("div", { class: "acceso-curso" },
    el("div", { class: "acceso-fila" },
      el("a", { class: "boton-principal", href: seguir ? seguir.ruta : curso.entrada },
        (seguir ? "Continuar" + (nombre || " donde quedaste") : "Empezar" + (nombre || " el curso")) + " →"),
      junto),
    seguir ? el("p", { class: "nota" }, seguir.titulo ? ["Te quedaste en «", seguir.titulo, "». "] : null,
      el("a", { href: curso.entrada }, "Ir al principio del curso")) : null);
}

function avanceCurso(curso) {
  if (curso.leccion !== "leccion_w01.json" || !estado.progreso) return null;
  const retos = retosW01();
  const hechos = retos.filter(cumplido).length;
  return el("p", { class: "avance-curso" },
    el("span", { class: "barra-progreso", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": String(retos.length),
      "aria-valuenow": String(hechos), "aria-label": "Microdesafíos de W01 superados" }, el("span", { class: "p" + hechos })),
    el("span", null, "W01: " + hechos + " de " + retos.length + " microdesafíos superados"),
    conexion.fase !== "conectado" ? el("span", { class: "progreso-viejo" }, " · último estado conocido") : null);
}

// Una línea de terminal con su tono: el título, lo pendiente (‖), lo superado (✓) y el resto en gris.
function lineasTerminal(comandoOriginal, salida) {
  const tono = (l, i) => (i === 0 ? "t-titulo" : /^‖/.test(l) ? "t-pendiente" : /^\s*✓/.test(l) ? "t-ok" : "t-tenue");
  return [el("span", null, el("span", { class: "t-prompt", "aria-hidden": "true" }, "$ "), adaptar(comandoOriginal)), "\n",
    salida.map((l, i) => [el("span", { class: tono(l, i) }, l), "\n"])];
}

// La ventana de la portada: el repositorio del curso como se ve en el editor. Todo es real y la prueba de punta a punta lo
// compara con el repositorio: los archivos de su raíz, las líneas de provider.py sin resolver (nunca la solución), el payload
// que arma construir_payload() cuando W01.1 está resuelto y lo que dice comprobar.py 1.1 antes de empezar.
function ventanaRepositorio(ide) {
  const [desde, hasta] = ide.region;
  const fin = ide.inicio + ide.codigo.length - 1;
  const pestanas = (...hijos) => el("div", { class: "ide-pestanas" }, ...hijos);
  return el("figure", { class: "ide", "aria-label": ide.titulo },
    el("div", { class: "ide-barra" },
      el("span", { class: "ide-ruta" }, ide.repo, el("span", { class: "ide-sep", "aria-hidden": "true" }, "/"), el("strong", null, ide.archivo)),
      el("span", { class: "ide-etiquetas" }, ide.etiquetas.map((t) => el("span", { class: "ide-etiqueta" }, t)))),
    el("div", { class: "ide-cuerpo" },
      el("div", { class: "ide-archivos" },
        el("p", { class: "ide-titulo" }, "Archivos"),
        el("ul", { "aria-label": "Archivos del repositorio" }, ide.archivos.map((a) => {
          const carpeta = a.endsWith("/");
          const marca = (ide.marcas || {})[a];
          return el("li", { class: (carpeta ? "carpeta" : "") + (a === ide.archivo ? " activo" : ""), "aria-current": a === ide.archivo ? "true" : null },
            el("span", { class: "ide-icono", "aria-hidden": "true" }, carpeta ? "▸" : ""),
            el("span", { class: "ide-nombre" }, carpeta ? a.slice(0, -1) : a),
            marca ? el("span", { class: "ide-insignia", title: ide.marcas_titulo, "aria-label": ide.marcas_titulo }, marca) : null);
        }))),
      el("div", { class: "ide-editor" },
        pestanas(el("span", { class: "ide-pestana" }, ide.archivo), el("span", null, "líneas " + ide.inicio + "–" + fin)),
        bloqueCodigo(ide.codigo, { inicio: ide.inicio, etiqueta: ide.archivo + ", líneas " + ide.inicio + " a " + fin + ", sin resolver",
          claseDe: (n) => (n >= desde && n <= hasta ? "region pendiente" + (n === desde || n === hasta ? " marca" : "") : "") })),
      el("div", { class: "ide-inspector" },
        pestanas(el("span", { class: "ide-pestana" }, ide.payload_titulo), el("span", null, "JSON")),
        el("p", { class: "ide-nota" }, ide.payload_nota),
        bloqueCodigo(JSON.stringify(ide.payload, null, 2).split("\n"), { numeros: false, etiqueta: "El payload que arma construir_payload()" })),
      el("div", { class: "ide-terminal" },
        pestanas(el("span", { class: "ide-pestana" }, "Terminal")),
        el("pre", { class: "ide-salida", tabindex: "0", "aria-label": "Lo que muestra tu terminal antes de empezar" }, lineasTerminal(ide.comando, ide.salida)))));
}

function rutaPaginaCurso(curso) { return "#/cursos/" + curso.id; }

function kicker(texto, ...extra) {
  return el("p", { class: "portada-kicker" }, el("span", { class: "portada-cuadro", "aria-hidden": "true" }), texto, ...extra);
}

function chipEstado(curso) {
  const disponible = curso.estado === "disponible";
  return el("span", { class: "estado-chip" + (disponible ? " ok" : "") }, disponible ? "Disponible" : "Próximamente");
}

function cabeceraSeccion(antetitulo, h2, lead) {
  return el("header", { class: "seccion-cabecera" },
    el("div", null, kicker(antetitulo), h2),
    lead ? el("p", { class: "seccion-lead" }, rico(lead)) : null);
}

// Las secciones se alcanzan con botones: un ancla (#…) cambiaría la ruta de la plataforma.
function irA(titulo) {
  return () => {
    titulo.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    titulo.focus({ preventScroll: true });
  };
}

function navPortada(...items) { poner(document.getElementById("nav-portada"), ...items); }

function piePortada() {
  const P = estado.cursos.portada;
  return el("footer", { class: "portada-pie" }, el("span", null, "ORIGAMI · " + (P.antetitulo.split("·").pop() || "").trim()), el("span", null, P.pie));
}

// Vuelve a pintar solo si cambió lo que muestra (el avance o la conexión): así un clic o el foco no se pierden.
function pintorConFirma(pintar) {
  let firma = null;
  return () => {
    const nueva = JSON.stringify([conexion.fase === "conectado", estado.firmaProgreso]);
    if (nueva === firma) return;
    firma = nueva;
    pintar();
  };
}

// La tarjeta del catálogo: imagen, número, título y resumen. Todo lo demás está en la página del curso.
function tarjetaCatalogo(curso, zonaPie) {
  const disponible = curso.estado === "disponible";
  const titulo = "tarjeta-" + curso.id;
  return el("a", { class: "tarjeta-curso" + (disponible ? "" : " proxima"), href: rutaPaginaCurso(curso), "aria-labelledby": titulo },
    curso.imagen ? el("div", { class: "tarjeta-imagen" }, el("img", { src: curso.imagen.src, alt: curso.imagen.alt,
      width: String(curso.imagen.ancho), height: String(curso.imagen.alto), decoding: "async" })) : null,
    el("div", { class: "tarjeta-cuerpo" },
      el("p", { class: "curso-numero" }, curso.numero, chipEstado(curso)),
      el("h3", { id: titulo }, curso.titulo),
      el("p", { class: "tarjeta-resumen" }, rico(curso.resumen)),
      zonaPie));
}

// Lo que se ve de cada paso de «Cómo funciona»: la primera idea de la lección, la primera línea de la región de W01.1 y el
// final real de comprobar.py 1.1 cuando se supera.
function muestraPaso(paso, ide) {
  if (!ide) return null;
  if (paso.muestra === "pagina") {
    const lista = conceptos();
    return el("div", { class: "muestra" }, el("span", { class: "muestra-ruta" }, "W01 › Aprende › 1 de " + lista.length), el("span", null, lista[0].titulo));
  }
  if (paso.muestra === "editor") {
    const n = ide.region[0];
    return el("div", { class: "muestra" }, el("span", { class: "muestra-ruta" }, ide.archivo + ":" + n),
      el("span", { class: "muestra-codigo" }, resaltar(ide.codigo[n - ide.inicio].trim())));
  }
  return el("div", { class: "muestra" }, el("span", { class: "muestra-ruta" }, "$ " + adaptar(paso.comando)), el("span", { class: "t-ok" }, paso.salida_ok));
}

// Portada (#/): lo común a todos los cursos. Cada curso es una tarjeta que lleva a su página.
function paginaPortada() {
  const P = estado.cursos.portada;
  const cursos = estado.cursos.cursos;
  const primero = cursos.find((c) => c.estado === "disponible");
  const tituloCursos = el("h2", { id: "titulo-cursos", tabindex: "-1" }, P.cursos.titulo);
  const tituloComo = el("h2", { id: "titulo-como", tabindex: "-1" }, P.como.titulo);
  navPortada(
    el("button", { type: "button", onclick: irA(tituloCursos) }, P.cursos.titulo),
    el("button", { type: "button", onclick: irA(tituloComo) }, P.como.titulo));
  const pies = cursos.map((curso) => [curso, el("div", { class: "tarjeta-pie" })]);
  const pintar = pintorConFirma(() => {
    for (const [curso, zona] of pies) poner(zona, avanceCurso(curso), el("span", { class: "tarjeta-ir" }, P.tarjeta_ir));
  });
  const nodo = el("div", { class: "portada" },
    // El hero: un título, un subtítulo corto y el acceso a los cursos, centrados sobre el campo de constelaciones (D-147).
    el("section", { class: "portada-seccion portada-hero hero-centrado", "aria-labelledby": "titulo-portada" },
      campoConstelaciones(),
      el("div", { class: "hero-centro" },
        el("h1", { id: "titulo-portada" }, P.titulo, " ", el("span", { class: "tenue" }, P.titulo_tenue)),
        el("p", { class: "portada-lead" }, rico(P.lead)),
        el("div", { class: "acceso-fila" },
          el("button", { type: "button", class: "boton-principal", onclick: irA(tituloCursos) }, P.boton_cursos + " ↓"),
          el("button", { type: "button", class: "boton-contorno", onclick: irA(tituloComo) }, P.boton_como)))),
    el("section", { class: "portada-seccion portada-cursos", "aria-labelledby": "titulo-cursos" },
      cabeceraSeccion(P.cursos.antetitulo, tituloCursos, P.cursos.lead),
      el("ul", { class: "catalogo" },
        pies.map(([curso, zona]) => el("li", null, tarjetaCatalogo(curso, zona))),
        P.mas_cursos ? el("li", { class: "catalogo-proximo" },
          el("span", { class: "mas-icono", "aria-hidden": "true" }, "+"), el("p", null, P.mas_cursos)) : null)),
    el("section", { class: "portada-seccion portada-como", "aria-labelledby": "titulo-como" },
      cabeceraSeccion(P.como.antetitulo, tituloComo, P.como.lead),
      el("ol", { class: "pasos-como" }, P.como.pasos.map((paso, i) => el("li", { class: "paso-como" },
        el("p", { class: "paso-como-num" }, el("b", null, String(i + 1).padStart(2, "0")), " / " + paso.etiqueta),
        el("h3", null, paso.titulo),
        el("p", { class: "paso-como-texto" }, rico(paso.texto)),
        muestraPaso(paso, primero && primero.ide))))),
    piePortada());
  pintar();
  return { titulo: "Cursos", nodo, refrescar: async () => pintar() };
}

// La tabla de etapas del curso. En la etapa disponible de W01 se ven sus microdesafíos (de la lección).
function tablaEtapas(curso) {
  const etapaLeccion = curso.leccion === "leccion_w01.json" ? estado.leccion.etapa : null;
  const piezas = etapaLeccion ? (etapaLeccion.flujo || []).filter((p) => /^W\d+\.\d+ · /.test(p.texto)) : [];
  return el("div", { class: "panel-etapas" }, el("table", { class: "curso-etapas" },
    el("caption", { class: "solo-lector" }, "Etapas de " + curso.numero),
    el("thead", null, el("tr", null, el("th", { scope: "col" }, "Etapa"), el("th", { scope: "col" }, "Qué construyes"), el("th", { scope: "col" }, "Estado"))),
    el("tbody", null, curso.etapas.map((e) => {
      const lista = e.estado === "disponible";
      const filas = [el("tr", { class: "etapa-fila" + (lista ? " disponible" : "") },
        el("td", { class: "etapa-id" }, e.id), el("td", null, e.titulo),
        el("td", { class: "etapa-estado" }, lista ? "Disponible" : "Próximamente"))];
      if (lista && etapaLeccion && e.id === etapaLeccion.id) {
        for (const p of piezas) {
          const [id, ...resto] = p.texto.split(" · ");
          filas.push(el("tr", { class: "pieza-fila" }, el("td", { class: "pieza-id" }, id),
            el("td", null, el("code", null, p.titulo), el("span", { class: "pieza-texto" }, resto.join(" · "))), el("td")));
        }
      }
      return filas;
    }))));
}

// Página de un curso (#/cursos/<id>): todo lo del curso, aparte de la portada. Desde aquí se empieza o se continúa.
function paginaCurso(id) {
  const P = estado.cursos.portada;
  const T = P.pagina_curso;
  const curso = estado.cursos.cursos.find((c) => c.id === id);
  const disponible = curso.estado === "disponible";
  const etapaInicial = (curso.etapas || []).find((e) => e.estado === "disponible");
  const tituloEtapas = el("h2", { id: "titulo-etapas", tabindex: "-1" }, T.etapas.titulo);
  navPortada(
    el("a", { href: "#/" }, el("span", { "aria-hidden": "true" }, "← "), T.volver),
    (curso.etapas || []).length ? el("button", { type: "button", onclick: irA(tituloEtapas) }, T.etapas.titulo) : null,
    curso.clonar && estado.config.repo_url ? el("a", { href: estado.config.repo_url, rel: "noopener noreferrer", target: "_blank" }, "Repositorio ↗") : null);
  const zonaHero = el("div", { class: "acciones" });
  const zonaAvance = el("div", { class: "zona-avance" });
  const zonaCierre = el("div", { class: "acciones" });
  const pintar = pintorConFirma(() => {
    poner(zonaHero, accesoCurso(curso));
    poner(zonaAvance, avanceCurso(curso));
    poner(zonaCierre, disponible ? accesoCurso(curso) : null);
  });
  const valorMetrica = (m) => (m.desde === "retos" ? String(retosW01().length) : m.desde === "etapas" ? String((curso.etapas || []).length) : m.valor);
  const nodo = el("div", { class: "portada pagina-curso" },
    el("section", { class: "portada-seccion portada-hero", "aria-labelledby": "titulo-curso" },
      kicker(curso.numero, chipEstado(curso)),
      el("div", { class: "portada-hero-rejilla" },
        el("h1", { id: "titulo-curso" }, curso.titulo),
        el("div", { class: "portada-hero-lado" },
          el("p", { class: "portada-lead" }, rico(curso.resumen)),
          zonaHero, zonaAvance)),
      curso.clonar ? el("div", { class: "portada-clonar" }, el("p", { class: "portada-mini" }, curso.clonar.titulo), comando(curso.clonar.comando)) : null,
      curso.ide ? ventanaRepositorio(curso.ide) : null),
    curso.metricas ? el("ul", { class: "portada-metricas", "aria-label": "En números" }, curso.metricas.map((m) =>
      el("li", null, el("span", { class: "metrica-valor" }, valorMetrica(m)), el("span", { class: "metrica-texto" }, m.texto)))) : null,
    curso.pregunta || curso.ficha ? el("section", { class: "portada-seccion", "aria-labelledby": "titulo-proyecto" },
      cabeceraSeccion(T.proyecto.antetitulo, el("h2", { id: "titulo-proyecto" }, T.proyecto.titulo), null),
      el("div", { class: "curso-proyecto" },
        curso.pregunta ? el("div", { class: "curso-pregunta" },
          el("p", { class: "portada-mini" }, "La pregunta que responde tu agente"),
          el("p", null, "«" + curso.pregunta + "»")) : null,
        curso.ficha ? el("dl", { class: "curso-ficha" }, curso.ficha.map((f) => [el("dt", null, f.etiqueta), el("dd", null, rico(f.valor))])) : null)) : null,
    (curso.etapas || []).length ? el("section", { class: "portada-seccion", "aria-labelledby": "titulo-etapas" },
      cabeceraSeccion(T.etapas.antetitulo, tituloEtapas, null), tablaEtapas(curso)) : null,
    disponible && curso.cierre ? el("section", { class: "portada-seccion portada-cierre", "aria-labelledby": "titulo-cierre" },
      el("div", { class: "cierre-rejilla" },
        el("div", null,
          el("h2", { id: "titulo-cierre" }, curso.cierre.titulo),
          el("p", { class: "cierre-texto" },
            etapaInicial ? el("strong", null, etapaInicial.id + " · " + etapaInicial.titulo + ".") : null,
            curso.requisitos ? [" Necesitas: ", curso.requisitos] : null)),
        el("div", { class: "cierre-accion" }, curso.clonar ? comando(curso.clonar.comando) : null, zonaCierre))) : null,
    piePortada());
  pintar();
  return { titulo: curso.titulo, nodo, refrescar: async () => pintar() };
}

// --- Navegación ------------------------------------------------------------------------------------------
function paginaDe(hash) {
  const fijas = {
    "#/": paginaPortada,
    "#/preparar": paginaPrepararInicio,
    "#/python": paginaPythonInicio,
    "#/w01": paginaIntro,
    "#/w01/mapa": () => paginaMapa(),
    "#/w01/1": () => paginaReto("1.1"),
    "#/w01/2": () => paginaReto("1.2"),
    "#/w01/3": () => paginaReto("1.3"),
    "#/w01/ver": paginaObservar,
    "#/w01/cierre": paginaCierre,
  };
  if (fijas[hash]) return fijas[hash];
  const paso = hash.match(/^#\/preparar\/([1-7])$/);
  if (paso && Number(paso[1]) <= estado.leccion.preparar.pasos.length) return () => paginaPreparar(Number(paso[1]));
  const m = hash.match(/^#\/w01\/aprende\/(\d)$/);
  if (m && Number(m[1]) >= 1 && Number(m[1]) <= conceptos().length) return () => paginaConcepto(Number(m[1]));
  const mp = hash.match(/^#\/w01\/mapa\/(1\.[1-3])$/);
  if (mp) return () => paginaMapa(mp[1]);
  const cu = hash.match(/^#\/cursos\/([a-z0-9-]+)$/);
  if (cu && estado.cursos.cursos.some((c) => c.id === cu[1])) return () => paginaCurso(cu[1]);
  const py = hash.match(/^#\/python\/(\d)$/);
  if (py && Number(py[1]) >= 1 && Number(py[1]) <= partesPython().length) return () => paginaPython(Number(py[1]));
  return null;
}

// Las transiciones de la página anterior (revelar.js) se sueltan al pintar otra.
let soltarTransiciones = () => {};

function navegar(primeraVez = false, conservarScroll = false) {
  if (RE_CONECTAR.test(location.hash)) {
    tomarConexionDeHash();
    cambiarFase("conectando");
    reintentarAhora();
  }
  if (location.hash === "#/prep") history.replaceState(null, "", location.pathname + "#/preparar"); // Dirección de la versión anterior.
  // Sin dirección (o una que no existe): la portada. Desde allí, «Continuar» lleva a la última pantalla del curso.
  if (!paginaDe(location.hash)) history.replaceState(null, "", location.pathname + "#/");
  const enPortada = location.hash === "#/" || location.hash.startsWith("#/cursos/");
  const prefs = leerPrefs();
  const cambio = enPortada ? {} : { ultima_ruta: location.hash };
  if (location.hash.startsWith("#/w01") && !prefs.iniciado) cambio.iniciado = new Date().toISOString();
  const paso = location.hash.match(/^#\/preparar\/(\d)$/);
  if (paso) cambio.preparar = { ...(prefs.preparar || {}), [paso[1]]: true };
  guardarPrefs(cambio);
  const pagina = paginaDe(location.hash)();
  if (!enPortada) guardarPrefs({ ultima_titulo: pagina.titulo });
  estado.pagina = pagina;
  document.title = pagina.titulo + " · ORIGAMI";
  document.body.classList.toggle("en-portada", enPortada);
  document.getElementById("marca-sub").textContent = enPortada ? "Cursos" : estado.leccion.taller.titulo;
  const principal = document.getElementById("contenido");
  const scroll = window.scrollY;
  principal.replaceChildren(pagina.nodo);
  soltarTransiciones();
  soltarTransiciones = enPortada ? activarTransiciones(pagina.nodo) : () => {};
  pintarNavegacion();
  pintarConexion();
  window.scrollTo(0, conservarScroll ? scroll : 0);
  // Si al navegar seguía un desplazamiento suave (p. ej., «Ver los cursos» y enseguida una tarjeta), Chrome deja la
  // página nueva unos píxeles más abajo de su principio: se corrige en el cuadro siguiente.
  if (!conservarScroll) requestAnimationFrame(() => { if (window.scrollY) window.scrollTo({ top: 0, behavior: "instant" }); });
  if (!primeraVez && !conservarScroll) principal.focus({ preventScroll: true });
}

function mapaDeLeccion() {
  const retos = {};
  for (const [clave, r] of Object.entries(estado.leccion.retos)) {
    retos[clave] = { etapa: "1", titulo: r.titulo, archivo: r.archivo, funcion: r.funcion, region: r.region, requiere: [], evidencia: [], contexto: [] };
  }
  return { etapas: { "1": { id: "W01", titulo: estado.leccion.etapa.titulo, retos: Object.keys(retos) } }, retos };
}

async function leerProgreso(forzar) {
  let progreso;
  try {
    progreso = await api("/api/curso/progreso");
  } catch (e) {
    mostrarError(e);
    return;
  }
  conexion.ultimoContacto = Date.now();
  ocultarError();
  const firma = JSON.stringify(progreso);
  const cambio = forzar || firma !== estado.firmaProgreso;
  estado.progreso = progreso;
  estado.firmaProgreso = firma;
  if (cambio) {
    guardarCache(progreso);
    pintarNavegacion();
    pintarProgresoGlobal();
  }
  if (estado.pagina && estado.pagina.refrescar) await estado.pagina.refrescar(cambio);
}

// Un ciclo de lectura (polling): con conexión lee el progreso; sin conexión busca el servidor.
async function ciclo() {
  clearTimeout(estado.temporizador);
  try {
    if (conexion.fase !== "conectado") {
      await revisarConexion();
      if (conexion.fase === "conectado") await leerProgreso(true);
      else pintarProgresoGlobal();
    } else {
      await leerProgreso(false);
    }
  } catch (e) {
    mostrarError(e);
  }
  const oculto = document.hidden;
  const espera = conexion.fase === "conectado" ? (oculto ? 5000 : INTERVALO_MS) : (oculto ? 10000 : INTERVALO_BUSQUEDA_MS);
  estado.temporizador = setTimeout(ciclo, espera);
}

function reintentarAhora() {
  clearTimeout(estado.temporizador);
  estado.temporizador = setTimeout(ciclo, 0);
}

async function iniciar() {
  tomarConexionDeHash();
  const principal = document.getElementById("contenido");
  try {
    const [config, leccion, cursos] = await Promise.all(["/config.json", "/leccion_w01.json", "/cursos.json"].map(async (ruta) => {
      const respuesta = await fetch(ruta, { cache: "no-store" });
      if (!respuesta.ok) throw new Error(ruta + ": HTTP " + respuesta.status);
      return respuesta.json();
    }));
    estado.config = config;
    estado.leccion = leccion;
    estado.cursos = cursos;
  } catch (e) {
    principal.replaceChildren(el("h1", null, "No pude abrir la lección"),
      el("p", null, "La plataforma no pudo cargar sus archivos (" + e.message + "). Recarga la página; si sigue igual, avisa a quien facilita."));
    return;
  }
  estado.mapa = mapaDeLeccion();
  estado.progreso = progresoDeCache();
  pintarProgresoGlobal();
  window.addEventListener("hashchange", () => navegar(false));
  document.addEventListener("visibilitychange", () => { if (!document.hidden) reintentarAhora(); });
  document.addEventListener("keydown", (evento) => {
    const destino = evento.target;
    if (evento.altKey || evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
    if (destino && destino.closest && destino.closest("input, textarea, select, summary, [contenteditable], dialog")) return;
    if (estado.pagina && estado.pagina.tecla && estado.pagina.tecla(evento)) evento.preventDefault();
  });
  navegar(true);
  ciclo();
}

iniciar();
