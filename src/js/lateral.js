// La barra lateral (etapas y microdesafíos), el progreso global de la cabecera y «Reiniciar recorrido».

import { comando } from "./codigo.js";
import { el, icono, poner } from "./dom.js";
import { conexion, estado, reiniciarRecorrido } from "./estado.js";
import { conceptos, conceptoVisto, corridaNormalTerminada, cumplido, estadoDe, estadoPaso, ESTADOS, nombreReto, partesPython, preparado, pythonVisto, retosW01, RUTA_DE_RETO, rutaPython, sinMarcas } from "./progreso.js";

function itemNav(href, iconoTipo, texto, sub, clase = "") {
  const actual = location.hash === href || (href === "#/w01/mapa" && location.hash.startsWith(href + "/"));
  return el("li", null, el("a", { class: ("item-nav " + clase).trim(), href, "aria-current": actual ? "page" : null },
    icono(iconoTipo), el("span", { class: "item-texto" }, el("span", { class: "item-titulo" }, texto), sub ? el("span", { class: "sub" }, sub) : null)));
}

export function pintarNavegacion() {
  if (!document.body.classList.contains("taller")) return;
  const lateral = document.getElementById("lateral");
  const enfocado = lateral.contains(document.activeElement) ? document.activeElement.getAttribute("href") : null;
  const retos = retosW01();
  const hechos = retos.filter(cumplido).length;
  const vistos = conceptos().filter((c) => conceptoVisto(c.id)).length;
  const pasos = estado.leccion.preparar.pasos;
  const listos = pasos.filter((_, i) => estadoPaso(i + 1) === "superado").length;
  const partes = partesPython();
  const vistasPython = partes.filter((_, i) => pythonVisto(i + 1)).length;
  const curso = estado.cursos.cursos.find(c=>c.id==="workshop-01");
  const anterior = lateral.querySelector(".indice-taller");
  const misma = anterior?.dataset.ruta === location.hash;
  const temas = el("button",{type:"button",class:"pf-temas","aria-controls":"indice-unidad",
    "aria-expanded": misma ? anterior.querySelector(".pf-temas").getAttribute("aria-expanded") : "false"}, "Temas del workshop");
  temas.onclick=()=>temas.setAttribute("aria-expanded",String(temas.getAttribute("aria-expanded")!=="true"));
  function grupo(id,titulo,...items){
    const lista=el("ul",null,items);
    const activo=!!lista.querySelector("[aria-current]");
    const abierto=misma ? anterior.querySelector("#"+id)?.open : activo;
    return el("details",{id,class:"pf-grupo"+(activo?" pf-actual":""),open:abierto},el("summary",null,titulo),lista);
  }
  poner(lateral,el("div",{class:"u-indice indice-taller","data-ruta":location.hash},temas,
    el("div",{id:"indice-unidad"},
      el("a",{class:"item-nav pf-volver",href:"#/cursos/"+curso.id},
        el("img",{src:curso.tarjeta.src,alt:"",width:228,height:104}),el("span",null,"← Agentes sin SDK")),
      el("p",{class:"pf-unidad"},"Workshop 01 · El proveedor"),
      grupo("entorno","Prepara tu entorno",
        itemNav("#/preparar",preparado()?"superado":"prep","Guía de instalación",preparado()?"Listo y conectado":listos+" de "+pasos.length+" pasos"),
        pasos.map((paso,i)=>itemNav("#/preparar/"+(i+1),estadoPaso(i+1),(i+1)+" · "+paso.titulo))),
      partes.length ? grupo("repaso-python","El Python de W01",
        itemNav("#/python",vistasPython===partes.length?"superado":"concepto","Mapa de conceptos",vistasPython+" de "+partes.length+" partes"),
        partes.map((p,i)=>itemNav(rutaPython(i+1),pythonVisto(i+1)?"visto":"concepto",(i+1)+" · "+sinMarcas(p.titulo)))) : null,
      grupo("teoria-w01","Teoría",
        itemNav("#/w01","leccion","Introducción",vistos+" de "+conceptos().length+" ideas"),
        itemNav("#/w01/mapa","leccion","El recorrido del dato"),
        conceptos().map((c,i)=>itemNav("#/w01/aprende/"+(i+1),conceptoVisto(c.id)?"visto":"concepto",(i+1)+" · "+c.titulo))),
      grupo("practica-w01","Práctica · "+hechos+" de "+retos.length,
        retos.map(clave=>itemNav(RUTA_DE_RETO[clave],estadoDe(clave),nombreReto(clave)+" · "+estado.mapa.retos[clave].titulo,ESTADOS[estadoDe(clave)]))),
      grupo("cierre-w01","Ejecución y cierre",
        itemNav("#/w01/ver",corridaNormalTerminada()?"superado":"ver","Observa al agente"),
        itemNav("#/w01/cierre","cierre","Cierre de W01")),
      grupo("proximas-w01","Próximas etapas",
        estado.leccion.proximas.map(p=>el("li",null,el("span",{class:"item-nav inactivo","aria-disabled":"true"},icono("bloqueado"),p.id+" · "+p.titulo)))),
      el("a",{class:"item-nav volver-cursos",href:"#/"},"← Todos los cursos"),
    el("div", { class: "pie-lateral" },
      el("button", { type: "button", class: "boton-enlace boton-reiniciar", onclick: abrirReinicio }, "Reiniciar recorrido"),
      el("p", { class: "nota" }, "Este navegador guarda tu navegación; tus resultados vienen de tu terminal.")))));
  if (!misma) {
    lateral.scrollTop=0;
    const activo=lateral.querySelector("[aria-current]");
    if(activo && lateral.scrollHeight>lateral.clientHeight)
      lateral.scrollTop=Math.max(0,activo.getBoundingClientRect().bottom-lateral.getBoundingClientRect().bottom+24);
  }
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
