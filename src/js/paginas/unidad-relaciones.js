import {el,poner,rico} from "../dom.js";
import {bloqueCodigo,comando} from "../codigo.js";
import {bloque,prediccion,preguntaAbierta,listaDefiniciones} from "../piezas.js";
import {panelDatos} from "../puente.js";
import {relaciones} from "../relaciones.js";
import {clase,mapa,practica,repaso,evaluacion} from "./estudio.js";

const raiz="#/estructuras/05/", enlace=n=>raiz+"teoria/"+n, conectar=raiz+"practica";
const p=t=>el("p",null,rico(t));
const abrir=(t,...h)=>el("details",{class:"revelar"},el("summary",null,t),h);
const terminal=t=>el("pre",{class:"u-terminal",tabindex:0},t);
const retos=["Resuelve la referencia","Cambia el vínculo","Describe cada lectura"];
const mision="Misión final · Lecturas por taller";
export const soluciones=[
`def resolver(tarea, catalogo):
    codigo = tarea["taller_id"]
    if codigo is None:
        return "sin taller", None
    taller = catalogo.get(codigo)
    if taller is None:
        return "desconocida", None
    return "vinculada", taller.copy()`,
`def vincular(tarea, codigo, catalogo):
    copia = tarea.copy()
    if codigo is not None and codigo not in catalogo:
        return copia, "desconocida"
    copia["taller_id"] = codigo
    if codigo is None:
        return copia, "sin taller"
    return copia, "vinculada"`,
`def describir(tarea, catalogo):
    estado, taller = resolver(tarea, catalogo)
    codigo = tarea["taller_id"]
    if estado == "vinculada":
        detalle = f"{codigo} · {taller['nombre']}"
    elif estado == "sin taller":
        detalle = "Sin taller"
    else:
        detalle = f"Revisar {codigo}"
    return f"#{tarea['id']} | {tarea['title']} | {detalle}"`,
`def informe(tareas, talleres, identificador, codigo):
    catalogo = indexar(talleres)
    actual = tareas.copy()
    estado = "ausente"
    for i, tarea in enumerate(tareas):
        if tarea["id"] == identificador:
            actual[i], estado = vincular(tarea, codigo, catalogo)
            break
    lineas = [f"Cambio #{identificador}: {estado}"]
    for tarea in ordenar(pendientes(actual, "leer")):
        lineas.append(describir(tarea, catalogo))
    return lineas`
];
export const informe="Cambio #47: vinculada\n#49 | Leer notas | T01 · Python\n#63 | Leer notas | T02 · Agentes\n#47 | Leer guía | T03 · Datos\n#58 | Leer | Sin taller\n#71 | Leer temario | Revisar T99";

