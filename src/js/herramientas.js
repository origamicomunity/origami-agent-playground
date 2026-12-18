import { casosSesion, ejemploSesion } from "./persistente.js";

export const casosFunciones=k=>[1,2,4,5,0,3].slice(0,[0,1,2,4,6][k]).map(i=>casosSesion(4)[i]);
export const definiciones=[
  'def mostrar_menu(opciones):\n    print()\n    print("MENÚ")\n    for numero, texto in enumerate(opciones, start=1):\n        print(str(numero) + ". " + texto)\n\ndef saludar(nombre):\n    return "Hola, " + nombre + "."',
  'def convertir(celsius):\n    return celsius * 9 / 5 + 32',
  'def calcular(a, b):\n    if a < 0 or b <= 0:\n        return None\n    return [a + b, a - b, a * b, a / b, a // b, a % b, a ** b, (a + b) / 2]'
];

// El perfil anterior y la presentación del panel siguen siendo los de la unidad 08.
export function ejemploFunciones(k){
  const original=ejemploSesion(3);
  let menu=original.slice(0,original.indexOf("    print()"))+"    mostrar_menu(opciones)\n"+
    original.slice(original.indexOf("    opcion = input")).replace('print("Hola, " + usuario + ".")','print(saludar(usuario))');
  if(k>=2)menu=menu.replace("fahrenheit = celsius * 9 / 5 + 32","fahrenheit = convertir(celsius)");
  if(k>=3)menu=menu.slice(0,menu.indexOf("        if primero"))+
    "        resultados = calcular(primero, segundo)\n        if resultados is not None:\n"+
    "            suma, resta, producto, division, grupos, resto, potencia, promedio = resultados\n"+
    menu.slice(menu.indexOf("            mayor ="));
  return [...definiciones.slice(0,k),menu].join("\n\n");
}
