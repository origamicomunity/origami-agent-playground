import { el, poner, rico } from "../dom.js";
import { bloqueCodigo, comando } from "../codigo.js";
import { bloque, listaDefiniciones, prediccion, preguntaAbierta } from "../piezas.js";
import { panelConexion } from "../puente.js";
import { clase, mapa, practica, repaso, evaluacion } from "./estudio.js";
import { temasConsultas, extra } from "../consultas.js";
import { verDocumento } from "./unidad-documentos.js";

const raiz = "#/procesamiento/05/";
const enlace = n => raiz+"teoria/"+n;
const conectar = raiz+"practica";
const p = texto => el("p", null, rico(texto));
const abrir = (nombre,...hijos) => el("details",{class:"revelar"},el("summary",null,nombre),hijos);
const terminal = texto => el("pre",{class:"u-terminal",tabindex:0},texto);
const visor = "Simulador de consultas";
// Copia de las cuatro fichas aceptadas. El visor usa las políticas de la unidad 04.
const talleres=[
  {id:"T01",nombre:"Python",modalidad:"virtual",nivel:"inicial",precio_mxn:180,cupos:5},
  {id:"T02",nombre:"Agentes",modalidad:"virtual",nivel:"inicial",precio_mxn:300,cupos:6},
  {id:"T03",nombre:"Datos",modalidad:"presencial",nivel:"inicial",precio_mxn:100,cupos:8},
  {id:"T04",nombre:"Web",modalidad:"virtual",nivel:"inicial",precio_mxn:100,cupos:1}
];

export function simular(modalidad,nivel,personas,presupuesto){
  if(!Number.isSafeInteger(personas)||personas<1)
    return {error:"Indica cuántas personas asistirán. Usa un número entero mayor que cero."};
  if(!Number.isSafeInteger(presupuesto)||presupuesto<0)
    return {error:"Indica el presupuesto del grupo en pesos enteros desde 0."};
  const opciones=[],recomendadas=[],excluidas=[];
  for(const t of talleres){
    const razones=[];
    if(t.modalidad!==modalidad)razones.push("modalidad "+t.modalidad);
    if(t.nivel!==nivel)razones.push("nivel "+t.nivel);
    if(t.cupos<personas)razones.push(t.cupos+" "+(t.cupos===1?"plaza":"plazas")+" para "+personas);
    if(razones.length){
      excluidas.push(t.id+" · "+t.nombre+" · "+razones.join(", "));
      continue;
    }
    const {id,precio_mxn}=t,total_mxn=precio_mxn*personas,en_presupuesto=total_mxn<=presupuesto;
    const cotizacion={id,personas,precio_mxn,total_mxn,disponible:true,en_presupuesto};
    opciones.push({cotizacion,politica:verDocumento(id).documento});
    if(en_presupuesto)recomendadas.push(id);
  }
  return {opciones,recomendadas,excluidas};
}

