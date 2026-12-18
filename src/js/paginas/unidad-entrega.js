import { el, poner, rico } from "../dom.js";
import { bloqueCodigo, comando } from "../codigo.js";
import { bloque, prediccion, preguntaAbierta, listaDefiniciones } from "../piezas.js";
import { panelConexion } from "../puente.js";
import { lecciones } from "../entrega.js";
import { demo, rescate, entregaEjemplo } from "../paquete.js";
import { archivosCalidad } from "../modulos.js";
import { pantallaValidacion, casosValidacion } from "../recuperacion.js";
import { archivosGuardados } from "./unidad-calidad.js";
import { clase, mapa, practica, repaso, vistaArchivo, evaluacion } from "./estudio.js";

const raiz="#/foundations/12/";
const conectar=raiz+"practica";
const micro=n=>raiz+"teoria/"+n;
const p=t=>el("p",null,rico(t));
const codigo=t=>bloqueCodigo(t.split("\n"));
const salida=t=>el("pre",{class:"u-terminal",tabindex:0},t);
const abrir=(t,...h)=>el("details",{class:"revelar"},el("summary",null,t),h);
const retos=["Prepara el paquete","Prueba las cinco rutas","Escribe la guía de uso"];
const mision="Misión final · Entrega tu terminal";
const claves=["12.1","12.2","12.3"];
const objetivos=["Funciones y documentación","Importación silenciosa","Cinco opciones de Ana","Recuperación de Leo","Ocho pruebas del paquete","Guía de uso","Siete sesiones anteriores","Versión aprobada en 12.3"];
const secuencia=d=>d.flat().map(v=>v===""?"Solo Enter":String(v)).join(" → ");
const estructura="entrega/\n  README.md\n  centro/\n    __init__.py\n    __main__.py\n    menu.py\n    operaciones.py\n    validaciones.py\n    pruebas.py";

function visor(){
  const sesiones=[demo,rescate,casosValidacion(4)[6]];
  const notas=[
    ["Se registra el saludo.","Ocho piezas dan cuatro grupos de dos.","25 °C se convierten en 77.0 °F.","La consulta es la cuarta acción.","Salir muestra el resumen y no se registra."],
    ["El saludo deja una primera acción.","La letra no corresponde a una opción.","El grupo de tamaño cero se rechaza.","La temperatura no se puede convertir.","Cero grados sí es válido. Se registra la conversión.","Se conservan dos acciones."],
    ["Salir inmediatamente deja el historial vacío."]
  ];
  let indice=0,paso=1;
  const estado=el("div",{class:"v-res","aria-live":"polite"});
  const botones=sesiones.map(([nombre],i)=>el("button",{type:"button",onclick:()=>{indice=i;paso=1;pintar();}},nombre));
  const atras=el("button",{type:"button",onclick:()=>{paso--;pintar();}},"← Anterior");
  const siguiente=el("button",{type:"button",onclick:()=>{paso++;pintar();}},"Siguiente paso →");
  const cierre=el("button",{type:"button",onclick:()=>{paso=sesiones[indice].length-1;pintar();}},"Ver cierre");
  function pintar(){
    const sesion=sesiones[indice], fin=paso===sesion.length-1;
    const actual=sesion.slice(0,paso+1);
    const terminal=pantallaValidacion(actual,true,false);
    const lineas=terminal.slice(terminal.lastIndexOf("Opción: ")).split("\n");
    const resumen=lineas.splice(-2);
    botones.forEach((btn,i)=>{btn.disabled=i===indice;btn.setAttribute("aria-pressed",String(i===indice));});
    atras.disabled=paso===1;
    siguiente.disabled=cierre.disabled=fin;
    poner(estado,el("strong",null,"Paso "+paso+" de "+(sesion.length-1)+" · "+sesion[0]),
      p(notas[indice][paso-1]),salida(lineas.join("\n")),
      p(fin?"Resumen al salir":"Estado del historial hasta este momento"),salida(resumen.join("\n")),
      abrir("Ver la sesión completa desde el inicio",salida(pantallaValidacion(sesion))));
  }
  pintar();
  return bloque("ejemplo","Visor de la entrega","Tres formas de usar tu terminal",
    p("Ana usa todas las opciones, Leo se equivoca y vuelve a intentarlo, Sol sale enseguida. En cada paso compara la respuesta de la terminal con el historial."),
    el("div",{class:"u-tools"},botones),estado,el("div",{class:"u-tools"},atras,siguiente,cierre,
      el("button",{type:"button",onclick:()=>{paso=1;pintar();}},"Reiniciar visor")));
}

