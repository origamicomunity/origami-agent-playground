import { el, poner, rico } from "../dom.js";
import { bloqueCodigo, comando } from "../codigo.js";
import { bloque, listaDefiniciones, prediccion, preguntaAbierta } from "../piezas.js";
import { panelConexion } from "../puente.js";
import { clase, mapa, practica, repaso, evaluacion } from "./estudio.js";
import { temasRepo, extraRepo } from "../repositorios.js";

const raiz="#/persistencia/03/", enlace=n=>raiz+"teoria/"+n, conectar=raiz+"practica";
const p=t=>el("p",null,rico(t));
const abrir=(t,...h)=>el("details",{class:"revelar"},el("summary",null,t),h);
const terminal=t=>el("pre",{class:"u-terminal pp-salida-turno",tabindex:0},t);
const visor="Visor de almacenamiento";
const secuencia=[47,47,63,999];

// Cada destino mantiene su documento durante el turno. Reabrir recrea la copia de ensayo.
export function sesionTurno(){
  const archivo=new Map([[47,false],[63,true],[49,true]]);
  let copia=new Map(archivo);
  const escrituras=[0,0];
  function estado(i,id){
    const hecha=(i===0?copia:archivo).get(id);
    return hecha===undefined?"—":hecha?"Hecha":"Pendiente";
  }
  return {
    estado,escrituras,
    reabrir(){copia=new Map(archivo);escrituras[0]=0;},
    completar(i,id){
      const medio=i===0?copia:archivo;
      const resultado=!medio.has(id)?"ausente":medio.get(id)?"ya hecha":"completada";
      if(resultado==="completada"){
        medio.set(id,true);
        escrituras[i]++;
      }
      return "#"+id+" · "+resultado+" · "+estado(i,id);
    }
  };
}
function ejemploTurno(){
  const sesion=sesionTurno();
  return secuencia.map(id=>sesion.completar(0,id)).join("\n");
}
export const resultadoTurno=ejemploTurno();

