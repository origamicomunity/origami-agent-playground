// Genera las descargas de inicio sin escribir en el proyecto de ejercicios.
// Uso: node scripts/paquetes-estructuras.mjs ../origami-python-data-structures
import {readFileSync} from "node:fs";
import {spawnSync} from "node:child_process";
import {resolve,join} from "node:path";
import {fileURLToPath} from "node:url";
import {soluciones} from "../src/js/paginas/unidad-registros.js";
const repo=resolve(process.argv[2]||"../origami-python-data-structures");
const src=fileURLToPath(new URL("../src/",import.meta.url));
const archivos=[".gitignore","README.md","comprobar.py","comprobar_colecciones.py","laboratorios.json","plataforma.json","visualizer/server.py",
  ...["__init__","__main__","menu","operaciones","pruebas","validaciones","tareas","colecciones"].map(m=>"centro/"+m+".py"),
  ...Object.keys(JSON.parse(readFileSync(join(repo,"laboratorios.json"),"utf8"))).map(id=>{
    if(!/^(0[12]\.[1-8]|extra0[12])$/.test(id))throw Error("Laboratorio desconocido");
    return "labs/"+id+".py";
  })];
let referencia=readFileSync(join(repo,"centro/tareas.py"),"utf8");
for(const sol of soluciones){
  if(!referencia.includes("    raise NotImplementedError"))throw Error("Usa una copia sin resolver de la unidad 01.");
  referencia=referencia.replace(/    raise NotImplementedError.*/,sol.split("\n").slice(1).join("\n"));
}
const empaquetar=`
from pathlib import Path
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED
import json,sys
base,destino=map(Path,sys.argv[1:])
archivos,referencia=json.load(sys.stdin)
for nombre in ("estructuras-01","estructuras-02"):
    with ZipFile(destino/(nombre+".zip"),"w") as z:
        for ruta in archivos:
            archivo=base/ruta
            if archivo.resolve()!=archivo:
                raise ValueError("Revisa los enlaces del proyecto")
            datos=archivo.read_bytes()
            if nombre=="estructuras-02" and ruta=="centro/tareas.py":
                datos=referencia.encode("utf8")
            z.writestr(ZipInfo(nombre+"/"+ruta),datos,compress_type=ZIP_DEFLATED)
`;
const result=spawnSync(process.env.PYTHON||(process.platform==="win32"?"python":"python3"),
  ["-X","utf8","-c",empaquetar,repo,src],{input:JSON.stringify([archivos,referencia]),encoding:"utf8"});
if(result.status!==0)throw Error(result.stderr||result.error);