export function visor(){
  const lecturas=[[49,"Leer notas","T01"],[63,"Leer notas","T02"],[47,"Leer guía",null],[58,"Leer",null],[71,"Leer temario","T99"]];
  const nombres={T01:"Python",T02:"Agentes",T03:"Datos",T04:"Web"};
  const boton=(t,f)=>el("button",{type:"button",onclick:f},t);
  const tarea=el("select",{onchange:()=>pintar()},lecturas.map(([n,titulo])=>el("option",{value:n},"#"+n+" · "+titulo)));
  const destino=el("select",null);
  const vista=el("div",null),mensaje=el("p",{role:"status"}),catalogo=el("div",{class:"ds-registros ds-catalogo"});
  const renombrar=boton("Renombrar T01",()=>{
    const inicial=talleres.T01===nombres.T01;
    talleres.T01=inicial?"Python inicial":nombres.T01;
    pintar("T01 ahora se llama "+talleres.T01+". Sus lecturas mantienen el mismo código.");
  });
  const retirar=boton("Retirar T02",()=>{
    if(talleres.T02)delete talleres.T02;
    else talleres.T02=nombres.T02;
    pintar(talleres.T02?"T02 vuelve al catálogo. Sus referencias se resuelven otra vez.":"T02 salió del catálogo. Las tareas conservan el código para revisarlo.");
  });
  let talleres,refs;
  function reiniciar(){
    talleres={...nombres};
    refs=new Map(lecturas.map(([n,,ref])=>[n,ref]));
    tarea.value="47";
    pintar("La #47 está libre. Prueba asignarle T03 y después intenta cambiarla a T99.");
    destino.value="T03";
  }
  function aplicar(){
    const n=Number(tarea.value),codigo=destino.value||null;
    if(codigo!==null && !talleres[codigo]){
      pintar("Cambio #"+n+": desconocida. "+codigo+" no figura en el catálogo. Se conserva "+(refs.get(n)??"None")+".");
      return;
    }
    refs.set(n,codigo);
    pintar("Cambio #"+n+": "+(codigo?"vinculada a "+talleres[codigo]+" ("+codigo+").":"sin taller. La referencia ahora vale None."));
  }
  function pintar(aviso){
    const codigo=destino.value;
    poner(destino,Object.keys(nombres).map(id=>el("option",{value:id},id+" · "+(talleres[id]||"Fuera del catálogo"))),
      el("option",{value:"T99"},"T99 · Desconocido"),el("option",{value:""},"None · Quitar vínculo"));
    destino.value=codigo;
    renombrar.textContent=talleres.T01===nombres.T01?"Renombrar T01":"Restaurar nombre de T01";
    retirar.textContent=talleres.T02?"Retirar T02":"Restaurar T02";
    poner(mensaje,aviso||"Lectura #"+tarea.value+" · taller_id = "+(refs.get(Number(tarea.value))??"None"));
    poner(vista,el("ol",{class:"ds-lote"},lecturas.map(([n,titulo])=>{
      const ref=refs.get(n),nombre=talleres[ref];
      return el("li",{"aria-current":n===Number(tarea.value)?"step":null,"data-estado":nombre?"aceptada":ref?"aviso":"espera"},
        el("span",null,"#"+n),el("div",null,el("strong",null,titulo),el("small",null,"taller_id = "+(ref??"None"))),
        el("b",null,nombre?ref+" · "+nombre:ref?"Revisar "+ref:"Sin taller"));
    })));
    poner(catalogo,Object.keys(nombres).map(id=>{
      const ids=lecturas.filter(([n])=>refs.get(n)===id).map(([n])=>"#"+n);
      const detalle=ids.length?(talleres[id]?"Lecturas · ":"Revisar · ")+ids.join(", "):"Sin lecturas";
      return el("article",null,el("small",null,id),el("strong",null,talleres[id]||"Retirado"),el("span",null,detalle));
    }));
  }
  reiniciar();
  return [bloque("ejemplo","01 · Visor de relaciones","¿A qué taller pertenece cada lectura?",
    p("Estas son las cuatro lecturas pendientes de la unidad 04 y una nueva, la #71. Los cambios de esta simulación solo duran mientras estés en el visor."),
    el("div",{class:"ds-filtros"},el("label",null,"Lectura",tarea),el("label",null,"Destino",destino)),
    el("div",{class:"u-tools"},boton("Aplicar vínculo",aplicar),boton("Reiniciar",reiniciar)),mensaje,vista),
    bloque("partes","02 · Catálogo de talleres","¿Qué pasa si cambia el catálogo?",
      p("Vincula dos lecturas a T01 y cambia su nombre. Retira T02 y observa qué ocurre con las lecturas de Agentes. Después restaura el taller."),
      el("div",{class:"u-tools"},renombrar,retirar),catalogo,
      p("Aquí solo aparecen las cinco lecturas del visor. Una referencia puede seguir guardada aunque su taller haya salido del catálogo."))];
}

