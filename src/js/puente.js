import {el,poner} from "./dom.js";
import {comando,bloqueCodigo} from "./codigo.js";
import {bloque} from "./piezas.js";
import {estado,leerPrefs,guardarPrefs} from "./estado.js";
import {leerCodigo,pedirLocal} from "./conexion.js";

export const conectar="#/foundations/01/practica";
const modulosDP=["fuentes","normalizacion","lotes","documentos","consultas","entrega"];
const modulosPP=["archivos","boveda","repositorio","sqlite_agenda","migracion","test_persistencia"];
const modulosDS=["tareas","colecciones","agenda","busqueda","relaciones","terminal"];
const perfiles = {
  foundations:{curso:"python-foundations",pref:"conexionPF"},
  estructuras:{curso:"python-data-structures",pref:"conexionDS"},
  procesamiento:{curso:"python-data-processing",pref:"conexionDP"},
  persistencia:{curso:"python-persistence",pref:"conexionPP"}
};
export function enlacePF(){
  const nombre=new URLSearchParams(location.search).get("curso");
  if(nombre==="procesamiento"){
    const c=leerCodigo(location.hash);
    if(c)guardarPrefs({conexionDP:c});
    const pedida=new URLSearchParams(location.search).get("unidad");
    const unidad=["01","02","03","04","05","06"].includes(pedida)?pedida:"01";
    history.replaceState(null,"",location.pathname+"#/procesamiento/"+unidad+"/practica");
    return true;
  }
  if(nombre==="persistencia"){
    const c=leerCodigo(location.hash);
    if(c)guardarPrefs({conexionPP:c});
    const pedida=new URLSearchParams(location.search).get("unidad");
    const unidad=["01","02","03","04","05","06"].includes(pedida)?pedida:"01";
    history.replaceState(null,"",location.pathname+"#/persistencia/"+unidad+"/practica");
    return true;
  }
  if(nombre==="estructuras"){
    const c=leerCodigo(location.hash);
    if(c)guardarPrefs({conexionDS:c});
    const pedida=new URLSearchParams(location.search).get("unidad");
    const candidata=pedida||leerPrefs().dsRuta?.split("/")[2];
    const unidad=["01","02","03","04","05","06"].includes(candidata)?candidata:"01";
    history.replaceState(null,"",location.pathname+"#/estructuras/"+unidad+"/practica");
    return true;
  }
  if(nombre!=="foundations")return false;
  const c=leerCodigo(location.hash);
  if(c) guardarPrefs({conexionPF:c});
  const inicio=leerPrefs().pfRuta?.match(/^#\/foundations\/00\/[1-6]$/)?.[0];
  const unidad=leerPrefs().pfRuta?.match(/^#\/foundations\/(0[1-9]|1[0-2])\//)?.[1];
  history.replaceState(null,"",location.pathname+(inicio || (unidad?"#/foundations/"+unidad+"/practica":"#/foundations/00/1")));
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
async function verificar(c,curso="python-foundations"){
  const salud=await get(c,"salud",false);
  if(salud.origami!=="servidor-local"||salud.taller!==curso||salud.api!==1)
    throw Error("El servidor pertenece a otro curso. Revisa la carpeta del proyecto.");
  const info=await get(c,"servidor");
  if(info.curso!==curso)throw Error("Curso incompatible.");
  return info;
}
const fallo=e=>e.name==="Error"?e.message:"Servidor sin respuesta. Inicia visualizer/server.py y deja la terminal abierta.";
export const enlacesAlumno=()=>estado.cursos.cursos.find(c=>c.id==="python-foundations").repositorioAlumno;
function prepararAlumno(local){
  const enlaces=enlacesAlumno();
  const repositorio=el("input",{type:"text",autocomplete:"off",spellcheck:"false",placeholder:enlaces.web+"usuario/mi-terminal",id:"pf-destino"});
  const pasos=el("div",{"aria-live":"polite"});
  function actualizar(){
    const valor=repositorio.value.trim();
    const destino=valor.match(/^(?:https:\/\/github\.com\/|git@github\.com:)([a-z\d-]+)\/([\w.-]+)\/?$/i);
    if(!valor){poner(pasos);return;}
    if(!destino || /^origamicomunity\/origami-/i.test(destino[1]+"/"+destino[2]) || !/[\w-]/.test(destino[2].replace(/\.git$/,""))){
      poner(pasos,el("p",{class:"nota"},"Usa la URL HTTPS o SSH de tu propio repositorio vacío, sin contraseñas ni tokens."));return;
    }
    poner(pasos,el("p",null,"En una terminal dentro de tu carpeta de proyectos, ejecuta estos comandos por separado. Git debe tener tu nombre, correo y acceso a GitHub."),
      local?null:comando("git clone --depth 1 --branch piloto-foundations-i "+enlaces.herramientas+" origami-herramientas"),
      comando("git clone "+valor+" mi-terminal"),comando("cd mi-terminal"),
      comando('python "'+(local || "../origami-herramientas/conectar.py")+'"'),
      el("p",null,"Revisa el destino "+destino[1]+"/"+destino[2].replace(/\.git$/,"")+" y escribe SI en tu terminal para activar los envíos automáticos. Si ya existe mi-terminal, elige otra carpeta vacía para empezar."));
  }
  repositorio.addEventListener("input",actualizar);
  return bloque("aplicacion","01 · Tu repositorio","Conecta tu propio proyecto",
    el("p",null,"Crea un repositorio vacío en GitHub, sin README, licencia ni .gitignore. Puede ser privado. Cada reto o laboratorio aprobado de las unidades 00 a 02 genera un commit y un push del archivo que acabas de comprobar."),
    el("a",{href:enlaces.crear,target:"_blank",rel:"noopener noreferrer"},"Crear mi repositorio ↗"),
    el("label",{class:"pf-url",for:"pf-destino"},"URL de tu repositorio",repositorio),
    el("p",{class:"nota"},"La URL solo prepara los comandos. La conexión se confirma en tu terminal. Si ya conectaste esta carpeta, sigue con el paso 2."),pasos);
}

export function panelConexion(unidad=1,ds=false){
  const dp=ds==="procesamiento", pp=ds==="persistencia", id=String(unidad).padStart(2,"0");
  const {curso,pref}=perfiles[dp?"procesamiento":pp?"persistencia":ds?"estructuras":"foundations"];
  const campo=el("input",{type:"password",placeholder:"Puerto y código, o enlace completo","aria-label":"Código de conexión",autocomplete:"off"});
  const aviso=el("p",{role:"status",class:"nota"});
  const boton=el("button",{type:"button",class:"boton-suave",onclick:async()=>{
    const c=leerCodigo(campo.value);
    if(!c){aviso.textContent="Copia el código completo que imprimió el servidor.";return;}
    boton.disabled=true;
    try{await verificar(c,curso);guardarPrefs({[pref]:c});campo.value="";location.reload();}
    catch(e){aviso.textContent=fallo(e);}
    finally{boton.disabled=false;}
  }},"Conectar");
  const local = ["localhost", "127.0.0.1"].includes(location.hostname);
  const origen = local || (ds && location.protocol==="https:") ? " --origen " + location.origin : "";
  const servidor = "python visualizer/server.py" + (ds&&unidad>1?" --unidad "+String(unidad).padStart(2,"0"):"") + origen;
  const piloto=!ds && unidad<=2;
  const panel = [
    piloto ? prepararAlumno(local && estado.config?.prepararPF) :
    bloque("aplicacion","01 · Preparación","Clona el proyecto una sola vez",
      el("p",null,"Necesitas Git, Python 3.11 o posterior y un editor como VS Code. Si ya tienes la carpeta origami-python-foundations, pasa al paso 2."),
      el("p",null,"Abre una terminal en la carpeta donde guardas tus proyectos. Este comando descarga el curso y crea la carpeta origami-python-foundations."),
      comando("git clone https://github.com/origamicomunity/origami-python-foundations.git")),
    bloque("aplicacion","02 · Terminal 1",piloto?"Abre mi-terminal":"Abre origami-python-foundations",
      el("p",null,"En VS Code elige Archivo → Abrir carpeta y selecciona "+(piloto?"tu repositorio":"origami-python-foundations")+". Debes ver main.py y comprobar.py en el explorador. Elige Terminal → Nueva terminal y ejecuta lo siguiente."),
      comando("python comprobar.py entorno"),
      el("p",null,"Si cada línea tiene una ✓, continúa. Si Python no encuentra comprobar.py, verifica que abriste la carpeta que contiene el archivo.")),
    bloque("turno","03 · Terminal 1","Conecta el proyecto con la guía",
      el("p",null,"Si ya ves «Conectado» y estás usando esta misma carpeta, pasa al paso 4. Si aún no iniciaste el servidor, ejecuta este comando y deja la terminal abierta."),
      comando(servidor),
      el("details",null,el("summary",null,"¿Aparece «Puerto ocupado»?"),
        el("p",null,"Si el servidor de este proyecto ya está abierto, usa su enlace privado. Si estás trabajando con otra copia, inicia la nueva en otro puerto."),
        comando(servidor+(dp?" --puerto 8798":pp?" --puerto 8796":ds?" --puerto 8794":" --puerto 8772"))),
      el("p",null,"Abre el enlace privado que imprime el servidor o pega aquí el código completo y pulsa Conectar. Cuando veas «Conectado», continúa. El navegador recordará la conexión. No compartas el enlace ni el código."),
      el("div",{class:"u-tools"},campo,boton),aviso,
      leerPrefs()[pref]?el("button",{class:"boton-enlace",onclick:()=>{guardarPrefs({[pref]:null});location.reload();}},"Olvidar conexión en este navegador"):null),
    bloque("prueba","04 · Terminal 2","Prueba el archivo base",
      el("p",null,"En la misma ventana de VS Code elige Terminal → Nueva terminal otra vez. Si es tu primera vez, ejecuta el archivo base sin editarlo."),
      comando("python main.py"),el("p",null,"El archivo inicial muestra Python Command Center. Abre main.py en el editor y empieza el reto 1.1. Usa esta segunda terminal para ejecutar y comprobar los cambios."),el("a",{class:"chip-python",href:conectar+"/1"},"Empezar el proyecto →"))];
  if(pp||dp)return [panel[2],
    bloque("prueba","04 · Terminal 2","Trabaja en "+(dp?"procesamiento-":"persistencia-")+id,
      el("p",null,"Deja el servidor abierto. Abre una segunda terminal en la raíz del proyecto. Edita centro/"+(dp?modulosDP[unidad-1]:modulosPP[unidad-1])+".py y guarda cada cambio antes de comprobarlo."),
      el("a",{class:"chip-python",href:(dp?"#/procesamiento/":"#/persistencia/")+id+"/practica/1"},"Empezar el reto "+unidad+".1 →"))];
  if(ds&&unidad>1)return [panel[2],
    bloque("prueba","04 · Terminal 2","Trabaja en la misma carpeta",
      el("p",null,"Deja la primera terminal abierta. Abre otra junto a comprobar.py para probar tus cambios en centro/"+modulosDS[unidad-1]+".py."),
      el("a",{href:"#/estructuras/"+String(unidad).padStart(2,"0")+"/practica/1"},"Abrir el reto "+unidad+".1 →"))];
  if(ds)return [
    bloque("ejemplo","Terminal 1 · estructuras-01","Verifica tu punto de partida",comando("python -m centro.pruebas"),comando("python -m centro"),
      el("p",null,"Escribe Ana, 3, 25 y 5, una respuesta por línea. Comprueba la conversión a 77.0 y sal antes de iniciar el servidor.")),
    panel[2],bloque("prueba","04 · Terminal 2","Abre otra terminal en estructuras-01",el("p",null,"Mantén abierta la primera terminal. En la segunda ejecuta los comprobadores después de guardar cada cambio."),el("a",{href:"#/estructuras/01/practica/1"},"Abrir el reto 1.1 →"))];
  if(unidad===0)return [...panel.slice(0,3),bloque("prueba","04 · Terminal 2","Localiza tu primer mensaje",
    el("p",null,"Abre una segunda terminal en la misma carpeta. Ejecuta el archivo tal como viene. Cuando veas Python Command Center, continúa con Aprende."),comando("python main.py"))];
  if(unidad>=2)return [unidad===7||unidad===2?panel[0]:null,panel[1],panel[2],bloque("prueba","Terminal 2","Retoma tu archivo",comando("python main.py"),el("a",{href:"#/foundations/"+String(unidad).padStart(2,"0")+"/practica/1"},"Abrir "+unidad+".1 →"))];
  return panel;
}

export async function leerPuente(zona,ds=false){
  const {curso,pref}=perfiles[zona.dataset.curso==="python-data-processing"?"procesamiento":zona.dataset.curso==="python-persistence"?"persistencia":ds?"estructuras":"foundations"];
  const c=leerPrefs()[pref];
  if(!c)throw Error("Sin conectar");
  const info=await verificar(c,curso);
  if(!ds && Number(zona.dataset.unidad)<3 && !info.piloto){
    throw Error("Tu comprobador es anterior a esta práctica. Conserva tu carpeta, abre una copia actualizada y reinicia el servidor.");
  }
  if(ds&&Number(zona.dataset.unidad)>1&&zona.dataset.servidor!==String(c.puerto)){
    const catalogo=await get(c,"curso/retos");
    const modulos=curso==="python-data-processing"?modulosDP:curso==="python-persistence"?modulosPP:modulosDS;
    if(!catalogo.archivos?.[modulos[Number(zona.dataset.unidad)-1]])throw Error("Este servidor no incluye la unidad "+zona.dataset.unidad.padStart(2,"0")+". Abre la carpeta actualizada y reinicia el servidor.");
    zona.dataset.servidor=String(c.puerto);
  }
  const caja=document.getElementById("pf-archivo");
  const datos=await get(c,"curso/progreso");
  if(caja&&caja.isConnected&&zona.isConnected){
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
export function desconectado(zona,e,ds=false){
  if(!zona.isConnected)return;
  delete zona.dataset.firma;
  delete zona.dataset.servidor;
  const repo=document.getElementById("pf-repo");
  if(repo)poner(repo);
  poner(zona,fallo(e),zona.dataset.unidad==="0" && location.hash==="#/foundations/00/1"?
    " · Abre la preparación de tu repositorio en esta página.":el("a",{href:ds?rutaDatos(zona):zona.dataset.unidad==="0"?"#/foundations/00/1":Number(zona.dataset.unidad)>1?"#/foundations/"+zona.dataset.unidad.padStart(2,"0")+"/practica":conectar},"Conectar →"));
  document.querySelectorAll("[data-lab],[data-prueba],#u-informe,[data-piloto]").forEach(x=>x.textContent="Conecta el servidor para ver tus resultados.");
  document.querySelectorAll("[data-solucion]").forEach(x=>x.hidden=true);
  document.querySelectorAll("[data-clave]").forEach(x=>x.textContent="");
  const caja=document.getElementById("pf-archivo");
  if(caja){delete caja.dataset.copia;caja.textContent="Conecta tu servidor para ver el código guardado.";}
}

const rutaDatos=zona=>(zona.dataset.curso==="python-data-processing"?"#/procesamiento/":zona.dataset.curso==="python-persistence"?"#/persistencia/":"#/estructuras/")+zona.dataset.unidad.padStart(2,"0")+"/practica";
export const panelDatos=(unidad=1)=>panelConexion(unidad,true);
const mensajesDP={
  "6":"✓ Entrega superada. Verificaste cuatro talleres y dos rechazos al repetir el lote. Genera tu ZIP con python exportar.py entregar.",
  "5":"✓ Misión superada. T01 y T02 tienen cupo para dos. Con 500 MXN puedes recomendar T01 y explicar las dos cotizaciones.",
  "4":"✓ Misión superada. Preparaste cuatro documentos y conservaste el vínculo entre la tarea 81 y Materiales.",
  "3":"✓ Misión superada. Cuatro talleres admitidos, dos rechazos explicados y la tarea 81 sigue vinculada a T03.",
  "2":"✓ Misión superada. Reconociste T03 en el nuevo envío y conservaste los datos que justifican cada cambio.",
  "1":"✓ Misión superada. Rastreaste la tarea 81 hasta Materiales y conservaste la 72 sin taller."};
const mensajesPP={
  "1":"✓ Misión superada. El segundo proceso recuperó las fichas desde otra carpeta.",
  "2":"✓ Misión superada. La agenda recuperó el cambio por ID y conservó el catálogo.",
  "3":"✓ Misión superada. Los dos turnos coinciden y la 47 sigue hecha al reabrir JSON.",
  "4":"✓ Misión superada. SQLite conservó la 72 sin taller y la 81 hecha al reabrir.",
  "5":"✓ Misión superada. Revertiste el lote, registraste el conflicto y repetiste la migración sin duplicados.",
  "6":"✓ Entrega verificada. Extrae el ZIP indicado en tu terminal y sigue la guía para repetir las seis pruebas."
};
const mensajesDS={
  "1":"✓ Misión superada. Conservaste el programa y creaste dos tareas independientes.",
  "2":"✓ Misión superada. Conservaste la primera versión y detectaste la coincidencia.",
  "3":"✓ Misión superada. La agenda responde por ID y conserva la versión inicial.",
  "4":"✓ Misión superada. Ordenaste las pendientes y verificaste las consultas por ID.",
  "5":"✓ Misión superada. Relacionaste las lecturas con el catálogo sin perder ninguna tarea.",
  "6":"✓ Entrega verificada. Busca el ZIP indicado en tu terminal y extrae el proyecto en otra carpeta."
};
export async function avanceDatos(){
  const zona=document.getElementById("pf-estado");
  if(!zona)return;
  try{
    const datos=await leerPuente(zona,true);
    if(!zona.isConnected||zona.dataset.firma===JSON.stringify(datos))return;
    zona.dataset.firma=JSON.stringify(datos);
    const aprobado=k=>datos[k]?.ok&&!datos[k].cambio;
    const u=zona.dataset.unidad,id=u.padStart(2,"0");
    const n=[u+".1",u+".2",u+".3",u].filter(aprobado).length;
    const labs=Object.keys(datos).filter(k=>(k.startsWith("lab-"+id+".")||k==="lab-extra"+id)&&aprobado(k)).length;
    poner(zona,el("a",{href:rutaDatos(zona)},"● Conectado"),
      el("progress",{max:4,value:n,"aria-label":"Proyecto"}),n+"/4 pasos · "+labs+"/9 prácticas opcionales");
    for(const marca of document.querySelectorAll("[data-clave]")){
      const d=datos[marca.dataset.clave];
      marca.textContent=d?.cambio?"↻":d?.ok?"✓":d?"!":"";
    }
    for(const r of document.querySelectorAll("[data-prueba],[data-lab]")){
      const id=r.dataset.prueba||"lab-"+r.dataset.lab,d=datos[id];
      const mensajes=zona.dataset.curso==="python-data-processing"?mensajesDP:zona.dataset.curso==="python-persistence"?mensajesPP:mensajesDS;
      const mensaje=(!d?"Esperando tu primera prueba.":d.cambio?"Guardaste cambios. Vuelve a comprobar.":
        !d.ok?d.pendientes.join(" "):mensajes[id]??"✓ Superado");
      poner(r,mensaje);
      const sol=r.parentElement.querySelector("[data-solucion]");
      if(sol)sol.hidden=!d;
    }
  }catch(e){if(zona.isConnected)desconectado(zona,e,true);}
}
