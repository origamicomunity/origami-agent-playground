import { el, poner, rico } from "../dom.js";
import { bloqueCodigo, comando } from "../codigo.js";
import { bloque, listaDefiniciones, prediccion, preguntaAbierta } from "../piezas.js";
import { panelConexion } from "../puente.js";
import { clase, mapa, practica, repaso, evaluacion } from "./estudio.js";
import { temasDocumentos, extra } from "../documentos.js";

const raiz = "#/procesamiento/04/";
const enlace = n => raiz+"teoria/"+n;
const conectar = raiz+"practica";
const p = texto => el("p", null, rico(texto));
const abrir = (nombre,...hijos) => el("details",{class:"revelar"},el("summary",null,nombre),hijos);
const terminal = texto => el("pre",{class:"u-terminal",tabindex:0},texto);
const visor = "Visor de documentos";
// Copia de práctica para explorar las fuentes sin escribir en el proyecto.
const referencias=[
  ["T03","POL-D","02","Materiales"],
  ["T02","POL-A","01","Acceso"],
  ["T01","POL-P","03","Acceso"],
  ["T04","POL-W","01","Lista de espera"]
];
const secciones=[
  ["Acceso","El enlace llega al correo de inscripción."],
  ["Materiales","Trae tu computadora.","El taller incluye los datos de práctica."],
  ["Lista de espera","Si se agotan los cupos, solicita un aviso."]
];
const tareas=[
  ["#81 · T03","T03"],["#49 · T01","T01"],["#63 · T02","T02"],["T04 · Web","T04"],["#72 · Sin taller",null]
];

export function verDocumento(codigo, ensayo="original"){
  const posicion=referencias.findIndex(r=>r[0]===codigo);
  const entrada=referencias[posicion];
  const titulo=entrada?.[3];
  const bloques=secciones.slice();
  const i=bloques.findIndex(b=>b[0]===titulo);
  if(i>=0 && ensayo==="mover"){
    const [bloque]=bloques.splice(i,1);
    if(i===0)bloques.push(bloque);
    else bloques.unshift(bloque);
  }
  if(i>=0 && ensayo==="quitar")bloques.splice(i,1);
  const lineas=bloques.flatMap(([nombre,...texto])=>["## "+nombre,...texto]);
  const resultado={lineas,documento:null};
  if(codigo===null)return {...resultado,aviso:"La tarea 72 no tiene taller. La colección conserva los cuatro documentos. Ninguno queda asignado a esta tarea."};
  if(!entrada)return {...resultado,error:"No hay una referencia activa para "+codigo+"."};
  if(ensayo==="doble")return {...resultado,error:"Hay dos referencias activas para "+codigo+". Confirma con el proveedor cuál corresponde antes de elegir una edición."};
  const linea=lineas.indexOf("## "+titulo)+1;
  if(!linea)return {...resultado,error:"El índice apunta a «"+titulo+"», pero falta el encabezado. Revisa la fuente antes de preparar el documento."};
  const texto=bloques.find(b=>b[0]===titulo).slice(1).join("\n");
  return {...resultado,documento:{
    id:entrada[1],version:entrada[2],taller_id:codigo,
    indice:{archivo:"indice.json",posicion},
    fuente:{archivo:"politicas.txt",seccion:titulo,linea},texto
  }};
}

