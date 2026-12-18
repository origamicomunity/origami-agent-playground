import {el,poner,rico} from "../dom.js";
import {bloqueCodigo,comando} from "../codigo.js";
import {bloque,prediccion,preguntaAbierta,listaDefiniciones} from "../piezas.js";
import {panelDatos} from "../puente.js";
import {registros} from "../registros.js";
import {clase,mapa,practica,repaso,evaluacion} from "./estudio.js";

const raiz="#/estructuras/01/", enlace=n=>raiz+"teoria/"+n, conectar=raiz+"practica";
const p=t=>el("p",null,rico(t)), abrir=(t,...h)=>el("details",{class:"revelar"},el("summary",null,t),h);
const terminal=t=>el("pre",{class:"u-terminal",tabindex:0},t);
const retos=["Crea el registro","Devuelve la ficha","Completa una copia"];
const mision="Misión final · Dos tareas llamadas Leer";
export const soluciones=[
'def crear_tarea(identificador, titulo, prioridad, taller_id=None):\n    return {\n        "id": identificador, "title": titulo,\n        "priority": prioridad, "completed": False,\n        "taller_id": taller_id\n    }',
'def ficha(tarea):\n    estado = "Hecha" if tarea["completed"] else "Pendiente"\n    ref = tarea["taller_id"]\n    taller = "Sin taller" if ref is None else ref\n    return f"#{tarea[\'id\']} | {tarea[\'title\']} | {tarea[\'priority\']} | {estado} | {taller}"',
'def completar(tarea):\n    nueva = tarea.copy()\n    nueva["completed"] = True\n    return nueva',
'def demostracion():\n    a = crear_tarea(14, "Leer", "alta", "T01")\n    b = crear_tarea(27, "Leer", "baja")\n    terminada = completar(a)\n    return [ficha(b), ficha(terminada)]'
];
function visor(){
  let orden=[14,27],hecha=false;
  const panel=el("div",{"aria-live":"polite"});
  function render(){
    poner(panel,el("div",{class:"ds-registros"},orden.map((id,i)=>el("article",null,
      el("small",null,"Índice "+i),el("strong",null,"#"+id+" · Leer"),
      p(id===14?"Alta · T01":"Baja · Sin taller"),el("b",null,id===14&&hecha?"✓ Hecha":"Pendiente")))),
      bloqueCodigo(['t14 = crear_tarea(14, "Leer", "alta", "T01")','t27 = crear_tarea(27, "Leer", "baja")',...(hecha?['t14 = completar(t14)']:[]),'orden = ['+orden.map(n=>"t"+n).join(", ")+']','print(orden[0]["id"])','print(t14["completed"])']),
      terminal(orden[0]+"\n"+(hecha?"True":"False")),
      p("La primera posición contiene la tarea "+orden[0]+". La tarea 14 ocupa el índice "+orden.indexOf(14)+". Su ID se conserva."));
  }
  const marcar=el("button",{type:"button",onclick:()=>{hecha=!hecha;marcar.textContent=hecha?"Reabrir #14":"Completar #14";render();}},"Completar #14");
  render();
  return bloque("ejemplo","Visor de registros","Mismo título, distinta identidad",
    p("Sigue la tarea 14 mientras cambias el orden. En el ejemplo, t14 y t27 son los registros que ves arriba. Los controles simulan cambios en memoria."),
    el("div",{class:"u-tools"},el("button",{type:"button",onclick:()=>{orden.reverse();render();}},"Invertir orden"),marcar,
      el("button",{type:"button",onclick:()=>{orden=[14,27];hecha=false;marcar.textContent="Completar #14";render();}},"Reiniciar")),panel);
}
function inicio(){
  return [bloque("aplicacion","Smart Task Manager · Punto de partida","Conserva tu Python Command Center",
    p("Trabaja en una carpeta nueva. Ampliarás el paquete centro con tareas.py. Tu menú y el ZIP de Foundations II se conservan. La agenda se conectará al menú en la unidad 06."),
    el("a",{class:"chip-python",href:"/estructuras-01.zip",download:"estructuras-01.zip"},"Descargar proyecto de la unidad 01 ↓"),
    abrir("Prefiero clonar desde GitHub",p("Si tienes Git, puedes omitir la descarga del ZIP. Abre una terminal en la carpeta donde guardas tus proyectos y ejecuta este comando una sola vez."),
      comando("git clone https://github.com/origamicomunity/origami-python-data-structures.git estructuras-01")),
    p("Si descargaste el ZIP, extráelo. Abre la carpeta estructuras-01 en tu editor. Verifica que ves centro, labs y comprobar.py."),
    abrir("Tengo mi entrega de Foundations II",p("Extrae tu ZIP de la 12 aparte. Copia los seis archivos .py de entrega/centro dentro de estructuras-01/centro. Sustituye solo la base recién descargada. Conserva tareas.py. No edites el ZIP original.")),
    abrir("Voy a usar la base incluida",p("La descarga ya incluye una versión funcional del proyecto anterior, con sus cinco opciones y sus pruebas. Puedes empezar aquí si manejas listas, funciones y módulos."))),
    ...panelDatos(),
    bloque("turno","Proyecto · centro/tareas.py","Desarrolla una tarea en tres retos",
      p("Reemplaza cada raise de la zona indicada. Mantén las funciones anteriores y el bloque de ejecución del final. Los laboratorios son opcionales."),
      el("ol",{class:"arranque-ruta"},[...retos,mision].map((t,i)=>el("li",null,el("a",{href:conectar+"/"+(i+1)},t+" →")))))];
}
const pasos=[
 ["En crear_tarea recibe identificador, titulo, prioridad y el código opcional taller_id. Conserva la firma de la plantilla.",
 "Devuelve un diccionario nuevo con id, title, priority, completed y taller_id. Usa los tres primeros argumentos sin convertirlos. El estado inicial es False y la referencia omitida es None.",
 "Prueba dos llamadas con el mismo título. Deja que quien llama elija el ID. Asume entradas válidas."],
 ["En ficha lee el registro por sus claves y devuelve una sola cadena. No imprimas ni modifiques la tarea.",
 "Muestra Hecha si completed es True y Pendiente si es False. Usa Sin taller para None. En los demás casos conserva el código.",
 "Sigue el orden del ejemplo y deja un espacio a cada lado de las barras. Prueba también con la prioridad escrita antes del título."],
 ["En completar crea una copia de la tarea. Marca la copia como completada y devuélvela.",
 "Conserva el ID, título, prioridad y taller. El registro recibido debe seguir intacto.",
 "Compara los dos estados y comprueba que completar una tarea hecha no la vuelve a abrir."],
 ["En demostracion crea dos tareas llamadas Leer. Primero la 14 con prioridad alta y taller T01. Luego la 27 con prioridad baja y sin taller.",
 "Completa solo la 14. Usa las tres funciones anteriores y devuelve una lista de dos fichas en orden inverso al de creación. Conserva los registros originales.",
 "Ejecuta el módulo y comprueba el resultado. Después verifica también la terminal anterior. La misión revisa las dos salidas y que no hayas escrito las fichas como texto fijo."]
];
const salidas=['{"id": 14, "title": "Leer", "priority": "alta",\n "completed": False, "taller_id": "T01"}',
"#14 | Leer | alta | Pendiente | T01","Original: False\nCopia: True","#27 | Leer | baja | Pendiente | Sin taller\n#14 | Leer | alta | Hecha | T01"];
const pistas=["La clave title guarda el argumento titulo. Pon comillas en la clave y deja el nombre del argumento sin comillas.","Calcula las etiquetas antes de construir la cadena. Comprueba si la referencia es None.","Una segunda asignación por sí sola comparte el objeto. Invoca copy().","Usa la tarea devuelta por completar y coloca su ficha en la segunda posición."];
function proyecto(k){
  const fin=k===4,id=fin?"1":"1."+k;
  const ayuda=abrir("Comparar con una solución",bloqueCodigo(soluciones[k-1].split("\n")));
  ayuda.dataset.solucion="";ayuda.hidden=true;
  return [bloque("turno",fin?"Misión final · Smart Task Manager":"Reto "+id+" · centro/tareas.py",fin?"Dos tareas llamadas Leer":retos[k-1],
    el("ol",{class:"arranque-pasos"},pasos[k-1].map(t=>el("li",null,t))),
    abrir("Tu código guardado · centro/tareas.py",el("div",{id:"pf-archivo","data-archivo":"tareas","data-reto":"1."+k},"Conecta tu servidor para leer el archivo."))),
    bloque("ejemplo",fin?"Terminal":"Ejemplo de referencia",["Registro para 14, Leer, alta y T01","Ficha de la tarea 14","Antes y después de completar","Salida del módulo"][k-1],
      fin?comando("python -m centro.tareas"):p("Este ejemplo describe el resultado de la función. El comprobador también usará datos diferentes."),terminal(salidas[k-1])),
    bloque("aplicacion","Terminal 2 · estructuras-01","Guarda y comprueba",fin?comando("python -m centro.pruebas"):null,
      comando("python comprobar.py "+id),el("div",{"data-prueba":id,class:"v-res","aria-live":"polite"}),
      abrir("Pista",p(pistas[k-1]),el("a",{href:enlace([5,8,7,4][k-1])},"Repasar el concepto →")),
      p("La comparación se habilita después del primer intento."),ayuda,
      fin?el("a",{href:"#/estructuras/02/teoria"},"Continuar a la unidad 02 · Colecciones e identidad →"):null)];
}
const examen=[
 [2,'t = {"priority":"alta", "title":"A"}\nprint(t["title"])',"¿Qué se obtiene?",["alta","A","0"],1,"title identifica el dato sin depender de la posición."],
 [3,'print("False" == False)',"¿Son equivalentes?",["True","False","TypeError"],1,"El texto y el booleano representan tipos distintos."],
 [4,'a = {"id":14}\nb = {"id":27}\nprint([b,a][0]["id"])',"¿Cuál es el primer ID?",["27","0","14"],0,"La posición cero contiene b."],
 [6,'print({"x": None}.get("x", "T01"))',"¿Qué imprime?",["T01","KeyError","None"],2,"El valor de la clave presente es None."],
 [7,'a = {"id":9}\nb = a.copy()\nb["id"] = 7\nprint(a["id"])',"¿Qué conserva el original?",["9","7","Nada"],0,"La asignación solo afecta a la copia."]];
