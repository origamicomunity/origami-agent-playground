// Servidor estático de desarrollo: sirve dist/ con las MISMAS cabeceras que vercel.json (CSP incluida), para probar
// en tu computadora lo que se publicará. Sin dependencias. No es para producción: en producción sirve Vercel.
//
// Uso:  node scripts/servir.mjs                       → http://localhost:5173
//       node scripts/servir.mjs --puerto 5174 --dir dist
//       node scripts/servir.mjs --https --cert cert.pem --key key.pem   (solo para simular el despliegue HTTPS)
import { createServer as crearHttp } from "node:http";
import { createServer as crearHttps } from "node:https";
import { lstatSync, readFileSync } from "node:fs";
import { dirname, extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = dirname(dirname(fileURLToPath(import.meta.url)));
const TIPOS = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".ico": "image/x-icon",
};

export function reglasDeCabeceras() {
  const vercel = JSON.parse(readFileSync(join(RAIZ, "vercel.json"), "utf8"));
  return (vercel.headers || []).map((r) => ({ patron: new RegExp("^" + r.source + "$"), cabeceras: r.headers }));
}

export function cabecerasPara(ruta, reglas) {
  const salida = {};
  for (const regla of reglas) {
    if (regla.patron.test(ruta)) for (const { key, value } of regla.cabeceras) salida[key] = value;
  }
  return salida;
}

export function crearServidor({ dir = join(RAIZ, "dist"), https = null, aula = null } = {}) {
  const base = resolve(dir);
  const reglas = reglasDeCabeceras();
  const manejar = (pedido, respuesta) => {
    const enviar = (codigo, cuerpo, tipo, extra = {}) => {
      respuesta.writeHead(codigo, { "Content-Type": tipo, "Content-Length": Buffer.byteLength(cuerpo), ...extra });
      respuesta.end(pedido.method === "HEAD" ? undefined : cuerpo);
    };
    if (aula && pedido.url === "/api/aula") return aula(pedido, respuesta);
    if (pedido.method !== "GET" && pedido.method !== "HEAD") return enviar(405, "Método no permitido", "text/plain; charset=utf-8", { Allow: "GET, HEAD" });
    let ruta;
    try {
      ruta = decodeURIComponent(new URL(pedido.url, "http://x").pathname);
    } catch {
      return enviar(400, "Ruta inválida", "text/plain; charset=utf-8");
    }
    const cabeceras = cabecerasPara(ruta, reglas);
    if (aula) cabeceras["Content-Security-Policy"] += "; media-src 'self'";
    const relativa = ruta === "/" ? "index.html" : normalize(ruta).replace(/^[\\/]+/, "");
    const archivo = resolve(base, relativa);
    if (!archivo.startsWith(base + sep) || relativa.split(/[\\/]/).some((p) => p.startsWith("."))) {
      return enviar(404, "No encontrado", "text/plain; charset=utf-8", cabeceras);
    }
    try {
      const info = lstatSync(archivo);
      if (!info.isFile()) throw new Error("no es archivo");
      if (aula && ruta === "/media/presentacion.mp4") {
        const video = readFileSync(archivo);
        cabeceras["Accept-Ranges"] = "bytes";
        const rango = /^bytes=(\d+)-(\d*)$/.exec(pedido.headers.range || "");
        if (!rango) return enviar(200, video, "video/mp4", cabeceras);
        const inicio = Number(rango[1]), fin = Math.min(Number(rango[2] || video.length - 1), video.length - 1);
        if (inicio > fin) return enviar(416, "", "video/mp4", { ...cabeceras, "Content-Range": "bytes */" + video.length });
        cabeceras["Content-Range"] = `bytes ${inicio}-${fin}/${video.length}`;
        return enviar(206, video.subarray(inicio, fin + 1), "video/mp4", cabeceras);
      }
      return enviar(200, readFileSync(archivo), TIPOS[extname(archivo)] || "application/octet-stream", cabeceras);
    } catch {
      return enviar(404, "No encontrado", "text/plain; charset=utf-8", cabeceras);
    }
  };
  return https ? crearHttps(https, manejar) : crearHttp(manejar);
}

function main() {
  const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : undefined; };
  const puerto = Number(arg("--puerto") || 5173);
  const host = arg("--host") || "127.0.0.1";
  const dir = resolve(arg("--dir") || join(RAIZ, "dist"));
  const https = process.argv.includes("--https") ? { cert: readFileSync(arg("--cert")), key: readFileSync(arg("--key")) } : null;
  const servidor = crearServidor({ dir, https });
  servidor.listen(puerto, host, () => {
    const url = (https ? "https" : "http") + "://" + (host === "127.0.0.1" && !https ? "localhost" : host) + ":" + puerto;
    console.log("ORIGAMI · plataforma en " + url + " (sirve " + dir + " con las cabeceras de vercel.json)");
    console.log("Para conectarla con tu servidor local, inícialo con: python visualizer/server.py --origen " + url);
    console.log("Ctrl+C para cerrar.");
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
