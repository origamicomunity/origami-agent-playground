import { el, poner, rico } from "../dom.js";
import { bloqueCodigo, comando } from "../codigo.js";
import { bloque, prediccion, preguntaAbierta, listaDefiniciones } from "../piezas.js";
import { panelConexion } from "../puente.js";
import { lecciones } from "../operadores.js";
import { ejemploCalculo, panelCalculo, pantalla5, pares } from "../calculadora.js";
import { clase, mapa, practica, repaso, vistaArchivo, evaluacion } from "./estudio.js";

const raiz="#/foundations/05/";
const conectar=raiz+"practica";
const micro=n=>raiz+"teoria/"+n;
const p=t=>el("p",null,rico(t));
const codigo=t=>bloqueCodigo(t.split("\n"));
const salida=t=>el("pre",{class:"u-terminal",tabindex:0},t);
const abrir=(t,...h)=>el("details",{class:"revelar"},el("summary",null,t),h);
const retos=["Calcula con dos valores","Completa las ocho operaciones","Interpreta los resultados"];
const mision="Misión final · Cambia el reparto";
const claves=["5.1","5.2","5.3"];
const objetivos=["Perfil de Sofia","Dos operandos enteros","Cuatro operaciones básicas","Grupos, resto y potencia",
  "Promedio de los dos valores","Comparaciones del informe","Disponibilidad y revisión","Cambio de operandos"];

function visor(){
  const casos=[
    ["Sin agrupar",["8 + 4 / 2","8 + 2.0","10.0"],["Predice qué operación se evalúa primero.","La división se agrupa antes que la suma.","El resultado supera a las dos lecturas. Revisa la agrupación."]],
    ["Promedio",["(8 + 4) / 2","12 / 2","6.0"],["Observa dónde cierran los paréntesis.","Primero se obtiene el total de ambas lecturas.","Al dividir la suma entre dos, el promedio queda entre 4 y 8."]],
    ["Reparto",["4 != 0 and 17 % 4 == 0","True and 17 % 4 == 0","True and 1 == 0","True and False","False"],["¿El reparto será exacto?","El divisor es válido. Hace falta evaluar la derecha.","Cuatro grupos de cuatro dejan una pieza.","Uno es distinto de cero.","No hay reparto exacto."]],
    ["Cero protegido",["0 != 0 and 17 % 0 == 0","False and 17 % 0 == 0","False"],["Observa qué pregunta viene primero.","La primera condición es falsa. Python ya tiene la respuesta.","Se omite 17 % 0 y la consulta termina sin error."]],
    ["Orden invertido",["17 % 0 == 0 and 0 != 0","ZeroDivisionError"],["La comprobación del divisor está al final.","El resto se intenta calcular primero. Python se detiene antes de llegar a la segunda condición."]]
  ];
  let activo=0,paso=0;
  const panel=el("div",{"aria-live":"polite",class:"v-res"});
  const opciones=casos.map(([t],i)=>el("button",{type:"button",onclick:()=>{activo=i;paso=0;pintar();}},t));
  const atras=el("button",{type:"button",onclick:()=>{paso--;pintar();}},"← Anterior");
  const avanzar=el("button",{type:"button",onclick:()=>{paso++;pintar();}},"Siguiente paso →");
  function pintar(){
    const [,lineas,notas]=casos[activo];
    opciones.forEach((b,i)=>{b.disabled=i===activo;b.setAttribute("aria-pressed",String(i===activo));});
    atras.disabled=paso===0;
    avanzar.disabled=paso===lineas.length-1;
    poner(panel,el("strong",null,"Paso "+(paso+1)+" de "+lineas.length),
      bloqueCodigo(lineas.slice(0,paso+1),{claseDe:i=>i===paso+1?"u-activa":""}),p(notas[paso]));
  }
  pintar();
  return bloque("ejemplo","Visor de expresiones","¿Qué se evalúa primero?",
    p("Elige un caso y avanza. Cada fila muestra cómo se simplifica la misma expresión. Compara los dos últimos casos para ver cuándo se omite el resto."),
    el("div",{class:"u-tools"},opciones),panel,el("div",{class:"u-tools"},atras,avanzar,
    el("button",{type:"button",onclick:()=>{paso=0;pintar();}},"Reiniciar visor")));
}

function inicio(){
  return [bloque("aplicacion","Proyecto · main.py","La primera herramienta de Sofia",
    p("La sesión permite ocho operaciones. Añade una calculadora debajo de los ajustes, comprueba si un reparto es exacto y avisa cuando haya que revisarlo."),
    el("ol",{class:"arranque-ruta"},[...retos,mision].map((t,i)=>el("li",null,el("a",{href:conectar+"/"+(i+1)},t+" →")))),
    abrir("Comprobar mi punto de partida",p("Ejecuta la entrega 04. Busca ORIGAMI TERMINAL v2.10, 64 columnas, 8 operaciones y En marcha con el valor True. Conserva todas esas líneas."),comando("python main.py"),
      el("a",{href:"#/foundations/04/practica/4"},"Volver a la misión 04 →")),
    abrir("Ver el nuevo panel",salida(panelCalculo(3)))),
    abrir("Conectar o cambiar de servidor",panelConexion(5)),
    bloque("teoria","Opcional","Ocho laboratorios",p("Puedes ensayar en archivos separados sin cambiar tu terminal."),el("a",{href:conectar+"/5"},"Ir al primer laboratorio →"))];
}

