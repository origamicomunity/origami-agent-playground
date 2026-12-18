import {spawnSync} from "node:child_process";
import {dirname, resolve} from "node:path";
import {fileURLToPath} from "node:url";

export const raiz = dirname(dirname(fileURLToPath(import.meta.url)));
export function repositorio(nombre) {
  const ruta = spawnSync("git", ["config", "--local", "--get", "origami."+nombre], {cwd:raiz, encoding:"utf8"});
  return resolve(raiz, process.env["ORIGAMI_"+nombre.toUpperCase()+"_DIR"] ||
    ruta.stdout?.trim() || "../origami-"+(nombre==="workshop"?"agent-workshop":"python-foundations"));
}
