import { el, poner, rico } from "../dom.js";
import { bloqueCodigo, comando } from "../codigo.js";
import { bloque, prediccion, preguntaAbierta, listaDefiniciones } from "../piezas.js";
import { panelConexion } from "../puente.js";
import { lecciones } from "../bucles.js";
import { casosSesion, ejemploSesion, pantallaSesion } from "../persistente.js";
import { clase, mapa, practica, repaso, vistaArchivo, evaluacion } from "./estudio.js";

const raiz="#/foundations/08/";
const conectar=raiz+"practica";
const micro=n=>raiz+"teoria/"+n;
const p=t=>el("p",null,rico(t));
const codigo=t=>bloqueCodigo(t.split("\n"));
const salida=t=>el("pre",{class:"u-terminal",tabindex:0},t);
const abrir=(t,...h)=>el("details",{class:"revelar"},el("summary",null,t),h);
const retos=["Genera las opciones","Mantén abierta la sesión","Recuerda las acciones"];
const mision="Misión final · Una terminal con memoria";
const claves=["8.1","8.2","8.3"];
const objetivos=["Lista y numeración","Sesión con while","Historial y resumen","Salida inmediata","Dos herramientas","Elección desconocida","Acciones repetidas","Cálculos y recuperación"];

function visor(){
  const lineas=['opciones = ["Saludar", "Salir"]','historial = []','while True:',
    '    for n, texto in enumerate(opciones, start=1):','        print(n, texto)',
    '    opcion = input("Opción: ")','    if opcion == "2":','        break',
    '    if opcion != "1":','        continue','    historial.append(opciones[0])','print(len(historial))'];
  const casos=[["Saludar dos veces","1","1","2"],["Corregir una letra","x","1","2"],["Salir directamente","2"]];
  function recorrer(...entradas){
    const ruta=[],historial=[],terminal=[];
    const paso=(n,nota)=>ruta.push([n,nota,"historial = "+JSON.stringify(historial)+"\n\n"+terminal.join("\n")]);
    paso(1,"La lista contiene dos opciones. En este ejemplo reducido se sale con 2.");
    paso(2,"El historial se crea una sola vez.");
    for(const op of entradas){
      paso(3,"Empieza otra vuelta. El historial se conserva.");
      for(const [n,t] of [[1,"Saludar"],[2,"Salir"]]){
        paso(4,"El for entrega el par "+n+" y "+t+".");
        terminal.push(n+" "+t);
        paso(5,n===1?"Queda otro elemento.":"El for se agota. Ahora se lee una sola respuesta.");
      }
      terminal.push("Opción: "+op);
      paso(6,"input recibe el texto "+JSON.stringify(op)+".");
      paso(7,op==="2"?"La persona pidió salir.":"La opción permite seguir.");
      if(op==="2"){paso(8,"break sale del while. El for ya había terminado.");break;}
      paso(9,op==="1"?"La opción es válida.":"La letra no corresponde a una herramienta.");
      if(op!=="1"){paso(10,"continue vuelve al while sin guardar nada.");continue;}
      historial.push("Saludar");
      paso(11,"Se añade una acción. Observa el historial antes de volver al menú.");
    }
    terminal.push(String(historial.length));
    paso(12,"Fuera del while se imprime el número de acciones guardadas.");
    return ruta;
  }
  let indice=0,paso=0;
  const estado=el("div",{"aria-live":"polite",class:"v-res"});
  const panel=el("div");
  const botones=casos.map(([t],i)=>el("button",{type:"button",onclick:()=>{indice=i;paso=0;pintar();}},t));
  const atras=el("button",{type:"button",onclick:()=>{paso--;pintar();}},"← Anterior");
  const siguiente=el("button",{type:"button",onclick:()=>{paso++;pintar();}},"Siguiente paso →");
  function pintar(){
    const ruta=recorrer(...casos[indice].slice(1));
    const [linea,nota,resultado]=ruta[paso];
    botones.forEach((btn,i)=>{btn.disabled=i===indice;btn.setAttribute("aria-pressed",String(i===indice));});
    atras.disabled=paso===0;
    siguiente.disabled=paso===ruta.length-1;
    poner(panel,bloqueCodigo(lineas,{claseDe:i=>i===linea?"u-activa":""}));
    poner(estado,el("strong",null,"Paso "+(paso+1)+" de "+ruta.length+" · Línea "+linea),
      p(nota),salida(resultado));
  }
  pintar();
  return bloque("ejemplo","Visor de bucles","¿En qué momento cambia el historial?",
    p("Sigue un menú de dos opciones. Elige un recorrido y avanza línea por línea. Fíjate en qué bucle sigue activo cuando llega la respuesta."),
    el("div",{class:"u-tools"},botones),panel,estado,el("div",{class:"u-tools"},atras,siguiente,
      el("button",{type:"button",onclick:()=>{paso=0;pintar();}},"Reiniciar visor")));
}

