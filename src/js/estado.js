// El estado compartido de la página y lo que guarda este navegador (localStorage): navegación, preferencias y
// la conexión, nunca aprobaciones (D-108). También el sistema operativo elegido, que cambia los comandos.

const CLAVE_ESTADO = "origami-v1";  // Lo único que esta página guarda en este navegador (localStorage).

export const estado = {
  config: null,
  cursos: null,
  leccion: null,
  mapa: null,
  progreso: null,
  firmaProgreso: "",
  facilitacion: false,
  pagina: null,
  corrida: { run: null, meta: null, eventos: [] },
  cursor: -1,
  seguir: true,
  corridaElegida: null,
  corridas: [],
};

// Conexión con el servidor local: sin_conexion · conectando · falta_codigo · conectado · error (D-107).
export const conexion = { fase: "conectando", motivo: "", puerto: null, revisada: null, ultimoContacto: null, permiso: null };

// --- Lo que guarda este navegador (localStorage): navegación, preferencias y la conexión, nunca aprobaciones -------
// iniciado: cuándo entraste a W01 · ultima_ruta y ultima_titulo: la última pantalla de un curso · rutas: Con huecos / Desde cero por microdesafío ·
// pistas, soluciones, predicciones, conceptos: lo que abriste y leíste · sistema: preferencia de interfaz ·
// conexion: puerto y código del servidor local · cache: copia del último progreso que leyó del servidor (solo para
// mostrarlo sin conexión, rotulado como tal; con conexión manda siempre el servidor).
function basePrefs() {
  return { version: 1, iniciado: null, ultima_ruta: null, ultima_titulo: null, rutas: {}, pistas: {}, soluciones: {}, predicciones: {}, conceptos: {},
    python: {}, explicaciones: {}, actividades: {}, sistema: null, conexion: null, cache: null };
}

export function leerPrefs() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_ESTADO) || "{}");
    return guardado && typeof guardado === "object" && guardado.version === 1 ? { ...basePrefs(), ...guardado } : basePrefs();
  } catch {
    return basePrefs();
  }
}

export function guardarPrefs(cambio) {
  const prefs = { ...leerPrefs(), ...cambio };
  try { localStorage.setItem(CLAVE_ESTADO, JSON.stringify(prefs)); } catch { /* sin almacenamiento: no pasa nada */ }
  return prefs;
}

export function reiniciarRecorrido() {
  try { localStorage.removeItem(CLAVE_ESTADO); } catch { /* nada que borrar */ }
  location.hash = "#/preparar";
  location.reload();
}

// --- Sistema operativo: los comandos cambian (python3 en macOS y Linux, py -3 en Windows) ---------------------------
function detectarSistema() {
  const texto = ((navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || navigator.userAgent || "").toLowerCase();
  if (texto.includes("win")) return "windows";
  if (texto.includes("linux") || texto.includes("x11")) return "linux";
  return "mac";
}

export function sistema() {
  return leerPrefs().sistema || detectarSistema();
}

function pythonDe(so = sistema()) {
  return so === "windows" ? "py -3" : "python3";
}

// Los textos de la lección escriben `python comprobar.py …`: en pantalla se muestra el comando de tu sistema.
export function adaptar(texto) {
  const C = estado.config || {};
  return String(texto)
    .replace(/\{python\}/g, pythonDe())
    .replace(/^python (?=\S)/, pythonDe() + " ")
    .replace(/\{repo_url\}/g, C.repo_url || "(dirección del repositorio sin configurar)")
    .replace(/\{repo_nombre\}/g, C.repo_nombre || "origami-agent-workshop");
}
