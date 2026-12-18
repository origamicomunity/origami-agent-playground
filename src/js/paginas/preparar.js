// Página: Prepara tu entorno, 7 pasos antes de W01 (#/preparar).

import { comando } from "../codigo.js";
import { cambiarFase, esSafari, FASES, leerCodigo, puertoActual, textoConexion } from "../conexion.js";
import { anunciar, el, hora, icono, poner, rico } from "../dom.js";
import { adaptar, conexion, estado, guardarPrefs, sistema } from "../estado.js";
import { pintarNavegacion } from "../lateral.js";
import { navegar, reintentarAhora } from "../navegacion.js";
import { bloque, cabecera, pieNavegacion } from "../piezas.js";
import { entornoOk, estadoPaso, preparado } from "../progreso.js";

function selectorSistema(alCambiar) {
  const actual = sistema();
  return el("div", { class: "selector-sistema", role: "group", "aria-label": "Tu sistema operativo" },
    el("span", { class: "selector-titulo" }, "Comandos para"),
    [["mac", "macOS"], ["windows", "Windows"], ["linux", "Linux"]].map(([id, texto]) => el("button", {
      type: "button", "aria-pressed": String(actual === id),
      onclick: () => { guardarPrefs({ sistema: id }); alCambiar(); anunciar("Comandos para " + texto + "."); },
    }, texto)));
}

function listaComandos(comandos) {
  return el("ol", { class: "lista-comandos" }, comandos.map((c) => el("li", null,
    comando(c.cmd), el("p", { class: "comando-que" }, rico(adaptar(c.que))))));
}

function problemas(lista) {
  if (!lista || !lista.length) return null;
  return el("details", { class: "problemas" }, el("summary", null, "Si algo sale distinto"),
    el("dl", null, lista.map((x) => [el("dt", null, rico(adaptar(x.si))), el("dd", null, rico(adaptar(x.haz)))])));
}

function pintarDiagnostico(zona) {
  const en = estado.progreso && estado.progreso.entorno;
  const actividad = estado.progreso && estado.progreso.actividad;
  if (conexion.fase !== "conectado") {
    poner(zona, el("p", { class: "veredicto espera" }, "Todavía no puedo leer tu terminal"),
      el("p", { class: "panel-texto" }, en ? "Último resultado que leí: " + (en.ok ? "entorno listo" : "con fallas") + " (" + hora(en.fecha) + "). " +
        "Conecta el servidor para ver el actual." : "Cuando conectes el servidor (pasos 6 y 7), aquí aparece el resultado de este comando."));
    return;
  }
  if (actividad && actividad.orden === "entorno" && actividad.estado === "en_curso") {
    poner(zona, el("p", { class: "veredicto espera" }, el("span", { class: "pulso", "aria-hidden": "true" }), "Tu terminal está comprobando el entorno…"));
    return;
  }
  if (!en) {
    poner(zona,
      el("p", { class: "veredicto espera" }, el("span", { class: "pulso", "aria-hidden": "true" }), "Esperando tu terminal"),
      el("p", { class: "panel-texto" }, "Todavía no comprobaste el entorno. Ejecuta el comando: el resultado aparece aquí solo."));
    return;
  }
  const filas = Array.isArray(en.comprobaciones) ? en.comprobaciones
    : (Array.isArray(en.salida) ? en.salida : []).map((l) => { const m = String(l).match(/^(OK|FALLA|AVISO)\s*·\s*(.+)$/); return m ? { estado: m[1], que: m[2] } : null; }).filter(Boolean);
  poner(zona,
    el("p", { class: "veredicto " + (en.ok ? "ok" : "mal") }, en.ok ? "✓ Entorno listo" : "✗ El entorno tiene fallas"),
    el("p", { class: "panel-texto" }, "Python " + (en.python || "?") + " · comprobado a las " + hora(en.fecha)),
    el("ul", { class: "resultado-lista" }, filas.map((f) => {
      const tipo = f.estado === "FALLA" ? "mal" : f.estado === "AVISO" ? "aviso" : "ok";
      return el("li", { class: tipo }, el("span", { class: "marca-" + tipo, "aria-label": f.estado.toLowerCase() }, tipo === "mal" ? "✗" : tipo === "aviso" ? "!" : "✓"),
        el("span", null, f.que, f.como ? el("span", { class: "como-resolver" }, "→ " + f.como) : null));
    })),
    en.ok ? null : el("p", { class: "panel-pie" }, "Resuelve las líneas marcadas y vuelve a ejecutar el comando."));
}

