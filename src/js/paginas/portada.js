// La portada (#/): lo primero que se ve, antes de cualquier curso. Y la página de cada curso (#/cursos/<id>).

import { bloqueCodigo, comando, resaltar } from "../codigo.js";
import { el, irA, marca, poner, rico } from "../dom.js";
import { adaptar, conexion, estado, leerPrefs } from "../estado.js";
import { paginaDe } from "../navegacion.js";
import { conceptos, cumplido, retosW01 } from "../progreso.js";
import { campoConstelaciones } from "../constelaciones.js";

// El catálogo sale de cursos.json: un curso nuevo es una entrada más. El avance que muestra es el mismo de la cabecera
// (lo que leyó de tu terminal, o el último estado conocido sin conexión); la portada no aprueba ni guarda nada.
function rutaDeCurso(curso, ruta) {
  return Boolean(ruta) && (curso.rutas || []).some((p) => ruta === p || ruta.startsWith(p + "/"));
}

function continuarCurso(curso) {
  const prefs = leerPrefs();
  if (curso.id === "python-foundations" && rutaDeCurso(curso, prefs.pfRuta) && paginaDe(prefs.pfRuta))
    return { ruta: prefs.pfRuta, titulo: prefs.pfTitulo };
  return rutaDeCurso(curso, prefs.ultima_ruta) && paginaDe(prefs.ultima_ruta) ? { ruta: prefs.ultima_ruta, titulo: prefs.ultima_titulo } : null;
}

function accesoCurso(curso, { conNombre = false, junto = null } = {}) {
  if (curso.estado !== "disponible") return el("p", { class: "nota" }, "Próximamente: todavía no está disponible.");
  const seguir = continuarCurso(curso);
  const nombre = conNombre ? " el " + curso.numero : "";
  return el("div", { class: "acceso-curso" },
    el("div", { class: "acceso-fila" },
      el("a", { class: "boton-principal", href: seguir ? seguir.ruta : curso.entrada },
        (seguir ? "Continuar" + (nombre || " donde quedaste") : "Empezar" + (nombre || " el curso")) + " →"),
      junto),
    seguir ? el("p", { class: "nota" }, seguir.titulo ? ["Te quedaste en «", seguir.titulo, "». "] : null,
      el("a", { href: curso.entrada }, "Ir al principio del curso")) : null);
}

function avanceCurso(curso) {
  if (curso.leccion !== "leccion_w01.json" || !estado.progreso) return null;
  const retos = retosW01();
  const hechos = retos.filter(cumplido).length;
  return el("p", { class: "avance-curso" },
    el("span", { class: "barra-progreso", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": String(retos.length),
      "aria-valuenow": String(hechos), "aria-label": "Microdesafíos de W01 superados" }, el("span", { class: "p" + hechos })),
    el("span", null, "W01: " + hechos + " de " + retos.length + " microdesafíos superados"),
    conexion.fase !== "conectado" ? el("span", { class: "progreso-viejo" }, " · último estado conocido") : null);
}

// Una línea de terminal con su tono: el título, lo pendiente (‖), lo superado (✓) y el resto en gris.
function lineasTerminal(comandoOriginal, salida) {
  const tono = (l, i) => (i === 0 ? "t-titulo" : /^‖/.test(l) ? "t-pendiente" : /^\s*✓/.test(l) ? "t-ok" : "t-tenue");
  return [el("span", null, el("span", { class: "t-prompt", "aria-hidden": "true" }, "$ "), adaptar(comandoOriginal)), "\n",
    salida.map((l, i) => [el("span", { class: tono(l, i) }, l), "\n"])];
}

