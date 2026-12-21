import { el, poner, rico } from "../dom.js";
import { bloqueCodigo, comando } from "../codigo.js";
import { bloque, prediccion, preguntaAbierta, listaDefiniciones } from "../piezas.js";
import { panelConexion } from "../puente.js";
import { lecciones } from "../tipos.js";
import { ajustes, salidaPerfil, ejemploPerfil } from "../perfil.js";
import { clase, mapa, practica, repaso, vistaArchivo, evaluacion } from "./estudio.js";

const raiz="#/foundations/04/";
const conectar=raiz+"practica";
const micro=n=>raiz+"teoria/"+n;
const p=t=>el("p",null,rico(t));
const codigo=t=>bloqueCodigo(t.split("\n"));
const salida=t=>el("pre",{class:"u-terminal",tabindex:0},t);
const abrir=(t,...h)=>el("details",{class:"revelar"},el("summary",null,t),h);
const retos=["Recupera el ancho","Configura la sesión","Registra el estado"];
const mision="Misión final · Actualiza el perfil";
const claves=["4.1","4.2","4.3"];
const objetivos=["Versión como texto","Ancho convertido y marco","Arranque y saludo de Sofia",
  "Límite y pausa numéricos","Resumen con unidades","Estado lógico del arranque",
  "Historial sin comandos","Cambio de perfil"];

function visor(){
  const casos=[
    ["006","6","======","Los ceros iniciales desaparecen al convertir. Hay seis columnas."],
    ["ancho",null,null,"ValueError detiene la ejecución. La asignación de ancho no termina."],
    ["-3","-3","","La conversión funciona. La repetición da una cadena vacía y el marco queda sin barra."],
    ["3.0",null,null,"El punto decimal impide que int interprete esta cadena como un entero."],
    [" 4 ","4","====","Los espacios exteriores son válidos. El resultado es cuatro."]
  ];
  const panel=el("div",{"aria-live":"polite"});
  let actual=0,paso=0;
  const botones=casos.map(([t],i)=>el("button",{type:"button",onclick:()=>{actual=i;paso=0;pintar();}},JSON.stringify(t)));
  const atras=el("button",{type:"button",onclick:()=>{paso--;pintar();}},"← Anterior");
  const siguiente=el("button",{type:"button",onclick:()=>{paso++;pintar();}},"Siguiente línea →");
  function pintar(){
    const [dato,n,barra,nota]=casos[actual];
    const error=n===null&&paso===2;
    botones.forEach((b,i)=>{b.setAttribute("aria-pressed",String(i===actual));b.disabled=i===actual;});
    atras.disabled=paso===0;
    siguiente.disabled=error||paso===4;
    const valores=[paso?JSON.stringify(dato):null,paso>=2?n:null,paso>=3?JSON.stringify(barra):null];
    poner(panel,bloqueCodigo(['texto = '+JSON.stringify(dato),'ancho = int(texto)','barra = "=" * ancho','print("|" + barra + "|")'],{claseDe:i=>i===paso?"u-activa":""}),
      el("div",{class:"v-res"},el("strong",null,"Paso "+paso+" de 4"),
        p(error?nota:["Elige un dato y avanza por el programa.","texto recibe una cadena. Las comillas muestran sus límites.","int devuelve un entero y texto conserva el original.","La repetición crea una cadena de "+barra?.length+" caracteres.",nota][paso]),
        el("div",{class:"valores-py"},["texto","ancho","barra"].map((t,i)=>el("div",{class:i===paso-1?"actual":""},el("span",null,t),el("code",null,valores[i]??"Sin definir")))),
        salida(error?"ValueError: invalid literal for int() with base 10: '"+dato+"'":paso===4?"|"+barra+"|":"Sin salida")));
  }
  pintar();
  return bloque("ejemplo","Visor de conversiones","¿Qué llegará a la barra?",
    p("Cambia el texto inicial y sigue cada línea. Las barras verticales ayudan a distinguir una cadena vacía de una instrucción que nunca se ejecutó."),
    el("div",{class:"u-tools"},botones),panel,el("div",{class:"u-tools"},atras,siguiente,
    el("button",{type:"button",onclick:()=>{paso=0;pintar();}},"Reiniciar visor")));
}

