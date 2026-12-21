import { el, poner, rico } from "../dom.js";
import { bloqueCodigo, comando } from "../codigo.js";
import { bloque, listaDefiniciones, prediccion, preguntaAbierta } from "../piezas.js";
import { panelConexion } from "../puente.js";
import { clase, mapa, practica, repaso, evaluacion } from "./estudio.js";
import { temasEntregaDatos, extra } from "../entrega-datos.js";
import { decisiones } from "./unidad-lotes.js";
import { simular } from "./unidad-consultas.js";
import { verDocumento } from "./unidad-documentos.js";

const raiz = "#/procesamiento/06/";
const enlace = n => raiz+"teoria/"+n;
const conectar = raiz+"practica";
const p = texto => el("p", null, rico(texto));
const abrir = (nombre,...hijos) => el("details",{class:"revelar"},el("summary",null,nombre),hijos);
const terminal = texto => el("pre",{class:"u-terminal",tabindex:0},texto);
const visor="Simulador de auditoría";
const balance="6 recibidas = 4 aceptadas + 2 rechazadas\ntalleres.csv · registro 5 · Negativo en cupos\ntalleres.csv · registro 6 · Falta nombre";
const informe=balance+"\n5 tareas · 4 talleres · 4 políticas\nCon cupo · T01, T02\nCon 500 MXN · T01";
const guardado="datos/entrega · agenda.json · catalogo.json · documentos.json · auditoria.json";

export const soluciones=[
`def conciliar(lote):
    n = lote["recibidas"]
    buenas = lote["aceptadas"]
    malas = lote["rechazadas"]
    exigir(n == len(buenas) + len(malas), "El balance de filas no cierra.")
    registros = sorted(f["registro"] for f in buenas + malas)
    exigir(registros == list(range(1, n + 1)), "Faltan o se repiten registros.")
    rechazos = []
    for fila in malas:
        exigir(fila["motivos"], "Explica cada rechazo.")
        rechazos.append({"archivo": fila["archivo"], "registro": fila["registro"],
                         "motivos": fila["motivos"]})
    return {"recibidas": n, "aceptadas": len(buenas),
            "rechazadas": len(malas), "rechazos": rechazos}`,
`def preparar(lote, documentos):
    informe = conciliar(lote)
    catalogo = []
    ids = []
    for ficha in lote["aceptadas"]:
        datos = {campo: ficha["datos"][campo] for campo in CAMPOS}
        ids.append(datos["id"])
        catalogo.append({"archivo": ficha["archivo"], "registro": ficha["registro"],
                         "datos": datos})
    exigir(len(ids) == len(set(ids)), "Taller repetido.")
    por_id = {d["taller_id"]: d for d in documentos}
    exigir(len(por_id) == len(documentos), "Política duplicada para un taller.")
    exigir(set(por_id) == set(ids), "Falta o sobra una política.")
    return {"catalogo": catalogo, "documentos": [por_id[i] for i in ids],
            "auditoria": informe}`,
`def exportar(destino, tareas, paquete):
    textos = {nombre: codificar(paquete[nombre]) for nombre in SALIDAS}
    talleres = [f["datos"] for f in paquete["catalogo"]]
    guardar_agenda(destino / "agenda.json", tareas, talleres)
    for nombre, contenido in textos.items():
        reemplazar(destino / f"{nombre}.json", contenido)`,
`def auditar(destino, tareas, paquete):
    agenda = recuperar(destino / "agenda.json")
    talleres = [f["datos"] for f in paquete["catalogo"]]
    comprobar_igual(agenda, {"tareas": tareas, "talleres": talleres}, "agenda")
    leido = {}
    for nombre in SALIDAS:
        leido[nombre] = abrir_json(destino / f"{nombre}.json")
        comprobar_igual(leido[nombre], paquete[nombre], nombre)
    return consultar_catalogo(leido["catalogo"], leido["documentos"],
                              "virtual", "inicial", 2, 500)`
];

