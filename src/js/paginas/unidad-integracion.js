import {el,poner,rico} from "../dom.js";
import {bloqueCodigo,comando} from "../codigo.js";
import {bloque,prediccion,preguntaAbierta,listaDefiniciones} from "../piezas.js";
import {panelDatos} from "../puente.js";
import {integracion} from "../integracion.js";
import {clase,mapa,practica,repaso,evaluacion} from "./estudio.js";

const raiz="#/estructuras/06/", enlace=n=>raiz+"teoria/"+n, conectar=raiz+"practica";
const p=t=>el("p",null,rico(t));
const abrir=(t,...h)=>el("details",{class:"revelar"},el("summary",null,t),h);
const terminal=t=>el("pre",{class:"u-terminal",tabindex:0},t);
const retos=["Valida y crea una tarea","Presenta las pendientes","Conecta la agenda al menú"];
const mision="Entrega final · Smart Task Manager";
export const bloquesMenu=[
`from .terminal import abrir_agenda
from .busqueda import indexar
from .relaciones import talleres_de_prueba`,
`    opciones.append("Agenda")
    tareas = []
    catalogo = indexar(talleres_de_prueba())`,
`        elif opcion == "6":
            tareas = abrir_agenda(tareas, catalogo)`
];
export const soluciones=[
`def alta(tareas, texto_id, titulo, prioridad, codigo, catalogo):
    n = leer_id(texto_id)
    titulo = titulo.strip()
    prioridad = prioridad.strip().casefold()
    codigo = codigo.strip() or None
    if n is None:
        return tareas, "ID inválido"
    if not titulo:
        return tareas, "título vacío"
    if prioridad not in ("alta", "media", "baja"):
        return tareas, "prioridad inválida"
    nueva = crear_tarea(n, titulo, prioridad)
    nueva, estado = vincular(nueva, codigo, catalogo)
    if estado == "desconocida":
        return tareas, "taller desconocido"
    return agregar(tareas, nueva)`,
`def listar(tareas, catalogo):
    lineas = []
    for tarea in ordenar(pendientes(tareas)):
        detalle = describir(tarea, catalogo)
        lineas.append(f"{detalle} | {tarea['priority']}")
    return lineas`,
bloquesMenu.join("\n\n"),
`def por_taller(tareas, codigo, catalogo):
    seleccion = [t for t in tareas if t["taller_id"] == codigo]
    return listar(seleccion, catalogo)`
];
export const informe="#49 | Leer notas | T01 · Python | alta\n#63 | Leer notas | T02 · Agentes | alta\n#47 | Leer guía | T03 · Datos | media";

