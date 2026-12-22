import { unidadPrint } from "./paginas/unidad-print.js";
import { unidadPruebas } from "./paginas/unidad-pruebas.js";
import { unidadMigracion } from "./paginas/unidad-migracion.js";
import { unidadSQLite } from "./paginas/unidad-sqlite.js";
import { unidadRepositorio } from "./paginas/unidad-repositorio.js";
import { unidadJSON } from "./paginas/unidad-json.js";
import { unidadArchivos } from "./paginas/unidad-archivos.js";
import { estructuras } from "./paginas/unidad-registros.js";
import { unidadIntegracion } from "./paginas/unidad-integracion.js";
import { unidadRelaciones } from "./paginas/unidad-relaciones.js";
import { unidadBusqueda } from "./paginas/unidad-busqueda.js";
import { unidadAgenda } from "./paginas/unidad-agenda.js";
import { unidadColecciones } from "./paginas/unidad-colecciones.js";
import { unidadEntregaDatos } from "./paginas/unidad-entrega-datos.js";
import { unidadConsultas } from "./paginas/unidad-consultas.js";
import { unidadDocumentos } from "./paginas/unidad-documentos.js";
import { unidadLotes } from "./paginas/unidad-lotes.js";
import { unidadNormalizacion } from "./paginas/unidad-normalizacion.js";
import { unidadFuentes } from "./paginas/unidad-fuentes.js";
import { avanceDatos, enlacePF } from "./puente.js";
// Rutas de la plataforma, navegación entre páginas, lectura periódica del progreso (polling) y arranque.

import { paginaConexion } from "./paginas/recorrido-foundations.js";
import { secuencias } from "./paginas/pasos-foundations.js";
import { foundations, progresoFoundations } from "./paginas/foundations.js";
import { api, cambiarFase, guardarCache, mostrarError, ocultarError, pintarConexion, progresoDeCache, RE_CONECTAR, revisarConexion, tomarConexionDeHash } from "./conexion.js";
import { el } from "./dom.js";
import { conexion, estado, guardarPrefs, leerPrefs } from "./estado.js";
import { pintarNavegacion, pintarProgresoGlobal } from "./lateral.js";
import { conceptos, partesPython } from "./progreso.js";
import { paginaCierre } from "./paginas/cierre.js";
import { paginaConcepto } from "./paginas/concepto.js";
import { paginaIntro } from "./paginas/intro.js";
import { paginaMapa } from "./paginas/mapa.js";
import { paginaObservar } from "./paginas/observar.js";
import { paginaCurso, paginaPortada } from "./paginas/portada.js";
import { paginaPreparar, paginaPrepararInicio } from "./paginas/preparar.js";
import { paginaPython, paginaPythonInicio } from "./paginas/python.js";
import { paginaReto } from "./paginas/reto.js";
import { activarTransiciones } from "./revelar.js";

const INTERVALO_MS = 1500;          // Con el servidor conectado: cada cuánto se lee el progreso.
const INTERVALO_BUSQUEDA_MS = 3000; // Sin conexión: cada cuánto se busca el servidor.