function simulador(){
  let sesion=sesionTurno(), elegido=0, historial=[];
  const boton=(nombre,accion)=>el("button",{type:"button",onclick:accion},nombre);
  const encabezado=el("code",null);
  const aviso=el("p",{class:"v-res","aria-live":"polite"});
  const registro=terminal("");
  const destinos=["Memoria","JSON"];
  const ramas=destinos.map((nombre,i)=>el("button",{type:"button","aria-label":"Usar "+nombre,onclick:()=>{
    elegido=i;
    pintar(i===0?"El ensayo trabaja sobre su propia copia. Prueba completar la 47 dos veces.":
      "Ahora las llamadas van al archivo simulado. Al reabrir, el ensayo empezará con una copia del archivo.");
  }}));
  function pintar(mensaje){
    encabezado.textContent="RepositorioTareas("+(elegido===0?"memoria":"archivo")+")";
    ramas.forEach((b,i)=>{
      b.setAttribute("aria-pressed",String(elegido===i));
      const n=sesion.escrituras[i];
      b.setAttribute("aria-description","Tarea 47 · "+sesion.estado(i,47)+" · "+n+(n===1?" escritura":" escrituras"));
      poner(b,el("span",null,destinos[i]),el("strong",null,"#47 · "+sesion.estado(i,47)),
        el("small",null,n+(n===1?" escritura":" escrituras")));
    });
    registro.textContent=historial.join("\n")||"Sin operaciones. La 49 y la 63 ya están hechas.";
    aviso.textContent=mensaje;
  }
  function completar(id){
    const antes=sesion.escrituras[elegido];
    const linea=sesion.completar(elegido,id);
    historial.push(destinos[elegido].padEnd(7)+"  "+linea);
    if(historial.length>8)historial.shift();
    const guardada=sesion.escrituras[elegido]!==antes;
    pintar(guardada?(elegido===0?"La 47 cambió en la copia. El archivo conserva su estado anterior. Repite el pedido y observa el contador.":
      "La 47 quedó guardada en JSON. Reabre para cargar una copia nueva desde ese archivo."):
      id===999?"El ID 999 está ausente. No se crea una tarea ni se escribe.":"La tarea ya estaba hecha. El contador de escrituras se mantiene.");
  }
  const volver=boton("Reabrir",()=>{
    sesion.reabrir();elegido=0;historial=[];
    pintar(sesion.estado(1,47)==="Hecha"?"La copia nueva recuperó la 47 hecha desde JSON. El contador del ensayo vuelve a cero.":
      "La copia se volvió a crear desde JSON. La 47 sigue pendiente en el archivo. Selecciona JSON y completa la tarea.");
  });
  const iniciar=()=>{
    sesion=sesionTurno();elegido=0;historial=[];
    pintar("Empieza en memoria con la 47 pendiente. Observa qué destino recibe la primera escritura.");
  };
  iniciar();
  return [
    bloque("ejemplo",visor,"¿Dónde termina el cambio de la 47?",
      p("Completa la 47 en memoria y pulsa Reabrir. Luego pulsa la tarjeta JSON, repite la operación y vuelve a abrir. Este visor simula los dos destinos sin tocar tu disco."),
      el("div",{class:"pp-conexion"},
        el("div",{class:"pp-origen"},el("small",null,"Repositorio de tareas"),encabezado),
        el("div",{class:"pp-ramas",role:"group","aria-label":"Destino de las operaciones"},ramas)),
      el("div",{class:"u-tools"},boton("Completar #47",()=>completar(47)),boton("Completar #63",()=>completar(63)),
        boton("Probar #999",()=>completar(999)),volver,boton("Reiniciar",iniciar)),
      aviso,el("p",{class:"codigo-titulo"},"Últimas ocho operaciones de la sesión"),registro,
      abrir("¿Por qué los contadores pueden ser diferentes?",p("Solo una transición de pendiente a hecha llama a guardar. El ensayo cuenta escrituras sobre su copia. Al reabrir se crea una copia nueva. El contador de JSON acumula escrituras del visor hasta que pulses Reiniciar."))),
    bloque("prueba","Antes de programar","Reproduce el turno de la misión",
      p("Reinicia el ejemplo y prueba en orden 47, 47, 63 y 999. Cambia a JSON y repite la secuencia. Anticipa qué llamada escribirá en cada destino."),
      abrir("Contrastar el resultado",terminal(resultadoTurno),p("Hay cuatro solicitudes, tres ID distintos y una escritura por destino. La segunda petición de la 47 comprueba que repetir el pedido conserva el estado.")),
      el("a",{class:"chip-python",href:conectar},"Llevarlo a mi proyecto →"))
  ];
}

