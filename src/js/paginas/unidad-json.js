import { el, poner, rico } from "../dom.js";
import { bloqueCodigo, comando } from "../codigo.js";
import { bloque, listaDefiniciones, prediccion, preguntaAbierta } from "../piezas.js";
import { panelConexion } from "../puente.js";
import { clase, mapa, practica, repaso, evaluacion } from "./estudio.js";
import { temasJSON, extraJSON } from "../agenda-json.js";

const raiz="#/persistencia/02/", enlace=n=>raiz+"teoria/"+n, conectar=raiz+"practica";
const p=t=>el("p",null,rico(t));
const abrir=(t,...h)=>el("details",{class:"revelar"},el("summary",null,t),h);
const terminal=t=>el("pre",{class:"u-terminal",tabindex:0},t);
const visor="Visor de recuperación";
const ejemplo={
  tareas:[
    {id:47,title:"Leer guía",priority:"media",completed:false,taller_id:"T03"},
    {id:63,title:"Leer notas",priority:"alta",completed:false,taller_id:"T02"},
    {id:49,title:"Leer notas",priority:"alta",completed:true,taller_id:"T01"}
  ],
  talleres:[{id:"T01",nombre:"Python"},{id:"T02",nombre:"Agentes"},{id:"T03",nombre:"Datos"},{id:"T04",nombre:"Web"}]
};

function simulador(){
  const original=JSON.stringify(ejemplo,null,2);
  let disco, memoria, sesion, mensaje;
  const panel=el("div",null);
  const aviso=el("p",{class:"v-res","aria-live":"polite"});
  const fuente=terminal("");
  const problema=terminal("");
  const explicacion=el("p",{"aria-live":"polite"});
  const boton=(nombre,accion)=>el("button",{type:"button",onclick:accion},nombre);
  const registrar=boton("Completar #63",()=>{
    memoria.tareas.find(t=>t.id===63).completed=true;
    mensaje="La 63 cambió solo en memoria. Cierra y reabre para ver qué se pierde, o guarda primero para conservarlo.";
    pintar();
  });
  const guardar=boton("Guardar",()=>{
    disco=JSON.stringify(memoria,null,2);
    mensaje="Se guardaron las tres tareas y los cuatro talleres. Cierra y reabre para comprobar el resultado.";
    pintar();
  });
  const volver=boton("Cerrar y reabrir",()=>{
    const cambio=disco!==JSON.stringify(memoria,null,2);
    memoria=JSON.parse(disco);
    sesion++;
    mensaje=cambio?"Se perdió el cambio sin guardar. La 63 vuelve a estar pendiente. Complétala otra vez y guarda antes de cerrar.":
      memoria.tareas[1].completed?"La 63 sigue hecha en la nueva sesión. La 49 ya lo estaba y la 47 continúa pendiente.":"La nueva sesión recuperó el archivo original. Completa la 63 para comparar.";
    pintar();
  });
  function reiniciar(){
    disco=original; memoria=JSON.parse(disco); sesion=1;
    mensaje="La 49 ya está hecha. Completa la otra tarea Leer notas y observa qué columna cambia.";
    pintar();
  }
  function pintar(){
    const copia=JSON.parse(disco);
    const marca=t=>el("span",{class:t.completed?"pp-hecha":""},t.completed?"Hecha":"Pendiente");
    poner(panel, el("div",{class:"pp-documento"},
      el("div",{class:"pp-fila pp-cabecera"},el("span",null,"Sesión "+sesion),el("span",null,"Memoria"),el("span",null,"Archivo")),
      memoria.tareas.map((t,i)=>el("div",{class:"pp-fila","data-cambio":t.completed!==copia.tareas[i].completed?"si":"no"},
        el("div",null,el("strong",null,"#"+t.id+" · "+t.title),el("small",null,t.taller_id+" · "+memoria.talleres.find(x=>x.id===t.taller_id).nombre)),
        marca(t),marca(copia.tareas[i]))),
      el("div",{class:"pp-pie"},el("span",null,"agenda.json · 4 talleres"),el("b",null,memoria.tareas[1].completed===copia.tareas[1].completed?"Sincronizado":"Cambio sin guardar"))));
    registrar.disabled=memoria.tareas[1].completed;
    guardar.disabled=disco===JSON.stringify(memoria,null,2);
    aviso.textContent=mensaje;
    fuente.textContent=disco;
  }
  const casos=[
    ["Ausente","(sin archivo)","Primer arranque. Se devuelve None. El estudiante decide si quiere crear la agenda."],
    ["Vacío","(0 bytes)","ValueError. El archivo existe, pero no contiene un documento. Se detiene el guardado."],
    ["JSON cortado",'{"tareas": [',"JSONDecodeError. El lector esperaba el contenido de la lista o su cierre. Conserva los bytes y revisa una copia."],
    ["Sin catálogo",'{"tareas": []}',"ValueError. La sintaxis es correcta, pero falta la colección talleres. No se admite el cambio."],
    ["Agenda vacía",'{"tareas": [], "talleres": []}',"Documento válido. Se recuperan dos listas vacías. No hace falta inicializar otra agenda."]
  ];
  const opciones=casos.map(([nombre],i)=>boton(nombre,()=>elegir(i)));
  function elegir(i){
    opciones.forEach((b,k)=>b.setAttribute("aria-pressed",String(i===k)));
    problema.textContent=casos[i][1]; explicacion.textContent=casos[i][2];
  }
  reiniciar(); elegir(0);
  return [
    bloque("ejemplo",visor,"¿Sobrevive el cambio de la 63?",
      p("Primero prueba a cerrar sin guardar. Después repite el cambio y guárdalo. Esta simulación usa un catálogo abreviado y deja intacto tu proyecto."),
      panel,el("div",{class:"u-tools"},registrar,guardar,volver,boton("Reiniciar",reiniciar)),aviso,
      abrir("Inspeccionar el JSON guardado",fuente)),
    bloque("prueba","Diagnóstico","¿Podemos abrir esta agenda?",
      p("Elige una entrada para ver la decisión del lector. Son muestras independientes de la sesión anterior."),
      el("div",{class:"u-tools"},opciones),problema,explicacion,
      el("a",{class:"chip-python",href:conectar},"Probar con mi proyecto →"))];
}

