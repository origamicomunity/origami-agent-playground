import { estado } from "../estado.js";
import { recorrido } from "./recorrido-foundations.js";
import { pedido, recordar, ayuda, cierre, mostrarPiloto, mostrarRepositorio } from "./piloto-foundations.js";
import { entrega } from "./unidad-entrega.js";
import { calidad } from "./unidad-calidad.js";
import { validacion } from "./unidad-validacion.js";
import { funciones } from "./unidad-funciones.js";
import { bucles } from "./unidad-bucles.js";
import { condicionales } from "./unidad-condicionales.js";
import { entrada } from "./unidad-entrada.js";
import { operadores } from "./unidad-operadores.js";
import { tipos } from "./unidad-tipos.js";
import { variables } from "./unidad-variables.js";
import { formato } from "./unidad-formato.js";
import { panelConexion, conectar } from "../puente.js";
import { micro, clase, practica, vistaArchivo, repaso, diagnostico, mapa, taller, evaluacion, transferencia, glosario } from "./estudio.js";
import { lecciones } from "../microlecciones.js";
import { el, poner, rico } from "../dom.js";
import { bloqueCodigo, comando } from "../codigo.js";
import { bloque, cabecera, listaDefiniciones, pieNavegacion, prediccion, preguntaAbierta, tablaTrazado } from "../piezas.js";
import { casos } from "../ejemplos-print.js";

