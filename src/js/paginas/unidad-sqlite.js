import { el, poner, rico } from "../dom.js";
import { bloqueCodigo, comando } from "../codigo.js";
import { bloque, listaDefiniciones, prediccion, preguntaAbierta } from "../piezas.js";
import { panelConexion } from "../puente.js";
import { clase, mapa, practica, repaso, evaluacion } from "./estudio.js";
import { temasSQLite, extraSQLite } from "../sqlite.js";

const raiz="#/persistencia/04/", enlace=n=>raiz+"teoria/"+n, conectar=raiz+"practica";
const p=t=>el("p",null,rico(t));
const abrir=(t,...h)=>el("details",{class:"revelar"},el("summary",null,t),h);
const terminal=t=>el("pre",{class:"u-terminal pp-salida-turno",tabindex:0},t);
const visor="Visor de relaciones";
const catalogo=new Map([["T01","Python"],["T03","Datos"]]);

// En el visor solo aparecen las dos pendientes. Una consulta nunca cambia el vínculo.
export function relaciones(){
  let codigo=null;
  return {
    get codigo(){return codigo;},
    vincular(ref){
      if(ref!==null&&!catalogo.has(ref))return false;
      codigo=ref;
      return true;
    },
    consultar(izquierda){
      const pendientes=[[72,codigo],[81,"T03"]];
      return pendientes.filter(([,ref])=>izquierda||catalogo.has(ref))
        .map(([id,ref])=>"#"+id+" | Revisar diseño | "+(catalogo.get(ref)??"Sin taller"));
    }
  };
}
export const resultadoSQL=relaciones().consultar(true).join("\n");

function simulador(){
  const ejemplo=relaciones();
  let izquierda=false;
  const aviso=el("p",{class:"v-res","aria-live":"polite"});
  const consulta=el("code",null);
  const conexion=el("span",{class:"pp-vinculo","aria-hidden":"true"});
  const codigo=el("code",null);
  const fila=el("div",{class:"pp-registro"},el("strong",null,"#72"),codigo);
  const estado=el("b",null);
  const salida=terminal("");
  const boton=(nombre,accion)=>el("button",{type:"button",onclick:accion},nombre);
  const uniones=["INNER JOIN","LEFT JOIN"].map((nombre,i)=>boton(nombre,()=>{
    izquierda=Boolean(i);
    pintar();
  }));
  function pintar(mensaje){
    const libre=ejemplo.codigo===null;
    const result=ejemplo.consultar(izquierda);
    const perdida=libre&&!izquierda;
    uniones.forEach((b,i)=>b.setAttribute("aria-pressed",String(i===Number(izquierda))));
    codigo.textContent=ejemplo.codigo??"NULL";
    fila.dataset.libre=conexion.dataset.libre=String(libre);
    estado.textContent=result.length+" de 2 tareas";
    salida.textContent=result.join("\n");
    poner(consulta,"FROM tareas AS t\n",el("strong",null,izquierda?"LEFT JOIN":"INNER JOIN")," talleres AS w ON w.id = t.taller_id");
    aviso.textContent=mensaje||(perdida?"La 72 sigue en tareas. INNER JOIN solo devuelve la 81 porque tiene pareja en talleres.":
      libre?"LEFT JOIN recupera la 72. COALESCE muestra «Sin taller» en lugar del nombre ausente.":
      "La 72 apunta a T01. Ambas tareas tienen pareja y las dos uniones devuelven las mismas filas.");
  }
  function cambiar(ref){
    const aceptada=ejemplo.vincular(ref);
    pintar(aceptada?null:"SQLite rechazaría T99 porque falta en el catálogo. La 72 conserva "+(ejemplo.codigo??"NULL")+" y el informe sigue igual.");
  }
  const tabla=(titulo,columnas,...filas)=>el("div",{class:"pp-tabla"},el("strong",null,titulo),
    el("div",{class:"pp-campos"},columnas.map(c=>el("span",null,c))),filas);
  pintar();
  return [
    bloque("ejemplo",visor,"¿Dónde quedó la tarea 72?",
      p("Hay dos pendientes con el mismo título. Cambia la unión para recuperar la que falta. Después asígnale un taller y compara otra vez. Es una simulación con dos de los cuatro talleres de la muestra."),
      el("div",{class:"pp-sql"},
        el("div",{class:"pp-diagrama"},
          tabla("tareas",["id","taller_id"],fila,el("div",{class:"pp-registro"},el("strong",null,"#81"),el("code",null,"T03"))),
          el("div",{class:"pp-enlaces"},conexion,el("span",{class:"pp-vinculo","aria-hidden":"true"})),
          tabla("talleres",["id","nombre"],[...catalogo].map(([ref,nombre])=>el("div",{class:"pp-registro"},el("code",null,ref),el("span",null,nombre))))),
        el("div",{class:"pp-modos",role:"group","aria-label":"Tipo de unión"},uniones),
        el("pre",{class:"pp-consulta",tabindex:0},consulta),
        el("div",{class:"pp-conteo"},el("span",null,"Pendientes"),estado),salida),
      aviso,
      el("p",{class:"codigo-titulo"},"Cambiar el taller de la tarea 72"),
      el("div",{class:"u-tools"},boton("Asignar T01",()=>cambiar("T01")),boton("Dejar sin taller",()=>cambiar(null)),
        boton("Probar T99",()=>cambiar("T99")),boton("Reiniciar",()=>{izquierda=false;cambiar(null);}))),
    bloque("prueba","Antes de programar","¿Puede una tarea estar guardada y faltar en el informe?",
      p("Reinicia el visor. Prueba T99, cambia a LEFT JOIN y explica qué operación cambia los datos y cuál cambia solo lo que ves."),
      abrir("Contrastar la predicción",p("La clave foránea impide guardar T99. Cambiar la consulta tampoco modifica las tablas. Al partir de tareas con LEFT JOIN recuperas las dos filas. Asignar T01 sí cambia el vínculo simulado."),terminal(resultadoSQL)),
      el("a",{class:"chip-python",href:conectar},"Llevarlo a mi proyecto →"))
  ];
}

