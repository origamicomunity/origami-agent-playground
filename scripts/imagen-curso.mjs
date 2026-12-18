// Imagen de la tarjeta de un curso: una captura de su página real, en 16:9 desde la esquina superior izquierda del elemento.
// Uso, con la plataforma sirviéndose (npm run dev):
//   node scripts/imagen-curso.mjs "http://localhost:5173/#/cursos/workshop-01" ".pagina-curso .ide" src/cursos/workshop-01.webp ".ide-editor"
// El último argumento dice hasta dónde recortar a la derecha: un selector (hasta el borde derecho de ese elemento; con
// ".ide-editor", el árbol de archivos y el código, sin el panel del payload) o un ancho máximo en píxeles CSS.
// Después anota en cursos.json el tamaño que imprime (ancho_px y alto_px). Requiere Google Chrome (o la ruta en CHROME).
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const [url, selector, salida, limite = "100000"] = process.argv.slice(2);
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const perfil = mkdtempSync(join(tmpdir(), "perfil-captura-"));
const PUERTO = 9333;
const chrome = spawn(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--remote-debugging-port=" + PUERTO,
  "--user-data-dir=" + perfil, "--window-size=1440,1000", "about:blank"], { stdio: "ignore" });
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

try {
  let paginas = null;
  for (let i = 0; i < 50 && !paginas; i++) {
    await espera(200);
    try { paginas = await (await fetch("http://127.0.0.1:" + PUERTO + "/json/list")).json(); } catch { /* todavía arrancando */ }
  }
  const ws = new WebSocket(paginas.find((p) => p.type === "page").webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r, { once: true }));
  let id = 0;
  const pendientes = new Map();
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pendientes.has(m.id)) { pendientes.get(m.id)(m); pendientes.delete(m.id); }
  });
  const cdp = (method, params = {}) => new Promise((resolve, reject) => {
    const n = ++id;
    pendientes.set(n, (m) => (m.error ? reject(new Error(method + ": " + m.error.message)) : resolve(m.result)));
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  await cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 2, mobile: false });
  // Con «menos movimiento» la página no anima la entrada de los bloques (D-149): el editor se captura quieto y nítido.
  await cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await cdp("Page.navigate", { url });
  await espera(3000);
  const { result } = await cdp("Runtime.evaluate", { returnByValue: true, expression:
    `(() => { const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();
      const limite = ${JSON.stringify(limite)};
      const borde = /^\d+$/.test(limite) ? Number(limite) : document.querySelector(limite).getBoundingClientRect().right - r.left;
      return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height, borde: Math.floor(borde) }; })()` });
  const r = result.value;
  const ancho = Math.round(Math.min(r.w, (r.h * 16) / 9, r.borde));
  const alto = Math.round((ancho * 9) / 16);
  const foto = await cdp("Page.captureScreenshot", { format: "webp", quality: 86, captureBeyondViewport: true,
    clip: { x: r.x, y: r.y, width: ancho, height: alto, scale: 1 } });
  writeFileSync(salida, Buffer.from(foto.data, "base64"));
  console.log(JSON.stringify({ ventana: r, ancho_css: ancho, alto_css: alto, ancho_px: ancho * 2, alto_px: alto * 2 }));
  ws.close();
} finally {
  chrome.kill();
  await espera(300);
  rmSync(perfil, { recursive: true, force: true });
}