function inicio(){
  return [bloque("aplicacion","Proyecto · main.py","Un perfil para la terminal de Sofia",
    p("El equipo de producción envía los ajustes como texto. Tu tarea es conservar las etiquetas, convertir las cantidades y mostrar si la terminal ya está lista para recibir comandos."),
    el("ol",{class:"arranque-ruta"},[...retos,mision].map((t,i)=>el("li",null,el("a",{href:conectar+"/"+(i+1)},t+" →")))),
    abrir("Comprobar mi punto de partida",p("Ejecuta el archivo de la misión 03. Busca ORIGAMI TERMINAL v2.0, 56 columnas, tres módulos y el saludo a Sofia."),comando("python main.py"),
      el("a",{href:"#/foundations/03/practica/4"},"Volver a la misión 03 →")),
    abrir("Ver el perfil terminado",salida(salidaPerfil(4)))),
    abrir("Conectar o cambiar de servidor",panelConexion(4)),
    bloque("teoria","Opcional","Ocho laboratorios",p("Cada laboratorio tiene su propio archivo. Puedes practicar sin cambiar main.py."),el("a",{href:conectar+"/5"},"Ir al primer laboratorio →"))];
}

const tareas=[
  ["Recibe el ancho como texto",[
    'Abre el main.py de la misión 03. Sustituye ancho = 56 por una asignación a ancho_texto con el valor de la tabla.',
    "Convierte ancho_texto con int y guarda el resultado en ancho antes de calcular barra, separador y el título centrado.",
    "Conserva version como texto. Tu salida debe seguir teniendo 56 columnas. Si tienes dudas, prueba con type. Retira las impresiones de diagnóstico antes de comprobar."
  ],"La cadena original tiene tres caracteres. Solo debes usar el entero resultante en la repetición y en center.",3],
  ["Añade el límite y la pausa",[
    "Agrega los dos ajustes de la tabla. Convierte limite_texto a un entero llamado limite y pausa_texto a un decimal llamado pausa.",
    'Crea resumen con + y str a partir de ambas cantidades. Usa el texto exacto del ejemplo, incluido el punto medio · entre las dos medidas.',
    "Tras la última barra de la bienvenida añade una línea vacía, el título AJUSTES DE SESIÓN, el separador de guiones y resumen. La pausa solo se muestra."
  ],'Usa str(limite) para obtener "5" y str(pausa) para obtener "1.5". Conserva los espacios junto a las unidades.',5],
  ["Distingue el arranque del historial",[
    "Antes de las cargas, asigna False a en_marcha y None a ultimo. Justo después de mostrar Iniciando, imprime la línea En marcha con ese booleano.",
    "Al pasar a Operativo, reasigna True a en_marcha antes de mostrar el estado final. Debajo del resumen de sesión, imprime el indicador actualizado y el valor de ultimo.",
    "Para Hay comando usa isinstance(ultimo, str) dentro del último print. Aprueba 4.3 para guardar una referencia de tus instrucciones antes de la misión."
  ],"Las comillas harían de None un comando de texto. Con None sin comillas, isinstance devuelve False.",7],
  ["Actualiza la terminal a la versión 2.10",[
    "Con el reto 4.3 aprobado, prueba temporalmente la palabra ancho en ancho_texto. Ejecuta main.py y localiza el ValueError. Prueba después -3 entre comillas y observa el marco.",
    "Aplica los cuatro valores nuevos de la tabla. Conserva las instrucciones y las conversiones del reto 4.3.",
    "Verifica las 64 columnas, las 8 operaciones y los 0.75 segundos. La etiqueta 2.10 debe mantener el último cero. El historial empieza vacío."
  ],"Si cambiaste una fórmula, vuelve a probar 4.3 con los cuatro valores originales antes de entregar.",8]
];