export const cuerpos=[
  '    db = sqlite3.connect(ruta)\n    db.execute("PRAGMA foreign_keys = ON")\n    return db',
  '    db.execute("""\n        CREATE TABLE IF NOT EXISTS talleres (\n            id TEXT PRIMARY KEY NOT NULL,\n            nombre TEXT NOT NULL\n        )\n    """)\n    db.execute("""\n        CREATE TABLE IF NOT EXISTS tareas (\n            id INTEGER PRIMARY KEY CHECK (id >= 0),\n            title TEXT NOT NULL,\n            priority TEXT NOT NULL CHECK (priority IN (\'alta\', \'media\', \'baja\')),\n            completed INTEGER NOT NULL CHECK (completed IN (0, 1)),\n            taller_id TEXT REFERENCES talleres(id)\n        )\n    """)',
  '    db.execute("""\n        INSERT INTO tareas (id, title, priority, completed, taller_id)\n        VALUES (?, ?, ?, ?, ?)\n    """, (tarea["id"], tarea["title"], tarea["priority"],\n          tarea["completed"], tarea["taller_id"]))',
  '    return db.execute("""\n        SELECT t.id, t.title, COALESCE(w.nombre, \'Sin taller\')\n        FROM tareas AS t\n        LEFT JOIN talleres AS w ON w.id = t.taller_id\n        WHERE t.completed = ?\n        ORDER BY t.id\n    """, (hecha,)).fetchall()'
];

