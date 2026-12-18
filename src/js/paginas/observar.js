// Página: Observa al agente, con los eventos reales de `python comprobar.py ver 1` (#/w01/ver).

import { bloqueCodigo, bloqueJSON, comando } from "../codigo.js";
import { api, mostrarError } from "../conexion.js";
import { el, hora, icono, irA, plural, poner, rico } from "../dom.js";
import { conexion, estado } from "../estado.js";
import { pintarNavegacion } from "../lateral.js";
import { bloque, cabecera, pieNavegacion, prediccion } from "../piezas.js";
import { corridasW01, enlaceConcepto, RUTA_DE_RETO } from "../progreso.js";
import { sinConexionPanel } from "../resultado.js";

const SIN_NOVEDADES_MS = 170000; // Más que el tiempo activo máximo de una corrida (150 s).

const ESTADO_CORRIDA = {
  en_curso: "en curso",
  en_pausa: "en pausa, esperando tu Enter",
  terminada: "terminó con respuesta final",
  sin_respuesta_final: "terminó sin respuesta final válida",
  cancelada: "se canceló en una pausa",
  interrumpida: "se interrumpió con Ctrl+C",
  tiempo_agotado: "se detuvo por tiempo agotado",
  todo_pendiente: "se detuvo: falta completar un TODO",
  error: "terminó con un error del proceso",
};

const NODO_DE_FUNCION = { construir_payload: "payload", enviar: "proveedor", extraer: "extraer" };

function infoEvento(e) {
  return (estado.leccion.observar.eventos || {})[e.tipo] || { titulo: e.tipo, donde: "", que_pasa: e.resumen || "", por_que: "" };
}

// Qué nodos del flujo toca un evento (solo eventos reales; los de sistema no tocan ninguno).
function nodosDe(e) {
  if (!e) return [];
  switch (e.tipo) {
    case "user_request": return ["usuario"];
    case "history_updated": return ["historial"];
    case "provider_request": return ["payload"];
    case "provider_response": return ["proveedor", "extraer"];
    case "provider_error": return ["proveedor"];
    case "final_response": return ["final"];
    case "run_error": return ["final"];
    case "todo_pending": return [NODO_DE_FUNCION[(e.codigo || {}).funcion] || "payload"];
    default: return [];
  }
}

function textoBreve(texto, n = 90) {
  const t = String(texto ?? "");
  return t.length > n ? t.slice(0, n - 1) + "…" : t;
}

function estadoFlujo(eventos, cursor) {
  const s = { nodos: {}, textos: {}, aristas: {}, pausa: false };
  for (let i = 0; i <= cursor && i < eventos.length; i++) {
    const e = eventos[i];
    const d = e.datos || {};
    switch (e.tipo) {
      case "user_request": s.nodos.usuario = "hecho"; s.textos.usuario = textoBreve(d.pregunta || e.resumen, 70); break;
      case "history_updated":
        s.nodos.historial = "hecho"; s.aristas["usuario-historial"] = "hecha";
        s.textos.historial = plural(d.total ?? 1, "mensaje", "mensajes") + " en la lista";
        break;
      case "gate_waiting": s.pausa = i === cursor; break;
      case "provider_request":
        s.nodos.payload = "hecho"; s.aristas["historial-payload"] = "hecha"; s.aristas["payload-proveedor"] = "hecha";
        s.textos.payload = "model: " + (d.model ?? "—") + " · " + plural(d.num_mensajes ?? 0, "mensaje", "mensajes");
        break;
      case "provider_response":
        s.nodos.proveedor = "hecho"; s.nodos.extraer = "hecho"; s.aristas["proveedor-extraer"] = "hecha";
        s.textos.proveedor = "respondió · " + ((d.usage && d.usage.total_tokens) != null ? d.usage.total_tokens + " tokens" : "usage no informado");
        s.textos.extraer = "finish_reason: " + (d.finish_reason ?? "—");
        break;
      case "provider_error":
        s.nodos.proveedor = "error"; s.aristas["payload-proveedor"] = "error";
        s.textos.proveedor = "fallo: " + (d.tipo_error || "") + (d.estado_http ? " · HTTP " + d.estado_http : "");
        s.nodos.extraer = "saltado"; s.textos.extraer = "no hay respuesta que leer";
        break;
      case "final_response":
        s.nodos.final = "hecho"; s.aristas["extraer-final"] = "hecha"; s.textos.final = textoBreve(d.contenido || e.resumen, 80);
        break;
      case "run_error":
        s.nodos.final = "error"; s.aristas["extraer-final"] = "error"; s.textos.final = "sin respuesta final válida";
        break;
      case "todo_pending": {
        const nodo = nodosDe(e)[0];
        s.nodos[nodo] = "error"; s.textos[nodo] = "falta tu TODO";
        break;
      }
      default: break;
    }
  }
  for (const id of nodosDe(eventos[cursor])) s.nodos[id] = s.nodos[id] === "error" ? "error activo" : "activo";
  return s;
}

