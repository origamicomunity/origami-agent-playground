// Pruebas de la plataforma sin navegador: configuración del build, cabeceras de producción, el servidor estático de
// desarrollo y reglas de seguridad del código de la página. Sin dependencias: node --test.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { request } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { configuracion, conPrecargas, salidaSegura, validarRepoUrl } from "../scripts/build.mjs";
import { recorridoFormacion } from "../src/js/paginas/mapa-formacion.js";
import { cabecerasPara, crearServidor, reglasDeCabeceras } from "../scripts/servir.mjs";

const RAIZ = dirname(dirname(fileURLToPath(import.meta.url)));
const VERCEL = JSON.parse(readFileSync(join(RAIZ, "vercel.json"), "utf8"));
const HTML = readFileSync(join(RAIZ, "src", "index.html"), "utf8");
// Los archivos de una carpeta de src, con su ruta relativa a src (js/paginas/reto.js).
function archivosDe(carpeta, extension) {
  return readdirSync(join(RAIZ, "src", carpeta), { recursive: true }).map((r) => (carpeta + "/" + r).split("\\").join("/"))
    .filter((r) => r.endsWith(extension)).sort();
}
const MODULOS = archivosDe("js", ".js");
// El código de la página: el punto de entrada y sus módulos. El fondo del hero y las transiciones se revisan aparte.
const JS = ["curso.js", ...MODULOS.filter((r) => !/(cisne|revelar)\.js$/.test(r))].map((r) => readFileSync(join(RAIZ, "src", r), "utf8")).join("\n");
const CISNE = readFileSync(join(RAIZ, "src", "js", "cisne.js"), "utf8");
const REVELAR = readFileSync(join(RAIZ, "src", "js", "revelar.js"), "utf8");
// Los estilos, en el orden en que index.html los enlaza (el de la cascada).
const HOJAS = [...HTML.matchAll(/<link rel="stylesheet" href="\/([^"]+)">/g)].map((m) => m[1]);
const CSS = HOJAS.map((r) => readFileSync(join(RAIZ, "src", r), "utf8")).join("\n");
const LECCION = JSON.parse(readFileSync(join(RAIZ, "src", "leccion_w01.json"), "utf8"));
const CURSOS = JSON.parse(readFileSync(join(RAIZ, "src", "cursos.json"), "utf8"));

test("la dirección del repositorio: https, sin credenciales ni parámetros", () => {
  assert.equal(validarRepoUrl("https://github.com/org/origami-agent-workshop").url, "https://github.com/org/origami-agent-workshop");
  assert.equal(validarRepoUrl("https://github.com/org/origami-agent-workshop/").url, "https://github.com/org/origami-agent-workshop");
  for (const mala of ["http://github.com/org/x", "https://usuario:clave@github.com/org/x", "https://github.com/org/x?token=1",
    "https://github.com/org/x#a", "javascript:alert(1)", "github.com/org/x", "https://"]) {
    assert.equal(validarRepoUrl(mala).ok, false, mala);
  }
});

test("la variable de entorno manda sobre el archivo, y sin dirección el build lo avisa", () => {
  assert.equal(configuracion({ ORIGAMI_REPO_URL: "https://github.com/a/b" }).config.repo_url, "https://github.com/a/b");
  const sin = configuracion({ ORIGAMI_REPO_URL: "" });
  assert.equal(sin.config.repo_url, null);
  assert.ok(sin.problema);
  const c = configuracion({ ORIGAMI_REPO_URL: "https://github.com/a/b", VERCEL_GIT_COMMIT_SHA: "abc1234def" }).config;
  assert.deepEqual(Object.keys(c).sort(), ["api_compatible", "commit", "puerto_predeterminado", "repo_nombre", "repo_url", "version"]);
  assert.equal(c.api_compatible, 1);
});

