// Página: un microdesafío (#/w01/1 a #/w01/3).

import { bloqueCodigo, botonCopiarTexto, comando } from "../codigo.js";
import { api, mostrarError } from "../conexion.js";
import { anunciar, el, icono, poner, rico } from "../dom.js";
import { conexion, estado, guardarPrefs, leerPrefs } from "../estado.js";
import { bloque, cabecera, conId, pieNavegacion, prediccion, preguntaAbierta, tablaTrazado } from "../piezas.js";
import { chipPython, conceptos, cumplido, enlaceConcepto, estadoDe, explicacionCompleta, guardadoDe, insignia, nombreReto, retosW01, RUTA_DE_RETO } from "../progreso.js";
import { pintarResultado, pintarVisor } from "../resultado.js";

export function paginaReto(clave) {
  const L = estado.leccion.retos[clave];
  const R = estado.mapa.retos[clave];
  const retos = retosW01();
  const posicion = retos.indexOf(clave);
  const comandoReto = "python comprobar.py " + clave;

  const zonaInsignia = el("span");
  const zonaLineas = el("span", null, "…");
  const zonaVisor = el("div");
  const zonaRuta = el("div");
  const zonaPistas = el("div", { class: "pistas" });
  const zonaLogro = el("div", { "aria-live": "polite" });
  const zonaResultado = el("div", { "aria-live": "polite" });
  let codigo = null;
  let firmaCodigo = "";
  let solucion = null;
  let ultimaFecha = (guardadoDe(clave).ultimo || {}).fecha;
  // Paso 7 (D-132): visible desde el comienzo. Se crea una vez: lo escrito no se pierde al refrescar.
  const cajaExplica = L.explica ? preguntaAbierta(clave, L.explica, { etiqueta: "La decisión" }) : null;
  const cajaFlujo = L.explica_flujo ? preguntaAbierta(clave + "_flujo", L.explica_flujo, { etiqueta: "El recorrido del dato" }) : null;
  const explicado = () => explicacionCompleta(clave);

  function pintarRuta() {
    const prefs = leerPrefs();
    const ruta = prefs.rutas[clave] || L.ruta_sugerida;
    const fallosSeguidos = guardadoDe(clave).fallos_seguidos || 0;
    const cambiar = (valor) => { guardarPrefs({ rutas: { ...leerPrefs().rutas, [clave]: valor } }); pintarRuta(); };
    const boton = (valor, texto, ayuda) => el("button", {
      type: "button", class: "ruta", "aria-pressed": String(ruta === valor), onclick: () => cambiar(valor),
    }, el("strong", null, texto), el("span", null, ayuda), L.ruta_sugerida === valor ? el("span", { class: "sugerida" }, "Sugerida") : null);
    const requisitos = el("ul", { class: "requisitos" }, L.requisitos.map((r) => el("li", null, rico(r))));
    poner(zonaRuta,
      el("div", { class: "rutas", role: "group", "aria-label": "Cómo quieres resolverlo" },
        boton("huecos", "Con huecos", "una plantilla con espacios para completar"),
        boton("cero", "Desde cero", "solo el objetivo y los requisitos")),
      ruta === "huecos"
        ? el("div", { class: "ruta-contenido" },
          el("p", null, "Escribe esto en tu región, en tu editor, y completa cada ", el("code", { class: "tk-hueco" }, "___"),
            ". La plantilla es una guía: esta página no escribe en tus archivos."),
          el("div", { class: "con-copiar" }, bloqueCodigo(L.plantilla.split("\n"), { numeros: false, etiqueta: "Plantilla con huecos" }),
            botonCopiarTexto(L.plantilla, "Copiar plantilla")),
          el("details", null, el("summary", null, "Ver los requisitos"), requisitos))
        : el("div", { class: "ruta-contenido" },
          el("p", null, "Escribe tu región a partir de estos requisitos:"),
          requisitos,
          el("p", { class: "esperado" }, el("strong", null, "Resultado esperado: "), rico(L.esperado)),
          fallosSeguidos >= 2
            ? el("p", { class: "aviso aviso-ambar" }, "Llevas " + fallosSeguidos + " intentos seguidos sin superarlo. ",
              el("button", { type: "button", class: "boton-enlace", onclick: () => cambiar("huecos") }, "Pasar a «Con huecos»"),
              " te muestra la forma, con espacios para completar.")
            : null));
  }

  function pintarPistas() {
    const vistas = leerPrefs().pistas[clave] || 0;
    const guardado = guardadoDe(clave);
    const habilitada = (guardado.intentos || 0) >= 1 || cumplido(clave);
    const verPista = (n) => () => {
      guardarPrefs({ pistas: { ...leerPrefs().pistas, [clave]: Math.max(n, leerPrefs().pistas[clave] || 0) } });
      pintarPistas();
    };
    const pista = (n, titulo) => vistas >= n
      ? el("div", { class: "pista" }, el("h3", null, "Pista " + n + " · " + titulo), el("p", null, rico(L.pistas[n - 1])))
      : el("button", { type: "button", class: "boton-suave", disabled: vistas < n - 1, onclick: verPista(n) },
        "Ver pista " + n + " · " + titulo, vistas < n - 1 ? " (después de la pista " + (n - 1) + ")" : "");
    let bloqueSolucion;
    if (solucion && solucion.disponible) {
      bloqueSolucion = el("div", { class: "pista pista-solucion" },
        el("h3", null, "Solución de referencia · checkpoints/" + solucion.checkpoint),
        el("div", { class: "con-copiar" }, bloqueCodigo(solucion.lineas, { numeros: false, etiqueta: "Solución de referencia" }),
          botonCopiarTexto(solucion.lineas.join("\n"), "Copiar")),
        el("p", { class: "nota" }, "Antes de copiarla, compárala con la tuya y busca la diferencia. Hay otras formas correctas: las comprobaciones miran lo que hace tu código, no cómo está escrito."));
    } else if (habilitada) {
      bloqueSolucion = el("button", {
        type: "button", class: "boton-suave",
        onclick: async () => {
          try {
            solucion = await api("/api/curso/solucion?reto=" + encodeURIComponent(clave));
            guardarPrefs({ soluciones: { ...leerPrefs().soluciones, [clave]: true } });
          } catch (e) { mostrarError(e); }
          pintarPistas();
        },
      }, "Ver la solución de esta región");
    } else {
      bloqueSolucion = el("p", { class: "nota con-icono" }, icono("bloqueado"),
        el("span", null, "La solución se habilita después de tu primer intento: escribe algo en tu región y ejecuta ", el("code", null, comandoReto), "."));
    }
    poner(zonaPistas, pista(1, "dónde mirar"), pista(2, "la forma"), bloqueSolucion);
  }

  function pintarLogro() {
    const valor = estadoDe(clave);
    poner(zonaInsignia, insignia(clave));
    if (!cumplido(clave)) {
      poner(zonaLogro);
      return;
    }
    const siguiente = retos.slice(posicion + 1).concat(retos.slice(0, posicion)).find((r) => !cumplido(r));
    poner(zonaLogro, el("div", { class: "celebracion" },
      el("p", { class: "celebracion-titulo" }, "✓ " + nombreReto(clave) + (valor === "superado" ? " superado" : " al día por checkpoint")),
      valor === "al_dia_por_checkpoint" ? el("p", null, "Tu región es la del checkpoint que recuperaste.") : null,
      el("p", { class: "llevate" }, el("strong", null, "Llévate: "), rico(L.llevate)),
      explicado() ? null : el("p", { class: "aviso" }, el("strong", null, "Falta el paso 7. "),
        "La comprobación dice que tu código hace lo esperado; explicarlo dice que lo entiendes. ",
        el("button", { type: "button", class: "boton-enlace", onclick: () => { const d = document.getElementById("paso-7"); if (d) { d.scrollIntoView({ behavior: "smooth" }); d.focus({ preventScroll: true }); } } }, "Ir a «Explica tu código»"), "."),
      el("p", null, siguiente
        ? el("a", { class: "boton-principal", href: RUTA_DE_RETO[siguiente] }, "Siguiente: " + nombreReto(siguiente) + " →")
        : el("a", { class: "boton-principal", href: "#/w01/ver" }, "Observa al agente con tu código →"))));
  }

  async function cargarCodigo() {
    try {
      const datos = await api("/api/curso/codigo?reto=" + encodeURIComponent(clave));
      const firma = JSON.stringify(datos);
      if (firma !== firmaCodigo) {
        firmaCodigo = firma;
        codigo = datos;
        pintarVisor(zonaVisor, codigo, clave);
        zonaLineas.textContent = codigo.region ? "líneas " + codigo.region.inicio + "–" + codigo.region.fin : "busca la marca";
      }
    } catch (e) {
      firmaCodigo = "";
      if (conexion.fase !== "conectado") poner(zonaVisor, el("p", { class: "nota" }, "Tu código aparece aquí cuando la página está conectada a tu servidor local. ",
        el("a", { href: "#/preparar/7" }, "Ver la conexión →")));
      else mostrarError(e);
    }
  }

  pintarRuta();
  pintarPistas();
  pintarLogro();
  pintarResultado(zonaResultado, clave);
  pintarVisor(zonaVisor, null, clave);
  if (leerPrefs().soluciones[clave] && ((guardadoDe(clave).intentos || 0) >= 1 || cumplido(clave))) {
    api("/api/curso/solucion?reto=" + encodeURIComponent(clave)).then((s) => { solucion = s; pintarPistas(); }).catch(() => {});
  }
  cargarCodigo();

  const anterior = posicion > 0 ? [RUTA_DE_RETO[retos[posicion - 1]], nombreReto(retos[posicion - 1]) + " · " + estado.mapa.retos[retos[posicion - 1]].titulo]
    : ["#/w01/aprende/" + conceptos().length, "Aprende " + conceptos().length];
  const siguiente = posicion < retos.length - 1 ? [RUTA_DE_RETO[retos[posicion + 1]], nombreReto(retos[posicion + 1]) + " · " + estado.mapa.retos[retos[posicion + 1]].titulo]
    : ["#/w01/ver", "Observa al agente"];
  const nodo = el("div", { class: "pagina-con-panel" },
    el("div", { class: "columna-principal" },
      cabecera("W01 · Construye · microdesafío " + (posicion + 1) + " de " + retos.length, nombreReto(clave) + " · " + R.titulo, L.mision, zonaInsignia),
      el("p", null, rico(L.por_que)),
      el("div", { class: "necesitas" },
        L.conceptos && L.conceptos.length ? el("p", { class: "chips" }, el("span", { class: "chips-titulo" }, "Ideas que usa:"), L.conceptos.map((id) => enlaceConcepto(id))) : null,
        L.python && L.python.length ? el("p", { class: "chips" }, el("span", { class: "chips-titulo" }, "Python que usa:"), L.python.map((n) => chipPython(n))) : null),
      zonaLogro,
      bloque("teoria", "1 · Lee", "La función que vas a tocar: `" + R.funcion + "()` en `" + R.archivo + "`",
        el("ol", { class: "lectura" }, (L.lectura || []).map((x) => el("li", { class: x.tuya ? "tuya" : "" },
          el("code", null, x.codigo), el("span", null, x.tuya ? el("strong", null, "Tu parte. ") : null, rico(x.que))))),
        L.preguntas_lectura ? [el("h3", { class: "subtitulo" }, "Antes de seguir, respóndete"),
          el("div", { class: "preguntas-lectura" }, L.preguntas_lectura.map((q) => el("details", { class: "revelar" },
            el("summary", null, rico(q.pregunta)), el("p", null, rico(q.respuesta)))))] : null,
        el("p", { class: "nota" }, "¿Dónde queda esta función en el camino completo? ",
          el("a", { href: "#/w01/mapa/" + clave }, "Míralo en El recorrido del dato →"))),
      L.predice ? prediccion("reto_" + clave + "_predice", L.predice, { etiqueta: "2 · Predice antes de escribir" }) : null,
      L.tabla_python ? bloque("python", "3 · Repasa el Python", "Las piezas de Python de esta región",
        tablaTrazado(L.tabla_python, { clase: "tabla-python" }),
        L.python && L.python.length ? el("p", { class: "chips" }, el("span", { class: "chips-titulo" }, "Si una pieza no te suena:"), L.python.map((n) => chipPython(n))) : null) : null,
      L.plan ? bloque("relacion", "4 · Planifica", "El plan, paso a paso",
        el("ol", { class: "plan" }, L.plan.map((x) => el("li", null, el("span", null, rico(x.paso)),
          el("span", { class: "plan-partes" }, x.partes.map((n) => chipPython(n, true)))))),
        el("p", { class: "nota" }, "Son los pasos, sin el código. Si una pieza no te suena, su parte de «El Python de W01» la explica.")) : null,
      bloque("turno", "5 · Escribe", "Escribe tu parte en tu editor",
        el("ol", { class: "pasos pasos-compactos" },
          el("li", null, "Abre ", el("code", null, R.archivo), " en VS Code (o tu editor)."),
          el("li", null, "Busca la función ", el("code", null, R.funcion + "()"), " y la marca ", el("code", null, "# >>> TODO " + R.region), " · ", zonaLineas, "."),
          el("li", { class: "paso-clave" }, el("strong", null, "Borra la línea "), el("code", null, "raise NotImplementedError(...)"),
            el("strong", null, " y escribe tu código en su lugar"), ", entre las dos marcas. Si la dejas debajo de tu código, Python se detiene ahí. No borres las marcas. Guarda."),
          el("li", null, "Comprueba en tu terminal (paso 6):", comando(comandoReto))),
        el("h3", { class: "subtitulo" }, "Cómo lo resuelves"),
        zonaRuta),
      el("section", { class: "seccion" }, el("h2", null, "Tu código ahora"), zonaVisor),
      conId("paso-7", bloque("actividad", "7 · Explica tu código", "Explica tus decisiones y el recorrido del dato",
        el("p", null, "Pasar la comprobación dice que tu código hace lo esperado; no dice que lo entiendes. Escribe tu explicación ",
          el("strong", null, "cuando quieras: antes, durante o después de escribir el código"), ". Después compárala con una respuesta posible."),
        cajaExplica, cajaFlujo)),
      el("section", { class: "seccion" }, el("h2", null, "Si te atoras"),
        el("p", { class: "nota" }, "Primero la pista 1, después la 2. La solución se habilita tras tu primer intento."), zonaPistas),
      pieNavegacion(anterior, siguiente)),
    el("aside", { class: "panel-lateral", "aria-label": "Resultado de la comprobación" },
      el("div", { class: "panel-terminal" },
        el("div", { class: "panel-cabecera" }, el("span", { class: "puntos", "aria-hidden": "true" }), el("strong", null, "6 · Comprueba · lo que dijo tu terminal")),
        el("div", { class: "panel-cuerpo" }, comando(comandoReto), zonaResultado))));

  return {
    titulo: nombreReto(clave) + " · " + R.titulo,
    nodo,
    alConectar: () => { pintarResultado(zonaResultado, clave); pintarPistas(); firmaCodigo = ""; cargarCodigo(); },
    refrescar: async (cambio) => {
      if (cambio) {
        const fecha = (guardadoDe(clave).ultimo || {}).fecha;
        if (fecha && fecha !== ultimaFecha) {
          ultimaFecha = fecha;
          const u = guardadoDe(clave).ultimo;
          anunciar(u.ok ? nombreReto(clave) + " superado." : "Nueva comprobación: " + (u.pasan ?? 0) + " de " + (u.total ?? 0) + " pasan.");
        }
        pintarResultado(zonaResultado, clave);
        pintarLogro();
        pintarPistas();
        pintarRuta();
        firmaCodigo = "";
      }
      await cargarCodigo();
    },
  };
}
