import { el, poner, rico } from "../dom.js";
import { bloqueCodigo, comando } from "../codigo.js";
import { bloque, prediccion, preguntaAbierta, listaDefiniciones } from "../piezas.js";
import { panelConexion, leerPuente } from "../puente.js";
import { lecciones } from "../calidad.js";
import { base10, archivosCalidad } from "../modulos.js";
import { casosValidacion, pantallaValidacion } from "../recuperacion.js";
import { clase, mapa, practica, repaso, vistaArchivo, evaluacion } from "./estudio.js";

const raiz="#/foundations/11/";
const conectar=raiz+"practica";
const micro=n=>raiz+"teoria/"+n;
const p=t=>el("p",null,rico(t));
const codigo=t=>bloqueCodigo(t.split("\n"));
const salida=t=>el("pre",{class:"u-terminal",tabindex:0},t);
const abrir=(t,...h)=>el("details",{class:"revelar"},el("summary",null,t),h);
const retos=["Extrae las operaciones","Separa el menú y las reglas","Escribe tus pruebas"];
const mision="Misión final · Una terminal reutilizable";
const claves=["11.1","11.2","11.3"];
const objetivos=["Archivos y sintaxis","Importación silenciosa","Operaciones","Menú y validaciones","Anotaciones y documentación","Siete sesiones completas","Pruebas del estudiante","Versión aprobada en 11.3"];

function visor(){
  const modos=["Ejecutar archivo","Importar módulo","Importar y llamar"];
  const programa=['def convertir(c: float) -> float:',"    return c * 9 / 5 + 32",'if __name__ == "__main__":',"    print(convertir(25))"];
  const ejemplos=['python operaciones.py','python -c "import operaciones"','python -c "import operaciones; print(operaciones.convertir(0))"'];
  let modo=0,paso=0;
  const panel=el("div"),estado=el("div",{class:"v-res","aria-live":"polite"});
  const botones=modos.map((t,i)=>el("button",{type:"button",onclick:()=>{modo=i;paso=0;pintar();}},t));
  const atras=el("button",{type:"button",onclick:()=>{paso--;pintar();}},"← Anterior");
  const siguiente=el("button",{type:"button",onclick:()=>{paso++;pintar();}},"Siguiente paso →");
  function pintar(){
    const nombre=modo?"operaciones":"__main__";
    const ruta=[[1,"Python define convertir. La fórmula queda a la espera."],
      [3,modo?"La condición es falsa. Se omite la demostración.":"El archivo se ejecutó directamente. La condición es verdadera."],
      ...(modo===1?[[0,"La importación terminó. La función queda disponible sin iniciar la demostración."]]:
      [[modo?0:4,modo?"El comando externo llama a convertir con 0.":"La demostración llama a convertir con 25."],
       [2,modo?"La fórmula devuelve 32.0.":"La fórmula devuelve 77.0."],
       [modo?0:4,"El print que inició la llamada muestra el valor.",modo?"32.0":"77.0"]])];
    const [n,nota,texto]=ruta[paso];
    botones.forEach((btn,i)=>{btn.disabled=i===modo;btn.setAttribute("aria-pressed",String(i===modo));});
    atras.disabled=paso===0;
    siguiente.disabled=paso===ruta.length-1;
    poner(panel,comando(ejemplos[modo]),bloqueCodigo(programa,{claseDe:i=>i===n?"u-activa":""}));
    poner(estado,el("strong",null,"Paso "+(paso+1)+" de "+ruta.length+" · "+(n?"Línea "+n:"Fuera del módulo")),
      p(nota),salida('__name__ = "'+nombre+'"\n'+(texto?"Terminal\n"+texto:"Terminal vacía")));
  }
  pintar();
  return bloque("ejemplo","Visor de módulos","El mismo archivo, tres recorridos",
    p("Este ejemplo incluye una demostración protegida dentro de operaciones.py. Cambia el modo de inicio y observa quién llama a la función y quién imprime."),
    el("div",{class:"u-tools"},botones),panel,estado,el("div",{class:"u-tools"},atras,siguiente,
      el("button",{type:"button",onclick:()=>{paso=0;pintar();}},"Reiniciar visor")));
}

