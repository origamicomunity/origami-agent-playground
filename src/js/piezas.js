// Piezas que comparten las páginas de la lección: bloques con etiqueta, predicciones, pie de navegación, y las
// piezas de estudio de los 7 niveles de cada tema (D-127) con sus actividades (D-135).

import { bloqueCodigo, botonCopiarTexto, comando, resaltar } from "./codigo.js";
import { anunciar, el, poner, rico } from "./dom.js";
import { guardarPrefs, leerPrefs } from "./estado.js";
import { sinMarcas } from "./progreso.js";

// Un bloque con su etiqueta visible: teoría, ejemplo, tu turno, resultado… (la etiqueta dice qué tipo de contenido es).
export function bloque(tipo, etiqueta, titulo, ...hijos) {
  return el("section", { class: "bloque bloque-" + tipo },
    el("p", { class: "etiqueta etiqueta-" + tipo }, etiqueta),
    titulo ? el("h2", null, rico(titulo)) : null,
    ...hijos);
}

// --- Piezas compartidas -----------------------------------------------------------------------------
// Una pregunta de opción múltiple, sin puntaje. etiqueta: qué tipo de pregunta es. alAcertar / alFallar: lo que se muestra
// después de responder (un nodo). La respuesta elegida se guarda en este navegador para no volver a preguntarla.
export function prediccion(clave, datos, { etiqueta = "Predice antes de seguir", alAcertar = null, alFallar = null, nota = null, alResponder = null } = {}) {
  const caja = el("section", { class: "prediccion", "aria-label": etiqueta });
  function pintar() {
    const elegida = leerPrefs().predicciones[clave];
    const respondida = elegida !== undefined;
    const opciones = datos.opciones.map((texto, i) => el("button", {
      type: "button",
      class: respondida && i === datos.correcta ? "correcta" : respondida && i === elegida ? "elegida" : "",
      "aria-pressed": String(elegida === i),
      onclick: () => {
        const prefs = leerPrefs();
        guardarPrefs({ predicciones: { ...prefs.predicciones, [clave]: i } });
        pintar();
        anunciar(i === datos.correcta ? "Coincide con lo que pasa." : "Mira la explicación.");
        if (alResponder) alResponder(i);
      },
    }, el("span", { class: "letra", "aria-hidden": "true" }, "ABC"[i]), el("span", null, rico(texto))));
    poner(caja,
      el("p", { class: "etiqueta etiqueta-prediccion" }, etiqueta),
      el("h2", null, rico(datos.pregunta)),
      datos.codigo ? bloqueCodigo(datos.codigo.split("\n"), { numeros: false, etiqueta: "Código de la pregunta" }) : null,
      datos.fuente ? el("p", { class: "nota" }, rico(datos.fuente)) : null,
      el("div", { class: "opciones" }, opciones),
      respondida
        ? [el("p", { class: "explicacion" }, el("strong", null, elegida === datos.correcta ? "Coincide. " : "La respuesta es otra. "), rico(datos.explicacion)),
          elegida === datos.correcta ? alAcertar : alFallar]
        : el("p", { class: "nota" }, nota || "Elige una opción. No hay puntaje: sirve para comparar lo que esperabas con lo que pasa."));
  }
  pintar();
  return caja;
}

export function pieNavegacion(anterior, siguiente) {
  return el("nav", { class: "pie-navegacion", "aria-label": "Anterior y siguiente" },
    anterior ? el("a", { class: "pie-anterior", href: anterior[0] }, el("span", { class: "pie-dir" }, "← Anterior"), anterior[1]) : el("span"),
    siguiente ? el("a", { class: "pie-siguiente", href: siguiente[0] }, el("span", { class: "pie-dir" }, "Siguiente →"), siguiente[1]) : el("span"));
}

export function cabecera(antetitulo, titulo, lead, extra) {
  return el("header", { class: "cabecera-pagina" },
    el("p", { class: "antetitulo" }, antetitulo),
    el("div", { class: "cabecera-fila" }, el("h1", null, rico(titulo)), extra || null),
    lead ? el("p", { class: "lead" }, rico(lead)) : null);
}

// --- Piezas de estudio: los 7 niveles de cada tema (D-127) y las actividades (D-135) ------------------------
// Definiciones formales: término y significado.
export function listaDefiniciones(defs) {
  if (!defs || !defs.length) return null;
  return el("dl", { class: "definiciones" }, defs.map((x) => el("div", { class: "definicion" }, el("dt", null, rico(x.termino)), el("dd", null, rico(x.texto)))));
}

