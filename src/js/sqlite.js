// Los programas son independientes. Cada ejemplo abre su propia base.
const abrir='import sqlite3\n\ndb = sqlite3.connect(":memory:")\n';
const ensayo=texto=>abrir+texto+'\ndb.close()';
const tabla='db.execute("CREATE TABLE tareas (id INTEGER PRIMARY KEY, title TEXT NOT NULL)")\n';
const fila='db.execute("INSERT INTO tareas VALUES (?, ?)", (47, "Leer guía"))\n';
const taller='db.execute("CREATE TABLE talleres (id TEXT PRIMARY KEY NOT NULL, nombre TEXT NOT NULL)")\n';
const relacion='db.execute("PRAGMA foreign_keys = ON")\n'+taller+
  'db.execute("""CREATE TABLE tareas (\n    id INTEGER PRIMARY KEY,\n    taller_id TEXT REFERENCES talleres(id)\n)""")\n';
const datos=relacion+'db.execute("INSERT INTO talleres VALUES (?, ?)", ("T03", "Datos"))\n'+
  'db.execute("INSERT INTO tareas VALUES (?, ?)", (81, "T03"))\n'+
  'db.execute("INSERT INTO tareas VALUES (?, ?)", (72, None))\n';
const consulta=(union,columna="w.nombre")=>'filas = db.execute("""\n    SELECT t.id, '+columna+'\n    FROM tareas AS t\n    '+union+' talleres AS w ON w.id = t.taller_id\n    ORDER BY t.id\n""")\nprint(filas.fetchall())';
const estados='db.execute("""CREATE TABLE tareas (\n    id INTEGER PRIMARY KEY,\n    completed INTEGER NOT NULL CHECK (completed IN (0, 1))\n)""")\n';
const disco=(accion)=>'import sqlite3\nfrom pathlib import Path\nfrom tempfile import TemporaryDirectory\nfrom contextlib import closing\n\nwith TemporaryDirectory() as tmp:\n    ruta = Path(tmp) / "turno.db"\n    with closing(sqlite3.connect(ruta)) as db:\n        db.execute("CREATE TABLE tareas (id INTEGER PRIMARY KEY)")\n        db.execute("INSERT INTO tareas VALUES (?)", (81,))\n        db.'+accion+'()\n    with closing(sqlite3.connect(ruta)) as otra:\n        print(otra.execute("SELECT id FROM tareas").fetchall())';

