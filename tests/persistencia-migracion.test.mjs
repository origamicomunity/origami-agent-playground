import {test} from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,realpathSync,readFileSync,writeFileSync,existsSync,rmSync} from "node:fs";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {fileURLToPath} from "node:url";
import {spawnSync} from "node:child_process";
import {temasMigracion,extraMigracion} from "../src/js/migracion.js";
import {unidadMigracion,cuerpos,resultadoMigracion,sesionMigracion} from "../src/js/paginas/unidad-migracion.js";
import {unidadSQLite as unidadAnterior} from "../src/js/paginas/unidad-sqlite.js";
import {paginaDe} from "../src/js/navegacion.js";

const zip=fileURLToPath(new URL("../src/persistencia-05.zip",import.meta.url));
const leer=f=>readFileSync(f,"utf8");
const ejecutar=(cwd,...args)=>spawnSync(process.env.PYTHON||(process.platform==="win32"?"python":"python3"),
  ["-B","-X","utf8",...args],{cwd,encoding:"utf8",timeout:18000});
function ok(cwd,...args){
  const r=ejecutar(cwd,...args);
  assert.equal(r.status,0,[r.stdout,r.stderr,r.error].join("\n"));
  return r.stdout.replace(/\r\n/g,"\n").trimEnd();
}
function temporal(t){
  const d=realpathSync(mkdtempSync(join(tmpdir(),"origami migración ")));
  t.after(()=>rmSync(d,{recursive:true,force:true}));
  return d;
}

test("Persistence 05 · abanico, continuidad desde SQLite y las 36 rutas de unidad",()=>{
  const c=JSON.parse(leer(new URL("../src/cursos.json",import.meta.url))).cursos.find(c=>c.id===unidadMigracion.curso);
  assert.ok(c.rutas.includes("#/persistencia/05"));
  assert.equal(c.etapas[4].titulo,unidadMigracion.titulo);
  assert.equal(unidadAnterior.siguiente,"#/persistencia/05/teoria");
  for(const [grupo,tope] of [["teoria",10],["practica",13],["repaso",10]]){
    const base="#/persistencia/05/"+grupo;
    for(let i=0;i<=tope;i++) assert.equal(typeof paginaDe(base+(i?"/"+i:"")),"function");
    assert.equal(paginaDe(base+"/"+(tope+1)),null);
  }
});

test("Persistence 05 · ocho temas, 24 ejemplos y sus predicciones",t=>{
  const cwd=temporal(t);
  assert.equal(temasMigracion.length,8);
  for(const l of temasMigracion){
    assert.ok(l.teoria.length>=3 && l.pasos.length>=3 && l.partes.length>=3 && l.cambios.length===2,l.titulo);
    for(const [codigo,salida] of [[l.ejemplo,l.salida],...l.cambios.map(c=>c.slice(1,3))]){
      assert.equal(ok(cwd,"-c",codigo),salida,l.titulo);
    }
    assert.ok(l.quiz[2][l.quiz[3]] && l.claves.length>=2 && l.reflexion && l.error.length===3);
    ok(cwd,"-c",l.quiz[0]);
    const error=ejecutar(cwd,"-c",l.error[0]);
    const esperados=["KeyError","KeyError","True","OperationalError","[(81,), (90,)]","['Segundo fallo']","ValueError","OperationalError"];
    const esperado=esperados[temasMigracion.indexOf(l)];
    if(esperado.endsWith("Error")){
      assert.equal(error.status,1);
      assert.ok(error.stderr.includes(esperado),error.stderr);
    }else{
      assert.equal(error.status,0);
      assert.equal(error.stdout.trim(),esperado);
    }
  }
});

test("Persistence 05 · la simulación mantiene provisionales, rollback, confirmación y reintento",()=>{
  const s=sesionMigracion();
  for(const n of [1,1,2,3]){
    s.paso();
    assert.equal(s.leer().provisionales,n);
    assert.equal(s.leer().tareas,5);
  }
  s.paso();
  assert.equal(s.leer().fase,"fallo");
  assert.equal(s.leer().provisionales,0);
  assert.equal(s.leer().titulo81,"Revisar diseño");
  assert.equal(s.leer().talleres,4);
  assert.deepEqual(s.leer().errores,["ValueError · Conflicto en tarea 81"]);
  s.corregir();
  for(let i=0;i<5;i++)s.paso();
  assert.equal(s.leer().provisionales,4);
  assert.equal(s.leer().tareas,5);
  s.paso();
  assert.equal(s.leer().fase,"fin");
  assert.equal(s.leer().tareas,8);
  assert.equal(s.leer().talleres,5);
  assert.equal(s.leer().resumen,resultadoMigracion.split("\n")[2]);
  s.repetir();
  assert.ok(s.leer().estados.every(x=>x==="igual"));
  assert.equal(s.leer().tareas,8);
  assert.equal(s.leer().resumen,resultadoMigracion.split("\n")[4]);
  assert.equal(s.leer().errores.length,1);
});

