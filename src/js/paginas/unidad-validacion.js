import { el, poner, rico } from "../dom.js";
import { bloqueCodigo, comando } from "../codigo.js";
import { bloque, prediccion, preguntaAbierta, listaDefiniciones } from "../piezas.js";
import { panelConexion } from "../puente.js";
import { ejemploPerfil } from "../perfil.js";
import { fragmentos } from "../sesion.js";
import { ejemploFunciones } from "../herramientas.js";
import { lecciones } from "../validacion.js";
import { casosValidacion, ejemploValidacion, pantallaValidacion } from "../recuperacion.js";
import { clase, mapa, practica, repaso, vistaArchivo, evaluacion } from "./estudio.js";

const raiz="#/foundations/10/";
const conectar=raiz+"practica";
const micro=n=>raiz+"teoria/"+n;
const p=t=>el("p",null,rico(t));
const codigo=t=>bloqueCodigo(t.split("\n"));
const salida=t=>el("pre",{class:"u-terminal",tabindex:0},t);
const abrir=(t,...h)=>el("details",{class:"revelar"},el("summary",null,t),h);
const retos=["Recupera la temperatura","Protege las dos cantidades","Cuenta solo los éxitos"];
const mision="Misión final · Una sesión sin reinicios";
const claves=["10.1","10.2","10.3"];
const objetivos=["Conversiones protegidas","Temperatura corregida","Entrada vacía y saludo","Dos lecturas independientes","Cero piezas y divisor cero","Errores consecutivos","Informe y consulta","Salida sin acciones"];

function visor(){
  const casos=[["Texto inválido","ocho","2"],["Divisor cero","8","0"],["Cero piezas","0","4"]];
  const lineas=['historial = []','for a, b in datos:','    try:','        x = int(a)','        y = int(b)',
    '    except ValueError:','        print("Usa números enteros.")','        continue','    if x < 0 or y <= 0:',
    '        print("Revisa las cantidades.")','        continue','    historial.append(x // y)','print(historial)'];
  let indice=0,paso=0;
  const panel=el("div"),estado=el("div",{class:"v-res","aria-live":"polite"});
  const botones=casos.map(([t],i)=>el("button",{type:"button",onclick:()=>{indice=i;paso=0;pintar();}},t));
  const atras=el("button",{type:"button",onclick:()=>{paso--;pintar();}},"← Anterior");
  const siguiente=el("button",{type:"button",onclick:()=>{paso++;pintar();}},"Siguiente paso →");
  function pintar(){
    const [,a,b]=casos[indice];
    const aviso=["Usa números enteros.","Revisa las cantidades.",""][indice];
    const lista=indice===2?"[0]":"[]";
    const ruta=[[1,"Se crea la lista."],[2,"Llega una pareja de textos."],[4,indice===0?"int falla. Se omite la segunda conversión.":"x recibe "+a+"."],
      ...(indice===0?[[6,"ValueError coincide con la captura."],[7,"Se muestra el aviso.",aviso],[8,"continue salta al siguiente intento.",aviso]]:
      [[5,"y recibe "+b+"."],[9,indice===1?"El divisor es cero.":"La condición es falsa. Cero piezas es válido."],
       ...(indice===1?[[10,"La división todavía no ha ocurrido.",aviso],[11,"Se omite el registro.",aviso]]:[[12,"La división produce cero. Se registra el resultado."]])]),
      [13,"No quedan parejas. Se imprime la lista de resultados.",(aviso?aviso+"\n":"")+lista]];
    const [n,nota,texto]=ruta[paso];
    botones.forEach((btn,i)=>{btn.disabled=i===indice;btn.setAttribute("aria-pressed",String(i===indice));});
    atras.disabled=paso===0;
    siguiente.disabled=paso===ruta.length-1;
    poner(panel,bloqueCodigo(['datos = [["'+a+'", "'+b+'"]]',...lineas],{claseDe:i=>i===n+1?"u-activa":""}));
    poner(estado,el("strong",null,"Paso "+(paso+1)+" de "+ruta.length+" · Línea "+(n+1)),p(nota),salida(texto||"Terminal vacía"));
  }
  pintar();
  return bloque("ejemplo","Visor de errores","¿Qué líneas se saltan?",
    p("Prueba cada pareja. En este ejemplo corto guardamos los cocientes. En el proyecto guardarás el nombre de la herramienta."),
    el("div",{class:"u-tools"},botones),panel,estado,el("div",{class:"u-tools"},atras,siguiente,
      el("button",{type:"button",onclick:()=>{paso=0;pintar();}},"Reiniciar visor")));
}