export const temasSQLite=[
{
  titulo:"Una base por conexión",
  pregunta:"¿Qué estás abriendo cuando llamas a connect?",
  problema:"Tu turno dejó la 47 hecha en JSON. Para probar una tabla sin tocar ese archivo, necesitas elegir dónde va a vivir la prueba.",
  teoria:[
    "SQLite es un motor de base de datos que se ejecuta dentro del programa. El módulo `sqlite3` de Python permite hablar con él sin levantar otro servidor. En este curso usamos el módulo incluido con Python.",
    "Una conexión es el objeto con el que envías instrucciones. Si pasas una ruta a `sqlite3.connect`, SQLite puede crear el archivo si falta y existe su carpeta. Con `\":memory:\"` obtienes una base privada que desaparece cuando cierras esa conexión.",
    "El texto que recibe `execute` está escrito en SQL, el lenguaje con el que describes qué datos quieres. `SELECT` puede calcular una expresión incluso sin tablas. La llamada devuelve un cursor, un objeto que permite recorrer el resultado.",
    "`fetchone()` consume la siguiente fila o devuelve None si se agotó el resultado. Por defecto una fila es una tupla. La coma en `(3,)` indica que hay una sola columna. El código de prueba cierra la conexión al terminar."
  ],
  partes:[["db = ","Conserva el objeto para enviarle más de una instrucción."],["sqlite3.connect(","Abre una conexión usando el módulo importado."],['":memory:")',"Elige una base temporal dentro de esa conexión."]],
  ejemplo:ensayo('cursor = db.execute("SELECT 1 + 2")\nprint(cursor.fetchone())\nprint(cursor.fetchone())'),
  salida:"(3,)\nNone",
  pasos:[["1 · Abrir","Se crea una base temporal vacía."],["2 · Consultar","El motor calcula la suma y devuelve una fila con una columna."],["3 · Leer","La primera lectura consume esa fila. La segunda encuentra el cursor agotado."]],
  cambios:[
    ["Leer solo el valor",ensayo('fila = db.execute("SELECT 3").fetchone()\nprint(fila[0])'),"3","El índice cero extrae el primer valor de la tupla."],
    ["Dos columnas",ensayo('print(db.execute("SELECT 47, 1").fetchone())'),"(47, 1)","Una fila puede contener varios valores, en el orden que pediste."]],
  error:[abrir+'db.close()\nprint(db.execute("SELECT 1").fetchone())',"ProgrammingError al consultar una conexión cerrada","Termina de leer antes de cerrar. Volver a abrir :memory: crearía una base distinta."],
  puente:"En abrir(ruta) devolverás la conexión al llamador. La terminal decidirá si recibe una base de ensayo o una ruta dentro de datos.",
  lab:"Abre una base en memoria. Pide 72 y 81 en una fila con SELECT. Imprime los dos valores separados por un espacio, sin paréntesis. Cierra la conexión.",
  meta:"72 81",sol:ensayo('fila = db.execute("SELECT 72, 81").fetchone()\nprint(fila[0], fila[1])'),
  orientacion:"Una consulta con dos expresiones devuelve dos columnas.",pista:"Asigna el resultado de fetchone a una variable y lee las posiciones 0 y 1.",
  quiz:[ensayo('c = db.execute("SELECT 0")\nprint(c.fetchone(), c.fetchone())'),"¿Qué imprime la segunda lectura junto a la primera?",["0 0","(0,) None","None None"],1,"Cero es un valor válido. El cursor ya no tiene filas después de la primera lectura."],
  reflexion:"¿Por qué usarías dos destinos distintos para el ensayo y para la entrega?",claves:["Una base en memoria permite ensayar sin dejar registros en disco.","Un archivo permite recuperar lo confirmado desde otro proceso."]},
{
  titulo:"Tablas y claves primarias",
  pregunta:"¿Pueden coexistir dos filas con el mismo título?",
  problema:"La 49 y la 63 se llaman Leer notas. Si el título fuera la clave, no podrías guardar las dos.",
  teoria:[
    "Una tabla describe registros del mismo tipo. Cada columna tiene un nombre y un tipo declarado. Cada fila reúne los valores de un registro. El conjunto de tablas, columnas y reglas forma el esquema de la base.",
    "`CREATE TABLE` define la estructura. Usaremos INTEGER para el ID de tarea y TEXT para el título. En SQLite esos tipos orientan la conversión de los datos. Para exigir reglas concretas también necesitamos restricciones.",
    "`PRIMARY KEY` distingue las filas. Un ID identifica una tarea aunque cambie de título. `NOT NULL` obliga a tener un valor. Una cadena vacía sigue siendo un valor de texto. La agenda conserva su validación de títulos.",
    "`INSERT INTO` añade una fila. Enumera las columnas y luego sus valores en el mismo orden. Aquí los literales forman parte de un ejemplo fijo. En el siguiente tema conectarás el diccionario de Python con la consulta."
  ],
  partes:[["CREATE TABLE tareas (","Crea la estructura con ese nombre."],["id INTEGER PRIMARY KEY, ","La clave identifica una única tarea."],["title TEXT NOT NULL)","El título es obligatorio y puede repetirse."]],
  ejemplo:ensayo(tabla+'db.execute("INSERT INTO tareas (id, title) VALUES (63, \'Leer notas\')")\ndb.execute("INSERT INTO tareas (id, title) VALUES (49, \'Leer notas\')")\nprint(db.execute("SELECT id FROM tareas ORDER BY id").fetchall())'),
  salida:"[(49,), (63,)]",
  pasos:[["1 · Definir","La tabla aún no contiene tareas."],["2 · Insertar","Los títulos se repiten y los ID son diferentes. Las dos filas entran."],["3 · Ordenar","ORDER BY id solicita orden ascendente y fetchall recoge las filas restantes en una lista."]],
  cambios:[
    ["Preparar dos veces",ensayo('sql = "CREATE TABLE IF NOT EXISTS tareas (id INTEGER PRIMARY KEY)"\ndb.execute(sql)\ndb.execute("INSERT INTO tareas VALUES (0)")\ndb.execute(sql)\nprint(db.execute("SELECT id FROM tareas").fetchone())'),"(0,)","IF NOT EXISTS conserva la tabla si ya existe. Tampoco cambia una definición antigua."],
    ["Solo la estructura",ensayo(tabla+'print(db.execute("SELECT title FROM tareas").fetchall())'),"[]","Una tabla existente puede estar vacía."]],
  error:[ensayo(tabla+'db.execute("INSERT INTO tareas VALUES (47, \'Guía\')")\ndb.execute("INSERT INTO tareas VALUES (47, \'Otra\')")'),"IntegrityError por clave repetida","Consulta la 47 antes de decidir si corresponde actualizarla. Para otra tarea necesitas otro ID."],
  puente:"talleres tendrá códigos de texto como T03. tareas tendrá ID enteros como 47. La clave depende de la entidad identificada.",
  lab:"Crea una tabla tareas con clave entera. Añade 81 y 72 en ese orden. Usa ORDER BY id y muestra cada ID en su propia línea.",
  meta:"72\n81",sol:ensayo('db.execute("CREATE TABLE tareas (id INTEGER PRIMARY KEY)")\ndb.execute("INSERT INTO tareas VALUES (81)")\ndb.execute("INSERT INTO tareas VALUES (72)")\nfor fila in db.execute("SELECT id FROM tareas ORDER BY id"):\n    print(fila[0])'),
  orientacion:"El orden de inserción y el de lectura pueden diferir.",pista:"Recorre el cursor con for y extrae la primera columna de cada fila.",
  quiz:[ensayo(tabla+'db.execute("INSERT INTO tareas VALUES (0, \'Leer\')")\ndb.execute("INSERT INTO tareas VALUES (9, \'Leer\')")\nprint(len(db.execute("SELECT id FROM tareas").fetchall()))'),"¿Cuántas filas hay?",["Dos","Una","Ninguna, el título debe ser único"],0,"La clave es id. Los dos valores son distintos."],
  reflexion:"Si Datos cambia de nombre, ¿qué identificador debería seguir siendo igual?",claves:["El código del taller debe permanecer estable.","Las tareas que lo referencian podrán mostrar el nombre nuevo sin cambiar su código."]},
{
  titulo:"Valores como parámetros",
  pregunta:"¿Cómo guardas un apóstrofo sin romper la consulta?",
  problema:"Alguien añade Leer O'Connor a la agenda. Si construyes la cadena SQL uniendo comillas y títulos, ¿dónde termina el dato?",
  teoria:[
    "Escribe primero la instrucción con signos `?` donde irán valores. Entrega a `execute` una segunda parte con esos valores, en el mismo orden. El controlador se ocupa de enviarlos como datos.",
    "El marcador va sin comillas. `'?'` dentro del SQL significa el texto literal de un signo de pregunta. Para un único argumento usa `(n,)`. Sin la coma, los paréntesis solo agrupan la expresión.",
    "Usa parámetros también en `WHERE`, la condición que decide qué filas pasan. El nombre de una tabla o de una columna forma parte de la instrucción. Elige esos nombres en el código y reserva los parámetros para valores.",
    "Con `execute` envías una instrucción. Para repetir el mismo INSERT con varias tuplas puedes usar `executemany`. En ambos casos deja la decisión de confirmar los cambios a quien organiza la operación completa."
  ],
  partes:[['db.execute(',"Envía una instrucción con sus valores."],['"INSERT INTO tareas VALUES (?, ?)", ',"Dos posiciones, una por columna de esta tabla."],["(n, titulo))","Los valores se asocian por posición. Un apóstrofo sigue siendo parte del título."]],
  ejemplo:ensayo(tabla+'n, titulo = 47, "Leer O\'Connor"\ndb.execute("INSERT INTO tareas VALUES (?, ?)", (n, titulo))\nfila = db.execute("SELECT title FROM tareas WHERE id = ?", (n,)).fetchone()\nprint(fila[0])'),
  salida:"Leer O'Connor",
  pasos:[["1 · Preparar","El primer signo corresponde a id y el segundo a title."],["2 · Escribir","El título llega entero, incluido el apóstrofo."],["3 · Buscar","La consulta recibe una tupla de un elemento y devuelve el texto de la 47."]],
  cambios:[
    ["ID ausente",ensayo(tabla+fila+'print(db.execute("SELECT title FROM tareas WHERE id = ?", (999,)).fetchone())'),"None","La consulta es válida. Ninguna fila satisface la condición."],
    ["Repetir una instrucción",ensayo(tabla+'db.executemany("INSERT INTO tareas VALUES (?, ?)", [(5, "A"), (2, "B")])\nprint(db.execute("SELECT title FROM tareas ORDER BY id").fetchall())'),"[('B',), ('A',)]","Cada tupla crea una fila y el ORDER BY decide cuál aparece primero."]],
  error:[ensayo(tabla+'db.execute("SELECT id FROM tareas WHERE id = ?", (47))'),"ProgrammingError al pasar un entero aislado","Escribe (47,) o [47]. Hace falta una secuencia con exactamente un valor."],
  puente:"El reto 4.3 recibirá un diccionario. Indica las cinco columnas en el INSERT y lee las claves de la tarea en ese mismo orden, aunque el diccionario se haya creado en otro orden.",
  lab:"Inserta el taller T07 con el nombre Taller d'Art usando dos parámetros. Consulta por código con un parámetro e imprime solo el nombre.",
  meta:"Taller d'Art",sol:ensayo(taller+'db.execute("INSERT INTO talleres VALUES (?, ?)", ("T07", "Taller d\'Art"))\nprint(db.execute("SELECT nombre FROM talleres WHERE id = ?", ("T07",)).fetchone()[0])'),
  orientacion:"Deja el nombre fuera de la cadena SQL.",pista:"En la consulta usa (\"T07\",) y lee la columna cero.",
  quiz:[ensayo(tabla+fila+'print(db.execute("SELECT id FROM tareas WHERE id = ?", (47,)).fetchone())'),"¿Qué se obtiene?",["47","[47]","(47,)"],2,"Seleccionaste una columna de una fila. fetchone devuelve la tupla."],
  reflexion:"¿Qué cambia en el SQL si el próximo título contiene comillas?",claves:["La instrucción sigue usando los mismos marcadores.","Solo cambia el dato enviado por separado."]},
{
  titulo:"Claves foráneas",
  pregunta:"¿Quién comprueba que T03 existe?",
  problema:"El taller Datos aparece en varias fichas. Si guardas el nombre dentro de cada tarea, tendrás que encontrar todas sus copias cuando cambie.",
  teoria:[
    "Guarda el nombre una vez en talleres. Desde tareas guarda el código que apunta a la fila del catálogo. Un taller puede aparecer en muchas tareas. Cada tarea de este proyecto puede apuntar a un solo taller o quedar libre.",
    "La columna que hace esa referencia se llama clave foránea. `REFERENCES talleres(id)` identifica la tabla y la columna de destino. El código debe coincidir con una clave de ese catálogo cuando hay un valor.",
    "En SQLite declara la relación en el esquema y activa su comprobación con `PRAGMA foreign_keys = ON` en cada conexión, antes de empezar a escribir. Cambiar esa opción en medio de una transacción activa no tiene efecto.",
    "Añade primero los talleres y luego las tareas que los necesitan. En este esquema la comprobación es inmediata. Si un código no existe, la inserción falla con `sqlite3.IntegrityError`. Puedes examinar la causa sin inventar un taller."
  ],
  partes:[["taller_id TEXT ","El tipo del código coincide con el de la clave de talleres."],["REFERENCES talleres","Señala la tabla que contiene el catálogo."],["(id)","La clave de destino debe identificar una fila de forma única."]],
  ejemplo:ensayo(relacion+'db.execute("INSERT INTO talleres VALUES (?, ?)", ("T03", "Datos"))\ndb.execute("INSERT INTO tareas VALUES (?, ?)", (81, "T03"))\nprint(db.execute("SELECT taller_id FROM tareas").fetchone()[0])'),
  salida:"T03",
  pasos:[["1 · Activar","La conexión comprobará relaciones al escribir."],["2 · Definir","La referencia de tareas apunta al código de talleres."],["3 · Vincular","T03 ya existe cuando entra la 81. Solo el código se almacena en la tarea."]],
  cambios:[
    ["Comprobar la conexión",ensayo(relacion+'print(db.execute("PRAGMA foreign_keys").fetchone()[0])'),"1","El valor 1 indica que esta conexión exige el cumplimiento de las referencias."],
    ["Detectar el rechazo",ensayo(relacion+'try:\n    db.execute("INSERT INTO tareas VALUES (?, ?)", (81, "T99"))\nexcept sqlite3.IntegrityError as error:\n    print(error.sqlite_errorname)\nprint(db.execute("SELECT id FROM tareas").fetchall())'),"SQLITE_CONSTRAINT_FOREIGNKEY\n[]","Falta el taller. El intento no creó una fila."]],
  error:[ensayo(relacion+'db.execute("INSERT INTO tareas VALUES (?, ?)", (81, "T03"))\ndb.execute("INSERT INTO talleres VALUES (?, ?)", ("T03", "Datos"))'),"IntegrityError en la primera inserción","Registra el taller antes de insertar la tarea. Una sentencia posterior no repara el intento anterior."],
  puente:"Tu función abrir activará la comprobación incluso cuando la terminal vuelva a abrir el archivo mañana. El comando rechazo ensaya un código inexistente en una base aparte.",
  lab:"En memoria, activa las claves foráneas y define talleres y tareas con una referencia a talleres(id). Intenta asociar la tarea 81 a T99 sin registrar el taller. Imprime Rechazada al capturar IntegrityError y luego el número de tareas guardadas.",
  meta:"Rechazada\n0",sol:ensayo(relacion+'try:\n    db.execute("INSERT INTO tareas VALUES (?, ?)", (81, "T99"))\nexcept sqlite3.IntegrityError:\n    print("Rechazada")\nprint(len(db.execute("SELECT id FROM tareas").fetchall()))'),
  orientacion:"Una declaración REFERENCES y la activación de la comprobación cumplen funciones distintas.",pista:"Aplica PRAGMA antes de insertar. Dentro del try deja solo el intento que debe fallar.",
  quiz:[ensayo(datos+'print(db.execute("SELECT taller_id FROM tareas WHERE id = ?", (81,)).fetchone()[0])'),"¿Qué dato guarda la tarea 81?",["T03","Datos","El diccionario del taller"],0,"El nombre está en talleres. La tarea conserva la clave."],
  reflexion:"¿Por qué una base bien creada ayer podría aceptar referencias incorrectas hoy?",claves:["Cada nueva conexión tiene su propia configuración.","Activa la restricción al abrir y prueba que un código inexistente se rechace."]},
{
  titulo:"Reglas de cada fila",
  pregunta:"¿Cómo impides que una tarea quede en el estado 7?",
  problema:"Tu terminal valida entradas. Otro programa puede escribir directamente en el mismo archivo. ¿Qué reglas debería poder defender la propia tabla?",
  teoria:[
    "`NOT NULL` exige un valor. `CHECK` evalúa una condición sobre la fila al insertar o actualizar. Cuando el resultado es falso, SQLite rechaza la operación. Por ejemplo, `CHECK (id >= 0)` permite el ID cero y rechaza los negativos.",
    "Representaremos el booleano de Python con un entero. `False` se guarda como 0 y `True` como 1. `CHECK (completed IN (0, 1))` limita los estados. Al leer, el adaptador recupera un bool para respetar el contrato del repositorio.",
    "Una condición CHECK cuyo resultado es NULL puede pasar. Si el dato es obligatorio, combina CHECK con NOT NULL. En una clave primaria de texto de una tabla SQLite ordinaria conviene declarar también NOT NULL de forma explícita.",
    "Las restricciones se complementan con la validación de Python. Un `INTEGER PRIMARY KEY` puede recibir automáticamente un número si se omite el ID o se envía None. Para conservar la identidad, la aplicación entrega el ID original ya validado."
  ],
  partes:[["completed INTEGER ","Representa el estado con un entero."],["NOT NULL ","Impide que falte el estado."],["CHECK (completed IN (0, 1))","Solo admite los dos valores elegidos para el estado."]],
  ejemplo:ensayo(estados+'db.execute("INSERT INTO tareas VALUES (?, ?)", (0, True))\nvalor = db.execute("SELECT completed FROM tareas").fetchone()[0]\nprint(valor, bool(valor))'),
  salida:"1 True",
  pasos:[["1 · Representar","El controlador convierte True en el entero 1."],["2 · Validar","El dato está presente y pertenece a la lista permitida."],["3 · Recuperar","La consulta devuelve 1. bool recupera la representación de Python."]],
  cambios:[
    ["Estado pendiente",ensayo(estados+'db.execute("INSERT INTO tareas VALUES (?, ?)", (8, False))\nprint(db.execute("SELECT completed FROM tareas").fetchone()[0])'),"0","Cero representa un estado conocido y cumple la restricción."],
    ["Un CHECK sin NOT NULL",ensayo('db.execute("CREATE TABLE tareas (estado INTEGER CHECK (estado IN (0, 1)))")\ndb.execute("INSERT INTO tareas VALUES (?)", (None,))\nprint(db.execute("SELECT estado FROM tareas").fetchone()[0])'),"None","La comprobación por sí sola admite un valor desconocido."]],
  error:[ensayo(estados+'db.execute("INSERT INTO tareas VALUES (?, ?)", (8, 7))'),"IntegrityError por la condición CHECK","Usa un estado válido. Convertir 7 con bool antes de revisarlo ocultaría el problema."],
  puente:"La columna priority solo admite alta, media y baja. Si alguien intenta insertar urgente, la base debe avisar del error y conservar las demás tareas.",
  lab:"En una tabla con priority obligatoria, limita las opciones a alta, media y baja. Intenta insertar alta, urgente y None. Muestra una línea por intento con Aceptada o Rechazada.",
  meta:"Aceptada\nRechazada\nRechazada",sol:ensayo('db.execute("""CREATE TABLE tareas (\n    priority TEXT NOT NULL CHECK (priority IN (\'alta\', \'media\', \'baja\'))\n)""")\nfor valor in ["alta", "urgente", None]:\n    try:\n        db.execute("INSERT INTO tareas VALUES (?)", (valor,))\n        print("Aceptada")\n    except sqlite3.IntegrityError:\n        print("Rechazada")'),
  orientacion:"Prueba por separado un valor correcto, uno fuera del conjunto y otro ausente.",pista:"Pon el try dentro del bucle para que un rechazo no detenga las pruebas siguientes.",
  quiz:[ensayo(estados+'db.execute("INSERT INTO tareas VALUES (?, ?)", (47, False))\nprint(db.execute("SELECT completed FROM tareas").fetchone())'),"¿Qué devuelve la lectura antes de aplicar bool?",["(None,)","(0,)","(False,)"],1,"El valor se recupera como entero. La capa de Python lo convierte de nuevo a bool."],
  reflexion:"¿Qué caso adicional detecta NOT NULL si ya escribiste CHECK?",claves:["Un valor ausente puede hacer que la expresión CHECK sea desconocida.","NOT NULL exige que el estado esté presente."]},
{
  titulo:"NULL y tareas libres",
  pregunta:"¿Qué diferencia hay entre una tarea libre y un taller perdido?",
  problema:"La 72 pertenece a tu lista personal. Dejarla sin taller es válido. Escribir T99 por error tiene un significado diferente.",
  teoria:[
    "Una relación opcional permite que la columna `taller_id` quede en NULL. En Python entrega `None` como parámetro. Al recuperar la fila volverás a recibir None. La columna no lleva NOT NULL.",
    "`\"\"` y `\"NULL\"` son cadenas de texto. Con la clave foránea activa SQLite buscará esos códigos en el catálogo. Si no los encuentra, rechazará la fila. Nunca uses un código ficticio para indicar ausencia.",
    "`WHERE` conserva las filas donde se cumple una condición. Comparar un valor con NULL mediante `=` produce un resultado desconocido. Para localizar las tareas libres escribe `IS NULL`. Para las que sí tienen referencia escribe `IS NOT NULL`.",
    "Distingue dos resultados de fetchone. `(None,)` significa que encontraste una fila y su única columna es nula. Recibir `None` en lugar de una tupla significa que se agotaron las filas."
  ],
  partes:[["SELECT id ","Pide solo los identificadores."],["FROM tareas ","Parte de la colección completa de tareas."],["WHERE taller_id IS NULL","Selecciona las filas cuya referencia está ausente."]],
  ejemplo:ensayo(datos+'print(db.execute("SELECT id FROM tareas WHERE taller_id IS NULL").fetchall())'),
  salida:"[(72,)]",
  pasos:[["1 · Registrar","La 81 apunta a T03. La 72 recibe None y SQLite guarda NULL."],["2 · Filtrar","Solo la fila 72 cumple IS NULL."],["3 · Proyectar","Se pidió una columna, por eso cada tupla contiene solo el ID."]],
  cambios:[
    ["Buscar las vinculadas",ensayo(datos+'print(db.execute("SELECT id FROM tareas WHERE taller_id IS NOT NULL").fetchall())'),"[(81,)]","La 81 tiene un código y el taller existe."],
    ["Fila libre o ausente",ensayo(datos+'for n in (72, 999):\n    print(db.execute("SELECT taller_id FROM tareas WHERE id = ?", (n,)).fetchone())'),"(None,)\nNone","La 72 existe. La 999 ni siquiera tiene una fila."]],
  error:[ensayo(datos+'print(db.execute("SELECT id FROM tareas WHERE taller_id = NULL").fetchall())'),"La lista sale vacía aunque la 72 está libre","Usa IS NULL. Una comparación con = NULL no se vuelve verdadera."],
  puente:"El informe debe imprimir Sin taller para la 72. Esa etiqueta se calcula al mostrar el resultado. El valor almacenado en taller_id permanece en NULL.",
  lab:"Guarda una tarea 5 con referencia T07 y otra 6 sin referencia. Consulta ambas por ID y luego consulta la 9. Imprime en tres líneas la tupla o el resultado que devuelve fetchone al seleccionar taller_id.",
  meta:"('T07',)\n(None,)\nNone",sol:ensayo(relacion+'db.execute("INSERT INTO talleres VALUES (?, ?)", ("T07", "Arte"))\ndb.executemany("INSERT INTO tareas VALUES (?, ?)", [(5, "T07"), (6, None)])\nfor n in (5, 6, 9):\n    print(db.execute("SELECT taller_id FROM tareas WHERE id = ?", (n,)).fetchone())'),
  orientacion:"Cada búsqueda puede devolver una fila o ninguna.",pista:"Pasa (n,) y muestra fetchone directamente. No intentes indexar la fila ausente.",
  quiz:[ensayo(datos+'print(db.execute("SELECT id FROM tareas WHERE taller_id IS NULL").fetchone())'),"¿Qué fila aparecerá?",["None","(81,)","(72,)"],2,"La clave foránea opcional admite None. IS NULL localiza esa tarea."],
  reflexion:"¿Por qué no guardarías la cadena Sin taller como clave?",claves:["Es una etiqueta de presentación y no un código del catálogo.","Una referencia nula expresa que la tarea existe y la relación es opcional."]},
{
  titulo:"Unir sin perder tareas",
  pregunta:"¿Por qué ves una sola pendiente si guardaste dos?",
  problema:"En la tabla aparecen la 72 y la 81. Al pedir el nombre del taller junto al título, la 72 desaparece del informe. ¿Se borró?",
  teoria:[
    "`JOIN` combina filas en el resultado de una consulta. `FROM tareas AS t` da un nombre corto a la tabla. Usaremos `w` para talleres y `ON w.id = t.taller_id` para comparar el código de cada tarea con la clave del taller.",
    "`INNER JOIN` devuelve las parejas que coinciden. En cambio, `LEFT JOIN` conserva cada fila de la tabla de la izquierda, incluso si falta pareja. En esas filas, las columnas de la derecha aparecen como NULL. Para conservar todas las tareas, empieza por tareas.",
    "`COALESCE(w.nombre, 'Sin taller')` devuelve el primer valor que no sea NULL. Permite mostrar una etiqueta en el resultado sin guardarla en el catálogo. Una consulta SELECT por sí sola no elimina ni modifica filas.",
    "Filtra el estado con `WHERE t.completed = ?`. Si en cambio exiges un nombre concreto en WHERE, las tareas libres quedarán fuera de ese resultado. Usa `ORDER BY t.id` para que dos ejecuciones devuelvan la lista en el mismo orden."
  ],
  partes:[["FROM tareas AS t ","Las filas que quieres conservar van a la izquierda."],["LEFT JOIN talleres AS w ","Busca un taller y deja pasar también las tareas libres."],["ON w.id = t.taller_id","Compara códigos de taller, nunca el ID de tarea con el ID del taller."]],
  ejemplo:ensayo(datos+consulta("LEFT JOIN")),
  salida:"[(72, None), (81, 'Datos')]",
  pasos:[["1 · Partir de tareas","La consulta considera tanto la 72 como la 81."],["2 · Buscar el taller","La 81 encuentra Datos. La 72 no tiene código y conserva su lugar."],["3 · Devolver","Se seleccionan dos columnas por tarea y se ordenan por el ID de la izquierda."]],
  cambios:[
    ["Exigir coincidencia",ensayo(datos+consulta("INNER JOIN")),"[(81, 'Datos')]","La 72 sigue en la base. Este informe solo incluye coincidencias."],
    ["Preparar el rótulo",ensayo(datos+consulta("LEFT JOIN","COALESCE(w.nombre, 'Sin taller')")),"[(72, 'Sin taller'), (81, 'Datos')]","La etiqueta sustituye el valor nulo únicamente en la salida."]],
  error:[ensayo(datos+consulta("LEFT JOIN").replace("ORDER BY t.id","WHERE w.nombre = 'Datos'")),"El filtro vuelve a dejar fuera a la 72","Si quieres todas las pendientes, filtra el estado de tareas. Exigir un nombre en WHERE elimina las filas sin taller."],
  puente:"Tu misión pide una lista de tuplas con ID, título y nombre visible. El nombre debe reflejar el catálogo actual incluso si el taller cambió de nombre después del alta.",
  lab:"Crea dos talleres A y B con nombres Arte y Web. Vincula la 7 al taller B y deja la 3 libre. Usa LEFT JOIN, COALESCE y ORDER BY para mostrar cada ID con su nombre o Sin taller.",
  meta:"3 Sin taller\n7 Web",sol:ensayo(relacion+'db.executemany("INSERT INTO talleres VALUES (?, ?)", [("A", "Arte"), ("B", "Web")])\ndb.executemany("INSERT INTO tareas VALUES (?, ?)", [(7, "B"), (3, None)])\nfor n, nombre in db.execute("""\n    SELECT t.id, COALESCE(w.nombre, \'Sin taller\')\n    FROM tareas AS t LEFT JOIN talleres AS w ON w.id = t.taller_id\n    ORDER BY t.id\n"""):\n    print(n, nombre)'),
  orientacion:"La lista final incluye una fila por tarea, aunque haya talleres sin tareas.",pista:"Empieza por FROM tareas. Pide el nombre al lado derecho de la unión.",
  quiz:[ensayo(datos+consulta("INNER JOIN")),"¿Cuántas filas devuelve la consulta?",["Una","Dos","Tres"],0,"Solo T03 encuentra pareja. Las tareas sin código quedan fuera de esta unión."],
  reflexion:"Si deseas listar todos los talleres, incluso los que todavía no tienen tareas, ¿qué tabla pondrías primero?",claves:["Empezaría con FROM talleres y uniría tareas a la derecha.","Cada taller sin pareja conservaría una fila con columnas de tarea nulas."]},
{
  titulo:"Confirmar y reabrir",
  pregunta:"¿Cómo demuestras que el cambio quedó en el archivo?",
  problema:"Acabas de completar la 81 y puedes leerla en tu conexión. El siguiente turno abre otra conexión. ¿Tiene que ver lo mismo?",
  teoria:[
    "Una transacción agrupa operaciones pendientes. Con la configuración de estos ejemplos, una inserción abre una transacción y tu conexión puede leer sus propios cambios. Verlos allí todavía no demuestra que otra sesión los vaya a recuperar.",
    "`commit()` confirma los cambios pendientes. `rollback()` los revierte. En el ejemplo se creó la tabla antes de iniciar la inserción, por eso la tabla sigue existiendo si deshaces esa fila.",
    "Con una transacción abierta, `with db:` confirma al salir normalmente o revierte si sale una excepción. La conexión queda abierta. Usa `closing` de contextlib para cerrarla al terminar, incluso si hubo un error.",
    "La prueba más clara es abrir de nuevo el mismo archivo y consultar el ID. `TemporaryDirectory` permite ensayar el ciclo completo sin dejar archivos en tu proyecto. Mantén la segunda lectura dentro de ese directorio temporal."
  ],
  partes:[["with closing(","Cierra el recurso al salir del bloque."],["sqlite3.connect(ruta)","Abre el archivo elegido."],[") as db:","Dentro del bloque usa db para consultar y confirmar."]],
  ejemplo:disco("commit"),salida:"[(81,)]",
  pasos:[["1 · Preparar","El directorio temporal contiene un archivo y una tabla vacía."],["2 · Confirmar","La primera conexión inserta la 81, confirma y se cierra."],["3 · Reabrir","Una conexión distinta recupera la misma fila antes de que se limpie la carpeta."]],
  cambios:[
    ["Deshacer la inserción",disco("rollback"),"[]","La tabla se creó antes de la inserción. Al revertir el cambio, queda vacía."],
    ["Salir de with db",ensayo(tabla+'with db:\n    db.execute("INSERT INTO tareas VALUES (?, ?)", (47, "Leer"))\nprint(db.execute("SELECT id FROM tareas").fetchone())'),"(47,)","El bloque confirmó la inserción. Puedes seguir usando la conexión hasta cerrarla."]],
  error:[ensayo(tabla+fila+'db.close()\ndb.commit()'),"ProgrammingError porque la conexión ya se cerró","Confirma antes de cerrar. Un cierre por sí solo no confirma una inserción pendiente."],
  puente:"La terminal agenda_sql.py gestiona el bloque with db. Tu función insertar_tarea deja que el programa decida cuándo confirmar. Así podrá reunir varias escrituras en la siguiente unidad.",
  lab:"Usa un archivo dentro de TemporaryDirectory. Crea una tabla tareas, inserta 81, confirma y cierra. Desde otra conexión al archivo muestra solo el ID recuperado.",
  meta:"81",sol:disco("commit").replace(".fetchall())",".fetchone()[0])"),
  orientacion:"Para persistir durante dos conexiones necesitas una ruta compartida.",pista:"Antes de salir de la primera conexión ejecuta commit. Abre la segunda antes de salir del directorio temporal.",
  quiz:[disco("rollback"),"¿Qué recupera la nueva conexión?",["[(81,)]","[]","La tabla no existe"],1,"El rollback deshace la inserción pendiente. La tabla se había creado antes."],
  reflexion:"¿Qué evidencia aporta volver a consultar desde otra carpeta y otro proceso?",claves:["La ruta conduce al mismo archivo aunque cambie el directorio de trabajo.","El cambio sobrevivió al cierre y no dependía del objeto anterior."]}
];