function inicio(){
  return [bloque("aplicacion","Proyecto · Python Command Center","Cinco archivos, la misma terminal",
    p("Retoma main.py de la unidad 10. Tu objetivo es poder probar una conversión sin escribir el nombre ni abrir el menú. Al ejecutar el programa, la persona que lo usa seguirá viendo la misma terminal."),
    el("ol",{class:"arranque-ruta"},[...retos,mision].map((t,i)=>el("li",null,el("a",{href:conectar+"/"+(i+1)},t+" →")))),
    abrir("Comprobar mi punto de partida",p("Guarda una copia de main.py fuera de la carpeta. Prueba Ana → 3 → frío → 3 → 25 → 5 y busca una única acción. Si ves solo Python Command Center, recupera la base de la 10 antes de continuar."),
      comando("python main.py"),el("a",{href:"#/foundations/10/practica/4"},"Volver a la misión 10 →")),
    abrir("Necesito recuperar el código base de la 10",p("Usa esta versión de referencia en main.py solo si no conservas tu entrega. Guarda antes tu archivo."),codigo(base10),comando("python comprobar.py 10.3"),comando("python comprobar.py 10")),
    abrir("¿Dónde va cada archivo?",salida("origami-python-foundations/\n  main.py\n  operaciones.py\n  menu.py\n  validaciones.py\n  pruebas.py\n  comprobar.py"),
      p("Abre la carpeta del proyecto en tu editor. Los cuatro archivos nuevos contienen una consigna. Si falta alguno, créalo junto a main.py con el mismo nombre. Deja comprobar.py y la carpeta tests como están."))),
    abrir("Conectar o cambiar de servidor",p("Si actualizaste el proyecto, reinicia el servidor para que reconozca los nuevos módulos."),panelConexion(11)),
    bloque("teoria","Opcional","Ocho laboratorios",p("Practica cada concepto en un archivo independiente."),el("a",{href:conectar+"/5"},"Abrir laboratorio 11.1 →"))];
}

