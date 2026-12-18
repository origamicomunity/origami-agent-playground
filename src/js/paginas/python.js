// Páginas: El Python de W01, antes del taller (#/python, D-116).

import { bloqueCodigo } from "../codigo.js";
import { el, icono, marca, poner, rico } from "../dom.js";
import { adaptar, estado, guardarPrefs, leerPrefs } from "../estado.js";
import { bloque, bloqueActividad, cabecera, conId, enlazarMarcas, fichaProvider, indiceNiveles, listaDefiniciones, listaOjo, listaVariaciones, pieNavegacion, prediccion, pruebaEnTerminal, tablaTrazado } from "../piezas.js";
import { chipPython, enlaceConcepto, entornoOk, nombreReto, partesPython, pythonVisto, RUTA_DE_RETO, rutaPython, sinMarcas } from "../progreso.js";

export function tarjetasPython() {
  return el("ol", { class: "rejilla-conceptos rejilla-python" }, partesPython().map((p, i) => el("li", null,
    el("a", { class: "tarjeta-concepto tarjeta-python" + (pythonVisto(i + 1) ? " vista" : ""), href: rutaPython(i + 1) },
      el("span", { class: "concepto-num" }, String(i + 1)),
      el("span", { class: "tarjeta-texto" }, el("strong", null, rico(p.titulo)), el("span", { class: "sub" }, rico(p.resumen)),
        el("span", { class: "sub" }, "Lo usas en " + p.retos.map(nombreReto).join(", "))),
      pythonVisto(i + 1) ? el("span", { class: "visto" }, icono("visto"), el("span", { class: "solo-lector" }, "vista")) : null))));
}

// Diagnóstico de entrada (05 §10): tareas, sin nota. Orienta hacia las partes que conviene reforzar (D-126).
function bloqueDiagnostico() {
  const D = estado.leccion.diagnostico;
  if (!D) return null;
  const zonaOrienta = el("div", { class: "orienta", "aria-live": "polite" });
  const zonaEjecutar = el("div", { class: "tarea-ejecutar" });
  const enlaceDe = (r) => r.python ? chipPython(r.python) : r.aprende ? enlaceConcepto(r.aprende) : null;
  function pintar() {
    const resp = leerPrefs().predicciones;
    const respondidas = D.tareas.filter((t) => resp["diag_" + t.id] !== undefined);
    const falladas = D.tareas.filter((t) => resp["diag_" + t.id] !== undefined && resp["diag_" + t.id] !== t.correcta);
    poner(zonaEjecutar, el("p", { class: entornoOk() ? "aviso aviso-exito" : "aviso" },
      el("strong", null, "Tarea 5 de 5 · ejecutar un archivo. "),
      entornoOk() ? "Hecha: tu terminal ejecutó python comprobar.py entorno y el entorno está listo." : rico(adaptar(D.ejecutar)), " ",
      entornoOk() ? null : el("a", { href: "#/preparar/5" }, "Ir al paso 5 →")));
    if (respondidas.length < D.tareas.length) {
      poner(zonaOrienta, el("p", { class: "nota" }, "Responde las " + D.tareas.length + " tareas de arriba para ver por dónde conviene empezar."));
      return;
    }
    if (!falladas.length) {
      poner(zonaOrienta, el("p", { class: "aviso aviso-exito" }, "Las " + D.tareas.length + " coincidieron. Puedes recorrer las cinco partes en orden, " +
        "o usar la pregunta «¿Ya lo sabes?» de cada una para decidir cuáles leer."));
      return;
    }
    const vistos = new Set();
    const enlaces = falladas.map((t) => t.refuerza).filter((r) => { const k = JSON.stringify(r); if (vistos.has(k)) return false; vistos.add(k); return true; });
    poner(zonaOrienta, el("div", { class: "aviso aviso-ambar" },
      el("p", null, el("strong", null, "Por dónde empezar: ")),
      el("p", { class: "chips" }, enlaces.map(enlaceDe)),
      el("p", null, rico(D.si_falta))));
  }
  const tareas = D.tareas.map((t, i) => prediccion("diag_" + t.id, t, {
    etiqueta: "Tarea " + (i + 1) + " de " + (D.tareas.length + 1),
    nota: "Elige una opción. No hay nota: solo sirve para orientarte.",
    alResponder: pintar,
  }));
  pintar();
  const nodo = bloque("diagnostico", "Antes de empezar · sin nota", D.titulo, el("p", null, rico(D.intro)), tareas, zonaEjecutar, zonaOrienta);
  return { nodo, pintar };
}

