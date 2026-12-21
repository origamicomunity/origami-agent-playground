import { el, poner, rico } from "../dom.js";
import { bloqueCodigo, comando } from "../codigo.js";
import { bloque, listaDefiniciones, prediccion, preguntaAbierta } from "../piezas.js";
import { panelConexion } from "../puente.js";
import { clase, mapa, practica, repaso, evaluacion } from "./estudio.js";
import { temasLotes, extra } from "../lotes.js";

const raiz = "#/procesamiento/03/";
const enlace = n => raiz+"teoria/"+n;
const conectar = raiz+"practica";
const p = texto => el("p", null, rico(texto));
const abrir = (nombre,...hijos) => el("details",{class:"revelar"},el("summary",null,nombre),hijos);
const terminal = texto => el("pre",{class:"u-terminal",tabindex:0},texto);
const visor = "Visor de lotes";
// Proyección de los dos CSV de la práctica. El registro permanece fijo al invertir.
const muestras={
  catalogo:[["T01","Python","5"],["T02","Agentes","6"],["T03","Datos","08"],
            ["T04","Web","1"],["T05","Edición","-2"],["T06","","4"]],
  reenvio:[["T03","Datos","08"],["T07","SQL","2.5"],[" t03 ","Datos","12"],
           ["T08","   ","-1"],[" t07 ","SQL","0"]]
};

export function* decisiones(lote, invertido=false){
  const filas=muestras[lote].map(([id,nombre,crudo],i)=>({id,nombre,crudo,registro:i+1}));
  const origen=new Map();
  for(const fila of invertido?filas.reverse():filas){
    const codigo=fila.id.trim().toUpperCase();
    const cupos=Number(fila.crudo);
    const motivos=[];
    if(!Number.isInteger(cupos))motivos.push("Revisa cupos.");
    else{
      if(!fila.nombre.trim())motivos.push("Falta nombre");
      if(cupos<0)motivos.push("Negativo en cupos");
    }
    const anterior=origen.get(codigo);
    if(!motivos.length){
      if(anterior)motivos.push("ID duplicado");
      else origen.set(codigo,{registro:fila.registro,cupos});
    }
    yield {...fila,codigo,cupos,motivos,anterior,aceptada:!motivos.length};
  }
}