function contenidoMensaje(m) {
  return el("li", { class: "mensaje rol-" + (m.role || "otro") }, el("span", { class: "rol" }, m.role || "?"),
    el("span", { class: "mensaje-texto" }, m.content != null ? String(m.content) : "(sin texto)"));
}

function datoNoDisponible(que) {
  return el("p", { class: "no-disponible" }, "No disponible: ", que);
}

// Lo que se muestra de cada tipo de evento sale de sus datos reales; si un dato falta, se dice.
function datosDeEvento(e, contexto = {}) {
  const d = e.datos || {};
  switch (e.tipo) {
    case "run_started":
      return el("dl", { class: "datos" },
        el("dt", null, "Comando"), el("dd", null, el("code", null, d.comando || "—")),
        el("dt", null, "Escenario"), el("dd", null, e.escenario + (d.escenario_descripcion ? " · " + d.escenario_descripcion : "")),
        el("dt", null, "Python"), el("dd", null, d.python || "—"));
    case "user_request":
      return el("blockquote", { class: "cita cita-usuario" }, d.pregunta || e.resumen);
    case "history_updated":
      return [el("p", { class: "datos-titulo" }, "Lo que se agregó a ", el("code", null, "messages"), " (" + plural(d.total ?? 0, "mensaje", "mensajes") + " en total)"),
        Array.isArray(d.agregados) ? el("ol", { class: "mensajes" }, d.agregados.map(contenidoMensaje)) : datoNoDisponible("el evento no trae los mensajes agregados.")];
    case "gate_waiting": {
      const siguiente = contexto.siguiente;
      const espera = siguiente && siguiente.t_ms != null && e.t_ms != null ? (siguiente.t_ms - e.t_ms) / 1000 : null;
      const continuo = contexto.meta && contexto.meta.paso_a_paso === false;
      return el("dl", { class: "datos" },
        el("dt", null, "Antes de"), el("dd", null, el("code", null, d.antes_de || "—")),
        el("dt", null, "La liberó"), el("dd", null, continuo ? "comprobar.py, al instante (corrida con --continuo)"
          : siguiente ? "tu Enter en la terminal" : "todavía nadie: el agente sigue esperando tu Enter"),
        el("dt", null, "Duró"), el("dd", null, espera === null ? "sigue en pausa" : espera.toFixed(1).replace(".", ",") + " s"));
    }
    case "provider_request":
      return [
        el("div", { class: "entrada-salida" },
          el("div", null, el("p", { class: "datos-titulo" }, "Recibe ", el("code", null, "messages")),
            d.payload_abreviado && Array.isArray(d.payload_abreviado.messages)
              ? el("ol", { class: "mensajes" }, d.payload_abreviado.messages.map(contenidoMensaje)) : datoNoDisponible("el evento no trae los mensajes.")),
          el("div", null, el("p", { class: "datos-titulo" }, "Produce el JSON que sale"),
            d.payload_abreviado ? bloqueJSON(d.payload_abreviado, "Payload enviado") : datoNoDisponible("el evento no trae el payload."))),
        el("dl", { class: "datos" },
          el("dt", null, "Dirección"), el("dd", null, el("code", null, d.endpoint || "—")),
          el("dt", null, "Límite de salida"), el("dd", null, d.limite_salida ? el("code", null, d.limite_salida.campo + ": " + d.limite_salida.valor) : "—")),
        el("p", { class: "nota" }, "Los textos de más de 160 caracteres se muestran recortados. La clave nunca aparece: viaja en una cabecera.")];
    case "provider_response":
      return [
        el("div", { class: "entrada-salida" },
          el("div", null, el("p", { class: "datos-titulo" }, "El JSON que llegó · ", el("code", null, "enviar()")),
            d.respuesta_cruda !== undefined && d.respuesta_cruda !== null
              ? bloqueJSON(d.respuesta_cruda, "JSON que devolvió el proveedor")
              : datoNoDisponible("este registro es de una versión anterior que no guardaba el JSON crudo.")),
          el("div", { class: "flecha-transformacion", "aria-hidden": "true" }, "→"),
          el("div", null, el("p", { class: "datos-titulo" }, "Lo que devolvió tu ", el("code", null, "extraer()")),
            d.extraido ? bloqueJSON(d.extraido, "Lo que extrajo extraer()") : datoNoDisponible("este registro no guarda lo extraído."))),
        el("dl", { class: "datos" },
          el("dt", null, "finish_reason"), el("dd", null, el("code", null, String(d.finish_reason ?? "—"))),
          el("dt", null, "Tokens"), el("dd", null, d.usage ? (d.usage.prompt_tokens ?? "?") + " de entrada + " + (d.usage.completion_tokens ?? "?") + " de salida = " + (d.usage.total_tokens ?? "?") : "usage no informado"),
          el("dt", null, "Atendió"), el("dd", null, d.atendido_por || "—"),
          el("dt", null, "Duración"), el("dd", null, d.duracion_ms != null ? d.duracion_ms + " ms" : "—"))];
    case "provider_error":
      return [
        el("dl", { class: "datos" },
          el("dt", null, "Tipo"), el("dd", null, el("code", null, d.tipo_error || "—")),
          el("dt", null, "Estado HTTP"), el("dd", null, d.estado_http != null ? String(d.estado_http) : "no hubo (el fallo no fue HTTP)"),
          el("dt", null, "Mensaje"), el("dd", null, d.mensaje || "—")),
        el("p", { class: "datos-titulo" }, "Cuerpo que devolvió ", el("code", null, "enviar()")),
        d.respuesta_cruda !== undefined ? bloqueJSON(d.respuesta_cruda, "Cuerpo recibido")
          : datoNoDisponible("enviar() no devolvió ningún cuerpo: el fallo ocurrió antes de tener una respuesta.")];
    case "final_response":
      return [el("blockquote", { class: "cita cita-modelo" }, d.contenido || e.resumen),
        el("dl", { class: "datos" },
          el("dt", null, "finish_reason"), el("dd", null, el("code", null, String(d.finish_reason ?? "—"))),
          d.nota ? [el("dt", null, "Nota"), el("dd", null, d.nota)] : null)];
    case "run_error":
      return el("dl", { class: "datos" }, el("dt", null, "Código"), el("dd", null, el("code", null, d.codigo || "—")),
        el("dt", null, "Mensaje"), el("dd", null, d.mensaje || e.resumen));
    case "todo_pending":
      return el("dl", { class: "datos" }, el("dt", null, "Archivo"), el("dd", null, el("code", null, (d.archivo || "?") + ", línea " + (d.linea ?? "?"))),
        el("dt", null, "Función"), el("dd", null, el("code", null, (d.funcion || "?") + "()")));
    case "run_finished":
      return el("dl", { class: "datos" }, el("dt", null, "Estado"), el("dd", null, d.estado || "—"),
        el("dt", null, "Duración"), el("dd", null, d.duracion_ms != null ? d.duracion_ms + " ms (incluye el tiempo en pausa)" : "—"),
        el("dt", null, "Peticiones al modelo"), el("dd", null, String(d.peticiones ?? "—")));
    default:
      return null;
  }
}