function inicio(){
  return [bloque("aplicacion","Proyecto · main.py","Varias herramientas en una misma sesión",
    p("Parte de tu menú de la unidad 07. Vas a pedir el nombre una sola vez, repetir las opciones y cerrar con un resumen. Los datos viven hasta que termina el programa."),
    el("ol",{class:"arranque-ruta"},[...retos,mision].map((t,i)=>el("li",null,el("a",{href:conectar+"/"+(i+1)},t+" →")))),
    abrir("Comprobar mi punto de partida",p("Ejecuta main.py, escribe Ana y elige 1. Comprueba que ves Hola, Ana. y que el programa termina. Guarda una copia antes de cambiar el menú."),comando("python main.py"),
      el("a",{href:"#/foundations/07/practica/4"},"Volver a la misión 07 →")),
    abrir("Ver el menú terminado",salida(pantallaSesion(3,casosSesion(3)[1],true,false)))),
    abrir("Conectar o cambiar de servidor",panelConexion(8)),
    bloque("teoria","Opcional","Ocho laboratorios",p("Practica cada concepto en un archivo separado sin modificar main.py."),el("a",{href:conectar+"/5"},"Ir al primer laboratorio →"))];
}
const tareas=[
  ["De cinco impresiones a una lista",[
    'Conserva el perfil hasta Hay comando. Antes de la línea vacía del menú crea la lista opciones con estos cinco textos en orden y sin números.',
    'Saludar · Calcular · Convertir temperatura · Consultar información · Salir. Mantén print() y el título MENÚ. Sustituye las cinco impresiones por un for con enumerate(opciones, start=1).',
    'Dentro del for imprime str(numero) + ". " + texto. Deja la lectura de opcion y todas las decisiones fuera del for. En este reto todavía se ejecuta una sola elección.'
  ],"Prueba el menú antes y después del cambio. La salida debe ser idéntica. El comprobador también revisa cómo generaste las opciones.",5],
  ["Volver al menú sin repetir el perfil",[
    "Debajo de la lista abre while en_marcha aprovechando el valor True del perfil. Añade cuatro espacios desde el print() anterior a MENÚ hasta el último else y su mensaje.",
    'Dentro de la rama "5", después de Hasta pronto., coloca break para salir del while. Las demás ramas deben volver a presentar el menú, incluso cuando se escribe una letra.',
    "Prueba 1, 4 y 5 en la misma ejecución. Si la pantalla se llena de menús sin pedirte nada, pulsa Ctrl+C. Revisa que input esté dentro del while y fuera del for."
  ],"El for recorre cinco etiquetas y termina. El while espera una nueva elección en cada vuelta.",6],
  ["Contar las herramientas abiertas",[
    "Antes del while crea historial = []. En el else de opción inválida añade continue después del aviso. La opción 5 ya sale con break.",
    "Al final del while, alineado con el if de la opción 1, usa historial.append(opciones[int(opcion) - 1]). Cuenta cada apertura de las opciones 1 a 4, incluso si las cantidades requieren revisión.",
    'Fuera del while imprime "Acciones:" y len(historial). Si hay elementos, imprime "Última:" y el elemento de índice -1. En caso contrario muestra "Última: Ninguna". Usa un espacio después de cada etiqueta.'
  ],"El número visible 1 corresponde al índice 0. Convierte la respuesta después de descartar letras, entradas vacías y la salida.",8],
  ["Pon a prueba una sesión completa",[
    "Usa el archivo aprobado en 8.3. Antes de mirar cada salida, anota cuántas veces aparecerá el menú, el total y la última acción.",
    "Compara salir al instante con repetir el saludo. Después calcula un reparto y convierte una temperatura sin reiniciar. ¿Qué datos se conservan?",
    "Ejecuta las seis sesiones con el comprobador. En la última, abrir la calculadora cuenta aunque el divisor sea cero. Pulsar Enter sin texto no cuenta. Si editas main.py, vuelve a aprobar 8.3."
  ],"Si solo se guarda la última acción, busca dónde se crea la lista. Si una letra causa ValueError, revisa la posición de continue.",7]
];
function proyecto(k){
  const [titulo,pasos,pista,tema]=tareas[k-1];
  const final=k===4;
  const casos=casosSesion(k);
  const ejemplo=casos[[0,1,1,2,4][k]];
  const detalle=abrir("Comparar el bloque que sigue a los ajustes",codigo(ejemploSesion(k)));
  detalle.hidden=true;
  detalle.dataset.solucion="";
  return [bloque("turno",final?"Misión final · main.py":"Reto 8."+k+" · main.py",titulo,
    final?el("a",{href:conectar+"/3"},"← Revisar el reto 8.3"):null,
    el("ol",{class:"arranque-pasos"},pasos.map(t=>el("li",null,rico(t)))),
    abrir("Consultar mi archivo guardado",vistaArchivo("main"))),
    bloque("ejemplo","Terminal 2","Ejecuta una sesión",comando("python main.py"),
      p("Escribe cada respuesta y pulsa Enter. Cada fila es una ejecución completa. A partir de 8.2 termina con 5. Para los cálculos usa números pequeños y para los decimales usa punto."),
      final?null:salida(pantallaSesion(k,ejemplo,true,false)),
      p("Cada fila indica las respuestas en orden, empezando por el nombre. Despliega una para comparar el resultado."),
      casos.map(d=>abrir(d.flat().map(v=>v===""?"Solo Enter":String(v)).join(" → "),salida(pantallaSesion(k,d,true,false)))),
      abrir("Ver una sesión completa",salida(pantallaSesion(k,ejemplo)))),
    bloque("aplicacion","Comprobación automática","Comprueba tu programa",
      p("El comprobador envía las respuestas. La comparación incluye las preguntas de Python sin el eco del teclado."),
      comando("python comprobar.py "+(final?"8":"8."+k)),
      final?el("div",{id:"u-informe","aria-live":"polite"},"Consultando el servidor…"):
      el("div",{class:"v-res","data-prueba":claves[k-1],"aria-live":"polite"},"Consultando el servidor…"),
      abrir("Pista",p(pista),el("a",{href:micro(tema)},"Repasar el concepto →")),
      final?null:[p("La solución aparece después del primer intento."),detalle])];
}