export const extraSQLite={
  lab:"Prepara los talleres T01 Python y T03 Datos. Registra las tareas 6 y 9 en T03 y la 7 sin taller. Muestra todos los talleres por código, incluso los vacíos. Para cada uno imprime su nombre y cuántas tareas tiene. Al final indica cuántas están libres.",
  meta:"Python 0\nDatos 2\nLibres 1",
  orientacion:"Invierte el punto de partida del LEFT JOIN para conservar todos los talleres. GROUP BY w.id reúne las filas de cada taller en un grupo.",
  pista:"COUNT(t.id) cuenta solo los ID presentes en el grupo. COUNT(*) incluiría la fila vacía de Python. Cuenta las libres aparte con WHERE taller_id IS NULL.",
  sol:ensayo(relacion+'db.executemany("INSERT INTO talleres VALUES (?, ?)", [("T01", "Python"), ("T03", "Datos")])\ndb.executemany("INSERT INTO tareas VALUES (?, ?)", [(6, "T03"), (9, "T03"), (7, None)])\nfor nombre, total in db.execute("""\n    SELECT w.nombre, COUNT(t.id) FROM talleres AS w\n    LEFT JOIN tareas AS t ON t.taller_id = w.id\n    GROUP BY w.id, w.nombre ORDER BY w.id\n"""):\n    print(nombre, total)\nlibres = db.execute("SELECT COUNT(*) FROM tareas WHERE taller_id IS NULL")\nprint("Libres", libres.fetchone()[0])')
};
