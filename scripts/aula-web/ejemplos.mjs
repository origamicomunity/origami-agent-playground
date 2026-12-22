// Casos del curso para las pruebas de integración. Se quedan fuera del paquete de Vercel.
import { ejemplo } from "../../src/js/arranque.js";
import { ejemploPerfil } from "../../src/js/perfil.js";
import { ejemploCalculo } from "../../src/js/calculadora.js";
import { fragmentos } from "../../src/js/sesion.js";
import { secuencias } from "../../src/js/paginas/pasos-foundations.js";

const nombre="PYTHON COMMAND CENTER";
const titulo='print("'+nombre+'")';
const barra='print("'+"=".repeat(36)+'")';
const marco=[barra,titulo,barra].join("\n");
const saludo='\nprint()\nprint("Bienvenido a tu centro de comandos.")';
const pantalla=(n,centrar=true)=>{
  const borde='print("=" * '+n+')';
  return [borde,centrar?'print("'+nombre+'".center('+n+'))':titulo,borde].join("\n")+saludo;
};
const calculadora=k=>ejemploPerfil(4)+"\n\n"+ejemploCalculo(k);
const uno=calculadora(4).replace('usuario = "Sofia"',fragmentos[0]);
const dos=uno.replace("primero = 17\nsegundo = 4",fragmentos[1]);
const tres=dos+"\n"+fragmentos[2];
const casos={
  "0.1":'print("Python Command Center - Luz")',"0":'print("Python Command Center")',
  "1.1":titulo, "1.2":marco, "1":marco+saludo,
  "lab-01.5":'print("Opciones", 5)', "lab-extra":'print(1, "Saludar", sep=". ", end=" – ")\nprint("disponible")',
  "2.1":pantalla(36,false),"2.2":pantalla(36),"2":pantalla(44),
  "lab-02.8":'print(len("=" * 14), len("INICIO".center(14)))',
  "lab-03.7":'version = "A"\nanterior = version\nversion = "B"\nprint(anterior, version)',
  "lab-04.6":'dato = "0"\nprint(bool(dato), bool(int(dato)))',
  "lab-05.8":'a = 12\nb = 0\nprint(b != 0 and a % b == 0)',
  "lab-06.6":'pausa = float(input())\nprint(pausa * 2)'
};
for(const [i,programa] of [ejemplo,ejemploPerfil,calculadora,k=>[uno,dos,tres,tres][k-1]].entries()){
  const u=i+3;
  for(const k of [1,2,3,4])casos[k===4?String(u):u+"."+k]=programa(k);
}
console.log(JSON.stringify(secuencias.flat().map(({clave,href,titulo})=>({clave,href,titulo,codigo:casos[clave]}))));