const tareas=[
  ["Que la calculadora funcione sin abrir el menú",[
    "Mueve las definiciones completas de convertir y calcular desde main.py a operaciones.py. Conserva la fórmula, el orden de los ocho resultados y el retorno None. Deja input y las impresiones del informe en main.py.",
    "Anota las dos firmas como se muestra debajo. Justo después de cada def escribe una docstring con la finalidad de la función, las unidades o el caso de rechazo.",
    "Al principio de main.py añade from operaciones import convertir, calcular. Retira las definiciones originales. Conserva las llamadas de las opciones 2 y 3.",
    "Guarda ambos archivos y abre una terminal en la carpeta del proyecto. Prueba primero la importación sola y después la llamada."
  ],"def convertir(celsius: float) -> float:\n    ...\n\ndef calcular(a: int, b: int) -> list[int | float] | None:\n    ...",
  ['python -c "import operaciones"','python -c "from operaciones import convertir; print(convertir(25))"'],"El primer comando devuelve el control sin texto. Solo el segundo muestra 77.0.",
  "Si aparece Nombre, busca una lectura o una llamada a main en operaciones.py. Si aparece NameError, revisa los nombres importados.",4],
  ["Una sola regla para aceptar repartos",[
    "En menu.py coloca mostrar_menu y saludar. Anota los parámetros y retornos de ambas y añade sus docstrings. En main.py reemplaza las definiciones por from menu import mostrar_menu, saludar al principio.",
    "En validaciones.py define cantidades_validas(a, b) con su docstring. Devuelve True solo si a es mayor o igual a cero y b es positivo.",
    "En operaciones.py importa cantidades_validas desde validaciones. En calcular reemplaza la condición de rechazo por if not cantidades_validas(a, b): y conserva return None dentro de esa rama.",
    'En main.py deja arriba las importaciones. Debajo añade if __name__ == "__main__": y desplaza cuatro espacios todo el programa restante, desde el perfil hasta el resumen. En el editor puedes seleccionar esas líneas y pulsar Tab una vez.',
    "Guarda los cuatro archivos. Verifica que importar main no pida datos. Después ejecuta main.py y prueba Luz → 2 → 8 → 0 → 2 → 0 → 4 → 5."
  ],'def mostrar_menu(opciones: list[str]) -> None:\n    ...\n\ndef saludar(nombre: str) -> str:\n    ...\n\ndef cantidades_validas(a: int, b: int) -> bool:\n    ...',
  ['python -c "import main, operaciones, menu, validaciones"',"python main.py"],"La importación es silenciosa. Al ejecutar, el primer reparto se rechaza y solo el segundo se registra.",
  "Si la aplicación arranca al importar, busca la primera llamada fuera de la condición. Si rechaza cero piezas, revisa el signo de la primera comparación.",5],
  ["Seis comprobaciones sin teclado",[
    "En pruebas.py importa convertir y calcular desde operaciones, cantidades_validas desde validaciones y saludar desde menu. Usa los nombres originales.",
    "Escribe un assert por caso al margen izquierdo, fuera de funciones. Llama a cada función dentro del assert con los argumentos literales de la tabla y compara el resultado. Para la cantidad de grupos usa la posición 4 de la lista.",
    "Al final imprime exactamente Pruebas correctas. con el punto. Ejecuta el archivo y comprueba que no se abra el menú.",
    "Para comprobar que tus pruebas detectan errores, cambia temporalmente el resultado esperado de 77 a 78. Observa el AssertionError y restaura 77 antes de comprobar el reto."
  ],'convertir(25)              → 77\nconvertir(-40)             → -40\ncalcular(8, 0)             → None\ncalcular(0, 4)[4]          → 0\ncantidades_validas(-1, 2)  → False\nsaludar("Ana")             → "Hola, Ana."',
  ["python pruebas.py"],"Pruebas correctas.",
  "Usa == al comparar resultados e is None para el rechazo. Una impresión al principio del archivo no demuestra que se ejecutaron todas las pruebas.",7],
  ["Demuestra que cada pieza funciona por separado",[
    "Usa los mismos cinco archivos aprobados en 11.3. Predice qué comando se ejecuta sin mostrar nada, cuál comprueba las funciones y cuál pide el nombre.",
    "Ejecuta los tres comandos. En el último prueba Eva → x → 3 → 2,5 → 2 → 8 → 0 → 3 → -2.5 → 2 → Solo Enter → 5. La primera temperatura lleva coma a propósito.",
    "Compara el cierre con la referencia. Repite una salida inmediata para comprobar que el historial empieza vacío en una nueva ejecución.",
    "Ejecuta la misión. Si modificas cualquier archivo del proyecto vuelve a aprobar 11.3. Las pruebas automáticas se ejecutan sobre una copia temporal."
  ],"main.py → menu.py\nmain.py → operaciones.py → validaciones.py\npruebas.py → operaciones.py, menu.py, validaciones.py",
  ['python -c "import operaciones, menu, validaciones, main"',"python pruebas.py","python main.py"],
  "Primero silencio, después Pruebas correctas. y por último el menú. Eva termina con una sola acción, Convertir temperatura.",
  "Si las pruebas aisladas pasan y la sesión falla, compara las importaciones, las llamadas y el historial con el programa de la unidad 10.",8]
];

