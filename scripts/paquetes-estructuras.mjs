// Genera las descargas de inicio sin escribir en el proyecto de ejercicios.
// Uso: node scripts/paquetes-estructuras.mjs ../origami-python-data-structures
import {readFileSync} from "node:fs";
import {spawnSync} from "node:child_process";
import {resolve,join} from "node:path";
import {fileURLToPath} from "node:url";
import {soluciones as soluciones05} from "../src/js/paginas/unidad-relaciones.js";
import {soluciones as soluciones04} from "../src/js/paginas/unidad-busqueda.js";
import {soluciones as soluciones03} from "../src/js/paginas/unidad-agenda.js";
import {soluciones as soluciones02} from "../src/js/paginas/unidad-colecciones.js";
import {soluciones} from "../src/js/paginas/unidad-registros.js";
const repo=resolve(process.argv[2]||"../origami-python-data-structures");
const src=fileURLToPath(new URL("../src/",import.meta.url));
const archivos=[".gitignore","README.md","comprobar.py","comprobar_colecciones.py","comprobar_agenda.py","comprobar_busqueda.py","comprobar_relaciones.py","comprobar_terminal.py","GUIA_ENTREGA.md","laboratorios.json","plataforma.json","visualizer/server.py",
  ...["__init__","__main__","menu","operaciones","pruebas","validaciones","tareas","colecciones","agenda","busqueda","relaciones","terminal","pruebas_agenda"].map(m=>"centro/"+m+".py"),
  ...Object.keys(JSON.parse(readFileSync(join(repo,"laboratorios.json"),"utf8"))).map(id=>{
    if(!/^(0[1-6]\.[1-8]|extra0[1-6])$/.test(id))throw Error("Laboratorio desconocido");
    return "labs/"+id+".py";
  })];
function referencia(archivo, funciones){
  let texto=readFileSync(join(repo,"centro/"+archivo+".py"),"utf8");
  for(const sol of funciones){
    if(!texto.includes("    raise NotImplementedError"))throw Error("Usa una copia sin resolver de "+archivo+".py");
    const cuerpo=sol.split("\n").slice(1).join("\n");
    texto=texto.replace(/    raise NotImplementedError.*/,()=>cuerpo);
  }
  return texto;
}
const anteriores={tareas:soluciones,colecciones:soluciones02,agenda:soluciones03,busqueda:soluciones04,relaciones:soluciones05};
const referencias=Object.entries(anteriores).map(([nombre,funciones])=>["centro/"+nombre+".py",referencia(nombre,funciones)]);
const empaquetar=`
from pathlib import Path
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED
import json,sys
base,destino=map(Path,sys.argv[1:])
archivos,referencias=json.load(sys.stdin)
for i in range(len(referencias)+1):
    nombre=f"estructuras-{i+1:02d}"
    resueltos=dict(referencias[:i])
    with ZipFile(destino/(nombre+".zip"),"w") as z:
        for ruta in archivos:
            archivo=base/ruta
            if archivo.resolve()!=base.resolve()/ruta:
                raise ValueError("Revisa los enlaces del proyecto")
            datos=resueltos[ruta].encode("utf8") if ruta in resueltos else archivo.read_bytes()
            info=ZipInfo(nombre+"/"+ruta,date_time=(2024,1,1,0,0,0))
            info.external_attr=0o644<<16
            z.writestr(info,datos,compress_type=ZIP_DEFLATED)
`;
const result=spawnSync(process.env.PYTHON||(process.platform==="win32"?"python":"python3"),
  ["-X","utf8","-c",empaquetar,repo,src],{input:JSON.stringify([archivos,referencias]),encoding:"utf8"});
if(result.status!==0)throw Error(result.stderr||result.error);