// La ventana de la portada: el repositorio del curso como se ve en el editor. Todo es real y la prueba de punta a punta lo
// compara con el repositorio: los archivos de su raíz, las líneas de provider.py sin resolver (nunca la solución), el payload
// que arma construir_payload() cuando W01.1 está resuelto y lo que dice comprobar.py 1.1 antes de empezar.
function ventanaRepositorio(ide) {
  const [desde, hasta] = ide.region;
  const fin = ide.inicio + ide.codigo.length - 1;
  const pestanas = (...hijos) => el("div", { class: "ide-pestanas" }, ...hijos);
  return el("figure", { class: "ide", "aria-label": ide.titulo },
    el("div", { class: "ide-barra" },
      el("span", { class: "ide-ruta" }, ide.repo, el("span", { class: "ide-sep", "aria-hidden": "true" }, "/"), el("strong", null, ide.archivo)),
      el("span", { class: "ide-etiquetas" }, ide.etiquetas.map((t) => el("span", { class: "ide-etiqueta" }, t)))),
    el("div", { class: "ide-cuerpo" },
      el("div", { class: "ide-archivos" },
        el("p", { class: "ide-titulo" }, "Archivos"),
        el("ul", { "aria-label": "Archivos del repositorio" }, ide.archivos.map((a) => {
          const carpeta = a.endsWith("/");
          const marca = (ide.marcas || {})[a];
          return el("li", { class: (carpeta ? "carpeta" : "") + (a === ide.archivo ? " activo" : ""), "aria-current": a === ide.archivo ? "true" : null },
            el("span", { class: "ide-icono", "aria-hidden": "true" }, carpeta ? "▸" : ""),
            el("span", { class: "ide-nombre" }, carpeta ? a.slice(0, -1) : a),
            marca ? el("span", { class: "ide-insignia", title: ide.marcas_titulo, "aria-label": ide.marcas_titulo }, marca) : null);
        }))),
      el("div", { class: "ide-editor" },
        pestanas(el("span", { class: "ide-pestana" }, ide.archivo), el("span", null, "líneas " + ide.inicio + "–" + fin)),
        bloqueCodigo(ide.codigo, { inicio: ide.inicio, etiqueta: ide.archivo + ", líneas " + ide.inicio + " a " + fin + ", sin resolver",
          claseDe: (n) => (n >= desde && n <= hasta ? "region pendiente" + (n === desde || n === hasta ? " marca" : "") : "") })),
      el("div", { class: "ide-inspector" },
        pestanas(el("span", { class: "ide-pestana" }, ide.payload_titulo), el("span", null, "JSON")),
        el("p", { class: "ide-nota" }, ide.payload_nota),
        bloqueCodigo(JSON.stringify(ide.payload, null, 2).split("\n"), { numeros: false, etiqueta: "El payload que arma construir_payload()" })),
      el("div", { class: "ide-terminal" },
        pestanas(el("span", { class: "ide-pestana" }, "Terminal")),
        el("pre", { class: "ide-salida", tabindex: "0", "aria-label": "Lo que muestra tu terminal antes de empezar" }, lineasTerminal(ide.comando, ide.salida)))));
}

function rutaPaginaCurso(curso) { return "#/cursos/" + curso.id; }

function kicker(texto, ...extra) {
  return el("p", { class: "portada-kicker" }, el("span", { class: "portada-cuadro", "aria-hidden": "true" }), texto, ...extra);
}

function chipEstado(curso) {
  const disponible = curso.estado === "disponible";
  return el("span", { class: "estado-chip" + (disponible ? " ok" : "") }, disponible ? "Disponible" : "Próximamente");
}

function cabeceraSeccion(antetitulo, h2, lead) {
  return el("header", { class: "seccion-cabecera" },
    el("div", null, kicker(antetitulo), h2),
    lead ? el("p", { class: "seccion-lead" }, rico(lead)) : null);
}

function navPortada(...items) { poner(document.getElementById("nav-portada"), ...items); }

function piePortada() {
  const P = estado.cursos.portada;
  return el("footer", { class: "portada-pie" }, el("span", null, "ORIGAMI · " + (P.antetitulo.split("·").pop() || "").trim()), el("span", null, P.pie));
}

