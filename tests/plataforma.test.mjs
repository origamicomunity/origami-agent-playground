// Pruebas de la plataforma sin navegador: configuración del build, cabeceras de producción, el servidor estático de
// desarrollo y reglas de seguridad del código de la página. Sin dependencias: node --test.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { request } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { configuracion, salidaSegura, validarRepoUrl } from "../scripts/build.mjs";
import { cabecerasPara, crearServidor, reglasDeCabeceras } from "../scripts/servir.mjs";

const RAIZ = dirname(dirname(fileURLToPath(import.meta.url)));
const VERCEL = JSON.parse(readFileSync(join(RAIZ, "vercel.json"), "utf8"));
const JS = readFileSync(join(RAIZ, "src", "curso.js"), "utf8");
const HTML = readFileSync(join(RAIZ, "src", "index.html"), "utf8");
const LECCION = JSON.parse(readFileSync(join(RAIZ, "src", "leccion_w01.json"), "utf8"));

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
  for (const d of [R + "/dist", "/tmp/x/dist", R + "-otro"]) assert.equal(salidaSegura(d, R, S), true, d);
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
});

test("la página no usa HTML dinámico, eval ni scripts en línea", () => {
  for (const prohibido of ["innerHTML", "outerHTML", "insertAdjacentHTML", "document.write", "eval(", "new Function"]) {
    assert.ok(!JS.includes(prohibido), prohibido);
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
