import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { raiz, repositorio } from "../scripts/repos.mjs";
import { crearServidor } from "../scripts/servir.mjs";
import { ejemplo } from "../src/js/arranque.js";
import { ejemploPerfil } from "../src/js/perfil.js";
import { ejemploCalculo } from "../src/js/calculadora.js";
import { fragmentos } from "../src/js/sesion.js";
import { variables } from "../src/js/paginas/unidad-variables.js";
import { tipos } from "../src/js/paginas/unidad-tipos.js";
import { operadores } from "../src/js/paginas/unidad-operadores.js";
import { entrada } from "../src/js/paginas/unidad-entrada.js";

import { secuencias, pendienteUnidad, continuarDesdeConexion, rutaConexion } from "../src/js/paginas/pasos-foundations.js";

const cwd=repositorio("foundations");

test("El aula local incluye la vista dividida y permite abrir los capítulos del paso 0", async t=>{
  const dir=mkdtempSync(join(tmpdir(),"origami-aula-"));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const build=spawnSync(process.execPath,["scripts/build.mjs"],{cwd:raiz,encoding:"utf8",
    env:{...process.env,VERCEL:"",ORIGAMI_DIST:dir,ORIGAMI_AULA:"1"}});
  assert.equal(build.status,0,build.stderr);
  assert.match(readFileSync(join(dir,"index.html"),"utf8"),/css\/aula-doble\.css/);
  assert.ok(existsSync(join(dir,"vista.js")));
  assert.ok(existsSync(join(dir,"media","portada.webp")));
  const servidor=crearServidor({dir,aula:()=>{}});
  await new Promise((ok,fallo)=>servidor.once("error",fallo).listen(0,"127.0.0.1",ok));
  t.after(()=>servidor.close());
  const url="http://127.0.0.1:"+servidor.address().port;
  const html=await fetch(url);
  assert.match(html.headers.get("Content-Security-Policy"),/media-src 'self'/);
  await html.text();
  const video=await fetch(url+"/media/presentacion.mp4",{headers:{Range:"bytes=4-7"}});
  assert.equal(video.status,206);
  assert.equal(video.headers.get("Content-Type"),"video/mp4");
  assert.match(video.headers.get("Content-Range"),/^bytes 4-7\/\d+$/);
  assert.equal(await video.text(),"ftyp");
});

test("El paso 0 conecta una sola vez y dirige al ejercicio que corresponde",()=>{
  const historia=retos=>retos.map(reto=>({reto}));
  assert.equal(rutaConexion(),"#/foundations/00/paso/0");
  for(const [u,unidad] of secuencias.entries()){
    assert.equal(rutaConexion(u),"#/foundations/0"+u+"/paso/0");
    assert.ok(!unidad.some(p=>p.href===rutaConexion(u)));
    assert.equal(continuarDesdeConexion(u,[],"0.1"),secuencias[0][0]);
  }
  const inicio=historia(["0.1","0"]);
  assert.equal(continuarDesdeConexion(0,inicio,"1.1"),secuencias[1][0]);
  assert.equal(continuarDesdeConexion(1,inicio,"1.1"),secuencias[1][0]);
  assert.equal(continuarDesdeConexion(1,inicio,"0.1"),secuencias[1][0]);
  const bienvenida=historia(["0.1","0","1.1","1.2","1"]);
  assert.equal(continuarDesdeConexion(1,bienvenida,"2.1"),secuencias[1][3]);
  assert.equal(continuarDesdeConexion(0,historia(secuencias.flat().map(p=>p.clave)),null),null);
});

