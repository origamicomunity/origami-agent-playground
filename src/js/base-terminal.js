import { ejemploPerfil } from "./perfil.js";
import { ejemploCalculo } from "./calculadora.js";
import { fragmentos } from "./sesion.js";

// Solo para el ingreso directo al segundo curso. No escribe archivos del estudiante.
export function baseTerminal(){
  return ejemploPerfil(4).replace('usuario = "Sofia"',fragmentos[0])+"\n\n"+
    ejemploCalculo(4).replace("primero = 17\nsegundo = 4",fragmentos[1])+"\n"+fragmentos[2]+"\n";
}