export function archivosGuardados(nombres,etiqueta=nombre=>nombre+".py"){
  const zona=el("div",{"aria-live":"polite"});
  const botones=nombres.map((nombre,i)=>el("button",{type:"button","aria-pressed":String(i===0),onclick:async()=>{
    botones.forEach((b,j)=>b.setAttribute("aria-pressed",String(i===j)));
    render(nombre);
    try{await leerPuente();}catch{zona.querySelector("#pf-archivo").textContent="Conecta tu servidor para ver el archivo.";}
  }},etiqueta(nombre)));
  function render(nombre){
    poner(zona,el("p",{class:"codigo-titulo"},"Archivo guardado · "+etiqueta(nombre)),
      el("div",{id:"pf-archivo","data-archivo":nombre,"data-reto":nombre},"Leyendo archivo…"));
  }
  render(nombres[0]);
  return el("div",null,el("div",{class:"u-tools"},botones),zona);
}

function proyecto(k){
  const [titulo,pasos,referencia,comandos,esperado,pista,tema]=tareas[k-1];
  const final=k===4,archivos=archivosCalidad(k);
  const detalle=abrir("Comparar con una solución por archivo",Object.entries(archivos).map(([nombre,texto])=>abrir(nombre+".py",codigo(texto))));
  detalle.hidden=true;
  detalle.dataset.solucion="";
  return [bloque("turno",final?"Misión final":"Reto 11."+k,titulo,
    final?el("a",{href:conectar+"/3"},"← Revisar el reto 11.3"):null,
    el("ol",{class:"arranque-pasos"},pasos.map(t=>el("li",null,rico(t)))),
    p(["","Firmas de operaciones.py. Sustituye los puntos por la documentación y el cuerpo de cada función.","Firmas para menu.py y validaciones.py. Sustituye los puntos por tu código.","Casos y resultados esperados. Las flechas indican el valor que debes comprobar.","Dependencias del proyecto. Cada flecha significa que el archivo utiliza al siguiente."][k]),
    k<3?codigo(referencia):salida(referencia),abrir("Consultar mis archivos guardados",archivosGuardados(Object.keys(archivos)))),
    bloque("ejemplo","Terminal 2","Comprueba el comportamiento",comandos.map(c=>comando(c)),abrir("Comparar el resultado",p(esperado)),
      abrir("Revisar las siete sesiones de la unidad 10",casosValidacion(4).map(d=>abrir(d.flat().map(v=>v===""?"Solo Enter":String(v)).join(" → "),salida(pantallaValidacion(d,true,false)))))),
    bloque("aplicacion","Comprobación automática","Comprueba tu proyecto",
      comando("python comprobar.py "+(final?"11":"11."+k)),
      final?el("div",{id:"u-informe","aria-live":"polite"},"Consultando el servidor…"):
      el("div",{class:"v-res","data-prueba":claves[k-1],"aria-live":"polite"},"Consultando el servidor…"),
      abrir("Pista",p(pista),el("a",{href:micro(tema)},"Repasar el concepto →")),
      final?null:[p("La solución aparece después del primer intento."),detalle])];
}

