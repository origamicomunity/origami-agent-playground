import { el, poner, rico } from "../dom.js";
import { bloqueCodigo, comando } from "../codigo.js";
import { bloque, prediccion, preguntaAbierta, listaDefiniciones } from "../piezas.js";
import { panelConexion } from "../puente.js";
import { lecciones } from "../entrada.js";
import { sesiones, datosReto, conversacion, fragmentos, informe } from "../sesion.js";
import { clase, mapa, practica, repaso, vistaArchivo, evaluacion } from "./estudio.js";

const raiz="#/foundations/06/";
const conectar=raiz+"practica";
const micro=n=>raiz+"teoria/"+n;
const p=t=>el("p",null,rico(t));
const codigo=t=>bloqueCodigo(t.split("\n"));
const salida=t=>el("pre",{class:"u-terminal",tabindex:0},t);
const abrir=(t,...h)=>el("details",{class:"revelar"},el("summary",null,t),h);
const retos=["Pregunta el nombre","Lee los dos números","Entrega un informe"];
const mision="Entrega final · Terminal interactiva";
const claves=["6.1","6.2","6.3"];
const objetivos=["Lecturas en orden","Nombre en la ficha y el saludo","Dos conversiones a entero",
  "Calculadora con datos recibidos","Informe personalizado","Reparto con sobrante","Reparto exacto","Menos piezas que un grupo"];

function visor(){
  const preguntas=["Nombre","Piezas","Por grupo"];
  const valores=[];
  const panel=el("div");
  const terminal=el("div",{"aria-live":"polite",class:"u-terminal"});
  const campo=el("input",{type:"text",autocomplete:"off",maxlength:32,id:"respuesta-06"});
  const etiqueta=el("label",{for:"respuesta-06"});
  const enviar=el("button",{type:"submit"},"Enviar ↵");
  const aviso=el("div",{role:"status",class:"v-res"});
  const formulario=el("form",{class:"entrada-form",onsubmit:e=>{
    e.preventDefault();
    const n=valores.length;
    if(n>=3)return;
    const texto=campo.value;
    if(n===0&&!texto.trim()){poner(aviso,"Enter sin texto devuelve una cadena vacía. Prueba con un nombre ficticio.");return;}
    if(n>0){
      if(!/^[+-]?[0-9]+$/.test(texto.trim())){
        poner(aviso,"Esta simulación usa enteros escritos con dígitos. Prueba con 17. Con una palabra o 3.5, int produciría ValueError.");return;
      }
      if(n===2&&Number(texto)===0){poner(aviso,"int devuelve 0 correctamente. Al calcular grupos aparecería ZeroDivisionError. Prueba otro tamaño.");return;}
      if(Number(texto)<1||Number(texto)>999){poner(aviso,"Para este ejemplo usa una cantidad entre 1 y 999.");return;}
    }
    valores.push(texto);
    campo.value="";
    pintar();
    if(n<2)campo.focus();
  }},etiqueta,campo,enviar);
  const lineas=[fragmentos[0],...fragmentos[1].split("\n"),"grupos = primero // segundo","resto = primero % segundo",fragmentos[2]];
  function pintar(){
    const n=valores.length;
    const [nombre,a,b]=valores;
    const grupos=Math.floor(Number(a)/Number(b));
    const resto=Number(a)%Number(b);
    formulario.hidden=n===3;
    etiqueta.textContent=preguntas[n]||"";
    campo.placeholder=["Ana Sol","17","4",""][n];
    campo.inputMode=n?"numeric":"text";
    poner(panel,bloqueCodigo(lineas,{claseDe:i=>i===(n===3?6:n+1)?"u-activa":""}));
    poner(terminal,...valores.map((v,i)=>el("div",null,preguntas[i]+": ",el("strong",null,v))),
      n===3?informe([nombre,Number(a),Number(b)]):preguntas[n]+": ▏");
    poner(aviso,p(n===0?"La primera llamada está esperando una línea.":n===1?"usuario contiene texto. Ahora empieza la segunda lectura.":
      n===2?"input recibió "+JSON.stringify(a)+". int guardó "+Number(a)+" en primero.":
      "La última lectura convirtió "+JSON.stringify(b)+" en "+Number(b)+". "+(grupos===1?"Se forma un grupo":"Se forman "+grupos+" grupos")+(resto===0?" sin sobrantes.":resto===1?" y sobra una pieza.":" y sobran "+resto+" piezas.")),
      el("div",{class:"valores-py"},["usuario","primero","segundo"].map((t,i)=>el("div",{class:i===n-1?"actual":""},el("span",null,t),el("code",null,i>=n?"Sin definir":i?Number(valores[i])+" · int":JSON.stringify(nombre)+" · str")))));
  }
  pintar();
  return bloque("ejemplo","Visor de entrada","Responde en la terminal",
    p("Simula tres llamadas a input. Usa un nombre ficticio y dos enteros del 1 al 999. Prueba 017 para ver cuándo desaparece el cero. El visor te deja corregir la respuesta. En tu archivo, un error sin manejar detiene el programa."),
    panel,terminal,formulario,aviso,el("div",{class:"u-tools"},el("button",{type:"button",onclick:()=>{valores.length=0;campo.value="";pintar();campo.focus();}},"Reiniciar sesión")));
}

