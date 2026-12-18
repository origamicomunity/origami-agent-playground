import { panelConexion, conectar } from "../puente.js";
import { micro, clase, practica, vistaArchivo, repaso, diagnostico, cierreExtra, mapa, taller, evaluacion, transferencia, glosario } from "./estudio.js";
import { lecciones } from "../microlecciones.js";
import { el, poner, rico } from "../dom.js";
import { bloqueCodigo, comando } from "../codigo.js";
import { bloque, cabecera, listaDefiniciones, pieNavegacion, prediccion, preguntaAbierta, tablaTrazado } from "../piezas.js";
import { casos } from "../ejemplos-print.js";

const p = t => el("p", null, rico(t));
const codigo = texto => bloqueCodigo(texto.split("\n"));
const terminal = texto => el("pre", {class:"u-terminal",tabindex:0}, texto);
const abrir = (t,...hijos) => el("details",{class:"revelar"},el("summary",null,t),hijos);
const barra = "=".repeat(36);
const nombre = "PYTHON COMMAND CENTER";
const saludo = "Bienvenido a tu centro de comandos.";
const objetivo = [barra,"       "+nombre,barra,"",saludo].join("\n");
const solucion = objetivo.split("\n").map(s=>s?'print("'+s+'")':'print()').join("\n");
const retos = ["El título","El marco","La bienvenida"];
const claves = ["1.1","1.2","1"];
const check = n => comando("python comprobar.py 1."+n);
const pregunta = (n,pregunta,codigo,opciones,correcta,explicacion) =>
  prediccion("pf01-"+n,{pregunta,codigo,opciones,correcta,explicacion},{etiqueta:"Predicción "+n});
const pasos = [
  "Antes de empezar, el cursor espera al principio de la primera línea.",
  "Entre las dos palabras se escribe sep. Al terminar se escribe end. El cursor indica dónde empezará Center.",
  "Center se escribe donde quedó el cursor. El final predeterminado lleva el cursor a la línea siguiente.",
  "Sin argumentos, print() escribe solo el salto de línea. Por eso queda una fila vacía.",
  "Python calcula 2 + 3 y muestra 5. El espacio predeterminado separa la palabra y el número."
];

function visor() {
  let paso=0;
  const selector = (nombre, opciones) => el("label",null,nombre+" ",
    el("select",{onchange:pintar},opciones.map(([value,t])=>el("option",{value},t))));
  const sep=selector("sep",[["0","Espacio"],["1","Barra /"],["2","Sin espacio"]]);
  const end=selector("end",[["0","Salto de línea"],["1","Espacio"],["2","Sin espacio"]]);
  const pantalla=el("div",{"aria-live":"polite"});
  const boton=(t,accion)=>el("button",{class:"boton-suave",type:"button",onclick:()=>{accion();pintar();}},t);
  const atras=boton("← Atrás",()=>paso--), sigue=boton("Siguiente línea →",()=>paso++), reinicio=boton("Reiniciar",()=>paso=0);
  function pintar(){
    const caso=casos[3*Number(sep.querySelector("select").value)+Number(end.querySelector("select").value)];
    atras.disabled=paso===0; sigue.disabled=paso===4;
    poner(pantalla,bloqueCodigo(caso.lineas,{claseDe:n=>n===paso?"u-activa":""}),
      el("div",{class:"u-rotulo"},"Salida · Paso "+paso+" de 4"),
      terminal(caso.salidas[paso]+"▏"),p(pasos[paso]),
      paso ? tablaTrazado({columnas:["Dentro de print","Valor en este paso"],filas:[
        ["Argumentos",["",'"Python", "Command"','"Center"',"Sin argumentos",'"Opciones", 2 + 3 → 5'][paso]],
        ["Separador · sep",JSON.stringify(paso===1?caso.sep:" ")],
        ["Final · end",JSON.stringify(paso===1?caso.end:"\n")],
        ["Escrito en stdout",JSON.stringify(caso.salidas[paso].slice(caso.salidas[paso-1].length))],
        ["Valor devuelto","None"]]}) : null);
  }
  pintar();
  return bloque("ejemplo","Laboratorio · Salida paso a paso","¿Dónde aparecerá la siguiente palabra?",
    p("Avanza una línea y cambia los dos parámetros. La barra vertical marca el cursor. Compara el espacio entre palabras con el espacio que queda al final."),
    el("div",{class:"u-tools"},sep,end),pantalla,el("div",{class:"u-tools"},atras,sigue,reinicio),
    el("p",{class:"nota"},"Las nueve combinaciones se ejecutaron previamente con Python. Para probar tu propio código usa la terminal."));
}

