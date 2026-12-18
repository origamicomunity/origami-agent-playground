import { archivosCalidad } from "./modulos.js";

export const demo=["Ana",["1"],["2",8,2],["3",25],["4"],["5"]];
export const rescate=["Leo",["1"],["x"],["2",8,0],["3","frío"],["3",0],["5"]];
export const guiaFinal="# Python Command Center\n\nTerminal para saludar, repartir piezas, convertir temperaturas y consultar el perfil.\n\n## Requisitos\n\nPython 3.11 o posterior. Solo usa la biblioteca estándar.\n\n## Ejecución\n\nAbre una terminal dentro de entrega, donde se encuentra este README. Ejecuta python -m centro. Si tu equipo usa python3, sustituye python en ambos comandos.\n\n## Pruebas\n\nEjecuta python -m centro.pruebas desde entrega. Debe aparecer Pruebas correctas.\n\n## Ejemplo\n\nEscribe Ana → 1 → 2 → 8 → 2 → 3 → 25 → 4 → 5, con Enter después de cada dato. Verás Fahrenheit: 77.0 y al salir Acciones: 4. Si una cantidad no es válida, el menú reaparece.";
export function entregaEjemplo(k){
  const base=archivosCalidad(3);
  const adaptar=t=>t.replace(/^from (operaciones|menu|validaciones) import/gm,"from .$1 import");
  return {
    "__init__.py":"# Paquete de Python Command Center",
    "__main__.py":adaptar(base.main),
    "menu.py":base.menu,
    "operaciones.py":adaptar(base.operaciones),
    "validaciones.py":base.validaciones,
    ...(k>=2?{"pruebas.py":adaptar(base.pruebas).replace('print("Pruebas correctas.")','assert convertir(0) == 32\nassert calcular(8, 2)[4] == 4\nprint("Pruebas correctas.")')} : {}),
    ...(k>=3?{"README.md":guiaFinal}:{})
  };
}
