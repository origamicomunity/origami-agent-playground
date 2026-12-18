import {el,poner,rico} from "../dom.js";
import {bloqueCodigo,comando} from "../codigo.js";
import {bloque,prediccion,preguntaAbierta,listaDefiniciones} from "../piezas.js";
import {panelDatos} from "../puente.js";
import {busqueda} from "../busqueda.js";
import {clase,mapa,practica,repaso,evaluacion} from "./estudio.js";

const raiz="#/estructuras/04/", enlace=n=>raiz+"teoria/"+n, conectar=raiz+"practica";
const p=t=>el("p",null,rico(t));
const abrir=(t,...h)=>el("details",{class:"revelar"},el("summary",null,t),h);
const terminal=t=>el("pre",{class:"u-terminal",tabindex:0},t);
const retos=["Filtra las pendientes","Ordena por prioridad","Construye el índice por ID"];
const mision="Misión final · El plan de lectura";
export const soluciones=[
`def pendientes(tareas, texto=""):
    parte = texto.strip().casefold()
    return [t.copy() for t in tareas
            if not t["completed"] and parte in t["title"].casefold()]`,
`def ordenar(tareas):
    pesos = {"alta": 0, "media": 1, "baja": 2}

    def clave(t):
        return (pesos[t["priority"]], t["title"].casefold(), t["id"])

    return sorted(tareas, key=clave)`,
`def indexar(tareas):
    return {t["id"]: t.copy() for t in tareas}`,
`def informe(tareas, texto, consultas):
    visibles = pendientes(tareas, texto)
    vista = ordenar(visibles)
    indice = indexar(tareas)
    lineas = [
        f"Agenda: {ids_en_orden(tareas)}",
        f"Pendientes: {ids_en_orden(visibles)}",
        f"Por prioridad: {ids_en_orden(vista)}",
    ]
    for n in consultas:
        registro = consultar(tareas, n)
        directo = indice.get(n)
        if registro != directo:
            raise ValueError("Las consultas no coinciden")
        detalle = "ausente" if directo is None else ficha(directo)
        lineas.append(f"ID {n}: {detalle}")
    return lineas`
];
export const informe="Agenda: [14, 31, 42, 63, 58, 49, 47, 52]\nPendientes: [63, 58, 49, 47]\nPor prioridad: [49, 63, 47, 58]\nID 31: #31 | Leer | media | Hecha | T01\nID 27: ausente\nID 49: #49 | Leer notas | alta | Pendiente | T01";
const datos=[
  [14,"Leer","alta",true,"T01"],[31,"Leer","media",true,"T01"],[42,"Repasar","alta",false,"T01"],
  [63,"Leer notas","alta",false,"T02"],[58,"Leer","baja",false,null],[49,"Leer notas","alta",false,"T01"],
  [47,"Leer guía","media",false,null],[52,"Repasar","media",false,"T02"]
].map(([id,title,priority,completed,taller_id])=>({id,title,priority,completed,taller_id}));
const peso={alta:0,media:1,baja:2};
function comparar(a,b){
  const x=a.title.toLowerCase(),y=b.title.toLowerCase();
  return peso[a.priority]-peso[b.priority] || (x<y?-1:x>y?1:0) || a.id-b.id;
}
export function visor(){
  const indice=new Map(datos.map(t=>[t.id,t]));
  const boton=(t,f)=>el("button",{type:"button",onclick:f},t);
  const texto=el("input",{type:"search",value:"Leer",placeholder:"Todos los títulos",oninput:pintar});
  const orden=el("select",{onchange:pintar},el("option",{value:"prioridad"},"Prioridad, título e ID"),el("option",{value:"entrada"},"Orden de llegada"));
  const etiquetas=el("div",{class:"ds-filtros"},el("label",null,"Buscar en pendientes",texto),el("label",null,"Ordenar por",orden));
  const vista=el("div",{"aria-live":"polite"});
  const selector=el("select",{onchange:comparacion},[31,27,49,14,42,63,58,47,52].map(n=>el("option",{value:n},"#"+n)));
  const consulta=el("div",{"aria-live":"polite"});
  function seleccion(){
    const termino=texto.value.trim().toLowerCase();
    return datos.filter(t=>!t.completed&&t.title.toLowerCase().includes(termino));
  }
  function comparacion(){
    const n=Number(selector.value),t=indice.get(n),pos=datos.findIndex(r=>r.id===n);
    const pasos=pos<0?datos.length:pos+1;
    const esta=seleccion().some(r=>r.id===n);
    const razon=!t?"La tarea fue eliminada en la unidad 03. La agenda completa tampoco la contiene.":t.completed?"Existe en la agenda y ya está hecha. Por eso no aparece entre las pendientes.":esta?"La tarea está en la agenda y pasa el filtro actual.":"La tarea existe y está pendiente. Su título no coincide con tu búsqueda.";
    poner(consulta,el("div",{class:"ds-registros ds-compara"},
      el("article",null,el("small",null,"Recorrido de la lista"),el("strong",null,pasos+(pasos===1?" comparación":" comparaciones")),
        el("span",null,datos.slice(0,pasos).map(r=>r.id).join(" → "))),
      el("article",null,el("small",null,"Índice ya construido"),el("strong",null,"1 llamada a get"),el("span",null,"indice.get("+n+")"))),
      terminal(t?["#"+n,t.title,t.priority,t.completed?"Hecha":"Pendiente",t.taller_id||"Sin taller"].join(" | "):"None · ausente"),
      p(razon));
  }
  function pintar(){
    const lista=seleccion();
    const filas=orden.value==="prioridad"?lista.slice().sort(comparar):lista;
    poner(vista,el("p",{class:"codigo-titulo"},lista.length+" de 8 tareas · Solo pendientes"),
      filas.length?el("ol",{class:"ds-lote"},filas.map((t,i)=>el("li",{"data-estado":t.priority==="alta"?"aviso":t.priority==="media"?"aceptada":"espera"},
        el("span",null,"[" + i + "]"),el("div",null,el("strong",null,"#"+t.id+" · "+t.title),el("small",null,t.taller_id||"Sin taller")),el("b",null,t.priority)))):
        p("Ninguna pendiente coincide. Borra el texto para ver todas las pendientes."),
      filas.some(t=>t.id===63)?p(orden.value==="prioridad"?"La 49 y la 63 empatan en prioridad y título. El menor ID queda primero.":"La 63 llegó antes que la 49. Cambia el orden para ver cómo se resuelve el empate."):null);
    comparacion();
  }
  pintar();
  return [bloque("ejemplo","01 · Visor de búsqueda","¿Qué vas a leer primero?",
    p("Esta simulación parte de ocho tareas. Prueba con Leer, notas o repasar. Vacía el campo para ver todas las pendientes."),
    etiquetas,vista,el("div",{class:"u-tools"},boton("Quitar filtro de texto",()=>{texto.value="";pintar();}),boton("Reiniciar",()=>{texto.value="Leer";orden.value="prioridad";selector.value="31";pintar();}))),
    bloque("partes","02 · La agenda completa","¿Dónde quedó la tarea 31?",
      p("Consulta la 31, la 27 y la 49 sin cambiar el filtro. La búsqueda por ID siempre usa la agenda original."),
      el("div",{class:"ds-filtros"},el("label",null,"Consultar por ID",selector)),consulta,
      p("El índice se preparó una vez leyendo los ocho registros. Los conteos muestran comparaciones de ID y llamadas a get. No miden tiempo ni incluyen el coste inicial del índice."),
      abrir("Ver la agenda de entrada",terminal(datos.map(t=>"#"+t.id+" · "+t.title+" · "+t.priority+" · "+(t.completed?"Hecha":"Pendiente")).join("\n"))))];
}
function inicio(){
  return [
    bloque("aplicacion","01 · Smart Task Manager","Recupera tu agenda de la unidad 03",
      p("Si ya tienes **centro/busqueda.py** y **comprobar_busqueda.py**, sigue en esa carpeta. Si vienes de la edición anterior, extrae esta descarga en una carpeta nueva. Incluye la base de referencia hasta la 03 y el módulo de búsqueda para completar."),
      el("a",{class:"chip-python",href:"/estructuras-04.zip",download:"estructuras-04.zip"},"Descargar proyecto de la unidad 04 ↓"),
      abrir("Continuar con mis propias soluciones",p("Copia los archivos .py de tu centro anterior dentro de estructuras-04/centro y conserva busqueda.py. Puedes trasladar tus laboratorios a labs. Mantén la carpeta original como respaldo."),
        p("Usa los nuevos comprobadores y el servidor de esta descarga. Para registrar las pruebas de la 01 y la 02 en la copia, vuelve a ejecutarlas en esta carpeta."))),
    bloque("ejemplo","02 · Terminal 1","Comprueba el punto de partida",
      p("Detén el servidor anterior con Ctrl+C. Abre una terminal junto a comprobar.py y ejecuta estos comandos por separado."),
      comando("python comprobar.py 3"),comando("python -m centro.agenda"),
      p("La última línea debe mostrar los ID 14, 31 y 42. La sesión vive en memoria. agenda_de_prueba vuelve a ejecutar tus operaciones y añade cinco tareas. No necesitas copiar la salida de la terminal."),
      el("a",{href:"#/estructuras/03/practica/4"},"Revisar el cierre de la unidad 03 →")),
    ...panelDatos(4),
    bloque("turno","Proyecto · centro/busqueda.py","Prepara un plan de lectura",
      p("Sustituye el raise de cada zona TODO. Conserva las firmas, agenda_de_prueba y el bloque principal. Las funciones devuelven resultados sin imprimir ni pedir datos."),
      el("ol",{class:"arranque-ruta"},[...retos,mision].map((t,i)=>el("li",null,el("a",{href:conectar+"/"+(i+1)},t+" →")))))];
}
const pasos=[
 ["En pendientes(tareas, texto=\"\") prepara el término con strip() y casefold().",
  "Usa una comprensión de lista. Incluye una copia de cada registro pendiente si el término aparece en su título al aplicar casefold(). Respeta el orden de llegada y la escritura original.",
  "Sin término o con espacios solamente devuelve todas las pendientes. Si nada coincide devuelve una lista vacía."],
 ["En ordenar(tareas) devuelve una lista nueva con sorted. Conserva todos los registros recibidos, incluso los que estén hechos.",
  "Crea una función para key. Devuelve una tupla con el rango de prioridad, el título con casefold() y el ID entero. Ordena de alta a media y después baja.",
  "Respeta el orden alfabético entre títulos de la misma prioridad. Si también empatan los títulos, gana el menor ID. Deja intacta la entrada."],
 ["En indexar(tareas) devuelve un diccionario cuya clave sea el ID entero y cuyo valor sea una copia de la tarea completa.",
  "Parte de la agenda íntegra con ID únicos. Conserva las tareas hechas. Si la lista está vacía devuelve un diccionario vacío.",
  "Prueba get con el ID 31 y el 27. La primera consulta debe recuperar una tarea hecha y la segunda debe devolver None."],
 ["En informe(tareas, texto, consultas) usa pendientes y ordenar. Devuelve una lista de cadenas. Las tres primeras muestran los ID de la agenda, la selección en orden de entrada y la selección ordenada. Usa ids_en_orden.",
  "Construye una sola vez el índice de la agenda completa. Para cada ID, compara la respuesta de consultar de la unidad 03 con indice.get. Si difieren, lanza ValueError para señalar que usaste versiones distintas.",
  "Añade una línea por pedido, incluidos los repetidos. Usa ficha si encuentras la tarea y la palabra ausente si recibes None. Si no hay pedidos, conserva las tres primeras líneas.",
  "Ejecuta el módulo con el ejemplo incluido. Explica por qué la 31 aparece hecha, la 27 está ausente y la 49 encabeza las lecturas pendientes."]];
