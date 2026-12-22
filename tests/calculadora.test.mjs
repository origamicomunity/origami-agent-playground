import test from "node:test";
import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {ejemploPerfil} from "../src/js/perfil.js";
import {ejemploCalculo,panelCalculo,pantalla5} from "../src/js/calculadora.js";

const python=process.env.PYTHON||(process.platform==="win32"?"python":"python3");

test("panelCalculo coincide con la ejecución real de ejemploCalculo",t=>{
  for(const k of [1,2,3,4]){
    const r=spawnSync(python,["-B","-X","utf8","-c",ejemploPerfil(4)+"\n\n"+ejemploCalculo(k)],{encoding:"utf8"});
    if(r.error){t.skip("Python no disponible");return;}
    assert.equal(r.status,0,r.stderr);
    assert.equal(r.stdout,pantalla5(k)+"\n","k="+k);
  }
});

test("panelCalculo rechaza una k fuera de rango",()=>{
  assert.throws(()=>panelCalculo(5),RangeError);
  assert.throws(()=>panelCalculo(-1),RangeError);
  assert.throws(()=>panelCalculo(1.5),RangeError);
});