function simulador(){
  let lote="catalogo",invertido=false,recorrido,leidas=[];
  const salida=el("div",{class:"dp-balance"});
  const estado=el("div",{class:"dp-ultimo",role:"status","aria-atomic":"true"});
  const historial=el("div");
  salida.append(estado,historial);
  const boton=(texto,onclick)=>el("button",{type:"button",onclick},texto);
  const catalogo=boton("Catálogo",()=>cambiar("catalogo"));
  const reenvio=boton("Reenvío",()=>cambiar("reenvio"));
  const invertir=boton("Invertir orden",()=>{
    invertido=!invertido;
    reiniciar(leidas.length);
  });
  const avanzar=boton("Siguiente fila →",()=>leerHasta(leidas.length+1));
  const todas=boton("Ver lote completo",()=>leerHasta(muestras[lote].length));
  const reinicio=boton("Reiniciar",()=>reiniciar(0));
  function cambiar(nombre){
    lote=nombre;
    invertido=false;
    reiniciar(1);
  }
  function reiniciar(n){
    recorrido=decisiones(lote,invertido);
    leidas=[];
    leerHasta(n);
  }
  function leerHasta(n){
    while(leidas.length<n){
      const paso=recorrido.next();
      if(paso.done)break;
      leidas.push(paso.value);
    }
    pintar();
  }
  function pintar(){
    const total=muestras[lote].length;
    const aceptadas=leidas.filter(f=>f.aceptada);
    const fuente=lote==="catalogo"?"talleres.csv":"reenvio.csv";
    const final=leidas.length===total;
    avanzar.disabled=todas.disabled=final;
    reinicio.disabled=leidas.length===0;
    catalogo.setAttribute("aria-pressed",String(lote==="catalogo"));
    reenvio.setAttribute("aria-pressed",String(lote==="reenvio"));
    invertir.setAttribute("aria-pressed",String(invertido));
    const ultima=leidas.at(-1);
    const resumen=(n,texto)=>el("div",null,el("strong",null,String(n)),el("small",null,texto));
    const taller=aceptadas.find(f=>f.codigo==="T03");
    const decision=f=>f.aceptada?"Aceptada · "+f.cupos+(f.cupos===1?" cupo":" cupos"):"Rechazada · "+f.motivos.join(" / ");
    poner(estado,
      ultima?[
        el("small",null,"Última decisión · registro "+ultima.registro+" · "+ultima.codigo),
        el("strong",null,decision(ultima)),
        final?el("div",null,"Balance cerrado. "+leidas.length+" = "+aceptadas.length+" + "+(leidas.length-aceptadas.length)+". La tarea 81 encuentra T03 con "+taller.cupos+" cupos en el registro "+taller.registro+".")
          :el("code",null,[ultima.id,ultima.nombre,ultima.crudo].map(s=>JSON.stringify(s)).join("  ·  "))
      ]:"El generador está listo. Pide la primera fila con Siguiente fila.");
    poner(historial,
      el("div",{class:"dp-conteo"},resumen(leidas.length+" / "+total,"Leídas"),resumen(aceptadas.length,"Aceptadas"),resumen(leidas.length-aceptadas.length,"Rechazadas")),
      el("p",{class:"dp-origen"},fuente+" · "+(invertido?"orden inverso":"orden original")),
      el("ol",{class:"dp-filas","aria-label":"Decisiones en orden de lectura"},leidas.map(f=>{
        let detalle="";
        if(f.motivos.includes("ID duplicado"))detalle="Prevalece el registro "+f.anterior.registro+" con "+f.anterior.cupos+" cupos.";
        else if(!Number.isInteger(f.cupos))detalle="La conversión falló. Esta fila no reserva el ID.";
        else if(f.aceptada&&f.cupos===0)detalle="Una ficha válida puede tener cero plazas disponibles.";
        else if(f.motivos.length>1)detalle="Dos motivos, un solo rechazo.";
        return el("li",{class:f.aceptada?"dp-admitida":"dp-rechazo"},
          el("span",{"aria-label":"Registro "+f.registro},"#"+f.registro),
          el("div",null,el("strong",null,f.codigo),el("small",null,"Cupos "+JSON.stringify(f.crudo))),
          el("div",null,el("b",null,decision(f)),detalle?el("small",null,detalle):null,
            el("details",null,el("summary",null,"Ver original"),el("code",null,
              "id = "+JSON.stringify(f.id)+"\nnombre = "+JSON.stringify(f.nombre)+"\ncupos = "+JSON.stringify(f.crudo)))));
      })));
  }
  cambiar(lote);
  return bloque("ejemplo","Data Explorer","Sigue cada decisión del lote",
    p("Avanza una fila por vez o completa el catálogo. Luego abre el reenvío, complétalo e invierte el orden. ¿Qué cambia para la tarea 81?"),
    el("div",{class:"u-tools dp-tareas",role:"group","aria-label":"Fuente y orden del lote"},catalogo,reenvio,invertir),
    el("div",{class:"u-tools dp-pasos",role:"group","aria-label":"Control del recorrido"},avanzar,todas,reinicio),
    salida,
    abrir("¿Qué ocurre al invertir el reenvío?",p("Se crea otro generador y se solicitan tantas filas como ya habías leído. El primer T03 válido gana. En orden original conserva ocho cupos y en el inverso doce. El número del registro siempre pertenece al archivo. El CSV de tu proyecto queda intacto.")),
    el("a",{href:conectar},"Probar con los CSV del proyecto →"));
}

