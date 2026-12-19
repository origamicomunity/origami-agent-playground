// Ejemplos independientes para el Python del entorno de la unidad 06.
const sangrar=s=>s.split("\n").map(l=>l?"    "+l:"").join("\n");
const temporal='from pathlib import Path\nfrom tempfile import TemporaryDirectory\n\n';
const carpeta=texto=>temporal+'with TemporaryDirectory() as tmp:\n'+sangrar('ruta = Path(tmp) / "agenda.json"\n'+texto);
const guardar='ruta.write_text("[72, 81]", encoding="utf-8")';
const leer='ruta.read_text(encoding="utf-8")';
const sql='import sqlite3\nfrom contextlib import closing\n';
const reapertura=operacion=>sql+temporal+'with TemporaryDirectory() as tmp:\n    ruta = Path(tmp) / "agenda.db"\n    with closing(sqlite3.connect(ruta)) as db:\n        db.execute("CREATE TABLE tareas (id INTEGER)")\n        db.commit()\n        db.execute("INSERT INTO tareas VALUES (72)")\n        print(db.execute("SELECT COUNT(*) FROM tareas").fetchone()[0])\n        '+operacion+'\n    with closing(sqlite3.connect(ruta)) as otra:\n        print(otra.execute("SELECT COUNT(*) FROM tareas").fetchone()[0])';
const prueba='def test_libre(tarea):\n    assert tarea["taller_id"] is None\n\n';
const marcas='import pytest\n\n@pytest.mark.parametrize("medio", ["json", "sqlite"])\ndef test_nombre(medio):\n    assert medio in ("json", "sqlite")\n    print(medio)\n\n';
const rechazo='import pytest\n\ndef importar(n):\n    if n == 81:\n        raise ValueError("Conflicto en tarea 81")\n    return n\n\n';
const repetir='def agregar(ids, lote):\n    antes = len(ids)\n    ids.update(lote)\n    return len(ids) - antes\n\nids = {72, 81}\n';
const respaldo=sql+temporal+'with TemporaryDirectory() as tmp:\n    raiz = Path(tmp)\n    base = raiz / "agenda.db"\n    copia = raiz / "copia.db"\n    nueva = raiz / "otra.db"\n    with closing(sqlite3.connect(base)) as db:\n        db.execute("CREATE TABLE tareas (id INTEGER)")\n        db.execute("INSERT INTO tareas VALUES (90)")\n        db.commit()\n        with closing(sqlite3.connect(copia)) as destino:\n            db.backup(destino)\n    base.rename(raiz / "apartada.db")\n';

