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
  const unidad=leerPrefs().pfRuta?.match(/^#\/foundations\/(0[1-9]|1[0-2])\//)?.[1];
  history.replaceState(null,"",location.pathname+(unidad?"#/foundations/"+unidad+"/practica":conectar));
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
export function panelConexion(unidad=1){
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
  const local = ["localhost", "127.0.0.1"].includes(location.hostname);
  const origen = local ? " --origen " + location.origin : "";
  const servidor = "python visualizer/server.py" + origen;
  const panel = [
    bloque("aplicacion","01 · Preparación","Clona el proyecto una sola vez",
      el("p",null,"Necesitas Git, Python 3.11 o posterior y un editor como VS Code. Si ya tienes la carpeta origami-python-foundations, pasa al paso 2."),
      el("p",null,"Abre una terminal en la carpeta donde guardas tus proyectos. Este comando descarga el curso y crea la carpeta origami-python-foundations."),
      comando("git clone https://github.com/origamicomunity/origami-python-foundations.git")),
    bloque("aplicacion","02 · Terminal 1","Abre origami-python-foundations",
      el("p",null,"En VS Code elige Archivo → Abrir carpeta y selecciona origami-python-foundations. Debes ver main.py y comprobar.py en el explorador. Elige Terminal → Nueva terminal y ejecuta lo siguiente."),
      comando("python comprobar.py entorno"),
      el("p",null,"Si cada línea tiene una ✓, continúa. Si Python no encuentra comprobar.py, verifica que abriste la carpeta que contiene el archivo.")),
    bloque("turno","03 · Terminal 1","Conecta el proyecto con la guía",
      el("p",null,"Si ya ves «Conectado» y estás usando esta misma carpeta, pasa al paso 4. Si aún no iniciaste el servidor, ejecuta este comando y deja la terminal abierta."),
      comando(servidor),
      el("details",null,el("summary",null,"¿Aparece «Puerto ocupado»?"),
        el("p",null,"Si el servidor de este proyecto ya está abierto, usa su enlace privado. Si estás trabajando con otra copia, inicia la nueva en otro puerto."),
        comando(servidor+" --puerto 8772")),
      el("p",null,"Abre el enlace privado que imprime el servidor o pega aquí el código completo y pulsa Conectar. Cuando veas «Conectado», continúa. El navegador recordará la conexión. No compartas el enlace ni el código."),
      el("div",{class:"u-tools"},campo,boton),aviso,
      leerPrefs().conexionPF?el("button",{class:"boton-enlace",onclick:()=>{guardarPrefs({conexionPF:null});location.reload();}},"Olvidar conexión en este navegador"):null),
    bloque("prueba","04 · Terminal 2","Prueba el archivo base",
      el("p",null,"En la misma ventana de VS Code elige Terminal → Nueva terminal otra vez. Si es tu primera vez, ejecuta el archivo base sin editarlo."),
      comando("python main.py"),el("p",null,"El archivo inicial muestra Python Command Center. Abre main.py en el editor y empieza el reto 1.1. Usa esta segunda terminal para ejecutar y comprobar los cambios."),el("a",{class:"chip-python",href:conectar+"/1"},"Empezar el proyecto →"))];
  if(unidad>=2)return [unidad===7?panel[0]:null,panel[1],panel[2],bloque("prueba","Terminal 2","Retoma tu archivo",comando("python main.py"),el("a",{href:"#/foundations/"+String(unidad).padStart(2,"0")+"/practica/1"},"Abrir "+unidad+".1 →"))];
  return panel;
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
        if(caja.dataset.archivo==="final-readme"){
          poner(caja,el("pre",{class:"u-terminal guia-final",tabindex:0},codigo));
          return datos;
        }
        let dentro=false;
        poner(caja,bloqueCodigo(codigo.trimEnd().split("\n"),{claseDe:(_,linea)=>{
          if(linea.includes(">>> TODO"))dentro=caja.dataset.reto.split(",").some(id=>linea.includes("TODO "+id));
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
  poner(zona,fallo(e),el("a",{href:Number(zona.dataset.unidad)>1?"#/foundations/"+zona.dataset.unidad.padStart(2,"0")+"/practica":conectar},"Conectar →"));
  document.querySelectorAll("[data-lab],[data-prueba],#u-informe").forEach(x=>x.textContent="Conecta el servidor para ver tus resultados.");
  document.querySelectorAll("[data-solucion]").forEach(x=>x.hidden=true);
  document.querySelectorAll("[data-clave]").forEach(x=>x.textContent="");
  const caja=document.getElementById("pf-archivo");
  if(caja){delete caja.dataset.copia;caja.textContent="Conecta tu servidor para ver el código guardado.";}
}
