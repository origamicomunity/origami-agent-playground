// Lo que dijo tu terminal: el resultado de cada comprobación, con las fallas agrupadas por causa, y el código
// actual de tu región. Lo usan el microdesafío, el cierre y Observa al agente.

import { bloqueCodigo } from "./codigo.js";
import { FASES } from "./conexion.js";
import { el, hora, plural, poner } from "./dom.js";
import { conexion, estado } from "./estado.js";
import { enlaceConcepto, ESTADOS, guardadoDe, nombreReto } from "./progreso.js";

function filaFallo(fila) {
  const concepto = fila.concepto ? enlaceConcepto(fila.concepto, "Repasa: ") : null;
  return el("li", { class: "fallo" },
    el("p", { class: "fallo-titulo" }, el("span", { class: "marca-mal", "aria-label": "falla" }, "✗"),
      el("span", null, el("span", { class: "fallo-etiqueta" }, "Se esperaba"), fila.que)),
    el("dl", { class: "fallo-detalle" },
      el("dt", null, "Ocurrió"), el("dd", null, fila.explicacion || "La prueba no pasó."),
      fila.donde ? [el("dt", null, "Dónde"), el("dd", null, fila.donde.archivo + ", línea " + fila.donde.linea + ", en " + fila.donde.funcion + "(): ",
        el("code", null, fila.donde.codigo || ""))] : null,
      fila.subcasos && fila.subcasos.length ? [el("dt", null, "Casos"), el("dd", null, fila.subcasos.join(", "))] : null,
      fila.si_falla ? [el("dt", null, "Prueba esto"), el("dd", null, fila.si_falla)] : null),
    concepto ? el("p", { class: "fallo-concepto" }, concepto) : null);
}

// Varias comprobaciones pueden fallar por la misma causa (por ejemplo, un nombre que no existe): se muestra una vez (D-121).
function gruposDeFallas(malas) {
  const grupos = [];
  for (const f of malas) {
    const clave = (f.explicacion || "") + "|" + (f.donde ? f.donde.archivo + ":" + f.donde.linea : "");
    const grupo = grupos.find((g) => g.clave === clave);
    if (grupo) grupo.filas.push(f);
    else grupos.push({ clave, filas: [f] });
  }
  return grupos;
}

function filaCausa(grupo, i, total) {
  const f = grupo.filas[0];
  if (grupo.filas.length === 1 && total === 1) return filaFallo(f);
  const concepto = f.concepto ? enlaceConcepto(f.concepto, "Repasa: ") : null;
  return el("li", { class: "fallo" },
    el("p", { class: "fallo-titulo" }, el("span", { class: "marca-mal", "aria-label": "falla" }, "✗"),
      el("span", null, el("span", { class: "fallo-etiqueta" }, total > 1 ? "Causa " + (i + 1) + " de " + total : "Una causa"),
        grupo.filas.length > 1 ? "Hace fallar " + grupo.filas.length + " comprobaciones:" : f.que)),
    grupo.filas.length > 1 ? el("ul", { class: "afectadas" }, grupo.filas.map((x) => el("li", null, x.que))) : null,
    el("dl", { class: "fallo-detalle" },
      el("dt", null, "Ocurrió"), el("dd", null, f.explicacion || "La prueba no pasó."),
      f.donde ? [el("dt", null, "Dónde"), el("dd", null, f.donde.archivo + ", línea " + f.donde.linea + ", en " + f.donde.funcion + "(): ",
        el("code", null, f.donde.codigo || ""))] : null,
      f.si_falla ? [el("dt", null, "Prueba esto"), el("dd", null, f.si_falla)] : null),
    concepto ? el("p", { class: "fallo-concepto" }, concepto) : null);
}

// Qué cambió desde la comprobación anterior de este microdesafío (lo calcula la terminal, no esta página).
function cambioDesdeAntes(ultimo) {
  const antes = ultimo.antes;
  if (!antes || antes.total == null) return null;
  const c = ultimo.cambios || {};
  if (antes.pasan === ultimo.pasan && !(c.ahora_pasan || []).length && !(c.dejaron || []).length) return null; // Nada cambió.
  return el("div", { class: "cambio" },
    el("p", null, el("strong", null, "Desde tu comprobación anterior: "), antes.pasan + " de " + antes.total + " → " + (ultimo.pasan ?? 0) + " de " + (ultimo.total ?? 0) + "."),
    lista("cambio-bien", "✓ Ahora pasa", c.ahora_pasan), lista("cambio-mal", "✗ Dejó de pasar", c.dejaron));
  // Hasta dos se nombran; más, solo se cuentan (la lista completa está en las comprobaciones).
  function lista(clase, titulo, cuales) {
    if (!(cuales || []).length) return null;
    return el("p", { class: clase }, titulo + ": " + (cuales.length > 2 ? cuales.length + " comprobaciones" : cuales.join(" · ")));
  }
}