const cursos = {2:formato,3:variables,4:tipos,5:operadores,6:entrada,7:condicionales,8:bucles,9:funciones,10:validacion,11:calidad,12:entrega};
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
    el("p",{class:"nota"},estado.config?.aulaWeb?"Puedes probar tu propio código en el editor de Práctica.":"Las nueve combinaciones se ejecutaron previamente con Python. Para probar tu propio código usa la terminal."));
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
  const u=Number(zona.dataset.unidad);
  const cfg=cursos[u]??{claves,retos,conectar,lecciones,micro};
  const aprobados=cfg.claves.filter(k=>datos[k]?.ok&&(!datos[k].cambio||datos[k].anterior)).length;
  const final=datos[u];
  const resumen=aprobados+"/3 retos · "+(final?.anterior?"Entrega aprobada · versión anterior":final?.cambio?"Entrega por actualizar":final?.ok?"Entrega aprobada":final?"Revisa tu entrega":"Sin entrega final");
  const labs=cfg.lecciones.filter((_,i)=>datos["lab-"+String(u).padStart(2,"0")+"."+(i+1)]?.ok&&!datos["lab-"+String(u).padStart(2,"0")+"."+(i+1)]?.cambio).length;
  if(u<3){
    poner(zona,el("a",{href:cfg.conectar},"● Conectado"),el("progress",{max:3,value:aprobados,"aria-label":"Retos del proyecto"}),resumen+" · "+labs+"/8 laboratorios opcionales");
    mostrarPiloto(datos);
    mostrarRepositorio(datos);
  }
  if(u>=3){
    const completa=final?.ok&&(!final.cambio||final.anterior);
    poner(zona,el("a",{href:cfg.conectar},"● Conectado"),
      el("progress",{max:4,value:aprobados+Number(Boolean(completa)),"aria-label":"Avance del proyecto"}),
      aprobados+"/3 retos · "+(completa?"Misión superada":final?.cambio?"Misión por actualizar":final?"Revisa la misión":"Misión pendiente")+" · "+labs+"/8 laboratorios opcionales");
  }
  for(const n of document.querySelectorAll("[data-clave]")){
    const d=datos[n.dataset.clave];
    n.textContent=d?.anterior?"✓":d?.cambio?"↻":d?.ok?"✓":d?"!":"";
  }
  for(const n of document.querySelectorAll("[data-lab],[data-prueba]")){
    const d=datos[n.dataset.prueba || "lab-"+n.dataset.lab];
    poner(n,resultado(d,n.dataset.lab,cfg,u));
    const sol=n.parentElement.querySelector("[data-solucion]");
    if(sol)sol.hidden=!d;
  }
  const informe=document.getElementById("u-informe");
  if(!informe)return;
  if(u>=3){
    const criterios=final?.criterios?.slice(1,9)||[];
    const objetivos=cfg.objetivos??["Configuración centralizada","Cabecera dinámica","Información del sistema","Estado inicial","Contador de módulos","Cambio de estado","Saludo personalizado","Cambio de configuración"];
    const vigentes=final&&(!final.cambio||final.anterior);
    const total=vigentes?criterios.filter(([ok])=>ok).length:0;
    poner(informe,el("h3",null,"Objetivos de la misión · "+total+"/8"),
      el("progress",{max:8,value:total,"aria-label":"Objetivos de la misión"}),
      el("ul",null,objetivos.map((t,i)=>{
        const dato=vigentes?criterios[i]:null;
        return el("li",{class:dato?(dato[0]?"u-ok":"u-fallo"):""},dato?(dato[0]?"✓ ":"Revisa · "):"○ ",t);
      })),
      resultado(final,null,cfg,u),
      u===6&&vigentes&&final.ok?bloque("aplicacion","Python Foundations I",
        final.archivo_zip?"Terminal interactiva entregada":"Tres sesiones superadas",
        final.archivo_zip?p("Tu copia está en "+final.archivo_zip+", junto a comprobar.py. El archivo contiene main.py y README.md."):p(final.anterior?"Conserva tu versión actual. La entrega se aprobó antes de incorporar el ZIP.":"Actualiza el comprobador del proyecto y ejecuta de nuevo la comprobación 6 para generar el ZIP."),
        p("Para Foundations II trabaja en el repositorio original. Tu informe se convertirá en la opción Calcular del menú."),
        el("a",{href:"#/cursos/python-foundations-ii"},"Explorar Python Foundations II →")):null,
      u===12&&vigentes&&final.ok&&final.archivo_zip?bloque("aplicacion","Python Foundations II","Entrega final aprobada",
        p("Tu archivo "+final.archivo_zip+" se generó junto a comprobar.py. Extráelo en otra carpeta y sigue tu README antes de compartirlo. El ZIP se guarda solo en tu equipo.")):null,
      vigentes&&final.ok?el("p",null,el("a",{href:"#/foundations/"+String(u).padStart(2,"0")+"/repaso"},"Continuar al repaso →")):null);
    return;
  }
  poner(informe,el("h2",null,"Resultados de la terminal"),
    cfg.claves.map((k,i)=>el("p",null,el("strong",null,u+"."+(i+1)+" · "+cfg.retos[i]+"   "),
      datos[k]?.anterior?"✓ Superado en la entrega anterior":datos[k]?.cambio?"Vuelve a comprobar":datos[k]?(datos[k].ok?"✓ Superado":"Por corregir")+" · Intentos "+datos[k].intentos:"Sin intentos")),
    final?.anterior?p("Conservas la aprobación de esta unidad. Tu archivo ya cambió para una unidad posterior."):final?.cambio?p("El archivo cambió. Ejecuta de nuevo la entrega completa."):final&&!final.ok?resultado(final,null,cfg,u):null,
    final?.ok&&!final.cambio?el("ul",null,(final.criterios||final.pendientes.map(t=>[false,t])).map(([ok,t])=>
      el("li",{class:ok?"u-ok":"u-fallo"},(ok?"✓ ":"Revisa · ")+t))):final?null:p("Aquí aparecerá el detalle de la primera comprobación completa."),
    final?.ok&&(!final.cambio||final.anterior)?el("a",{href:"#/foundations/0"+u+"/repaso"},"Explicar mis decisiones en el repaso →"):null,
    el("p",null,el("a",{href:cfg.conectar+"/5"},"Ver laboratorios opcionales →")),
    u<3&&final?.ok?el("p",null,el("a",{href:"#/foundations/0"+(u+1)+"/teoria"},"Continuar a la unidad 0"+(u+1)+" →")):null);
}

