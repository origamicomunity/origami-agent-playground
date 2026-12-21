import {test} from "node:test";
import assert from "node:assert/strict";
import {realpathSync,mkdtempSync,readFileSync,writeFileSync,rmSync,existsSync} from "node:fs";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {fileURLToPath} from "node:url";
import {spawnSync} from "node:child_process";
import {fuentes,extra} from "../src/js/fuentes.js";
import {unidadFuentes,soluciones,recorrido} from "../src/js/paginas/unidad-fuentes.js";
import {paginaDe} from "../src/js/navegacion.js";

const zip=fileURLToPath(new URL("../src/procesamiento-01.zip",import.meta.url));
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

test("Data Processing · Rutas para la unidad 01, repaso propio y acceso desde el mapa",()=>{
  const curso=JSON.parse(leer(new URL("../src/cursos.json",import.meta.url))).cursos.find(c=>c.id===unidadFuentes.curso);
  assert.equal(curso.entrada,"#/procesamiento/01/teoria");
  assert.equal(curso.etapas.length,6);
  assert.deepEqual(curso.etapas.filter(e=>e.estado==="disponible").map(e=>e.id),["01","02","03","04","05","06"]);
  for(const [grupo,tope] of [["teoria",10],["practica",13],["repaso",10]]){
    const raiz="#/procesamiento/01/"+grupo;
    assert.equal(typeof paginaDe(raiz),"function");
    for(let i=1;i<=tope;i++) assert.equal(typeof paginaDe(raiz+"/"+i),"function");
    assert.equal(paginaDe(raiz+"/"+(tope+1)),null);
    assert.equal(paginaDe("#/procesamiento/07/"+grupo),null);
  }
});

test("Data Processing · ocho temas con ejemplos y variaciones ejecutables desde otra carpeta",t=>{
  const cwd=temporal(t),archivo=join(cwd,"ejemplo.py");
  assert.equal(fuentes.length,8);
  for(const l of fuentes){
    assert.ok(l.teoria.length>=3 && l.cambios.length>=2 && l.partes.length>=3 && l.pasos.length>=3,l.titulo);
    for (const [codigo,salida] of [[l.ejemplo,l.salida],...l.cambios.map(x=>x.slice(1,3))]){
      writeFileSync(archivo,codigo);
      assert.equal(programa(tmpdir(),archivo),salida,l.titulo);
    }
    assert.ok(l.quiz[2][l.quiz[3]] && l.error.length===3 && l.claves.length>1 && l.reflexion);
  }
});

test("Data Explorer · el visor respeta el origen al reordenar, retirar o duplicar el vínculo",()=>{
  const normal=recorrido(0), invertido=recorrido(0,true);
  assert.equal(normal[2][1],"POL-D v02");
  assert.notEqual(normal[2][0],invertido[2][0]);
  assert.deepEqual(normal[3],invertido[3]);
  assert.equal(recorrido(1).length,1);
  assert.match(recorrido(2,false,true).at(-1)[2],/ambigua/);
});
test("Data Explorer · descarga limpia, intentos, misión con otro lote, agenda y nueve laboratorios",t=>{
  const d=temporal(t);
  programa(d,"-m","zipfile","-e",zip,d);
  const cwd=join(d,"procesamiento-01"),fuente=join(cwd,"centro","fuentes.py");
  const probar=(...args)=>programa(cwd,"comprobar.py",...args);
  const explorar=(...args)=>programa(d,join(cwd,"explorar.py"),...args);
  assert.ok(!existsSync(join(cwd,".curso")));
  assert.match(probar("entorno"),/Knowledge Vault listo/);
  const inicial=leer(join(cwd,"muestras","inicio.json"));
  for(const [i,id] of ["1.1","1.2","1.3","1"].entries()){
    assert.equal(ejecutar(cwd,"comprobar.py",id).status,1);
    writeFileSync(fuente,leer(fuente).replace(/    raise NotImplementedError.*/,()=>soluciones[i].split("\n").slice(1).join("\n")));
    assert.match(probar(id),/Superado/);
  }
  assert.match(explorar("csv"),/3 · T03 · Datos · 08/);
  assert.match(explorar("json"),/documentos\[0\] · T03 · POL-D v02/);
  assert.match(explorar("texto"),/Línea 3 · Materiales/);
  for(const [i,id] of ["81","72","63","49"].entries()){
    const resultado=explorar("rastrear",id);
    if(id==="72")assert.match(resultado,/No hay taller/);
    else {
      const pasos=recorrido(i);
      assert.ok(resultado.includes(pasos[2][1]));
      assert.ok(resultado.endsWith(pasos[3][2]));
    }
  }
  const correcta=leer(fuente);
  writeFileSync(fuente,correcta.replace("enumerate(lector, 1)","enumerate(lector, 0)"));
  assert.equal(ejecutar(cwd,"comprobar.py","1").status,1);
  assert.match(JSON.parse(leer(join(cwd,".curso","resultados.json")))["1"].pendientes[0],/1\.1/);
  writeFileSync(fuente,correcta);
  assert.match(probar("1"),/Superado/);
  assert.equal(leer(join(cwd,"muestras","inicio.json")),inicial);
  for(const [i,l] of [...fuentes,extra].entries()){
    const id=i===8?"extra01":"01."+(i+1);
    const lab=join(cwd,"labs",id+".py");
    assert.ok(leer(lab).includes(l.lab));
    assert.equal(ejecutar(cwd,"comprobar.py","lab",id).status,1);
    writeFileSync(lab,l.sol);
    assert.match(probar("lab",id),/Superado/);
  }
});
