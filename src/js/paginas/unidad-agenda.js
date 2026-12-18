import {el,poner,rico} from "../dom.js";
import {bloqueCodigo,comando} from "../codigo.js";
import {bloque,prediccion,preguntaAbierta,listaDefiniciones} from "../piezas.js";
import {panelDatos} from "../puente.js";
import {agenda} from "../agenda.js";
import {clase,mapa,practica,repaso,evaluacion} from "./estudio.js";

const raiz="#/estructuras/03/", enlace=n=>raiz+"teoria/"+n, conectar=raiz+"practica";
const p=t=>el("p",null,rico(t));
const abrir=(t,...h)=>el("details",{class:"revelar"},el("summary",null,t),h);
const terminal=t=>el("pre",{class:"u-terminal",tabindex:0},t);
const retos=["Consulta por ID","Agrega sin duplicar","Completa solo la elegida"];
const mision="Misión final · Una sesión de agenda";
export const soluciones=[
`def consultar(tareas, identificador):
    for tarea in tareas:
        if tarea["id"] == identificador:
            return tarea.copy()
    return None`,
`def agregar(tareas, nueva):
    salida = tareas.copy()
    if consultar(tareas, nueva["id"]) is not None:
        return salida, "duplicada"
    salida.append(nueva.copy())
    return salida, "creada"`,
`def completar_por_id(tareas, identificador):
    salida = tareas.copy()
    for i, tarea in enumerate(tareas):
        if tarea["id"] == identificador:
            if tarea["completed"]:
                return salida, "ya hecha"
            salida[i] = completar(tarea)
            return salida, "completada"
    return salida, "ausente"`,
`def eliminar_por_id(tareas, identificador):
    salida = []
    estado = "ausente"
    for tarea in tareas:
        if tarea["id"] == identificador:
            estado = "eliminada"
        else:
            salida.append(tarea)
    return salida, estado`,
`def sesion(tareas):
    nueva = crear_tarea(42, "Repasar", "alta", "T01")
    actual, alta = agregar(tareas, nueva)
    actual, cambio = completar_por_id(actual, 31)
    actual, baja = eliminar_por_id(actual, 27)
    lineas = [
        f"Alta 42: {alta}",
        f"Completar 31: {cambio}",
        f"Eliminar 27: {baja}",
    ]
    for n in [27, 31]:
        tarea = consultar(actual, n)
        detalle = "ausente" if tarea is None else ficha(tarea)
        lineas.append(f"Consulta {n}: {detalle}")
    lineas.append(f"Agenda: {ids_en_orden(actual)}")
    return lineas`
];
export const informe="Alta 42: creada\nCompletar 31: completada\nEliminar 27: eliminada\nConsulta 27: ausente\nConsulta 31: #31 | Leer | media | Hecha | T01\nAgenda: [14, 31, 42]";