const pasos=[
  {nombre:"Abre una conexión",firma:"abrir(ruta)",tema:4,
   caso:"El equipo abre la base en cada turno. Asegúrate de que una referencia a un taller desconocido se rechace también mañana.",
   tareas:["Usa `sqlite3.connect` con la ruta que recibes. La terminal crea la carpeta y también puede pedir un ensayo con `\":memory:\"`.",
     "En esa misma conexión ejecuta `PRAGMA foreign_keys = ON` antes de hacer cualquier inserción. Devuelve la conexión abierta. La terminal se encargará del cierre.",
     "Prueba el comando conexion. El 1 indica que la comprobación está activa en la conexión consultada."],
   pruebas:[["python agenda_sql.py conexion","Claves foráneas: 1"]],
   pista:"Guarda primero el resultado de connect. Si devuelves el resultado de execute, entregarás un cursor en lugar de la conexión."},
  {nombre:"Relaciona las tablas",firma:"crear_tablas(db)",tema:5,
   caso:"Dos tareas pueden llamarse igual. Una de ellas puede estar libre. El diseño tiene que aceptar esas dos situaciones y detectar un taller desconocido.",
   tareas:["Usa dos llamadas a `db.execute` con `CREATE TABLE IF NOT EXISTS`. Define primero `talleres` con `id` de tipo TEXT, clave primaria y NOT NULL, y `nombre` de tipo TEXT obligatorio.",
     "En `tareas` usa `id INTEGER PRIMARY KEY` con un CHECK para ID mayores o iguales a cero. Añade `title` y `priority` como TEXT obligatorios. Limita priority con CHECK a 'alta', 'media' o 'baja'.",
     "Añade `completed` como INTEGER obligatorio restringido a 0 y 1. Termina con `taller_id TEXT REFERENCES talleres(id)`. Permite NULL en esa columna.",
     "Prueba en memoria. La terminal debe listar dos tablas. El comprobador también probará valores inválidos y volverá a llamar a la función con filas existentes."],
   pruebas:[["python agenda_sql.py tablas","talleres · tareas"]],
   pista:"Separa las columnas con comas dentro de los paréntesis. Usa cadenas de triple comilla para escribir varias líneas. Combina NOT NULL con CHECK en priority y completed."},
  {nombre:"Inserta tareas con parámetros",firma:"insertar_tarea(db, tarea)",tema:3,
   caso:"La 81 apunta a Datos y la 72 aún no tiene taller. Conserva cada valor del diccionario, incluso cuando un título lleve comillas.",
   tareas:["Usa `db.execute` con un INSERT que enumere id, title, priority, completed y taller_id. Escribe cinco marcadores `?` sin comillas en VALUES.",
     "Pasa una tupla con los cinco valores de tarea en el mismo orden. Deja que sqlite3 traduzca los booleanos a 0 y 1 y None a NULL.",
     "Deja que el llamador confirme los cambios. Evita commit, IGNORE y REPLACE en esta función. Si una fila incumple el esquema, deja que SQLite informe del error.",
     "Prueba primero el rechazo de T99 en memoria. Después crea la muestra en disco. La terminal prepara el catálogo, reconstruye las tres tareas hechas del turno anterior y agrega dos pendientes."],
   pruebas:[["python agenda_sql.py rechazo","T99 rechazada · clave foránea"],["python agenda_sql.py muestra","5 tareas · 4 talleres · 2 pendientes"]],
   pista:"El segundo argumento de execute es una única tupla. Si tu base ya tiene datos, muestra los conserva. Para repetir desde cero usa otra carpeta del ZIP."},
  {nombre:"El turno de las dos pendientes",firma:"informe(db, hecha)",tema:7,
   caso:"Las dos pendientes dicen Revisar diseño. Necesitas completar la 81 y demostrar que la 72 sigue visible al abrir de nuevo la agenda.",
   tareas:["Devuelve una lista de tuplas con `id`, `title` y el nombre del taller. Selecciona desde tareas con alias t. Usa LEFT JOIN con talleres y alias w, uniendo `w.id` con `t.taller_id`.",
     "Usa `COALESCE(w.nombre, 'Sin taller')` para el nombre visible. Filtra `t.completed` con WHERE y un parámetro para hecha. Ordena con `ORDER BY t.id` y recoge las filas con fetchall().",
     "Consulta las pendientes de la muestra del reto 4.3. Completa 81, 81 y 999 mediante el repositorio de la 03. Abre las dos consultas desde labs y comprueba cuál de las dos tareas cambió.",
     "Haz tu prueba personal en `prueba_sqlite.py`. Cambia el nombre de un taller y comprueba con assert que el informe refleja el cambio sin alterar la tarea libre."],
   pruebas:[["python agenda_sql.py pendientes",resultadoSQL],
     ["python agenda_sql.py completar 81 81 999","#81 · completada · Hecha\n#81 · ya hecha · Hecha\n#999 · ausente · —"],
     ["cd labs\npython ../agenda_sql.py pendientes\npython ../agenda_sql.py hechas\ncd ..","#72 | Revisar diseño | Sin taller\n#47 | Leer guía | Datos\n#49 | Leer notas | Python\n#63 | Leer notas | Agentes\n#81 | Revisar diseño | Datos"]],
   pista:"Si solo aparece la 81 antes de completar, revisa la tabla de la izquierda y las condiciones de WHERE. Si falla el parámetro, comprueba la coma de (hecha,)."}
];

