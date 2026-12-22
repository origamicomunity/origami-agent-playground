import { el } from "./js/dom.js";
import { resaltar } from "./js/codigo.js";
import { nombresUnidad, secuencias } from "./js/paginas/pasos-foundations.js";

const trazos = {
  libro: "M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14",
  editor: "m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18",
  rama: "M6 8v8m0-8a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm12-8a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0 0v1q0 4-6 4t-6 3",
  play: "M7 4v16l13-8Z",
  indice: "M8 5h13M8 12h13M8 19h13M3 5h.4M3 12h.4M3 19h.4",
  cerrar: "M6 6l12 12M6 18 18 6",
  flecha: "M4 12h16m-6-6 6 6-6 6"
};
function icono(nombre){
  const ns="http://www.w3.org/2000/svg";
  const svg=document.createElementNS(ns,"svg");
  const ruta=document.createElementNS(ns,"path");
  svg.setAttribute("viewBox","0 0 24 24");
  svg.setAttribute("aria-hidden","true");
  svg.setAttribute("class","doble-icono");
  ruta.setAttribute("d",trazos[nombre]);
  svg.append(ruta);
  return svg;
}

function indiceCurso(indice,barra){
  const cerrar=el("button",{type:"button","aria-label":"Cerrar índice"},icono("cerrar"));
  const dialogo=el("dialog",{class:"doble-menu","aria-label":"Índice del curso"},
    el("header",null,el("strong",null,"Python Foundations I"),cerrar),indice);
  const abrir=el("button",{type:"button",class:"doble-abrir","aria-haspopup":"dialog",
    onclick:()=>dialogo.showModal()},icono("indice"),"Índice");
  cerrar.onclick=()=>dialogo.close();
  dialogo.onclick=e=>{
    if(e.target.closest("a"))dialogo.close();
    if(e.target!==dialogo)return;
    const r=dialogo.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialogo.close();
  };
  barra.append(abrir);
  return dialogo;
}

const seccion=(tipo,etiqueta)=>el("h2",{class:"doble-seccion"},icono(tipo),etiqueta);

function cabecera(unidad,tema,titulo,acciones){
  return el("header",{class:"doble-tema"},
    el("div",{class:"doble-barco","aria-hidden":"true"},
      el("img",{src:"/cursos/origami-barco.webp",alt:"",width:1440,height:655})),
    el("div",{class:"doble-titulo"},
      el("p",null,unidad,el("span",null,tema)),titulo),acciones);
}

function ejercicios(u,paso){
  const lista=secuencias[u];
  const numero=lista.indexOf(paso)+1;
  return el("nav",{class:"doble-pasos","aria-label":"Ejercicios de la unidad"},
      el("span",null,"Ejercicio "+numero+" de "+lista.length),
      el("ol",{class:"breve-ruta"},lista.map(({titulo,clave,href},i)=>
        el("li",null,el("a",{href,title:titulo,"aria-current":i+1===numero?"step":null,
          "aria-label":"Ejercicio "+(i+1)+" · "+titulo},
          String(i+1).padStart(2,"0"),el("span",{"data-clave":clave}))))));
}

function columnas(pagina){
  const {nodo,unidad,paso}=pagina;
  const teoria=nodo.querySelector(".breve-teoria");
  const ejemplo=teoria.querySelector(".breve-ejemplo pre");
  if(ejemplo){
    const titulo=ejemplo.previousElementSibling;
    if(titulo)titulo.textContent="Ejemplo";
    // resaltar() trabaja de a una línea: así un comentario o una comilla no afecta a las siguientes.
    ejemplo.replaceChildren(...ejemplo.textContent.split("\n").flatMap((linea,i)=>i?["\n",resaltar(linea)]:[resaltar(linea)]));
  }
  const panel=el("div",{class:"doble-panel"},
    el("section",{id:"lectura",class:"doble-lectura","aria-label":"Teoría"},
      seccion("libro","Teoría"),teoria,...nodo.querySelectorAll(".breve-mas")),
    el("section",{id:"practica",class:"doble-practica","aria-label":"Práctica"},
      seccion("editor","Práctica"),nodo.querySelector(".au")));
  // En pantallas pequeñas cambiamos qué se ve sin reiniciar el editor ni input().
  const botones=["Teoría","Práctica"].map((texto,i)=>el("button",{type:"button",
    "aria-controls":panel.children[i].id,onclick:()=>elegir(i)},
    icono(i?"editor":"libro"),texto));
  function elegir(i){
    const volver=panel.isConnected && panel.getBoundingClientRect().top<0;
    panel.classList.toggle("practicando",i===1);
    botones.forEach((b,j)=>b.setAttribute("aria-pressed",String(i===j)));
    if(volver)selector.scrollIntoView({block:"start"});
  }
  const selector=el("div",{class:"doble-selector",role:"group","aria-label":"Vista del ejercicio"},botones);
  elegir(0);
  panel.firstChild.append(el("button",{class:"doble-empezar",type:"button",onclick:()=>{
    elegir(1);
    botones[1].focus({preventScroll:true});
    selector.scrollIntoView({block:"start"});
  }},"Ir a la práctica",icono("flecha")));
  nodo.replaceChildren(cabecera("Unidad 0"+unidad,nombresUnidad[unidad],nodo.querySelector("h1"),ejercicios(unidad,paso)),selector,panel);
}

