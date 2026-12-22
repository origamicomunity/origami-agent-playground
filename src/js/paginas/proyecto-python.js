import { estado } from "../estado.js";
import { solicitar } from "./aula.js";
import { casosSesion, pantallaSesion } from "../persistente.js";
import { pantallaMenu, pruebas } from "../menu.js";
import { conversacion } from "../sesion.js";
import { pantalla5 } from "../calculadora.js";
import { salidaPerfil } from "../perfil.js";
import { pantalla as arranque } from "../arranque.js";
import { leerPuente } from "../puente.js";
import { el } from "../dom.js";

function salidaUnidad(u){
  if(u.terminal)return u.terminal;
  switch(u.id){
    case "00": return "Python Command Center";
    case "01":
    case "02": {
      const ancho=u.id==="02"?44:36;
      const barra="=".repeat(ancho);
      const titulo="PYTHON COMMAND CENTER";
      return [barra," ".repeat(Math.floor((ancho-titulo.length)/2))+titulo,barra,"","Bienvenido a tu centro de comandos."].join("\n");
    }
    case "03": return arranque(3);
    case "04": return salidaPerfil(4);
    case "05": return pantalla5(4);
    case "06": return conversacion(4);
    case "07": return pantallaMenu(3,pruebas[5]);
    case "08": return pantallaSesion(3,casosSesion(3)[1]);
    case "12": return "$ python -m centro.pruebas\nPruebas correctas.\n$ python -m centro\n…\nHasta pronto.\nAcciones: 4\nÚltima: Consultar información";
    case "11": return '$ python -c "import operaciones"\n$ python pruebas.py\nPruebas correctas.\n$ python comprobar.py 11';
    case "10": return "Celsius: frío\nTemperatura inválida.\n\nMENÚ\n…\nOpción: 3\nCelsius: 25\nFahrenheit: 77.0\n…\nAcciones: 1\nÚltima: Convertir temperatura";
    case "09": return ">>> convertir(25)\n77.0\n>>> convertir(25) + 1\n78.0\n>>> saludar(\"Ana\")\n'Hola, Ana.'";
    default: return u.ejemplo;
  }
}

function svg(tag,atributos,...hijos){
  const nodo=document.createElementNS("http://www.w3.org/2000/svg",tag);
  for(const [k,v] of Object.entries(atributos))nodo.setAttribute(k,v);
  nodo.append(...hijos);
  return nodo;
}
function activar(nodo,accion){
  nodo.setAttribute("role","button");
  nodo.setAttribute("tabindex","0");
  nodo.addEventListener("click",()=>accion(false));
  nodo.addEventListener("keydown",e=>{
    if(e.key==="Enter"||e.key===" "){
      e.preventDefault();
      accion(true);
    }
  });
}
function abanico(etapas,unidades,elegir){
  const dibujo=svg("svg",{viewBox:"0 0 440 258",role:"group","aria-label":"Elegí una unidad en el abanico"});
  const punto=(a,r)=>[220+Math.sin(a)*r,224-Math.cos(a)*r];
  const paso=2.886/etapas.length;
  const pliegues=etapas.map(({id,titulo},k)=>{
    const a=(k-(etapas.length-1)/2)*paso,d=paso/2;
    const i=unidades.findIndex(u=>u.id===id);
    const texto=id+" · "+titulo+(i<0?" · Próximamente":"");
    const [x,y]=punto(a,196);
    const grupo=svg("g",{"aria-label":texto,"data-unidad":id},svg("title",{},texto));
    const izq=punto(a-d,26),der=punto(a+d,26),pico=punto(a,180);
    const triangulo=(p,q,r,color)=>svg("polygon",{points:[p,q,r].join(" "),fill:"var(--"+color+")"});
    grupo.append(svg("polygon",{points:[izq,punto(a-d,210),punto(a+d,210),der].join(" "),fill:"transparent"}),
      triangulo(izq,punto(a-d,153),pico,"cara"),
      triangulo(izq,pico,der,"sombra"),
      triangulo(der,punto(a+d,153),pico,"luz"),
      svg("text",{x,y,dy:4,"text-anchor":"middle",fill:"currentColor"},id));
    dibujo.append(grupo);
    if(i<0){
      grupo.setAttribute("aria-disabled","true");
      return null;
    }
    const elevar=()=>grupo.setAttribute("transform","translate("+Math.sin(a)*11+" "+(-Math.cos(a)*11)+")");
    const reposar=()=>grupo.getAttribute("aria-pressed")==="true"?elevar():grupo.removeAttribute("transform");
    grupo.addEventListener("pointerenter",elevar);
    grupo.addEventListener("pointerleave",reposar);
    activar(grupo,()=>elegir(i));
    grupo.addEventListener("keydown",e=>{
      const j={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:unidades.length-1}[e.key];
      if(!unidades[j])return;
      e.preventDefault();
      elegir(j);
      dibujo.querySelector('[data-unidad="'+unidades[j].id+'"]').focus({preventScroll:true});
    });
    return actual=>{
      grupo.setAttribute("aria-pressed",String(actual===i));
      grupo.setAttribute("tabindex",actual===i?"0":"-1");
      reposar();
    };
  });
  return {dibujo,seleccionar:i=>pliegues.forEach(actualizar=>actualizar?.(i))};
}

