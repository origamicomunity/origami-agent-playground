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
  for(const u of ["01","02","03","04","05","06"])for(const [s,max] of [["teoria",10],["practica",13],["repaso",10]]){
    const base="#/estructuras/"+u+"/"+s;
    for(let n=0;n<=max;n++)assert.equal(typeof paginaDe(base+(n?"/"+n:"")),"function");
    assert.equal(paginaDe(base+"/"+(max+1)),null);
  }
  assert.equal(paginaDe("#/estructuras/07/teoria"),null);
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

import {agenda} from "../src/js/agenda.js";
import {soluciones as soluciones03,extra as extra03,examen as examen03,informe as informe03} from "../src/js/paginas/unidad-agenda.js";

test("Unidad 03 · ejemplos, errores, variantes y evaluación de las ocho lecciones",()=>{
  assert.equal(agenda.length,8);
  function verificar(codigo,salida){
    const r=python(undefined,"-c",codigo);
    assert.equal(r.status,0,r.stderr);
    assert.equal(r.stdout.trimEnd(),salida,codigo);
  }
  for(const l of agenda){
    verificar(l.ejemplo,l.salida);
    for(const [,codigo,salida] of l.cambios)verificar(codigo,salida);
    assert.ok(python(undefined,"-c",l.error[0]).stderr.includes(l.error[1].split(".")[0]),l.titulo);
    verificar(l.quiz[0],l.quiz[2][l.quiz[3]]);
  }
  for(const [,codigo,,opciones,i] of examen03)verificar(codigo,opciones[i]);
});

test("Unidad 03 · sesión, cambios por ID, reintentos, ausencias y continuidad",()=>{
  const dir=mkdtempSync(join(tmpdir(),"agenda-"));
  try{
    const archivo=fileURLToPath(new URL("../src/estructuras-03.zip",import.meta.url));
    assert.equal(python(dir,"-m","zipfile","-e",archivo,dir).status,0);
    const cwd=join(dir,"estructuras-03"),ruta=join(cwd,"centro","agenda.py");
    const check=(ok,...args)=>{
      const r=python(cwd,"comprobar.py",...args);
      assert.equal(r.status,ok?0:1,r.stdout+r.stderr);
    };
    check(true,"1");
    check(true,"2");
    let base=readFileSync(ruta,"utf8");
    for(const [i,sol] of soluciones03.entries()){
      const id=i>=3?"3":"3."+(i+1);
      check(false,id);
      base=base.replace(/    raise NotImplementedError.*/,sol.split("\n").slice(1).join("\n"));
      writeFileSync(ruta,base);
      if(i!==3)check(true,id);
    }
    assert.equal(python(cwd,"-m","centro.agenda").stdout.trimEnd(),informe03);
    for(const [a,b,k] of [
      ["return tarea.copy()","return tarea","3.1"],
      ["return None","return False","3.1"],
      ["salida.append(nueva.copy())","salida.append(nueva)","3.2"],
      ['return salida, "ya hecha"','return salida, "completada"',"3.3"],
      ["salida[i] = completar(tarea)",'tarea["completed"] = True',"3.3"],
      ['estado = "eliminada"','estado = "ausente"',"3"],
      ["eliminar_por_id(actual, 27)","eliminar_por_id(tareas, 27)","3"],
      ["return lineas","return "+JSON.stringify(informe03.split("\n")),"3"]
    ]){
      assert.ok(base.includes(a));
      writeFileSync(ruta,base.replace(a,b));
      check(false,k);
    }
    writeFileSync(ruta,base);
    check(true,"3");
    for(const [i,l] of [...agenda,extra03].entries()){
      const id=i===8?"extra03":"03."+(i+1);
      check(false,"lab",id);
      writeFileSync(join(cwd,"labs",id+".py"),l.sol);check(true,"lab",id);
    }
    const progreso=()=>JSON.parse(python(cwd,"-c","import json;from visualizer.server import progreso;print(json.dumps(progreso()))").stdout);
    const r=progreso();
    for(const id of ["1","2","3","3.1","3.2","3.3","lab-03.1","lab-extra03"])assert.ok(r[id].ok&&!r[id].cambio,id);
    writeFileSync(ruta,base+"\n");
    assert.ok(progreso()["3"].cambio&&!progreso()["2"].cambio);
    writeFileSync(ruta,base);
    const colecciones=join(cwd,"centro","colecciones.py");
    writeFileSync(colecciones,readFileSync(colecciones,"utf8")+"\n");
    const nuevo=progreso();
    assert.ok(nuevo["3"].cambio&&nuevo["2"].cambio&&!nuevo["1"].cambio&&!nuevo["lab-extra03"].cambio);
  }finally{rmSync(dir,{recursive:true,force:true});}
});