function visor(){
  const inicial=[{id:27,titulo:"Leer",prioridad:"baja",taller:"Sin taller",hecha:false},
    {id:14,titulo:"Leer",prioridad:"alta",taller:"T01",hecha:true},
    {id:31,titulo:"Leer",prioridad:"media",taller:"T01",hecha:false}];
  const nueva={id:42,titulo:"Repasar",prioridad:"alta",taller:"T01",hecha:false};
  const ficha=t=>["#"+t.id,t.titulo,t.prioridad,t.hecha?"Hecha":"Pendiente",t.taller].join(" | ");
  const ids=lista=>"["+lista.map(t=>t.id).join(", ")+"]";
  const pasos=[{lista:inicial,mensaje:"Elige una operación para ver su resultado."}];
  const salida=el("div",{"aria-live":"polite"}),filas=el("div");
  const boton=(texto,accion)=>el("button",{type:"button",onclick:accion},texto);
  const seleccion=el("select",{"aria-label":"ID de la tarea",onchange:render},
    [27,14,31,42,99].map(n=>el("option",{value:n},"#"+n)));
  seleccion.value="31";
  const atras=boton("Deshacer",()=>{if(pasos.length>1)pasos.pop();render();});
  function ejecutar(accion){
    const lista=pasos.at(-1).lista, n=accion==="agregar"?42:Number(seleccion.value);
    let siguiente=lista, estado, llamada=accion+"(actual, "+n+")";
    const t=lista.find(x=>x.id===n);
    if(accion==="agregar"){
      llamada="agregar(actual, nueva)";
      estado=t?"duplicada":"creada";
      if(!t)siguiente=[...lista,nueva];
    }else if(accion==="invertir"){
      siguiente=lista.slice().reverse();estado="orden invertido";llamada="actual[::-1]";
    }else if(accion==="consultar")estado=t?ficha(t):"None · ausente";
    else if(!t)estado="ausente";
    else if(accion==="completar_por_id"){
      estado=t.hecha?"ya hecha":"completada";
      siguiente=lista.map(x=>x.id===n?{...x,hecha:true}:x);
    }else{
      estado="eliminada";siguiente=lista.filter(x=>x.id!==n);
    }
    pasos.push({lista:siguiente,mensaje:llamada+" → "+estado});
    render();
  }
  function render(){
    const {lista,mensaje}=pasos.at(-1);
    const n=Number(seleccion.value);
    atras.disabled=pasos.length===1;
    poner(filas,lista.length?el("ol",{class:"ds-lote"},lista.map((t,i)=>el("li",{"aria-current":t.id===n?"step":null,"data-estado":t.hecha?"aceptada":"espera"},
      el("span",null,"["+i+"]"),el("div",null,el("strong",null,"#"+t.id+" · "+t.titulo),el("small",null,t.prioridad+" · "+t.taller)),el("b",null,t.hecha?"Hecha":"Pendiente")))):p("La agenda está vacía. Puedes crear la tarea 42."));
    poner(salida,terminal(mensaje+"\nAntes: "+ids(pasos.at(-2)?.lista||inicial)+"\nAhora: "+ids(lista)),
      p(lista.some(t=>t.id===n)?"La tarea "+n+" ocupa el índice "+lista.findIndex(t=>t.id===n)+".":"El ID "+n+" no está en esta versión."));
  }
  render();
  return bloque("ejemplo","Visor de operaciones","Tres lecturas, tres ID",
    p("Trabajas sobre una simulación de la unidad 02. Completa dos veces la 31 y después invierte la lista. ¿Qué cambia al consultar la misma tarea?"),
    el("div",{class:"u-tools ds-acciones"},el("label",null,"ID ",seleccion),
      boton("Consultar",()=>ejecutar("consultar")),boton("Completar",()=>ejecutar("completar_por_id")),boton("Eliminar",()=>ejecutar("eliminar_por_id"))),
    salida,filas,el("div",{class:"u-tools"},boton("Crear #42 · Repasar",()=>ejecutar("agregar")),boton("Invertir orden",()=>ejecutar("invertir")),atras,
      boton("Reiniciar",()=>{pasos.length=1;seleccion.value="31";render();})),
    p("Crear siempre intenta agregar la 42. Elige el ID 99 para probar una ausencia. Estos cambios solo viven en el visor."),
    abrir("Reproduce la misión",p("Reinicia, crea la 42, completa la 31 y elimina la 27. Consulta la 27 y luego la 31. Comprueba que quedan los ID 14, 31 y 42.")));
}