function inicio(){
  return [bloque("aplicacion","Proyecto · Python Command Center","Prepara una entrega que otra persona pueda ejecutar",
    p("En la unidad 00 imprimiste un mensaje. Ahora vas a entregar una terminal con cuatro herramientas, historial y recuperación de errores. Tu meta es que funcione en otra carpeta sin la plataforma."),
    el("ol",{class:"arranque-ruta"},[...retos,mision].map((t,i)=>el("li",null,el("a",{href:conectar+"/"+(i+1)},t+" →")))),
    abrir("Comprobar mi punto de partida",p("Conserva los archivos de la 11 en la raíz, junto a comprobar.py. Ejecuta las pruebas anteriores y busca Pruebas correctas. Para la 12 trabajarás con copias dentro de entrega."),
      comando("python pruebas.py"),el("a",{href:"#/foundations/11/practica/4"},"Revisar la misión 11 →")),
    abrir("Necesito recuperar la base de la 11",p("Si no conservas la versión anterior, usa estas referencias como punto de partida. Guarda una copia antes de reemplazar cualquier archivo."),
      Object.entries(archivosCalidad(3)).map(([nombre,texto])=>abrir(nombre+".py",codigo(texto)))),
    abrir("Ver los siete archivos de la entrega",salida(estructura),p("La carpeta entrega ya incluye las plantillas. Los archivos del curso y los datos de conexión quedan fuera del ZIP."))),
    abrir("Conectar o cambiar de servidor",p("Si actualizaste el proyecto, reinicia el servidor. La carpeta raíz contiene comprobar.py y la carpeta entrega."),panelConexion(12)),
    bloque("teoria","Opcional","Ocho laboratorios",p("Repasa las decisiones de la entrega en archivos independientes."),el("a",{href:conectar+"/5"},"Abrir laboratorio 12.1 →"))];
}

const tareas=[
  ["Del programa al paquete",[
    "Abre entrega/centro en tu editor. Deja __init__.py sin instrucciones ejecutables. Copia dentro de __main__.py el contenido de tu main.py de la 11, incluida la condición de arranque.",
    "Copia menu.py, operaciones.py y validaciones.py de la 11 a sus archivos homónimos dentro de centro. Conserva los originales en la raíz.",
    "En __main__.py cambia los dos orígenes a from .operaciones y from .menu. En operaciones.py usa from .validaciones. Conserva los nombres que siguen a import.",
    "Guarda los cambios y prueba la sesión de Ana. Verifica los cuatro grupos, la temperatura y la última acción antes de comprobar el reto."
  ],estructura,"La primera orden debe terminar sin texto. La segunda pide el nombre. Ana termina con cuatro acciones y la última es Consultar información.",
  "Si aparece un error de importación, revisa el punto antes de cada módulo vecino y la carpeta desde donde ejecutaste -m.",3],
  ["Que una prueba pueda detectar el fallo",[
    "Copia pruebas.py de la 11 a entrega/centro/pruebas.py. Añade un punto antes de operaciones, menu y validaciones en las tres importaciones.",
    "Conserva los seis assert al margen izquierdo. Antes del mensaje de éxito añade dos más. Comprueba que convertir(0) devuelve 32 y calcular(8, 2)[4] vale 4. Usa las llamadas literales dentro de los assert.",
    "Ejecuta las pruebas. Para comprobar que detectan un fallo, cambia temporalmente la expectativa de 32 a 33, observa la línea señalada y restaura 32.",
    "Prueba después la sesión de Leo. Comprueba que el programa vuelve al menú tras los tres rechazos y conserva el saludo y la conversión válida."
  ],"convertir(0)       → 32\ncalcular(8, 2)[4]  → 4","Las pruebas muestran Pruebas correctas. Leo termina con dos acciones y la última es Convertir temperatura.",
  "El índice 4 corresponde a grupos completos. La sesión usa cero como divisor inválido y luego como temperatura válida.",6],
  ["Una guía para alguien que no conoce tu proyecto",[
    "Abre entrega/README.md. Conserva el título y los cuatro encabezados de la plantilla. Explica en una frase qué hace tu terminal.",
    "En Requisitos escribe Python 3.11 o posterior. En Ejecución indica que hay que abrir la terminal en entrega y escribe el comando python -m centro.",
    "En Pruebas escribe python -m centro.pruebas y el mensaje que indica que pasaron. Puedes usar python3 si ese es el comando de tu equipo.",
    "En Ejemplo incluye la secuencia de Ana, explica qué significa cada flecha y escribe el resultado Acciones: 4. Repite la sesión siguiendo únicamente tu guía."
  ],"# Python Command Center\n\n## Requisitos\n\n## Ejecución\n\n## Pruebas\n\n## Ejemplo","Comprueba que las cuatro secciones tengan contenido. El comprobador revisa los encabezados y los datos clave. La claridad de la guía la compruebas al seguirla.",
  "Si el comando funciona pero la guía no pasa, revisa los encabezados, las tildes y que hayas guardado el README de entrega.",7],
  ["Tu terminal fuera del curso",[
    "Usa la versión aprobada en 12.3. Ejecuta las pruebas y recorre el menú con Ana. Después inicia una nueva sesión con Leo y verifica que el historial no arrastre las acciones de Ana.",
    "Ejecuta la misión desde la raíz. El comprobador prueba una copia independiente de los siete archivos. Si editas alguno, vuelve a aprobar 12.3.",
    "Cuando apruebes, busca el ZIP indicado junto a comprobar.py. Si ya existe una entrega se genera otro nombre numerado. No se envía ni se publica ningún archivo.",
    "Extrae el ZIP en una carpeta nueva fuera del repositorio. Abre la carpeta entrega extraída. Sigue tu README para ejecutar las pruebas y la sesión de Sol, que elige 5 sin usar herramientas."
  ],estructura,"En la copia limpia deben pasar las ocho pruebas. Al salir con Sol verás Acciones: 0 y Última: Ninguna.",
  "Si funciona en la raíz pero falla al extraer, busca una importación que todavía dependa de la versión 11.",8]
];