const ejemplos=[
 ["Texto con espacios y mayúsculas",'tareas = agenda_de_prueba()\nprint(ids_en_orden(pendientes(tareas, " LEER ")))',"[63, 58, 49, 47]"],
 ["El desempate de las dos lecturas",'r = pendientes(agenda_de_prueba(), "leer")\nprint(ids_en_orden(ordenar(r)))\nprint(ids_en_orden(r))',"[49, 63, 47, 58]\n[63, 58, 49, 47]"],
 ["Hecha o eliminada",'indice = indexar(agenda_de_prueba())\nprint(indice.get(31)["completed"])\nprint(indice.get(27))',"True\nNone"],
 ["Salida del plan de lectura","",informe]
];
const pistas=["Primero lee el for. Luego combina las dos condiciones con and. A la izquierda escribe la copia del registro.",
 "Asigna 0 a alta, 1 a media y 2 a baja. Pasa la función como key sin ejecutarla.",
 "Usa una comprensión de diccionario. Antes de los dos puntos va el ID y después la copia del registro.",
 "Indexa tareas antes del bucle. Compara los resultados con != y solo llama a ficha cuando el valor no sea None."];
function proyecto(k){
  const fin=k===4,id=fin?"4":"4."+k;
  const ayuda=abrir("Comparar con una solución",bloqueCodigo(soluciones[k-1].split("\n")));
  ayuda.dataset.solucion="";ayuda.hidden=true;
  const [titulo,codigo,salida]=ejemplos[k-1];
  return [bloque("turno",fin?"Misión final · Smart Task Manager":"Reto "+id+" · centro/busqueda.py",fin?"El plan de lectura":retos[k-1],
    el("ol",{class:"arranque-pasos"},pasos[k-1].map(t=>el("li",null,t))),
    abrir("Tu código guardado · centro/busqueda.py",el("div",{id:"pf-archivo","data-archivo":"busqueda","data-reto":"4."+k},"Conecta tu servidor para leer el archivo."))),
    bloque("ejemplo",fin?"Terminal":"Ejemplo de referencia",titulo,
      fin?comando("python -m centro.busqueda"):[p("Estas llamadas muestran el resultado esperado. El comprobador usa también otras agendas."),bloqueCodigo(codigo.split("\n"))],terminal(salida)),
    bloque("aplicacion","Terminal 2 · Proyecto","Guarda y comprueba",comando("python comprobar.py "+id),
      el("div",{"data-prueba":id,class:"v-res","aria-live":"polite"}),
      abrir("Pista",p(pistas[k-1]),el("a",{href:enlace([3,6,7,8][k-1])},"Repasar el concepto →")),
      p("La comparación se habilita después del primer intento."),ayuda,
      fin?el("a",{href:"#/estructuras/05/teoria"},"Continuar a la unidad 05 · Datos relacionados →"):null)];
}
export const examen=[
 [2,'parte = "  LEER ".strip().casefold()\nprint(parte in "Leer notas".casefold())',"¿Pasa el filtro de texto?",["True","False","None"],0,"Se quitan los espacios exteriores y se comparan ambos textos con casefold."],
 [3,'print([n for n in [6, 2, 4, 8] if n > 2 and n < 8])',"¿Qué orden conserva la comprensión?",["[4, 6]","[6, 4]","[6, 4, 8]"],1,"Se respetan las posiciones relativas de la entrada."],
 [5,'r = {"alta": 0, "baja": 2, "media": 1}\nprint(sorted(["baja", "media"], key=r.get))',"¿Qué criterio gana?",["['baja', 'media']","[1, 2]","['media', 'baja']"],2,"El rango de media es menor y la salida contiene las etiquetas."],
 [6,'print(sorted([(0, "leer", 63), (0, "leer", 49)])[0][2])',"¿Qué ID aparece primero?",["63","49","0"],1,"El tercer componente desempata."],
 [8,'t = {"id": 4, "completed": False}\nindice = {4: t.copy()}\nt["completed"] = True\nprint(indice[4]["completed"])',"¿Qué estado conserva la copia?",["False","True","None"],0,"La copia corresponde al momento en que se creó el índice."]];