function inicio(){
  return [
    bloque("aplicacion","01 · Proyecto 04","Continúa con tu lector y tu normalizador",
      p("Necesitas Python 3.11 o posterior. Extrae el ZIP en una carpeta nueva. Abre `procesamiento-03` en tu editor y conserva la entrega de la unidad 02 por separado."),
      el("a",{class:"chip-python",href:"/procesamiento-03.zip",download:"procesamiento-03.zip"},"Descargar proyecto de la unidad 03 ↓"),
      abrir("Continuar con mi entrega de la unidad 02",p("Copia `centro/fuentes.py` y `centro/normalizacion.py` de tu entrega a la carpeta centro del proyecto nuevo. Conserva el resto del ZIP. Deja `.curso` en la carpeta anterior."),
        el("a",{href:"#/procesamiento/02/practica/4"},"Revisar la misión anterior →")),
      abrir("Usar la referencia incluida",p("El ZIP ya incluye ambos módulos resueltos. Lee cómo leer_catalogo conserva archivo y registro, y cómo normalizar devuelve original y datos. En esta unidad completarás únicamente centro/lotes.py y tu prueba personal."))),
    bloque("ejemplo","02 · Terminal 1","Verifica la entrega y localiza las dos incidencias",
      p("Detén el servidor anterior con Ctrl+C. Abre una terminal junto a comprobar.py. Esta unidad usa solo la biblioteca estándar."),
      comando("python comprobar.py 1"),comando("python comprobar.py 2"),terminal("✓ 1 · Superado\n✓ 2 · Superado"),
      comando("python limpiar.py catalogo"),
      p("Localiza el cupo negativo de T05 y el nombre vacío de T06. En `fuentes/reenvio.csv` hay otro lote para ensayar duplicados y correcciones. Deja ambos archivos sin editar.")),
    ...panelConexion(3,"procesamiento")
  ];
}