export const temasPruebas=[
{
  titulo:"Un entorno para el proyecto",
  pregunta:"¿Qué Python va a ejecutar tus pruebas?",
  problema:"Ayer importaste tres tareas. Hoy otra persona quiere repetir el ensayo en su equipo y recibe ModuleNotFoundError al importar pytest. ¿Qué le falta para empezar?",
  teoria:[
    "Hasta aquí trabajaste con herramientas que vienen con Python, como json y sqlite3. pytest es un paquete externo. Para que otra persona pueda repetir tu prueba necesita saber dónde instalarlo y con qué intérprete ejecutarlo.",
    "Un entorno virtual es una carpeta que contiene el acceso a un intérprete y sus propios paquetes. Desde la raíz del proyecto, `python -m venv .venv` crea ese entorno. La opción `-m` le pide a ese Python que ejecute un módulo. Usa python3 en macOS o Linux y py -3 en Windows.",
    "Después elige el ejecutable dentro de .venv. Úsalo tanto para `-m pip install -r requirements-dev.txt` como para `-m pytest`. El archivo declara el intervalo de versiones de pytest que admite el curso. En Práctica verás los comandos completos de tu sistema.",
    "Dentro del entorno, `sys.prefix` señala su carpeta y `sys.base_prefix` la instalación de partida. Que sean distintos confirma que entraste en un entorno virtual. Para saber cuál, consulta `sys.executable`. Al entregar el proyecto compartes los requisitos y cada persona reconstruye su entorno."
  ],
  partes:[["sys.prefix","Carpeta del entorno que ejecuta este archivo."],[" != ","La comparación pregunta si son diferentes."],["sys.base_prefix","Instalación de Python desde la que se creó el entorno."]],
  ejemplo:'import sys\nimport pytest\n\nprint(sys.prefix != sys.base_prefix)\nprint(pytest.__name__)',salida:"True\npytest",
  pasos:[["1 · Elegir","El ejemplo se ejecuta con el Python de .venv después de instalar los requisitos."],["2 · Importar","Python localiza sys y el paquete pytest. Si falla la segunda línea todavía no se han ejecutado tus pruebas."],["3 · Identificar","True confirma el entorno y el nombre del módulo confirma que se pudo importar."]],
  cambios:[
    ["Comprobar una versión mínima",'import sys\nprint(sys.version_info[:2] >= (3, 11))',"True","Se comparan los dos números principales. El material requiere Python 3.11 o posterior."],
    ["Buscar sin importar",'from importlib.util import find_spec\nprint(find_spec("pytest") is not None)',"True","El intérprete del entorno encuentra el paquete después de instalarlo. Esto aún no ejecuta una prueba."]],
  error:['import pytest_local_de_mi_agenda',"ModuleNotFoundError","Lee el nombre del módulo que falta. Si es pytest, revisa la ruta del intérprete e instala los requisitos con ese mismo Python. Corrige también cualquier error de escritura."],
  puente:"En la carpeta persistencia-06 crea .venv una sola vez. Si el servidor de la guía ya está abierto, puedes dejarlo en su terminal. Ejecuta las pruebas en otra terminal con el Python del entorno.",
  lab:"Importa sys y pytest. Imprime si estás en un entorno virtual y después, en otra línea, el nombre del módulo de pruebas. Usa el intérprete de .venv.",
  meta:"True\npytest",sol:'import sys\nimport pytest\n\nprint(sys.prefix != sys.base_prefix)\nprint(pytest.__name__)',
  orientacion:"Observa cómo se distinguen las dos rutas de sys.",pista:"Usa != y lee el atributo __name__ de pytest.",
  quiz:['a = "/curso/.venv"\nb = "/curso/.venv"\nprint(a != b)',"Si estas rutas representaran prefix y base_prefix, ¿qué imprimiría?",["True","False","pytest"],1,"Las cadenas coinciden. En este ejemplo la comparación no detecta un entorno virtual."],
  reflexion:"¿Qué revisarías si pip indica que pytest está instalado y tu prueba no lo encuentra?",claves:["Compararía la ruta de sys.executable con la de mi entorno.","Repetiría la instalación y la ejecución usando el mismo ejecutable de .venv."]},
{
  titulo:"Una prueba que puede fallar",
  pregunta:"¿Qué diferencia hay entre ver un resultado y comprobarlo?",
  problema:"En pantalla aparecen dos tareas llamadas Revisar diseño. Alguien enlaza por error la 72 a T03 y la terminal sigue imprimiendo dos títulos iguales. ¿Qué condición detectaría el cambio?",
  teoria:[
    "Una prueba expresa una promesa del programa. Prepara un dato cuyo resultado conozcas, ejecuta una operación y compara lo obtenido con lo que debería suceder. Una condición concreta puede señalar la primera diferencia aunque el informe tenga cientos de líneas.",
    "En un archivo como `test_persistencia.py`, pytest descubre las funciones que empiezan por `test_`. Una instrucción `assert` deja continuar si la condición se cumple y lanza AssertionError si falla. pytest identifica el caso y suele mostrar los dos valores.",
    "Empieza observando un fallo que entiendas. Si esperabas detectar una relación incorrecta pero falta un módulo, todavía no llegaste a comprobar la relación. Lee primero el nombre del caso y la línea que detuvo la ejecución.",
    "En estos ejemplos llamamos a la función a mano para ver su efecto en una terminal normal. En el proyecto la invoca pytest. Usa assert para probar un comportamiento. Las validaciones que protegen los datos de la aplicación siguen lanzando errores explícitos."
  ],
  partes:[["assert ","Detiene este caso si la expresión es falsa."],['tarea["taller_id"] ',"Lee la referencia que devolvió la agenda."],["is None","Una tarea libre debe tener el valor especial None."]],
  ejemplo:prueba+'test_libre({"id": 72, "taller_id": None})\nprint("72 libre")',salida:"72 libre",
  pasos:[["1 · Preparar","La 72 tiene taller_id igual a None."],["2 · Comprobar","La expresión es verdadera y la función llega al final."],["3 · Continuar","Solo ahora se imprime el mensaje. Un assert correcto por sí solo es silencioso."]],
  cambios:[
    ["Un dato incorrecto",prueba+'try:\n    test_libre({"id": 72, "taller_id": "T03"})\nexcept AssertionError:\n    print("Vínculo inesperado")',"Vínculo inesperado","Aquí capturamos el fallo para ilustrarlo. En tu archivo de pruebas deja que pytest reciba la excepción."],
    ["Un ID ausente",'agenda = {72: {"completed": False}}\nassert agenda.get(999) is None\nprint(agenda[72]["completed"])',"False","Encontrar una tarea pendiente es distinto de consultar una tarea que falta."]],
  error:['tarea = {"id": 72, "taller_id": "T03"}\nassert tarea == tarea\nprint("Pasó")',"Una comprobación vacía","Comparar el resultado consigo mismo deja pasar el vínculo equivocado. Elige una expectativa independiente, por ejemplo que la 72 esté libre."],
  puente:"En test_consulta vas a distinguir los ID 72 y 81 por sus estados y sus referencias. Después consultarás el ID 999. La misma prueba debe descubrir si algún medio devuelve una tarea al azar.",
  lab:"Prepara un diccionario con la tarea 8 pendiente y sin taller. Comprueba las dos condiciones con assert y, solo después, imprime 8 pendiente.",
  meta:"8 pendiente",sol:'tarea = {"id": 8, "completed": False, "taller_id": None}\nassert tarea["completed"] is False\nassert tarea["taller_id"] is None\nprint(tarea["id"], "pendiente")',
  orientacion:"Usa valores explícitos para distinguir None de False.",pista:"Comprueba completed con is False y taller_id con is None.",
  quiz:['def test_estado():\n    assert 72 == 81\n\nprint("Listo")',"Al ejecutar el archivo directamente con Python, ¿qué aparece?",["AssertionError","Nada","Listo"],2,"El archivo define la función y nunca la llama. pytest sí podría descubrirla y ejecutarla."],
  reflexion:"Una prueba siempre pasa. ¿Cómo averiguas si protege una regla?",claves:["Cambio solo el dato que debería romper la regla en una copia de prueba.","Compruebo que falle por el motivo previsto y que pase al restaurar el dato correcto."]},
{
  titulo:"Datos temporales",
  pregunta:"¿Cómo pruebas una escritura sin tocar tu agenda?",
  problema:"Tu prueba completa la 72. En el segundo intento falla porque la encuentra hecha desde el inicio. ¿Quién preparó los datos del segundo intento?",
  teoria:[
    "Una prueba aislada puede ejecutarse sola, en otro orden o dos veces seguidas. Cada caso necesita un punto de partida conocido. Compartir una ruta como datos/agenda.json permite que un caso reciba los cambios del anterior.",
    "Una fixture es una función que prepara algo para una prueba. Con `@pytest.fixture` registras la función vault. Cuando pytest encuentra el argumento vault en una prueba, llama a esa función y le entrega su resultado.",
    "`tmp_path` es una fixture de pytest que proporciona un objeto Path distinto para cada caso. Nuestra función vault lo recibe y crea un Escenario. Copia las muestras y prepara una base nueva. Los archivos temporales de pytest pueden conservarse durante varias ejecuciones para investigar errores.",
    "El ejemplo de terminal usa TemporaryDirectory para mostrar el mismo aislamiento sin lanzar pytest. Su bloque elimina la carpeta al salir. Dentro de un mismo caso usa la misma ruta para comprobar que el cambio sobrevivió al cierre."
  ],
  partes:[["ruta = ","Conserva la dirección elegida para este caso."],["Path(tmp) ","Convierte el nombre temporal en un objeto de ruta."],['/ "agenda.json"',"Crea una ruta hija. Todavía no escribe el archivo."]],
  ejemplo:carpeta('print(ruta.exists())\n'+guardar+'\nprint('+leer+')')+'\nprint(ruta.exists())',salida:"False\n[72, 81]\nFalse",
  pasos:[["1 · Antes","La carpeta temporal existe y el archivo aún falta."],["2 · Durante","La escritura y la lectura usan la misma ruta dentro del bloque."],["3 · Después","TemporaryDirectory elimina la carpeta al salir. El objeto ruta sigue existiendo en Python."]],
  cambios:[
    ["Mismo nombre, dos destinos",temporal+'with TemporaryDirectory() as a, TemporaryDirectory() as b:\n    ruta = Path(a) / "agenda.json"\n    '+guardar+'\n    print((Path(b) / "agenda.json").exists())',"False","La segunda carpeta no recibe el archivo de la primera."],
    ["Ruta compartida dentro del caso",carpeta(guardar+'\notra = ruta.parent / ruta.name\nprint(otra == ruta, otra.exists())'),"True True","Crear otro objeto Path con el mismo destino permite recuperar los datos guardados."]],
  error:[carpeta('print('+leer+')'),"FileNotFoundError","La carpeta nueva empieza vacía. Copia la muestra o escribe el estado inicial antes de leer."],
  puente:"Cada uno de los seis casos empieza con la 72 pendiente. Solo las dos sesiones de una misma prueba comparten la ruta elegida. Puedes estudiar la preparación en centro/ensayo.py.",
  lab:"Crea dos directorios temporales. Escribe el texto 81 en id.txt del primero. Imprime lo que lees del primero y si el archivo del mismo nombre existe en el segundo, en líneas separadas.",
  meta:"81\nFalse",sol:temporal+'with TemporaryDirectory() as a, TemporaryDirectory() as b:\n    uno = Path(a) / "id.txt"\n    uno.write_text("81", encoding="utf-8")\n    print(uno.read_text(encoding="utf-8"))\n    print((Path(b) / "id.txt").exists())',
  orientacion:"Compara los padres de las dos rutas.",pista:"Une cada Path con id.txt y escribe únicamente en la primera ruta.",
  quiz:[carpeta(guardar+'\nprint(ruta.exists())')+'\nprint(ruta.exists())',"¿Cuándo existe el archivo de TemporaryDirectory?",["True y después False","False en ambos momentos","True en ambos momentos"],0,"La primera consulta ocurre dentro del bloque y la segunda después de la limpieza."],
  reflexion:"¿Cuándo necesitas conservar la ruta y cuándo necesitas cambiarla?",claves:["Conservo la ruta al cerrar y reabrir una agenda en el mismo caso.","Cada prueba independiente recibe su propia carpeta y sus propias muestras."]},
{
  titulo:"Un contrato, dos medios",
  pregunta:"¿Por qué cuatro funciones producen seis casos?",
  problema:"El cambio de JSON a SQLite alteró cómo se guarda una tarea libre. Si escribes dos pruebas diferentes para la misma consulta, podrías olvidarte de verificar esa condición en una de ellas.",
  teoria:[
    "El contrato del repositorio define lo que puede observar quien lo usa. Al consultar 72 deben coincidir su identidad, estado y taller. El JSON representa la ausencia con null y SQLite con NULL. En ambos casos el código de Python espera None.",
    "Un decorador es una instrucción que se escribe encima de una función y se aplica al definirla. `@pytest.mark.parametrize` indica a pytest cómo repetir la misma prueba con datos distintos. El primer argumento nombra el parámetro y la lista enumera sus valores.",
    "Al recoger las pruebas, pytest genera un caso con medio igual a json y otro con sqlite. Ambos reciben su propio vault. Si falla solo el segundo, el nombre del caso termina en [sqlite]. Puedes investigarlo sin perder la información del primero.",
    "El ejemplo llama directamente a test_nombre para mostrar qué recibe la función. La repetición automática ocurre al ejecutar pytest. Reservamos la migración y la restauración para SQLite porque dependen de sus transacciones y de su mecanismo de copia."
  ],
  partes:[["@pytest.mark.parametrize(","Pide a pytest que cree casos para esta función."],['"medio", ',"El nombre debe coincidir con el argumento de la función."],['["json", "sqlite"])',"Cada valor origina un caso con preparación independiente."]],
  ejemplo:marcas+'test_nombre("json")\ntest_nombre("sqlite")',salida:"json\nsqlite",
  pasos:[["1 · Declarar","El decorador añade información para pytest."],["2 · Recibir","En cada llamada medio recibe una sola cadena."],["3 · Comparar","La misma condición se evalúa para los dos valores. pytest informa de cada caso por separado."]],
  cambios:[
    ["Llamada directa",marcas+'test_nombre("sqlite")',"sqlite","Una llamada normal ejecuta la función una vez con el valor que pasas."],
    ["Contar la batería",'medios = ["json", "sqlite"]\ncomunes = ["consulta", "reapertura"]\nsql = ["reversion", "entrega"]\nprint(len(comunes) * len(medios) + len(sql))',"6","Hay cuatro casos en común y dos específicos de SQLite."]],
  error:[marcas+'test_nombre()',"TypeError","El decorador no proporciona un argumento en una llamada manual. Pasa el medio o deja que pytest recoja la prueba."],
  puente:"En los retos 6.1 y 6.2, usa vault.repositorio(medio). Si escribes siempre json dentro de la función, los dos casos podrían ejercitar el mismo archivo aunque los nombres fueran diferentes.",
  lab:"Crea una función etiquetada con parametrize que reciba medio. Comprueba que pertenece a json o sqlite e imprime Consulta seguida del medio. Llámala directamente para ambos valores en ese orden.",
  meta:"Consulta json\nConsulta sqlite",sol:'import pytest\n\n@pytest.mark.parametrize("medio", ["json", "sqlite"])\ndef test_consulta(medio):\n    assert medio in ("json", "sqlite")\n    print("Consulta", medio)\n\ntest_consulta("json")\ntest_consulta("sqlite")',
  orientacion:"El decorador describe los casos de pytest. Este archivo de laboratorio se ejecuta con Python.",pista:"Pasa cada cadena al llamar a la función al final del archivo.",
  quiz:[marcas+'test_nombre("json")',"¿Cuántas líneas imprime esta ejecución directa?",["Dos","Una","Ninguna"],1,"Una llamada manual recibe un valor. El decorador sirve al recolector de pytest."],
  reflexion:"¿Por qué no repetir toda la entrega en ambos medios?",claves:["La consulta y el turno comparten un contrato que sí puedo comparar.","La reversión de esta migración y el respaldo de SQLite comprueban comportamientos específicos del destino."]},
{
  titulo:"Cerrar y volver a abrir",
  pregunta:"¿La siguiente sesión verá la tarea hecha?",
  problema:"El informe dice que la 72 se completó. Reinicias la terminal y la encuentras pendiente. ¿Cómo pudo decir la verdad el informe en ese momento?",
  teoria:[
    "Una sesión puede ver los cambios que acaba de hacer, incluso cuando todavía están pendientes de confirmación. Si lees con la misma conexión, solo sabes lo que ve esa sesión. Para probar la persistencia debes observar el estado desde otra.",
    "En SQLite, dentro de una transacción, `commit()` confirma lo pendiente y `rollback()` lo deshace. El bloque `with db` gestiona una transacción abierta al salir. Para cerrar también la conexión usamos closing. En JSON el equivalente práctico es volver a abrir el archivo guardado.",
    "En el proyecto, `with vault.repositorio(medio) as repo` ya reúne esos pasos. El primer bloque procesa el turno. Debajo, a la misma altura, un segundo bloque solicita otro repositorio sobre la misma ruta temporal. Esa lectura responde a lo que verá la próxima persona.",
    "También necesitas una expectativa previa. La 72 empieza pendiente y sin taller. Si empezara hecha, una función que nunca guarda podría pasar la prueba. La 81 sirve de control porque no debe cambiar al completar la 72."
  ],
  partes:[["with ","Delimita la vida de esta sesión."],["closing(sqlite3.connect(ruta)) ","Abre el mismo archivo y asegura el cierre al salir."],["as otra:","Da un nombre a la conexión nueva."]],
  ejemplo:reapertura("db.commit()"),salida:"1\n1",
  pasos:[["1 · Observar","La conexión que insertó la 72 ya cuenta una tarea."],["2 · Confirmar","El commit confirma la fila. El primer closing cierra la conexión."],["3 · Reabrir","La segunda conexión recupera la fila desde el archivo."]],
  cambios:[
    ["Revertir antes de cerrar",reapertura("db.rollback()"),"1\n0","La tabla se confirmó antes de insertar. Después de la reversión existe la tabla, pero está vacía."],
    ["Un documento recién leído",'import json\n'+carpeta(guardar+'\nprimera = json.loads('+leer+')\nprimera.append(90)\nprint(json.loads('+leer+'))'),"[72, 81]","Cambiar la lista cargada en memoria deja el archivo igual hasta que escribas otra vez."]],
  error:[reapertura("# Falta confirmar"),"La segunda lectura devuelve 0","En este ejemplo la inserción quedó pendiente al cerrar. Confirma antes de salir y comprueba otra vez desde una conexión nueva."],
  puente:"En el reto 6.2 compara primero las tres líneas de procesar_turno. Después vuelve a consultar 72 y 81 en otro bloque with. Si el informe pasa y la reapertura falla, revisa el guardado del medio indicado.",
  lab:"En una carpeta temporal guarda [72] como JSON. Carga la lista, añade 81 y muestra la lectura del disco antes de volver a guardar. Guarda el cambio y vuelve a leer e imprimir.",
  meta:"[72]\n[72, 81]",sol:'import json\n'+carpeta('ruta.write_text("[72]", encoding="utf-8")\nids = json.loads('+leer+')\nids.append(81)\nprint(json.loads('+leer+'))\nruta.write_text(json.dumps(ids), encoding="utf-8")\nprint(json.loads('+leer+'))'),
  orientacion:"Distingue lo que hay en ids de lo que hay en la ruta.",pista:"Cada print debe usar una lectura nueva del archivo.",
  quiz:[reapertura("db.rollback()"),"¿Qué cuenta la segunda conexión?",["Una tarea","Dos tareas","Cero tareas"],2,"La tabla estaba confirmada. El rollback retiró la única fila."],
  reflexion:"¿Qué defecto escapa a una prueba que solo revisa el informe de la primera sesión?",claves:["El informe puede reflejar cambios visibles en memoria que aún no se han guardado.","Compruebo el estado en una nueva sesión conservando la misma ruta."]},
{
  titulo:"Probar una reversión",
  pregunta:"¿Puede una excepción ser el resultado correcto?",
  problema:"El lote añade provisionalmente T05 y dos tareas antes de chocar con la 81. La terminal muestra el conflicto. ¿Y si quedó el taller nuevo sin sus tareas?",
  teoria:[
    "En un caso de rechazo, el comportamiento correcto incluye un error reconocible. `pytest.raises(ValueError, match=\"81\")` exige una excepción del tipo esperado cuyo mensaje contenga el patrón 81. Si la operación termina normalmente, pytest informa de que faltó la excepción.",
    "Pon dentro del bloque solo la operación que debería fallar. Con una excepción esperada, la ejecución continúa después del bloque. Una comprobación escrita debajo de la operación pero todavía dentro del bloque nunca se ejecutaría al saltar la excepción.",
    "El tipo y el motivo demuestran que rechazaste la fila prevista. Todavía necesitas verificar la atomicidad. Lee tareas y talleres antes de empezar y vuelve a leer tras el fallo. Comparar ambos documentos descubre también una prioridad alterada o un taller suelto.",
    "El registro queda fuera de la transacción. Debe conservar el motivo aunque las tablas vuelvan al estado previo. Exige que aparezca el ID en errores.log para que alguien pueda corregir el archivo de origen."
  ],
  partes:[["with pytest.raises(","Abre una región que espera un error."],["ValueError, ","Acepta un error de valor y sus subclases."],['match="81"):','Busca el patrón en el mensaje de la excepción.']],
  ejemplo:rechazo+'with pytest.raises(ValueError, match="81"):\n    importar(81)\nprint("Conflicto previsto")',salida:"Conflicto previsto",
  pasos:[["1 · Anticipar","La prueba declara qué tipo y qué indicio del mensaje espera."],["2 · Ejecutar","El ejemplo lanza ValueError con el ID 81."],["3 · Salir","Al coincidir ambos, la ejecución continúa fuera del bloque. Aquí comprobarías el estado de las tablas."]],
  cambios:[
    ["Leer el motivo",rechazo+'with pytest.raises(ValueError) as error:\n    importar(81)\nprint(str(error.value))',"Conflicto en tarea 81","El objeto capturado conserva el error. También puedes comprobar una parte de su mensaje con assert."],
    ["Una reversión incompleta",'antes = {"tareas": [72], "talleres": ["T03"]}\ndespues = {"tareas": [72], "talleres": ["T03", "T05"]}\nprint(antes["tareas"] == despues["tareas"])\nprint(antes == despues)',"True\nFalse","Mirar solo las tareas habría ocultado el taller provisional."]],
  error:[rechazo+'with pytest.raises(ValueError, match="81"):\n    importar(92)',"DID NOT RAISE","La entrada corregida es válida en este ejemplo. Usa la 81 para el caso de rechazo y deja la 92 para el caso correcto."],
  puente:"En el reto 6.3, vault.leer() abre una conexión nueva cada vez. Guarda una lectura anterior, importa vault.conflicto dentro de raises y compara el estado después. Lee el registro de ese mismo escenario.",
  lab:"Define revisar(n) para lanzar ValueError con el mensaje ID 44 repetido cuando n sea 44. Comprueba el tipo y el número con pytest.raises, captura el error e imprime su mensaje al salir.",
  meta:"ID 44 repetido",sol:'import pytest\n\ndef revisar(n):\n    if n == 44:\n        raise ValueError("ID 44 repetido")\n\nwith pytest.raises(ValueError, match="44") as error:\n    revisar(44)\nprint(error.value)',
  orientacion:"La función produce el error y el bloque de prueba lo espera.",pista:"Escribe as error al final de la línea with e imprime error.value fuera del bloque.",
  quiz:[rechazo+'with pytest.raises(ValueError):\n    importar(81)\n    print("Dentro")\nprint("Fuera")',"¿Qué línea llega a la terminal?",["Fuera","Dentro y Fuera","Dentro"],0,"La excepción interrumpe el cuerpo del bloque. Al ser la esperada, el programa continúa después."],
  reflexion:"¿Qué tres evidencias guardarías de una importación rechazada?",claves:["Excepción del tipo adecuado con el ID en conflicto.","Tareas y talleres iguales al estado confirmado antes del intento.","Registro persistente con el motivo que explica el rechazo."]},
{
  titulo:"Repetir sin duplicar",
  pregunta:"¿Qué debe cambiar en el segundo intento?",
  problema:"La importación terminó, pero el equipo perdió la confirmación. Una compañera envía otra vez corregido.json. ¿Cómo demostrarías que puede hacerlo sin multiplicar las tareas?",
  teoria:[
    "Una operación es idempotente cuando repetirla con la misma entrada deja el mismo estado que aplicarla una vez. La respuesta de cada llamada puede ser diferente. En Knowledge Vault el resultado indica cuántos talleres y cuántas tareas se añadieron durante ese intento.",
    "La primera ejecución correcta incorpora T05 y las tareas 90, 91 y 92. La siguiente encuentra esos ID con los mismos campos. Esperamos `(1, 3)` y luego `(0, 0)`. Si cambias el contenido de una fila existente, se trata de un conflicto y debes investigarlo.",
    "Comprueba también el documento que se puede leer después de cada llamada. Una función defectuosa podría devolver cero altas y haber sobrescrito un título. Dos lecturas independientes permiten comparar los datos sin compartir los mismos objetos mutables.",
    "El ejemplo usa un conjunto para aislar la idea de repetir ID. Tu agenda necesita además comprobar los campos de cada registro. Por eso el proyecto conserva la comparación de filas de la unidad 05."
  ],
  partes:[["antes = ","Guarda una cantidad anterior a la operación."],["len(","Cuenta los elementos distintos."],["ids)","El conjunto representa los ID ya incorporados."]],
  ejemplo:repetir+'print(agregar(ids, [90, 91, 92]))\nprimera = ids.copy()\nprint(agregar(ids, [90, 91, 92]))\nprint(ids == primera)',salida:"3\n0\nTrue",
  pasos:[["1 · Primera pasada","Tres ID eran nuevos. El conjunto pasa de dos a cinco."],["2 · Segunda pasada","La misma entrada deja el tamaño en cinco. La diferencia es cero."],["3 · Contrastar","La copia de la primera pasada contiene exactamente los mismos ID que el resultado final."]],
  cambios:[
    ["Otro lote",repetir+'print(agregar(ids, [81, 90]))\nprint(agregar(ids, [90, 91]))',"1\n1","El segundo lote cambia. Contiene una tarea nueva, así que una nueva alta es correcta."],
    ["La misma cantidad, otro estado",'a = {72: False, 81: True}\nb = {72: True, 81: True}\nprint(len(a) == len(b), a == b)',"True False","La cantidad de tareas se mantiene mientras cambia el estado de la 72."]],
  error:['actual = {72: False}\nantes = actual\nactual[72] = True\nprint(antes == actual)',"True aunque el estado cambió","Las dos variables comparten el mismo objeto. Obtén lecturas independientes o copia en profundidad si el documento contiene listas o diccionarios internos."],
  puente:"En la entrega, el primer intento deja ocho tareas y cinco talleres. Exige tanto las cero altas como la igualdad de los dos documentos después del reintento. Explica qué sucedería si la 90 llegara con otro título.",
  lab:"Empieza con los ID 8 y 10 en un conjunto. Escribe una función que devuelva cuántos ID nuevos añade. Pasa [10, 12, 14] dos veces. Imprime las altas en líneas separadas y los ID finales ordenados.",
  meta:"2\n0\n[8, 10, 12, 14]",sol:repetir.replace("{72, 81}","{8, 10}")+'lote = [10, 12, 14]\nprint(agregar(ids, lote))\nprint(agregar(ids, lote))\nprint(sorted(ids))',
  orientacion:"Guarda la cantidad anterior en cada llamada.",pista:"Con update un conjunto reúne los ID sin duplicados. Devuelve la diferencia de tamaños.",
  quiz:[repetir+'print(agregar(ids, [72, 90]), agregar(ids, [90]))',"¿Cuántas altas produce cada llamada?",["2 1","1 0","0 1"],1,"La primera añade solo la 90. En la segunda ya está presente."],
  reflexion:"¿Por qué el segundo intento devuelve otra respuesta aunque la operación sea idempotente?",claves:["La respuesta cuenta los cambios de cada llamada.","El estado final conserva cada fila y sus relaciones. Cambiar campos de un ID conocido sería un conflicto."]},
{
  titulo:"Restaurar y entregar",
  pregunta:"¿Cómo demuestras que la copia funciona si falta el original?",
  problema:"Tienes un archivo de respaldo con el tamaño esperado. Una compañera abre la aplicación, ve las ocho tareas y asegura que se recuperaron. ¿Cómo sabrías si abrió por accidente la base original?",
  teoria:[
    "Una copia es útil si permite reconstruir un estado conocido. Primero guarda una lectura completa. Después crea el respaldo, cierra las conexiones y aparta la base temporal. Restaurar en otra ruta evita confundir una lectura del original con una recuperación.",
    "`fuente.backup(destino)` utiliza el mecanismo de copia de SQLite. La dirección importa. Copia desde la conexión que contiene los datos hacia la que recibe el respaldo. En este proyecto el ayudante exige un destino nuevo para evitar sobrescribir archivos anteriores.",
    "Lee el documento restaurado y compáralo con la lectura anterior. La cantidad, los títulos, las prioridades, los estados, los ID y los vínculos importan. La 90 debe seguir en T05, la 91 debe seguir hecha y la 92 debe seguir libre.",
    "La entrega se puede revisar en otra computadora. Incluye código, esquema, muestras pequeñas, requisitos y pruebas. Una persona debería poder reconstruir el escenario sin tu carpeta .venv, tus rutas privadas ni tus archivos de trabajo."
  ],
  partes:[["db.","La conexión de origen contiene la fila confirmada."],["backup(","SQLite toma una copia de la base."],["destino)","La segunda conexión recibe los datos."]],
  ejemplo:respaldo+'    with closing(sqlite3.connect(copia)) as fuente:\n        with closing(sqlite3.connect(nueva)) as otra:\n            fuente.backup(otra)\n            print(base.exists())\n            print(otra.execute("SELECT id FROM tareas").fetchall())',salida:"False\n[(90,)]",
  pasos:[["1 · Respaldar","La base de la carpeta temporal contiene la 90 confirmada. Se copia y se cierran las conexiones."],["2 · Apartar","El cambio de nombre deja libre la ruta de origen sin borrar el archivo temporal."],["3 · Verificar","La conexión a otra.db recibe la copia. Devuelve la 90 aunque la ruta inicial ya no existe."]],
  cambios:[
    ["Solo crear el respaldo",respaldo+'    print(copia.exists(), nueva.exists())',"True False","Existe una copia, pero aún no has probado que permita reconstruir otra base."],
    ["Un vínculo perdido",'antes = {"id": 90, "taller_id": "T05"}\ndespues = {"id": 90, "taller_id": None}\nprint(antes["id"] == despues["id"])\nprint(antes == despues)',"True\nFalse","Comparar solo la clave de una tarea deja escapar un cambio de taller."]],
  error:[respaldo+'    with closing(sqlite3.connect(base)) as otra:\n        print(otra.execute("SELECT id FROM tareas").fetchall())',"OperationalError al consultar tareas","La apertura normal creó una base vacía en la ruta anterior. Restaura desde la copia a un archivo distinto. El lector del proyecto abre en modo de solo lectura para detectar una ruta ausente."],
  puente:"En la entrega aparta únicamente vault.base dentro de la carpeta temporal. Después de generar el ZIP, extráelo aparte y ejecuta las pruebas desde entrega. En Python Data Processing podrás importar datos externos sin romper las referencias.",
  lab:"En una carpeta temporal guarda la lista [90, 92] en datos.json. Crea una copia con copyfile, cambia el nombre del original y restaura la copia en otra ruta. Imprime si existe la ruta inicial y si la lista recuperada coincide con la esperada.",
  meta:"False\nTrue",sol:'import json\nfrom shutil import copyfile\n'+carpeta('original = ruta.with_name("datos.json")\nesperado = [90, 92]\noriginal.write_text(json.dumps(esperado), encoding="utf-8")\ncopia = original.with_name("copia.json")\ncopyfile(original, copia)\noriginal.rename(original.with_name("anterior.json"))\notra = original.with_name("nueva.json")\ncopyfile(copia, otra)\nprint(original.exists())\nprint(json.loads(otra.read_text(encoding="utf-8")) == esperado)'),
  orientacion:"Usa nombres distintos para los tres archivos dentro del directorio temporal.",pista:"copyfile recibe el origen primero. Para el JSON cerrado basta con copiar el archivo. Para SQLite usa backup.",
  quiz:[respaldo+'    print(base.exists(), copia.exists())',"Tras cambiar el nombre, ¿qué rutas existen?",["True True","False False","False True"],2,"El archivo inicial cambió de nombre y el respaldo sigue en su propia ruta."],
  reflexion:"¿Qué evidencia necesita otra persona para confiar en la entrega?",claves:["Puede reconstruir el entorno y repetir los casos con las muestras incluidas.","Puede apartar el original temporal y recuperar el documento completo desde el respaldo.","Puede leer la decisión sobre reintentos y contrastarla con los resultados."]}
];