const muestra=[
  {id:47,titulo:"Leer guía",prioridad:"media",codigo:"T03"},
  {id:63,titulo:"Leer notas",prioridad:"alta",codigo:"T02"},
  {id:49,titulo:"Leer notas",prioridad:"alta",codigo:"T01"}
];
const talleres={T01:"Python",T02:"Agentes",T03:"Datos",T04:"Web"};
function visor(){
  let tareas=[],historial=[],pantalla="menu";
  const estado=el("strong"),salida=el("pre",{class:"u-terminal guia-final",tabindex:0,role:"status"});
  const almacen=el("div"),ayuda=el("p"),resumen=el("small");
  const boton=(txt,fn)=>el("button",{type:"button",onclick:fn},txt);
  const comandos=(...h)=>el("div",{class:"u-tools"},h);
  const id=el("select",null,[49,63,47].map(n=>el("option",{value:n},"#"+n)));
  const taller=el("select",null,Object.entries(talleres).map(([c,t])=>el("option",{value:c},c+" · "+t)));
  taller.value="T02";
  const menu=comandos(boton("6 · Agenda",()=>{
    pantalla="agenda";
    pintar("SMART TASK MANAGER",tareas.length?"Consulta las pendientes con P. La sesión sigue abierta.":"Usa N para crear las tres tareas del ensayo y P para ordenarlas.");
  }),boton("3 · Convertir 25 °C",()=>{
    historial.push("Convertir temperatura");
    pintar("Fahrenheit: 77.0","Vuelve a entrar con 6. ¿Qué tareas esperas encontrar?");
  }),boton("5 · Salir",()=>{
    pantalla="fin";
    tareas=[];
    pintar("Hasta pronto.\nAcciones: "+historial.length+"\nÚltima: "+(historial.at(-1)||"Ninguna"),"Cerraste el programa. Inicia otra sesión y comprueba qué queda en Pendientes.");
  }));
  function mostrar(codigo){
    const peso={alta:0,media:1};
    const filas=tareas.filter(t=>!t.hecha&&(!codigo||t.codigo===codigo))
      .sort((a,b)=>peso[a.prioridad]-peso[b.prioridad]||a.id-b.id)
      .map(t=>"#"+t.id+" | "+t.titulo+" | "+t.codigo+" · "+talleres[t.codigo]+" | "+t.prioridad);
    if(!tareas.length){
      pintar("Sin pendientes.","La sesión empezó vacía. Pulsa N para crear las tres tareas.");
      return;
    }
    pintar(filas.join("\n")||"Sin pendientes.",codigo?"Pulsa P para quitar el filtro. Observa que los registros de la sesión siguen en su orden de entrada.":"Compara el orden de la pantalla y el de la memoria. Prueba completar la #49 y filtrar por T02.");
  }
  const agenda=el("div",null,comandos(boton("N · Crear las tres",()=>{
    if(tareas.length){pintar("Alta: duplicada","Esos ID ya existen. Consulta las pendientes con P.");return;}
    tareas=muestra.map(t=>({...t,hecha:false}));
    pintar("Alta: creada\nAlta: creada\nAlta: creada","Entraron la #47, la #63 y la #49. Pulsa P y compara el orden.");
  }),boton("P · Pendientes",()=>mostrar()),boton("0 · Volver",()=>{
    pantalla="menu";historial.push("Agenda");
    pintar("MENÚ PRINCIPAL","Prueba la conversión y entra otra vez a la agenda. El 5 cierra la sesión completa.");
  })),el("div",{class:"ds-operaciones"},
    el("div",{class:"ds-filtros"},el("label",null,"ID de tarea",id),comandos(boton("C · Completar",()=>{
      const tarea=tareas.find(t=>t.id===Number(id.value));
      const resultado=!tarea?"ausente":tarea.hecha?"ya hecha":"completada";
      if(tarea)tarea.hecha=true;
      pintar("Completar #"+id.value+": "+resultado,tarea?"Comprueba la otra lectura con P o filtra por taller con T.":"Crea las tareas antes de completar una.");
    }))),el("div",{class:"ds-filtros"},el("label",null,"Taller",taller),
      comandos(boton("T · Por taller",()=>mostrar(taller.value))))));
  const iniciar=boton("Iniciar otra sesión",()=>{
    historial=[];pantalla="menu";id.value="49";taller.value="T02";
    pintar("MENÚ PRINCIPAL","Vuelve a entrar con 6 y pulsa P antes de crear tareas.");
  });
  const fin=comandos(iniciar);
  function pintar(texto,pista){
    const cambio=estado.textContent!=="";
    const anterior=estado.textContent;
    estado.textContent=pantalla==="menu"?"Menú principal":pantalla==="agenda"?"Agenda":"Sesión cerrada";
    resumen.textContent="Acciones registradas · "+historial.length;
    menu.hidden=pantalla!=="menu";agenda.hidden=pantalla!=="agenda";fin.hidden=pantalla!=="fin";
    salida.textContent=texto;ayuda.textContent=pista;
    poner(almacen,tareas.length?el("ol",{class:"ds-lote"},tareas.map(t=>
      el("li",{"data-estado":t.hecha?"aceptada":"espera"},el("span",null,"#"+t.id),el("div",null,el("strong",null,t.titulo),el("small",null,t.prioridad+" · "+talleres[t.codigo])),el("b",null,t.hecha?"Hecha":"Pendiente")))):
      p(pantalla==="fin"?"La memoria de esa sesión se liberó.":"La agenda está vacía."));
    if(cambio&&anterior!==estado.textContent)estado.focus({preventScroll:true});
  }
  estado.tabIndex=-1;
  pintar("MENÚ PRINCIPAL","Entra con 6 para ensayar el cierre del proyecto.");
  return [bloque("ejemplo","01 · Simulador de sesión","¿Qué conserva la terminal?",
    p("Ensaya sin modificar tus archivos. Aquí N carga las tres tareas del ejemplo juntas. En Python vas a escribir cada una por separado."),
    el("div",{class:"ds-sesion"},estado,resumen),menu,agenda,fin,salida,ayuda),
    bloque("partes","02 · En memoria","La agenda en orden de entrada",almacen,
      p("El historial cuenta una acción por visita cuando vuelves con 0. El 5 cierra el programa y descarta las tareas de esa sesión."),
      el("a",{href:conectar},"Abrir mi proyecto →"))];
}