// Vuelve a pintar solo si cambió lo que muestra (el avance o la conexión): así un clic o el foco no se pierden.
function pintorConFirma(pintar) {
  let firma = null;
  return () => {
    const nueva = JSON.stringify([conexion.fase === "conectado", estado.firmaProgreso]);
    if (nueva === firma) return;
    firma = nueva;
    pintar();
  };
}

// La tarjeta del catálogo: imagen, número, título y resumen. Todo lo demás está en la página del curso.
function tarjetaCatalogo(curso, zonaPie) {
  const disponible = curso.estado === "disponible";
  const titulo = "tarjeta-" + curso.id;
  return el("a", { class: "tarjeta-curso" + (disponible ? "" : " proxima"), href: rutaPaginaCurso(curso), "aria-labelledby": titulo },
    curso.imagen ? el("div", { class: "tarjeta-imagen" }, el("img", { src: curso.imagen.src, alt: curso.imagen.alt,
      width: String(curso.imagen.ancho), height: String(curso.imagen.alto), decoding: "async" })) : null,
    el("div", { class: "tarjeta-cuerpo" },
      el("p", { class: "curso-numero" }, curso.numero, chipEstado(curso)),
      el("h3", { id: titulo }, curso.titulo),
      el("p", { class: "tarjeta-resumen" }, rico(curso.resumen)),
      zonaPie));
}

// Lo que se ve de cada paso de «Cómo funciona»: la primera idea de la lección, la primera línea de la región de W01.1 y el
// final real de comprobar.py 1.1 cuando se supera.
function muestraPaso(paso, ide) {
  if (!ide) return null;
  if (paso.muestra === "pagina") {
    const lista = conceptos();
    return el("div", { class: "muestra" }, el("span", { class: "muestra-ruta" }, "W01 › Aprende › 1 de " + lista.length), el("span", null, lista[0].titulo));
  }
  if (paso.muestra === "editor") {
    const n = ide.region[0];
    return el("div", { class: "muestra" }, el("span", { class: "muestra-ruta" }, ide.archivo + ":" + n),
      el("span", { class: "muestra-codigo" }, resaltar(ide.codigo[n - ide.inicio].trim())));
  }
  return el("div", { class: "muestra" }, el("span", { class: "muestra-ruta" }, "$ " + adaptar(paso.comando)), el("span", { class: "t-ok" }, paso.salida_ok));
}