export const pasos=[
 {nombre:"El balance de las seis filas",funcion:"conciliar(lote)",tema:2,
  caso:"El proveedor envió un CSV. Necesitas explicar el destino de cada registro, incluso si una fila acumula varios errores.",
  tareas:["Recibe el informe de validar_lote. Usa `exigir` para lanzar ValueError con mensaje si `recibidas` difiere de la suma de las longitudes de `aceptadas` y `rechazadas`.",
    "Este lote proviene de un único archivo. Reúne los números de registro de ambas listas. Comprueba que aparezcan del 1 al total exactamente una vez, en cualquier orden. El lote vacío es válido.",
    "Para cada rechazada exige al menos un motivo. Conserva solo `archivo`, `registro` y la lista completa de `motivos`, en el orden recibido.",
    "Devuelve un diccionario con los tres conteos enteros `recibidas`, `aceptadas` y `rechazadas` y la lista `rechazos`. Trabaja sin cambiar el informe de entrada."],
  pruebas:[["python exportar.py balance",balance]],
  pista:"Compara los registros ordenados con list(range(1, n + 1)). Una fila con dos motivos sigue contando como una sola rechazada."},
 {nombre:"Un paquete para dos lectores",funcion:"preparar(lote, documentos)",tema:4,
  caso:"Otra aplicación necesita cotizar talleres. Quien busca instrucciones necesita el texto y la versión de cada política. Prepara dos colecciones vinculadas.",
  tareas:["Reutiliza conciliar. Crea una ficha nueva por aceptada con `archivo`, `registro` y `datos`. Dentro de datos copia solo las seis claves de `CAMPOS` con sus tipos. Deja la fila original y las notas en las fuentes.",
    "Exige ID únicos en el catálogo y una política completa por taller. Un taller repetido, un vínculo duplicado, ausente o ajeno debe lanzar ValueError. Compara por `taller_id` incluso si la lista de documentos llega invertida.",
    "Devuelve un diccionario con `catalogo` en el orden de las aceptadas, `documentos` en ese mismo orden y `auditoria` con el resultado de conciliar. Conserva las listas recibidas."],
  pruebas:[["python exportar.py preparar","Catálogo · T01, T02, T03, T04\nPolíticas · POL-P v03, POL-A v01, POL-D v02, POL-W v01"]],
  pista:"Al construir un índice por taller_id, una repetición puede quedar oculta. Compara su tamaño con la lista original y sus claves con los ID del catálogo."},
 {nombre:"Guardar y repetir",funcion:"exportar(destino, tareas, paquete)",tema:6,
  caso:"Cierra la sesión dejando cuatro archivos en datos/entrega. Otra ejecución con el mismo lote debe conservar la misma información.",
  tareas:["El destino es un Path. Antes de escribir, usa `codificar` para convertir las tres colecciones de `SALIDAS` en textos JSON. Prepara también la lista de diccionarios interiores `datos` de los talleres.",
    "Usa `guardar_agenda(destino / \"agenda.json\", tareas, talleres)` de Knowledge Vault. Esta operación valida los vínculos y crea la carpeta. Si falla, detén la exportación.",
    "Guarda cada texto con `reemplazar` en `destino / f\"{nombre}.json\"`. Conserva los nombres catalogo, documentos y auditoria. Cada ejecución reemplaza archivos completos. Deja las fuentes intactas.",
    "Ejecuta el guardado dos veces. Abre catalogo.json y comprueba que T03 sigue teniendo 8 cupos y una sola ficha. Una interrupción entre archivos se detectará al auditar."],
  pruebas:[["python exportar.py guardar\npython exportar.py guardar",guardado+"\n"+guardado]],
  pista:"La carpeta que recibe la función también puede ser temporal. Construye cada ruta a partir de destino. Knowledge Vault protege un archivo por reemplazo."},
 {nombre:"Data Explorer",funcion:"auditar(destino, tareas, paquete)",tema:8,
  caso:"Una compañera recibe los datos. Debe poder verificar su contenido y reproducir la consulta de Ana sin abrir tu sesión.",
  tareas:["El programa reconstruye el paquete esperado desde las fuentes. Reabre `agenda.json` con `recuperar`. Usa `comprobar_igual(actual, esperado, \"agenda\")` para comparar con el diccionario de tareas y talleres normalizados del reto anterior.",
    "Recorre `SALIDAS`. Lee cada archivo con `abrir_json`, conserva lo leído y compáralo con `paquete[nombre]` mediante `comprobar_igual`. Si hay diferencias, detente con ValueError. La auditoría solo lee.",
    "Devuelve el resultado completo de `consultar_catalogo` usando el catálogo y los documentos reabiertos. Pide modalidad virtual, nivel inicial, dos personas y 500 MXN para el grupo.",
    "Ejecuta la auditoría después del guardado. Completa el ensayo de `prueba_entrega.py` en la carpeta temporal. Modifica un precio y explica por qué el conteo de filas sigue cerrando mientras la auditoría falla."],
  pruebas:[["python exportar.py auditar",informe]],
  pista:"Un JSON puede abrirse y tener un precio desactualizado. Compara los contenidos completos y usa lo recuperado para cotizar. Si falta una salida, vuelve al reto 6.3."}
];
export function ensayar(escenario="original"){
  const filas=[...decisiones("catalogo")],aceptadas=filas.filter(f=>f.aceptada);
  const rechazos=filas.filter(f=>!f.aceptada).map(f=>({archivo:"talleres.csv",registro:f.registro,motivos:f.motivos}));
  const docs=aceptadas.map(f=>verDocumento(f.codigo).documento);
  const resultado=simular("virtual","inicial",2,500);
  const ids=resultado.opciones.map(o=>o.cotizacion.id);
  const precio=resultado.opciones[0].cotizacion.precio_mxn;
  const copias=escenario==="repetir"?2:1;
  let guardadas=[];
  for(let i=0;i<copias;i++)guardadas=aceptadas.map(f=>f.codigo);
  if(escenario==="perder")rechazos.pop();
  const actual=escenario==="precio"?precio+1:precio;
  const cuadra=guardadas.length+rechazos.length===filas.length;
  const coincide=actual===precio;
  return {recibidas:filas.length,guardadas,rechazos,docs,ids,precio,actual,copias,cuadra,coincide,
    recomendadas:resultado.recomendadas,apta:cuadra&&coincide};
}

