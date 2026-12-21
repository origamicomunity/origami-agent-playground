// Los ejemplos y las variantes se ejecutan sin tener que descargar el catálogo.
const patron = codigo => "import re\n\n"+codigo;
export const temasNormalizacion=[
{
 titulo:"El original y la copia", pregunta:"¿De dónde salió el 8 si el archivo dice 08?",
 problema:"En el taller de Datos te preguntan por qué ahora ves 8 plazas. Tu informe de la unidad 01 decía 08. Antes de responder, tienes que poder reconstruir lo que llegó.",
 teoria:[
 "Normalizar es expresar datos equivalentes de una forma acordada. Para contar plazas puedes convertir `\"08\"` en el entero `8`. El cero inicial deja de verse. Si guardas solo el resultado, ya no puedes saber si recibiste 8, 08 o 008.",
 "Una asignación como `copia = fila` crea otro nombre para el mismo diccionario. Editar una de las dos referencias cambia lo que ves desde la otra. Con `fila.copy()` obtienes un diccionario independiente para sus campos de texto.",
 "La entrada de la unidad anterior tiene dos niveles. Copiar el envoltorio deja compartido el diccionario interior `datos`. Trabaja sobre la fila interior y conserva archivo y registro para que otra persona pueda verificar el cambio."
 ],
 partes:[["limpia = ","Nombre de la nueva fila de trabajo."],['entrada["datos"]',"El diccionario de celdas que entregó el lector CSV."],[".copy()","Crea una copia superficial. Aquí los valores interiores son cadenas inmutables."]],
 ejemplo:'entrada = {"registro": 3, "datos": {"cupos": "08"}}\nlimpia = entrada["datos"].copy()\nlimpia["cupos"] = int(limpia["cupos"])\nprint(entrada["datos"]["cupos"])\nprint(limpia["cupos"])',salida:"08\n8",
 pasos:[["1 · Leer","En la fila original el cero forma parte del texto."],["2 · Separar","La copia tiene sus propias claves y todavía contiene el texto 08."],["3 · Convertir","Solo en la copia se sustituye el valor de cupos por el entero 8."]],
 cambios:[["Dos nombres para una fila",'a={"cupos":"08"}\nb=a\nb["cupos"]=8\nprint(a["cupos"])',"8","La asignación dejó dos nombres apuntando al mismo objeto."],["Copiar solo el exterior",'a={"datos":{"cupos":"08"}}\nb=a.copy()\nprint(b["datos"] is a["datos"])',"True","La copia superficial conserva la referencia al diccionario de celdas."]],
 error:['a={"cupos":"08"}\na["cupos"]=int(a["cupos"])\nprint(a)',"La única fila disponible perdió el cero inicial","Copia los campos antes de reemplazar una cantidad."],
 puente:"Data Explorer devolverá una ficha con los mismos archivo y registro. Pondrás una copia de las celdas en original y otra, ya transformada, en datos.",
 lab:"Crea una fila con precio_mxn igual al texto 0100. Convierte el precio en una copia e imprime el valor de origen y el nuevo, en ese orden.",
 meta:"0100 100",sol:'fila={"precio_mxn":"0100"}\notra=fila.copy()\notra["precio_mxn"]=int(otra["precio_mxn"])\nprint(fila["precio_mxn"],otra["precio_mxn"])',
 orientacion:"Decide cuál de las dos filas puede cambiar.",pista:"Llama a copy sobre la fila que contiene precio_mxn.",
 quiz:['a={"cupos":"06"}\nb=a.copy()\nb["cupos"]=6\nprint(a["cupos"])',"¿Qué conserva a?",["6","06","None"],1,"El cambio se hizo sobre otra fila."],
 reflexion:"¿Qué perderías al guardar solo el cupo convertido?",claves:["La forma exacta recibida, incluidos los ceros o espacios.","La posibilidad de comparar el resultado con la fuente sin volver a leerla."]},
{
 titulo:"Espacios con significado",pregunta:"¿Por qué recortar los extremos deja dos nombres distintos?",
 problema:"Una sede envía «Taller de IA». Otra escribe el mismo título con varios espacios entre palabras y una tabulación al final. El filtro por igualdad devuelve una sola fila.",
 teoria:[
 "`strip()` elimina espacios en blanco de ambos extremos. Conserva los que están dentro. Es útil para recortar un código porque borrar un espacio interior podría ocultar un error.",
 "Sin argumentos, `split()` corta por grupos de espacios, tabulaciones o saltos de línea y devuelve una lista de palabras. `\" \".join(...)` vuelve a unirlas con un único espacio. Una celda de puros espacios produce una lista vacía y luego una cadena vacía.",
 "Esta regla se acuerda para nombres y etiquetas del catálogo. Aplicarla al texto de Materiales eliminaría el salto entre las dos instrucciones. El campo determina qué espacios puedes modificar."
 ],
 partes:[['" "',"El separador será un solo espacio."],[".join(","Une las piezas sin agregar separadores en los extremos."],["valor.split()", "Divide el texto en palabras y descarta grupos de espacios en blanco."],[")","La expresión completa devuelve una cadena nueva."]],
 ejemplo:'valor = "  Taller   de\\tIA  "\nprint(repr(valor.strip()))\nprint(valor.split())\nprint(" ".join(valor.split()))',salida:"'Taller   de\\tIA'\n['Taller', 'de', 'IA']\nTaller de IA",
 pasos:[["1 · Ver","repr permite distinguir la tabulación de los espacios."],["2 · Dividir","split encuentra tres palabras, sin piezas vacías."],["3 · Unir","Las palabras quedan separadas por dos espacios en total."]],
 cambios:[["Separador explícito",'print("A  B".split(" "))',"['A', '', 'B']","Cada espacio se considera un corte independiente."],["Sin nombre",'print(repr(" ".join("   ".split())))',"''","La celda en blanco sigue sin nombre."]],
 error:['print("IA y Diseño".replace(" ", ""))',"Las palabras quedan pegadas","Usa split y join para conservar los límites entre palabras."],
 puente:"La función texto limpiará nombres compuestos y etiquetas. Las columnas nota y version se conservarán tal como llegaron.",
 lab:"Usa split y join para convertir el título «  Datos   con   IA  » en una línea con un espacio entre palabras.",meta:"Datos con IA",sol:'nombre="  Datos   con   IA  "\nprint(" ".join(nombre.split()))',
 orientacion:"Observa la distancia entre palabras.",pista:"Usa split sin argumentos y une la lista con un espacio.",
 quiz:['print(len("  uno   dos  ".split()))',"¿Cuántas piezas se guardan?",["2","3","5"],0,"Los espacios repetidos forman un solo límite."],
 reflexion:"¿Por qué conviene conservar los saltos de una política?",claves:["Separan instrucciones y párrafos del documento.","Quitarlos cambia la presentación y las referencias por línea."]},
{
 titulo:"Nombres y etiquetas",pregunta:"¿Qué cambiarías en «Python para IA» y en «ViRTUAL»?",
 problema:"Ana recibe tres modalidades escritas como Virtual, VIRTUAL y virtual. Quiere agruparlas sin convertir la sigla IA del título en Ia.",
 teoria:[
 "Los nombres se muestran a personas. Una marca, una sigla y una tilde pueden distinguirlos. En este catálogo solo ajustamos sus espacios. `title()` vuelve a capitalizar las palabras y puede alterar siglas.",
 "Las etiquetas modalidad y nivel se comparan con formas en minúsculas. Primero ordena los espacios y después aplica `lower()`. El texto original sigue disponible si necesitas explicar la diferencia.",
 "Un parámetro booleano permite reutilizar la misma función. Con `etiqueta=False` el comportamiento habitual conserva las letras. El llamador activa el cambio de mayúsculas de manera explícita. Una etiqueta desconocida sigue siendo desconocida aunque quede en minúsculas."
 ],
 partes:[["limpio.lower()", "Transforma las letras de la cadena ya compactada."],[" if etiqueta ","Elige esta operación cuando el campo es una etiqueta."],["else limpio","En un nombre devuelve el texto con su capitalización original."]],
 ejemplo:'def texto(valor, etiqueta=False):\n    limpio=" ".join(valor.split())\n    return limpio.lower() if etiqueta else limpio\n\nprint(texto("  Python   para IA "))\nprint(texto("  ViRTUAL ", etiqueta=True))',salida:"Python para IA\nvirtual",
 pasos:[["1 · Preparar","Las dos llamadas usan la misma regla para los espacios."],["2 · Nombre","Sin el segundo argumento se mantiene IA."],["3 · Modalidad","Al activar etiqueta, las variantes pasan a virtual."]],
 cambios:[["Una etiqueta nueva",'print(" HÍBRIDA ".strip().lower())',"híbrida","La tilde permanece. La admisión de esta modalidad se decidirá aparte."],["Nombre sensible a mayúsculas",'print("IA para SQL".title())',"Ia Para Sql","El resultado cambia cómo se escriben las dos siglas."]],
 error:['print("Virtual en vivo".lower().replace(" en vivo", ""))',"El resultado pierde la condición en vivo","Cambiar palabras por equivalencias requiere una regla explícita del catálogo."],
 puente:"En la ficha final llama a texto una vez para nombre y pasa etiqueta=True por separado para modalidad y nivel.",
 lab:"Define una función que limpie espacios y convierta a minúsculas solo cuando recibe etiqueta=True. Ensáyala con «  IA   en SQL » y «  INICIAL ».",meta:"IA en SQL\ninicial",
 sol:'def texto(s, etiqueta=False):\n    s=" ".join(s.split())\n    return s.lower() if etiqueta else s\nprint(texto("  IA   en SQL "))\nprint(texto("  INICIAL ", etiqueta=True))',
 orientacion:"Ambos campos necesitan la misma limpieza de espacios.",pista:"Coloca la decisión después del join.",
 quiz:['nombre = "IA en Python"\nprint(nombre.lower() if False else nombre)',"¿Qué forma se conserva?",["Ia En Python","ia en python","IA en Python"],2,"La condición es falsa y se evalúa la rama que devuelve el nombre."],
 reflexion:"¿Alcanza con pasar «remoto» a minúsculas para llamarlo «virtual»?",claves:["Cambiar las letras no demuestra que las dos categorías sean equivalentes.","Una equivalencia necesita una regla de quien gestiona el catálogo."]},
{
 titulo:"Códigos que parecen cantidades",pregunta:"¿Por qué T03 y T3 podrían apuntar a talleres diferentes?",
 problema:"Una persona recortó los ceros de todos los campos. La tarea 81 sigue buscando T03 en la agenda, pero el nuevo catálogo ahora tiene T3.",
 teoria:[
 "Antes de elegir un tipo, identifica la pregunta que responde el campo. Cupos dice cuántas personas caben. El ID dice a qué taller se refiere la fila. El número de la versión identifica una edición del documento.",
 "Al convertir a entero el sufijo de `T03`, la representación `03` se pierde. Ante un código incompleto no puedes reconstruir el original solo con los caracteres que llegaron. Añadir un cero podría crear un vínculo falso.",
 "En este envío el proveedor permite espacios exteriores y una t minúscula en el prefijo. Usa `strip()` y `upper()` para comparar esa forma con la agenda. Conserva el ancho y los caracteres interiores hasta comprobar el patrón."
 ],
 partes:[["valor", "La celda del CSV se recibe como texto."],[".strip()", "Quita espacios de los bordes."],[".upper()", "Convierte el prefijo a mayúscula sin quitar ceros."]],
 ejemplo:'codigo = " t03 "\nclave = codigo.strip().upper()\nprint(clave)\nprint(clave == "T03")\nprint("T" + str(int(clave[1:])))',salida:"T03\nTrue\nT3",
 pasos:[["1 · Recortar","Solo se quitan los extremos."],["2 · Comparar","El valor T03 coincide con la clave de la tarea 81."],["3 · Contrastar","La última expresión muestra el daño de convertir el sufijo a número."]],
 cambios:[["Campo de versión",'v = "02"\nprint(v == str(int(v)))',"False","La versión también tiene un formato textual."],["Separación interna",'print(" T 03 ".strip().upper())',"T 03","El espacio interior sigue presente y la siguiente regla podrá detectarlo."]],
 error:['print("T" + "3".zfill(2))',"Aparece T03 aunque se recibió un código incompleto","Pide revisar la fuente. El acuerdo no permite completar dígitos ausentes."],
 puente:"La nueva fila de turno.csv debe conservar el enlace con el documento POL-D en su edición 02. Esa edición sigue en el índice de la primera unidad.",
 lab:"Limpia solo los bordes y la letra del código « t09 ». Imprime el resultado y la versión textual 03, conservando sus ceros.",meta:"T09 03",sol:'codigo=" t09 "\nprint(codigo.strip().upper(), "03")',
 orientacion:"Estos números identifican y no se suman.",pista:"Usa strip y upper sobre la cadena completa.",
 quiz:['print("t07".upper() == "T" + str(int("07")))','¿Qué resultado da la comparación?',["True","False","ValueError"],1,"El lado izquierdo conserva el cero y el derecho lo pierde."],reflexion:"¿Qué dato hace falta para decidir si T7 es un alias de T07?",claves:["Una regla explícita o una tabla de equivalencias.","La similitud visual de dos códigos es insuficiente para unirlos."]},
{
 titulo:"Comprobar un patrón completo",pregunta:"¿Un texto que contiene T03 ya es un código de taller?",
 problema:"La celda de un proveedor trae «T03 copia». Una búsqueda localiza T03 y el programa parece funcionar. Alguien podría terminar asignando una política al registro equivocado.",
 teoria:[
 "Una expresión regular describe una forma admisible. Aquí el acuerdo es una T seguida exactamente de dos dígitos del 0 al 9. `[0-9]` representa una posición y `{2}` exige dos repeticiones. Los corchetes no forman parte del código.",
 "`re.fullmatch` intenta hacer coincidir la cadena completa con el patrón. Devuelve un objeto de coincidencia o None. En una condición puedes usar el objeto directamente. `re.search` solo comprueba si el patrón aparece en algún lugar.",
 "Comprobar la forma y confirmar la existencia son preguntas distintas. T99 tiene una forma posible. Para saber si es un taller real hace falta buscarlo en el catálogo. En este reto solo compruebas la forma."
 ],
 partes:[["re.fullmatch(", "Exige que se cumpla el patrón en todo el texto."],['r"T',"La letra inicial es literal. El prefijo r escribe un patrón como cadena cruda."],['[0-9]{2}", ',"Dos dígitos ASCII consecutivos, incluidos ceros."],["codigo)", "La cadena ya recortada y pasada a mayúsculas."]],
 ejemplo:patron('for valor in (" t03 ", "T3", "T03x", "T99"):\n    codigo=valor.strip().upper()\n    ok=re.fullmatch(r"T[0-9]{2}", codigo)\n    print(codigo, bool(ok))'),salida:"T03 True\nT3 False\nT03X False\nT99 True",
 pasos:[["1 · Preparar","La t minúscula se vuelve T y los espacios exteriores desaparecen."],["2 · Verificar","T3 es corto. T03X tiene un carácter extra."],["3 · Limitar","T99 pasa el patrón aunque el catálogo pueda desconocerlo."]],
 cambios:[["Solo una parte coincide",patron('print(bool(re.search(r"T[0-9]{2}", "pedido T03")))'),"True","search encuentra el fragmento dentro de una frase."],["Un espacio dentro",patron('print(bool(re.fullmatch(r"T[0-9]{2}", "T 03")))'),"False","El patrón exige un dígito inmediatamente después de la T."]],
 error:[patron('print(bool(re.match(r"T[0-9]{2}", "T01extra")))'),"match acepta el prefijo de la cadena","Usa fullmatch para detectar también los caracteres finales."],
 puente:"La función exigir que ya conoces recibe una condición y un mensaje. Si el patrón falla, lanza ValueError antes de buscar el taller.",
 lab:"Comprueba los códigos T01, T8 y T03b con re.fullmatch. Imprime en cada línea el código y un booleano.",meta:"T01 True\nT8 False\nT03b False",
 sol:patron('for c in ("T01","T8","T03b"):\n    print(c, bool(re.fullmatch(r"T[0-9]{2}",c)))'),
 orientacion:"T03b tiene un inicio válido.",pista:"Convierte la coincidencia o None en un booleano con bool.",
 quiz:[patron('print(bool(re.fullmatch(r"T[0-9]{2}", "T00")))'),"¿Qué dice la regla de formato?",["True","False","El taller existe"],0,"El cero es un dígito admitido en ambas posiciones."],
 reflexion:"¿Cuándo todavía podría fallar una consulta si el código pasa el patrón?",claves:["El taller podría no existir en esta edición.","Dos filas con el mismo ID podrían volver ambigua la consulta."]},
{
 titulo:"Vacío, cero y signo",pregunta:"¿Puedes decir que no quedan plazas si la celda está vacía?",
 problema:"Un taller informa cero plazas. Otro dejó la celda en blanco y el tercero escribió -2. Si los tres acaban en cero, el equipo pierde dos incidencias que necesitaba revisar.",
 teoria:[
 "El CSV de este curso expresa una cantidad ausente como una cadena vacía o con espacios. Nuestra regla la representa con None. El texto `\"0\"` sí comunica una cantidad y se convierte al entero cero.",
 "`bool(0)` y `bool(None)` son falsos. Para distinguir estos estados después de convertirlos, compara con `is None`. Si usas `n or 0` se pierde la diferencia entre una cantidad conocida y una ausente.",
 "El signo también contiene información. El texto -2 representa un entero aunque un taller no pueda ofrecer plazas negativas. Guardar -2 permite que la unidad siguiente explique qué registro se rechaza y por qué."
 ],
 partes:[["None", "Representación acordada para una cantidad ausente."],[' if crudo == "" ', "Después de recortar, comprueba si queda algún carácter."],["else int(crudo)", "Solo para un texto cuyo formato numérico ya conoces."]],
 ejemplo:'for celda in (" ", "0", "08", "-2"):\n    crudo=celda.strip()\n    n=None if crudo=="" else int(crudo)\n    print(n, n is None)',salida:"None True\n0 False\n8 False\n-2 False",
 pasos:[["1 · Distinguir","El vacío se reconoce antes de intentar la conversión."],["2 · Contar","Las cadenas 0 y 08 producen números enteros."],["3 · Conservar","El signo menos se mantiene hasta comprobar la regla de negocio."]],
 cambios:[["Dos estados falsos",'print(bool(0), bool(None))',"False False","La prueba de verdad no distingue estos valores."],["Cero explícito",'n=0\nprint("pendiente" if n is None else n)',"0","La identidad con None conserva los ceros válidos."]],
 error:['print(max(0, int("-2")))',"La salida convierte un error del proveedor en un taller aparentemente lleno","Conserva el entero y deja la decisión sobre su admisión para la revisión del lote."],
 puente:"La fila T05 de talleres.csv conserva el -2. La fila T06 tiene nombre vacío. La normalización debe permitir que ambos casos lleguen con evidencia a la siguiente unidad.",
 lab:"Recorre los textos « », «00» y «-3». Imprime None para el vacío, cero para 00 y el entero negativo en la última línea.",meta:"None\n0\n-3",
 sol:'for s in [" ", "00", "-3"]:\n    limpio=s.strip()\n    print(None if limpio=="" else int(limpio))',
 orientacion:"Primero averigua si hay contenido.",pista:"Usa strip antes de comparar con la cadena vacía.",
 quiz:['cupos=0\nprint("sin dato" if cupos is None else "dato recibido")',"¿Qué sabe el sistema?",["sin dato","dato recibido","TypeError"],1,"Cero es un valor explícito."],
 reflexion:"¿Qué dos mensajes distintos mostrarías a quien quiere inscribirse?",claves:["Cero permite decir que no quedan plazas disponibles.","None requiere consultar disponibilidad antes de prometer o negar un lugar."]},
{
 titulo:"Convertir con una regla",pregunta:"¿Es válido transformar 2.5 en dos lugares?",
 problema:"El archivo contiene «1_000», «+4» y «2.5». Python acepta algunas de esas escrituras al convertir números. El proveedor solo acordó un signo menos opcional y dígitos ASCII.",
 teoria:[
 "En este intercambio precio_mxn se envía en pesos enteros y cupos cuenta plazas enteras. La regla del curso deja fuera decimales, signos de moneda, separadores y el signo más. En otro proyecto habría que acordar el formato antes de cambiarlo.",
 "El patrón `-?[0-9]+` admite un menos opcional seguido de uno o más dígitos. El signo de interrogación modifica solo al menos y el signo más del patrón exige al menos una cifra. Un menos aislado queda fuera.",
 "Primero resuelve el vacío. Después exige que el texto completo cumpla el patrón y finalmente usa int. Si hay un fallo, incluye el nombre del campo en ValueError para que la persona sepa dónde mirar. Ninguna de estas reglas convierte texto dudoso en un cero."
 ],
 partes:[["re.fullmatch(", "Revisa la cadena completa."],['r"-?', "Admite cero o una aparición del signo menos."],['[0-9]+", ', "Exige una o más cifras del 0 al 9."],["limpio)", "Los espacios exteriores ya se eliminaron."]],
 ejemplo:patron('for s in ("-2", "08", "+4", "2.5", "1_000"):\n    if re.fullmatch(r"-?[0-9]+", s):\n        print(int(s))\n    else:\n        print("revisar", s)'),salida:"-2\n8\nrevisar +4\nrevisar 2.5\nrevisar 1_000",
 pasos:[["1 · Signo","La regla reconoce el signo de -2."],["2 · Dígitos","08 se puede convertir sin redondear ni adivinar."],["3 · Señalar","El resto conserva su forma para que alguien pueda explicar el problema."]],
 cambios:[["Lo que permite Python",'print(int("1_000"))',"1000","El contrato externo puede ser más estricto que int."],["Signo sin cifra",patron('print(re.fullmatch(r"-?[0-9]+", "-") is None)'),"True","El último grupo debe aparecer al menos una vez."]],
 error:['print(int(float("2.9")))',"El resultado 2 oculta la fracción","Rechaza el formato antes de convertir. El mensaje debe identificar el campo."],
 puente:"La misma función cantidad sirve para cupos y precio_mxn. El parámetro campo permite comunicar cuál de los dos valores incumplió el formato.",
 lab:"Para «003», «2.5» y «-4», comprueba el patrón del curso. Imprime el entero si es válido o «Revisar cupos» cuando falle.",meta:"3\nRevisar cupos\n-4",
 sol:patron('for s in ["003","2.5","-4"]:\n    print(int(s) if re.fullmatch(r"-?[0-9]+",s) else "Revisar cupos")'),
 orientacion:"No elimines caracteres interiores.",pista:"El menos es opcional. Las cifras son obligatorias.",
 quiz:[patron('print(bool(re.fullmatch(r"-?[0-9]+", " 8 ")))'),"¿Qué pasa antes de aplicar strip?",["True","False","ValueError"],1,"Los espacios todavía forman parte del texto y el patrón no los contempla."],
 reflexion:"¿Por qué conviene que ValueError incluya el nombre del campo?",claves:["La fila puede tener varias cantidades con el mismo formato.","Indicar el campo orienta la corrección en el archivo original."]},
{
 titulo:"Una ficha que se puede verificar",pregunta:"¿Cómo demuestras que sigues hablando del mismo taller?",
 problema:"El nuevo turno llega en otro orden. El taller de la tarea 81 está en el registro 2 y trae el ID « t03 ». Ana quiere revisar los cupos y mantener el enlace a la política de Materiales.",
 teoria:[
 "Una ficha verificable reúne origen, registro, celdas originales y valores preparados. Aplica una regla por campo. Los campos extra viajan intactos porque todavía no hay un acuerdo para transformarlos.",
 "Una regla de limpieza de texto es idempotente si repetirla da el mismo resultado. Puedes comprobarlo con un nombre o un código limpio. La función que recibe una fila CSV completa tiene otro contrato. Espera cantidades como cadenas y entrega enteros o None.",
 "Para comprobar el resultado cruza el código normalizado con el taller_id de la tarea. El registro de un archivo puede cambiar en otro envío. El código permite volver al documento y la procedencia permite explicar qué versión de los datos consultaste."
 ],
 partes:[['ficha["original"]',"Celdas que recibió el lector para esta fila."],['["cupos"]',"La representación textual del cupo."],[' == " 08 "',"Comprueba el valor exacto de la fuente, incluidos los espacios."]],
 ejemplo:'fila={"id":" t03 ", "cupos":" 08 ", "nota":"  PC "}\ndatos=fila.copy()\ndatos["id"]=fila["id"].strip().upper()\ndatos["cupos"]=int(fila["cupos"])\nprint(datos["id"]=="T03", datos["cupos"])\nprint(repr(fila["cupos"]), repr(datos["nota"]))',salida:"True 8\n' 08 ' '  PC '",
 pasos:[["1 · Copiar","Se preserva la nota desconocida sin reescribirla."],["2 · Relacionar","El ID vuelve a coincidir con el de la agenda y el cupo se puede usar como número."],["3 · Demostrar","repr hace visibles los espacios de la evidencia original."]],
 cambios:[["Aplicar dos veces",'def limpiar(s):\n    return " ".join(s.split())\na=limpiar("  IA   y Datos ")\nprint(limpiar(a)==a)',"True","La segunda limpieza mantiene el nombre."],["Dos archivos, mismo ID",'a=("talleres.csv", 3, "T03")\nb=("turno.csv", 2, "T03")\nprint(a[2]==b[2], a[:2]==b[:2])',"True False","El taller coincide, las ubicaciones son distintas."]],
 error:['fila={"id":"T03","nota":"PC"}\nlimpia={"id":fila["id"]}\nprint("nota" in limpia)',"Se perdió la nota al reconstruir la fila desde cero","Parte de una copia y sustituye solo los campos contemplados."],
 puente:"La misión combina el rastreo de la unidad 01 con el nuevo lector de fichas. La comparación final debe mostrar el documento POL-D v02, el registro 2 del nuevo turno y las ocho plazas.",
 lab:"Copia una fila con id « t04 », cupos «01» y nota «Web». Conserva la nota, ajusta ID y cupos, e imprime el ID nuevo, el cupo entero, la nota y el cupo original.",meta:"T04 1 Web 01",
 sol:'a={"id":" t04 ","cupos":"01","nota":"Web"}\nb=a.copy()\nb["id"]=a["id"].strip().upper()\nb["cupos"]=int(a["cupos"])\nprint(b["id"], b["cupos"], b["nota"], a["cupos"])',
 orientacion:"Separa la fuente de la fila de trabajo.",pista:"El último valor se lee desde el diccionario inicial.",
 quiz:['a={"id":"T03","registro":3}\nb={"id":"T03","registro":2}\nprint(a["id"]==b["id"])',"¿Coinciden los códigos a pesar del cambio de posición?",["Sí","No","Falta convertirlos"],0,"La identidad del taller pertenece al código."],
 reflexion:"¿Qué mostrarías si alguien cuestionara por qué hay ocho cupos?",claves:["El nombre de la fuente, el registro y la celda original.","La regla que llevó de la cadena 08 al entero 8 y el vínculo con T03."]}
];

export const extra={
 lab:"Otro proveedor envía tres cantidades de ejemplares. Recibes « 00 », « » y «2.5». Muestra 0, Pendiente y Revisar cantidad en líneas distintas, aplicando las reglas de formato sin redondear.",
 meta:"0\nPendiente\nRevisar cantidad",
 sol:patron('for valor in [" 00 ", " ", "2.5"]:\n    s=valor.strip()\n    if not s:\n        print("Pendiente")\n    elif re.fullmatch(r"-?[0-9]+", s):\n        print(int(s))\n    else:\n        print("Revisar cantidad")'),
 orientacion:"Los tres casos tienen destinos diferentes.",pista:"Decide primero si está vacío y después comprueba la forma del número."
};