function simulador(){
  let seleccion=0, ensayo="original";
  const aviso=el("div",{class:"dp-cita",role:"status","aria-atomic":"true"});
  const panel=el("div",{class:"dp-fuente"});
  const botones=tareas.map(([label],i)=>el("button",{type:"button",onclick:()=>{
    seleccion=i;ensayo="original";pintar();
  }},label));
  const modos=[["original","Original"],["mover","Mover sección"],["quitar","Quitar sección"],["doble","Duplicar referencia"]];
  const ensayos=modos.map(([id,label])=>el("button",{type:"button",onclick:()=>{ensayo=id;pintar();}},label));
  function pintar(){
    const codigo=tareas[seleccion][1];
    const {documento:d,lineas,error,aviso:nota}=verDocumento(codigo,ensayo);
    const inicio=d?.fuente.linea;
    const fin=d?inicio+d.texto.split("\n").length:0;
    botones.forEach((b,i)=>b.setAttribute("aria-pressed",String(i===seleccion)));
    ensayos.forEach((b,i)=>{
      b.setAttribute("aria-pressed",String(modos[i][0]===ensayo));
      b.disabled=!codigo;
    });
    aviso.classList.toggle("dp-sin-fuente",Boolean(error));
    poner(aviso,d?[
      el("small",null,"indice.json · documentos["+d.indice.posicion+"]"),
      el("strong",null,d.id+" v"+d.version+" · "+d.fuente.seccion),
      el("span",null,"Encabezado en la línea "+inicio+" · "+(fin===inicio+1?"Texto en la línea "+fin:"Texto en las líneas "+(inicio+1)+" y "+fin))
    ]:[el("strong",null,error?"Preparación detenida · ValueError":"Sin política asignada · None"),el("span",null,error||nota)]);
    poner(panel,el("div",{class:"dp-archivo-titulo"},el("strong",null,"politicas.txt"),el("small",null,ensayo==="original"?"Fuente original":"Simulación")),
      el("ol",{class:"dp-pasaje","aria-label":"Texto con líneas de origen"},lineas.map((linea,i)=>{
        const n=i+1,activa=d&&n>=inicio&&n<=fin;
        return el("li",{class:activa?"dp-citada":""},el("span",{"aria-label":"Línea "+n},n),
          el(linea.startsWith("## ")?"strong":"span",null,linea));
      })),
      d?abrir("Ver la ficha preparada",terminal(JSON.stringify(d,null,2))):null);
  }
  pintar();
  return bloque("ejemplo","Data Explorer","De la agenda al pasaje original",
    p("Compara las tareas 49 y 63. ¿Qué cambia si las dos citan Acceso? Vuelve a la 81 y mueve Materiales. El ensayo deja intactos tus archivos."),
    el("div",{class:"u-tools dp-tareas dp-doc-tareas",role:"group","aria-label":"Tarea o taller"},botones),
    el("div",{class:"u-tools dp-ensayos",role:"group","aria-label":"Ensayos con la fuente"},ensayos),
    aviso,panel,
    abrir("¿Por qué T04 aparece sin número de tarea?",p("Web fue aceptado en la unidad 03. Tiene una política de lista de espera aunque ninguna tarea de la muestra apunte a T04. La colección se prepara para todo el catálogo admitido.")),
    el("a",{href:conectar},"Preparar los documentos en Python →"));
}

function inicio(){
  return [
    bloque("aplicacion","01 · Proyecto 04","Recupera el catálogo que validaste",
      p("Usa Python 3.11 o posterior. Extrae el ZIP en una carpeta nueva y abre `procesamiento-04` en tu editor. Guarda aparte tu entrega anterior."),
      el("a",{class:"chip-python",href:"/procesamiento-04.zip",download:"procesamiento-04.zip"},"Descargar proyecto de la unidad 04 ↓"),
      abrir("Continuar con mi entrega de la unidad 03",p("Copia `fuentes.py`, `normalizacion.py` y `lotes.py` de tu carpeta centro anterior a la carpeta centro nueva. Conserva el resto del ZIP y deja `.curso` en el proyecto anterior."),
        el("a",{href:"#/procesamiento/03/practica/4"},"Revisar el informe del lote →")),
      abrir("Usar la referencia incluida",p("El ZIP incluye los tres módulos anteriores resueltos. Examina una entrada de leer_indice, una sección de leer_secciones y la lista de aceptadas de validar_lote. Vas a completar `centro/documentos.py` y tu prueba personal."))),
    bloque("ejemplo","02 · Terminal 1","Reconoce las fuentes de la misión",
      p("Detén el servidor anterior con Ctrl+C. Abre una terminal junto a comprobar.py. Estas pruebas usan la biblioteca estándar."),
      comando("python comprobar.py 1"),comando("python comprobar.py 2"),comando("python comprobar.py 3"),
      terminal("✓ 1 · Superado\n✓ 2 · Superado\n✓ 3 · Superado"),
      comando("python validar.py catalogo"),comando("python explorar.py rastrear 81"),
      p("Confirma que hay cuatro talleres aceptados. En `fuentes/indice.json` localiza las dos entradas que citan Acceso. En `fuentes/politicas.txt` busca el encabezado de Materiales y sus dos instrucciones.")),
    ...panelConexion(4,"procesamiento")
  ];
}