// Portada (#/): lo común a todos los cursos. Cada curso es una tarjeta que lleva a su página.
export function paginaPortada() {
  const P = estado.cursos.portada;
  const cursos = estado.cursos.cursos;
  const primero = cursos.find((c) => c.estado === "disponible");
  const tituloCursos = el("h2", { id: "titulo-cursos", tabindex: "-1" }, P.cursos.titulo);
  const tituloComo = el("h2", { id: "titulo-como", tabindex: "-1" }, P.como.titulo);
  navPortada(
    el("button", { type: "button", onclick: irA(tituloCursos) }, P.cursos.titulo),
    el("button", { type: "button", onclick: irA(tituloComo) }, P.como.titulo));
  const pies = cursos.map((curso) => [curso, el("div", { class: "tarjeta-pie" })]);
  const pintar = pintorConFirma(() => {
    for (const [curso, zona] of pies) poner(zona, avanceCurso(curso), el("span", { class: "tarjeta-ir" }, P.tarjeta_ir));
  });
  const nodo = el("div", { class: "portada" },
    // El hero: un título, un subtítulo corto y el acceso a los cursos, centrados sobre el campo de constelaciones (D-147).
    el("section", { class: "portada-seccion portada-hero hero-centrado", "aria-labelledby": "titulo-portada" },
      campoConstelaciones(),
      el("div", { class: "hero-centro" },
        el("h1", { id: "titulo-portada" }, P.titulo, " ", el("span", { class: "tenue" }, P.titulo_tenue)),
        el("p", { class: "portada-lead" }, rico(P.lead)),
        el("div", { class: "acceso-fila" },
          el("button", { type: "button", class: "boton-principal", onclick: irA(tituloCursos) }, P.boton_cursos + " ↓"),
          el("button", { type: "button", class: "boton-contorno", onclick: irA(tituloComo) }, P.boton_como)))),
    el("section", { class: "portada-seccion portada-cursos", "aria-labelledby": "titulo-cursos" },
      cabeceraSeccion(P.cursos.antetitulo, tituloCursos, P.cursos.lead),
      el("ul", { class: "catalogo" },
        pies.map(([curso, zona]) => el("li", null, tarjetaCatalogo(curso, zona))),
        P.mas_cursos && cursos.length === 1 ? el("li", { class: "catalogo-proximo" },
          el("span", { class: "mas-icono", "aria-hidden": "true" }, "+"), el("p", null, P.mas_cursos)) : null)),
    el("section", { class: "portada-seccion portada-como", "aria-labelledby": "titulo-como" },
      cabeceraSeccion(P.como.antetitulo, tituloComo, P.como.lead),
      el("ol", { class: "pasos-como" }, P.como.pasos.map((paso, i) => el("li", { class: "paso-como" },
        el("p", { class: "paso-como-num" }, el("b", null, String(i + 1).padStart(2, "0")), " / " + paso.etiqueta),
        el("h3", null, paso.titulo),
        el("p", { class: "paso-como-texto" }, rico(paso.texto)),
        muestraPaso(paso, primero && primero.ide))))),
    piePortada());
  pintar();
  return { titulo: "Cursos", nodo, refrescar: async () => pintar() };
}

// La tabla de etapas del curso. En la etapa disponible de W01 se ven sus microdesafíos (de la lección).
function tablaEtapas(curso) {
  const etapaLeccion = curso.leccion === "leccion_w01.json" ? estado.leccion.etapa : null;
  const piezas = etapaLeccion ? (etapaLeccion.flujo || []).filter((p) => /^W\d+\.\d+ · /.test(p.texto)) : [];
  return el("div", { class: "panel-etapas" }, el("table", { class: "curso-etapas" },
    el("caption", { class: "solo-lector" }, "Etapas de " + curso.numero),
    el("thead", null, el("tr", null, el("th", { scope: "col" }, "Etapa"), el("th", { scope: "col" }, "Qué construyes"), el("th", { scope: "col" }, "Estado"))),
    el("tbody", null, curso.etapas.map((e) => {
      const lista = e.estado === "disponible";
      const filas = [el("tr", { class: "etapa-fila" + (lista ? " disponible" : "") },
        el("td", { class: "etapa-id" }, e.id), el("td", null, e.titulo),
        el("td", { class: "etapa-estado" }, lista ? "Disponible" : "Próximamente"))];
      if (lista && etapaLeccion && e.id === etapaLeccion.id) {
        for (const p of piezas) {
          const [id, ...resto] = p.texto.split(" · ");
          filas.push(el("tr", { class: "pieza-fila" }, el("td", { class: "pieza-id" }, id),
            el("td", null, el("code", null, p.titulo), el("span", { class: "pieza-texto" }, resto.join(" · "))), el("td")));
        }
      }
      return filas;
    }))));
}

