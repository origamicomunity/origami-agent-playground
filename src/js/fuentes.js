// Los ejemplos usan archivos en memoria para poder ejecutarse sin el proyecto.
const conCSV=texto=>'import csv\nfrom io import StringIO\n\n'+texto;
const conJSON=texto=>'import json\n\n'+texto;
const conRuta=texto=>'from pathlib import Path\n\n'+texto;
export const fuentes=[
{
 titulo:"De la tarea a la fuente",pregunta:"¿De dónde sale la indicación de traer una computadora?",
 problema:"Ana abre Knowledge Vault. Hay dos tareas llamadas Revisar diseño. Le piden explicar qué materiales necesita el taller de la 81. Si busca solo por el título puede terminar siguiendo la 72, que ni siquiera tiene taller.",
 teoria:[
 "La entrega anterior conservó una relación. El campo `taller_id` de la tarea 81 contiene T03. Ese código te permite salir de la agenda y consultar otro archivo, aunque el título del taller sea distinto del de la tarea.",
 "Una fuente es el lugar donde se registró un dato. El catálogo describe el taller, el índice indica qué documento le corresponde y la política contiene la instrucción completa. Ninguno de los tres responde por sí solo a la pregunta de Ana.",
 "Antes de leer, separa lo que sabes de lo que falta averiguar. Un valor `None` en taller_id indica una tarea libre. Si falta la clave por completo, la ficha incumple el contrato de Knowledge Vault. Son dos situaciones distintas."
 ],
 partes:[["tarea","La ficha recuperada de la agenda."],['["taller_id"]',"Consulta una clave obligatoria. La ausencia de esa clave produce KeyError."],[" is None","Comprueba si la tarea quedó sin taller."]],
 ejemplo:'a = {"id": 81, "title": "Revisar diseño", "taller_id": "T03"}\nb = {"id": 72, "title": "Revisar diseño", "taller_id": None}\nfor t in (a, b):\n    print(t["id"], t["taller_id"])',
 salida:"81 T03\n72 None",
 pasos:[["1 · Consultar","Cada tarea mantiene su ID aunque cambie el orden."],["2 · Seguir","La primera referencia dirige al catálogo T03."],["3 · Detener","La segunda no da permiso para suponer otro taller."]],
 cambios:[["Otro orden",'for n in (72, 81):\n    print({81:"T03", 72:None}[n])',"None\nT03","El ID sigue llevando al mismo valor."],["Tarea libre",'t = {"taller_id": None}\nprint(t["taller_id"] is None)',"True","La clave existe aunque su valor esté vacío."]],
 error:['t = {"id": 72}\nprint(t["taller_id"])',"KeyError al buscar taller_id","Revisa cómo llegó la ficha antes de decidir que es una tarea libre."],
 puente:"explorar.py usa recuperar de tu bóveda y consultar de la agenda. Verás qué tarea llega a Data Explorer antes de abrir los tres archivos externos.",
 lab:"Crea una ficha con ID 63 y referencia T02. Imprime el ID y el código en la misma línea usando los campos de la ficha.",meta:"63 T02",sol:'t = {"id": 63, "taller_id": "T02"}\nprint(t["id"], t["taller_id"])',
 orientacion:"La agenda y el catálogo usan identificadores distintos.",pista:"Pasa dos accesos al diccionario como argumentos de print.",
 quiz:['t={"id": 81, "taller_id":"T03"}\nprint(t["taller_id"])',"¿Qué valor permite continuar en el catálogo?",["81","T03","Revisar diseño"],1,"El ID 81 identifica la tarea y T03 identifica el taller."],
 reflexion:"¿Qué perderías si reemplazaras taller_id por el título de la tarea?",claves:["Dos fichas pueden tener el mismo título.","El vínculo al taller se perdería aunque siguieras conservando el ID de la tarea."]},
{
 titulo:"Un contrato para cada archivo",pregunta:"¿Qué necesitas saber antes de leer la primera fila?",
 problema:"Un proveedor entrega talleres.csv, indice.json y politicas.txt. Otro conserva los nombres, pero cambia la clave documentos por items. Tu lector debe poder señalar la diferencia.",
 teoria:[
 "La extensión orienta sobre el formato. El contrato describe la estructura que tu programa necesita. Para el CSV acordamos una cabecera con seis campos obligatorios. En el JSON esperamos un objeto con una lista llamada documentos. El texto utiliza encabezados que empiezan con dos signos # y un espacio.",
 "`Path.name` conserva el nombre completo del archivo y `Path.suffix` devuelve su última extensión. Registrar el nombre junto al dato te permite localizar su procedencia sin guardar una ruta privada del equipo.",
 "Una columna ausente afecta a todo el archivo. Una celda vacía pertenece a una fila que aún podemos inspeccionar. En esta unidad compruebas la forma del archivo y mantienes los valores originales, incluso si uno parece incorrecto."
 ],
 partes:[["ruta","Un objeto Path que apunta a la fuente."],[".name","Devuelve solo el último componente."],[".endswith(", "Comprueba cómo termina una cadena."],['".csv")',"Es una pista sobre el lector que podrías usar."]],
 ejemplo:conRuta('ruta = Path("fuentes") / "talleres.csv"\nprint(ruta.name, ruta.suffix)\ncampos = ["id", "nombre", "cupos"]\nprint("precio_mxn" in campos)'),salida:"talleres.csv .csv\nFalse",
 pasos:[["1 · Ubicar","La ruta se construye sin abrir el disco."],["2 · Describir","El nombre indica qué archivo debes volver a pedir."],["3 · Comparar","Falta precio_mxn en la cabecera reducida de este ejemplo."]],
 cambios:[["Versión en el nombre",conRuta('print(Path("indice.v2.json").suffix)'),".json","Solo se toma la última extensión."],["Una celda vacía",'fila = {"nombre": ""}\nprint("nombre" in fila, bool(fila["nombre"]))',"True False","La clave está presente y el texto está vacío."]],
 error:['ruta = "fuentes/indice.json"\nprint(ruta.name)',"AttributeError al consultar name","Construye un Path antes de usar sus propiedades."],
 puente:"En centro/fuentes.py, revisar_columnas comprueba id, nombre, modalidad, nivel, precio_mxn y cupos. La columna adicional nota se conserva.",
 lab:"Construye la ruta fuentes/politicas.txt con Path e imprime por separado el nombre y la extensión.",meta:"politicas.txt\n.txt",sol:conRuta('r = Path("fuentes") / "politicas.txt"\nprint(r.name)\nprint(r.suffix)'),
 orientacion:"No hace falta abrir el archivo.",pista:"Compara name y suffix.",
 quiz:['fila={"cupos":""}\nprint("cupos" in fila)',"¿Qué se comprueba?",["El cupo es positivo","El texto es válido","La clave existe"],2,"El operador in consulta las claves del diccionario."],
 reflexion:"Si el archivo termina en .json, ¿qué tendrías que comprobar además?",claves:["El texto debe poder interpretarse como JSON.","La raíz y los campos deben ajustarse al acuerdo del proyecto."]},
{
 titulo:"Comas dentro del CSV",pregunta:"¿Por qué una nota con coma parece ocupar dos columnas?",
 problema:"El catálogo de Datos incluye la nota «Diseño, análisis y gráficos». Cortar cada línea con split desplaza las columnas a partir de esa coma.",
 teoria:[
 "CSV representa filas de una tabla como texto. Una coma separa campos, salvo cuando forma parte de un valor entre comillas. Un campo entre comillas también puede ocupar varias líneas físicas.",
 "`csv.DictReader` usa la cabecera para asignar un nombre a cada celda. En estos ejemplos, `StringIO` ofrece texto en memoria con una interfaz de lectura parecida a la de un archivo. Puedes ejecutar el ejemplo sin tener el CSV en tu equipo.",
 "En disco usa `ruta.open(encoding=\"utf-8-sig\", newline=\"\")` dentro de with. El lector CSV se encarga de los saltos. La codificación admite archivos UTF-8 con o sin marca inicial. Consume las filas antes de salir del bloque para que el archivo siga abierto."
 ],
 partes:[["csv.","Módulo de la biblioteca estándar."],["DictReader(","Crea un lector de registros por nombre."],["archivo)","La fuente de texto de la que saldrán la cabecera y las filas."]],
 ejemplo:conCSV('archivo = StringIO(\'id,nota\\nT03,"Diseño, análisis"\\n\')\nlector = csv.DictReader(archivo)\nfila = next(lector)\nprint(len(fila))\nprint(fila["nota"])'),salida:"2\nDiseño, análisis",
 pasos:[["1 · Cabecera","El lector encuentra id y nota."],["2 · Celdas","La coma encerrada pertenece al texto de nota."],["3 · Resultado","La fila tiene dos claves y la nota conserva su puntuación."]],
 cambios:[["Conservar ceros",conCSV('f = StringIO("cupos\\n08\\n")\nprint(next(csv.DictReader(f))["cupos"])'),"08","El lector entrega una cadena."],["Solo cabecera",conCSV('f = StringIO("id,nota\\n")\nprint(list(csv.DictReader(f)))'),"[]","No hay registros después de los nombres."]],
 error:['print(len(\'T03,"Diseño, análisis"\'.split(",")))',"El conteo arroja 3 campos","Usa un lector CSV que interprete las comillas."],
 puente:"El registro T03 debe conservar la nota en una sola celda. La unidad 02 se ocupará de transformar el texto 08.",
 lab:"Con csv.DictReader y StringIO recupera la nota de la fila T02 con el texto «Python, paso a paso». El CSV debe tener las columnas id y nota.",meta:"Python, paso a paso",sol:conCSV('f = StringIO(\'id,nota\\nT02,"Python, paso a paso"\\n\')\nprint(next(csv.DictReader(f))["nota"])'),
 orientacion:"Las comillas de CSV rodean el valor que tiene la coma.",pista:"Escribe la cadena de Python entre comillas simples y conserva las dobles dentro.",
 quiz:[conCSV('f=StringIO("id,cupos\\nT03,08")\nprint(type(next(csv.DictReader(f))["cupos"]).__name__)'),"¿De qué tipo es el cupo?",["int","float","str"],2,"No hubo ninguna conversión numérica."],
 reflexion:"¿Por qué contar comas no permite validar la cantidad de columnas?",claves:["Una coma puede estar dentro de una celda.","El lector interpreta el contexto de las comillas."]},
{
 titulo:"Registro y línea física",pregunta:"¿Cómo vuelves a encontrar una fila si la anterior ocupa dos líneas?",
 problema:"Ana busca el segundo registro en la línea 3. Allí encuentra el final de una nota. El archivo está bien, pero el contador que le diste medía otra cosa.",
 teoria:[
 "Para identificar filas acordamos numerar los registros de datos desde 1, sin incluir la cabecera. `enumerate(lector, 1)` crea un contador por cada fila entregada. Una celda multilínea sigue siendo parte de un solo registro.",
 "El atributo `line_num` del lector indica cuántas líneas físicas ha consumido al terminar esa lectura. Puede avanzar más de una línea por registro. Tu evidencia debe indicar si el número mide registros o líneas.",
 "Cuando una fila trae menos celdas que la cabecera, DictReader asigna None a los valores ausentes. Si sobran, agrega una clave None con la lista adicional. Detecta ambos casos antes de confiar en el reparto de campos. Una cadena vacía sí representa una celda presente."
 ],
 partes:[["for n, fila", "Cada vuelta recibe el número y el diccionario."],[" in enumerate(","Combina cada elemento con un contador."],["lector, 1):","El primer registro recibe el número 1."]],
 ejemplo:conCSV('f = StringIO(\'id,nota\\nA,"dos\\nlíneas"\\nB,fin\\n\')\nlector = csv.DictReader(f)\nfor n, fila in enumerate(lector, 1):\n    print(n, fila["id"], lector.line_num)'),salida:"1 A 3\n2 B 4",
 pasos:[["1 · Cabecera","La primera línea contiene dos nombres."],["2 · Registro 1","A ocupa las líneas físicas 2 y 3."],["3 · Registro 2","B termina en la línea 4. Sigue siendo el segundo registro."]],
 cambios:[["Celda vacía",conCSV('fila = next(csv.DictReader(StringIO("id,nota\\nA,")))\nprint(repr(fila["nota"]))'),"''","La coma delimitó una celda vacía."],["Celda ausente",conCSV('fila = next(csv.DictReader(StringIO("id,nota\\nA")))\nprint(fila["nota"] is None)'),"True","La fila terminó antes de la columna nota."]],
 error:['for i, valor in enumerate(["A", "B"]):\n    print(i, valor)',"El primer registro aparece con 0","Configura el inicio de enumerate en 1 para cumplir el acuerdo del catálogo."],
 puente:"Guarda archivo y registro junto a datos. Así se conserva la fila original aunque mañana le añadan una columna llamada registro.",
 lab:"Numera desde 1 los ID T02 y T03 en orden de llegada. Imprime número e ID por línea.",meta:"1 T02\n2 T03",sol:'for n, codigo in enumerate(["T02", "T03"], 1):\n    print(n, codigo)',
 orientacion:"Separa el número de registro del ID.",pista:"El segundo argumento de enumerate fija el primer número.",
 quiz:['for n, x in enumerate(["T07", "T01"], 1):\n    print(n, x)',"¿Qué se imprime al final?",["2 T01","1 T01","2 T07"],0,"El contador sigue el orden de aparición."],
 reflexion:"¿Qué le dirías a alguien que busca el registro 3 directamente en la línea 3?",claves:["La cabecera también ocupa una línea.","Una fila entre comillas puede ocupar varias líneas."]},
{
 titulo:"El mapa dentro del JSON",pregunta:"¿Cómo llegas al documento que describe el taller?",
 problema:"El tercer taller del CSV aparece primero en el índice. Asociarlos por posición asignaría a la tarea 81 una política ajena.",
 teoria:[
 "`json.load(archivo)` lee una fuente abierta. `json.loads(texto)` parte de una cadena. En ambos casos, un objeto JSON se representa con un diccionario y un arreglo se convierte en una lista.",
 "Lee de fuera hacia dentro. La raíz tiene la clave documentos. Su valor es una lista y cada elemento contiene id, taller_id, version y seccion. Para recorrer esa lista, el primer índice de Python es 0.",
 "La posición permite volver al documento de esta entrega. Para relacionarlo con el catálogo usa taller_id. La versión se conserva como texto porque 02 y 2 podrían nombrar ediciones distintas. Una misma sección puede servir a varios documentos."
 ],
 partes:[["raiz","Objeto recuperado al leer el JSON."],['["documentos"]',"Accede a la lista dentro del diccionario."],["[0]","Toma el primer documento."],['["version"]',"Consulta la edición de ese documento."]],
 ejemplo:conJSON('texto = \'{"documentos":[{"taller_id":"T03","version":"02"}]}\'\nraiz = json.loads(texto)\nfor i, d in enumerate(raiz["documentos"]):\n    print(i, d["taller_id"], d["version"])'),salida:"0 T03 02",
 pasos:[["1 · Leer","loads identifica la estructura del texto."],["2 · Entrar","La clave documentos lleva a la lista."],["3 · Localizar","El primer elemento está en la posición cero y describe T03."]],
 cambios:[["Una lista vacía",conJSON('d = json.loads(\'{"documentos":[]}\')\nprint(len(d["documentos"]))'),"0","La lista existe aunque no haya documentos."],["Número frente a código",conJSON('print(json.loads(\'"02"\'), json.loads("2"))'),"02 2","El tipo forma parte de lo que el emisor comunicó."]],
 error:['raiz = {"documentos": []}\nprint(raiz[0])',"KeyError al usar 0 en el diccionario","Accede primero a documentos y comprueba que contenga elementos."],
 puente:"Usa objeto_unico de Knowledge Vault como object_pairs_hook de json.load. Si el emisor repite una clave, esa función impide que la última aparición oculte la primera. Después revisar_indice comprueba la forma del documento.",
 lab:"Carga un JSON con la clave documentos y un primer elemento cuya versión sea el texto 04. Imprime la posición inicial y la versión.",meta:"0 04",sol:conJSON('d = json.loads(\'{"documentos":[{"version":"04"}]}\')\nfor i, doc in enumerate(d["documentos"]):\n    print(i, doc["version"])'),
 orientacion:"La raíz contiene una lista.",pista:"Recorre la lista con enumerate sin cambiar su inicio.",
 quiz:['d={"documentos":[{"id":"P2"},{"id":"P1"}]}\nprint(d["documentos"][1]["id"])',"¿Qué documento llega a print?",["P1","P2","Los dos"],0,"El índice 1 apunta al segundo elemento."],
 reflexion:"Si se invierte el índice, ¿qué datos conservas y cuáles vuelves a calcular?",claves:["El ID y la versión se conservan con cada documento.","La posición se calcula al leer la edición actual."]},
{
 titulo:"Encabezados y cuerpo",pregunta:"¿Dónde empieza y dónde termina una política?",
 problema:"La política de Materiales ocupa dos líneas. Una lectura que toma solo la primera pierde la indicación de que el taller incluye datos para practicar.",
 teoria:[
 "En este proyecto cada sección empieza con `## ` al comienzo de una línea. El texto posterior, sin espacios en sus extremos, nombra la sección. Esa convención pertenece a estos archivos y se acuerda antes de leerlos.",
 "`splitlines()` separa un texto en líneas sin guardar los terminadores. Numéralas desde 1 para que la referencia coincida con la del editor. Una línea en blanco dentro del cuerpo sigue contando y también se conserva.",
 "Mantén un encabezado activo. Al ver un título nuevo empiezas otra colección de líneas. Si aparece texto antes del primer encabezado o el mismo título aparece dos veces, detén la lectura para evitar asignaciones dudosas. Une el cuerpo de cada sección al terminar."
 ],
 partes:[["if linea", "Inspecciona la línea tal como llegó."],['.startswith("## "):',"Solo reconoce el prefijo acordado."],[" titulo = linea[3:]","Extrae el nombre después de los tres caracteres."],[".strip()","Retira espacios del título. El cuerpo se procesa aparte."]],
 ejemplo:'texto = "## Acceso\\nCorreo\\n\\n## Materiales\\nPC"\nfor n, linea in enumerate(texto.splitlines(), 1):\n    if linea.startswith("## "):\n        print(n, linea[3:].strip())',salida:"1 Acceso\n4 Materiales",
 pasos:[["1 · Empezar","La línea 1 abre Acceso."],["2 · Contar","Correo y la línea vacía ocupan dos posiciones."],["3 · Cambiar","El título Materiales comienza en la línea 4."]],
 cambios:[["Unir el cuerpo",'print("\\n".join(["Trae tu PC.", "Incluye datos."]))',"Trae tu PC.\nIncluye datos.","join pone un salto entre las líneas."],["Un signo dentro del párrafo",'print("Ver ## Acceso".startswith("## "))',"False","El marcador debe aparecer al principio."]],
 error:['cuerpo = "    ejemplo"\nprint(cuerpo.strip())',"El texto pierde cuatro espacios","Recorta el encabezado y conserva cada línea del contenido sin strip."],
 puente:"En la tarea 81, la línea de referencia es la del encabezado Materiales. Guarda el texto completo bajo ese título para devolverlo cuando el índice lo solicite.",
 lab:"Recorre el texto formado por las líneas «## Acceso», «Correo» y «## Cupos». Imprime solo los números de línea y los títulos.",meta:"1 Acceso\n3 Cupos",sol:'texto = "## Acceso\\nCorreo\\n## Cupos"\nfor n, linea in enumerate(texto.splitlines(), 1):\n    if linea.startswith("## "):\n        print(n, linea[3:].strip())',
 orientacion:"Cuenta todas las líneas antes de filtrar.",pista:"Usa startswith y toma el texto a partir de la posición 3.",
 quiz:['texto = "## A\\n\\n## B\\n"\nprint(len(texto.splitlines()))',"¿Cuántas líneas se recorren?",["2","3","4"],1,"La línea vacía interna cuenta. El salto final no crea otra línea."],
 reflexion:"¿Cómo afecta un título repetido a la consulta de la política?",claves:["Una sola clave podría apuntar a dos textos distintos.","El lector debe avisar de la ambigüedad antes de sobrescribir."]},
{
 titulo:"Conservar la procedencia",pregunta:"¿Podrías demostrar de qué archivo salió el cupo 08?",
 problema:"Una compañera encuentra un cupo con cero inicial. Necesita averiguar si apareció así en el catálogo o si lo cambió el programa.",
 teoria:[
 "La procedencia describe el origen de una observación. Para poder verificarla conserva el dato leído y un localizador. En este lote hay una sola carpeta y cada archivo tiene un nombre diferente. Si juntaras varias entregas necesitarías identificar también el lote.",
 "Encapsula la fila original dentro de `datos`. Coloca archivo y registro en el nivel exterior. Así, un proveedor puede enviar una columna llamada archivo sin sobrescribir la referencia que añadió tu programa.",
 "Cada formato usa su propio localizador. El registro CSV empieza en 1, el índice JSON comienza en 0 y la línea de texto empieza en 1. El número solo tiene sentido junto al archivo y al nombre de su unidad."
 ],
 partes:[['{"archivo": ruta.name,',"El nombre localiza la fuente en este lote."],[' "registro": n,',"Número lógico de la fila de datos."],[' "datos": fila}',"Conserva las celdas originales separadas de la referencia."]],
 ejemplo:'fila = {"cupos":"08", "archivo":"externo"}\nr = {"archivo":"talleres.csv", "registro":3, "datos":fila}\nprint(r["archivo"], r["registro"])\nprint(r["datos"]["archivo"], r["datos"]["cupos"])',salida:"talleres.csv 3\nexterno 08",
 pasos:[["1 · Recibir","La fila tiene un campo propio llamado archivo."],["2 · Añadir","El envoltorio registra la fuente local sin tocar las celdas."],["3 · Auditar","Puedes recuperar ambos nombres y el valor 08."]],
 cambios:[["Localizar una sección",'s={"archivo":"normas.txt","linea":12}\nprint(s["archivo"], s["linea"])',"normas.txt 12","La referencia apunta al título."],["Inspeccionar sin cambiar",'fila={"cupos":" 08 "}\nprint(repr(fila["cupos"]))',"' 08 '","repr deja visibles los espacios antes y después del número."]],
 error:['fila={"archivo":"externo"}\nfila["archivo"]="local.csv"\nprint(fila)',"El dato original fue reemplazado","Separa los metadatos del diccionario del proveedor."],
 puente:"Cuando alguien pregunte quién escribió 08, podrás mostrar talleres.csv, registro 3 y el valor intacto. Convertir y validar los cupos corresponde a las próximas unidades.",
 lab:"Guarda la fila con cupos 05 dentro de datos. Añade archivo plazas.csv y registro 7 al exterior e imprime los tres valores.",meta:"plazas.csv 7 05",sol:'r={"archivo":"plazas.csv","registro":7,"datos":{"cupos":"05"}}\nprint(r["archivo"], r["registro"], r["datos"]["cupos"])',
 orientacion:"Hay dos niveles de claves.",pista:"El cupo pertenece a datos.",
 quiz:['r={"registro":3,"datos":{"registro":"A"}}\nprint(r["datos"]["registro"])',"¿Qué aparece?",["3","A","KeyError"],1,"El acceso interior recupera el valor del proveedor."],
 reflexion:"¿Cuándo dejaría de bastar el nombre de archivo y el número de registro?",claves:["Dos lotes pueden traer un archivo con el mismo nombre.","Conviene conservar también una versión o identificador de lote."]},
{
 titulo:"Seguir el vínculo completo",pregunta:"¿Qué haces si dos documentos reclaman el mismo taller?",
 problema:"Solo puedes recomendar materiales si la cadena de referencias es inequívoca. Un documento de otra edición podría dar indicaciones desactualizadas.",
 teoria:[
 "Empieza por la tarea y extrae su taller_id. Busca una única fila cuyo id coincida y un único documento con ese taller_id. En este lote se acordó una política activa por taller. Solo después usa el nombre de la sección para recuperar el texto.",
 "La expresión `[x for x in lista if condicion]` guarda todas las coincidencias. Al contar los resultados puedes distinguir ausencia, coincidencia única y ambigüedad. Elegir siempre el primer elemento ocultaría dos de esos estados.",
 "Una tarea libre termina el recorrido con None. Una referencia presente que no se puede resolver señala un problema en las fuentes. Expón ese fallo con ValueError. Evita rellenar el dato por parecido de títulos o por proximidad de filas."
 ],
 partes:[["unico(", "Función incluida en el proyecto. Exige una sola coincidencia."],["indice, ","Entradas obtenidas al leer el JSON."],['"taller_id", ',"Clave a buscar dentro de datos."],["codigo)","El código de taller que llegó desde la agenda."]],
 ejemplo:'tarea={"taller_id":"T03"}\ndocs=[{"taller_id":"T02","seccion":"Acceso"},\n      {"taller_id":"T03","seccion":"Materiales"}]\nlista=[d for d in docs if d["taller_id"]==tarea["taller_id"]]\nif len(lista)==1:\n    print(lista[0]["seccion"])',salida:"Materiales",
 pasos:[["1 · Partir","La tarea apunta a T03."],["2 · Relacionar","El primer documento se descarta por el código. Solo queda el segundo."],["3 · Resolver","La clave Materiales lleva al texto exacto de la política."]],
 cambios:[["Sin coincidencia",'print(len([x for x in ["T01","T02"] if x=="T03"]))',"0","El ID solicitado no está cubierto."],["Dos coincidencias",'print(len([x for x in ["T03","T03"] if x=="T03"]))',"2","Elegir una política por posición ocultaría el conflicto."]],
 error:['docs = []\nprint(docs[0])',"IndexError en una lista vacía","Comprueba primero que haya una única coincidencia."],
 puente:"La misión devuelve las tres evidencias juntas. Cambia de la 81 a la 63 para verificar que también funciona cuando la posición del documento y el nombre de la sección cambian.",
 lab:"Entre T01, T03 y T03 cuenta las apariciones de T03. Si hay dos, imprime «Revisar» y el total.",meta:"Revisar 2",sol:'coinciden=[x for x in ["T01","T03","T03"] if x=="T03"]\nif len(coinciden)>1:\n    print("Revisar", len(coinciden))',
 orientacion:"Cuenta antes de seleccionar.",pista:"Filtra la lista y consulta len.",
 quiz:['refs=["T01","T03","T01"]\nprint(refs.count("T01")==1)',"¿Es una referencia única?",["True","False","None"],1,"Hay dos coincidencias."],
 reflexion:"¿Por qué conviene diferenciar una tarea libre de una política ausente?",claves:["Una tarea libre es válida y carece de referencia desde el inicio.","Una política ausente rompe una referencia que el taller sí necesitaba."]}
];

export const extra={
 lab:"Dos fichas de un lote nuevo apuntan a T08 y T20. Un índice relaciona T08 con Acceso y el texto ubica Acceso en la línea 6. Recorre los códigos y muestra la línea cuando exista o el aviso Sin documento.",
 meta:"T08 6\nT20 Sin documento",
 sol:'indice={"T08":"Acceso"}\nlineas={"Acceso":6}\nfor codigo in ["T08","T20"]:\n    if codigo in indice:\n        print(codigo, lineas[indice[codigo]])\n    else:\n        print(codigo, "Sin documento")',
 orientacion:"Hay un salto entre el código del taller y el nombre de la sección.",
 pista:"Usa dos diccionarios y comprueba la existencia antes de buscar."
};
