import {test} from "node:test";
import assert from "node:assert/strict";
import {realpathSync,mkdtempSync,readFileSync,writeFileSync,rmSync,existsSync} from "node:fs";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {fileURLToPath} from "node:url";
import {spawnSync} from "node:child_process";
import {temasDocumentos,extra} from "../src/js/documentos.js";
import {unidadDocumentos,soluciones,verDocumento,pasos} from "../src/js/paginas/unidad-documentos.js";
import {soluciones as anterior} from "../src/js/paginas/unidad-lotes.js";
import {paginaDe} from "../src/js/navegacion.js";

const zip=fileURLToPath(new URL("../src/procesamiento-04.zip",import.meta.url));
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

test("Data Processing · Rutas para la unidad 04, repaso propio y acceso desde el mapa",()=>{
  const curso=JSON.parse(leer(new URL("../src/cursos.json",import.meta.url))).cursos.find(c=>c.id===unidadDocumentos.curso);
  assert.equal(curso.entrada,"#/procesamiento/01/teoria");
  assert.equal(curso.etapas[3].titulo,unidadDocumentos.titulo);
  assert.ok(curso.rutas.includes("#/procesamiento/04"));
  assert.deepEqual(curso.etapas.filter(e=>e.estado==="disponible").map(e=>e.id),["01","02","03","04","05","06"]);
  for(const [grupo,tope] of [["teoria",10],["practica",13],["repaso",10]]){
    const raiz="#/procesamiento/04/"+grupo;
    assert.equal(typeof paginaDe(raiz),"function");
    for(let i=1;i<=tope;i++) assert.equal(typeof paginaDe(raiz+"/"+i),"function");
    assert.equal(paginaDe(raiz+"/"+(tope+1)),null);
    assert.equal(paginaDe("#/procesamiento/07/"+grupo),null);
  }
});

test("Data Processing · documentos en ocho temas con ejemplos y variaciones ejecutables desde otra carpeta",t=>{
  const cwd=temporal(t),archivo=join(cwd,"ejemplo.py");
  assert.equal(temasDocumentos.length,8);
  for(const l of temasDocumentos){
    assert.ok(l.teoria.length>=3 && l.cambios.length>=2 && l.partes.length>=3 && l.pasos.length>=3,l.titulo);
    for (const [codigo,salida] of [[l.ejemplo,l.salida],...l.cambios.map(x=>x.slice(1,3))]){
      writeFileSync(archivo,codigo);
      assert.equal(programa(tmpdir(),archivo),salida,l.titulo);
    }
    assert.ok(l.quiz[2][l.quiz[3]] && l.error.length===3 && l.claves.length>1 && l.reflexion);
  }
});

function completar(texto,funciones){
  for(const s of funciones)texto=texto.replace(/    raise NotImplementedError.*/,()=>s.split("\n").slice(1).join("\n"));
  return texto;
}
function extraer(d){
  programa(d,"-m","zipfile","-e",zip,d);
  return join(d,"procesamiento-04");
}

test("Data Explorer · continúa con los tres módulos de una entrega de la unidad 03",t=>{
  const d=temporal(t),nuevo=extraer(d);
  const viejo=join(d,"procesamiento-03");
  programa(d,"-m","zipfile","-e",fileURLToPath(new URL("../src/procesamiento-03.zip",import.meta.url)),d);
  const f=join(viejo,"centro","lotes.py");
  writeFileSync(f,completar(leer(f),anterior).replace("vistos = set()","vistos = set([])"));
  assert.match(programa(viejo,"comprobar.py","3"),/Superado/);
  for(const mod of ["fuentes.py","normalizacion.py","lotes.py"]){
    writeFileSync(join(nuevo,"centro",mod),leer(join(viejo,"centro",mod)));
  }
  const archivo=join(nuevo,"centro","documentos.py");
  writeFileSync(archivo,completar(leer(archivo),soluciones));
  assert.match(programa(nuevo,"comprobar.py","4"),/Superado/);
  assert.equal(leer(f),leer(join(nuevo,"centro","lotes.py")));
});

