import { el, poner, rico } from "../dom.js";
import { bloqueCodigo, comando } from "../codigo.js";
import { bloque, prediccion, preguntaAbierta, listaDefiniciones } from "../piezas.js";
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
const pantalla = (ancho,centrar=true) => {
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
    p("Abre la misma carpeta origami-python-foundations. Conserva main.py y sus marcas TODO. Si ya estás conectado, usa la segunda terminal para ver tu pantalla."),
    comando("python main.py"),salida(pantalla(36,false)),
    p("El título puede tener márgenes y las barras pueden usar =, - o *. Si todavía no completaste la pantalla, termina la primera entrega antes de editarla."),
    el("a",{href:"#/foundations/01/practica/4"},"Volver a la entrega 01 →"),
    p("Guarda una copia de tu primera versión si quieres compararlas. Si ya empezaste la unidad 02, continúa desde el último reto en el que trabajaste."),
    el("a",{class:"chip-python",href:conectar+"/1"},"Abrir el reto 2.1 →")),
    abrir("Conectar o cambiar de servidor",panelConexion(2)),
    bloque("teoria","Laboratorios","Practica cada técnica por separado",p("Los ocho laboratorios usan archivos en labs y no cambian main.py. Puedes hacerlos antes o después de los tres retos."),
      el("a",{href:conectar+"/5"},"Ir al primer laboratorio →"))];
}
const tareas=[
  ["1.2A y 1.2B","Reemplaza cada barra escrita a mano por una llamada a print con un signo repetido 36 veces. Usa el mismo signo en ambas barras. Deja el título y el saludo donde están.","La salida puede verse idéntica. Lo importante es cómo construyes la barra.",'print("=" * 36)',3],
  ["1.1","Edita el segundo print. Quita los márgenes escritos a mano y centra PYTHON COMMAND CENTER en 36 posiciones. Usa espacios de relleno y conserva ambas barras.","Aplica el método al texto, antes de cerrar el paréntesis de print.",'print("PYTHON COMMAND CENTER".center(36))',6],
  ["1.2A, 1.1 y 1.2B","Cambia de 36 a 44 los dos multiplicadores y el ancho del título. Conserva la línea vacía y el saludo de 1.3. Elimina las mediciones temporales.","Busca las tres apariciones del ancho. Un título de 21 caracteres deja 23 espacios.",'print("=" * 44)\nprint("PYTHON COMMAND CENTER".center(44))\nprint("=" * 44)',8]
];
function proyecto(k){
  const [zonas,tarea,pista,sol,tema]=tareas[k-1];
  const detalle=abrir("Comparar con una solución",codigo(sol),p(k===1?"La misma expresión va arriba y abajo del título.":"Conserva el resto del archivo."));
  detalle.hidden=true;
  detalle.dataset.solucion="";
  return [bloque("turno","Reto 2."+k+" · main.py","Edita las zonas "+zonas,p(tarea),
    vistaArchivo("main",["1.2","1.1","1.2,1.1"][k-1]),p("Las zonas azules corresponden a las marcas originales de la unidad 01. Guarda en tu editor.")),
    bloque("ejemplo","Objetivo","Salida esperada",salida(pantalla(k===3?44:36,k!==1)),p("Ejemplo con =. También se aceptan - y *.")),
    bloque("aplicacion","Terminal 2","Ejecuta y comprueba",comando("python main.py"),comando("python comprobar.py 2."+k),
      el("div",{class:"v-res","data-prueba":claves[k-1],"aria-live":"polite"},"Consultando el servidor…"),
      abrir("Pista",p(pista),el("a",{href:micro(tema)},"Repasar el concepto →")),p("La solución aparece después de tu primer intento."),detalle)];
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
    if(!k)return mapa(lecciones,micro,"Explora cómo medir, repetir y centrar texto. El proyecto continúa en Práctica. Las predicciones y la evaluación están en Preguntas de repaso.","Visor de formato");
    if(k===9)return visor();
    if(k===10)return bloque("teoria","Resumen","Texto y formato",listaDefiniciones([
      ["Cadena","Secuencia de caracteres que puede incluir espacios."],["len","Devuelve la cantidad de elementos."],["Repetición","Texto por entero produce copias seguidas."],["Concatenación","Unión de cadenas con +."],["Método","Operación que se llama sobre un valor."],["strip()","Quita blancos de los extremos."],["center()","Distribuye el relleno hasta alcanzar un ancho mínimo."],["Invariante","Condición que debe mantenerse tras un cambio."]].map(([termino,texto])=>({termino,texto}))),
      el("a",{href:conectar},"Continuar con el proyecto →"));
    return clase(k,lecciones);
  }
  if(g===1){
    if(!k)return inicio();
    if(k<=3)return proyecto(k);
    if(k===4)return [bloque("turno","Entrega 02","Comprueba el marco completo",p("Ejecuta main.py y comprueba el resultado final de 44 columnas. Esta prueba vuelve a evaluar las tres técnicas juntas."),
      comando("python main.py"),comando("python comprobar.py 2"),salida(pantalla(44))),
      el("section",{class:"bloque",id:"u-informe","aria-live":"polite"},"Consultando la terminal…")];
    return k===13?extra():practica(k-4,lecciones,"02");
  }
  if(!k)return [p("Tus respuestas se guardan en este navegador. Empieza con este diagnóstico y sigue por tema."),
    prediccion("pf02-inicio",{pregunta:"¿Qué resultado produce el operador * aquí?",codigo:'print("2" * 3)',opciones:["6","222","23"],correcta:1,explicacion:"La cadena contiene un dígito. Se repite tres veces."},{etiqueta:"Diagnóstico"}),
    el("a",{href:raiz+"repaso/10"},"Ir a la evaluación final →")];
  if(k===9)return [p("Anticipa las dos líneas de cada ejemplo. Después abre la explicación."),
    ...[3,6,7,8].map(n=>bloque("ejemplo","Predicción · "+n,lecciones[n-1].titulo,
      codigo(lecciones[n-1].cambios.map(c=>c[1]).join("\n")),abrir("Comprobar",lecciones[n-1].cambios.map(c=>[salida(c[2]),p(c[3])]))))];
  if(k===10)return [evaluacion(examen,lecciones,micro,"final-02-"),preguntaAbierta("pf02-cierre",{pregunta:"¿Qué tendrías que editar si mañana te pidieran un marco de 48 columnas?",puntos:["Cambiar dos repeticiones y un centrado.","Comprobar que las tres medidas coinciden.","En la unidad 03 guardarás el ancho en una variable."]})];
  return repaso(k,lecciones,"02",micro);
}

export const formato={lecciones,retos,claves,micro,conectar,contenido};