export const soluciones=[
`def localizar(secciones, titulo):
    exigir(titulo in secciones, f"Falta la sección {titulo}.")
    origen = secciones[titulo]
    exigir(origen["texto"].strip(), f"Sección vacía: {titulo}.")
    return origen`,
`def preparar(entrada, secciones):
    datos = entrada["datos"]
    titulo = datos["seccion"]
    origen = localizar(secciones, titulo)
    return {
        "id": datos["id"], "version": datos["version"],
        "taller_id": datos["taller_id"],
        "indice": {"archivo": entrada["archivo"], "posicion": entrada["posicion"]},
        "fuente": {"archivo": origen["archivo"], "seccion": titulo,
                   "linea": origen["linea"]},
        "texto": origen["texto"]
    }`,
`def reunir(aceptadas, indice, secciones):
    documentos = []
    vistas = set()
    for ficha in aceptadas:
        codigo = ficha["datos"]["id"]
        entrada = unico(indice, "taller_id", codigo)
        doc = preparar(entrada, secciones)
        clave = (doc["id"], doc["version"])
        exigir(clave not in vistas, f"Edición repetida: {clave}.")
        vistas.add(clave)
        documentos.append(doc)
    return documentos`,
`def preparar_agenda(carpeta, tarea):
    filas = leer_catalogo(carpeta / "talleres.csv")
    lote = validar_lote(filas)
    indice = leer_indice(carpeta / "indice.json")
    secciones = leer_secciones(carpeta / "politicas.txt")
    docs = reunir(lote["aceptadas"], indice, secciones)
    codigo = tarea["taller_id"]
    politica = None
    if codigo is not None:
        opciones = [d for d in docs if d["taller_id"] == codigo]
        exigir(len(opciones) == 1, f"Revisa el taller {codigo}.")
        politica = opciones[0]
    return {"documentos": docs, "politica": politica}`
];
export const pasos=[
 {nombre:"La sección exacta",funcion:"localizar(secciones, titulo)",tema:3,
  caso:"Ana necesita las instrucciones completas de Materiales. Una sección parecida o un encabezado sin contenido no resuelven su pregunta.",
  tareas:["Recibe el diccionario de `leer_secciones` y el título del índice. Antes de acceder, usa `exigir(condicion, mensaje)` para comprobar que existe esa clave exacta. El auxiliar ya está importado y lanza ValueError si falla la condición.",
    "Comprueba que el texto tenga al menos un carácter distinto de espacios, tabulaciones o saltos. Si está vacío, señala el problema con ValueError.",
    "Devuelve la sección completa con `archivo`, `linea` y `texto` tal como la entregó el lector. Usa strip solo para comprobar el contenido."],
  pruebas:[["python documentar.py seccion","politicas.txt · línea 3\nTrae tu computadora.\nEl taller incluye los datos de práctica."]],
  pista:"Consulta titulo in secciones antes de secciones[titulo]. La línea corresponde al encabezado."},
 {nombre:"Una ficha verificable",funcion:"preparar(entrada, secciones)",tema:5,
  caso:"Alguien quiere comprobar de qué edición salió la indicación de llevar una computadora. Necesita volver tanto al índice como al texto.",
  tareas:["Recibe una entrada de `leer_indice` y las secciones leídas. Busca el título que figura en `entrada[\"datos\"][\"seccion\"]` con tu función localizar.",
    "Construye un diccionario con seis claves. Copia `id`, `version` y `taller_id` de los datos del índice sin convertirlos en números. Coloca el contenido íntegro en `texto`.",
    "En `indice` crea un diccionario con `archivo` y `posicion` de la entrada JSON. En `fuente` crea otro con `archivo` y `linea` de la sección, más `seccion` con el título que usaste.",
    "Usa referencias independientes para cada ficha y deja las entradas intactas. Si falta el pasaje deja visible el ValueError."],
  pruebas:[["python documentar.py ficha","T03 · POL-D v02\nindice.json · documentos[0]\nMateriales\nTrae tu computadora.\nEl taller incluye los datos de práctica."]],
  pista:"Abre Ver la ficha preparada en el visor. Comprueba de dónde viene cada archivo antes de construir el return."},
 {nombre:"Cuatro documentos, tres secciones",funcion:"reunir(aceptadas, indice, secciones)",tema:7,
  caso:"Los talleres T01 y T02 citan la misma instrucción de acceso. Cada uno necesita conservar su política y su edición.",
  tareas:["Recorre las fichas aceptadas en el orden recibido. El índice es la lista de leer_indice. Obtén el código desde `ficha[\"datos\"][\"id\"]` y busca la referencia con `unico(indice, \"taller_id\", codigo)`. Este auxiliar exige exactamente una coincidencia.",
    "Prepara el documento con tu función del reto 4.2. Conserva un conjunto local de pares `(id, version)`. Si se repite una edición en otro taller lanza ValueError. Dos referencias pueden compartir sección o texto.",
    "Devuelve una lista con todos los documentos preparados en orden. Ignora referencias ajenas a las aceptadas. Si no hay aceptadas, devuelve una lista vacía. No modifiques las fuentes."],
  pruebas:[["python documentar.py coleccion","T01 · POL-P v03 · Acceso\nT02 · POL-A v01 · Acceso\nT03 · POL-D v02 · Materiales\nT04 · POL-W v01 · Lista de espera\n4 documentos · 3 secciones"]],
  pista:"Usa el conjunto para comprobar ediciones y la lista para conservar el orden. El título de la sección puede repetirse."},
 {nombre:"La política de cada tarea",funcion:"preparar_agenda(carpeta, tarea)",tema:8,
  caso:"Entrega una colección verificable y responde a Ana con la política de su tarea. La 72 y la 81 tienen el mismo título y resultados diferentes.",
  tareas:["La carpeta recibida es un Path que apunta a las fuentes. Usa `leer_catalogo` con `carpeta / \"talleres.csv\"` y pasa las entradas a `validar_lote`. Trabaja con la lista de aceptadas.",
    "Lee `indice.json` y `politicas.txt` con leer_indice y leer_secciones desde esa misma carpeta. Llama a reunir. Mantén el precio y los cupos en el catálogo y deja los archivos intactos.",
    "Devuelve un diccionario con `documentos` y `politica`. La primera clave conserva la colección completa. Si `tarea[\"taller_id\"]` es None, la segunda vale None. Si hay código, exige una sola coincidencia en los documentos por taller_id y devuelve esa ficha. Un vínculo roto produce ValueError.",
    "Ejecuta los ensayos de las tareas 81 y 72. En `prueba_documentos.py` sustituye el raise por tus comprobaciones de las tareas 49 y 63 y explica por qué se conserva cada edición aunque citen las mismas palabras."],
  pruebas:[["python documentar.py tarea 81","4 documentos preparados\n#81 · T03 · POL-D v02\npoliticas.txt · línea 3 · Materiales\nTrae tu computadora.\nEl taller incluye los datos de práctica."],
    ["python documentar.py tarea 72","4 documentos preparados\n#72 · Sin taller · Sin política asignada"]],
  pista:"Las fichas finales tienen taller_id en el primer nivel. unico espera entradas con datos anidados. En la colección preparada puedes filtrar por código y comprobar la cantidad antes de seleccionar."}
];