// Cuerpos de los cuatro bloques con la sangría que necesitan dentro de su clase o función.
export const cuerpos=[
  '        self.almacen = almacen',
  '        doc = self.almacen.leer()\n        if doc is None:\n            return None\n        return buscar_por_id(doc["tareas"], identificador)',
  '        doc = self.almacen.leer()\n        if doc is None:\n            return "sin agenda"\n        actual, estado = completar_por_id(doc["tareas"], identificador)\n        if estado == "completada":\n            self.almacen.guardar({"tareas": actual, "talleres": doc["talleres"]})\n        return estado',
  '    lineas = []\n    for n in identificadores:\n        estado = repo.completar(n)\n        tarea = repo.consultar(n)\n        detalle = "—"\n        if tarea is not None:\n            detalle = "Hecha" if tarea["completed"] else "Pendiente"\n        lineas.append(f"#{n} · {estado} · {detalle}")\n    return lineas'
];
const pendiente="#47 | Leer guía | media | Pendiente | T03";
const hecha="#47 | Leer guía | media | Hecha | T03";
const pasos=[
  {nombre:"Conecta cada instancia",firma:"__init__(self, almacen)",tema:3,
   caso:"El equipo quiere ensayar un cambio sin escribir en el archivo de trabajo. Cada repositorio debe conservar el destino que recibió.",
   tareas:["Localiza la clase `RepositorioTareas` en `centro/repositorio.py`. Reemplaza el primer raise por una asignación al atributo `self.almacen`. Mantén la sangría del cuerpo del método.",
     "Guarda el objeto recibido. Evita leer, guardar o construir otro almacén dentro del inicializador. Python se ocupa de entregar la instancia.",
     "Ejecuta conectar. El programa crea dos objetos y usa `is` para confirmar que cada uno conserva el almacén que le corresponde."],
   pruebas:[["python turno.py conectar","Memoria: True\nJSON: True"]],
   pista:"A la izquierda va un atributo de self y a la derecha el parámetro. No pongas paréntesis después de almacen."},
  {nombre:"Consulta la versión actual",firma:"consultar(self, identificador)",tema:6,
   caso:"La 49 y la 63 se llaman Leer notas. La consulta debe funcionar por ID, incluso si otra sesión acaba de cambiar el documento.",
   tareas:["Llama a `self.almacen.leer()` dentro del método cada vez que se haga una consulta. Si falta el documento, devuelve None.",
     "Pasa la lista de tareas y el ID a `buscar_por_id`. Es el alias de la función consultar de Data Structures, ya importada en el archivo. Devuelve su resultado directamente.",
     "No guardes al consultar. Deja visibles los errores del lector. Con la agenda de ejemplo comprueba la 47 y luego un ID ausente."],
   pruebas:[["python turno.py consultar 47\npython turno.py consultar 999",pendiente+"\nSin coincidencia."]],
   pista:"Evita if not identificador. El ID cero es válido. Si la búsqueda no encuentra la tarea, la función ya devuelve None."},
  {nombre:"Completa sin duplicar escrituras",firma:"completar(self, identificador)",tema:7,
   caso:"Llegan dos pedidos para la misma tarea. El primero debe guardar la lista nueva y el segundo debe informar que la tarea ya estaba hecha.",
   tareas:["Lee el documento actual. Si es None, devuelve `sin agenda`. Si tiene una lista vacía, deja que la búsqueda determine el resultado.",
     "Usa `completar_por_id` para obtener la lista nueva y el estado. Solo si recibes `completada` llama una vez a `self.almacen.guardar` con un diccionario que incluya esa lista y los talleres originales.",
     "Devuelve el estado también para `ya hecha` y `ausente`. El comando ensayo intenta completar dos veces la 47 en una copia. Consulta después el JSON y comprueba que sigue pendiente."],
   pruebas:[["python turno.py ensayo 47\npython turno.py consultar 47","Primer intento: completada\nSegundo intento: ya hecha\n"+pendiente]],
   pista:"El método guardar del almacén recibe un único documento. El almacén se encarga de adaptarlo a las funciones que escribiste en la 02."},
  {nombre:"El mismo turno en dos destinos",firma:"procesar_turno(repo, identificadores)",tema:8,
   caso:"Antes de confirmar el cierre, el equipo necesita ensayar cuatro solicitudes. Deben aparecer las mismas respuestas al aplicarlas sobre una agenda idéntica en JSON.",
   tareas:["Completa la función situada fuera de la clase. Empieza con una lista nueva y recorre los ID en orden, incluidos los repetidos. Para cada uno llama primero a `repo.completar(n)` y después a `repo.consultar(n)`.",
     "Añade una línea con el ID, el estado devuelto y el estado leído. Separa con ` · `. Usa `Hecha` o `Pendiente` según el campo completed y una raya larga `—` si recibes None. Devuelve todas las líneas sin imprimirlas.",
     "Trabaja solo con esos dos métodos. Simula el turno y confirma que en el archivo la 47 siga pendiente. Luego ejecuta aplicar en tu copia de trabajo. Consulta desde labs para verificar el resultado en otro proceso.",
     "Completa `prueba_repositorio.py`. Compara dos instancias con almacenes separados y una tercera que comparte el primero. Explica por qué procesar_turno puede seguir siendo una función."],
   pruebas:[["python turno.py simular 47 47 63 999\npython turno.py consultar 47",resultadoTurno+"\n"+pendiente],
     ["python turno.py aplicar 47 47 63 999\ncd labs\npython ../turno.py consultar 47\ncd ..",resultadoTurno+"\n"+hecha]],
   pista:"Un conjunto perdería el segundo 47. Cada llamada a completar va seguida de una consulta, incluso si el ID está ausente. Respeta los espacios y la raya larga."}
];