function resultado(d,lab,cfg,u){
  if(!d)return "Sin intentos · Ejecuta el comprobador para ver el resultado aquí.";
  if(d.anterior)return "✓ Superado en la versión anterior de main.py.";
  if(d.cambio)return "Guardaste cambios desde el último intento. Vuelve a comprobar el archivo.";
  if(d.ok)return "✓ Superado · Intentos "+d.intentos+(d.commit?" · Commit enviado "+d.commit.slice(0,8):"");
  const aviso=d.pendientes.join(" ");
  if(u===2 && !lab && (d.base || /pantalla de partida/.test(aviso))){
    return [el("strong",{class:"u-fallo"},"Por corregir · Intentos "+d.intentos),p(d.pendientes[0]),
      el("a",{href:d.base?cfg.micro(3):cfg.conectar},d.base?"Repasar repetición →":"Elegir una base →")];
  }
  const tema=u===12?(lab?.startsWith("12.")?Number(lab.at(-1)):/README/i.test(aviso)?7:/import/i.test(aviso)?3:/assert/i.test(aviso)?6:8):u===11?(lab?.startsWith("11.")?Number(lab.at(-1)):/import/i.test(aviso)?5:/anota/i.test(aviso)?2:8):u===10?(lab?.startsWith("10.")?Number(lab.at(-1)):/ValueError|temperatura/i.test(aviso)?3:/grupo|reparto/i.test(aviso)?7:8):u===9?(lab?.startsWith("09.")?Number(lab.at(-1)):/mostrar_menu/.test(aviso)?2:/saludar/.test(aviso)?4:/None/.test(aviso)?6:/lista/.test(aviso)?7:8):u===8?(lab?.startsWith("08.")?Number(lab.at(-1)):/IndexError/.test(aviso)?2:/enumerate/.test(aviso)?5:/while|EOFError/.test(aviso)?6:8):u===7?(lab?.startsWith("07.")?Number(lab.at(-1)):/IndentationError|sangría/.test(aviso)?3:/ZeroDivisionError|cantidades/.test(aviso)?7:/EOFError|calculadora/.test(aviso)?8:5):u===6?(lab?.startsWith("06.")?Number(lab.at(-1)):/Error/.test(aviso)?8:/nombre|usuario/i.test(aviso)?3:/entero|int\(/.test(aviso)?5:7):u===5?(lab?.startsWith("05.")?Number(lab.at(-1)):/ZeroDivisionError/.test(aviso)?8:/promedio/i.test(aviso)?5:/disponible|revisar/i.test(aviso)?7:/mayor|exacto/.test(aviso)?6:/grupos|resto|potencia/.test(aviso)?3:1):u===4?(lab?.startsWith("04.")?Number(lab.at(-1)):/ValueError|TypeError|perfil/.test(aviso)?8:/pausa|float/.test(aviso)?4:/historial|ultimo/.test(aviso)?7:/estado|marcha/i.test(aviso)?6:/resumen/i.test(aviso)?5:3):u===3?(lab?.startsWith("03.")?Number(lab.at(-1)):/NameError/.test(aviso)?4:/ancho/.test(aviso)?1:8):u===2?(lab?.startsWith("02.")?Number(lab.at(-1)):/barra|repite/i.test(aviso)?3:6):lab&&lab!=="extra"? Number(lab.at(-1)):lab==="extra"?6:/pegado|vacía|espacios/.test(aviso)?7:/repite/.test(aviso)?1:/Error/.test(aviso)?8:3;
  return [el("strong",{class:"u-fallo"},"Por corregir · Intentos "+d.intentos),p(aviso),
    d.esperado?el("div",{class:"v-compara"},el("div",null,"Ejemplo válido",terminal(d.esperado)),el("div",null,"Tu salida",terminal(d.obtenido||"Sin texto"))):null,
    el("a",{href:cfg.micro(tema)},"Repasar "+String(u).padStart(2,"0")+"."+tema+" · "+cfg.lecciones[tema-1].titulo+" →")];
}

const grupos=["Teoría","Práctica","Preguntas de repaso"];
const base=["teoria","practica","repaso"];
const url=(g,k=0)=>"#/foundations/01/"+base[g]+(k?"/"+k:"");
const nombres=[
  ["Mapa de teoría",...lecciones.map(l=>l.titulo),"Visor de ejecución","Glosario y referencias"],
  ["Conectar el proyecto","El título","El marco","La bienvenida","Entrega completa",...lecciones.map(l=>l.titulo),"Desafío de transferencia"],
  ["Diagnóstico y repaso",...lecciones.map(l=>l.titulo),"Predicciones","Evaluación final"]
];

const consignas=[
    ["El título que recuperaste en la unidad 00.","En la zona 1.1, pasa las tres palabras a mayúsculas y guarda.","Una sola llamada a `print` con el título.",nombre,
      "Revisa lo que está dentro de las comillas.",'print("'+nombre+'")'],
    ["El título en mayúsculas.","En 1.2A y 1.2B dibuja dos barras iguales de 36 signos. Elige =, - o *.","El título entre las dos barras, en su propia línea.",[barra,nombre,barra].join("\n"),
      "Cada llamada a print termina su propia línea. Puedes copiar los signos del ejemplo.",'print("'+barra+'")  # Una vez en cada zona'],
    ["Un marco de tres líneas.","Completa la zona 1.3. Deja una línea vacía y añade el saludo exacto, con su punto.","El marco y el título. Centrarlo todavía es opcional.",objetivo,
      "La primera llamada en esta zona no necesita argumentos.",solucion.split("\n").slice(3).join("\n")]
  ];
function proyecto(i){
  const id="1."+(i+1);
  const [base,tarea,conserva,salida,pista,respuesta]=consignas[i];
  return [
    bloque("turno","Reto "+id+" · main.py",["Identifica la terminal","Enmarca el título","Saluda al equipo"][i],pedido(base,tarea,conserva),
      vistaArchivo("main",id),el("p",{class:"nota"},"Las líneas azules señalan la zona editable. Guarda los cambios en tu editor.")),
    bloque("ejemplo","Objetivo","Salida esperada",terminal(salida)),
    bloque("aplicacion","Terminal 2 · Tu repositorio","Ejecuta y comprueba",p("Ejecuta cada comando por separado. El primero muestra tu salida y el segundo la comprueba."),comando("python main.py"),check(i+1),
      el("div",{class:"v-res","data-prueba":claves[i],"aria-live":"polite"},"Leyendo resultado…"),
      ayuda(id,"pista","Pista",p(pista)),el("p",{class:"nota"},"La solución se habilita después de tu primer intento."),ayuda(id,"solución","Solución de la zona",codigo(respuesta)))
  ];
}
function contenido(g,k){
  if(g===0){
    if(!k)return [recordar(1),mapa()];
    if(k===9)return visor();
    if(k===10)return glosario();
    return [clase(k),k===8?taller():null];
  }
  if(g===1){
    if(!k)return [bloque("turno","Tu proyecto · Unidad 01","Convierte el título en una bienvenida",
      pedido("El título original de la unidad 00.","Construye una pantalla de cinco líneas para el equipo.","El mismo archivo `main.py` y sus marcas TODO."),
      el("a",{class:"chip-python",href:conectar+"/1"},"Abrir el reto 1.1 →"),
      el("p",null,el("a",{href:"#/foundations/00/4"},"Practicar primero cómo guardar y ejecutar →"))),
      abrir("Preparar o conectar el proyecto",panelConexion())];
    if(k<4)return proyecto(k-1);
    if(k===4)return [bloque("turno","Entrega 01 · main.py","Guarda tu primera bienvenida",
      p("Guarda el archivo. Ejecuta los dos comandos en tu segunda terminal y deja abierto el servidor en la primera."),
      comando("python main.py"),comando("python comprobar.py 1"),el("div",{"data-piloto":"entrega","data-entrega":"1"})),
      el("section",{class:"bloque",id:"u-informe","aria-live":"polite"},"Consultando la terminal…")];
    return k===13?transferencia():practica(k-4);
  }
  if(!k)return [p("Responde por tema o ve a la evaluación final. Tus elecciones y explicaciones se guardan en este navegador."),diagnostico(),
    el("div",{class:"u-tools"},el("a",{class:"chip-python",href:url(2,1)},"Empezar por tema →"),el("a",{href:url(2,10)},"Ir a la evaluación →"))];
  if(k===9)return predice();
  if(k===10)return [evaluacion(),cierre(1)];
  return repaso(k);
}

export function unidadPrint(g,k,u=1,ds=null){
  const curso=ds??cursos[u]??null;
  if(!ds && u<=6 && estado.config?.aulaWeb)return recorrido(u,g,k,curso,consignas,curso?.contenido||contenido);
  const procesamiento=ds?.curso==="python-data-processing";
  const persistencia=ds?.curso==="python-persistence";
  const siguiente=u===6?"Python Foundations II":["","Unidad 02 · Texto y formato","Unidad 03 · Variables","Unidad 04 · Tipos y conversiones","Unidad 05 · Operadores","Unidad 06 · Entrada de datos","Unidad 07 · Condicionales","Unidad 08 · Listas y bucles","Unidad 09 · Funciones","Unidad 10 · Validación y errores","Unidad 11 · Calidad y módulos","Unidad 12 · Entrega final","Volver al curso"][u];
  const destino=u===6||u===12?"#/cursos/python-foundations-ii":"#/foundations/"+String(u+1).padStart(2,"0")+"/teoria";
  const id=String(u).padStart(2,"0");
  const enlace=(h,i=0)=>(procesamiento?"#/procesamiento/":persistencia?"#/persistencia/":ds?"#/estructuras/":"#/foundations/")+id+"/"+base[h]+(i?"/"+i:"");
  const titulos=curso?.lecciones.map(l=>l.titulo);
  const secciones=curso?[
    ["Mapa de teoría",...titulos,ds?ds.visor:u===12?"Visor de la entrega":u===11?"Visor de módulos":u===10?"Visor de errores":u===9?"Visor de funciones":u===8?"Visor de bucles":u===7?"Visor de decisiones":u===6?"Visor de entrada":u===5?"Visor de expresiones":u===4?"Visor de conversiones":u===3?"Visor de variables":"Visor de formato","Glosario"],
    ["Continuar el proyecto",...curso.retos,ds?ds.mision:u>=4?curso.mision:u===3?"Misión final · Cambia de equipo":"Entrega completa",...titulos,"Desafío de transferencia"],
    ["Diagnóstico y repaso",...titulos,"Predicciones","Evaluación final"]
  ]:nombres;
  const ficha=procesamiento?"#/cursos/python-data-processing":persistencia?"#/cursos/python-persistence":ds?"#/cursos/python-data-structures":u<=6?"#/cursos/python-foundations":"#/cursos/python-foundations-ii";
  const nombreCurso=procesamiento?"Python Data Processing":persistencia?"Python Persistence":ds?"Python Data Structures":u<=6?"Python Foundations I":"Python Foundations II";
  const lista=secciones[g];
  const movil=window.matchMedia("(max-width:860px)").matches;
  const temas=el("button",{class:"pf-temas",type:"button","aria-expanded":"false","aria-controls":"indice-unidad"},"Temas de la unidad "+id);
  temas.onclick=()=>temas.setAttribute("aria-expanded",String(temas.getAttribute("aria-expanded")!=="true"));
  function tema(h,i,t){
    let clave=null, numero=i>0&&i<=8?String(i).padStart(2,"0"):"";
    if(h===1){
      numero=i>0&&i<=3?u+"."+i:i>=5&&i<=12?"L"+(i-4):"";
      clave=i===0?null:i<=3?(curso?.claves||claves)[i-1]:i===4?String(u):i===13?(curso?"lab-extra"+id:"lab-extra"):"lab-"+id+"."+(i-4);
    }
    return el("li",null,el("a",{class:"item-nav",href:enlace(h,i),"aria-current":h===g&&i===k?"page":null},
      numero?el("span",{class:"pf-num"},numero):null,el("span",null,t),
      clave?el("span",{"data-clave":clave}):null));
  }
  function seccion(t,h){
    return el("details",{class:"pf-grupo"+(g===h?" pf-actual":""),open:g===h&&!movil},
      el("summary",null,t),
      el("ul",null,secciones[h].map((nombre,i)=>[
        h===1&&i===1?el("li",{class:"pf-etiqueta"},ds?"Proyecto · centro/"+ds.archivo:u===12?"Proyecto · entrega/":"Proyecto · main.py"):null,
        h===1&&i===5?el("li",{class:"pf-etiqueta"},"Laboratorios opcionales"):null,
        tema(h,i,nombre)])));
  }
  const indice=el("div",{class:"u-indice"},temas,el("div",{id:"indice-unidad"},
    el("a",{class:"item-nav pf-volver",href:ficha},
      procesamiento||persistencia?el("span",{class:procesamiento?"dp-grulla":"pp-tortuga","aria-hidden":"true"}):el("img",{src:ds?"/cursos/origami-pez.webp":u<=6?"/cursos/origami-barco.webp":"/cursos/origami-avion.webp",alt:"",width:228,height:104}),
      el("span",null,"← "+nombreCurso)),
    el("p",{class:"pf-unidad"},ds?"Unidad "+id+" · "+ds.titulo:u===12?"Unidad 12 · Entrega final":u===11?"Unidad 11 · Calidad y módulos":u===10?"Unidad 10 · Validación y errores":u===9?"Unidad 09 · Funciones":u===8?"Unidad 08 · Listas y bucles":u===7?"Unidad 07 · Condicionales":u===6?"Unidad 06 · Entrada de datos":u===5?"Unidad 05 · Operadores":u===4?"Unidad 04 · Tipos y conversiones":u===3?"Unidad 03 · Variables":u===2?"Unidad 02 · Texto y formato":"Unidad 01 · print()"),
    grupos.map(seccion),
    ds?el("a",{class:"item-nav pf-plan",href:enlace(1,4)},(persistencia||procesamiento)&&u===6?"Ver entrega final →":"Ver misión final →"):u===6?el("a",{class:"item-nav pf-plan",href:enlace(1,4)},"Ver entrega de Foundations I →"):u===12?el("a",{class:"item-nav pf-plan",href:enlace(1,4)},"Ver entrega final →"):el("a",{class:"item-nav pf-plan",href:destino},siguiente+" →")));
  const nodo=el("div",{class:"pagina-lectura pagina-concepto u-print"},
    el("p",{class:"antetitulo"}, "Unidad "+id+"   /   "+grupos[g]+(g===0&&k>0&&k<=8?"   ·   "+k+" de 8":g===1&&k>4&&k<13?"   ·   Laboratorio "+id+"."+(k-4):"")),
    cabecera(ds?.proyecto??(ds?"Smart Task Manager":"Python Command Center"),lista[k]),
    g===1?el("div",{id:"pf-estado","data-unidad":u,"data-curso":ds?.curso,"aria-live":"polite"},"Buscando servidor…"):null,
    !ds && u<=2 && g===1?el("div",{id:"pf-repo"}):null,
    curso?curso.contenido(g,k):contenido(g,k),
    pieNavegacion(k?[enlace(g,k-1),lista[k-1]]:[ficha,nombreCurso],
      g===1&&k===4?[enlace(2),"Preguntas de repaso"]:k<lista.length-1?[enlace(g,k+1),lista[k+1]]:g<2?[enlace(g+1),grupos[g+1]]:ds?.siguiente?[ds.siguiente,ds.tituloSiguiente]:ds||u===12?[ficha,"Volver al curso"]:[destino,siguiente]));
  return {titulo:grupos[g]+" · "+lista[k],nodo,indice};
}