function inicio(){
  return [
    bloque("aplicacion","01 · Smart Task Manager","Continúa tu entrega de la unidad 05",
      p("Si ya tienes **centro/terminal.py**, **centro/pruebas_agenda.py** y **comprobar_terminal.py**, sigue en esa carpeta. Si vienes de una edición anterior, extrae la descarga en otra carpeta. Incluye una base resuelta hasta la 05 y la entrega final para completar."),
      el("a",{class:"chip-python",href:"/estructuras-06.zip",download:"estructuras-06.zip"},"Descargar proyecto de la unidad 06 ↓"),
      abrir("Traer mis propias soluciones",p("Copia tareas.py, colecciones.py, agenda.py, busqueda.py y relaciones.py desde tu carpeta centro anterior. Conserva los archivos nuevos, los comprobadores y el servidor. Puedes copiar también tus laboratorios resueltos."),
        p("La base trae la terminal de Foundations II con tres marcas 6.3. Si personalizaste tu versión, conserva sus módulos y añade las tres secciones indicadas en el reto 6.3 a tu propio __main__.py. Guarda la entrega anterior aparte."))),
    bloque("ejemplo","02 · Terminal 1","Comprueba el catálogo y la terminal",
      p("Detén el servidor anterior con Ctrl+C. En la carpeta de comprobar.py ejecuta una orden por vez."),
      comando("python comprobar.py 5"),comando("python -m centro"),
      p("Escribe Ana, 3, 25 y 5 en líneas separadas. Debes ver Fahrenheit: 77.0. Las cinco opciones originales siguen aquí. Añadirás la sexta en el tercer reto."),
      el("a",{href:"#/estructuras/05/practica/4"},"Revisar la misión anterior →")),
    ...panelDatos(6),
    bloque("turno","Tu entrega","De la primera alta al ZIP",
      p("En terminal.py reemplaza solo el raise de la zona indicada. En __main__.py harás tres inserciones. Cada comprobación vuelve a probar los pasos anteriores."),
      el("ol",{class:"arranque-ruta"},[...retos,mision].map((t,i)=>el("li",null,el("a",{href:conectar+"/"+(i+1)},t+" →")))))];
}
const pasos=[
 ["Completa alta en terminal.py. Recibe la agenda, cuatro textos y el catálogo ya indexado. No uses input ni print en esta función. abrir_agenda ya recoge y muestra los datos.",
  "Usa leer_id con texto_id. Si devuelve None, devuelve (tareas, \"ID inválido\"). El cero sí es válido. Limpia los espacios exteriores del título y rechaza una cadena vacía con título vacío.",
  "Limpia prioridad y pasa sus letras a minúsculas con casefold. Acepta alta, media o baja. Para otro valor devuelve la agenda y prioridad inválida.",
  "Quita los espacios exteriores del código. Si queda vacío, usa None. Crea una tarea provisional con crear_tarea y usa vincular. Si recibes desconocida, devuelve la agenda original y taller desconocido.",
  "Solo entonces devuelve el resultado de agregar. Así conservas los estados creada y duplicada. No cambies la lista recibida ni el catálogo."],
 ["En listar(tareas, catalogo) pide todas las pendientes con pendientes(tareas). Aplica ordenar al resultado sin reemplazar la agenda original.",
  "Para cada tarea usa describir con el catálogo y añade un espacio, una barra vertical, otro espacio y su prioridad.",
  "Devuelve una lista de líneas. Si la selección queda vacía devuelve []. El mensaje Sin pendientes lo escribe mostrar_lineas."],
 ["Abre centro/__main__.py. En la primera zona 6.3 importa abrir_agenda desde .terminal, indexar desde .busqueda y talleres_de_prueba desde .relaciones.",
  "En la segunda zona, antes de while en_marcha, añade Agenda al final de opciones. Crea tareas como lista vacía e indexa el resultado de talleres_de_prueba una sola vez en catalogo.",
  "Después del bloque de la opción 5 y antes del else final añade un elif para el texto 6. Llama a abrir_agenda con tareas y catalogo. Guarda el valor devuelto en tareas.",
  "Conserva el historial original. Al pulsar 0 vuelve al menú y se registra una visita. El 5 sigue saliendo del programa. Deja el comando T para la misión."],
 ["En terminal.py completa por_taller(tareas, codigo, catalogo). El menú ya comprobó el código. Devuelve solo las pendientes del taller solicitado. Usa el campo taller_id y reutiliza listar para mantener el formato y el orden.",
  "Decide cómo preparar la selección sin alterar la agenda ni el catálogo. Si no hay coincidencias devuelve una lista vacía. Conserva también las tareas hechas para consultarlas por ID.",
  "Ejecuta las pruebas y el ensayo de abajo. Antes de comprobar, predice qué cambiará al alternar entre P, T y V. Explica por qué T01 no devuelve lecturas aunque la tarea 49 siga existiendo."]];
