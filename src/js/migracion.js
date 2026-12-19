// Cada programa incluye sus propios datos y se ejecuta con Python 3.11 o posterior.
const inicio='import sqlite3\nfrom contextlib import closing\n\n';
const sangrar=s=>s.split("\n").map(l=>l?"    "+l:"").join("\n");
const ensayo=texto=>inicio+'with closing(sqlite3.connect(":memory:")) as db:\n'+sangrar(
  'db.execute("CREATE TABLE tareas (id INTEGER PRIMARY KEY)")\ndb.execute("INSERT INTO tareas VALUES (81)")\ndb.commit()\n'+texto);
const leer='print(db.execute("SELECT id FROM tareas ORDER BY id").fetchall())';
const insertar='db.execute("INSERT INTO tareas VALUES (?)", (90,))';
const bloque=(n=81)=>'with db:\n    db.execute("BEGIN IMMEDIATE")\n    '+insertar+'\n    db.execute("INSERT INTO tareas VALUES (?)", ('+n+',))';
const intentar=(n=81)=>'try:\n'+sangrar(bloque(n))+'\nexcept sqlite3.IntegrityError:\n    print("Revertido")\n';
const leerJSON='import json\n\n';
const entrada=leerJSON+'texto = \'{"tareas": [{"id": 90}, {"id": 91}, {"id": 81}], "talleres": []}\'\ndoc = json.loads(texto)\n';
const comparar='def decidir(anterior, nueva):\n    if anterior is None:\n        return "alta"\n    if anterior == nueva:\n        return "igual"\n    return "conflicto"\n\n';
const anotar='from pathlib import Path\nfrom tempfile import TemporaryDirectory\n\ndef registrar(ruta, motivo):\n    with ruta.open("a", encoding="utf-8") as f:\n        f.write(motivo + "\\n")\n\nwith TemporaryDirectory() as tmp:\n    ruta = Path(tmp) / "errores.log"\n';
const contar='def incorporar(destino, lote):\n    altas = 0\n    for n, titulo in lote:\n        if n not in destino:\n            destino[n] = titulo\n            altas += 1\n        elif destino[n] != titulo:\n            raise ValueError(f"Conflicto en tarea {n}")\n    return altas\n\n';
const reabrir=(cierre="commit")=>inicio+'from pathlib import Path\nfrom tempfile import TemporaryDirectory\n\nwith TemporaryDirectory() as tmp:\n    ruta = Path(tmp) / "agenda.db"\n    with closing(sqlite3.connect(ruta)) as db:\n        db.execute("CREATE TABLE tareas (id INTEGER PRIMARY KEY)")\n        db.execute("INSERT INTO tareas VALUES (81)")\n        db.commit()\n        '+insertar+'\n        db.'+cierre+'()\n    with closing(sqlite3.connect(ruta)) as otra:\n        print(otra.execute("SELECT id FROM tareas ORDER BY id").fetchall())';

