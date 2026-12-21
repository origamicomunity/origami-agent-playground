import { el, poner, rico } from "../dom.js";
import { bloqueCodigo, comando } from "../codigo.js";
import { bloque, listaDefiniciones, prediccion, preguntaAbierta } from "../piezas.js";
import { panelConexion } from "../puente.js";
import { clase, mapa, practica, repaso, evaluacion } from "./estudio.js";
import { temasNormalizacion, extra } from "../normalizacion.js";

const raiz = "#/procesamiento/02/";
const enlace = n => raiz+"teoria/"+n;
const conectar = raiz+"practica";
const p = texto => el("p", null, rico(texto));
const abrir = (nombre,...hijos) => el("details",{class:"revelar"},el("summary",null,nombre),hijos);
const terminal = texto => el("pre",{class:"u-terminal",tabindex:0},texto);
const visor = "Visor de normalización";
const campos = {
  cupos: {nombre:"Cupos", funcion:'cantidad(valor, "cupos")', casos:[["Del CSV"," 08 "],["Vacío",""],["Cero","0"],["Negativo","-2"],["Decimal","2.5"]]},
  id: {nombre:"Código", funcion:"codigo_taller(valor)", casos:[["Del CSV"," t03 "],["Incompleto","T3"],["Separado","T 03"],["Otro taller","t02"]]},
  nombre: {nombre:"Nombre", funcion:"texto(valor)", casos:[["Del CSV","  Datos  "],["Con siglas","  Introducción   a IA "],["Sin nombre"," "]]},
  modalidad: {nombre:"Modalidad", funcion:"texto(valor, etiqueta=True)", casos:[["Del CSV"," PRESENCIAL "],["Mezcla","  ViRTual "],["Otra etiqueta"," HÍBRIDA "]]}
};

// Los campos son cadenas CSV. Conserva los enteros de más de 15 cifras en la vista.
export function simular(campo, valor) {
  const s=valor.replace(/^[\p{White_Space}\x1c-\x1f]+|[\p{White_Space}\x1c-\x1f]+$/gu,"");
  if(campo==="cupos"){
    if(!s)return ["None","NoneType","Falta la cantidad. Todavía no puedes anunciar que el taller está lleno."];
    if(!/^-?[0-9]+$/.test(s))return ["ValueError","Revisar cupos","Usa dígitos del 0 al 9 y, si hace falta, un signo menos al principio. Redondear cambiaría el dato."];
    const numero=BigInt(s);
    return [String(numero),"int",numero<0n?"Se conserva el signo. La unidad 03 decidirá si el registro puede entrar en el catálogo.":numero===0n?"La fuente sí indicó una cantidad. Quedan cero plazas.":"Es una cantidad. Los ceros a la izquierda no cambian el número de plazas."];
  }
  if(campo==="id"){
    const id=s.toUpperCase();
    if(!/^T[0-9]{2}$/.test(id))return ["ValueError","Revisar código","El ID debe contener una T y dos dígitos. Agregar un cero podría vincular la tarea con otro taller."];
    return [JSON.stringify(id),"str",id==="T03"?"Coincide con la tarea 81. Puedes seguir hasta POL-D v02 y su sección Materiales.":"El formato es correcto. Hay que buscar este ID en la fuente para saber si existe."];
  }
  const texto=s.replace(/[\p{White_Space}\x1c-\x1f]+/gu," ");
  const etiqueta=campo==="modalidad";
  return [JSON.stringify(etiqueta?texto.toLowerCase():texto),"str",!texto?"La celda sigue vacía. Conservarla permite detectar el problema más adelante.":etiqueta?"Las etiquetas se comparan en minúsculas. Falta verificar si la modalidad está admitida.":"Se unen las palabras sin perder las siglas, los acentos ni las mayúsculas."];
}