const pistas=[
 "Escribe un return por cada rechazo. Tras limpiar el código, la expresión codigo or None convierte el texto vacío en una referencia libre.",
 "Empieza con una lista vacía. Recorre ordenar(pendientes(tareas)) y añade una cadena por registro. La función describir ya incluye el ID, el título y el taller.",
 "Crea la lista antes del bucle. Dentro de la rama de Agenda necesitas una asignación para recoger la lista devuelta, incluso cuando la visita fue muy corta.",
 "Piensa en la entrada de listar. ¿Qué registros tendría que recibir para que su resultado corresponda a un solo taller?"];
function ensayo(){
  return bloque("ejemplo","Ensayo de entrega","Dos títulos iguales, una sola tarea hecha",
    comando("python -m centro.pruebas"),comando("python -m centro.pruebas_agenda"),comando("python -m centro"),
    p("Ejecuta las tres órdenes por separado. En la última escribe Ana y luego 6. Para cada fila pulsa N y escribe los cuatro campos uno por uno, confirmando con Enter."),
    terminal("ID   Título       Prioridad   Taller\n47   Leer guía    media       T03\n63   Leer notas   alta        T02\n49   Leer notas   alta        T01"),
    el("ol",{class:"arranque-pasos"},
      el("li",null,"Pulsa P. Comprueba que la 49 y la 63 tienen el mismo título. El ID resuelve el empate."),
      el("li",null,"Pulsa C y escribe 49. Con V consulta primero la 49 y luego, con otra V, la 63. Solo la 49 debe aparecer hecha."),
      el("li",null,"Pulsa T y escribe T02. Repite con T01 y luego pulsa P. El filtro del taller no debe borrar las demás tareas."),
      el("li",null,"Vuelve con 0. Elige 3 e introduce 25. Regresa con 6 y pide las pendientes con P. Deben seguir la 63 y la 47."),
      el("li",null,"Pulsa 0 y después 5. Reinicia con el último comando, entra con 6 y pulsa P. Comprueba que la agenda empezó vacía. Sal con 0 y 5.")),
    abrir("Contrastar los resultados del ensayo",p("Primer listado"),terminal(informe),
      p("Después de completar la 49"),terminal("T02 → #63 | Leer notas | T02 · Agentes | alta\nT01 → Sin pendientes.\nP   → #63 y #47"),
      p("En el primer cierre deben aparecer tres acciones. Las dos visitas a Agenda y la conversión cuentan una vez cada una."),
      terminal("Fahrenheit: 77.0\nAcciones: 3\nÚltima: Agenda")));
}
function proyecto(k){
  const fin=k===4,id=fin?"6":"6."+k,archivo=k===3?"__main__":"terminal";
  const ayuda=abrir("Comparar con una solución",k===3?bloquesMenu.map((texto,i)=>[
    p(["Junto a las importaciones","Antes del while principal","Justo antes del else que rechaza la opción"][i]),bloqueCodigo(texto.split("\n"))
  ]):bloqueCodigo(soluciones[k-1].split("\n")));
  ayuda.dataset.solucion="";ayuda.hidden=true;
  const ejemplos=[
    ["Dos intentos con el mismo ID",'c = indexar(talleres_de_prueba())\na = []\nfor codigo in ["T99", "T03"]:\n    a, estado = alta(a, "47", " Leer guía ", "Media", codigo, c)\n    print(estado, len(a))',"taller desconocido 0\ncreada 1"],
    ["Vista completa de las tres altas",'from centro.pruebas_agenda import ejemplo\nc = indexar(talleres_de_prueba())\nfor linea in listar(ejemplo(), c):\n    print(linea)',informe]];
  return [bloque("turno",fin?"Misión final · centro/terminal.py":"Reto "+id+" · centro/"+archivo+".py",fin?"Pendientes de un taller":retos[k-1],
    el("ol",{class:"arranque-pasos"},pasos[k-1].map(t=>el("li",null,t))),
    abrir("Tu código guardado · centro/"+archivo+".py",el("div",{id:"pf-archivo","data-archivo":archivo,"data-reto":"6."+k},"Conecta tu servidor para leer el archivo."))),
    fin?ensayo():k===3?bloque("ejemplo","Prueba la sesión","Sal de la agenda sin cerrar el programa",
      comando("python -m centro"),p("Escribe una respuesta por línea. Desde el menú principal entra con 6, elige N y registra la tarea. Vuelve con 0, convierte 25 grados y entra otra vez."),
      terminal("Ana\n6\nN\n47\nLeer guía\nmedia\nT03\n0\n3\n25\n6\nP\n0\n5"),
      abrir("Qué deberías encontrar",terminal("Fahrenheit: 77.0\n#47 | Leer guía | T03 · Datos | media\nAcciones: 3\nÚltima: Agenda"))):
      bloque("ejemplo","Ejemplo de referencia",ejemplos[k-1][0],p("Para probar las llamadas abre Python en la raíz del proyecto, importa las funciones y ejecuta el ejemplo. Tras la última línea del for, pulsa Enter en una línea vacía. Sal con exit() antes de comprobar."),
        comando("{python}"),bloqueCodigo(["from centro.terminal import alta, listar","from centro.busqueda import indexar","from centro.relaciones import talleres_de_prueba",...ejemplos[k-1][1].split("\n")]),terminal(ejemplos[k-1][2])),
    bloque("aplicacion","Terminal 2 · Proyecto",fin?"Comprueba y genera tu entrega":"Guarda y comprueba",comando("python comprobar.py "+id),
      el("div",{"data-prueba":id,class:"v-res","aria-live":"polite"}),
      abrir("Pista",p(pistas[k-1]),el("a",{href:enlace([3,4,6,7][k-1])},"Repasar el concepto →")),
      p("La comparación se habilita después del primer intento."),ayuda),
    fin?bloque("turno","Entrega independiente","Prueba el ZIP sin la plataforma",
      p("Al aprobar, la terminal indica el nombre de **smart-task-manager.zip** junto a comprobar.py. Si ya existe una entrega, se añade un número. El ZIP contiene tu código, la guía y las pruebas. No se envía a ningún servicio."),
      p("Detén el servidor con Ctrl+C. Extrae el ZIP recién generado fuera del proyecto y abre una terminal dentro de **entrega**, al lado de README.md."),
      comando("python -m centro.pruebas"),comando("python -m centro.pruebas_agenda"),comando("python -m centro"),
      p("Sigue el ensayo del README. Guarda este ZIP como cierre de Python Data Structures. En Python Persistence trabajarás sobre una copia para que las tareas sobrevivan al reinicio."),
      el("a",{href:raiz+"repaso"},"Preparar la defensa de mi proyecto →")):null];
}

