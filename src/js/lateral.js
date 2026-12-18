// La barra lateral (etapas y microdesafíos), el progreso global de la cabecera y «Reiniciar recorrido».

import { comando } from "./codigo.js";
import { el, icono, poner } from "./dom.js";
import { conexion, estado, reiniciarRecorrido } from "./estado.js";
import { conceptos, conceptoVisto, corridaNormalTerminada, cumplido, estadoDe, estadoPaso, ESTADOS, nombreReto, partesPython, preparado, pythonVisto, retosW01, RUTA_DE_RETO, rutaPython, sinMarcas } from "./progreso.js";

function itemNav(href, iconoTipo, texto, sub, clase = "") {
  const actual = location.hash === href;
  return el("li", null, el("a", { class: ("item-nav " + clase).trim(), href, "aria-current": actual ? "page" : null },
    icono(iconoTipo), el("span", { class: "item-texto" }, el("span", { class: "item-titulo" }, texto), sub ? el("span", { class: "sub" }, sub) : null)));
}

export function pintarNavegacion() {
  const lateral = document.getElementById("lateral");
  const enfocado = lateral.contains(document.activeElement) ? document.activeElement.getAttribute("href") : null;
  const retos = retosW01();
  const hechos = retos.filter(cumplido).length;
  const vistos = conceptos().filter((c) => conceptoVisto(c.id)).length;
  const pasos = estado.leccion.preparar.pasos;
  const listos = pasos.filter((_, i) => estadoPaso(i + 1) === "superado").length;
  const mostrarPasos = location.hash.startsWith("#/preparar") || !preparado();
  const partes = partesPython();
  const vistasPython = partes.filter((_, i) => pythonVisto(i + 1)).length;
  poner(lateral,
    el("a", { class: "item-nav volver-cursos", href: "#/" }, el("span", { class: "flecha-volver", "aria-hidden": "true" }, "←"),
      el("span", { class: "item-texto" }, el("span", { class: "item-titulo" }, "Todos los cursos"))),
    el("p", { class: "grupo-nav" }, "Antes de empezar"),
    el("ol", null, itemNav("#/preparar", preparado() ? "superado" : listos ? "en_curso" : "prep", "Prepara tu entorno",
      preparado() ? "Listo y conectado" : listos + " de " + pasos.length + " pasos")),
    mostrarPasos ? el("ol", { class: "sub-lista", "aria-label": "Pasos para preparar tu entorno" }, pasos.map((paso, i) =>
      itemNav("#/preparar/" + (i + 1), estadoPaso(i + 1), (i + 1) + " · " + paso.titulo, null, "hijo"))) : null,
    partes.length ? el("ol", null, itemNav("#/python", vistasPython === partes.length ? "superado" : vistasPython ? "en_curso" : "concepto",
      "El Python de W01", vistasPython + " de " + partes.length + " partes · a tu ritmo")) : null,
    partes.length && location.hash.startsWith("#/python") ? el("ol", { class: "sub-lista", "aria-label": "Partes de El Python de W01" },
      partes.map((p, i) => itemNav(rutaPython(i + 1), pythonVisto(i + 1) ? "visto" : "concepto", (i + 1) + " · " + sinMarcas(p.titulo), null, "hijo"))) : null,
    el("p", { class: "grupo-nav" }, "W01 · El proveedor"),
    el("ol", null,
      itemNav("#/w01", "leccion", "Introducción", "Qué vas a construir"),
      itemNav("#/w01/mapa", "leccion", "El recorrido del dato", "provider.py de principio a fin"),
      itemNav("#/w01/aprende/1", vistos === conceptos().length ? "superado" : vistos ? "en_curso" : "concepto", "Aprende",
        vistos + " de " + conceptos().length + " ideas")),
    el("ol", { class: "sub-lista", "aria-label": "Ideas de W01" }, conceptos().map((c, i) =>
      itemNav("#/w01/aprende/" + (i + 1), conceptoVisto(c.id) ? "visto" : "concepto", (i + 1) + " · " + c.titulo, null, "hijo"))),
    el("ol", null, itemNav(RUTA_DE_RETO[retos[0]], hechos === retos.length ? "superado" : hechos ? "en_curso" : "prep",
      "Construye", hechos + " de " + retos.length + " microdesafíos")),
    el("ol", { class: "sub-lista", "aria-label": "Microdesafíos de W01" }, retos.map((clave) =>
      itemNav(RUTA_DE_RETO[clave], estadoDe(clave), nombreReto(clave) + " · " + estado.mapa.retos[clave].titulo, ESTADOS[estadoDe(clave)], "hijo"))),
    el("ol", null,
      itemNav("#/w01/ver", corridaNormalTerminada() ? "superado" : "ver", "Observa al agente",
        corridaNormalTerminada() ? "Ya lo ejecutaste" : "Con tu código"),
      itemNav("#/w01/cierre", "cierre", "Cierre de W01", null)),
    el("p", { class: "grupo-nav" }, "Próximas etapas"),
    el("ol", { class: "proximas" }, estado.leccion.proximas.map((p) =>
      el("li", null, el("span", { class: "item-nav inactivo", "aria-disabled": "true" }, icono("bloqueado"),
        el("span", { class: "item-texto" }, el("span", { class: "item-titulo" }, p.id + " · " + p.titulo))))),
      el("li", { class: "nota-proximas" }, "Próximamente: no disponibles en esta versión.")),
    el("div", { class: "pie-lateral" },
      el("button", { type: "button", class: "boton-enlace boton-reiniciar", onclick: abrirReinicio }, "Reiniciar recorrido"),
      el("p", { class: "nota" }, "Este navegador guarda tu navegación; tus resultados vienen de tu terminal.")));
  if (enfocado) {
    const destino = lateral.querySelector('a[href="' + enfocado + '"]');
    if (destino) destino.focus();
  }
}