const examen=[
  [1,'def aviso():\n    """Inicio."""\n    print("A")\nprint(aviso.__doc__)',"¿Qué aparece?",["A","Inicio.","Los dos textos"],1,"Se lee la documentación sin llamar a la función."],
  [2,'def doble(n: int) -> int:\n    return n * 2\nprint(doble("4"))',"¿Qué muestra Python?",["44","8","TypeError"],0,"La anotación no transforma una cadena."],
  [4,'from math import sqrt as raiz\nprint(raiz(49))',"¿Qué se imprime?",["49","NameError","7.0"],2,"El alias conserva la función."],
  [5,'# archivo menu.py\nprint("A")\nif __name__ == "__main__":\n    print("B")',"¿Qué aparece al hacer import menu por primera vez?",["A y B","A","Nada"],1,"El primer print está fuera de la condición."],
  [8,'def doble(n):\n    return 6\nassert doble(3) == 6',"¿Qué prueba descubre el defecto?",["assert doble(0) == 0","assert doble(3) == 6","assert doble(3) > 0"],0,"La función siempre devuelve seis."]
];
const glosario=[
  ["Módulo","Archivo de Python que puedes importar por su nombre."],["Importación","Carga un módulo y permite usar sus nombres."],
  ["Alias","Nombre local elegido mediante as."],["Anotación","Indicación del tipo esperado."],
  ["Docstring","Primera cadena del cuerpo que documenta una función."],["Dependencia","Herramienta que una parte del programa necesita de otra."],
  ["__name__","Nombre que Python asigna al módulo."],["__main__","Nombre especial del programa de entrada."],
  ["Efecto secundario","Acción observable como imprimir o pedir datos."],["assert","Comprueba una condición durante una prueba."],
  ["Prueba unitaria","Verifica una operación aislada."],["Prueba de integración","Comprueba que las partes colaboren."]
];
function extra(){
  const sol=abrir("Comparar con una solución",codigo('def mitad(n: int) -> float | None:\n    """Devuelve la mitad o None para negativos."""\n    if n < 0:\n        return None\n    return n / 2\nassert mitad(8) == 4\nassert mitad(0) == 0\nassert mitad(-2) is None\nprint("Listo")'));
  sol.hidden=true;
  sol.dataset.solucion="";
  return bloque("turno","Transferencia","Una herramienta lista para probar",
    p("En labs/extra11.py define mitad(n) con anotaciones y una docstring. Devuelve n / 2 para enteros no negativos y None para negativos. Escribe tres assert para 8, 0 y -2. Imprime Listo al terminar."),
    vistaArchivo("extra11"),salida("Listo"),comando("python labs/extra11.py"),comando("python comprobar.py lab extra11"),
    el("div",{class:"v-res","data-lab":"extra11","aria-live":"polite"}),sol);
}
function contenido(g,k){
  if(g===0){
    if(!k)return mapa(lecciones,micro,"Tu terminal ya sabe recuperarse de errores. Ahora vas a separar sus herramientas para poder usarlas, explicarlas y probarlas sin abrir el menú.","Visor de módulos");
    if(k===9)return visor();
    if(k===10)return bloque("teoria","Resumen","Calidad y módulos",listaDefiniciones(glosario.map(([termino,texto])=>({termino,texto}))),el("a",{href:conectar},"Continuar con el proyecto →"));
    return clase(k,lecciones);
  }
  if(g===1){
    if(!k)return inicio();
    if(k<=4)return proyecto(k);
    return k===13?extra():practica(k-4,lecciones,"11");
  }
  if(!k)return [p("Distingue qué ocurre al definir una función, importarla y llamarla."),
    prediccion("pf11-inicio",{pregunta:"¿Qué ocurre al importar este archivo por primera vez?",codigo:'def iniciar():\n    print("Menú")\nprint("Inicio")',opciones:["Menú","Inicio","Nada"],correcta:1,explicacion:"La definición no llama a iniciar. El print exterior sí se ejecuta."},{etiqueta:"Diagnóstico"}),
    el("a",{href:raiz+"repaso/10"},"Ir a la evaluación final →")];
  if(k===9)return [p("Predice la salida de cada ejemplo antes de comprobarla."),
    ...[1,2,4,8].map(n=>bloque("ejemplo","Predicción · "+n,lecciones[n-1].titulo,
      lecciones[n-1].cambios.map(([t,c,s,d])=>[p(t),codigo(c),abrir("Comprobar",salida(s),p(d))])))];
  if(k===10)return [evaluacion(examen,lecciones,micro,"final-11-"),preguntaAbierta("pf11-cierre",{
    pregunta:"¿Cómo demostrarías que otra aplicación puede usar convertir sin iniciar tu terminal?",
    puntos:["Importaría operaciones en un proceso nuevo y comprobaría el silencio.","Llamaría a convertir con dos temperaturas conocidas.","Ejecutaría el menú por separado para comprobar que la opción 3 sigue funcionando."]})];
  return repaso(k,lecciones,"11",micro);
}
export const calidad={lecciones,retos,claves,micro,conectar,contenido,objetivos,mision};
