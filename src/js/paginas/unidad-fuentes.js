import { el, poner, rico } from "../dom.js";
import { bloqueCodigo, comando } from "../codigo.js";
import { bloque, listaDefiniciones, prediccion, preguntaAbierta } from "../piezas.js";
import { panelConexion } from "../puente.js";
import { clase, mapa, practica, repaso, evaluacion } from "./estudio.js";
import { fuentes, extra } from "../fuentes.js";

const raiz = "#/procesamiento/01/";
const enlace = n => raiz+"teoria/"+n;
const conectar = raiz+"practica";
const p = texto => el("p", null, rico(texto));
const abrir = (nombre,...hijos) => el("details",{class:"revelar"},el("summary",null,nombre),hijos);
const terminal = texto => el("pre",{class:"u-terminal",tabindex:0},texto);
const visor = "Visor de fuentes";
const traza = "#81 · Revisar diseño · T03\ntalleres.csv · registro 3 · Datos\nindice.json · documentos[0] · POL-D v02\npoliticas.txt · línea 3 · Materiales\nTrae tu computadora.\nEl taller incluye los datos de práctica.";
const libres = "#72 · Revisar diseño · Sin taller\nNo hay taller que rastrear.";
const fichas = [
  [81,"Revisar diseño","T03",3,"Datos","08",0,"POL-D","02","Materiales",3,"Trae tu computadora.\nEl taller incluye los datos de práctica."],
  [72,"Revisar diseño",null],
  [63,"Leer notas","T02",2,"Agentes","6",1,"POL-A","01","Acceso",1,"El enlace llega al correo de inscripción."],
  [49,"Leer notas","T01",1,"Python","5",2,"POL-P","03","Acceso",1,"El enlace llega al correo de inscripción."]
];

export function recorrido(i,invertir=false,duplicar=false){
  const [numero,titulo,id,registro,nombre,cupos,posicion,doc,version,seccion,linea,texto]=fichas[i];
  const pasos=[["Knowledge Vault","#"+numero+" · "+titulo,id?"taller_id → "+id:"Sin taller. La consulta termina aquí."]];
  if(!id)return pasos;
  pasos.push(["talleres.csv · registro "+registro,id+" · "+nombre,"cupos → "+JSON.stringify(cupos)+" · texto original"]);
  if(duplicar){
    pasos.push(["indice.json","Dos documentos para "+id,"La referencia es ambigua. Revisa el índice antes de elegir una sección."]);
    return pasos;
  }
  pasos.push(["indice.json · documentos["+(invertir?3-posicion:posicion)+"]",doc+" v"+version,"seccion → "+seccion],
    ["politicas.txt · línea "+linea,seccion,texto]);
  return pasos;
}