export const soluciones=[
  'def serializar(tareas, talleres):\n    doc = validar({"tareas": tareas, "talleres": talleres})\n    return json.dumps(doc, ensure_ascii=False, indent=2, allow_nan=False)',
  'def recuperar(ruta):\n    texto = leer(ruta)\n    if texto is None:\n        return None\n    if not texto.strip():\n        raise ValueError("El archivo está vacío.")\n    doc = json.loads(texto, object_pairs_hook=objeto_unico)\n    return validar(doc)',
  'def guardar_agenda(ruta, tareas, talleres):\n    recuperar(ruta)\n    texto = serializar(tareas, talleres)\n    reemplazar(ruta, texto)',
  'def completar_guardada(ruta, identificador):\n    doc = recuperar(ruta)\n    if doc is None:\n        return "sin agenda"\n    actual, estado = completar_por_id(doc["tareas"], identificador)\n    if estado == "completada":\n        guardar_agenda(ruta, actual, doc["talleres"])\n    return estado'
];

const inicial="3 tareas · 4 talleres\n#47 | Leer guía | T03 · Datos | Pendiente\n#63 | Leer notas | T02 · Agentes | Pendiente\n#49 | Leer notas | T01 · Python | Hecha";
export const resultadoJSON=inicial.replace("Agentes | Pendiente","Agentes | Hecha");
const pasos=[
  {nombre:"Construye el documento", firma:"serializar(tareas, talleres)",tema:3,
   caso:"El coordinador quiere inspeccionar la agenda antes de escribirla. T04 todavía no tiene tareas y debe viajar con el resto del catálogo.",
   tareas:["Forma un diccionario con las claves `tareas` y `talleres`. Pasa ambas listas completas a `validar` dentro de ese diccionario. Conserva el orden y los campos adicionales.",
     "Devuelve la cadena producida por `json.dumps` con sangría de dos espacios y caracteres acentuados visibles. Usa `allow_nan=False` para rechazar números especiales que JSON no admite.",
     "Ejecuta vista y localiza la primera tarea y el último taller. Compara el inicio con este fragmento. El comando solo imprime el documento."],
   pruebas:[["python agenda_json.py vista",'{\n  "tareas": [\n    {\n      "id": 47,\n      "title": "Leer guía",\n      "priority": "media",\n      "completed": false,\n      "taller_id": "T03"\n    },\n    …']],
   pista:"La función validar devuelve el objeto que recibe si cumple las reglas. Entrega ese objeto a dumps."},
  {nombre:"Distingue los arranques", firma:"recuperar(ruta)",tema:6,
   caso:"Alguien abrió un archivo cortado y vio cero tareas. Tu lector tiene que distinguir la ausencia, un archivo ilegible y una colección realmente vacía.",
   tareas:["Llama a `leer(ruta)` de la unidad 01. Si devuelve None, devuelve None. Si el texto solo contiene espacios o está vacío, lanza ValueError con un mensaje claro.",
     "Convierte el texto con `json.loads` y pasa `object_pairs_hook=objeto_unico`. Devuelve el resultado de validar el documento. Deja que JSONDecodeError, UnicodeDecodeError y los errores del contrato lleguen a la terminal.",
     "Ejecuta el ensayo. Se usan cuatro archivos de prueba en una carpeta temporal. Ninguna lectura debe escribir sobre el destino."],
   pruebas:[["python agenda_json.py ensayo","Ausente → primer arranque\nVacío → archivo vacío\nCortado → JSON mal formado\nSin tareas → agenda válida"]],
   pista:"Si usas if not texto, confundirás la ausencia y el archivo vacío. Comprueba primero texto is None."},
  {nombre:"Protege la versión anterior", firma:"guardar_agenda(ruta, tareas, talleres)",tema:7,
   caso:"La primera sesión contiene tres tareas y cuatro talleres. Una actualización que falla debe dejar disponible la versión anterior.",
   tareas:["Usa `recuperar(ruta)` para comprobar el destino. Si falta, puedes seguir. Si contiene un documento inválido, permite que el error detenga la operación.",
     "Prepara el texto con tu función serializar. Solo entonces llama a `reemplazar(ruta, texto)`. Esta ayuda usa tu guardar de la unidad 01 sobre un archivo provisional.",
     "Inicia la agenda, consúltala y vuelve a iniciar. La primera salida corresponde a una carpeta nueva. Si ya hay datos, iniciar conserva esa versión. Para repetir desde cero, extrae otra copia del proyecto."],
   pruebas:[["python agenda_json.py iniciar\npython agenda_json.py ver\npython agenda_json.py iniciar","Agenda creada en datos/agenda.json.\n"+inicial+"\nYa hay una agenda. Se conserva tu versión."]],
   pista:"Invoca las tres funciones en el orden de la consigna. Evita abrir el destino en w. El comprobador interrumpe la escritura provisional para comprobar el original."},
  {nombre:"La 63 al día siguiente", firma:"completar_guardada(ruta, identificador)",tema:8,
   caso:"La 49 y la 63 se llaman Leer notas. La primera ya está hecha. Hoy debes completar la segunda y demostrar mañana que el cambio quedó guardado.",
   tareas:["Recupera el documento. Si falta el archivo, devuelve `sin agenda` sin crearlo. Si el documento es inválido, deja visible el error.",
     "Llama a `completar_por_id` con las tareas y el ID recibido. Solo para `completada` guarda la lista devuelta con los talleres recuperados. Devuelve el estado en todos los casos, incluidos `ya hecha` y `ausente`.",
     "Usa la agenda del reto 2.3. Completa la 63 y consulta desde labs en otro proceso. Verifica que la 47 siga pendiente, la 49 siga hecha y haya cuatro talleres. Repite la operación y consulta un ID ausente.",
     "Añade tu propia prueba en prueba_json.py con el ID cero y sin taller. Ejecuta el archivo y explica cómo comprobaste que no se reescribe una tarea ya hecha."],
   pruebas:[["python agenda_json.py completar 63\ncd labs\npython ../agenda_json.py ver\ncd ..","#63 · completada\n"+resultadoJSON],
     ["python agenda_json.py completar 63\npython agenda_json.py completar 999","#63 · ya hecha\n#999 · ausente"]],
   pista:"No vuelvas a crear la muestra ni el catálogo. Una agenda con dos listas vacías sí existe. Al buscar en ella un ID, el estado correcto es ausente."}
];