export function sinConexionPanel(que) {
  return [el("p", { class: "veredicto espera" }, FASES[conexion.fase][1]),
    el("p", { class: "panel-texto" }, "Para ver " + que + ", esta página necesita tu servidor local. ", el("a", { href: "#/preparar/7" }, "Ver la conexión →"))];
}

export function pintarResultado(zona, clave) {
  const guardado = guardadoDe(clave);
  const ultimo = guardado.ultimo;
  const region = guardado.region || {};
  const partes = [];
  if (conexion.fase !== "conectado") {
    partes.push(...sinConexionPanel("lo que dijo tu terminal"));
    if (guardado.estado) partes.push(el("p", { class: "panel-pie" }, "Último estado conocido: " + (ESTADOS[guardado.estado] || guardado.estado) + "."));
    poner(zona, ...partes);
    return;
  }
  const actividad = estado.progreso && estado.progreso.actividad;
  if (actividad && actividad.orden === "comprobar" && actividad.estado === "en_curso" && [clave, clave.split(".")[0]].includes(actividad.objetivo)) {
    partes.push(el("p", { class: "veredicto espera" }, el("span", { class: "pulso", "aria-hidden": "true" }), "Tu terminal está comprobando " + nombreReto(clave) + "…"));
    partes.push(el("p", { class: "panel-texto" }, "Las pruebas se ejecutan en tu computadora. El resultado aparece aquí en cuanto terminen."));
    poner(zona, ...partes);
    return;
  }
  if (!ultimo) {
    partes.push(el("p", { class: "veredicto espera" }, el("span", { class: "pulso", "aria-hidden": "true" }), "Esperando tu terminal"));
    partes.push(el("p", { class: "panel-texto" }, region.estado === "sin_empezar" || !region.estado
      ? "Tu región todavía tiene raise NotImplementedError. Escribe tu código en el editor, guarda y ejecuta el comando."
      : "Ya escribiste en tu región. Ejecuta el comando: el resultado aparece aquí solo."));
    poner(zona, ...partes);
    return;
  }
  if (region.cambio_sin_comprobar) {
    partes.push(el("p", { class: "aviso-panel" }, "↻ Cambiaste tu región después de esta comprobación. Vuelve a ejecutar el comando para ver el resultado nuevo."));
  }
  if (ultimo.sintaxis) {
    const s = ultimo.sintaxis;
    partes.push(el("p", { class: "veredicto mal" }, "✗ " + s.archivo + " todavía no es Python válido"));
    partes.push(el("dl", { class: "fallo-detalle" },
      el("dt", null, "Dónde"), el("dd", null, "Línea " + s.linea + ": ", el("code", null, s.codigo || "")),
      el("dt", null, "Python dice"), el("dd", null, s.mensaje),
      el("dt", null, "Prueba esto"), el("dd", null, "Revisa paréntesis, comillas, dos puntos y sangría en esa línea y la anterior.")));
  } else if (ultimo.sin_marcas) {
    partes.push(el("p", { class: "veredicto mal" }, "✗ No encuentro tu región"));
    partes.push(el("p", { class: "panel-texto" }, "Las marcas # >>> TODO W01 y # <<< TODO W01 ubican tu parte: no las borres."));
  } else {
    const evidencia = ultimo.evidencia || [];
    const buenas = evidencia.filter((f) => f.ok);
    const malas = evidencia.filter((f) => !f.ok);
    const contexto = ultimo.contexto || [];
    const contextoMal = contexto.filter((f) => !f.ok);
    partes.push(el("p", { class: "veredicto " + (ultimo.ok ? "ok" : "mal") }, ultimo.ok
      ? "✓ " + nombreReto(clave) + " superado"
      : malas.length === 0 && contextoMal.length
        ? "✗ Tu parte pasa, pero se rompió algo que ya funcionaba"
        : "✗ Todavía no: " + buenas.length + " de " + evidencia.length + " comprobaciones pasan"));
    partes.push(el("div", { class: "medidor", "aria-hidden": "true" },
      evidencia.map((f) => el("span", { class: f.ok ? "ok" : "mal" }))));
    partes.push(cambioDesdeAntes(ultimo));
    if (malas.length) {
      const grupos = gruposDeFallas(malas);
      partes.push(el("p", { class: "titulo-grupo" }, grupos.length === 1
        ? "Lo que falta corregir · " + (malas.length === 1 ? "1 comprobación" : "una causa, " + malas.length + " comprobaciones")
        : "Lo que falta corregir · " + grupos.length + " causas · empieza por la 1"));
      partes.push(el("ul", { class: "lista-fallos" }, grupos.map((g, i) => filaCausa(g, i, grupos.length))));
    }
    if (buenas.length) {
      const lista = el("ul", { class: "resultado-lista" }, buenas.map((f) => el("li", { class: "ok" },
        el("span", { class: "marca-ok", "aria-label": "pasa" }, "✓"), el("span", null, f.que))));
      partes.push(malas.length > 0 && buenas.length > 2
        ? el("details", { class: "funciona" }, el("summary", null, "Lo que ya funciona · " + buenas.length), lista)
        : [el("p", { class: "titulo-grupo" }, "Lo que ya funciona · " + buenas.length), lista]);
    }
    if (contexto.length) {
      partes.push(el("p", { class: "titulo-grupo" }, "Código preparado · no debe romperse"));
      partes.push(el("ul", { class: "resultado-lista" }, contexto.map((f) => f.ok
        ? el("li", { class: "ok" }, el("span", { class: "marca-ok", "aria-label": "pasa" }, "✓"), el("span", null, f.que))
        : filaFallo(f))));
    }
    if (!ultimo.ok && ultimo.nuevo_intento === false && !region.cambio_sin_comprobar) {
      partes.push(el("p", { class: "panel-pie" }, "Era el mismo código que tu intento anterior: no contó como intento nuevo."));
    }
  }
  const intentos = guardado.intentos || 0;
  partes.push(el("p", { class: "panel-pie" }, "Comprobado a las " + hora(ultimo.fecha) + " · " + plural(intentos, "intento", "intentos")));
  poner(zona, ...partes);
}