export function paginaObservar() {
  const O = estado.leccion.observar;
  const zonaEstado = el("div", { "aria-live": "polite" });
  const zonaAvisos = el("div");
  const zonaFlujo = el("div", { class: "flujo", role: "img", "aria-label": "Diagrama del flujo de W01" });
  const zonaLinea = el("ol", { class: "linea-tiempo", "aria-label": "Eventos de la corrida" });
  const zonaDetalle = el("div", { class: "detalle-evento" });
  const zonaControles = el("div", { class: "controles-repaso" });
  const zonaCorridas = el("div", { class: "corridas" });
  let firmaCorrida = "";

  function vivo() {
    const meta = estado.corrida.meta;
    return Boolean(meta) && ["en_curso", "en_pausa"].includes(meta.estado);
  }

  function pintarEstado() {
    const { meta, eventos } = estado.corrida;
    if (!meta && conexion.fase !== "conectado") {
      poner(zonaEstado, el("div", { class: "estado-corrida vacia" }, ...sinConexionPanel("los eventos de tu agente")));
      return;
    }
    if (!meta) {
      poner(zonaEstado, el("div", { class: "estado-corrida vacia" },
        el("p", { class: "estado-titulo" }, "Sin corridas todavía"),
        el("p", { class: "estado-detalle" }, "Ejecuta el comando en tu terminal. Aquí aparecen los eventos reales que deja el agente; la página no inventa ninguno.")));
      return;
    }
    const ultimoEvento = eventos[eventos.length - 1];
    const quieta = vivo() && meta.estado !== "en_pausa" && ultimoEvento && Date.now() - Date.parse(ultimoEvento.ts) > SIN_NOVEDADES_MS;
    let clase;
    let titulo;
    let detalle;
    if (quieta) {
      clase = "problema"; titulo = "Sin novedades";
      detalle = "La terminal no informó nada en casi 3 minutos. Si la cerraste, esta corrida quedó a medias.";
    } else if (meta.estado === "en_pausa") {
      clase = "pausa"; titulo = "En vivo · en pausa";
      detalle = "El agente está detenido de verdad: " + ((meta.puerta && meta.puerta.resumen) || "en una pausa") + ". Pulsa Enter en tu terminal para que siga.";
    } else if (vivo()) {
      clase = "vivo"; titulo = meta.paso_a_paso ? "En vivo · paso a paso" : "En vivo · sin pausas";
      detalle = "Los eventos aparecen a medida que el agente los emite.";
    } else {
      clase = meta.estado === "terminada" && !meta.conflicto_seq ? "repaso" : "problema";
      titulo = "Repaso · ejecución terminada";
      detalle = "La corrida " + (ESTADO_CORRIDA[meta.estado] || meta.estado) + ". Lo que recorres ya ocurrió: estos controles no mueven al agente.";
    }
    poner(zonaEstado, el("div", { class: "estado-corrida " + clase },
      el("p", { class: "estado-titulo" }, clase === "vivo" || clase === "pausa" ? el("span", { class: "pulso", "aria-hidden": "true" }) : null,
        clase === "repaso" ? el("span", { class: "simbolo", "aria-hidden": "true" }, "⟲") : null, titulo),
      el("p", { class: "estado-detalle" }, detalle),
      el("p", { class: "estado-meta" }, el("code", null, meta.comando || ""), " · empezó a las " + hora(meta.inicio) + " · " +
        plural(eventos.length, "evento", "eventos") + (meta.conflicto_seq ? ", no todos confiables" : " reales"))));
    const avisos = [];
    if (meta.conflicto_seq) {
      avisos.push(el("p", { class: "aviso aviso-error" }, "Dos líneas dijeron ser el mismo evento: una la imprimió tu programa. ",
        "Este registro no es confiable y el diagrama puede mostrar algo que el agente no hizo. Quita los print que imitan eventos ",
        el("code", null, "@@ORIGAMI@@"), " y vuelve a ejecutar."));
    } else if (meta.rechazadas && meta.rechazadas.length) {
      avisos.push(el("p", { class: "aviso aviso-ambar" }, plural(meta.rechazadas.length, "línea", "líneas") +
        " de tu programa parecían eventos pero no lo eran: quedaron fuera del registro y no se dibujan."));
    }
    if (meta.lineas_programa) {
      avisos.push(el("p", { class: "aviso" }, "Tu programa imprimió " + plural(meta.lineas_programa, "línea propia", "líneas propias") +
        ". Se ven en tu terminal como «[tu programa]»; no son eventos del agente."));
    }
    if (!vivo() && meta.incompleto && !(meta.rechazadas && meta.rechazadas.length)) {
      avisos.push(el("p", { class: "aviso aviso-ambar" }, "Registro incompleto: la corrida no llegó a cerrarse."));
    }
    if (meta.error_proceso) {
      avisos.push(el("details", { class: "aviso aviso-error" }, el("summary", null, "El proceso de Python terminó con un error"),
        bloqueCodigo(String(meta.error_proceso).split("\n").slice(-14), { numeros: false, etiqueta: "Error del proceso" })));
    }
    poner(zonaAvisos, ...avisos);
  }

  function pintarFlujo() {
    const { eventos } = estado.corrida;
    const s = estadoFlujo(eventos, estado.cursor);
    const piezas = [];
    O.nodos.forEach((n, i) => {
      if (i > 0) {
        const clave = O.nodos[i - 1].id + "-" + n.id;
        const pausa = s.pausa && clave === "historial-payload";
        piezas.push(el("div", { class: "arista " + (s.aristas[clave] || "") + (pausa ? " pausa" : ""), "aria-hidden": "true" },
          pausa ? el("span", { class: "arista-pausa" }, "‖ pausa") : null));
      }
      const valor = s.nodos[n.id] || "";
      piezas.push(el("div", { class: ("nodo nodo-" + n.color + " " + valor).trim() },
        el("span", { class: "rol" }, n.rol), el("p", { class: "nodo-titulo" }, n.titulo),
        el("p", { class: "nodo-dato" }, s.textos[n.id] || (valor === "saltado" ? "" : "—"))));
    });
    poner(zonaFlujo, ...piezas);
    const actual = eventos[estado.cursor];
    zonaFlujo.setAttribute("aria-label", actual
      ? "Diagrama del flujo de W01 en el evento " + actual.seq + ": " + infoEvento(actual).titulo
      : "Diagrama del flujo de W01, sin eventos");
  }

  function pintarLinea() {
    const { eventos } = estado.corrida;
    poner(zonaLinea, ...eventos.map((e, i) => el("li", null, el("button", {
      type: "button",
      class: (i > estado.cursor ? "futuro " : "") + "tipo-" + e.tipo,
      "aria-current": i === estado.cursor ? "step" : null,
      onclick: () => irA(i),
    }, el("span", { class: "seq" }, String(e.seq)), el("span", { class: "linea-texto" },
      el("span", { class: "tipo" }, infoEvento(e).titulo), el("span", { class: "resumen" }, textoBreve(e.resumen, 80)))))));
    const actual = zonaLinea.querySelector('[aria-current="step"]');
    if (actual && estado.seguir) actual.scrollIntoView({ block: "nearest" });
  }

  function pintarDetalle() {
    const e = estado.corrida.eventos[estado.cursor];
    if (!e) {
      poner(zonaDetalle, el("p", { class: "etiqueta etiqueta-ejemplo" }, "Detalle del evento"),
        el("p", { class: "nota" }, "Cuando haya una corrida, aquí verás qué hizo el agente en cada paso: qué función actuó, qué recibió, qué produjo y por qué."));
      return;
    }
    const info = infoEvento(e);
    const funcion = e.codigo && e.codigo.funcion ? e.codigo.archivo + " · " + e.codigo.funcion + "()" : null;
    const datos = datosDeEvento(e, { meta: estado.corrida.meta, siguiente: estado.corrida.eventos[estado.cursor + 1] });
    const total = estado.corrida.eventos.length;
    poner(zonaDetalle,
      el("p", { class: "etiqueta etiqueta-ejemplo" }, "Evento " + (estado.cursor + 1) + " de " + total + " · " + e.tipo),
      el("h3", { class: "detalle-titulo" }, info.titulo),
      el("dl", { class: "datos datos-cabecera" },
        el("dt", null, "Componente"), el("dd", null, e.componente || "—"),
        el("dt", null, "Función"), el("dd", null, funcion ? el("code", null, funcion) : el("span", null, info.donde || "no informada por el evento")),
        el("dt", null, "Momento"), el("dd", null, (e.t_ms ?? "—") + " ms desde el inicio")),
      el("div", { class: "que-por-que" },
        el("div", null, el("p", { class: "mini-titulo" }, "Qué pasa"), el("p", null, rico(info.que_pasa))),
        info.por_que ? el("div", null, el("p", { class: "mini-titulo" }, "Por qué"), el("p", null, rico(info.por_que))) : null),
      datos ? el("div", { class: "datos-evento" }, el("p", { class: "mini-titulo" }, "Datos reales de este evento"), datos) : null,
      el("details", { class: "evento-completo" }, el("summary", null, "Ver el evento completo, tal como lo guardó la terminal"),
        bloqueJSON(e, "Evento completo", 120)));
  }

  function irA(n) {
    const total = estado.corrida.eventos.length;
    if (!total) return;
    estado.cursor = Math.max(0, Math.min(total - 1, n));
    estado.seguir = estado.cursor === total - 1;
    pintarTodo();
  }

  function pintarControles() {
    const total = estado.corrida.eventos.length;
    poner(zonaControles,
      el("button", { type: "button", disabled: estado.cursor <= 0, onclick: () => irA(0), "aria-label": "Primer evento" }, "⏮"),
      el("button", { type: "button", disabled: estado.cursor <= 0, onclick: () => irA(estado.cursor - 1) }, "◀ Anterior"),
      el("span", { class: "contador", "aria-live": "polite" }, total ? "Evento " + (estado.cursor + 1) + " de " + total : "Sin eventos"),
      el("button", { type: "button", disabled: estado.cursor >= total - 1, onclick: () => irA(estado.cursor + 1) }, "Siguiente ▶"),
      el("button", { type: "button", class: "boton-suave", disabled: estado.seguir || !total, onclick: () => irA(total - 1) },
        vivo() ? "Seguir en vivo" : "Ir al último"),
      el("p", { class: "nota" }, "Teclado: ← y → recorren los eventos. ", vivo()
        ? "Estos botones recorren eventos que ya ocurrieron; el agente avanza con Enter en tu terminal."
        : "Es un repaso: no controla al agente."));
  }

  function pintarCorridas() {
    const lista = corridasW01();
    if (!lista.length) {
      poner(zonaCorridas);
      return;
    }
    poner(zonaCorridas,
      el("h3", null, "Corridas recientes"),
      el("ul", { class: "corridas-recientes" }, lista.slice(0, 6).map((c) => el("li", null, el("button", {
        type: "button",
        "aria-current": c.run === estado.corrida.run ? "true" : null,
        onclick: () => {
          estado.corridaElegida = c.run;
          estado.corrida = { run: null, meta: null, eventos: [] };
          estado.seguir = true;
          refrescarCorrida(true);
        },
      }, el("span", { class: "corrida-hora" }, hora(c.inicio)), el("span", null, (c.escenario && c.escenario !== "normal" ? "escenario " + c.escenario : "normal") + " · " + (ESTADO_CORRIDA[c.estado] || c.estado)))))),
      estado.corridaElegida ? el("button", {
        type: "button", class: "boton-enlace",
        onclick: () => { estado.corridaElegida = null; estado.corrida = { run: null, meta: null, eventos: [] }; estado.seguir = true; refrescarCorrida(true); },
      }, "Volver a la corrida más reciente") : null);
  }

  function pintarTodo() {
    pintarEstado();
    pintarFlujo();
    pintarLinea();
    pintarDetalle();
    pintarControles();
    pintarCorridas();
    pintarFallos();
  }

  async function refrescarCorrida(forzar = false) {
    try {
      const id = estado.corridaElegida || "actual";
      const previa = estado.corrida;
      const desde = previa.run ? previa.eventos.length : 0;
      let r = await api("/api/curso/corrida?id=" + encodeURIComponent(id) + "&desde=" + desde);
      if (r.run && r.run !== previa.run && desde > 0) {
        r = await api("/api/curso/corrida?id=" + encodeURIComponent(r.run) + "&desde=0");
      }
      const lista = await api("/api/curso/corridas");
      estado.corridas = lista.corridas || [];
      let eventos;
      if (!r.run) eventos = [];
      else if (r.run === previa.run) eventos = previa.eventos.concat(r.eventos || []);
      else { eventos = r.eventos || []; estado.seguir = true; }
      const nueva = { run: r.run || null, meta: r.meta || null, eventos };
      const firma = JSON.stringify([nueva.run, nueva.meta, eventos.length, estado.corridas.length]);
      estado.corrida = nueva;
      if (estado.seguir) estado.cursor = eventos.length - 1;
      if (firma !== firmaCorrida || forzar) {
        firmaCorrida = firma;
        pintarTodo();
        pintarNavegacion();
      } else {
        pintarEstado();
      }
    } catch (e) {
      if (conexion.fase !== "conectado") pintarEstado();
      else mostrarError(e);
    }
  }

  // Provoca un fallo por capa (D-133): predice → ejecuta en tu terminal → analiza la corrida real. Las tarjetas se crean una vez;
  // solo su línea de estado cambia cuando llega una corrida con ese escenario.
  const estadosFallo = {};
  const verCorrida = (run) => { estado.corridaElegida = run; estado.corrida = { run: null, meta: null, eventos: [] }; estado.seguir = true;
    refrescarCorrida(true); const v = document.querySelector(".visualizacion"); if (v) v.scrollIntoView({ behavior: "smooth" }); };
  function pintarFallos() {
    for (const f of O.fallos) {
      const zona = estadosFallo[f.escenario];
      const hecha = corridasW01().find((c) => c.escenario === f.escenario && !["en_curso", "en_pausa"].includes(c.estado));
      poner(zona, hecha
        ? el("p", { class: "fallo-estado hecho" }, icono("visto"), " Ya lo ejecutaste (" + hora(hecha.inicio) + "). ",
          el("button", { type: "button", class: "boton-enlace", onclick: () => verCorrida(hecha.run) }, "Ver esa corrida en el diagrama"))
        : el("p", { class: "fallo-estado" }, "Todavía no hay una corrida con este escenario."));
    }
  }
  const tarjetasFallo = O.fallos.map((f) => {
    estadosFallo[f.escenario] = el("div", { "aria-live": "polite" });
    return el("li", { class: "tarjeta fallo" },
      el("p", { class: "fallo-capa" }, "Capa · " + f.capa),
      el("h3", null, rico(f.titulo)),
      prediccion("fallo_" + f.escenario + "_predice", f.predice, { etiqueta: "1 · Predice", nota: "Antes de ejecutar. No hay puntaje." }),
      el("p", { class: "fallo-paso" }, el("strong", null, "2 · Ejecuta"), " en tu terminal:"), comando(f.comando),
      estadosFallo[f.escenario],
      prediccion("fallo_" + f.escenario + "_analiza", f.analiza, { etiqueta: "3 · Analiza la corrida", nota: "Mira el detalle del evento en el diagrama y responde." }));
  });
  pintarFallos();
  const nodo = el("div", { class: "pagina-ancha" },
    cabecera("W01 · Observa", O.titulo, O.intro),
    bloque("turno", "Tu turno", "Ejecuta al agente desde tu terminal",
      el("div", { class: "rejilla-2" },
        el("div", null, el("p", null, el("strong", null, "Paso a paso"), " · se detiene antes de enviar la petición:"), comando(O.comando)),
        el("div", null, el("p", null, el("strong", null, "Sin pausas"), " · si Enter no funciona en tu terminal:"), comando(O.comando_continuo))),
      el("p", { class: "nota" }, rico(O.como))),
    prediccion("w01_catalogo", O.prediccion),
    zonaEstado,
    zonaAvisos,
    el("section", { class: "visualizacion", "aria-label": "Visualización de la corrida" },
      zonaFlujo,
      zonaControles,
      el("div", { class: "observar" },
        el("div", { class: "columna-linea" }, el("p", { class: "mini-titulo" }, "Eventos, en orden"), zonaLinea, zonaCorridas),
        zonaDetalle)),
    bloque("ejemplo", "Experimenta", "Provoca un fallo por capa",
      el("p", null, rico(O.fallos_intro), " ", enlaceConcepto("fallos")),
      el("p", { class: "nota" }, "Si Enter no funciona en tu terminal, agrega ", el("code", null, "--continuo"), " al final del comando."),
      el("ol", { class: "fallos" }, tarjetasFallo)),
    pieNavegacion([RUTA_DE_RETO["1.3"], "W01.3 · " + estado.mapa.retos["1.3"].titulo], ["#/w01/cierre", "Cierre de W01"]));
  estado.cursor = -1;
  estado.seguir = true;
  refrescarCorrida(true);
  return {
    titulo: O.titulo,
    nodo,
    alConectar: () => refrescarCorrida(true),
    refrescar: () => refrescarCorrida(false),
    tecla: (evento) => {
      if (evento.key === "ArrowLeft") { irA(estado.cursor - 1); return true; }
      if (evento.key === "ArrowRight") { irA(estado.cursor + 1); return true; }
      return false;
    },
  };
}