function predice(){
  return [
    pregunta(1,"¿Qué se ve en la primera línea?",'print("Python", "Command", sep=" / ", end=" ")\nprint("Center")',
      ["Python / Command","Python / Command Center","Python Command / Center"],1,"sep se aplica dentro de la primera llamada. end deja un espacio antes de Center."),

    pregunta(2,"¿Qué valor aparece después de Total?",'print("Total", 7 + 3)',["7 + 3","73","10"],2,"La suma se evalúa antes de mostrar el resultado."),
    pregunta(3,"¿Cuántas líneas vacías quedan entre A y B?",'print("A")\nprint()\nprint("B")',["Una","Dos","Ninguna"],0,"El primer salto termina la línea de A. El segundo deja vacía la siguiente."),
    pregunta(4,"¿Qué muestra la última línea?",'print(print("Inicio"))',["Inicio","None","Nada"],1,"La función interior ya mostró Inicio. La exterior imprime el valor devuelto por la interior."),
    preguntaAbierta("pf01-cursor",{pregunta:"¿Qué cambiarías para que Python, Command y Center queden unidos sin espacios?",puntos:["Usaría `sep=\"\"` entre los argumentos de la primera llamada.","Usaría `end=\"\"` para que Center empiece junto a Command."]})
  ];
}

export function mostrarResultados(zona, datos){
  if(!zona.isConnected) return;
  const firma=JSON.stringify(datos);
  if(zona.dataset.firma===firma) return;
  zona.dataset.firma=firma;
  const aprobados=claves.filter(k=>datos[k]?.ok&&!datos[k]?.cambio).length;
  const final=datos[1];
  const resumen=aprobados+"/3 retos · "+(final?.cambio?"Entrega por actualizar":final?.ok?"Entrega aprobada":final?"Revisa tu entrega":"Sin entrega final");
  const labs=lecciones.filter((_,i)=>datos["lab-01."+(i+1)]?.ok&&!datos["lab-01."+(i+1)]?.cambio).length;
  poner(zona,el("a",{href:conectar},"● Conectado"),el("progress",{max:11,value:labs+aprobados,"aria-label":"Prácticas aprobadas"}),labs+"/8 laboratorios · "+resumen);
  for(const n of document.querySelectorAll("[data-clave]")){
    const d=datos[n.dataset.clave];
    n.textContent=d?.cambio?"↻":d?.ok?"✓":d?"!":"";
  }
  for(const n of document.querySelectorAll("[data-lab],[data-prueba]")){
    const d=datos[n.dataset.prueba || "lab-"+n.dataset.lab];
    poner(n,resultado(d,n.dataset.lab));
    const sol=n.parentElement.querySelector("[data-solucion]");
    if(sol)sol.hidden=!d;
  }
  const informe=document.getElementById("u-informe");
  if(!informe)return;
  poner(informe,el("h2",null,"Resultados de la terminal"),
    claves.map((k,i)=>el("p",null,el("strong",null,"1."+(i+1)+" · "+retos[i]+"   "),
      datos[k]?.cambio?"Vuelve a comprobar":datos[k]?(datos[k].ok?"✓ Superado":"Por corregir")+" · Intentos "+datos[k].intentos:"Sin intentos")),
    final?.cambio?p("El archivo cambió. Ejecuta de nuevo la entrega completa."):final&&!final.ok?resultado(final):null,
    final?.ok&&!final.cambio?el("ul",null,(final.criterios||final.pendientes.map(t=>[false,t])).map(([ok,t])=>
      el("li",{class:ok?"u-ok":"u-fallo"},(ok?"✓ ":"Revisa · ")+t))):final?null:p("Aquí aparecerá el detalle de la primera comprobación completa."),
    final?.ok&&!final.cambio?el("a",{href:conectar+"/5"},"Ver laboratorios →"):null);
}