export const extra={
 lab:"En una biblioteca cada libro tiene id, titulo y disponible. Recibes el 8 (Sol, disponible), el 3 (sol, prestado) y el 2 (Sol, disponible). Filtra disponibles con sol en el título sin distinguir mayúsculas. Ordena por título con casefold e ID. Imprime la lista de ID visibles y luego la disponibilidad del 3 consultando el catálogo completo por ID.",
 meta:"[2, 8]\nFalse",orientacion:"Un préstamo impide mostrar el libro como disponible, pero conserva su registro.",
 pista:"Construye el índice con todos los libros. Para el orden usa una tupla de título e ID.",
 sol:`libros = [
    {"id": 8, "titulo": "Sol", "disponible": True},
    {"id": 3, "titulo": "sol", "disponible": False},
    {"id": 2, "titulo": "Sol", "disponible": True},
]
def clave(libro):
    return (libro["titulo"].casefold(), libro["id"])

visibles = [l for l in libros if l["disponible"] and "sol" in l["titulo"].casefold()]
indice = {l["id"]: l.copy() for l in libros}
print([l["id"] for l in sorted(visibles, key=clave)])
print(indice[3]["disponible"])`};
const glosario=[
 ["Vista","Selección de registros preparada para responder una pregunta."],
 ["Predicado","Función que devuelve un valor booleano para decidir si un elemento cumple una condición."],
 ["casefold","Método que prepara un texto para compararlo sin distinguir mayúsculas de minúsculas."],
 ["Comprensión","Expresión que recorre datos y construye una colección, con un filtro opcional."],
 ["Clave de orden","Valor que se compara para decidir qué elemento va primero."],
 ["Estabilidad","Propiedad que conserva el orden relativo de los elementos cuyas claves empatan."],
 ["Índice por ID","Diccionario que relaciona cada ID con su registro."],
 ["Recorrido secuencial","Comparación de elementos hasta encontrar el buscado o agotar la colección."],
 ["Coste de construcción","Trabajo y memoria necesarios para preparar una estructura antes de consultarla."]];