function inicio(){
  return [
    bloque("aplicacion","01 · Smart Task Manager","Recupera tu plan de lectura de la unidad 04",
      p("Si ya tienes **centro/relaciones.py** y **comprobar_relaciones.py**, continúa en tu carpeta. Si vienes de una descarga anterior, extrae el proyecto en una carpeta nueva. Incluye una solución de referencia hasta la unidad 04 y los cuatro bloques de esta unidad para completar."),
      el("a",{class:"chip-python",href:"/estructuras-05.zip",download:"estructuras-05.zip"},"Descargar proyecto de la unidad 05 ↓"),
      abrir("Continuar con mis propias soluciones",p("Copia tareas.py, colecciones.py, agenda.py y busqueda.py desde tu carpeta centro anterior a estructuras-05/centro. Conserva el nuevo relaciones.py, los comprobadores y el servidor. Puedes trasladar tus ejercicios resueltos a labs. Guarda la carpeta anterior como respaldo."),
        p("Para registrar en esta copia el progreso de las unidades anteriores, vuelve a ejecutar sus comprobadores."))),
    bloque("ejemplo","02 · Terminal 1","Comprueba el punto de partida",
      p("Detén el servidor anterior con Ctrl+C. Abre una terminal junto a comprobar.py y ejecuta estos comandos por separado."),
      comando("python comprobar.py 4"),comando("python -m centro.busqueda"),
      p("Busca la línea Por prioridad con los ID 49, 63, 47 y 58. En esta unidad tareas_de_prueba recupera la agenda y añade la lectura 71. talleres_de_prueba aporta cuatro talleres ficticios."),
      el("a",{href:"#/estructuras/04/practica/4"},"Revisar el cierre de la unidad 04 →")),
    ...panelDatos(5),
    bloque("turno","Proyecto · centro/relaciones.py","Relaciona la agenda con el catálogo",
      p("Reemplaza el raise en cada zona TODO. Conserva las firmas, las funciones de prueba y el bloque principal. Tus funciones devuelven resultados sin imprimir ni pedir datos."),
      el("ol",{class:"arranque-ruta"},[...retos,mision].map((t,i)=>el("li",null,el("a",{href:conectar+"/"+(i+1)},t+" →")))))];
}
const pasos=[
 ["En resolver(tarea, catalogo) lee taller_id. El catálogo ya es un diccionario de talleres por ID.",
  "Si el valor es None, devuelve el par (\"sin taller\", None). Si hay un código y no existe en el catálogo, devuelve (\"desconocida\", None).",
  "Si hay coincidencia exacta, devuelve (\"vinculada\", copia del taller). Conserva todos sus campos y deja intactos los datos recibidos."],
 ["En vincular(tarea, codigo, catalogo) parte de una copia de la tarea. Devuelve primero la copia y después el estado del pedido.",
  "Para un código conocido, actualiza solo taller_id y devuelve el estado vinculada. Si se pidió None, guarda None y devuelve sin taller.",
  "Si el código es desconocido, devuelve la copia con su vínculo anterior y el estado desconocida. Compara códigos exactos, sin cambiar letras ni quitar ceros."],
 ["En describir(tarea, catalogo) llama a resolver y separa el estado y el registro.",
  "Para una tarea vinculada usa el código y el nombre actual separados por ·. Para una lectura libre usa Sin taller. Para una referencia desconocida usa Revisar seguido de su código.",
  "Devuelve una línea con #, el ID, el título y el detalle, tal como se ve abajo. Mantén los espacios y los separadores aunque el título se repita."],
 ["En informe(tareas, talleres, identificador, codigo) usa indexar de la unidad 04 una sola vez sobre la lista de talleres. Trabaja sobre una copia de la lista de tareas.",
  "Busca el ID en toda la agenda. Si lo encuentras, llama a vincular y sustituye el registro en esa posición por la copia recibida. Si no existe, usa el estado ausente.",
  "Empieza la lista de salida con Cambio # seguido del ID, dos puntos, espacio y el estado del pedido. Conserva esta cabecera incluso si no hay lecturas.",
  "Usa pendientes con el texto leer y luego ordenar sobre la selección. Añade una línea por lectura con describir y el mismo catálogo. Devuelve la lista sin alterar las entradas.",
  "Ejecuta el módulo. Comprueba que la #47 pase a Datos, la #58 siga libre y la #71 pida revisar T99. Prueba también con la #31 ya hecha y la #27 eliminada."]
];
const ejemplos=[
 ["Tres estados con el mismo índice",'c = indexar(talleres_de_prueba())\nfor t in tareas_de_prueba():\n    if t["id"] in (49, 58, 71):\n        estado, taller = resolver(t, c)\n        print(t["id"], estado)',"58 sin taller\n49 vinculada\n71 desconocida"],
 ["Un destino incorrecto",'c = indexar(talleres_de_prueba())\nt = crear_tarea(49, "Leer notas", "alta", "T01")\nnueva, estado = vincular(t, "T99", c)\nprint(estado, nueva["taller_id"])',"desconocida T01"],
 ["El detalle de cada lectura",'c = indexar(talleres_de_prueba())\nfor t in tareas_de_prueba():\n    if t["id"] in (49, 58, 71):\n        print(describir(t, c))',"#58 | Leer | Sin taller\n#49 | Leer notas | T01 · Python\n#71 | Leer temario | Revisar T99"],
 ["Salida de la misión","",informe]
];
const pistas=["Comprueba None antes de buscar con get. Copia el diccionario interior solo si encontraste el taller.",
 "Rechaza los códigos desconocidos antes de asignar taller_id. El estado describe el intento aunque el vínculo anterior siga siendo válido.",
 "Prepara primero el detalle. Si el taller es desconocido, el código sigue en la tarea.",
 "Con enumerate obtienes la posición y el registro. Reemplaza solo esa posición en la copia. La selección de lecturas ocurre después."];
