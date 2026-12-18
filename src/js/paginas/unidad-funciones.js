import { el, poner, rico } from "../dom.js";
import { bloqueCodigo, comando } from "../codigo.js";
import { bloque, prediccion, preguntaAbierta, listaDefiniciones } from "../piezas.js";
import { panelConexion } from "../puente.js";
import { lecciones } from "../funciones.js";
import { casosFunciones, ejemploFunciones } from "../herramientas.js";
import { pantallaSesion } from "../persistente.js";
import { clase, mapa, practica, repaso, vistaArchivo, evaluacion } from "./estudio.js";

const raiz="#/foundations/09/";
const conectar=raiz+"practica";
const micro=n=>raiz+"teoria/"+n;
const p=t=>el("p",null,rico(t));
const codigo=t=>bloqueCodigo(t.split("\n"));
const salida=t=>el("pre",{class:"u-terminal",tabindex:0},t);
const abrir=(t,...h)=>el("details",{class:"revelar"},el("summary",null,t),h);
const retos=["Extrae el menú y el saludo","Devuelve la temperatura","Separa las ocho operaciones"];
const mision="Misión final · Herramientas reutilizables";
const claves=["9.1","9.2","9.3"];
const objetivos=["Menú con cualquier lista","Saludo personalizado","Conversión numérica","Ocho operaciones","Retorno anticipado","Llamadas desde el menú","Seis sesiones completas","Misma entrega que en 9.3"];

function visor(){
  const casos=[["Devolver 8",4,true],["Mostrar 8",4,false],["Devolver 0",0,true]];
  function lineas(n,devuelve){
    return ["def doble(n):",devuelve?"    return n * 2":"    print(n * 2)",
      "dato = "+n,"resultado = doble(dato)","print(resultado)"];
  }
  function recorrer(n,devuelve){
    const valor=devuelve?String(n*2):"None";
    const pantalla=devuelve?"":String(n*2);
    return [
      [1,"Se define doble. La primera llamada todavía no ha ocurrido.","Terminal vacía"],
      [3,"Se guarda el argumento en el programa principal.","dato = "+n+"\nTerminal vacía"],
      [4,"La asignación queda a la espera. El parámetro local recibe el valor de dato.","dato = "+n+"  →  n = "+n+"\nTerminal vacía"],
      [2,devuelve?"El producto vuelve a la llamada. Aún no se imprime nada.":"print muestra el producto. Al terminar sin return, doble devuelve None.",
        "n = "+n+"\nRetorno → "+valor+"\n"+(pantalla?"Terminal\n"+pantalla:"Terminal vacía")],
      [4,"La llamada termina. El nombre local n deja de estar disponible y resultado recibe el retorno.",
        "resultado = "+valor+"\n"+(pantalla?"Terminal\n"+pantalla:"Terminal vacía")],
      [5,devuelve?"Se imprime el valor recibido. Puedes usarlo en otra operación.":"La segunda línea corresponde a print(resultado). El primer 8 ya estaba en pantalla.",
        "resultado = "+valor+"\nTerminal\n"+(pantalla?pantalla+"\n":"")+valor]
    ];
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
    poner(panel,bloqueCodigo(lineas(...casos[indice].slice(1)),{claseDe:i=>i===linea?"u-activa":""}));
    poner(estado,el("strong",null,"Paso "+(paso+1)+" de "+ruta.length+" · Línea "+linea),
      p(nota),salida(resultado));
  }
  pintar();
  return bloque("ejemplo","Visor de funciones","¿Qué vuelve a la llamada?",
    p("Sigue la línea resaltada. Compara Devolver 8 con Mostrar 8 y observa por separado el valor de resultado y lo que aparece en la terminal."),
    el("div",{class:"u-tools"},botones),panel,estado,el("div",{class:"u-tools"},atras,siguiente,
      el("button",{type:"button",onclick:()=>{paso=0;pintar();}},"Reiniciar visor")));
}

