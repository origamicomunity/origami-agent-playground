import { estado } from "../estado.js";
import { el, rico } from "../dom.js";
import { aula, solicitar, marcarAvance } from "./aula.js";
import { pasosCurso, nombresUnidad, secuencias, pendienteUnidad, rutaConexion, extrasPrint } from "./pasos-foundations.js";
import { lecciones as temasPrint } from "../microlecciones.js";

const ficha="#/cursos/python-foundations";
const texto=t=>el("p",null,rico(t));
const nav=(href,t,activo=false)=>el("a",{class:"item-nav",href,"aria-current":activo?"page":null},t);

function menu(u,paso,recurso){
  const grupo=(nombre,abierto,hijos)=>el("details",{class:"pf-grupo",open:abierto},
    el("summary",null,nombre),el("ul",null,hijos.map(h=>el("li",null,h))));
  const boton=el("button",{type:"button",class:"pf-temas","aria-controls":"indice-unidad","aria-expanded":"false"},"Unidad 0"+u+" · "+nombresUnidad[u]);
  boton.onclick=()=>boton.setAttribute("aria-expanded",String(boton.getAttribute("aria-expanded")!=="true"));
  const raiz="#/foundations/0"+u+"/";
  const recursos=[["repaso","Diagnóstico"],["teoria/9","Visor interactivo"],["teoria/10","Glosario"],["repaso/9","Predicciones"],["repaso/10","Evaluación final"]];
  return el("div",{class:"u-indice breve-menu"},boton,el("div",{id:"indice-unidad"},
    el("a",{class:"item-nav pf-volver",href:estado.config?.pilotoOnline && !estado.config.aulaPrincipal?rutaConexion():ficha},el("img",{src:"/cursos/origami-barco.webp",alt:"",width:228,height:104}),
      el("span",null,"← Python Foundations I")),
    el("p",{class:"pf-unidad"},"Unidad 0"+u+" · "+nombresUnidad[u]),
    el("ol",{class:"breve-ruta",start:0,"aria-label":"Pasos de la unidad"},
      el("li",{class:"breve-preparar"},nav(rutaConexion(u),[el("span",{class:"breve-num"},0),"Conectar repositorio",
        el("span",{"data-conexion-pf":"",class:"breve-estado"})],paso===0)),
      secuencias[u].map(({titulo,href,clave},i)=>
      el("li",null,nav(href,[el("span",{class:"breve-num"},i+1),titulo,
        el("span",{"data-clave":clave})],paso===i+1)))),
    u?grupo("Recursos y repaso",Boolean(recurso),recursos.map(([url,t])=>nav(raiz+url,t,recurso===url))):null,
    estado.config?.pilotoOnline?grupo("Todas las unidades",false,secuencias.map((lista,i)=>
      el("a",{class:"item-nav",href:lista[0].href,"data-ir-unidad":i},
        "0"+i+" · "+nombresUnidad[i],el("span",{class:"breve-estado","data-avance-unidad":i})))):el("a",{class:"item-nav pf-plan",href:u===6?"#/cursos/python-foundations-ii":secuencias[u+1][0].href},
      u===6?"Python Foundations II →":"Unidad 0"+(u+1)+" · "+nombresUnidad[u+1]+" →")));
}

export function paginaConexion(u){
  const titulo="Prepara tu proyecto";
  return {titulo,unidad:u,conexion:true,indice:menu(u,0),nodo:el("div",{class:"pagina-lectura pagina-concepto u-print breve breve-inicio"},
    el("p",{class:"breve-etiqueta"},"Python Foundations I   /   Paso 0"),
    el("h1",null,titulo),
    aula(u,0))};
}

function ejemplo(codigo,salida){
  return el("div",{class:"breve-ejemplo"},
    el("div",null,el("span",null,"Código"),el("pre",null,codigo)),
    el("span",{"aria-hidden":"true"},"→"),
    el("div",null,el("span",null,"En pantalla"),el("pre",null,salida)));
}

function ampliar(label,crear,abierto=false){
  const caja=el("details",{class:"breve-mas",open:abierto},el("summary",null,label));
  function montar(){
    if(!caja.open || caja.childElementCount>1)return;
    caja.append(el("div",{class:"breve-anexo"},crear()));
  }
  caja.ontoggle=montar;
  montar();
  return caja;
}

// Las rutas antiguas siguen siendo útiles. Cada tema abre su ejercicio y ofrece
// debajo la explicación completa y la pregunta juntas, sin triplicar el índice.
export function recorrido(u,g,k,curso,consignas,original){
  const temas=u?(curso?.lecciones||temasPrint):[];
  const recurso=u && g===2 && !k?"repaso":u && g!==1 && k>=9?(g===0?"teoria/":"repaso/")+k:null;
  const extra=!u || recurso?0:g===1 && k>=5?k-4:g!==1 && k>=1 && k<=8?k:0;
  const lista=secuencias[u];
  const actividad=extra?extra+4:!u?(k>=4?2:1):g===1?Math.min(pasosCurso[u].length,k||1):1;
  const paso=recurso?0:lista.findIndex(p=>p.k===actividad)+1;
  const actual=lista[paso-1];
  const indice=menu(u,paso||null,recurso);
  const pagina=(titulo,etiqueta,...contenido)=>({titulo,unidad:u,paso:actual,nodo:el("div",{class:"pagina-lectura pagina-concepto u-print breve"},
    el("p",{class:"breve-etiqueta"},"Unidad 0"+u+"   /   "+etiqueta),el("h1",null,titulo),contenido),indice});
  if(recurso){
    const titulo=!k?"Diagnóstico":k===9?(g===0?"Visor interactivo":"Predicciones"):(g===0?"Glosario":"Evaluación final");
    const volver=el("a",{href:lista[0].href},"← Volver al recorrido");
    solicitar("estado").then(d=>{
      if(volver.isConnected)marcarAvance(d.repo);
      volver.href=(pendienteUnidad(u,d.repo?.historial||[])??lista.at(-1)).href;
    }).catch(()=>{});
    return pagina(titulo,"Repaso",volver,original(g,k));
  }
  const lab=temas[extra-1];
  // Los enlaces guardados a ejercicios retirados siguen siendo consultables.
  const datos=actual?.contenido ?? (extra===9?
    ["Desafío de transferencia","Usa lo que aprendiste en un ejercicio nuevo.","Tu proyecto se conserva en main.py."]:
    u===1?extrasPrint[extra-1]:[lab.titulo,lab.teoria[0],lab.puente]);
  const [titulo,idea,motivo,codigo,salida,tarea,conceptos]=datos;
  const corta=actual?"Paso "+paso+" de "+lista.length:"Consulta";
  const vuelta=actual?null:el("a",{href:lista[0].href},"← Volver al recorrido");
  const tema=lab?extra:conceptos?.[0];
  const intro=el("div",{class:"breve-teoria"},
    texto(idea),texto(motivo),
    codigo?ejemplo(codigo,salida):null);
  return pagina(titulo,corta,vuelta,intro,
    aula(u,actividad,consignas,{tarea,paso,inicio:actual?.inicio}),
    lab && (!actual||g===2)?ampliar("Repasar este tema",()=>original(2,extra),g===2):null,
    tema?ampliar("Profundizar · "+temas[tema-1].titulo,()=>original(0,tema)):null);
}
