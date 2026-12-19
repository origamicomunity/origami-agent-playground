import {test} from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,realpathSync,readFileSync,writeFileSync,existsSync,rmSync,mkdirSync} from "node:fs";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {fileURLToPath} from "node:url";
import {spawnSync} from "node:child_process";
import {temasPruebas,extraPruebas} from "../src/js/pruebas-persistencia.js";
import {unidadPruebas,cuerpos,resultadoPruebas,informeSimulado} from "../src/js/paginas/unidad-pruebas.js";
import {unidadMigracion} from "../src/js/paginas/unidad-migracion.js";
import {paginaDe} from "../src/js/navegacion.js";

const zip=fileURLToPath(new URL("../src/persistencia-06.zip",import.meta.url));
const leer=f=>readFileSync(f,"utf8");
const ejecutar=(cwd,...args)=>spawnSync(process.env.PYTHON||(process.platform==="win32"?"python":"python3"),
  ["-B","-X","utf8",...args],{cwd,encoding:"utf8",timeout:30000});
function ok(cwd,...args){
  const r=ejecutar(cwd,...args);
  assert.equal(r.status,0,[r.stdout,r.stderr,r.error].join("\n"));
  return r.stdout.replace(/\r\n/g,"\n").trimEnd();
}
const conPytest={skip:ejecutar(tmpdir(),"-c","import pytest; import sys; assert sys.prefix != sys.base_prefix").status===0
  ?false:"Usa PYTHON con el intérprete de un entorno virtual con pytest."};
function extraer(t){
  const d=realpathSync(mkdtempSync(join(tmpdir(),"origami pruebas ")));
  t.after(()=>rmSync(d,{recursive:true,force:true}));
  ok(d,"-m","zipfile","-e",zip,".");
  return join(d,"persistencia-06");
}

test("Persistence 06 · continuidad desde migración, curso completo y 36 rutas",()=>{
  const c=JSON.parse(leer(new URL("../src/cursos.json",import.meta.url))).cursos.find(c=>c.id===unidadPruebas.curso);
  assert.ok(c.rutas.includes("#/persistencia/06"));
  assert.equal(c.etapas[5].titulo,unidadPruebas.titulo);
  assert.equal(c.etapas[5].estado,"disponible");
  assert.equal(unidadMigracion.siguiente,"#/persistencia/06/teoria");
  for(const [grupo,tope] of [["teoria",10],["practica",13],["repaso",10]]){
    const base="#/persistencia/06/"+grupo;
    for(let i=0;i<=tope;i++)assert.equal(typeof paginaDe(base+(i?"/"+i:"")),"function");
    assert.equal(paginaDe(base+"/"+(tope+1)),null);
  }
});

test("Persistence 06 · el visor distingue los seis casos y los dos tipos de fallo en la entrega",()=>{
  const sano=informeSimulado(0);
  assert.equal(sano.correctos,6);
  assert.equal(new Set(sano.filas.map(f=>f.id)).size,6);
  for(const [i,caso] of ["test_consulta[json]","test_reapertura[sqlite]","test_reversion","test_entrega","test_entrega"].entries()){
    const r=informeSimulado(i+1);
    assert.equal(r.correctos,5);
    assert.equal(r.filas.find(f=>!f.ok).id,caso);
    assert.notEqual(r.obtenido,r.esperado);
    assert.ok(temasPruebas[r.tema-1]);
  }
  assert.deepEqual(informeSimulado(0),sano);
});

test("Persistence 06 · la descarga reconstruye el turno y protege la agenda sin depender de pytest",t=>{
  const d=extraer(t);
  assert.equal((leer(join(d,"centro/test_persistencia.py")).match(/raise NotImplementedError/g)||[]).length,4);
  const muestra=leer(join(d,"muestras/inicio.json"));
  mkdirSync(join(d,"datos"));
  writeFileSync(join(d,"datos/agenda.sqlite3"),"privada");
  assert.equal(ok(d,"-m","centro.ensayo"),resultadoPruebas);
  assert.equal(ok(d,"-m","centro.ensayo"),resultadoPruebas);
  assert.equal(leer(join(d,"muestras/inicio.json")),muestra);
  assert.equal(leer(join(d,"datos/agenda.sqlite3")),"privada");
  assert.equal(existsSync(join(d,"knowledge-vault.zip")),false);
});