function resultado(d,lab){
  if(!d)return "Sin intentos · Ejecuta el comprobador para ver el resultado aquí.";
  if(d.cambio)return "Guardaste cambios desde el último intento. Vuelve a comprobar el archivo.";
  if(d.ok)return "✓ Superado · Intentos "+d.intentos;
  const aviso=d.pendientes.join(" ");
  const tema=lab&&lab!=="extra"? Number(lab.at(-1)):lab==="extra"?6:/pegado|vacía|espacios/.test(aviso)?7:/repite/.test(aviso)?1:/Error/.test(aviso)?8:3;
  return [el("strong",{class:"u-fallo"},"Por corregir · Intentos "+d.intentos),p(aviso),
    d.esperado?el("div",{class:"v-compara"},el("div",null,"Ejemplo válido",terminal(d.esperado)),el("div",null,"Tu salida",terminal(d.obtenido||"Sin texto"))):null,
    el("a",{href:micro(tema)},"Repasar 01."+tema+" · "+lecciones[tema-1].titulo+" →")];
}

const grupos=["Teoría","Práctica","Preguntas de repaso"];
const base=["teoria","practica","repaso"];
const url=(g,k=0)=>"#/foundations/01/"+base[g]+(k?"/"+k:"");
const nombres=[
  ["Mapa de teoría",...lecciones.map(l=>l.titulo),"Visor de ejecución","Glosario y referencias"],
  ["Conectar el proyecto","El título","El marco","La bienvenida","Entrega completa",...lecciones.map(l=>l.titulo),"Desafío de transferencia"],
  ["Diagnóstico y repaso",...lecciones.map(l=>l.titulo),"Predicciones","Evaluación final"]
];

function proyecto(i){
  const consignas=[
    ["1.1","En la zona 1.1 de main.py cambia solo el texto de la llamada existente. Escribe las tres palabras en mayúsculas y guarda el archivo. Conserva los comentarios TODO para ubicar los siguientes pasos.",nombre,"Conserva los paréntesis y las comillas. Solo cambia el contenido.",'print("'+nombre+'")'],
    ["1.2","Conserva el título de 1.1. En 1.2A añade una llamada antes del título y en 1.2B otra después. Cada una debe escribir la misma barra de 36 caracteres. Elige =, - o *. Guarda las dos zonas.",[barra,nombre,barra].join("\n"),"Deja que cada llamada termine su propia línea. Puedes copiar los signos del ejemplo.",'print("'+barra+'")  # En cada una de las dos zonas'],
    ["1.3","Completa únicamente la zona 1.3. Añade una línea vacía y el saludo exacto con su punto final. Conserva el título y ambas barras. Centrar el nombre es opcional.",objetivo,"La primera llamada de esta zona no necesita argumentos.",solucion.split("\n").slice(3).join("\n")]
  ];
  const [id,tarea,salida,pista,respuesta]=consignas[i];
  const solucionLocal=abrir("Solución de la zona",codigo(respuesta));
  solucionLocal.dataset.solucion="";solucionLocal.hidden=true;
  return [
    bloque("turno","Reto "+id+" · main.py","Completa la zona marcada",p(tarea),
      vistaArchivo("main",id),el("p",{class:"nota"},"Esta vista se actualiza al guardar en tu editor. Las líneas azules señalan la zona del reto.")),
    bloque("ejemplo","Objetivo","Salida esperada",terminal(salida)),
    bloque("aplicacion","Terminal 2 · origami-python-foundations","Ejecuta y comprueba",p("Ejecuta cada comando por separado. El primero muestra tu salida. El segundo envía el resultado a la guía. Busca la marca ✓ Superado antes de continuar."),comando("python main.py"),check(i+1),
      el("div",{class:"v-res","data-prueba":claves[i],"aria-live":"polite"},"Leyendo resultado…"),
      abrir("Pista",p(pista)),el("p",{class:"nota"},"La solución se habilita después de tu primer intento."),solucionLocal)
  ];
}
function contenido(g,k){
  if(g===0){
    if(!k)return mapa();
    if(k===9)return visor();
    if(k===10)return glosario();
    return [clase(k),k===8?taller():null];
  }
  if(g===1){
    if(!k)return panelConexion();
    if(k<4)return proyecto(k-1);
    if(k===4)return [bloque("turno","Checkpoint 01 · main.py","Comprueba los tres retos juntos",
      p("Guarda el archivo. Ejecuta los dos comandos en tu segunda terminal y deja abierto el servidor en la primera."),
      comando("python main.py"),comando("python comprobar.py 1"),terminal(objetivo)),
      el("section",{class:"bloque",id:"u-informe","aria-live":"polite"},"Consultando la terminal…")];
    return k===13?transferencia():practica(k-4);
  }
  if(!k)return [p("Responde por tema o ve a la evaluación final. Tus elecciones y explicaciones se guardan en este navegador."),diagnostico(),
    el("div",{class:"u-tools"},el("a",{class:"chip-python",href:url(2,1)},"Empezar por tema →"),el("a",{href:url(2,10)},"Ir a la evaluación →"))];
  if(k===9)return predice();
  if(k===10)return [evaluacion(),cierreExtra()];
  return repaso(k);
}

