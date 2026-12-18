import {test} from 'node:test';
import assert from 'node:assert/strict';
import {registros} from '../src/js/registros.js';
import {soluciones,extra} from '../src/js/paginas/unidad-registros.js';
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
const zip=fileURLToPath(new URL('../src/estructuras-01.zip',import.meta.url));
const python=(cwd,...args)=>spawnSync(process.env.PYTHON||(process.platform==='win32'?'python':'python3'),['-B',...args],{cwd,encoding:'utf8',timeout:10000});
test('Unidad 01 · ocho conceptos, ejemplos, variaciones, errores y preguntas',()=>{
 assert.equal(registros.length,8);
 for(const l of registros){
  for(const [codigo,salida] of [[l.ejemplo,l.salida],...l.cambios.map(c=>c.slice(1,3))]){
    const r=python(undefined,'-c',codigo);assert.equal(r.status,0,r.stderr);assert.equal(r.stdout,salida+'\n');
  }
  const e=python(undefined,'-c',l.error[0]);assert.ok(e.stderr.includes(l.error[1].split('.')[0]),l.titulo);
  const q=python(undefined,'-c',l.quiz[0]),respuesta=l.quiz[2][l.quiz[3]];
  assert.ok(q.status?q.stderr.includes(respuesta):q.stdout.trim()===respuesta,l.titulo);
 }
});
test('Base de Foundations II, nueve prácticas opcionales y cuatro pasos de proyecto',()=>{
 const d=mkdtempSync(join(tmpdir(),'registros-'));
 try{
  assert.equal(python(d,'-m','zipfile','-e',zip,d).status,0);
  const cwd=join(d,'estructuras-01');
  function check(ok,...args){const r=python(cwd,'comprobar.py',...args);assert.equal(r.status,ok?0:1,r.stdout+r.stderr)}
  assert.equal(python(cwd,'-m','centro.pruebas').status,0);
  const ruta=join(cwd,'centro','tareas.py');
  let base=readFileSync(ruta,'utf8');
  for(const [i,sol] of soluciones.entries()){
    const key=i===3?'1':'1.'+(i+1);check(false,key);
    base=base.replace(/    raise NotImplementedError.*/,sol.split('\n').slice(1).join('\n'));
    writeFileSync(ruta,base);check(true,key);
  }
  for(const [a,b] of [['tarea.copy()','tarea'],['"completed": False','"completed": "False"'],['ficha(b), ficha(terminada)','ficha(terminada), ficha(b)']]){
    writeFileSync(ruta,base.replace(a,b));check(false,'1');
  }
  writeFileSync(ruta,base);check(true,'1');
  for(const [i,l] of [...registros,extra].entries()){
    const id=i===8?'extra01':'01.'+(i+1);check(false,'lab',id);
    writeFileSync(join(cwd,'labs',id+'.py'),l.sol);check(true,'lab',id);
  }
 }finally{rmSync(d,{recursive:true,force:true});}
});

import {colecciones} from "../src/js/colecciones.js";
import {soluciones as soluciones02, extra as extra02, examen, informe} from "../src/js/paginas/unidad-colecciones.js";
import {paginaDe} from "../src/js/navegacion.js";

test("Unidad 02 · navegación, ejemplos, variantes, diagnósticos y repaso",()=>{
  assert.equal(colecciones.length,8);
  const validar=(codigo,salida)=>{
    const r=python(undefined,"-c",codigo);
    assert.equal(r.status,0,r.stderr);
    assert.equal(r.stdout.trimEnd(),salida,codigo);
  };
  for(const l of colecciones){
    validar(l.ejemplo,l.salida);
    for(const [,c,s] of l.cambios)validar(c,s);
    assert.ok(python(undefined,"-c",l.error[0]).stderr.includes(l.error[1].split(".")[0]),l.titulo);
    validar(l.quiz[0],l.quiz[2][l.quiz[3]]);
  }
  for(const [,c,,op,i] of examen)validar(c,op[i]);
  for(const u of ["01","02"])for(const [s,max] of [["teoria",10],["practica",13],["repaso",10]]){
    const base="#/estructuras/"+u+"/"+s;
    for(let n=0;n<=max;n++)assert.equal(typeof paginaDe(base+(n?"/"+n:"")),"function");
    assert.equal(paginaDe(base+"/"+(max+1)),null);
  }
  assert.equal(paginaDe("#/estructuras/03/teoria"),null);
});

test("Unidad 02 · ZIP, progreso por unidad, tres retos, reenvíos y nueve laboratorios",()=>{
 const d=mkdtempSync(join(tmpdir(),"colecciones-"));
 try{
  const nombre="estructuras-02";
  const archivo=fileURLToPath(new URL("../src/"+nombre+".zip",import.meta.url));
  assert.equal(python(d,"-m","zipfile","-e",archivo,d).status,0);
  const cwd=join(d,nombre),ruta=join(cwd,"centro","colecciones.py");
  const check=(ok,...args)=>{
    const r=python(cwd,"comprobar.py",...args);
    assert.equal(r.status,ok?0:1,r.stdout+r.stderr);
  };
  check(true,"1");
  let base=readFileSync(ruta,"utf8");
  for(const [i,sol] of soluciones02.entries()){
    const id=i===3?"2":"2."+(i+1);
    check(false,id);
    base=base.replace(/    raise NotImplementedError.*/,sol.split("\n").slice(1).join("\n"));
    writeFileSync(ruta,base);
    check(true,id);
  }
  assert.equal(python(cwd,"-m","centro.colecciones").stdout.trimEnd(),informe);
  for(const [a,b,k] of [
    ["return ids","return list(set(ids))","2.1"],
    ['return (tarea["taller_id"], tarea["title"])','return [tarea["taller_id"], tarea["title"]]','2.2'],
    ["descartes.append(i)","descartes.append(n)","2.3"],
    ["continue","claves.add(clave_revision(tarea))\n            continue","2.3"],
    ["revisar.append(n)","revisar.append(n)\n            continue","2.3"],
    ["return lineas","return "+JSON.stringify(informe.split("\n")),"2"]
  ]){
    assert.ok(base.includes(a));writeFileSync(ruta,base.replace(a,b));check(false,k);
  }
  writeFileSync(ruta,base);
  check(true,"2");
  for(const [i,l] of [...colecciones,extra02].entries()){
    const id=i===8?"extra02":"02."+(i+1);
    check(false,"lab",id);
    writeFileSync(join(cwd,"labs",id+".py"),l.sol);
    check(true,"lab",id);
  }
  const progreso=()=>JSON.parse(python(cwd,"-c","import json;from visualizer.server import progreso; print(json.dumps(progreso()))").stdout);
  const r=progreso();
  for(const id of ["1","1.1","2","2.1","lab-02.1","lab-extra02"])assert.ok(r[id].ok&&!r[id].cambio,id);
  writeFileSync(ruta,base+"\n");
  assert.ok(progreso()["2"].cambio&&!progreso()["1"].cambio);
  writeFileSync(ruta,base);
  const tareas=join(cwd,"centro","tareas.py");
  writeFileSync(tareas,readFileSync(tareas,"utf8")+"\n");
  assert.ok(progreso()["1"].cambio&&progreso()["2"].cambio&&!progreso()["lab-02.2"].cambio);
 }finally{rmSync(d,{recursive:true,force:true});}
});