export const soluciones=[
`def motivos(datos):
    causas = []
    for campo in ("nombre", "modalidad", "nivel"):
        if datos[campo] == "":
            causas.append(f"Falta {campo}")
    for campo in ("precio_mxn", "cupos"):
        n = datos[campo]
        if n is None:
            causas.append(f"Falta {campo}")
        elif n < 0:
            causas.append(f"Negativo en {campo}")
    return causas`,
`def revisar(entrada):
    try:
        ficha = normalizar(entrada)
    except ValueError as error:
        return rechazar(entrada, [str(error)])
    causas = motivos(ficha["datos"])
    if causas:
        return rechazar(entrada, causas)
    return "aceptadas", ficha`,
`def recorrer(entradas):
    vistos = set()
    for entrada in entradas:
        destino, ficha = revisar(entrada)
        if destino == "aceptadas":
            codigo = ficha["datos"]["id"]
            if codigo in vistos:
                yield rechazar(entrada, ["ID duplicado"])
                continue
            vistos.add(codigo)
        yield destino, ficha`,
`def validar_lote(entradas):
    informe = {"recibidas": 0, "aceptadas": [], "rechazadas": []}
    for destino, ficha in recorrer(entradas):
        informe["recibidas"] += 1
        informe[destino].append(ficha)
    return informe`
];
export const pasos=[
 {nombre:"Reglas de una ficha",funcion:"motivos(datos)",tema:2,
  caso:"T08 llegó sin nombre y con −1 cupos. El proveedor necesita recibir las dos observaciones juntas. T07, en cambio, puede estar lleno y ser gratuito.",
  tareas:["Recibe el diccionario `datos` ya normalizado. Crea una lista nueva para esta llamada. Revisa en orden `nombre`, `modalidad` y `nivel`. Para cada cadena vacía añade `Falta nombre`, `Falta modalidad` o `Falta nivel`.",
    "Revisa después `precio_mxn` y `cupos`, en ese orden. Si falta el valor añade `Falta precio_mxn` o `Falta cupos`. Si es menor que cero añade `Negativo en precio_mxn` o `Negativo en cupos`.",
    "Devuelve la lista completa. El cero es válido en ambos campos. Las notas son opcionales. Mantén la ficha intacta."],
  pruebas:[["python validar.py reglas","T08 · ['Falta nombre', 'Negativo en cupos']\nT07 · []"]],
  pista:"Dos bucles permiten revisar textos y cantidades por separado. En el segundo usa is None antes de comparar con cero."},
 {nombre:"Una decisión con evidencia",funcion:"revisar(entrada)",tema:5,
  caso:"El primer T07 trae 2.5 cupos. Aprovecha el error de formato de la unidad 02 para explicar el rechazo y dejar disponible la fila siguiente.",
  tareas:["Recibe una entrada de `leer_catalogo`. Llama a `normalizar(entrada)` dentro de try. Si falla con ValueError devuelve `rechazar(entrada, [str(error)])`. El auxiliar ya está escrito. Deja visibles los errores inesperados.",
    "Si tienes una ficha, calcula `motivos(ficha[\"datos\"])`. Ante una lista con problemas devuelve el resultado de `rechazar` con la entrada original y la lista entera.",
    "Si todo está bien devuelve el par `(\"aceptadas\", ficha)`. La detección de duplicados se hace en el siguiente reto.",
    "En el ensayo se comparan los registros 2 y 5. Si usas tu propio normalizador, el mensaje para cupos puede variar. Debe conservar las palabras de tu excepción."],
  pruebas:[["python validar.py fila","reenvio.csv · registro 2 · Revisa cupos.\nRegistro 5 · T07 aceptada"]],
  pista:"rechazar ya devuelve el par con destino y evidencia. No envuelvas ese par en otra tupla."},
 {nombre:"Un generador por lote",funcion:"recorrer(entradas)",tema:6,
  caso:"El segundo T03 tiene espacios y doce cupos. El primer T07 no se pudo normalizar. ¿Cuál puede volver a presentarse?",
  tareas:["Crea `vistos = set()` una vez dentro de la función, antes del bucle. Recorre entradas sin pedir su longitud ni convertirlas a lista.",
    "Obtén `destino, ficha` con revisar. Si ya está rechazada, entrega ese par con yield sin reservar el ID.",
    "Para una ficha válida consulta `ficha[\"datos\"][\"id\"]`. Si ya se admitió, entrega `rechazar(entrada, [\"ID duplicado\"])` con yield y pasa a la fila siguiente.",
    "Añade a vistos solo el primer código válido y entrega su par. El consumidor debe recibir una decisión por cada petición hasta agotar el lote."],
  pruebas:[["python validar.py pasos","1 · 'T03' · aceptada\n2 · 'T07' · rechazada\n3 · ' t03 ' · rechazada\n4 · 'T08' · rechazada\n5 · ' t07 ' · aceptada\nFin del lote"]],
  pista:"Después de emitir el duplicado, continue evita una segunda entrega de la misma fila. Para revisar la pausa de yield vuelve al tema 4."},
 {nombre:"Seis filas bajo control",funcion:"validar_lote(entradas)",tema:8,
  caso:"Ana necesita un catálogo utilizable y una explicación para el proveedor. La tarea 81 debe seguir vinculada con T03 y su política original.",
  tareas:["Crea un informe nuevo en cada llamada con `recibidas` en cero y dos listas vacías llamadas `aceptadas` y `rechazadas`.",
    "Consume `recorrer(entradas)` una sola vez. Por cada par incrementa recibidas y guarda la ficha completa en la lista que indica destino. Conserva el orden y devuelve el informe incluso si el lote está vacío.",
    "Ejecuta el catálogo y explica las incidencias de T05 y T06. En el reenvío comprueba por qué la corrección de T07 sí entra. Cuenta los motivos y los registros rechazados por separado.",
    "Repite el lote con un iterador nuevo. Explica por qué el segundo informe sigue teniendo cuatro talleres. Los archivos originales deben permanecer iguales.",
    "Completa `prueba_lotes.py` con tus propias comprobaciones. Invierte el reenvío y localiza el T03 admitido por su ID. Justifica por qué cambian sus cupos aunque el balance siga cuadrando."],
  pruebas:[["python validar.py catalogo","6 recibidas · 4 aceptadas · 2 rechazadas\nCatálogo · T01, T02, T03, T04\ntalleres.csv · registro 5 · Negativo en cupos\ntalleres.csv · registro 6 · Falta nombre\n#81 · T03 · 8 cupos · POL-D v02"],
    ["python validar.py reenvio","5 recibidas · 2 aceptadas · 3 rechazadas\nCatálogo · T03, T07\nreenvio.csv · registro 2 · Revisa cupos.\nreenvio.csv · registro 3 · ID duplicado\nreenvio.csv · registro 4 · Falta nombre / Negativo en cupos"],
    ["python validar.py repetir","Mismo informe: True\nTalleres en el segundo informe: 4"]],
  pista:"La cadena destino ya coincide con una clave del informe. Guarda la ficha con append en esa lista y cuenta una vez por vuelta."}
];

