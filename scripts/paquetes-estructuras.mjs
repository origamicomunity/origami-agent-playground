// Genera las descargas de inicio sin escribir en el proyecto de ejercicios.
// Uso: node scripts/paquetes-estructuras.mjs ../origami-python-data-structures
import {readFileSync} from "node:fs";
import {spawnSync} from "node:child_process";
import {resolve,join} from "node:path";
import {fileURLToPath} from "node:url";
import {soluciones as soluciones04} from "../src/js/paginas/unidad-busqueda.js";
import {soluciones as soluciones03} from "../src/js/paginas/unidad-agenda.js";
import {soluciones as soluciones02} from "../src/js/paginas/unidad-colecciones.js";
import {soluciones} from "../src/js/paginas/unidad-registros.js";
const repo=resolve(process.argv[2]||"../origami-python-data-structures");
const src=fileURLToPath(new URL("../src/",import.meta.url));
const archivos=[".gitignore","README.md","comprobar.py","comprobar_colecciones.py","comprobar_agenda.py","comprobar_busqueda.py","comprobar_relaciones.py","laboratorios.json","plataforma.json","visualizer/server.py",
  ...["__init__","__main__","menu","operaciones","pruebas","validaciones","tareas","colecciones","agenda","busqueda","relaciones"].map(m=>"centro/"+m+".py"),
  ...Object.keys(JSON.parse(readFileSync(join(repo,"laboratorios.json"),"utf8"))).map(id=>{
    if(!/^(0[1-5]\.[1-8]|extra0[1-5])$/.test(id))throw Error("Laboratorio desconocido");
    return "labs/"+id+".py";
  })];
function referencia(archivo, funciones){
  let texto=readFileSync(join(repo,"centro/"+archivo+".py"),"utf8");
  for(const sol of funciones){
    if(!texto.includes("    raise NotImplementedError"))throw Error("Usa una copia sin resolver de "+archivo+".py");
    texto=texto.replace(/    raise NotImplementedError.*/,sol.split("\n").slice(1).join("\n"));
  }
  return texto;
}
const referencias=[referencia("tareas",soluciones),referencia("colecciones",soluciones02),referencia("agenda",soluciones03),referencia("busqueda",soluciones04)];
const empaquetar=`
from pathlib import Path
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED
import json,sys
base,destino=map(Path,sys.argv[1:])
archivos,referencias=json.load(sys.stdin)
for i,nombre in enumerate(("estructuras-01","estructuras-02","estructuras-03","estructuras-04","estructuras-05")):
    with ZipFile(destino/(nombre+".zip"),"w") as z:
        for ruta in archivos:
            archivo=base/ruta
            if archivo.resolve()!=archivo:
                raise ValueError("Revisa los enlaces del proyecto")
            datos=archivo.read_bytes()
            if i>=1 and ruta=="centro/tareas.py":
                datos=referencias[0].encode("utf8")
            if i>=2 and ruta=="centro/colecciones.py":
                datos=referencias[1].encode("utf8")
            if i>=3 and ruta=="centro/agenda.py":
                datos=referencias[2].encode("utf8")
            if i>=4 and ruta=="centro/busqueda.py":
                datos=referencias[3].encode("utf8")
            z.writestr(ZipInfo(nombre+"/"+ruta),datos,compress_type=ZIP_DEFLATED)
`;
const result=spawnSync(process.env.PYTHON||(process.platform==="win32"?"python":"python3"),
  ["-X","utf8","-c",empaquetar,repo,src],{input:JSON.stringify([archivos,referencias]),encoding:"utf8"});
if(result.status!==0)throw Error(result.stderr||result.error);