export const examen=[
 [2,'n = int("0")\nprint(n is None, bool(n))',"¿Qué distingue el ID cero de un fallo de conversión?",["True False","False False","False True"],1,"El cero es un entero válido aunque su valor booleano sea falso."],
 [3,'def alta(ids, n):\n    if n in ids:\n        return ids, "duplicada"\n    return ids + [n], "creada"\n\nids, estado = alta([47], 47)\nprint(estado, len(ids))',"¿Qué recibe el menú después del segundo intento?",["duplicada 1","creada 2","duplicada 2"],0,"El rechazo conserva el ID existente y evita otra alta."],
 [5,'def abrir():\n    for orden in ["P", "0", "C"]:\n        if orden == "0":\n            return orden\n    return "fin"\n\nprint(abrir(), "menú")',"¿Dónde continúa el programa al volver?",["C menú","fin menú","0 menú"],2,"La llamada termina en 0 y el menú recibe el retorno."],
 [6,'def visitar(ids):\n    return ids + [63]\n\nids = [49]\nvisitar(ids)\nprint(ids)',"¿Qué conserva el menú si ignora el retorno?",["[49, 63]","[49]","[63]"],1,"La nueva lista no quedó guardada en ids."],
 [7,'filas = [(49, "T01", True), (63, "T02", False), (47, "T03", False)]\nvista = [n for n, c, hecha in filas if c == "T02" and not hecha]\nprint(vista, len(filas))',"¿Qué muestra el filtro y cuántas tareas quedan en memoria?",["[63] 3","[63] 1","[63, 47] 3"],0,"Solo la 63 está pendiente en T02 y la colección conserva sus tres elementos."]];
