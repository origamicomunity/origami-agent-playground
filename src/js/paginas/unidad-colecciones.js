import {el,poner,rico} from "../dom.js";
import {bloqueCodigo,comando} from "../codigo.js";
import {bloque,prediccion,preguntaAbierta,listaDefiniciones} from "../piezas.js";
import {panelDatos} from "../puente.js";
import {colecciones} from "../colecciones.js";
import {clase,mapa,practica,repaso,evaluacion} from "./estudio.js";

const raiz="#/estructuras/02/", enlace=n=>raiz+"teoria/"+n, conectar=raiz+"practica";
const p=t=>el("p",null,rico(t));
const abrir=(t,...h)=>el("details",{class:"revelar"},el("summary",null,t),h);
const terminal=t=>el("pre",{class:"u-terminal",tabindex:0},t);
const retos=["Conserva el orden de llegada","Construye la clave de revisión","Audita el lote"];
const mision="Misión final · El reenvío de la tarea 14";
export const soluciones=[
`def ids_en_orden(tareas):
    ids = []
    for tarea in tareas:
        ids.append(tarea["id"])
    return ids`,
`def clave_revision(tarea):
    return (tarea["taller_id"], tarea["title"])`,
`def auditar(tareas):
    vistos = set()
    claves = set()
    aceptadas = []
    descartes = []
    revisar = []
    for i, tarea in enumerate(tareas):
        n = tarea["id"]
        if n in vistos:
            descartes.append(i)
            continue
        vistos.add(n)
        par = clave_revision(tarea)
        if par in claves:
            revisar.append(n)
        claves.add(par)
        aceptadas.append(tarea)
    return aceptadas, descartes, revisar`,
`def informe(tareas):
    aceptadas, descartes, revisar = auditar(tareas)
    lineas = [
        f"Entrada: {ids_en_orden(tareas)}",
        f"Aceptadas: {ids_en_orden(aceptadas)}",
        f"Índices descartados: {descartes}",
        f"Revisar: {revisar}",
    ]
    for tarea in aceptadas:
        lineas.append(ficha(tarea))
    return lineas`
];
export const resumen="Entrada: [27, 14, 14, 31]\nAceptadas: [27, 14, 31]\nÍndices descartados: [2]\nRevisar: [31]";
export const informe=resumen+"\n#27 | Leer | baja | Pendiente | Sin taller\n#14 | Leer | alta | Hecha | T01\n#31 | Leer | media | Pendiente | T01";