test("Persistence 06 · ocho temas, 24 ejemplos, errores, predicciones y nueve laboratorios",conPytest,t=>{
  const d=extraer(t);
  assert.equal(temasPruebas.length,8);
  for(const [i,l] of temasPruebas.entries()){
    assert.ok(l.teoria.length>=3&&l.pasos.length>=3&&l.partes.length>=3&&l.cambios.length===2,l.titulo);
    for(const [codigo,salida] of [[l.ejemplo,l.salida],...l.cambios.map(c=>c.slice(1,3))]){
      assert.equal(ok(d,"-c",codigo),salida,l.titulo);
    }
    assert.ok(l.quiz[2][l.quiz[3]]&&l.claves.length>=2&&l.reflexion&&l.error.length===3);
    ok(d,"-c",l.quiz[0]);
    const r=ejecutar(d,"-c",l.error[0]);
    const esperado=["ModuleNotFoundError","Pasó","FileNotFoundError","TypeError","1\n0","DID NOT RAISE","True","OperationalError"][i];
    if([1,4,6].includes(i))assert.equal(r.stdout.trim().replace(/\r\n/g,"\n"),esperado);
    else {assert.equal(r.status,1); assert.ok(r.stderr.includes(esperado),r.stderr);}
  }
  for(const [i,l] of [...temasPruebas,extraPruebas].entries()){
    const id=i===8?"extra06":"06."+(i+1), archivo=join(d,"labs",id+".py");
    assert.ok(leer(archivo).includes(l.lab));
    writeFileSync(archivo,l.sol);
    assert.match(ok(d,"comprobar.py","lab",id),/Superado/);
  }
});

test("Persistence 06 · retos acumulativos, fallos simulados y entrega independiente sin datos privados",conPytest,t=>{
  const d=extraer(t), f=join(d,"centro/test_persistencia.py");
  const base=leer(f), entrega=join(d,"knowledge-vault.zip");
  const codigo=(soluciones,decision="")=>{
    let i=0;
    return base.replace(/^ +raise NotImplementedError.*$/gm,linea=>soluciones[i++]??linea)
      .replace('DECISION = ""',"DECISION = "+JSON.stringify(decision));
  };
  const falla=(paso,motivo)=>{
    const r=ejecutar(d,"comprobar.py",paso);
    assert.equal(r.status,1,r.stdout+r.stderr);
    assert.match(r.stdout,motivo);
    assert.equal(existsSync(entrega),false);
  };
  falla("6.1",/test_consulta/);
  writeFileSync(f,codigo(["    assert True"]));
  falla("6.1",/72/);
  for(const [i,paso] of ["6.1","6.2","6.3"].entries()){
    writeFileSync(f,codigo(cuerpos.slice(0,i+1)));
    assert.match(ok(d,"comprobar.py",paso),/Superado/);
  }
  writeFileSync(f,codigo(cuerpos).replace('assert vault.leer() == antes','assert vault.leer()["tareas"] == antes["tareas"]'));
  falla("6.3",/talleres/);
  writeFileSync(f,codigo(cuerpos).replace("assert vault.restaurar() == final","vault.restaurar()"));
  falla("6",/restaurado/);
  writeFileSync(f,codigo(cuerpos));
  falla("6",/DECISION/);
  writeFileSync(f,codigo(cuerpos,"Los mismos ID y campos conservan el estado. Con otro título se rechaza el lote."));
  mkdirSync(join(d,"datos"));
  writeFileSync(join(d,"datos/agenda.json"),"privada");
  writeFileSync(join(d,"centro/privado.py"),"privado");
  writeFileSync(join(d,"muestras/privado.json"),"privado");
  assert.match(ok(d,"comprobar.py","6"),/knowledge-vault\.zip/);
  const original=readFileSync(entrega);
  assert.match(ok(d,"comprobar.py","6"),/knowledge-vault-2\.zip/);
  assert.deepEqual(readFileSync(entrega),original);
  const pasos=JSON.parse(leer(join(d,".curso/resultados.json")));
  assert.ok(["6.1","6.2","6.3","6"].every(id=>pasos[id].ok));
  const lista=ok(d,"-m","zipfile","-l",entrega);
  assert.doesNotMatch(lista,/privado|datos\/|\.curso|\.venv|\.sqlite3|\.log|__pycache__/);
  ok(d,"-m","zipfile","-e",entrega,"../revision");
  const otro=join(d,"../revision/entrega");
  assert.match(leer(join(otro,"README.md")),/pytest/);
  assert.match(ok(otro,"-m","pytest","-q","centro/test_persistencia.py"),/6 passed/);
  assert.equal(ok(otro,"-m","centro.ensayo"),resultadoPruebas);
  ok(otro,"-c",'import sqlite3, pathlib\nc = sqlite3.connect(":memory:")\nc.executescript(pathlib.Path("esquema.sql").read_text(encoding="utf-8"))\nassert c.execute("PRAGMA foreign_keys").fetchone() == (1,)\nassert c.execute("PRAGMA foreign_key_list(tareas)").fetchone()[2:5] == ("talleres", "taller_id", "id")');
});
