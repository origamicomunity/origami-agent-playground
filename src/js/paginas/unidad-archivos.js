import { el, poner, rico } from "../dom.js";
import { bloqueCodigo, comando } from "../codigo.js";
import { bloque, listaDefiniciones, prediccion, preguntaAbierta } from "../piezas.js";
import { panelConexion } from "../puente.js";
import { clase, mapa, practica, repaso, evaluacion } from "./estudio.js";
import { archivos, extra } from "../archivos.js";

const raiz = "#/persistencia/01/";
const enlace = n => raiz+"teoria/"+n;
const conectar = raiz+"practica";
const p = texto => el("p", null, rico(texto));
const abrir = (nombre,...hijos) => el("details",{class:"revelar"},el("summary",null,nombre),hijos);
const terminal = texto => el("pre",{class:"u-terminal",tabindex:0},texto);
const visor = "Visor de rutas";
const informe = "#47 | Leer guía | media | Pendiente | T03\n#63 | Leer notas | alta | Pendiente | T02\n#49 | Leer notas | alta | Hecha | T01";
const turno = "#81 | Revisar diseño | media | Pendiente | T03\n#72 | Revisar diseño | alta | Hecha | Sin taller";

function simulador(){
  let desdeLabs=false, fija=false, sesion=1, memoria=true, mensaje="Todavía no guardaste el informe.";
  const disco=new Map();
  const vista=el("div",{"aria-live":"polite"});
  const carpeta=()=>desdeLabs?"/boveda/labs":"/boveda";
  const ruta=()=>(fija?"/boveda":carpeta())+"/datos/agenda.txt";
  const boton=(texto,accion)=>el("button",{type:"button",onclick:()=>{accion();pintar();}},texto);
  const ancla=boton("Desde el módulo",()=>{fija=true;mensaje="La ruta nace en centro/archivos.py. Vuelve a leer.";});
  const relativa=boton("Desde la terminal",()=>{fija=false;mensaje="La búsqueda comienza en la carpeta de ejecución.";});
  const guardar=boton("Guardar informe",()=>{disco.set(ruta(),informe);mensaje="Informe guardado en "+ruta();});
  const reiniciar=boton("Reabrir desde labs",()=>{
    sesion++;desdeLabs=true;memoria=false;mensaje="Otro proceso. La lista anterior ya no está en memoria. Prueba leer el archivo.";
  });
  const leer=boton("Leer informe",()=>{
    mensaje=disco.get(ruta())??(disco.size?"FileNotFoundError · El archivo existe en otra carpeta. Cambia el punto de partida.":"No hay informe. Reinicia el ejemplo y guarda antes de cerrar.");
  });
  const reset=boton("Reiniciar ejemplo",()=>{disco.clear();desdeLabs=fija=false;sesion=1;memoria=true;mensaje="Todavía no guardaste el informe.";});
  function pintar(){
    ancla.setAttribute("aria-pressed",String(fija));
    relativa.setAttribute("aria-pressed",String(!fija));
    guardar.disabled=!memoria;
    reiniciar.disabled=desdeLabs;
    const dato=(titulo,valor,detalle)=>el("article",null,el("small",null,titulo),el("strong",null,valor),p(detalle));
    poner(vista,
      el("div",{class:"ds-registros pp-rutas"},
        dato("Sesión "+sesion+" · Memoria",memoria?"3 tareas":"0 tareas",memoria?"#49 hecha · #63 pendiente":"La nueva sesión empezó vacía."),
        dato("Archivo en disco",disco.size?"1 informe":"Sin guardar",[...disco.keys()][0]||"Aún no hay archivo.")),
      bloqueCodigo(["from pathlib import Path",fija?"base = Path(__file__).resolve().parent.parent":"base = Path.cwd()",'ruta = base / "datos" / "agenda.txt"']),
      terminal("Carpeta de ejecución   "+carpeta()+"\nRuta calculada         "+ruta()+"\n\n"+mensaje));
  }
  pintar();
  return bloque("ejemplo",visor,"Un informe, dos carpetas de arranque",
    p("Guarda el informe, reabre desde labs y pulsa Leer informe. Si falla, cambia a Desde el módulo y vuelve a leer. Es una simulación. Tu disco queda intacto."),
    el("div",{class:"u-tools"},relativa,ancla),vista,
    el("div",{class:"u-tools"},guardar,reiniciar,leer,reset),
    abrir("¿Por qué puedo leer tres fichas si la memoria dice cero?",p("Leer recupera el texto guardado. La agenda de la sesión nueva sigue vacía. Para volver a operar por ID tendrás que reconstruir los registros en la unidad 02.")));
}