// Ejecución paso a paso: qué había antes, qué operación ocurre y qué valor (y tipo) queda después.
export function tablaTrazado(t, { resaltar = null, clase = "tabla-trazado" } = {}) {
  if (!t) return null;
  const columnas = t.columnas || ["Instrucción", "Antes", "Operación", "Después: valor y tipo"];
  const tabla = el("div", { class: "tabla-envoltura" }, el("table", { class: "tabla " + clase },
    t.titulo ? el("caption", null, rico(t.titulo)) : null,
    el("thead", null, el("tr", null, columnas.map((c) => el("th", { scope: "col" }, rico(c))))),
    el("tbody", null, t.filas.map((fila) => el("tr", { class: resaltar && resaltar(fila) ? "fila-tuya" : null },
      fila.map((celda, i) => i === 0 ? el("th", { scope: "row" }, rico(celda)) : el("td", null, rico(celda))))))));
  return t.nota ? [tabla, el("p", { class: "nota" }, rico(t.nota))] : tabla;
}

// Dónde aparece en provider.py: por qué está, qué recibe, qué produce, qué depende de eso y qué pasa si cambia (condición A).
export function fichaProvider(x) {
  const filas = [["Por qué está ahí", x.por_que], ["Qué recibe", x.entra], ["Qué produce", x.sale],
    ["Qué depende de esto", x.depende], ["Si lo cambias o lo quitas", x.si_cambia]].filter(([, texto]) => texto);
  if (!filas.length) return null;
  return el("dl", { class: "ficha" }, filas.map(([t, texto]) => el("div", { class: "ficha-fila" }, el("dt", null, t), el("dd", null, rico(texto)))));
}

// Líneas para escribir en Python y lo que muestra el intérprete (siempre salida real: lo comprueba test_curso.py).
function lineasYSalida(lineas, veras, { revelar = false } = {}) {
  const salida = [el("p", { class: "codigo-titulo" }, "Verás"), bloqueCodigo(veras.split("\n"), { numeros: false, etiqueta: "Lo que muestra Python" })];
  return [
    el("p", { class: "codigo-titulo" }, "Escribe"),
    el("div", { class: "con-copiar" }, bloqueCodigo(lineas.split("\n"), { numeros: false, etiqueta: "Líneas para escribir en Python" }),
      botonCopiarTexto(lineas, "Copiar")),
    revelar ? el("details", { class: "revelar" }, el("summary", null, "Predice y después mira qué muestra Python"), salida) : salida,
  ];
}

export function pruebaEnTerminal(prueba, etiqueta, titulo) {
  return bloque("prueba", etiqueta, titulo,
    prueba.intro ? el("p", null, rico(prueba.intro)) : null,
    comando("{python}"),
    lineasYSalida(prueba.lineas, prueba.veras),
    el("p", { class: "nota" }, "Para salir de Python: ", el("code", null, "exit()"), "."));
}

export function listaVariaciones(lista) {
  if (!lista || !lista.length) return null;
  return el("div", { class: "variaciones" }, lista.map((v) => el("article", { class: "variacion" },
    el("h3", null, rico(v.titulo)),
    lineasYSalida(v.lineas, v.veras, { revelar: true }),
    el("p", { class: "variacion-explica" }, rico(v.explicacion)))));
}

export function listaOjo(lista, titulo = "Ojo: no confundir") {
  if (!lista || !lista.length) return null;
  return el("div", { class: "ojo" }, el("p", { class: "ojo-titulo" }, titulo), el("ul", null, lista.map((x) => el("li", null, rico(x)))));
}

