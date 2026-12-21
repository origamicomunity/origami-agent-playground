import {test} from "node:test";
import assert from "node:assert/strict";
import {realpathSync,mkdtempSync,readFileSync,writeFileSync,rmSync,existsSync} from "node:fs";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {fileURLToPath} from "node:url";
import {spawnSync} from "node:child_process";
import {temasLotes,extra} from "../src/js/lotes.js";
import {unidadLotes,soluciones,decisiones,pasos} from "../src/js/paginas/unidad-lotes.js";
import {soluciones as anterior} from "../src/js/paginas/unidad-normalizacion.js";
import {paginaDe} from "../src/js/navegacion.js";

const zip=fileURLToPath(new URL("../src/procesamiento-03.zip",import.meta.url));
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

test("Data Processing · Rutas para la unidad 03, repaso propio y acceso desde el mapa",()=>{
  const curso=JSON.parse(leer(new URL("../src/cursos.json",import.meta.url))).cursos.find(c=>c.id===unidadLotes.curso);
  assert.equal(curso.entrada,"#/procesamiento/01/teoria");
  assert.equal(curso.etapas[2].titulo,unidadLotes.titulo);
  assert.ok(curso.rutas.includes("#/procesamiento/03"));
  assert.deepEqual(curso.etapas.filter(e=>e.estado==="disponible").map(e=>e.id),["01","02","03","04","05","06"]);
  for(const [grupo,tope] of [["teoria",10],["practica",13],["repaso",10]]){
    const raiz="#/procesamiento/03/"+grupo;
    assert.equal(typeof paginaDe(raiz),"function");
    for(let i=1;i<=tope;i++) assert.equal(typeof paginaDe(raiz+"/"+i),"function");
    assert.equal(paginaDe(raiz+"/"+(tope+1)),null);
    assert.equal(paginaDe("#/procesamiento/07/"+grupo),null);
  }
});

test("Data Processing · validación en ocho temas con ejemplos y variaciones ejecutables desde otra carpeta",t=>{
  const cwd=temporal(t),archivo=join(cwd,"ejemplo.py");
  assert.equal(temasLotes.length,8);
  for(const l of temasLotes){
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
  return join(d,"procesamiento-03");
}

test("Data Explorer · conservar lector y normalizador propios al pasar de 02 a 03",t=>{
  const d=temporal(t),nuevo=extraer(d);
  const viejo=join(d,"procesamiento-02");
  programa(d,"-m","zipfile","-e",fileURLToPath(new URL("../src/procesamiento-02.zip",import.meta.url)),d);
  const f=join(viejo,"centro","normalizacion.py");
  writeFileSync(f,completar(leer(f),anterior).replace("Revisa {campo}.","Error de formato en {campo}"));
  assert.match(programa(viejo,"comprobar.py","2"),/Superado/);
  for(const mod of ["fuentes.py","normalizacion.py"]){
    writeFileSync(join(nuevo,"centro",mod),leer(join(viejo,"centro",mod)));
  }
  const archivo=join(nuevo,"centro","lotes.py");
  writeFileSync(archivo,completar(leer(archivo),soluciones));
  assert.match(programa(nuevo,"comprobar.py","3"),/Superado/);
  assert.match(programa(nuevo,"validar.py","reenvio"),/Error de formato en cupos/);
  assert.equal(leer(f),leer(join(nuevo,"centro","normalizacion.py")));
});

test("Data Explorer · el visor reproduce cada decisión de Python, incluso al invertir el lote",t=>{
  const cwd=extraer(temporal(t)),archivo=join(cwd,"centro","lotes.py");
  writeFileSync(archivo,completar(leer(archivo),soluciones));
  const ensayo=`import json, sys
from centro.lotes import recorrer
from centro.fuentes import leer_catalogo
from explorar import FUENTES
filas = leer_catalogo(FUENTES / sys.argv[1])
if sys.argv[2]=="true":
    filas.reverse()
for destino, ficha in recorrer(filas):
    o=ficha["original"]
    print(json.dumps([ficha["registro"],o["id"],o["nombre"],o["cupos"],destino=="aceptadas",ficha.get("motivos",[])]))`;
  for(const [lote,csv] of [["catalogo","talleres.csv"],["reenvio","reenvio.csv"]]){
    for(const inverso of [false,true]){
      const esperado=programa(cwd,"-c",ensayo,csv,String(inverso)).split("\n").map(l=>JSON.parse(l));
      const filas=[...decisiones(lote,inverso)];
      assert.deepEqual(filas.map(f=>[f.registro,f.id,f.nombre,f.crudo,f.aceptada,f.motivos]),esperado);
      const t03=filas.find(f=>f.codigo==="T03"&&f.aceptada);
      assert.equal(t03.cupos,inverso&&lote==="reenvio"?12:8);
    }
  }
});

test("Data Explorer · validar dos lotes, detectar regresiones y resolver las nueve prácticas opcionales",t=>{
  const d=temporal(t),cwd=extraer(d),fuente=join(cwd,"centro","lotes.py");
  const probar=(...args)=>programa(cwd,"comprobar.py",...args);
  assert.ok(!existsSync(join(cwd,".curso")));
  const originales=["muestras/inicio.json","fuentes/talleres.csv","fuentes/reenvio.csv","fuentes/indice.json","centro/fuentes.py","centro/normalizacion.py"].map(f=>[f,leer(join(cwd,f))]);
  for(const id of ["1","2"])assert.match(probar(id),/Superado/);
  for(const [i,id] of ["3.1","3.2","3.3","3"].entries()){
    assert.equal(ejecutar(cwd,"comprobar.py",id).status,1);
    writeFileSync(fuente,completar(leer(fuente),[soluciones[i]]));
    assert.match(probar(id),/Superado/);
    for(const [cmd,salida] of pasos[i].pruebas){
      assert.equal(programa(d,join(cwd,"validar.py"),cmd.split(" ").at(-1)),salida);
    }
  }
  const correcta=leer(fuente);
  for(const [exp,mal] of [["elif n < 0","elif n <= 0"],["except ValueError","except Exception"],["for entrada in entradas","for entrada in list(entradas)"],["vistos.add(codigo)","pass"],["+= 1","+= 2"]]){
    assert.ok(correcta.includes(exp));
    writeFileSync(fuente,correcta.replace(exp,mal));
    assert.equal(ejecutar(cwd,"comprobar.py","3").status,1);
  }
  writeFileSync(fuente,correcta);
  assert.match(probar("3"),/Superado/);
  const registro=JSON.parse(leer(join(cwd,".curso","resultados.json")));
  assert.ok(registro["1"].ok && registro["2"].ok && registro["3"].ok);
  assert.ok(registro["3"].dependencias.normalizacion && registro["3"].dependencias.reenvio03);
  for(const [f,original] of originales)assert.equal(leer(join(cwd,f)),original);
  for(const [i,l] of [...temasLotes,extra].entries()){
    const id=i===8?"extra03":"03."+(i+1);
    const lab=join(cwd,"labs",id+".py");
    assert.ok(leer(lab).includes(l.lab));
    assert.equal(ejecutar(cwd,"comprobar.py","lab",id).status,1);
    writeFileSync(lab,l.sol);
    assert.match(probar("lab",id),/Superado/);
  }
});