export function paginaPythonInicio() {
  const partes = partesPython();
  const diagnostico = bloqueDiagnostico();
  const nodo = el("div", { class: "pagina-lectura" },
    cabecera("Antes del taller · a tu ritmo", "El Python de W01",
      "Las piezas de Python que usa `provider.py`, una por una, antes de juntarlas en los microdesafíos."),
    bloque("problema", "Por qué esta parte", null,
      el("p", { class: "lead" }, rico("En W01 escribes pocas líneas, pero cada una junta varias piezas: la función de un módulo, un argumento con nombre, un `with`, bytes. Si las ves todas por primera vez dentro del microdesafío, son demasiadas a la vez."))),
    diagnostico ? diagnostico.nodo : null,
    el("section", { class: "seccion" },
      el("h2", null, "Cómo se recorre cada parte"),
      el("p", null, "Empieza con una pregunta, «¿Ya lo sabes?», por si ya dominas esa pieza. Después, siempre en el mismo orden:"),
      el("ol", { class: "recorrido" }, [
        ["El problema", "qué falla en provider.py si no conoces la pieza."],
        ["El concepto", "la idea y sus definiciones formales."],
        ["Ejemplo resuelto", "un ejemplo independiente, con cada paso rotulado."],
        ["Paso a paso", "qué valor y qué tipo hay antes y después de cada instrucción."],
        ["En tu provider.py", "dónde aparece, qué recibe, qué produce y qué pasa si cambia."],
        ["Variaciones y errores", "predice, prueba en tu terminal y mira qué falla."],
        ["Comprueba tu comprensión", "una actividad con respuesta inmediata y una explicación con tus palabras."],
      ].map(([t, x], i) => el("li", null, el("span", { class: "recorrido-num" }, String(i + 1)), el("strong", null, t), el("span", null, x))))),
    el("section", { class: "seccion" }, el("h2", null, "Las " + partes.length + " partes"), tarjetasPython()),
    el("p", { class: "nota" }, "Esta parte no es un curso de Python: cubre solo lo que usa W01. Sus actividades no tienen nota y lo que respondes queda en este navegador."),
    el("p", { class: "acciones" }, el("a", { class: "boton-principal", href: rutaPython(1) }, "Empezar: Python 1 →")),
    pieNavegacion(["#/preparar", "Prepara tu entorno"], [rutaPython(1), "Python 1 · " + sinMarcas(partes[0].titulo)]));
  return { titulo: "El Python de W01", nodo, alConectar: () => diagnostico && diagnostico.pintar(), refrescar: () => diagnostico && diagnostico.pintar() };
}

