import { baseTerminal } from "../base-terminal.js";
import { el, poner, rico } from "../dom.js";
import { bloqueCodigo, comando } from "../codigo.js";
import { bloque, prediccion, preguntaAbierta, listaDefiniciones } from "../piezas.js";
import { panelConexion } from "../puente.js";
import { lecciones } from "../condicionales.js";
import { casosMenu, ejemploMenu, pantallaMenu } from "../menu.js";
import { clase, mapa, practica, repaso, vistaArchivo, evaluacion } from "./estudio.js";

const raiz="#/foundations/07/";
const conectar=raiz+"practica";
const micro=n=>raiz+"teoria/"+n;
const p=t=>el("p",null,rico(t));
const codigo=t=>bloqueCodigo(t.split("\n"));
const salida=t=>el("pre",{class:"u-terminal",tabindex:0},t);
const abrir=(t,...h)=>el("details",{class:"revelar"},el("summary",null,t),h);
const retos=["Abre el menú","Protege la calculadora","Añade dos herramientas"];
const mision="Misión final · Prueba todas las rutas";
const claves=["7.1","7.2","7.3"];
const objetivos=["Menú y cadena de decisiones","Saludo personalizado","Salida sin más preguntas","Opción desconocida",
  "Calculadora e informe","Cantidades inválidas","Conversión de temperatura","Información de la sesión"];

function visor(){
  const lineas=['opcion = input("Opción: ")','if opcion == "1":','    print("Hola")',
    'elif opcion == "2":','    grupo = int(input("Por grupo: "))','    if grupo > 0:',
    '        print(12 // grupo)','    else:','        print("Revisar")','elif opcion == "5":',
    '    print("Hasta pronto.")','else:','    print("Opción inválida.")'];
  const casos=[["Saludar","1"],["12 entre 3","2",3],["Divisor cero","2",0],["Salir","5"],["Otra opción","x"]];
  function recorrer(op,b){
    const ruta=[[1,"input guarda "+JSON.stringify(op)+" en opcion."],[2,op==="1"?"Coincide con el saludo.":"No es el saludo. Pasa a la siguiente comparación."]];
    if(op==="1")return [...ruta,[3,"Se omiten las otras ramas.","Hola"]];
    ruta.push([4,op==="2"?"Se abre la calculadora.":"Se omite toda la calculadora, incluida su pregunta."]);
    if(op==="2"){
      ruta.push([5,"El tamaño recibido es "+b+"."],[6,b>0?"El tamaño es positivo.":"Cero no es positivo. Se omite la división."]);
      return b>0?[...ruta,[7,"Se forman cuatro grupos completos.",String(12/b)]]:
        [...ruta,[8,"Este else corresponde al if interior."],[9,"La opción es válida. El tamaño necesita corrección.","Revisar"]];
    }
    ruta.push([10,op==="5"?"Se eligió salir.":"Ninguna opción coincide."]);
    return op==="5"?[...ruta,[11,"La sesión termina sin pedir números.","Hasta pronto."]]:
      [...ruta,[12,"Se alcanza el else del menú."],[13,"Se informa del error y termina la sesión.","Opción inválida."]];
  }
  let indice=0,paso=0;
  const estado=el("div",{"aria-live":"polite",class:"v-res"});
  const panel=el("div");
  const botones=casos.map(([t],i)=>el("button",{type:"button",onclick:()=>{indice=i;paso=0;pintar();}},t));
  const atras=el("button",{type:"button",onclick:()=>{paso--;pintar();}},"← Anterior");
  const siguiente=el("button",{type:"button",onclick:()=>{paso++;pintar();}},"Siguiente paso →");
  function pintar(){
    const [,op,b]=casos[indice];
    const ruta=recorrer(op,b);
    const [linea,nota,resultado]=ruta[paso];
    botones.forEach((btn,i)=>{btn.disabled=i===indice;btn.setAttribute("aria-pressed",String(i===indice));});
    atras.disabled=paso===0;
    siguiente.disabled=paso===ruta.length-1;
    poner(panel,bloqueCodigo(lineas,{claseDe:i=>i===linea?"u-activa":""}));
    poner(estado,el("strong",null,"Paso "+(paso+1)+" de "+ruta.length+" · Línea "+linea),
      p(nota),salida("Opción: "+op+(op==="2"&&linea>=5?"\nPor grupo: "+b:"")+(resultado?"\n"+resultado:"")));
  }
  pintar();
  return bloque("ejemplo","Visor de decisiones","¿Qué líneas se ejecutan?",
    p("Explora un menú reducido con tres opciones y 12 piezas. Sigue la línea resaltada y observa cuándo cambia la terminal. Compara Divisor cero con Otra opción para identificar los dos else."),
    el("div",{class:"u-tools"},botones),panel,estado,el("div",{class:"u-tools"},atras,siguiente,
      el("button",{type:"button",onclick:()=>{paso=0;pintar();}},"Reiniciar visor")));
}