function simulador(){
  const seleccionar=valores=>el("select",{onchange:pintar},valores.map(v=>el("option",{value:v},v[0].toUpperCase()+v.slice(1))));
  const cantidad=(valor,min)=>el("input",{type:"number",inputmode:"numeric",min,step:1,value:valor,oninput:pintar});
  const modo=seleccionar(["virtual","presencial"]),nivel=seleccionar(["inicial","avanzado"]);
  const personas=cantidad(2,1),dinero=cantidad(500,0);
  const resumen=el("div",{class:"dp-cita",role:"status","aria-atomic":"true"});
  const resultado=el("div",{class:"dp-consulta"});
  const casos=[["Caso de Ana",2,500],["Límite exacto",2,600],["Una persona",1,500],["Sin cupo",7,500]];
  const botones=casos.map(([etiqueta,n,mxn])=>el("button",{type:"button",onclick:()=>{
    modo.value="virtual";nivel.value="inicial";personas.value=n;dinero.value=mxn;pintar();
  }},etiqueta));
  function pintar(){
    const n=personas.valueAsNumber,mxn=dinero.valueAsNumber;
    const {opciones,recomendadas,excluidas,error}=simular(modo.value,nivel.value,n,mxn);
    botones.forEach((b,i)=>b.setAttribute("aria-pressed",String(modo.value==="virtual"&&nivel.value==="inicial"&&n===casos[i][1]&&mxn===casos[i][2])));
    resumen.classList.toggle("dp-sin-fuente",Boolean(error));
    if(error){
      poner(resumen,el("strong",null,"Revisa el pedido"),el("span",null,error));
      poner(resultado);
      return;
    }
    const ids=opciones.map(o=>o.cotizacion.id);
    poner(resumen,el("small",null,"01 · Con cupo para el grupo · "+(ids.join(", ")||"Ningún taller")),
      el("strong",null,"02 · Dentro del presupuesto · "+(recomendadas.join(", ")||"Ninguno")),
      !ids.length?el("span",null,nivel.value==="avanzado"?"Los cuatro talleres actuales son de nivel inicial.":"Prueba con un grupo más pequeño. Aumentar el presupuesto deja los cupos igual."):
      !recomendadas.length?el("span",null,"Hay plazas. El importe de cada alternativa supera el límite del grupo."):null);
    poner(resultado,opciones.map(({cotizacion:c,politica:d})=>{
      const t=talleres.find(f=>f.id===c.id),saldo=mxn-c.total_mxn;
      const balance=saldo===0?"Presupuesto exacto":(saldo>0?"Sobran ":"Faltan ")+Math.abs(saldo)+" MXN";
      return el("div",{class:"dp-tarifa"+(c.en_presupuesto?" dp-dentro":"")},
        el("div",null,el("strong",null,t.id+" · "+t.nombre),el("span",null,t.cupos+" "+(t.cupos===1?"plaza":"plazas")+" · "+d.id+" v"+d.version)),
        el("div",null,el("strong",null,c.precio_mxn+" × "+n+" = "+c.total_mxn+" MXN"),el("span",null,balance)));
    }),
    excluidas.length?el("div",{class:"dp-excluidas"},el("strong",null,"Fuera de la búsqueda"),excluidas.map(t=>el("span",null,t))):null,
    opciones.length?abrir("Consultar las políticas de estas opciones",opciones.map(({politica:d})=>[
      el("strong",null,d.taller_id+" · "+d.id+" v"+d.version+" · "+d.fuente.seccion),p(d.texto),
      el("small",null,d.fuente.archivo+" · línea "+d.fuente.linea)])):null,
    abrir("Repetir en la terminal al completar la misión",comando("python consultar.py consulta "+[modo.value,nivel.value,n,mxn].join(" "))));
  }
  pintar();
  return bloque("ejemplo","Data Explorer","¿En qué talleres cabe el grupo?",
    p("Ana y su acompañante tienen 500 MXN entre los dos. Prueba el límite de 600 y observa qué lista cambia. Este simulador usa una copia del catálogo y deja tu proyecto intacto."),
    el("div",{class:"u-tools dp-ensayos",role:"group","aria-label":"Escenarios de consulta"},botones),
    el("div",{class:"dp-pedido"},[["Modalidad",modo],["Nivel",nivel],["Personas",personas],["Presupuesto total (MXN)",dinero]].map(([t,control])=>el("label",null,t,control))),
    resumen,resultado,el("a",{href:conectar},"Construir la consulta en Python →"));
}

function inicio(){
  return [
    bloque("aplicacion","01 · Proyecto 04","Retoma el catálogo y sus políticas",
      p("Usa Python 3.11 o posterior. Extrae el ZIP en una carpeta nueva y abre `procesamiento-05`. Guarda tu entrega de la unidad 04 en su propia carpeta."),
      el("a",{class:"chip-python",href:"/procesamiento-05.zip",download:"procesamiento-05.zip"},"Descargar proyecto de la unidad 05 ↓"),
      abrir("Continuar con mi entrega de la unidad 04",p("Copia `fuentes.py`, `normalizacion.py`, `lotes.py` y `documentos.py` de tu carpeta centro anterior a la nueva. Conserva el resto del ZIP. Deja `.curso` en la carpeta anterior."),
        el("a",{href:"#/procesamiento/04/practica/4"},"Revisar la entrega anterior →")),
      abrir("Usar la referencia incluida",p("El ZIP trae los cuatro módulos anteriores resueltos. Revisa `cargar` en `centro/consultas.py`. Recibe la carpeta de fuentes y devuelve la lista de fichas aceptadas y sus documentos. El resto de ese archivo y tu prueba personal son tu trabajo."))),
    bloque("ejemplo","02 · Terminal 1","Verifica el punto de partida",
      p("Detén el servidor anterior con Ctrl+C. Abre una terminal junto a comprobar.py. Solo necesitas la biblioteca estándar."),
      [1,2,3,4].map(n=>comando("python comprobar.py "+n)),
      terminal("✓ 1 · Superado\n✓ 2 · Superado\n✓ 3 · Superado\n✓ 4 · Superado"),
      comando("python validar.py catalogo"),comando("python documentar.py coleccion"),
      p("Confirma que hay cuatro fichas aceptadas. Comprueba que T01 y T02 comparten la sección Acceso y conservan dos ediciones diferentes.")),
    ...panelConexion(5,"procesamiento")
  ];
}