function visor(){
  let paso=0, invertido=false, otroTaller=false;
  const panel=el("div",{"aria-live":"polite"});
  const boton=(texto,accion)=>el("button",{type:"button",onclick:()=>{accion();render();}},texto);
  const atras=boton("← Anterior",()=>paso--);
  const siguiente=boton("Procesar entrada →",()=>paso++);
  const invertir=boton("Intercambiar los dos #14",()=>{invertido=!invertido;paso=4;});
  const cambiar=boton("Mover #31 a T02",()=>{otroTaller=!otroTaller;paso=4;});
  const lista=a=>"["+a.join(", ")+"]";
  function render(){
    const lote=[[27,null,false],[14,"T01",!invertido],[14,"T01",invertido],[31,otroTaller?"T02":"T01",false]];
    const vistos=new Set(),claves=new Set(),descartes=[],avisos=[],aceptadas=[];
    const filas=lote.map(([id,taller,hecha],i)=>{
      const clave="("+(taller?"'"+taller+"'":"None")+", 'Leer')";
      let decision="Por procesar",estado="espera";
      if(i<paso){
        if(vistos.has(id)){
          descartes.push(i);decision="Descartar · ID repetido";estado="descarte";
        }else{
          if(claves.has(clave)){avisos.push(id);decision="Aceptar y revisar";estado="aviso";}
          else{decision="Aceptar";estado="aceptada";}
          vistos.add(id); claves.add(clave); aceptadas.push(id);
        }
      }
      return el("li",{"data-estado":estado,"aria-current":i===paso-1?"step":null},
        el("span",null,"["+i+"]"),el("div",null,el("strong",null,"#"+id+" · Leer"),el("small",null,(taller||"Sin taller")+" · "+(hecha?"Hecha":"Pendiente"))),el("b",null,decision));
    });
    atras.disabled=paso===0;siguiente.disabled=paso===lote.length;
    cambiar.textContent="Mover #31 a "+(otroTaller?"T01":"T02");
    invertir.setAttribute("aria-pressed",String(invertido));
    const llegada=lista(lote.slice(0,paso).map(t=>t[0]));
    const explicacion=[
      "¿Cuál de las dos versiones de la tarea 14 debería conservarse? Avanza una entrada a la vez.",
      "El ID 27 es nuevo. La primera clave combina None y Leer.",
      "El ID 14 también es nuevo. Su taller T01 lo distingue de la tarea 27.",
      "El ID 14 ya estaba en vistos. Se descarta el índice 2 antes de comparar el título.",
      otroTaller?"La tarea 31 tiene otro taller. Se acepta sin aviso.":"El ID 31 es nuevo y comparte clave con la tarea 14. Se acepta y se señala para revisión."
    ][paso];
    poner(panel,el("p",{class:"codigo-titulo"},paso+" de 4 entradas procesadas"),
      el("ol",{class:"ds-lote"},filas),p(explicacion),
      el("div",{class:"ds-registros"},
        el("article",null,el("small",null,"Lista · orden de llegada"),el("strong",null,llegada)),
        el("article",null,el("small",null,"Conjunto · ID distintos"),el("strong",null,paso?"{"+[...vistos].sort((a,b)=>a-b).join(", ")+"}":"set()"))),
      p("El visor ordena los ID del conjunto para facilitar la lectura. Python no garantiza ese orden."),
      terminal("Aceptadas: "+lista(aceptadas)+"\nÍndices descartados: "+lista(descartes)+"\nRevisar: "+lista(avisos)),
      paso===4?p("**La tarea 14 queda "+(invertido?"pendiente":"hecha")+".** Conservamos la primera versión recibida. Intercambia las dos versiones y compara las fichas aunque los ID sigan en el mismo orden."):null);
  }
  render();
  return bloque("ejemplo","Visor de colecciones","¿Qué versión queda en la agenda?",
    el("div",{class:"u-tools"},atras,siguiente,boton("Reiniciar",()=>{paso=0;invertido=false;otroTaller=false;})),
    panel,el("h3",null,"Prueba otro lote completo"),el("div",{class:"u-tools"},invertir,cambiar));
}