export function pintarProgresoGlobal() {
  const retos = retosW01();
  const hechos = retos.filter(cumplido).length;
  const barra = el("span", { class: "barra-progreso", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": String(retos.length),
    "aria-valuenow": String(hechos), "aria-label": "Microdesafíos de W01 superados" }, el("span", { class: "p" + hechos }));
  const viejo = conexion.fase !== "conectado" && estado.progreso;
  poner(document.getElementById("progreso-global"),
    el("span", { class: "progreso-etiqueta" }, "W01"), barra, el("span", null, hechos + " de " + retos.length),
    viejo ? el("span", { class: "progreso-viejo", title: "Sin conexión: es lo último que leyó esta página de tu terminal." }, "· último estado conocido") : null);
}

// --- Reiniciar el recorrido en este navegador ---------------------------------------------------------------
export function abrirReinicio() {
  const dialogo = el("dialog", { class: "dialogo", "aria-labelledby": "titulo-reinicio" },
    el("h2", { id: "titulo-reinicio" }, "¿Reiniciar el recorrido en este navegador?"),
    el("p", null, "Borra lo que esta página guardó aquí: la última pantalla, las ideas leídas, las rutas elegidas, las pistas y " +
      "predicciones que abriste y la conexión con tu servidor (tendrás que volver a conectarla)."),
    el("p", null, "No toca tu código ni tus resultados: esos viven en tu repositorio. Para empezar también el código desde cero, en tu terminal:"),
    comando("python comprobar.py reiniciar"),
    el("p", { class: "nota" }, "Ese comando guarda una copia de tu código en .respaldos/ antes de reiniciarlo."),
    el("div", { class: "acciones-dialogo" },
      el("button", { type: "button", class: "boton-secundario", onclick: () => { dialogo.close(); dialogo.remove(); } }, "Cancelar"),
      el("button", { type: "button", class: "boton-peligro", onclick: reiniciarRecorrido }, "Reiniciar en este navegador")));
  dialogo.addEventListener("close", () => dialogo.remove());
  document.body.append(dialogo);
  dialogo.showModal();
}