export function pintarVisor(zona, datos, clave) {
  if (!datos) {
    poner(zona, el("p", { class: "nota" }, "Cargando tu código…"));
    return;
  }
  const guardado = guardadoDe(clave);
  const ultimo = guardado.ultimo || {};
  const region = datos.region;
  const pendiente = datos.estado_region === "sin_empezar";
  const fallos = new Set();
  if (ultimo.evidencia && !(guardado.region || {}).cambio_sin_comprobar) {
    for (const fila of ultimo.evidencia) {
      if (!fila.ok && fila.donde && fila.donde.archivo === datos.archivo) fallos.add(fila.donde.linea);
    }
  }
  if (datos.error_sintaxis) fallos.add(datos.error_sintaxis.linea);
  const claseDe = (n) => {
    const clases = [];
    if (region && n >= region.inicio && n <= region.fin) {
      clases.push("region");
      if (pendiente) clases.push("pendiente");
      if (n === region.inicio || n === region.fin) clases.push("marca");
    }
    if (fallos.has(n)) clases.push("error-linea");
    return clases.join(" ");
  };
  const estadoTexto = {
    sin_empezar: "tu región todavía no tiene código",
    modificada: "ya escribiste en tu región",
    sin_marcas: "no encuentro las marcas de tu región",
  }[datos.estado_region] || "";
  poner(zona,
    el("p", { class: "codigo-cabecera" },
      el("span", null, el("strong", null, datos.archivo), " · " + datos.funcion + "() · líneas " + datos.inicio + "–" + datos.fin),
      el("span", { class: "estado-region estado-" + datos.estado_region }, estadoTexto)),
    datos.error_sintaxis ? el("p", { class: "aviso aviso-error" }, "Tu archivo tiene un error de sintaxis en la línea " +
      datos.error_sintaxis.linea + ": " + datos.error_sintaxis.mensaje + ".") : null,
    bloqueCodigo(datos.lineas, { inicio: datos.inicio, claseDe, etiqueta: "Tu código actual en " + datos.archivo }),
    el("p", { class: "nota" }, "Solo lectura: se actualiza cuando guardas el archivo en tu editor. ",
      region ? "Tu región: líneas " + region.inicio + " a " + region.fin + "." : "",
      fallos.size ? " En rojo, la línea donde falló la última comprobación." : ""));
}