function simulador(){
  let campo="cupos";
  const entrada=el("input",{id:"dp-entrada",type:"text",maxlength:64,autocomplete:"off",spellcheck:"false",oninput:pintar});
  const casos=el("div",{class:"u-tools dp-casos",role:"group","aria-label":"Ejemplos de entrada"});
  const etiqueta=el("label",{for:"dp-entrada"});
  const salida=el("div",{class:"dp-resultado","aria-live":"polite","aria-atomic":"true"});
  const botones=Object.entries(campos).map(([clave,ficha])=>el("button",{type:"button",onclick:()=>elegir(clave)},ficha.nombre));
  function elegir(clave){
    campo=clave;
    const ficha=campos[campo];
    botones.forEach((b,i)=>b.setAttribute("aria-pressed",String(Object.keys(campos)[i]===campo)));
    etiqueta.textContent="Edita el valor de "+ficha.nombre.toLowerCase();
    poner(casos,ficha.casos.map(([nombre,valor])=>el("button",{type:"button",onclick:()=>{entrada.value=valor;pintar();}},nombre)));
    entrada.value=ficha.casos[0][1];
    pintar();
  }
  function pintar(){
    const valor=entrada.value;
    const [resultado,tipo,motivo]=simular(campo,valor);
    const ficha=campos[campo];
    const muestra=ficha.casos[0][1]===valor;
    [...casos.children].forEach((b,i)=>b.setAttribute("aria-pressed",String(ficha.casos[i][1]===valor)));
    const celda=(titulo,dato)=>el("div",null,el("small",null,titulo),el("code",null,dato));
    poner(salida,el("small",null,muestra?"turno.csv · registro 2 · "+campo:"Ensayo manual · "+campo),
      el("div",{class:"dp-par"},celda("Original · str",JSON.stringify(valor)),celda((resultado==="ValueError"?"Error":"Resultado")+" · "+tipo,resultado)),
      el("code",null,ficha.funcion),p(motivo));
  }
  elegir(campo);
  return bloque("ejemplo",visor,"¿Qué cambia al limpiar una celda?",
    p("En la ficha de la tarea 81, compara Vacío con Cero. Después prueba T3 en Código. El archivo queda intacto."),
    el("div",{class:"u-tools dp-tareas",role:"group","aria-label":"Campo del registro"},botones),
    el("div",{class:"dp-editor"},casos,etiqueta,entrada,salida),
    abrir("¿Cómo interpreto el resultado?",p("El dato que llegó del CSV siempre es texto. La función elegida decide si lo devuelve como texto, lo convierte a un entero o indica que falta con `None`. Si el formato no se reconoce, `ValueError` detiene la conversión. La fila original queda disponible para revisarla.")),
    el("a",{href:conectar},"Llevar estas reglas a Data Explorer →"));
}

function inicio(){
  return [
    bloque("aplicacion","01 · Proyecto 04","Continúa con tu lector de fuentes",
      p("Extrae el ZIP en una carpeta nueva. Abre `procesamiento-02` en tu editor. Deja guardada la carpeta anterior. Necesitas Python 3.11 o posterior y la biblioteca estándar."),
      el("a",{class:"chip-python",href:"/procesamiento-02.zip",download:"procesamiento-02.zip"},"Descargar proyecto de la unidad 02 ↓"),
      abrir("Continuar con mi código de la unidad 01",p("Copia únicamente tu archivo `centro/fuentes.py` en la misma ubicación del proyecto nuevo. Deja los archivos del servidor, las muestras y el comprobador que vienen en el ZIP. No copies la carpeta `.curso`."),
        el("a",{href:"#/procesamiento/01/practica/4"},"Revisar la misión anterior →")),
      abrir("Empezar con la referencia incluida",p("El ZIP ya trae el lector completo de la unidad 01. Lee cómo se forman archivo, registro y datos en `leer_catalogo`. Luego busca el segundo registro en `fuentes/turno.csv`."))),
    bloque("ejemplo","02 · Terminal 1","Recupera la pista de la tarea 81",
      p("Detén el servidor anterior con Ctrl+C. Abre una terminal en la carpeta nueva, junto a comprobar.py. Comprueba tu lector antes de editar `centro/normalizacion.py`."),
      comando("python comprobar.py 1"),terminal("✓ 1 · Superado"),
      comando("python explorar.py rastrear 81"),
      p("En el catálogo original T03 está en el registro 3. En el nuevo envío aparece como `\" t03 \"` en el registro 2. Tu tarea será reconocer el mismo código y conservar ambas procedencias.")),
    ...panelConexion(2,"procesamiento")
  ];
}

