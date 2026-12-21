import {test} from "node:test";
import assert from "node:assert/strict";
import {realpathSync,mkdtempSync,readFileSync,writeFileSync,rmSync,existsSync} from "node:fs";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {fileURLToPath} from "node:url";
import {spawnSync} from "node:child_process";
import {temasNormalizacion,extra} from "../src/js/normalizacion.js";
import {unidadNormalizacion,soluciones,simular,pasos} from "../src/js/paginas/unidad-normalizacion.js";
import {soluciones as lector} from "../src/js/paginas/unidad-fuentes.js";
import {paginaDe} from "../src/js/navegacion.js";

const zip=fileURLToPath(new URL("../src/procesamiento-02.zip",import.meta.url));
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

test("Data Processing · Rutas para la unidad 02, repaso propio y acceso desde el mapa",()=>{
  const curso=JSON.parse(leer(new URL("../src/cursos.json",import.meta.url))).cursos.find(c=>c.id===unidadNormalizacion.curso);
  assert.equal(curso.entrada,"#/procesamiento/01/teoria");
  assert.equal(curso.etapas[1].titulo,unidadNormalizacion.titulo);
  assert.ok(curso.rutas.includes("#/procesamiento/02"));
  assert.deepEqual(curso.etapas.filter(e=>e.estado==="disponible").map(e=>e.id),["01","02","03","04","05","06"]);
  for(const [grupo,tope] of [["teoria",10],["practica",13],["repaso",10]]){
    const raiz="#/procesamiento/02/"+grupo;
    assert.equal(typeof paginaDe(raiz),"function");
    for(let i=1;i<=tope;i++) assert.equal(typeof paginaDe(raiz+"/"+i),"function");
    assert.equal(paginaDe(raiz+"/"+(tope+1)),null);
    assert.equal(paginaDe("#/procesamiento/07/"+grupo),null);
  }
});

test("Data Processing · normalización en ocho temas con ejemplos y variaciones ejecutables desde otra carpeta",t=>{
  const cwd=temporal(t),archivo=join(cwd,"ejemplo.py");
  assert.equal(temasNormalizacion.length,8);
  for(const l of temasNormalizacion){
    assert.ok(l.teoria.length>=3 && l.cambios.length>=2 && l.partes.length>=3 && l.pasos.length>=3,l.titulo);
    for (const [codigo,salida] of [[l.ejemplo,l.salida],...l.cambios.map(x=>x.slice(1,3))]){
      writeFileSync(archivo,codigo);
      assert.equal(programa(tmpdir(),archivo),salida,l.titulo);
    }
    assert.ok(l.quiz[2][l.quiz[3]] && l.error.length===3 && l.claves.length>1 && l.reflexion);
  }
});

test("Visor · el significado del campo determina el tipo y las decisiones",()=>{
  for(const [campo,valor,resultado,tipo] of [
    ["cupos"," 08 ","8","int"],["cupos","  ","None","NoneType"],["cupos","-02","-2","int"],
    ["cupos","000","0","int"],["cupos","9007199254740993","9007199254740993","int"],
    ["id"," t03 ",'"T03"',"str"],["nombre","  IA \t y Diseño  ",'"IA y Diseño"',"str"],
    ["modalidad"," ViRTual ",'"virtual"',"str"]]){
    assert.deepEqual(simular(campo,valor).slice(0,2),[resultado,tipo]);
  }
  for(const i of ["2.5","1_000","+1","3u","１０","--1"])assert.equal(simular("cupos",i)[0],"ValueError");
  for(const i of ["T3","T 03","T003","T０３","T03A"])assert.equal(simular("id",i)[0],"ValueError");
});
test("Data Explorer · continuar con el lector escrito en la entrega anterior",t=>{
  const d=temporal(t);
  const anterior=fileURLToPath(new URL("../src/procesamiento-01.zip",import.meta.url));
  for (const archivo of [anterior,zip])programa(d,"-m","zipfile","-e",archivo,d);
  const viejo=join(d,"procesamiento-01"),nuevo=join(d,"procesamiento-02");
  const ruta=carpeta=>join(carpeta,"centro","fuentes.py");
  let entrega=leer(ruta(viejo));
  for(const cuerpo of lector){
    entrega=entrega.replace(/    raise NotImplementedError.*/,()=>cuerpo.split("\n").slice(1).join("\n"));
  }
  entrega=entrega.replace("enumerate(lector, 1)","enumerate(lector, start=1)");
  writeFileSync(ruta(viejo),entrega);
  assert.match(programa(viejo,"comprobar.py","1"),/Superado/);
  assert.notEqual(leer(ruta(nuevo)),entrega);
  writeFileSync(ruta(nuevo),leer(ruta(viejo)));
  assert.match(programa(nuevo,"comprobar.py","1"),/Superado/);
  const modulo=join(nuevo,"centro","normalizacion.py");
  let codigo=leer(modulo);
  for(const cuerpo of soluciones){
    codigo=codigo.replace(/    raise NotImplementedError.*/,()=>cuerpo.split("\n").slice(1).join("\n"));
  }
  writeFileSync(modulo,codigo);
  assert.match(programa(nuevo,"comprobar.py","2"),/Superado/);
  assert.equal(leer(ruta(nuevo)),entrega);
});
test("Data Explorer · actividad completa desde el ZIP, trazabilidad, errores y nueve laboratorios",t=>{
  const d=temporal(t);
  programa(d,"-m","zipfile","-e",zip,d);
  const cwd=join(d,"procesamiento-02"),fuente=join(cwd,"centro","normalizacion.py");
  const probar=(...args)=>programa(cwd,"comprobar.py",...args);
  assert.ok(!existsSync(join(cwd,".curso")));
  const originales=["muestras/inicio.json","fuentes/talleres.csv","fuentes/turno.csv","fuentes/indice.json","centro/fuentes.py"].map(f=>[f,leer(join(cwd,f))]);
  assert.match(probar("1"),/1 · Superado/);
  for(const [i,id] of ["2.1","2.2","2.3","2"].entries()){
    assert.equal(ejecutar(cwd,"comprobar.py",id).status,1);
    writeFileSync(fuente,leer(fuente).replace(/    raise NotImplementedError.*/,()=>soluciones[i].split("\n").slice(1).join("\n")));
    assert.match(probar(id),/Superado/);
    for(const [cmd,salida] of pasos[i].pruebas){
      assert.equal(programa(d,join(cwd,"limpiar.py"),cmd.split(" ").at(-1)),salida);
    }
  }
  const correcta=leer(fuente);
  for(const [exp,mal] of [['return None','return 0'],['datos = original.copy()','datos = original'],['return int(limpio)','return abs(int(limpio))']]){
    writeFileSync(fuente,correcta.replace(exp,mal));
    assert.equal(ejecutar(cwd,"comprobar.py","2").status,1);
  }
  writeFileSync(fuente,correcta);
  assert.match(probar("2"),/Superado/);
  const registro=JSON.parse(leer(join(cwd,".curso","resultados.json")));
  assert.ok(registro["1"].ok && registro["2"].ok && registro["2"].dependencias.turno02);
  for(const [f,original] of originales)assert.equal(leer(join(cwd,f)),original);
  for(const [i,l] of [...temasNormalizacion,extra].entries()){
    const id=i===8?"extra02":"02."+(i+1);
    const lab=join(cwd,"labs",id+".py");
    assert.ok(leer(lab).includes(l.lab));
    assert.equal(ejecutar(cwd,"comprobar.py","lab",id).status,1);
    writeFileSync(lab,l.sol);
    assert.match(probar("lab",id),/Superado/);
  }
});