function inicio(){
  return [bloque("aplicacion","Proyecto · main.py","Una calculadora para cada persona",
    p("Hasta ahora debías editar el archivo para cambiar el reparto. En esta unidad, cada persona introduce sus propios datos al ejecutar el programa y recibe un informe."),
    el("ol",{class:"arranque-ruta"},[...retos,mision].map((t,i)=>el("li",null,el("a",{href:conectar+"/"+(i+1)},t+" →")))),
    abrir("Comprobar mi punto de partida",p("Ejecuta la misión 05. Busca el saludo a Sofia y la calculadora con 17 y 4. Trabaja sobre ese mismo archivo."),comando("python main.py"),
      el("a",{href:"#/foundations/05/practica/4"},"Volver a la misión 05 →")),
    abrir("Ver una conversación completa",salida(conversacion(4)))),
    abrir("Conectar o cambiar de servidor",panelConexion(6)),
    bloque("teoria","Opcional","Ocho laboratorios",p("Entrena la lectura de datos en archivos separados sin modificar main.py."),el("a",{href:conectar+"/5"},"Ir al primer laboratorio →"))];
}

const tareas=[
  ["Sustituye el nombre fijo",[
    'Localiza usuario = "Sofia". Sustituye el texto fijo por una llamada a input con el mensaje "Nombre: " y guarda la respuesta en usuario.',
    "Haz la pregunta antes de preparar saludo y antes del primer print. Conserva la ficha y el saludo que ya usan usuario.",
    "Prueba con Nora, sin comillas. Comprueba que se ve en ambos lugares. Por ahora deja los valores 17 y 4 en la calculadora."
  ],"Cada mensaje termina en dos puntos y un espacio. Una sola lectura alimenta la ficha y el saludo.",3],
  ["Pide las cantidades al llegar a la calculadora",[
    'Después del panel de sesión, sustituye las dos asignaciones fijas de la calculadora. Usa los mensajes "Piezas: " y "Por grupo: " en ese orden, antes de imprimir la línea vacía del panel.',
    "Convierte cada respuesta con int y guarda los resultados en primero y segundo. Conserva las fórmulas y las líneas de salida de la unidad 05.",
    "Ejecuta con Leo, 10 y 5 en líneas separadas. Comprueba que hay dos grupos y no sobra ninguna pieza. Usa enteros positivos pequeños para estas pruebas."
  ],"Anida input dentro de int o lee primero en una variable de texto y conviértela después.",5],
  ["Relaciona la persona con su resultado",[
    "Al final de la calculadora, debajo de Revisar, agrega un print con el informe que ves en el ejemplo.",
    "Usa usuario, grupos y resto en esa llamada. No hagas más preguntas. Respeta los espacios alrededor de las barras verticales.",
    "Prueba con Leo, 10 y 5. Aprueba 6.3 antes de pasar a la misión."
  ],'Con varios argumentos, print añade un espacio. Empieza por "Informe de", usuario y después la etiqueta "| Grupos:".',7],
  ["Tres personas, un mismo archivo",[
    "Con 6.3 aprobado, ejecuta main.py tres veces sin editarlo. Cada fila corresponde a una ejecución. Pulsa Enter después de cada respuesta.",
    "Antes de probar, predice los grupos y el resto. Fíjate en el nombre con espacio, el reparto exacto y el caso en que no se completa un grupo.",
    "Ejecuta la comprobación final. El comprobador envía las tres series automáticamente y compara las salidas del mismo archivo."
  ],"Si el resultado conserva datos de otra persona, busca una asignación fija. Si corriges el archivo vuelve a aprobar 6.3.",8]
];