function reto(k){
  const paso=pasos[k-1], final=k===4, id=final?"4":"4."+k;
  const ayuda=abrir("Comparar con una solución",bloqueCodigo(soluciones[k-1].split("\n")),
    p("Cierra el ejemplo y prueba con otra sección u otra tarea. Explica qué se mantiene al cambiar la entrada."));
  ayuda.dataset.solucion=""; ayuda.hidden=true;
  return [
    bloque("turno",final?"Misión final · Data Explorer":"Reto "+id+" · centro/documentos.py",paso.funcion,
      p(paso.caso),p("Edita únicamente el cuerpo marcado TODO 4."+k+" y conserva los marcadores."),
      el("ol",{class:"arranque-pasos"},paso.tareas.map(t=>el("li",null,rico(t)))),
      abrir("Tu código guardado · centro/documentos.py",el("div",{id:"pf-archivo","data-archivo":"documentos","data-reto":"4."+k},"Conecta el proyecto para ver tu archivo."))),
    bloque("ejemplo","Terminal 2 · procesamiento-04","Ensayo en tu equipo",
      paso.pruebas.map(([cmd,salida])=>[cmd.split("\n").map(linea=>comando(linea)),terminal(salida)]),
      final?[p("La prueba personal se revisa por separado. Ejecuta el archivo y comprueba que termina sin errores. Luego invierte una de las comparaciones, observa el AssertionError y restaura la comparación original."),comando("python prueba_documentos.py")]:null),
    bloque("aplicacion","Comprobador local","Guarda y comprueba",comando("python comprobar.py "+id),
      el("div",{"data-prueba":id,class:"v-res","aria-live":"polite"}),
      abrir("Pista",p(paso.pista),el("a",{href:enlace(paso.tema)},"Repasar el concepto →")),
      p("La solución se habilita después de tu primer intento. Cada comprobación vuelve a ejecutar los pasos anteriores en una copia temporal."),ayuda,
      final?el("a",{class:"chip-python",href:raiz+"repaso"},"Ir al repaso →"):el("a",{href:conectar},"Ver conexión y descarga →"))
  ];
}
const examen=[
 [2,'a=("POL-D","02")\nb=("POL-D","03")\nprint(len({a,b}))',"¿Cuántas ediciones se distinguen?",["Una","Dos","Ninguna"],1,"El ID se repite y las versiones son distintas. Cada par identifica una edición."],
 [3,'secciones={"Sala norte":"Entra por A"}\nprint("Sala" in secciones)',"El índice cita Sala. ¿Cómo respondes?",["Indicar que falta la sección exacta","Usar Sala norte","Cambiar el título en memoria"],0,"Una coincidencia parcial podría dirigir a la entrada equivocada."],
 [4,'s="  DNI\\n  Pase"\nprint(bool(s.strip()))',"Si el cuerpo contiene instrucciones, ¿qué guardas?",["s.strip()","Una lista de palabras","La cadena original s"],2,"La copia temporal permite detectar contenido y el original mantiene los saltos y la sangría."],
 [6,'aceptadas=["T01","T03"]\nindice=[("T03","POL-D"),("T01","POL-P")]',"¿Qué documento va primero en la colección preparada?",["POL-D","POL-P","El que tenga una versión mayor"],1,"El orden lo marca el catálogo. T01 se relaciona con POL-P."],
 [8,'tarea={"id":99,"taller_id":"T05"}\nadmitidas={"T01","T02","T03","T04"}',"¿Cómo representarías este caso?",["ValueError por vínculo roto","None porque la tarea no tiene taller","La política de T04"],0,"La tarea sí tiene un código. Falta un taller admitido que lo respalde."]
];
const terminos=[
 ["Documento","Ficha que reúne la identidad, la procedencia y el contenido de una política."],
 ["Edición","Par que forman el ID y la versión textual de un documento."],
 ["Metadatos","Información que describe el contenido y permite identificarlo y localizarlo."],
 ["Índice","Archivo que relaciona un taller con una política, su versión y el nombre de la sección."],
 ["Posición","Ubicación de la referencia en el arreglo del JSON, contando desde cero."],
 ["Sección","Encabezado y texto que le sigue hasta otro encabezado o el final del archivo."],
 ["Procedencia","Archivo, sección y línea de origen que permiten verificar un texto."],
 ["Vínculo roto","Referencia presente que no conduce a un registro admitido o a su contenido."]
];