function inicio(){
  return [
    bloque("aplicacion","01 · Smart Task Manager","Recupera las dos tareas de la unidad 01",
      p("Si ya ves **centro/colecciones.py** y **comprobar_colecciones.py** en tu proyecto, continúa allí. Conserva tareas.py y tus laboratorios."),
      p("Si solo tienes los archivos de la unidad 01, extrae esta actualización en una carpeta nueva. Incluye una solución de referencia de la 01 y la plantilla de la 02."),
      el("a",{class:"chip-python",href:"/estructuras-02.zip",download:"estructuras-02.zip"},"Descargar proyecto de la unidad 02 ↓"),
      abrir("Quiero conservar mi propia solución de la 01",
        p("Copia los archivos .py de tu carpeta centro anterior dentro de estructuras-02/centro. Conserva el nuevo colecciones.py. Puedes copiar también tus ejercicios 01 y extra01 dentro de labs. Deja intacta tu carpeta original."),
        p("Usa los comprobadores y el servidor incluidos en la nueva descarga. El progreso queda en la carpeta donde ejecutas las pruebas. Vuelve a comprobar la unidad 01 para registrar tu resultado."))),
    bloque("ejemplo","02 · Terminal 1","Comprueba el punto de partida",
      p("Abre la carpeta del proyecto en tu editor. Si tienes abierto el servidor anterior, detenlo con Ctrl+C. En una terminal junto a comprobar.py ejecuta los dos comandos."),
      comando("python comprobar.py 1"),comando("python -m centro.tareas"),
      terminal("#27 | Leer | baja | Pendiente | Sin taller\n#14 | Leer | alta | Hecha | T01"),
      el("a",{href:"#/estructuras/01/practica/4"},"Volver a la misión anterior →")),
    ...panelDatos(2),
    bloque("turno","Proyecto · centro/colecciones.py","De dos tareas a un lote de cuatro entradas",
      p("El archivo ya prepara las dos tareas, un reenvío pendiente del ID 14 y una nueva lectura de T01. Sustituye el raise de cada zona TODO. Conserva los nombres, el lote de prueba y el bloque de ejecución."),
      el("ol",{class:"arranque-ruta"},[...retos,mision].map((t,i)=>el("li",null,el("a",{href:conectar+"/"+(i+1)},t+" →")))))];
}
const pasos=[
 ["En ids_en_orden(tareas), crea una lista vacía dentro de la función.",
 "Recorre los diccionarios en el orden recibido y agrega cada ID, incluso si ya apareció. Devuelve la lista nueva después del bucle.",
 "La lista vacía debe producir otra lista vacía. Conserva la entrada y evita imprimir dentro de la función."],
 ["En clave_revision(tarea), devuelve una tupla de dos valores. Coloca primero taller_id y después title.",
 "Conserva None si no hay taller y respeta las mayúsculas y espacios del título. Deja fuera el ID, la prioridad y el estado.",
 "Prueba con la 14 y la 31. Sus claves coinciden aunque solo una esté hecha."],
 ["En auditar(tareas), prepara dos conjuntos vacíos para los ID y las claves. Crea tres listas para las tareas aceptadas, los índices descartados y los ID para revisar.",
 "Recorre el lote con enumerate desde cero. Si ya viste el ID, anota el índice original y pasa a la siguiente entrada. La primera versión gana.",
 "Para cada ID nuevo usa clave_revision. Si la clave ya apareció, añade el ID actual a la lista de revisión. Acepta la tarea en ambos casos y recuerda el ID y la clave.",
 "Devuelve las tres listas en una tupla, en ese orden. La primera lleva diccionarios completos. Conserva el orden de llegada y deja intacto el lote."],
 ["En informe(tareas), llama a auditar y desempaqueta sus tres resultados. Usa ids_en_orden para mostrar las entradas y las aceptadas.",
 "Construye una lista de cuatro cadenas con el formato del ejemplo. Añade una línea por cada registro aceptado usando ficha de la unidad anterior. Devuelve la lista. El bloque final imprime cada línea.",
 "Comprueba que la 14 sigue hecha, que la 31 sigue pendiente y que solo el índice 2 queda fuera. El comprobador también probará un lote vacío y lotes con otros ID.",
 "Explica por qué cuatro entradas dan tres fichas y por qué el aviso de revisión no añade una cuarta ficha."]
];
const pistas=["Agrega el campo id al final de la salida. Si usas set en este paso perderás el segundo 14.",
 "La coma entre ambos valores crea el par. Una lista daría problemas en el conjunto.",
 "Usa continue después de anotar un descarte. Recuerda la clave solo cuando el ID sea nuevo.",
 "Para mostrar una lista dentro de una cadena puedes usar una f-string. Llama a ficha dentro del bucle de aceptadas."];