function inicio(){
  return [
    bloque("aplicacion","01 · Knowledge Vault","Continúa con tu informe de la unidad 01",
      p("Vas a conservar `datos/agenda.txt` y añadir `datos/agenda.json`. Partirás de las tareas y talleres que generaron el primer informe. El nuevo comando permite editar esa agenda entre sesiones sin cambiar el menú anterior."),
      p("Si ya tienes `centro/boveda.py`, `centro/contrato.py` y `agenda_json.py`, continúa en tu carpeta. Si tienes solo la 01, extrae la actualización en una carpeta nueva. Incluye una solución de referencia de la 01 y los cuatro bloques pendientes de la 02."),
      el("a",{class:"chip-python",href:"/persistencia-02.zip",download:"persistencia-02.zip"},"Descargar proyecto de la unidad 02 ↓"),
      abrir("Quiero conservar mi solución de la 01",
        p("Copia los módulos .py de tu carpeta centro anterior a persistencia-02/centro. Conserva boveda.py y contrato.py de la actualización. También puedes llevar tus laboratorios 01, extra01 y prueba_personal.py."),
        p("Deja los archivos de datos originales en su carpeta. El comprobador y el servidor nuevos registran el avance al volver a ejecutar las pruebas. Usa los que vienen en la descarga."))),
    bloque("ejemplo","02 · Terminal 1","Verifica la entrega anterior",
      p("Detén con Ctrl+C el servidor anterior. Abre una terminal junto a comprobar.py y verifica que las funciones de la 01 siguen funcionando."),
      comando("python comprobar.py 1"),terminal("✓ 1 · Superado"),
      el("a",{href:"#/persistencia/01/practica/4"},"Revisar la misión de archivos y rutas →")),
    ...panelConexion(2,"persistencia"),
    bloque("turno","Tu código · centro/boveda.py","Tres retos y una misión",
      p("Reemplaza cada raise dentro de su bloque TODO. Las ayudas `validar`, `objeto_unico` y `reemplazar` están resueltas. Abre sus definiciones cuando quieras entender qué comprueban."),
      el("ol",{class:"arranque-ruta"},pasos.map((paso,i)=>el("li",null,el("a",{href:conectar+"/"+(i+1)},(i===3?"Misión · ":"")+paso.nombre+" →")))))];
}
function reto(k){
  const paso=pasos[k-1], final=k===4, id=final?"2":"2."+k;
  const ayuda=abrir("Comparar con una solución",bloqueCodigo(soluciones[k-1].split("\n")),
    p("Cierra la solución y vuelve a intentarlo con otro ID. Explica cuándo se escribe y cuándo se conserva la versión anterior."));
  ayuda.dataset.solucion=""; ayuda.hidden=true;
  return [
    bloque("turno",final?"Misión final · Knowledge Vault":"Reto "+id+" · centro/boveda.py",paso.firma,
      p(paso.caso),p("Edita el bloque `TODO 2."+k+"` de `centro/boveda.py` y conserva sus marcadores."),
      el("ol",{class:"arranque-pasos"},paso.tareas.map(t=>el("li",null,rico(t)))),
      abrir("Tu código guardado · centro/boveda.py",el("div",{id:"pf-archivo","data-archivo":"boveda","data-reto":"2."+k},"Conecta el proyecto para ver tu archivo."))),
    bloque("ejemplo","Terminal 2 · persistencia-02","Ensayo en tu equipo",
      paso.pruebas.map(([cmd,salida])=>[cmd.split("\n").map(linea=>comando(linea)),terminal(salida)]),
      final?[p("La prueba personal se revisa por separado. Si las comprobaciones se cumplen, el programa termina sin errores."),comando("python prueba_json.py")]:null),
    bloque("aplicacion","Comprobador local","Guarda y comprueba",comando("python comprobar.py "+id),
      el("div",{"data-prueba":id,class:"v-res","aria-live":"polite"}),
      abrir("Pista",p(paso.pista),el("a",{href:enlace(paso.tema)},"Repasar el concepto →")),
      p("La solución aparece tras el primer intento. El comprobador vuelve a ejecutar los retos anteriores de esta unidad en una copia temporal."),ayuda,
      final?el("a",{class:"chip-python",href:raiz+"repaso"},"Ir al repaso →"):el("a",{href:conectar},"Ver conexión y descarga →"))
  ];
}