export const soluciones=[
`def texto(valor, etiqueta=False):
    limpio = " ".join(valor.split())
    return limpio.lower() if etiqueta else limpio`,
`def codigo_taller(valor):
    codigo = valor.strip().upper()
    exigir(re.fullmatch(r"T[0-9]{2}", codigo), "Código inválido.")
    return codigo`,
`def cantidad(valor, campo):
    limpio = valor.strip()
    if limpio == "":
        return None
    exigir(re.fullmatch(r"-?[0-9]+", limpio), f"Revisa {campo}.")
    return int(limpio)`,
`def normalizar(entrada):
    original = entrada["datos"].copy()
    datos = original.copy()
    datos["id"] = codigo_taller(original["id"])
    datos["nombre"] = texto(original["nombre"])
    for campo in ("modalidad", "nivel"):
        datos[campo] = texto(original[campo], etiqueta=True)
    for campo in ("precio_mxn", "cupos"):
        datos[campo] = cantidad(original[campo], campo)
    return {"archivo": entrada["archivo"], "registro": entrada["registro"],
            "original": original, "datos": datos}`
];
export const pasos=[
 {nombre:"Nombres y etiquetas",funcion:"texto(valor, etiqueta=False)",tema:3,
  caso:"El proveedor escribió «  Introducción   a   IA  » y «  ViRTUAL  ». Decide qué regla comparten y qué diferencia importa.",
  tareas:["Une las palabras con un solo espacio y quita los espacios exteriores, incluso si hay tabulaciones. Una cadena de espacios queda vacía.",
    "Conserva las mayúsculas, las siglas, los signos y las tildes del nombre. Solo cuando `etiqueta=True` convierte el resultado a minúsculas.",
    "Devuelve la cadena. Repite la operación sobre el resultado y comprueba que ya no cambia."],
  pruebas:[["python limpiar.py texto","Introducción a IA\nvirtual"]],
  pista:"Prueba `valor.split()` sin separador. Une la lista con `\" \".join(...)` antes de decidir si aplicar lower()."},
 {nombre:"El código del taller",funcion:"codigo_taller(valor)",tema:5,
  caso:"La tarea 81 conoce T03. Si agregas un cero a T3, podrías atribuirle la política de otro taller.",
  tareas:["Recorta solo los extremos. Pasa el código a mayúsculas.",
    "Comprueba que la cadena completa sea T y exactamente dos dígitos entre 0 y 9. Rechaza `T3`, `T 03`, `T０３` y cualquier sufijo.",
    "Usa `exigir(condicion, mensaje)` para lanzar ValueError cuando falle el formato. Devuelve el código válido como texto."],
  pruebas:[["python limpiar.py codigo","T03\nT07\nT3 · revisar código"]],
  pista:"El módulo re ya está importado. Usa `re.fullmatch` con `[0-9]{2}` después de la T. No conviertas el sufijo en un número."},
 {nombre:"Cantidades sin suposiciones",funcion:"cantidad(valor, campo)",tema:7,
  caso:"Si el proveedor no envió los cupos, decir que el taller está lleno sería una suposición. Esta misma función convertirá el precio en pesos enteros.",
  tareas:["Recorta los extremos. Si no queda texto devuelve `None`. Distingue el texto `\"0\"` del vacío.",
    "Acepta uno o más dígitos del 0 al 9 con un único signo menos opcional al principio. Conserva los negativos para decidir después si son admisibles.",
    "Ante decimales, signos +, separadores o unidades, lanza ValueError con el nombre de `campo` en el mensaje. Si cumple el patrón, devuelve un entero."],
  pruebas:[["python limpiar.py cantidad","'08' → 8\n'' → None\n'0' → 0\n'-2' → -2\n'2.5' → revisar cupos"]],
  pista:"Prueba el patrón `-?[0-9]+` sobre todo el texto antes de llamar a int(). En el mensaje incluye el campo recibido, que también puede ser precio_mxn."},
 {nombre:"Dos versiones de una ficha",funcion:"normalizar(entrada)",tema:8,
  caso:"La agenda conserva T03 y su política POL-D v02. Ahora llega turno.csv. Prepara una ficha que permita comprobar los cupos y explicar cada cambio sin volver a abrir el archivo.",
  tareas:["Recibe una entrada de `leer_catalogo`. Crea dos copias independientes de `entrada[\"datos\"]`. Guarda una intacta como `original` y trabaja en la otra.",
    "Usa tus tres funciones para transformar `id`, `nombre`, las etiquetas `modalidad` y `nivel` y las cantidades `precio_mxn` y `cupos`. Deja pasar el ValueError si el formato falla.",
    "Devuelve un diccionario con `archivo`, `registro`, `original` y `datos`. Conserva la nota y cualquier columna extra tal como llegaron. El archivo y el registro proceden de la entrada.",
    "Ejecuta los dos ensayos. Encuentra el cupo negativo y el nombre vacío del catálogo. Explica por qué siguen ahí.",
    "Abre `prueba_normalizacion.py` y sustituye el raise por tus comprobaciones con assert y una explicación. Cambia los cupos de la copia y demuestra que la entrada y el original se mantienen intactos."],
  pruebas:[["python limpiar.py turno","#81 · turno.csv · registro 2\n' t03 ' → T03 · Datos · presencial · inicial\nPrecio 100 MXN · cupos ' 08 ' → 8\nPOL-D v02 · Materiales"],
    ["python limpiar.py catalogo","T01 · 'Python' · cupos 5\nT02 · 'Agentes' · cupos 6\nT03 · 'Datos' · cupos 8\nT04 · 'Web' · cupos 1\nT05 · 'Edición' · cupos -2\nT06 · '' · cupos 4"]],
  pista:"Usa dos llamadas a copy() sobre el diccionario de celdas. Sobrescribe solo las seis claves acordadas en la copia de trabajo. El lector sigue siendo responsable de identificar la fuente."}
];