function proyecto(k){
  const fin=k===4,id=fin?"5":"5."+k;
  const ayuda=abrir("Comparar con una solución",bloqueCodigo(soluciones[k-1].split("\n")));
  ayuda.dataset.solucion="";ayuda.hidden=true;
  const [titulo,codigo,salida]=ejemplos[k-1];
  return [bloque("turno",fin?"Misión final · Smart Task Manager":"Reto "+id+" · centro/relaciones.py",fin?"Lecturas por taller":retos[k-1],
    el("ol",{class:"arranque-pasos"},pasos[k-1].map(t=>el("li",null,t))),
    abrir("Tu código guardado · centro/relaciones.py",el("div",{id:"pf-archivo","data-archivo":"relaciones","data-reto":"5."+k},"Conecta tu servidor para leer el archivo."))),
    bloque("ejemplo",fin?"Terminal":"Ejemplo de referencia",titulo,
      fin?comando("python -m centro.relaciones"):[p("Estas llamadas muestran el resultado esperado. El comprobador usa también otras agendas."),bloqueCodigo(codigo.split("\n"))],terminal(salida)),
    bloque("aplicacion","Terminal 2 · Proyecto","Guarda y comprueba",comando("python comprobar.py "+id),
      el("div",{"data-prueba":id,class:"v-res","aria-live":"polite"}),
      abrir("Pista",p(pistas[k-1]),el("a",{href:enlace([5,6,7,8][k-1])},"Repasar el concepto →")),
      p("La comparación se habilita después del primer intento."),ayuda,
      fin?el("a",{href:"#/estructuras/06/teoria"},"Continuar a la unidad 06 · Una agenda dentro de la terminal →"):null)];
}
export const examen=[
 [2,'refs = ["T01", "T01", None, "T03"]\nprint(refs.count("T01"))',"¿Cuántas tareas apuntan al taller T01?",["1","2","3"],1,"Hay una sola identidad de taller y dos referencias a ella."],
 [3,'talleres = [{"id": "A", "nombre": "Web"}, {"id": "B", "nombre": "Web"}]\nc = {w["id"]: w for w in talleres}\nprint(len(c), c.get("C"))',"¿Cómo se indexan dos talleres con el mismo nombre?",["1 None","2 Web","2 None"],2,"Los códigos distinguen las entradas y C no existe."],
 [4,'ref = "T99"\nc = {}\nif ref is None:\n    print("libre")\nelif ref not in c:\n    print("revisar")\nelse:\n    print("ok")',"¿Qué muestra una referencia sin destino?",["revisar","libre","ok"],0,"El código existe en la tarea aunque falte en el catálogo."],
 [6,'t = {"taller_id": "T01"}\nc = {"T01": "Python"}\nnueva = t.copy()\nfor x in [None, "T99"]:\n    if x is None or x in c:\n        nueva["taller_id"] = x\nprint(t["taller_id"], nueva["taller_id"])',"¿Qué queda tras quitar el vínculo y pedir T99?",["None None","T01 T99","T01 None"],2,"Se acepta None, se rechaza T99 y el registro original sigue intacto."],
 [8,'tareas = [(31, True), (49, False)]\nids = [n for n, hecha in tareas]\nvista = [n for n, hecha in tareas if not hecha]\nprint(31 in ids, 31 in vista)',"¿En qué colección está la tarea 31?",["False False","True False","True True"],1,"La 31 pertenece a la agenda y el filtro la excluye de la vista."]];
export const extra={
 lab:"En una biblioteca tienes tres libros. Sol apunta a la autora A1, Luna no tiene autor asignado y Mar apunta a A9. Solo A1 figura en el catálogo y se llama Ana. Muestra una línea por libro en ese orden. Separa título y detalle con una barra vertical entre espacios. Usa el nombre si existe, Sin autor si falta la referencia y Revisar seguido del código si es desconocido.",
 meta:"Sol | Ana\nLuna | Sin autor\nMar | Revisar A9",orientacion:"Recorre los libros para conservar los tres títulos.",
 pista:"Comprueba primero si el código es None. Si hay código, busca su nombre en el catálogo.",
 sol:`autores = {"A1": "Ana"}
libros = [("Sol", "A1"), ("Luna", None), ("Mar", "A9")]
for titulo, ref in libros:
    if ref is None:
        detalle = "Sin autor"
    else:
        detalle = autores.get(ref, f"Revisar {ref}")
    print(f"{titulo} | {detalle}")`};