import {busqueda} from "../src/js/busqueda.js";
import {soluciones as soluciones04,extra as extra04,examen as examen04,informe as informe04} from "../src/js/paginas/unidad-busqueda.js";

test("Unidad 04 · ocho microlecciones, ejemplos, variaciones y repaso",()=>{
  assert.equal(busqueda.length,8);
  function verificar(codigo,salida){
    const r=python(undefined,"-c",codigo);
    assert.equal(r.status,0,r.stderr);
    assert.equal(r.stdout.trimEnd(),salida,codigo);
  }
  for(const l of busqueda){
    verificar(l.ejemplo,l.salida);
    for(const [,codigo,salida] of l.cambios)verificar(codigo,salida);
    assert.ok(python(undefined,"-c",l.error[0]).stderr.includes(l.error[1].split(".")[0]),l.titulo);
    verificar(l.quiz[0],l.quiz[2][l.quiz[3]]);
  }
  for(const [,codigo,,opciones,i] of examen04)verificar(codigo,opciones[i]);
});

test("Unidad 04 · filtros, desempates, consultas sobre la agenda completa y nueve laboratorios",()=>{
  const dir=mkdtempSync(join(tmpdir(),"busqueda-"));
  try{
    const archivo=fileURLToPath(new URL("../src/estructuras-04.zip",import.meta.url));
    assert.equal(python(dir,"-m","zipfile","-e",archivo,dir).status,0);
    const cwd=join(dir,"estructuras-04"),ruta=join(cwd,"centro","busqueda.py");
    const check=(ok,...args)=>{
      const r=python(cwd,"comprobar.py",...args);
      assert.equal(r.status,ok?0:1,r.stdout+r.stderr);
    };
    for(const u of ["1","2","3"])check(true,u);
    let base=readFileSync(ruta,"utf8");
    for(const [i,sol] of soluciones04.entries()){
      const id=i===3?"4":"4."+(i+1);
      check(false,id);
      base=base.replace(/    raise NotImplementedError.*/,sol.split("\n").slice(1).join("\n"));
      writeFileSync(ruta,base);
      check(true,id);
    }
    assert.equal(python(cwd,"-m","centro.busqueda").stdout.trimEnd(),informe04);
    for(const [a,b,k] of [
      ["texto.strip().casefold()","texto.casefold()","4.1"],
      ["and parte in","or parte in","4.1"],
      ['t["title"].casefold(), t["id"]','t["title"].casefold()',"4.2"],
      ['"media": 1, "baja": 2','"media": 2, "baja": 1',"4.2"],
      ['t["id"]: t.copy()', 't["id"]: t',"4.3"],
      ["indice = indexar(tareas)","indice = indexar(visibles)","4"],
      ["if registro != directo:","if False:","4"],
      ["return lineas","return "+JSON.stringify(informe04.split("\n")),"4"]
    ]){
      assert.ok(base.includes(a));writeFileSync(ruta,base.replace(a,b));check(false,k);
    }
    writeFileSync(ruta,base);check(true,"4");
    for(const [i,l] of [...busqueda,extra04].entries()){
      const id=i===8?"extra04":"04."+(i+1);
      check(false,"lab",id);
      writeFileSync(join(cwd,"labs",id+".py"),l.sol);check(true,"lab",id);
    }
    const progreso=()=>JSON.parse(python(cwd,"-c","import json;from visualizer.server import progreso;print(json.dumps(progreso()))").stdout);
    const r=progreso();
    for(const id of ["1","2","3","4","4.1","4.2","4.3","lab-04.1","lab-extra04"])assert.ok(r[id].ok&&!r[id].cambio,id);
    writeFileSync(ruta,base+"\n");
    assert.ok(progreso()["4"].cambio&&!progreso()["3"].cambio);
    writeFileSync(ruta,base);
    const anterior=join(cwd,"centro","agenda.py");
    writeFileSync(anterior,readFileSync(anterior,"utf8")+"\n");
    const nuevo=progreso();
    assert.ok(nuevo["4"].cambio&&nuevo["3"].cambio&&!nuevo["2"].cambio&&!nuevo["lab-extra04"].cambio);
  }finally{rmSync(dir,{recursive:true,force:true});}
});

