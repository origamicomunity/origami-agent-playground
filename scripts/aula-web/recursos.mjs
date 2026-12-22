import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// El servidor local y el aula en Vercel usan la misma vista de Foundations I.
export function copiarVista(destino) {
  const origen = dirname(fileURLToPath(import.meta.url));
  for (const archivo of ["vista.js", "aula-doble.css", "media/portada.webp", "media/presentacion.mp4"]) {
    const ruta = join(destino, archivo.endsWith(".css") ? "css" : "", archivo);
    mkdirSync(dirname(ruta), { recursive: true });
    copyFileSync(join(origen, archivo), ruta);
  }
}