test("Persistence 05 · descarga acumulativa, recuperación, reenvío y nueve laboratorios",t=>{
  const d=temporal(t);
  ok(d,"-m","zipfile","-e",zip,d);
  const cwd=join(d,"persistencia-05"),fuente=join(cwd,"centro","migracion.py"),carpeta=join(cwd,"datos","migracion");
  const probar=(...args)=>ok(cwd,"comprobar.py",...args);
  const progreso=()=>JSON.parse(ok(cwd,"-c","from visualizer.server import progreso; import json; print(json.dumps(progreso()))"));
  const terminal=(...args)=>ok(d,join(cwd,"migrar.py"),...args);
  assert.ok(!existsSync(join(cwd,"datos"))&&!existsSync(join(cwd,".curso")));
  for(const u of ["1","2","3","4"])assert.match(probar(u),/Superado/);
  for(const [i,id] of ["5.1","5.2","5.3","5"].entries()){
    assert.equal(ejecutar(cwd,"comprobar.py",id).status,1);
    assert.equal(progreso()[id].ok,false);
    writeFileSync(fuente,leer(fuente).replace(/^ +raise NotImplementedError.*/m,()=>cuerpos[i]));
    assert.equal(progreso()[id].cambio,true);
    assert.match(probar(id),/Superado/);
  }
  assert.ok(!existsSync(join(cwd,"datos")));
  assert.equal(ejecutar(cwd,"migrar.py","preparar").status,1);
  ok(cwd,"agenda_sql.py","muestra");
  ok(cwd,"agenda_sql.py","completar","81");
  const original=join(cwd,"datos","agenda.sqlite3"),antes=readFileSync(original);
  assert.equal(terminal("preparar"),"Copia lista · conflicto.json · corregido.json");
  const fuentes=()=>["conflicto","corregido"].map(c=>leer(join(carpeta,c+".json")));
  const lotes=fuentes();
  const inicial=terminal("estado");
  assert.equal(inicial,"5 tareas · 4 talleres\n#72 | Revisar diseño | Sin taller");
  for(const lote of ["conflicto","corregido"])assert.equal(terminal("revisar",lote),"3 tareas · 2 talleres en el JSON");
  assert.equal(terminal("probar"),"Nueva: True\nIdéntica: False\nConflicto en tarea 90");
  const ensayo=ejecutar(cwd,"migrar.py","ensayar","conflicto");
  assert.equal(ensayo.status,1);
  assert.equal(ensayo.stdout.replaceAll("\r","").trimEnd(),"Conflicto en tarea 81\nEstado del ensayo después del fallo\n"+inicial);
  assert.equal(terminal("ensayar","corregido"),"Ensayo · altas de talleres: 1 · altas de tareas: 3");
  assert.equal(terminal("registro"),"Sin errores registrados.");
  assert.equal(terminal("estado"),inicial);
  const problema=ejecutar(cwd,"migrar.py","importar","conflicto");
  assert.equal(problema.status,1);
  assert.equal(problema.stderr.trim(),"Conflicto en tarea 81");
  assert.equal(terminal("estado"),inicial);
  const altas=terminal("importar","corregido");
  const final=terminal("estado");
  assert.equal(final,"8 tareas · 5 talleres\n#72 | Revisar diseño | Sin taller\n#90 | Editar guía | Edición\n#92 | Revisar citas | Sin taller");
  assert.match(terminal("preparar"),/Se conserva/);
  const repeticion=ok(join(cwd,"labs"),"../migrar.py","importar","corregido");
  assert.equal([problema.stderr.trim(),inicial.split("\n")[0],altas,final.split("\n")[0],repeticion].join("\n"),resultadoMigracion);
  assert.equal(terminal("registro"),"ValueError · Conflicto en tarea 81");
  assert.equal(terminal("estado"),final);
  assert.equal(ok(join(cwd,"labs"),"../migrar.py","hechas"),"8 tareas · 5 talleres\n#47 | Leer guía | Datos\n#49 | Leer notas | Python\n#63 | Leer notas | Agentes\n#81 | Revisar diseño | Datos\n#91 | Leer notas | Datos");
  assert.deepEqual(lotes,fuentes());
  assert.deepEqual(readFileSync(original),antes);
  const correcta=leer(fuente);
  for(const [antes,despues,id] of [['if documento is None:', 'if False:',"5.1"],
      ['if anterior != valores:', 'if False:',"5.2"],
      ['tareas += 1','tareas += 1\n                db.commit()', "5.3"],
      ['registrar_error(registro, error)\n        raise','registrar_error(registro, error)\n        return (0, 0)',"5"]]){
    const error=correcta.replace(antes,despues);
    assert.notEqual(error,correcta);
    writeFileSync(fuente,error);
    assert.equal(ejecutar(cwd,"comprobar.py","5").status,1);
    assert.ok(!progreso()[id].ok&&!progreso()["5"].ok);
  }
  writeFileSync(fuente,correcta);
  probar("5");
  assert.equal(terminal("estado"),final);
  for(const [i,l] of [...temasMigracion,extraMigracion].entries()){
    const lab=i===8?"extra05":"05."+(i+1),f=join(cwd,"labs",lab+".py");
    assert.ok(leer(f).includes(l.lab));
    assert.equal(ejecutar(cwd,"comprobar.py","lab",lab).status,1);
    writeFileSync(f,l.sol);
    assert.match(probar("lab",lab),/Superado/);
  }
  const datos=Object.values(progreso());
  assert.equal(datos.length,29);
  assert.ok(datos.every(d=>d.ok&&!d.cambio));
  writeFileSync(fuente,correcta+"\n");
  const cambio=progreso();
  assert.ok(cambio["5"].cambio&&!cambio["4"].cambio&&!cambio["lab-05.1"].cambio);
});