function panelConexion() {
  const zona = el("div", { class: "panel-conexion", "aria-live": "polite" });
  const entrada = el("input", { type: "text", id: "codigo-conexion", class: "campo-codigo", autocomplete: "off", spellcheck: "false",
    placeholder: "8765-…", "aria-describedby": "ayuda-codigo" });
  const mensaje = el("p", { class: "nota", id: "ayuda-codigo" }, "Es la última línea que imprimió el servidor: un número, un guion y un código.");
  function conectar() {
    const datos = leerCodigo(entrada.value);
    if (!datos) {
      mensaje.textContent = "Ese código no tiene la forma esperada: número de puerto, guion y 32 letras y números (por ejemplo 8765-3f2a…).";
      mensaje.className = "nota nota-error";
      return;
    }
    guardarPrefs({ conexion: datos });
    entrada.value = "";
    mensaje.textContent = "Código guardado en este navegador. Conectando…";
    mensaje.className = "nota";
    cambiarFase("conectando");
    reintentarAhora();
  }
  entrada.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); conectar(); } });
  const formulario = el("div", { class: "codigo-form" },
    el("label", { for: "codigo-conexion" }, "Código de conexión"),
    el("div", { class: "codigo-fila" }, entrada, el("button", { type: "button", class: "boton-principal", onclick: conectar }, "Conectar")),
    mensaje);
  function pintar() {
    const [tipo, texto] = FASES[conexion.fase];
    const checks = [
      [conexion.fase === "conectado", "Servidor local conectado", "#/preparar/6"],
      [entornoOk() && conexion.fase === "conectado", "Entorno comprobado (paso 5)", "#/preparar/5"],
    ];
    poner(zona,
      el("p", { class: "estado-grande " + tipo }, el("span", { class: "punto-conexion", "aria-hidden": "true" }), texto),
      el("p", { class: "panel-texto" }, textoConexion()),
      el("p", { class: "nota" }, "Esta página: ", el("code", null, location.origin), " · servidor buscado en ", el("code", null, "127.0.0.1:" + puertoActual())),
      conexion.fase === "conectado" ? null : formulario,
      conexion.fase === "conectado" ? null : el("p", { class: "acciones-panel" }, el("button", { type: "button", class: "boton-secundario",
        onclick: () => { cambiarFase("conectando"); reintentarAhora(); } }, "Probar de nuevo")),
      el("ul", { class: "checklist" }, checks.map(([ok, t, href]) => el("li", { class: ok ? "ok" : "" }, icono(ok ? "superado" : "prep"), el("a", { href }, t),
        el("span", { class: "solo-lector" }, ok ? " (listo)" : " (pendiente)")))),
      preparado()
        ? el("p", { class: "acciones" }, el("a", { class: "boton-principal", href: "#/w01" }, "Todo listo · empezar W01 →"))
        : el("p", { class: "nota" }, "El botón para empezar aparece cuando el servidor está conectado y el entorno comprobado. Mientras tanto, puedes leer la lección."));
  }
  pintar();
  return { nodo: zona, pintar };
}

export function paginaPrepararInicio() {
  const P = estado.leccion.preparar;
  const nodo = el("div", { class: "pagina-lectura" },
    cabecera("Antes de empezar", P.titulo, P.subtitulo),
    esSafari() ? el("p", { class: "aviso aviso-error" }, rico(P.pasos[6].navegadores)) : null,
    el("div", { class: "trio" },
      el("div", { class: "pieza pieza-editor" }, el("p", null, rico(P.como[1]))),
      el("div", { class: "pieza pieza-terminal" }, el("p", null, rico(P.como[2]))),
      el("div", { class: "pieza pieza-pagina" }, el("p", null, rico(P.como[0])))),
    el("ol", { class: "pasos-preparar" }, P.pasos.map((paso, i) => el("li", { class: "paso-" + estadoPaso(i + 1) },
      el("a", { href: "#/preparar/" + (i + 1) }, icono(estadoPaso(i + 1)), el("span", { class: "paso-num" }, String(i + 1)),
        el("span", { class: "tarjeta-texto" }, el("strong", null, paso.titulo), el("span", { class: "sub" }, rico(adaptar(paso.lead.split(". ")[0] + ".")))))))),
    el("p", { class: "acciones" }, preparado()
      ? el("a", { class: "boton-principal", href: "#/w01" }, "Ya está todo listo · empezar W01 →")
      : el("a", { class: "boton-principal", href: "#/preparar/1" }, "Empezar: paso 1 →")),
    pieNavegacion(null, ["#/preparar/1", "Paso 1 · " + P.pasos[0].titulo]));
  return { titulo: P.titulo, nodo, alConectar: () => navegar(false, true), refrescar: (cambio) => { if (cambio) navegar(false, true); } };
}