function contenido(g,k){
  if(g===0){
    if(!k)return mapa(busqueda,enlace,"Necesitas un plan de lectura. Algunas tareas están hechas, otras empatan en prioridad y una ya fue eliminada. Aprende a mostrar las pendientes sin perder la posibilidad de consultar el resto.","Visor de búsqueda");
    if(k===9)return visor();
    if(k===10)return bloque("teoria","Referencia","Glosario",listaDefiniciones(glosario.map(([termino,texto])=>({termino,texto}))));
    return clase(k,busqueda,"Smart Task Manager");
  }
  if(g===1){
    if(!k)return inicio();
    if(k<=4)return proyecto(k);
    if(k===13)return practica(1,[extra],"extra04","tu proyecto");
    return practica(k-4,busqueda,"04","tu proyecto");
  }
  if(!k)return [prediccion("ds04-inicio",{pregunta:"La 31 no aparece entre las lecturas pendientes. ¿Cómo averiguas si fue eliminada?",opciones:["Invierto el orden","Busco en la agenda completa","Busco solo en las pendientes"],correcta:1,explicacion:"La tarea podría existir y estar hecha. Necesitas la agenda completa para comprobarlo."},{etiqueta:"Diagnóstico"}),
    el("a",{href:raiz+"repaso/10"},"Ir a la evaluación final →")];
  if(k===9)return [p("Predice cada salida antes de comprobarla."),...[3,6,8].map(n=>bloque("ejemplo","Predicción",busqueda[n-1].titulo,busqueda[n-1].cambios.map(([t,c,s,d])=>[p(t),bloqueCodigo(c.split("\n")),abrir("Comprobar",terminal(s),p(d))])))];
  if(k===10)return [evaluacion(examen,busqueda,enlace,"ds04-final-"),preguntaAbierta("ds04-cierre",{pregunta:"Al consultar la 31, el recorrido la encuentra pero el índice devuelve None. ¿Qué revisarías?",puntos:["Que el índice se haya construido con la agenda completa.","Que ambas búsquedas usen el mismo ID entero y la misma versión.","Que el filtro de pendientes solo se use para preparar la vista."]}),el("a",{href:conectar+"/4"},"Revisar mi misión →")];
  return repaso(k,busqueda,"DS04",enlace);
}
export const unidadBusqueda={lecciones:busqueda,contenido,retos,mision,claves:["4.1","4.2","4.3"],conectar,
  titulo:"Buscar y ordenar",siguiente:"#/estructuras/05/teoria",tituloSiguiente:"Unidad 05 · Datos relacionados",visor:"Visor de búsqueda",archivo:"busqueda.py"};
