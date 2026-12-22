import { el, poner, rico } from "../dom.js";
import { bloqueCodigo, comando } from "../codigo.js";
import { bloque, conId, indiceNiveles, prediccion, preguntaAbierta, tablaTrazado, listaDefiniciones } from "../piezas.js";
import { leerPrefs } from "../estado.js";
import { lecciones } from "../microlecciones.js";

export const micro = n => "#/foundations/01/teoria/"+n;
const p=t=>el("p",null,rico(t));
const terminal=t=>el("pre",{class:"u-terminal",tabindex:0},t);
const code=t=>bloqueCodigo(t.split("\n"));
const abre=(t,...h)=>el("details",{class:"revelar"},el("summary",null,t),h);
const ruta=(n,t)=>el("a",{href:micro(n)},t);
const lab=(id)=>el("div",{"data-lab":id,class:"v-res","aria-live":"polite"},"Esperando tu primera prueba…");

function solucion(...args){
  const detalle=abre(...args);
  detalle.dataset.solucion="";
  detalle.hidden=true;
  return detalle;
}
const pistas=["¿En qué orden se leen las líneas del archivo?", "Compara el nombre de la función con el del ejemplo.", "Decide qué comillas deben verse en la terminal.", "Separa la operación escrita de la operación calculada.", "Observa qué signos quedan fuera de las comillas.", "Busca los dos huecos entre los tres números.", "Localiza el cursor justo después de Modo.", "Empieza por la llamada interior."];
function respuestas(datos){
  if(!datos)return null;
  return el("div",{class:"v-res"},el("strong",null,"Lo que escribes · Enter después de cada línea"),
    el("ol",null,datos.map(d=>el("li",null,d===""?"Solo Enter":el("code",{class:"entrada-literal"},d)))),
    p("La salida del ejemplo incluye los mensajes de Python y omite el eco del teclado."));
}
function anatomia(l){
  const codigo=el("div",{class:"v-codigo","aria-label":"Explora cada parte del código"});
  const detalle=el("div",{class:"v-detalle","aria-live":"polite"});
  function elegir(i){
    [...codigo.children].forEach((b,k)=>b.setAttribute("aria-pressed",String(i===k)));
    poner(detalle,el("span",{class:"v-num"},"Parte "+(i+1)+" de "+l.partes.length),p(l.partes[i][1]));
  }
  l.partes.forEach(([t],i)=>codigo.append(el("button",{type:"button",onmouseenter:()=>elegir(i),onfocus:()=>elegir(i),onclick:()=>elegir(i),"aria-label":"Parte "+(i+1)+" "+t},t)));
  elegir(0);
  return [p("Toca cada fragmento o recórrelo con la tecla Tab para ver su función."),codigo,detalle];
}
export function mapa(temas=lecciones,enlace=micro,intro=null,visor="Visor de ejecución"){
  return [p(intro||"Explora las ocho microlecciones de print(). Para escribir código abre Práctica. Cuando quieras comprobar lo aprendido, entra en Preguntas de repaso."),
    el("ol",{class:"rejilla-conceptos"},temas.map((l,i)=>el("li",null,
      el("a",{href:enlace(i+1),class:"tarjeta-concepto"},el("span",{class:"concepto-num"},String(i+1).padStart(2,"0")),
        el("span",{class:"tarjeta-texto"},el("strong",null,l.titulo),el("span",{class:"sub"},l.pregunta)))))),
    el("a",{class:"chip-python",href:enlace(9)},visor+" →")," ",el("a",{href:enlace(10)},"Glosario →")];
}
export function clase(n,temas=lecciones,proyecto="Python Command Center"){
  const l=temas[n-1];
  const items=["Idea","Anatomía","Paso a paso","Variaciones","Proyecto"];
  const secciones=[
    bloque("teoria","01 · El concepto",null,l.teoria.map(p)),
    bloque("ejemplo","02 · Parte por parte","Explora la instrucción",anatomia(l)),
    bloque("partes","03 · Ejecución","Del archivo a la terminal",code(l.ejemplo),
      respuestas(l.entrada),terminal(l.salida),tablaTrazado({columnas:["Paso","Qué sucede"],filas:l.pasos})),
    bloque("prueba","04 · Variaciones","Cómo cambia la salida",
      l.cambios.map(([t,c,s,d,datos])=>el("div",null,p(t),code(c),respuestas(datos),abre("Ver resultado y explicación",terminal(s),p(d)))),
      el("h3",null,"Detecta el problema"),code(l.error[0]),respuestas(l.error[3]),abre("Diagnóstico y reparación",p(l.error[1]+" · "+l.error[2]))),
    bloque("aplicacion","05 · En el proyecto",proyecto,p(l.puente))];
  return [indiceNiveles(items.map((t,i)=>["v"+i,t])),bloque("problema","El problema",l.pregunta,p(l.problema)),secciones.map((s,i)=>conId("v"+i,s))];
}
export function practica(n,temas=lecciones,unidad="01",carpeta="origami-python-foundations",interprete="python"){
  const l=temas[n-1],id=/^extra[0-9]{2}$/.test(unidad)?unidad:unidad+"."+n,archivo="labs/"+id+".py";
  return bloque("turno","Laboratorio "+id,"Practica en "+archivo,
      p("Abre "+archivo+" en el editor. Trabaja en ese archivo y guarda los cambios."),p(l.lab),vistaArchivo(id),respuestas(l.datos),
      el("p",{class:"codigo-titulo"},"Salida esperada"),terminal(l.meta),
      p("En la segunda terminal de "+carpeta+" ejecuta primero tu archivo y después la prueba."),
      comando(interprete+" "+archivo),l.datos?p("La prueba siguiente envía las respuestas automáticamente."):null,comando(interprete+" comprobar.py lab "+id),lab(id),
      abre("Pista 1 · Dónde mirar",p(l.orientacion||pistas[n-1]),abre("Pista 2 · Qué cambiar",p(l.pista))),
      solucion("Comparar con una solución",code(l.sol),p("Vuelve a escribir el ejemplo sin mirar.")));
}
export function vistaArchivo(id,reto=""){
  return el("div",null,el("p",{class:"codigo-titulo"},"Tu código guardado · "+(id==="main"?"main.py":"labs/"+id+".py")),el("div",{id:"pf-archivo","data-archivo":id,"data-reto":reto||id},"Leyendo archivo…"));
}
export function repaso(n,temas=lecciones,unidad="01",enlace=micro){
  const l=temas[n-1],id=unidad+"."+n;
  const [codigo,pregunta,opciones,correcta,explicacion]=l.quiz;
  return [prediccion("v2-"+id,{codigo,pregunta,opciones,correcta,explicacion},{etiqueta:"Predicción · "+id}),
    preguntaAbierta("v2-"+id,{pregunta:l.reflexion,puntos:l.claves}),el("a",{href:enlace(n)},"Volver a la explicación →")];
}
export function diagnostico(){
  return prediccion("v2-inicio",{pregunta:"Has editado el saludo. ¿Qué haces para ver el cambio?",opciones:["Recargo la guía","Guardo main.py y lo ejecuto en la terminal","Escribo python3 main.py dentro del archivo"],correcta:1,explicacion:"El editor guarda tus instrucciones. El intérprete ejecuta la versión guardada. La guía muestra la información de las pruebas."},{etiqueta:"Diagnóstico · Sin calificación"});
}
export function taller(){
  return bloque("prueba","Taller de errores","Lee la última línea y localiza la causa",
    p("Busca el tipo de error al final del mensaje. Sube hasta la línea del archivo que señala Python. Cambia una cosa y prueba de nuevo."),
    [["Print(\"Hola\")","NameError","Python no reconoce Print. Comprueba primero mayúsculas y luego comillas.",'print("Hola")'],
    ['print("Menú"',"SyntaxError","Falta el cierre de la llamada. La línea señalada puede estar después del fallo.",'print("Menú")'],
    ['print("Total " + 5)',"TypeError","Aquí + intenta combinar texto y número. Prueba con dos argumentos.",'print("Total", 5)'],
    ['print("A", end="")\nprint("B")',"AB","El programa termina sin error, pero queremos dos líneas. Revisa el final de la primera llamada.",'print("A")\nprint("B")']].map(([c,t,d,r])=>el("div",null,code(c),terminal(t),abre("Ver el diagnóstico y una reparación",p(d),code(r)))),
    ruta(8,"Repasar salida y retorno →"));
}
const examen=[
  [1,'print("A")\n# print("B")\nprint("C")',"¿Qué se ve al final?",["A","B","C"],2,"La línea central es un comentario."],
  [3,'print("a,b", "c")',"¿Cuántos argumentos hay?",["Uno","Dos","Tres"],1,"Solo la coma exterior separa argumentos."],
  [4,'print("8" + "1", 8 + 1)',"¿Qué muestra la terminal?",["81 9","9 9","81 81"],0,"La primera expresión une texto y la segunda suma."],
  [6,'print("A", "B", sep="-", end="!")\nprint("C")',"¿Qué queda en la primera línea?",["A-B!","A-B!C","A!B-C"],1,"El signo final reemplaza el salto. C continúa en esa línea."],
  [8,'print(print(6 + 2))',"¿Qué entrega la llamada interior a la exterior?",["8","El texto 8","None"],2,"El cálculo da 8. La llamada interior muestra ese valor y devuelve None."]];