const ejemplos=[
 ["ID de las cuatro entradas","print(ids_en_orden(lote_de_prueba()))","[27, 14, 14, 31]"],
 ["La tarea 27 y la tarea 14","lote = lote_de_prueba()\nprint(clave_revision(lote[0]))\nprint(clave_revision(lote[1]))","(None, 'Leer')\n('T01', 'Leer')"],
 ["Inspecciona las tres listas","aceptadas, descartes, revisar = auditar(lote_de_prueba())\nprint(ids_en_orden(aceptadas))\nprint(descartes)\nprint(revisar)","[27, 14, 31]\n[2]\n[31]"],
 ["Salida del módulo","",informe]
];
function proyecto(k){
  const fin=k===4,id=fin?"2":"2."+k;
  const ayuda=abrir("Comparar con una solución",bloqueCodigo(soluciones[k-1].split("\n")));
  ayuda.dataset.solucion="";ayuda.hidden=true;
  const [titulo,codigo,salida]=ejemplos[k-1];
  return [bloque("turno",fin?"Misión final · Smart Task Manager":"Reto "+id+" · centro/colecciones.py",fin?"El reenvío de la tarea 14":retos[k-1],
    el("ol",{class:"arranque-pasos"},pasos[k-1].map(t=>el("li",null,t))),
    abrir("Tu código guardado · centro/colecciones.py",el("div",{id:"pf-archivo","data-archivo":"colecciones","data-reto":"2."+k},"Conecta tu servidor para leer el archivo."))),
    bloque("ejemplo",fin?"Terminal":"Ejemplo de referencia",titulo,
      fin?comando("python -m centro.colecciones"):[p("Estas llamadas ilustran el resultado. El comprobador ejecuta sus propios ejemplos."),bloqueCodigo(codigo.split("\n"))],terminal(salida)),
    bloque("aplicacion","Terminal 2 · Proyecto","Guarda y comprueba",comando("python comprobar.py "+id),
      el("div",{"data-prueba":id,class:"v-res","aria-live":"polite"}),
      abrir("Pista",p(pistas[k-1]),el("a",{href:enlace([3,4,7,8][k-1])},"Repasar el concepto →")),
      p("La comparación se habilita después del primer intento."),ayuda,
      fin?el("a",{href:"#/estructuras/03/teoria"},"Continuar a la unidad 03 · Operaciones sobre tareas →"):null)];
}
export const examen=[
 [2,'for i, n in enumerate([9, 4, 4]):\n    if n == 9:\n        print(i)',"¿Qué posición señala?",["9","1","0"],2,"El primer elemento tiene índice cero."],
 [4,'a = (None, "Leer")\nb = ("T01", "Leer")\nprint(a == b)',"¿Coinciden los pares?",["True","False","TypeError"],1,"Los talleres son distintos."],
 [5,'s = set([27, 14, 14])\nprint(len(s), 14 in s)',"¿Qué imprime?",["2 True","3 True","2 False"],0,"El conjunto contiene 27 y 14."],
 [6,'vistos = set()\nfor i, n in enumerate([5, 8, 5, 9]):\n    if n in vistos:\n        print(i)\n        continue\n    vistos.add(n)',"¿Qué índice se descarta?",["0","2","5"],1,"Al llegar al índice 2, el ID 5 ya está en vistos."],
 [8,'a = [4, 4, 7]\nb = [4, 7, 4]\nprint(a == b, set(a) == set(b))',"¿Qué se conserva al convertir?",["True True","False False","False True"],2,"Los valores distintos coinciden aunque el orden de las listas cambie."]];
