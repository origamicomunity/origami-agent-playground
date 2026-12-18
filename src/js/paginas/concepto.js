// Página: un concepto de Aprende (#/w01/aprende/N).

import { bloqueCodigo } from "../codigo.js";
import { el, marca, rico } from "../dom.js";
import { adaptar, estado, guardarPrefs, leerPrefs } from "../estado.js";
import { bloque, bloqueActividad, conId, ejemploConcepto, enlazarMarcas, indiceNiveles, listaDefiniciones, listaOjo, listaVariaciones, pieNavegacion, tablaTrazado } from "../piezas.js";
import { conceptos, conceptoVisto, nombreReto, RUTA_DE_RETO } from "../progreso.js";

export function paginaConcepto(n) {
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
