import { salidaPerfil } from "./perfil.js";
import { ejemploCalculo, panelCalculo } from "./calculadora.js";
import { fragmentos, informe } from "./sesion.js";

export const etiquetas=["Saludar","Calcular","Convertir temperatura","Consultar información","Salir"];
export const opciones=k=>k===1?[1,5]:k===2?[1,2,5]:[1,2,3,4,5];
export const pruebas=[
  ["Ana Sol","1"],["Leo","5"],["Inés","x"],["Ana Sol","2",17,4],
  ["Leo","2",8,0],["Inés","3",25],["Ana Sol","4"],["Leo","2",0,4],
  ["Luz","2",-1,4],["Nora","3",-2.5],["Nora",""]
];
export const casosMenu=k=>pruebas.slice(0,[0,3,5,7,11][k]);
const menu=k=>["MENÚ",...opciones(k).map(i=>i+". "+etiquetas[i-1])];
const invalida="Opción inválida.";
const revisar="Revisa las cantidades.";

export function pantallaMenu(k,caso,eco=true,completa=true){
  const [nombre,op,a,b]=caso;
  const pregunta=(t,v)=>t+": "+(eco?v+"\n":"");
  let salida=completa?pregunta("Nombre",nombre)+salidaPerfil(4).replaceAll("Sofia",()=>nombre)+"\n\n":"";
  salida+=menu(k).join("\n")+"\n"+pregunta("Opción",op);
  if(!opciones(k).some(i=>String(i)===op))return salida+invalida;
  if(op==="1")return salida+"Hola, "+nombre+".";
  if(op==="2"){
    salida+=pregunta("Piezas",a)+pregunta("Por grupo",b);
    if(a<0||b<=0)return salida+revisar;
    return salida+"\n"+panelCalculo(4,[a,b])+"\n"+informe([nombre,a,b]);
  }
  if(op==="3"){
    const f=a*9/5+32;
    return salida+pregunta("Celsius",a)+"Fahrenheit: "+(Number.isInteger(f)?f.toFixed(1):f);
  }
  if(op==="4")return salida+"ORIGAMI TERMINAL v2.10\n8 operaciones · 0.75 s de pausa";
  return salida+"Hasta pronto.";
}

// Solo el fragmento que sustituye a la calculadora al final de main.py.
export function ejemploMenu(k){
  const lineas=["print()",...menu(k).map(t=>'print("'+t+'")'),'opcion = input("Opción: ")',
    'if opcion == "1":','    print("Hola, " + usuario + ".")'];
  if(k>=2){
    const calculo=[...ejemploCalculo(4).split("\n").slice(2),fragmentos[2]];
    lineas.push('elif opcion == "2":',...fragmentos[1].split("\n").map(t=>"    "+t),
      "    if primero >= 0 and segundo > 0:",...calculo.map(t=>t?"        "+t:""),
      "    else:",'        print("'+revisar+'")');
  }
  if(k>=3)lineas.push('elif opcion == "3":','    celsius = float(input("Celsius: "))',
    "    fahrenheit = celsius * 9 / 5 + 32",'    print("Fahrenheit:", fahrenheit)',
    'elif opcion == "4":',"    print(titulo)","    print(resumen)");
  lineas.push('elif opcion == "5":','    print("Hasta pronto.")',"else:",'    print("'+invalida+'")');
  return lineas.join("\n");
}
