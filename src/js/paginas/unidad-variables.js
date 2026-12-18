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
const retos = ["Un solo ancho","Nombre y versión","Actualiza la cabecera"];
const claves = ["3.1","3.2","3"];
const pantalla = k => {
  const ancho=k===3?48:44;
  const titulo="PYTHON COMMAND CENTER"+(k===3?" v1.1":k===2?" v1.0":"");
  const barra="=".repeat(ancho);
  return [barra,(" ".repeat(Math.floor((ancho-titulo.length)/2))+titulo).padEnd(ancho),barra,"","Bienvenido a tu centro de comandos."].join("\n");
};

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
  return [bloque("aplicacion","Antes de editar","Retoma tu marco de 44 columnas",
    p("Abre la carpeta origami-python-foundations que usaste en la unidad 02. Si el servidor está conectado, usa tu segunda terminal. Conserva main.py y sus marcas TODO."),
    comando("python main.py"),salida(pantalla(1)),
    p("Puedes conservar los signos =, - o *. Si todavía estás en la pantalla inicial del curso, termina la unidad 02 antes de cambiar la cabecera."),
    el("a",{href:"#/foundations/02/practica/4"},"Volver a la entrega 02 →"),
    p("Guarda una copia si quieres comparar ambas versiones. Añadirás las asignaciones antes de la primera barra. Deja intactos print() y el saludo de la zona 1.3."),
    el("a",{class:"chip-python",href:conectar+"/1"},"Abrir el reto 3.1 →")),
    abrir("Conectar o cambiar de servidor",panelConexion(3)),
    bloque("teoria","Práctica independiente","Ocho laboratorios",
      p("Si prefieres ensayar primero, trabaja con los archivos de labs. Tus pruebas no cambiarán main.py."),
      el("a",{href:conectar+"/5"},"Ir al primer laboratorio →"))];
}
const tareas=[
  ["Configura el ancho","Antes del primer print define ancho con el entero 44. Sustituye los tres números de las dos barras y del centrado por ancho. Conserva las cinco llamadas a print y el título sin versión.","La salida debe ser idéntica a la anterior. Si ves el texto ancho revisa las comillas.",'ancho = 44\nprint("=" * ancho)\nprint("PYTHON COMMAND CENTER".center(ancho))\nprint("=" * ancho)',1],
  ["Construye el título","Conserva ancho. Al principio del archivo define nombre con el texto PYTHON COMMAND CENTER y version con el texto 1.0. En una nueva variable titulo une con + el nombre, un espacio seguido de la letra v y la versión. En el segundo print centra titulo usando ancho.","Define nombre y version antes de crear titulo. El punto de 1.0 es parte de una etiqueta de texto.",'nombre = "PYTHON COMMAND CENTER"\nversion = "1.0"\nancho = 44\ntitulo = nombre + " v" + version\nprint("=" * ancho)\nprint(titulo.center(ancho))\nprint("=" * ancho)',7],
  ["Cambia solo dos datos","En la asignación inicial de version cambia 1.0 por 1.1 y ejecuta el archivo. Comprueba que solo cambia el título. Ahora cambia ancho de 44 a 48 y ejecuta de nuevo. Conserva las expresiones y las cinco llamadas a print.","Si aparece 1.0, revisa cuándo construyes titulo. Si una barra conserva 44, busca un número fijo en esa llamada.",'version = "1.1"\nancho = 48',8]
];
function proyecto(k){
  const [titulo,tarea,pista,sol,tema]=tareas[k-1];
  const detalle=abrir("Comparar con una solución",codigo(sol),p(k===3?"Estas son las dos asignaciones que cambian. Conserva el resto de tu archivo.":"Este fragmento sustituye la cabecera. Conserva las marcas, la línea vacía y el saludo."));
  detalle.hidden=true;
  detalle.dataset.solucion="";
  return [bloque("turno","Reto 3."+k+" · main.py",titulo,p(tarea),
    vistaArchivo("main","1.2,1.1"),p("Las zonas azules son las de la cabecera original. Escribe las asignaciones al principio del archivo, antes de esas zonas. Guarda los cambios.")),
    bloque("ejemplo","Objetivo","Salida esperada",salida(pantalla(k))),
    bloque("aplicacion","Terminal 2","Ejecuta y comprueba",comando("python main.py"),comando("python comprobar.py 3."+k),
      el("div",{class:"v-res","data-prueba":claves[k-1],"aria-live":"polite"},"Consultando el servidor…"),
      abrir("Pista",p(pista),el("a",{href:micro(tema)},"Repasar el concepto →")),p("La solución aparece después del primer intento."),detalle)];
}
function extra(){
  const sol=abrir("Comparar después de intentar",codigo('sala = "Norte"\nanterior = sala\nsala = "Sur"\nprint(anterior, "->", sala)'));
  sol.hidden=true;
  sol.dataset.solucion="";
  return bloque("turno","Transferencia","Anuncia un cambio de sala",
    p("En labs/extra03.py guarda Norte en sala. Guarda ese valor en anterior antes de cambiar sala a Sur. Muestra las dos variables con una flecha en una sola llamada."),
    vistaArchivo("extra03"),salida("Norte -> Sur"),comando("python labs/extra03.py"),comando("python comprobar.py lab extra03"),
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
    if(k<=3)return proyecto(k);
    if(k===4)return [bloque("turno","Entrega 03","Comprueba el marco completo",p("Ejecuta main.py y comprueba el resultado final de 48 columnas y versión 1.1. Esta prueba vuelve a evaluar las tres técnicas juntas."),
      comando("python main.py"),comando("python comprobar.py 3"),salida(pantalla(3))),
      el("section",{class:"bloque",id:"u-informe","aria-live":"polite"},"Consultando la terminal…")];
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

export const variables={lecciones,retos,claves,micro,conectar,contenido};