export function unidadPrint(g,k){
  const ficha="#/cursos/python-foundations";
  const lista=nombres[g];
  const movil=window.matchMedia("(max-width:860px)").matches;
  const temas=el("button",{class:"pf-temas",type:"button","aria-expanded":"false","aria-controls":"indice-unidad"},"Temas de la unidad 01");
  temas.onclick=()=>temas.setAttribute("aria-expanded",String(temas.getAttribute("aria-expanded")!=="true"));
  function tema(h,i,t){
    let clave=null, numero=i>0&&i<=8?String(i).padStart(2,"0"):"";
    if(h===1){
      numero=i>0&&i<=3?"1."+i:i>=5&&i<=12?"L"+(i-4):"";
      clave=i===0?null:i<=3?claves[i-1]:i===4?"1":i===13?"lab-extra":"lab-01."+(i-4);
    }
    return el("li",null,el("a",{class:"item-nav",href:url(h,i),"aria-current":h===g&&i===k?"page":null},
      numero?el("span",{class:"pf-num"},numero):null,el("span",null,t),
      clave?el("span",{"data-clave":clave}):null));
  }
  function seccion(t,h){
    return el("details",{class:"pf-grupo"+(g===h?" pf-actual":""),open:g===h&&!movil},
      el("summary",null,t),
      el("ul",null,nombres[h].map((nombre,i)=>[
        h===1&&i===1?el("li",{class:"pf-etiqueta"},"Proyecto · main.py"):null,
        h===1&&i===5?el("li",{class:"pf-etiqueta"},"Laboratorios"):null,
        tema(h,i,nombre)])));
  }
  const indice=el("div",{class:"u-indice"},temas,el("div",{id:"indice-unidad"},
    el("a",{class:"item-nav pf-volver",href:ficha},
      el("img",{src:"/cursos/origami-python.webp",alt:"",width:228,height:104}),
      el("span",null,"← Python Foundations")),
    el("p",{class:"pf-unidad"},"Unidad 01 · print()"),
    grupos.map(seccion),
    el("a",{class:"item-nav pf-plan",href:"#/foundations/02/1"},"Plan de la unidad 02 →")));
  const nodo=el("div",{class:"pagina-lectura pagina-concepto u-print"},
    el("p",{class:"antetitulo"},"Unidad 01   /   "+grupos[g]+(g===0&&k>0&&k<=8?"   ·   "+k+" de 8":g===1&&k>4&&k<13?"   ·   Laboratorio 01."+(k-4):"")),
    cabecera("Python Command Center",lista[k]),
    g===1?el("div",{id:"pf-estado","data-unidad":1,"aria-live":"polite"},"Buscando servidor…"):null,
    contenido(g,k),
    pieNavegacion(k?[url(g,k-1),lista[k-1]]:[ficha,"Python Foundations"],
      k<lista.length-1?[url(g,k+1),lista[k+1]]:g<2?[url(g+1),grupos[g+1]]:[ficha,"Volver al curso"]));
  return {titulo:grupos[g]+" · "+lista[k],nodo,indice};
}