export const soluciones=[
`def criterios(modalidad, nivel, personas):
    exigir(isinstance(modalidad, str) and isinstance(nivel, str), "Usa dos etiquetas de texto.")
    modo = texto(modalidad, etiqueta=True)
    grado = texto(nivel, etiqueta=True)
    exigir(modo and grado, "Completa modalidad y nivel.")
    exigir(type(personas) is int and personas > 0, "Indica un grupo entero positivo.")
    return modo, grado, personas`,
`def buscar(aceptadas, modalidad, nivel, personas):
    modo, grado, grupo = criterios(modalidad, nivel, personas)
    opciones = []
    for ficha in aceptadas:
        datos = ficha["datos"]
        if (datos["modalidad"] == modo and datos["nivel"] == grado
                and datos["cupos"] >= grupo):
            opciones.append(ficha)
    return opciones`,
`def cotizar(aceptadas, codigo, personas, presupuesto):
    exigir(isinstance(codigo, str), "Indica el código del taller.")
    exigir(type(personas) is int and personas > 0, "Revisa el tamaño del grupo.")
    exigir(type(presupuesto) is int and presupuesto >= 0, "Revisa el presupuesto.")
    codigo = codigo_taller(codigo)
    datos = unico(aceptadas, "id", codigo)["datos"]
    precio = datos["precio_mxn"]
    total = precio * personas
    return {
        "id": codigo, "personas": personas, "precio_mxn": precio, "total_mxn": total,
        "disponible": datos["cupos"] >= personas, "en_presupuesto": total <= presupuesto
    }`,
`def consultar_catalogo(aceptadas, documentos, modalidad, nivel, personas, presupuesto):
    exigir(type(presupuesto) is int and presupuesto >= 0, "Revisa el presupuesto.")
    opciones = []
    recomendadas = []
    for ficha in buscar(aceptadas, modalidad, nivel, personas):
        codigo = ficha["datos"]["id"]
        importe = cotizar(aceptadas, codigo, personas, presupuesto)
        vinculos = [d for d in documentos if d["taller_id"] == codigo]
        exigir(len(vinculos) == 1, f"Revisa la política de {codigo}.")
        opciones.append({"cotizacion": importe, "politica": vinculos[0]})
        if importe["en_presupuesto"]:
            recomendadas.append(codigo)
    return {"opciones": opciones, "recomendadas": recomendadas}`
];
export const pasos=[
 {nombre:"El pedido de Ana",funcion:"criterios(modalidad, nivel, personas)",tema:2,
  caso:"Ana escribió las etiquetas en mayúsculas. Prepara su pedido para que pueda compararse con las fichas de la unidad 03.",
  tareas:["Trabaja en `centro/consultas.py`. Usa `exigir` para lanzar ValueError con un mensaje si modalidad o nivel tienen un tipo distinto de str.",
    "Limpia las dos etiquetas con `texto` y `etiqueta=True`. Exige contenido después de la limpieza. Una etiqueta desconocida con contenido es válida.",
    "Comprueba que personas sea de tipo int exacto y mayor que cero. Rechaza también True, los decimales y las cadenas numéricas. La terminal ya convierte los argumentos.",
    "Devuelve la tupla `(modalidad, nivel, personas)` con las etiquetas normalizadas. Deja la impresión para consultar.py."],
  pruebas:[["python consultar.py criterios VIRTUAL Inicial 2","virtual · inicial · 2"]],
  pista:"Verifica los tipos antes de operar con cadenas. Recuerda qué diferencia hay entre isinstance y type cuando recibes un booleano."},
 {nombre:"Talleres con cupo",funcion:"buscar(aceptadas, modalidad, nivel, personas)",tema:4,
  caso:"Dos personas quieren asistir al mismo taller virtual de nivel inicial. Comprueba qué cambia al buscar para seis.",
  tareas:["Llama a criterios antes de recorrer las aceptadas. La entrada puede ser un iterador y también puede estar vacía.",
    "En cada ficha consulta `datos`. Exige que coincidan modalidad y nivel y que los cupos alcancen para todo el grupo. Incluye el límite exacto.",
    "Devuelve una lista de fichas completas en su orden original. Si ninguna cumple, devuelve `[]`. Conserva los cupos y deja el presupuesto para la cotización."],
  pruebas:[["python consultar.py buscar virtual inicial 2","Con cupo · T01, T02"],["python consultar.py buscar virtual inicial 6","Con cupo · T02"]],
  pista:"Usa append con la ficha exterior. Una comprensión sobre los datos interiores perdería el archivo y el registro."},
 {nombre:"Una cotización por ID",funcion:"cotizar(aceptadas, codigo, personas, presupuesto)",tema:7,
  caso:"Cotiza Agentes y Web para el mismo grupo. Cada uno falla por una razón distinta. Ana quiere saber qué necesitaría cambiar en cada caso.",
  tareas:["Exige un código de texto, personas de tipo int positivo y presupuesto de tipo int desde cero, en MXN para todo el grupo. Excluye booleanos. Usa ValueError para entradas inválidas.",
    "Normaliza con `codigo_taller`. Usa `unico(aceptadas, \"id\", codigo)` para exigir una ficha. Incluso un taller con cupo insuficiente se puede cotizar por ID.",
    "Devuelve un diccionario con `id` normalizado, `personas`, `precio_mxn` por persona y `total_mxn` para el grupo.",
    "Añade dos booleanos independientes. `disponible` compara las plazas con el grupo y `en_presupuesto` compara el total con el límite. Acepta ambas igualdades y conserva el catálogo."],
  pruebas:[["python consultar.py cotizar t02 2 500","T02 · 300 × 2 = 600 MXN · Con cupo · Supera el presupuesto"],
    ["python consultar.py cotizar T04 2 500","T04 · 100 × 2 = 200 MXN · Cupo insuficiente · Dentro del presupuesto"]],
  pista:"El precio normalizado ya es un entero. Multiplica por personas y asigna cada comparación a su propia clave."},
 {nombre:"Dos opciones para Ana",funcion:"consultar_catalogo(aceptadas, documentos, modalidad, nivel, personas, presupuesto)",tema:8,
  caso:"Entrega todas las alternativas con plazas, su importe y su política de inscripción. Señala cuáles puede pagar el grupo con 500 MXN. Luego vuelve al taller de la tarea 81.",
  tareas:["La función `cargar` ya preparó las dos listas. Valida el presupuesto igual que en 5.3, incluso si la búsqueda queda vacía. Usa buscar con las aceptadas y cotiza cada coincidencia por ID.",
    "Localiza en documentos una política por opción. Compara `taller_id` con el ID de la ficha. Si falta la política o se repite el vínculo, lanza ValueError. Dos políticas pueden compartir Acceso.",
    "Devuelve un diccionario con dos listas en el orden del catálogo. En `opciones` agrega por cada taller un diccionario con `cotizacion` y `politica` completas, incluso cuando exceda el límite. En `recomendadas` incluye solo los ID que el grupo puede pagar. Ambas listas pueden estar vacías.",
    "Ejecuta las dos consultas. En `prueba_consultas.py` sustituye el raise por tus comprobaciones con 599 y 600 MXN. Verifica las dos listas y la edición de T02. Explica por qué se mantienen sus cupos."],
  pruebas:[["python consultar.py consulta virtual inicial 2 500","T01 · 180 × 2 = 360 MXN · Con cupo · Dentro del presupuesto\n  POL-P v03 · Acceso\nT02 · 300 × 2 = 600 MXN · Con cupo · Supera el presupuesto\n  POL-A v01 · Acceso\nRecomendadas · T01"],
    ["python consultar.py consulta presencial inicial 2 200","T03 · 100 × 2 = 200 MXN · Con cupo · Dentro del presupuesto\n  POL-D v02 · Materiales\nRecomendadas · T03"]],
  pista:"Recorre las fichas que devuelve buscar. Para cada ID comprueba la cantidad de documentos vinculados antes de seleccionar uno. Las políticas ya tienen taller_id en el primer nivel."}
];