function tabla(k){
  const filas=k===1?ajustes.slice(0,2):k===2?ajustes.slice(2):ajustes;
  return el("div",{class:"arranque-tabla"},el("table",null,
    el("thead",null,el("tr",null,["Variable","Texto inicial",...(k===4?["Perfil nuevo"]:[])].map(t=>el("th",{scope:"col"},t)))),
    el("tbody",null,filas.map(f=>el("tr",null,f.slice(0,k===4?3:2).map((v,i)=>
      el(i?"td":"th",i?null:{scope:"row"},el("code",null,i?JSON.stringify(v):v))))))));
}
function proyecto(k){
  const [titulo,pasos,pista,tema]=tareas[k-1];
  const final=k===4;
  const detalle=abrir("Comparar con una solución",codigo(ejemploPerfil(k)));
  detalle.hidden=true;
  detalle.dataset.solucion="";
  const filas=salidaPerfil(k).split("\n");
  return [bloque("turno",final?"Misión final · main.py":"Reto 4."+k+" · main.py",titulo,
    final?el("a",{href:conectar+"/3"},"← Revisar el reto 4.3"):null,
    k!==3?tabla(k):null,el("ol",{class:"arranque-pasos"},pasos.map(t=>el("li",null,rico(t)))),
    p("Mantén un print por línea, también para las líneas vacías."),
    abrir("Consultar mi archivo guardado",vistaArchivo("main"))),
    bloque("ejemplo","Terminal",k===1?"Cabecera esperada":"Ajustes de sesión",
      k===3?salida(filas.slice(13,16).join("\n")):null,
      salida((k===1?filas.slice(0,3):filas.slice(filas.indexOf("AJUSTES DE SESIÓN"))).join("\n")),
      abrir("Comparar la salida completa",salida(filas.join("\n")))),
    bloque("aplicacion","Terminal 2","Guarda, ejecuta y comprueba",comando("python main.py"),comando("python comprobar.py "+(final?"4":"4."+k)),
      final?el("div",{id:"u-informe","aria-live":"polite"},"Consultando el servidor…"):
      el("div",{class:"v-res","data-prueba":claves[k-1],"aria-live":"polite"},"Consultando el servidor…"),
      abrir("Pista",p(pista),el("a",{href:micro(tema)},"Repasar el concepto →")),
      final?null:[p("La solución aparece después del primer intento."),detalle])];
}