function inicio(){
  return [bloque("aplicacion","Proyecto · main.py","Las mismas herramientas, ahora reutilizables",
    p("Trabaja en tu entrega de la unidad 08. Conservarás las cinco opciones y el historial. Al terminar podrás pedir una conversión directamente desde otra parte del programa."),
    el("ol",{class:"arranque-ruta"},[...retos,mision].map((t,i)=>el("li",null,el("a",{href:conectar+"/"+(i+1)},t+" →")))),
    abrir("Comprobar mi punto de partida",p("Guarda una copia de main.py. Prueba con Inés → x → 3 → 25 → 5. Debes ver 77.0 y una sola acción. Esa misma sesión debe funcionar al terminar."),
      comando("python main.py"),el("a",{href:"#/foundations/08/practica/4"},"Volver a la misión 08 →")),
    abrir("Ver la sesión que vas a conservar",salida(pantallaSesion(4,casosFunciones(2)[1],true,false)))),
    abrir("Conectar o cambiar de servidor",panelConexion(9)),
    bloque("teoria","Opcional","Ocho laboratorios",p("Prueba cada concepto en su propio archivo antes de modificar main.py."),el("a",{href:conectar+"/5"},"Ir al primer laboratorio →"))];
}
const tareas=[
  ["Una función muestra y otra devuelve",[
    "Después del perfil y antes de opciones, define mostrar_menu(opciones) al margen izquierdo. Mueve a su cuerpo la línea vacía, el título MENÚ y el for con enumerate. Usa la lista recibida para que también funcione con solo dos etiquetas.",
    "En el while reemplaza esas líneas por mostrar_menu(opciones). Mantén la lectura de opcion justo debajo, dentro del while y fuera de la función. El resto del menú sigue en su sitio.",
    'Junto a la primera definición crea saludar(nombre). Devuelve el texto "Hola, " seguido del nombre y un punto. En la opción 1 sustituye el saludo anterior por print(saludar(usuario)).'
  ],"mostrar_menu ya imprime. Si rodeas su llamada con otro print aparecerá None. saludar sí necesita que alguien muestre su resultado.",4,
    'mostrar_menu(["Abrir", "Salir"])\nprint(saludar("Eva"))',"\nMENÚ\n1. Abrir\n2. Salir\nHola, Eva."],
  ["Una conversión sin teclado",[
    "Añade convertir(celsius) junto a las definiciones anteriores. Mueve allí la fórmula celsius * 9 / 5 + 32 y devuelve el número con return. Deja las etiquetas y la lectura en la opción 3.",
    "En la rama 3 conserva la lectura con float. Sustituye únicamente la asignación de la fórmula por fahrenheit = convertir(celsius). Conserva la impresión de Fahrenheit y el historial.",
    "Comprueba los valores 25 y -40. A -40 ambas escalas coinciden. El comprobador también usará cero y una temperatura decimal."
  ],"Si la función devuelve texto, la pantalla puede parecer correcta y la suma de un grado fallará. Devuelve el número.",8,
    "print(convertir(25))\nprint(convertir(-40))","77.0\n-40.0"],
  ["Una lista para el panel y el informe",[
    "Define calcular(a, b) con dos números. Si a < 0 o b <= 0 devuelve None antes de realizar operaciones. Cero piezas es una entrada válida.",
    "Mueve las ocho cuentas de la opción 2 a la función. Devuelve una lista en este orden exacto. Suma, resta, producto, división, grupos completos, resto, potencia y promedio. Usa a y b en lugar de primero y segundo.",
    "Tras leer las dos cantidades guarda resultados = calcular(primero, segundo). Sustituye la condición anterior por if resultados is not None: y dentro desempaqueta los ocho valores en suma, resta, producto, division, grupos, resto, potencia, promedio.",
    "Mantén dentro del if los indicadores desde mayor hasta revisar y todas las impresiones del panel y el informe. Conserva el else de las cantidades inválidas y el historial. Aprueba 9.3."
  ],"El desempaquetado se hace después de comprobar el retorno. Si recibes None el else debe avisar y el menú volver a aparecer.",7,
    "print(calcular(8, 2))\nprint(calcular(8, 0))","[10, 6, 16, 4.0, 4, 0, 64, 5.0]\nNone"],
  ["Demuestra que cada herramienta funciona por separado",[
    "Usa el mismo archivo aprobado en 9.3. Predice el resultado de las llamadas aisladas. Explica qué función imprime y cuáles entregan un valor al programa.",
    "Repite las sesiones de la unidad 08. Revisa el saludo repetido, la conversión después de una letra, el reparto con temperatura negativa y la salida sin acciones.",
    "Ejecuta la misión. El comprobador probará cada definición por separado y luego las seis sesiones. Si cambias main.py vuelve a aprobar 9.3."
  ],"Si el menú funciona pero una prueba aislada falla, busca nombres que dependan del perfil o una lectura dentro de la función.",5,
    'print(saludar("Ana"))\nprint(convertir(25) + 1)\nprint(calcular(17, 4)[5])',"Hola, Ana.\n78.0\n1"]
];
function proyecto(k){
  const [titulo,pasos,pista,tema,llamada,retorno]=tareas[k-1];
  const final=k===4;
  const casos=casosFunciones(k);
  const ejemplo=casos[Math.min(k,3)-1];
  const detalle=abrir("Comparar el bloque que sigue a los ajustes",codigo(ejemploFunciones(k)));
  detalle.hidden=true;
  detalle.dataset.solucion="";
  return [bloque("turno",final?"Misión final · main.py":"Reto 9."+k+" · main.py",titulo,
    final?el("a",{href:conectar+"/3"},"← Revisar el reto 9.3"):null,
    el("ol",{class:"arranque-pasos"},pasos.map(t=>el("li",null,rico(t)))),
    abrir("Consultar mi archivo guardado",vistaArchivo("main"))),
    bloque("ejemplo","Prueba aislada","¿Qué debería ocurrir sin abrir el menú?",
      p("Estas llamadas ilustran la prueba automática. No las agregues a main.py. Predice la salida antes de abrir el resultado."),
      codigo(llamada),abrir("Comparar el resultado",salida(retorno))),
    bloque("ejemplo","Terminal 2","Ejecuta una sesión",comando("python main.py"),
      p("Escribe cada respuesta y pulsa Enter. Cada fila es una ejecución completa. Termina con la opción 5. Para los cálculos usa números pequeños y para los decimales usa punto."),
      final?null:salida(pantallaSesion(4,ejemplo,true,false)),
      p("Cada fila indica las respuestas en orden, empezando por el nombre. Despliega una para comparar el resultado."),
      casos.map(d=>abrir(d.flat().map(v=>v===""?"Solo Enter":String(v)).join(" → "),salida(pantallaSesion(4,d,true,false)))),
      abrir("Ver una sesión completa",salida(pantallaSesion(4,ejemplo)))),
    bloque("aplicacion","Comprobación automática","Comprueba tu programa",
      p("El comprobador ejecuta cada función por separado usando solo sus parámetros. Luego envía las respuestas al programa completo. La comparación incluye las preguntas de Python sin el eco del teclado."),
      comando("python comprobar.py "+(final?"9":"9."+k)),
      final?el("div",{id:"u-informe","aria-live":"polite"},"Consultando el servidor…"):
      el("div",{class:"v-res","data-prueba":claves[k-1],"aria-live":"polite"},"Consultando el servidor…"),
      abrir("Pista",p(pista),el("a",{href:micro(tema)},"Repasar el concepto →")),
      final?null:[p("La solución aparece después del primer intento."),detalle])];
}

