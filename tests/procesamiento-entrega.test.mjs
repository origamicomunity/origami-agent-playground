import {test} from "node:test";
import assert from "node:assert/strict";
import {realpathSync,mkdtempSync,readFileSync,writeFileSync,rmSync,existsSync} from "node:fs";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {fileURLToPath} from "node:url";
import {spawnSync} from "node:child_process";
import {temasEntregaDatos,extra} from "../src/js/entrega-datos.js";
import {unidadEntregaDatos,soluciones,ensayar,pasos} from "../src/js/paginas/unidad-entrega-datos.js";
import {soluciones as anterior} from "../src/js/paginas/unidad-consultas.js";
import {paginaDe} from "../src/js/navegacion.js";

const zip=fileURLToPath(new URL("../src/procesamiento-06.zip",import.meta.url));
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

test("Data Processing · Rutas para la unidad 06, repaso propio y acceso desde el mapa",()=>{
  const curso=JSON.parse(leer(new URL("../src/cursos.json",import.meta.url))).cursos.find(c=>c.id===unidadEntregaDatos.curso);
  assert.equal(curso.entrada,"#/procesamiento/01/teoria");
  assert.equal(curso.etapas[5].titulo,unidadEntregaDatos.titulo);
  assert.ok(curso.rutas.includes("#/procesamiento/06"));
  assert.deepEqual(curso.etapas.filter(e=>e.estado==="disponible").map(e=>e.id),["01","02","03","04","05","06"]);
  for(const [grupo,tope] of [["teoria",10],["practica",13],["repaso",10]]){
    const raiz="#/procesamiento/06/"+grupo;
    assert.equal(typeof paginaDe(raiz),"function");
    for(let i=1;i<=tope;i++) assert.equal(typeof paginaDe(raiz+"/"+i),"function");
    assert.equal(paginaDe(raiz+"/"+(tope+1)),null);
    assert.equal(paginaDe("#/procesamiento/07/"+grupo),null);
  }
});