function simulador(){
  let indice=0, invertir=false, duplicar=false;
  const vista=el("div",{"aria-live":"polite"});
  const boton=(rotulo,accion)=>el("button",{type:"button",onclick:()=>{accion();pintar();}},rotulo);
  const tareas=fichas.map(([n],i)=>boton("Tarea "+n,()=>{indice=i;}));
  const orden=boton("Invertir índice JSON",()=>{invertir=!invertir;});
  const conflicto=boton("Duplicar referencia",()=>{duplicar=!duplicar;});
  function pintar(){
    tareas.forEach((b,i)=>b.setAttribute("aria-pressed",String(indice===i)));
    [orden,conflicto].forEach((b,i)=>{
      b.disabled=!fichas[indice][2]||(!i&&duplicar);
      b.setAttribute("aria-pressed",String(i?duplicar:invertir));
    });
    orden.textContent=invertir?"Restaurar orden":"Invertir índice JSON";
    conflicto.textContent=duplicar?"Quitar duplicado":"Duplicar referencia";
    poner(vista,el("ol",{class:"dp-rastro"},recorrido(indice,invertir,duplicar).map(([origen,valor,detalle],i)=>
      el("li",null,el("span",null,"0"+(i+1)),el("div",null,el("small",null,origen),el("strong",null,valor),p(detalle))))));
  }
  pintar();
  return bloque("ejemplo",visor,"Sigue la tarea hasta el texto original",
    p("Compara las tareas 81 y 72. Después elige la 63 e invierte el índice. ¿Qué posición cambia y qué ID se conserva? Esta simulación deja intactos tus archivos."),
    el("div",{class:"u-tools dp-tareas",role:"group","aria-label":"Tarea de la agenda"},tareas),vista,
    el("div",{class:"u-tools dp-opciones",role:"group","aria-label":"Cambios en el índice de ejemplo"},orden,conflicto),
    abrir("¿Por qué se detiene al duplicar la referencia?",p("Este índice promete un documento activo por taller. Si llegan dos, falta una regla para elegir. La posición solo dice dónde estaba cada uno.")));
}
function inicio(){
  return [
    bloque("aplicacion","01 · Proyecto 04","De Knowledge Vault a Data Explorer",
      p("Necesitas Python 3.11 o posterior y un editor. Extrae el ZIP en una carpeta nueva. Abre `procesamiento-01`. Debes ver explorar.py, comprobar.py y las carpetas centro, fuentes y muestras."),
      el("a",{class:"chip-python",href:"/procesamiento-01.zip",download:"procesamiento-01.zip"},"Descargar proyecto de la unidad 01 ↓"),
      abrir("Continuar con mi entrega de Persistence",p("Extrae knowledge-vault.zip por separado. Copia los archivos de entrega/centro y entrega/muestras a las carpetas equivalentes del proyecto nuevo. Conserva centro/fuentes.py y la carpeta fuentes. No copies bases personales."),
        el("a",{href:"#/persistencia/06/practica/4"},"Revisar la entrega de Knowledge Vault →")),
      abrir("Empezar con la base incluida",p("Ya tienes una copia funcional de la entrega anterior. Abre muestras/inicio.json y localiza las tareas 72 y 81. Ambas se llaman Revisar diseño. Solo una tiene taller_id T03."))),
    bloque("ejemplo","02 · Terminal 1","Verifica que puedes leer la agenda",
      p("Abre una terminal en la carpeta que contiene comprobar.py. Esta unidad usa la biblioteca estándar. No necesitas instalar pytest para recorrerla."),
      comando("python comprobar.py entorno"),terminal("✓ Knowledge Vault listo. La tarea 81 apunta a T03 y la 72 no tiene taller."),
      comando("python explorar.py agenda 81"),terminal("#81 · Revisar diseño · T03")),
    ...panelConexion(1,"procesamiento")
  ];
}