function simulador(){
  let escenario="original";
  const controles=[["original","Lote original"],["repetir","Repetir lote"],["perder","Quitar rechazo"],["precio","Cambiar precio"]];
  const botones=controles.map(([id,nombre])=>el("button",{type:"button",onclick:()=>{escenario=id;pintar();}},nombre));
  const conteo=el("div",{class:"dp-conteo"});
  const estado=el("div",{class:"dp-cita",role:"status","aria-atomic":"true"});
  const linea=el("ol",{class:"dp-auditoria","aria-label":"Comprobaciones de la entrega"});
  const archivos=el("div");
  function pintar(){
    botones.forEach((b,i)=>b.setAttribute("aria-pressed",String(escenario===controles[i][0])));
    const r=ensayar(escenario);
    const {recibidas,guardadas,rechazos,docs,ids,precio,actual,copias,cuadra,coincide,apta,recomendadas}=r;
    poner(conteo,[[recibidas,"Recibidas"],[guardadas.length,"Aceptadas"],[rechazos.length,"Rechazadas"]].map(([n,t])=>
      el("div",null,el("strong",null,n),el("small",null,t))));
    estado.classList.toggle("dp-sin-fuente",!apta);
    poner(estado,el("small",null,"Auditoría · "+(copias===2?"Segundo guardado":"Primer guardado")),
      el("strong",null,apta?"Entrega verificada":!cuadra?"Falta explicar una fila":"El balance cierra, pero cambió T01"),
      el("span",null,!cuadra?"El registro 6 quedó sin decisión. Recupera el motivo «Falta nombre» antes de entregar.":
        !coincide?"La fuente indica "+precio+" MXN y la copia guarda "+actual+" MXN. La auditoría se detiene antes de recomendar.":
        copias===2?"Volviste a guardar cuatro talleres en el mismo destino. Cada ID sigue apareciendo una sola vez.":
        "Las cuatro salidas coinciden con las fuentes. Prueba quitar un rechazo o cambiar un precio."));
    const paso=(ok,titulo,detalle)=>el("li",{"data-estado":ok===null?"espera":ok?"ok":"error"},
      el("span",{"aria-hidden":"true"},ok===null?"–":ok?"✓":"!"),
      el("div",null,el("strong",null,titulo),el("small",null,detalle)));
    poner(linea,
      paso(cuadra,"Conciliar el lote",recibidas+(cuadra?" = ":" ≠ ")+guardadas.length+" + "+rechazos.length+" · "+(cuadra?"Cada fila tiene un destino.":"Revisa auditoria.json.")),
      paso(!cuadra?null:coincide,"Comparar los archivos",!cuadra?"Pendiente de conciliación.":!coincide?
        "catalogo.json · T01 · "+actual+" × 2 = "+actual*2+" MXN en lugar de "+precio*2+" MXN.":
        "5 tareas · "+guardadas.length+" talleres · "+docs.length+" políticas · #81 conserva T03."),
      paso(apta?true:null,"Repetir la consulta de Ana",apta?"Con cupo · "+ids.join(", ")+"   /   Con 500 MXN · "+recomendadas.join(", "):"En espera hasta verificar la entrega."));
    poner(archivos,abrir("Inspeccionar las cuatro salidas",
      el("div",{class:"dp-archivos"},[
        ["agenda.json","#81 → T03 · #72 sin taller"],
        ["catalogo.json",guardadas.join(" · ")+"\nT01 · "+actual+" MXN por persona"],
        ["documentos.json",docs.map(d=>d.taller_id+" · "+d.id+" v"+d.version+" · "+d.fuente.seccion).join("\n")],
        ["auditoria.json",rechazos.map(f=>f.archivo+" · "+f.registro+" · "+f.motivos.join(" / ")).join("\n")]
      ].map(([nombre,texto])=>el("div",null,el("strong",null,nombre),el("span",null,texto))))));
  }
  pintar();
  return bloque("ejemplo","Data Explorer","¿Entregarías esta copia?",
    p("Compara cuatro escenarios sobre el mismo lote. Antes de cambiar el precio de Python, predice si el recuento de filas detectará el cambio. Cada ensayo usa una copia independiente en el navegador."),
    el("div",{class:"u-tools dp-ensayos",role:"group","aria-label":"Escenarios de auditoría"},botones),
    el("div",{class:"dp-balance"},conteo,estado,linea,archivos),
    el("a",{href:conectar},"Preparar mi entrega en Python →"));
}