const tareas=[
  ["Agrega una calculadora al final de main.py",[
    "Debajo del último print de la unidad 04, define los dos enteros de la tabla. Todos los cálculos deben leer esos nombres en el orden indicado.",
    "Guarda los resultados en suma, resta, producto y division. Usa +, -, * y / respectivamente. En este proyecto usa siempre un segundo valor positivo.",
    "Deja una línea vacía con print(). Muestra CALCULADORA, el separador de la sesión, los dos valores y las cuatro respuestas. Usa un print por línea."
  ],"Usa print(\"Valores:\", primero, segundo). Después imprime cada etiqueta y su variable separadas por una coma.",2],
  ["Calcula grupos, sobrantes y promedio",[
    "Con los mismos números calcula grupos con //, resto con % y potencia con **. Usa primero como dividendo y como base.",
    "Guarda en promedio la suma de los dos números dividida entre dos. Comprueba que quede entre ambos valores.",
    "Añade las cuatro líneas nuevas debajo de División. Comprueba mentalmente si grupos por segundo más resto recupera primero."
  ],"Para el promedio agrupa la suma con paréntesis o usa suma / 2.",5],
  ["Haz que la terminal explique el reparto",[
    "Guarda en mayor si producto supera a suma y en exacto si resto es igual a cero. Muestra ambas respuestas como booleanos.",
    "Calcula disponible con en_marcha and 8 <= limite. Reutiliza los datos de la unidad 04. El indicador informa si la sesión admite las ocho operaciones.",
    "Guarda en revisar la expresión not disponible or not exacto. Imprime los cuatro indicadores en orden. Aprueba 5.3 antes de cambiar los valores."
  ],"El informe requiere revisión cuando falla cualquiera de las dos condiciones. En este primer reparto no sobra nada y el cupo alcanza.",7],
  ["Reparte 17 piezas en grupos de 4",[
    "Con el reto 5.3 aprobado, anticipa cuántos grupos completos habrá, cuántas piezas sobrarán y qué indicadores cambiarán.",
    "Modifica únicamente los dos enteros iniciales de la calculadora. Conserva los ajustes de Sofia, las fórmulas y todos los print.",
    "Ejecuta el archivo antes de desplegar la respuesta. Verifica que grupos * segundo + resto coincide con primero. Explica por qué Revisar cambia aunque Disponible sigue siendo True."
  ],"Si retocas una fórmula, vuelve a aprobar 5.3 con los valores iniciales. Prueba el divisor cero solo en el visor o en el laboratorio 05.8.",3]
];

function tabla(final){
  return el("div",{class:"arranque-tabla"},el("table",null,
    el("thead",null,el("tr",null,["Variable","Valor inicial",...(final?["Nuevo reparto"]:[])].map(t=>el("th",{scope:"col"},t)))),
    el("tbody",null,["primero","segundo"].map((nombre,i)=>el("tr",null,
      el("th",{scope:"row"},el("code",null,nombre)),el("td",null,String(pares[0][i])),final?el("td",null,String(pares[1][i])):null)))));
}

function proyecto(k){
  const [titulo,pasos,pista,tema]=tareas[k-1];
  const final=k===4;
  const detalle=abrir("Comparar el bloque de la calculadora",codigo(ejemploCalculo(k)));
  detalle.hidden=true;
  detalle.dataset.solucion="";
  return [bloque("turno",final?"Misión final · main.py":"Reto 5."+k+" · main.py",titulo,
    final?el("a",{href:conectar+"/3"},"← Revisar el reto 5.3"):null,
    k===1||final?tabla(final):null,el("ol",{class:"arranque-pasos"},pasos.map(t=>el("li",null,rico(t)))),
    abrir("Consultar mi archivo guardado",vistaArchivo("main"))),
    bloque("ejemplo","Terminal",final?"Comprueba tu predicción":"Panel esperado",
      final?abrir("Ver los resultados del nuevo reparto",salida(panelCalculo(k))):salida(panelCalculo(k)),
      abrir("Comparar la salida completa",salida(pantalla5(k)))),
    bloque("aplicacion","Terminal 2","Guarda, ejecuta y comprueba",comando("python main.py"),comando("python comprobar.py "+(final?"5":"5."+k)),
      final?el("div",{id:"u-informe","aria-live":"polite"},"Consultando el servidor…"):
      el("div",{class:"v-res","data-prueba":claves[k-1],"aria-live":"polite"},"Consultando el servidor…"),
      abrir("Pista",p(pista),el("a",{href:micro(tema)},"Repasar el concepto →")),
      final?null:[p("La solución aparece después del primer intento."),detalle])];
}

