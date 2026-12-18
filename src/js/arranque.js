// Las cuatro etapas se ejecutan en el mismo main.py.
export const configuracion = [
  ["nombre", "PYTHON COMMAND CENTER", "ORIGAMI TERMINAL"],
  ["version", "1.1", "2.0"],
  ["usuario", "Rene", "Sofia"],
  ["entorno", "Desarrollo", "Producción"],
  ["ancho", 48, 56]
];

export function pantalla(k, ajustes = {}) {
  const [nombre, version, usuario, entorno, ancho] = configuracion.map(fila => ajustes[fila[0]] ?? fila[k === 4 ? 2 : 1]);
  const barra = "=".repeat(ancho);
  const separador = "-".repeat(ancho);
  const titulo = nombre + " v" + version;
  const margen = Math.floor((ancho - titulo.length) / 2);
  const filas = [barra, (" ".repeat(margen) + titulo).padEnd(ancho), barra, "",
    "INFORMACIÓN DEL SISTEMA", separador, "Aplicación : " + nombre, "Versión    : " + version,
    "Usuario    : " + usuario, "Entorno    : " + entorno];
  if (k >= 2) filas.push("", "INICIANDO SISTEMA", separador, "Estado     : Iniciando", "Módulos    : 0", "",
    "Cargando herramientas...", "Cargando configuración...", "Cargando servicios...", "",
    "Estado     : Operativo", "Módulos    : 3");
  if (k >= 3) filas.push("", barra, "Bienvenido, " + usuario + ".", "Tu centro de comandos está listo.", barra);
  return filas.join("\n");
}

export function ejemplo(k) {
  const datos = configuracion.map(fila => fila[0] + " = " + JSON.stringify(fila[k === 4 ? 2 : 1]));
  const lineas = [...datos, "",
    'titulo = nombre + " v" + version', 'barra = "=" * ancho', 'separador = "-" * ancho'];
  if (k >= 3) lineas.push('saludo = "Bienvenido, " + usuario + "."');
  lineas.push("", "print(barra)", "print(titulo.center(ancho))", "print(barra)", "print()",
    'print("INFORMACIÓN DEL SISTEMA")', "print(separador)", 'print("Aplicación :", nombre)',
    'print("Versión    :", version)', 'print("Usuario    :", usuario)', 'print("Entorno    :", entorno)');
  if (k >= 2) lineas.push("", 'estado = "Iniciando"', "modulos = 0", "print()",
    'print("INICIANDO SISTEMA")', "print(separador)", 'print("Estado     :", estado)',
    'print("Módulos    :", modulos)', "print()",
    'print("Cargando herramientas...")', "modulos = modulos + 1",
    'print("Cargando configuración...")', "modulos = modulos + 1",
    'print("Cargando servicios...")', "modulos = modulos + 1",
    'estado = "Operativo"', "print()", 'print("Estado     :", estado)', 'print("Módulos    :", modulos)');
  if (k >= 3) lineas.push("", "print()", "print(barra)", "print(saludo)",
    'print("Tu centro de comandos está listo.")', "print(barra)");
  return lineas.join("\n");
}
