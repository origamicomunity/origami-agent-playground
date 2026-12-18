import { etiquetas, ejemploMenu, pantallaMenu } from "./menu.js";

const sesiones=[
  ["Leo",["5"]],
  ["Ana Sol",["1"],["4"],["5"]],
  ["Inés",["x"],["3",25],["5"]],
  ["Luz",["1"],["1"],["5"]],
  ["Nora",["2",17,4],["3",-2.5],["5"]],
  ["Eva",["2",8,0],[""],["5"]]
];
export const casosSesion=k=>k===1?[sesiones[0],["Ana Sol",["1"]],["Inés",["x"]]]:sesiones.slice(0,k===4?6:k+1);

export function pantallaSesion(k,[nombre,...acciones],eco=true,completa=true){
  const vueltas=acciones.map((a,i)=>pantallaMenu(3,[nombre,...a],eco,completa&&i===0));
  const texto=vueltas.join("\n\n");
  if(k<3)return texto;
  const historial=acciones.filter(([op])=>["1","2","3","4"].includes(op)).map(([op])=>etiquetas[Number(op)-1]);
  return texto+"\nAcciones: "+historial.length+"\nÚltima: "+(historial.at(-1)??"Ninguna");
}

export function ejemploSesion(k){
  const menu=ejemploMenu(3);
  const lista="opciones = ["+etiquetas.map(t=>JSON.stringify(t)).join(", ")+"]";
  let cuerpo=['print()','print("MENÚ")','for numero, texto in enumerate(opciones, start=1):',
    '    print(str(numero) + ". " + texto)',menu.slice(menu.indexOf("opcion = input"))].join("\n");
  if(k===1)return lista+"\n"+cuerpo;
  cuerpo=cuerpo.replace('    print("Hasta pronto.")','$&\n    break');
  if(k>=3)cuerpo+='\n    continue\nhistorial.append(opciones[int(opcion) - 1])';
  return [lista,...(k>=3?["historial = []"]:[]),"while en_marcha:",
    ...cuerpo.split("\n").map(t=>t?"    "+t:""),
    ...(k>=3?['print("Acciones:", len(historial))',"if historial:",'    print("Última:", historial[-1])',
      "else:",'    print("Última: Ninguna")']:[])].join("\n");
}