test("Data Processing · exportación en ocho temas con ejemplos y variaciones ejecutables desde otra carpeta",t=>{
  const cwd=temporal(t),archivo=join(cwd,"ejemplo.py");
  assert.equal(temasEntregaDatos.length,8);
  for(const l of temasEntregaDatos){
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
  return join(d,"procesamiento-06");
}

test("Data Explorer · continúa con los cinco módulos de una entrega de la unidad 05",t=>{
  const d=temporal(t),nuevo=extraer(d);
  const viejo=join(d,"procesamiento-05");
  programa(d,"-m","zipfile","-e",fileURLToPath(new URL("../src/procesamiento-05.zip",import.meta.url)),d);
  const f=join(viejo,"centro","consultas.py");
  writeFileSync(f,completar(leer(f),anterior).replace("total = precio * personas","total = personas * precio"));
  assert.match(programa(viejo,"comprobar.py","5"),/Superado/);
  for(const mod of ["fuentes.py","normalizacion.py","lotes.py","documentos.py","consultas.py"]){
    writeFileSync(join(nuevo,"centro",mod),leer(join(viejo,"centro",mod)));
  }
  const archivo=join(nuevo,"centro","entrega.py");
  writeFileSync(archivo,completar(leer(archivo),soluciones));
  assert.match(programa(nuevo,"comprobar.py","6"),/Superado/);
  assert.equal(leer(f),leer(join(nuevo,"centro","consultas.py")));
});

test("Data Explorer · auditar, detectar una copia alterada y reproducir la entrega en otra carpeta",t=>{
  const d=temporal(t),cwd=extraer(d),archivo=join(cwd,"centro","entrega.py");
  writeFileSync(archivo,completar(leer(archivo),soluciones));
  assert.notEqual(ejecutar(cwd,"exportar.py","auditar").status,0);
  assert.ok(!existsSync(join(cwd,"datos","entrega")));
  const guardar=()=>programa(cwd,"exportar.py","guardar");
  const ruta=nombre=>join(cwd,"datos","entrega",nombre+".json");
  const salidas=()=>["agenda","catalogo","documentos","auditoria"].map(n=>leer(ruta(n)));
  guardar();
  const antes=salidas();
  guardar();
  assert.deepEqual(salidas(),antes);
  const r=ensayar("repetir"),[agenda,cat,docs,audit]=antes.map(s=>JSON.parse(s));
  assert.equal(r.copias,2);
  assert.deepEqual(cat.map(f=>f.datos.id),r.guardadas);
  assert.deepEqual(agenda.talleres,cat.map(f=>f.datos));
  assert.equal(agenda.tareas.find(t=>t.id===81).taller_id,"T03");
  assert.equal(agenda.tareas.find(t=>t.id===72).taller_id,null);
  assert.deepEqual(docs,r.docs);
  assert.deepEqual(audit.rechazos,r.rechazos);
  assert.equal(audit.recibidas,r.recibidas);
  assert.ok(r.apta && ensayar("original").apta);
  assert.deepEqual(r.ids,["T01","T02"]);
  assert.deepEqual(r.recomendadas,["T01"]);
  const precio=ensayar("precio"),perdida=ensayar("perder");
  assert.ok(precio.cuadra&&!precio.apta&&!perdida.cuadra&&!perdida.apta);
  assert.equal(cat[0].datos.precio_mxn,precio.precio);
  cat[0].datos.precio_mxn=precio.actual;
  writeFileSync(ruta("catalogo"),JSON.stringify(cat));
  assert.match(ejecutar(cwd,"exportar.py","entregar").stderr,/catalogo.json/);
  assert.ok(!existsSync(join(cwd,"data-explorer.zip")));
  assert.deepEqual(JSON.parse(leer(ruta("catalogo"))),cat);
  guardar();
  writeFileSync(ruta("auditoria"),JSON.stringify({...audit,rechazos:perdida.rechazos}));
  assert.match(ejecutar(cwd,"exportar.py","auditar").stderr,/auditoria.json/);
  guardar();
  const correcto=pasos[3].pruebas[0][1];
  writeFileSync(join(cwd,".env"),"ejemplo");
  writeFileSync(join(cwd,"datos","privado.json"),"{}");
  assert.equal(programa(cwd,"exportar.py","entregar"),correcto+"\nEntrega verificada · data-explorer.zip");
  assert.match(programa(cwd,"exportar.py","entregar"),/data-explorer-2\.zip$/);
  const zipFinal=join(cwd,"data-explorer.zip");
  const nombres=programa(d,"-c","import sys,zipfile; print('\\n'.join(zipfile.ZipFile(sys.argv[1]).namelist()))",zipFinal);
  assert.doesNotMatch(nombres,/\.env|privado|\.curso|visualizer|__pycache__/);
  programa(d,"-m","zipfile","-e",zipFinal,d);
  const copia=join(d,"data-explorer");
  assert.equal(programa(copia,"exportar.py","auditar"),correcto);
  programa(copia,"exportar.py","guardar");
  assert.equal(programa(copia,"exportar.py","auditar"),correcto);
  const ejemplo=leer(join(copia,"ENTREGA.md")).split("```python\n")[1].split("```")[0];
  assert.equal(programa(copia,"-c",ejemplo),"['T01', 'T02']");
});

test("Data Explorer · tres retos, auditoría, entrega final y nueve prácticas opcionales",t=>{
  const d=temporal(t),cwd=extraer(d),fuente=join(cwd,"centro","entrega.py");
  const probar=(...args)=>programa(cwd,"comprobar.py",...args);
  assert.ok(!existsSync(join(cwd,".curso")));
  const originales=["muestras/inicio.json","fuentes/talleres.csv","fuentes/politicas.txt","fuentes/indice.json","centro/fuentes.py","centro/normalizacion.py","centro/lotes.py","centro/documentos.py","centro/consultas.py"].map(f=>[f,leer(join(cwd,f))]);
  for(const id of ["1","2","3","4","5"])assert.match(probar(id),/Superado/);
  for(const [i,id] of ["6.1","6.2","6.3","6"].entries()){
    assert.equal(ejecutar(cwd,"comprobar.py",id).status,1);
    writeFileSync(fuente,completar(leer(fuente),[soluciones[i]]));
    assert.match(probar(id),/Superado/);
    for(const [cmd,salida] of pasos[i].pruebas){
      assert.equal(cmd.split("\n").map(linea=>programa(d,join(cwd,"exportar.py"),...linea.split(" ").slice(2))).join("\n"),salida);
    }
  }
  const correcta=leer(fuente);
  for(const [exp,mal] of [
    ["registros == list(range(1, n + 1))","True"],
    ['"documentos": [por_id[i] for i in ids]','"documentos": documentos'],
    ['codificar(paquete[nombre])','codificar([])'],
    ['comprobar_igual(leido[nombre], paquete[nombre], nombre)','pass'],
    ['"inicial", 2, 500','"inicial", 2, 600']
  ]){
    assert.ok(correcta.includes(exp));
    writeFileSync(fuente,correcta.replace(exp,mal));
    assert.equal(ejecutar(cwd,"comprobar.py","6").status,1);
  }
  writeFileSync(fuente,correcta);
  assert.match(probar("6"),/Superado/);
  const registro=JSON.parse(leer(join(cwd,".curso","resultados.json")));
  assert.ok(["1","2","3","4","5","6"].every(k=>registro[k].ok));
  assert.ok(["normalizacion","lotes","documentos","consultas","texto","indice","csv"].every(k=>registro["6"].dependencias[k]));
  assert.match(programa(cwd,"documentar.py","tarea","49"),/POL-P v03/);
  assert.match(programa(cwd,"documentar.py","tarea","63"),/POL-A v01/);
  for(const [f,original] of originales)assert.equal(leer(join(cwd,f)),original);
  for(const [i,l] of [...temasEntregaDatos,extra].entries()){
    const id=i===8?"extra06":"06."+(i+1);
    const lab=join(cwd,"labs",id+".py");
    assert.ok(leer(lab).includes(l.lab));
    assert.equal(ejecutar(cwd,"comprobar.py","lab",id).status,1);
    writeFileSync(lab,l.sol);
    assert.match(probar("lab",id),/Superado/);
  }
});