function inicio(){
  return [
    bloque("aplicacion","01 · Proyecto 03","De Smart Task Manager a Knowledge Vault",
      p("Necesitas Python 3.11 o posterior y un editor. Descarga y extrae el ZIP en una carpeta nueva. Abre `persistencia-01` en tu editor. Debes ver `centro`, `informe.py` y `comprobar.py` al mismo nivel."),
      el("a",{class:"chip-python",href:"/persistencia-01.zip",download:"persistencia-01.zip"},"Descargar proyecto de la unidad 01 ↓"),
      abrir("Continuar con mi entrega de Data Structures",p("Descomprime también tu smart-task-manager.zip. Copia los módulos .py de entrega/centro a persistencia-01/centro. Reemplaza solo los módulos equivalentes de la base nueva y conserva archivos.py. Tu entrega original queda aparte."),
        p("Usaremos ejemplo() de centro/pruebas_agenda.py, completar_por_id() de centro/agenda.py y ficha() de centro/tareas.py. Mantén las firmas, los datos de ejemplo y las pruebas de la unidad 06."),
        el("a",{href:"#/estructuras/06/practica/4"},"Revisar la entrega anterior →")),
      abrir("Empezar con la base de referencia",p("La descarga incluye la agenda completa. Antes de avanzar, localiza en centro/pruebas_agenda.py las dos tareas Leer notas. Explica por qué completar la 49 deja la 63 pendiente. Si necesitas practicar por ID, vuelve a la unidad 03."),
        el("a",{href:"#/estructuras/03/teoria"},"Repasar operaciones por ID →"))),
    bloque("ejemplo","02 · Terminal 1","Verifica la agenda que vas a ampliar",
      p("Abre una terminal en la carpeta donde ves comprobar.py. Las pruebas revisan la calculadora y la agenda en una copia temporal. Si fallan, corrige primero la entrega o extrae una base limpia."),
      comando("python comprobar.py entorno"),terminal("✓ Terminal y agenda listas. Puedes continuar con el reto 1.1."),
      p("Tu menú sigue disponible con `python -m centro`. La nueva herramienta informe.py usa la colección de ejemplo. El informe de esta unidad no modifica el arranque del menú.")),
    ...panelConexion(1,"persistencia")
  ];
}

