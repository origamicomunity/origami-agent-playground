import { presentarEjercicio } from "./vista.js";
import { estado } from "./js/estado.js";
import { paginaConexion, recorrido } from "./js/paginas/recorrido-foundations.js";
import { unidadPrint } from "./js/paginas/unidad-print.js";
import { rutaConexion, secuencias } from "./js/paginas/pasos-foundations.js";

estado.config = { aulaWeb:true, pilotoOnline:true, crearRepo:"https://github.com/new" };

function paginaDe(ruta) {
  // El índice, el editor y el evaluador consumen la misma secuencia de prácticas.
  for(const [u,unidad] of secuencias.entries()){
    if(ruta===rutaConexion(u))return paginaConexion(u);
    const paso=unidad.find(p=>p.href===ruta);
    if(paso)return u?unidadPrint(1,paso.k,u):recorrido(0,1,paso.k===1?1:5);
  }
  const extra=ruta.match(/^#\/foundations\/0([1-6])\/(teoria|repaso|practica)(?:\/([1-9]|10))?$/);
  if(extra){
    const u=Number(extra[1]), k=Number(extra[3]||0);
    // Los enlaces de consulta conservan los temas, las predicciones y las evaluaciones originales.
    if(extra[2]==="practica"){
      const paso=secuencias[u].find(p=>p.k===k);
      const href=paso?.href??rutaConexion(u);
      history.replaceState(null,"",href);
      return paginaDe(href);
    }
    return unidadPrint(extra[2]==="teoria"?0:2,k,u);
  }
  history.replaceState(null,"",location.pathname+location.search+rutaConexion());
  return paginaConexion(0);
}
function mostrar(){
  // Normaliza enlaces guardados sin perder el ejercicio ni el retorno de GitHub.
  const url=new URL(location.href);
  if(url.searchParams.has("vista")){
    url.searchParams.delete("vista");
    history.replaceState(history.state,"",url);
  }
  const pagina=paginaDe(location.hash);
  document.title=pagina.titulo+" · Origami";
  presentarEjercicio(pagina);
  const principal=document.getElementById("contenido");
  const otroCurso=pagina.nodo.querySelector('a[href="#/cursos/python-foundations-ii"]');
  if(otroCurso)otroCurso.href="https://origami-agent-playground.vercel.app/#/cursos/python-foundations-ii";
  principal.replaceChildren(pagina.nodo);
  principal.focus({preventScroll:true});
  window.scrollTo(0,0);
}
window.addEventListener("hashchange",mostrar);
window.addEventListener("pageshow",e=>{if(e.persisted)mostrar();});
mostrar();
