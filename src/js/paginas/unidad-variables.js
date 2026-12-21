import { configuracion, pantalla, ejemplo } from "../arranque.js";
import { el, poner, rico } from "../dom.js";
import { bloqueCodigo, comando } from "../codigo.js";
import { bloque, prediccion, preguntaAbierta, listaDefiniciones } from "../piezas.js";
import { panelConexion } from "../puente.js";
import { lecciones } from "../variables.js";
import { clase, mapa, practica, repaso, vistaArchivo, evaluacion } from "./estudio.js";

const p = t => el("p", null, rico(t));
const codigo = t => bloqueCodigo(t.split("\n"));
const salida = t => el("pre",{class:"u-terminal",tabindex:0},t);
const abrir = (t,...h) => el("details",{class:"revelar"},el("summary",null,t),h);
const raiz = "#/foundations/03/";
const conectar = raiz+"practica";
const micro = n => raiz+"teoria/"+n;
const retos = ["Configura tu aplicación","Simula el arranque","Personaliza el saludo"];
const claves = ["3.1","3.2","3.3"];

function visor(){
  const instrucciones=['nombre = "LAB"','version = "1.0"','titulo = nombre + " v" + version',
    'version = "1.1"','print(titulo)','titulo = nombre + " v" + version','print(titulo)'];
  const explicaciones=[
    "Antes de ejecutar el archivo todavía no hay valores asignados.",
    "nombre queda asociado con LAB.",
    "version contiene la etiqueta de texto 1.0.",
    "Se combinan los dos valores actuales. El resultado se guarda en titulo.",
    "Solo cambia version. titulo conserva el texto ya calculado.",
    "Se imprime el primer título. Observa que todavía contiene la versión anterior.",
    "Ahora sí se reconstruye titulo con 1.1. La primera línea impresa sigue igual.",
    "La segunda impresión utiliza el título actualizado."
  ];
  let paso=0;
  const panel=el("div"),estado=el("div",{"aria-live":"polite",class:"v-res"});
  const atras=el("button",{type:"button",onclick:()=>mostrar(paso-1)},"← Anterior");
  const sigue=el("button",{type:"button",onclick:()=>mostrar(paso+1)},"Siguiente →");
  function mostrar(n){
    paso=n;
    atras.disabled=!n;
    sigue.disabled=n===instrucciones.length;
    poner(panel,bloqueCodigo(instrucciones,{claseDe:i=>i===n?"u-activa":""}));
    const valores=[n>=1?'"LAB"':null,n>=4?'"1.1"':n>=2?'"1.0"':null,n>=6?'"LAB v1.1"':n>=3?'"LAB v1.0"':null];
    poner(estado,el("strong",null,"Paso "+n+" de 7"),p(explicaciones[n]),
      el("div",{class:"valores-py"},["nombre","version","titulo"].map((t,i)=>
        el("div",{class:[1,2,3,4,6].includes(n)&&[1,2,3,2,0,3][n-1]===i+1?"actual":""},
          el("span",null,t),el("code",null,valores[i]||"Sin definir")))),
      el("p",{class:"codigo-titulo"},"Terminal"),salida(n===7?"LAB v1.0\nLAB v1.1":n>=5?"LAB v1.0":"Sin salida"));
  }
  mostrar(0);
  return bloque("ejemplo","Visor de variables","Sigue el cambio de versión",
    p("Avanza una línea por vez. En el paso 4 compara version con titulo. En el paso 6 observa qué cambia y qué permanece en la terminal."),
    panel,el("div",{class:"u-tools"},atras,sigue,el("button",{type:"button",onclick:()=>mostrar(0)},"Reiniciar visor")),estado);
}

function inicio(){
  return [
    bloque("aplicacion","Proyecto · main.py","Del marco al arranque",
      p("Retoma el marco de 44 columnas de la unidad 02. Vas a mostrar quién usa el programa, simular la carga de tres módulos y preparar una segunda versión para otro equipo."),
      el("ol",{class:"arranque-ruta"},[...retos,"Misión final · Cambia de equipo"].map((t,i)=>
        el("li",null,el("a",{href:conectar+"/"+(i+1)},t+" →")))),
      abrir("Ver el resultado de los tres retos",salida(pantalla(3))),
      abrir("Recuperar el punto de partida",p("Si tu archivo aún es el de la unidad 01, completa el marco antes de empezar."),
        el("a",{href:"#/foundations/02/practica/4"},"Volver a la entrega 02 →"))),
    abrir("Conectar o cambiar de servidor",panelConexion(3)),
    bloque("teoria","Opcional","Ocho laboratorios",
      p("Los archivos de labs te permiten ensayar sin cambiar main.py."),
      el("a",{href:conectar+"/5"},"Ir al primer laboratorio →"))];
}

