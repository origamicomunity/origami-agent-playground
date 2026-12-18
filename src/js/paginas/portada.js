// La portada (#/): lo primero que se ve, antes de cualquier curso. Y la página de cada curso (#/cursos/<id>).

import { bloqueCodigo, comando, resaltar } from "../codigo.js";
import { el, irA, marca, poner, rico } from "../dom.js";
import { adaptar, conexion, estado, leerPrefs } from "../estado.js";
import { paginaDe } from "../navegacion.js";
import { cumplido, retosW01 } from "../progreso.js";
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

function tarjetaCatalogo(curso, zonaPie) {
  const ficha = curso.tarjeta || curso.imagen;
  const titulo = "tarjeta-" + curso.id;
  return el("a", {class:"tarjeta-curso", href:rutaPaginaCurso(curso), "aria-labelledby":titulo},
    ficha && el("div", {class:"tarjeta-imagen"},
      el("img", {src:ficha.src, alt:ficha.alt, decoding:"async"}),
      el("span", {class:"esquina"}, curso.tarjeta ? String(ficha.orden).padStart(2,"0") + " / " + ficha.tema : curso.numero),
      el("span", {class:"salto", "aria-hidden":"true"}, "↗")),
    el("div", {class:"tarjeta-cuerpo"},
      el("p", {class:"curso-numero"}, curso.estado === "disponible" ? curso.tarjeta?.nivel || curso.numero : "Próximamente"),
      el("h3", {id:titulo}, curso.tarjeta?.titulo || curso.titulo),
      el("p", {class:"tarjeta-resumen"}, rico(curso.tarjeta?.resumen || curso.resumen)),
      zonaPie));
}

function metodo(P, titulo) {
  const panel = el("div", {id:"muestra-metodo", "aria-live":"polite"});
  const pasos = P.pasos.map((paso, i) => el("button", {type:"button", class:"paso-como",
    "aria-controls":panel.id, onclick:()=>seleccionar(i)},
    el("strong", null, paso.titulo), el("span", null, paso.texto)));
  function seleccionar(i) {
    pasos.forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
    const cabecera = el("div", {class:"muestra-cabecera"}, "Python  /  Reto 1.1", el("span",null,"main.py"));
    const codigo = (texto) => el("pre", null, resaltar(texto));
    const resultado = (...items) => el("div", {class:"muestra-resultado"}, ...items);
    if (i === 0) poner(panel, cabecera, el("p",null,"¿Qué hace print()?"),
      codigo('print("Hola")'), resultado("Salida", codigo("Hola"), "Las comillas indican dónde empieza y termina el texto. Python muestra solo lo que hay dentro."));
    if (i === 1) poner(panel, cabecera, el("p",null,"Escribe el título en mayúsculas."),
      codigo(P.pasos[i].codigo),
      resultado("Terminal", el("pre",null,"$ " + adaptar(P.pasos[i].comando)), el("samp",null,"✓ " + P.pasos[i].salida_ok)));
    if (i === 2) poner(panel, cabecera, el("p",null,"¿Qué verás en la terminal?"),
      codigo('print("2 + 3")'), resultado(el("details",null,el("summary",null,"Ver respuesta"),
        el("p",null,"Verás 2 + 3. Las comillas hacen que Python lo lea como texto. Sin comillas mostraría 5."))));
  }
  seleccionar(1);
  return el("section",{class:"portada-seccion portada-como","aria-labelledby":titulo.id},
    el("div",null, cabeceraSeccion(P.antetitulo,titulo), el("div",{class:"pasos-como"},pasos)), panel);
}

