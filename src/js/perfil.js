import { pantalla, ejemplo } from "./arranque.js";

export const ajustes = [
  ["version", "2.0", "2.10"],
  ["ancho_texto", "056", "064"],
  ["limite_texto", "05", "08"],
  ["pausa_texto", "1.50", "0.75"]
];

export function salidaPerfil(k) {
  const [version, ancho, limite, pausa] = ajustes.map(fila=>fila[k===4?2:1]);
  const filas = pantalla(4,{version,ancho:Number(ancho)}).split("\n");
  if(k>=2) filas.push("", "AJUSTES DE SESIÓN", "-".repeat(Number(ancho)),
    Number(limite)+" operaciones · "+Number(pausa)+" s de pausa");
  if(k>=3){
    filas.splice(14,0,"En marcha  : False");
    filas.push("En marcha  : True","Último comando : None","Hay comando    : False");
  }
  return filas.join("\n");
}

export function ejemploPerfil(k) {
  const [version, ancho, limite, pausa] = ajustes.map(fila=>fila[k===4?2:1]);
  const config = ['ancho_texto = "' + ancho + '"', "ancho = int(ancho_texto)"];
  if(k>=2) config.push('limite_texto = "'+limite+'"','pausa_texto = "'+pausa+'"',
    "limite = int(limite_texto)", "pausa = float(pausa_texto)",
    'resumen = str(limite) + " operaciones · " + str(pausa) + " s de pausa"');
  if(k>=3) config.push("en_marcha = False","ultimo = None");
  let programa = ejemplo(4).replace('version = "2.0"','version = "'+version+'"')
    .replace("ancho = 56",config.join("\n"));
  if(k>=2) programa += '\n\nprint()\nprint("AJUSTES DE SESIÓN")\nprint(separador)\nprint(resumen)';
  if(k>=3) programa = programa
    .replace('print("Estado     :", estado)', 'print("Estado     :", estado)\nprint("En marcha  :", en_marcha)')
    .replace('estado = "Operativo"', 'estado = "Operativo"\nen_marcha = True')
    + '\nprint("En marcha  :", en_marcha)\nprint("Último comando :", ultimo)\nprint("Hay comando    :", isinstance(ultimo, str))';
  return programa;
}