export const temasMigracion=[
{
  titulo:"Origen y destino",
  pregunta:"¿Qué debe conservar una migración?",
  problema:"En la unidad 04 terminaste con cinco tareas en SQLite. Llega un archivo JSON con tres más. Antes de abrirlo, ¿cómo sabrás al final si conservaste la agenda anterior?",
  teoria:[
    "Migrar es trasladar datos de una representación a otra siguiendo reglas explícitas. En Knowledge Vault el origen es un documento JSON y el destino son dos tablas que ya pueden tener filas. Llamaremos lote al grupo de registros que se procesa como una unidad.",
    "Anota primero los ID y estados del destino. El total es útil, pero dos agendas de cinco tareas pueden tener filas diferentes. La 72 debe seguir libre y la 81 debe conservar su título y su estado de hecha.",
    "El esquema de la 04 guarda cinco campos de cada tarea y solo id y nombre de cada taller. Al proyectar un registro seleccionas esos campos sin borrar los demás del original. Los cupos y la modalidad seguirán en el JSON.",
    "En la práctica trabajas sobre una copia independiente creada con `backup` de SQLite. Un ensayo sobre otra conexión en memoria permite comprobar la decisión antes de escribir en la copia de trabajo."
  ],
  partes:[['taller = ',"Construye un valor nuevo para la tabla."],['(origen["id"], ',"El ID del JSON conserva su papel de clave."],['origen["nombre"])',"La segunda posición recibe el nombre. Los demás campos siguen en el diccionario."]],
  ejemplo:'origen = {"id": "T05", "nombre": "Edición", "cupos": 8}\ntaller = (origen["id"], origen["nombre"])\nprint(taller)\nprint(origen["cupos"])',
  salida:"('T05', 'Edición')\n8",
  pasos:[["1 · Identificar","El código T05 identifica el taller aunque cambie el número de plazas."],["2 · Proyectar","La tupla tiene las dos columnas del destino y respeta su orden."],["3 · Contrastar","El origen conserva los cupos. Esa información queda fuera de la tabla actual."]],
  cambios:[
    ["La misma cantidad, otros ID",'antes = {47, 72, 81}\ndespues = {47, 81, 90}\nprint(len(antes) == len(despues))\nprint(sorted(antes - despues))',"True\n[72]","La resta de conjuntos muestra los ID que estaban antes y ahora faltan."],
    ["Una tarea libre",'tarea = {"id": 72, "taller_id": None}\nprint(tarea["id"], tarea["taller_id"] is None)',"72 True","Una referencia ausente es parte del dato que hay que conservar."]],
  error:['original = {"id": "T05", "nombre": "Edición"}\nfila = original\nfila.pop("nombre")\nprint(original["nombre"])',"KeyError al volver al original","Ambos nombres apuntan al mismo objeto. Selecciona los campos que vas a guardar sin extraerlos con pop."],
  puente:"Antes de importar, el comando estado muestra las cantidades y las pendientes de la copia. Toma como referencia la tarea 72. Al volver a abrir, tiene que seguir apareciendo.",
  lab:"Crea un taller con código T09, nombre Diseño y 4 cupos. Forma una tupla con el código y el nombre. Imprime ambos separados por un espacio y en otra línea los cupos leídos del original.",
  meta:"T09 Diseño\n4",sol:'original = {"id": "T09", "nombre": "Diseño", "cupos": 4}\nfila = (original["id"], original["nombre"])\nprint(*fila)\nprint(original["cupos"])',
  orientacion:"Elige las dos columnas del destino sin modificar el diccionario de origen.",pista:"Puedes imprimir fila[0] y fila[1] o desempaquetar la tupla con *fila.",
  quiz:['antes = {72, 81}\ndespues = {81, 92}\nprint(sorted(antes - despues))',"¿Qué ID anterior falta?",["[92]","[72]","[]"],1,"La diferencia conserva los elementos del primer conjunto ausentes en el segundo."],
  reflexion:"¿Qué dejarías anotado antes de importar?",claves:["Los ID, las relaciones y los estados que ya estaban confirmados.","Qué campos van a las tablas y dónde conservaré el documento completo."]},
{
  titulo:"Validar el lote",
  pregunta:"¿Un JSON bien escrito siempre se puede importar?",
  problema:"La última tarea del archivo tiene ID 81. Es un ID válido y aparece una sola vez en el lote. ¿Alcanza con revisar el archivo?",
  teoria:[
    "Hay tres preguntas diferentes. ¿Se puede leer el archivo? ¿Su contenido cumple las reglas de la agenda? ¿Es compatible con los registros del destino? Separarlas ayuda a explicar dónde se detuvo el proceso.",
    "`json.loads` convierte texto JSON en objetos de Python. Puede leer una lista o un objeto sin tareas, aunque ninguno sirva como agenda. La validación de la unidad 02 también controla tipos, claves, ID repetidos y referencias al catálogo incluido en el lote.",
    "`recuperar(ruta)` devuelve None cuando falta el archivo. Una importación solicitada necesita un origen, así que en ese caso lanzarás ValueError. Un documento con las dos listas vacías es válido y produce cero altas. Un archivo sin texto es un error.",
    "Incluso después de validar el documento, la tarea 81 puede chocar con una fila guardada anteriormente. La comparación con el destino se hará dentro de la transacción. En los ejemplos de este tema solo aislamos una regla cada vez."
  ],
  partes:[["ids = ","La variable recoge los identificadores del lote."],['[t["id"] ',"Obtén la clave de cada registro."],['for t in doc["tareas"]]',"Recorre todas las tareas en el orden de entrada."]],
  ejemplo:entrada+'ids = [t["id"] for t in doc["tareas"]]\nprint(len(ids) == len(set(ids)))\nprint(sorted(set(ids) & {72, 81}))',
  salida:"True\n[81]",
  pasos:[["1 · Leer","El lote contiene 90, 91 y 81."],["2 · Revisar el origen","Hay tres posiciones y tres ID distintos dentro del JSON."],["3 · Comparar","La intersección con los ID de la base señala la 81. Ahora falta comparar los campos."]],
  cambios:[
    ["Listas vacías",leerJSON+'doc = json.loads(\'{"tareas": [], "talleres": []}\')\nprint(doc is None, len(doc["tareas"]))',"False 0","El documento existe. No trae tareas."],
    ["Texto cortado",leerJSON+'try:\n    json.loads(\'{"tareas":\')\nexcept json.JSONDecodeError:\n    print("Revisar origen")',"Revisar origen","El texto falla antes de intentar escribir en SQLite."]],
  error:[leerJSON+'doc = json.loads(\'{"tareas": []}\')\nprint(doc["talleres"])',"KeyError porque falta el catálogo","Reutiliza recuperar y su validación completa. Inventar un catálogo vacío ocultaría el defecto del documento."],
  puente:"En el reto 5.1, revisar conflicto debe funcionar. El JSON trae dos talleres y tres tareas válidas. El problema aparecerá al comparar la última tarea con la base.",
  lab:"Lee con json.loads una cadena que represente las tareas con ID 8, 0 y 8. Imprime el total de posiciones y el de ID distintos en una línea. En la siguiente imprime Repetido si las cantidades difieren.",
  meta:"3 2\nRepetido",sol:leerJSON+'doc = json.loads(\'{"tareas":[{"id":8},{"id":0},{"id":8}]}\')\nids = [t["id"] for t in doc["tareas"]]\nprint(len(ids), len(set(ids)))\nif len(ids) != len(set(ids)):\n    print("Repetido")',
  orientacion:"Compara cuántos elementos hay antes y después de formar un conjunto.",pista:"Incluye el ID cero. Evita filtrar por la verdad del número.",
  quiz:[entrada+'print(len(doc["tareas"]), len(doc["talleres"]))',"¿Qué cuenta el programa antes de consultar SQLite?",["3 0","2 1","3 3"],0,"Solo cuenta entradas del ejemplo. Todavía no sabe qué existe en las tablas."],
  reflexion:"¿Por qué revisar el JSON y aplicar el lote pueden dar respuestas distintas?",claves:["El lector verifica el contrato interno del archivo.","Para distinguir una repetición de un conflicto hace falta leer el destino."]},
{
  titulo:"Alta, coincidencia o conflicto",
  pregunta:"¿Qué haces cuando el ID ya existe?",
  problema:"La 81 guardada se llama Revisar diseño y está hecha. El archivo propone Revisar citas como pendiente con el mismo ID. Reemplazar la fila borraría una decisión del turno anterior.",
  teoria:[
    "La clave permite encontrar la fila que debe compararse. Una búsqueda con `WHERE id = ?` y `fetchone()` devuelve None si falta. En ese caso se puede insertar y contar una alta.",
    "Si la fila existe, compara sus valores en un orden fijo. En este esquema son título, prioridad, estado y código de taller. El controlador devuelve 0 y 1 para el estado. En Python esos valores se comparan como iguales a False y True, respectivamente.",
    "En esta migración una coincidencia exacta deja la fila intacta. Si algún campo persistido difiere, se interrumpe el lote indicando el ID. Es una decisión del proyecto para evitar sobrescribir cambios locales sin una revisión.",
    "`INSERT OR IGNORE` puede ocultar una diferencia importante. `REPLACE` puede sustituir la fila anterior. Consultar y comparar permite informar de las tres situaciones y conservar la versión que ya estaba confirmada."
  ],
  partes:[["anterior = ","La fila almacenada o None si falta."],['db.execute("SELECT title FROM tareas WHERE id = ?", ',"La consulta busca por ID. Aquí se compara solo el título para aislar la idea."],["(n,)).fetchone()","El ID se pasa por separado y fetchone devuelve como máximo una fila."]],
  ejemplo:comparar+'guardada = ("Revisar diseño", 1)\nprint(decidir(None, ("Editar guía", False)))\nprint(decidir(guardada, ("Revisar diseño", True)))\nprint(decidir(guardada, ("Revisar citas", False)))',
  salida:"alta\nigual\nconflicto",
  pasos:[["1 · Ausencia","La primera comparación no tiene una fila anterior."],["2 · Coincidencia","El título coincide y 1 equivale al booleano True al comparar."],["3 · Conflicto","Incluso con el mismo ID, un título o un estado diferente exige revisión."]],
  cambios:[
    ["Solo cambia el taller",comparar+'print(decidir(("Leer", None), ("Leer", "T03")))',"conflicto","Una tarea libre y otra vinculada representan situaciones distintas."],
    ["Un campo externo al esquema",comparar+'a = {"nombre": "Datos", "cupos": 4}\nb = {"nombre": "Datos", "cupos": 5}\nprint(decidir((a["nombre"],), (b["nombre"],)))',"igual","Para un mismo código, talleres solo persiste el nombre. Los cupos permanecen en los documentos de origen."]],
  error:['anterior = ("Leer", "alta")\nnueva = ("Leer", "baja")\nprint(anterior[0] == nueva[0])',"True oculta un cambio de prioridad","Compara las tuplas completas con las columnas en el mismo orden."],
  puente:"Toma agregar_taller como ejemplo. Tu función agregar_tarea debe devolver True o False y señalar un conflicto con ValueError. La confirmación se decidirá al terminar el lote.",
  lab:"Define decidir(anterior, nueva) para distinguir alta, igual y conflicto. Compara la tupla ('Leer', True) con una fila ausente, con ('Leer', 1) y con ('Leer', 0). Imprime una decisión por línea.",
  meta:"alta\nigual\nconflicto",sol:comparar+'for anterior in [None, ("Leer", 1), ("Leer", 0)]:\n    print(decidir(anterior, ("Leer", True)))',
  orientacion:"En el primer caso no hay una versión anterior.",pista:"Comprueba is None antes de comparar la tupla completa.",
  quiz:[comparar+'print(decidir(("Leer", "alta", 0, None), ("Leer", "alta", False, "T03")))',"¿Qué decisión toma?",["alta","igual","conflicto"],2,"El estado equivale a False, pero el nuevo código cambia la relación."],
  reflexion:"¿Por qué la regla del proyecto rechaza el mismo ID con otro estado?",claves:["La agenda pudo cambiar después de exportar el JSON.","El conflicto permite revisar la diferencia antes de alterar la tarea guardada."]},
{
  titulo:"Una transacción por lote",
  pregunta:"¿En qué momento se vuelve definitivo un cambio?",
  problema:"La conexión ya ve las tareas nuevas 90 y 91. Falta revisar la última fila. Si confirmas ahora, ¿podrás retirar también las primeras dos si la última falla?",
  teoria:[
    "Una transacción reúne operaciones que deben tener un único desenlace. En esta unidad la frontera es el lote entero, desde la primera comparación con la base hasta la última tarea. El término atomicidad significa que se confirma todo el grupo o se deshacen sus cambios.",
    "En la configuración de sqlite3 que usa el curso, `with db:` gestiona la salida de una transacción, pero entrar al bloque no la inicia por sí solo. Usamos `BEGIN IMMEDIATE` con la conexión libre para iniciar la transacción de escritura antes de leer el destino.",
    "El resto de las funciones reciben esa misma conexión. Primero recorre los talleres porque una tarea nueva puede necesitarlos. Después procesa las tareas. Un commit dentro de cualquiera de los bucles partiría la operación en grupos independientes.",
    "La conexión puede consultar sus propios cambios provisionales. Al salir normalmente del bloque se confirman. Si la conexión ya traía trabajo pendiente, la plantilla se detiene antes de empezar para evitar confirmarlo por accidente."
  ],
  partes:[["with db:","La conexión gestionará el cierre de la transacción al salir."],['\n    db.execute(',"La sangría sitúa la instrucción dentro del bloque."],['"BEGIN IMMEDIATE")',"Solicita iniciar la escritura al principio, antes de comparar las filas."]],
  ejemplo:ensayo('with db:\n    db.execute("BEGIN IMMEDIATE")\n    '+insertar+'\n    print(db.in_transaction)\nprint(db.in_transaction)\n'+leer),
  salida:"True\nFalse\n[(81,), (90,)]",
  pasos:[["1 · Preparar","La 81 se confirmó en un turno anterior."],["2 · Agrupar","La 90 se inserta con una transacción activa. Todavía puede deshacerse."],["3 · Salir","Al terminar sin excepciones queda confirmada la 90. La conexión sigue disponible."]],
  cambios:[
    ["Solo entrar al bloque",ensayo('with db:\n    print(db.in_transaction)'),"False","La conexión de este ejemplo estaba libre. Entrar en with no ejecutó BEGIN."],
    ["Dos altas juntas",ensayo(bloque(91)+'\n'+leer),"[(81,), (90,), (91,)]","Ambas altas forman parte del mismo bloque y se confirman juntas."]],
  error:[ensayo('db.execute("BEGIN IMMEDIATE")\ndb.execute("BEGIN IMMEDIATE")'),"OperationalError al intentar abrir otra transacción dentro de la primera","Deja el inicio del lote en una sola función. Las operaciones de fila usan la misma conexión sin abrir otra transacción."],
  puente:"En aplicar_lote procesa primero T05 y T03. Si T03 ya coincide cuenta solo el taller nuevo. Mantén los dos bucles dentro del mismo with y devuelve los totales al salir.",
  lab:"Crea una tabla en memoria y empieza con una conexión sin cambios pendientes. Imprime db.in_transaction antes de entrar en with db, después de BEGIN IMMEDIATE dentro del bloque y al salir normalmente. Usa una línea por estado.",
  meta:"False\nTrue\nFalse",sol:ensayo('print(db.in_transaction)\nwith db:\n    db.execute("BEGIN IMMEDIATE")\n    print(db.in_transaction)\nprint(db.in_transaction)'),
  orientacion:"Separa el estado de la conexión del número de filas.",pista:"La segunda lectura va dentro del bloque. Devuelve la tercera al nivel de la primera.",
  quiz:[ensayo('with db:\n    db.execute("BEGIN IMMEDIATE")\n    '+insertar+'\n    print(db.in_transaction)\nprint(db.in_transaction)'),"¿Qué se ve antes y después de salir?",["False y False","True y False","True y True"],1,"Dentro del bloque la transacción está activa. Al salir con éxito ya terminó."],
  reflexion:"¿Por qué la misma conexión debe recibir talleres y tareas?",claves:["Cada conexión gestiona sus propias transacciones.","Una sola transacción permite deshacer el taller nuevo si falla una tarea posterior."]},
{
  titulo:"Revertir un fallo",
  pregunta:"¿Qué se deshace cuando falla la última fila?",
  problema:"La 90 entró, pero la 81 ya existe. SQLite rechaza esa última instrucción. Queda por decidir qué ocurre con la 90.",
  teoria:[
    "Una instrucción rechazada puede dejar pendientes otras escrituras de la misma transacción. Para deshacer el grupo completo se necesita una reversión, también llamada rollback. Las filas confirmadas antes de comenzar quedan fuera de esa reversión.",
    "Con `with db:` y una transacción activa, deja que el error salga del bloque. La conexión revierte el trabajo pendiente antes de que el except exterior lo atienda. Esto funciona tanto con una restricción de SQLite como con el ValueError de tu comparador.",
    "Si capturas la excepción dentro del bloque y continúas como si todo hubiera ido bien, el bloque puede confirmar las escrituras anteriores al fallo. Presta atención a la sangría del try y a la posición de except.",
    "Una reversión actúa sobre la transacción actual. No recupera un archivo borrado ni una fila que ya confirmaste en otro turno. Para saber qué se conservó, vuelve a consultar los ID."
  ],
  partes:[["try:","El intento abarca la transacción completa."],["\n    with db:","Un error debe atravesar el límite del bloque para activar la reversión."],["\n        ejecutar_lote(db)","Si aquí se propaga una excepción, el except exterior se ejecutará tras la salida de with."]],
  ejemplo:ensayo(intentar()+leer),
  salida:"Revertido\n[(81,)]",
  pasos:[["1 · Cambiar","La 90 se añade dentro de la transacción."],["2 · Fallar","El ID 81 repetido provoca IntegrityError. En este ejemplo aislamos una restricción de SQLite."],["3 · Recuperar","El error sale de with. La 90 desaparece y la 81 anterior permanece."]],
  cambios:[
    ["Una excepción de Python",ensayo('try:\n    with db:\n        '+insertar+'\n        raise ValueError("Conflicto")\nexcept ValueError:\n    print("Revisión")\n'+leer),"Revisión\n[(81,)]","También se revierten los cambios cuando la excepción nace en tu propio código."],
    ["Sin choque",ensayo(intentar(91)+leer),"[(81,), (90,), (91,)]","Al usar otro ID, ambas inserciones se confirman."]],
  error:[ensayo('with db:\n    '+insertar+'\n    try:\n        db.execute("INSERT INTO tareas VALUES (81)")\n    except sqlite3.IntegrityError:\n        pass\n'+leer),"La 90 quedó confirmada aunque el segundo INSERT falló","Captura fuera del with o vuelve a lanzar el error. Al ocultarlo, el bloque terminó normalmente."],
  puente:"El ensayo con conflicto debe terminar con cinco tareas y cuatro talleres. T05 también debe desaparecer, aunque su inserción fuera válida. La 72 queda pendiente como antes.",
  lab:"En una base en memoria guarda y confirma la tarea 81. Dentro de una misma transacción inserta 90 y después intenta insertar 81 otra vez. Captura IntegrityError fuera del bloque e imprime los ID restantes con fetchall y ORDER BY.",
  meta:"[(81,)]",sol:ensayo('try:\n'+sangrar(bloque())+'\nexcept sqlite3.IntegrityError:\n    '+leer),
  orientacion:"La primera 81 debe quedar confirmada antes del ensayo.",pista:"Coloca el with dentro del try. Haz la consulta cuando ya haya salido la excepción.",
  quiz:[ensayo(intentar()+'print(db.in_transaction)'),"¿Qué líneas se imprimen?",["Revertido y False","Revertido y True","Solo True"],0,"La excepción ya atravesó el bloque. En ese momento el lote dejó de estar activo."],
  reflexion:"¿Qué diferencia habría si confirmaras después de insertar la 90?",claves:["La 90 pertenecería a una transacción ya terminada.","El fallo de la 81 no podría revertir esa confirmación anterior."]},
{
  titulo:"Registrar el motivo",
  pregunta:"¿Cómo averiguará el siguiente turno qué falló?",
  problema:"La agenda quedó intacta. Al día siguiente nadie recuerda si falló el formato del JSON o si el ID 81 estaba ocupado. Quieres conservar una pista útil sin copiar todo el archivo.",
  teoria:[
    "Un registro de errores deja constancia del tipo de fallo y de su motivo. Para un conflicto alcanza con la clase del error y el identificador de la fila. Evita copiar el documento completo o información personal.",
    "Una anotación guardada en la misma transacción que se revierte también se perdería. En este proyecto se usa un archivo separado y se escribe después de salir del bloque transaccional. El modo `a` añade al final y conserva los intentos anteriores.",
    "`except ... as error` da un nombre a la excepción. Después de registrarla, `raise` sin argumentos vuelve a lanzar la misma excepción. La terminal puede comunicar el fallo y el programa que la llamó puede distinguirlo de un éxito con cero altas.",
    "Cubre tanto la lectura como la aplicación. Un JSON roto puede fallar antes de abrir la transacción. Limita la captura a los errores que el programa sabe informar. Un fallo también puede impedir escribir el propio registro, por ejemplo si falta espacio en disco."
  ],
  partes:[["except (ValueError, sqlite3.Error) ","Agrupa dos familias de errores previstos."],["as error:","Da acceso a la excepción que acaba de producirse."],["\n    raise","Después de registrar, propaga el error original."]],
  ejemplo:anotar+'    registrar(ruta, "JSON incompleto")\n    registrar(ruta, "Conflicto en tarea 81")\n    print(ruta.read_text(encoding="utf-8").splitlines())',
  salida:"['JSON incompleto', 'Conflicto en tarea 81']",
  pasos:[["1 · Crear","La primera apertura en modo a crea el archivo si falta."],["2 · Añadir","El salto de línea separa cada intento. La segunda escritura conserva la primera."],["3 · Leer","splitlines recupera los dos motivos en orden sin los saltos finales."]],
  cambios:[
    ["Mantener la señal de fallo",'def cargar():\n    try:\n        raise ValueError("Conflicto en tarea 81")\n    except ValueError as error:\n        print(type(error).__name__)\n        raise\n\ntry:\n    cargar()\nexcept ValueError as error:\n    print(error)',"ValueError\nConflicto en tarea 81","El llamador recibe el error aunque la función ya lo haya registrado."],
    ["Un error antes de escribir",leerJSON+'try:\n    json.loads("{")\nexcept ValueError as error:\n    print(type(error).__name__)',"JSONDecodeError","El error de sintaxis de JSON es una subclase de ValueError."]],
  error:[anotar.replace('open("a"','open("w"')+'    registrar(ruta, "Primer fallo")\n    registrar(ruta, "Segundo fallo")\n    print(ruta.read_text(encoding="utf-8").splitlines())',"Solo queda el segundo fallo","El modo w trunca el archivo al abrirlo. Usa a para añadir una línea por intento."],
  puente:"La plantilla incluye registrar_error. Llámala una vez desde migrar al capturar ValueError, OSError, sqlite3.Error u OverflowError. Este último puede aparecer si un entero excede el rango de SQLite.",
  lab:"En una carpeta temporal escribe en errores.log dos líneas en modo a con los textos Fallo 7 y Fallo 9. Lee el archivo en UTF-8 e imprime el número de líneas y el último motivo en una sola línea.",
  meta:"2 Fallo 9",sol:anotar+'    registrar(ruta, "Fallo 7")\n    registrar(ruta, "Fallo 9")\n    lineas = ruta.read_text(encoding="utf-8").splitlines()\n    print(len(lineas), lineas[-1])',
  orientacion:"Haz dos aperturas para comprobar que se conserva la primera línea.",pista:"Usa splitlines y después el índice -1.",
  quiz:['def intento():\n    try:\n        raise ValueError("81")\n    except ValueError:\n        print("Anotado")\n        raise\n\ntry:\n    intento()\nexcept ValueError:\n    print("Falló")',"¿Qué llega a la terminal?",["Solo Anotado","Solo Falló","Anotado y después Falló"],2,"El raise comunica la excepción al bloque exterior."],
  reflexion:"¿Qué problema tendría devolver (0, 0) después de registrar un error?",claves:["La terminal podría presentar el fallo como una repetición exitosa.","El llamador necesita una señal clara para saber que debe revisar el origen."]},
{
  titulo:"Reintentar sin duplicar",
  pregunta:"¿Qué pasa si ejecutas dos veces el mismo comando?",
  problema:"La terminal se cerró antes de que vieras el resultado. No sabes si la importación terminó. Volver a ejecutarla debería ser seguro incluso si ya se confirmó.",
  teoria:[
    "Una operación es idempotente respecto a los datos cuando repetirla con la misma entrada deja el mismo estado que ejecutarla una vez. Los mensajes y contadores pueden cambiar. La primera ejecución añade filas y la segunda puede informar cero altas.",
    "La tarea se identifica por ID. Dos filas pueden llamarse Leer notas y ser independientes. Al comparar, ignora el orden de los diccionarios y usa el orden de las columnas que definiste en el esquema.",
    "Cuenta únicamente las inserciones reales. Si T03 existe y coincide, no lo vuelvas a escribir. Una consulta de las filas guardadas es más útil que deducir las altas a partir del largo del archivo.",
    "Distingue repetir de cambiar el origen. Si un registro difiere, la regla del proyecto es detenerse. Solo asigna otro ID cuando hayas confirmado que se trata de una tarea distinta. En este ejercicio el equipo confirmó que Revisar citas es una tarea nueva."
  ],
  partes:[["if agregar_tarea(","La función devuelve True solo para una fila nueva."],["db, tarea):","Se usan la conexión activa y el registro validado."],["\n    altas += 1","La coincidencia devuelve False y deja el contador igual."]],
  ejemplo:contar+'agenda = {81: "Revisar diseño"}\nlote = [(90, "Editar guía"), (92, "Revisar citas")]\nprint(incorporar(agenda, lote))\nprint(incorporar(agenda, lote))\nprint(sorted(agenda))',
  salida:"2\n0\n[81, 90, 92]",
  pasos:[["1 · Aplicar","Los dos ID del lote faltan. Cada alta suma uno."],["2 · Repetir","Ambos ID ya tienen el mismo contenido. El segundo contador empieza y termina en cero."],["3 · Verificar","Quedan los tres ID. Este modelo con diccionarios aísla el conteo y no implementa la reversión de SQLite."]],
  cambios:[
    ["Coincidencia parcial",contar+'agenda = {90: "Editar guía"}\nprint(incorporar(agenda, [(90, "Editar guía"), (91, "Leer notas")]))',"1","Una fila igual y otra nueva producen una sola alta."],
    ["Mismo título, dos tareas",contar+'agenda = {}\nprint(incorporar(agenda, [(49, "Leer notas"), (63, "Leer notas")]))',"2","Los ID son distintos. El título no es una clave."]],
  error:[contar+'agenda = {81: "Revisar diseño"}\nincorporar(agenda, [(81, "Revisar citas")])',"ValueError porque otra tarea ya ocupa el ID 81","Comprueba el origen. En la muestra el equipo reservó el ID 92 para la nueva tarea. Si en realidad es una actualización, hace falta otra política."],
  puente:"El archivo corregido cambia únicamente el ID de Revisar citas. La primera aplicación añade un taller y tres tareas. En la segunda no cambia ninguna fila. El registro conserva el conflicto anterior.",
  lab:"Parte de una agenda con ID 8 y título Guía. Aplica dos veces un lote con (8, Guía) y (9, Guía). Cuenta solo las altas e imprime en una línea las altas de cada intento y el total final de tareas.",
  meta:"1 0 2",sol:contar+'agenda = {8: "Guía"}\nlote = [(8, "Guía"), (9, "Guía")]\nprimera = incorporar(agenda, lote)\nsegunda = incorporar(agenda, lote)\nprint(primera, segunda, len(agenda))',
  orientacion:"El contador se inicia en cero en cada llamada. La agenda sí se conserva.",pista:"Comprueba si el ID ya existe antes de añadirlo al diccionario.",
  quiz:[contar+'agenda = {0: "A"}\nlote = [(0, "A"), (8, "A")]\nprint(incorporar(agenda, lote), incorporar(agenda, lote))',"¿Qué indican los dos contadores?",["2 0","1 0","1 1"],1,"El ID cero ya existía. Solo se añade la 8 en el primer intento."],
  reflexion:"¿Por qué los contadores distintos son compatibles con la idempotencia?",claves:["Los contadores describen el trabajo de cada ejecución.","Las filas finales conservan los mismos valores e ID después de repetir."]},
{
  titulo:"Comprobar la recuperación",
  pregunta:"¿Qué prueba que puedes volver mañana?",
  problema:"Tras corregir el lote ves ocho tareas. ¿Puedes demostrar que la 81 mantiene sus datos, que la 72 sigue libre y que las altas sobrevivieron al cierre?",
  teoria:[
    "Separa la comprobación en tres momentos. Antes del intento anota el estado confirmado. Después del fallo comprueba que ese estado se mantuvo. Tras corregir, vuelve a leer y compara tanto las filas anteriores como las nuevas.",
    "Abre una conexión nueva al mismo archivo. Así compruebas que la salida no depende de objetos en memoria ni de cambios todavía pendientes en la conexión que escribió.",
    "El informe de pendientes es solo una vista. La tarea 91 se importa hecha y queda fuera de esa consulta. Usa el ID para comprobar su estado o consulta el informe de hechas de la copia. Cuenta por separado los talleres.",
    "Revertir un lote fallido conserva lo que ya estaba confirmado. Restaurar desde una copia es otra operación, necesaria si se pierde o se daña el archivo. Aquí trabajamos con una copia para que puedas repetir la prueba sin arriesgar tu entrega de la 04."
  ],
  partes:[["with closing(","La segunda conexión también debe cerrarse."],["sqlite3.connect(ruta)","Vuelve a abrir exactamente el archivo de la prueba."],[") as otra:","La siguiente lectura usa un objeto distinto del que escribió."]],
  ejemplo:reabrir("rollback"),salida:"[(81,)]",
  pasos:[["1 · Punto de partida","La 81 queda confirmada antes de intentar una nueva alta."],["2 · Revertir","La 90 se revierte y la conexión se cierra."],["3 · Contrastar","La segunda conexión ve únicamente la 81. El directorio se limpia al terminar."]],
  cambios:[
    ["Confirmar el segundo cambio",reabrir(),"[(81,), (90,)]","Al confirmar la segunda escritura las dos filas sobreviven."],
    ["Comparar más que el total",'antes = {81: ("Diseño", True)}\ndespues = {81: ("Citas", False)}\nprint(len(antes) == len(despues), antes == despues)',"True False","El mismo número de filas puede esconder una sustitución."]],
  error:[ensayo('db.commit()\nwith closing(sqlite3.connect(":memory:")) as otra:\n    print(otra.execute("SELECT id FROM tareas").fetchall())'),"OperationalError porque la segunda base está vacía","Cada conexión a :memory: abre aquí su propia base. Para comprobar la recuperación vuelve a abrir una ruta de archivo compartida."],
  puente:"La misión termina en otra carpeta. Al ejecutar estado desde labs la terminal busca la misma copia por una ruta relativa al módulo. Guarda tus pruebas para convertirlas en casos automáticos en la unidad 06.",
  lab:"En un archivo temporal confirma la tarea 81, añade la 90 y revierte solo la segunda escritura. Cierra, reabre el archivo y muestra en una línea el número de filas y el ID que queda.",
  meta:"1 81",sol:reabrir("rollback").replace('print(otra.execute("SELECT id FROM tareas ORDER BY id").fetchall())','filas = otra.execute("SELECT id FROM tareas ORDER BY id").fetchall()\n        print(len(filas), filas[0][0])'),
  orientacion:"Usa un directorio temporal que siga existiendo mientras haces la segunda consulta.",pista:"Después de confirmar la 81, llama a rollback antes de cerrar la primera conexión.",
  quiz:[reabrir(),"¿Qué se recupera desde otra conexión?",["[(81,), (90,)]","[(90,)]","[]"],0,"Las dos escrituras fueron confirmadas antes del cierre."],
  reflexion:"¿Qué guardarías como evidencia de que el segundo intento fue seguro?",claves:["El resultado del primer fallo, el motivo y una lectura que demuestre que el estado anterior se conservó.","Una lectura posterior al éxito y otra tras repetir, con los mismos datos y cero altas nuevas."]}
];

