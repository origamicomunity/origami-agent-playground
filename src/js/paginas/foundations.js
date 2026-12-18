import {leerPuente,desconectado} from "../puente.js";
import { unidadPrint, mostrarResultados } from "./unidad-print.js";
import { el, poner } from "../dom.js";
import { estado } from "../estado.js";

const fases = ["Descubre", "Aprende", "Predice", "Haz", "Comprueba", "Conecta"];
const conProyecto = i => i >= 1 && i <= 10;
const ruta = (i, j=0) => conProyecto(i)?"#/foundations/"+String(i).padStart(2,"0")+"/teoria":"#/foundations/" + String(i).padStart(2,"0") + "/" + (j+1);
const link = (href, texto, activo=false) => el("a", { href, "aria-current": activo ? "page" : null }, texto);

export async function progresoFoundations() {
  const zona = document.getElementById("pf-estado");
  if (!zona) return;
  let mensaje;
  try {
    const datos=await leerPuente(zona);
    if(!zona.isConnected)return;
    if (conProyecto(Number(zona.dataset.unidad))) return mostrarResultados(zona, datos);
    const d = datos[zona.dataset.unidad];
    const total = [0,1,2,3].filter(i=>datos[i]?.ok).length;
    mensaje = total + "/4 prácticas aprobadas · " + (d ? (d.ok ? "Superada" : d.pendientes.join(" ")) + " · Intentos " + d.intentos : "Sin intentos en esta unidad");
  } catch(e) {
    return desconectado(zona,e);
  }
  if (zona.textContent !== mensaje) zona.textContent = mensaje;
}

export function foundations(i,j,n,actual=false) {
  if (conProyecto(i)) { queueMicrotask(progresoFoundations); const [g,k]=actual?[j,n]:[[0,0],[0,n||0],[0,9],[1,1],[1,4],[2,0]][j];return unidadPrint(g,k,i); }
  const curso = estado.cursos.cursos.find(c=>c.id==="python-foundations");
  const u = curso.etapas[i], activa = u.estado === "disponible";
  const ficha = "#/cursos/" + curso.id;
  poner(document.getElementById("nav-portada"),link(ficha,"← Python Foundations"),link("#/","Todos los cursos"));
  const indice = el("nav",{"aria-label":"Unidades",class:"pf-indice"},
    link(ficha,"← Python Foundations"),
    curso.etapas.map((e,n)=>[n===10?el("small",null,"Programa previsto"):null,link(ruta(n), e.id+"   "+e.titulo,n===i)]));
  const contenido = el("section",{class:"pf-leccion"},
    el("small",null,"PYTHON COMMAND CENTER  /  UNIDAD "+u.id),
    el("h1",null,u.titulo),el("p",null,u.objetivo),
    activa ? el("nav",{"aria-label":"Fases"},fases.map((fase,k)=>link(ruta(i,k),fase,k===j))) : null,
    el("article",null,activa ? document.getElementById("pf-"+i+"-"+j).content.cloneNode(true) :
      el("p",null,"Unidad en preparación. Puedes practicar en las unidades 00 a 10.")),
    activa ? el("p",{id:"pf-estado","aria-live":"polite","data-unidad":i},"Consultando tu progreso…") : null,
    el("footer",null,link(activa && j ? ruta(i,j-1) : i ? ruta(i-1) : ficha,"← Volver"),
      activa && j<5 ? link(ruta(i,j+1),fases[j+1]+" →") :
      i<12 ? link(ruta(i+1),"Unidad "+curso.etapas[i+1].id+" →") : link(ficha,"Ver el curso")));
  queueMicrotask(progresoFoundations);
  return {titulo:u.titulo+" · Python Foundations",nodo:el("div",{class:"pf"},indice,contenido)};
}
