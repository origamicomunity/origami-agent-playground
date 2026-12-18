import { salidaPerfil } from "./perfil.js";

const calculos = [
  ["suma","primero + segundo","Suma"],
  ["resta","primero - segundo","Resta"],
  ["producto","primero * segundo","Producto"],
  ["division","primero / segundo","División"],
  ["grupos","primero // segundo","Grupos completos"],
  ["resto","primero % segundo","Resto"],
  ["potencia","primero ** segundo","Potencia"],
  ["promedio","(primero + segundo) / 2","Promedio"],
  ["mayor","producto > suma","Producto mayor"],
  ["exacto","resto == 0","Reparto exacto"],
  ["disponible","en_marcha and 8 <= limite","Disponible"],
  ["revisar","not disponible or not exacto","Revisar"]
];
export const pares=[[10,5],[17,4]];
const par=k=>pares[k===4?1:0];
const cantidad=k=>[0,4,8,12,12][k];

export function ejemploCalculo(k){
  const [a,b]=par(k);
  const ops=calculos.slice(0,cantidad(k));
  return ["primero = "+a,"segundo = "+b,...ops.map(([n,e])=>n+" = "+e),
    "",'print()','print("CALCULADORA")',"print(separador)",'print("Valores:", primero, segundo)',
    ...ops.map(([n,,t])=>'print("'+t+':", '+n+')')].join("\n");
}

export function panelCalculo(k, valores=par(k)){
  const [a,b]=valores;
  const decimal=n=>Number.isInteger(n)?n.toFixed(1):String(n);
  const bool=v=>v?"True":"False";
  const resultados=[a+b,a-b,a*b,decimal(a/b),Math.floor(a/b),a%b,a**b,decimal((a+b)/2),
    bool(a*b>a+b),bool(a%b===0),"True",bool(a%b!==0)];
  return ["CALCULADORA","-".repeat(64),"Valores: "+valores.join(" "),
    ...calculos.slice(0,cantidad(k)).map(([, ,t],i)=>t+": "+resultados[i])].join("\n");
}
export const pantalla5=k=>salidaPerfil(4)+"\n\n"+panelCalculo(k);