function inicio(){
  return [
    bloque("aplicacion","01 · Proyecto 04","Recupera las cinco unidades",
      p("Usa Python 3.11 o posterior. Extrae el ZIP en una carpeta nueva y abre `procesamiento-06` en tu editor. Este es el proyecto de partida. Al final generarás tu propio ZIP para entregar."),
      el("a",{class:"chip-python",href:"/procesamiento-06.zip",download:"procesamiento-06.zip"},"Descargar proyecto de la unidad 06 ↓"),
      abrir("Continuar con mi entrega de la unidad 05",p("Copia `fuentes.py`, `normalizacion.py`, `lotes.py`, `documentos.py` y `consultas.py` de tu carpeta centro anterior a la nueva. Conserva los demás archivos del ZIP y deja `.curso` en la carpeta anterior."),
        el("a",{href:"#/procesamiento/05/practica/4"},"Revisar la consulta de Ana →")),
      abrir("Usar la referencia incluida",p("El ZIP contiene las cinco unidades resueltas y la base de Knowledge Vault. Abre `centro/entrega.py` para localizar las cuatro funciones que vas a escribir. Usa los datos de muestra incluidos."))),
    bloque("ejemplo","02 · Terminal 1","Comprueba las entregas anteriores",
      p("Detén el servidor anterior con Ctrl+C y abre una terminal junto a comprobar.py. Solo necesitas la biblioteca estándar."),
      [1,2,3,4,5].map(n=>comando("python comprobar.py "+n)),
      terminal([1,2,3,4,5].map(n=>"✓ "+n+" · Superado").join("\n")),
      comando("python consultar.py consulta virtual inicial 2 500"),
      p("Antes de exportar deben aparecer T01 y T02 con cupo y T01 como recomendación. Vas a repetir la misma consulta con los archivos guardados.")),
    ...panelConexion(6,"procesamiento")
  ];
}

function cierre(){
  return bloque("aplicacion","Entrega final · Python Data Processing","Pasa Data Explorer a otra persona",
    p("Una vez superado el comprobador, genera el ZIP desde tu proyecto. El comprobador trabajó en una carpeta temporal. Si falta una salida en tu carpeta, repite el guardado del reto 6.3."),
    comando("python exportar.py entregar"),terminal("Entrega verificada · data-explorer.zip"),
    p("El ZIP se crea junto a comprobar.py. Si el nombre ya existe, se añade un número. Incluye el código, las muestras, las cuatro salidas verificadas y `ENTREGA.md`. Revisa que uses solo las muestras del curso antes de compartirlo."),
    abrir("Verificar la entrega desde cero",
      p("Extrae el ZIP en otra carpeta y abre una terminal dentro de `data-explorer`. Empieza por auditar. Así compruebas los archivos recibidos antes de reemplazarlos."),
      comando("python exportar.py auditar"),terminal(informe),
      p("Vuelve a guardar, audita otra vez y compara los dos resultados. Justifica por qué los registros 5 y 6 quedaron fuera y por qué Agentes tiene plazas y supera los 500 MXN."),
      comando("python exportar.py guardar"),comando("python exportar.py auditar")),
    el("a",{class:"chip-python",href:raiz+"repaso"},"Ir al repaso final →"));
}