export const extra={
 lab:"Un reproductor recibe las órdenes abrir, pausa, abrir y salir. En cada visita añade a la cola una canción nueva con ID 4 y después 7 mediante una función que devuelve otra lista. Pausa conserva la cola. Al salir imprime la cola y luego la cola vacía de una sesión nueva, una lista por línea.",
 meta:"[4, 7]\n[]",orientacion:"Trata la pausa como una vuelta al menú, sin empezar otra sesión.",
 pista:"Inicializa la cola antes del recorrido y recoge el valor que devuelve la visita. Crea otra lista al reiniciar.",
 sol:`def visitar(cola, n):
    return cola + [n]

cola = []
for accion, n in [("abrir", 4), ("pausa", None), ("abrir", 7), ("salir", None)]:
    if accion == "abrir":
        cola = visitar(cola, n)
    elif accion == "salir":
        break
print(cola)
cola = []
print(cola)`};
const glosario=[
 ["Interfaz de terminal","Parte del programa que recibe las respuestas y presenta los resultados."],
 ["Operación","Función que aplica las reglas de la agenda a los argumentos recibidos."],
 ["Retorno temprano","Salida de una función antes de continuar con otros pasos, por ejemplo al rechazar un ID."],
 ["Estado de sesión","Datos que el programa mantiene entre acciones de la misma ejecución."],
 ["Vista","Selección temporal que responde a una consulta sin sustituir la agenda."],
 ["Submenú","Grupo de acciones al que se entra desde el menú principal y del que se puede volver."],
 ["Historial","Lista de acciones válidas del menú principal. Cada visita a Agenda agrega una entrada al volver."],
 ["Regresión","Fallo que un cambio introduce en algo que antes funcionaba."],
 ["Prueba de integración","Ensayo que comprueba la colaboración de varias partes, como el menú, la agenda y el catálogo."],
 ["Persistencia","Capacidad de recuperar datos después de cerrar el proceso que los creó. Es el siguiente paso del proyecto."]];