// Clasificar: una lista desplegable por fila; al elegir, la respuesta y su explicación aparecen enseguida. Sin puntaje.
function actividadClasificar(clave, c) {
  const filas = c.filas.map((fila, i) => {
    const resultado = el("td", { class: "clasificar-resultado", "aria-live": "polite" });
    const correctas = fila.correctas || [fila.correcta];
    const pintar = () => {
      const elegida = ((leerPrefs().actividades || {})[clave] || {})[i];
      if (elegida === undefined) { poner(resultado, el("span", { class: "nota" }, "—")); return; }
      const coincide = correctas.includes(elegida);
      poner(resultado, el("span", { class: coincide ? "coincide" : "otra" }, coincide ? "Coincide. " : "La respuesta es: ",
        coincide ? null : rico(correctas.map((j) => c.opciones[j]).join(" o ")), coincide ? null : ". "), rico(fila.explicacion));
    };
    const id = "clasificar-" + clave.replace(/[^\w-]/g, "-") + "-" + i;
    const guardada = ((leerPrefs().actividades || {})[clave] || {})[i];
    const select = el("select", { id, onchange: (ev) => {
      const valor = ev.target.value === "" ? undefined : Number(ev.target.value);
      const todas = leerPrefs().actividades || {};
      const propias = { ...(todas[clave] || {}) };
      if (valor === undefined) delete propias[i]; else propias[i] = valor;
      guardarPrefs({ actividades: { ...todas, [clave]: propias } });
      pintar();
    } }, el("option", { value: "" }, "Elige…"), c.opciones.map((o, j) => el("option", { value: String(j), selected: guardada === j }, sinMarcas(o).replace(/\*\*/g, ""))));
    pintar();
    return el("tr", null, el("th", { scope: "row" }, el("label", { for: id }, rico(fila.texto))), el("td", null, select), resultado);
  });
  return el("div", { class: "tabla-envoltura clasificar" }, el("table", { class: "tabla tabla-clasificar" },
    el("thead", null, el("tr", null, el("th", { scope: "col" }, c.columna || "Situación"), el("th", { scope: "col" }, c.columna_respuesta || "Tu respuesta"),
      el("th", { scope: "col" }, "Respuesta y por qué"))),
    el("tbody", null, filas)));
}

// Una pregunta para responder con tus palabras. El texto queda solo en este navegador; «Comparar» muestra qué menciona una buena respuesta.
export function preguntaAbierta(clave, datos, { etiqueta = "Explícalo con tus palabras", numero = null, requiereIntento = false } = {}) {
  const id = "abierta-" + clave.replace(/[^\w-]/g, "-");
  const area = el("textarea", { id, rows: "3", maxlength: "800", placeholder: "Una o dos frases, con tus palabras." });
  const guardada = leerPrefs().explicaciones[clave] || {};
  area.value = guardada.texto || "";
  const actualizar = (cambio) => guardarPrefs({ explicaciones: { ...leerPrefs().explicaciones, [clave]: { ...(leerPrefs().explicaciones[clave] || {}), ...cambio } } });
  area.addEventListener("input", () => actualizar({ texto: area.value.slice(0, 800) }));
  const zona = el("div");
  if(requiereIntento) area.addEventListener("input", () => {
    const boton=zona.querySelector("button");
    if(boton)boton.disabled=!area.value.trim();
  });
  function pintarComparacion() {
    const comparada = (leerPrefs().explicaciones[clave] || {}).comparada;
    poner(zona, comparada
      ? el("div", { class: "comparacion" },
        el("p", null, el("strong", null, datos.titulo_puntos || "Una buena respuesta menciona:")),
        el("ul", null, datos.puntos.map((x) => el("li", null, rico(x)))),
        el("p", { class: "nota" }, "Compárala con la tuya. Si te faltó algo, vuelve a mirar el código: no hay puntaje."))
      : el("button", { type: "button", class: "boton-suave", disabled: requiereIntento && !area.value.trim(), onclick: () => { actualizar({ comparada: true }); pintarComparacion(); } },
        "Comparar con una respuesta posible"));
  }
  pintarComparacion();
  return el("section", { class: "explica", "aria-label": etiqueta },
    el("p", { class: "etiqueta etiqueta-prediccion" }, numero ? numero + " · " + etiqueta : etiqueta),
    el("label", { for: id }, el("strong", null, rico(datos.pregunta))),
    area,
    el("p", { class: "nota" }, "Lo que escribes queda solo en este navegador: no se envía a ninguna parte."),
    zona);
}