export const soluciones=[
  'def ruta_informe():\n    return Path(__file__).resolve().parent.parent / "datos" / "agenda.txt"',
  'def guardar(ruta, texto):\n    ruta.parent.mkdir(parents=True, exist_ok=True)\n    with ruta.open("w", encoding="utf-8") as archivo:\n        archivo.write(texto)',
  'def leer(ruta):\n    try:\n        with ruta.open("r", encoding="utf-8") as archivo:\n            return archivo.read()\n    except FileNotFoundError:\n        return None',
  'def exportar(tareas, ruta):\n    lineas = [ficha(tarea) for tarea in tareas]\n    guardar(ruta, "\\n".join(lineas))'
];
const pasos=[
  {nombre:"Encuentra el informe",funcion:"ruta_informe()",tema:3,
   caso:"Abres el proyecto desde dos terminales. Ambas deben mostrar la misma dirección absoluta, aunque la carpeta de ejecución cambie.",
   tareas:["En centro/archivos.py reemplaza el raise del bloque 1.1. Parte de __file__, resuelve la dirección y sube desde el módulo hasta la raíz del proyecto.",
     "Añade datos y agenda.txt como componentes. Devuelve un Path sin crear carpetas ni escribir archivos.",
     "Ejecuta los dos ensayos. La primera parte de la ruta depende de tu equipo. Verifica que no aparezca labs antes de datos."],
   pruebas:[["python informe.py ruta","…/persistencia-01/datos/agenda.txt"],["cd labs\n{python} ../informe.py ruta\ncd ..","…/persistencia-01/datos/agenda.txt"]],
   pista:"Cuenta dos niveles desde archivos.py. Resolver una ruta que nace en cwd() la fija en el lugar equivocado."},
  {nombre:"Guarda la primera nota",funcion:"guardar(ruta, texto)",tema:5,
   caso:"En una instalación limpia todavía falta datos. La segunda vez el directorio ya existe y el informe debe contener solo la versión más reciente.",
   tareas:["Crea la carpeta padre y los niveles que falten. Usa el Path recibido, incluso si su nombre es distinto de agenda.txt.",
     "Abre con with, modo w y UTF-8 explícito. Escribe el texto tal como llegó, sin añadir un salto. Este comando reemplaza datos/agenda.txt. Úsalo solo para los ejemplos del curso.",
     "Ejecuta el comando dos veces y abre el archivo en el editor. Debes encontrar una sola línea con el texto Mañana · revisión #49."],
   pruebas:[["python informe.py nota","Nota guardada."]],
   pista:"Prepara ruta.parent. Si la nota se repite, revisa el modo de apertura."},
  {nombre:"Resuelve el primer arranque",funcion:"leer(ruta)",tema:7,
   caso:"Una persona aún no ha escrito su primer informe. Otra guardó uno vacío. La interfaz debe distinguirlas sin provocar una escritura.",
   tareas:["Usa with y modo r con UTF-8. Devuelve la lectura completa, incluyendo los espacios y saltos originales.",
     "Devuelve None solo ante FileNotFoundError. Si el archivo existe y está vacío, devuelve la cadena vacía. Deja que otros errores lleguen al llamador.",
     "Lee tu nota del reto anterior. El comprobador también usa una ruta ausente, un archivo vacío y bytes inválidos en una carpeta temporal."],
   pruebas:[["python informe.py leer","Mañana · revisión #49"]],
   pista:"Conserva el return dentro de with y captura la excepción alrededor del bloque entero. No uses strip()."},
  {nombre:"Dos turnos, un solo informe",funcion:"exportar(tareas, ruta)",tema:8,
   caso:"Tu compañera quiere consultar la última agenda al día siguiente desde otra carpeta. Dos tareas comparten título y solo una está hecha.",
   tareas:["Convierte cada tarea con ficha() de Data Structures en el orden recibido, sin cambiar la lista. Prepara todas las líneas antes de abrir el archivo. Si falta un campo debe propagarse KeyError sin truncar el informe anterior.",
     "Une las líneas con un salto entre fichas y ninguno al final. Llama a guardar una vez. Una lista vacía debe producir un archivo vacío.",
     "Ejecuta guardar y luego leer. Comprueba la 49 y la 63. Después guarda el segundo turno con dos ID nuevos y lee desde labs. Explica por qué la tarea 47 dejó de aparecer y por qué la 72 está hecha.",
     "Añade una prueba propia en prueba_personal.py para una tarea con tilde y sin taller. Usa una carpeta temporal y confirma con assert que leer devuelve la ficha original. Conserva tu prueba junto al proyecto."],
   pruebas:[["python informe.py guardar\n{python} informe.py leer","Informe guardado · 3 tareas.\n"+informe],
     ["python informe.py turno\ncd labs\n{python} ../informe.py leer\ncd ..","Informe guardado · 2 tareas.\n"+turno]],
   pista:"Genera primero una lista de cadenas. join coloca el separador solo entre dos elementos. El comando turno crea sus propios datos. No escribas esos títulos dentro de exportar."}
];
function reto(k){
  const paso=pasos[k-1], final=k===4, id=final?"1":"1."+k;
  const ayuda=abrir("Comparar con una solución",bloqueCodigo(soluciones[k-1].split("\n")),
    p("Cierra el ejemplo y prueba con otra carpeta o con otra tarea. Explica qué se mantiene al cambiar la entrada."));
  ayuda.dataset.solucion=""; ayuda.hidden=true;
  return [
    bloque("turno",final?"Misión final · Knowledge Vault":"Reto "+id+" · centro/archivos.py",paso.funcion,
      p(paso.caso),p("Edita únicamente el cuerpo marcado TODO 1."+k+" y conserva los marcadores."),
      el("ol",{class:"arranque-pasos"},paso.tareas.map(t=>el("li",null,rico(t)))),
      abrir("Tu código guardado · centro/archivos.py",el("div",{id:"pf-archivo","data-archivo":"archivos","data-reto":"1."+k},"Conecta el proyecto para ver tu archivo."))),
    bloque("ejemplo","Terminal 2 · persistencia-01","Ensayo en tu equipo",
      paso.pruebas.map(([cmd,salida])=>[cmd.split("\n").map(linea=>comando(linea)),terminal(salida)]),
      final?[p("La prueba personal se revisa por separado. Ejecuta el archivo y comprueba que termina sin errores. Luego cambia el texto esperado, observa el AssertionError y restaura la comparación original."),comando("python prueba_personal.py")]:null),
    bloque("aplicacion","Comprobador local","Guarda y comprueba",comando("python comprobar.py "+id),
      el("div",{"data-prueba":id,class:"v-res","aria-live":"polite"}),
      abrir("Pista",p(paso.pista),el("a",{href:enlace(paso.tema)},"Repasar el concepto →")),
      p("La solución se habilita después de tu primer intento. Cada comprobación vuelve a ejecutar los pasos anteriores en una copia temporal."),ayuda,
      final?el("a",{class:"chip-python",href:raiz+"repaso"},"Ir al repaso →"):el("a",{href:conectar},"Ver conexión y descarga →"))
  ];
}
const examen=[
 [2,'from pathlib import Path\np = Path("taller") / "notas.txt"\nprint(p.parent.name)',"¿Qué parte de la ruta queda?",["taller","notas","notas.txt"],0,"parent devuelve la carpeta y name su nombre."],
 [3,'from pathlib import Path\nbase = Path("proyecto/centro/archivos.py")\nprint(base.parent.parent.name)',"¿Cuál es la raíz del ejemplo?",["centro","proyecto","archivos.py"],1,"Dos niveles desde el archivo llevan a proyecto."],
 [5,'with ruta.open("w", encoding="utf-8") as f:\n    f.write("B")\nprint(f.closed)',"La ruta contenía A. ¿Qué queda y qué se imprime?",["AB y True","B y False","B y True"],2,"w reemplaza y al salir del bloque se cierra."],
 [6,'print(len("año".encode("utf-8")))',"¿Cuántos bytes ocupa este texto?",["3","4","5"],1,"La ñ requiere dos bytes y cada una de las otras letras uno."],
 [7,'texto = leer(ruta)\nprint(texto is None)',"Con el contrato de la unidad, ¿qué imprime para un archivo de cero bytes?",["False","True","FileNotFoundError"],0,"leer devuelve una cadena vacía. Solo una ruta ausente da None."]];