export const soluciones=[
`def leer_catalogo(ruta):
    filas = []
    with ruta.open(encoding="utf-8-sig", newline="") as archivo:
        lector = csv.DictReader(archivo)
        revisar_columnas(lector.fieldnames)
        for n, fila in enumerate(lector, 1):
            exigir(None not in fila and None not in fila.values(),
                   f"Revisa la cantidad de campos del registro {n}.")
            filas.append({"archivo": ruta.name, "registro": n, "datos": fila})
    return filas`,
`def leer_indice(ruta):
    with ruta.open(encoding="utf-8") as archivo:
        raiz = json.load(archivo, object_pairs_hook=objeto_unico)
    documentos = revisar_indice(raiz)
    return [{"archivo": ruta.name, "posicion": i, "datos": doc}
            for i, doc in enumerate(documentos)]`,
`def leer_secciones(ruta):
    secciones = {}
    actual = None
    for n, linea in enumerate(ruta.read_text(encoding="utf-8").splitlines(), 1):
        if linea.startswith("## "):
            actual = linea[3:].strip()
            exigir(actual and actual not in secciones, "Revisa el título.")
            secciones[actual] = {"archivo": ruta.name, "linea": n, "texto": []}
        else:
            exigir(actual is not None, "Falta el encabezado inicial.")
            secciones[actual]["texto"].append(linea)
    exigir(secciones, "Se esperaba al menos un encabezado.")
    for s in secciones.values():
        s["texto"] = "\\n".join(s["texto"])
    return secciones`,
`def rastrear(tarea, carpeta):
    codigo = tarea["taller_id"]
    if codigo is None:
        return None
    taller = unico(leer_catalogo(carpeta / "talleres.csv"), "id", codigo)
    doc = unico(leer_indice(carpeta / "indice.json"), "taller_id", codigo)
    secciones = leer_secciones(carpeta / "politicas.txt")
    titulo = doc["datos"]["seccion"]
    exigir(titulo in secciones, "Sección ausente.")
    return {"taller": taller, "documento": doc, "seccion": secciones[titulo]}`
];
const pasos=[
 {nombre:"Inspecciona el catálogo",funcion:"leer_catalogo(ruta)",tema:4,
  caso:"Llegan seis talleres. El tercero tiene una nota con una coma y un cupo escrito como 08. El quinto trae una cantidad negativa y al último le falta el nombre. Conserva las seis filas para poder explicar esos problemas más adelante.",
  tareas:["Abre el Path recibido con encoding=\"utf-8-sig\" y newline=\"\". Crea un csv.DictReader. Llama a revisar_columnas con lector.fieldnames antes de recorrerlo.",
    "Numera los registros desde 1. Si None aparece como clave o como valor, usa exigir para lanzar ValueError. Conserva las celdas vacías, las columnas extra y las líneas internas de una misma celda.",
    "Devuelve una lista en el orden recibido. Cada entrada tiene archivo con ruta.name, registro con el número y datos con el diccionario de la fila. No conviertas los cupos. Una cabecera válida sin filas produce una lista vacía."],
  pruebas:[["python explorar.py csv","6 registros\n1 · T01 · Python · 5\n2 · T02 · Agentes · 6\n3 · T03 · Datos · 08\n4 · T04 · Web · 1\n5 · T05 · Edición · -2\n6 · T06 ·  · 4"]],
  pista:"Usa enumerate dentro de with. Comprueba None explícitamente. Una cadena vacía ocupa una celda válida para esta inspección."},
 {nombre:"Localiza el documento",funcion:"leer_indice(ruta)",tema:5,
  caso:"El taller que ocupaba el registro 3 está al principio del JSON. Conserva su posición y su versión exacta, incluso si incluye un cero inicial.",
  tareas:["Abre el archivo en UTF-8. Pasa object_pairs_hook=objeto_unico a json.load para detectar claves repetidas, igual que en Knowledge Vault.",
    "Llama a revisar_indice con la raíz. Devuelve los documentos ya comprobados. Deja que ValueError llegue al llamador cuando los datos no cumplan el contrato.",
    "Recorre esa lista desde cero y devuelve una lista de diccionarios. Guarda archivo con el nombre, posicion con el índice y datos con el documento completo. Conserva las claves adicionales."],
  pruebas:[["python explorar.py json","documentos[0] · T03 · POL-D v02\ndocumentos[1] · T02 · POL-A v01\ndocumentos[2] · T01 · POL-P v03\ndocumentos[3] · T04 · POL-W v01"]],
  pista:"Una lista vacía es válida. Usa enumerate sobre el valor que devuelve revisar_indice. No conviertas version a entero."},
 {nombre:"Recupera una sección",funcion:"leer_secciones(ruta)",tema:6,
  caso:"La política de Materiales trae dos instrucciones. La segunda también tiene que llegar a la persona que preparará el taller.",
  tareas:["Lee en UTF-8 y numera las líneas de splitlines() desde 1. Cada encabezado empieza exactamente por dos signos # y un espacio. Quita esos tres caracteres y aplica strip solo al título.",
    "Devuelve un diccionario por título. Cada valor lleva archivo con ruta.name, linea con el número del encabezado y texto con el cuerpo unido mediante saltos. Respeta espacios y líneas en blanco. Un cuerpo vacío da una cadena vacía.",
    "Usa exigir para rechazar con ValueError una fuente vacía, texto anterior al primer título, títulos vacíos o repetidos. Conserva también la última sección."],
  pruebas:[["python explorar.py texto","Línea 1 · Acceso\nLínea 3 · Materiales\nLínea 6 · Lista de espera"]],
  pista:"Cada sección puede empezar con una lista vacía para su cuerpo. Añade las líneas al título activo. Une cada lista al terminar el recorrido."},
 {nombre:"Demuestra de dónde salió la indicación",funcion:"rastrear(tarea, carpeta)",tema:8,
  caso:"Ana quiere comprobar por qué la tarea 81 requiere una computadora. La 72 tiene el mismo título. Reconstruye la evidencia sin cambiar la agenda ni los archivos.",
  tareas:["Si taller_id es None devuelve None antes de abrir archivos. En otro caso, lee talleres.csv con tu primera función y usa unico con el campo id y el código de la tarea.",
    "Lee indice.json y busca una única coincidencia por taller_id. En politicas.txt busca la clave indicada en datos del documento, campo seccion. Una referencia ausente o ambigua debe dar ValueError.",
    "Devuelve un diccionario con tres claves. taller contiene la entrada CSV completa, documento contiene la entrada JSON y seccion contiene la ficha de texto. Usa siempre la carpeta recibida.",
    "Comprueba también la 72. En prueba_personal.py compara la 49 y la 63. Escribe tres assert para demostrar que tienen distintos talleres y documentos pero comparten el texto de Acceso."],
  pruebas:[["python explorar.py rastrear 81",traza],["python explorar.py rastrear 72",libres]],
  pista:"unico recibe una lista de entradas, un campo y un valor. Devuelve la entrada completa. Para la sección usa exigir antes de consultar el título."}
];

