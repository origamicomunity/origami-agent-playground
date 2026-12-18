import { ejemploPerfil } from "./perfil.js";
import { fragmentos } from "./sesion.js";
import { ejemploValidacion } from "./recuperacion.js";

const perfil=ejemploPerfil(4).replace('usuario = "Sofia"',fragmentos[0]);
const anterior=ejemploValidacion(3);
export const base10=perfil+"\n\n"+anterior;
const bucle=anterior.slice(anterior.indexOf("opciones = ["));
const menu=anterior.slice(0,anterior.indexOf("def convertir")).trim()
  .replace("mostrar_menu(opciones):",'mostrar_menu(opciones: list[str]) -> None:\n    """Muestra las opciones numeradas desde uno."""')
  .replace("saludar(nombre):",'saludar(nombre: str) -> str:\n    """Devuelve el saludo personalizado."""');
const operaciones=anterior.slice(anterior.indexOf("def convertir"),anterior.indexOf("opciones = [")).trim()
  .replace("convertir(celsius):",'convertir(celsius: float) -> float:\n    """Convierte grados Celsius a Fahrenheit."""')
  .replace("calcular(a, b):",'calcular(a: int, b: int) -> list[int | float] | None:\n    """Devuelve ocho resultados o None si el reparto es inválido."""');
const validaciones='def cantidades_validas(a: int, b: int) -> bool:\n    """Acepta cero o más piezas y grupos de tamaño positivo."""\n    return a >= 0 and b > 0';
const pruebas='from operaciones import convertir, calcular\nfrom validaciones import cantidades_validas\nfrom menu import saludar\n\nassert convertir(25) == 77\nassert convertir(-40) == -40\nassert calcular(8, 0) is None\nassert calcular(0, 4)[4] == 0\nassert cantidades_validas(-1, 2) is False\nassert saludar("Ana") == "Hola, Ana."\nprint("Pruebas correctas.")';
export function archivosCalidad(k){
  const cabecera="from operaciones import convertir, calcular\n";
  if(k===1)return {main:cabecera+"\n"+perfil+"\n\n"+anterior.slice(0,anterior.indexOf("def convertir"))+bucle,operaciones};
  const cuerpo=(perfil+"\n\n"+bucle).split("\n").map(l=>l?"    "+l:"").join("\n");
  return {
    main:cabecera+'from menu import mostrar_menu, saludar\n\nif __name__ == "__main__":\n'+cuerpo,
    operaciones:"from validaciones import cantidades_validas\n\n"+operaciones.replace("if a < 0 or b <= 0:","if not cantidades_validas(a, b):"),
    menu,validaciones,...(k>=3?{pruebas}:{})
  };
}