const examen=[
  [2,'a = ["A", "B", "C"]\nprint(a[len(a)-1])',"¿Qué aparece?",["A","C","IndexError"],1,"La longitud es tres y el índice final es dos."],
  [3,'h = []\nh.append("A")\nh.append("A")\nprint(len(h))',"¿Cuántas acciones hay?",["2","1","0"],0,"Cada llamada añade una entrada."],
  [5,'for n, t in enumerate(["A","B"], start=1):\n    print(n, t)',"¿Cuál es la segunda línea?",["1 B","2 A","2 B"],2,"El contador empieza en uno."],
  [6,'n = 2\nwhile n > 0:\n    n = n - 1\nprint(n)',"¿Qué valor se muestra?",["2","0","1"],1,"La impresión ocurre después de salir del bucle."],
  [7,'for n in range(4):\n    if n == 1:\n        continue\n    if n == 3:\n        break\n    print(n)',"¿Qué números se ven?",["0 y 2","0 y 1","0, 2 y 3"],0,"Se salta el uno y se sale antes de imprimir tres."]
];
const glosario=[
  ["Lista","Colección ordenada que admite cambios y repeticiones."],["Índice","Posición de un elemento. La primera es 0 y la última se puede leer con -1."],
  ["len","Cuenta elementos."],["append","Añade un elemento al final de la lista."],["Iteración","Una vuelta de un bucle."],
  ["for","Recorre los elementos de una secuencia."],["range","Secuencia de enteros que excluye el límite final."],["enumerate","Empareja cada elemento con un contador."],
  ["while","Comprueba una condición antes de cada vuelta."],["break","Termina el bucle más cercano."],["continue","Salta al inicio de la vuelta siguiente."],
  ["IndexError","Se intentó acceder a una posición inexistente."]
];
function extra(){
  const sol=abrir("Comparar con una solución",codigo('turnos = []\nfor n in range(1, 4):\n    turnos.append(n)\nprint(turnos)'));
  sol.hidden=true;
  sol.dataset.solucion="";
  return bloque("turno","Transferencia","Prepara la cola de turnos",
    p("En labs/extra08.py crea turnos como lista vacía. Usa for, range y append para guardar los turnos del 1 al 3. Imprime la lista completa una sola vez."),
    vistaArchivo("extra08"),salida("[1, 2, 3]"),comando("python labs/extra08.py"),comando("python comprobar.py lab extra08"),
    el("div",{class:"v-res","data-lab":"extra08","aria-live":"polite"}),sol);
}
function contenido(g,k){
  if(g===0){
    if(!k)return mapa(lecciones,micro,"Tu terminal se cierra después de una elección. Aprende a recorrer las opciones, volver al menú y recordar lo que hiciste antes de salir.","Visor de bucles");
    if(k===9)return visor();
    if(k===10)return bloque("teoria","Resumen","Listas y bucles",listaDefiniciones(glosario.map(([termino,texto])=>({termino,texto}))),el("a",{href:conectar},"Continuar con el proyecto →"));
    return clase(k,lecciones);
  }
  if(g===1){
    if(!k)return inicio();
    if(k<=4)return proyecto(k);
    return k===13?extra():practica(k-4,lecciones,"08");
  }
  if(!k)return [p("Distingue lo que ocurre en cada vuelta de lo que sucede al final."),
    prediccion("pf08-inicio",{pregunta:"¿Cuántas líneas aparecen?",codigo:'for t in ["A","B"]:\n    print(t)\nprint("Fin")',opciones:["2","3","4"],correcta:1,explicacion:"Cada letra ocupa una línea. Fin se imprime una vez fuera del bucle."},{etiqueta:"Diagnóstico"}),
    el("a",{href:raiz+"repaso/10"},"Ir a la evaluación final →")];
  if(k===9)return [p("Anota qué cambia en cada vuelta antes de abrir cada resultado."),
    ...[2,4,6,7].map(n=>bloque("ejemplo","Predicción · "+n,lecciones[n-1].titulo,
      lecciones[n-1].cambios.map(([t,c,s,d,datos])=>[p(t),codigo(c),datos?p("Responde "+datos.join(" → ")):null,abrir("Comprobar",salida(s),p(d))])))];
  if(k===10)return [evaluacion(examen,lecciones,micro,"final-08-"),preguntaAbierta("pf08-cierre",{
    pregunta:"Si eliges 1, x, 1 y 5, ¿qué queda en el historial y por qué?",
    puntos:["Se guarda Saludar dos veces porque la lista se crea antes del while.","La letra x provoca continue y se omite append.","La opción 5 provoca break. El resumen indica dos acciones y la última es Saludar."]})];
  return repaso(k,lecciones,"08",micro);
}
export const bucles={lecciones,retos,claves,micro,conectar,contenido,objetivos,mision};
