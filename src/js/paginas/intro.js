// Página: introducción de W01 (#/w01).

import { el, icono, poner, rico } from "../dom.js";
import { estado } from "../estado.js";
import { bloque, cabecera, pieNavegacion, prediccion } from "../piezas.js";
import { conceptos, conceptoVisto, insignia, nombreReto, partesPython, retosW01, RUTA_DE_RETO } from "../progreso.js";
import { tarjetasPython } from "./python.js";

function flujoW01(pasos) {
  return el("ol", { class: "flujo-mini", "aria-label": "Lo que hace tu programa en W01" }, pasos.map((p, i) =>
    el("li", { class: "flujo-paso flujo-" + p.id }, el("span", { class: "flujo-num", "aria-hidden": "true" }, String(i + 1)),
      el("strong", null, p.titulo), el("span", null, p.texto))));
}

function tarjetasRetos() {
  const lista = el("ol", { class: "lista-retos" });
  function pintar() {
    poner(lista, retosW01().map((clave, i) => el("li", null,
      el("a", { class: "tarjeta-reto", href: RUTA_DE_RETO[clave] },
        el("span", { class: "numero-reto", "aria-hidden": "true" }, String(i + 1)),
        el("span", { class: "tarjeta-texto" },
          el("strong", null, nombreReto(clave) + " · " + estado.mapa.retos[clave].titulo),
          el("span", { class: "sub" }, rico(estado.leccion.retos[clave].mision)),
          el("span", { class: "sub" }, el("code", null, estado.mapa.retos[clave].funcion + "()"))),
        insignia(clave)))));
  }
  pintar();
  return { lista, pintar };
}

export function paginaIntro() {
  const E = estado.leccion.etapa;
  const retos = tarjetasRetos();
  const nodo = el("div", { class: "pagina-lectura" },
    cabecera("Etapa 1 de 6 · " + E.duracion + " · archivo " + E.archivo, E.titulo, E.construiras),
    el("blockquote", { class: "cita" }, el("span", { class: "cita-etiqueta" }, "La pregunta de esta etapa"), rico(E.pregunta)),
    bloque("ejemplo", "Lo que vas a construir", "Tu programa, de la pregunta a la respuesta", flujoW01(E.flujo),
      el("p", { class: "nota" }, "Los pasos 2, 3 y 4 son tus tres microdesafíos. Lo demás ya viene preparado.")),
    el("section", { class: "seccion" },
      el("h2", null, "Cómo se recorre esta lección"),
      el("ol", { class: "recorrido" }, E.recorrido.map(([t, x], i) => el("li", null, el("span", { class: "recorrido-num" }, String(i + 1)),
        el("strong", null, t), el("span", null, x))))),
    E.tiempo ? el("p", { class: "aviso aviso-ambar" }, el("strong", null, "Sobre el tiempo. "), rico(E.tiempo)) : null,
    E.cadena ? bloque("teoria", "La idea de todo W01", E.cadena.titulo,
      el("p", null, rico(E.cadena.texto)),
      el("ol", { class: "cadena" }, E.cadena.pasos.map((x) => el("li", null, rico(x)))),
      el("p", { class: "nota" }, rico(E.cadena.nota), " ", el("a", { href: "#/w01/mapa" }, "Míralo en el código: El recorrido del dato →"))) : null,
    partesPython().length ? el("section", { class: "seccion" },
      el("h2", null, "Antes del taller · El Python de W01"),
      el("p", null, "Cada línea que escribes en W01 junta varias piezas de Python. Empieza por el diagnóstico de entrada, sin nota: te dice qué partes conviene reforzar."),
      tarjetasPython()) : null,
    el("section", { class: "seccion" },
      el("h2", null, "El recorrido del dato"),
      el("p", null, rico("`provider.py` completo, en el orden en que se ejecuta: qué hace cada función, qué tipo de dato pasa de una a otra y dónde están tus tres regiones.")),
      el("p", null, el("a", { class: "boton-suave", href: "#/w01/mapa" }, "Abrir El recorrido del dato →"))),
    el("section", { class: "seccion" },
      el("h2", null, "Aprende · 6 ideas"),
      el("p", null, "No hace falta saber de APIs, HTTP ni JSON: cada idea parte de un problema y termina en el lugar del código donde la usas."),
      el("ol", { class: "rejilla-conceptos" }, conceptos().map((c, i) => el("li", null,
        el("a", { class: "tarjeta-concepto" + (conceptoVisto(c.id) ? " vista" : ""), href: "#/w01/aprende/" + (i + 1) },
          el("span", { class: "concepto-num" }, String(i + 1)),
          el("span", { class: "tarjeta-texto" }, el("strong", null, c.titulo), el("span", { class: "sub" }, c.resumen)),
          conceptoVisto(c.id) ? el("span", { class: "visto" }, icono("visto"), el("span", { class: "solo-lector" }, "leída")) : null))))),
    prediccion("w01_minimo", E.prediccion),
    el("section", { class: "seccion" },
      el("h2", null, "Construye · 3 microdesafíos"),
      el("p", null, "Los tres están en ", el("code", null, E.archivo), ". Hazlos en orden: siguen el camino del dato, de armar el pedido a leer la respuesta. Cada uno se comprueba solo en tu terminal, sin esperar a los otros."),
      retos.lista),
    el("div", { class: "rejilla-2" },
      el("div", { class: "tarjeta" }, el("h3", null, "Al terminar W01"), el("p", null, rico(E.resultado.intro)),
        el("ul", null, E.resultado.lista.map((o) => el("li", null, rico(o)))), el("p", { class: "nota" }, rico(E.resultado.nota))),
      el("div", { class: "tarjeta" }, el("h3", null, "Ya viene preparado"), el("p", null, rico(E.preparado)),
        el("h3", null, "Lo que W01 no cubre"), el("p", { class: "nota" }, rico(E.fuera)))),
    el("p", { class: "acciones" }, el("a", { class: "boton-principal", href: "#/w01/mapa" }, "Siguiente: El recorrido del dato →")),
    pieNavegacion(partesPython().length ? ["#/python", "El Python de W01"] : ["#/preparar", "Prepara tu entorno"], ["#/w01/mapa", "El recorrido del dato"]));
  return { titulo: "W01 · " + E.titulo, nodo, refrescar: (cambio) => { if (cambio) retos.pintar(); } };
}