function inicio(){
  return [
    bloque("aplicacion","01 · Smart Task Manager","Retoma la agenda de la unidad 02",
      p("Si tu carpeta ya contiene **centro/agenda.py** y **comprobar_agenda.py**, sigue allí. Si tienes la edición anterior, extrae el ZIP en una carpeta nueva. La descarga incluye versiones de referencia de las unidades 01 y 02."),
      el("a",{class:"chip-python",href:"/estructuras-03.zip",download:"estructuras-03.zip"},"Descargar proyecto de la unidad 03 ↓"),
      abrir("Usar mis soluciones anteriores",p("Copia los archivos .py de tu centro anterior en estructuras-03/centro. Conserva el nuevo agenda.py. Puedes llevar tus laboratorios 01 y 02 a la carpeta labs. Deja intacto tu proyecto original."),
        p("Usa los comprobadores y el servidor de la nueva carpeta. No copies el código privado de conexión. Para registrar los resultados en esta copia, ejecuta las pruebas anteriores."))),
    bloque("ejemplo","02 · Terminal 1","Comprueba las versiones anteriores",
      p("Abre la carpeta que contiene comprobar.py. Si sigue abierto el servidor anterior, detenlo con Ctrl+C. Ejecuta estos comandos uno por uno."),
      comando("python comprobar.py 1"),comando("python comprobar.py 2"),comando("python -m centro.colecciones"),
      p("Busca la lista de aceptadas [27, 14, 31]. La 14 está hecha y la 31 sigue pendiente. El módulo agenda ya toma esa lista con auditar."),
      el("a",{href:"#/estructuras/02/practica/4"},"Revisar la misión de la unidad 02 →")),
    ...panelDatos(3),
    bloque("turno","Proyecto · centro/agenda.py","Tres retos y una sesión completa",
      p("Reemplaza los raise dentro de cada zona TODO. Conserva las firmas y el bloque principal. Tus funciones reciben datos y devuelven resultados. El menú original se mantiene hasta la unidad 06."),
      el("ol",{class:"arranque-ruta"},[...retos,mision].map((t,i)=>el("li",null,el("a",{href:conectar+"/"+(i+1)},t+" →")))))];
}

const pasos=[
 ["En consultar(tareas, identificador) recorre los registros aceptados. Busca por el campo id, incluso si el ID vale 0.",
  "Al encontrarlo devuelve una copia del diccionario. Si agotas el recorrido, devuelve None. No imprimas ni cambies la agenda.",
  "Comprueba el último registro, un ID ausente y una lista vacía."],
 ["En agregar(tareas, nueva) recibe un diccionario ya creado. Prepara una lista nueva y usa consultar para comprobar el ID.",
  "Si el ID está ocupado devuelve la copia de la lista y el estado duplicada. Conserva la versión anterior aunque la nueva tenga otro título.",
  "Si está libre añade una copia de nueva al final y devuelve la lista junto con creada. Se permiten títulos iguales."],
 ["En completar_por_id(tareas, identificador) recorre la lista. Conserva los elementos en su posición original.",
  "Si el ID corresponde a una tarea pendiente, usa completar de la unidad 01 y sustituye solo ese registro en una lista nueva. Devuelve la lista y completada.",
  "Si ya estaba hecha devuelve la copia y ya hecha. Si el ID falta devuelve la copia y ausente. En los tres casos la entrada debe seguir intacta."],
 ["En 3.4 implementa eliminar_por_id. Devuelve una lista nueva sin el ID indicado y el estado eliminada. Si no aparece, conserva el contenido en una lista nueva y devuelve ausente.",
  "En 3.5 implementa sesion(tareas). Usa crear_tarea para crear la 42, Repasar, prioridad alta y taller T01. Agrégala, completa la 31 y elimina la 27. Usa la lista que devuelve cada operación para la siguiente.",
  "Consulta la 27 y la 31 en la última versión. Para cada una muestra ausente si obtienes None o usa ficha si existe. Obtén los ID finales con ids_en_orden.",
  "Devuelve una lista de seis cadenas con el formato del ejemplo. Usa los estados reales. El comprobador cambiará los datos de partida, incluso con una tarea 42 ya existente."]
];
const ejemplos=[
  ["Consultar sobre la lista aceptada","print(ficha(consultar(aceptadas, 31)))\nprint(consultar(aceptadas, 99))","#31 | Leer | media | Pendiente | T01\nNone"],
  ["Intentar la misma alta dos veces",'nueva = crear_tarea(42, "Repasar", "alta", "T01")\na, r = agregar(aceptadas, nueva)\nb, s = agregar(a, nueva)\nprint(ids_en_orden(b), r, s)',"[27, 14, 31, 42] creada duplicada"],
  ["Comparar dos intentos y una ausencia","a, r = completar_por_id(aceptadas, 31)\nb, s = completar_por_id(a, 31)\nc, t = completar_por_id(b, 99)\nprint(r, s, t)","completada ya hecha ausente"],
  ["Salida de la misión","",informe]
];
const pistas=["Deja return None fuera del bucle. Llama a copy() sobre la tarea encontrada.",
  "Copia la lista incluso cuando rechaces el alta. Para un ID libre usa append sobre la copia.",
  "Usa enumerate. La posición sirve para colocar el resultado de completar y el ID para elegirlo.",
  "En la baja puedes acumular todo registro cuyo ID sea diferente. En la sesión separa la lista del mensaje cada vez que recibas una tupla."];
