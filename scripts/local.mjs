// Plataforma y dos servidores de ejercicios. Los enlaces privados solo se imprimen en la terminal.
import {spawn, spawnSync} from "node:child_process";
import {existsSync} from "node:fs";
import {join} from "node:path";
import {createInterface} from "node:readline";
import {crearServidor} from "./servir.mjs";
import {raiz, repositorio} from "./repos.mjs";

const origen="http://127.0.0.1:5187";
const cursos=[["workshop",8765],["foundations",8771]];
for(const [nombre] of cursos){
  if(!existsSync(join(repositorio(nombre),"visualizer","server.py"))){
    console.error("Falta el servidor de "+nombre+". Consulta INTEGRACION.md.");
    process.exit(1);
  }
}
const build=spawnSync(process.execPath,["scripts/build.mjs"],{cwd:raiz,stdio:"inherit",
  env:{...process.env,ORIGAMI_DIST:join(raiz,"dist"),ORIGAMI_REPO_URL:process.env.ORIGAMI_REPO_URL||"https://github.com/origamicomunity/origami-agent-workshop"}});
if(build.status!==0)process.exit(1);
const web=crearServidor();
const procesos=[];
let cerrando=false;
function detener(error){
  if(cerrando)return;
  cerrando=true;
  if(error){console.error(error);process.exitCode=1;}
  for(const hijo of procesos)if(hijo.exitCode===null)hijo.kill();
  web.close();
}
for(const signo of ["SIGINT","SIGTERM"])process.on(signo,()=>detener());
web.on("error",detener);
web.listen(5187,"127.0.0.1",()=>{
  console.log("Catálogo · "+origen+"/  ·  Ctrl+C para cerrar los tres servidores");
  for(const [nombre,puerto] of cursos){
    const hijo=spawn(process.env.PYTHON||(process.platform==="win32"?"python":"python3"),
      ["-B","-u","visualizer/server.py","--origen",origen,"--puerto",String(puerto)],
      {cwd:repositorio(nombre),stdio:["ignore","pipe","inherit"]});
    procesos.push(hijo);
    hijo.on("error",detener);
    hijo.on("exit",()=>detener("Se detuvo el servidor de "+nombre+" en "+puerto));
    const salida=createInterface({input:hijo.stdout});
    salida.on("line",linea=>{
      const codigo=linea.match(/#conectar=(\d{4,5}-[0-9a-f]{32})/);
      if(codigo){
        const prefijo=nombre==="foundations"?"/?curso=foundations":"/";
        console.log(nombre+" · enlace privado · "+origen+prefijo+"#conectar="+codigo[1]);
      }else if(/ocupado|error/i.test(linea))console.error(linea);
    });
  }
});
