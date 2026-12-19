import {test} from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,realpathSync,readFileSync,writeFileSync,existsSync,rmSync} from "node:fs";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {fileURLToPath} from "node:url";
import {spawnSync} from "node:child_process";
import {temasSQLite,extraSQLite} from "../src/js/sqlite.js";
import {unidadSQLite,cuerpos,resultadoSQL,relaciones} from "../src/js/paginas/unidad-sqlite.js";
import {unidadRepositorio as unidadAnterior} from "../src/js/paginas/unidad-repositorio.js";
import {paginaDe} from "../src/js/navegacion.js";

const zip=fileURLToPath(new URL("../src/persistencia-04.zip",import.meta.url));
const leer=f=>readFileSync(f,"utf8");
const ejecutar=(cwd,...args)=>spawnSync(process.env.PYTHON||(process.platform==="win32"?"python":"python3"),
  ["-B","-X","utf8",...args],{cwd,encoding:"utf8",timeout:18000});
function ok(cwd,...args){
  const r=ejecutar(cwd,...args);
  assert.equal(r.status,0,[r.stdout,r.stderr,r.error].join("\n"));
  return r.stdout.replace(/\r\n/g,"\n").trimEnd();
}
function temporal(t){
  const d=realpathSync(mkdtempSync(join(tmpdir(),"origami SQLite ")));
  t.after(()=>rmSync(d,{recursive:true,force:true}));
  return d;
}

test("Persistence 04 · abanico, continuidad desde el repositorio y las 36 rutas de unidad",()=>{
  const c=JSON.parse(leer(new URL("../src/cursos.json",import.meta.url))).cursos.find(c=>c.id===unidadSQLite.curso);
  assert.ok(c.rutas.includes("#/persistencia/04"));
  assert.equal(c.etapas[3].titulo,unidadSQLite.titulo);
  assert.equal(unidadAnterior.siguiente,"#/persistencia/04/teoria");
  for(const [grupo,tope] of [["teoria",10],["practica",13],["repaso",10]]){
    const base="#/persistencia/04/"+grupo;
    for(let i=0;i<=tope;i++) assert.equal(typeof paginaDe(base+(i?"/"+i:"")),"function");
    assert.equal(paginaDe(base+"/"+(tope+1)),null);
  }
});

test("Persistence 04 · ocho temas, 24 ejemplos y sus predicciones",t=>{
  const cwd=temporal(t);
  assert.equal(temasSQLite.length,8);
  for(const l of temasSQLite){
    assert.ok(l.teoria.length>=3 && l.pasos.length>=3 && l.partes.length>=3 && l.cambios.length===2,l.titulo);
    for(const [codigo,salida] of [[l.ejemplo,l.salida],...l.cambios.map(c=>c.slice(1,3))]){
      assert.equal(ok(cwd,"-c",codigo),salida,l.titulo);
    }
    assert.ok(l.quiz[2][l.quiz[3]] && l.claves.length>=2 && l.reflexion && l.error.length===3);
    ok(cwd,"-c",l.quiz[0]);
    const error=ejecutar(cwd,"-c",l.error[0]);
    if(error.status) assert.match(error.stderr,/sqlite3\.(IntegrityError|ProgrammingError)/);
    else assert.match(error.stdout,/^(\[\]|\[\(81, .Datos.\)\])\s*$/);
  }
});

test("Persistence 04 · el visor distingue una referencia nula de una inválida",()=>{
  const s=relaciones();
  assert.deepEqual(s.consultar(false),["#81 | Revisar diseño | Datos"]);
  assert.equal(s.consultar(true).join("\n"),resultadoSQL);
  assert.ok(s.vincular("T01"));
  assert.deepEqual(s.consultar(false),s.consultar(true));
  assert.equal(s.consultar(true)[0],"#72 | Revisar diseño | Python");
  assert.equal(s.vincular("T99"),false);
  assert.equal(s.codigo,"T01");
  assert.ok(s.vincular(null));
  assert.equal(s.consultar(true).join("\n"),resultadoSQL);
});