function inicio(){
  return [
    bloque("aplicacion","01 · Knowledge Vault","Recupera el cierre de la unidad 02",
      p("Vas a conservar tu lector y tu escritura de JSON. El objetivo es elegir dónde se guardan los cambios sin duplicar las reglas de la agenda."),
      p("Si ya tienes `centro/repositorio.py`, `centro/almacenes.py` y `turno.py`, puedes seguir ahí con una agenda de prueba. Para trabajar en una copia nueva, extrae esta descarga. Incluye una solución de referencia de la 01 y la 02 y los cuatro bloques pendientes de la 03."),
      el("a",{class:"chip-python",href:"/persistencia-03.zip",download:"persistencia-03.zip"},"Descargar proyecto de la unidad 03 ↓"),
      abrir("Quiero continuar con mi propia entrega",
        p("Copia los módulos de tu centro anterior sobre los correspondientes de persistencia-03/centro. Conserva los nuevos repositorio.py y almacenes.py, el servidor y los comprobadores actualizados. Puedes llevar también tus laboratorios y pruebas personales."),
        p("Usa una copia de datos/agenda.json si quieres continuar con tus registros. Conserva la carpeta original. Las salidas de la guía corresponden a los datos de ejemplo. Si tu 47 ya está hecha, usa otra extracción del ZIP para repetir la misión desde el principio."))),
    bloque("ejemplo","02 · Terminal 1","Comprueba tu punto de partida",
      p("Detén el servidor de la unidad anterior con Ctrl+C. Abre una terminal junto a comprobar.py y verifica las dos entregas."),
      comando("python comprobar.py 1"),comando("python comprobar.py 2"),terminal("✓ 1 · Superado\n✓ 2 · Superado"),
      p("En una carpeta nueva, recrea el final de la 02 con estos comandos. Si ya trajiste tu agenda, ejecuta solo el último para consultarla."),
      comando("python agenda_json.py iniciar"),comando("python agenda_json.py completar 63"),comando("python agenda_json.py ver"),
      terminal("3 tareas · 4 talleres\n#47 | Leer guía | T03 · Datos | Pendiente\n#63 | Leer notas | T02 · Agentes | Hecha\n#49 | Leer notas | T01 · Python | Hecha"),
      el("a",{href:"#/persistencia/02/practica/4"},"Revisar la misión de JSON →")),
    ...panelConexion(3,"persistencia"),
    bloque("turno","Tu código · centro/repositorio.py","Tres retos y una misión",
      p("Edita solo los bloques TODO de repositorio.py. Los dos almacenes vienen implementados en `centro/almacenes.py`. En `turno.py` puedes ver dónde se elige cada destino."),
      el("ol",{class:"arranque-ruta"},pasos.map((paso,i)=>el("li",null,el("a",{href:conectar+"/"+(i+1)},(i===3?"Misión · ":"")+paso.nombre+" →")))))];
}
function reto(k){
  const paso=pasos[k-1], final=k===4, id=final?"3":"3."+k;
  const ejemplo=(final?"":"    ")+"def "+paso.firma+":\n"+cuerpos[k-1];
  const ayuda=abrir("Comparar con una solución",bloqueCodigo(ejemplo.split("\n")),
    p("Sustituye solo el cuerpo del bloque. Cierra la ayuda y explica qué objeto recibe cada llamada."));
  ayuda.dataset.solucion=""; ayuda.hidden=true;
  return [
    bloque("turno",final?"Misión final · Knowledge Vault":"Reto "+id+" · centro/repositorio.py",paso.firma,
      p(paso.caso),p("Edita el bloque `TODO 3."+k+"` de `centro/repositorio.py` y conserva sus marcadores."),
      el("ol",{class:"arranque-pasos"},paso.tareas.map(t=>el("li",null,rico(t)))),
      abrir("Tu código guardado · centro/repositorio.py",el("div",{id:"pf-archivo","data-archivo":"repositorio","data-reto":"3."+k},"Conecta el proyecto para ver tu archivo."))),
    bloque("ejemplo","Terminal 2 · persistencia-03","Ensayo en tu equipo",
      final?p("`simular` usa memoria. `aplicar` modifica datos/agenda.json en la carpeta actual del proyecto. Usa una copia de trabajo. Si repites el turno después de aplicarlo, la primera respuesta también será ya hecha."):null,
      paso.pruebas.map(([cmd,salida])=>[cmd.split("\n").map(linea=>comando(linea)),terminal(salida)]),
      final?[p("La prueba personal se revisa por separado. Si todos tus assert se cumplen, el programa termina sin errores."),comando("python prueba_repositorio.py")]:null),
    bloque("aplicacion","Comprobador local","Guarda y comprueba",comando("python comprobar.py "+id),
      el("div",{"data-prueba":id,class:"v-res","aria-live":"polite"}),
      abrir("Pista",p(paso.pista),el("a",{href:enlace(paso.tema)},"Repasar el concepto →")),
      p("La solución aparece tras el primer intento. El comprobador repite los pasos anteriores de esta unidad sobre una copia temporal."),ayuda,
      final?el("a",{class:"chip-python",href:raiz+"repaso"},"Ir al repaso →"):el("a",{href:conectar},"Ver conexión y descarga →"))
  ];
}
const examen=[
 [1,'def rotulo(n):\n    return f"#{n}"',"¿Qué diseño basta para formar una etiqueta solo con el ID?",["Una función","Un almacén JSON","Una instancia por ID"],0,"El resultado depende del argumento y no hace falta conservar configuración entre llamadas."],
 [3,'class Caja:\n    def __init__(self):\n        self.ids = []\n\na, b = Caja(), Caja()\na.ids.append(47)\nprint(b.ids)',"¿Qué imprime la segunda caja?",["[47]","[]","None"],1,"Cada instancia creó su propia lista al inicializarse."],
 [5,'medio = AlmacenMemoria(doc)\na = RepositorioTareas(medio)\nb = RepositorioTareas(medio)\nprint(a is b, a.almacen is b.almacen)',"Con un documento válido, ¿qué se comparte?",["True True","False False","False True"],2,"Construiste dos repositorios que usan el mismo almacén."],
 [7,'repo.completar(47)\nrepo.completar(47)\nrepo.completar(999)',"Si solo existe la 47 pendiente, ¿cuántas veces se guarda?",["Una","Dos","Tres"],0,"Solo el primer pedido cambia el documento."],
 [8,'procesar_turno(repo, [47, 47, 63, 999])',"¿Cómo contrastas el ensayo con la aplicación real?",["Comparando solo la longitud de las listas","Comparando las líneas desde el mismo estado inicial y reabriendo JSON","Comprobando que ambos objetos son idénticos"],1,"La salida comprueba el comportamiento. La lectura posterior muestra qué quedó guardado."]];