import {relaciones} from "../src/js/relaciones.js";
import {soluciones as soluciones05,extra as extra05,examen as examen05,informe as informe05} from "../src/js/paginas/unidad-relaciones.js";

test("Unidad 05 · ocho microlecciones, ejemplos, variaciones y repaso",()=>{
  assert.equal(relaciones.length,8);
  function verificar(codigo,salida){
    const r=python(undefined,"-c",codigo);
    assert.equal(r.status,0,r.stderr);
    assert.equal(r.stdout.trimEnd(),salida,codigo);
  }
  for(const l of relaciones){
    assert.ok(l.ejemplo.includes(l.partes.map(([parte])=>parte).join("")),l.titulo);
    verificar(l.ejemplo,l.salida);
    for(const [,codigo,salida] of l.cambios)verificar(codigo,salida);
    assert.ok(python(undefined,"-c",l.error[0]).stderr.includes(l.error[1].split(".")[0]),l.titulo);
    verificar(l.quiz[0],l.quiz[2][l.quiz[3]]);
  }
  for(const [,codigo,,opciones,i] of examen05)verificar(codigo,opciones[i]);
});

test("Unidad 05 · vínculos, referencias desconocidas, informe de lecturas y nueve laboratorios",()=>{
  const dir=mkdtempSync(join(tmpdir(),"relaciones-"));
  try{
    const archivo=fileURLToPath(new URL("../src/estructuras-05.zip",import.meta.url));
    assert.equal(python(dir,"-m","zipfile","-e",archivo,dir).status,0);
    const cwd=join(dir,"estructuras-05"),ruta=join(cwd,"centro","relaciones.py");
    const check=(ok,...args)=>{
      const r=python(cwd,"comprobar.py",...args);
      assert.equal(r.status,ok?0:1,r.stdout+r.stderr);
    };
    for(const u of ["1","2","3","4"])check(true,u);
    let base=readFileSync(ruta,"utf8");
    for(const [i,sol] of soluciones05.entries()){
      const id=i===3?"5":"5."+(i+1);
      check(false,id);
      base=base.replace(/    raise NotImplementedError.*/,sol.split("\n").slice(1).join("\n"));
      writeFileSync(ruta,base);
      check(true,id);
    }
    assert.equal(python(cwd,"-m","centro.relaciones").stdout.trimEnd(),informe05);
    const comprobarAgenda=python(cwd,"-c",`from centro.relaciones import tareas_de_prueba, talleres_de_prueba, informe
from centro.busqueda import agenda_de_prueba
tareas = tareas_de_prueba()
talleres = talleres_de_prueba()
assert tareas[:-1] == agenda_de_prueba()
assert tareas[-1]["id"] == 71 and tareas[-1]["taller_id"] == "T99"
hecha = informe(tareas, talleres, 31, "T03")
ausente = informe(tareas, talleres, 27, "T03")
assert hecha[0] == "Cambio #31: vinculada" and ausente[0] == "Cambio #27: ausente"
assert hecha[1:] == ausente[1:]
assert "#47 | Leer guía | Sin taller" in hecha
`);
    assert.equal(comprobarAgenda.status,0,comprobarAgenda.stderr);
    for(const [a,b,k] of [
      ["taller.copy()", "taller", "5.1"],
      ['return "desconocida", None','return "sin taller", None',"5.1"],
      ['copia = tarea.copy()','copia = tarea',"5.2"],
      ['return copia, "desconocida"','copia["taller_id"] = codigo\n        return copia, "desconocida"',"5.2"],
      ['f"Revisar {codigo}"','"Sin taller"',"5.3"],
      ['f"{codigo} · ', 'f"X · ',"5.3"],
      ["actual = tareas.copy()","actual = tareas","5"],
      ['enumerate(tareas)', 'enumerate(pendientes(tareas, "leer"))',"5"],
      ['pendientes(actual, "leer")', 'pendientes(actual)',"5"],
      ["return lineas","return "+JSON.stringify(informe05.split("\n")),"5"]
    ]){
      assert.ok(base.includes(a));writeFileSync(ruta,base.replace(a,b));check(false,k);
    }
    writeFileSync(ruta,base);check(true,"5");
    for(const [i,l] of [...relaciones,extra05].entries()){
      const id=i===8?"extra05":"05."+(i+1);
      check(false,"lab",id);
      writeFileSync(join(cwd,"labs",id+".py"),l.sol);check(true,"lab",id);
    }
    const progreso=()=>JSON.parse(python(cwd,"-c","import json;from visualizer.server import progreso;print(json.dumps(progreso()))").stdout);
    const r=progreso();
    for(const id of ["1","2","3","4","5","5.1","5.2","5.3","lab-05.1","lab-extra05"])assert.ok(r[id].ok&&!r[id].cambio,id);
    writeFileSync(ruta,base+"\n");
    assert.ok(progreso()["5"].cambio&&!progreso()["4"].cambio);
    writeFileSync(ruta,base);
    const anterior=join(cwd,"centro","busqueda.py");
    writeFileSync(anterior,readFileSync(anterior,"utf8")+"\n");
    const nuevo=progreso();
    assert.ok(nuevo["5"].cambio&&nuevo["4"].cambio&&!nuevo["3"].cambio&&!nuevo["lab-extra05"].cambio);
  }finally{rmSync(dir,{recursive:true,force:true});}
});