const glosario=[
 ["Identificador","Dato que distingue un registro dentro de su colección. La tarea 49 y el taller T01 tienen identidades propias."],
 ["Referencia","Valor que apunta a otro registro por su identificador. En esta agenda se guarda en taller_id."],
 ["Cardinalidad","Cantidad de registros que pueden relacionarse a cada lado. Una tarea admite hasta un taller y un taller admite varias tareas."],
 ["Catálogo","Conjunto de talleres conocidos, cada uno con un código único."],
 ["Índice","Diccionario que permite consultar los talleres por su código exacto."],
 ["Referencia opcional","Campo que acepta None para indicar que el registro no está asociado."],
 ["Referencia desconocida","Código presente en la tarea que no se encuentra en el catálogo actual."],
 ["Resolver","Buscar el destino de una referencia y comunicar el estado de esa búsqueda."],
 ["Desempaquetar","Asignar los elementos de una secuencia a distintas variables en el mismo orden."],
 ["Copia superficial","Nuevo contenedor que comparte con el original los objetos que contiene."],
 ["enumerate","Función que permite recorrer una secuencia obteniendo la posición y el elemento en cada paso."]];
function contenido(g,k){
  if(g===0){
    if(!k)return mapa(relaciones,enlace,"Dos tareas dicen Leer notas. Una prepara el taller de Python y otra el de Agentes. Aprende a mostrar a qué taller pertenece cada lectura y qué hacer cuando falta el código en el catálogo.","Visor de relaciones");
    if(k===9)return visor();
    if(k===10)return bloque("teoria","Referencia","Glosario",listaDefiniciones(glosario.map(([termino,texto])=>({termino,texto}))));
    return clase(k,relaciones,"Smart Task Manager");
  }
  if(g===1){
    if(!k)return inicio();
    if(k<=4)return proyecto(k);
    if(k===13)return practica(1,[extra],"extra05","tu proyecto");
    return practica(k-4,relaciones,"05","tu proyecto");
  }
  if(!k)return [prediccion("ds05-inicio",{pregunta:"La 58 tiene None y la 71 tiene T99. El catálogo no incluye T99. ¿Qué mostrarías?",opciones:["Sin taller en ambas","Sin taller en la 58 y Revisar T99 en la 71","Solo la 58"],correcta:1,explicacion:"La 58 está libre. La 71 contiene una referencia que no pudimos resolver."},{etiqueta:"Diagnóstico"}),
    el("a",{href:raiz+"repaso/10"},"Ir a la evaluación final →")];
  if(k===9)return [p("Predice cada salida antes de comprobarla."),...[3,6,8].map(n=>bloque("ejemplo","Predicción",relaciones[n-1].titulo,relaciones[n-1].cambios.map(([t,c,s,d])=>[p(t),bloqueCodigo(c.split("\n")),abrir("Comprobar",terminal(s),p(d))])))];
  if(k===10)return [evaluacion(examen,relaciones,enlace,"ds05-final-"),preguntaAbierta("ds05-cierre",{pregunta:"La 49 estaba vinculada a Python. El informe dice Cambio #49: desconocida y la ficha sigue mostrando T01 · Python. ¿Cómo se lo explicarías a quien pidió T99?",puntos:["La cabecera describe el resultado del pedido de cambio.","T99 no aparece en el catálogo, así que se conserva la relación anterior.","La ficha resuelve el código guardado en la tarea y T01 todavía existe."]}),el("a",{href:conectar+"/4"},"Revisar mi misión →")];
  return repaso(k,relaciones,"DS05",enlace);
}
export const unidadRelaciones={lecciones:relaciones,contenido,retos,mision,claves:["5.1","5.2","5.3"],conectar,
  titulo:"Datos relacionados",siguiente:"#/estructuras/06/teoria",tituloSiguiente:"Unidad 06 · Una agenda dentro de la terminal",visor:"Visor de relaciones",archivo:"relaciones.py"};
