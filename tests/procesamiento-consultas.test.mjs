import {test} from "node:test";
import assert from "node:assert/strict";
import {realpathSync,mkdtempSync,readFileSync,writeFileSync,rmSync,existsSync} from "node:fs";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {fileURLToPath} from "node:url";
import {spawnSync} from "node:child_process";
import {temasConsultas,extra} from "../src/js/consultas.js";
import {unidadConsultas,soluciones,simular,pasos} from "../src/js/paginas/unidad-consultas.js";
import {soluciones as anterior} from "../src/js/paginas/unidad-documentos.js";
import {paginaDe} from "../src/js/navegacion.js";

const zip=fileURLToPath(new URL("../src/procesamiento-05.zip",import.meta.url));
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

test("Data Processing · Rutas para la unidad 05, repaso propio y acceso desde el mapa",()=>{
  const curso=JSON.parse(leer(new URL("../src/cursos.json",import.meta.url))).cursos.find(c=>c.id===unidadConsultas.curso);
  assert.equal(curso.entrada,"#/procesamiento/01/teoria");
  assert.equal(curso.etapas[4].titulo,unidadConsultas.titulo);
  assert.ok(curso.rutas.includes("#/procesamiento/05"));
  assert.deepEqual(curso.etapas.filter(e=>e.estado==="disponible").map(e=>e.id),["01","02","03","04","05","06"]);
  for(const [grupo,tope] of [["teoria",10],["practica",13],["repaso",10]]){
    const raiz="#/procesamiento/05/"+grupo;
    assert.equal(typeof paginaDe(raiz),"function");
    for(let i=1;i<=tope;i++) assert.equal(typeof paginaDe(raiz+"/"+i),"function");
    assert.equal(paginaDe(raiz+"/"+(tope+1)),null);
    assert.equal(paginaDe("#/procesamiento/07/"+grupo),null);
  }
});

test("Data Processing · consultas en ocho temas con ejemplos y variaciones ejecutables desde otra carpeta",t=>{
  const cwd=temporal(t),archivo=join(cwd,"ejemplo.py");
  assert.equal(temasConsultas.length,8);
  for(const l of temasConsultas){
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
  return join(d,"procesamiento-05");
}

test("Data Explorer · continúa con los cuatro módulos de una entrega de la unidad 04",t=>{
  const d=temporal(t),nuevo=extraer(d);
  const viejo=join(d,"procesamiento-04");
  programa(d,"-m","zipfile","-e",fileURLToPath(new URL("../src/procesamiento-04.zip",import.meta.url)),d);
  const f=join(viejo,"centro","documentos.py");
  writeFileSync(f,completar(leer(f),anterior).replace("vistas = set()","vistas = set([])"));
  assert.match(programa(viejo,"comprobar.py","4"),/Superado/);
  for(const mod of ["fuentes.py","normalizacion.py","lotes.py","documentos.py"]){
    writeFileSync(join(nuevo,"centro",mod),leer(join(viejo,"centro",mod)));
  }
  const archivo=join(nuevo,"centro","consultas.py");
  writeFileSync(archivo,completar(leer(archivo),soluciones));
  assert.match(programa(nuevo,"comprobar.py","5"),/Superado/);
  assert.equal(leer(f),leer(join(nuevo,"centro","documentos.py")));
});

test("Data Explorer · el simulador coincide con el catálogo, los importes y las políticas de Python",t=>{
  const cwd=extraer(temporal(t)),archivo=join(cwd,"centro","consultas.py");
  writeFileSync(archivo,completar(leer(archivo),soluciones));
  const comparar=`import json, sys
from centro.consultas import cargar, consultar_catalogo
from explorar import FUENTES
fichas, docs = cargar(FUENTES)
m, n, personas, mxn = sys.argv[1:]
print(json.dumps(consultar_catalogo(fichas, docs, m, n, int(personas), int(mxn))))`;
  for(const [modo,nivel,n,mxn] of [
    ["virtual","inicial",2,500],["virtual","inicial",2,599],["virtual","inicial",2,600],
    ["virtual","inicial",1,0],["virtual","inicial",6,1800],["virtual","inicial",7,500],
    ["presencial","inicial",8,800],["presencial","inicial",2,200],["virtual","avanzado",2,600]
  ]){
    const {excluidas,...vista}=simular(modo,nivel,n,mxn);
    assert.equal(vista.opciones.length+excluidas.length,4);
    assert.deepEqual(vista,JSON.parse(programa(cwd,"-c",comparar,modo,nivel,String(n),String(mxn))));
  }
  for(const [n,mxn] of [[NaN,600],[0,500],[1.5,500],[1,-1],[1,NaN]])assert.ok(simular("virtual","inicial",n,mxn).error);
  assert.deepEqual(simular("virtual","inicial",2,500).recomendadas,["T01"]);
});

test("Data Explorer · tres retos, consultas, misión final y nueve prácticas opcionales",t=>{
  const d=temporal(t),cwd=extraer(d),fuente=join(cwd,"centro","consultas.py");
  const probar=(...args)=>programa(cwd,"comprobar.py",...args);
  assert.ok(!existsSync(join(cwd,".curso")));
  const originales=["muestras/inicio.json","fuentes/talleres.csv","fuentes/politicas.txt","fuentes/indice.json","centro/fuentes.py","centro/normalizacion.py","centro/lotes.py","centro/documentos.py"].map(f=>[f,leer(join(cwd,f))]);
  for(const id of ["1","2","3","4"])assert.match(probar(id),/Superado/);
  for(const [i,id] of ["5.1","5.2","5.3","5"].entries()){
    assert.equal(ejecutar(cwd,"comprobar.py",id).status,1);
    writeFileSync(fuente,completar(leer(fuente),[soluciones[i]]));
    assert.match(probar(id),/Superado/);
    for(const [cmd,salida] of pasos[i].pruebas){
      assert.equal(programa(d,join(cwd,"consultar.py"),...cmd.split(" ").slice(2)),salida);
    }
  }
  const correcta=leer(fuente);
  for(const [exp,mal] of [
    ["type(personas) is int","isinstance(personas, int)"],['datos["cupos"] >= grupo','datos["cupos"] > grupo'],
    ["total = precio * personas","total = precio"],["total <= presupuesto","total < presupuesto"],
    ['"politica": vinculos[0]','"politica": documentos[0]']
  ]){
    assert.ok(correcta.includes(exp));
    writeFileSync(fuente,correcta.replace(exp,mal));
    assert.equal(ejecutar(cwd,"comprobar.py","5").status,1);
  }
  writeFileSync(fuente,correcta);
  assert.match(probar("5"),/Superado/);
  const registro=JSON.parse(leer(join(cwd,".curso","resultados.json")));
  assert.ok(["1","2","3","4","5"].every(k=>registro[k].ok));
  assert.ok(["normalizacion","lotes","documentos","texto","indice","csv"].every(k=>registro["5"].dependencias[k]));
  assert.match(programa(cwd,"documentar.py","tarea","49"),/POL-P v03/);
  assert.match(programa(cwd,"documentar.py","tarea","63"),/POL-A v01/);
  for(const [f,original] of originales)assert.equal(leer(join(cwd,f)),original);
  for(const [i,l] of [...temasConsultas,extra].entries()){
    const id=i===8?"extra05":"05."+(i+1);
    const lab=join(cwd,"labs",id+".py");
    assert.ok(leer(lab).includes(l.lab));
    assert.equal(ejecutar(cwd,"comprobar.py","lab",id).status,1);
    writeFileSync(lab,l.sol);
    assert.match(probar("lab",id),/Superado/);
  }
});