function inicio(){
  return [
    bloque("aplicacion","01 · Knowledge Vault","Continúa el turno de la unidad 03",
      p("Conserva las funciones de tu agenda y el repositorio de tareas. Ahora vas a guardar el turno en `datos/agenda.sqlite3`. El archivo `datos/agenda.json` queda aparte para la migración de la 05."),
      p("Si tu proyecto ya incluye `agenda_sql.py` y `centro/sqlite_agenda.py`, puedes trabajar ahí. Para empezar en otra carpeta, extrae el ZIP. Incluye una versión resuelta de las tres unidades anteriores y cuatro bloques pendientes de la 04."),
      el("a",{class:"chip-python",href:"/persistencia-04.zip",download:"persistencia-04.zip"},"Descargar proyecto de la unidad 04 ↓"),
      abrir("Quiero continuar con mi entrega",
        p("Conserva tu entrega original. Copia tus módulos anteriores de centro sobre sus equivalentes en persistencia-04/centro. Mantén los archivos nuevos sqlite_agenda.py y turno_sql.py, la terminal agenda_sql.py, el servidor y los comprobadores de esta descarga. Puedes traer tus laboratorios y pruebas personales."),
        p("La muestra reconstruye el cierre de la 03 con datos de ejemplo. No hace falta mover tu carpeta datos ni traer la sesión anterior de .curso."))),
    bloque("ejemplo","02 · Terminal 1","Verifica la agenda y el repositorio",
      p("Detén el servidor anterior con Ctrl+C. Desde la carpeta donde está comprobar.py, ejecuta estas pruebas con Python 3.11 o posterior. SQLite viene con las instalaciones habituales de Python."),
      comando("python comprobar.py 1"),comando("python comprobar.py 2"),comando("python comprobar.py 3"),
      terminal("✓ 1 · Superado\n✓ 2 · Superado\n✓ 3 · Superado"),
      p("En esta unidad la terminal ya conecta tu RepositorioTareas con `AlmacenTurnoSQLite`. Ese adaptador de ejemplo lee las dos tablas y solo permite completar tareas. Tu parte es definir el esquema, guardar las filas y construir el informe."),
      el("a",{href:"#/persistencia/03/practica/4"},"Revisar el turno anterior →")),
    ...panelConexion(4,"persistencia"),
    bloque("turno","Tu código · centro/sqlite_agenda.py","Tres retos y una misión",
      p("Sustituye el raise de cada bloque TODO y conserva las marcas del archivo. El comprobador usa bases temporales. Los comandos muestra y completar trabajan sobre el archivo de práctica."),
      el("ol",{class:"arranque-ruta"},pasos.map((paso,i)=>el("li",null,el("a",{href:conectar+"/"+(i+1)},(i===3?"Misión · ":"")+paso.nombre+" →")))))];
}
function reto(k){
  const paso=pasos[k-1], final=k===4, id=final?"4":"4."+k;
  const ayuda=abrir("Comparar con una solución",bloqueCodigo(("def "+paso.firma+":\n"+cuerpos[k-1]).split("\n")),
    p("Sustituye solo el cuerpo del bloque. Cierra la ayuda y explica qué comprueba SQLite y qué decide Python."));
  ayuda.dataset.solucion=""; ayuda.hidden=true;
  return [
    bloque("turno",final?"Misión final · Knowledge Vault":"Reto "+id+" · centro/sqlite_agenda.py",paso.firma,
      p(paso.caso),p("Edita el bloque `TODO 4."+k+"` de `centro/sqlite_agenda.py` y conserva sus marcadores."),
      el("ol",{class:"arranque-pasos"},paso.tareas.map(t=>el("li",null,rico(t)))),
      abrir("Tu código guardado · centro/sqlite_agenda.py",el("div",{id:"pf-archivo","data-archivo":"sqlite_agenda","data-reto":"4."+k},"Conecta el proyecto para ver tu archivo."))),
    bloque("ejemplo","Terminal 2 · persistencia-04","Ensayo en tu equipo",
      final?p("Parte de la muestra del reto 4.3. Si ya completaste la 81, el primer intento también dirá ya hecha. Para repetir la sesión desde el principio, usa una copia nueva del proyecto con tu módulo resuelto y sin la carpeta datos."):null,
      paso.pruebas.map(([cmd,salida])=>[cmd.split("\n").map(linea=>comando(linea)),terminal(salida)]),
      final?[p("La prueba personal se revisa por separado. Si los assert se cumplen, termina sin errores."),comando("python prueba_sqlite.py"),
        abrir("Pista para cambiar un nombre",bloqueCodigo(['db.execute("UPDATE talleres SET nombre = ? WHERE id = ?",','           ("Edición", "T07"))']),
          p("Haz el cambio después de insertar las dos tareas. Comprueba el nombre nuevo en la tupla de la tarea vinculada."))]:null),
    bloque("aplicacion","Comprobador local","Guarda y comprueba",comando("python comprobar.py "+id),
      el("div",{"data-prueba":id,class:"v-res","aria-live":"polite"}),
      abrir("Pista",p(paso.pista),el("a",{href:enlace(paso.tema)},"Repasar el concepto →")),
      p("La solución aparece tras el primer intento. Cada prueba repite los pasos anteriores de esta unidad sobre una copia temporal."),ayuda,
      final?el("a",{class:"chip-python",href:raiz+"repaso"},"Ir al repaso →"):el("a",{href:conectar},"Ver conexión y descarga →"))
  ];
}