const terminos=[
 ["Función","Operación que recibe argumentos y puede devolver un resultado."],
 ["Clase","Definición de un tipo que reúne atributos y comportamiento."],
 ["Instancia","Objeto concreto creado a partir de una clase."],
 ["Atributo","Dato accesible a través del objeto, como repo.almacen."],
 ["__init__","Método que inicializa la instancia recién creada."],
 ["self","Nombre convencional del primer parámetro de los métodos de instancia."],
 ["Método","Función que se invoca a través del objeto y recibe la instancia."],
 ["Composición","Construcción de un objeto que delega parte de su trabajo en otros."],
 ["Contrato","Operaciones ofrecidas, valores que aceptan, resultados, efectos y errores previstos."],
 ["Repositorio","Objeto que ofrece operaciones sobre tareas y delega su almacenamiento."],
 ["Almacén","Componente que sabe leer y guardar un documento en un medio concreto."],
 ["Doble de prueba","Objeto que sustituye a otro durante una prueba para controlar u observar su comportamiento."]];
const predicciones=[
 ["Un alias",'class Registro:\n    pass\n\na = Registro()\nb = a\nb.id = 63\nprint(a.id, a is b)',"63 True","Ambos nombres señalan el mismo objeto."],
 ["Método o llamada",'class Agenda:\n    def total(self):\n        return 3\n\na = Agenda()\nf = a.total\nprint(callable(f), f())',"True 3","callable comprueba si f se puede invocar. Los paréntesis ejecutan el método."],
 ["Guardar solo cambios",'estados = ["completada", "ya hecha", "ausente"]\nprint(estados.count("completada"))',"1","Cada aparición de completada implica una escritura."]];
