import {repositorio} from "../scripts/repos.mjs";
import {existsSync} from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import {mkdirSync,cpSync, mkdtempSync, writeFileSync, rmSync,readFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {spawnSync} from "node:child_process";
import {lecciones} from "../src/js/microlecciones.js";

const ejercicios=repositorio("foundations");
test("Contenido de las ocho microlecciones",()=>{
 assert.equal(lecciones.length,8);
 for(const l of lecciones)assert.ok(l.titulo && l.ejemplo && l.sol && l.quiz);
});
const run=(cwd,...args)=>spawnSync(process.env.PYTHON || (process.platform==="win32"?"python":"python3"),["-B",...args],{cwd,encoding:"utf8"});
test("Ocho prácticas, transferencia y recuperación de errores",{skip:!existsSync(join(ejercicios,"comprobar.py")) && !process.env.ORIGAMI_FOUNDATIONS_DIR ? "Configura origami.foundations para las pruebas entre repositorios" : false},()=>{
 const dir=mkdtempSync(join(tmpdir(),"unidad-py-"));
 try{
  for(const f of ["comprobar.py","tests"])cpSync(join(ejercicios,f),join(dir,f),{recursive:true,filter:r=>!r.includes("__pycache__")});
  mkdirSync(join(dir,"labs"));
  assert.equal(lecciones.length,8);
  [...lecciones,{sol:'print(1,"Saludar",sep=". ",end=" – ")\nprint("disponible")'}].forEach((l,i)=>{
   const id=i===8?"extra":"01."+(i+1);
   const comprobar=()=>run(dir,"comprobar.py","lab",id);
   writeFileSync(join(dir,"labs",id+".py"),'print("intento")');
   assert.equal(comprobar().status,1,id);
   writeFileSync(join(dir,"labs",id+".py"),l.sol);
   const prueba=comprobar();
   assert.equal(prueba.status,0,id+prueba.stdout+prueba.stderr);
   if(i<8){
    assert.equal(run(dir,"-c",l.ejemplo).stdout,l.salida+"\n");
    assert.equal(run(dir,"-c",l.partes.map(x=>x[0]).join("")).status,0);
   }
  });
  writeFileSync(join(dir,"labs/01.4.py"),'print("10 + 5")\nprint(15)');
  assert.equal(run(dir,"comprobar.py","lab","01.4").status,1);
  const datos=JSON.parse(readFileSync(join(dir,".curso/resultados.json")));
  assert.equal(datos["lab-01.4"].ok,false);
  assert.equal(datos["lab-extra"].ok,true);
 }finally{rmSync(dir,{recursive:true,force:true})}
});

test("La demostración de la portada coincide con el comprobador de Python Foundations", {
  skip: !existsSync(join(ejercicios,"comprobar.py")) ? "Configura origami.foundations" : false
}, () => {
  const {portada} = JSON.parse(readFileSync(new URL("../src/cursos.json",import.meta.url),"utf8"));
  const ejemplo = portada.como.pasos.find(p => p.muestra === "editor");
  const dir = mkdtempSync(join(tmpdir(),"portada-python-"));
  try {
    for (const f of ["comprobar.py","tests"]) cpSync(join(ejercicios,f),join(dir,f),{recursive:true});
    writeFileSync(join(dir,"main.py"),ejemplo.codigo);
    assert.equal(ejemplo.comando,"python comprobar.py 1.1");
    const prueba = run(dir,"comprobar.py","1.1");
    assert.equal(prueba.status,0,prueba.stderr);
    assert.ok(prueba.stdout.split(/\r?\n/).includes(ejemplo.salida_ok));
  } finally {
    rmSync(dir,{recursive:true,force:true});
  }
});

import {lecciones as formato} from "../src/js/texto.js";

test("Unidad 02 · ejemplos, variaciones, laboratorios y entrega acumulativa", {
  skip: !existsSync(join(ejercicios,"comprobar.py")) ? "Configura origami.foundations" : false
}, () => {
 const dir=mkdtempSync(join(tmpdir(),"formato-"));
 try {
  for(const f of ["comprobar.py","tests","labs"]) cpSync(join(ejercicios,f),join(dir,f),{recursive:true});
  const prueba=(esperado,...args)=>{
    const r=run(dir,"comprobar.py",...args);
    assert.equal(r.status,esperado,args.join(" ")+r.stdout+r.stderr);
    assert.equal(r.stderr,"");
  };
  assert.equal(formato.length,8);
  for(const [i,l] of formato.entries()){
    for(const [codigo,salida] of [[l.ejemplo,l.salida],...l.cambios.map(c=>[c[1],c[2]]),[l.sol,l.meta]]){
      assert.equal(run(dir,"-c",codigo).stdout,salida+"\n",codigo);
    }
    const id="02."+(i+1);
    prueba(1,"lab",id);
    writeFileSync(join(dir,"labs",id+".py"),l.sol);
    prueba(0,"lab",id);
  }
  prueba(1,"lab","extra02");
  writeFileSync(join(dir,"labs/extra02.py"),'print("+"*10)\nprint("LAB".center(10,"."))\nprint("+"*10)');
  prueba(0,"lab","extra02");
  const guardar=(barra,titulo)=>writeFileSync(join(dir,"main.py"),[barra,titulo,barra,"print()",'print("Bienvenido a tu centro de comandos.")'].join("\n"));
  const titulo='"PYTHON COMMAND CENTER"';
  guardar('print("'+"=".repeat(36)+'")','print('+titulo+')');
  prueba(0,"1");
  prueba(1,"2.1");
  guardar('print("="*36)','print('+titulo+')');
  prueba(0,"2.1");
  prueba(1,"2.2");
  guardar('print("="*36)','print('+titulo+'.center(36))');
  prueba(0,"2.2");
  prueba(1,"2");
  guardar('print("-"*44)','print('+titulo+'.center(44))');
  prueba(0,"2.3");
  prueba(0,"2");
  const d=JSON.parse(readFileSync(join(dir,".curso/resultados.json")));
  for(const clave of ["1","2.1","2.2","2","lab-extra02"])assert.equal(d[clave].ok,true);
 }finally{rmSync(dir,{recursive:true,force:true});}
});

import {ejemplo, pantalla} from "../src/js/arranque.js";
import {lecciones as variables} from "../src/js/variables.js";

test("Unidad 03 · ocho ejemplos, dieciséis variaciones, laboratorios y proyecto desde la unidad 02", {
  skip: !existsSync(join(ejercicios,"comprobar.py")) ? "Configura origami.foundations" : false
}, () => {
  const dir=mkdtempSync(join(tmpdir(),"variables-"));
  try {
    for(const f of ["comprobar.py","tests","labs"]) cpSync(join(ejercicios,f),join(dir,f),{recursive:true});
    const comprobar=(estado,...args)=>{
      const r=run(dir,"comprobar.py",...args);
      assert.equal(r.status,estado,args.join(" ")+r.stdout+r.stderr);
      assert.equal(r.stderr,"");
    };
    assert.equal(variables.length,8);
    for(const [i,l] of variables.entries()){
      for(const [codigo,salida] of [[l.ejemplo,l.salida],...l.cambios.map(c=>[c[1],c[2]]),[l.sol,l.meta]]){
        assert.equal(run(dir,"-c",codigo).stdout,salida+"\n",codigo);
      }
      const id="03."+(i+1);
      comprobar(1,"lab",id);
      writeFileSync(join(dir,"labs",id+".py"),l.sol);
      comprobar(0,"lab",id);
    }
    comprobar(1,"lab","extra03");
    writeFileSync(join(dir,"labs/extra03.py"),'sala="Norte"\nanterior=sala\nsala="Sur"\nprint(anterior, "->", sala)');
    comprobar(0,"lab","extra03");
    const programa=(inicio,ancho,titulo)=>{
      const barra='print("=" * '+ancho+')';
      writeFileSync(join(dir,"main.py"),[inicio,barra,'print('+titulo+'.center('+ancho+'))',barra,"print()",'print("Bienvenido a tu centro de comandos.")'].join("\n"));
    };
    const nombre='"PYTHON COMMAND CENTER"';
    programa("","44",nombre);
    comprobar(0,"2");
    comprobar(1,"3.1");
    const guardar=codigo=>writeFileSync(join(dir,"main.py"),codigo);
    guardar(ejemplo(4));
    comprobar(1,"3");
    for(const k of [1,2,3,4]){
      guardar(ejemplo(k));
      assert.equal(run(dir,"main.py").stdout,pantalla(k)+"\n");
      if(k===2){
        guardar(ejemplo(k).replaceAll("modulos + 1","3"));
        comprobar(1,"3.2");
      }
      if(k===4){
        guardar(ejemplo(k).replace('print(saludo)','print(saludo, sep=" ")'));
        comprobar(1,"3");
      }
      guardar(ejemplo(k));
      comprobar(0,k===4?"3":"3."+k);
      if(k<3)comprobar(1,"3."+(k+1));
    }
    const datos=JSON.parse(readFileSync(join(dir,".curso/resultados.json")));
    for(const clave of ["2","3.1","3.2","3.3","3","lab-extra03"])assert.equal(datos[clave].ok,true);
  }finally{rmSync(dir,{recursive:true,force:true});}
});

import {lecciones as tipos} from "../src/js/tipos.js";
import {ejemploPerfil,salidaPerfil} from "../src/js/perfil.js";

test("Unidad 04 · conversiones, laboratorios y cambio de perfil tras la misión 03", {
  skip: !existsSync(join(ejercicios,"comprobar.py")) ? "Configura origami.foundations" : false
}, () => {
  const dir=mkdtempSync(join(tmpdir(),"tipos-"));
  try {
    for(const f of ["comprobar.py","tests","labs"]) cpSync(join(ejercicios,f),join(dir,f),{recursive:true});
    const comprobar=(estado,...args)=>{
      const r=run(dir,"comprobar.py",...args);
      assert.equal(r.status,estado,args.join(" ")+r.stdout+r.stderr);
      assert.equal(r.stderr,"");
    };
    assert.equal(tipos.length,8);
    for(const [i,l] of tipos.entries()){
      for(const [codigo,salida] of [[l.ejemplo,l.salida],...l.cambios.map(c=>[c[1],c[2]]),[l.sol,l.meta]]){
        assert.equal(run(dir,"-c",codigo).stdout,salida+"\n",codigo);
      }
      assert.match(run(dir,"-c",l.error[0]).stderr,new RegExp(l.error[1].split(/[. ]/)[0]));
      const id="04."+(i+1);
      comprobar(1,"lab",id);
      writeFileSync(join(dir,"labs",id+".py"),l.sol);
      comprobar(0,"lab",id);
    }
    comprobar(1,"lab","extra04");
    writeFileSync(join(dir,"labs/extra04.py"),'peso = float("2.50")\nprint(str(peso) + " kg")');
    comprobar(0,"lab","extra04");
    const guardar=codigo=>writeFileSync(join(dir,"main.py"),codigo);
    guardar(ejemplo(3)); comprobar(0,"3.3");
    guardar(ejemplo(4)); comprobar(0,"3"); comprobar(1,"4.1");
    assert.equal(salidaPerfil(1),pantalla(4));
    guardar(ejemploPerfil(4)); comprobar(1,"4");
    for(const k of [1,2,3,4]){
      const clave=k===4?"4":"4."+k;
      const errores=[['int(ancho_texto)','56'],['float(pausa_texto)','1.5'],['ultimo = None','ultimo = "None"'],['"064"','"ancho"']];
      guardar(ejemploPerfil(k).replace(...errores[k-1]));
      comprobar(1,clave);
      if(k===4){
        guardar(ejemploPerfil(k)+'\nx = 1');
        comprobar(1,clave);
      }
      guardar(ejemploPerfil(k));
      assert.equal(run(dir,"main.py").stdout,salidaPerfil(k)+"\n");
      comprobar(0,clave);
    }
    const datos=JSON.parse(readFileSync(join(dir,".curso/resultados.json")));
    for(const clave of ["3","4.1","4.2","4.3","4","lab-extra04"])assert.equal(datos[clave].ok,true);
    assert.equal(datos["4"].criterios.length,9);
  } finally {rmSync(dir,{recursive:true,force:true});}
});

import {lecciones as operadores} from "../src/js/operadores.js";
import {ejemploCalculo, pantalla5} from "../src/js/calculadora.js";

test("Unidad 05 · expresiones, laboratorios, calculadora y misión desde la entrega 04", {
  skip: !existsSync(join(ejercicios,"comprobar.py")) ? "Configura origami.foundations" : false
}, () => {
  const dir=mkdtempSync(join(tmpdir(),"operadores-"));
  try {
    for(const f of ["comprobar.py","tests","labs"]) cpSync(join(ejercicios,f),join(dir,f),{recursive:true});
    const comprobar=(estado,...args)=>{
      const r=run(dir,"comprobar.py",...args);
      assert.equal(r.status,estado,args.join(" ")+r.stdout+r.stderr);
      assert.equal(r.stderr,"");
    };
    assert.equal(operadores.length,8);
    for(const [i,l] of operadores.entries()){
      for(const [codigo,salida] of [[l.ejemplo,l.salida],...l.cambios.map(c=>[c[1],c[2]]),[l.sol,l.meta]]){
        assert.equal(run(dir,"-c",codigo).stdout,salida+"\n",codigo);
      }
      assert.match(run(dir,"-c",l.error[0]).stderr,new RegExp(l.error[1].split(/[. ]/)[0]));
      const id="05."+(i+1);
      comprobar(1,"lab",id);
      writeFileSync(join(dir,"labs",id+".py"),l.sol);
      comprobar(0,"lab",id);
    }
    comprobar(1,"lab","extra05");
    writeFileSync(join(dir,"labs/extra05.py"),"piezas = 29\ncaja = 6\nprint(piezas // caja, piezas % caja, piezas % caja != 0)");
    comprobar(0,"lab","extra05");
    const guardar=codigo=>writeFileSync(join(dir,"main.py"),codigo);
    guardar(ejemploPerfil(3)); comprobar(0,"4.3");
    guardar(ejemploPerfil(4)); comprobar(0,"4"); comprobar(1,"5.1");
    const programa=k=>ejemploPerfil(4)+"\n\n"+ejemploCalculo(k);
    guardar(programa(4)); comprobar(1,"5");
    guardar(programa(1).replace("segundo = 5","segundo = 0")); comprobar(1,"5.1");
    for(const k of [1,2,3,4]){
      const clave=k===4?"5":"5."+k;
      const errores=[["primero + segundo","15"],["(primero + segundo) / 2","primero + segundo / 2"],["not disponible or not exacto","False"],["print(separador)","print(separador, sep=' ')"]];
      guardar(programa(k).replace(...errores[k-1]));
      comprobar(1,clave);
      guardar(programa(k));
      assert.equal(run(dir,"main.py").stdout,pantalla5(k)+"\n");
      comprobar(0,clave);
    }
    const datos=JSON.parse(readFileSync(join(dir,".curso/resultados.json")));
    for(const clave of ["4","5.1","5.2","5.3","5","lab-extra05"])assert.equal(datos[clave].ok,true);
    assert.equal(datos["5"].criterios.length,9);
  } finally {rmSync(dir,{recursive:true,force:true});}
});

import {lecciones as entrada} from "../src/js/entrada.js";
import {baseTerminal} from "../src/js/base-terminal.js";
import {fragmentos, sesiones, conversacion, datosReto} from "../src/js/sesion.js";
test("Unidad 06 · stdin, errores, laboratorios y tres sesiones sin tocar main.py", {
  skip: !existsSync(join(ejercicios,"comprobar.py")) ? "Configura origami.foundations" : false
}, () => {
  const dir=mkdtempSync(join(tmpdir(),"entrada-"));
  try {
    for(const f of ["comprobar.py","tests","labs"])cpSync(join(ejercicios,f),join(dir,f),{recursive:true});
    const comprobar=(estado,...args)=>{
      const r=run(dir,"comprobar.py",...args);
      assert.equal(r.status,estado,args.join(" ")+r.stdout+r.stderr);
      assert.equal(r.stderr,"");
    };
    const ejecutar=(codigo,datos=[])=>spawnSync(process.env.PYTHON || (process.platform==="win32"?"python":"python3"),
      ["-B","-c",codigo],{cwd:dir,encoding:"utf8",input:datos.map(v=>v+"\n").join(""),timeout:3000});
    assert.equal(entrada.length,8);
    for(const [i,l] of entrada.entries()){
      for(const [codigo,salida,datos] of [[l.ejemplo,l.salida,l.entrada],...l.cambios.map(c=>[c[1],c[2],c[4]]),[l.sol,l.meta,l.datos]]){
        const r=ejecutar(codigo,datos);
        assert.equal(r.status,0,r.stderr);
        assert.equal(r.stdout,salida+"\n",codigo);
      }
      assert.match(ejecutar(l.error[0],l.error[3]).stderr,new RegExp(l.error[1].split(/[. ]/)[0]));
      const id="06."+(i+1);
      comprobar(1,"lab",id);
      writeFileSync(join(dir,"labs",id+".py"),l.sol);
      comprobar(0,"lab",id);
    }
    comprobar(1,"lab","extra06");
    writeFileSync(join(dir,"labs/extra06.py"),"destino = input()\ncajas = int(input())\nprint(destino, cajas * 6)");
    comprobar(0,"lab","extra06");
    const guardar=codigo=>writeFileSync(join(dir,"main.py"),codigo);
    const base=ejemploPerfil(4)+"\n\n";
    guardar(base+ejemploCalculo(3));comprobar(0,"5.3");
    const previo=base+ejemploCalculo(4);
    guardar(previo);comprobar(0,"5");comprobar(1,"6.1");
    const uno=previo.replace('usuario = "Sofia"',fragmentos[0]);
    const dos=uno.replace("primero = 17\nsegundo = 4",fragmentos[1]);
    const tres=dos+"\n"+fragmentos[2];
    for(const [i,programa] of [uno,dos,tres].entries()){
      const k=i+1;
      assert.equal(ejecutar(programa,datosReto(k)).stdout,conversacion(k,datosReto(k),false)+"\n");
      guardar(programa+"\ninput()");comprobar(1,"6."+k);
      guardar(programa);comprobar(0,"6."+k);
    }
    for(const caso of sesiones)assert.equal(ejecutar(tres,caso).stdout,conversacion(4,caso,false)+"\n");
    guardar(tres+"\n# otra versión");comprobar(1,"6");
    guardar(tres.replace("primero + segundo","15"));comprobar(0,"6.3");comprobar(1,"6");
    guardar(tres);comprobar(0,"6.3");comprobar(0,"6");
    const datos=JSON.parse(readFileSync(join(dir,".curso/resultados.json")));
    for(const clave of ["5","6.1","6.2","6.3","6","lab-extra06"])assert.equal(datos[clave].ok,true);
    assert.equal(datos["6"].criterios.length,9);
    assert.equal(datos["6"].archivo_zip,"Terminal-Interactiva.zip");
    assert.equal(baseTerminal().trimEnd(),tres.trimEnd());
    const limpia=join(dir,"extraida");
    assert.equal(run(dir,"-m","zipfile","-e",datos["6"].archivo_zip,limpia).status,0);
    const prueba=spawnSync(process.env.PYTHON || (process.platform==="win32"?"python":"python3"),["main.py"],
      {cwd:limpia,input:"Luz\n20\n4\n",encoding:"utf8",timeout:3000});
    assert.equal(prueba.status,0,prueba.stderr);
    assert.match(prueba.stdout,/Informe de Luz [|] Grupos: 5 [|] Resto: 0/);
  }finally{rmSync(dir,{recursive:true,force:true});}
});

import {lecciones as condicionales} from "../src/js/condicionales.js";
import {casosMenu, ejemploMenu, pantallaMenu} from "../src/js/menu.js";
test("Unidad 07 · decisiones, calculadora protegida y once rutas del menú", {
  skip: !existsSync(join(ejercicios,"comprobar.py")) ? "Configura origami.foundations" : false
}, () => {
  const dir=mkdtempSync(join(tmpdir(),"condicionales-"));
  try {
    for(const f of ["comprobar.py","tests","labs"])cpSync(join(ejercicios,f),join(dir,f),{recursive:true});
    const comprobar=(estado,...args)=>{
      const r=run(dir,"comprobar.py",...args);
      assert.equal(r.status,estado,args.join(" ")+r.stdout+r.stderr);
      assert.equal(r.stderr,"");
    };
    const ejecutar=(codigo,datos=[])=>spawnSync(process.env.PYTHON || (process.platform==="win32"?"python":"python3"),
      ["-B","-c",codigo],{cwd:dir,encoding:"utf8",input:datos.map(v=>v+"\n").join(""),timeout:3000});
    assert.equal(condicionales.length,8);
    for(const [i,l] of condicionales.entries()){
      for(const [codigo,salida,datos] of [[l.ejemplo,l.salida,l.entrada],...l.cambios.map(c=>[c[1],c[2],c[4]]),[l.sol,l.meta,l.datos]]){
        const r=ejecutar(codigo,datos);
        assert.equal(r.status,0,r.stderr);
        assert.equal(r.stdout,salida+"\n",codigo);
      }
      assert.match(ejecutar(l.error[0],l.error[3]).stderr,new RegExp(l.error[1].split(/[. ]/)[0]));
      const id="07."+(i+1);
      comprobar(1,"lab",id);
      writeFileSync(join(dir,"labs",id+".py"),l.sol);
      comprobar(0,"lab",id);
    }
    comprobar(1,"lab","extra07");
    writeFileSync(join(dir,"labs/extra07.py"),'peso = float(input())\nif peso <= 0:\n    print("Revisar")\nelif peso <= 5:\n    print("Normal")\nelse:\n    print("Especial")');
    comprobar(0,"lab","extra07");
    const guardar=codigo=>writeFileSync(join(dir,"main.py"),codigo);
    const base=ejemploPerfil(4).replace('usuario = "Sofia"',fragmentos[0])+"\n\n";
    guardar(base+ejemploCalculo(4).replace("primero = 17\nsegundo = 4",fragmentos[1])+"\n"+fragmentos[2]);
    comprobar(0,"6.3");comprobar(0,"6");comprobar(1,"7.1");
    for(const k of [1,2,3,4]){
      const programa=base+ejemploMenu(k);
      for(const datos of casosMenu(k)){
        const r=ejecutar(programa,datos);
        assert.equal(r.status,0,r.stderr);
        assert.equal(r.stdout,pantallaMenu(k,datos,false)+"\n");
      }
      const clave=k===4?"7":"7."+k;
      const errores=[['opcion == "1"','opcion == 1'],["segundo > 0","segundo >= 0"],["celsius * 9 / 5 + 32","77.0"],["primero >= 0","primero > 0"]];
      guardar(programa.replace(...errores[k-1]));
      if(k===4)comprobar(0,"7.3");
      comprobar(1,clave);
      guardar(programa);
      if(k===4){comprobar(1,"7");comprobar(0,"7.3");}
      comprobar(0,clave);
    }
    const datos=JSON.parse(readFileSync(join(dir,".curso/resultados.json")));
    for(const clave of ["6","7.1","7.2","7.3","7","lab-extra07"])assert.equal(datos[clave].ok,true);
    assert.equal(datos["7"].criterios.length,9);
  }finally{rmSync(dir,{recursive:true,force:true});}
});

import {lecciones as bucles} from "../src/js/bucles.js";
import {casosSesion, ejemploSesion, pantallaSesion} from "../src/js/persistente.js";
test("Unidad 08 · listas y sesiones del menú", {
  skip: !existsSync(join(ejercicios,"comprobar.py")) ? "Configura origami.foundations" : false
}, () => {
  const dir=mkdtempSync(join(tmpdir(),"bucles-"));
  try {
    for(const f of ["comprobar.py","tests","labs"])cpSync(join(ejercicios,f),join(dir,f),{recursive:true});
    const comprobar=(estado,...args)=>{
      const r=run(dir,"comprobar.py",...args);
      assert.equal(r.status,estado,args.join(" ")+r.stdout+r.stderr);
      assert.equal(r.stderr,"");
    };
    const ejecutar=(codigo,datos=[])=>spawnSync(process.env.PYTHON || (process.platform==="win32"?"python":"python3"),
      ["-B","-c",codigo],{cwd:dir,encoding:"utf8",input:datos.map(v=>v+"\n").join(""),timeout:3000});
    assert.equal(bucles.length,8);
    for(const [i,l] of bucles.entries()){
      for(const [codigo,salida,datos] of [[l.ejemplo,l.salida,l.entrada],...l.cambios.map(c=>[c[1],c[2],c[4]]),[l.sol,l.meta,l.datos]]){
        const r=ejecutar(codigo,datos);
        assert.equal(r.status,0,r.stderr);
        assert.equal(r.stdout,salida+"\n",codigo);
      }
      assert.match(ejecutar(l.error[0],l.error[3]).stderr,new RegExp(l.error[1].split(/[. ]/)[0]));
      const id="08."+(i+1);
      comprobar(1,"lab",id);
      writeFileSync(join(dir,"labs",id+".py"),l.sol);
      comprobar(0,"lab",id);
    }
    comprobar(1,"lab","extra08");
    writeFileSync(join(dir,"labs/extra08.py"),'turnos = []\nfor n in range(1, 4):\n    turnos.append(n)\nprint(turnos)');
    comprobar(0,"lab","extra08");
    const guardar=codigo=>writeFileSync(join(dir,"main.py"),codigo);
    const base=ejemploPerfil(4).replace('usuario = "Sofia"',fragmentos[0])+"\n\n";
    guardar(base+ejemploMenu(3));
    comprobar(0,"7.3");comprobar(0,"7");comprobar(1,"8.1");
    for(const k of [1,2,3,4]){
      const programa=base+ejemploSesion(k);
      for(const caso of casosSesion(k)){
        const r=ejecutar(programa,caso.flat());
        assert.equal(r.status,0,r.stderr);
        assert.equal(r.stdout,pantallaSesion(k,caso,false)+"\n");
      }
      const clave=k===4?"8":"8."+k;
      const errores=[["start=1","start=0"],["while en_marcha:","if en_marcha:"],["historial[-1]","historial[0]"],["segundo > 0","segundo >= 0"]];
      guardar(programa.replace(...errores[k-1]));
      if(k===4)comprobar(0,"8.3");
      comprobar(1,clave);
      guardar(programa);
      if(k===4){comprobar(1,"8");comprobar(0,"8.3");}
      comprobar(0,clave);
    }
    const datos=JSON.parse(readFileSync(join(dir,".curso/resultados.json")));
    for(const clave of ["7","8.1","8.2","8.3","8","lab-extra08"])assert.equal(datos[clave].ok,true);
    assert.equal(datos["8"].criterios.length,9);
  }finally{rmSync(dir,{recursive:true,force:true});}
});

import {lecciones as funciones} from "../src/js/funciones.js";
import {casosFunciones, ejemploFunciones} from "../src/js/herramientas.js";
test("Unidad 09 · funciones aisladas y sesiones completas", {
  skip: !existsSync(join(ejercicios,"comprobar.py")) ? "Configura origami.foundations" : false
}, () => {
  const dir=mkdtempSync(join(tmpdir(),"funciones-"));
  try {
    for(const f of ["comprobar.py","tests","labs"])cpSync(join(ejercicios,f),join(dir,f),{recursive:true});
    const comprobar=(estado,...args)=>{
      const r=run(dir,"comprobar.py",...args);
      assert.equal(r.status,estado,args.join(" ")+r.stdout+r.stderr);
      assert.equal(r.stderr,"");
    };
    const ejecutar=(codigo,datos=[])=>spawnSync(process.env.PYTHON || (process.platform==="win32"?"python":"python3"),
      ["-B","-c",codigo],{cwd:dir,encoding:"utf8",input:datos.map(v=>v+"\n").join(""),timeout:3000});
    assert.equal(funciones.length,8);
    for(const [i,l] of funciones.entries()){
      for(const [codigo,salida,datos] of [[l.ejemplo,l.salida,l.entrada],...l.cambios.map(c=>[c[1],c[2],c[4]]),[l.sol,l.meta,l.datos]]){
        const r=ejecutar(codigo,datos);
        assert.equal(r.status,0,r.stderr);
        assert.equal(r.stdout,salida+"\n",codigo);
      }
      assert.match(ejecutar(l.error[0],l.error[3]).stderr,new RegExp(l.error[1].split(/[. ]/)[0]));
      const id="09."+(i+1);
      comprobar(1,"lab",id);
      writeFileSync(join(dir,"labs",id+".py"),l.sol);
      comprobar(0,"lab",id);
    }
    comprobar(1,"lab","extra09");
    writeFileSync(join(dir,"labs/extra09.py"),'def ultima(datos):\n    if datos:\n        return datos[-1]\n    return "Ninguna"\nprint(ultima([]))\nprint(ultima(["A", "B"]))');
    comprobar(0,"lab","extra09");
    const guardar=codigo=>writeFileSync(join(dir,"main.py"),codigo);
    const base=ejemploPerfil(4).replace('usuario = "Sofia"',fragmentos[0])+"\n\n";
    guardar(base+ejemploSesion(3));
    comprobar(0,"8.3");comprobar(0,"8");comprobar(1,"9.1");
    for(const k of [1,2,3,4]){
      const programa=base+ejemploFunciones(k);
      for(const caso of casosFunciones(k)){
        const r=ejecutar(programa,caso.flat());
        assert.equal(r.status,0,r.stderr);
        assert.equal(r.stdout,pantallaSesion(4,caso,false)+"\n");
      }
      const clave=k===4?"9":"9."+k;
      const errores=[['return "Hola, " + nombre','return "Hola, " + usuario'],["return celsius * 9 / 5 + 32","return 77.0"],["a < 0","a <= 0"],["return None","return 0"]];
      guardar(programa.replace(...errores[k-1]));
      comprobar(1,clave);
      guardar(programa);
      if(k===4){guardar(programa+"\n");comprobar(1,"9");comprobar(0,"9.3");}
      comprobar(0,clave);
    }
    const datos=JSON.parse(readFileSync(join(dir,".curso/resultados.json")));
    for(const clave of ["8","9.1","9.2","9.3","9","lab-extra09"])assert.equal(datos[clave].ok,true);
    assert.equal(datos["9"].criterios.length,9);
  }finally{rmSync(dir,{recursive:true,force:true});}
});

import { lecciones as validacion } from "../src/js/validacion.js";
import { ejemploValidacion, casosValidacion, pantallaValidacion } from "../src/js/recuperacion.js";

test("Unidad 10 · validación y recuperación del menú", {
  skip: !existsSync(join(ejercicios,"comprobar.py")) ? "Configura origami.foundations" : false
}, () => {
  const dir=mkdtempSync(join(tmpdir(),"validacion-"));
  try {
    for(const f of ["comprobar.py","tests","labs"])cpSync(join(ejercicios,f),join(dir,f),{recursive:true});
    const comprobar=(estado,...args)=>{
      const r=run(dir,"comprobar.py",...args);
      assert.equal(r.status,estado,args.join(" ")+r.stdout+r.stderr);
      assert.equal(r.stderr,"");
    };
    const ejecutar=(codigo,datos=[])=>spawnSync(process.env.PYTHON || (process.platform==="win32"?"python":"python3"),
      ["-B","-c",codigo],{cwd:dir,encoding:"utf8",input:datos.map(v=>v+"\n").join(""),timeout:3000});
    assert.equal(validacion.length,8);
    for(const [i,l] of validacion.entries()){
      for(const [codigo,salida,datos] of [[l.ejemplo,l.salida,l.entrada],...l.cambios.map(c=>[c[1],c[2],c[4]]),[l.sol,l.meta,l.datos]]){
        const r=ejecutar(codigo,datos);
        assert.equal(r.status,0,r.stderr);
        assert.equal(r.stdout,salida+"\n",codigo);
      }
      assert.match(ejecutar(l.error[0],l.error[3]).stderr,new RegExp(l.error[1].split(/[. ]/)[0]));
      const id="10."+(i+1);
      comprobar(1,"lab",id);
      writeFileSync(join(dir,"labs",id+".py"),l.sol);
      comprobar(0,"lab",id);
    }
    comprobar(1,"lab","extra10");
    writeFileSync(join(dir,"labs/extra10.py"),'for i in range(3):\n    try:\n        n = int(input())\n    except ValueError:\n        continue\n    if n >= 0:\n        print(n)');
    comprobar(0,"lab","extra10");
    const guardar=codigo=>writeFileSync(join(dir,"main.py"),codigo);
    const base=ejemploPerfil(4).replace('usuario = "Sofia"',fragmentos[0])+"\n\n";
    guardar(base+ejemploFunciones(3));
    comprobar(0,"9.3");comprobar(0,"9");comprobar(1,"10.1");
    for(const k of [1,2,3,4]){
      const programa=base+ejemploValidacion(k);
      for(const caso of casosValidacion(k)){
        const r=ejecutar(programa,caso.flat());
        assert.equal(r.status,0,r.stderr);
        assert.equal(r.stdout,pantallaValidacion(caso,false)+"\n");
      }
      const clave=k===4?"10":"10."+k;
      guardar(programa);
      comprobar(0,clave);
      if(k<3)comprobar(1,"10."+(k+1));
      if(k===4){
        guardar(programa+"\n");comprobar(1,"10");
        comprobar(0,"10.3");comprobar(0,"10");
      }
    }
    const datos=JSON.parse(readFileSync(join(dir,".curso/resultados.json")));
    for(const clave of ["9","10.1","10.2","10.3","10","lab-extra10"])assert.equal(datos[clave].ok,true);
    assert.equal(datos["10"].criterios.length,9);
  }finally{rmSync(dir,{recursive:true,force:true});}
});

import { lecciones as calidad } from "../src/js/calidad.js";
import { archivosCalidad, base10 } from "../src/js/modulos.js";

test("Unidad 11 · módulos, contratos y sesiones", {
  skip: !existsSync(join(ejercicios,"comprobar.py")) ? "Configura origami.foundations" : false
}, () => {
  const dir=mkdtempSync(join(tmpdir(),"calidad-"));
  try {
    for(const f of ["comprobar.py","tests","labs"])cpSync(join(ejercicios,f),join(dir,f),{recursive:true});
    const comprobar=(estado,...args)=>{
      const r=run(dir,"comprobar.py",...args);
      assert.equal(r.status,estado,args.join(" ")+r.stdout+r.stderr);
      assert.equal(r.stderr,"");
    };
    const ejecutar=(codigo,datos=[])=>spawnSync(process.env.PYTHON || (process.platform==="win32"?"python":"python3"),
      ["-B","-c",codigo],{cwd:dir,encoding:"utf8",input:datos.map(v=>v+"\n").join(""),timeout:3000});
    assert.equal(calidad.length,8);
    for(const [i,l] of calidad.entries()){
      for(const [codigo,salida,datos] of [[l.ejemplo,l.salida,l.entrada],...l.cambios.map(c=>[c[1],c[2],c[4]]),[l.sol,l.meta,l.datos]]){
        const r=ejecutar(codigo,datos);
        assert.equal(r.status,0,r.stderr);
        assert.equal(r.stdout,salida+"\n",codigo);
      }
      assert.match(ejecutar(l.error[0],l.error[3]).stderr,new RegExp(l.error[1].split(/[. ]/)[0]));
      const id="11."+(i+1);
      comprobar(1,"lab",id);
      writeFileSync(join(dir,"labs",id+".py"),l.sol);
      comprobar(0,"lab",id);
    }
    comprobar(1,"lab","extra11");
    writeFileSync(join(dir,"labs/extra11.py"),'def mitad(n: int) -> float | None:\n    """Devuelve la mitad."""\n    return n / 2 if n >= 0 else None\nassert mitad(8) == 4\nassert mitad(0) == 0\nassert mitad(-2) is None\nprint("Listo")');
    comprobar(0,"lab","extra11");
    const guardar=(nombre,codigo)=>writeFileSync(join(dir,nombre+".py"),codigo);
    guardar("main",base10);
    comprobar(0,"10.3");comprobar(0,"10");comprobar(1,"11.1");
    for(const k of [1,2,3]){
      const archivos=archivosCalidad(k);
      for(const [nombre,codigo] of Object.entries(archivos))guardar(nombre,codigo);
      const nombre=["","operaciones","main","pruebas"][k];
      guardar(nombre,archivos[nombre]+'\nprint("ruido")');
      comprobar(1,"11."+k);
      guardar(nombre,archivos[nombre]);
      comprobar(0,"11."+k);
    }
    comprobar(0,"11");
    guardar("menu",archivosCalidad(3).menu+"\n");
    comprobar(1,"11");comprobar(0,"11.3");comprobar(0,"11");
    const datos=JSON.parse(readFileSync(join(dir,".curso/resultados.json")));
    for(const clave of ["10","11.1","11.2","11.3","11","lab-extra11"])assert.equal(datos[clave].ok,true);
    assert.equal(datos["11"].criterios.length,9);
  }finally{rmSync(dir,{recursive:true,force:true});}
});

import { lecciones as entrega } from "../src/js/entrega.js";
import { entregaEjemplo } from "../src/js/paquete.js";

test("Unidad 12 · entrega y ejecución independiente", {
  skip: !existsSync(join(ejercicios,"comprobar.py")) ? "Configura origami.foundations" : false
}, () => {
  const dir=mkdtempSync(join(tmpdir(),"entrega-"));
  try {
    for(const f of ["comprobar.py","tests","labs","entrega"])cpSync(join(ejercicios,f),join(dir,f),{recursive:true});
    const comprobar=(estado,...args)=>{
      const r=run(dir,"comprobar.py",...args);
      assert.equal(r.status,estado,args.join(" ")+r.stdout+r.stderr);
      assert.equal(r.stderr,"");
    };
    const ejecutar=(codigo,datos=[])=>spawnSync(process.env.PYTHON || (process.platform==="win32"?"python":"python3"),
      ["-B","-c",codigo],{cwd:dir,encoding:"utf8",input:datos.map(v=>v+"\n").join(""),timeout:3000});
    assert.equal(entrega.length,8);
    for(const [i,l] of entrega.entries()){
      for(const [codigo,salida,datos] of [[l.ejemplo,l.salida,l.entrada],...l.cambios.map(c=>[c[1],c[2],c[4]]),[l.sol,l.meta,l.datos]]){
        const r=ejecutar(codigo,datos);
        assert.equal(r.status,0,r.stderr);
        assert.equal(r.stdout,salida+"\n",codigo);
      }
      assert.match(ejecutar(l.error[0],l.error[3]).stderr,new RegExp(l.error[1].split(/[. ]/)[0]));
      const id="12."+(i+1);
      comprobar(1,"lab",id);
      writeFileSync(join(dir,"labs",id+".py"),l.sol);
      comprobar(0,"lab",id);
    }
    comprobar(1,"lab","extra12");
    writeFileSync(join(dir,"labs/extra12.py"),'def resumen(h: list[str]) -> str:\n    """Última acción."""\n    return h[-1] if h else "Ninguna"\nassert resumen([]) == "Ninguna"\nassert resumen(["A"]) == "A"\nprint("Listo")');
    comprobar(0,"lab","extra12");
    const guardar=(nombre,codigo)=>writeFileSync(join(dir,"entrega",nombre==="README.md"?"":"centro",nombre),codigo);
    comprobar(1,"12.1");
    for(const k of [1,2,3]){
      const archivos=entregaEjemplo(k);
      for(const [nombre,codigo] of Object.entries(archivos))guardar(nombre,codigo);
      const nombre=["","__init__.py","pruebas.py","README.md"][k];
      guardar(nombre,k===3?"# guía":archivos[nombre]+'\nprint("ruido")');
      comprobar(1,"12."+k);
      guardar(nombre,archivos[nombre]);
      comprobar(0,"12."+k);
    }
    guardar("README.md",entregaEjemplo(3)["README.md"]+"\n");
    comprobar(1,"12");
    assert.ok(!existsSync(join(dir,"Python-Command-Center.zip")));
    comprobar(0,"12.3");comprobar(0,"12");
    const datos=JSON.parse(readFileSync(join(dir,".curso/resultados.json")));
    assert.equal(datos["12"].criterios.length,9);
    const zip=datos["12"].archivo_zip;
    const r=ejecutar('from zipfile import ZipFile\nwith ZipFile("'+zip+'") as z:\n    assert len(z.namelist()) == 7\n    z.extractall("limpia")');
    assert.equal(r.status,0,r.stderr);
    const copia=join(dir,"limpia","entrega");
    assert.equal(run(copia,"-m","centro.pruebas").stdout,"Pruebas correctas.\n");
    const sesion=spawnSync(process.env.PYTHON || (process.platform==="win32"?"python":"python3"),["-B","-m","centro"],{cwd:copia,input:"Sol\n5\n",encoding:"utf8",timeout:3000});
    assert.match(sesion.stdout,/Acciones: 0\nÚltima: Ninguna/);
  }finally{rmSync(dir,{recursive:true,force:true});}
});

test("Foundations I y II · 13 unidades sin solapamiento y con entradas propias",()=>{
  const partes=JSON.parse(readFileSync(new URL("../src/cursos.json",import.meta.url))).cursos.filter(c=>c.parte);
  assert.deepEqual(partes.map(c=>c.etapas.length),[7,6]);
  assert.deepEqual(partes.flatMap(c=>c.etapas.map(e=>e.id)),Array.from({length:13},(_,i)=>String(i).padStart(2,"0")));
  for(const curso of partes){
    assert.ok(curso.entrada.startsWith(curso.rutas[0]+"/"));
    assert.deepEqual(curso.rutas,curso.etapas.map(e=>"#/foundations/"+e.id));
  }
});
