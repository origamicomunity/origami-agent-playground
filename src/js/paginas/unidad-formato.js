import { pedido, recordar, ayuda, cierre, baseAnterior, recuperar } from "./piloto-foundations.js";
import { el, poner, rico } from "../dom.js";
import { bloqueCodigo, comando } from "../codigo.js";
import { bloque, prediccion, listaDefiniciones } from "../piezas.js";
import { panelConexion } from "../puente.js";
import { lecciones } from "../texto.js";
import { clase, mapa, practica, repaso, vistaArchivo, evaluacion } from "./estudio.js";

const p = t => el("p", null, rico(t));
const codigo = t => bloqueCodigo(t.split("\n"));
const salida = t => el("pre",{class:"u-terminal",tabindex:0},t);
const abrir = (t,...h) => el("details",{class:"revelar"},el("summary",null,t),h);
const raiz = "#/foundations/02/";
const conectar = raiz+"practica";
const micro = n => raiz+"teoria/"+n;
const retos = ["Barras por repetición","Título centrado","Un marco de 44 columnas"];
const claves = ["2.1","2.2","2"];
const titulo = "PYTHON COMMAND CENTER";
const saludo = "Bienvenido a tu centro de comandos.";
export const pantalla = (ancho,centrar=true) => {
  const margen = Math.floor((ancho-titulo.length)/2);
  const barra = "=".repeat(ancho);
  return [barra,centrar?(" ".repeat(margen)+titulo).padEnd(ancho):titulo,barra,"",saludo].join("\n");
};

function visor(){
  const ancho=el("input",{type:"range",min:18,max:52,value:36,"aria-label":"Ancho del marco"});
  const signo=el("select",{"aria-label":"Signo de las barras"},["=","-","*"].map(t=>el("option",null,t)));
  const medidas=el("div",{class:"v-res","aria-live":"polite"});
  const vista=salida("");
  const ejemplo=el("div");
  function pintar(){
    const n=Number(ancho.value), libres=Math.max(0,n-titulo.length), izq=Math.floor(libres/2);
    const barra=signo.value.repeat(n);
    poner(ejemplo,codigo('print("'+signo.value+'" * '+n+')\nprint("'+titulo+'".center('+n+'))\nprint("'+signo.value+'" * '+n+')'));
    vista.textContent=[barra,"·".repeat(izq)+titulo+"·".repeat(libres-izq),barra].join("\n");
    poner(medidas,el("strong",null,"Ancho elegido · "+n),p(n<21?"El título ocupa 21 posiciones y sobresale. center conserva el texto completo.":"21 de texto + "+izq+" a la izquierda + "+(libres-izq)+" a la derecha = "+n+"."));
  }
  ancho.oninput=signo.onchange=pintar;
  pintar();
  return bloque("ejemplo","Visor de formato","¿Dónde queda el espacio que sobra?",
    p("Mueve el control de 36 a 37 y después a 44. Prueba también un ancho menor que 21. Cada punto medio representa un espacio que normalmente sería invisible."),
    el("div",{class:"u-tools"},el("label",null,"Ancho ",ancho),el("label",null,"Signo ",signo)),medidas,ejemplo,vista,
    p("La simulación solo cambia esta vista. Tu archivo permanece intacto."));
}

function inicio(){
  return [bloque("aplicacion","Antes de editar","Recupera tu pantalla de la unidad 01",
    p("Abre el repositorio en el que construiste la bienvenida. Ejecuta el mismo `main.py` en la segunda terminal y compara el resultado con tu entrega."),
    comando("python main.py"),baseAnterior(),recuperar(),
    el("div",{class:"u-tools"},el("a",{class:"chip-python",href:conectar+"/1"},"Abrir el reto 2.1 →"),
    el("a",{href:"#/foundations/01/practica/4"},"Volver a la entrega 01 →"))),
    abrir("Conectar o cambiar de servidor",panelConexion(2)),
    abrir("Laboratorios opcionales",p("Practica las ocho técnicas por separado sin modificar tu pantalla."),
      el("a",{href:conectar+"/5"},"Ir al primer laboratorio →"))];
}

export const tareas=[
  ["Cambia el código, conserva la pantalla","Tu bienvenida de cinco líneas.","Genera las dos barras repitiendo un solo signo, sin contarlos a mano.","Las cinco líneas exactas de la unidad 01, incluidos el signo y los espacios del título.",
    "Localiza la primera y la tercera llamada a print. El operador * permite repetir un texto.",'print("+" * 3)','print("=" * 36)',3],
  ["Centra el título","Dos barras generadas de 36 signos.","Centra el nombre de la terminal en 36 posiciones sin escribir márgenes a mano.","Las dos barras, la separación y el saludo.",
    "Aplica el método al texto antes de cerrar el paréntesis de print.",'print("SOL".center(9))','print("PYTHON COMMAND CENTER".center(36))',6],
  ["Adapta el marco a 44 columnas","El título centrado entre dos barras.","El equipo necesita una pantalla de 44 columnas. Ajusta las medidas y quita las pruebas temporales.","El título centrado, la cuarta línea vacía y el saludo.",
    "El ancho aparece en tres lugares. Revisa también la medida que usa el título.",'print(len("SOL".center(9)))','print("=" * 44)\nprint("PYTHON COMMAND CENTER".center(44))\nprint("=" * 44)',8]
];