function tabla(k){
  const filas=k===4?sesiones:[datosReto(k)];
  return el("div",{class:"arranque-tabla"},el("table",null,
    el("thead",null,el("tr",null,["Nombre","Piezas","Por grupo"].slice(0,filas[0].length).map(t=>el("th",{scope:"col"},t)))),
    el("tbody",null,filas.map(f=>el("tr",null,f.map(v=>el("td",null,String(v))))))));
}
function proyecto(k){
  const [titulo,pasos,pista,tema]=tareas[k-1];
  const final=k===4;
  const detalle=abrir("Comparar solo las líneas de este reto",codigo(fragmentos[k-1]||""));
  detalle.hidden=true;
  detalle.dataset.solucion="";
  return [final?el("div",{class:"pf-entrega"},
    el("span",null,"CIERRE DEL CURSO   /   06"),
    el("h2",null,"Tu primera entrega"),
    p("Tu programa ya puede preparar un informe para otra persona. Comprueba tres repartos y entrega una copia que funcione fuera del proyecto."),
    el("ol",null,["Probar","Empaquetar","Verificar"].map((t,i)=>el("li",null,"0"+(i+1)+"  "+t)))):null,
    bloque("turno",final?"01 · Probar el mismo programa":"Reto 6."+k+" · main.py",titulo,
    final?el("a",{href:conectar+"/3"},"← Revisar el reto 6.3"):null,
    el("ol",{class:"arranque-pasos"},pasos.map(t=>el("li",null,rico(t)))),
    abrir("Consultar mi archivo guardado",vistaArchivo("main"))),
    bloque("ejemplo","Terminal 2","Ejecuta y responde",comando("python main.py"),
      p("Escribe cada dato sin comillas cuando aparezca su pregunta."),tabla(k),
      final?sesiones.map(d=>abrir("Ver sesión de "+d[0],salida(conversacion(k,d)))):
        [salida(k===1?"Usuario    : Nora\nBienvenido, Nora.":k===2?"Valores: 10 5\nGrupos completos: 2\nResto: 0":informe(datosReto(k))),
        abrir("Ver la conversación completa",salida(conversacion(k)))]),
    bloque("aplicacion",final?"02 · Empaquetar":"Comprobación automática",final?"Genera tu entrega":"Comprueba tu programa",
      p("Aquí el comprobador responde por ti. En la comparación verás solo lo que emite Python, sin el eco del teclado."),
      comando("python comprobar.py "+(final?"6":"6."+k)),
      final?el("div",{id:"u-informe","aria-live":"polite"},"Consultando el servidor…"):
      el("div",{class:"v-res","data-prueba":claves[k-1],"aria-live":"polite"},"Consultando el servidor…"),
      abrir("Pista",p(pista),el("a",{href:micro(tema)},"Repasar el concepto →")),
      final?null:[p("La solución aparece después del primer intento."),detalle]),
    final?bloque("aplicacion","03 · Verificar","Prueba el ZIP fuera del proyecto",
      p("Si las tres sesiones pasan, busca Terminal-Interactiva.zip junto a comprobar.py. Si ya tenías una entrega, usa el nombre numerado que aparece en la terminal."),
      p("Extrae el ZIP en una carpeta nueva. Abre una terminal allí, junto a main.py y README.md. Ejecuta el programa sin el comprobador."),
      comando("python main.py"),
      p("Prueba con Luz, 20 piezas y 4 por grupo. Usa enteros positivos. Antes de mirar el resultado, explica cuántos grupos completos esperas."),
      abrir("Contrastar mi informe",salida(informe(["Luz",20,4])),p("20 se reparte en 5 grupos de 4. No sobra ninguna pieza.")),
      p("Guarda el ZIP. Vuelve a la carpeta original para continuar con el menú en Foundations II."),
      el("a",{href:raiz+"repaso"},"Repasar antes de cerrar el curso →")):null];
}