function inicio(){
  return [bloque("aplicacion","Proyecto · main.py","Elige qué hacer al abrir la terminal",
    p("Conserva la sesión de la unidad 06. Ahora cada persona podrá saludar, calcular, convertir una temperatura, consultar información o salir. Solo la herramienta elegida pedirá sus datos."),
    el("ol",{class:"arranque-ruta"},[...retos,mision].map((t,i)=>el("li",null,el("a",{href:conectar+"/"+(i+1)},t+" →")))),
    abrir("Comprobar mi punto de partida",p("Ejecuta la misión 06 con Ana Sol, 17 y 4. Busca el informe de cuatro grupos y una pieza sobrante. Guarda una copia de tu calculadora para moverla al menú."),comando("python main.py"),
      el("a",{href:"#/foundations/06/practica/4"},"Volver a la entrega de Foundations I →")),
    abrir("Empiezo directamente en Foundations II",
      p("Usa una copia nueva del repositorio de ejercicios. Si ya tienes tu propia entrega, conserva ese archivo. Esta base reproduce la terminal de la 06 y no registra aprobaciones."),
      p("Copia el ejemplo en el main.py de la carpeta nueva. Guarda y prueba con Ana Sol, 17 y 4 antes de cambiar el menú."),
      codigo(baseTerminal().trimEnd())) ,
    abrir("Ver el menú terminado",salida(pantallaMenu(3,casosMenu(3)[5],true,false)))),
    abrir("Conectar o cambiar de servidor",panelConexion(7)),
    bloque("teoria","Opcional","Ocho laboratorios",p("Prueba las condiciones en archivos separados sin modificar main.py."),el("a",{href:conectar+"/5"},"Ir al primer laboratorio →"))];
}
const tareas=[
  ["Una elección por ejecución",[
    "Deja intacto main.py hasta la línea Hay comando. Aparta en un archivo de apoyo el bloque que empieza en primero y termina en el informe de la unidad 06. Lo recuperarás en 7.2.",
    'Tras los ajustes, imprime una línea vacía, MENÚ y las opciones 1 y 5 del ejemplo. Lee opcion con input("Opción: ") sin convertir a entero.',
    'Usa if para "1" y muestra Hola, seguido del nombre y un punto. Con elif para "5" muestra Hasta pronto. Con else muestra Opción inválida. Termina después de una sola elección.'
  ],"Las comillas en la condición distinguen el texto recibido del entero. Alinea if, elif y else.",5],
  ["Abre la calculadora solo cuando se solicite",[
    'Añade 2. Calcular entre las opciones 1 y 5. Abre una rama elif para "2" y recupera dentro de ella las preguntas Piezas y Por grupo de la unidad 06.',
    "Dentro de esa rama comprueba primero >= 0 and segundo > 0. Coloca todas las operaciones, la línea vacía de la calculadora, el panel y el informe dentro del if interior.",
    'Con el else interior muestra "Revisa las cantidades." sin calcular nada. Prueba con 8 y 0. La opción 5 debe seguir funcionando sin pedir números.'
  ],"Las dos lecturas llevan cuatro espacios. Las fórmulas y su informe llevan ocho. Alinea el else interior con la validación.",8],
  ["Completa las cinco opciones",[
    'Añade las opciones 3 y 4 antes de Salir. En la rama "3" pide celsius con float(input("Celsius: ")). Calcula fahrenheit = celsius * 9 / 5 + 32. Muestra la etiqueta Fahrenheit: y el resultado.',
    'En la rama "4" imprime titulo y resumen en dos líneas. Reutiliza las variables del perfil. Conserva el else general al final de la cadena.',
    "Usa los mensajes exactos de los ejemplos, con un espacio tras los dos puntos de cada pregunta. Aprueba 7.3 antes de iniciar la misión."
  ],"La conversión admite decimales con punto. Consultar información no requiere ninguna lectura adicional.",5],
  ["Comprueba las rutas del mismo menú",[
    "Con 7.3 aprobado, conserva el mismo archivo. Predice qué pregunta aparecerá tras cada elección y qué instrucciones se omitirán.",
    "Prueba especialmente cero piezas con grupos de cuatro y ocho piezas con grupos de cero. Compara también una letra desconocida con pulsar únicamente Enter.",
    "Ejecuta la comprobación final. Se probarán once sesiones independientes. Si modificas el archivo, vuelve a aprobar 7.3."
  ],"Si la opción era válida y fallan los números, responde el else interior. Si la opción no existe, responde el del menú.",8]
];
function proyecto(k){
  const [titulo,pasos,pista,tema]=tareas[k-1];
  const final=k===4;
  const casos=casosMenu(k);
  const ejemplo=casos[[0,0,3,5,7][k]];
  const detalle=abrir("Comparar el bloque que sigue a los ajustes",codigo(ejemploMenu(k)));
  detalle.hidden=true;
  detalle.dataset.solucion="";
  return [bloque("turno",final?"Misión final · main.py":"Reto 7."+k+" · main.py",titulo,
    final?el("a",{href:conectar+"/3"},"← Revisar el reto 7.3"):null,
    el("ol",{class:"arranque-pasos"},pasos.map(t=>el("li",null,rico(t)))),
    abrir("Consultar mi archivo guardado",vistaArchivo("main"))),
    bloque("ejemplo","Terminal 2","Ejecuta una sesión",comando("python main.py"),
      p("Escribe cada respuesta y pulsa Enter. Inicia el archivo de nuevo para otra opción. Para los cálculos usa números pequeños y para los decimales usa punto."),
      final?null:salida(pantallaMenu(k,ejemplo,true,false)),
      p("Cada fila indica las respuestas en orden, empezando por el nombre. Despliega una para comparar el resultado."),
      casos.map(d=>abrir(d.map(v=>v===""?"Solo Enter":String(v)).join(" → "),salida(pantallaMenu(k,d,true,false)))),
      abrir("Ver una sesión completa",salida(pantallaMenu(k,ejemplo)))),
    bloque("aplicacion","Comprobación automática","Comprueba tu programa",
      p("El comprobador envía las respuestas. La comparación incluye las preguntas de Python sin el eco del teclado."),
      comando("python comprobar.py "+(final?"7":"7."+k)),
      final?el("div",{id:"u-informe","aria-live":"polite"},"Consultando el servidor…"):
      el("div",{class:"v-res","data-prueba":claves[k-1],"aria-live":"polite"},"Consultando el servidor…"),
      abrir("Pista",p(pista),el("a",{href:micro(tema)},"Repasar el concepto →")),
      final?null:[p("La solución aparece después del primer intento."),detalle])];
}