function reto(k){
  const paso=pasos[k-1], final=k===4, id=final?"6":"6."+k;
  const ayuda=abrir("Comparar con una solución",bloqueCodigo(soluciones[k-1].split("\n")),
    p("Cierra el ejemplo y prueba con un cambio en una copia temporal. Explica qué se mantiene al cambiar la entrada."));
  ayuda.dataset.solucion=""; ayuda.hidden=true;
  return [
    bloque("turno",final?"Entrega final · Data Explorer":"Reto "+id+" · centro/entrega.py",paso.funcion,
      p(paso.caso),p("Edita únicamente el cuerpo marcado TODO 6."+k+" y conserva los marcadores."),
      el("ol",{class:"arranque-pasos"},paso.tareas.map(t=>el("li",null,rico(t)))),
      abrir("Tu código guardado · centro/entrega.py",el("div",{id:"pf-archivo","data-archivo":"entrega","data-reto":"6."+k},"Conecta el proyecto para ver tu archivo."))),
    bloque("ejemplo","Terminal 2 · procesamiento-06","Ensayo en tu equipo",
      paso.pruebas.map(([cmd,salida])=>[cmd.split("\n").map(linea=>comando(linea)),terminal(salida)]),
      final?[p("La prueba personal se revisa por separado. Ejecuta el archivo y comprueba que termina sin errores. Comprueba que detecta el precio alterado y que puedes restaurar la copia."),comando("python prueba_entrega.py")]:null),
    bloque("aplicacion","Comprobador local","Guarda y comprueba",comando("python comprobar.py "+id),
      el("div",{"data-prueba":id,class:"v-res","aria-live":"polite"}),
      abrir("Pista",p(paso.pista),el("a",{href:enlace(paso.tema)},"Repasar el concepto →")),
      p("La solución se habilita después de tu primer intento. Cada comprobación vuelve a ejecutar los pasos anteriores en una copia temporal."),ayuda,
      final?null:el("a",{href:conectar},"Ver conexión y descarga →")),
    final?cierre():null
  ];
}
const examen=[
 [2,'recibidas=4\naceptadas=[1,2,3]\nrechazadas=[3]',"La suma da cuatro. ¿Qué muestra una auditoría por registro?",["Los cuatro registros son distintos","El 3 aparece dos veces y falta el 4","Basta restar una aceptada"],1,"La suma no permite descubrir por sí sola qué número se repitió."],
 [4,'ids=["T01","T02"]\npoliticas=[("T02","POL-A"),("T01","POL-P")]',"¿Cómo respetas el orden y la identidad de las políticas?",["Buscar cada una por taller_id en el orden del catálogo","Emparejar por posición","Ordenar por versión"],0,"La edición pertenece a un taller. La posición en el índice puede variar."],
 [6,'antes=["T01","T02"]\nlote=["T01","T02"]',"El lote es una foto completa del catálogo. ¿Qué resultado esperas al guardarlo otra vez?",["Cuatro registros","Un catálogo vacío","Dos registros, uno por ID"],2,"Al reemplazar la foto completa con la misma información se conserva el resultado."],
 [7,'fuente={"cupos":1}\ncopia={"cupos":True}\nprint(fuente==copia)',"¿Por qué comparar también la representación JSON?",["Python ya distingue ambos valores al comparar","El JSON distingue el número 1 del booleano true","Porque el orden de claves debe cambiar"],1,"En Python True puede comparar igual a 1. Los tipos del contrato importan incluso cuando las cantidades parecen iguales."],
 [8,'archivos=["agenda.json","catalogo.json","documentos.json","auditoria.json"]',"¿Qué haces primero al recibir una entrega ya exportada?",["Auditar los archivos existentes contra las fuentes incluidas","Regenerarlos para asegurar el balance","Comprobar solo que existan los cuatro nombres"],0,"Volver a escribirlos podría borrar el problema que intentabas detectar."]
];
const terminos=[
 ["Conciliación","Comprobación de que cada registro recibido termina una sola vez en un destino conocido."],
 ["Procedencia","Archivo y posición que permiten regresar a la evidencia de una decisión."],
 ["Proyección","Selección de los campos que se entregan a quien consumirá los datos."],
 ["Contrato","Acuerdo sobre las claves, tipos, relaciones y comportamiento que espera otra aplicación."],
 ["Serialización","Conversión de una estructura en memoria a un texto que se puede guardar."],
 ["Idempotencia","Propiedad de una operación que deja el mismo resultado al repetirla con los mismos datos."],
 ["Auditoría","Lectura y comparación de los resultados con lo esperado a partir de las fuentes."],
 ["Reproducibilidad","Posibilidad de repetir el procedimiento en otro entorno y comprobar los mismos resultados."]
];