function inicio(){
  const base=ejemploPerfil(4).replace('usuario = "Sofia"',fragmentos[0])+"\n\n"+ejemploFunciones(3);
  return [bloque("aplicacion","Proyecto · main.py","Que un error no termine la sesión",
    p("Continúa con el archivo aprobado en la unidad 09. Mantén las cuatro funciones y las cinco opciones. Vas a cambiar cómo responde el menú cuando una persona se equivoca."),
    el("ol",{class:"arranque-ruta"},[...retos,mision].map((t,i)=>el("li",null,el("a",{href:conectar+"/"+(i+1)},t+" →")))),
    abrir("Comprobar mi punto de partida",p("Guarda una copia de main.py. Ejecuta Ana → 3 → 25 → 5 y busca 77.0. Repite con frío en lugar de 25. Antes del reto 10.1 aparecerá ValueError. Anota la línea que lo provoca."),
      comando("python main.py"),el("a",{href:"#/foundations/09/practica/4"},"Volver a la misión 09 →")),
    abrir("Necesito recuperar el código base de la 09",
      p("Si ya tienes tu entrega, sigue con ella. Si solo tienes el archivo inicial, guarda una copia antes de usar esta versión de referencia en main.py. Todavía contiene el fallo que vas a reparar."),
      codigo(base),comando("python comprobar.py 9.3"),comando("python comprobar.py 9")),
    abrir("Ver una sesión recuperada",salida(pantallaValidacion(casosValidacion(1)[0],true,false)))),
    abrir("Conectar o cambiar de servidor",p("Usa la carpeta que contiene labs/10.1.py. Si el servidor estaba abierto durante la actualización, reinícialo."),panelConexion(10)),
    bloque("teoria","Opcional","Ocho laboratorios",p("Practica cada concepto sin modificar el proyecto."),el("a",{href:conectar+"/5"},"Abrir laboratorio 10.1 →"))];
}
const tareas=[
  ["Una segunda oportunidad para Celsius",[
    "Localiza la opción 3. Dentro de esa rama abre un try y mueve un nivel hacia dentro solo la línea que lee Celsius con float(input(...)). Conserva el mensaje original.",
    "Alinea except ValueError: con try. Dentro del except imprime exactamente Temperatura inválida. y en la línea siguiente usa continue para volver al menú.",
    "Deja la llamada a convertir y la impresión de Fahrenheit después de la captura, a la altura de try. Si el dato falla, ninguna de las dos se ejecuta."
  ],"Si vuelve a aparecer la temperatura anterior, revisa que continue esté dentro del except.",3,0,"¿Cuántas veces aparece Fahrenheit?","Una sola vez. El intento con frío no llega a la fórmula."],
  ["Dos lecturas, un solo intento",[
    "En la opción 2 coloca las dos lecturas con int dentro de un mismo try. Respeta el orden Piezas y Por grupo. Si falla la primera lectura debe omitirse la segunda.",
    "Captura ValueError, imprime exactamente Usa números enteros. y vuelve al menú con continue. Mantén la llamada a calcular y el informe fuera de la zona protegida.",
    "Prueba una palabra en Piezas y luego 2.5 en Por grupo. En ambos casos espera el aviso y otra pregunta de opción. No redondees ni reemplaces una entrada por cero."
  ],"Si la terminal se adelanta una pregunta, revisa dónde termina el try. Ambas lecturas deben estar dentro.",6,2,"¿Cuántas veces aparece Por grupo?","Una vez. En el primer intento la palabra ocho interrumpe el try."],
  ["Un reparto rechazado no es una acción",[
    "En la 09, incluso un reparto rechazado llegaba al registro. Desde esta unidad solo cuentan las herramientas que terminan correctamente.",
    "Conserva calcular y su retorno None para cantidades negativas o un tamaño de grupo menor o igual a cero. Localiza el else que ya imprime Revisa las cantidades. y añade continue justo después del aviso, dentro del mismo else.",
    "Conserva una única llamada a historial.append al final de la vuelta. Comprueba que 8 y 0 se rechazan, que 0 y 4 sí producen un informe y que -1 y 2 no reemplazan el último éxito."
  ],"Distingue el primer cero del segundo. El divisor debe ser positivo. Las piezas pueden ser cero.",7,3,"¿Qué muestra el cierre tras los tres repartos?","Acciones: 1\nÚltima: Calcular"],
  ["Una sesión sin reinicios",[
    "Usa la misma versión aprobada en 10.3. Antes de ejecutar, anota qué intentos de Eva alcanzarán historial.append.",
    "En una sola ejecución escribe Eva → x → 3 → 2,5 → 2 → 8 → 0 → 3 → -2.5 → 2 → Solo Enter → 5. La coma en 2,5 es intencional. En Solo Enter deja Piezas vacío.",
    "Compara tu predicción con el cierre. Prueba también una salida inmediata y una consulta después de un reparto fallido. Al salir con 5 debe aparecer el resumen una sola vez.",
    "Ejecuta la misión y revisa los ocho objetivos. Si editas main.py, vuelve a aprobar 10.3 antes de repetir la misión."
  ],"Una opción desconocida, un ValueError y un reparto rechazado deben saltar el registro. Comprueba que la lista se crea antes del while.",8,4,"¿Qué queda en el historial de Eva?","Solo la conversión de -2.5 °C a 27.5 °F. El último intento vacío no la reemplaza."]
];