function reto(k){
  const paso=pasos[k-1], final=k===4, id=final?"5":"5."+k;
  const ayuda=abrir("Comparar con una solución",bloqueCodigo(soluciones[k-1].split("\n")),
    p("Cierra el ejemplo y prueba con otro grupo u otro presupuesto. Explica qué se mantiene al cambiar la entrada."));
  ayuda.dataset.solucion=""; ayuda.hidden=true;
  return [
    bloque("turno",final?"Misión final · Data Explorer":"Reto "+id+" · centro/consultas.py",paso.funcion,
      p(paso.caso),p("Edita únicamente el cuerpo marcado TODO 5."+k+" y conserva los marcadores."),
      el("ol",{class:"arranque-pasos"},paso.tareas.map(t=>el("li",null,rico(t)))),
      abrir("Tu código guardado · centro/consultas.py",el("div",{id:"pf-archivo","data-archivo":"consultas","data-reto":"5."+k},"Conecta el proyecto para ver tu archivo."))),
    bloque("ejemplo","Terminal 2 · procesamiento-05","Ensayo en tu equipo",
      paso.pruebas.map(([cmd,salida])=>[cmd.split("\n").map(linea=>comando(linea)),terminal(salida)]),
      final?[p("La prueba personal se revisa por separado. Ejecuta el archivo y comprueba que termina sin errores. Luego invierte una de las comparaciones, observa el AssertionError y restaura la comparación original."),comando("python prueba_consultas.py")]:null),
    bloque("aplicacion","Comprobador local","Guarda y comprueba",comando("python comprobar.py "+id),
      el("div",{"data-prueba":id,class:"v-res","aria-live":"polite"}),
      abrir("Pista",p(paso.pista),el("a",{href:enlace(paso.tema)},"Repasar el concepto →")),
      p("La solución se habilita después de tu primer intento. Cada comprobación vuelve a ejecutar los pasos anteriores en una copia temporal."),ayuda,
      final?el("a",{class:"chip-python",href:raiz+"repaso"},"Ir al repaso →"):el("a",{href:conectar},"Ver conexión y descarga →"))
  ];
}
const examen=[
 [2,'nivel = "   "\npersonas = 2',"¿Qué respuesta ayuda a corregir este pedido?",["Devolver []","Lanzar ValueError indicando el campo vacío","Usar nivel inicial"],1,"Falta un dato indispensable. Una lista vacía significaría que sí pudimos ejecutar una búsqueda válida."],
 [4,'virtuales = [("T01",5),("T02",6),("T04",1)]\npersonas = 6',"¿Qué ID conserva la búsqueda para este grupo?",["T02","T01 y T02","Ninguno"],0,"Seis plazas alcanzan justo para seis personas."],
 [5,'ids = ["T11", "T24", "T11"]\ncodigo = " t11 "',"¿Cómo cotizas el código pedido?",["Usando la primera ficha","Sumando ambos precios","Señalando una referencia ambigua"],2,"Tras normalizar el código, dos registros coinciden. Hace falta resolver la duplicación."],
 [7,'cupos = 1\nprecio = 100\npersonas = 2\npresupuesto = 200',"¿Qué valores reciben disponible y en_presupuesto, en ese orden?",["True y False","False y True","False y False"],1,"El grupo puede pagar los 200 MXN pero le falta una plaza."],
 [8,'opciones = [("T01",360), ("T02",600)]\npresupuesto = 600',"¿Qué cambia al bajar a 599 MXN?",["T02 sale de las recomendadas y conserva su política","T02 pierde sus cupos","Se elimina T02 de las opciones"],0,"El dinero altera la recomendación. La disponibilidad y el vínculo con el documento se conservan."]
];
const terminos=[
 ["Criterio","Condición que expresa una parte del pedido de una persona."],
 ["Predicado","Expresión o función que devuelve verdadero o falso para un elemento."],
 ["Filtro","Operación que conserva los elementos que cumplen un predicado."],
 ["Disponibilidad","Capacidad de un taller para recibir al grupo completo con sus plazas actuales."],
 ["Precio unitario","Importe que paga una persona por una plaza."],
 ["Cotización","Cálculo para un ID y un grupo que detalla la tarifa, el total, las plazas y el presupuesto."],
 ["Presupuesto","Límite de gasto del grupo para una alternativa."],
 ["Recomendación","Opción que cumple modalidad, nivel, cupos y límite de gasto."]
];