export function evaluacion(preguntas=examen,temas=lecciones,enlace=micro,prefijo="final-py-"){
  const resumen=el("div",{class:"v-res","aria-live":"polite"});
  function refrescar(){
    const r=leerPrefs().predicciones;
    const contestadas=preguntas.filter((_,i)=>r[prefijo+i]!==undefined).length;
    const fallos=preguntas.filter((q,i)=>r[prefijo+i]!==undefined&&r[prefijo+i]!==q[4]);
    poner(resumen,el("strong",null,contestadas+"/"+preguntas.length+" respuestas · "+(contestadas-fallos.length)+(contestadas-fallos.length===1?" correcta":" correctas")),
      fallos.map(q=>el("div",null,el("a",{href:enlace(q[0])},"Repasar "+temas[q[0]-1].titulo))));
  }
  refrescar();
  return bloque("actividad","Evaluación conceptual","¿Qué puedes explicar sin abrir tu editor?",
    p("Contesta las cinco preguntas. Puedes volver a intentarlo después de repasar. El resumen refleja tu última elección y se guarda en este navegador."),
    preguntas.map(([n,codigo,pregunta,opciones,correcta,explicacion],i)=>prediccion(prefijo+i,{codigo,pregunta,opciones,correcta,explicacion},{etiqueta:"Pregunta "+(i+1)+" de "+preguntas.length,alResponder:refrescar})),resumen);
}
export function transferencia(){
  return bloque("turno","Transferencia · Sin plantilla","Añade una opción de menú",
    p("Abre labs/extra.py. En dos llamadas muestra la línea siguiente. La primera recibe 1 y Saludar y utiliza sep y end. La segunda agrega el estado. Conserva los espacios alrededor de la raya."),
    vistaArchivo("extra"),terminal("1. Saludar – disponible"),comando("python comprobar.py lab extra"),lab("extra"),
    solucion("Comparar después de intentarlo",code('print(1, "Saludar", sep=". ", end=" – ")\nprint("disponible")')));
}
export function cierreExtra(){return preguntaAbierta("v2-extra",{pregunta:"Si cambias el estado a ocupado, ¿qué parte se conserva? Explica cómo lo resolviste y qué ayuda necesitaste.",puntos:["La primera llamada controla el número, la separación y la posición del cursor.","Solo cambia el argumento de la segunda llamada.","Intenta repetirlo mañana sin consultar la solución."]});
}
export function glosario(){
  return bloque("teoria","Resumen y glosario","De la instrucción al resultado",
    p("Python lee el archivo, evalúa los argumentos y llama a print. La función separa los valores con sep, añade end y devuelve None."),
    listaDefiniciones([["Sintaxis","Reglas para escribir código que Python pueda interpretar."],["Intérprete","Programa que lee y ejecuta las instrucciones."],["Función","Operación reutilizable con un nombre."],["Llamada","Petición para que se ejecute una función."],["Argumento","Valor que entregas al llamar a una función."],["Parámetro","Nombre que permite indicar qué valor recibe la función."],["Cadena","Secuencia de caracteres."],["Expresión","Código que se evalúa para obtener un valor."],["stdout","Salida estándar donde se escribe el mensaje."],["Retorno","Valor que una función entrega a quien la llamó."],["None","Valor especial que representa la ausencia de un resultado útil."]].map(([termino,texto])=>({termino,texto}))),
    document.getElementById("pf-print-referencia").content.cloneNode(true));
}