function proyecto(k){
  const [titulo,pasos,pista,tema,indice,pregunta,respuesta]=tareas[k-1];
  const final=k===4, casos=casosValidacion(k), ejemplo=casos[indice];
  const detalle=abrir("Comparar el bloque que sigue a los ajustes",codigo(ejemploValidacion(k)));
  detalle.hidden=true;
  detalle.dataset.solucion="";
  const secuencia=d=>d.flat().map(v=>v===""?"Solo Enter":String(v)).join(" → ");
  return [bloque("turno",final?"Misión final · main.py":"Reto 10."+k+" · main.py",titulo,
    final?el("a",{href:conectar+"/3"},"← Revisar el reto 10.3"):null,
    el("ol",{class:"arranque-pasos"},pasos.map(t=>el("li",null,rico(t)))),
    abrir("Consultar mi archivo guardado",vistaArchivo("main"))),
    bloque("ejemplo","Antes de ejecutar",pregunta,salida(secuencia(ejemplo)),abrir("Comparar mi predicción",p(respuesta))),
    bloque("ejemplo","Terminal 2","Prueba la sesión",comando("python main.py"),
      p("Pulsa Enter tras cada respuesta. Solo Enter indica una entrada vacía. Cada secuencia empieza con el nombre y termina con 5."),
      abrir("Ver la sesión completa de "+ejemplo[0],salida(pantallaValidacion(ejemplo))),
      p("Compara las sesiones de prueba sin la cabecera inicial."),
      casos.map(d=>abrir(secuencia(d),salida(pantallaValidacion(d,true,false))))),
    bloque("aplicacion","Comprobación automática","Comprueba tu programa",
      p("Se prueban las cuatro funciones de la 09 y el menú con entradas simuladas. Conserva las etiquetas, los espacios y los puntos de los avisos."),
      comando("python comprobar.py "+(final?"10":"10."+k)),
      final?el("div",{id:"u-informe","aria-live":"polite"},"Consultando el servidor…"):
      el("div",{class:"v-res","data-prueba":claves[k-1],"aria-live":"polite"},"Consultando el servidor…"),
      abrir("Pista",p(pista),el("a",{href:micro(tema)},"Repasar el concepto →")),
      final?null:[p("La solución aparece después del primer intento."),detalle])];
}