export function paginaPortada() {
  const P = estado.cursos.portada;
  const cursos = [...estado.cursos.cursos].sort((a,b)=>(a.tarjeta?.orden ?? Infinity)-(b.tarjeta?.orden ?? Infinity));
  const tituloCursos = el("h2", {id:"titulo-cursos",tabindex:"-1"}, P.cursos.titulo);
  const tituloComo = el("h2", {id:"titulo-como",tabindex:"-1"}, P.como.titulo);
  const titulo = el("h1",{id:"titulo-portada",tabindex:"-1"},el("span",{class:"premisa"},P.titulo)," ",el("span",{class:"tenue"},P.titulo_tenue));
  const enlaces = () => [el("button",{type:"button",onclick:irA(tituloCursos)},P.boton_cursos),
    el("button",{type:"button",onclick:irA(tituloComo)},P.boton_como)];
  const menu = el("div",{class:"destinos",id:"destinos"},enlaces(),
    el("button",{type:"button",class:"explorar",onclick:irA(tituloCursos)},"Explorar ↗"));
  const toggle = el("button",{class:"menu-portada",type:"button","aria-expanded":"false",
    "aria-controls":menu.id, "aria-label":"Menú de navegación"},"☰");
  function abrir(abierto) {
    toggle.setAttribute("aria-expanded",String(abierto));
    toggle.textContent = abierto ? "×" : "☰";
  }
  toggle.onclick=()=>abrir(toggle.getAttribute("aria-expanded")!=="true");
  menu.onclick=()=>abrir(false);
  const cerrar = e=>{if(e.key==="Escape"){abrir(false);toggle.focus();}};
  menu.onkeydown=toggle.onkeydown=cerrar;
  navPortada(toggle,menu);
  const inicio = cursos.find(c=>c.id==="python-foundations") || cursos[0];
  const empezar = texto => el("a",{class:"boton-principal",href:rutaPaginaCurso(inicio)},texto,"  →");
  const pies = cursos.map(c=>[c,el("div",{class:"tarjeta-pie"})]);
  const pintar = pintorConFirma(()=>{
    for (const [curso,zona] of pies) poner(zona, avanceCurso(curso),
      el("span",{class:"tarjeta-ir"},curso.estado==="disponible" ? curso.tarjeta?.accion || P.tarjeta_ir : "Ver programa",
        el("span",{"aria-hidden":"true"},"→")));
  });
  const pausa = el("button",{type:"button",class:"pausa","aria-label":"Pausar animación",title:"Pausar animación"},"Ⅱ");
  const nodo = el("div",{class:"portada inicio"},
    el("section",{class:"portada-seccion portada-hero relieve","aria-labelledby":titulo.id},
      el("div",{class:"hero-centro"},el("p",{class:"rotulo"},P.antetitulo),titulo,
        el("p",{class:"portada-lead"},P.lead),el("div",{class:"acceso-fila"},empezar("Empezar desde cero"))),
      el("div",{class:"mapa-relieve"}, campoConstelaciones(pausa),
        cursos.filter(c=>c.tarjeta).slice(0,2).map(c=>el("a",{class:"cumbre",href:rutaPaginaCurso(c)},
          el("span",null,String(c.tarjeta.orden).padStart(2,"0")),c.tarjeta.tema)),pausa)),
    el("section",{class:"portada-seccion portada-cursos","aria-labelledby":tituloCursos.id},
      el("header",{class:"seccion-cabecera"},tituloCursos,el("p",{class:"seccion-lead"},P.cursos.lead)),
      el("ul",{class:"catalogo"},pies.map(([curso,zona])=>el("li",null,tarjetaCatalogo(curso,zona))))),
    metodo(P.como,tituloComo),
    el("section",{class:"portada-seccion invitacion"},el("h2",null,"Tu primera línea empieza aquí."),empezar("Empezar con Python")),
    el("footer",{class:"fin-portada"},el("a",{href:"#/",class:"marca",onclick:irA(titulo)},
      el("img",{class:"logo",src:"/origami.png",alt:""}),el("strong",null,"ORIGAMI")),
      enlaces(),el("button",{type:"button",onclick:irA(titulo)},"Volver arriba ↑")));
  pintar();
  return {titulo:"Cursos",nodo,refrescar:async()=>pintar()};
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

function fichaPython(curso) {
  const unidad = "#/foundations/01/";
  const titulo = el("h2", {id:"titulo-etapas", tabindex:"-1"}, "Programa del curso");
  const proyecto = el("h2", {tabindex:"-1", id:"proyecto-python"}, "Python Command Center");
  navPortada(el("a", {href:"#/"}, "← Todos los cursos"),
    el("button", {type:"button", onclick:irA(titulo)}, "Programa"),
    el("a", {href:unidad+"practica"}, "Conectar proyecto ↗"));
  const pasos = [
    ["teoria", "Teoría", "8 microlecciones"],
    ["practica", "Práctica", "3 retos y 8 laboratorios"],
    ["repaso", "Preguntas de repaso", "Diagnóstico y evaluación"]
  ];
  const disponibles = curso.etapas.filter(e=>e.estado==="disponible");
  const futuras = curso.etapas.filter(e=>e.estado!=="disponible");
  const abrir = e => el("a",{class:"pf-fila",href:e.id==="01" ? unidad+"teoria" : "#/foundations/"+e.id+"/1"},
    el("span",{class:"pf-id"},e.id),el("strong",null,e.titulo),el("span",{class:"pf-ir"},"Abrir →"));
  const portada = el("section",{class:"pf-hero portada-hero"},
    el("div",null,
      el("p",{class:"rotulo"},"01   /   Python   ·   Desde cero"),
      el("h1", null, "Python ", el("span", {class:"pf-acento"}, "Foundations")),
      el("p",{class:"portada-lead"},"Aprende a programar desde tu primera línea. Construye un centro de comandos en Python y comprueba cada avance en tu terminal."),
      accesoCurso(curso, {junto:el("a",{class:"pf-atajo",href:unidad+"teoria"},"Ir a la unidad 01 →")})),
    el("img",{class:"pf-portada",src:curso.tarjeta.src,alt:curso.tarjeta.alt,width:1440,height:655}));
  const programa = el("section",{class:"pf-programa"},
    el("header", {class:"seccion-cabecera"},titulo,
      el("span", {class:"pf-cuenta"}, disponibles.length + " de " + curso.etapas.length + " unidades disponibles")),
    disponibles.map(e=>el("div",{class:"pf-modulo"},abrir(e),
      e.id==="01" ? el("div",{class:"pf-accesos"},pasos.map(([ruta,nombre,desc])=>
        el("a",{href:unidad+ruta},el("strong",null,nombre),el("span",null,desc)))) : null)),
    el("details",{class:"pf-futuras"},el("summary",null,"Ver las próximas " + futuras.length + " unidades"),
      futuras.map(e=>el("a",{class:"pf-fila",href:"#/foundations/"+e.id+"/1"},
        el("span",{class:"pf-id"},e.id),el("strong",null,e.titulo),el("span",{class:"pf-ir"},"Ver plan →")))));
  const info = el("section",{class:"pf-info"},
    el("div",null,el("p",{class:"rotulo"},"Proyecto del curso"),proyecto,
      el("p",null,"Empieza con un título, un marco y un saludo. En las próximas unidades añadirás opciones a tu programa.")),
    el("div",{class:"pf-consola"},el("span",null,"main.py  /  Salida de la unidad 01"),
      el("pre",{tabindex:"0"},["=".repeat(36),"       PYTHON COMMAND CENTER","=".repeat(36),"","Bienvenido a tu centro de comandos."].join("\n"))));
  return {titulo:curso.titulo, nodo:el("div",{class:"portada ficha-curso ficha-python"},portada,programa,info,
    el("footer",{class:"fin-portada"},el("a",{href:"#/"},"← Todos los cursos"),
      el("a",{href:unidad+"practica"},"Conectar el proyecto →"))), refrescar:async()=>{}};
}

// Página de un curso (#/cursos/<id>): todo lo del curso, aparte de la portada. Desde aquí se empieza o se continúa.
export function paginaCurso(id) {
  const P = estado.cursos.portada;
  const T = P.pagina_curso;
  const curso = estado.cursos.cursos.find((c) => c.id === id);
  const disponible = curso.estado === "disponible";
  if (curso.id === "python-foundations") return fichaPython(curso);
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
    poner(zonaHero, accesoCurso(curso, {junto:el("a",{class:"pf-atajo",href:"#/w01"},"Ir a W01 →")}));
    poner(zonaAvance, avanceCurso(curso));
    poner(zonaCierre, disponible ? accesoCurso(curso) : null);
  });
  const [verbo, ...objetivo] = curso.titulo.split(" ");
  const valorMetrica = (m) => (m.desde === "retos" ? String(retosW01().length) : m.desde === "etapas" ? String((curso.etapas || []).length) : m.valor);
  const nodo = el("div", { class: "portada pagina-curso" },
    el("section", { class: "portada-seccion portada-hero", "aria-labelledby": "titulo-curso" },
      el("div", {class:"ficha-curso"},
        el("div", {class:"pf-hero"},
          el("div", null,
            el("p",{class:"rotulo"}, "02   /   Agentes   ·   Intermedio"),
            el("h1", {id:"titulo-curso"}, verbo + " ", el("span",{class:"acento-agente"}, objetivo.join(" "))),
            el("p", {class:"portada-lead"}, rico(curso.resumen)),
            zonaHero, zonaAvance),
          el("img",{class:"pf-portada",src:curso.tarjeta.src,alt:curso.tarjeta.alt,width:1440,height:655}))),
      el("div",{class:"pf-accesos accesos-taller"},
        [["#/preparar","Prepara tu entorno","Instalación y conexión"],["#/python","El Python de W01","Repasa los fundamentos"],["#/w01/mapa","El recorrido del dato","Explora provider.py"]].map(([href,t,d])=>
          el("a",{href},el("strong",null,t),el("span",null,d)))),
      curso.clonar ? el("div", { class: "portada-clonar" }, el("p", { class: "portada-mini" }, curso.clonar.titulo), comando(curso.clonar.comando)) : null,
      curso.ide ? ventanaRepositorio(curso.ide) : curso.imagen ?
        el("figure", {class:"vista-proyecto"}, el("img", {src:curso.imagen.src, alt:curso.imagen.alt, width:String(curso.imagen.ancho), height:String(curso.imagen.alto)})) : null),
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
