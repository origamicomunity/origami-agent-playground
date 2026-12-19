import {test} from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,realpathSync,readFileSync,writeFileSync,existsSync,rmSync} from "node:fs";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {fileURLToPath} from "node:url";
import {spawnSync} from "node:child_process";
import {temasJSON,extraJSON} from "../src/js/agenda-json.js";
import {unidadJSON,soluciones,resultadoJSON} from "../src/js/paginas/unidad-json.js";
import {unidadArchivos} from "../src/js/paginas/unidad-archivos.js";
import {paginaDe} from "../src/js/navegacion.js";

const zip=fileURLToPath(new URL("../src/persistencia-02.zip",import.meta.url));
const leer=f=>readFileSync(f,"utf8");
const ejecutar=(cwd,...args)=>spawnSync(process.env.PYTHON||(process.platform==="win32"?"python":"python3"),
  ["-B","-X","utf8",...args],{cwd,encoding:"utf8",timeout:18000});
function ok(cwd,...args){
  const r=ejecutar(cwd,...args);
  assert.equal(r.status,0,[r.stdout,r.stderr,r.error].join("\n"));
  return r.stdout.replace(/\r\n/g,"\n").trimEnd();
}
function temporal(t){
  const d=realpathSync(mkdtempSync(join(tmpdir(),"origami sesión JSON ")));
  t.after(()=>rmSync(d,{recursive:true,force:true}));
  return d;
}

test("Persistence 02 · continuación desde la 01 y navegación de las tres secciones",()=>{
  const c=JSON.parse(leer(new URL("../src/cursos.json",import.meta.url))).cursos.find(c=>c.id===unidadJSON.curso);
  assert.ok(c.rutas.includes("#/persistencia/02"));
  assert.equal(c.etapas[1].titulo,unidadJSON.titulo);
  assert.equal(unidadArchivos.siguiente,"#/persistencia/02/teoria");
  for(const [grupo,tope] of [["teoria",10],["practica",13],["repaso",10]]){
    const base="#/persistencia/02/"+grupo;
    for(let i=0;i<=tope;i++) assert.equal(typeof paginaDe(base+(i?"/"+i:"")),"function");
    assert.equal(paginaDe(base+"/"+(tope+1)),null);
  }
});

test("Persistence 02 · ocho lecciones, 24 programas y sus predicciones",t=>{
  const cwd=temporal(t);
  assert.equal(temasJSON.length,8);
  for(const l of temasJSON){
    assert.ok(l.teoria.length>=3 && l.pasos.length>=3 && l.partes.length>=3 && l.cambios.length===2,l.titulo);
    for(const [codigo,salida] of [[l.ejemplo,l.salida],...l.cambios.map(c=>c.slice(1,3))]){
      assert.equal(ok(cwd,"-c",codigo),salida,l.titulo);
    }
    assert.ok(l.quiz[2][l.quiz[3]] && l.claves.length>=2 && l.reflexion && l.error.length===3);
    ok(cwd,"-c",l.quiz[0]);
  }
});

test("Persistence 02 · ZIP, continuidad, reintentos, dos procesos y conservación de datos",t=>{
  const d=temporal(t);
  ok(d,"-m","zipfile","-e",zip,d);
  const cwd=join(d,"persistencia-02"),fuente=join(cwd,"centro","boveda.py");
  const datos=join(cwd,"datos","agenda.json"),txt=join(cwd,"datos","agenda.txt");
  const probar=(...args)=>ok(cwd,"comprobar.py",...args);
  const progreso=()=>JSON.parse(ok(cwd,"-c","from visualizer.server import progreso; import json; print(json.dumps(progreso()))"));
  const agenda=(...args)=>ok(d,join(cwd,"agenda_json.py"),...args);
  assert.ok(!existsSync(datos)&&!existsSync(join(cwd,".curso")));
  assert.match(probar("1"),/Superado/);
  ok(cwd,"informe.py","guardar");
  const informe=leer(txt);
  for(const [i,id] of ["2.1","2.2","2.3","2"].entries()){
    assert.equal(ejecutar(cwd,"comprobar.py",id).status,1);
    assert.equal(progreso()[id].ok,false);
    writeFileSync(fuente,leer(fuente).replace(/    raise NotImplementedError.*/,()=>soluciones[i].split("\n").slice(1).join("\n")));
    assert.equal(progreso()[id].cambio,true);
    assert.match(probar(id),/Superado/);
  }
  assert.equal(JSON.parse(agenda("vista")).talleres.length,4);
  assert.equal(agenda("ensayo"),"Ausente → primer arranque\nVacío → archivo vacío\nCortado → JSON mal formado\nSin tareas → agenda válida");
  assert.match(agenda("ver"),/Primer arranque/);
  assert.equal(agenda("completar","63"),"#63 · sin agenda");
  assert.ok(!existsSync(datos));
  assert.match(agenda("iniciar"),/Agenda creada/);
  const antes=JSON.parse(leer(datos));
  assert.equal(antes.tareas[1].completed,false);
  assert.equal(agenda("completar","63"),"#63 · completada");
  assert.equal(ok(join(cwd,"labs"),"../agenda_json.py","ver"),resultadoJSON);
  assert.equal(agenda("completar","63"),"#63 · ya hecha");
  assert.equal(agenda("completar","999"),"#999 · ausente");
  assert.match(agenda("iniciar"),/Se conserva/);
  antes.tareas[1].completed=true;
  assert.deepEqual(JSON.parse(leer(datos)),antes);
  assert.equal(leer(txt),informe);
  for(const texto of ["","  \n",'{"tareas":',"null",'{"tareas":[],"talleres":{}}',Buffer.from([255])]){
    writeFileSync(datos,texto);
    for(const args of [["iniciar"],["ver"],["completar","63"]]){
      const r=ejecutar(cwd,"agenda_json.py",...args);
      assert.equal(r.status,1);
      assert.ok(!r.stderr.includes("Traceback"));
      assert.deepEqual(readFileSync(datos),Buffer.from(texto));
    }
  }
  const correcta=leer(fuente);
  writeFileSync(fuente,correcta.replace("    recuperar(ruta)\n    texto = serializar","    texto = serializar"));
  assert.equal(ejecutar(cwd,"comprobar.py","2.3").status,1);
  writeFileSync(fuente,correcta);
  probar("2");
  assert.deepEqual(readFileSync(datos),Buffer.from([255]));
  for(const [i,l] of [...temasJSON,extraJSON].entries()){
    const lab=i===8?"extra02":"02."+(i+1),f=join(cwd,"labs",lab+".py");
    assert.ok(leer(f).includes(l.lab));
    assert.equal(ejecutar(cwd,"comprobar.py","lab",lab).status,1);
    writeFileSync(f,l.sol);
    assert.match(probar("lab",lab),/Superado/);
  }
  const final=Object.values(progreso());
  assert.equal(final.length,17);
  assert.ok(final.every(d=>d.ok&&!d.cambio));
  writeFileSync(fuente,correcta+"\n");
  const cambio=progreso();
  assert.ok(cambio["2"].cambio&&!cambio["1"].cambio&&!cambio["lab-02.1"].cambio);
});
