// Build de la plataforma: copia src/ a dist/ y escribe dist/config.json con la configuración centralizada.
// Sin dependencias. Lo ejecuta Vercel (vercel.json → buildCommand) y también `npm run build` en tu computadora.
//
// Configuración (una sola fuente):
//   origami.config.json   valores por defecto, versionados en Git (sin secretos)
//   ORIGAMI_REPO_URL      variable de entorno: gana sobre repo_url del archivo (en Vercel: Settings → Environment Variables)
//
// En Vercel (variable VERCEL=1) el build falla si falta la URL del repositorio de ejercicios: así no se publica una
// página que no puede decir de dónde se descarga el workshop. En tu computadora solo avisa, y la página lo muestra.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, parse, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { copiarVista } from "./aula-web/recursos.mjs";

const RAIZ = dirname(dirname(fileURLToPath(import.meta.url)));
const SRC = join(RAIZ, "src");
const DIST = resolve(RAIZ, process.env.ORIGAMI_DIST || "dist");

// La carpeta de salida se borra antes de escribirla: nunca puede ser el proyecto, src/, la raíz del disco
// ni una carpeta que contenga el proyecto. Además, su nombre debe ser «dist» o «dist-*»: así un error en
// ORIGAMI_DIST no puede borrar tests/, .git, scripts/ ni una carpeta ajena.
export function salidaSegura(dist, raiz = RAIZ, src = SRC) {
  const dentro = (hija, madre) => hija === madre || hija.startsWith(madre.endsWith(sep) ? madre : madre + sep);
  return /^dist(-[\w.-]+)?$/.test(basename(dist)) && !(dentro(raiz, dist) || dentro(dist, src) || dist === parse(dist).root);
}

export function validarRepoUrl(valor) {
  if (!valor) return { ok: false, motivo: "falta" };
  let url;
  try {
    url = new URL(valor);
  } catch {
    return { ok: false, motivo: "no es una URL válida" };
  }
  if (url.protocol !== "https:") return { ok: false, motivo: "debe empezar con https://" };
  if (url.username || url.password) return { ok: false, motivo: "no debe llevar usuario ni contraseña" };
  if (url.search || url.hash) return { ok: false, motivo: "no debe llevar ? ni #" };
  return { ok: true, url: url.origin + url.pathname.replace(/\/+$/, "") };
}

export function configuracion(entorno = process.env) {
  const principal = entorno.VERCEL === "1" && entorno.VERCEL_ENV === "production";
  const archivo = JSON.parse(readFileSync(join(RAIZ, "origami.config.json"), "utf8"));
  const crudo = (entorno.ORIGAMI_REPO_URL || archivo.repo_url || "").trim();
  const repo = validarRepoUrl(crudo);
  const puerto = Number(archivo.puerto_predeterminado);
  if (!Number.isInteger(puerto) || puerto < 1024 || puerto > 65535) throw new Error("puerto_predeterminado inválido en origami.config.json");
  if (!Number.isInteger(archivo.api_compatible)) throw new Error("api_compatible inválido en origami.config.json");
  if (!/^[A-Za-z0-9._-]+$/.test(archivo.repo_nombre || "")) throw new Error("repo_nombre inválido en origami.config.json");
  const paquete = JSON.parse(readFileSync(join(RAIZ, "package.json"), "utf8"));
  return {
    config: {
      ...(entorno.AULA_ENSAYO === "1" ? {ensayos:true, desde:Number(entorno.AULA_DESDE??3), puertoAula:Number(entorno.AULA_PUERTO_REAL??5412)} : {}),
      ...(principal ? {aulaWeb:true, pilotoOnline:true, aulaPrincipal:true, crearRepo:"https://github.com/new"}
        : entorno.ORIGAMI_AULA === "1" ? {aulaWeb:true,crearRepo:"https://github.com/new",repoAlumno:entorno.AULA_REPO || ""} : {}),
      repo_url: repo.ok ? repo.url : null,
      repo_nombre: archivo.repo_nombre,
      puerto_predeterminado: puerto,
      api_compatible: archivo.api_compatible,
      version: paquete.version,
      commit: (entorno.VERCEL_GIT_COMMIT_SHA || "").slice(0, 7) || null,
    },
    problema: repo.ok ? null : crudo ? "ORIGAMI_REPO_URL " + repo.motivo + ": «" + crudo + "»" : "falta ORIGAMI_REPO_URL (la dirección del repositorio de ejercicios)",
  };
}

// Los módulos de js/ se piden todos a la vez (modulepreload): sin esto, el navegador los descubre de a un nivel de import
// por vez. La lista sale de la carpeta, así un módulo nuevo se precarga sin tocar index.html.
export function conPrecargas(html, src = SRC) {
  const modulos = [];
  const recorrer = (dir, base) => {
    for (const e of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (e.isDirectory()) recorrer(join(dir, e.name), base + e.name + "/");
      else if (e.name.endsWith(".js")) modulos.push(base + e.name);
    }
  };
  recorrer(join(src, "js"), "/js/");
  const entrada = '  <script type="module" src="/curso.js"></script>';
  if (!html.includes(entrada)) throw new Error("index.html no carga el punto de entrada /curso.js");
  return html.replace(entrada, entrada + "\n" + modulos.map((m) => '  <link rel="modulepreload" href="' + m + '">').join("\n"));
}

function main() {
  const { config, problema } = configuracion();
  if (problema) {
    if (process.env.VERCEL) {
      console.error("✗ Build detenido: " + problema + ".");
      console.error("  Defínela en Vercel → Settings → Environment Variables y vuelve a desplegar.");
      process.exit(1);
    }
    console.warn("! Aviso: " + problema + ". La página mostrará que falta configurarla.");
  }
  // Que una lección o un catálogo con un error no lleguen a publicarse.
  for (const archivo of ["leccion_w01.json", "cursos.json"]) JSON.parse(readFileSync(join(SRC, archivo), "utf8"));
  if (!salidaSegura(DIST)) {
    console.error("✗ ORIGAMI_DIST debe llamarse dist o dist-*, y no puede ser el proyecto, src/ ni una carpeta que los contenga: " + DIST);
    process.exit(1);
  }
  if (existsSync(DIST)) rmSync(DIST, { recursive: true, force: true });
  mkdirSync(DIST, { recursive: true });
  cpSync(SRC, DIST, { recursive: true, filter: (ruta) => !/(^|[\\/])\.[^\\/]+$/.test(ruta) || ruta === SRC });
  writeFileSync(join(DIST, "config.json"), JSON.stringify(config, null, 2) + "\n");
  let html = readFileSync(join(SRC, "index.html"), "utf8");
  if (config.aulaWeb) {
    copiarVista(DIST);
    html = html.replace("</head>", '  <link rel="stylesheet" href="/css/aula-doble.css">\n</head>');
  }
  writeFileSync(join(DIST, "index.html"), conPrecargas(html.replace("</body>", readFileSync(join(SRC,"foundations.html"),"utf8") + "</body>")));
  console.log("✓ Build listo en " + DIST);
  if (config.aulaWeb) return;
  console.log("  repositorio de ejercicios: " + (config.repo_url || "SIN CONFIGURAR"));
  console.log("  puerto del servidor local por defecto: " + config.puerto_predeterminado + " · API compatible: " + config.api_compatible);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