function reto(k){
  const paso=pasos[k-1], final=k===4, id=final?"1":"1."+k;
  const ayuda=abrir("Comparar con una solución",bloqueCodigo(soluciones[k-1].split("\n")),
    p("Cierra el ejemplo y prueba con otro taller o con otra tarea. Explica qué se mantiene al cambiar la entrada."));
  ayuda.dataset.solucion=""; ayuda.hidden=true;
  return [
    bloque("turno",final?"Misión final · Data Explorer":"Reto "+id+" · centro/fuentes.py",paso.funcion,
      p(paso.caso),p("Edita únicamente el cuerpo marcado TODO 1."+k+" y conserva los marcadores."),
      el("ol",{class:"arranque-pasos"},paso.tareas.map(t=>el("li",null,rico(t)))),
      abrir("Tu código guardado · centro/fuentes.py",el("div",{id:"pf-archivo","data-archivo":"fuentes","data-reto":"1."+k},"Conecta el proyecto para ver tu archivo."))),
    bloque("ejemplo","Terminal 2 · procesamiento-01","Ensayo en tu equipo",
      paso.pruebas.map(([cmd,salida])=>[cmd.split("\n").map(linea=>comando(linea)),terminal(salida)]),
      final?[p("La prueba personal se revisa por separado. Ejecuta el archivo y comprueba que termina sin errores. Luego invierte una de las comparaciones, observa el AssertionError y restaura la comparación original."),comando("python prueba_personal.py")]:null),
    bloque("aplicacion","Comprobador local","Guarda y comprueba",comando("python comprobar.py "+id),
      el("div",{"data-prueba":id,class:"v-res","aria-live":"polite"}),
      abrir("Pista",p(paso.pista),el("a",{href:enlace(paso.tema)},"Repasar el concepto →")),
      p("La solución se habilita después de tu primer intento. Cada comprobación vuelve a ejecutar los pasos anteriores en una copia temporal."),ayuda,
      final?el("a",{class:"chip-python",href:raiz+"repaso"},"Ir al repaso →"):el("a",{href:conectar},"Ver conexión y descarga →"))
  ];
}
const examen=[
 [2,'f = {"nombre":""}\nprint("nombre" in f, f["nombre"] == "")',"¿Cómo describe la fuente este campo?",["Falta la clave","Existe y está vacío","Contiene un espacio"],1,"La cabecera existe. El valor de esta celda es la cadena vacía."],
 [4,'import csv\nfrom io import StringIO\nf = StringIO(\'id,nota\\nA,"x\\ny"\\nB,z\\n\')\nfor n, d in enumerate(csv.DictReader(f), 1):\n    print(n, d["id"])',"¿Qué se imprime al final?",["2 B","3 B","4 B"],0,"El salto entre x e y pertenece al primer registro."],
 [5,'d = {"documentos":[{"version":"01"},{"version":"10"}]}\nprint(d["documentos"][0]["version"])',"¿Qué edición recuperas?",["1","10","01"],2,"La primera posición es cero y la versión se conserva como texto."],
 [6,'t = "## A\\n\\nCuerpo\\n## B"\nfor i, s in enumerate(t.splitlines(), 1):\n    if s.startswith("## "):\n        print(i)',"¿Qué números salen?",["1 y 3","1 y 4","0 y 3"],1,"La línea vacía y el cuerpo ocupan una línea cada uno."],
 [8,'refs = ["T03", "T07", "T03"]\nprint(refs.count("T03"))',"El índice exige una política activa por taller. ¿Qué corresponde hacer?",["Elegir la primera","Elegir la última","Informar una ambigüedad"],2,"Hay dos referencias al mismo taller y falta una regla de selección."]];

