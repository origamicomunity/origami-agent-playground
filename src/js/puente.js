import {el,poner} from "./dom.js";
import {comando,bloqueCodigo} from "./codigo.js";
import {bloque} from "./piezas.js";
import {leerPrefs,guardarPrefs} from "./estado.js";
import {leerCodigo,pedirLocal} from "./conexion.js";

export const conectar="#/foundations/01/practica";
export function enlacePF(){
  if(new URLSearchParams(location.search).get("curso")!=="foundations")return false;
  const c=leerCodigo(location.hash);
  if(c) guardarPrefs({conexionPF:c});
  history.replaceState(null,"",location.pathname+conectar);
  return true;
}

async function get(c,ruta,privado=true){
  try {
    return await pedirLocal(c.puerto,"/api/"+ruta,privado,c,AbortSignal.timeout(2500));
  } catch(e) {
    if(e.tipo==="token")throw Error("Código rechazado. Pega el último código de tu servidor.");
    if(e.tipo==="red")throw Error("Servidor sin respuesta. Inicia visualizer/server.py y deja la terminal abierta.");
    throw e;
  }
}
async function verificar(c){
  const salud=await get(c,"salud",false);
  if(salud.origami!=="servidor-local"||salud.taller!=="python-foundations"||salud.api!==1)
    throw Error("Ese servidor no corresponde a Python Foundations.");
  if((await get(c,"servidor")).curso!=="python-foundations")throw Error("Curso incompatible.");
}
const fallo=e=>e.name==="Error"?e.message:"Servidor sin respuesta. Inicia visualizer/server.py y deja la terminal abierta.";
export function panelConexion(){
  const campo=el("input",{type:"password",placeholder:"Puerto y código, o enlace completo","aria-label":"Código de conexión",autocomplete:"off"});
  const aviso=el("p",{role:"status",class:"nota"});
  const boton=el("button",{type:"button",class:"boton-suave",onclick:async()=>{
    const c=leerCodigo(campo.value);
    if(!c){aviso.textContent="Copia el código completo que imprimió el servidor.";return;}
    boton.disabled=true;
    try{await verificar(c);guardarPrefs({conexionPF:c});campo.value="";location.reload();}
    catch(e){aviso.textContent=fallo(e);}
    finally{boton.disabled=false;}
  }},"Conectar");
  return [
    bloque("aplicacion","01 · Preparación","Abre la carpeta ejercicios",
      el("p",null,"En VS Code abre la carpeta ejercicios del curso. Abre Terminal → Nueva terminal y comprueba tu entorno."),
      comando("python comprobar.py entorno")),
    bloque("turno","02 · Terminal 1","Conecta tu editor con la guía",
      el("p",null,"Si ya ves «Conectado», continúa al proyecto. En caso contrario inicia el servidor una sola vez y deja esa terminal abierta."),
      comando("python visualizer/server.py"),
      el("p",null,"Abre el enlace privado que aparece en la terminal o pega aquí el código. Este navegador lo recordará. No compartas el enlace."),
      el("div",{class:"u-tools"},campo,boton),aviso,
      leerPrefs().conexionPF?el("button",{class:"boton-enlace",onclick:()=>{guardarPrefs({conexionPF:null});location.reload();}},"Olvidar conexión en este navegador"):null),
    bloque("prueba","03 · Terminal 2","Prueba el archivo base",
      el("p",null,"Abre una segunda terminal en ejercicios. Edita el archivo en tu editor y guarda. El servidor solo lee el archivo del ejercicio seleccionado y los resultados. Las pruebas se ejecutan en tu terminal."),
      comando("python main.py"),el("a",{class:"chip-python",href:conectar+"/1"},"Empezar el proyecto →"))];
}

export async function leerPuente(zona){
  const c=leerPrefs().conexionPF;
  if(!c)throw Error("Sin conectar");
  await verificar(c);
  const caja=document.getElementById("pf-archivo");
  const datos=await get(c,"curso/progreso");
  if(caja&&caja.isConnected){
    try{
      const {codigo}=await get(c,"curso/codigo/"+caja.dataset.archivo);
      if(caja.dataset.copia!==codigo){
        caja.dataset.copia=codigo;
        let dentro=false;
        poner(caja,bloqueCodigo(codigo.trimEnd().split("\n"),{claseDe:(_,linea)=>{
          if(linea.includes(">>> TODO"))dentro=linea.includes("TODO "+caja.dataset.reto);
          const clase=dentro?"u-activa":"";
          if(linea.includes("<<< TODO"))dentro=false;
          return clase;
        }}));
      }
    }catch{delete caja.dataset.copia;caja.textContent="No se pudo leer el archivo. Comprueba el nombre y guárdalo en UTF-8.";}
  }
  return datos;
}
export function desconectado(zona,e){
  if(!zona.isConnected)return;
  delete zona.dataset.firma;
  poner(zona,fallo(e),el("a",{href:conectar},"Conectar →"));
  document.querySelectorAll("[data-lab],[data-prueba],#u-informe").forEach(x=>x.textContent="Conecta el servidor para ver tus resultados.");
  document.querySelectorAll("[data-solucion]").forEach(x=>x.hidden=true);
  document.querySelectorAll("[data-clave]").forEach(x=>x.textContent="");
  const caja=document.getElementById("pf-archivo");
  if(caja){delete caja.dataset.copia;caja.textContent="Conecta tu servidor para ver el código guardado.";}
}
