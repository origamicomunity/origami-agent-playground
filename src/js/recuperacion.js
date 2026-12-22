import { ejemploFunciones } from "./herramientas.js";
import { etiquetas, pantallaMenu } from "./menu.js";

const casos=[
  ["Ana",["3","frío"],["3",25],["5"]],
  ["Leo",["3",""],["1"],["5"]],
  ["Inés",["2","ocho"],["2",8,"2.5"],["5"]],
  ["Luz",["2",8,0],["2",0,4],["2",-1,2],["5"]],
  ["Eva",["x"],["3","2,5"],["2",8,0],["3",-2.5],["2",""],["5"]],
  ["Nora",["2",17,4],["2",6,-2],["4"],["5"]],
  ["Sol",["5"]]
];
export const casosValidacion=k=>casos.slice(0,[0,2,3,4,7][k]);

export function pantallaValidacion([nombre,...acciones],eco=true,completa=true){
  const historial=[];
  const pedir=(t,v)=>t+": "+(eco?v+"\n":"");
  const vueltas=acciones.map(([op,a,b],i)=>{
    const pantalla=(...datos)=>pantallaMenu(3,[nombre,op,...datos],eco,completa&&i===0);
    const inicio=()=>pantalla(0,0).split(op==="3"?"Celsius: ":"Piezas: ")[0];
    if(op==="3"&&typeof a==="string")return inicio()+pedir("Celsius",a)+"Temperatura inválida.";
    if(op==="2"&&(typeof a==="string"||typeof b==="string"))
      return inicio()+pedir("Piezas",a)+(b===undefined?"":pedir("Por grupo",b))+"Usa números enteros.";
    if(["1","2","3","4"].includes(op)&&!(op==="2"&&(a<0||b<=0)))historial.push(etiquetas[Number(op)-1]);
    return pantalla(a,b);
  });
  return vueltas.join("\n\n")+"\nAcciones: "+historial.length+"\nÚltima: "+(historial.at(-1)??"Ninguna");
}

export function ejemploValidacion(k){
  let programa=ejemploFunciones(3);
  function proteger(desde,hasta,mensaje){
    const inicio=programa.indexOf("        "+desde);
    const fin=inicio<0?-1:programa.indexOf("        "+hasta,inicio);
    if(inicio<0||fin<0)throw Error("ejemploValidacion: no encuentro el ancla «"+(inicio<0?desde:hasta)+"» en el ejemplo de funciones.");
    const cuerpo=programa.slice(inicio,fin).trimEnd().replace(/^/gm,"    ");
    programa=programa.slice(0,inicio)+"        try:\n"+cuerpo+
      '\n        except ValueError:\n            print("'+mensaje+'")\n            continue\n'+programa.slice(fin);
  }
  proteger("celsius =","fahrenheit =","Temperatura inválida.");
  if(k>=2)proteger("primero =","resultados =","Usa números enteros.");
  if(k>=3){
    const nuevo=programa.replace('print("Revisa las cantidades.")','$&\n            continue');
    if(nuevo===programa)throw Error("ejemploValidacion: no encuentro «Revisa las cantidades.» en el ejemplo de funciones.");
    programa=nuevo;
  }
  return programa;
}
