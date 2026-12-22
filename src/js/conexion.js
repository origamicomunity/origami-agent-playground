// Conexión con el servidor local de cada alumna (http://127.0.0.1:PUERTO): solo lectura, otro origen, CORS
// explícito y token (D-107). Si no responde, la página muestra lo último que leyó, marcado como tal.

import { el, poner } from "./dom.js";
import { conexion, estado, guardarPrefs, leerPrefs } from "./estado.js";
import { pintarNavegacion, pintarProgresoGlobal } from "./lateral.js";

export const RE_CONECTAR = /^#conectar=(\d{4,5})-([0-9a-f]{32})$/;

// El servidor imprime un enlace a esta página con #conectar=PUERTO-CÓDIGO. El código se guarda en este navegador:
// si reinicias el servidor, la página se reconecta sola; en otra ventana privada o en otro navegador hay que conectarla.
export function tomarConexionDeHash() {
  const m = location.hash.match(RE_CONECTAR);
  if (!m) return false;
  guardarPrefs({ conexion: { puerto: Number(m[1]), token: m[2] } });
  history.replaceState(null, "", location.pathname + "#/preparar/7");
  return true;
}

export function leerCodigo(texto) {
  const m = String(texto || "").trim().match(/(?:#conectar=)?(\d{4,5})-([0-9a-f]{32})$/);
  return m && Number(m[1]) >= 1024 && Number(m[1]) <= 65535 ? { puerto: Number(m[1]), token: m[2] } : null;
}

function datosConexion() {
  const c = leerPrefs().conexion;
  return c && Number.isInteger(c.puerto) && /^[0-9a-f]{32}$/.test(c.token || "") ? c : null;
}

export function puertoActual() {
  const c = datosConexion();
  return c ? c.puerto : (estado.config ? estado.config.puerto_predeterminado : 8765);
}

function errorDeConexion(tipo, mensaje, status) {
  const error = new Error(mensaje);
  error.tipo = tipo;
  error.status = status;
  return error;
}

function pedir(ruta, conToken) {
  return pedirLocal(puertoActual(), ruta, conToken, datosConexion());
}

const TIEMPO_MAXIMO_MS = 5000;

// Toda lectura al servidor local vence a los 5 s. Si quien llama pasa su propia señal, vale la primera que se dispare.
function conTiempoMaximo(signal) {
  const limite = AbortSignal.timeout(TIEMPO_MAXIMO_MS);
  if (!signal) return limite;
  return typeof AbortSignal.any === "function" ? AbortSignal.any([signal, limite]) : signal;
}

export async function pedirLocal(puerto, ruta, conToken, c, signal) {
  if (!Number.isInteger(puerto) || puerto < 1024 || puerto > 65535) throw errorDeConexion("puerto", "Puerto inválido.");
  const opciones = { cache: "no-store", credentials: "omit", mode: "cors", headers: {}, signal: conTiempoMaximo(signal) };
  if (conToken) {
    if (!c) throw errorDeConexion("sin_codigo", "Falta el código de conexión.");
    opciones.headers["X-Origami-Token"] = c.token;
  }
  let respuesta;
  try {
    respuesta = await fetch("http://127.0.0.1:" + puerto + ruta, opciones);
  } catch {
    throw errorDeConexion("red", "No hay respuesta del servidor local.");
  }
  let datos = null;
  try { datos = await respuesta.json(); } catch { datos = null; }
  if (!respuesta.ok) throw errorDeConexion(respuesta.status === 401 ? "token" : "http", (datos && datos.error) || "HTTP " + respuesta.status, respuesta.status);
  return datos;
}

// Las páginas leen con api(): si no hay conexión, falla enseguida sin hacer peticiones.
export async function api(ruta) {
  if (conexion.fase !== "conectado") throw errorDeConexion("sin_conexion", "Sin conexión con el servidor local.");
  try {
    return await pedir(ruta, true);
  } catch (e) {
    if (e.tipo === "red" || e.tipo === "token") {
      cambiarFase(e.tipo === "token" ? "error" : "sin_conexion", e.tipo === "token" ? "token" : "perdida");
    }
    throw e;
  }
}

async function permisoRedLocal() {
  // Chrome 145+ y Firefox 150+ piden permiso para que una página publicada lea 127.0.0.1 («loopback-network»).
  // Solo se consulta ese nombre: el nombre antiguo puede romper versiones viejas de Chrome.
  if (!navigator.permissions || !navigator.permissions.query) return null;
  try {
    return (await navigator.permissions.query({ name: "loopback-network" })).state;
  } catch {
    return null;
  }
}

function paginaLocal() {
  return ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
}

// Safari (WebKit) bloquea como «contenido mixto» que una página HTTPS lea http://127.0.0.1 (WebKit bug 171934).
export function esSafari() {
  const ua = navigator.userAgent || "";
  return /Safari\//.test(ua) && !/(Chrome|Chromium|CriOS|Edg|OPR|Firefox|FxiOS)\//.test(ua);
}

export function cambiarFase(fase, motivo = "") {
  const cambio = fase !== conexion.fase || motivo !== conexion.motivo;
  conexion.fase = fase;
  conexion.motivo = motivo;
  if (cambio) {
    pintarConexion();
    if (estado.leccion && estado.mapa) { pintarNavegacion(); pintarProgresoGlobal(); }
    if (estado.pagina && estado.pagina.alConectar) estado.pagina.alConectar();
  }
  return cambio;
}

// Una revisión completa: ¿hay un servidor ORIGAMI en el puerto? ¿Es compatible? ¿El código coincide?
export async function revisarConexion() {
  conexion.revisada = Date.now();
  conexion.puerto = puertoActual();
  let salud;
  try {
    salud = await pedir("/api/salud", false);
  } catch (e) {
    if (esSafari() && location.protocol === "https:") return cambiarFase("error", "safari");
    // El permiso de red local solo cuenta si esta página está publicada (si también corre en tu computadora, no aplica).
    // Un fetch rechazado no dice si fue el permiso o un servidor apagado: el texto menciona las dos cosas.
    conexion.permiso = paginaLocal() ? null : await permisoRedLocal();
    return cambiarFase("sin_conexion", conexion.permiso === "denied" ? "permiso" : "");
  }
  if (!salud || salud.origami !== "servidor-local") return cambiarFase("error", "otro_programa");
  if (salud.api !== estado.config.api_compatible) return cambiarFase("error", "version");
  if (!datosConexion()) return cambiarFase("falta_codigo");
  try {
    const servidor = await pedir("/api/servidor", true);
    estado.facilitacion = Boolean(servidor.facilitacion);
    const [mapa, corridas] = await Promise.all([pedir("/api/curso/retos", true), pedir("/api/curso/corridas", true)]);
    estado.mapa = mapa;
    estado.corridas = corridas.corridas || [];
    conexion.ultimoContacto = Date.now();
    return cambiarFase("conectado");
  } catch (e) {
    return cambiarFase(e.tipo === "token" ? "error" : "sin_conexion", e.tipo === "token" ? "token" : "");
  }
}

export const FASES = {
  conectando: ["espera", "Conectando…"],
  sin_conexion: ["mal", "Sin conexión"],
  falta_codigo: ["espera", "Servidor encontrado · falta conectarlo"],
  conectado: ["ok", "Servidor disponible"],
  error: ["mal", "Error de conexión"],
};

export function textoConexion() {
  const puerto = conexion.puerto || puertoActual();
  const motivos = {
    permiso: "No encuentro tu servidor local en 127.0.0.1:" + puerto + ". Revisa que esté abierto (paso 6). Además, tu navegador tiene " +
      "bloqueado el acceso de esta página a tu red local: permítelo en el candado de la barra de direcciones y recarga.",
    safari: "Safari no deja que una página publicada lea tu servidor local. Usa Chrome, Edge o Firefox para el taller.",
    token: "El servidor respondió, pero el código de conexión no coincide. Usa el enlace que imprimió la última vez que lo iniciaste.",
    version: "Tu copia del repositorio es de otra versión que esta página. Actualízala (git pull) o pide la versión correcta a quien facilita.",
    otro_programa: "En el puerto " + puerto + " responde otro programa, no el servidor de ORIGAMI.",
    perdida: "Se perdió la conexión: ¿cerraste el servidor? Vuelve a iniciarlo y esta página se reconecta sola.",
  };
  if (conexion.fase === "conectado") return "Conectada a tu servidor local en 127.0.0.1:" + puerto + ". Lo que hagas en tu terminal aparece aquí solo.";
  if (conexion.fase === "falta_codigo") return "Hay un servidor de ORIGAMI en 127.0.0.1:" + puerto + ". Abre el enlace que imprimió o pega el código de conexión.";
  if (conexion.fase === "conectando") return "Buscando tu servidor local en 127.0.0.1:" + puerto + "…";
  if (motivos[conexion.motivo]) return motivos[conexion.motivo];
  return "No encuentro tu servidor local en 127.0.0.1:" + puerto + ". Inícialo en tu terminal (paso 6) y deja esa terminal abierta.";
}

export function pintarConexion() {
  const zona = document.getElementById("estado-conexion");
  if (!zona) return;
  const [tipo, texto] = FASES[conexion.fase];
  zona.className = "estado-conexion " + tipo;
  zona.title = textoConexion();
  poner(zona, el("span", { class: "punto-conexion", "aria-hidden": "true" }), el("span", null, texto));
  const aviso = document.getElementById("error-conexion");
  const enPreparar = location.hash.startsWith("#/preparar");
  // En la portada todavía no hay nada que conectar: el aviso aparece al entrar al curso.
  const enPortada = document.body.classList.contains("en-portada");
  if (conexion.fase === "conectado" || conexion.fase === "conectando" || enPreparar || enPortada) {
    aviso.hidden = true;
  } else {
    poner(aviso, texto + ". ", textoConexion(), " ", el("a", { href: "#/preparar/7" }, "Ver la conexión"));
    aviso.hidden = false;
  }
}

export function mostrarError(error) {
  if (error && (error.tipo === "sin_conexion" || error.tipo === "red" || error.tipo === "token")) return; // Ya lo muestra el estado de conexión.
  const zona = document.getElementById("error-conexion");
  zona.textContent = "El servidor local respondió: " + ((error && error.message) || "error desconocido");
  zona.hidden = false;
}

export function ocultarError() {
  if (conexion.fase === "conectado") document.getElementById("error-conexion").hidden = true;
}

// Copia del último progreso que leyó del servidor: solo para mostrar algo sin conexión, siempre rotulado.
export function guardarCache(progreso) {
  const retos = {};
  for (const [clave, r] of Object.entries(progreso.retos || {})) retos[clave] = { estado: r.estado || "sin_empezar", intentos: r.intentos || 0 };
  guardarPrefs({ cache: { secuencia: progreso.secuencia || 0, leido: new Date().toISOString(), retos,
    entorno: progreso.entorno ? { ok: Boolean(progreso.entorno.ok), fecha: progreso.entorno.fecha } : null } });
}

export function progresoDeCache() {
  const cache = leerPrefs().cache;
  if (!cache || typeof cache !== "object") return null;
  return { retos: cache.retos || {}, entorno: cache.entorno || null, secuencia: cache.secuencia || 0, desde_cache: cache.leido };
}