const examen=[
 [1,'import json\ndato = json.loads(\'{"id": 0, "completed": false}\')\nprint(dato["id"] == 0, dato["completed"] is False)',"¿Qué tipos recuperas?",["True True","True False","False False"],0,"El ID es un entero y el estado es el booleano False."],
 [4,'import json\ns = "[49]"\na = json.loads(s)\na.append(63)\nprint(len(json.loads(s)))',"¿Cuántos elementos se vuelven a leer?",["0","1","2"],1,"La lista cambió. La cadena original todavía representa un único elemento."],
 [5,'texto = leer(ruta)\nprint(texto is None)',"Si existe un archivo de cero bytes, ¿qué se imprime?",["True","Lanza JSONDecodeError","False"],2,"La función de la 01 devuelve una cadena vacía. El lector de la 02 debe detenerse antes de decodificar."],
 [6,'import json\ndoc = json.loads(\'{"tareas": [], "talleres": {}}\')\nvalidar(doc)',"¿Dónde se rechaza el documento?",["Al decodificar","Al validar","Al abrir el archivo"],1,"La sintaxis es correcta. El catálogo debe ser una lista."],
 [8,'actual, estado = completar_por_id(tareas, 63)\nif estado == "completada":\n    guardar_agenda(ruta, actual, talleres)',"Si la 63 ya estaba hecha, ¿qué ocurre?",["Se escribe dos veces","Se reinicia el catálogo","Se conserva el archivo"],2,"El estado ya hecha evita una escritura redundante."]];