const examen=[
 [2,"CREATE TABLE tareas (id INTEGER PRIMARY KEY, title TEXT NOT NULL)","¿Qué par de tareas puedes guardar?",["ID 47 y 47 con títulos distintos","ID 47 y 63 con el mismo título","ID 47 sin título e ID 63 con título"],1,"La clave distingue las filas. El título debe estar presente y puede repetirse."],
 [3,'db.execute("SELECT title FROM tareas WHERE id = ?", valores)',"¿Cómo consultas por el ID 0?",["valores = (0,)","valores = (0)","valores = ()"],0,"La coma construye la tupla de un elemento. El ID cero es válido."],
 [4,"taller_id TEXT REFERENCES talleres(id)","Con claves foráneas activas y solo T03 en el catálogo, ¿qué par de valores se admite?",["T03 y T99","T99 y NULL","T03 y NULL"],2,"El código debe existir si lo proporcionas. La relación es opcional."],
 [7,"FROM tareas AS t\nLEFT JOIN talleres AS w ON w.id = t.taller_id\nWHERE t.completed = 0","Si la 72 está libre y la 81 tiene taller, ambas pendientes, ¿qué ID se recuperan al seleccionar t.id?",["Solo 81","72 y 81","Solo 72"],1,"El filtro usa el estado de la tabla de la izquierda. La tarea libre también cumple la condición."],
 [8,'db.execute("INSERT INTO tareas (id) VALUES (?)", (81,))\ndb.commit()\ndb.close()', "En un archivo con una tabla de una sola columna, ¿cómo demuestras que se guardó la 81?",["Abriendo el mismo archivo y consultando la 81","Imprimiendo la ruta","Abriendo :memory: y contando sus filas"],0,"Una nueva conexión al archivo confirma qué puede recuperar el turno siguiente."]];
const terminos=[
 ["SQLite","Motor de base de datos que funciona dentro de la aplicación."],
 ["SQL","Lenguaje para definir estructuras, consultar datos y modificarlos."],
 ["Conexión","Objeto que representa una sesión con una base."],
 ["Cursor","Objeto desde el que puedes leer las filas de una consulta."],
 ["Esquema","Tablas, columnas y reglas que organizan los datos."],
 ["Clave primaria","Columna o conjunto de columnas que identifica una fila."],
 ["Clave foránea","Referencia de una tabla a una clave de otra tabla o de la misma."],
 ["Parámetro","Valor enviado al controlador por separado de la instrucción SQL."],
 ["Restricción","Regla que exige la base, como NOT NULL, CHECK o una clave."],
 ["NULL","Ausencia de valor. En sqlite3 se representa con None."],
 ["INNER JOIN","Devuelve las parejas de filas que cumplen la condición de unión."],
 ["LEFT JOIN","Conserva también las filas de la izquierda que quedaron sin pareja."],
 ["COALESCE","Devuelve el primer argumento que no sea NULL."],
 ["Transacción","Grupo de operaciones que se puede confirmar o revertir en conjunto."]];