function proyecto(k){
  const fin=k===4,id=fin?"3":"3."+k;
  const ayuda=abrir("Comparar con una solución",soluciones.slice(k-1,fin?5:k).map(s=>bloqueCodigo(s.split("\n"))));
  ayuda.dataset.solucion="";ayuda.hidden=true;
  const [titulo,codigo,salida]=ejemplos[k-1];
  return [bloque("turno",fin?"Misión final · Smart Task Manager":"Reto "+id+" · centro/agenda.py",fin?"Una sesión de agenda":retos[k-1],
    el("ol",{class:"arranque-pasos"},pasos[k-1].map(t=>el("li",null,t))),
    abrir("Tu código guardado · centro/agenda.py",el("div",{id:"pf-archivo","data-archivo":"agenda","data-reto":fin?"3.4,3.5":id},"Conecta tu servidor para leer el archivo."))),
    bloque("ejemplo",fin?"Terminal":"Ejemplo de referencia",titulo,
      fin?comando("python -m centro.agenda"):[p("El ejemplo usa las tareas aceptadas de la unidad 02. El comprobador ejecutará los casos de prueba."),bloqueCodigo(codigo.split("\n"))],terminal(salida)),
    bloque("aplicacion","Terminal 2 · Proyecto","Guarda y comprueba",comando("python comprobar.py "+id),
      el("div",{"data-prueba":id,class:"v-res","aria-live":"polite"}),
      abrir("Pista",p(pistas[k-1]),el("a",{href:enlace([2,4,5,8][k-1])},"Repasar el concepto →")),
      p("La comparación se habilita después del primer intento."),ayuda,
      fin?el("a",{href:"#/estructuras/04/teoria"},"Continuar a la unidad 04 · Buscar y ordenar →"):null)];
}
export const examen=[
 [2,'def buscar(ids, n):\n    for x in ids:\n        if x == n:\n            return x\n    return None\nprint(buscar([27, 14], 14))',"¿Qué devuelve la segunda vuelta?",["27","14","None"],1,"El retorno de ausencia se alcanza solo si el recorrido termina sin éxito."],
 [3,'r = {"id": 0, "completed": False}\nprint(r is None)',"¿La tarea está ausente?",["True","None","False"],2,"Tanto el ID cero como el estado pendiente son datos válidos."],
 [5,'a = [{"hecha": False}]\nb = a.copy()\nb[0]["hecha"] = True\nprint(a[0]["hecha"])',"¿Cómo queda la entrada?",["True","False","KeyError"],0,"El diccionario aún se comparte. Sustituye el registro en la copia."],
 [7,'ids = [27, 14, 31]\nx = ids.pop(1)\nprint(x, ids)',"¿Qué se retiró y qué queda?",["27 [14, 31]","14 [27, 31]","1 [27, 14, 31]"],1,"pop recibe una posición y devuelve el elemento retirado."],
 [8,'inicio = [14]\nactual = inicio + [31]\nactual = inicio + [42]\nprint(actual)',"¿Qué versión usó la última suma?",["[14, 31, 42]","[14, 31]","[14, 42]"],2,"La última suma se hizo sobre inicio. Se pierde el 31."]];