const examen=[
  [2,'opcion = input()\nif opcion == "2":\n    print("Abrir")',"Si respondes 2, ¿qué sucede?",["Se imprime Abrir","No se imprime nada","TypeError"],0,"La respuesta y la etiqueta son cadenas."],
  [3,'if False:\n    print("A")\nprint("B")',"¿Qué aparece?",["Nada","B","A y B"],1,"Solo la primera impresión depende de la condición."],
  [5,'n = 10\nif n >= 5:\n    print("A")\nelif n >= 10:\n    print("B")',"¿Qué bloque se elige?",["Ambos","B","A"],2,"La primera coincidencia termina la búsqueda."],
  [6,'dato = "0"\nif dato:\n    print("Texto")\nelse:\n    print("Vacío")',"¿Qué muestra la terminal?",["Texto","Vacío","0"],0,"La cadena contiene un carácter."],
  [8,'opcion = "2"\nif opcion == "2":\n    if 0 > 0:\n        print("A")\n    else:\n        print("B")\nelse:\n    print("C")',"¿Qué alternativa se ejecuta?",["A","B","C"],1,"La opción es válida y la condición interior falla."]
];
const glosario=[
  ["Flujo de ejecución","Orden en que se ejecutan las instrucciones."],["Condición","Expresión cuyo valor lógico decide un camino."],
  ["Bloque","Instrucciones agrupadas por su sangría."],["if","Inicia una decisión."],["elif","Prueba otra condición si las anteriores fallaron."],
  ["else","Atiende los casos que quedan."],["==","Compara dos valores."],["=","Asigna un valor a un nombre."],
  ["Valor lógico","Cómo se interpreta un dato al decidir si una condición se cumple."],
  ["Anidación","Una decisión dentro de un bloque que depende de otra."],["IndentationError","Error en la estructura de la sangría."]
];
function extra(){
  const sol=abrir("Comparar con una solución",codigo('peso = float(input())\nif peso <= 0:\n    print("Revisar")\nelif peso <= 5:\n    print("Normal")\nelse:\n    print("Especial")'));
  sol.hidden=true;
  sol.dataset.solucion="";
  return bloque("turno","Transferencia","Clasifica un envío",
    p("En labs/extra07.py lee peso con float(input()). Con if, elif y else muestra Revisar para pesos menores o iguales a cero, Normal hasta 5 kg inclusive y Especial por encima. Prueba con 5."),
    vistaArchivo("extra07"),salida("Normal"),comando("python labs/extra07.py"),comando("python comprobar.py lab extra07"),
    el("div",{class:"v-res","data-lab":"extra07","aria-live":"polite"}),sol);
}
function contenido(g,k){
  if(g===0){
    if(!k)return mapa(lecciones,micro,"Tu terminal ya recibe datos. Ahora decidirá qué instrucciones ejecutar según la opción elegida y qué hacer cuando un reparto sea imposible.","Visor de decisiones");
    if(k===9)return visor();
    if(k===10)return bloque("teoria","Resumen","Condicionales",listaDefiniciones(glosario.map(([termino,texto])=>({termino,texto}))),el("a",{href:conectar},"Continuar con el proyecto →"));
    return clase(k,lecciones);
  }
  if(g===1){
    if(!k)return inicio();
    if(k<=4)return proyecto(k);
    return k===13?extra():practica(k-4,lecciones,"07");
  }
  if(!k)return [p("Sigue el margen izquierdo y predice qué líneas se ejecutarán."),
    prediccion("pf07-inicio",{pregunta:"¿Qué se imprime?",codigo:'opcion = "5"\nif opcion == "1":\n    print("Hola")\nprint("Fin")',opciones:["Hola","Fin","Hola y Fin"],correcta:1,explicacion:"La comparación es falsa. Fin queda fuera del bloque."},{etiqueta:"Diagnóstico"}),
    el("a",{href:raiz+"repaso/10"},"Ir a la evaluación final →")];
  if(k===9)return [p("Explica qué condición elige el camino antes de abrir cada resultado."),
    ...[3,5,7,8].map(n=>bloque("ejemplo","Predicción · "+n,lecciones[n-1].titulo,
      lecciones[n-1].cambios.map(([t,c,s,d,datos])=>[p(t),codigo(c),datos?p("Responde "+datos.join(" → ")):null,abrir("Comprobar",salida(s),p(d))])))];
  if(k===10)return [evaluacion(examen,lecciones,micro,"final-07-"),preguntaAbierta("pf07-cierre",{
    pregunta:"¿Qué camino sigue la opción 2 con ocho piezas y un tamaño de grupo igual a cero?",
    puntos:["El menú reconoce la opción de calcular.","La condición interior rechaza el tamaño sin dividir.","El mensaje corresponde a las cantidades. En la unidad 08 podrás volver al menú sin reiniciar."]})];
  return repaso(k,lecciones,"07",micro);
}
export const condicionales={lecciones,retos,claves,micro,conectar,contenido,objetivos,mision};