export function proyectoPython(unidades,etapas,ruta,alSeleccionar){
  const terminal=el("pre",{tabindex:0});
  const piloto=unidades[0].base==="#/foundations/00/";
  let versiones={};
  const fuente=el("small",{class:"pf-fuente"});
  function salidaActual(u){
    const propia=versiones[Number(u.id)]?.version;
    fuente.hidden=!piloto || (Number(u.id)>2 && !estado.config?.aulaWeb);
    fuente.textContent=propia?"Mi última versión comprobada":"Ejemplo del curso";
    terminal.textContent=propia?.salida ?? salidaUnidad(u);
    terminal.scrollTo(0,0);
  }
  const titulo=el("h3"),descripcion=el("p",{class:"ejemplo"}),objetivo=el("p",{class:"objetivo"}),accion=el("a"),etiqueta=el("span");
  const select=el("select",{"aria-label":"Elegir unidad",onchange:()=>mostrar(unidades.findIndex(u=>u.id===select.value))},
    etapas.map(({id,titulo,estado})=>el("option",{value:id,disabled:estado!=="disponible"},
      id+" · "+titulo+(estado==="disponible"?"":" · Próximamente"))));
  const atras=el("button",{type:"button","aria-label":"Unidad anterior",onclick:()=>mostrar(actual-1)},"←");
  const adelante=el("button",{type:"button","aria-label":"Unidad siguiente",onclick:()=>mostrar(actual+1)},"→");
  const selector=abanico(etapas,unidades,mostrar);
  const nombre=unidades[0].proyecto|| (unidades[0].id==="00"?"Terminal interactiva":"Python Command Center");
  const proyecto=el("aside",{class:"proyecto-python","aria-label":"Tu proyecto · "+nombre},
    el("div",{class:"pp-marca"},el("img",{src:"/origami.png",alt:"Origami"}),el("div",null,el("small",null,"Tu proyecto"),nombre)),
    el("div",{class:"fan"},selector.dibujo,el("span",{class:"note"},"Elegí un pliegue")),
    el("div",{class:"row"},el("label",null,etiqueta," ⌄",select),el("div",{class:"controls"},atras,adelante)),
    el("div",{"aria-live":"polite"},titulo,descripcion,objetivo),piloto?fuente:null,terminal,accion);
  let actual=0;
  function mostrar(i){
    if(!unidades[i])return;
    actual=i;
    const u=unidades[i],n=Number(u.id);
    select.value=u.id;
    etiqueta.textContent="Unidad "+u.id;
    atras.disabled=i===0;adelante.disabled=i===unidades.length-1;
    titulo.textContent=u.titulo;descripcion.textContent=u.ejemplo;
    const integrada=piloto && estado.config?.aulaWeb;
    accion.href=integrada||n===0?u.href:u.base+"practica";
    accion.textContent=(integrada||n===0?"Abrir unidad "+u.id:"Ir a la práctica "+u.id)+" ↗";
    objetivo.textContent=u.descripcion;
    selector.seleccionar(i);
    alSeleccionar(i);
    terminal.setAttribute("aria-label","Salida de la unidad "+u.id);
    salidaActual(u);
  }
  mostrar(Math.max(0,unidades.findIndex(u=>ruta?.startsWith(u.base))));
  if(piloto && !estado.config?.aulaPrincipal)queueMicrotask(async()=>{
    try{
      const zona=el("div",{"data-unidad":"0"});
      versiones=estado.config?.aulaWeb ? (await solicitar("estado")).versiones || {} : await leerPuente(zona);
      if(proyecto.isConnected)salidaActual(unidades[actual]);
    }catch{ /* El ejemplo sigue disponible sin una conexión local. */ }
  });
  return {proyecto,mostrar};
}