function proyecto(k){
  const [titulo,pasos,referencia,esperado,pista,tema]=tareas[k-1];
  const final=k===4,archivos=entregaEjemplo(k);
  const nombres=Object.keys(archivos).map(n=>n==="README.md"?"final-readme":"final-"+n.slice(0,-3));
  const etiqueta=id=>id==="final-readme"?"README.md":id.slice(6)+".py";
  const detalle=abrir("Comparar con una solución por archivo",Object.entries(archivos).map(([nombre,texto])=>abrir(nombre,nombre==="README.md"?el("pre",{class:"u-terminal guia-final",tabindex:0},texto):codigo(texto))));
  detalle.hidden=true;
  detalle.dataset.solucion="";
  const casos=k===1?[demo]:k===2?[rescate,demo]:k===3?[demo]:[demo,rescate,casosValidacion(4)[6]];
  return [bloque("turno",final?"Misión final":"Reto 12."+k,titulo,
    final?el("a",{href:conectar+"/3"},"← Revisar el reto 12.3"):null,
    el("ol",{class:"arranque-pasos"},pasos.map(t=>el("li",null,rico(t)))),
    salida(referencia),abrir("Consultar mis archivos guardados",archivosGuardados(nombres,etiqueta))),
    bloque("ejemplo","Terminal 2","Prueba desde la carpeta entrega",
      p("Empieza en la raíz del repositorio, donde está comprobar.py. Ejecuta una orden a la vez. Si ya estás en entrega, omite la primera."),
      comando("cd entrega"),comando(k===1?'python -c "import centro.operaciones"':"python -m centro.pruebas"),comando("python -m centro"),
      p("Pulsa Enter después de cada valor. Para otra sesión vuelve a ejecutar el último comando."),
      casos.map(d=>abrir(secuencia(d),salida(pantallaValidacion(d)))),
      abrir("Comparar el resultado",p(esperado)),el("a",{href:micro(9)},"Explorar las sesiones en el visor →")),
    bloque("aplicacion","Comprobación automática","Vuelve a la raíz del repositorio",
      p("Desde entrega, sube un nivel. Si ya ves comprobar.py en la carpeta actual, ejecuta solo la segunda orden."),comando("cd .."),
      comando("python comprobar.py "+(final?"12":"12."+k)),
      final?el("div",{id:"u-informe","aria-live":"polite"},"Consultando el servidor…"):
      el("div",{class:"v-res","data-prueba":claves[k-1],"aria-live":"polite"},"Consultando el servidor…"),
      abrir("Pista",p(pista),el("a",{href:micro(tema)},"Repasar el concepto →")),
      final?null:[p("La solución aparece después del primer intento."),detalle])];
}