const examen=[
  [2,'print(float("-3"))\nprint(int("3.0"))',"¿Qué ocurre?",["Dos números","−3.0 y luego ValueError","Solo ValueError"],1,"La primera conversión acepta un signo. La segunda recibe texto con punto."],
  [3,'try:\n    int("x")\n    print(1)\nexcept ValueError:\n    print(2)\nprint(3)',"¿Qué se imprime?",["2 y 3","1 y 2","Solo 2"],0,"El fallo salta la línea de 1 y continúa debajo de la captura."],
  [4,'try:\n    n = int("0")\nexcept ValueError:\n    print("A")\nelse:\n    print("B")',"¿Qué aparece?",["A","Nada","B"],2,"La conversión de cero funciona."],
  [7,'def grupo(a, b):\n    if b <= 0:\n        return None\n    return a // b\nprint(grupo(0, 3), grupo(3, 0))',"¿Qué recibe print?",["None y None","0 y None","0 y 0"],1,"La segunda llamada evita la división."],
  [8,'h = []\nfor t in ["1", "x", "0"]:\n    try:\n        n = int(t)\n    except ValueError:\n        continue\n    h.append(n)\nprint(len(h), h[-1])',"¿Cómo termina?",["2 0","3 0","1 1"],0,"Solo x se descarta."]
];
const glosario=[
  ["Excepción","Señal que interrumpe la ejecución normal."],["Traceback","Rastro de las llamadas que llevaron al error."],
  ["ValueError","El tipo es compatible pero el valor resulta inadecuado."],["ZeroDivisionError","División o resto con divisor cero."],
  ["try","Delimita las instrucciones protegidas."],["except","Atiende una excepción del tipo indicado."],
  ["else de try","Se ejecuta si el bloque protegido finaliza normalmente."],["Validación","Comprueba que un dato cumpla las reglas del programa."],
  ["None","Señal de ausencia de resultado cuando así se acuerda."],["continue","Salta el resto de la vuelta actual."],
  ["break","Termina el bucle más cercano."],["Caso límite","Prueba en una frontera de la regla, como el cero."]
];
function extra(){
  const sol=abrir("Comparar con una solución",codigo('for i in range(3):\n    try:\n        n = int(input())\n    except ValueError:\n        continue\n    if n < 0:\n        continue\n    print(n)'));
  sol.hidden=true;
  sol.dataset.solucion="";
  return bloque("turno","Transferencia","Filtra una entrega de piezas",
    p("En labs/extra10.py usa for para leer tres líneas sin mensajes. Descarta los ValueError y los negativos con continue. Muestra cada entero aceptado, incluido el cero. Prueba con x → -1 → 4."),
    vistaArchivo("extra10"),salida("4"),comando("python labs/extra10.py"),comando("python comprobar.py lab extra10"),
    el("div",{class:"v-res","data-lab":"extra10","aria-live":"polite"}),sol);
}
function contenido(g,k){
  if(g===0){
    if(!k)return mapa(lecciones,micro,"Tu programa ya sabe calcular. Ahora aprenderá a recuperarse cuando alguien escriba un dato inesperado, sin perder el historial.","Visor de errores");
    if(k===9)return visor();
    if(k===10)return bloque("teoria","Resumen","Validación y errores",listaDefiniciones(glosario.map(([termino,texto])=>({termino,texto}))),el("a",{href:conectar},"Continuar con el proyecto →"));
    return clase(k,lecciones);
  }
  if(g===1){
    if(!k)return inicio();
    if(k<=4)return proyecto(k);
    return k===13?extra():practica(k-4,lecciones,"10");
  }
  if(!k)return [p("Sigue cada intento hasta el menú y decide qué acciones se registran."),
    prediccion("pf10-inicio",{pregunta:"¿Qué sucede al convertir?",codigo:'n = int("dos")\nprint(n)',opciones:["Se imprime 2","Se produce ValueError","Se imprime None"],correcta:1,explicacion:"int necesita una representación entera."},{etiqueta:"Diagnóstico"}),
    el("a",{href:raiz+"repaso/10"},"Ir a la evaluación final →")];
  if(k===9)return [p("Predice qué líneas se ejecutarán y qué quedará registrado."),
    ...[3,4,6,8].map(n=>bloque("ejemplo","Predicción · "+n,lecciones[n-1].titulo,
      lecciones[n-1].cambios.map(([t,c,s,d])=>[p(t),codigo(c),abrir("Comprobar",salida(s),p(d))])))];
  if(k===10)return [evaluacion(examen,lecciones,micro,"final-10-"),preguntaAbierta("pf10-cierre",{
    pregunta:"¿Cómo demostrarías que una entrada incorrecta no reemplaza el último éxito?",
    puntos:["Completaría una herramienta antes del error.","Provocaría un fallo y comprobaría que el menú regresa.","Al salir contrastaría la cantidad y el nombre de la última acción."]})];
  return repaso(k,lecciones,"10",micro);
}
export const validacion={lecciones,retos,claves,micro,conectar,contenido,objetivos,mision};