const terminos=[
 ["JSON","Formato de texto que representa objetos, listas, números, cadenas, booleanos y null."],
 ["Raíz","Valor exterior del documento. En este proyecto contiene las listas tareas y talleres."],
 ["Serializar","Obtener una representación de los datos para guardarlos."],
 ["json.dumps y json.dump","La primera devuelve texto. La segunda escribe en un archivo abierto."],
 ["json.loads y json.load","La primera decodifica texto. La segunda lee un archivo abierto."],
 ["Contrato","Reglas de estructura, tipos, identidad y vínculos que exige Knowledge Vault."],
 ["object_pairs_hook","Función que recibe los pares de cada objeto antes de construir el diccionario."],
 ["JSONDecodeError","Excepción que indica un problema al interpretar el texto y señala una posición."],
 ["Archivo provisional","Copia de trabajo que se publica al terminar la escritura."],
 ["Idempotencia","Repetir una operación deja el mismo estado final que realizarla una vez."]];
const predicciones=[
 ["Dos ID", 'import json\nids = json.loads(\'[63, "63"]\')\nprint(ids[0] == ids[1])',"False","El número y el texto siguen siendo distintos."],
 ["Una clave repetida",'import json\nprint(json.loads(\'{"id": 0, "id": 47}\')["id"])',"47","Sin objeto_unico se pierde la entrada anterior."],
 ["Otro proceso",'import json\ns = "[47]"\na = json.loads(s)\na.append(63)\ns = json.dumps(a)\nprint(json.loads(s))',"[47, 63]","La nueva cadena contiene la lista actualizada."]];