function reto(k){
  const paso=pasos[k-1], final=k===4, id=final?"2":"2."+k;
  const ayuda=abrir("Comparar con una solución",bloqueCodigo(soluciones[k-1].split("\n")),
    p("Cierra el ejemplo y prueba con otra celda o con otra fila. Explica qué se mantiene al cambiar la entrada."));
  ayuda.dataset.solucion=""; ayuda.hidden=true;
  return [
    bloque("turno",final?"Misión final · Data Explorer":"Reto "+id+" · centro/normalizacion.py",paso.funcion,
      p(paso.caso),p("Edita únicamente el cuerpo marcado TODO 2."+k+" y conserva los marcadores."),
      el("ol",{class:"arranque-pasos"},paso.tareas.map(t=>el("li",null,rico(t)))),
      abrir("Tu código guardado · centro/normalizacion.py",el("div",{id:"pf-archivo","data-archivo":"normalizacion","data-reto":"2."+k},"Conecta el proyecto para ver tu archivo."))),
    bloque("ejemplo","Terminal 2 · procesamiento-02","Ensayo en tu equipo",
      paso.pruebas.map(([cmd,salida])=>[cmd.split("\n").map(linea=>comando(linea)),terminal(salida)]),
      final?[p("La prueba personal se revisa por separado. Ejecuta el archivo y comprueba que termina sin errores. Luego invierte una de las comparaciones, observa el AssertionError y restaura la comparación original."),comando("python prueba_normalizacion.py")]:null),
    bloque("aplicacion","Comprobador local","Guarda y comprueba",comando("python comprobar.py "+id),
      el("div",{"data-prueba":id,class:"v-res","aria-live":"polite"}),
      abrir("Pista",p(paso.pista),el("a",{href:enlace(paso.tema)},"Repasar el concepto →")),
      p("La solución se habilita después de tu primer intento. Cada comprobación vuelve a ejecutar los pasos anteriores en una copia temporal."),ayuda,
      final?el("a",{class:"chip-python",href:raiz+"repaso"},"Ir al repaso →"):el("a",{href:conectar},"Ver conexión y descarga →"))
  ];
}
const examen=[
 [1,'a = {"datos": {"precio_mxn": "050"}}\nb = a.copy()\nb["datos"]["precio_mxn"] = 50\nprint(a["datos"]["precio_mxn"])',"¿Qué imprime?",["050","50","KeyError"],1,"La copia exterior mantiene el mismo diccionario interior. La escritura también cambió la entrada."],
 [3,'s = "  SQL   para   IA "\nprint(" ".join(s.split()))',"¿Qué nombre queda?",["SQL para IA","Sql Para Ia","sql para ia"],0,"Separar y unir las palabras conserva las mayúsculas del nombre."],
 [5,'import re\nprint(bool(re.fullmatch(r"T[0-9]{2}", "T07A")))','¿Cómo tratarías ese ID?',["Quitar la A","Aceptar T07A","Revisar el código completo"],2,"La A impide la coincidencia completa. Eliminarla supondría que conoces el ID correcto."],
 [6,'valores = [" ", "00", "-01"]',"¿Qué tres resultados debe entregar cantidad en este orden?",["0, 0, 0","None, 0, -1","None, None, 1"],1,"Solo la primera celda carece de cantidad. El último signo se conserva para validarlo."],
 [7,'precio = "12.5"\ncampo = "precio_mxn"',"El catálogo exige pesos enteros. ¿Qué puede justificar tu función?",["ValueError que indique precio_mxn","Devolver 12","Devolver None"],0,"El valor existe, pero no cumple el patrón. Redondear o descartarlo cambia lo que informó el proveedor."]
];
const terminos=[
 ["Normalización","Aplicar reglas explícitas para representar de la misma manera valores equivalentes."],
 ["Copia superficial","Diccionario nuevo que conserva las referencias a los valores. Basta para la fila de texto de este CSV."],
 ["Etiqueta","Texto de una categoría, como modalidad. En este catálogo se compara en minúsculas."],
 ["Identificador","Código que vincula registros. Su forma completa, incluidos los ceros, importa."],
 ["Patrón","Expresión que describe una forma aceptada. fullmatch exige que encaje todo el texto."],
 ["None","Valor de Python que aquí indica una cantidad desconocida."],
 ["Idempotencia","Propiedad de una operación que, aplicada otra vez a su resultado, lo deja igual. Aquí se comprueba en la limpieza de texto."],
 ["Validación","Decisión sobre qué registros pueden usarse según las reglas de negocio. Un entero negativo todavía puede ser un cupo inadmisible."]
];