function contenido(g,k){
  if(g===0){
    if(!k)return mapa(integracion,enlace,"Tu agenda ya sabe crear, ordenar y relacionar tareas. Ahora vas a abrirla desde la terminal, volver al menú sin perder datos y entregar un programa que otra persona pueda ejecutar.","Visor de sesión");
    if(k===9)return visor();
    if(k===10)return bloque("teoria","Referencia","Glosario",listaDefiniciones(glosario.map(([termino,texto])=>({termino,texto}))));
    return clase(k,integracion,"Smart Task Manager");
  }
  if(g===1){
    if(!k)return inicio();
    if(k<=4)return proyecto(k);
    if(k===13)return practica(1,[extra],"extra06","tu proyecto");
    return practica(k-4,integracion,"06","tu proyecto");
  }
  if(!k)return [prediccion("ds06-inicio",{pregunta:"Creas la tarea 49, vuelves con 0, conviertes 25 grados y entras con 6. ¿Dónde debería estar la tarea?",opciones:["Solo en el ZIP","En la agenda de la sesión","Se borró al pulsar 0"],correcta:1,explicacion:"El 0 devuelve la agenda a la terminal. La ejecución continúa hasta salir con 5."},{etiqueta:"Diagnóstico"}),
    el("a",{href:raiz+"repaso/10"},"Ir a la evaluación final →")];
  if(k===9)return [p("Predice cada salida antes de comprobarla."),...[4,6,8].map(n=>bloque("ejemplo","Predicción",integracion[n-1].titulo,integracion[n-1].cambios.map(([t,c,s,d])=>[p(t),bloqueCodigo(c.split("\n")),abrir("Comprobar",terminal(s),p(d))])))];
  if(k===10)return [evaluacion(examen,integracion,enlace,"ds06-final-"),preguntaAbierta("ds06-cierre",{pregunta:"La 49 desapareció de Pendientes. ¿Cómo demostrarías que la completaste sin afectar a la 63 y qué cambia al cerrar la terminal?",puntos:["Consulta ambas por ID con V. Solo la 49 debe aparecer hecha.","Filtra por T02 y después pide P. Deben quedar la 63 y la 47 en la vista general.","Vuelve con 0 y entra con 6 para comprobar que conservas la sesión. Sal con 5 y reinicia para demostrar que la agenda es temporal."]}),
    bloque("aplicacion","Cierre del curso","Tu Smart Task Manager",p("Antes de dar por terminada la entrega, comprueba el ZIP en otra carpeta. Tu siguiente desafío será recuperar los ID, las prioridades y los estados después de cerrar el programa."),
    el("a",{href:conectar+"/4"},"Revisar mi entrega →"),el("p",null,el("a",{href:"#/cursos/python-data-structures"},"Volver al recorrido completo →")))];
  return repaso(k,integracion,"DS06",enlace);
}
export const unidadIntegracion={lecciones:integracion,contenido,retos,mision,claves:["6.1","6.2","6.3"],conectar,
  titulo:"Una agenda dentro de la terminal",visor:"Visor de sesión",archivo:"terminal.py y __main__.py"};