export const extraMigracion={
  lab:"Crea una tabla de libros con ID entero como clave y título obligatorio. Confirma (7, Atlas). Ensaya un lote con (9, Luz) y (7, Otra). Ante el conflicto revierte el lote entero. Corrige el último ID a 10, aplica el lote y repítelo. Imprime en líneas separadas los ID después del fallo, las altas de cada intento correcto en una línea y los ID finales ordenados.",
  meta:"[7]\n2 0\n[7, 9, 10]",
  orientacion:"Separa una función que aplica un lote de otra que consulta los ID. Captura el error fuera de la transacción.",
  pista:"Compara fetchone con None y luego con (titulo,). Si difieren, lanza ValueError. Reinicia el contador al empezar cada lote.",
  sol:inicio+'def aplicar(db, lote):\n    altas = 0\n    with db:\n        db.execute("BEGIN IMMEDIATE")\n        for n, titulo in lote:\n            fila = db.execute("SELECT titulo FROM libros WHERE id = ?", (n,)).fetchone()\n            if fila is None:\n                db.execute("INSERT INTO libros VALUES (?, ?)", (n, titulo))\n                altas += 1\n            elif fila != (titulo,):\n                raise ValueError(f"Conflicto en libro {n}")\n    return altas\n\ndef ids(db):\n    return [f[0] for f in db.execute("SELECT id FROM libros ORDER BY id")]\n\nwith closing(sqlite3.connect(":memory:")) as db:\n    db.execute("CREATE TABLE libros (id INTEGER PRIMARY KEY, titulo TEXT NOT NULL)")\n    aplicar(db, [(7, "Atlas")])\n    try:\n        aplicar(db, [(9, "Luz"), (7, "Otra")])\n    except ValueError:\n        print(ids(db))\n    lote = [(9, "Luz"), (10, "Otra")]\n    print(aplicar(db, lote), aplicar(db, lote))\n    print(ids(db))'
};
