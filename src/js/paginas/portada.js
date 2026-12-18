import { casosSesion, pantallaSesion } from "../persistente.js";
import { pantallaMenu, pruebas } from "../menu.js";
import { conversacion } from "../sesion.js";
import { pantalla5 } from "../calculadora.js";
import { salidaPerfil } from "../perfil.js";
import { pantalla as arranque } from "../arranque.js";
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

function accesoCurso(curso, { conNombre = false, junto = null, inicio = null } = {}) {
  if (curso.estado !== "disponible") return el("p", { class: "nota" }, "Próximamente: todavía no está disponible.");
  const seguir = continuarCurso(curso);
  const nombre = conNombre ? " el " + curso.numero : "";
  return el("div", { class: "acceso-curso" },
    el("div", { class: "acceso-fila" },
      el("a", { class: "boton-principal", href: seguir ? seguir.ruta : curso.entrada },
        (seguir ? "Continuar" + (nombre || " donde quedaste") : inicio || "Empezar" + (nombre || " el curso")) + " →"),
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

const unidadPython = "#/foundations/01/";

function materialPython(curso, recurso) {
  const programa = curso.etapas.map(e => {
    const activa = e.estado === "disponible";
    const href = ["01","02","03","04","05","06","07","08"].includes(e.id) ? "#/foundations/"+e.id+"/teoria" : "#/foundations/"+e.id+"/1";
    return el("a",{class:"pf-fila",href},
      el("span",{class:"pf-id"},e.id),el("strong",null,e.titulo),
      el("span",{class:"pf-ir"},activa ? "Abrir →" : "Ver plan →"));
  });
  return [
    recurso("Requisitos y herramientas",
      el("dl",{class:"curso-ficha"},curso.ficha.map(f=>[el("dt",null,f.etiqueta),el("dd",null,rico(f.valor))])),
      el("a",{href:curso.entrada},"Preparar mi primera ejecución →")),
    recurso("Proyecto y código de partida",
      el("p",null,"En el primer reto cambiarás el título a mayúsculas. Busca esta línea en tu archivo y conserva las marcas que indican dónde trabajar."),
      el("div",{class:"pf-consola"},el("span",null,"main.py  /  Reto 1.1"),
        el("pre",{tabindex:"0"},'print("Python Command Center")')),
      el("a",{href:unidadPython+"practica"},"Conectar el proyecto →")),
    recurso("Programa completo · "+curso.etapas.length+" unidades",
      el("p",null,"Las unidades 00 a 08 están disponibles. En las siguientes puedes consultar el plan de estudio."),
      el("div",{class:"pf-modulo"},programa))
  ];
}

// El recorrido y la vista previa comparten el orden y las rutas del catálogo.
function unidadesPython(curso) {
  const textos = {
    "00": ["Ejecuta tu primer programa", "Guarda y ejecuta un archivo de Python para ver tu primer mensaje en la terminal.",
      "Tu programa muestra su nombre y termina. Así compruebas que Python funciona."],
    "01": ["Salida con print()", "Construye la pantalla de bienvenida con un título, dos barras y un saludo.",
      "Con varias llamadas a print() dibujas un marco de 36 signos y añades un saludo."],
    "02": ["Texto y formato", "Mejora la misma pantalla. Genera las barras y centra el título sin contar espacios a mano.",
      "El marco pasa de 36 a 44 columnas. El método center() reparte los espacios a ambos lados del título."],
    "08": ["Listas y bucles","Usa varias herramientas sin reiniciar la terminal y consulta tu historial al salir.",
      "Ana Sol saluda, consulta la información y sale. El menú vuelve tras cada acción y el cierre muestra qué herramienta abrió al final."],
    "07": ["Condicionales","Abre un menú de cinco opciones y decide qué datos necesita cada herramienta.",
      "Inés elige la opción 3. La terminal convierte 25 °C a 77 °F sin preguntar por las piezas de la calculadora."],
    "06": ["Entrada de datos con input()","Pide un nombre y dos cantidades para que cada persona reciba su propio informe.",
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
    return {id:e.id,titulo,descripcion,ejemplo,base,href:e.id==="00"?curso.entrada:base+"teoria"};
  });
}

function recorridoPython(unidades) {
  const secciones=[["teoria","Teoría"],["practica","Práctica"],["repaso","Preguntas de repaso"]];
  return el("ol",{class:"unidades-python"},unidades.map(u=>
    el("li",null,
      el("h3",null,el("a",{href:u.href},
        el("span",{class:"numero-unidad"},"Unidad "+u.id),
        el("span",null,u.titulo),el("span",{"aria-hidden":"true"},"→"))),
      el("p",null,u.descripcion),
      u.id==="00" ? null : el("nav",{"aria-label":"Secciones de la unidad "+u.id},
        secciones.map(([ruta,nombre])=>el("a",{href:u.base+ruta,"aria-label":nombre+" de la unidad "+u.id},nombre))))));
}

function proyectoPython(unidades) {
  const descripcion=el("p");
  const terminal=el("pre",{tabindex:"0"});
  const nombre=el("span");
  const accion=el("a");
  function mostrar(u) {
    botones.forEach((b,i)=>b.setAttribute("aria-pressed",String(unidades[i]===u)));
    descripcion.textContent=u.ejemplo;
    nombre.textContent="Unidad "+u.id+" · Salida en la terminal";
    const ancho=u.id==="02"?44:36;
    const barra="=".repeat(ancho);
    const titulo="PYTHON COMMAND CENTER";
    terminal.textContent=u.id==="08"?pantallaSesion(3,casosSesion(3)[1],true,false):u.id==="07"?pantallaMenu(3,pruebas[5]):u.id==="06"?conversacion(4):u.id==="05"?pantalla5(4):u.id==="04"?salidaPerfil(4):u.id==="03"?arranque(3):u.id==="00"?"Python Command Center":
      [barra," ".repeat(Math.floor((ancho-titulo.length)/2))+titulo,barra,"","Bienvenido a tu centro de comandos."].join("\n");
    accion.href=u.id==="00"?u.href:u.base+"practica";
    accion.textContent=u.id==="00"?"Abrir la primera ejecución →":"Ir a la práctica de la unidad "+u.id+" →";
  }
  const botones=unidades.map(u=>el("button",{type:"button",onclick:()=>mostrar(u)},"Unidad "+u.id));
  const ultima=leerPrefs().pfRuta || "";
  mostrar(unidades.find(u=>ultima.startsWith(u.base)) || unidades[0]);
  return el("aside",{class:"caso-taller proyecto-python"},
    el("p",{class:"rotulo"},"Tu proyecto"),
    el("h3",{class:"nombre-proyecto"},"Python Command Center"),
    el("p",null,"Compara cómo cambia tu programa en cada unidad."),
    el("div",{class:"selector-unidad",role:"group","aria-label":"Vista previa por unidad"},botones),
    el("div",{"aria-live":"polite"},descripcion,el("div",{class:"pf-consola"},nombre,terminal)),accion);
}

// Página de un curso (#/cursos/<id>): todo lo del curso, aparte de la portada. Desde aquí se empieza o se continúa.
export function paginaCurso(id) {
  const P = estado.cursos.portada;
  const T = P.pagina_curso;
  const curso = estado.cursos.cursos.find((c) => c.id === id);
  const disponible = curso.estado === "disponible";
  const python = curso.id === "python-foundations";
  const tituloEtapas = el("h2", { id: "titulo-etapas", tabindex: "-1" }, "Tu recorrido");
  navPortada(
    el("a", { href: "#/" }, el("span", { "aria-hidden": "true" }, "← "), T.volver),
    (curso.etapas || []).length ? el("button", { type: "button", onclick: irA(tituloEtapas) }, "Recorrido") : null,
    python ? el("a",{href:unidadPython+"practica"},"Conectar proyecto →") : curso.clonar && estado.config.repo_url ? el("a", { href: estado.config.repo_url, rel: "noopener noreferrer", target: "_blank" }, "Repositorio ↗") : null);
  const zonaHero = el("div", { class: "acciones" });
  const zonaAvance = el("div", { class: "zona-avance" });
  const zonaCierre = el("div", { class: "acciones" });
  const pintar = pintorConFirma(() => {
    poner(zonaHero, accesoCurso(curso, {inicio:python ? "Empezar la unidad 00" : "Empezar con la preparación", junto:el("button",{class:"ver-ruta",type:"button",onclick:irA(tituloEtapas)},"Ver recorrido ↓")}));
    poner(zonaAvance, avanceCurso(curso));
    poner(zonaCierre, disponible ? accesoCurso(curso) : null);
  });
  const palabras = curso.titulo.split(" ");
  const corte = python ? 1 : 2;
  const unidades = python ? unidadesPython(curso) : [];
  const pasos = [
    [curso.entrada, "01", "Prepara tu entorno", "Instala las herramientas, descarga el proyecto y conecta tu terminal con Origami."],
    ["#/python", "Opcional", "Repasa Python", "Si necesitas practicar funciones, diccionarios o errores, empieza por estos ejemplos."],
    ["#/w01", "02", "Conecta el agente al modelo", "Completa tres funciones en provider.py y comprueba cada una desde la terminal."],
    ["#/w01/ver", "03", "Observa la ejecución", "Sigue la pregunta paso a paso y revisa la respuesta que devuelve el simulador."]
  ];
  const recurso = (texto, ...contenido) => el("details",{class:"recurso-taller"},
    el("summary",null,texto), el("div",{class:"detalle-taller"},contenido));
  const valorMetrica = (m) => (m.desde === "retos" ? String(retosW01().length) : m.desde === "etapas" ? String((curso.etapas || []).length) : m.valor);
  const nodo = el("div", { class: "portada pagina-curso" + (python ? " ficha-python" : "") },
    el("section", { class: "portada-seccion portada-hero", "aria-labelledby": "titulo-curso" },
      el("div", {class:"ficha-curso"},
        el("div", {class:"pf-hero"},
          el("div", null,
            el("p",{class:"rotulo"}, (python ? "Bloque 01" : curso.numero) + "   /   " + curso.tarjeta.nivel),
            el("h1", {id:"titulo-curso"}, palabras.slice(0,corte).join(" ") + " ", el("span",{class:"acento-agente"}, palabras.slice(corte).join(" "))),
            el("p", {class:"portada-lead"}, rico(curso.resumen)),
            zonaHero, zonaAvance,
            el("p",{class:"nota-taller"},"Python 3.11+  ·  Git  ·  Editor de código")),
          el("img",{class:"pf-portada",src:curso.tarjeta.src,alt:curso.tarjeta.alt,width:1440,height:655})))),
    el("section",{class:"portada-seccion recorrido-taller","aria-labelledby":"titulo-etapas"},
      el("div",{class:"pf-programa"},
        el("header",{class:"seccion-cabecera"},tituloEtapas,
          el("span",{class:"pf-cuenta"},python ? unidades.length+" unidades disponibles" : "W01 disponible · "+retosW01().length+" retos")),
        el("div",{class:"curso-proyecto"},
          python ? recorridoPython(unidades) : el("ol",{class:"ruta-agente"},pasos.map(([href,num,nombre,descripcion])=>
            el("li",null,el("a",{href},el("span",{class:"paso-id"},num),
              el("div",null,el("strong",null,nombre),el("p",null,descripcion)),
              el("span",{"aria-hidden":"true"},"→"))))),
          python ? proyectoPython(unidades) : el("aside",{class:"caso-taller"},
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
          python ? el("p",{class:"cierre-texto"},"Si ya ejecutaste tu primer programa, ",el("a",{href:unidadPython+"teoria"},"entra en la unidad 01"),".") : el("p",{class:"cierre-texto"},"Si ya conectaste tu proyecto, ",el("a",{href:"#/w01"},"entra directamente en W01"),".")),
        el("div",{class:"cierre-accion"},zonaCierre))),
    piePortada());
  pintar();
  return { titulo: curso.titulo, nodo, refrescar: async () => pintar() };
}