export const extra={
  lab:"En un taller llegan inscripciones (ID de envío, nombre) en este orden. (5, Ana), (7, Sol), (5, Luz), (8, Ana), (9, Luz). Conserva la primera aparición de cada ID. Señala los ID nuevos con un nombre ya aceptado. Imprime en tres líneas los ID aceptados, los índices descartados y los ID para revisar.",
  meta:"[5, 7, 8, 9]\n[2]\n[8]",orientacion:"El envío repetido de Luz no debe generar un aviso cuando llegue el 9.",
  pista:"Recuerda el nombre solo tras aceptar el ID. Usa listas para las tres salidas.",
  sol:`lote = [(5, "Ana"), (7, "Sol"), (5, "Luz"), (8, "Ana"), (9, "Luz")]
ids = set()
nombres = set()
aceptados, descartes, avisos = [], [], []
for i, (n, nombre) in enumerate(lote):
    if n in ids:
        descartes.append(i)
        continue
    if nombre in nombres:
        avisos.append(n)
    ids.add(n)
    nombres.add(nombre)
    aceptados.append(n)
print(aceptados)
print(descartes)
print(avisos)`};
const glosario=[
 ["Lote","Secuencia de entradas que se revisan juntas."],["Índice","Posición de una entrada en el lote original, empezando en cero."],
 ["ID","Identificador de una tarea, independiente de la posición."],["enumerate","Entrega el contador y el elemento actual en cada vuelta."],
 ["Tupla","Secuencia de posiciones fijas. Puede agrupar varios resultados."],["Clave compuesta","Par de taller y título usado para sugerir una revisión."],
 ["Conjunto","Colección de valores distintos que permite consultar pertenencia."],["Hash","Código usado para localizar valores en un conjunto. Una coincidencia de hash por sí sola no demuestra igualdad."],
 ["Reenvío","Nueva aparición de un ID ya aceptado en el mismo lote."],["Aviso","ID nuevo cuya clave ya apareció entre los registros aceptados."]];
function contenido(g,k){
  if(g===0){
    if(!k)return mapa(colecciones,enlace,"La tarea 14 ya estaba hecha. Una copia antigua vuelve a llegar como pendiente. Aprende a conservar la primera versión y a distinguir un reenvío de una nueva tarea parecida.","Visor de colecciones");
    if(k===9)return visor();
    if(k===10)return bloque("teoria","Referencia","Glosario",listaDefiniciones(glosario.map(([termino,texto])=>({termino,texto}))));
    return clase(k,colecciones,"Smart Task Manager");
  }
  if(g===1){
    if(!k)return inicio();
    if(k<=4)return proyecto(k);
    if(k===13)return practica(1,[extra],"extra02","tu proyecto");
    return practica(k-4,colecciones,"02","tu proyecto");
  }
  if(!k)return [prediccion("ds02-inicio",{pregunta:"Una tarea nueva comparte título y taller con la 14, pero lleva el ID 31. ¿Qué haces?",opciones:["Descartarla","Aceptarla y señalarla para revisión","Sustituir la 14"],correcta:1,explicacion:"La coincidencia del par merece revisión. Solo la repetición del ID causa un descarte."},{etiqueta:"Diagnóstico"}),
    el("a",{href:raiz+"repaso/10"},"Ir a la evaluación final →")];
  if(k===9)return [p("Predice cada salida antes de comprobarla."),...[2,6,8].map(n=>bloque("ejemplo","Predicción",colecciones[n-1].titulo,colecciones[n-1].cambios.map(([t,c,s,d])=>[p(t),bloqueCodigo(c.split("\n")),abrir("Comprobar",terminal(s),p(d))])))];
  if(k===10)return [evaluacion(examen,colecciones,enlace,"ds02-final-"),preguntaAbierta("ds02-cierre",{pregunta:"Recibes primero la tarea 14 hecha y luego una copia pendiente. Al invertirlas, ¿qué cambia en el informe y qué queda igual?",puntos:["El ID aceptado sigue siendo 14 y se descarta la segunda aparición.","La ficha conserva el estado de la primera versión recibida.","El conjunto de ID no permite distinguir las versiones."]}),el("a",{href:conectar+"/4"},"Revisar mi misión →")];
  return repaso(k,colecciones,"DS02",enlace);
}
export const unidadColecciones={lecciones:colecciones,contenido,retos,mision,claves:["2.1","2.2","2.3"],conectar,
  titulo:"Colecciones e identidad",siguiente:"#/estructuras/03/teoria",tituloSiguiente:"Unidad 03 · Operaciones sobre tareas",visor:"Visor de colecciones",archivo:"colecciones.py"};