import {integracion} from "../src/js/integracion.js";
import {bloquesMenu,soluciones as soluciones06,extra as extra06,examen as examen06,informe as informe06} from "../src/js/paginas/unidad-integracion.js";

test("Unidad 06 · ocho microlecciones, ejemplos, variaciones y repaso",()=>{
  assert.equal(integracion.length,8);
  function verificar(codigo,salida){
    const r=python(undefined,"-c",codigo);
    assert.equal(r.status,0,r.stderr);
    assert.equal(r.stdout.trimEnd(),salida,codigo);
  }
  for(const l of integracion){
    assert.ok(l.ejemplo.includes(l.partes.map(([parte])=>parte).join("")),l.titulo);
    verificar(l.ejemplo,l.salida);
    for(const [,codigo,salida] of l.cambios)verificar(codigo,salida);
    assert.ok(python(undefined,"-c",l.error[0]).stderr.includes(l.error[1].split(".")[0]),l.titulo);
    verificar(l.quiz[0],l.quiz[2][l.quiz[3]]);
  }
  for(const [,codigo,,opciones,i] of examen06)verificar(codigo,opciones[i]);
});

test("Unidad 06 · sesión interactiva, integración, filtro por taller y ZIP independiente",()=>{
  const dir=mkdtempSync(join(tmpdir(),"integracion-"));
  try{
    const archivo=fileURLToPath(new URL("../src/estructuras-06.zip",import.meta.url));
    assert.equal(python(dir,"-m","zipfile","-e",archivo,dir).status,0);
    const cwd=join(dir,"estructuras-06"),f=nombre=>join(cwd,"centro",nombre+".py");
    const check=(ok,...args)=>{
      const r=python(cwd,"comprobar.py",...args);
      assert.equal(r.status,ok?0:1,r.stdout+r.stderr);
      return r.stdout;
    };
    const progreso=()=>JSON.parse(python(cwd,"-c","import json;from visualizer.server import progreso;print(json.dumps(progreso()))").stdout);
    for(const u of ["1","2","3","4","5"])check(true,u);
    let base=readFileSync(f("terminal"),"utf8"),menu=readFileSync(f("__main__"),"utf8");
    for(const [i,sol] of soluciones06.entries()){
      const id=i===3?"6":"6."+(i+1);
      check(false,id);
      if(i===2){
        let paso=0;
        menu=menu.replace(/^.*>>> TODO 6\.3.*$/gm,linea=>linea+"\n"+bloquesMenu[paso++]);
        assert.equal(paso,3);
        writeFileSync(f("__main__"),menu);
        const visita=python(cwd,"-c",`import io, runpy, sys
sys.stdin = io.StringIO("Sol\\n6\\nN\\n47\\nLeer guía\\nmedia\\nT03\\nT\\nT03\\nP\\n0\\n5\\n")
runpy.run_module("centro", run_name="__main__")`);
        assert.equal(visita.status,0,visita.stderr);
        assert.match(visita.stdout,/Completa la misión 6\.4[\s\S]*#47 \| Leer guía/);
      }else{
        base=base.replace(/    raise NotImplementedError.*/,sol.split("\n").slice(1).join("\n"));
        writeFileSync(f("terminal"),base);
      }
      check(true,id);
    }
    const zip=join(cwd,"smart-task-manager.zip"),inicial=readFileSync(zip);
    const extraer=python(dir,"-m","zipfile","-e",zip,dir);
    assert.equal(extraer.status,0,extraer.stderr);
    const entrega=join(dir,"entrega");
    const archivos=python(dir,"-c","import sys,zipfile;print(*zipfile.ZipFile(sys.argv[1]).namelist(),sep='\\n')",zip).stdout.trim().split("\n");
    assert.equal(archivos.length,14);
    assert.ok(archivos.every(n=>/^entrega\/(README\.md|centro\/\w+\.py)$/.test(n)));
    for(const m of ["centro.pruebas","centro.pruebas_agenda"]){
      const r=python(entrega,"-m",m);
      assert.equal(r.status,0,r.stderr);
    }
    const r=python(entrega,"-c","from centro.pruebas_agenda import ejemplo;from centro.terminal import listar;from centro.busqueda import indexar;from centro.relaciones import talleres_de_prueba;print(*listar(ejemplo(),indexar(talleres_de_prueba())),sep='\\n')");
    assert.equal(r.stdout.trimEnd(),informe06);
    for(const [a,b,k] of [
      ["if n is None:", "if not n:", "6.1"],
      ["codigo.strip() or None","codigo.strip().upper() or None","6.1"],
      ["return agregar(tareas, nueva)",'return tareas + [nueva], "creada"',"6.1"],
      ["ordenar(pendientes(tareas))","ordenar(tareas)","6.2"],
      ["tareas = abrir_agenda(tareas, catalogo)","abrir_agenda(tareas, catalogo)","6.3"],
      ["tareas = abrir_agenda(tareas, catalogo)","tareas = abrir_agenda([], catalogo)","6.3"],
      ["seleccion = [t for t","tareas[:] = [t for t","6"],
      ['if t["taller_id"] == codigo','if t["taller_id"]',"6"]
    ]){
      const ruta=f(k==="6.3"?"__main__":"terminal"),original=k==="6.3"?menu:base;
      assert.ok(original.includes(a));
      const cambio=original.replace(a,b).replace("listar(seleccion, catalogo)",b.startsWith("tareas[:]")?"listar(tareas, catalogo)":"listar(seleccion, catalogo)");
      writeFileSync(ruta,cambio);
      check(false,k);
      writeFileSync(ruta,original);
    }
    assert.match(check(true,"6"),/smart-task-manager-2\.zip/);
    assert.deepEqual(readFileSync(zip),inicial);
    for(const [i,l] of [...integracion,extra06].entries()){
      const id=i===8?"extra06":"06."+(i+1);
      check(false,"lab",id);
      writeFileSync(join(cwd,"labs",id+".py"),l.sol);
      check(true,"lab",id);
    }
    const datos=progreso();
    for(const id of ["1","2","3","4","5","6.1","6.2","6.3","6","lab-06.1","lab-extra06"])assert.ok(datos[id].ok&&!datos[id].cambio,id);
    writeFileSync(f("__main__"),menu+"\n");
    const nuevo=progreso();
    assert.ok(nuevo["6"].cambio&&nuevo["6.3"].cambio&&!nuevo["5"].cambio&&!nuevo["lab-extra06"].cambio);
  }finally{rmSync(dir,{recursive:true,force:true});}
});