test("Persistence 04 · el ZIP enlaza el turno anterior, verifica cada intento y recupera la tarea libre",t=>{
  const d=temporal(t);
  ok(d,"-m","zipfile","-e",zip,d);
  const cwd=join(d,"persistencia-04"),fuente=join(cwd,"centro","sqlite_agenda.py");
  const datos=join(cwd,"datos","agenda.sqlite3"),json=join(cwd,"datos","agenda.json");
  const probar=(...args)=>ok(cwd,"comprobar.py",...args);
  const progreso=()=>JSON.parse(ok(cwd,"-c","from visualizer.server import progreso; import json; print(json.dumps(progreso()))"));
  const sql=(...args)=>ok(d,join(cwd,"agenda_sql.py"),...args);
  assert.ok(!existsSync(join(cwd,"datos"))&&!existsSync(join(cwd,".curso")));
  for(const u of ["1","2","3"]) assert.match(probar(u),/Superado/);
  for(const [i,id] of ["4.1","4.2","4.3","4"].entries()){
    assert.equal(ejecutar(cwd,"comprobar.py",id).status,1);
    assert.equal(progreso()[id].ok,false);
    writeFileSync(fuente,leer(fuente).replace(/^ +raise NotImplementedError.*/m,()=>cuerpos[i]));
    assert.equal(progreso()[id].cambio,true);
    assert.match(probar(id),/Superado/);
  }
  assert.equal(sql("conexion"),"Claves foráneas: 1");
  assert.equal(sql("tablas"),"talleres · tareas");
  assert.equal(sql("rechazo"),"T99 rechazada · clave foránea");
  assert.ok(!existsSync(datos));
  ok(cwd,"agenda_json.py","iniciar");
  const original=leer(json);
  assert.equal(sql("muestra"),"5 tareas · 4 talleres · 2 pendientes");
  assert.equal(sql("pendientes"),resultadoSQL);
  assert.equal(sql("completar","81","81","999"),"#81 · completada · Hecha\n#81 · ya hecha · Hecha\n#999 · ausente · —");
  assert.match(sql("muestra"),/Se conserva/);
  assert.equal(ok(join(cwd,"labs"),"../agenda_sql.py","pendientes"),"#72 | Revisar diseño | Sin taller");
  assert.equal(sql("hechas"),"#47 | Leer guía | Datos\n#49 | Leer notas | Python\n#63 | Leer notas | Agentes\n#81 | Revisar diseño | Datos");
  const correcta=leer(fuente),guardada=readFileSync(datos);
  for(const [antes,despues,id] of [["foreign_keys = ON","foreign_keys = OFF","4.1"],
      ["taller_id TEXT REFERENCES","taller_id TEXT NOT NULL REFERENCES","4.2"],
      ["INSERT INTO","INSERT OR IGNORE INTO","4.3"],["LEFT JOIN","INNER JOIN","4"]]){
    writeFileSync(fuente,correcta.replace(antes,despues));
    assert.equal(ejecutar(cwd,"comprobar.py","4").status,1);
    assert.ok(!progreso()[id].ok&&!progreso()["4"].ok);
  }
  // Con un cursor explícito, ejecutar y recoger las filas son dos llamadas distintas.
  const conCursor=correcta.replace("return db.execute(", "cursor = db.cursor()\n    cursor.execute(")
    .replace("(hecha,)).fetchall()", "(hecha,))\n    return cursor.fetchall()");
  assert.notEqual(conCursor,correcta);
  writeFileSync(fuente,conCursor);
  assert.match(probar("4"),/Superado/);
  writeFileSync(fuente,correcta);
  probar("4");
  assert.equal(leer(json),original);
  assert.deepEqual(readFileSync(datos),guardada);
  for(const [i,l] of [...temasSQLite,extraSQLite].entries()){
    const lab=i===8?"extra04":"04."+(i+1),f=join(cwd,"labs",lab+".py");
    assert.ok(leer(f).includes(l.lab));
    assert.equal(ejecutar(cwd,"comprobar.py","lab",lab).status,1);
    writeFileSync(f,l.sol);
    assert.match(probar("lab",lab),/Superado/);
  }
  const final=Object.values(progreso());
  assert.equal(final.length,25);
  assert.ok(final.every(d=>d.ok&&!d.cambio));
  writeFileSync(fuente,correcta+"\n");
  const cambio=progreso();
  assert.ok(cambio["4"].cambio&&!cambio["3"].cambio&&!cambio["2"].cambio&&!cambio["1"].cambio&&!cambio["lab-04.1"].cambio);
});