test("el build nunca borra el proyecto, src/ ni una carpeta que los contenga", () => {
  const R = "/u/p/origami-agent-playground";
  const S = R + "/src";
  for (const d of ["/", "/u", "/u/p", R, S, S + "/x"]) assert.equal(salidaSegura(d, R, S), false, d);
  for (const d of [R + "/dist", "/tmp/x/dist", R + "/dist-aula"]) assert.equal(salidaSegura(d, R, S), true, d);
  for (const d of [R + "/tests", R + "/.git", R + "/scripts", "/home/u/Documents", R + "-otro"]) assert.equal(salidaSegura(d, R, S), false, d);
});

test("vercel.json: sitio estático, sin instalación y con las cabeceras de seguridad", () => {
  assert.equal(VERCEL.framework, null);
  assert.equal(VERCEL.installCommand, "");
  assert.equal(VERCEL.outputDirectory, "dist");
  const todas = cabecerasPara("/", reglasDeCabeceras());
  const csp = todas["Content-Security-Policy"];
  assert.match(csp, /default-src 'none'/);
  assert.match(csp, /script-src 'self'(;|$)/, "Sin scripts en línea ni de terceros");
  assert.match(csp, /connect-src 'self' http:\/\/127\.0\.0\.1:\*(;|$)/, "Solo lee la plataforma y el servidor local");
  assert.match(csp, /frame-ancestors 'none'/);
  assert.doesNotMatch(csp, /unsafe-inline|unsafe-eval|\*\.|https:\s/);
  assert.equal(todas["X-Content-Type-Options"], "nosniff");
  assert.equal(todas["Referrer-Policy"], "no-referrer");
  assert.equal(todas["X-Frame-Options"], "DENY");
  assert.equal(cabecerasPara("/curso.js", reglasDeCabeceras())["Cache-Control"], "no-cache");
  assert.equal(cabecerasPara("/cursos.json", reglasDeCabeceras())["Cache-Control"], "no-cache");
  for (const r of [...MODULOS, ...archivosDe("css", ".css")]) assert.equal(cabecerasPara("/" + r, reglasDeCabeceras())["Cache-Control"], "no-cache", r);
});