export const extra={
  lab:"Un préstamo tiene el campo id y el booleano devuelto. Implementa devolver(libros, n) con lista nueva y los estados devuelto, ya devuelto o ausente. Desde un único préstamo de ID 7 sin devolver, encadena pedidos para 7, 7 y 9. Imprime cada mensaje y después los estados inicial y final juntos.",
  meta:"devuelto\nya devuelto\nausente\nFalse True",orientacion:"Piensa en qué se parece devolver un libro a completar una tarea.",
  pista:"Copia solo el registro que cambia y pasa la lista devuelta al siguiente pedido.",
  sol:`def devolver(libros, n):
    salida = libros.copy()
    for i, libro in enumerate(libros):
        if libro["id"] == n:
            if libro["devuelto"]:
                return salida, "ya devuelto"
            salida[i] = libro.copy()
            salida[i]["devuelto"] = True
            return salida, "devuelto"
    return salida, "ausente"

inicio = [{"id": 7, "devuelto": False}]
actual = inicio
for n in [7, 7, 9]:
    actual, aviso = devolver(actual, n)
    print(aviso)
print(inicio[0]["devuelto"], actual[0]["devuelto"])`};
const glosario=[
 ["Contrato","Acuerdo sobre las entradas, resultados y cambios permitidos de una función."],
 ["Búsqueda secuencial","Revisión de los registros uno por uno hasta hallar una coincidencia o agotar la colección."],
 ["None","Valor elegido para comunicar que una consulta no encontró el ID."],
 ["Versión","Lista que representa la agenda en un momento de la sesión."],
 ["Copia superficial","Copia del contenedor que sigue compartiendo sus elementos internos."],
 ["Idempotencia","Propiedad por la cual repetir la misma operación deja el mismo estado final."],
 ["Desempaquetar","Asignar los elementos de un resultado a nombres separados."],
 ["Alta y baja","Incorporar un registro y retirar un registro, respectivamente."],
 ["pop","Método de lista que retira y devuelve el elemento de una posición. Sin argumento toma el último."]];
function contenido(g,k){
  if(g===0){
    if(!k)return mapa(agenda,enlace,"Tu agenda conserva tres tareas llamadas Leer. ¿Cómo completas solo la 31 y cómo respondes si alguien pregunta por una tarea eliminada? Aprende a encadenar operaciones conservando la lista inicial.","Visor de operaciones");
    if(k===9)return visor();
    if(k===10)return bloque("teoria","Referencia","Glosario",listaDefiniciones(glosario.map(([termino,texto])=>({termino,texto}))));
    return clase(k,agenda,"Smart Task Manager");
  }
  if(g===1){
    if(!k)return inicio();
    if(k<=4)return proyecto(k);
    if(k===13)return practica(1,[extra],"extra03","tu proyecto");
    return practica(k-4,agenda,"03","tu proyecto");
  }
  if(!k)return [prediccion("ds03-inicio",{pregunta:"La tarea 31 pasó de la tercera posición a la primera. ¿Cómo la completas?",opciones:["Busco el ID 31","Actualizo el índice 2","Marco todas las llamadas Leer"],correcta:0,explicacion:"Solo el ID se mantiene al cambiar la posición y distingue las tres lecturas."},{etiqueta:"Diagnóstico"}),
    el("a",{href:raiz+"repaso/10"},"Ir a la evaluación final →")];
  if(k===9)return [p("Predice cada salida antes de comprobarla."),...[2,5,8].map(n=>bloque("ejemplo","Predicción",agenda[n-1].titulo,agenda[n-1].cambios.map(([t,c,s,d])=>[p(t),bloqueCodigo(c.split("\n")),abrir("Comprobar",terminal(s),p(d))])))];
  if(k===10)return [evaluacion(examen,agenda,enlace,"ds03-final-"),preguntaAbierta("ds03-cierre",{pregunta:"Eliminaste la 27 y volviste a pedir la misma baja. ¿Qué comprobarías antes de usar esta función en el menú?",puntos:["La segunda operación devuelve ausente.","No se elimina ninguna otra tarea, incluso si la lista está vacía.","Las dos versiones finales tienen el mismo contenido y la inicial conserva la 27."]}),el("a",{href:conectar+"/4"},"Revisar mi misión →")];
  return repaso(k,agenda,"DS03",enlace);
}
export const unidadAgenda={lecciones:agenda,contenido,retos,mision,claves:["3.1","3.2","3.3"],conectar,
  titulo:"Operaciones sobre tareas",siguiente:"#/estructuras/04/teoria",tituloSiguiente:"Unidad 04 · Buscar y ordenar",visor:"Visor de operaciones",archivo:"agenda.py"};