function contenido(g,k){
  if(g===0){
    if(!k)return mapa(temasJSON,enlace,"En el informe de la unidad 01 podías leer el estado de cada tarea. Ahora vas a recuperar la agenda, modificarla por ID y volver a abrirla sin perder el catálogo. Prueba en el visor qué sucede si cierras antes de guardar.",visor);
    if(k===9)return simulador();
    if(k===10)return bloque("teoria","Referencia","Glosario",listaDefiniciones(terminos.map(([termino,texto])=>({termino,texto}))));
    return clase(k,temasJSON,"Knowledge Vault");
  }
  if(g===1){
    if(!k)return inicio();
    if(k<=4)return reto(k);
    if(k===13)return practica(1,[extraJSON],"extra02","persistencia-02");
    return practica(k-4,temasJSON,"02","persistencia-02");
  }
  if(!k)return [prediccion("pp02-inicio",{pregunta:"Ayer había tres tareas. Hoy agenda.json existe y ocupa cero bytes. ¿Qué harías primero?",opciones:["Crear una agenda nueva","Detener la carga y conservar el archivo","Marcar todas las tareas como pendientes"],correcta:1,explicacion:"Un archivo en blanco puede ser una escritura interrumpida. Revisa una copia antes de guardar."},{etiqueta:"Diagnóstico"}),
    el("div",{class:"u-tools"},el("a",{class:"chip-python",href:raiz+"repaso/1"},"Empezar por tema →"),el("a",{href:raiz+"repaso/10"},"Ir a la evaluación →"))];
  if(k===9)return [p("Anticipa el resultado y justifica tu respuesta antes de abrir la explicación."),predicciones.map(([t,c,s,d])=>bloque("ejemplo","Predicciones",t,bloqueCodigo(c.split("\n")),abrir("Verificar",terminal(s),p(d))))];
  if(k===10)return [evaluacion(examen,temasJSON,enlace,"pp02-final-"),
    preguntaAbierta("pp02-cierre",{pregunta:"Mañana el equipo quiere cambiar JSON por otra forma de almacenamiento. ¿Qué partes de tu programa deberían seguir comportándose igual?",puntos:["Las operaciones por ID y los estados que devuelven.","El orden, los tipos y la relación entre tareas y talleres.","Separar cómo se guardan los datos de las decisiones del menú prepara la unidad 03."]}),
    el("a",{href:conectar+"/4"},"Revisar la misión →")];
  return repaso(k,temasJSON,"PP02",enlace);
}
export const unidadJSON={
  curso:"python-persistence", titulo:"Guardar y recuperar JSON", proyecto:"Knowledge Vault", archivo:"boveda.py",
  visor, lecciones:temasJSON, contenido, retos:pasos.slice(0,3).map(x=>x.nombre),
  mision:"Misión final · "+pasos[3].nombre, claves:["2.1","2.2","2.3"], conectar,
  siguiente:"#/persistencia/03/teoria", tituloSiguiente:"Unidad 03 · Diseñar el almacenamiento"
};