// Actividad para comprobar la comprensión: código, preguntas con respuesta inmediata, clasificación y una explicación propia.
export function bloqueActividad(clave, act, etiqueta = "Comprueba tu comprensión") {
  if (!act) return null;
  const preguntas = act.preguntas || [];
  return bloque("actividad", etiqueta, act.titulo,
    act.intro ? el("p", null, rico(act.intro)) : null,
    act.codigo ? bloqueCodigo(act.codigo.split("\n"), { numeros: false, etiqueta: "Código de la actividad" }) : null,
    act.codigo_doble ? ejemploConcepto({ tipo: "codigo_doble", ...act.codigo_doble }) : null,
    act.clasificar ? [].concat(act.clasificar).map((c, i) => actividadClasificar(clave + "_clasificar" + (i ? "_" + (i + 1) : ""), c)) : null,
    preguntas.map((q, i) => prediccion(clave + "_p" + (i + 1), q, {
      etiqueta: preguntas.length > 1 ? "Pregunta " + (i + 1) + " de " + preguntas.length : "Pregunta",
      nota: "Elige una opción: la respuesta y su explicación aparecen enseguida. No hay puntaje." })),
    act.prueba ? el("details", { class: "revelar" }, el("summary", null, "Compruébalo en Python · opcional"), comando("{python}"), lineasYSalida(act.prueba.lineas, act.prueba.veras)) : null,
    act.explica ? preguntaAbierta(clave + "_explica", act.explica) : null);
}

// Índice de los niveles de una página: botones que llevan a cada sección (no cambian la dirección de la página).
export function indiceNiveles(niveles) {
  return el("nav", { class: "niveles", "aria-label": "En esta página" }, el("span", { class: "niveles-titulo" }, "En esta página"),
    el("ol", null, niveles.filter(Boolean).map(([id, texto]) => el("li", null, el("button", { type: "button", class: "boton-enlace",
      onclick: () => { const destino = document.getElementById(id); if (destino) { destino.scrollIntoView({ behavior: "smooth", block: "start" }); destino.focus({ preventScroll: true }); } },
    }, texto)))));
}

export function conId(id, nodo) {
  if (!nodo) return null;
  nodo.id = id;
  nodo.tabIndex = -1;
  return nodo;
}

export function ejemploConcepto(ej) {
  const etiqueta = (t) => el("p", { class: "codigo-titulo" }, rico(t));
  switch (ej.tipo) {
    case "diagrama":
      return el("div", { class: "diagrama-lados", role: "img", "aria-label": ej.izquierda.titulo + " y " + ej.derecha.titulo },
        el("div", { class: "caja caja-python" }, el("strong", null, ej.izquierda.titulo), el("span", null, ej.izquierda.texto)),
        el("div", { class: "ida-vuelta" }, el("span", { class: "ida" }, rico(ej.ida), " →"), el("span", { class: "vuelta" }, "← ", rico(ej.vuelta))),
        el("div", { class: "caja caja-modelo" }, el("strong", null, ej.derecha.titulo), el("span", null, ej.derecha.texto)));
    case "codigo_doble":
      return el("div", { class: "rejilla-2 ejemplo-doble" },
        el("div", null, etiqueta(ej.izquierda.titulo), bloqueCodigo(ej.izquierda.codigo.split("\n"), { numeros: false, etiqueta: ej.izquierda.titulo })),
        el("div", null, etiqueta(ej.derecha.titulo), bloqueCodigo(ej.derecha.codigo.split("\n"), { numeros: false, etiqueta: ej.derecha.titulo })));
    case "tabla":
      return el("div", { class: "tabla-envoltura" }, el("table", { class: "tabla" },
        ej.titulo ? el("caption", null, rico(ej.titulo)) : null,
        el("thead", null, el("tr", null, ej.columnas.map((c) => el("th", { scope: "col" }, rico(c))))),
        el("tbody", null, ej.filas.map((fila) => el("tr", null, fila.map((celda, i) => i === 0 ? el("th", { scope: "row" }, rico(celda)) : el("td", null, rico(celda))))))));
    default:
      return el("div", null, ej.titulo ? etiqueta(ej.titulo) : null,
        bloqueCodigo(ej.codigo.split("\n"), { numeros: false, etiqueta: ej.titulo || "Ejemplo" }),
        ej.nota ? el("p", { class: "nota" }, rico(ej.nota)) : null);
  }
}

// Pasar el puntero o el foco por una parte resalta sus marcas en el ejemplo.
export function enlazarMarcas(raiz) {
  const activar = (n, si) => {
    for (const nodo of raiz.querySelectorAll("[data-marca]")) {
      if (String(nodo.dataset.marca).split(" ").includes(n)) nodo.classList.toggle("resaltada", si);
    }
  };
  for (const item of raiz.querySelectorAll(".partes li[data-parte]")) {
    const n = item.dataset.parte;
    item.addEventListener("mouseenter", () => activar(n, true));
    item.addEventListener("mouseleave", () => activar(n, false));
    item.addEventListener("focusin", () => activar(n, true));
    item.addEventListener("focusout", () => activar(n, false));
  }
}
