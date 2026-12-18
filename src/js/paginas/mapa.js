// Página: El recorrido del dato por provider.py (#/w01/mapa, D-129).

import { bloqueCodigo } from "../codigo.js";
import { el, rico } from "../dom.js";
import { estado } from "../estado.js";
import { bloque, bloqueActividad, cabecera, conId, indiceNiveles, pieNavegacion, prediccion, tablaTrazado } from "../piezas.js";
import { conceptos, RUTA_DE_RETO } from "../progreso.js";

// provider.py de principio a fin, en orden de ejecución. Con #/w01/mapa/1.x resalta los pasos de ese microdesafío.
export function paginaMapa(resaltado = null) {
  const M = estado.leccion.mapa;
  const etiquetaReto = (clave) => "W01." + clave.split(".")[1];
  const esTuyo = (texto) => resaltado ? String(texto).includes(etiquetaReto(resaltado)) : /W01\.\d/.test(String(texto));
  const tramos = el("ol", { class: "tramos" }, M.tramos.map((t, i) => {
    const tuyo = t.quien !== "preparado";
    const enfocado = resaltado && t.quien === resaltado;
    return el("li", { class: "tramo" + (tuyo ? " tramo-tuyo" : "") + (enfocado ? " tramo-enfocado" : ""), id: enfocado ? "tramo-enfocado" : null, tabindex: enfocado ? "-1" : null },
      el("div", { class: "tramo-cabecera" }, el("span", { class: "tramo-num" }, String(i + 1)), el("h3", null, rico(t.donde)),
        tuyo ? el("a", { class: "insignia-tuya", href: RUTA_DE_RETO[t.quien] }, "Tu " + etiquetaReto(t.quien) + " →") : el("span", { class: "insignia-preparado" }, "Preparado")),
      el("p", null, rico(t.que)),
      el("p", { class: "tramo-tipos" }, el("span", null, el("strong", null, "Entra: "), rico(t.entra)), el("span", { "aria-hidden": "true" }, "→"),
        el("span", null, el("strong", null, "Sale: "), rico(t.sale))),
      bloqueCodigo(t.codigo.split("\n"), { numeros: false, etiqueta: "Fragmento real de provider.py" }));
  }));
  const nodo = el("div", { class: "pagina-lectura pagina-mapa" },
    cabecera("W01 · antes de Aprende", M.titulo, M.lead),
    resaltado ? el("p", { class: "aviso" }, "Resaltados: los pasos de tu ", el("strong", null, etiquetaReto(resaltado)), ". ",
      el("a", { href: RUTA_DE_RETO[resaltado] }, "Volver al microdesafío →"), " · ", el("a", { href: "#/w01/mapa" }, "Ver sin resaltar")) : null,
    indiceNiveles([["mapa-adaptador", "El adaptador"], ["mapa-tramos", "El camino, función por función"], ["mapa-responsables", "Quién hace qué"],
      ["mapa-pasos", "Los 13 pasos"], ["mapa-comprueba", "Comprueba"]]),
    conId("mapa-adaptador", bloque("teoria", "La pieza que construyes", "Un adaptador entre dos sistemas",
      el("p", null, rico(M.adaptador.texto)),
      el("ol", { class: "capas" }, M.adaptador.capas.map(([n, x]) => el("li", null, el("strong", null, rico(n)), el("span", null, rico(x))))))),
    conId("mapa-tramos", el("section", { class: "seccion" },
      el("h2", null, "El camino, función por función"),
      el("p", null, "En el orden en que se ejecuta. Tus tres regiones están marcadas; el resto ya viene escrito y puedes leerlo en tu editor."),
      tramos)),
    conId("mapa-responsables", bloque("relacion", "Responsabilidades", M.responsabilidades.titulo,
      tablaTrazado(M.responsabilidades, { resaltar: (fila) => esTuyo(fila[1]), clase: "tabla-mapa" }))),
    conId("mapa-pasos", bloque("partes", "Paso a paso", M.pasos.titulo,
      el("p", null, "Cada fila es una expresión del camino: qué tipo de valor había antes, qué operación ocurre y qué tipo queda después."),
      tablaTrazado(M.pasos, { resaltar: (fila) => esTuyo(fila[4]), clase: "tabla-mapa" }),
      el("h3", { class: "subtitulo" }, "Una línea, de adentro hacia afuera"),
      bloqueCodigo([M.adentro_afuera.codigo], { numeros: false, etiqueta: "Línea de enviar()" }),
      el("p", null, rico(M.adentro_afuera.texto)))),
    prediccion("mapa_loads", M.prediccion),
    conId("mapa-comprueba", bloqueActividad("mapa_act", M.actividad)));
  nodo.append(pieNavegacion(["#/w01", "Introducción de W01"], ["#/w01/aprende/1", "Aprende 1 · " + conceptos()[0].titulo]));
  if (resaltado) requestAnimationFrame(() => { const t = document.getElementById("tramo-enfocado"); if (t) t.scrollIntoView({ block: "start" }); });
  return { titulo: M.titulo + (resaltado ? " · " + etiquetaReto(resaltado) : ""), nodo, refrescar: () => {} };
}