function presentacion(){
  const video=el("video",{src:"/media/presentacion.mp4",poster:"/media/portada.webp",
    playsinline:"",preload:"none","aria-label":"Presentación de Python Command Center, sin audio"});
  const aviso=el("p",{class:"inicio-aviso",role:"status"});
  const abrir=el("button",{type:"button",class:"inicio-portada",onclick:()=>reproducir(0)},
    el("span",{class:"inicio-play"},icono("play")),"Ver presentación",el("time",{datetime:"PT33S"},"0:33"));
  async function reproducir(segundo){
    aviso.textContent="";
    try{
      video.currentTime=segundo;
      video.controls=true;
      await video.play();
      abrir.hidden=true;
      if(segundo)video.scrollIntoView({block:"center"});
      video.focus({preventScroll:true});
    }catch(error){
      if(error.name==="AbortError")return;
      video.controls=false;
      abrir.hidden=false;
      aviso.textContent="No se pudo reproducir el video. Puedes leer el recorrido aquí debajo.";
    }
  }
  video.onended=()=>{
    video.controls=false;
    video.load();
    abrir.hidden=false;
  };
  const temas=[
    [4,"Conexión","Crea un repositorio vacío y dale acceso a Origami solo a ese repositorio."],
    [11,"Primer mensaje",'En main.py, añade tu nombre al título con print() y pulsa Ejecutar para ver el resultado.'],
    [18,"Entrega","Pulsa Comprobar y enviar. Si tu código pasa las pruebas, se guarda un commit en GitHub."],
    [25,"Proyecto final","La terminal pide un nombre y dos cantidades. Con 17 piezas en grupos de 4, Luz forma 4 grupos y le sobra una pieza."]
  ];
  return el("section",{class:"inicio-demo","aria-label":"Presentación del proyecto"},
    seccion("editor","Lo que vas a construir"),
    el("p",null,"Vas a crear una terminal en Python. Empiezas con un mensaje y terminas con un programa que pide datos, calcula y genera un informe."),
    el("div",{class:"inicio-video"},video,abrir),aviso,
    el("details",{class:"inicio-capitulos"},el("summary",null,"Contenido del video"),
      temas.map(([t,nombre,descripcion])=>el("div",null,
        el("button",{type:"button",onclick:()=>reproducir(t),"aria-label":"Ver "+nombre+" desde el segundo "+t},
          "0:"+String(t).padStart(2,"0")," · ",nombre),
        el("p",null,descripcion)))));
}

function preparar({nodo}){
  const resumen=el("div",{class:"inicio-resumen"},
    el("span",null,icono("libro"),secuencias.length+" unidades"),
    el("span",null,icono("editor"),secuencias.flat().length+" ejercicios"));
  nodo.replaceChildren(
    cabecera("Paso 0","Configuración inicial",nodo.querySelector("h1"),resumen),
    el("div",{class:"doble-panel inicio-panel"},
      el("section",{class:"inicio-cuenta","aria-label":"Configuración del repositorio"},
        seccion("rama","Conexión con GitHub"),nodo.querySelector(".au")),
      presentacion()));
}

export function presentarEjercicio(pagina){
  const lateral=document.getElementById("lateral");
  const barra=document.querySelector(".barra-superior");
  const {indice,paso,conexion}=pagina??{};
  barra.querySelector(".doble-abrir")?.remove();
  document.body.classList.toggle("vista-doble",Boolean(paso||conexion));
  if(!pagina)return;
  if(!paso && !conexion){
    lateral.replaceChildren(indice);
    return;
  }
  lateral.replaceChildren(indiceCurso(indice,barra));
  if(conexion)preparar(pagina);
  else columnas(pagina);
}