test("la portada: solo lo común a todos los cursos; cada curso con su tarjeta e imagen real", () => {
  const P = CURSOS.portada;
  for (const campo of ["antetitulo", "titulo", "titulo_tenue", "lead", "boton_cursos", "boton_como", "pie"]) {
    assert.ok(P[campo], "portada." + campo);
  }
  assert.ok(P.cursos.titulo && P.como.titulo, "Títulos de las secciones de la portada");
  assert.ok(P.pagina_curso.volver && P.pagina_curso.proyecto.titulo && P.pagina_curso.etapas.titulo, "Textos comunes de la página de un curso");
  for (const campo of ["clonar", "ide", "metricas", "cierre", "ficha"]) assert.ok(!(campo in P), "La portada no lleva el contenido de un curso: " + campo);
  assert.deepEqual(P.como.pasos.map((x) => x.muestra), ["pagina", "editor", "repaso"], "Las tres muestras de «Cómo funciona»");
  assert.match(P.como.pasos[1].comando, /^python comprobar\.py \d\.\d$/);
  assert.ok(!existsSync(join(RAIZ, "src", "portada.svg")), "Sin el diagrama de cajas: la imagen es el repositorio real");
  assert.ok(P.lead.length <= 125, "El subtítulo del hero es corto (" + P.lead.length + " caracteres)");
  assert.match(JS, /import \{ cisneInteractivo \} from "\.\.\/cisne\.js";/, "El hero usa el cisne del propio sitio");
  for (const externo of ["http://", "https://", "fetch(", "import("]) assert.ok(!CISNE.includes(externo), "El cisne no carga nada de fuera: " + externo);
  assert.match(CISNE, /prefers-reduced-motion: reduce/, "El cisne respeta «menos movimiento»");
  const ids = new Set();
  for (const c of CURSOS.cursos) {
    assert.ok(!ids.has(c.id), "id repetido: " + c.id);
    ids.add(c.id);
    assert.match(c.id, /^[a-z0-9-]+$/, c.id + ": el id sirve como dirección #/cursos/<id>");
    assert.ok(["disponible", "proximamente"].includes(c.estado), c.id + ": estado");
    for (const campo of ["numero", "titulo", "resumen", "entrada"]) assert.ok(c[campo], c.id + ": " + campo);
    assert.ok(c.rutas.some((r) => c.entrada === r || c.entrada.startsWith(r + "/")), c.id + ": la entrada es una ruta del curso");
    const im = c.imagen;
    assert.match(im.src, /^\/cursos\/[a-z0-9-]+\.(webp|png|jpg)$/, c.id + ": la imagen se sirve desde el propio sitio (CSP img-src 'self')");
    assert.ok(existsSync(join(RAIZ, "src", im.src)), c.id + ": la imagen existe en src" + im.src);
    assert.ok(im.ancho > 0 && im.alto > 0, c.id + ": la imagen declara su tamaño (sin saltos al cargar)");
    assert.ok(im.alt && im.alt.length > 40, c.id + ": la imagen describe lo que muestra");
    if (im.src.endsWith(".webp")) {
      const b = readFileSync(join(RAIZ, "src", im.src));
      assert.equal(b.subarray(0, 4).toString("latin1") + b.subarray(8, 12).toString("latin1"), "RIFFWEBP", c.id + ": es un WebP de verdad");
    }
  }
  assert.ok(CURSOS.cursos.some((c) => c.estado === "disponible"), "Al menos un curso disponible");
  assert.match(JS, /"#\/": paginaPortada/, "La portada es la ruta #/");
  assert.match(JS, /#\\\/cursos\\\/\(\[a-z0-9-\]\+\)\$/, "Cada curso tiene su dirección #/cursos/<id>");
  assert.match(HTML, /class="marca" href="#\/"/, "La marca lleva a la portada");
});

test("el mapa incluye cada curso publicado una sola vez y conserva el workshop por separado", () => {
  const plan = CURSOS.portada.cursos;
  const recorrido = recorridoFormacion(plan, CURSOS.cursos);
  const ids = recorrido.map(p=>p.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(plan.recorrido.length, 10);
  assert.equal(recorrido.at(-1).id, "workshop-01");
  assert.deepEqual(recorrido.filter(p=>p.disponible).map(p=>p.id).sort(),
    CURSOS.cursos.filter(c=>c.estado==="disponible").map(c=>c.id).sort());
  assert.equal(plan.titulo.endsWith(plan.acento),true);
  assert.ok(existsSync(join(RAIZ,"src/cursos/coleccion.webp")));
  for (const p of recorrido) {
    assert.ok(p.nombre && p.proyecto && p.logro && p.entrada && p.puente);
    assert.ok(p.especial || plan.etapas[p.etapa]);
    if (p.disponible) assert.equal(p.unidades,p.curso.etapas.length);
    for (const destino of p.destinos) assert.ok(destino>p.i && recorrido[destino]);
  }
  assert.deepEqual(recorrido[5].destinos,[6,7]);
  assert.deepEqual(recorrido[6].destinos,[8]);
  assert.deepEqual(recorrido[7].destinos,[8]);
  assert.deepEqual(recorrido[9].destinos,[10]);
  assert.deepEqual(recorrido[10].destinos,[]);
});

test("la disponibilidad la determina el catálogo, no una posición fija del mapa", () => {
  const plan=CURSOS.portada.cursos;
  const cuarto={...CURSOS.cursos[1],id:plan.recorrido[3].id,titulo:"Nuevo curso",estado:"proximamente"};
  const otros=CURSOS.cursos.filter(c=>c.id!==cuarto.id);
  const progreso=()=>recorridoFormacion(plan,[...otros,cuarto])[3];
  assert.equal(progreso().disponible,false);
  cuarto.estado="disponible";
  assert.equal(progreso().disponible,true);
  assert.equal(progreso().nombre,cuarto.titulo);
});

test("la página del Workshop 01: el repositorio real sin la solución y las etapas iguales a las de la lección", () => {
  const w01 = CURSOS.cursos.find((c) => c.leccion === "leccion_w01.json");
  assert.equal(w01.numero + " · " + w01.titulo, LECCION.taller.titulo);
  assert.equal(w01.pregunta, LECCION.taller.pregunta);
  assert.equal(w01.clonar.comando, "git clone {repo_url}", "El comando de clonar usa la URL configurada: nunca una inventada");
  assert.ok(w01.cierre.titulo, "Título del cierre");
  const ide = w01.ide;
  assert.ok(ide.archivos.includes(ide.archivo), "El archivo abierto está en el árbol de archivos");
  assert.equal(ide.codigo[0].trim().startsWith("def construir_payload("), true, "El editor empieza en construir_payload()");
  assert.ok(ide.region[0] >= ide.inicio && ide.region[1] <= ide.inicio + ide.codigo.length - 1, "La región está dentro de las líneas mostradas");
  assert.match(ide.codigo[ide.region[0] - ide.inicio], />>> TODO W01/, "La región empieza en el marcador de W01");
  assert.match(ide.codigo[ide.region[0] - ide.inicio + 1], /raise NotImplementedError/, "La región está sin resolver: nunca la solución");
  assert.match(ide.codigo[ide.region[1] - ide.inicio], /<<< TODO W01/, "La región termina en el marcador de cierre");
  assert.ok(!ide.codigo.some((l) => /^\s*payload = \{/.test(l)), "El editor no muestra la línea que resuelve W01.1");
  assert.deepEqual(Object.keys(ide.payload), ["model", "messages", "max_completion_tokens", "provider"], "El payload tiene los campos reales");
  assert.deepEqual(ide.payload.messages.map((m) => m.role), ["system", "user"]);
  assert.equal(ide.payload.messages[1].content, LECCION.taller.pregunta, "El mensaje del usuario es la pregunta del taller");
  assert.match(ide.comando, /^python comprobar\.py \d\.\d$/, "El comando de la terminal");
  assert.match(ide.salida[2], /^‖ /, "La terminal muestra el estado «sin empezar», coherente con el editor");
  for (const m of w01.metricas) assert.ok(m.texto && (m.valor || ["retos", "etapas"].includes(m.desde)), "Cada cifra tiene valor real o se calcula");
  for (const f of w01.ficha) assert.ok(f.etiqueta && f.valor, "Ficha: etiqueta y valor");
  assert.deepEqual(w01.etapas.map((e) => [e.id, e.titulo, e.estado]),
    [[LECCION.etapa.id, LECCION.etapa.titulo, "disponible"], ...LECCION.proximas.map((x) => [x.id, x.titulo, "proximamente"])]);
});

test("las transiciones entre secciones (D-149): solo en la portada y la página del curso, sin ocultar nada sin JavaScript", () => {
  assert.match(JS, /import \{ activarTransiciones \} from "\.\/revelar\.js";/, "Las transiciones son un módulo del propio sitio");
  assert.match(JS, /soltarTransiciones = enPortada \? activarTransiciones\(pagina\.nodo\)/, "Solo se activan en la portada y en la página de cada curso");
  for (const externo of ["http://", "https://", "fetch(", "import(", "requestAnimationFrame"]) assert.ok(!REVELAR.includes(externo), "revelar.js no usa " + externo);
  assert.match(REVELAR, /prefers-reduced-motion: reduce/, "Con «menos movimiento» no se activan");
  // Cada clase que revelar.js busca existe en las páginas: un cambio de nombre no apaga una transición sin que se note.
  const selectores = REVELAR.slice(REVELAR.indexOf("const TITULOS"), REVELAR.indexOf("const PASO_MS"));
  const clases = new Set([...selectores.matchAll(/"([^"\n]+)"/g)].flatMap((m) => [...m[1].matchAll(/\.([a-z][a-z0-9-]*)/g)].map((c) => c[1])));
  assert.ok(clases.size >= 15, "revelar.js nombra sus clases (" + clases.size + ")");
  for (const clase of clases) assert.ok(JS.includes('"' + clase) || JS.includes(" " + clase + '"') || JS.includes(" " + clase + " "), "La clase ." + clase + " existe en el código de la página");
  // Lo oculto depende de la raíz .rv-activo, que solo pone revelar.js; al imprimir o con «menos movimiento», todo se ve.
  for (const regla of CSS.match(/[^{}]*:not\(\.rv-visible\)[^{]*\{/g) || []) assert.match(regla, /\.rv-activo /, "Solo se oculta dentro de .rv-activo: " + regla.trim());
  assert.match(CSS, /@media print, \(prefers-reduced-motion: reduce\) \{\s*\.rv-activo \.rv-bloque:not\(\.rv-visible\) \{ opacity: 1;/, "Al imprimir o con «menos movimiento», todo visible");
  assert.match(CSS, /@supports \(animation-timeline: view\(\)\) \{\s*@media \(prefers-reduced-motion: no-preference\)/, "La salida del hero solo donde hay animation-timeline y movimiento");
});

test("el código de la página: módulos que enlazan, sin archivos sueltos, y estilos enlazados una sola vez", async () => {
  // Importarlos en Node comprueba que cada import existe y que ningún módulo toca la página al cargarse.
  const navegacion = await import(pathToFileURL(join(RAIZ, "src", "js", "navegacion.js")).href);
  assert.equal(typeof navegacion.iniciar, "function");
  assert.match(readFileSync(join(RAIZ, "src", "curso.js"), "utf8"), /^import \{ iniciar \} from "\.\/js\/navegacion\.js";\n\niniciar\(\);\n$/m, "curso.js solo arranca");
  // Cada módulo de js/ se usa: se llega a él desde curso.js.
  const vistos = new Set();
  const visitar = (r) => {
    if (vistos.has(r)) return;
    vistos.add(r);
    const texto = readFileSync(join(RAIZ, "src", r), "utf8");
    for (const m of texto.matchAll(/^import .* from "(\.[^"]+)";$/gm)) visitar(join(dirname(r), m[1]).split("\\").join("/"));
  };
  visitar("curso.js");
  assert.deepEqual([...vistos].filter((r) => r !== "curso.js").sort(), MODULOS, "Ningún módulo suelto ni import a un archivo que no existe");
  assert.deepEqual([...HOJAS].sort(), archivosDe("css", ".css"), "Cada hoja de css/ está enlazada en index.html, una vez");
  assert.equal(new Set(HOJAS).size, HOJAS.length);
  // El build precarga todos los módulos, en una sola tanda.
  const precargas = [...conPrecargas(HTML).matchAll(/<link rel="modulepreload" href="\/([^"]+)">/g)].map((m) => m[1]);
  assert.deepEqual(precargas.sort(), MODULOS);
});

test("la página no usa HTML dinámico, eval ni scripts en línea", () => {
  for (const prohibido of ["innerHTML", "outerHTML", "insertAdjacentHTML", "document.write", "eval(", "new Function"]) {
    assert.ok(!JS.includes(prohibido), prohibido);
    assert.ok(!CISNE.includes(prohibido), "cisne.js: " + prohibido);
    assert.ok(!REVELAR.includes(prohibido), "revelar.js: " + prohibido);
  }
  assert.doesNotMatch(HTML, /<script(?![^>]*\bsrc=)/, "Sin scripts en línea");
  assert.doesNotMatch(HTML, /\son[a-z]+=/, "Sin manejadores en línea");
  assert.doesNotMatch(HTML, /<style/, "Sin estilos en línea");
});

test("la página solo guarda navegación en localStorage, nunca aprobaciones calculadas por ella", () => {
  assert.equal((JS.match(/localStorage\.setItem\(/g) || []).length, 1, "Un solo lugar escribe localStorage");
  assert.ok(JS.includes('const CLAVE_ESTADO = "origami-v1"'));
  assert.ok(!/sessionStorage/.test(JS), "El código de conexión no va en sessionStorage (se perdería al cerrar la pestaña)");
  // El estado de un microdesafío sale del servidor (estado.progreso); la copia local solo se muestra sin conexión.
  assert.match(JS, /function progresoDeCache\(\)/);
  assert.match(JS, /desde_cache/);
});

test("la página solo habla con 127.0.0.1 y manda el código en una cabecera", () => {
  // El espacio de nombres de SVG es un identificador, no una dirección a la que se pida algo.
  const urls = [...JS.matchAll(/["'`](https?:\/\/[^"'`]+)["'`]/g)].map((m) => m[1]).filter((u) => u !== "http://www.w3.org/2000/svg");
  assert.deepEqual([...new Set(urls)], ["http://127.0.0.1:"]);
  assert.match(JS, /"X-Origami-Token"/);
  assert.match(JS, /credentials: "omit"/);
  assert.doesNotMatch(JS, /[?&]token=/);
});

test("la lección: siete pasos de preparación, sin pip, y los microdesafíos con su archivo", () => {
  const pasos = LECCION.preparar.pasos;
  assert.equal(pasos.length, 7);
  assert.ok(!JSON.stringify(pasos).includes("pip install -r"));
  assert.ok(JSON.stringify(pasos).includes("{python} comprobar.py entorno"));
  for (const clave of ["1.1", "1.2", "1.3"]) {
    assert.equal(LECCION.retos[clave].archivo, "provider.py", clave);
    assert.ok(LECCION.retos[clave].titulo, clave);
  }
  assert.deepEqual(LECCION.proximas.map((p) => p.id), ["W02", "W03", "W04", "W05", "W06"]);
});

// --- El servidor estático de desarrollo: mismas cabeceras y sin salir de dist/ ----------------------------------
function pedir(puerto, metodo, ruta) {
  return new Promise((listo, falla) => {
    const r = request({ host: "127.0.0.1", port: puerto, method: metodo, path: ruta }, (res) => {
      let cuerpo = "";
      res.on("data", (d) => { cuerpo += d; });
      res.on("end", () => listo({ estado: res.statusCode, cabeceras: res.headers, cuerpo }));
    });
    r.on("error", falla);
    r.end();
  });
}

test("servir.mjs sirve dist/ con las cabeceras de vercel.json y no sale de la carpeta", async () => {
  const tmp = mkdtempSync(join(tmpdir(), "origami-servir-"));
  const dir = join(tmp, "dist");
  try {
    await import("node:fs").then(({ mkdirSync }) => mkdirSync(dir));
    writeFileSync(join(dir, "index.html"), "<!doctype html><title>x</title>");
    writeFileSync(join(tmp, "secreto.txt"), "NO-DEBE-SALIR");
    writeFileSync(join(dir, ".env"), "API_KEY=x");
    let enlace = true;
    try { symlinkSync(join(tmp, "secreto.txt"), join(dir, "enlace.txt")); } catch { enlace = false; }
    const servidor = crearServidor({ dir });
    await new Promise((listo) => servidor.listen(0, "127.0.0.1", listo));
    const puerto = servidor.address().port;
    try {
      const raiz = await pedir(puerto, "GET", "/");
      assert.equal(raiz.estado, 200);
      assert.equal(raiz.cabeceras["content-security-policy"], cabecerasPara("/", reglasDeCabeceras())["Content-Security-Policy"]);
      for (const ruta of ["/../secreto.txt", "/%2e%2e/secreto.txt", "/.env", "/enlace.txt", "/no-existe"]) {
        const r = await pedir(puerto, "GET", ruta);
        assert.equal(r.estado, 404, ruta);
        assert.ok(!r.cuerpo.includes("NO-DEBE-SALIR") && !r.cuerpo.includes("API_KEY"), ruta);
      }
      assert.equal((await pedir(puerto, "POST", "/")).estado, 405);
      if (!enlace) console.log("  (sin enlaces simbólicos en este sistema: esa parte no se probó)");
    } finally {
      await new Promise((listo) => servidor.close(listo));
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