function contenido(g,k){
  if(g===0){
    if(!k)return mapa(temasRepo,enlace,"Te queda una tarea pendiente. ¿Cómo puedes ensayar el cierre de la 47 sin modificar la agenda del equipo? Descubre qué conviene dejar como función y cómo un repositorio permite alternar entre memoria y JSON.",visor);
    if(k===9)return simulador();
    if(k===10)return bloque("teoria","Referencia","Glosario",listaDefiniciones(terminos.map(([termino,texto])=>({termino,texto}))));
    return clase(k,temasRepo,"Knowledge Vault");
  }
  if(g===1){
    if(!k)return inicio();
    if(k<=4)return reto(k);
    if(k===13)return practica(1,[extraRepo],"extra03","persistencia-03");
    return practica(k-4,temasRepo,"03","persistencia-03");
  }
  if(!k)return [prediccion("pp03-inicio",{pregunta:"Quieres ensayar un turno sin escribir en disco. ¿Dónde elegirías el almacén?",opciones:["En cada búsqueda por ID","Al construir el repositorio","Dentro de la función ficha"],correcta:1,explicacion:"La elección queda en el punto donde se conectan los objetos. El turno puede pedir las mismas operaciones en ambos casos."},{etiqueta:"Diagnóstico"}),
    el("div",{class:"u-tools"},el("a",{class:"chip-python",href:raiz+"repaso/1"},"Empezar por tema →"),el("a",{href:raiz+"repaso/10"},"Ir a la evaluación →"))];
  if(k===9)return [p("Anticipa el resultado y justifica tu respuesta antes de abrir la explicación."),predicciones.map(([t,c,s,d])=>bloque("ejemplo","Predicciones",t,bloqueCodigo(c.split("\n")),abrir("Verificar",terminal(s),p(d))))];
  if(k===10)return [evaluacion(examen,temasRepo,enlace,"pp03-final-"),
    preguntaAbierta("pp03-cierre",{pregunta:"Mañana llega SQLite. ¿Qué pieza cambiarías y qué dejarías como función? Explica cómo comprobarías tu decisión.",puntos:["Construiría un almacén que ofrezca leer y guardar con el mismo contrato.","Conservaría las funciones de agenda y procesar_turno, que reciben lo necesario en sus argumentos.","Compararía las mismas solicitudes y la agenda recuperada después de cerrar."]}),
    el("a",{href:conectar+"/4"},"Revisar la misión →")];
  return repaso(k,temasRepo,"PP03",enlace);
}
export const unidadRepositorio={
  curso:"python-persistence", titulo:"Diseñar el almacenamiento", proyecto:"Knowledge Vault", archivo:"repositorio.py",
  visor, lecciones:temasRepo, contenido, retos:pasos.slice(0,3).map(x=>x.nombre),
  mision:"Misión final · "+pasos[3].nombre, claves:["3.1","3.2","3.3"], conectar,
  siguiente:"#/persistencia/04/teoria", tituloSiguiente:"Unidad 04 · SQLite y relaciones"
};