function contenido(g,k){
  if(g===0){
    if(!k)return mapa(temasNormalizacion,enlace,"El nuevo envío trae el taller « t03 » con « 08 » cupos. La agenda busca T03 y el índice dice que la política está en la versión 02. ¿En qué campos podrías quitar un cero? Construye una ficha que permita explicar cada decisión.",visor);
    if(k===9)return simulador();
    if(k===10)return bloque("teoria","Referencia","Glosario",listaDefiniciones(terminos.map(([termino,texto])=>({termino,texto}))));
    return clase(k,temasNormalizacion,"Data Explorer");
  }
  if(g===1){
    if(!k)return inicio();
    if(k<=4)return reto(k);
    if(k===13)return practica(1,[extra],"extra02","procesamiento-02");
    return practica(k-4,temasNormalizacion,"02","procesamiento-02");
  }
  if(!k)return [prediccion("dp02-inicio",{pregunta:"Llegan dos textos iguales a 02. Uno representa cupos y el otro la versión del documento. ¿Qué harías?",opciones:["Convertir los dos en enteros","Dejar los dos como cantidades desconocidas","Convertir solo los cupos y conservar los dos originales"],correcta:2,explicacion:"La cantidad se usa para contar. La versión es un código. El significado del campo determina la transformación."},{etiqueta:"Diagnóstico"}),
    el("div",{class:"u-tools"},el("a",{class:"chip-python",href:raiz+"repaso/1"},"Empezar por tema →"),el("a",{href:raiz+"repaso/10"},"Ir a la evaluación →"))];
  if(k===9)return [p("Anticipa cada salida antes de abrir la explicación."),[1,5,7].map(n=>bloque("ejemplo","Predicciones",temasNormalizacion[n-1].titulo,temasNormalizacion[n-1].cambios.map(([t,c,s,d])=>[p(t),bloqueCodigo(c.split("\n")),abrir("Verificar",terminal(s),p(d))])))];
  if(k===10)return [evaluacion(examen,temasNormalizacion,enlace,"dp02-final-"),
    preguntaAbierta("dp02-cierre",{pregunta:"En un informe, T05 aparece con cero plazas aunque la fuente dice -2. ¿Cómo averiguarías qué pasó y qué dejarías para la siguiente unidad?",puntos:["Localizar el archivo y el registro y comparar original con datos.","Recuperar el signo. El entero -2 representa lo que llegó, cambiarlo a 0 inventa un resultado.","En la unidad 03 se decidirá qué hacer con ese registro antes de ofrecer plazas."]}),
    el("a",{href:conectar+"/4"},"Revisar la misión →")];
  return repaso(k,temasNormalizacion,"DP02",enlace);
}
export const unidadNormalizacion={
  curso:"python-data-processing",titulo:"Normalizar sin inventar",proyecto:"Data Explorer",archivo:"normalizacion.py",
  visor,lecciones:temasNormalizacion,contenido,retos:pasos.slice(0,3).map(x=>x.nombre),
  mision:"Misión final · "+pasos[3].nombre,claves:["2.1","2.2","2.3"],conectar,
  siguiente:"#/procesamiento/03/teoria",tituloSiguiente:"Unidad 03 · Validar por lotes"
};