test("La secuencia numera cada ejercicio una vez y reproduce sus ejemplos",()=>{
  const claves=[],rutas=new Set(),ejemplos=[];
  assert.deepEqual(secuencias.map(unidad=>unidad.length),[2,5,4,5,5,5,5]);
  for(const [u,unidad] of secuencias.entries()){
    const historial=[];
    for(const [i,paso] of unidad.entries()){
      const {clave,href,contenido:[titulo,idea,motivo,codigo,salida,tarea]}=paso;
      assert.ok(titulo && idea && motivo);
      assert.equal(pendienteUnidad(u,historial),paso);
      if(u)assert.equal(href,"#/foundations/0"+u+"/paso/"+(i+1));
      if(u<=2 || paso.inicio)assert.ok(tarea);
      historial.push({reto:clave});
      claves.push(clave);
      rutas.add(href);
      if(codigo)ejemplos.push([codigo,salida]);
    }
    assert.equal(pendienteUnidad(u,historial),undefined);
  }
  assert.equal(rutas.size,31);
  assert.deepEqual(claves.filter(k=>k.startsWith("lab-")),
    ["lab-01.5","lab-extra","lab-02.8","lab-03.7","lab-04.6","lab-05.8","lab-06.6"]);
  assert.deepEqual(claves.filter(k=>!k.startsWith("lab-")),["0.1","0","1.1","1.2","1","2.1","2.2","2",
    ...[variables,tipos,operadores,entrada].flatMap((curso,i)=>[...curso.claves,String(i+3)])]);
  const prueba=spawnSync(process.env.PYTHON || (process.platform==="win32"?"python":"python3"),["-B","-c",`
from contextlib import redirect_stdout
from io import StringIO
from unittest.mock import patch
import json, sys
for codigo,esperada in json.load(sys.stdin):
    salida = StringIO()
    def responder(pregunta):
        respuesta = "Luz" if "Nombre" in pregunta else "5"
        print(pregunta + respuesta)
        return respuesta
    with redirect_stdout(salida), patch("builtins.input", responder):
        exec(codigo, {})
    assert salida.getvalue().removesuffix("\\n") == esperada, (codigo,salida.getvalue(),esperada)
`],{input:JSON.stringify(ejemplos),encoding:"utf8"});
  assert.equal(prueba.status,0,prueba.stderr);
});

test("El editor admite las 16 entregas de main.py y las 36 prácticas originales de las unidades 03 a 06", {
  skip: !existsSync(join(cwd,"aula.py")) && !process.env.ORIGAMI_FOUNDATIONS_DIR ? "Configura el repo de Foundations para probar el aula." : false
},()=>{
  const calculadora=k=>ejemploPerfil(4)+"\n\n"+ejemploCalculo(k);
  const uno=calculadora(4).replace('usuario = "Sofia"',fragmentos[0]);
  const dos=uno.replace("primero = 17\nsegundo = 4",fragmentos[1]);
  const tres=dos+"\n"+fragmentos[2];
  const casos={};
  for(const [i,unidad] of [variables,tipos,operadores,entrada].entries()){
    const u=i+3;
    const programa=[ejemplo,ejemploPerfil,calculadora,k=>[uno,dos,tres,tres][k-1]][i];
    for(const k of [1,2,3,4])casos[k===4?String(u):u+"."+k]=programa(k);
    unidad.lecciones.forEach((leccion,j)=>{casos["lab-0"+u+"."+(j+1)]=leccion.sol;});
    casos["lab-extra0"+u]=unidad.practicaWeb(13).sol;
  }
  const prueba=spawnSync(process.env.PYTHON || (process.platform==="win32"?"python":"python3"),["-B","-c",`
import json,sys
from aula import evaluar,simular
casos=json.load(sys.stdin)
assert len(casos)==52
for clave,codigo in casos.items():
    referencia=casos[clave+".3"].encode() if len(clave)==1 else None
    salidas=simular(codigo,clave)
    resultados=evaluar(clave,codigo.encode(),salidas,{},referencia)
    assert resultados and all(r[0] for r in resultados), (clave,resultados)
    if referencia:
        cambiado=codigo+"\\nextra = 1"
        assert not all(ok for ok,_ in evaluar(clave,cambiado.encode(),salidas,{},referencia)),clave
`],{cwd,input:JSON.stringify(casos),encoding:"utf8"});
  assert.equal(prueba.status,0,prueba.stderr);
});
