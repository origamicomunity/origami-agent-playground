// Ejemplos autónomos. La práctica usa los archivos y lectores del proyecto.
export const temasDocumentos=[
{
 titulo:"Del taller al documento",pregunta:"¿Qué debería llevar Ana al taller de Datos?",
 problema:"La tarea 81 dice «Revisar diseño». El catálogo confirma que quedan ocho cupos para T03. Ana aún necesita saber si tiene que llevar una computadora.",
 teoria:[
 "Un registro del catálogo describe un taller con cantidades y etiquetas. Una política guarda instrucciones escritas para alguien. La cantidad de plazas puede cambiar sin que cambie el material que hay que llevar.",
 "La agenda enlaza la tarea con un taller. El índice JSON enlaza ese taller con una edición de la política y el título de una sección. El archivo de texto contiene las palabras que leyó Ana. Cada fuente responde una pregunta distinta.",
 "Preparar un documento consiste en reunir el contenido y los datos que permiten reconocerlo y verificarlo. En esta unidad lo guardarás en un diccionario en memoria. La exportación a disco llegará en la unidad 06."
 ],
 partes:[['codigo = ',"Nombre de la clave que necesitamos para buscar."],['tarea',"Registro recuperado de la agenda."],['["taller_id"]',"Identificador que enlaza con el catálogo y el índice."]],
 ejemplo:'tarea = {"id": 81, "taller_id": "T03"}\ntaller = {"id": "T03", "cupos": 8}\npolitica = {"taller_id": "T03", "seccion": "Materiales"}\ncodigo = tarea["taller_id"]\nprint(codigo == taller["id"] == politica["taller_id"])\nprint(politica["seccion"])',salida:"True\nMateriales",
 pasos:[["1 · Agenda","81 identifica la tarea y T03 identifica el taller."],["2 · Comparar","Las dos comparaciones deben cumplirse para que la cadena sea verdadera."],["3 · Consultar","Materiales indica dónde leer la instrucción."]],
 cambios:[["Quedan menos plazas",'t={"cupos":8}\np={"seccion":"Materiales"}\nt["cupos"]-=1\nprint(t["cupos"],p["seccion"])',"7 Materiales","La disponibilidad cambia de forma independiente."],["Dos tareas con el mismo título",'a={"titulo":"Revisar diseño","taller_id":None}\nb={"titulo":"Revisar diseño","taller_id":"T03"}\nprint(a["titulo"]==b["titulo"], a["taller_id"]==b["taller_id"])',"True False","El título común no establece el vínculo."]],
 error:['taller={"id":"T03","cupos":8}\nprint(taller["texto"])',"KeyError porque el catálogo carece de esa clave","Usa el ID para localizar la política en el índice y el contenido en el archivo de texto."],
 puente:"Tu lector de la unidad 01 ya sabe abrir estas tres fuentes. Ahora vas a producir documentos reutilizables para los talleres que superaron el lote de la unidad 03.",
 lab:"Crea una tarea con taller_id T04 y una referencia con taller_id T04 y sección Lista de espera. Comprueba la coincidencia de los códigos e imprime la sección.",
 meta:"Lista de espera",sol:'tarea={"taller_id":"T04"}\nref={"taller_id":"T04","seccion":"Lista de espera"}\nif tarea["taller_id"]==ref["taller_id"]:\n    print(ref["seccion"])',
 orientacion:"¿Qué campo aparece en ambas entradas?",pista:"Compara taller_id antes del print.",
 quiz:['t={"id":81,"taller_id":"T03"}\nprint(t["taller_id"])',"¿Con qué valor buscas la política?",["81","T03","Materiales"],1,"81 identifica la tarea. Su campo taller_id lleva al índice."],
 reflexion:"Si mañana cambia el precio de T03, ¿qué parte del documento necesitas volver a escribir?",claves:["El precio pertenece al catálogo.","Si la política sigue vigente, su texto y su versión se conservan."]
},
{
 titulo:"Identidad y versión",pregunta:"¿Por qué hay cuatro políticas si solo hay tres secciones?",
 problema:"T01 y T02 remiten a «Acceso». Si usas ese encabezado como clave única, una de las referencias desaparece.",
 teoria:[
 "El identificador de la política indica qué documento estás preparando. Su versión indica de qué edición se trata. El título de la sección sirve para recuperar el contenido. Varias políticas pueden consultar el mismo pasaje.",
 "Una tupla agrupa valores en un orden fijo. El par `(id, version)` permite comparar ediciones completas y se puede usar en un conjunto porque ambos valores son cadenas. La edición cambia si cambia cualquiera de los dos componentes.",
 "Conserva la versión textual que recibiste. Convertir `\"02\"` a un entero perdería el cero. Además, este índice contiene referencias activas y carece de una regla para elegir la más reciente a partir de la versión."
 ],
 partes:[["clave = (","Comienza una tupla para identificar la edición."],['d["id"], ',"Código de la política. La coma separa ambos componentes."],['d["version"])',"Versión exacta recibida como texto."]],
 ejemplo:'a={"id":"POL-P","version":"03","seccion":"Acceso"}\nb={"id":"POL-A","version":"01","seccion":"Acceso"}\nprint(a["seccion"]==b["seccion"])\nclaves={(d["id"],d["version"]) for d in [a,b]}\nprint(len(claves))',salida:"True\n2",
 pasos:[["1 · Texto común","Las dos referencias señalan Acceso."],["2 · Formar pares","La primera edición es POL-P con 03 y la otra POL-A con 01."],["3 · Contar","El conjunto contiene dos ediciones distintas."]],
 cambios:[["Otra edición del mismo documento",'print(("POL-D","01")==("POL-D","02"))',"False","La versión también participa en la identidad."],["Ceros significativos",'v="02"\nprint(v,str(int(v)),v==str(int(v)))',"02 2 False","Recuperar el tipo str no recupera el formato original."]],
 error:['por_titulo={}\nfor codigo in ("POL-P","POL-A"):\n    por_titulo["Acceso"]=codigo\nprint(por_titulo)',"La segunda asignación reemplaza la primera política","Guarda una ficha por edición y conserva la sección como referencia compartida."],
 puente:"En la práctica usaremos un acuerdo explícito. Cada taller admitido necesita una referencia activa y cada par de ID y versión se asigna a un solo taller. La sección puede compartirse.",
 lab:"Cuenta las ediciones distintas de los pares (GUIA, 01), (GUIA, 02) y (GUIA, 01). Conserva las versiones como texto. Imprime la cantidad y luego la segunda versión original.",
 meta:"2\n02",sol:'ediciones=[("GUIA","01"),("GUIA","02"),("GUIA","01")]\nprint(len(set(ediciones)))\nprint(ediciones[1][1])',
 orientacion:"El conjunto elimina únicamente los pares idénticos.",pista:"Consulta la versión de la segunda tupla en la lista original.",
 quiz:['a=("POL-D","02")\nb=("POL-D","2")\nprint(a==b)',"¿Las dos tuplas son iguales?",["True","False","TypeError"],1,"Sus segundos componentes son cadenas diferentes."],
 reflexion:"¿Qué se perdería al eliminar un documento solo porque repite el texto de otro?",claves:["Su identificador y su versión propios.","La asociación con uno de los talleres."]
},
{
 titulo:"El encabezado exacto",pregunta:"¿Qué pasa si «Acceso» y «Acceso libre» aparecen en el mismo archivo?",
 problema:"Una búsqueda parcial puede terminar en las instrucciones de otra sede. El índice ya indica el título preciso que debería existir.",
 teoria:[
 "El lector de la unidad 01 construyó un diccionario cuyas claves son los títulos extraídos de las líneas que empiezan por `## `. Cada valor contiene el archivo, la línea del encabezado y el texto que sigue hasta la próxima sección.",
 "La expresión `titulo in secciones` busca una clave completa. En cambio, `titulo in otro_titulo` compara dos cadenas y permite coincidencias parciales. Decide primero qué objeto estás consultando.",
 "Si el título no está, indica el problema con ValueError. Elegir la primera sección o reemplazar la referencia por una cadena vacía daría una respuesta sin respaldo. El lector ya rechaza encabezados repetidos."
 ],
 partes:[["if titulo ","El índice suministra el título esperado."],["in secciones","Se comprueba la pertenencia entre las claves del diccionario."],[":","El bloque siguiente puede consultar la sección encontrada."]],
 ejemplo:'secciones={"Acceso libre":{"linea":1},"Acceso":{"linea":5}}\ntitulo="Acceso"\nprint(titulo in "Acceso libre")\nprint(titulo in secciones)\nprint(secciones[titulo]["linea"])',salida:"True\nTrue\n5",
 pasos:[["1 · Subcadena","Acceso forma parte de otro título y podría dar un falso positivo."],["2 · Clave","El diccionario también contiene la clave exacta."],["3 · Línea","El encabezado que interesa empieza en la línea 5."]],
 cambios:[["Solo hay una coincidencia parcial",'s={"Acceso libre":1}\nprint("Acceso" in s)',"False","La clave exacta está ausente."],["Cambiar mayúsculas",'s={"Materiales":3}\nprint("materiales" in s,"Materiales" in s)',"False True","El contrato actual distingue ambas cadenas."]],
 error:['s={"Acceso libre":1,"Acceso":5}\nprint(next(k for k in s if k.startswith("Acceso")))',"La primera coincidencia es Acceso libre","Comprueba la clave completa indicada por el índice."],
 puente:"En localizar recibirás el diccionario ya leído y un título. Usa exigir para explicar por qué falta una sección antes de indexar el diccionario.",
 lab:"Crea secciones Sala grande y Sala con líneas 2 y 8. Consulta las claves exactas Sala y Sal. Muestra la línea cuando exista y la palabra ausente cuando falte.",
 meta:"8\nausente",sol:'s={"Sala grande":2,"Sala":8}\nfor titulo in ["Sala","Sal"]:\n    print(s[titulo] if titulo in s else "ausente")',
 orientacion:"Observa la diferencia entre el título y parte del título.",pista:"Usa in sobre el diccionario.",
 quiz:['s={"Acceso libre":"Entrada general"}\nprint("Acceso" in s)',"¿Qué devuelve la consulta?",["False","True","Entrada general"],0,"Se buscan claves completas en el diccionario."],
 reflexion:"Si el proveedor renombra Materiales, ¿qué vínculo revisarías?",claves:["La sección indicada por la referencia del índice.","La correspondencia exacta con el nuevo encabezado del texto."]
},
{
 titulo:"Preservar las instrucciones",pregunta:"¿Puedes detectar una sección vacía sin alterar una sola línea útil?",
 problema:"La política de Materiales tiene dos instrucciones. Si aplicas la limpieza de nombres de la unidad 02, las dos quedan pegadas en el mismo párrafo.",
 teoria:[
 "Una sección presente puede contener solo espacios y saltos de línea. Para comprobar si hay contenido usa `texto.strip()`. Una cadena vacía en una condición equivale a falso.",
 "El método strip devuelve otra cadena. Si solo consultas el resultado, puedes conservar el texto tal como lo entregó el lector. En esta unidad los saltos internos, los párrafos y la sangría forman parte del contenido.",
 "La línea de origen apunta al encabezado. El cuerpo comienza después y puede ocupar varias líneas. El lector ya convirtió los finales de línea a `\\n`. Vas a conservar ese texto leído, sin reconstruir el archivo byte por byte."
 ],
 partes:[['if ',"Se evalúa una condición de presencia."],['texto.strip()',"Una copia temporal sin blancos en los extremos permite detectar un cuerpo vacío."],[':',"Si hay contenido, conserva texto en la ficha original."]],
 ejemplo:'texto="  Trae tu computadora.\\n\\nLlega a las 8.  "\nprint(bool(texto.strip()))\nprint(repr(texto))',salida:"True\n'  Trae tu computadora.\\n\\nLlega a las 8.  '",
 pasos:[["1 · Leer","Hay dos espacios al principio, una línea vacía y dos espacios al final."],["2 · Comprobar","La copia recortada conserva letras y la condición es verdadera."],["3 · Devolver","repr permite ver los saltos y los espacios de la cadena original."]],
 cambios:[["Cuerpo sin instrucciones",'s=" \\n\\t "\nprint(bool(s),bool(s.strip()))',"True False","La longitud por sí sola no basta para comprobar el contenido."],["Dos líneas distintas",'s="Lleva tu PC.\\nTrae el cable."\nprint(len(s.splitlines()))\nprint(" ".join(s.split()))',"2\nLleva tu PC. Trae el cable.","La transformación de etiquetas borra la separación entre líneas."]],
 error:['s="  Paso 1\\n  Paso 2"\ns=s.strip()\nprint(repr(s))',"La primera instrucción perdió su sangría","Usa la cadena recortada solo para la condición y guarda el contenido original."],
 puente:"El visor destaca las dos instrucciones entre Materiales y Lista de espera. Una sección en blanco debe detener la preparación de esa referencia.",
 lab:"Comprueba los textos «   » y «  DNI» con strip. Si queda contenido imprime repr del original. En caso contrario imprime vacío.",
 meta:"vacío\n'  DNI'",sol:'for texto in ["   ","  DNI"]:\n    print(repr(texto) if texto.strip() else "vacío")',
 orientacion:"Diferencia la cadena usada para la prueba de la que vas a mostrar.",pista:"Aplica repr a texto, no al resultado de strip.",
 quiz:['s="  PC  "\ns.strip()\nprint(len(s))',"¿Cuántos caracteres conserva s?",["2","4","6"],2,"Como no hubo reasignación, conserva cuatro espacios y dos letras."],
 reflexion:"¿Qué diferencia hay entre una sección ausente y una sin contenido?",claves:["En la primera falta la clave del encabezado.","En la segunda se encontró una ubicación pero faltan las instrucciones."]
},
{
 titulo:"Dos ubicaciones para una ficha",pregunta:"¿Por qué documentos[0] y línea 3 pueden señalar la misma política?",
 problema:"Ana encontró POL-D en la primera entrada del JSON, pero en la primera línea del texto se lee Acceso. Necesita indicar la procedencia sin confundir las dos ubicaciones.",
 teoria:[
 "La posición del índice empieza en cero y permite volver al objeto JSON que asignó la edición al taller. La línea del texto empieza en uno y permite volver al encabezado. Son dos referencias a archivos distintos.",
 "Agrupa esos datos en dos diccionarios anidados. En `indice` guarda archivo y posicion. En `fuente` guarda archivo, seccion y linea. Fuera deja id, version, taller_id y texto. Así cada nombre de archivo tiene un significado preciso.",
 "Construye diccionarios nuevos para cada ficha. Dos documentos pueden apuntar al mismo pasaje. Si ambos comparten un diccionario mutable, editar una línea de prueba en uno alterará también el otro. Compartir el texto, que es inmutable, es seguro."
 ],
 partes:[['doc["fuente"]',"Abre los datos de procedencia del texto."],['["linea"]',"Selecciona la línea del encabezado."],[' == 3',"Verifica el ejemplo actual. El valor real viene del lector."]],
 ejemplo:'d={"indice":{"archivo":"indice.json","posicion":0},\n   "fuente":{"archivo":"politicas.txt","linea":3}}\nfor clave, dato in [("indice","posicion"),("fuente","linea")]:\n    origen=d[clave]\n    print(origen["archivo"],origen[dato])',salida:"indice.json 0\npoliticas.txt 3",
 pasos:[["1 · Seleccionar","La primera vuelta pide indice y posicion."],["2 · Leer","El cero indica el primer objeto del arreglo."],["3 · Localizar","La segunda vuelta indica la tercera línea del archivo de políticas."]],
 cambios:[["Compartir el diccionario",'a={"linea":1}\nb=a\nb["linea"]=9\nprint(a["linea"])',"9","Ambos nombres apuntan al mismo diccionario."],["Separar las referencias",'a={"linea":1}\nb=a.copy()\nb["linea"]=9\nprint(a["linea"],b["linea"])',"1 9","Para esta referencia de valores simples basta una copia superficial."]],
 error:['f={"archivo":"indice.json"}\nf["archivo"]="politicas.txt"\nprint(f)',"Al escribir la misma clave se perdió el archivo del índice","Anida los dos orígenes bajo claves distintas."],
 puente:"El segundo reto prepara las seis claves de cada documento. Si el proveedor desplaza un encabezado, la próxima lectura actualizará la línea aunque el ID permanezca igual.",
 lab:"Crea una ficha con origen en guia.json, posición 2, y en sala.txt, línea 7. Usa diccionarios anidados para imprimir un archivo y su ubicación en cada línea.",
 meta:"guia.json 2\nsala.txt 7",sol:'d={"indice":{"archivo":"guia.json","posicion":2},"fuente":{"archivo":"sala.txt","linea":7}}\nfor k,n in [("indice","posicion"),("fuente","linea")]:\n    print(d[k]["archivo"],d[k][n])',
 orientacion:"Cada ubicación necesita su propio nombre de archivo.",pista:"Accede primero al grupo y después a la clave interior.",
 quiz:['d={"indice":{"posicion":0},"fuente":{"linea":3}}\nprint(d["indice"]["posicion"])',"¿Qué representa la salida?",["Una línea inexistente","El primer documento del índice","El tercer párrafo"],1,"Las posiciones del arreglo empiezan en cero."],
 reflexion:"Si reordenas el JSON sin tocar el TXT, ¿qué parte de la ficha puede cambiar?",claves:["La posición de la referencia en el índice.","La línea del encabezado seguirá igual si el texto se conserva."]
},
{
 titulo:"Unir por el código del taller",pregunta:"¿Qué ocurre cuando el índice empieza por T03 y el catálogo por T01?",
 problema:"El catálogo validado conserva T01, T02, T03 y T04. El primer documento del índice es POL-D para T03. Juntar ambas listas por posición daría a T01 las instrucciones equivocadas.",
 teoria:[
 "Empieza por las fichas aceptadas de la unidad 03. Cada una lleva el ID normalizado en `ficha[\"datos\"][\"id\"]`. Solo esos talleres necesitan un documento. Una referencia extra en el índice puede pertenecer a un taller fuera del lote.",
 "Para cada código busca la entrada cuyo taller_id coincide. El auxiliar `unico` de la unidad 01 recibe una lista de entradas, el nombre del campo interior y el valor buscado. Exige una sola coincidencia y devuelve la entrada completa, incluida la posición.",
 "Recorrer las aceptadas conserva el orden del catálogo. El índice se consulta varias veces, así que en este proyecto se mantiene como la lista que entrega leer_indice. Con un conjunto grande podrías construir una tabla por ID comprobando antes las repeticiones."
 ],
 partes:[['unico(indice, ',"Busca entre las entradas que devolvió leer_indice."],['"taller_id", ',"Nombre del campo en los datos del documento."],["codigo)","ID normalizado de la ficha admitida."]],
 ejemplo:'catalogo=["T01","T03"]\nindice=[{"taller_id":"T03","id":"POL-D"},\n        {"taller_id":"T01","id":"POL-P"}]\nfor codigo in catalogo:\n    halladas=[d for d in indice if d["taller_id"]==codigo]\n    if len(halladas)==1:\n        print(codigo,halladas[0]["id"])',salida:"T01 POL-P\nT03 POL-D",
 pasos:[["1 · Seleccionar","T01 es el primer taller aceptado."],["2 · Buscar","La segunda entrada del índice tiene su código."],["3 · Continuar","El siguiente taller sigue el orden del catálogo aunque su documento aparezca antes."]],
 cambios:[["Juntar por posición",'print(list(zip(["T01","T03"],["POL-D","POL-P"])))',"[('T01', 'POL-D'), ('T03', 'POL-P')]","zip empareja posiciones y desconoce los códigos de las referencias."],["Excluir un rechazo",'aceptados={"T01","T03"}\nprint([c for c in ["T05","T03"] if c in aceptados])',"['T03']","Una referencia en el índice no convierte en válido al taller rechazado."]],
 error:['indice=[{"taller_id":"T03","id":"POL-D"}]\nprint(indice[0]["id"]=="T03")',"El documento usa POL-D como ID propio","Compara el ID del taller con taller_id de la referencia."],
 puente:"La colección final debe seguir el orden T01, T02, T03, T04. El primer documento de esa colección procede de documentos[2] del JSON.",
 lab:"Para los talleres B y A, en ese orden, recupera las referencias A → DOC-1 y B → DOC-2 de un diccionario. Imprime el taller y su documento separados por un espacio.",
 meta:"B DOC-2\nA DOC-1",sol:'indice={"A":"DOC-1","B":"DOC-2"}\nfor taller in ["B","A"]:\n    print(taller,indice[taller])',
 orientacion:"La lista de talleres decide el orden.",pista:"Usa cada código como clave del índice.",
 quiz:['ids=["T01","T03"]\nrefs={"T03":"D","T01":"P"}\nprint([refs[c] for c in ids])',"¿En qué orden aparecen los documentos?",["D, P","P, D","Depende del orden del índice"],1,"El recorrido lo determina ids."],
 reflexion:"¿Por qué comenzar desde las aceptadas en vez de preparar todo el índice?",claves:["El lote define los talleres que se pueden ofrecer.","Se evita preparar referencias ajenas o de talleres rechazados."]
},
{
 titulo:"Referencias en conflicto",pregunta:"¿Qué harías si T03 tuviera dos políticas activas?",
 problema:"Un proveedor dejó dos versiones en el índice activo. Elegir la primera haría depender las instrucciones del orden en que se guardó el archivo.",
 teoria:[
 "Para cada taller admitido hacen falta una referencia activa y una sección con contenido. Si hay cero o dos referencias, falta una decisión del proveedor. Aquí se interrumpe la preparación con ValueError para evitar presentar una colección incompleta como terminada.",
 "Hay otro conflicto posible. Dos talleres pueden tener una referencia cada uno, pero usar exactamente el mismo par de ID y versión. En el contrato de este ejercicio cada edición corresponde a un taller. Guarda las ediciones admitidas en un conjunto local.",
 "Compartir una sección sí está permitido. POL-P v03 y POL-A v01 citan Acceso. La igualdad del contenido no determina la identidad documental. Esta distinción permite conservar el vínculo de cada taller."
 ],
 partes:[["if clave ","La clave representa una edición completa."],["in vistas:","Comprueba si la edición ya fue asignada."],['\n    raise ValueError("Edición repetida")',"Impide devolver una colección ambigua."]],
 ejemplo:'vistas=set()\nfor clave in [("P","03"),("A","01"),("P","03")]:\n    if clave in vistas:\n        print("conflicto", clave[0], clave[1])\n        break\n    vistas.add(clave)\nprint(len(vistas))',salida:"conflicto P 03\n2",
 pasos:[["1 · Registrar","P con versión 03 entra en el conjunto."],["2 · Distinguir","A con versión 01 es otra edición."],["3 · Detectar","El tercer par ya está reservado. El ejemplo se detiene para mostrar el conflicto."]],
 cambios:[["Cardinalidad de una búsqueda",'for filas in [[],["D"],["D","E"]]:\n    print(len(filas)==1)',"False\nTrue\nFalse","Solo una coincidencia identifica la política activa."],["Mismo texto, otra identidad",'claves={("P","03"),("A","01")}\ntextos={"Acceso","Acceso"}\nprint(len(claves),len(textos))',"2 1","El conjunto de títulos borraría una diferencia importante."]],
 error:['refs=[("T03","02"),("T03","09")]\nprint(max(refs))',"La comparación elige un valor sin confirmar cuál está vigente","Exige una única referencia activa o una regla expresa del proveedor."],
 puente:"reunir usará dos comprobaciones diferentes. unico detecta problemas por taller. El conjunto detecta una edición asignada más de una vez.",
 lab:"Recorre los pares (A, 01), (A, 02), (A, 01). Imprime nueva o repetida por cada edición con un conjunto local.",
 meta:"nueva\nnueva\nrepetida",sol:'vistas=set()\nfor clave in [("A","01"),("A","02"),("A","01")]:\n    print("repetida" if clave in vistas else "nueva")\n    vistas.add(clave)',
 orientacion:"Una edición reúne dos componentes.",pista:"Consulta la tupla completa antes de añadirla al conjunto.",
 quiz:['referencias=["T01","T03","T03"]\nprint(referencias.count("T03"))',"¿Qué indica el resultado para el índice activo?",["Hay que usar la última","Falta T03","Hay dos candidatas y se debe revisar"],2,"El contrato exige una sola política activa por taller."],
 reflexion:"¿Por qué no aplicar automáticamente la regla del primer registro válido de la unidad 03?",claves:["Esa prioridad estaba acordada para el lote de talleres.","El índice de políticas no define qué edición vence cuando hay varias activas."]
},
{
 titulo:"Volver a la agenda",pregunta:"¿Por qué la tarea 72 se queda sin política aunque se llame igual que la 81?",
 problema:"Ana tiene dos tareas llamadas «Revisar diseño». Solo una está vinculada a un taller. Una asignación por el título podría indicarle que lleve una computadora a la actividad equivocada.",
 teoria:[
 "La misión reúne el trabajo anterior. Lee el catálogo, valida las filas, prepara una colección a partir de las aceptadas y busca la política por taller_id de la tarea. El informe devuelve los documentos y la política elegida.",
 "Hay dos situaciones distintas. Si taller_id es None, la agenda no asignó taller y la respuesta correcta es None. Si hay un código que no corresponde a ningún taller aceptado, existe un vínculo roto que debe señalarse con ValueError.",
 "Verifica la respuesta siguiendo la referencia hasta el texto original. Una prueba útil cambia una sola cosa por vez. Mover el encabezado modifica la línea. Cambiar el precio mantiene la política intacta. Una nueva lectura debe reflejar la fuente actual."
 ],
 partes:[['if codigo ',"Código que llegó de la agenda."],['is None:',"Detecta la ausencia explícita de taller."],['\n    politica = None',"La colección se mantiene y la selección queda vacía."]],
 ejemplo:'docs={"T03":"POL-D"}\nfor numero,codigo in [(81,"T03"),(72,None),(99,"T05")]:\n    if codigo is None:\n        print(numero,"sin taller")\n    elif codigo in docs:\n        print(numero,docs[codigo])\n    else:\n        print(numero,"revisar vínculo")',salida:"81 POL-D\n72 sin taller\n99 revisar vínculo",
 pasos:[["1 · Selección","T03 existe y conduce a POL-D."],["2 · Ausencia","La tarea 72 carece de vínculo por diseño."],["3 · Incidencia","La tarea de ensayo 99 sí trae un código, pero T05 quedó fuera del catálogo."]],
 cambios:[["Dos tareas, una política",'docs={"T03":"POL-D"}\nfor n in (47,81):\n    print(n,docs["T03"])',"47 POL-D\n81 POL-D","Las dos tareas reales apuntan al mismo taller."],["Comprobar la ubicación",'a={"id":"D","linea":3}\nb={"id":"D","linea":6}\nprint(a["id"]==b["id"],a["linea"]==b["linea"])',"True False","La identidad puede permanecer aunque el texto cambie de posición."]],
 error:['docs={"T03":"POL-D"}\nprint(docs.get(None),docs.get("T05"))',"Ambas consultas devuelven None y se pierde el vínculo roto","Primero distingue la ausencia explícita. Para un código presente exige una coincidencia."],
 puente:"Al cerrar la misión, las políticas quedan preparadas en memoria. La próxima unidad podrá consultar modalidad, nivel, plazas y precio en el catálogo y recuperar el documento por el mismo código.",
 lab:"Usa el índice T03 → POL-D. Procesa T03, None y T05 en ese orden. Imprime el documento, sin taller o revisar según corresponda.",
 meta:"POL-D\nsin taller\nrevisar",sol:'docs={"T03":"POL-D"}\nfor codigo in ["T03",None,"T05"]:\n    if codigo is None:\n        print("sin taller")\n    else:\n        print(docs.get(codigo,"revisar"))',
 orientacion:"Solo None significa que la tarea carece de taller.",pista:"Después de separar None, usa el código para buscar la política.",
 quiz:['t={"id":72,"taller_id":None}\nprint(t["taller_id"] is None)',"¿Qué devuelves en politica?",["None","La política de la 81","La primera de la colección"],0,"La ausencia es explícita y la colección se mantiene completa."],
 reflexion:"¿Cómo demostrarías que la preparación de políticas sigue funcionando después de mover una sección?",claves:["Volvería a leer los archivos y compararía la edición y el texto.","Verificaría que la línea de fuente apunta al nuevo encabezado."]
}
];

export const extra={
 lab:"Una biblioteca vincula libros con guías. L1 usa G-A versión 01, L2 usa G-B versión 02 y ambos citan la sección Sala con el texto Presenta tu pase. Prepara una ficha por libro, imprime el código del libro, ID, versión y texto separados por espacios. Termina mostrando cuántas ediciones y secciones distintas hay.",
 meta:"L1 G-A 01 Presenta tu pase.\nL2 G-B 02 Presenta tu pase.\n2 1",
 sol:'secciones={"Sala":"Presenta tu pase."}\nrefs=[("L1","G-A","01","Sala"),("L2","G-B","02","Sala")]\nfichas=[]\nfor libro,codigo,v,titulo in refs:\n    ficha={"libro":libro,"id":codigo,"version":v,"seccion":titulo,"texto":secciones[titulo]}\n    fichas.append(ficha)\n    print(libro,codigo,v,ficha["texto"])\nprint(len({(d["id"],d["version"]) for d in fichas}),len({d["seccion"] for d in fichas}))',
 orientacion:"Separa la edición de la guía y la sección que aporta su contenido.",pista:"Construye un conjunto de pares y otro de encabezados."
};