function contenido(g,k){
  if(g===0){
    if(!k)return mapa(temasEntregaDatos,enlace,"Llegaron seis filas. Cuatro talleres entran en la agenda y dos quedan fuera. Prepara una entrega que otra persona pueda abrir, auditar y volver a consultar sin depender de tu sesión.",visor);
    if(k===9)return simulador();
    if(k===10)return bloque("teoria","Referencia","Glosario",listaDefiniciones(terminos.map(([termino,texto])=>({termino,texto}))));
    return clase(k,temasEntregaDatos,"Data Explorer");
  }
  if(g===1){
    if(!k)return inicio();
    if(k<=4)return reto(k);
    if(k===13)return practica(1,[extra],"extra06","procesamiento-06");
    return practica(k-4,temasEntregaDatos,"06","procesamiento-06");
  }
  if(!k)return [prediccion("dp06-inicio",{pregunta:"El catálogo tiene cuatro talleres y la auditoría indica dos rechazos. ¿Qué cambio podría pasar inadvertido al mirar solo las cantidades?",opciones:["Eliminar una fila aceptada","Añadir una fila rechazada","Cambiar el precio de T01"],correcta:2,explicacion:"Una fila puede conservar su posición y cambiar de contenido. Reabre los archivos y compara lo que contienen."},{etiqueta:"Diagnóstico"}),
    el("div",{class:"u-tools"},el("a",{class:"chip-python",href:raiz+"repaso/1"},"Empezar por tema →"),el("a",{href:raiz+"repaso/10"},"Ir a la evaluación →"))];
  if(k===9)return [p("Anticipa cada salida antes de abrir la explicación."),[2,5,7].map(n=>bloque("ejemplo","Predicciones",temasEntregaDatos[n-1].titulo,temasEntregaDatos[n-1].cambios.map(([t,c,s,d])=>[p(t),bloqueCodigo(c.split("\n")),abrir("Verificar",terminal(s),p(d))])))];
  if(k===10)return [evaluacion(examen,temasEntregaDatos,enlace,"dp06-final-"),
    preguntaAbierta("dp06-cierre",{pregunta:"Otra persona recibe tu ZIP. ¿Qué pruebas le pedirías para comprobar que el lote sigue completo, que la consulta es correcta y que volver a guardar es seguro?",puntos:["Conciliar seis registros con cuatro aceptados y dos rechazos. El registro 5 tiene cupos negativos y al 6 le falta el nombre.","Verificar las cuatro salidas antes de escribir y repetir la consulta. T01 y T02 tienen plazas y solo T01 entra en los 500 MXN.","Guardar otra vez y comprobar los mismos ID, versiones, vínculos, motivos e importes, sin duplicados."]}),
    bloque("aplicacion","Cierre de Python Data Processing","Tu catálogo ya se puede consultar desde otra aplicación",
      p("Conserva `data-explorer.zip`. El próximo curso podrá usar tus funciones de búsqueda y cotización desde un cliente. Los documentos conservan sus fuentes para futuras consultas de texto."),
      el("div",{class:"u-tools"},el("a",{class:"chip-python",href:conectar+"/4"},"Revisar mi entrega →"),el("a",{href:"#/cursos/python-data-processing"},"Ver las seis unidades →"),el("a",{href:"#/"},"Volver al mapa de formación →")))];
  return repaso(k,temasEntregaDatos,"DP06",enlace);
}
export const unidadEntregaDatos={
  curso:"python-data-processing",titulo:"Exportar y auditar",proyecto:"Data Explorer",archivo:"entrega.py",
  visor,lecciones:temasEntregaDatos,contenido,retos:pasos.slice(0,3).map(x=>x.nombre),
  mision:"Entrega final · "+pasos[3].nombre,claves:["6.1","6.2","6.3"],conectar
};