function proyecto(k){
  const [titulo,base,tarea,conserva,pista,ejemplo,sol,tema]=tareas[k-1], id="2."+k;
  return [bloque("turno","Reto "+id+" · "+(k===1?"Mantenimiento":"Formato"),titulo,
    pedido(base,tarea,conserva),
    k===1?recuperar():abrir("Ver una salida de ejemplo",salida(pantalla(k===3?44:36))),
    abrir("Consultar mi archivo guardado",vistaArchivo("main"))),
    bloque("aplicacion","Terminal 2 · Tu repositorio",k===1?"Compara con tu versión 01":"Ejecuta y comprueba",
      comando("python main.py"),comando("python comprobar.py "+id),
      el("div",{class:"v-res","data-prueba":claves[k-1],"aria-live":"polite"},"Consultando el servidor…"),
      k===1?el("div",{"data-piloto":"comparar"}):null,
      ayuda(id,"pista","Necesito una pista",p(pista),el("a",{href:micro(tema)},"Repasar el concepto →")),
      ayuda(id,"ejemplo","Ver un ejemplo más corto",codigo(ejemplo)),
      ayuda(id,"solución","Comparar con una solución",codigo(sol),
        p(k===1?"Repite el signo que elegiste en la unidad 01. Usa la misma expresión arriba y abajo.":"Conserva las demás líneas.")))];
}
function extra(){
  const sol=abrir("Comparar después de intentar",codigo('print("+" * 10)\nprint("LAB".center(10, "."))\nprint("+" * 10)'));
  sol.hidden=true;
  sol.dataset.solucion="";
  return bloque("turno","Transferencia","Crea una credencial",
    p("En labs/extra02.py usa tres llamadas a print. Repite + para las dos barras y centra LAB con puntos. Cada línea debe medir diez."),
    vistaArchivo("extra02"),salida("++++++++++\n...LAB....\n++++++++++"),comando("python labs/extra02.py"),comando("python comprobar.py lab extra02"),
    el("div",{class:"v-res","data-lab":"extra02","aria-live":"polite"}),sol);
}
const examen=[
  [2,'print(len(" A B "))',"¿Cuánto mide la cadena?",["2","3","5"],2,"Dos letras y tres espacios."],
  [3,'print("=-" * 3)',"¿Cuántas posiciones ocupa la barra?",["6","3","2"],0,"Cada copia aporta dos signos."],
  [4,'print("A" + "B" * 3)',"¿Qué texto se forma?",["ABABAB","ABBB","AAAB"],1,"Solo se repite B."],
  [6,'print("MENU".center(3,"."))',"¿Qué se muestra?",["MEN","Error","MENU"],2,"El ancho mínimo no recorta."],
  [7,'print(len(" GO ".strip().center(9)))',"¿Qué longitud tiene el resultado?",["2","9","4"],1,"Se limpia antes de centrar."]];


function contenido(g,k){
  if(g===0){
    if(!k)return [recordar(2),mapa(lecciones,micro,"Explora cómo medir, repetir y centrar texto. El proyecto continúa en Práctica. Las predicciones y la evaluación están en Preguntas de repaso.","Visor de formato")];
    if(k===9)return visor();
    if(k===10)return bloque("teoria","Resumen","Texto y formato",listaDefiniciones([
      ["Cadena","Secuencia de caracteres que puede incluir espacios."],["len","Devuelve la cantidad de elementos."],["Repetición","Texto por entero produce copias seguidas."],["Concatenación","Unión de cadenas con +."],["Método","Operación que se llama sobre un valor."],["strip()","Quita blancos de los extremos."],["center()","Distribuye el relleno hasta alcanzar un ancho mínimo."],["Invariante","Condición que debe mantenerse tras un cambio."]].map(([termino,texto])=>({termino,texto}))),
      el("a",{href:conectar},"Continuar con el proyecto →"));
    return clase(k,lecciones);
  }
  if(g===1){
    if(!k)return inicio();
    if(k<=3)return proyecto(k);
    if(k===4)return [bloque("turno","Entrega 02","Comprueba el marco completo",p("Revisa el marco de 44 columnas, la línea vacía y el saludo. Si ya aprobaste 2.3, puedes revisar la entrega sin repetir el envío."),
      comando("python main.py"),comando("python comprobar.py 2"),el("div",{"data-piloto":"entrega","data-entrega":"2"})),
      el("section",{class:"bloque",id:"u-informe","aria-live":"polite"},"Consultando la terminal…")];
    return k===13?extra():practica(k-4,lecciones,"02");
  }
  if(!k)return [p("Tus respuestas se guardan en este navegador. Empieza con este diagnóstico y sigue por tema."),
    prediccion("pf02-inicio",{pregunta:"¿Qué resultado produce el operador * aquí?",codigo:'print("2" * 3)',opciones:["6","222","23"],correcta:1,explicacion:"La cadena contiene un dígito. Se repite tres veces."},{etiqueta:"Diagnóstico"}),
    el("a",{href:raiz+"repaso/10"},"Ir a la evaluación final →")];
  if(k===9)return [p("Anticipa las dos líneas de cada ejemplo. Después abre la explicación."),
    ...[3,6,7,8].map(n=>bloque("ejemplo","Predicción · "+n,lecciones[n-1].titulo,
      codigo(lecciones[n-1].cambios.map(c=>c[1]).join("\n")),abrir("Comprobar",lecciones[n-1].cambios.map(c=>[salida(c[2]),p(c[3])]))))];
  if(k===10)return [evaluacion(examen,lecciones,micro,"final-02-"),cierre(2)];
  return repaso(k,lecciones,"02",micro);
}

export const formato={lecciones,retos,claves,micro,conectar,contenido};