const terminos=[
 ["Persistencia","Conservar información entre ejecuciones."],["Path","Objeto que representa una ubicación, exista o no."],
 ["Directorio de trabajo","Punto de partida de las rutas relativas del proceso."],["__file__","Ubicación desde la que se cargó el módulo."],
 ["resolve()","Obtiene una dirección absoluta y resuelve enlaces simbólicos."],["parent","Ruta inmediatamente superior."],
 ["mkdir","Crea una carpeta. parents=True crea niveles y exist_ok=True permite reutilizarla."],
 ["with","Delimita el uso del archivo y asegura su cierre al salir del bloque."],["r, w y a","Leer, reemplazar y añadir al final."],
 ["UTF-8","Reglas que convierten caracteres en bytes y viceversa."],["FileNotFoundError","La ruta solicitada no se encontró."],
 ["UnicodeDecodeError","Los bytes no forman texto válido según la codificación elegida."]];
function contenido(g,k){
  if(g===0){
    if(!k)return mapa(archivos,enlace,"Al salir de Smart Task Manager se vacía la agenda. Aprende a conservar un informe legible y a recuperarlo desde otra terminal. Explora las ocho lecciones y reproduce el fallo en el visor antes de editar tu proyecto.",visor);
    if(k===9)return simulador();
    if(k===10)return bloque("teoria","Referencia","Glosario",listaDefiniciones(terminos.map(([termino,texto])=>({termino,texto}))));
    return clase(k,archivos,"Knowledge Vault");
  }
  if(g===1){
    if(!k)return inicio();
    if(k<=4)return reto(k);
    if(k===13)return practica(1,[extra],"extra01","persistencia-01");
    return practica(k-4,archivos,"01","persistencia-01");
  }
  if(!k)return [prediccion("pp01-inicio",{pregunta:"La nota se lee desde la raíz y desaparece al empezar en labs. ¿Qué revisarías primero?",opciones:["El orden de las tareas","La ruta que se está abriendo","El estado de la tarea 49"],correcta:1,explicacion:"Dos rutas relativas iguales pueden apuntar a archivos distintos al cambiar de carpeta."},{etiqueta:"Diagnóstico"}),
    el("div",{class:"u-tools"},el("a",{class:"chip-python",href:raiz+"repaso/1"},"Empezar por tema →"),el("a",{href:raiz+"repaso/10"},"Ir a la evaluación →"))];
  if(k===9)return [p("Anticipa la salida y después abre la explicación."),[3,5,7].map(n=>bloque("ejemplo","Predicciones",archivos[n-1].titulo,archivos[n-1].cambios.map(([t,c,s,d])=>[p(t),bloqueCodigo(c.split("\n")),abrir("Verificar",terminal(s),p(d))])))];
  if(k===10)return [evaluacion(examen,archivos,enlace,"pp01-final-"),
    preguntaAbierta("pp01-cierre",{pregunta:"Tu compañera ve la 72 hecha en el informe, pero su menú arranca vacío. ¿Qué conservó la aplicación y qué falta para editar la agenda mañana?",puntos:["El archivo conserva una representación legible.","El menú crea una lista nueva.","Hace falta recuperar registros con tipos e ID. Ese es el objetivo de la unidad 02."]}),
    el("a",{href:conectar+"/4"},"Revisar la misión →")];
  return repaso(k,archivos,"PP01",enlace);
}
export const unidadArchivos={
  curso:"python-persistence", titulo:"Archivos y rutas", proyecto:"Knowledge Vault", archivo:"archivos.py",
  visor, lecciones:archivos, contenido, retos:pasos.slice(0,3).map(x=>x.nombre),
  mision:"Misión final · "+pasos[3].nombre, claves:["1.1","1.2","1.3"], conectar,
  siguiente:"#/persistencia/02/teoria", tituloSiguiente:"Unidad 02 · Guardar y recuperar JSON"
};
