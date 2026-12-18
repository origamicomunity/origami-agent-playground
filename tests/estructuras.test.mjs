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