// Página de un curso (#/cursos/<id>): todo lo del curso, aparte de la portada. Desde aquí se empieza o se continúa.
export function paginaCurso(id) {
  const P = estado.cursos.portada;
  const T = P.pagina_curso;
  const curso = estado.cursos.cursos.find((c) => c.id === id);
  const disponible = curso.estado === "disponible";
  const etapaInicial = (curso.etapas || []).find((e) => e.estado === "disponible");
  const tituloEtapas = el("h2", { id: "titulo-etapas", tabindex: "-1" }, T.etapas.titulo);
  navPortada(
    el("a", { href: "#/" }, el("span", { "aria-hidden": "true" }, "← "), T.volver),
    (curso.etapas || []).length ? el("button", { type: "button", onclick: irA(tituloEtapas) }, T.etapas.titulo) : null,
    curso.clonar && estado.config.repo_url ? el("a", { href: estado.config.repo_url, rel: "noopener noreferrer", target: "_blank" }, "Repositorio ↗") : null);
  const zonaHero = el("div", { class: "acciones" });
  const zonaAvance = el("div", { class: "zona-avance" });
  const zonaCierre = el("div", { class: "acciones" });
  const pintar = pintorConFirma(() => {
    poner(zonaHero, accesoCurso(curso));
    poner(zonaAvance, avanceCurso(curso));
    poner(zonaCierre, disponible ? accesoCurso(curso) : null);
  });
  const valorMetrica = (m) => (m.desde === "retos" ? String(retosW01().length) : m.desde === "etapas" ? String((curso.etapas || []).length) : m.valor);
  const nodo = el("div", { class: "portada pagina-curso" },
    el("section", { class: "portada-seccion portada-hero", "aria-labelledby": "titulo-curso" },
      kicker(curso.numero, chipEstado(curso)),
      el("div", { class: "portada-hero-rejilla" },
        el("h1", { id: "titulo-curso" }, curso.titulo),
        el("div", { class: "portada-hero-lado" },
          el("p", { class: "portada-lead" }, rico(curso.resumen)),
          zonaHero, zonaAvance)),
      curso.clonar ? el("div", { class: "portada-clonar" }, el("p", { class: "portada-mini" }, curso.clonar.titulo), comando(curso.clonar.comando)) : null,
      curso.ide ? ventanaRepositorio(curso.ide) : null),
    curso.metricas ? el("ul", { class: "portada-metricas", "aria-label": "En números" }, curso.metricas.map((m) =>
      el("li", null, el("span", { class: "metrica-valor" }, valorMetrica(m)), el("span", { class: "metrica-texto" }, m.texto)))) : null,
    curso.pregunta || curso.ficha ? el("section", { class: "portada-seccion", "aria-labelledby": "titulo-proyecto" },
      cabeceraSeccion(T.proyecto.antetitulo, el("h2", { id: "titulo-proyecto" }, T.proyecto.titulo), null),
      el("div", { class: "curso-proyecto" },
        curso.pregunta ? el("div", { class: "curso-pregunta" },
          el("p", { class: "portada-mini" }, "La pregunta que responde tu agente"),
          el("p", null, "«" + curso.pregunta + "»")) : null,
        curso.ficha ? el("dl", { class: "curso-ficha" }, curso.ficha.map((f) => [el("dt", null, f.etiqueta), el("dd", null, rico(f.valor))])) : null)) : null,
    (curso.etapas || []).length ? el("section", { class: "portada-seccion", "aria-labelledby": "titulo-etapas" },
      cabeceraSeccion(T.etapas.antetitulo, tituloEtapas, null), tablaEtapas(curso)) : null,
    disponible && curso.cierre ? el("section", { class: "portada-seccion portada-cierre", "aria-labelledby": "titulo-cierre" },
      el("div", { class: "cierre-rejilla" },
        el("div", null,
          el("h2", { id: "titulo-cierre" }, curso.cierre.titulo),
          el("p", { class: "cierre-texto" },
            etapaInicial ? el("strong", null, etapaInicial.id + " · " + etapaInicial.titulo + ".") : null,
            curso.requisitos ? [" Necesitas: ", curso.requisitos] : null)),
        el("div", { class: "cierre-accion" }, curso.clonar ? comando(curso.clonar.comando) : null, zonaCierre))) : null,
    piePortada());
  pintar();
  return { titulo: curso.titulo, nodo, refrescar: async () => pintar() };
}