export function paginaDe(hash) {
  const ds=hash.match(/^#\/(estructuras|persistencia|procesamiento)\/(0[1-6])\/(teoria|practica|repaso)(?:\/(\d{1,2}))?$/);
  if(ds){
    const g=["teoria","practica","repaso"].indexOf(ds[3]),k=Number(ds[4]||0);
    const u=Number(ds[2]);
    const tema=ds[1]==="procesamiento"?[unidadFuentes,unidadNormalizacion,unidadLotes,unidadDocumentos,unidadConsultas,unidadEntregaDatos][u-1]:ds[1]==="persistencia"?[unidadArchivos,unidadJSON,unidadRepositorio,unidadSQLite,unidadMigracion,unidadPruebas][u-1]:[estructuras,unidadColecciones,unidadAgenda,unidadBusqueda,unidadRelaciones,unidadIntegracion][u-1];
    if(tema && k<=[10,13,10][g])return ()=>unidadPrint(g,k,u,tema);
  }
  const conectarPF=estado.config?.aulaWeb && hash.match(/^#\/foundations\/0([0-6])\/paso\/0$/);
  if(conectarPF)return ()=>paginaConexion(Number(conectarPF[1]));
  const ejercicio=estado.config?.aulaWeb && hash.match(/^#\/foundations\/0([1-6])\/paso\/([1-5])$/);
  if(ejercicio){
    const u=Number(ejercicio[1]),paso=secuencias[u][Number(ejercicio[2])-1];
    if(paso)return ()=>foundations(u,1,paso.k,true);
  }
  const seccion=hash.match(/^#\/foundations\/(0[1-9]|1[0-2])\/(teoria|practica|repaso)(?:\/(\d{1,2}))?$/);
  if(seccion){
    const grupo=["teoria","practica","repaso"].indexOf(seccion[2]);
    const paso=Number(seccion[3]||0);
    if(paso<=[10,13,10][grupo])return ()=>foundations(Number(seccion[1]),grupo,paso,true);
  }
  const detalle = hash.match(/^#\/foundations\/01\/2\/([1-8])$/);
  if (detalle) return () => foundations(1,1,Number(detalle[1]));
  const pf = hash.match(/^#\/foundations\/(0[0-9]|1[0-2])\/([1-6])$/);
  if (pf) return () => foundations(Number(pf[1]), Number(pf[2])-1);
  const fijas = {
    "#/": paginaPortada,
    "#/preparar": paginaPrepararInicio,
    "#/python": paginaPythonInicio,
    "#/w01": paginaIntro,
    "#/w01/mapa": () => paginaMapa(),
    "#/w01/1": () => paginaReto("1.1"),
    "#/w01/2": () => paginaReto("1.2"),
    "#/w01/3": () => paginaReto("1.3"),
    "#/w01/ver": paginaObservar,
    "#/w01/cierre": paginaCierre,
  };
  if (fijas[hash]) return fijas[hash];
  const paso = hash.match(/^#\/preparar\/([1-7])$/);
  if (paso && Number(paso[1]) <= estado.leccion.preparar.pasos.length) return () => paginaPreparar(Number(paso[1]));
  const m = hash.match(/^#\/w01\/aprende\/(\d)$/);
  if (m && Number(m[1]) >= 1 && Number(m[1]) <= conceptos().length) return () => paginaConcepto(Number(m[1]));
  const mp = hash.match(/^#\/w01\/mapa\/(1\.[1-3])$/);
  if (mp) return () => paginaMapa(mp[1]);
  const cu = hash.match(/^#\/cursos\/([a-z0-9-]+)$/);
  if (cu && estado.cursos.cursos.some((c) => c.id === cu[1])) return () => paginaCurso(cu[1]);
  const py = hash.match(/^#\/python\/(\d)$/);
  if (py && Number(py[1]) >= 1 && Number(py[1]) <= partesPython().length) return () => paginaPython(Number(py[1]));
  return null;
}

// Las transiciones de la página anterior (revelar.js) se sueltan al pintar otra.
let soltarTransiciones = () => {};
let presentarEjercicio;

export function navegar(primeraVez = false, conservarScroll = false) {
  if (!enlacePF() && RE_CONECTAR.test(location.hash)) {
    tomarConexionDeHash();
    cambiarFase("conectando");
    reintentarAhora();
  }
  if (location.hash === "#/prep") history.replaceState(null, "", location.pathname + "#/preparar"); // Dirección de la versión anterior.
  // Sin dirección (o una que no existe): la portada. Desde allí, «Continuar» lleva a la última pantalla del curso.
  if (!paginaDe(location.hash)) history.replaceState(null, "", location.pathname + "#/");
  const persistencia=location.hash.startsWith("#/persistencia/");
  const procesamiento=location.hash.startsWith("#/procesamiento/");
  const datos=procesamiento || persistencia || location.hash.startsWith("#/estructuras/");
  const unidad = datos || (estado.config?.aulaWeb && location.hash.startsWith("#/foundations/00/")) || /^#\/foundations\/(?:0[1-9]|1[0-2])\//.test(location.hash);
  document.body.classList.toggle("unidad-py", unidad);
  document.body.classList.toggle("curso-python", datos || location.hash.startsWith("#/foundations/") || location.hash === "#/cursos/python-foundations" || location.hash === "#/cursos/python-foundations-ii" || location.hash === "#/cursos/python-data-structures" || location.hash === "#/cursos/python-persistence" || location.hash === "#/cursos/python-data-processing");
  const enPortada = !unidad && location.hash.startsWith("#/foundations/") || location.hash === "#/" || location.hash.startsWith("#/cursos/");
  const taller = !enPortada && !unidad;
  document.body.classList.toggle("taller", taller);
  document.body.classList.toggle("aula", taller || unidad);
  const prefs = leerPrefs();
  const cambio = unidad || enPortada ? {} : { ultima_ruta: location.hash };
  if (location.hash.startsWith("#/w01") && !prefs.iniciado) cambio.iniciado = new Date().toISOString();
  const paso = location.hash.match(/^#\/preparar\/(\d)$/);
  if (paso) cambio.preparar = { ...(prefs.preparar || {}), [paso[1]]: true };
  guardarPrefs(cambio);
  estado.pagina?.soltar?.();
  const pagina = paginaDe(location.hash)();
  const enAula = presentarEjercicio && /^#\/foundations\/0[0-6]\//.test(location.hash);
  if (estado.config.aulaPrincipal) {
    document.getElementById("avance-piloto")?.remove();
    if (enAula && (pagina.paso || pagina.conexion)) document.querySelector(".barra-superior")
      .append(el("span",{id:"avance-piloto",class:"au-etiqueta","aria-live":"polite"}));
  }
  if (enAula) presentarEjercicio(pagina);
  else if (presentarEjercicio && document.body.classList.contains("vista-doble")) presentarEjercicio(null);
  const cursoPF=estado.cursos.cursos.find(c=>c.parte && c.rutas.some(r=>location.hash.startsWith(r+"/")));
  if(procesamiento) guardarPrefs({dpRuta:location.hash,dpTitulo:"Unidad "+location.hash.split("/")[2]+" · "+pagina.titulo});
  else if(persistencia) guardarPrefs({ppRuta:location.hash,ppTitulo:"Unidad "+location.hash.split("/")[2]+" · "+pagina.titulo});
  else if(datos) guardarPrefs({dsRuta:location.hash,dsTitulo:"Unidad "+location.hash.split("/")[2]+" · "+pagina.titulo});
  else if (cursoPF) {
    const ultimo={ruta:location.hash,titulo:pagina.titulo};
    const historial={...prefs.pfCursos};
    const previo=estado.cursos.cursos.find(c=>c.parte && c.rutas.some(r=>prefs.pfRuta?.startsWith(r+"/")));
    if(previo && !historial[previo.id]) historial[previo.id]={ruta:prefs.pfRuta,titulo:prefs.pfTitulo};
    guardarPrefs({pfCursos:{...historial,[cursoPF.id]:ultimo},pfRuta:ultimo.ruta,pfTitulo:ultimo.titulo});
  }
  else if (!enPortada) guardarPrefs({ ultima_titulo: pagina.titulo });
  estado.pagina = pagina;
  if(datos)queueMicrotask(avanceDatos);
  document.title = pagina.titulo + " · ORIGAMI";
  document.body.classList.toggle("en-portada", enPortada);
  document.getElementById("marca-sub").textContent = enPortada ? "Cursos" : "Agentes sin SDK";
  const principal = document.getElementById("contenido");
  const scroll = window.scrollY;
  principal.replaceChildren(pagina.nodo);
  soltarTransiciones();
  soltarTransiciones = enPortada ? activarTransiciones(pagina.nodo) : () => {};
  if (enAula) {
    document.getElementById("marca-sub").textContent = "Python Foundations I";
  } else if (unidad) {
    document.getElementById("marca-sub").textContent = procesamiento?"Python Data Processing":persistencia?"Python Persistence":datos?"Python Data Structures":cursoPF?.titulo || "Python Foundations";
    const lateral=document.getElementById("lateral");
    lateral.replaceChildren(pagina.indice);
    lateral.scrollTop=0;
    const activo=lateral.querySelector("details[open] [aria-current=page]");
    if(activo){
      const exceso=activo.getBoundingClientRect().bottom-lateral.getBoundingClientRect().bottom;
      if(exceso>0) lateral.scrollTop=exceso+16;
    }
  } else {
    pintarNavegacion();
    pintarConexion();
  }
  window.scrollTo(0, conservarScroll ? scroll : 0);
  // Si al navegar seguía un desplazamiento suave (p. ej., «Ver los cursos» y enseguida una tarjeta), Chrome deja la
  // página nueva unos píxeles más abajo de su principio: se corrige en el cuadro siguiente.
  if (!conservarScroll) requestAnimationFrame(() => { if (window.scrollY) window.scrollTo({ top: 0, behavior: "instant" }); });
  if (!primeraVez && !conservarScroll) principal.focus({ preventScroll: true });
}

function mapaDeLeccion() {
  const retos = {};
  for (const [clave, r] of Object.entries(estado.leccion.retos)) {
    retos[clave] = { etapa: "1", titulo: r.titulo, archivo: r.archivo, funcion: r.funcion, region: r.region, requiere: [], evidencia: [], contexto: [] };
  }
  return { etapas: { "1": { id: "W01", titulo: estado.leccion.etapa.titulo, retos: Object.keys(retos) } }, retos };
}

async function leerProgreso(forzar) {
  let progreso;
  try {
    progreso = await api("/api/curso/progreso");
  } catch (e) {
    mostrarError(e);
    return;
  }
  conexion.ultimoContacto = Date.now();
  ocultarError();
  const firma = JSON.stringify(progreso);
  const cambio = forzar || firma !== estado.firmaProgreso;
  estado.progreso = progreso;
  estado.firmaProgreso = firma;
  if (cambio) {
    guardarCache(progreso);
    pintarNavegacion();
    pintarProgresoGlobal();
  }
  if (estado.pagina && estado.pagina.refrescar) await estado.pagina.refrescar(cambio);
}

// Un ciclo de lectura (polling): con conexión lee el progreso; sin conexión busca el servidor.
async function ciclo() {
  clearTimeout(estado.temporizador);
  try {
    // El alumnado web no necesita conceder acceso a la red local para empezar.
    if(estado.config.aulaPrincipal && ["#/","#/cursos/python-foundations"].includes(location.hash)) {
      pintarProgresoGlobal();
    } else if(/^#\/(estructuras|persistencia|procesamiento)\//.test(location.hash))await avanceDatos();
    else if (location.hash.startsWith("#/foundations/")) {
      await progresoFoundations();
    } else if (conexion.fase !== "conectado") {
      await revisarConexion();
      if (conexion.fase === "conectado") await leerProgreso(true);
      else pintarProgresoGlobal();
    } else {
      await leerProgreso(false);
    }
  } catch (e) {
    mostrarError(e);
  }
  const oculto = document.hidden;
  const espera = conexion.fase === "conectado" ? (oculto ? 5000 : INTERVALO_MS) : (oculto ? 10000 : INTERVALO_BUSQUEDA_MS);
  estado.temporizador = setTimeout(ciclo, espera);
}

export function reintentarAhora() {
  clearTimeout(estado.temporizador);
  estado.temporizador = setTimeout(ciclo, 0);
}

export async function iniciar() {
  if(!enlacePF())tomarConexionDeHash();
  const principal = document.getElementById("contenido");
  try {
    const [config, leccion, cursos] = await Promise.all(["/config.json", "/leccion_w01.json", "/cursos.json"].map(async (ruta) => {
      const respuesta = await fetch(ruta, { cache: "no-store" });
      if (!respuesta.ok) throw new Error(ruta + ": HTTP " + respuesta.status);
      return respuesta.json();
    }));
    estado.config = config;
    if (config.aulaWeb) ({ presentarEjercicio } = await import("/vista.js"));
    estado.leccion = leccion;
    estado.cursos = cursos;
  } catch (e) {
    principal.replaceChildren(el("h1", null, "No pude abrir la lección"),
      el("p", null, "La plataforma no pudo cargar sus archivos (" + e.message + "). Recarga la página; si sigue igual, avisa a quien facilita."));
    return;
  }
  estado.mapa = mapaDeLeccion();
  estado.progreso = progresoDeCache();
  pintarProgresoGlobal();
  window.addEventListener("hashchange", () => navegar(false));
  if (estado.config.aulaPrincipal) window.addEventListener("pageshow", e => {
    if (e.persisted && /^#\/foundations\/0[0-6]\//.test(location.hash)) navegar(true);
  });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) reintentarAhora(); });
  document.addEventListener("keydown", (evento) => {
    const destino = evento.target;
    if (evento.altKey || evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
    if (destino && destino.closest && destino.closest("input, textarea, select, summary, [contenteditable], dialog")) return;
    if (estado.pagina && estado.pagina.tecla && estado.pagina.tecla(evento)) evento.preventDefault();
  });
  navegar(true);
  ciclo();
}