const examen=[
  [2,'n = input("Nombre: ")',"Si escribes Ana, ¿qué queda en n?",["Nombre: Ana","Ana","None"],1,"Solo se guarda la línea recibida sin el salto final."],
  [4,'n = input()\nprint(len(n))',"Respondes 005. ¿Qué aparece?",["5","1","3"],2,"Los ceros pertenecen a la cadena."],
  [5,'a = input()\nb = input()\nprint(int(a) + int(b))',"Escribes 8 y luego 2. ¿Qué ves?",["10","82","TypeError"],0,"Cada operando se convierte antes de sumar."],
  [7,'a = int(input())\nb = int(input())\nprint(a % b)',"Respondes 3 y después 5. ¿Qué sobra?",["2","3","0"],1,"No cabe un grupo completo. Quedan las tres piezas."],
  [8,'n = int(input())\nprint(10 / n)',"Respondes dos. ¿Qué ocurre?",["EOFError","ZeroDivisionError","ValueError"],2,"La palabra dos llegó como texto, pero int no puede convertirla."]
];
const glosario=[
  ["Entrada estándar","Canal del que Python lee las respuestas. También se llama stdin."],
  ["input()","Lee una línea y devuelve una cadena sin el salto final."],
  ["Prompt","Mensaje que se muestra antes de esperar."],["Eco","Caracteres que la terminal muestra mientras escribes."],
  ["Conversión","Obtención de un valor de otro tipo mediante int o float, por ejemplo."],
  ["EOFError","Se agotó la entrada antes de poder leer otra línea."],
  ["ValueError","El contenido recibido no permite la conversión solicitada."],
  ["ZeroDivisionError","Un divisor igual a cero impide completar la operación."]
];
const transferenciaWeb={lab:"En labs/extra06.py lee destino y después el entero cajas sin mensajes. Muestra destino y la cantidad total de piezas si cada caja contiene seis. Escribe Lima y luego 4 en líneas distintas.",meta:"Lima 24",sol:'destino = input()\ncajas = int(input())\nprint(destino, cajas * 6)'};
function practicaWeb(k){
  if(k===13)return transferenciaWeb;
  const [titulo,pasos,pista,tema]=tareas[k-1];
  return {titulo,pasos,pista,tema,tabla:tabla(k),meta:conversacion(k),sol:k===4?null:fragmentos[k-1]};
}
function extra(){
  const sol=abrir("Comparar con una solución",codigo(transferenciaWeb.sol));
  sol.hidden=true;
  sol.dataset.solucion="";
  return bloque("turno","Transferencia","Prepara otro envío",
    p(transferenciaWeb.lab),
    vistaArchivo("extra06"),salida(transferenciaWeb.meta),comando("python labs/extra06.py"),comando("python comprobar.py lab extra06"),
    el("div",{class:"v-res","data-lab":"extra06","aria-live":"polite"}),sol);
}
function contenido(g,k){
  if(g===0){
    if(!k)return mapa(lecciones,micro,"Tu calculadora ya sabe operar. Ahora aprenderás a pedir un nombre y dos cantidades para que cada persona pueda usarla sin editar el archivo.","Visor de entrada");
    if(k===9)return visor();
    if(k===10)return bloque("teoria","Resumen","Entrada de datos",listaDefiniciones(glosario.map(([termino,texto])=>({termino,texto}))),el("a",{href:conectar},"Continuar con el proyecto →"));
    return clase(k,lecciones);
  }
  if(g===1){
    if(!k)return inicio();
    if(k<=4)return proyecto(k);
    return k===13?extra():practica(k-4,lecciones,"06");
  }
  if(!k)return [p("Predice qué guarda cada llamada antes de ejecutar el archivo."),
    prediccion("pf06-inicio",{pregunta:"Si respondes 4, ¿qué aparece?",codigo:"print(input() * 2)",opciones:["8","44","TypeError"],correcta:1,explicacion:"input devuelve texto y el entero 2 indica dos repeticiones."},{etiqueta:"Diagnóstico"}),
    el("a",{href:raiz+"repaso/10"},"Ir a la evaluación final →")];
  if(k===9)return [p("Predice qué imprime Python sin contar el eco del teclado."),
    ...[3,4,5,7].map(n=>bloque("ejemplo","Predicción · "+n,lecciones[n-1].titulo,
      lecciones[n-1].cambios.map(([t,c,s,d,datos])=>[p(t),codigo(c),p("Respuestas en orden · "+datos.map(v=>v?JSON.stringify(v):"Solo Enter").join(" → ")),abrir("Comprobar",salida(s),p(d))])))];
  if(k===10)return [evaluacion(examen,lecciones,micro,"final-06-"),preguntaAbierta("pf06-cierre",{
    pregunta:"¿Cómo evitarías que una respuesta de cero rompa la calculadora?",
    puntos:["La lectura y la conversión de cero son válidas.","Hay que comprobar el divisor antes de dividir.","En la unidad 07 podrás elegir qué hacer según la respuesta."]}),
    bloque("aplicacion","Fin de Python Foundations I","Del informe al menú",
      p("Conserva tu entrega y continúa en el mismo main.py. En la unidad 07 elegirás cuándo pedir las cantidades según la opción del menú."),
      el("a",{href:conectar+"/4"},"Revisar mi entrega final →"),
      el("p",null,el("a",{href:"#/cursos/python-foundations-ii"},"Abrir Python Foundations II →")))];
  return repaso(k,lecciones,"06",micro);
}
export const entrada={practicaWeb,lecciones,retos,claves,micro,conectar,contenido,objetivos,mision};