export function paginaPreparar(n) {
  const P = estado.leccion.preparar;
  const paso = P.pasos[n - 1];
  const cuerpo = el("div");
  const zonaDiagnostico = el("div", { "aria-live": "polite" });
  const conexionPanel = n === 7 ? panelConexion() : null;
  function pintar() {
    const so = sistema();
    const partes = [];
    if (paso.comandos) partes.push(bloque("turno", "En tu terminal", null, listaComandos(paso.comandos),
      paso.espera ? el("p", { class: "espera" }, el("strong", null, "Lo que deberías ver: "), rico(adaptar(paso.espera))) : null));
    if (paso.prerrequisitos) {
      const pr = paso.prerrequisitos;
      partes.push(bloque("teoria", "Requisito del taller", pr.titulo,
        el("p", null, rico(pr.intro)),
        el("ol", { class: "lista-requisitos" }, pr.lista.map((x) => el("li", null, rico(x)))),
        el("p", null, rico(pr.no_supone)),
        el("p", { class: "nota" }, rico(pr.diagnostico), " ", el("a", { href: "#/python" }, "Ir al diagnóstico de entrada →"))));
    }
    if (paso.alternativa) partes.push(el("p", { class: "nota" }, rico(paso.alternativa), " ",
      estado.config.repo_url ? el("a", { href: estado.config.repo_url, rel: "noopener noreferrer", target: "_blank" }, "Abrir el repositorio ↗") : null));
    if (n === 2 && !estado.config.repo_url) partes.push(el("p", { class: "aviso aviso-error" },
      "La dirección del repositorio no está configurada en esta plataforma (ORIGAMI_REPO_URL). Avisa a quien facilita."));
    if (n === 2 && estado.config.repo_url) partes.push(el("p", null, "Repositorio: ",
      el("a", { href: estado.config.repo_url, rel: "noopener noreferrer", target: "_blank" }, estado.config.repo_url + " ↗")));
    const nota = paso.notas && (paso.notas[so] || paso.notas.todos);
    if (nota) partes.push(el("p", { class: "aviso" }, rico(adaptar(nota))));
    if (paso.opcional) partes.push(bloque("ejemplo", "Opcional", paso.opcional.titulo, el("p", null, rico(paso.opcional.texto)),
      listaComandos(paso.opcional.comandos[so] || paso.opcional.comandos.mac), el("p", { class: "nota" }, rico(paso.opcional.pie))));
    if (n === 7) {
      partes.push(el("p", { class: "aviso" }, rico(paso.permiso)));
      partes.push(el("p", { class: esSafari() ? "aviso aviso-error" : "nota" }, rico(paso.navegadores)));
    }
    partes.push(problemas(paso.problemas));
    poner(cuerpo, ...partes);
  }
  pintar();
  pintarDiagnostico(zonaDiagnostico);
  const anterior = n > 1 ? ["#/preparar/" + (n - 1), "Paso " + (n - 1) + " · " + P.pasos[n - 2].titulo] : ["#/preparar", P.titulo];
  const siguiente = n < P.pasos.length ? ["#/preparar/" + (n + 1), "Paso " + (n + 1) + " · " + P.pasos[n].titulo] : ["#/w01", "Introducción de W01"];
  const lateral = n === 5
    ? el("aside", { class: "panel-lateral", "aria-label": "Resultado de la comprobación del entorno" },
      el("div", { class: "panel-terminal" },
        el("div", { class: "panel-cabecera" }, el("span", { class: "puntos", "aria-hidden": "true" }), el("strong", null, "Lo que dijo tu terminal")),
        el("div", { class: "panel-cuerpo" }, comando("python comprobar.py entorno"), zonaDiagnostico)))
    : n === 7 ? el("aside", { class: "panel-lateral", "aria-label": "Estado de la conexión" },
      el("div", { class: "panel-terminal" },
        el("div", { class: "panel-cabecera" }, el("span", { class: "puntos", "aria-hidden": "true" }), el("strong", null, "Conexión con tu servidor")),
        el("div", { class: "panel-cuerpo" }, conexionPanel.nodo, el("h3", { class: "subtitulo" }, "Diagnóstico del entorno"), zonaDiagnostico)))
      : null;
  const nodo = el("div", { class: lateral ? "pagina-con-panel" : "pagina-lectura" },
    el("div", { class: "columna-principal" },
      cabecera("Prepara tu entorno · paso " + n + " de " + P.pasos.length, paso.titulo, adaptar(paso.lead), selectorSistema(pintar)),
      cuerpo,
      pieNavegacion(anterior, siguiente)),
    lateral);
  return {
    titulo: "Paso " + n + " · " + paso.titulo,
    nodo,
    alConectar: () => { if (conexionPanel) conexionPanel.pintar(); pintarDiagnostico(zonaDiagnostico); pintarNavegacion(); },
    refrescar: (cambio) => { if (cambio) { if (conexionPanel) conexionPanel.pintar(); pintarDiagnostico(zonaDiagnostico); } },
  };
}