function contenido(g,k){
  if(g===0){
    if(!k)return mapa(temasConsultas,enlace,"Ana busca un taller virtual de nivel inicial para dos personas. Tienen 500 MXN entre las dos. Usa las cuatro fichas y sus políticas para explicar dónde hay plazas, cuánto cuesta asistir y qué taller pueden pagar.",visor);
    if(k===9)return simulador();
    if(k===10)return bloque("teoria","Referencia","Glosario",listaDefiniciones(terminos.map(([termino,texto])=>({termino,texto}))));
    return clase(k,temasConsultas,"Data Explorer");
  }
  if(g===1){
    if(!k)return inicio();
    if(k<=4)return reto(k);
    if(k===13)return practica(1,[extra],"extra05","procesamiento-05");
    return practica(k-4,temasConsultas,"05","procesamiento-05");
  }
  if(!k)return [prediccion("dp05-inicio",{pregunta:"Un taller tiene seis plazas y cuesta 300 MXN por persona. ¿Qué ocurre si dos personas disponen de 500 MXN en total?",opciones:["Faltan plazas","Alcanza porque 300 es menor que 500","Hay plazas y faltan 100 MXN"],correcta:2,explicacion:"Dos plazas cuestan 600 MXN. El dinero disponible y las plazas se comprueban por separado."},{etiqueta:"Diagnóstico"}),
    el("div",{class:"u-tools"},el("a",{class:"chip-python",href:raiz+"repaso/1"},"Empezar por tema →"),el("a",{href:raiz+"repaso/10"},"Ir a la evaluación →"))];
  if(k===9)return [p("Anticipa cada salida antes de abrir la explicación."),[3,6,7].map(n=>bloque("ejemplo","Predicciones",temasConsultas[n-1].titulo,temasConsultas[n-1].cambios.map(([t,c,s,d])=>[p(t),bloqueCodigo(c.split("\n")),abrir("Verificar",terminal(s),p(d))])))];
  if(k===10)return [evaluacion(examen,temasConsultas,enlace,"dp05-final-"),
    preguntaAbierta("dp05-cierre",{pregunta:"Ana mantiene el grupo de dos y los 500 MXN. El precio de Agentes baja de 300 a 240 por persona. ¿Qué le dirías sobre las dos alternativas virtuales de nivel inicial y sus políticas?",puntos:["Python y Agentes siguen teniendo plazas. Web solo tiene una.","T01 cuesta 360 MXN y T02 cuesta 480 MXN. Ahora puede elegir cualquiera de los dos.","Se conservan POL-P v03 para T01 y POL-A v01 para T02 aunque ambos citen Acceso."]}),
    el("a",{href:conectar+"/4"},"Revisar la misión →")];
  return repaso(k,temasConsultas,"DP05",enlace);
}
export const unidadConsultas={
  curso:"python-data-processing",titulo:"Consultar el catálogo",proyecto:"Data Explorer",archivo:"consultas.py",
  visor,lecciones:temasConsultas,contenido,retos:pasos.slice(0,3).map(x=>x.nombre),
  mision:"Misión final · "+pasos[3].nombre,claves:["5.1","5.2","5.3"],conectar,
  siguiente:"#/procesamiento/06/teoria",tituloSiguiente:"Unidad 06 · Exportar y auditar"
};