const examen=[
  [1,'x = "12"\ny = int(x)\nprint(type(x))',"¿Qué tipo conserva x?",["int","str","float"],1,"El entero queda en y. La asignación de x no cambia."],
  [4,'print(float("0.50") * 2)',"¿Qué muestra la medida?",["0.500.50","1.0","1"],1,"Multiplicar un float por el entero dos da otro float."],
  [5,'print(str(8) + str(2))',"¿Qué resultado obtienes?",["82","10","TypeError"],0,"Primero se convierten los dos números en cadenas."],
  [6,'print(bool("False"), bool(None))',"¿Qué aparece?",["False False","True True","True False"],2,"La cadena contiene caracteres. None tiene valor lógico falso."],
  [8,'ancho = int("0")\nprint(len("-" * ancho))',"¿Qué ocurre con el marco?",["ValueError","Imprime 0","TypeError"],1,"La conversión tiene éxito pero la barra está vacía."]
];
const glosario=[
  ["Tipo","Determina qué operaciones admite un valor."],["str","Texto, incluso cuando contiene dígitos."],
  ["int","Número entero."],["float","Número de punto flotante para representar medidas con fracciones."],
  ["bool","Tipo de True y False."],["None","Valor de tipo NoneType que puede expresar ausencia."],
  ["type","Devuelve el tipo concreto de un valor."],["isinstance","Comprueba si un valor pertenece a un tipo o a uno derivado."],
  ["Conversión","Obtiene un valor de otro tipo cuando es posible."],["Validación","Comprueba si el dato cumple las reglas del programa."],
  ["TypeError","La operación recibió un tipo incompatible."],["ValueError","El tipo es admisible pero el contenido resulta inadecuado."]
];
const transferenciaWeb={lab:'En labs/extra04.py convierte "2.50" con float y guarda el resultado en peso. Usa str y + para añadir la unidad.',meta:"2.5 kg",sol:'peso = float("2.50")\nprint(str(peso) + " kg")'};
function practicaWeb(k){
  if(k===13)return transferenciaWeb;
  const [titulo,pasos,pista,tema]=tareas[k-1];
  return {titulo,pasos,pista,tema,tabla:k!==3?tabla(k):null,meta:salidaPerfil(k),sol:k===4?null:ejemploPerfil(k)};
}
function extra(){
  const sol=abrir("Comparar con una solución",codigo(transferenciaWeb.sol));
  sol.hidden=true;
  sol.dataset.solucion="";
  return bloque("turno","Transferencia","Prepara una etiqueta de envío",
    p(transferenciaWeb.lab),
    vistaArchivo("extra04"),salida(transferenciaWeb.meta),comando("python labs/extra04.py"),comando("python comprobar.py lab extra04"),
    el("div",{class:"v-res","data-lab":"extra04","aria-live":"polite"}),sol);
}
function contenido(g,k){
  if(g===0){
    if(!k)return mapa(lecciones,micro,"Sofia recibe todos los ajustes como texto. Descubre qué datos deben conservar sus caracteres y cuáles necesitan convertirse para que el programa pueda usarlos.","Visor de conversiones");
    if(k===9)return visor();
    if(k===10)return bloque("teoria","Resumen","Tipos y conversiones",listaDefiniciones(glosario.map(([termino,texto])=>({termino,texto}))),el("a",{href:conectar},"Continuar con el proyecto →"));
    return clase(k,lecciones);
  }
  if(g===1){
    if(!k)return inicio();
    if(k<=4)return proyecto(k);
    return k===13?extra():practica(k-4,lecciones,"04");
  }
  if(!k)return [p("Responde primero sin ejecutar el ejemplo. Luego contrasta tus predicciones con Python."),
    prediccion("pf04-inicio",{pregunta:"¿Cuántos signos se imprimen?",codigo:'ancho = "4"\nprint("=" * ancho)',opciones:["Cuatro","Uno","Ninguno, hay un TypeError"],correcta:2,explicacion:"El segundo valor es una cadena. Usa int para obtener la cantidad."},{etiqueta:"Diagnóstico"}),
    el("a",{href:raiz+"repaso/10"},"Ir a la evaluación final →")];
  if(k===9)return [p("Antes de abrir cada resultado, anticipa el tipo, el valor y la salida."),
    ...[2,4,6,8].map(n=>bloque("ejemplo","Predicción · "+n,lecciones[n-1].titulo,
      lecciones[n-1].cambios.map(([t,c,s,d])=>[p(t),codigo(c),abrir("Comprobar",salida(s),p(d))])))];
  if(k===10)return [evaluacion(examen,lecciones,micro,"final-04-"),preguntaAbierta("pf04-cierre",{
    pregunta:'¿Por qué conservarías "2.10" como texto pero convertirías "064" y "0.75"?',
    puntos:["La versión es una etiqueta y perdería el cero final.","El ancho requiere un entero y la pausa admite fracciones.","Convertir el ancho no garantiza que el título quepa."]})];
  return repaso(k,lecciones,"04",micro);
}
export const tipos={practicaWeb,lecciones,retos,claves,micro,conectar,contenido,objetivos,mision};
