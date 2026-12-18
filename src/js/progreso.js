// Estado de los microdesafíos, los conceptos, El Python de W01 y la preparación, según el servidor local
// (la aprobación sale siempre de ahí, D-108) y la navegación guardada en este navegador.

import { el, icono, rico } from "./dom.js";
import { conexion, estado, leerPrefs } from "./estado.js";

export const ESTADOS = {
  sin_empezar: "Sin empezar",
  en_curso: "En curso",
  superado: "Superado",
  al_dia_por_checkpoint: "Al día por checkpoint",
};

const RE_EXTRA = /^extra-([1-9])$/;

export function guardadoDe(clave) {
  const p = estado.progreso;
  if (!p) return {};
  const extra = RE_EXTRA.exec(clave);
  if (extra) return (p.extras && p.extras[extra[1]]) || {};
  return (p.retos && p.retos[clave]) || {};
}

export function estadoDe(clave) {
  return guardadoDe(clave).estado || "sin_empezar";
}

export function cumplido(clave) {
  return ["superado", "al_dia_por_checkpoint"].includes(estadoDe(clave));
}

export function nombreReto(clave) {
  const extra = RE_EXTRA.exec(clave);
  if (extra) return "Extra " + extra[1];
  const [etapa, n] = clave.split(".");
  return "W0" + etapa + "." + n;
}

export function insignia(clave) {
  const valor = estadoDe(clave);
  return el("span", { class: "insignia insignia-" + valor }, icono(valor), ESTADOS[valor]);
}

// El paso 7 de un microdesafío pide dos explicaciones: la decisión y el recorrido del dato. Quedan en este navegador.
export function explicacionCompleta(clave) {
  const e = leerPrefs().explicaciones || {};
  return [clave, clave + "_flujo"].every((k) => ((e[k] || {}).texto || "").trim());
}

export function retosW01() {
  return estado.mapa.etapas["1"].retos;
}

export const RUTA_DE_RETO = { "1.1": "#/w01/1", "1.2": "#/w01/2", "1.3": "#/w01/3" };

export function conceptos() {
  return estado.leccion.conceptos;
}

function indiceConcepto(id) {
  return conceptos().findIndex((c) => c.id === id);
}

function rutaConcepto(id) {
  return "#/w01/aprende/" + (indiceConcepto(id) + 1);
}

export function conceptoVisto(id) {
  return Boolean(leerPrefs().conceptos[id]);
}

export function enlaceConcepto(id, prefijo = "") {
  const i = indiceConcepto(id);
  if (i < 0) return null;
  return el("a", { class: "chip-concepto", href: rutaConcepto(id) }, icono("concepto"), prefijo + "Aprende " + (i + 1) + " · " + conceptos()[i].titulo);
}

// --- El Python de W01: las piezas de Python, antes del taller (D-116) ----------------------------------------
export function partesPython() {
  return estado.leccion.python || [];
}

export function rutaPython(n) {
  return "#/python/" + n;
}

export function sinMarcas(texto) {
  return String(texto).replace(/`/g, "");
}

// Una parte cuenta como vista si la abriste o si acertaste su «¿Ya lo sabes?».
export function pythonVisto(n) {
  const prefs = leerPrefs();
  const parte = partesPython()[n - 1];
  return Boolean(prefs.python[n]) || Boolean(parte && parte.sabes && prefs.predicciones["py" + n + "_sabes"] === parte.sabes.correcta);
}

export function chipPython(n, corto = false) {
  const parte = partesPython()[n - 1];
  if (!parte) return null;
  return el("a", { class: "chip-python" + (pythonVisto(n) ? " vista" : "") + (corto ? " chip-corto" : ""), href: rutaPython(n),
    title: corto ? "Python " + n + " · " + sinMarcas(parte.titulo) : null },
  pythonVisto(n) ? icono("visto") : null, corto ? "Python " + n : ["Python " + n + " · ", rico(parte.titulo)]);
}

export function corridasW01() {
  return estado.corridas.filter((c) => !c.etapa || c.etapa === "W01");
}

export function corridaNormalTerminada() {
  return corridasW01().some((c) => c.estado === "terminada" && (c.escenario || "normal") === "normal");
}

export function experimentoProbado() {
  return corridasW01().some((c) => c.escenario && c.escenario !== "normal" && !["en_curso", "en_pausa"].includes(c.estado));
}

export function entornoOk() {
  const en = estado.progreso && estado.progreso.entorno;
  return Boolean(en && en.ok);
}

// Preparado = servidor conectado y diagnóstico del entorno en verde, leído del servidor (no de la copia local).
export function preparado() {
  return conexion.fase === "conectado" && entornoOk() && !(estado.progreso && estado.progreso.desde_cache);
}

export function estadoPaso(n) {
  const visto = Boolean(leerPrefs().preparar && leerPrefs().preparar[n]);
  // Los pasos 5 a 7 se marcan hechos solo con evidencia (el diagnóstico o la conexión), no por haberlos leído.
  if (n === 5) return entornoOk() ? "superado" : (estado.progreso && estado.progreso.entorno) || visto ? "en_curso" : "prep";
  if (n === 6) return ["conectado", "falta_codigo"].includes(conexion.fase) ? "superado" : visto ? "en_curso" : "prep";
  if (n === 7) return conexion.fase === "conectado" ? "superado" : visto ? "en_curso" : "prep";
  return visto ? "superado" : "prep";
}