const tareas = [
  {
    titulo:"Presenta el sistema",
    pasos:[
      "Antes del primer print, asigna los cinco valores de la tabla. Solo ancho es un número entero.",
      'Forma titulo uniendo nombre, " v" y version. Crea barra con el signo = y separador con el signo -. Repite cada signo según ancho.',
      "Actualiza el marco usando barra y titulo.center(ancho). Conserva la línea vacía después del marco y sustituye el saludo por la ficha del sistema. Usa las cuatro variables de texto."
    ],
    pista:'En print("Usuario    :", usuario) la etiqueta lleva comillas y la variable se lee sin ellas. La coma añade un espacio.', tema:2
  },
  {
    titulo:"Simula la carga de tres módulos",
    pasos:[
      'Después de la ficha, define estado como "Iniciando" y modulos como 0. Imprime el bloque inicial con ambas variables.',
      "Muestra las cargas de herramientas, configuración y servicios. Justo después de cada mensaje suma 1 a modulos y guarda el resultado en la misma variable.",
      'Tras la última suma, reasigna "Operativo" a estado. Muestra de nuevo estado y modulos. El contador debe llegar a 3 por las sumas.'
    ],
    pista:"Escribe modulos = modulos + 1 tres veces, una tras cada mensaje. Deja la línea vacía después de la última suma.", tema:6
  },
  {
    titulo:"Dale la bienvenida al usuario",
    pasos:[
      'Debajo de la configuración crea saludo uniendo "Bienvenido, ", usuario y un punto. Revisa que titulo, barra y separador también se calculen a partir de los datos.',
      "Al final del arranque deja una línea vacía. Imprime barra, saludo, el mensaje de cierre y otra vez barra.",
      "Comprueba esta versión con Rene antes de cambiar de equipo. El comprobador guardará una referencia de tus instrucciones para la misión final."
    ],
    pista:"Si cambias usuario después de formar saludo, el saludo conserva el nombre anterior. Define primero los datos.", tema:7
  },
  {
    titulo:"Prepara la terminal de Sofia",
    pasos:[
      "Un segundo equipo usará tu programa en producción. Primero aprueba el reto 3.3 con la configuración original.",
      "Cambia solo los cinco valores iniciales de la tabla. Conserva las fórmulas, los mensajes y todas las llamadas a print.",
      "Ejecuta el archivo. Comprueba que la ficha y el saludo muestran a Sofia, que el marco mide 56 columnas y que los tres módulos siguen cargando."
    ],
    pista:"Si necesitas tocar un print, vuelve a la configuración original, corrige el reto 3.3 y valídalo de nuevo.", tema:8
  }
];

function tablaConfig(final){
  return el("div",{class:"arranque-tabla"},el("table",null,
    el("thead",null,el("tr",null,["Variable","Valor inicial",...(final?["Nuevo valor"]:[])].map(t=>el("th",{scope:"col"},t)))),
    el("tbody",null,configuracion.map(([nombre,a,b])=>el("tr",null,
      el("th",{scope:"row"},el("code",null,nombre)),el("td",null,el("code",null,JSON.stringify(a))),
      final?el("td",null,el("code",null,JSON.stringify(b))):null)))));
}