const terminos=[
 ["Fuente","Archivo del que se obtuvo el dato."],["Contrato","Acuerdo sobre estructura, campos y tipos."],
 ["CSV","Tabla de texto con separadores y reglas de comillas."],["Cabecera","Primera fila que da nombre a las columnas."],
 ["Registro","Una fila de datos que puede abarcar varias líneas físicas."],["JSON","Formato de intercambio con objetos, listas y valores."],
 ["Posición","Índice de un elemento de la lista. En Python empieza en cero."],["Encabezado","Línea que inicia una sección de la política."],
 ["Procedencia","Archivo y localizador que permiten verificar el dato."],["Ambigüedad","Más de una coincidencia cuando se exige una sola."],
 ["UTF-8 con BOM","La marca inicial de algunos archivos se consume al leerlos con utf-8-sig."],
 ["StringIO","Flujo de texto en memoria que permite ensayar la lectura sin crear un archivo."]];
function contenido(g,k){
  if(g===0){
    if(!k)return mapa(fuentes,enlace,"La tarea 81 apunta al taller T03. ¿Puedes demostrar por qué hace falta llevar una computadora? Sigue el dato desde tu agenda hasta la política de inscripción. Antes de corregir una sola celda, aprende a localizar su origen.",visor);
    if(k===9)return simulador();
    if(k===10)return bloque("teoria","Referencia","Glosario",listaDefiniciones(terminos.map(([termino,texto])=>({termino,texto}))));
    return clase(k,fuentes,"Data Explorer");
  }
  if(g===1){
    if(!k)return inicio();
    if(k<=4)return reto(k);
    if(k===13)return practica(1,[extra],"extra01","procesamiento-01");
    return practica(k-4,fuentes,"01","procesamiento-01");
  }
  if(!k)return [prediccion("dp01-inicio",{pregunta:"El taller T03 está en el tercer registro del CSV. ¿Cómo encontrarías su política en el índice?",opciones:["Leer el tercer documento","Buscar el taller_id T03 y comprobar que solo haya uno","Usar el título de la tarea"],correcta:1,explicacion:"El ID vincula las fuentes aunque cambie su orden."},{etiqueta:"Diagnóstico"}),
    el("div",{class:"u-tools"},el("a",{class:"chip-python",href:raiz+"repaso/1"},"Empezar por tema →"),el("a",{href:raiz+"repaso/10"},"Ir a la evaluación →"))];
  if(k===9)return [p("Anticipa cada salida antes de abrir la explicación."),[3,5,8].map(n=>bloque("ejemplo","Predicciones",fuentes[n-1].titulo,fuentes[n-1].cambios.map(([t,c,s,d])=>[p(t),bloqueCodigo(c.split("\n")),abrir("Verificar",terminal(s),p(d))])))];
  if(k===10)return [evaluacion(examen,fuentes,enlace,"dp01-final-"),
    preguntaAbierta("dp01-cierre",{pregunta:"Ana vio 08 en la ficha original y 8 en una copia. ¿Qué conservarías para demostrar de dónde salió la diferencia?",puntos:["Archivo y registro CSV de origen.","El valor original como texto antes de transformar.","La operación que produjo la copia. En la siguiente unidad trabajarás esa transformación."]}),
    el("a",{href:conectar+"/4"},"Revisar la misión →")];
  return repaso(k,fuentes,"DP01",enlace);
}
export const unidadFuentes={
  curso:"python-data-processing", titulo:"Reconocer las fuentes", proyecto:"Data Explorer", archivo:"fuentes.py",
  visor, lecciones:fuentes, contenido, retos:pasos.slice(0,3).map(x=>x.nombre),
  mision:"Misión final · "+pasos[3].nombre, claves:["1.1","1.2","1.3"], conectar,
  siguiente:"#/procesamiento/02/teoria",tituloSiguiente:"Unidad 02 · Normalizar sin inventar"
};
