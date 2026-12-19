// Los programas se pueden ejecutar por separado. Las escrituras usan carpetas de ensayo.
const py = cuerpo => "import json\n\n"+cuerpo;
const temporal = cuerpo => py("from pathlib import Path\nfrom tempfile import TemporaryDirectory\n\nwith TemporaryDirectory() as carpeta:\n    ruta = Path(carpeta) / \"agenda.json\"\n"+cuerpo.split("\n").map(l=>"    "+l).join("\n"));
const leer = texto => py("dato = json.loads('"+texto+"')\n");
const documento = '{"tareas": [], "talleres": []}';

export const temasJSON = [
{
  titulo:"Del informe al registro",
  pregunta:"¿Por qué puedes leer la ficha 63 y todavía no puedes completarla?",
  problema:"Tu informe dice «#63 | Leer notas | alta | Pendiente | T02». Al abrirlo, Python te entrega una cadena. La función completar_por_id espera una lista de diccionarios. ¿Dónde quedaron el número y el estado?",
  teoria:[
    "El informe de la unidad 01 está pensado para leerlo. Dividirlo por barras parece sencillo hasta que alguien escribe un título como `Diseño | otoño`. Además tendrías que recordar cómo convertir cada palabra en su tipo original.",
    "JSON es un formato de texto con reglas para representar datos. Un objeto con claves entre comillas dobles representa un diccionario de claves de texto. Un array representa una lista. La posición de cada elemento de la lista se conserva.",
    "El número `63` y el texto `\"63\"` son distintos. En los fragmentos JSON verás `true`, `false` y `null`. Al decodificar en Python obtendrás `True`, `False` y `None`. Los ejemplos cortos aíslan esos campos. La agenda completa llegará en la práctica."
  ],
  partes:[['{"id": ',"La llave abre un objeto y las comillas delimitan la clave."],["63","El ID es un número."],[', "completed": false',"El estado es un booleano sin comillas."],[', "taller_id": null}',"Un registro puede no tener taller asignado."]],
  ejemplo:leer('{"id": 63, "completed": false, "taller_id": null}')+'print(type(dato["id"]).__name__)\nprint(dato["completed"])\nprint(dato["taller_id"] is None)',
  salida:"int\nFalse\nTrue",
  pasos:[["1 · Entrada","Las comillas simples exteriores pertenecen a Python. Dentro está el documento JSON."],["2 · Conversión","json.loads interpreta el texto y crea un diccionario. El ID pasa a ser int."],["3 · Consulta","El valor false se convierte en False. Comparar el campo sin taller con None produce True."]],
  cambios:[
    ["Poner comillas al ID",leer('{"id": "63"}')+'print(dato["id"] == 63)',"False","Al comparar texto con un entero se pierde la coincidencia por ID."],
    ["Poner comillas al estado",leer('{"completed": "false"}')+'print(bool(dato["completed"]))',"True","La cadena contiene cinco caracteres. Una cadena no vacía se considera verdadera."]],
  error:["texto = '#63 | Diseño | otoño | alta'\nprint(len(texto.split('|')))","Aparecen cuatro partes cuando esperabas tres","Conserva el título como un campo de un objeto. El separador puede formar parte del título."],
  puente:"La agenda seguirá usando ID enteros y estados booleanos. Conservar esos tipos te permite llamar a las operaciones de Data Structures sin reescribirlas.",
  lab:'Decodifica con json.loads el texto {"id": 0, "completed": false, "taller_id": null}. Imprime en una línea si el ID es igual a 0, el estado y si falta el taller.',
  meta:"True False True",sol:leer('{"id": 0, "completed": false, "taller_id": null}')+'print(dato["id"] == 0, dato["completed"], dato["taller_id"] is None)',
  orientacion:"Compara el campo id con un número.",pista:"Usa is None para la última comprobación.",
  quiz:[leer('{"completed": "false"}')+'print(dato["completed"] is False)',"¿Qué imprime la comparación?",["True","False","Hay un error de sintaxis"],1,"Las comillas convierten false en texto válido, distinto del booleano False."],
  reflexion:"¿Qué dos decisiones de formato permiten reutilizar completar_por_id?",claves:["Conservar cada ID como entero.","Conservar completed como booleano y las tareas como registros."]},
{
  titulo:"Una agenda, dos listas",
  pregunta:"¿Cómo seguirá sabiendo la 63 que T02 significa Agentes?",
  problema:"Guardaste las tareas y mañana el catálogo de muestra cambió. La ficha 63 todavía dice T02. ¿Cómo averiguas el nombre del taller que tenía esa agenda?",
  teoria:[
    "Reúne `tareas` y `talleres` dentro de un solo diccionario. Es la raíz del documento. Así puedes guardar y recuperar una versión coherente de las dos colecciones en una sola operación.",
    "Cada tarea conserva `taller_id` y cada taller tiene su propio `id`. Varias tareas pueden apuntar al mismo taller. Un valor `None` declara que no hay vínculo. Un código inexistente exige revisar los datos.",
    "Guarda las listas y reconstruye los índices al recuperar. Las claves de los objetos JSON son cadenas. Un índice de tareas con claves enteras como `{63: ...}` volvería con claves de texto y fallaría al buscar el entero 63."
  ],
  partes:[['{"tareas": ',"La raíz da nombre a cada colección."],['tareas, ',"La lista conserva el orden de las tareas."],['"talleres": ',"La segunda clave distingue el catálogo."],['talleres}',"Conserva también los talleres sin tareas."]],
  ejemplo:'tareas = [{"id": 63, "taller_id": "T02"}]\ntalleres = [{"id": "T02", "nombre": "Agentes"}]\ndoc = {"tareas": tareas, "talleres": talleres}\nindice = {t["id"]: t for t in doc["talleres"]}\nref = doc["tareas"][0]["taller_id"]\nprint(ref, indice[ref]["nombre"])',
  salida:"T02 Agentes",
  pasos:[["1 · Reunir","Se asignan nombres a las dos listas. La tarea conserva solo el código."],["2 · Indexar","La comprensión construye una entrada por taller. T02 apunta al diccionario del taller."],["3 · Resolver","La tarea aporta la clave. El catálogo devuelve Agentes."]],
  cambios:[
    ["Sin tareas todavía",'doc = {"tareas": [], "talleres": [{"id": "T02"}]}\nprint(len(doc["tareas"]), len(doc["talleres"]))',"0 1","Se puede preparar el catálogo antes de crear tareas."],
    ["Claves numéricas",py('indice = {63: "Leer"}\ncopia = json.loads(json.dumps(indice))\nprint(63 in copia, "63" in copia)'),"False True","Al convertir un diccionario a JSON, la clave entera se escribe como texto."]],
  error:['indice = {"T02": "Agentes"}\nprint(indice["T99"])',"KeyError al buscar T99","Un código desconocido es distinto de una tarea sin taller. Revisa el catálogo antes de aceptar el vínculo."],
  puente:"Knowledge Vault guarda incluso T04, que todavía no tiene tareas. Al reabrir, indexar recupera el catálogo de esa sesión.",
  lab:'Crea un documento con una tarea 8 vinculada a T04 y un taller T04 llamado Web. Construye el índice por código y muestra el ID de la tarea y el nombre del taller.',
  meta:"8 Web",sol:'doc = {"tareas": [{"id": 8, "taller_id": "T04"}], "talleres": [{"id": "T04", "nombre": "Web"}]}\nindice = {t["id"]: t for t in doc["talleres"]}\ntarea = doc["tareas"][0]\nprint(tarea["id"], indice[tarea["taller_id"]]["nombre"])',
  orientacion:"Recorre los talleres para crear el índice.",pista:'Busca indice[tarea["taller_id"]].',
  quiz:[py('d = json.loads(json.dumps({0: "alta"}))\nprint(d.get(0))'),"¿Qué devuelve get con el entero 0?",["alta","0","None"],2,"La clave recuperada es el texto 0. get devuelve None cuando no encuentra la clave solicitada."],
  reflexion:"¿Por qué guardar también un taller sin tareas?",claves:["El catálogo tiene identidad propia.","Una tarea nueva podrá vincularse al taller después de reabrir."]},
{
  titulo:"De Python a texto",
  pregunta:"¿En qué momento se guarda algo en disco?",
  problema:"Imprimes el diccionario y parece JSON. Lo copias en un archivo y la lectura falla en la primera comilla simple. ¿Cómo producir texto que otro programa pueda entender?",
  teoria:[
    "Serializar es representar datos en un formato que puedas almacenar o enviar. `json.dumps(documento)` devuelve una cadena. La s final te recuerda que trabajas con un string. Todavía tienes que escribirlo.",
    "`ensure_ascii=False` deja visibles caracteres como la í. `indent=2` separa los niveles con dos espacios. Ambas opciones ayudan a leer el archivo. En el disco, la función guardar de la unidad 01 sigue encargándose de UTF-8.",
    "`json.dump(documento, archivo)` escribe en un archivo ya abierto. Aquí preparamos primero la cadena completa. Si aparece un objeto que JSON no sabe representar, como un conjunto, podemos detenernos antes de abrir el destino."
  ],
  partes:[["json.dumps(","Convierte a texto."],["doc, ","Recibe la raíz del documento."],["ensure_ascii=False, ","Deja visibles las letras acentuadas."],["indent=2)","Da dos espacios de sangría a cada nivel."]],
  ejemplo:py('doc = {"title": "Guía", "completed": False}\ntexto = json.dumps(doc, ensure_ascii=False, indent=2)\nprint(type(texto).__name__)\nprint(texto)'),
  salida:'str\n{\n  "title": "Guía",\n  "completed": false\n}',
  pasos:[["1 · Recibir","La entrada conserva sintaxis de Python, con False en mayúscula."],["2 · Serializar","La función genera una cadena con claves entre comillas dobles y el literal false."],["3 · Mostrar","print muestra los saltos y la sangría. El programa aún no ha creado ningún archivo."]],
  cambios:[
    ["El mismo carácter escapado",py('print(json.dumps("guía"))'),'"gu\\u00eda"',"El escape representa la misma í. Al decodificarla obtendrás de nuevo la letra."],
    ["Una línea compacta",py('print(json.dumps([True, None], separators=(",", ":")))'),"[true,null]","Cambian los espacios, se conservan los valores."]],
  error:[py('print(json.dumps({"ids": {49, 63}}))'),"TypeError porque set no tiene representación JSON directa","Usa la lista original para conservar el orden y evita convertir toda la estructura con str."],
  puente:"En el reto 2.1 podrás inspeccionar el JSON sin crear datos/agenda.json. Así podrás corregir la forma del documento antes de escribir.",
  lab:'Serializa la lista ["Diseño", None, True] en una línea, conserva la ñ y deja la separación predeterminada. Imprime la cadena.',
  meta:'["Diseño", null, true]',sol:py('print(json.dumps(["Diseño", None, True], ensure_ascii=False))'),
  orientacion:"El valor de entrada es una lista de Python.",pista:"Pasa ensure_ascii=False y omite indent.",
  quiz:[py('texto = json.dumps({"id": 63})\nprint(type(texto).__name__)'),"¿Qué tipo tiene el resultado?",["str","dict","Path"],0,"dumps devuelve una cadena en memoria."],
  reflexion:"¿Qué decisiones independientes determinan que veas la ñ al abrir el archivo?",claves:["ensure_ascii=False conserva la letra visible en el texto JSON.","Al escribir y leer hay que acordar la misma codificación, aquí UTF-8."]},
{
  titulo:"De texto a datos",
  pregunta:"¿Por qué cambiar la copia deja el archivo igual?",
  problema:"Recuperas la 63, la completas en memoria y ves True. Al reiniciar vuelve a estar pendiente. ¿Qué operación faltó?",
  teoria:[
    "`json.loads(texto)` analiza una cadena y construye valores de Python. `json.load(archivo)` consume un archivo abierto. Como ya tienes leer(ruta), usarás loads con el texto que devuelve.",
    "Cada decodificación crea listas y diccionarios nuevos. La igualdad `==` compara el contenido. La identidad `is` indica si tienes el mismo objeto. Dos agendas iguales pueden modificarse de forma independiente.",
    "Decodificar el mismo texto dos veces recupera dos veces el estado guardado. Tras cambiar una tarea necesitas serializar y guardar la nueva lista para que otra ejecución vea el cambio."
  ],
  partes:[["doc = ","Conserva el resultado en una variable."],["json.loads(","Interpreta una cadena JSON."],["texto)","Este texto ya fue leído del archivo."]],
  ejemplo:py('texto = \'[{"id": 63, "completed": false}]\'\na = json.loads(texto)\nb = json.loads(texto)\nprint(a == b, a is b)\na[0]["completed"] = True\nprint(a[0]["completed"], b[0]["completed"])'),
  salida:"True False\nTrue False",
  pasos:[["1 · Leer dos veces","a y b tienen inicialmente el mismo contenido."],["2 · Comparar","Las listas ocupan lugares distintos en memoria."],["3 · Editar","Solo cambia el primer diccionario de a. El texto y la lista b siguen describiendo una tarea pendiente."]],
  cambios:[
    ["Reutilizar el texto original",py('s = "[63]"\na = json.loads(s)\na.append(49)\nprint(json.loads(s))'),"[63]","Añadir a la lista no cambia la cadena."],
    ["Guardar el cambio en una cadena nueva",py('a = json.loads("[63]")\na.append(49)\ns = json.dumps(a)\nprint(json.loads(s))'),"[63, 49]","La nueva representación sí contiene la modificación."]],
  error:[py('dato = json.loads("[63]")\nprint(json.loads(dato))'),"TypeError en la segunda llamada","La primera llamada ya entregó una lista. Consulta la lista directamente."],
  puente:"completar_por_id devuelve una lista nueva. Si guardas la antigua, el mensaje de éxito y el estado recuperado se contradicen.",
  lab:'Decodifica dos veces el texto [47, 63]. Elimina el último elemento de la primera lista con pop. Muestra ambas listas en una línea.',
  meta:"[47] [47, 63]",sol:py('texto = "[47, 63]"\na = json.loads(texto)\nb = json.loads(texto)\na.pop()\nprint(a, b)'),
  orientacion:"Usa dos llamadas a loads.",pista:"Si haces b = a, ambas variables apuntarán a la misma lista.",
  quiz:[py('s = "[1]"\na = json.loads(s)\na.append(2)\nprint(json.loads(s))'),"¿Qué lista vuelve a cargarse?",["[1, 2]","[1]","[]"],1,"La cadena s permaneció intacta."],
  reflexion:"¿Cómo demostrarías que una modificación sobrevivió al cierre?",claves:["Guardar la versión actualizada.","Ejecutar otro proceso y consultar el mismo ID desde el archivo."]},
{
  titulo:"El primer arranque",
  pregunta:"¿Una agenda sin tareas y un archivo vacío significan lo mismo?",
  problema:"En un equipo nuevo falta agenda.json. En otro el archivo ocupa cero bytes. En un tercero alguien eliminó todas las tareas y guardó la agenda. Mostrar el mismo mensaje en los tres casos puede ocultar una pérdida.",
  teoria:[
    "Tu función `leer` devuelve `None` cuando no encuentra el archivo. Ese es el único caso que la aplicación interpreta como primer arranque. La lectura se limita a informar. El usuario decide si quiere crear una agenda.",
    "Si recibes una cadena, comprueba `texto.strip()`. Cuando solo hay espacios o saltos, falta el documento. Usa `raise ValueError(...)` para interrumpir la operación y explicar qué revisar. Conserva el archivo para investigar.",
    "Una agenda guardada sin elementos tiene una raíz con dos listas vacías. Incluso el literal JSON `null` es diferente. Se decodifica como None, pero había un archivo y su contenido incumple el contrato. Por eso primero compruebas la ausencia y luego validas la raíz."
  ],
  partes:[["if texto ","Examina el valor que devolvió leer."],["is None:","Distingue ausencia de una cadena vacía."],[" return None","El llamador decide si ofrecerá una primera agenda."]],
  ejemplo:py("for texto in [None, '  ', '"+documento+"']:\n    if texto is None:\n        print('Inicial')\n    elif not texto.strip():\n        print('Revisar')\n    else:\n        print(len(json.loads(texto)['tareas']))"),
  salida:"Inicial\nRevisar\n0",
  pasos:[["1 · Sin archivo","La primera rama evita llamar a strip sobre None."],["2 · Sin documento","Los dos espacios dejan una cadena vacía tras strip. Hay que revisar el archivo."],["3 · Sin tareas","El objeto sí tiene una lista. Su longitud es cero."]],
  cambios:[
    ["Una condición ambigua",'print(bool(None), bool(""), bool("  "))',"False False True","if not texto confunde dos casos y deja pasar los espacios."],
    ["El literal null",py('texto = "null"\nprint(texto is None, json.loads(texto) is None)'),"False True","La cadena está presente. El valor interpretado es nulo."]],
  error:[py('texto = ""\nprint(json.loads(texto))'),"JSONDecodeError al intentar leer un documento inexistente dentro del archivo","Separa primero la ausencia y el texto en blanco. Así podrás explicar qué pasó."],
  puente:"En el reto 2.2, una llamada a recuperar sobre una ruta ausente no debe crear ningún archivo. La decisión de iniciar pertenece al comando iniciar.",
  lab:'Recorre None, una cadena con dos espacios y el texto JSON de un objeto con tareas y talleres vacíos. Imprime, en orden, inicio, revisar y el número de tareas en líneas separadas.',
  meta:"inicio\nrevisar\n0",sol:py("for t in [None, '  ', '"+documento+"']:\n    if t is None:\n        print('inicio')\n    elif not t.strip():\n        print('revisar')\n    else:\n        print(len(json.loads(t)['tareas']))"),
  orientacion:"Distingue tres entradas con if, elif y else.",pista:"Pregunta por None antes de llamar a strip.",
  quiz:['texto = "  \\n"\nprint(texto is None, bool(texto.strip()))',"¿Qué ves si solo hay espacios y un salto?",["True False","False True","False False"],2,"La cadena existe. Tras quitar el espacio en blanco queda vacía."],
  reflexion:"¿Qué riesgo tiene crear automáticamente una agenda si el archivo está vacío?",claves:["El archivo puede proceder de una escritura interrumpida.","Una escritura automática puede borrar evidencia del fallo y hacer que parezca un primer uso."]},
{
  titulo:"Leer y validar",
  pregunta:"¿Puede estar bien escrito el JSON y seguir siendo una agenda inválida?",
  problema:"Una compañera te pasa dos archivos. Uno termina después de una coma. El otro tiene una tarea con el estado \"false\" entre comillas. Solo el primero falla al decodificar.",
  teoria:[
    "La sintaxis determina si el texto se puede interpretar. `json.JSONDecodeError` indica dónde se detuvo el lector. `lineno` cuenta líneas y `colno` cuenta columnas desde uno. Revisa también el carácter anterior. Ahí puede faltar una coma o una comilla.",
    "Después comprueba la estructura. El contrato de Knowledge Vault exige dos listas, ID de tarea enteros únicos, estados booleanos y vínculos a talleres existentes o nulos. La función `validar` ya viene implementada. Devuelve el documento si lo acepta y lanza ValueError en otro caso.",
    "Por defecto, si un objeto repite una clave, el último valor puede ocultar al primero. `object_pairs_hook=objeto_unico` entrega a nuestra función los pares de cada objeto antes de formar el diccionario. Así se puede rechazar la repetición. Es distinto de dos registros con el mismo ID.",
    "El lector deja pasar los errores para que la terminal los explique. JSONDecodeError hereda de ValueError. Al capturar ambos por separado, coloca primero el más específico."
  ],
  partes:[["json.loads(","Analiza la sintaxis del texto."],["texto, ","Entrega el documento completo."],["object_pairs_hook=","Invita a una función a revisar cada objeto."],["objeto_unico)","Pasa la función sin llamarla. Se ejecutará al decodificar."]],
  ejemplo:py("for texto in ['[1,x]', '{\"tareas\": \"pendientes\"}', '{\"tareas\": []}']:\n    try:\n        doc = json.loads(texto)\n        if not isinstance(doc['tareas'], list):\n            raise ValueError('Se necesita una lista')\n        print('Lista válida')\n    except json.JSONDecodeError as error:\n        print(error.lineno, error.colno)\n    except ValueError as error:\n        print(error)"),
  salida:"1 4\nSe necesita una lista\nLista válida",
  pasos:[["1 · Sintaxis","En la columna 4 aparece x. Sin comillas no es un valor JSON."],["2 · Forma","El segundo texto se decodifica, pero tareas apunta a una cadena."],["3 · Comprobación parcial","La última entrada pasa esta regla de ejemplo. La validación completa también exige talleres."]],
  cambios:[
    ["Dos claves iguales",leer('{"id": 47, "id": 63}')+'print(dato["id"])',"63","El comportamiento predeterminado conserva el último valor. La agenda rechaza esa ambigüedad."],
    ["Un booleano como identificador",'print(isinstance(True, int), type(True) is int)',"True False","En Python bool hereda de int. La segunda comprobación exige el tipo entero exacto."]],
  error:[leer('{"completed": "false"}')+'print("Hecha" if dato["completed"] else "Pendiente")',"La terminal muestra Hecha","Un texto no vacío se interpreta como verdadero. Exige un booleano antes de usar el campo."],
  puente:"En centro/contrato.py están las dos funciones de apoyo. objeto_unico vigila claves repetidas durante la lectura y validar revisa los registros y sus relaciones.",
  lab:'Procesa los textos [1,], {"tareas": 3} y {"tareas": []}. Distingue la sintaxis rota, el tipo incorrecto de tareas y una lista correcta. Imprime sintaxis, tipo y lista en líneas distintas.',
  meta:"sintaxis\ntipo\nlista",sol:py("for s in ['[1,]', '{\"tareas\": 3}', '{\"tareas\": []}']:\n    try:\n        doc = json.loads(s)\n        print('lista' if isinstance(doc['tareas'], list) else 'tipo')\n    except json.JSONDecodeError:\n        print('sintaxis')"),
  orientacion:"Solo el primer texto falla en loads.",pista:"Prueba isinstance sobre el campo tareas después de leer.",
  quiz:[leer('{"tareas": "[]"}')+'print(isinstance(dato["tareas"], list))',"¿Qué ocurre?",["False","True","JSONDecodeError"],0,"Las comillas hacen de los corchetes una cadena."],
  reflexion:"¿Por qué un código de taller desconocido puede superar json.loads?",claves:["Es una cadena válida para JSON.","Conocer los códigos permitidos requiere consultar la lista de talleres."]},
{
  titulo:"Guardar sin perder la copia",
  pregunta:"¿Qué queda si se interrumpe la escritura?",
  problema:"El archivo de ayer funciona. Abres el destino en modo w y se interrumpe el trabajo antes de escribir la última llave. Ahora tampoco puedes leer la agenda anterior.",
  teoria:[
    "Al abrir en modo `w` se trunca el contenido anterior. Prepara y valida todos los datos antes de escribir. Si el destino ya existe, intenta recuperarlo primero. Si esa lectura falla, detén el guardado para que la persona pueda revisar el original.",
    "La función `reemplazar` de la práctica crea un archivo provisional en el mismo sistema de archivos y reutiliza tu función guardar. Solo después del cierre usa `provisional.replace(ruta)` para cambiar el destino de una vez. El directorio temporal se limpia al salir del bloque.",
    "Un fallo al preparar la copia deja disponible el original. Un reemplazo exitoso sustituye la versión anterior. Para recuperar versiones históricas, soportar varios escritores o garantizar durabilidad ante cortes de energía se necesitan otras medidas."
  ],
  partes:[["provisional","La copia que ya terminó de escribirse."],[".replace(","Publica la copia en el destino."],["ruta)","Desde este nombre se abrirá la nueva versión."]],
  ejemplo:temporal('ruta.write_text("[47]", encoding="utf-8")\ntmp = ruta.with_name("nuevo.json")\ntmp.write_text(json.dumps([47, 63]), encoding="utf-8")\nprint(ruta.read_text(encoding="utf-8"))\ntmp.replace(ruta)\nprint(ruta.read_text(encoding="utf-8"))\nprint(tmp.exists())'),
  salida:"[47]\n[47, 63]\nFalse",
  pasos:[["1 · Preparar","En la carpeta de ensayo coexisten el destino y la copia completa."],["2 · Publicar","replace cambia qué archivo se encuentra al abrir agenda.json."],["3 · Verificar","El nombre provisional desapareció. El nuevo contenido se lee por el nombre estable."]],
  cambios:[
    ["Interrumpir antes de publicar",temporal('ruta.write_text("[47]", encoding="utf-8")\ntmp = ruta.with_name("nuevo.json")\ntmp.write_text("[47,", encoding="utf-8")\nprint(json.loads(ruta.read_text(encoding="utf-8")))'),"[47]","El texto provisional está incompleto, pero nadie lo publicó."],
    ["Rechazar antes de escribir",temporal('ruta.write_text("[47]", encoding="utf-8")\ntry:\n    texto = json.dumps({63})\nexcept TypeError:\n    print(ruta.read_text(encoding="utf-8"))'),"[47]","El conjunto no se pudo serializar. Nunca se abrió el destino en w."]],
  error:[temporal('ruta.write_text("[47]", encoding="utf-8")\nwith ruta.open("w", encoding="utf-8"):\n    pass\nprint(ruta.stat().st_size)'),"El archivo mide cero bytes","El modo w actúa al abrir. Escribe primero en un provisional."],
  puente:"El reto 2.3 te entrega reemplazar. Decide en qué orden comprobar el archivo existente, serializar la nueva agenda y publicar.",
  lab:"En una carpeta temporal guarda la lista [47] en agenda.json y prepara [47, 63] en nuevo.json. Imprime la lectura de agenda.json antes y después de reemplazarla con la copia.",
  meta:"[47]\n[47, 63]",sol:temporal('ruta.write_text(json.dumps([47]), encoding="utf-8")\ntmp = ruta.with_name("nuevo.json")\ntmp.write_text(json.dumps([47, 63]), encoding="utf-8")\nprint(json.loads(ruta.read_text(encoding="utf-8")))\ntmp.replace(ruta)\nprint(json.loads(ruta.read_text(encoding="utf-8")))'),
  orientacion:"Trabaja con dos rutas distintas.",pista:"El objeto que recibe replace es la ruta de la copia.",
  quiz:[temporal('ruta.write_text("[63]", encoding="utf-8")\ntmp = ruta.with_name("nuevo.json")\ntmp.write_text("[49]", encoding="utf-8")\nprint(ruta.read_text(encoding="utf-8"))'),"¿Qué lectura obtienes antes de replace?",["[49]","[63]","[]"],1,"La copia aún tiene un nombre distinto."],
  reflexion:"¿Qué dos errores deben detener el guardado antes de publicar?",claves:["Encontrar un archivo existente que no se puede interpretar o validar.","Descubrir que la nueva versión es inválida o no se pudo terminar de escribir."]},
{
  titulo:"Reabrir y editar por ID",
  pregunta:"¿Cómo demuestras que se completó la tarea correcta?",
  problema:"La 49 y la 63 se llaman Leer notas. La 49 ya estaba hecha. Si el programa solo dice «guardado», ¿cómo sabes cuál cambió y qué pasó con el catálogo?",
  teoria:[
    "Primero recupera el documento y busca el ID. `completar_por_id` devuelve una pareja con la nueva lista y el resultado. La versión anterior permite comparar lo que cambió. Evita usar la posición o el título como identidad.",
    "Guarda la lista devuelta junto con los mismos talleres solo cuando el resultado sea `completada`. Para `ya hecha` y `ausente` basta con informar. Repetir la petición deja el mismo estado final. Esa propiedad se llama idempotencia.",
    "La prueba decisiva consiste en cerrar el proceso, abrir otra terminal y consultar el archivo. Revisa también los registros que no editaste. Comparar solo el número de tareas no detecta si se intercambiaron sus estados."
  ],
  partes:[["actual, estado = ","Desempaqueta la lista devuelta y el resultado."],["completar_por_id(","Reutiliza la operación de tu agenda."],['doc["tareas"], ',"Pasa las tareas recuperadas."],["63)","La identidad proviene del número, aunque se repita el título."]],
  ejemplo:py("s = '[{\"id\": 49, \"completed\": true}, {\"id\": 63, \"completed\": false}]'\ntareas = json.loads(s)\nfor tarea in tareas:\n    if tarea['id'] == 63:\n        tarea['completed'] = True\nnuevo = json.dumps(tareas)\nprint(json.loads(s)[1]['completed'])\nprint([t['completed'] for t in json.loads(nuevo)])"),
  salida:"False\n[True, True]",
  pasos:[["1 · Identificar","La 49 llega hecha y la 63 pendiente."],["2 · Editar","El bucle de este ejemplo modifica la lista recuperada. La cadena s sigue intacta."],["3 · Contrastar","La primera lectura usa el texto antiguo. La segunda usa la versión que contiene el cambio."]],
  cambios:[
    ["Un ID ausente",py('ids = json.loads("[47, 63, 49]")\nprint(99 in ids, len(ids))'),"False 3","Una consulta sin coincidencia no debe fabricar otra tarea."],
    ["Repetir la petición",'hecha = False\nfor intento in range(2):\n    print("ya hecha" if hecha else "completada")\n    hecha = True',"completada\nya hecha","Las respuestas difieren, el estado final permanece estable."]],
  error:['tareas = [{"id": 63, "completed": False}]\nactual = [{"id": 63, "completed": True}]\nprint(tareas[0]["completed"])',"Vuelve a salir False","Serializa la lista actual que devuelve la operación. La original se conserva para comparar."],
  puente:"La misión vuelve a leer desde labs. Si 47 sigue pendiente, 49 conserva su estado, 63 pasa a hecha y los cuatro talleres sobreviven, la entrega funciona entre procesos.",
  lab:"Parte de dos registros con ID 49 y 63 y completed en False. Completa solo la 63, serializa la lista, recupérala y muestra el ID y el estado de cada tarea en líneas separadas.",
  meta:"49 False\n63 True",sol:py('tareas = [{"id": 49, "completed": False}, {"id": 63, "completed": False}]\nfor t in tareas:\n    if t["id"] == 63:\n        t["completed"] = True\nfor t in json.loads(json.dumps(tareas)):\n    print(t["id"], t["completed"])'),
  orientacion:"El filtro usa el ID.",pista:"Recorre la lista que devolvió loads para imprimir la comprobación.",
  quiz:['estado = "ya hecha"\nprint(estado == "completada")',"¿Corresponde guardar otra vez?",["Sí","Solo si se repite el título","No"],2,"La tarea ya estaba hecha. Una escritura sería innecesaria."],
  reflexion:"¿Qué compararías al reabrir además del ID 63?",claves:["La 47 sigue pendiente y la 49 sigue hecha.","El orden y los cuatro talleres se conservan, incluso T04."]}
];

export const extraJSON = {
  lab:"En una carpeta temporal guarda dos tareas con ID 7 y 8, vinculadas a T05 y a None respectivamente. Incluye el taller T05 llamado Música. Carga el archivo y resuelve los nombres a partir del catálogo recuperado. Imprime una línea por tarea con su ID y el nombre o Sin taller.",
  meta:"7 Música\n8 Sin taller",
  orientacion:"El archivo reúne las dos listas. Basta incluir id y taller_id en las tareas de este ensayo.",
  pista:"Construye un índice de código a nombre y usa get con un valor predeterminado.",
  sol:temporal('doc = {"tareas": [{"id": 7, "taller_id": "T05"}, {"id": 8, "taller_id": None}], "talleres": [{"id": "T05", "nombre": "Música"}]}\nruta.write_text(json.dumps(doc, ensure_ascii=False), encoding="utf-8")\ncopia = json.loads(ruta.read_text(encoding="utf-8"))\nnombres = {t["id"]: t["nombre"] for t in copia["talleres"]}\nfor t in copia["tareas"]:\n    print(t["id"], nombres.get(t["taller_id"], "Sin taller"))')
};
