import {test} from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,realpathSync,readFileSync,writeFileSync,existsSync,rmSync} from "node:fs";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {fileURLToPath} from "node:url";
import {spawnSync} from "node:child_process";
import {temasRepo,extraRepo} from "../src/js/repositorios.js";
import {unidadRepositorio,cuerpos,resultadoTurno,sesionTurno} from "../src/js/paginas/unidad-repositorio.js";
import {unidadJSON} from "../src/js/paginas/unidad-json.js";
import {paginaDe} from "../src/js/navegacion.js";

const zip=fileURLToPath(new URL("../src/persistencia-03.zip",import.meta.url));
const leer=f=>readFileSync(f,"utf8");
const ejecutar=(cwd,...args)=>spawnSync(process.env.PYTHON||(process.platform==="win32"?"python":"python3"),
  ["-B","-X","utf8",...args],{cwd,encoding:"utf8",timeout:18000});
function ok(cwd,...args){
  const r=ejecutar(cwd,...args);
  assert.equal(r.status,0,[r.stdout,r.stderr,r.error].join("\n"));
  return r.stdout.replace(/\r\n/g,"\n").trimEnd();
}
function temporal(t){
  const d=realpathSync(mkdtempSync(join(tmpdir(),"origami repositorio de tareas ")));
  t.after(()=>rmSync(d,{recursive:true,force:true}));
  return d;
}

test("Persistence 03 · abanico, continuidad desde JSON y las 36 rutas de unidad",()=>{
  const c=JSON.parse(leer(new URL("../src/cursos.json",import.meta.url))).cursos.find(c=>c.id===unidadRepositorio.curso);
  assert.ok(c.rutas.includes("#/persistencia/03"));
  assert.equal(c.etapas[2].titulo,unidadRepositorio.titulo);
  assert.equal(unidadJSON.siguiente,"#/persistencia/03/teoria");
  for(const [grupo,tope] of [["teoria",10],["practica",13],["repaso",10]]){
    const base="#/persistencia/03/"+grupo;
    for(let i=0;i<=tope;i++) assert.equal(typeof paginaDe(base+(i?"/"+i:"")),"function");
    assert.equal(paginaDe(base+"/"+(tope+1)),null);
  }
});

test("Persistence 03 · ocho temas, 24 ejemplos y sus predicciones",t=>{
  const cwd=temporal(t);
  assert.equal(temasRepo.length,8);
  for(const l of temasRepo){
    assert.ok(l.teoria.length>=3 && l.pasos.length>=3 && l.partes.length>=3 && l.cambios.length===2,l.titulo);
    for(const [codigo,salida] of [[l.ejemplo,l.salida],...l.cambios.map(c=>c.slice(1,3))]){
      assert.equal(ok(cwd,"-c",codigo),salida,l.titulo);
    }
    assert.ok(l.quiz[2][l.quiz[3]] && l.claves.length>=2 && l.reflexion && l.error.length===3);
    ok(cwd,"-c",l.quiz[0]);
  }
});

test("Persistence 03 · el visor mantiene copias separadas y cuenta escrituras reales",()=>{
  const s=sesionTurno();
  s.completar(0,47);
  assert.equal(s.estado(1,47),"Pendiente");
  assert.equal(s.estado(0,47),"Hecha");
  s.reabrir();
  assert.equal(s.estado(0,47),"Pendiente");
  for(const medio of [0,1]){
    assert.equal([47,47,63,999].map(n=>s.completar(medio,n)).join("\n"),resultadoTurno);
  }
  assert.deepEqual(s.escrituras,[1,1]);
  s.reabrir();
  assert.equal(s.estado(0,47),"Hecha");
  assert.deepEqual(s.escrituras,[0,1]);
});

test("Persistence 03 · ZIP acumulativo, reintentos, dos destinos, cambios por ID y nueve laboratorios",t=>{
  const d=temporal(t);
  ok(d,"-m","zipfile","-e",zip,d);
  const cwd=join(d,"persistencia-03"),fuente=join(cwd,"centro","repositorio.py"),datos=join(cwd,"datos","agenda.json");
  const probar=(...args)=>ok(cwd,"comprobar.py",...args);
  const progreso=()=>JSON.parse(ok(cwd,"-c","from visualizer.server import progreso; import json; print(json.dumps(progreso()))"));
  const turno=(...args)=>ok(d,join(cwd,"turno.py"),...args);
  assert.ok(!existsSync(datos)&&!existsSync(join(cwd,".curso")));
  for(const u of ["1","2"]) assert.match(probar(u),/Superado/);
  for(const [i,id] of ["3.1","3.2","3.3","3"].entries()){
    assert.equal(ejecutar(cwd,"comprobar.py",id).status,1);
    assert.equal(progreso()[id].ok,false);
    writeFileSync(fuente,leer(fuente).replace(/^ +raise NotImplementedError.*/m,()=>cuerpos[i]));
    assert.equal(progreso()[id].cambio,true);
    assert.match(probar(id),/Superado/);
  }
  assert.equal(turno("conectar"),"Memoria: True\nJSON: True");
  assert.equal(turno("aplicar","0"),"#0 · sin agenda · —");
  assert.ok(!existsSync(datos));
  ok(cwd,"agenda_json.py","iniciar");
  ok(cwd,"agenda_json.py","completar","63");
  const inicial=leer(datos), ids=["47","47","63","999"];
  assert.equal(turno("ensayo","47"),"Primer intento: completada\nSegundo intento: ya hecha");
  assert.equal(turno("simular",...ids),resultadoTurno);
  assert.equal(leer(datos),inicial);
  assert.match(turno("consultar","47"),/Pendiente/);
  assert.equal(turno("aplicar",...ids),resultadoTurno);
  assert.equal(ok(join(cwd,"labs"),"../turno.py","consultar","47"),"#47 | Leer guía | media | Hecha | T03");
  const esperado=JSON.parse(inicial);
  esperado.tareas[0].completed=true;
  assert.deepEqual(JSON.parse(leer(datos)),esperado);
  assert.match(turno("aplicar",...ids),/^#47 · ya hecha/);
  const correcta=leer(fuente);
  writeFileSync(fuente,correcta.replace('if estado == "completada":','if estado:'));
  assert.equal(ejecutar(cwd,"comprobar.py","3").status,1);
  assert.ok(!progreso()["3.3"].ok&&!progreso()["3"].ok);
  writeFileSync(fuente,correcta);
  writeFileSync(datos,'{"tareas":');
  for(const args of [["consultar","47"],["simular","47"],["aplicar","47"]]){
    const r=ejecutar(cwd,"turno.py",...args);
    assert.equal(r.status,1);
    assert.match(r.stderr,/JSON mal formado/);
    assert.equal(leer(datos),'{"tareas":');
  }
  probar("3");
  assert.equal(leer(datos),'{"tareas":');
  for(const [i,l] of [...temasRepo,extraRepo].entries()){
    const lab=i===8?"extra03":"03."+(i+1),f=join(cwd,"labs",lab+".py");
    assert.ok(leer(f).includes(l.lab));
    assert.equal(ejecutar(cwd,"comprobar.py","lab",lab).status,1);
    writeFileSync(f,l.sol);
    assert.match(probar("lab",lab),/Superado/);
  }
  const final=Object.values(progreso());
  assert.equal(final.length,21);
  assert.ok(final.every(d=>d.ok&&!d.cambio));
  writeFileSync(fuente,correcta+"\n");
  const cambio=progreso();
  assert.ok(cambio["3"].cambio&&!cambio["2"].cambio&&!cambio["1"].cambio&&!cambio["lab-03.1"].cambio);
});