function reto(k){
  const paso=pasos[k-1], final=k===4, id=final?"3":"3."+k;
  const ayuda=abrir("Comparar con una solución",bloqueCodigo(soluciones[k-1].split("\n")),
    p("Cierra el ejemplo y prueba con otra fila o en otro orden. Explica qué se mantiene al cambiar la entrada."));
  ayuda.dataset.solucion=""; ayuda.hidden=true;
  return [
    bloque("turno",final?"Misión final · Data Explorer":"Reto "+id+" · centro/lotes.py",paso.funcion,
      p(paso.caso),p("Edita únicamente el cuerpo marcado TODO 3."+k+" y conserva los marcadores."),
      el("ol",{class:"arranque-pasos"},paso.tareas.map(t=>el("li",null,rico(t)))),
      abrir("Tu código guardado · centro/lotes.py",el("div",{id:"pf-archivo","data-archivo":"lotes","data-reto":"3."+k},"Conecta el proyecto para ver tu archivo."))),
    bloque("ejemplo","Terminal 2 · procesamiento-03","Ensayo en tu equipo",
      paso.pruebas.map(([cmd,salida])=>[cmd.split("\n").map(linea=>comando(linea)),terminal(salida)]),
      final?[p("La prueba personal se revisa por separado. Ejecuta el archivo y comprueba que termina sin errores. Luego invierte una de las comparaciones, observa el AssertionError y restaura la comparación original."),comando("python prueba_lotes.py")]:null),
    bloque("aplicacion","Comprobador local","Guarda y comprueba",comando("python comprobar.py "+id),
      el("div",{"data-prueba":id,class:"v-res","aria-live":"polite"}),
      abrir("Pista",p(paso.pista),el("a",{href:enlace(paso.tema)},"Repasar el concepto →")),
      p("La solución se habilita después de tu primer intento. Cada comprobación vuelve a ejecutar los pasos anteriores en una copia temporal."),ayuda,
      final?el("a",{class:"chip-python",href:raiz+"repaso"},"Ir al repaso →"):el("a",{href:conectar},"Ver conexión y descarga →"))
  ];
}
const examen=[
 [2,'n = 0\nprint(n is None, n < 0)',"La ficha está completa y tiene cero cupos. ¿Qué decides?",["Rechazar por ausencia","Aceptar como taller lleno","Rechazar por signo"],1,"El taller existe y tiene una cantidad válida. La disponibilidad se consulta después."],
 [3,'it = iter(["T01","T02","T03"])\nnext(it)\nprint(list(it))',"¿Qué queda para el informe?",["T02 y T03","Las tres filas","Solo T01"],0,"El primer next consumió T01. Una muestra debe procesarse también."],
 [4,'def filas():\n    yield "A"\n    yield "B"\nit = filas()\nprint(next(it), next(it))',"¿Qué imprime?",["A A","A y luego un error","A B"],2,"El segundo next reanuda el mismo generador después de la primera entrega."],
 [6,'envio = [("T07","2.5"), (" t07 ","0"), ("T07","4")]',"Las demás celdas son válidas. ¿Qué registro conserva el ID?",["El primero","El segundo","El tercero"],1,"El decimal falla, el cero es válido y la última fila repite un código ya aceptado."],
 [8,'entradas = [1,2,3]\naceptadas = [1,1]\nrechazadas = [3]',"¿Qué detecta el control por procedencia?",["Se repite el 1 y falta el 2","Todo coincide porque suman tres","El registro 3 fue aceptado"],0,"Las cuentas coinciden, pero cada origen debe aparecer exactamente una vez."]
];
const terminos=[
 ["Lote","Grupo de registros revisados juntos bajo las mismas reglas."],
 ["Iterable","Objeto del que puedes obtener un iterador. Por ejemplo, la lista devuelta por el lector."],
 ["Iterador","Recorrido con una posición que avanza al pedir cada elemento."],
 ["Generador","Iterador producido aquí por una función con yield. Se reanuda cuando le pides otro resultado."],
 ["StopIteration","Señal de que no quedan elementos. Un for la maneja de forma automática."],
 ["Conjunto","Colección sin elementos repetidos. Aquí guarda los ID aceptados en un recorrido."],
 ["Rechazo","Registro que queda fuera del catálogo con sus celdas originales, ubicación y motivos."],
 ["Conciliación","Comprobación de que todas las entradas aparecen una sola vez entre los destinos."]
];