function contenido(g,k){
 if(g===0){
  if(!k)return mapa(registros,enlace,"El historial de tu terminal guarda líneas de texto. Aprende a representar una tarea como cinco datos que puedes consultar y cambiar por separado. La práctica empieza en una copia de tu entrega de Foundations II.","Visor de registros");
  if(k===9)return visor();
  if(k===10)return bloque("teoria","Referencia","Glosario",listaDefiniciones([["Registro","Datos que representan una tarea."],["Clave","Nombre usado para consultar un valor."],["ID","Identificador estable dentro de la agenda."],["Índice","Posición actual de un elemento."],["Referencia opcional","Código de un taller o None."],["Copia superficial","Nuevo diccionario que comparte sus valores con el original."]].map(([termino,texto])=>({termino,texto}))));
  return clase(k,registros,"Smart Task Manager");
 }
 if(g===1){
  if(!k)return inicio();
  if(k<=4)return proyecto(k);
  if(k===13)return practica(1,[extra],"extra01","estructuras-01");
  return practica(k-4,registros,"01","estructuras-01");
 }
 if(!k)return [prediccion("ds01-inicio",{pregunta:"Dos tareas se llaman Leer y cambian de lugar. ¿Qué usarías para reconocer una?",opciones:["El título","El índice","El ID"],correcta:2,explicacion:"El ID se conserva aunque cambie la posición."},{etiqueta:"Diagnóstico"}),el("a",{href:raiz+"repaso/10"},"Ir a la evaluación final →")];
 if(k===9)return [p("Predice cada salida antes de comprobarla."),...[3,4,7].map(n=>bloque("ejemplo","Predicción",registros[n-1].titulo,registros[n-1].cambios.map(([t,c,s,d])=>[p(t),bloqueCodigo(c.split("\n")),abrir("Comprobar",terminal(s),p(d))])))];
 if(k===10)return [evaluacion(examen,registros,enlace,"ds01-final-"),preguntaAbierta("ds01-cierre",{pregunta:"Una agenda ordenada por prioridad marca la tarea equivocada. ¿Qué revisarías?",puntos:["Si se guardó una posición en lugar de un ID.","Si el título se repite.","Si dos nombres apuntan al mismo diccionario."]}),el("a",{href:conectar+"/4"},"Revisar mi misión →")];
 return repaso(k,registros,"DS01",enlace);
}
export const extra={lab:"Crea dos libros llamados Python con ID 3 y 8. Copia el segundo y marca solo la copia como prestada. Muestra el ID del primero, el del segundo y el estado de la copia.",meta:"3 8 True",orientacion:"Los libros comparten título, no ID.",pista:"Usa copy sobre el segundo libro.",sol:'a = {"id":3,"title":"Python","prestado":False}\nb = {"id":8,"title":"Python","prestado":False}\nc = b.copy()\nc["prestado"] = True\nprint(a["id"], b["id"], c["prestado"])'};
export const estructuras={titulo:"De una línea a un registro",archivo:"tareas.py",visor:"Visor de registros",siguiente:"#/estructuras/02/teoria",tituloSiguiente:"Unidad 02 · Colecciones e identidad",lecciones:registros,contenido,retos,mision,claves:["1.1","1.2","1.3"],conectar};