const examen=[
  [1,'def ver():\n    print("A")\nprint("B")',"¿Qué aparece?",["A","B","A y B"],1,"La función se define pero nadie la llama."],
  [3,'def resta(a, b=1):\n    return a - b\nprint(resta(b=3, a=8))',"¿Qué recibe print?",["5","7","-5"],0,"a recibe 8 y b recibe 3."],
  [4,'def ver(n):\n    print(n)\nx = ver(7)',"¿Qué guarda x?",["7","0","None"],2,"El 7 aparece en pantalla. La función finaliza sin return."],
  [6,'def grupos(a, b):\n    if b <= 0:\n        return None\n    return a // b\nprint(grupos(0, 2) is None)',"¿Qué muestra?",["True","False","None"],1,"El resultado es 0 y es distinto de None."],
  [8,'def par(n):\n    return [n, n + 1]\ndef doble(n):\n    return n * 2\nprint(doble(par(4)[1]))',"¿Qué número se imprime?",["10","8","5"],0,"Se obtiene [4, 5], se elige el 5 y se duplica."]
];
const glosario=[
  ["Función","Conjunto de instrucciones que puedes llamar por su nombre."],["def","Crea una función cuando se ejecuta su definición."],
  ["Llamada","Ejecución de una función con los argumentos indicados."],["Parámetro","Nombre que recibe un dato en la definición."],
  ["Argumento","Dato entregado en la llamada."],["Valor por defecto","Se usa cuando se omite el argumento correspondiente."],
  ["Alcance","Parte del programa donde se puede usar un nombre."],["return","Finaliza la llamada y entrega un valor."],
  ["None","Valor que puede expresar ausencia de resultado."],["Desempaquetado","Asignación de elementos a varios nombres."],
  ["Contrato","Descripción de entradas, resultados y efectos de una función."],["Refactorizar","Reorganizar el código manteniendo su comportamiento observable."]
];
function extra(){
  const sol=abrir("Comparar con una solución",codigo('def ultima(datos):\n    if datos:\n        return datos[-1]\n    return "Ninguna"\nprint(ultima([]))\nprint(ultima(["A", "B"]))'));
  sol.hidden=true;
  sol.dataset.solucion="";
  return bloque("turno","Transferencia","Recupera la última acción",
    p('En labs/extra09.py define ultima(datos). Con if devuelve el último elemento si hay datos y "Ninguna" en caso contrario. Imprime ultima([]) y ultima(["A", "B"]) en líneas separadas.'),
    vistaArchivo("extra09"),salida("Ninguna\nB"),comando("python labs/extra09.py"),comando("python comprobar.py lab extra09"),
    el("div",{class:"v-res","data-lab":"extra09","aria-live":"polite"}),sol);
}
function contenido(g,k){
  if(g===0){
    if(!k)return mapa(lecciones,micro,"Tu menú ya funciona. Aprende a separar la lectura, los cálculos y la presentación para poder usar una herramienta sin recorrer toda la sesión.","Visor de funciones");
    if(k===9)return visor();
    if(k===10)return bloque("teoria","Resumen","Funciones",listaDefiniciones(glosario.map(([termino,texto])=>({termino,texto}))),el("a",{href:conectar},"Continuar con el proyecto →"));
    return clase(k,lecciones);
  }
  if(g===1){
    if(!k)return inicio();
    if(k<=4)return proyecto(k);
    return k===13?extra():practica(k-4,lecciones,"09");
  }
  if(!k)return [p("Sigue el recorrido de una llamada y distingue el valor que vuelve del texto que se ve."),
    prediccion("pf09-inicio",{pregunta:"¿Qué se imprime?",codigo:'def valor():\n    return 5\nn = valor()\nprint(n + 2)',opciones:["5 y 7","7","None"],correcta:1,explicacion:"El 5 se guarda en n. Solo se imprime el resultado de la suma."},{etiqueta:"Diagnóstico"}),
    el("a",{href:raiz+"repaso/10"},"Ir a la evaluación final →")];
  if(k===9)return [p("Predice el retorno y la salida antes de abrir cada resultado."),
    ...[3,4,5,8].map(n=>bloque("ejemplo","Predicción · "+n,lecciones[n-1].titulo,
      lecciones[n-1].cambios.map(([t,c,s,d,datos])=>[p(t),codigo(c),datos?p("Responde "+datos.join(" → ")):null,abrir("Comprobar",salida(s),p(d))])))];
  if(k===10)return [evaluacion(examen,lecciones,micro,"final-09-"),preguntaAbierta("pf09-cierre",{
    pregunta:"¿Cómo usarías convertir desde un agente que ya recibe la temperatura en grados Celsius?",
    puntos:["Pasaría el número como argumento sin pedirlo por teclado.","La función devolvería un número en Fahrenheit.","El agente decidiría si mostrar el dato o usarlo en otro cálculo."]})];
  return repaso(k,lecciones,"09",micro);
}
export const funciones={lecciones,retos,claves,micro,conectar,contenido,objetivos,mision};
