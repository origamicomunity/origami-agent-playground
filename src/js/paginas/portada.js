import { solicitar } from "./aula.js";
import { secuencias, rutaConexion } from "./pasos-foundations.js";
import { leerPuente } from "../puente.js";
import { resultadoPruebas } from "./unidad-pruebas.js";
import { resultadoMigracion } from "./unidad-migracion.js";
import { resultadoSQL } from "./unidad-sqlite.js";
import { resultadoTurno } from "./unidad-repositorio.js";
import { resultadoJSON } from "./unidad-json.js";
import { proyectoPython } from "./proyecto-python.js";
// La portada (#/): lo primero que se ve, antes de cualquier curso. Y la página de cada curso (#/cursos/<id>).

import { bloqueCodigo, comando, resaltar } from "../codigo.js";
import { el, irA, marca, poner, rico } from "../dom.js";
import { adaptar, conexion, estado, leerPrefs } from "../estado.js";
import { paginaDe } from "../navegacion.js";
import { cumplido, retosW01 } from "../progreso.js";
import { cisneInteractivo } from "../cisne.js";
import { mapaFormacion } from "./mapa-formacion.js";

// El catálogo sale de cursos.json: un curso nuevo es una entrada más. El avance que muestra es el mismo de la cabecera
// (lo que leyó de tu terminal, o el último estado conocido sin conexión); la portada no aprueba ni guarda nada.
function rutaDeCurso(curso, ruta) {
  return Boolean(ruta) && (curso.rutas || []).some((p) => ruta === p || ruta.startsWith(p + "/"));
}

function continuarCurso(curso) {
  // En el aula web la siguiente entrega depende del repositorio activo.
  if(curso.parte===1 && estado.config?.aulaPrincipal)return null;
  const prefs = leerPrefs();
  if(curso.id==="python-data-processing"&&rutaDeCurso(curso,prefs.dpRuta)&&paginaDe(prefs.dpRuta))return {ruta:prefs.dpRuta,titulo:prefs.dpTitulo};
  if(curso.id==="python-persistence"&&rutaDeCurso(curso,prefs.ppRuta)&&paginaDe(prefs.ppRuta))return {ruta:prefs.ppRuta,titulo:prefs.ppTitulo};
  if(curso.id==="python-data-structures"&&rutaDeCurso(curso,prefs.dsRuta)&&paginaDe(prefs.dsRuta))return {ruta:prefs.dsRuta,titulo:prefs.dsTitulo};
  const propia=prefs.pfCursos?.[curso.id];
  if(curso.parte && rutaDeCurso(curso,propia?.ruta) && paginaDe(propia.ruta))return propia;
  if (curso.parte && rutaDeCurso(curso, prefs.pfRuta) && paginaDe(prefs.pfRuta))
    return { ruta: prefs.pfRuta, titulo: prefs.pfTitulo };
  return rutaDeCurso(curso, prefs.ultima_ruta) && paginaDe(prefs.ultima_ruta) ? { ruta: prefs.ultima_ruta, titulo: prefs.ultima_titulo } : null;
}