test("Data Explorer · el visor reproduce los documentos, encabezados y conflictos de Python",t=>{
  const cwd=extraer(temporal(t)),archivo=join(cwd,"centro","documentos.py");
  writeFileSync(archivo,completar(leer(archivo),soluciones));
  const txt=join(cwd,"fuentes","politicas.txt"),indice=join(cwd,"fuentes","indice.json");
  const original=leer(txt).trimEnd().split(/\r?\n/);
  const comparar=`import json, sys
from centro.documentos import preparar_agenda
from explorar import FUENTES
r = preparar_agenda(FUENTES, {"taller_id":sys.argv[1] or None})
print(json.dumps(r["politica"]))`;
  for(const id of ["T01","T02","T03","T04",null]){
    const vista=verDocumento(id);
    assert.deepEqual(vista.lineas,original);
    assert.deepEqual(vista.documento,JSON.parse(programa(cwd,"-c",comparar,id??"")));
    if(!id)continue;
    const movida=verDocumento(id,"mover");
    assert.notEqual(movida.documento.fuente.linea,vista.documento.fuente.linea);
    writeFileSync(txt,movida.lineas.join("\n"));
    assert.deepEqual(movida.documento,JSON.parse(programa(cwd,"-c",comparar,id)));
    const quitada=verDocumento(id,"quitar");
    assert.equal(quitada.documento,null);
    assert.match(quitada.error,/falta el encabezado/);
    writeFileSync(txt,quitada.lineas.join("\n"));
    assert.match(ejecutar(cwd,"-c",comparar,id).stderr,/ValueError/);
    writeFileSync(txt,original.join("\n"));
  }
  const repetido=JSON.parse(leer(indice));
  repetido.documentos.push(repetido.documentos[0]);
  writeFileSync(indice,JSON.stringify(repetido));
  assert.match(ejecutar(cwd,"-c",comparar,"T03").stderr,/ValueError/);
  assert.match(verDocumento("T03","doble").error,/dos referencias/);
  assert.ok(verDocumento("T05").error);
});

test("Data Explorer · tres retos, cuatro políticas, misión final y nueve prácticas opcionales",t=>{
  const d=temporal(t),cwd=extraer(d),fuente=join(cwd,"centro","documentos.py");
  const probar=(...args)=>programa(cwd,"comprobar.py",...args);
  assert.ok(!existsSync(join(cwd,".curso")));
  const originales=["muestras/inicio.json","fuentes/talleres.csv","fuentes/politicas.txt","fuentes/indice.json","centro/fuentes.py","centro/normalizacion.py","centro/lotes.py"].map(f=>[f,leer(join(cwd,f))]);
  for(const id of ["1","2","3"])assert.match(probar(id),/Superado/);
  for(const [i,id] of ["4.1","4.2","4.3","4"].entries()){
    assert.equal(ejecutar(cwd,"comprobar.py",id).status,1);
    writeFileSync(fuente,completar(leer(fuente),[soluciones[i]]));
    assert.match(probar(id),/Superado/);
    for(const [cmd,salida] of pasos[i].pruebas){
      assert.equal(programa(d,join(cwd,"documentar.py"),...cmd.split(" ").slice(2)),salida);
    }
  }
  const correcta=leer(fuente);
  for(const [exp,mal] of [['origen["texto"].strip()','origen["texto"]'],['"version": datos["version"]','"version": int(datos["version"])'],['"linea": origen["linea"]','"linea": 3'],["vistas.add(clave)","pass"],['politica = opciones[0]','politica = None']]){
    assert.ok(correcta.includes(exp));
    writeFileSync(fuente,correcta.replace(exp,mal));
    assert.equal(ejecutar(cwd,"comprobar.py","4").status,1);
  }
  writeFileSync(fuente,correcta);
  assert.match(probar("4"),/Superado/);
  const registro=JSON.parse(leer(join(cwd,".curso","resultados.json")));
  assert.ok(["1","2","3","4"].every(k=>registro[k].ok));
  assert.ok(["normalizacion","lotes","texto","indice"].every(k=>registro["4"].dependencias[k]));
  assert.match(programa(cwd,"documentar.py","tarea","49"),/POL-P v03/);
  assert.match(programa(cwd,"documentar.py","tarea","63"),/POL-A v01/);
  for(const [f,original] of originales)assert.equal(leer(join(cwd,f)),original);
  for(const [i,l] of [...temasDocumentos,extra].entries()){
    const id=i===8?"extra04":"04."+(i+1);
    const lab=join(cwd,"labs",id+".py");
    assert.ok(leer(lab).includes(l.lab));
    assert.equal(ejecutar(cwd,"comprobar.py","lab",id).status,1);
    writeFileSync(lab,l.sol);
    assert.match(probar("lab",id),/Superado/);
  }
});