function contenido(g,k){
  if(g===0){
    if(!k)return mapa(temasDocumentos,enlace,"Cuatro talleres entraron al catálogo. Sus políticas usan solo tres secciones. Prepara cada documento y demuestra de qué archivo, edición y pasaje salió la indicación de llevar una computadora a T03.",visor);
    if(k===9)return simulador();
    if(k===10)return bloque("teoria","Referencia","Glosario",listaDefiniciones(terminos.map(([termino,texto])=>({termino,texto}))));
    return clase(k,temasDocumentos,"Data Explorer");
  }
  if(g===1){
    if(!k)return inicio();
    if(k<=4)return reto(k);
    if(k===13)return practica(1,[extra],"extra04","procesamiento-04");
    return practica(k-4,temasDocumentos,"04","procesamiento-04");
  }
  if(!k)return [prediccion("dp04-inicio",{pregunta:"Dos talleres usan el mismo texto de Acceso y tienen versiones e identificadores distintos. ¿Cuántos documentos preparas?",opciones:["Uno por encabezado","El de versión mayor","Dos, conservando la identidad de cada uno"],correcta:2,explicacion:"Una sección puede respaldar dos políticas distintas."},{etiqueta:"Diagnóstico"}),
    el("div",{class:"u-tools"},el("a",{class:"chip-python",href:raiz+"repaso/1"},"Empezar por tema →"),el("a",{href:raiz+"repaso/10"},"Ir a la evaluación →"))];
  if(k===9)return [p("Anticipa cada salida antes de abrir la explicación."),[2,4,7].map(n=>bloque("ejemplo","Predicciones",temasDocumentos[n-1].titulo,temasDocumentos[n-1].cambios.map(([t,c,s,d])=>[p(t),bloqueCodigo(c.split("\n")),abrir("Verificar",terminal(s),p(d))])))];
  if(k===10)return [evaluacion(examen,temasDocumentos,enlace,"dp04-final-"),
    preguntaAbierta("dp04-cierre",{pregunta:"La política POL-D v02 conserva su texto, pero Materiales pasó de la línea 3 a la 9 y cambió el precio de T03. ¿Qué comprobarías al preparar la agenda otra vez?",puntos:["La edición sigue siendo POL-D v02 y el contenido mantiene las dos instrucciones.","La fuente debe apuntar a la nueva línea 9 del encabezado.","El precio pertenece al catálogo. La política conserva su vínculo con T03."]}),
    el("a",{href:conectar+"/4"},"Revisar la misión →")];
  return repaso(k,temasDocumentos,"DP04",enlace);
}
export const unidadDocumentos={
  curso:"python-data-processing",titulo:"Preparar documentos",proyecto:"Data Explorer",archivo:"documentos.py",
  visor,lecciones:temasDocumentos,contenido,retos:pasos.slice(0,3).map(x=>x.nombre),
  mision:"Misión final · "+pasos[3].nombre,claves:["4.1","4.2","4.3"],conectar,
  siguiente:"#/procesamiento/05/teoria",tituloSiguiente:"Unidad 05 · Consultar el catálogo"
};