export const extraPruebas={
  lab:"Ahora trabaja con préstamos de biblioteca. Guarda en un JSON temporal los pares de libro y lector 7 con Ana y 9 con Leo. Reabre y comprueba ambos nombres. Conserva una copia, simula un archivo roto escribiendo solo { y exige JSONDecodeError con pytest.raises. Restaura desde la copia e imprime los dos lectores en orden de libro, separados por un espacio, y la igualdad con la lectura inicial en otra línea.",
  meta:"Ana Leo\nTrue",
  orientacion:"Usa claves de texto para que los ID de libro sigan siendo iguales después de leer JSON.",
  pista:"Copia el archivo cerrado antes de escribir el contenido inválido. Pon solo la lectura rota dentro de raises.",
  sol:'import json\nimport pytest\nfrom shutil import copyfile\n'+carpeta('ruta.write_text(json.dumps({"7": "Ana", "9": "Leo"}), encoding="utf-8")\ninicio = json.loads('+leer+')\nassert inicio == {"7": "Ana", "9": "Leo"}\ncopia = ruta.with_name("respaldo.json")\ncopyfile(ruta, copia)\nruta.write_text("{", encoding="utf-8")\nwith pytest.raises(json.JSONDecodeError):\n    json.loads('+leer+')\ncopyfile(copia, ruta)\nfinal = json.loads('+leer+')\nprint(final["7"], final["9"])\nprint(inicio == final)')
};