const examen=[
  [3,"print(19 // 4, 19 % 4)","¿Cuántos grupos y sobrantes hay?",["4 3","4.75 3","3 4"],0,"Cuatro grupos usan 16 piezas. Sobran tres."],
  [5,"print(2 + 3 ** 2 * 2)","¿Qué se imprime?",["50","20","22"],1,"Primero 9, después 18 y finalmente 20."],
  [6,"print(3 * 2 >= 3 + 3)","¿Qué devuelve la comparación?",["6","False","True"],2,"Ambos lados valen 6 y se admite la igualdad."],
  [7,"activa = True\ncupo = 7\nprint(not activa or cupo < 8)","¿Hace falta revisar la sesión?",["True","False","7"],0,"El cupo es insuficiente. Basta una razón para revisar."],
  [8,"b = 0\nprint(12 / b > 2 and b != 0)","¿Qué ocurre?",["False","ZeroDivisionError","True"],1,"La división se intenta antes de comprobar el divisor."]
];
const glosario=[
  ["Operando","Valor sobre el que actúa un operador."],["Expresión","Código que se evalúa para obtener un valor."],
  ["/","División que admite fracciones."],["//","División redondeada hacia abajo."],["%","Resto de la división."],["**","Potencia."],
  ["Precedencia","Reglas que determinan cómo se agrupan los operadores."],["Comparación","Pregunta que devuelve True o False para estos números."],
  ["and · or · not","Permiten exigir ambas condiciones, aceptar al menos una o negar un valor lógico."],
  ["Cortocircuito","Se omite la segunda expresión cuando la primera determina el resultado."],
  ["ZeroDivisionError","División o cálculo de resto con divisor cero."]
];
const transferenciaWeb={lab:"En labs/extra05.py define piezas = 29 y caja = 6. En un solo print calcula las cajas completas, las piezas sueltas y si hace falta otra caja. Usa //, % y !=.",meta:"4 5 True",sol:"piezas = 29\ncaja = 6\nprint(piezas // caja, piezas % caja, piezas % caja != 0)"};
function practicaWeb(k){
  if(k===13)return transferenciaWeb;
  const [titulo,pasos,pista,tema]=tareas[k-1];
  return {titulo,pasos,pista,tema,tabla:(k===1||k===4)?tabla(k===4):null,meta:pantalla5(k),sol:k===4?null:ejemploCalculo(k)};
}
function extra(){
  const sol=abrir("Comparar con una solución",codigo(transferenciaWeb.sol));
  sol.hidden=true;
  sol.dataset.solucion="";
  return bloque("turno","Transferencia","Planifica un envío",
    p(transferenciaWeb.lab),
    vistaArchivo("extra05"),salida(transferenciaWeb.meta),comando("python labs/extra05.py"),comando("python comprobar.py lab extra05"),
    el("div",{class:"v-res","data-lab":"extra05","aria-live":"polite"}),sol);
}
function contenido(g,k){
  if(g===0){
    if(!k)return mapa(lecciones,micro,"Tu terminal ya guarda datos. Ahora aprenderás a calcular con ellos, comparar respuestas y saber cuándo un reparto necesita revisión.","Visor de expresiones");
    if(k===9)return visor();
    if(k===10)return bloque("teoria","Resumen","Operadores",listaDefiniciones(glosario.map(([termino,texto])=>({termino,texto}))),el("a",{href:conectar},"Continuar con el proyecto →"));
    return clase(k,lecciones);
  }
  if(g===1){
    if(!k)return inicio();
    if(k<=4)return proyecto(k);
    return k===13?extra():practica(k-4,lecciones,"05");
  }
  if(!k)return [p("Anticipa el resultado antes de ejecutar el código. Después explica qué operador se aplicó primero."),
    prediccion("pf05-inicio",{pregunta:"¿Qué se calcula primero?",codigo:"print(4 + 3 * 2)",opciones:["4 + 3","3 * 2","print"],correcta:1,explicacion:"La multiplicación se agrupa antes que la suma. print recibe el resultado 10."},{etiqueta:"Diagnóstico"}),
    el("a",{href:raiz+"repaso/10"},"Ir a la evaluación final →")];
  if(k===9)return [p("Predice el resultado de cada expresión y justifica el orden."),
    ...[3,5,7,8].map(n=>bloque("ejemplo","Predicción · "+n,lecciones[n-1].titulo,
      lecciones[n-1].cambios.map(([t,c,s,d])=>[p(t),codigo(c),abrir("Comprobar",salida(s),p(d))])))];
  if(k===10)return [evaluacion(examen,lecciones,micro,"final-05-"),preguntaAbierta("pf05-cierre",{
    pregunta:"¿Cómo explicarías que una calculadora disponible pida revisar el reparto de 17 piezas entre 4?",
    puntos:["La sesión está activa y admite ocho operaciones.","Cuatro grupos usan 16 piezas y sobra una.","La condición de revisión se cumple porque el reparto no es exacto."]})];
  return repaso(k,lecciones,"05",micro);
}
export const operadores={practicaWeb,lecciones,retos,claves,micro,conectar,contenido,objetivos,mision};
