// Arranque para una copia recién descargada de la rama de prueba.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, renameSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { raiz } from "./repos.mjs";

const version = "0291c8fca2467a3d61808c5afa54285c4eb17453";
const url = "https://github.com/origamicomunity/origami-python-foundations.git";
const privado = join(raiz, ".origami", "aula");
const env = process.env;

function verificar(comando, args) {
  return spawnSync(comando, args, { encoding:"utf8", timeout:12000 });
}

function prepararPython() {
  const opciones = env.PYTHON ? [env.PYTHON] : process.platform === "win32" ? ["py", "python", "python3"] : ["python3", "python"];
  for (const comando of opciones) {
    const prueba = verificar(comando, ["-c", "import sys; sys.exit(1) if sys.version_info < (3, 11) else print(sys.executable)"]);
    if (prueba.status === 0 && prueba.stdout.trim()) return prueba.stdout.trim();
  }
  throw Error("Instala Python 3.11 o posterior y vuelve a abrir la terminal.");
}

function prepararEjercicios() {
  if (env.ORIGAMI_FOUNDATIONS_DIR) return resolve(raiz, env.ORIGAMI_FOUNDATIONS_DIR);
  const destino = join(privado, version);
  if (existsSync(join(destino, "aula.py"))) return destino;
  console.log("Descargando los ejercicios de Python Foundations I…");
  const tmp = mkdtempSync(join(privado, "descarga-"));
  try {
    const git = (...args) => {
      const r = spawnSync("git", args, {cwd:tmp, stdio:"inherit", timeout:120000, env:{...env, GIT_TERMINAL_PROMPT:"0"}});
      if (r.status !== 0) throw Error("No se pudieron descargar los ejercicios. Comprueba tu conexión con GitHub y vuelve a ejecutar npm run aula.");
    };
    git("init", "--quiet");
    git("fetch", "--quiet", "--depth=1", "--no-tags", url, version);
    git("checkout", "--quiet", "--detach", version);
    if (!existsSync(join(tmp, "aula.py"))) throw Error("La descarga del aula está incompleta.");
    renameSync(tmp, destino);
    return destino;
  } finally {
    rmSync(tmp, {recursive:true, force:true});
  }
}

try {
  if (Number(process.versions.node.split(".")[0]) < 22) throw Error("Se requiere Node.js 22 o posterior.");
  if (verificar("git", ["--version"]).status !== 0) throw Error("Instala Git y vuelve a abrir la terminal.");
  env.AULA_PYTHON = prepararPython();
  process.umask(0o077);
  mkdirSync(privado, {recursive:true});
  env.ORIGAMI_FOUNDATIONS_DIR = prepararEjercicios();
  env.ORIGAMI_DIST = join(privado, "web");
  env.AULA_DATOS ||= join(privado, "proyectos");
  env.ORIGAMI_AULA = "1";
  env.ORIGAMI_REPO_URL ||= "https://github.com/origamicomunity/origami-agent-workshop";
  const compilacion = spawnSync(process.execPath, ["scripts/build.mjs"], {cwd:raiz, stdio:"inherit"});
  if (compilacion.status !== 0) throw Error("No se pudo preparar la página del curso.");
  if (verificar("gh", ["--version"]).status !== 0) {
    console.warn("Puedes elegir «Probar sin GitHub». Para conectar tu repositorio instala GitHub CLI y reinicia el aula.");
  }
  await import("./aula.mjs");
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