function accesoCurso(curso, { conNombre = false, junto = null, inicio = null, siguiente = null } = {}) {
  if (curso.estado !== "disponible") return el("p", { class: "nota" }, "Próximamente: todavía no está disponible.");
  const seguir = continuarCurso(curso);
  const entrada=curso.parte===1 && estado.config?.aulaWeb ? rutaConexion() : curso.entrada;
  const nombre = conNombre ? " el " + curso.numero : "";
  return el("div", { class: "acceso-curso" },
    el("div", { class: "acceso-fila" },
      el("a", { class: "boton-principal", href: siguiente?.href ?? seguir?.ruta ?? entrada },
        (siguiente ? siguiente.texto : seguir ? "Continuar" + (nombre || " donde quedaste") : inicio || "Empezar" + (nombre || " el curso")) + " →"),
      junto),
    seguir ? el("p", { class: "nota" }, seguir.titulo ? ["Te quedaste en «", seguir.titulo, "». "] : null,
      el("a", { href: entrada }, "Ir al principio del curso")) : null);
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
    if (i === 1 && estado.config?.aulaPrincipal) poner(panel, cabecera,
      el("p",null,"Escribe el título en mayúsculas y pulsa Ejecutar."),
      codigo('print("PYTHON COMMAND CENTER")'),
      resultado("Salida",el("samp",null,"PYTHON COMMAND CENTER"),"Comprobar y enviar guarda el ejercicio aprobado en GitHub."));
    else if (i === 1) poner(panel, cabecera, el("p",null,"Escribe el título en mayúsculas."),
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

function trazoHero(d) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const trazo = document.createElementNS(svg.namespaceURI, "path");
  trazo.setAttribute("d", d);
  svg.append(trazo);
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  return svg;
}

function heroPortada(P, destino) {
  const canvas = el("canvas", { role: "img",
    "aria-label": "El cisne de Origami se pliega a partir de una silueta de código Python.",
    title: "Arrastrá hacia los lados para plegar o desplegar el cisne" });
  const codigo = el("button", {type:"button", title:"Mostrar la silueta de código"},
    trazoHero("m7 6-6 6 6 6M17 6l6 6-6 6M14 3l-4 18"), "Código");
  const papel = el("button", {type:"button", title:"Plegar el cisne"},
    "Papel", trazoHero("M3 2h11l7 7v13H3ZM14 2v7h7"));
  const regla = el("input", {type:"range", min:0, max:100, value:100,
    "aria-label":"Plegar el cisne desde el código hasta el papel"});
  const escena = el("div", {class:"escena-cisne"},
    el("img", {class:"rotulo-origami", src:"/rotulo-origami.svg", alt:"", width:1168, height:202}),
    el("div", {class:"pieza-cisne"}, canvas));
  const titulo = el("h1", {id:"titulo-portada"}, P.titulo, " ", el("span", {class:"tenue"}, P.titulo_tenue));
  const nodo = el("section", {class:"portada-hero hero-cisne", "aria-labelledby":titulo.id, tabindex:"-1"},
    escena,
    el("div", {class:"hero-centro"},
      el("div", {class:"mezcla-cisne"}, codigo, el("div", {class:"regla-cisne"}, regla), papel),
      titulo,
      el("p", {class:"portada-lead"}, P.lead),
      el("div", {class:"acceso-fila"}, el("a", {class:"boton-principal", href:destino},
        "Empezar desde cero", trazoHero("M3 12h18m-7-7 7 7-7 7")))));
  return { nodo, soltar: cisneInteractivo(canvas, regla, codigo, papel) };
}

export function paginaPortada() {
  const P = estado.cursos.portada;
  const cursos = estado.cursos.cursos;
  const tituloCursos = el("h2", {id:"titulo-cursos",tabindex:"-1"},
    P.cursos.titulo.slice(0,-P.cursos.acento.length),el("em",null,P.cursos.acento));
  const tituloComo = el("h2", {id:"titulo-como",tabindex:"-1"}, P.como.titulo);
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
  const entrada = estado.config?.aulaPrincipal && inicio.parte===1 ? rutaConexion() : rutaPaginaCurso(inicio);
  const empezar = texto => el("a",{class:"boton-principal",href:entrada},texto,"  →");
  const hero = heroPortada(P, entrada);
  const mapa = mapaFormacion(P.cursos,cursos,tituloCursos,rutaPaginaCurso,avanceCurso);
  const pintar = pintorConFirma(mapa.refrescar);
  const nodo = el("div",{class:"portada inicio"},
    hero.nodo,
    mapa.nodo,
    metodo(P.como,tituloComo),
    el("section",{class:"portada-seccion invitacion"},el("h2",null,"Tu primera línea empieza aquí."),empezar("Empezar con Python")),
    el("footer",{class:"fin-portada"},el("a",{href:"#/",class:"marca",onclick:irA(hero.nodo)},
      el("img",{class:"logo",src:"/origami.png",alt:""}),el("strong",null,"ORIGAMI")),
      enlaces(),el("button",{type:"button",onclick:irA(hero.nodo)},"Volver arriba ↑")));
  pintar();
  return {titulo:"Cursos",nodo,refrescar:async()=>pintar(),soltar(){hero.soltar();mapa.soltar();}};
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

const inicioPython = () => estado.config?.aulaWeb ? rutaConexion() : "#/foundations/00/1";

function inicioUnidad(curso,id){
  if(curso.parte===1 && estado.config?.aulaWeb)return id==="00"?rutaConexion():secuencias[Number(id)][0].href;
  return id==="00"?curso.entrada:"#/foundations/"+id+"/teoria";
}

function materialPython(curso, recurso) {
  const programa = curso.etapas.map(e => {
    const activa = e.estado === "disponible";
    const href = inicioUnidad(curso,e.id);
    return el("a",{class:"pf-fila",href},
      el("span",{class:"pf-id"},e.id),el("strong",null,e.titulo),
      el("span",{class:"pf-ir"},activa ? "Abrir →" : "Ver plan →"));
  });
  return [
    curso.parte===1 && estado.config?.aulaWeb ? recurso("Empezar desde el navegador",el("p",null,"Conecta un repositorio vacío de GitHub. En las unidades 00 a 06 puedes programar y comprobar las prácticas aquí. Tu entrega final queda en GitHub."),el("a",{href:inicioPython()},"Conectar el proyecto →")) : recurso("Requisitos y herramientas",
      el("dl",{class:"curso-ficha"},curso.ficha.map(f=>[el("dt",null,f.etiqueta),el("dd",null,rico(f.valor))])),
      el("a",{href:curso.entrada},curso.parte===2?"Abrir unidad 07 →":"Preparar mi primera ejecución →")),
    curso.parte===2 ? recurso("Cómo empezar con o sin la entrega anterior",
      el("p",null,"Si completaste Foundations I, sigue en tu repositorio. Conserva el ZIP como respaldo. Ejecuta main.py con Ana Sol, 17 y 4. Debes ver 4 grupos y 1 pieza sobrante."),
      el("p",null,"¿Llegas con experiencia previa? Usa una copia nueva del proyecto. En la práctica 07 encontrarás una base equivalente. No reemplaces código que ya hayas escrito."),
      el("a",{href:"#/foundations/07/practica"},"Abrir la base y conectar →")) :
    recurso("Proyecto y código de partida",
      el("p",null,"Conecta tu propio repositorio. En la unidad 00 vas a añadir una marca al título y a recuperarlo antes de construir la bienvenida."),
      el("div",{class:"pf-consola"},el("span",null,"main.py  /  Unidad 00"),
        el("pre",{tabindex:"0"},'print("Python Command Center")')),
      el("a",{href:inicioPython()},"Conectar el proyecto →")),
    recurso("Programa completo · "+curso.etapas.length+" unidades",
      el("p",null,curso.parte===2?"Desde el menú hasta la entrega de Python Command Center.":"Desde tu primer programa hasta la entrega de la terminal interactiva."),
      el("div",{class:"pf-modulo"},programa))
  ];
}

// El recorrido y la vista previa comparten el orden y las rutas del catálogo.
function unidadesPython(curso) {
  const textos = {
    "00": ["Ejecuta tu primer programa", estado.config?.aulaWeb?"Descubre qué es Python y usa print() para mostrar tu primer mensaje.":"Conecta tu repositorio vacío. Añade una marca al título, compruébala y recupera el mensaje original.",
      "Tu primer programa vuelve a mostrar su nombre. Los dos cambios quedan en tu repositorio."],
    "01": ["Salida con print()", "Usa el título que acabas de guardar para construir una bienvenida de cinco líneas.",
      "Dos barras de 36 signos enmarcan el título. En la próxima unidad compararás tu programa con esta pantalla."],
    "02": ["Texto y formato", "Genera las barras sin cambiar la salida. Después centra el título y amplía el marco a 44 columnas.",
      "El marco mide 44 columnas. La separación y el saludo siguen intactos. En la 03 controlarás el ancho desde un solo lugar."],
    "12": ["Entrega final","Prepara el paquete, comprueba las cinco opciones y entrega tu código con pruebas e instrucciones.",
      "Ana usa las cuatro herramientas y sale. El programa recuerda sus acciones y la entrega queda lista para compartir."],
    "11": ["Calidad y módulos","Separa el menú, las operaciones y las validaciones. Escribe pruebas para comprobar cada herramienta por separado.",
      "Importar operaciones deja la terminal en silencio. Las pruebas verifican los resultados sin abrir el menú."],
    "10": ["Validación y errores","Recupera el menú ante datos mal escritos y registra solo las acciones completadas.",
      "Ana escribe frío, vuelve al menú y convierte 25 °C. El historial conserva una sola acción."],
    "09": ["Funciones","Convierte las operaciones del menú en funciones que puedas llamar y probar por separado.",
      "El programa convierte 25 °C y reutiliza el resultado para sumar un grado. Ambas llamadas funcionan sin pedir datos por teclado."],
    "08": ["Listas y bucles","Usa varias herramientas sin reiniciar la terminal y consulta tu historial al salir.",
      "Ana Sol saluda, consulta la información y sale. El menú vuelve tras cada acción y el cierre muestra qué herramienta abrió al final."],
    "07": ["Condicionales","Abre un menú de cinco opciones y decide qué datos necesita cada herramienta.",
      "Inés elige la opción 3. La terminal convierte 25 °C a 77 °F sin preguntar por las piezas de la calculadora."],
    "06": ["Entrada y entrega final",estado.config?.aulaWeb?"Prueba tu terminal con tres personas y guarda la entrega final en tu repositorio.":"Usa input() para personalizar el informe. Valida tres sesiones y entrega tu terminal en un ZIP.",
      "Ana Sol responde desde la terminal. El programa utiliza sus datos para preparar la ficha y calcular el reparto."],
    "05": ["Operadores","Construye una calculadora de ocho operaciones y decide cuándo revisar un reparto.",
      "Con 17 piezas y grupos de 4, la calculadora muestra cuatro grupos y una pieza suelta. El informe pide revisar el reparto."],
    "04": ["Tipos y conversiones","Convierte los ajustes de Sofia en cantidades y distingue el estado de la terminal del historial vacío.",
      "La versión 2.10 conserva su cero. El marco usa 64 columnas y la sesión permite 8 operaciones con una pausa configurada de 0.75 segundos."],
    "03": ["Variables","Configura la terminal, simula el arranque y adapta el programa para otro equipo.",
      "Tras cargar tres módulos, la terminal saluda al usuario. En la misión final cambias cinco datos para preparar otra versión."]
  };
  return curso.etapas.filter(e=>e.estado==="disponible").map(e=>{
    const [titulo,descripcion,ejemplo]=textos[e.id] || [e.titulo,e.objetivo,e.objetivo];
    const base="#/foundations/"+e.id+"/";
    return {id:e.id,titulo,descripcion,ejemplo,base,href:inicioUnidad(curso,e.id)};
  });
}

function recorridoPython(unidades,etapas,ruta) {
  const secciones=[["teoria","Teoría"],["practica","Práctica"],["repaso","Preguntas de repaso"]];
  const filas=unidades.map((u,i)=>{
    const id="detalle-unidad-"+u.id;
    const boton=el("button",{type:"button","aria-controls":id,onclick:()=>mostrar(i)},
      el("span",{class:"numero-unidad"},"Unidad "+u.id),el("span",null,u.titulo),
      el("span",{class:"indicador","aria-hidden":"true"}));
    const detalle=el("div",{id,class:"detalle-unidad"},el("p",null,u.descripcion),
      u.id==="00" || (estado.config?.aulaWeb && u.base.startsWith("#/foundations/") && Number(u.id)<=6)
        ? el("a",{href:u.href},"Abrir unidad "+u.id+" →") :
        el("nav",{"aria-label":"Secciones de la unidad "+u.id},
          secciones.map(([ruta,nombre])=>el("a",{href:u.base+ruta,"aria-label":nombre+" de la unidad "+u.id},nombre))));
    return {boton,detalle,fila:el("li",null,el("h3",null,boton),detalle)};
  });
  const lista=el("ol",{class:"unidades-python"},filas.map(f=>f.fila));
  const {proyecto,mostrar}=proyectoPython(unidades,etapas,ruta,actual=>{
    filas.forEach(({boton,detalle},i)=>{
      boton.setAttribute("aria-expanded",String(i===actual));
      boton.setAttribute("aria-disabled",String(i===actual));
      detalle.hidden=i!==actual;
    });
  });
  for(const etapa of etapas.filter(e=>e.estado!=="disponible")){
    lista.append(el("li",{class:"ds-futuro"},el("span",null,etapa.id),el("strong",null,etapa.titulo),el("small",null,"Próximamente")));
  }
  return {lista,proyecto};
}

// Página de un curso (#/cursos/<id>): todo lo del curso, aparte de la portada. Desde aquí se empieza o se continúa.
export function paginaCurso(id) {
  const P = estado.cursos.portada;
  const T = P.pagina_curso;
  const curso = estado.cursos.cursos.find((c) => c.id === id);
  if(curso?.id==="python-data-processing")return fichaProcesamiento(curso);
  if(curso?.id==="python-persistence")return fichaPersistencia(curso);
  if(curso?.id==="python-data-structures")return fichaDatos(curso);
  const disponible = curso.estado === "disponible";
  const python = Boolean(curso.parte);
  const segunda=curso.parte===2;
  const aulaPrincipal=curso.parte===1 && estado.config?.aulaPrincipal;
  const tituloEtapas = el("h2", { id: "titulo-etapas", tabindex: "-1" }, "Tu recorrido");
  navPortada(
    el("a", { href: "#/" }, el("span", { "aria-hidden": "true" }, "← "), T.volver),
    (curso.etapas || []).length ? el("button", { type: "button", onclick: irA(tituloEtapas) }, "Recorrido") : null,
    python ? el("a",{href:segunda?"#/foundations/07/practica":inicioPython()},"Conectar proyecto →") : curso.clonar && estado.config.repo_url ? el("a", { href: estado.config.repo_url, rel: "noopener noreferrer", target: "_blank" }, "Repositorio ↗") : null);
  const zonaHero = el("div", { class: "acciones" });
  const zonaAvance = el("div", { class: "zona-avance" });
  const zonaCierre = el("div", { class: "acciones" });
  let siguiente=null;
  function pintarAccesos(){
    poner(zonaHero, accesoCurso(curso, {siguiente,inicio:segunda?"Empezar la unidad 07":python ? estado.config?.aulaWeb?"Paso 0 · Conectar repositorio":"Empezar la unidad 00" : "Empezar con la preparación", junto:el("button",{class:"ver-ruta",type:"button",onclick:irA(tituloEtapas)},"Ver recorrido ↓")}));
    if(!python) poner(zonaAvance, avanceCurso(curso));
    poner(zonaCierre, disponible ? accesoCurso(curso,{siguiente}) : null);
  }
  const pintar = pintorConFirma(pintarAccesos);
  const palabras = curso.titulo.split(" ");
  const corte = python ? 1 : 2;
  const unidades = python ? unidadesPython(curso) : [];
  const recorrido = python ? recorridoPython(unidades,curso.etapas,continuarCurso(curso)?.ruta) : null;
  const pasos = [
    [curso.entrada, "01", "Prepara tu entorno", "Instala las herramientas, descarga el proyecto y conecta tu terminal con Origami."],
    ["#/python", "Opcional", "Repasa Python", "Si necesitas practicar funciones, diccionarios o errores, empieza por estos ejemplos."],
    ["#/w01", "02", "Conecta el agente al modelo", "Completa tres funciones en provider.py y comprueba cada una desde la terminal."],
    ["#/w01/ver", "03", "Observa la ejecución", "Sigue la pregunta paso a paso y revisa la respuesta que devuelve el simulador."]
  ];
  const recurso = (texto, ...contenido) => el("details",{class:"recurso-taller"},
    el("summary",null,texto), el("div",{class:"detalle-taller"},contenido));
  const valorMetrica = (m) => (m.desde === "retos" ? String(retosW01().length) : m.desde === "etapas" ? String((curso.etapas || []).length) : m.valor);
  const nodo = el("div", { class: "portada pagina-curso" + (segunda ? " ficha-python ficha-python-ii" : python ? " ficha-python" : "") },
    el("section", { class: "portada-seccion portada-hero", "aria-labelledby": "titulo-curso" },
      el("div", {class:"ficha-curso"},
        el("div", {class:"pf-hero"},
          el("div", null,
            el("p",{class:"rotulo"}, (python ? curso.numero : curso.numero) + "   /   " + curso.tarjeta.nivel),
            el("h1", {id:"titulo-curso"}, palabras.slice(0,corte).join(" ") + " ", el("span",{class:"acento-agente"}, palabras.slice(corte).join(" "))),
            el("p", {class:"portada-lead"}, rico(curso.resumen)),
            zonaHero, zonaAvance,
            python ? el("div",{class:"pf-paso"},
              el("strong",null,segunda?"Unidades 07–12 · Python Command Center":"Unidades 00–06 · Terminal interactiva"),
              el("a",{href:segunda?"#/foundations/07/practica":aulaPrincipal?secuencias[6].at(-1).href:"#/foundations/06/practica/4"},segunda?"Retomar mi archivo o usar la base →":"Ver la entrega final →")):null,
            el("p",{class:"nota-taller"},aulaPrincipal?"31 ejercicios en el navegador · Solo necesitas una cuenta de GitHub":python && !segunda && estado.config?.aulaWeb?"Unidades 00–06  ·  Editor integrado  ·  GitHub":"Python 3.11+  ·  Git  ·  Editor de código")),
          el("img",{class:"pf-portada",src:curso.tarjeta.src,alt:curso.tarjeta.alt,width:1440,height:655})))),
    el("section",{class:"portada-seccion recorrido-taller","aria-labelledby":"titulo-etapas"},
      el("div",{class:"pf-programa"},
        el("header",{class:"seccion-cabecera"},tituloEtapas,
          el("span",{class:"pf-cuenta"},python ? unidades.length+" unidades disponibles" : "W01 disponible · "+retosW01().length+" retos")),
        el("div",{class:"curso-proyecto"},
          python ? recorrido.lista : el("ol",{class:"ruta-agente"},pasos.map(([href,num,nombre,descripcion])=>
            el("li",null,el("a",{href},el("span",{class:"paso-id"},num),
              el("div",null,el("strong",null,nombre),el("p",null,descripcion)),
              el("span",{"aria-hidden":"true"},"→"))))),
          python ? recorrido.proyecto : el("aside",{class:"caso-taller"},
            el("p",{class:"rotulo"},"El caso del taller"),
            el("blockquote",null,"«"+curso.pregunta+"»"),
            el("p",null,"La meta del proyecto es consultar un catálogo y recomendar un taller que cumpla esas condiciones."),
            el("h3",null,"¿Hasta dónde llegas en W01?"),
            el("p",null,"Tu programa enviará la pregunta y leerá la respuesta de un modelo simulado. Todavía no podrá consultar el catálogo ni confirmar cupos."),
            el("a",{href:"#/w01/mapa"},"Ver cómo viaja la pregunta →"))))),
    el("section",{class:"portada-seccion recursos-taller","aria-labelledby":"titulo-recursos"},
      el("h2",{id:"titulo-recursos"},python ? "Material del curso" : "Material del workshop"),
      python ? materialPython(curso,recurso) : [recurso("Requisitos y herramientas",
        el("dl",{class:"curso-ficha"},curso.ficha.map(f=>[el("dt",null,f.etiqueta),el("dd",null,rico(f.valor))])),
        el("a",{href:"#/preparar/1"},"Comprobar los requisitos →")),
      recurso("Proyecto y código de partida",
        el("p",null,"Esta vista previa muestra el primer reto sin resolver. Para trabajar en él, abre el proyecto en tu editor."),
        el("div",{class:"portada-clonar"},el("p",{class:"portada-mini"},curso.clonar.titulo),comando(curso.clonar.comando)),
        ventanaRepositorio(curso.ide)),
      recurso("Programa completo · "+curso.etapas.length+" etapas",
        el("p",null,"Puedes empezar por W01. Las siguientes etapas se publicarán más adelante."),
        tablaEtapas(curso),
        el("ul",{class:"portada-metricas","aria-label":"En números"},curso.metricas.map(m=>
          el("li",null,el("span",{class:"metrica-valor"},valorMetrica(m)),el("span",{class:"metrica-texto"},m.texto)))))]),
    el("section",{class:"portada-seccion portada-cierre","aria-labelledby":"titulo-cierre"},
      el("div",{class:"cierre-rejilla"},
        el("div",null,el("h2",{id:"titulo-cierre"},curso.cierre?.titulo || "Tu siguiente paso"),
          python ? el("p",{class:"cierre-texto"},segunda?"Reúne los módulos, las pruebas y la guía de tu aplicación. ":aulaPrincipal?"Tu terminal queda guardada en GitHub. Continúa en ":"Después de entregar tu terminal, conserva la carpeta y continúa en ",
            el("a",{href:segunda?"#/foundations/12/practica/4":"#/cursos/python-foundations-ii"},segunda?"Ver entrega final →":"Python Foundations II →")) : el("p",{class:"cierre-texto"},"Si ya conectaste tu proyecto, ",el("a",{href:"#/w01"},"entra directamente en W01"),".")),
        el("div",{class:"cierre-accion"},zonaCierre))),
    piePortada());
  pintar();
  if(python && !segunda && estado.config?.aulaWeb){
    solicitar("estado").then(({repo,siguiente:clave})=>{
      if(!repo || !zonaAvance.isConnected)return;
      const pasos=secuencias.flat();
      const hechos=new Set(repo.historial.map(h=>h.reto));
      const aprobados=pasos.filter(p=>hechos.has(p.clave)).length;
      if(aulaPrincipal){
        const paso=pasos.find(p=>p.clave===clave);
        if(paso)siguiente={href:paso.href,texto:(aprobados?"Continuar · ":"Empezar · ")+paso.titulo};
        else if(aprobados===pasos.length)siguiente={href:pasos.at(-1).href,texto:"Ver mi entrega final"};
        pintarAccesos();
      }
      poner(zonaAvance,el("p",{class:"nota-taller"},aprobados+"/"+pasos.length+" pasos completados"+(hechos.has("6")?" · Proyecto entregado ✓":"")));
    }).catch(()=>{});
  }
  if(python && (segunda || !estado.config?.aulaWeb) && leerPrefs().conexionPF) {
    leerPuente(zonaAvance).then(datos=>{
      if(!zonaAvance.isConnected)return;
      const logradas=unidades.filter(({id})=>{
        const d=datos[Number(id)];
        return d?.ok && (!d.cambio||d.anterior||id==="00");
      }).length;
      const entrega=datos[segunda?12:6];
      const aprobada=entrega?.ok&&(!entrega.cambio||entrega.anterior);
      poner(zonaAvance,el("p",{class:"nota-taller"},logradas+"/"+unidades.length+" prácticas aprobadas",
        aprobada?" · "+(logradas===unidades.length?"Curso completado ✓":"Entrega aprobada ✓"):""));
    }).catch(()=>poner(zonaAvance,el("p",{class:"nota-taller"},"Conecta el proyecto para ver tu avance.")));
  }
  return { titulo: curso.titulo, nodo, refrescar: async () => pintar() };
}

function fichaDatos(curso){
  const base="#/estructuras/01/";
  const unidad={id:"01",titulo:curso.etapas[0].titulo,base,href:curso.entrada,proyecto:"Smart Task Manager",
    descripcion:"Crea un registro de cinco campos. Muestra dos tareas en orden inverso y completa una sin cambiar la otra.",
    ejemplo:"El ID identifica la tarea aunque cambie de lugar.",terminal:"#27 | Leer | baja | Pendiente | Sin taller\n#14 | Leer | alta | Hecha | T01"};
  const segunda={id:"02",titulo:curso.etapas[1].titulo,base:"#/estructuras/02/",
    descripcion:"Recorre cuatro entradas. Conserva la primera versión de cada ID y señala las coincidencias de taller y título.",
    ejemplo:"La 14 sigue hecha. La 31 se acepta y queda para revisión.",
    terminal:"Entrada: [27, 14, 14, 31]\nAceptadas: [27, 14, 31]\nÍndices descartados: [2]\nRevisar: [31]"};
  const tercera={id:"03",titulo:curso.etapas[2].titulo,base:"#/estructuras/03/",
    descripcion:"Crea la 42, completa solo la 31 y elimina la 27. Consulta la agenda sin modificar la versión original.",
    ejemplo:"La consulta distingue una tarea ausente de una tarea pendiente.",
    terminal:"Alta 42: creada\nCompletar 31: completada\nEliminar 27: eliminada\nConsulta 27: ausente\nConsulta 31: #31 | Leer | media | Hecha | T01\nAgenda: [14, 31, 42]"};
  const cuarta={id:"04",titulo:curso.etapas[3].titulo,base:"#/estructuras/04/",
    descripcion:"Busca lecturas pendientes, ordena por prioridad y consulta la agenda completa mediante un índice por ID.",
    ejemplo:"La 31 ya está hecha. La 27 fue eliminada. La 49 encabeza las lecturas pendientes.",
    terminal:"Pendientes: [63, 58, 49, 47]\nPor prioridad: [49, 63, 47, 58]\nID 31: #31 | Leer | media | Hecha | T01\nID 27: ausente\nID 49: #49 | Leer notas | alta | Pendiente | T01"};
  const quinta={id:"05",titulo:curso.etapas[4].titulo,base:"#/estructuras/05/",
    descripcion:"Vincula tareas con talleres por su código y distingue una lectura libre de una referencia desconocida.",
    ejemplo:"La 47 pasa al taller de Datos. La 58 sigue libre y la 71 conserva un código que tienes que revisar.",
    terminal:"Cambio #47: vinculada\n#49 | Leer notas | T01 · Python\n#63 | Leer notas | T02 · Agentes\n#47 | Leer guía | T03 · Datos\n#58 | Leer | Sin taller\n#71 | Leer temario | Revisar T99"};
  const sexta={id:"06",titulo:curso.etapas[5].titulo,base:"#/estructuras/06/",
    descripcion:"Añade la agenda al menú de tu terminal. Completa una lectura por ID, filtra por taller y entrega la aplicación con pruebas.",
    ejemplo:"La 49 y la 63 comparten título. Solo completas la 49. Al volver al menú y entrar de nuevo, la 63 sigue pendiente.",
    terminal:"6. Agenda\nCompletar #49: completada\n#63 | Leer notas | T02 · Agentes | alta\n#47 | Leer guía | T03 · Datos | media\nFahrenheit: 77.0\nAcciones: 3\nÚltima: Agenda"};
  return fichaProyecto(curso,[unidad,segunda,tercera,cuarta,quinta,sexta],leerPrefs().dsRuta,{
    numero:"02", requisito:"Foundations II o experiencia equivalente",
    preparacion:"Necesitas manejar listas, módulos y funciones que devuelven valores. La descarga incluye la terminal anterior. Si ya tienes tu propia entrega, úsala sobre una copia.",
    anterior:"Foundations II", enlaceAnterior:"#/foundations/12/practica/4",
    cierre:"Comprueba las seis unidades y extrae tu aplicación en otra carpeta. El ZIP incluye la terminal, la colección de ejemplo, las pruebas y una guía para ejecutarla.",
    enlaceFinal:sexta.base+"practica/4", accionFinal:"Ver ensayo y entrega →",
    continuar:"#/cursos/python-persistence"
  });
}

function fichaPersistencia(curso){
  const unidad={id:"01",titulo:curso.etapas[0].titulo,base:"#/persistencia/01/",proyecto:"Knowledge Vault",
    descripcion:"Escribe las fichas en datos/agenda.txt. Cierra el programa y lee el informe desde otra carpeta.",
    ejemplo:"La agenda del segundo turno reemplaza a la primera. El ID distingue dos tareas con el mismo título.",
    terminal:"Informe guardado · 2 tareas.\n#81 | Revisar diseño | media | Pendiente | T03\n#72 | Revisar diseño | alta | Hecha | Sin taller"};
  const segunda={id:"02",titulo:curso.etapas[1].titulo,base:"#/persistencia/02/",
    descripcion:"Guarda las tareas y los talleres en JSON. Vuelve a abrir la agenda y completa una tarea por ID.",
    ejemplo:"La 49 ya estaba hecha. Completas la 63 y compruebas desde otra terminal que se conservan los cuatro talleres.",
    terminal:resultadoJSON};
  const tercera={id:"03",titulo:curso.etapas[2].titulo,base:"#/persistencia/03/",
    descripcion:"Crea un repositorio de tareas. Ensaya un turno en memoria y aplícalo a JSON con las mismas operaciones.",
    ejemplo:"Procesas cuatro pedidos. Solo el primero cambia una tarea. Al reabrir el archivo, la 47 sigue hecha.",
    terminal:resultadoTurno};
  const cuarta={id:"04",titulo:curso.etapas[3].titulo,base:"#/persistencia/04/",
    descripcion:"Relaciona las tareas con sus talleres en SQLite. Consulta las pendientes sin perder las que aún no tienen taller.",
    ejemplo:"Dos tareas se llaman Revisar diseño. La consulta conserva la 72 sin taller y muestra el nombre del taller de la 81.",
    terminal:resultadoSQL};
  const quinta={id:"05",titulo:curso.etapas[4].titulo,base:"#/persistencia/05/",
    descripcion:"Importa tres tareas desde JSON. Revierte el lote si hay un conflicto y repite la importación sin duplicar registros.",
    ejemplo:"La tarea 81 ya existía. Al corregir el ID, la agenda pasa de cinco a ocho tareas. El segundo intento con el mismo archivo añade cero filas.",
    terminal:resultadoMigracion};
  const sexta={id:"06",titulo:curso.etapas[5].titulo,base:"#/persistencia/06/",
    descripcion:"Prueba la agenda en JSON y SQLite. Recupera el turno desde una copia y entrega Knowledge Vault con sus pruebas.",
    ejemplo:"Seis casos comprueban la consulta, el cierre, la reversión y la entrega. El ensayo restaura ocho tareas y cinco talleres sin usar la base original.",
    terminal:resultadoPruebas};
  return fichaProyecto(curso,[unidad,segunda,tercera,cuarta,quinta,sexta],leerPrefs().ppRuta,{
    numero:"03", requisito:"Data Structures o una agenda con operaciones por ID",
    preparacion:"Trabaja sobre una copia de Smart Task Manager o usa la agenda de referencia. Antes de empezar, comprueba que puedes completar la tarea 49 sin cambiar la 63.",
    anterior:"Data Structures", enlaceAnterior:"#/estructuras/06/practica/4",
    cierre:"Tu entrega incluye el código de Knowledge Vault, el esquema de las tablas, datos de muestra y seis casos de prueba. Otra persona podrá repetir la migración y recuperar la agenda desde una copia.",
    enlaceFinal:sexta.base+"practica/4", accionFinal:"Ver la entrega final →",
    continuar:"#/cursos/python-data-processing", textoContinuar:"Continuar con Data Explorer →"
  });
}

function fichaProcesamiento(curso){
  const unidad={id:"01",titulo:curso.etapas[0].titulo,base:"#/procesamiento/01/",proyecto:"Data Explorer",
    descripcion:"Reconstruye la procedencia de un dato a partir de un catálogo CSV, un índice JSON y un texto con secciones.",
    ejemplo:"Dos tareas se llaman Revisar diseño. Solo la 81 tiene un taller asociado.",
    terminal:"#81 · Revisar diseño · T03\ntalleres.csv · registro 3 · Datos\nindice.json · documentos[0] · POL-D v02\npoliticas.txt · línea 3 · Materiales\nTrae tu computadora.\nEl taller incluye los datos de práctica."};
  const segunda={id:"02",titulo:curso.etapas[1].titulo,base:"#/procesamiento/02/",proyecto:"Data Explorer",
    descripcion:"Limpia los nombres y los códigos, distingue un cupo vacío de cero y conserva cada registro original.",
    ejemplo:"El nuevo envío escribe « t03 » y « 08 ». La agenda necesita el código T03 y el informe necesita una cantidad.",
    terminal:"#81 · turno.csv · registro 2\n' t03 ' → T03 · Datos · presencial · inicial\nPrecio 100 MXN · cupos ' 08 ' → 8\nPOL-D v02 · Materiales"};
  const tercera={id:"03",titulo:curso.etapas[2].titulo,base:"#/procesamiento/03/",proyecto:"Data Explorer",
    descripcion:"Recorre cada lote una sola vez. Reconoce duplicados y conserva el origen y los motivos de cada rechazo.",
    ejemplo:"De seis talleres, cuatro entran al catálogo. La tarea 81 sigue vinculada a T03 y a su política.",
    terminal:"6 recibidas · 4 aceptadas · 2 rechazadas\nCatálogo · T01, T02, T03, T04\ntalleres.csv · registro 5 · Negativo en cupos\ntalleres.csv · registro 6 · Falta nombre\n#81 · T03 · 8 cupos · POL-D v02"};
  const cuarta={id:"04",titulo:curso.etapas[3].titulo,base:"#/procesamiento/04/",proyecto:"Data Explorer",
    descripcion:"Prepara una política por taller admitido. Conserva su edición, las instrucciones y la ubicación del texto original.",
    ejemplo:"Cuatro documentos usan tres secciones. La tarea 81 recupera las dos instrucciones de Materiales.",
    terminal:"4 documentos preparados\n#81 · T03 · POL-D v02\npoliticas.txt · línea 3 · Materiales\nTrae tu computadora.\nEl taller incluye los datos de práctica."};
  const quinta={id:"05",titulo:curso.etapas[4].titulo,base:"#/procesamiento/05/",proyecto:"Data Explorer",
    descripcion:"Busca talleres por modalidad, nivel y plazas. Calcula el importe del grupo y muestra la política de cada opción.",
    ejemplo:"Dos personas buscan un taller virtual de nivel inicial. Ambas opciones tienen cupo y solo una entra en los 500 MXN.",
    terminal:"T01 · 180 × 2 = 360 MXN · Con cupo · Dentro del presupuesto\n  POL-P v03 · Acceso\nT02 · 300 × 2 = 600 MXN · Con cupo · Supera el presupuesto\n  POL-A v01 · Acceso\nRecomendadas · T01"};
  const sexta={id:"06",titulo:curso.etapas[5].titulo,base:"#/procesamiento/06/",proyecto:"Data Explorer",
    descripcion:"Exporta el catálogo y sus políticas. Explica los rechazos y comprueba que repetir el lote conserva los mismos talleres.",
    ejemplo:"Otra persona abre la entrega y recupera la consulta de Ana desde los archivos guardados.",
    terminal:"6 recibidas = 4 aceptadas + 2 rechazadas\ntalleres.csv · registro 5 · Negativo en cupos\ntalleres.csv · registro 6 · Falta nombre\n5 tareas · 4 talleres · 4 políticas\nCon cupo · T01, T02\nCon 500 MXN · T01"};
  return fichaProyecto(curso,[unidad,segunda,tercera,cuarta,quinta,sexta],leerPrefs().dpRuta,{
    numero:"04", requisito:"Knowledge Vault o la base de referencia incluida",
    preparacion:"En tu entrega anterior localiza la tarea 81 y comprueba a qué taller apunta. Puedes usar la copia de ejemplo incluida.",
    anterior:"Python Persistence", enlaceAnterior:"#/persistencia/06/practica/4",
    cierre:"Tu entrega incluye el código de Data Explorer, las fuentes de muestra y cuatro archivos JSON. Otra persona podrá revisar los rechazos, repetir la importación y cotizar los talleres desde una carpeta nueva.",
    enlaceFinal:sexta.base+"practica/4", accionFinal:"Ver la entrega final →"
  });
}

function fichaProyecto(curso,unidades,ruta,info){
  const base=unidades[0].base;
  const nombre=unidades[0].proyecto;
  const portada=["python-persistence","python-data-processing"].includes(curso.id)
    ? el("div",{class:"pf-portada "+(curso.id==="python-persistence"?"pp-tortuga":"dp-grulla"),role:"img","aria-label":curso.imagen.alt})
    : el("img",{class:"pf-portada",src:curso.imagen.src,alt:curso.imagen.alt,width:curso.imagen.ancho,height:curso.imagen.alto});
  const practicaActual=(unidades.find(u=>ruta?.startsWith(u.base))?.base||base)+"practica";
  const {lista,proyecto}=recorridoPython(unidades,curso.etapas,ruta);
  const titulo=el("h2",{id:"titulo-etapas",tabindex:-1},"Tu recorrido");
  navPortada(el("a",{href:"#/"},"← Todos los cursos"),el("button",{type:"button",onclick:irA(titulo)},"Recorrido"),el("a",{href:practicaActual},"Conectar proyecto →"));
  const avance=el("p",{class:"nota-taller"},"Python 3.11+ · "+info.requisito);
  const nodo=el("div",{class:"portada pagina-curso ficha-python"},
    el("section",{class:"portada-seccion portada-hero"},el("div",{class:"ficha-curso"},el("div",{class:"pf-hero"},
      el("div",null,el("p",{class:"rotulo"},curso.numero+" / "+curso.tarjeta.nivel),el("h1",null,"Python ",el("span",{class:"acento-agente"},curso.titulo.replace(/^Python /,""))),
      el("p",{class:"portada-lead"},curso.resumen),
      accesoCurso(curso,{inicio:"Empezar la unidad 01",junto:el("button",{class:"ver-ruta",type:"button",onclick:irA(titulo)},"Ver recorrido ↓")}),
      el("div",{class:"pf-paso"},el("strong",null,"Proyecto "+info.numero+" · "+nombre),el("a",{href:practicaActual},"Traer mi entrega o descargar la base →")),avance),
      portada))),
    el("section",{class:"portada-seccion recorrido-taller"},el("div",{class:"pf-programa"},
      el("header",{class:"seccion-cabecera"},titulo,el("span",{class:"pf-cuenta"},unidades.length===1?"1 unidad disponible de "+curso.etapas.length:unidades.length+" de "+curso.etapas.length+" unidades disponibles")),
      el("div",{class:"curso-proyecto"},lista,proyecto))),
    el("section",{class:"portada-seccion recursos-taller"},el("h2",null,"Material del curso"),
      el("details",{class:"recurso-taller"},el("summary",null,"Antes de empezar"),el("div",{class:"detalle-taller"},
        el("p",null,info.preparacion),
        el("a",{href:info.enlaceAnterior},"Revisar la entrega de "+info.anterior+" →"))),
      el("details",{class:"recurso-taller"},el("summary",null,"Archivos y prácticas"),el("div",{class:"detalle-taller"},el("p",null,"Cada unidad incluye ocho microlecciones, un visor, tres retos, una misión, ocho laboratorios y un desafío de transferencia. Comprueba cada cambio en tu terminal."),
        el("a",{href:practicaActual},"Preparar el proyecto →"))),
      el("details",{class:"recurso-taller"},el("summary",null,"Entrega final · "+nombre),el("div",{class:"detalle-taller"},
        el("p",null,info.cierre),
        el("a",{href:info.enlaceFinal},info.accionFinal),
        info.continuar?el("p",null,el("a",{href:info.continuar},info.textoContinuar||"Continuar con mi agenda en Python Persistence →")):null))),piePortada());
  return {titulo:curso.titulo,nodo};
}