function contenido(g,k){
  if(g===0){
    if(!k)return mapa(temasLotes,enlace,"La unidad 02 dejó seis talleres limpios en cuanto a formato. T05 tiene −2 cupos y T06 sigue sin nombre. ¿Cómo entregas un catálogo confiable sin perder la explicación de esas dos filas?",visor);
    if(k===9)return simulador();
    if(k===10)return bloque("teoria","Referencia","Glosario",listaDefiniciones(terminos.map(([termino,texto])=>({termino,texto}))));
    return clase(k,temasLotes,"Data Explorer");
  }
  if(g===1){
    if(!k)return inicio();
    if(k<=4)return reto(k);
    if(k===13)return practica(1,[extra],"extra03","procesamiento-03");
    return practica(k-4,temasLotes,"03","procesamiento-03");
  }
  if(!k)return [prediccion("dp03-inicio",{pregunta:"Llegan seis filas. Una tiene dos problemas y otra uno. Las cuatro restantes son válidas. ¿Cuántos rechazos registra el informe?",opciones:["Uno por cada tipo de error","Tres, uno por motivo","Dos, uno por fila afectada"],correcta:2,explicacion:"Se conservan tres motivos repartidos entre dos registros rechazados."},{etiqueta:"Diagnóstico"}),
    el("div",{class:"u-tools"},el("a",{class:"chip-python",href:raiz+"repaso/1"},"Empezar por tema →"),el("a",{href:raiz+"repaso/10"},"Ir a la evaluación →"))];
  if(k===9)return [p("Anticipa cada salida antes de abrir la explicación."),[3,4,6].map(n=>bloque("ejemplo","Predicciones",temasLotes[n-1].titulo,temasLotes[n-1].cambios.map(([t,c,s,d])=>[p(t),bloqueCodigo(c.split("\n")),abrir("Verificar",terminal(s),p(d))])))];
  if(k===10)return [evaluacion(examen,temasLotes,enlace,"dp03-final-"),
    preguntaAbierta("dp03-cierre",{pregunta:"Ana invirtió el reenvío. Ahora T03 tiene doce cupos aunque se aceptaron los mismos dos talleres. ¿Cómo reconstruyes lo ocurrido?",puntos:["Compara los registros 1 y 3 de reenvio.csv y los cupos originales de ambos.","Los dos códigos se normalizan como T03. El primer registro válido conserva el lugar y el otro queda rechazado por duplicado.","El balance comprueba cantidades. Para saber qué cupo es el vigente hay que confirmar la prioridad con el proveedor."]}),
    el("a",{href:conectar+"/4"},"Revisar la misión →")];
  return repaso(k,temasLotes,"DP03",enlace);
}
export const unidadLotes={
  curso:"python-data-processing",titulo:"Validar por lotes",proyecto:"Data Explorer",archivo:"lotes.py",
  visor,lecciones:temasLotes,contenido,retos:pasos.slice(0,3).map(x=>x.nombre),
  mision:"Misión final · "+pasos[3].nombre,claves:["3.1","3.2","3.3"],conectar,
  siguiente:"#/procesamiento/04/teoria",tituloSiguiente:"Unidad 04 · Preparar documentos"
};
