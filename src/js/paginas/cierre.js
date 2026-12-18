// Página: cierre de W01 (#/w01/cierre).

import { bloqueCodigo, botonCopiarTexto, comando } from "../codigo.js";
import { api, mostrarError } from "../conexion.js";
import { el, icono, plural, poner, rico } from "../dom.js";
import { adaptar, conexion, estado } from "../estado.js";
import { abrirReinicio } from "../lateral.js";
import { bloque, cabecera, conId, listaOjo, pieNavegacion, prediccion, preguntaAbierta, tablaTrazado } from "../piezas.js";
import { conceptos, conceptoVisto, corridaNormalTerminada, cumplido, experimentoProbado, explicacionCompleta, guardadoDe, nombreReto, retosW01, RUTA_DE_RETO } from "../progreso.js";
import { pintarResultado, pintarVisor } from "../resultado.js";

export function paginaCierre() {
  const C = estado.leccion.cierre;
  const F = C.actividad_f;
  const retos = retosW01();
  const EXTRA = "extra-1";
  const zonaResumen = el("div");
  const zonaExtraResultado = el("div", { class: "panel-resultado", "aria-live": "polite" });
  const zonaExtraVisor = el("div");
  const zonaExtraSolucion = el("div");
  let solucionExtra = null;
  let firmaCodigoExtra = "";
  const hayExtra = () => Boolean(estado.mapa && estado.mapa.extras && estado.mapa.extras["1"]);

  // Lo que respalda una ejecución real (terminal o corrida) cuenta para completar W01. Las explicaciones son tuyas:
  // se muestran aparte, para tu revisión, porque la página no puede saber si entendiste (condición D).
  function pintar() {
    const entorno = estado.progreso && estado.progreso.entorno;
    const vistas = conceptos().filter((c) => conceptoVisto(c.id)).length;
    const items = [
      [Boolean(entorno && entorno.ok), "Comprobaste tu entorno", "#/preparar/5"],
      [vistas === conceptos().length, "Leíste las " + conceptos().length + " ideas de Aprende (" + vistas + " de " + conceptos().length + ")", "#/w01/aprende/1"],
      ...retos.map((clave) => [cumplido(clave), nombreReto(clave) + " · " + estado.mapa.retos[clave].titulo, RUTA_DE_RETO[clave]]),
      [corridaNormalTerminada(), "Ejecutaste al agente con tu código y llegó a una respuesta final", "#/w01/ver"],
      [experimentoProbado(), "Provocaste un fallo con un escenario de Observa", "#/w01/ver"],
    ];
    const hechos = items.filter(([ok]) => ok).length;
    const explicaciones = retos.map((clave) => [explicacionCompleta(clave), nombreReto(clave) + " · la decisión y el recorrido del dato", RUTA_DE_RETO[clave]]);
    const faltan = explicaciones.filter(([ok]) => !ok).length;
    const extra = guardadoDe(EXTRA);
    poner(zonaResumen,
      conexion.fase !== "conectado" ? el("p", { class: "aviso" }, "Sin conexión con tu servidor: esta lista usa lo último que leyó esta página. ",
        el("a", { href: "#/preparar/7" }, "Ver la conexión →")) : null,
      el("p", { class: hechos === items.length ? "aviso aviso-exito" : "aviso" }, hechos === items.length
        ? "W01 completo: hiciste todo el recorrido." + (faltan ? " Te " + plural(faltan, "falta una explicación", "faltan " + faltan + " explicaciones") + ": están abajo." : "")
        : "Llevas " + hechos + " de " + items.length + ". Puedes volver a cualquier paso: ninguno se bloquea."),
      el("ul", { class: "checklist" }, items.map(([ok, texto, href]) => el("li", { class: ok ? "ok" : "" },
        icono(ok ? "superado" : "prep"), el("a", { href }, texto), el("span", { class: "solo-lector" }, ok ? " (hecho)" : " (pendiente)")))),
      el("p", { class: "titulo-grupo" }, "Explica tu código · para tu revisión, no es nota"),
      el("ul", { class: "checklist" }, explicaciones.map(([ok, texto, href]) => el("li", { class: ok ? "ok" : "" },
        icono(ok ? "visto" : "prep"), el("a", { href: href }, texto), el("span", { class: "solo-lector" }, ok ? " (escrita)" : " (pendiente)")))),
      el("p", { class: "nota" }, "Las comprobaciones dicen que tu código hace lo esperado; tus explicaciones, si lo entiendes. Quedan solo en este navegador."),
      hayExtra() ? el("p", { class: "nota" }, "Ejercicio extra (opcional, no cuenta): ",
        el("strong", null, extra.estado === "superado" ? "superado" : extra.intentos ? "en curso" : "sin empezar"), ".") : null);
  }

  function pintarSolucionExtra() {
    const g = guardadoDe(EXTRA);
    const habilitada = (g.intentos || 0) >= 1 || g.estado === "superado";
    if (solucionExtra && solucionExtra.disponible) {
      poner(zonaExtraSolucion, el("div", { class: "pista pista-solucion" },
        el("h3", null, "Una solución posible"),
        el("div", { class: "con-copiar" }, bloqueCodigo(solucionExtra.lineas, { numeros: false, etiqueta: "Solución de referencia" }),
          botonCopiarTexto(solucionExtra.lineas.join("\n"), "Copiar")),
        el("p", { class: "nota" }, "Compárala con la tuya antes de copiarla. Hay otras formas correctas: las comprobaciones miran lo que hace tu código, no cómo está escrito.")));
    } else if (habilitada) {
      poner(zonaExtraSolucion, el("button", {
        type: "button", class: "boton-suave",
        onclick: async () => {
          try { solucionExtra = await api("/api/curso/solucion?reto=" + EXTRA); } catch (e) { mostrarError(e); }
          pintarSolucionExtra();
        },
      }, "Ver una solución posible"));
    } else {
      poner(zonaExtraSolucion, el("p", { class: "nota con-icono" }, icono("bloqueado"),
        el("span", null, "La solución se habilita después de tu primer intento: escribe algo en tu región y ejecuta ",
          el("code", null, adaptar(F.extra.comando)), ".")));
    }
  }

  async function cargarExtra() {
    if (!hayExtra()) return;
    try {
      const datos = await api("/api/curso/codigo?reto=" + EXTRA);
      const firma = JSON.stringify(datos);
      if (firma !== firmaCodigoExtra) {
        firmaCodigoExtra = firma;
        pintarVisor(zonaExtraVisor, datos, EXTRA);
      }
    } catch (e) {
      firmaCodigoExtra = "";
      if (conexion.fase !== "conectado") poner(zonaExtraVisor, el("p", { class: "nota" }, "Tu código aparece aquí cuando la página está conectada a tu servidor local."));
      else mostrarError(e);
    }
  }

  function pintarExtra() {
    if (!hayExtra()) {
      poner(zonaExtraResultado, el("p", { class: "nota" }, conexion.fase === "conectado"
        ? "Tu copia del repositorio no trae este ejercicio. Actualízala (git pull) y vuelve a iniciar el servidor local."
        : "El resultado aparece aquí cuando la página está conectada a tu servidor local."));
      return;
    }
    pintarResultado(zonaExtraResultado, EXTRA);
    pintarSolucionExtra();
  }

  pintar();
  pintarExtra();
  const comparacion = { ...C.comparacion, titulo: null };
  const nodo = el("div", { class: "pagina-lectura" },
    cabecera("W01 · Cierre", C.titulo, null),
    zonaResumen,
    bloque("teoria", "Lo que ahora sabes", null, el("ul", null, C.puntos.map((p) => el("li", null, rico(p))))),
    bloque("aplicacion", "Llévate", null, el("ul", { class: "lista-llevate" }, retos.map((clave) => el("li", null,
      el("strong", null, nombreReto(clave) + ": "), rico(estado.leccion.retos[clave].llevate))))),
    conId("cierre-repaso", bloque("teoria", "Repasa", C.repaso.titulo,
      el("p", null, rico(C.repaso.intro)),
      el("div", { class: "preguntas-lectura" }, C.repaso.preguntas.map((q, i) => el("details", { class: "revelar" },
        el("summary", null, (i + 1) + ". ", rico(q.pregunta)), el("p", null, rico(q.respuesta))))),
      listaOjo(C.ojo, "Ojo: no confundir"))),
    conId("cierre-comparacion", bloque("relacion", "Con otro proveedor", C.comparacion.titulo,
      el("p", null, rico(C.comparacion.intro)),
      tablaTrazado(comparacion, { clase: "tabla-mapa" }),
      el("p", null, rico(C.transferir)))),
    conId("cierre-transferencia", bloque("actividad", "Actividad F", F.titulo,
      el("p", null, rico(F.intro)),
      bloqueCodigo(F.codigo.split("\n"), { numeros: false, etiqueta: "JSON · respuesta de la API Messages" }),
      el("p", { class: "nota" }, rico(F.fuente)),
      F.preguntas.map((q, i) => prediccion("cierre_f" + (i + 1), q, { etiqueta: "Consigna " + (i + 1),
        nota: "La respuesta y su explicación aparecen al elegir. No hay puntaje." })),
      el("section", { class: "extra" },
        el("p", { class: "etiqueta etiqueta-actividad" }, "Consigna 4 · " + F.extra.titulo),
        el("p", null, rico(F.extra.texto)),
        el("ol", { class: "pasos-reto" }, F.extra.pasos.map((x) => el("li", null, rico(x)))),
        comando(F.extra.comando),
        zonaExtraResultado,
        zonaExtraVisor,
        zonaExtraSolucion),
      preguntaAbierta("cierre_f5", F.explica, { etiqueta: "Consigna 5 · Explícalo" }))),
    conId("cierre-revision", bloque("actividad", "Para tu revisión", C.evaluacion.titulo,
      el("p", null, rico(C.evaluacion.intro)),
      C.evaluacion.preguntas.map((q, i) => preguntaAbierta("cierre_rev_" + q.id, q, { etiqueta: "Pregunta " + (i + 1) })))),
    el("section", { class: "seccion" },
      C.otra_forma ? el("p", { class: "nota" }, rico(C.otra_forma)) : null,
      el("p", { class: "etiqueta etiqueta-prediccion" }, "Pregunta que conecta con W02"),
      el("blockquote", { class: "cita" }, rico(C.conecta)),
      el("p", { class: "nota" }, "Siguiente: " + C.siguiente + " · no disponible en esta versión de la plataforma."),
      el("p", { class: "nota" }, "¿Quieres repetir W01 desde cero? En tu terminal: ", el("code", null, adaptar("python comprobar.py reiniciar")),
        " (guarda una copia de tu código en ", el("code", null, ".respaldos/"), "). Y en esta página: ",
        el("button", { type: "button", class: "boton-enlace", onclick: abrirReinicio }, "Reiniciar recorrido"), ".")),
    pieNavegacion(["#/w01/ver", "Observa al agente"], null));
  cargarExtra();
  return {
    titulo: C.titulo,
    nodo,
    alConectar: () => { pintar(); pintarExtra(); cargarExtra(); },
    refrescar: async (cambio) => {
      try {
        const lista = await api("/api/curso/corridas");
        const firma = JSON.stringify(lista.corridas || []);
        if (cambio || firma !== JSON.stringify(estado.corridas)) {
          estado.corridas = lista.corridas || [];
          pintar();
        }
        if (cambio) pintarExtra();
        cargarExtra();
      } catch (e) { mostrarError(e); }
    },
  };
}