export function paginaPython(n) {
  const partes = partesPython();
  const p = partes[n - 1];
  guardarPrefs({ python: { ...leerPrefs().python, [n]: true } });
  const puntos = el("ol", { class: "puntos-avance", "aria-label": "Partes de El Python de W01" }, partes.map((x, i) =>
    el("li", null, el("a", { href: rutaPython(i + 1), class: i + 1 === n ? "actual" : pythonVisto(i + 1) ? "vista" : "",
      "aria-current": i + 1 === n ? "step" : null, "aria-label": "Python " + (i + 1) + ": " + sinMarcas(x.titulo) }, String(i + 1)))));
  const siguiente = n < partes.length ? [rutaPython(n + 1), "Python " + (n + 1) + " · " + sinMarcas(partes[n].titulo)] : ["#/w01", "W01 · Introducción"];
  const niveles = [["nivel-1", "1 · Problema"], ["nivel-2", "2 · Concepto"], ["nivel-3", "3 · Ejemplo"], p.trazado ? ["nivel-4", "4 · Paso a paso"] : null,
    ["nivel-5", "5 · En provider.py"], ["nivel-6", "6 · Variaciones y errores"], p.actividad ? ["nivel-7", "7 · Comprueba"] : null];
  const nodo = el("div", { class: "pagina-lectura pagina-concepto pagina-python" },
    el("div", { class: "cabecera-concepto" }, el("p", { class: "antetitulo" }, "El Python de W01 · parte " + n + " de " + partes.length), puntos),
    el("h1", null, rico(p.titulo)),
    el("p", { class: "chips" }, el("span", { class: "chips-titulo" }, "Lo usas en:"),
      p.retos.map((clave) => el("a", { class: "chip-reto", href: RUTA_DE_RETO[clave] }, nombreReto(clave) + " · " + estado.mapa.retos[clave].titulo))),
    prediccion("py" + n + "_sabes", p.sabes, {
      etiqueta: "¿Ya lo sabes?",
      nota: "Una pregunta para saber si necesitas esta parte. No hay puntaje.",
      alAcertar: el("p", { class: "aviso aviso-exito" }, "Lo sabes: puedes ", el("a", { href: siguiente[0] }, "saltar a " + siguiente[1] + " →"),
        " o seguir: la actividad del final (nivel 7) te dice si de verdad la dominas."),
      alFallar: el("p", { class: "aviso" }, "Esta parte es para ti: sigue leyendo."),
    }),
    indiceNiveles(niveles),
    conId("nivel-1", bloque("problema", "1 · El problema", null, el("p", { class: "lead" }, rico(p.problema || p.resumen)))),
    conId("nivel-2", bloque("python", "2 · El concepto", null, p.idea.map((x) => el("p", null, rico(x))),
      p.definiciones ? [el("h3", { class: "subtitulo" }, "Definiciones"), listaDefiniciones(p.definiciones)] : null)),
    conId("nivel-3", bloque("ejemplo", "3 · Ejemplo resuelto", p.ejemplo.titulo,
      bloqueCodigo(p.ejemplo.codigo.split("\n"), { numeros: false, etiqueta: sinMarcas(p.ejemplo.titulo) }),
      el("ol", { class: "partes pasos-ejemplo" }, p.ejemplo.pasos.map((x) => el("li", { "data-parte": x.marca, tabindex: "0" }, marca(x.marca),
        el("span", null, el("strong", null, x.etiqueta), " — ", rico(x.texto))))),
      el("p", { class: "nota" }, "Cada número une un paso con su línea. Pasa el puntero (o el foco del teclado) por un paso para verla marcada."))),
    p.trazado ? conId("nivel-4", bloque("partes", "4 · Paso a paso", null, tablaTrazado(p.trazado))) : null,
    conId("nivel-5", bloque("aplicacion", "5 · En tu provider.py", p.en_provider.titulo,
      bloqueCodigo(p.en_provider.codigo.split("\n"), { numeros: false, etiqueta: "Fragmento de provider.py" }),
      el("p", null, rico(p.en_provider.texto)),
      fichaProvider(p.en_provider))),
    conId("nivel-6", el("section", { class: "nivel" },
      el("p", { class: "etiqueta etiqueta-problema" }, "6 · Variaciones y errores"),
      prediccion("py" + n + "_predice", p.predice),
      pruebaEnTerminal(p.prueba, "Pruébalo · opcional", "En tu terminal"),
      p.variaciones ? el("section", { class: "bloque bloque-variaciones" },
        el("h2", null, "¿Qué pasa si…?"),
        el("p", { class: "nota" }, "Lee cada caso, predice qué muestra Python y después ábrelo. Todas las salidas son las reales del intérprete."),
        listaVariaciones(p.variaciones)) : null,
      listaOjo(p.ojo))),
    p.actividad ? conId("nivel-7", bloqueActividad("py" + n + "_act", p.actividad, "7 · Comprueba tu comprensión")) : null,
    pieNavegacion(n > 1 ? [rutaPython(n - 1), "Python " + (n - 1) + " · " + sinMarcas(partes[n - 2].titulo)] : ["#/python", "El Python de W01"], siguiente));
  enlazarMarcas(nodo);
  return { titulo: "Python " + n + " · " + sinMarcas(p.titulo), nodo, refrescar: () => {} };
}
