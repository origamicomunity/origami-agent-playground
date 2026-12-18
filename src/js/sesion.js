import { salidaPerfil } from "./perfil.js";
import { panelCalculo } from "./calculadora.js";

export const sesiones=[["Ana Sol",17,4],["Leo",10,5],["Inés",3,5]];
export const datosReto=k=>k===1?["Nora"]:k===4?sesiones[0]:sesiones[1];

export function informe([nombre,a,b]){
  return "Informe de "+nombre+" | Grupos: "+Math.floor(a/b)+" | Resto: "+a%b;
}

// Con eco se ve la conversación en una terminal. Sin eco se obtiene stdout.
export function conversacion(k,datos=datosReto(k),eco=true){
  const [nombre,a=17,b=4]=datos;
  const pregunta=(t,v)=>t+": "+(eco?v+"\n":"");
  const ficha=salidaPerfil(4).replaceAll("Sofia",()=>nombre);
  return pregunta("Nombre",nombre)+ficha+"\n"+
    (k>=2?pregunta("Piezas",a)+pregunta("Por grupo",b):"")+"\n"+
    panelCalculo(4,[a,b])+(k>=3?"\n"+informe(datos):"");
}

export const fragmentos=[
  'usuario = input("Nombre: ")',
  'primero = int(input("Piezas: "))\nsegundo = int(input("Por grupo: "))',
  'print("Informe de", usuario, "| Grupos:", grupos, "| Resto:", resto)'
];