const predicciones=[
 ["Fila sin referencia",'# Existe la 72 sin taller. La 999 no existe.\nfor n in (72, 999):\n    fila = db.execute("SELECT taller_id FROM tareas WHERE id = ?", (n,))\n    print(fila.fetchone())',"(None,)\nNone","Una fila con una columna nula es distinta de una búsqueda sin coincidencias."],
 ["El nombre cambia",'# La 81 apunta a T03.\ndb.execute("UPDATE talleres SET nombre = ? WHERE id = ?", ("Análisis", "T03"))\nprint(db.execute("""SELECT w.nombre FROM tareas AS t\n    JOIN talleres AS w ON w.id = t.taller_id WHERE t.id = 81""").fetchone()[0])',"Análisis","La relación usa el código. Al consultar se toma el nombre actual."],
 ["Reabrir después del turno",'# Ya completaste la 81 en la base de la misión.\nprint(informe(db, False))',"[(72, 'Revisar diseño', 'Sin taller')]","La 81 ahora pertenece a las hechas. La 72 permanece pendiente aunque esté libre."]];
function contenido(g,k){
  if(g===0){
    if(!k)return mapa(temasSQLite,enlace,"Tu agenda tiene dos pendientes con el mismo título. Solo una tiene taller. Aprende a guardar ambas en SQLite y a explicar por qué una consulta puede mostrarte una sola.",visor);
    if(k===9)return simulador();
    if(k===10)return bloque("teoria","Referencia","Glosario",listaDefiniciones(terminos.map(([termino,texto])=>({termino,texto}))));
    return clase(k,temasSQLite,"Knowledge Vault");
  }
  if(g===1){
    if(!k)return inicio();
    if(k<=4)return reto(k);
    if(k===13)return practica(1,[extraSQLite],"extra04","persistencia-04");
    return practica(k-4,temasSQLite,"04","persistencia-04");
  }
  if(!k)return [prediccion("pp04-inicio",{pregunta:"Al pedir el nombre del taller falta una tarea. ¿Qué comprobarías primero?",opciones:["Si la tarea todavía aparece al consultar su ID en tareas","Si el título está repetido en otro curso","Si puedes volver a insertar la misma tarea"],correcta:0,explicacion:"Una consulta por ID permite distinguir la pérdida de datos de una fila excluida por la unión."},{etiqueta:"Diagnóstico"}),
    el("div",{class:"u-tools"},el("a",{class:"chip-python",href:raiz+"repaso/1"},"Empezar por tema →"),el("a",{href:raiz+"repaso/10"},"Ir a la evaluación →"))];
  if(k===9)return [p("Parte de la base de ejemplo. Predice cada salida por separado antes de abrir la explicación."),predicciones.map(([t,c,s,d])=>bloque("ejemplo","Predicciones",t,bloqueCodigo(c.split("\n")),abrir("Verificar",terminal(s),p(d))))];
  if(k===10)return [evaluacion(examen,temasSQLite,enlace,"pp04-final-"),
    preguntaAbierta("pp04-cierre",{pregunta:"Mañana importarás una agenda de JSON. ¿Qué harías con una tarea sin taller, una que apunta a T99 y una que repite un ID?",puntos:["Conservaría la tarea libre con NULL.","Revisaría la referencia desconocida y el ID repetido antes de confirmar cambios.","Comprobaría al reabrir que un lote fallido no haya dejado una importación a medias."]}),
    el("a",{href:conectar+"/4"},"Revisar la misión →")];
  return repaso(k,temasSQLite,"PP04",enlace);
}
export const unidadSQLite={
  curso:"python-persistence", titulo:"SQLite y relaciones", proyecto:"Knowledge Vault", archivo:"sqlite_agenda.py",
  visor, lecciones:temasSQLite, contenido, retos:pasos.slice(0,3).map(x=>x.nombre),
  mision:"Misión final · "+pasos[3].nombre, claves:["4.1","4.2","4.3"], conectar,
  siguiente:"#/persistencia/05/teoria", tituloSiguiente:"Unidad 05 · Migración y recuperación"
};