function proyecto(k){
  const {titulo,pasos,pista,tema}=tareas[k-1];
  const final=k===4;
  const detalle=abrir("Comparar con una solución",codigo(ejemplo(k)));
  detalle.hidden=true;
  detalle.dataset.solucion="";
  return [
    bloque("turno",final?"Misión final · main.py":"Reto 3."+k+" · main.py",titulo,
      final?el("a",{href:conectar+"/3"},"← Revisar el reto 3.3"):null,
      k===1||final?tablaConfig(final):null,
      el("ol",{class:"arranque-pasos"},pasos.map(t=>el("li",null,rico(t)))),
      p("Usa un print por línea y print() para cada línea vacía."),
      abrir("Consultar mi archivo guardado",vistaArchivo("main",k===1?"1.2,1.1,1.3":"1.3"))),
    bloque("ejemplo","Terminal","Salida esperada",salida(pantalla(k))),
    bloque("aplicacion","Terminal 2","Guarda, ejecuta y comprueba",
      comando("python main.py"),comando("python comprobar.py "+(final?"3":"3."+k)),
      final?el("div",{id:"u-informe","aria-live":"polite"},"Consultando el servidor…"):
        el("div",{class:"v-res","data-prueba":claves[k-1],"aria-live":"polite"},"Consultando el servidor…"),
      abrir("Pista",p(pista),el("a",{href:micro(tema)},"Repasar el concepto →")),
      final?null:[p("La solución aparece después del primer intento."),detalle])];
}
const transferenciaWeb={lab:"En labs/extra03.py guarda Norte en sala. Guarda ese valor en anterior antes de cambiar sala a Sur. Muestra las dos variables con una flecha en una sola llamada.",meta:"Norte -> Sur",sol:'sala = "Norte"\nanterior = sala\nsala = "Sur"\nprint(anterior, "->", sala)'};
function practicaWeb(k){
  if(k===13)return transferenciaWeb;
  const {titulo,pasos,pista,tema}=tareas[k-1];
  return {titulo,pasos,pista,tema,tabla:(k===1||k===4)?tablaConfig(k===4):null,meta:pantalla(k),sol:k===4?null:ejemplo(k)};
}
function extra(){
  const sol=abrir("Comparar después de intentar",codigo(transferenciaWeb.sol));
  sol.hidden=true;
  sol.dataset.solucion="";
  return bloque("turno","Transferencia","Anuncia un cambio de sala",
    p(transferenciaWeb.lab),
    vistaArchivo("extra03"),salida(transferenciaWeb.meta),comando("python labs/extra03.py"),comando("python comprobar.py lab extra03"),
    el("div",{class:"v-res","data-lab":"extra03","aria-live":"polite"}),sol);
}
const examen=[
  [1,'ancho = 8\nprint(ancho)',"¿Qué aparece en la terminal?",["ancho","8","ancho = 8"],1,"La asignación prepara el valor y print lo muestra."],
  [2,'nombre = "LAB"\nprint("nombre")',"¿Qué se imprime?",["nombre","LAB","NameError"],0,"Las comillas indican texto literal."],
  [4,'alto = base + 1\nbase = 3',"¿Qué ocurre al ejecutar este archivo?",["alto vale 4","base vale 3","NameError"],2,"base se lee antes de existir."],
  [6,'n = 5\nn = n + 2\nprint(n)',"¿Qué valor tiene n al final?",["5","7","2"],1,"Se suma antes de reasignar."],
  [7,'v = "A"\nt = "v" + v\nv = "B"\nprint(t)',"¿Qué título se ve?",["vA","vB","B"],0,"t conserva el resultado del cálculo anterior."]];

function contenido(g,k){
  if(g===0){
    if(!k)return mapa(lecciones,micro,"Explora cómo asignar, leer y actualizar valores. El proyecto continúa en Práctica. Las predicciones y la evaluación están en Preguntas de repaso.","Visor de variables");
    if(k===9)return visor();
    if(k===10)return bloque("teoria","Resumen","Variables",listaDefiniciones([["Literal","Valor escrito directamente en el código."],["Identificador","Nombre que Python puede reconocer."],["Asignación","Asociar un nombre al resultado de una expresión."],["Reasignación","Asociar un valor nuevo a un nombre existente."],["Expresión","Código que produce un valor."],["Valor derivado","Resultado calculado a partir de otros datos."],["NameError","Python intentó leer un nombre que no encontró."]].map(([termino,texto])=>({termino,texto}))),
      el("a",{href:conectar},"Continuar con el proyecto →"));
    return clase(k,lecciones);
  }
  if(g===1){
    if(!k)return inicio();
    if(k<=4)return proyecto(k);
    return k===13?extra():practica(k-4,lecciones,"03");
  }
  if(!k)return [p("Tus respuestas se guardan en este navegador. Empieza con este diagnóstico y sigue por tema."),
    prediccion("pf03-inicio",{pregunta:"¿Qué cambiarías para ajustar las dos barras?",codigo:'n = 4\nprint("=" * n)\nprint("=" * n)',opciones:["Los dos print","El valor inicial de n","El nombre de print"],correcta:1,explicacion:"Las dos llamadas consultan el mismo nombre."},{etiqueta:"Diagnóstico"}),
    el("a",{href:raiz+"repaso/10"},"Ir a la evaluación final →")];
  if(k===9)return [p("Anticipa la salida de cada ejemplo por separado. Después abre la explicación."),
    ...[3,6,7,8].map(n=>bloque("ejemplo","Predicción · "+n,lecciones[n-1].titulo,
      lecciones[n-1].cambios.map(c=>codigo(c[1])),abrir("Comprobar",lecciones[n-1].cambios.map(c=>[salida(c[2]),p(c[3])]))))];
  if(k===10)return [evaluacion(examen,lecciones,micro,"final-03-"),preguntaAbierta("pf03-cierre",{pregunta:"¿Cómo comprobarías que el título depende de la versión?",puntos:["Cambia solo la asignación de version y vuelve a ejecutar.","Comprueba que cambió la etiqueta sin cambiar las barras.","En la unidad 04 explorarás qué pasa cuando el ancho llega como texto."]})];
  return repaso(k,lecciones,"03",micro);
}

export const variables={practicaWeb,lecciones,retos,claves,micro,conectar,contenido};
