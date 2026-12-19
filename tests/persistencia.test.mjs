import {test} from "node:test";
import assert from "node:assert/strict";
import {realpathSync,mkdtempSync,readFileSync,writeFileSync,rmSync,existsSync} from "node:fs";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {fileURLToPath} from "node:url";
import {spawnSync} from "node:child_process";
import {archivos,extra} from "../src/js/archivos.js";
import {unidadArchivos,soluciones} from "../src/js/paginas/unidad-archivos.js";
import {paginaDe} from "../src/js/navegacion.js";

const zip=fileURLToPath(new URL("../src/persistencia-01.zip",import.meta.url));
const leer=f=>readFileSync(f,"utf8");
const ejecutar=(cwd,...args)=>spawnSync(process.env.PYTHON||(process.platform==="win32"?"python":"python3"),
  ["-B","-X","utf8",...args],{cwd,encoding:"utf8",timeout:18000});
function programa(cwd,...args) {
  const r=ejecutar(cwd,...args);
  assert.equal(r.status,0,[r.stdout,r.stderr,r.error].join("\n"));
  return r.stdout.replace(/\r\n/g,"\n").trimEnd();
}
function temporal(t) {
  const d=realpathSync(mkdtempSync(join(tmpdir(),"origami bóveda ")));
  t.after(()=>rmSync(d,{recursive:true,force:true}));
  return d;
}

test("Persistence · Rutas para la unidad 01, repaso propio y acceso desde el mapa",()=>{
  const curso=JSON.parse(leer(new URL("../src/cursos.json",import.meta.url))).cursos.find(c=>c.id===unidadArchivos.curso);
  assert.equal(curso.entrada,"#/persistencia/01/teoria");
  assert.equal(curso.etapas.length,6);
  assert.deepEqual(curso.etapas.filter(e=>e.estado==="disponible").map(e=>e.id),["01","02","03","04","05","06"]);
  for(const [grupo,tope] of [["teoria",10],["practica",13],["repaso",10]]){
    const raiz="#/persistencia/01/"+grupo;
    assert.equal(typeof paginaDe(raiz),"function");
    for(let i=1;i<=tope;i++) assert.equal(typeof paginaDe(raiz+"/"+i),"function");
    assert.equal(paginaDe(raiz+"/"+(tope+1)),null);
    assert.equal(paginaDe("#/persistencia/07/"+grupo),null);
  }
});

test("Persistence · ocho temas con ejemplos y variaciones ejecutables desde otra carpeta",t=>{
  const cwd=temporal(t),archivo=join(cwd,"ejemplo.py");
  assert.equal(archivos.length,8);
  for(const l of archivos){
    assert.ok(l.teoria.length>=3 && l.cambios.length>=2 && l.partes.length>=3 && l.pasos.length>=3,l.titulo);
    for (const [codigo,salida] of [[l.ejemplo,l.salida],...l.cambios.map(x=>x.slice(1,3))]){
      writeFileSync(archivo,codigo);
      assert.equal(programa(tmpdir(),archivo),salida,l.titulo);
    }
    assert.ok(l.quiz[2][l.quiz[3]] && l.error.length===3 && l.claves.length>1 && l.reflexion);
  }
});

test("Persistence · entrega previa, tres retos, segundo turno, fallos de lectura y nueve laboratorios",t=>{
  const d=temporal(t);
  programa(d,"-m","zipfile","-e",zip,d);
  const cwd=join(d,"persistencia-01"),fuente=join(cwd,"centro","archivos.py"),datos=join(cwd,"datos","agenda.txt");
  const probar=(...args)=>programa(cwd,"comprobar.py",...args);
  const ejecutarInforme=(...args)=>programa(cwd,"informe.py",...args);
  assert.ok(!existsSync(join(cwd,".curso")));
  assert.match(probar("entorno"),/agenda listas/);
  assert.match(programa(cwd,"-m","centro.pruebas_agenda"),/#49/);
  for(const [i,id] of ["1.1","1.2","1.3","1"].entries()){
    assert.equal(ejecutar(cwd,"comprobar.py",id).status,1);
    writeFileSync(fuente,leer(fuente).replace(/    raise NotImplementedError.*/,()=>soluciones[i].split("\n").slice(1).join("\n")));
    assert.match(probar(id),/Superado/);
  }
  assert.ok(!existsSync(datos));
  assert.match(ejecutarInforme("leer"),/Todavía no/);
  const externo=(arg)=>programa(d,join(cwd,"informe.py"),arg);
  assert.equal(externo("ruta"),datos);
  ejecutarInforme("nota"); ejecutarInforme("nota");
  assert.equal(externo("leer"),"Mañana · revisión #49");
  ejecutarInforme("guardar");
  assert.equal(externo("leer"),"#47 | Leer guía | media | Pendiente | T03\n#63 | Leer notas | alta | Pendiente | T02\n#49 | Leer notas | alta | Hecha | T01");
  ejecutarInforme("turno");
  assert.equal(externo("leer"),"#81 | Revisar diseño | media | Pendiente | T03\n#72 | Revisar diseño | alta | Hecha | Sin taller");
  writeFileSync(datos,"");
  assert.match(externo("leer"),/vacío/);
  writeFileSync(datos,Buffer.from([255]));
  assert.match(ejecutar(cwd,"informe.py","leer").stderr,/UnicodeDecodeError/);
  assert.equal(readFileSync(datos)[0],255);
  const correcta=leer(fuente);
  writeFileSync(fuente,correcta.replace(', encoding="utf-8"',''));
  const sinEncoding=ejecutar(cwd,"comprobar.py","1");
  assert.equal(sinEncoding.status,1);
  assert.match(sinEncoding.stdout,/encoding="utf-8"/);
  const intento=JSON.parse(leer(join(cwd,".curso","resultados.json")));
  assert.match(intento["1"].pendientes[0],/Primero revisa el reto 1.2/);
  writeFileSync(fuente,correcta.replace("except FileNotFoundError","except Exception"));
  assert.equal(ejecutar(cwd,"comprobar.py","1.3").status,1);
  writeFileSync(fuente,correcta);
  probar("1");
  assert.deepEqual(readFileSync(datos),Buffer.from([255]));
  for (const [i,l] of [...archivos,extra].entries()){
    const lab=i===8?"extra01":"01."+(i+1);
    const ruta=join(cwd,"labs",lab+".py");
    assert.ok(leer(ruta).includes(l.lab));
    assert.equal(ejecutar(cwd,"comprobar.py","lab",lab).status,1);
    writeFileSync(ruta,l.sol);
    assert.match(probar("lab",lab),/Superado/);
  }
  const consultar=()=>JSON.parse(programa(cwd,"-c","from visualizer.server import progreso; import json; print(json.dumps(progreso()))"));
  const resultados=Object.values(consultar());
  assert.equal(resultados.length,13);
  assert.ok(resultados.every(x=>x.ok && !x.cambio));
  writeFileSync(fuente,correcta+"\n");
  const cambios=consultar();
  assert.ok(cambios["1"].cambio && !cambios["lab-01.1"].cambio);
});