const examen=[
  [2,'if __name__ == "__main__":\n    print("Inicio")',"¿Qué ejecuta python -m centro al arrancar el paquete?",["README.md","centro/__main__.py","Solo pruebas.py"],1,"Python carga el paquete y ejecuta su punto de entrada."],
  [3,'from .validaciones import cantidades_validas',"¿Dónde busca esta importación desde centro.operaciones?",["En centro","En el README","En la carpeta de laboratorios"],0,"El punto indica el paquete actual."],
  [4,'h = []\nfor n in [1, 2, 3, 4, 5]:\n    if n == 5:\n        break\n    h.append(n)\nprint(len(h))',"¿Cuántas acciones cuenta?",["5","3","4"],2,"La salida ocurre antes de añadir la última opción."],
  [5,'h = ["Saludar"]\nfor t in ["frío", "0"]:\n    try:\n        float(t)\n    except ValueError:\n        continue\n    h.append("Convertir temperatura")\nprint(len(h))',"¿Qué total queda?",["1","2","3"],1,"El intento fallido no reemplaza el saludo."],
  [8,'archivos = ["centro", "README.md"]',"¿Qué prueba demuestra mejor que la entrega es independiente?",["Extraerla fuera del proyecto y seguir la guía","Volver a abrir el editor","Contar los archivos"],0,"La copia limpia revela dependencias de la carpeta original."]
];
const glosario=[
  ["Entrega","Conjunto de archivos que otra persona necesita para usar el proyecto."],["Paquete","Conjunto de módulos bajo un nombre común."],
  ["__init__.py","Archivo que inicializa este paquete."],["__main__.py","Punto de entrada al ejecutar el paquete."],
  ["-m","Opción de Python para ejecutar un módulo o paquete por nombre."],["Importación relativa","Busca un módulo a partir del paquete actual."],
  ["Sesión de aceptación","Secuencia de uso con resultados observables."],["Regresión","Fallo que reaparece al modificar el programa."],
  ["README","Guía de uso y comprobación."],["Markdown","Formato de texto con marcas para títulos y otros elementos."],
  ["ZIP","Archivo que agrupa y comprime los contenidos de la entrega."],["Copia limpia","Versión separada de los archivos de desarrollo."]
];
function extra(){
  const sol=abrir("Comparar con una solución",codigo('def resumen(h: list[str]) -> str:\n    """Devuelve la última acción o Ninguna."""\n    if h:\n        return h[-1]\n    return "Ninguna"\nassert resumen([]) == "Ninguna"\nassert resumen(["Saludar"]) == "Saludar"\nprint("Listo")'));
  sol.hidden=true;
  sol.dataset.solucion="";
  return bloque("turno","Transferencia","Un resumen reutilizable",
    p("En labs/extra12.py define resumen(h) con anotaciones y una docstring. Devuelve la última acción o Ninguna si la lista está vacía. Prueba ambos casos con assert e imprime Listo."),
    vistaArchivo("extra12"),salida("Listo"),comando("python labs/extra12.py"),comando("python comprobar.py lab extra12"),
    el("div",{class:"v-res","data-lab":"extra12","aria-live":"polite"}),sol);
}
function contenido(g,k){
  if(g===0){
    if(!k)return mapa(lecciones,micro,"Tu programa ya funciona en tu equipo. En esta última unidad vas a preparar una entrega que otra persona pueda ejecutar, comprobar y entender por su cuenta.","Visor de la entrega");
    if(k===9)return visor();
    if(k===10)return bloque("teoria","Resumen","Entrega final",listaDefiniciones(glosario.map(([termino,texto])=>({termino,texto}))),el("a",{href:conectar},"Preparar la entrega →"));
    return clase(k,lecciones);
  }
  if(g===1){
    if(!k)return inicio();
    if(k<=4)return proyecto(k);
    return k===13?extra():practica(k-4,lecciones,"12");
  }
  if(!k)return [p("Revisa el arranque, las sesiones de prueba y la independencia de la entrega."),
    prediccion("pf12-inicio",{pregunta:"Estás en entrega y ves la carpeta centro. ¿Cómo inicias la aplicación?",opciones:["python README.md","python -m centro","python comprobar.py 12"],correcta:1,explicacion:"El paquete se inicia desde la carpeta que lo contiene."},{etiqueta:"Diagnóstico"}),
    el("a",{href:raiz+"repaso/10"},"Ir a la evaluación final →")];
  if(k===9)return [p("Predice qué parte de la entrega pondrías a prueba en cada caso."),
    ...[3,4,5,8].map(n=>bloque("ejemplo","Predicción · "+n,lecciones[n-1].titulo,
      lecciones[n-1].cambios.map(([t,c,s,d])=>[p(t),codigo(c),abrir("Comprobar",salida(s),p(d))])))];
  if(k===10)return [evaluacion(examen,lecciones,micro,"final-12-"),preguntaAbierta("pf12-cierre",{
    pregunta:"Si mostraras tu proyecto en dos minutos, ¿cómo demostrarías que alguien más puede usarlo?",
    puntos:["Arrancaría la copia extraída siguiendo el README.","Mostraría una acción válida y la recuperación después de un error.","Ejecutaría las pruebas y explicaría qué comprueban."]}),
    bloque("aplicacion","Cierre de Python Foundations","De un mensaje a una aplicación",
      p("Vuelve al recorrido y compara la primera salida con tu entrega. Elige una decisión de diseño que puedas explicar y una mejora que te gustaría probar."),
      el("a",{href:conectar+"/4"},"Revisar mi entrega →"),el("p",null,el("a",{href:"#/cursos/python-foundations-ii"},"Volver al recorrido →")),el("p",null,el("a",{href:"#/cursos/python-data-structures"},"Continuar con Python Data Structures →")))];
  return repaso(k,lecciones,"12",micro);
}
export const entrega={lecciones,retos,claves,micro,conectar,contenido,objetivos,mision};
