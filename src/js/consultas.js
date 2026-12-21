// Ejemplos ejecutables por separado. El proyecto reutiliza los módulos 01 a 04.
export const temasConsultas=[
{
 titulo:"Del pedido a los criterios",pregunta:"¿Qué significa «busco un taller para dos»?",
 problema:"Ana escribe «Somos dos, buscamos algo virtual de nivel inicial. Tenemos 500 pesos entre los dos». El catálogo guarda cada característica en una columna distinta.",
 teoria:[
 "Una consulta es una pregunta que tu programa puede contestar con los datos que tiene. Para convertir el mensaje de Ana en una búsqueda, separa las etiquetas del taller, el tamaño del grupo y el dinero disponible para el grupo completo.",
 "Las fichas que validaste ya usan etiquetas en minúsculas. Aplica a la pregunta la misma regla que aplicaste al catálogo. `split()` sin argumentos separa palabras aunque haya varios espacios y `join` las reúne con un solo espacio. `lower()` permite comparar las letras.",
 "Una tupla puede transportar modalidad, nivel y personas en un orden conocido. Deja el presupuesto para cuando conozcas el precio. Así puedes volver a cotizar las mismas opciones si Ana cambia la cantidad de dinero."
 ],
 partes:[['" ".join(',"Inserta un espacio entre palabras. El separador queda fuera de los paréntesis."],['nivel.split()', "Devuelve las palabras sin los blancos de los extremos."],[').lower()', "Convierte la etiqueta reconstruida a minúsculas."]],
 ejemplo:'modalidad = " Virtual "\nnivel = "  INICIAL  "\nmodo = modalidad.strip().lower()\netiqueta = " ".join(nivel.split()).lower()\npedido = (modo, etiqueta, 2)\nprint(pedido)',salida:"('virtual', 'inicial', 2)",
 pasos:[["1 · Leer","Las dos etiquetas llegan con espacios y mayúsculas."],["2 · Preparar","El nivel queda en minúsculas. La modalidad ya era una sola palabra."],["3 · Agrupar","El último elemento de la tupla es el entero 2."]],
 cambios:[["Un nivel de dos palabras",'nivel="  Nivel   UNO "\nprint(" ".join(nivel.split()).lower())',"nivel uno","El separador interno también se normaliza."],["Conservar el mensaje original",'s=" Inicial "\nlimpio=s.strip().lower()\nprint(repr(s), repr(limpio))',"' Inicial ' 'inicial'","Las operaciones devuelven cadenas nuevas. Puedes conservar la entrada para explicar el cambio."]],
 error:['modo=" Virtual "\nmodo.strip().lower()\nprint(modo=="virtual")',"La comparación devuelve False porque modo conserva sus espacios","Guarda el valor que devuelve la limpieza o úsalo directamente en la comparación."],
 puente:"Reutiliza `texto(valor, etiqueta=True)` de la unidad 02 en ambos campos de la consulta. El precio y los cupos ya llegaron convertidos desde el lote.",
 lab:"Normaliza las cadenas «  VIRTUAL » y « Nivel   UNO » y muestra ambas etiquetas junto al entero 3, separadas por una barra con espacios.",
 meta:"virtual / nivel uno / 3",sol:'def limpiar(s):\n    return " ".join(s.split()).lower()\nprint(limpiar("  VIRTUAL "),limpiar(" Nivel   UNO "),3,sep=" / ")',
 orientacion:"Examina los espacios que hay entre las dos palabras del nivel.",pista:"Usa split sin argumentos y luego une las palabras con un espacio.",
 quiz:['nivel="  NIVEL   UNO "\nprint(nivel.strip().lower()=="nivel uno")',"¿Qué imprime y por qué?",["True, se eliminan todos los espacios","False, quedan espacios internos","Un error de tipo"],1,"strip limpia los extremos. La separación entre NIVEL y UNO sigue siendo de tres espacios."],
 reflexion:"¿Por qué guardarías 500 aparte de la tupla de búsqueda?",claves:["El alcance de la búsqueda lo determinan modalidad, nivel y grupo.","Cambiar el límite de gasto permite cotizar otra vez los mismos talleres."]
},
{
 titulo:"Un pedido válido",pregunta:"¿Qué diferencia hay entre cero personas y cero resultados?",
 problema:"Una pantalla vacía puede indicar que ningún taller recibe a siete personas o que alguien olvidó completar el nivel. La respuesta útil es distinta en cada caso.",
 teoria:[
 "Primero decide qué entradas sabe interpretar tu función. Aquí se aceptan dos cadenas con contenido y una cantidad entera positiva de personas. Una etiqueta nueva como «mixta» tiene sentido aunque hoy no exista en el catálogo.",
 "Python admite `True` en algunas operaciones numéricas. Incluso `isinstance(True, int)` devuelve True. Cuando el contrato necesita exactamente un entero, `type(n) is int` permite excluir los booleanos. Con `and`, la comparación con cero se ejecuta solo si se cumplió la primera condición.",
 "Un pedido inválido produce `ValueError` con una explicación. Un pedido válido puede producir una lista vacía. Valida antes del bucle para que la función mantenga esa distinción aun cuando el lote esté vacío. El presupuesto se expresa en pesos enteros y puede ser cero si el grupo busca un curso gratuito."
 ],
 partes:[["type(n) is int","Comprueba el tipo del valor que recibió la función."],[" and ","Si la izquierda falla, la derecha se omite."],["n > 0","Exige por lo menos una persona."]],
 ejemplo:'def grupo(n):\n    return type(n) is int and n > 0\n\nfor valor in (2, 0, True, "2"):\n    print(repr(valor), grupo(valor))',salida:"2 True\n0 False\nTrue False\n'2' False",
 pasos:[["1 · Dos cantidades","2 pasa ambas pruebas. 0 falla en la segunda."],["2 · Un indicador","True es de tipo bool. La comprobación termina ahí."],["3 · Una cadena","El texto «2» se rechaza sin intentar compararlo con un número."]],
 cambios:[["Una etiqueta en blanco",'s=" \\t "\nprint(bool(s.strip()))',"False","La cadena limpia tiene longitud cero."],["Cero pesos y una plaza",'n=1\ntope=0\nprint(n>0, tope>=0)',"True True","El mínimo válido depende de qué representa cada cantidad."]],
 error:['n="2"\nprint(n > 0 and type(n) is int)',"TypeError al comparar una cadena con un entero","Comprueba el tipo primero. En la terminal argparse convierte los argumentos numéricos antes de invocar la función."],
 puente:"En `centro/consultas.py` ya tienes `exigir`. Valida el tipo de las etiquetas antes de llamar a texto y comprueba que conserven palabras después de limpiarlas.",
 lab:"Recorre los valores 0, True, 2.0, 3 y la cadena «4». Imprime solo los enteros positivos que aceptarías como grupo.",
 meta:"3",sol:'for n in (0, True, 2.0, 3, "4"):\n    if type(n) is int and n>0:\n        print(n)',
 orientacion:"Hay una diferencia entre el valor y el tipo.",pista:"Comprueba el tipo exacto antes de usar >.",
 quiz:['n=True\nprint(isinstance(n,int), type(n) is int)',"¿Qué muestra Python?",["False False","True True","True False"],2,"bool es una subclase de int y conserva su propio tipo."],
 reflexion:"Una persona elige nivel avanzado y otra deja el nivel en blanco. ¿Cómo distingues los casos?",claves:["Avanzado es una consulta válida que podría devolver una lista vacía.","El campo en blanco requiere corregir la entrada antes de buscar."]
},
{
 titulo:"Filtros simultáneos",pregunta:"¿Por qué Datos queda fuera si también es inicial?",
 problema:"Datos tiene ocho plazas y cuesta menos que Python. Ana necesita conectarse desde otra ciudad. Basta que falle la modalidad para descartar esa opción.",
 teoria:[
 "Un filtro conserva los elementos que cumplen una condición. La expresión que decide si una ficha pasa se llama predicado y produce un valor verdadero o falso. Puedes darle un nombre para entender qué pregunta responde.",
 "Ana exige que coincidan tanto modalidad como nivel. Une las condiciones con `and`. Con `or` alcanzarías un resultado diferente, porque bastaría cumplir una de las dos. Prueba mentalmente cada variante con un taller presencial de nivel inicial.",
 "Tus datos admitidos viven en `ficha[\"datos\"]`. Lee ese diccionario para decidir y conserva la ficha completa cuando pase. El archivo, el registro y la entrada original serán útiles al explicar cómo llegó una opción al resultado."
 ],
 partes:[['d["modalidad"] == "virtual"',"La primera condición descarta la asistencia presencial."],[" and ","Las dos pruebas deben ser verdaderas."],['d["nivel"] == "inicial"',"Incluso un taller virtual debe tener el nivel pedido."]],
 ejemplo:'fichas = [\n    {"registro": 1, "datos": {"modalidad": "virtual", "nivel": "inicial"}},\n    {"registro": 3, "datos": {"modalidad": "presencial", "nivel": "inicial"}}\n]\nresultado = []\nfor ficha in fichas:\n    d = ficha["datos"]\n    if d["modalidad"] == "virtual" and d["nivel"] == "inicial":\n        resultado.append(ficha)\nprint([f["registro"] for f in resultado])',salida:"[1]",
 pasos:[["1 · Abrir","Cada ficha tiene un diccionario interior y un registro exterior."],["2 · Decidir","La primera cumple ambas etiquetas. La segunda falla en la modalidad."],["3 · Conservar","Como guardaste la ficha completa, aún puedes mostrar el número de registro."]],
 cambios:[["Basta una coincidencia",'virtual=False\ninicial=True\nprint(virtual or inicial)',"True","Con or también entraría Datos."],["Solo cambia el nivel",'modo="virtual"\nnivel="avanzado"\nprint(modo=="virtual" and nivel=="inicial")',"False","Este caso adicional detecta un filtro que mira únicamente la modalidad."]],
 error:['f={"registro":3,"datos":{"nivel":"inicial"}}\nprint(f["nivel"])',"KeyError al intentar leer una columna en el nivel exterior","En una ficha admitida las columnas limpias están dentro de datos."],
 puente:"El filtro de Data Explorer empieza por `aceptadas`. T05 y T06 ya tienen sus motivos de rechazo y permanecen fuera de las consultas.",
 lab:"Recorre las ternas (T11, virtual, avanzado), (T12, presencial, inicial) y (T13, virtual, inicial). Imprime el código que cumple las dos etiquetas del pedido de Ana.",
 meta:"T13",sol:'filas=[("T11","virtual","avanzado"),("T12","presencial","inicial"),("T13","virtual","inicial")]\nfor codigo,modo,nivel in filas:\n    if modo=="virtual" and nivel=="inicial":\n        print(codigo)',
 orientacion:"Los primeros dos casos pasan una condición cada uno.",pista:"Exige ambas comparaciones en el mismo if.",
 quiz:['modo="presencial"\nnivel="inicial"\nprint(modo=="virtual" or nivel=="inicial")',"¿Qué error de selección revela el resultado?",["Acepta un taller presencial","Descarta todos los iniciales","Exige ambas etiquetas"],0,"El nivel verdadero basta para que or acepte el registro."],
 reflexion:"Si devuelves únicamente el diccionario interior, ¿qué pierdes al investigar una diferencia de precio?",claves:["Se pierde la procedencia con el nombre de archivo y el registro.","Se pierde la fila original que permite contrastar la conversión del importe."]
},
{
 titulo:"Cupo para el grupo",pregunta:"¿Cuándo alcanza el último lugar?",
 problema:"Web tiene un lugar libre. Para Ana sola es una opción. Si viene acompañada, dividir el grupo entre dos talleres incumpliría el pedido.",
 teoria:[
 "Las plazas pertenecen a cada taller. Para que todo el grupo asista al mismo, una ficha debe tener al menos tantas plazas como personas. La igualdad cuenta. Si el grupo es de cinco, las cinco plazas de Python alcanzan justo.",
 "Recorre las fichas una vez y agrega las que pasen a una lista nueva. Así mantienes el orden del lote y también puedes trabajar con un iterador. Un segundo recorrido sobre un generador ya agotado produciría una lista vacía.",
 "Buscar permite comparar escenarios. Descontar cupos durante una consulta alteraría la siguiente pregunta. Con las mismas plazas y el mismo pedido deberías obtener el mismo resultado cada vez que leas el catálogo."
 ],
 partes:[["cupos","Cantidad disponible en un taller individual."],[" >= ","Acepta tanto la igualdad como una cantidad mayor."],["personas","Tamaño completo del grupo que quiere asistir."]],
 ejemplo:'virtuales = [("T01", 5), ("T02", 6), ("T04", 1)]\nfor personas in (2, 5, 6, 7):\n    ids = [codigo for codigo, cupos in virtuales if cupos >= personas]\n    print(personas, ids)',salida:"2 ['T01', 'T02']\n5 ['T01', 'T02']\n6 ['T02']\n7 []",
 pasos:[["1 · Dos o cinco","Web queda fuera. El límite de Python todavía alcanza para cinco."],["2 · Seis","Agentes tiene exactamente seis plazas y queda como única opción."],["3 · Siete","La lista vacía informa que ningún taller virtual puede recibir a todos."]],
 cambios:[["Ana viene sola",'cupos=[5,6,1]\nprint(sum(c>=1 for c in cupos))',"3","Cada comparación verdadera aporta uno al recuento de talleres."],["Un iterador agotado",'filas=iter([5,6,1])\nprint([c for c in filas if c>=2])\nprint(list(filas))',"[5, 6]\n[]","La primera comprensión consumió todos los elementos, incluso el descartado."]],
 error:['cupos=[1,1]\nprint(sum(cupos)>=2)',"La suma dice True aunque ningún taller pueda recibir a dos personas","Compara cada cantidad con el tamaño del grupo antes de incluir el taller."],
 puente:"`buscar` puede recibir un iterador. En la misión tendrás una lista estable de aceptadas para repetir consultas. Una búsqueda sin coincidencias debe devolver `[]`.",
 lab:"Para grupos de tres y cuatro, filtra (T21, 3) y (T22, 1) por plazas. Imprime una lista de códigos por grupo en ese orden.",
 meta:"['T21']\n[]",sol:'filas=[("T21",3),("T22",1)]\nfor n in (3,4):\n    print([id_taller for id_taller,c in filas if c>=n])',
 orientacion:"Prueba primero un grupo que cabe justo.",pista:"Crea una lista nueva dentro de cada vuelta del bucle exterior.",
 quiz:['cupos=[5,6,1]\nprint([c for c in cupos if c>5])',"Para un grupo de cinco, ¿qué falla?",["Acepta el taller con una plaza","Devuelve también el cinco","Excluye las cinco plazas exactas"],2,"El operador estricto deja fuera el caso de igualdad."],
 reflexion:"Si Ana consulta dos veces con el mismo grupo, ¿qué debería suceder con los cupos?",claves:["Una consulta solo lee la disponibilidad y deja las plazas intactas.","Una reserva sería una operación aparte que sí modificaría el estado."]
},
{
 titulo:"Cotizar por ID",pregunta:"¿Cómo vuelves al taller elegido si cambia el orden?",
 problema:"Ana pregunta cuánto costaría T02. El catálogo podría venir ordenado por precio mañana y otro taller podría llamarse Agentes.",
 teoria:[
 "Una búsqueda general admite muchas respuestas. Para cotizar un taller concreto necesitas identificar exactamente una ficha. El código de taller se mantiene aunque cambie la posición de la fila o se corrija el nombre.",
 "Hay dos preguntas distintas. `codigo_taller` verifica la forma del código y conserva el cero de T02. `unico` comprueba que entre las fichas admitidas exista una sola con ese valor. T99 tiene forma válida aunque hoy falte en la colección.",
 "Si seleccionas el primer elemento a ciegas, una duplicación podría hacerte cobrar el precio equivocado. Comprueba la cantidad antes de extraer la ficha. Así puedes explicar tanto una referencia ausente como una ambigüedad."
 ],
 partes:[['f["datos"]["id"]',"Código normalizado guardado en la ficha."],[" == ","Compara las cadenas completas."],["codigo","Identificador que pidió la persona después de normalizarlo."]],
 ejemplo:'fichas = [{"datos": {"id": "T02", "precio_mxn": 300}},\n          {"datos": {"id": "T01", "precio_mxn": 180}}]\ncodigo = " t02 ".strip().upper()\ncoinciden = [f for f in fichas if f["datos"]["id"] == codigo]\nif len(coinciden) != 1:\n    raise ValueError("Revisa el ID")\nprint(coinciden[0]["datos"]["precio_mxn"])',salida:"300",
 pasos:[["1 · Normalizar","El código introducido se convierte en T02."],["2 · Contar","Solo la primera ficha tiene el ID buscado."],["3 · Extraer","El precio para esa ficha es 300 MXN por persona."]],
 cambios:[["Código bien formado y ausente",'ids=["T01","T02"]\nprint(ids.count("T99"))',"0","Un formato válido no garantiza que se ofrezca el taller."],["Un ID ambiguo",'ids=["T02","T02"]\nprint(ids.count("T02")==1)',"False","La misma cantidad de coincidencias que esperabas deja de cumplirse si hay dos registros."]],
 error:['ids=["T02","T01"]\nprint(ids[1])',"La posición 1 entrega T01 aunque el pedido era T02","Busca por el campo id. Incluso el orden de una lista filtrada puede cambiar."],
 puente:"Usa `unico(aceptadas, \"id\", codigo)` de la unidad 01. En la cotización se puede preguntar por cualquier taller admitido, incluso por uno que tenga pocas plazas.",
 lab:"Normaliza el código « t08 » y cuenta sus coincidencias en T08, T80 y T08. Imprime el código y la cantidad separados por un espacio.",
 meta:"T08 2",sol:'codigo=" t08 ".strip().upper()\nids=["T08","T80","T08"]\nprint(codigo,ids.count(codigo))',
 orientacion:"Distingue la posición del cero.",pista:"Conserva los dígitos en la cadena al convertirla a mayúsculas.",
 quiz:['ids=["T03","T01","T03"]\nprint(ids.count("T03"))',"¿Es seguro emitir una cotización para T03?",["Sí, el ID tiene el formato esperado","Hay que resolver dos coincidencias","Sí, basta usar la última"],1,"El código identifica dos fichas. Elegir una ocultaría el problema."],
 reflexion:"¿Qué tratarías de averiguar si un código supera la validación y falla en unico?",claves:["El taller podría faltar o haber sido rechazado durante la importación.","También puede haber más de una ficha con ese código."]
},
{
 titulo:"El importe del grupo",pregunta:"¿Los 300 pesos alcanzan para las dos personas?",
 problema:"Agentes figura a 300 MXN por persona. Ana tiene 500 MXN para todo el grupo. Comparar directamente las dos cifras le haría creer que le sobra dinero.",
 teoria:[
 "Una cantidad se entiende mejor cuando conoces su unidad. `precio_mxn` representa pesos por persona y `personas` cuenta asistentes. Al multiplicar desaparece la referencia individual y obtienes pesos para el grupo entero.",
 "El precio del catálogo es un entero porque todas las tarifas de esta muestra están expresadas en pesos completos. La multiplicación conserva esa precisión. Un taller gratuito cuesta cero y sigue siendo una opción válida.",
 "Guarda precio, cantidad y total en la cotización. Si el importe sorprende a Ana, podrás mostrar el cálculo y comprobar si cambió el precio del taller o el tamaño del grupo. Al realizar otra consulta toma la tarifa vigente del catálogo."
 ],
 partes:[["precio_mxn","Tarifa de una plaza del taller elegido."],[" * ","Repite el importe por cada integrante del mismo grupo."],["personas","Cantidad de plazas necesarias para el pedido."]],
 ejemplo:'precios = {"T01": 180, "T02": 300}\npersonas = 2\nfor codigo, precio_mxn in precios.items():\n    total = precio_mxn * personas\n    print(codigo, total, "MXN")',salida:"T01 360 MXN\nT02 600 MXN",
 pasos:[["1 · Una tarifa","En cada vuelta se lee el precio del taller actual."],["2 · Dos personas","Cada taller se calcula para el mismo grupo de dos."],["3 · Dos alternativas","Los totales se muestran por separado. Ana elegirá un solo taller."]],
 cambios:[["Un tercer asistente",'precio=180\nprint(precio*3)',"540","La tarifa se conserva. El grupo mayor supera el límite de 500."],["Una beca completa",'precio=0\nprint(precio*2, precio*2<=0)',"0 True","Un presupuesto de cero permite una actividad gratuita."]],
 error:['precio="180"\nprint(precio*2)',"Python repite la cadena y muestra 180180","Trabaja con los enteros de la ficha aceptada. El campo original del CSV sigue siendo texto."],
 puente:"La salida de `cotizar` incluye `precio_mxn` y `total_mxn`. Las instrucciones de Acceso siguen viviendo en el documento de la unidad 04 aunque cambie la tarifa.",
 lab:"Calcula el importe de tres plazas a 125 MXN cada una. Imprime la operación completa con el signo ×, el igual y la moneda.",
 meta:"125 × 3 = 375 MXN",sol:'precio=125\npersonas=3\nprint(precio,"×",personas,"=",precio*personas,"MXN")',
 orientacion:"Localiza qué valor se refiere a una sola plaza.",pista:"Pasa al print los dos factores y su producto.",
 quiz:['datos={"precio_mxn":90,"cupos":8}\nprint(datos["precio_mxn"]*3)',"¿Qué explica el resultado?",["Tres asistentes cuestan 270 MXN","Reservaste tres plazas","Las ocho plazas cuestan 270 MXN"],0,"La tarifa se multiplicó por el grupo. Los cupos disponibles siguen en ocho."],
 reflexion:"¿Por qué sería arriesgado calcular a partir de original en vez de datos?",claves:["El CSV contiene cadenas y la multiplicación podría repetir texto.","datos ya contiene el valor numérico normalizado y validado."]
},
{
 titulo:"Dos decisiones independientes",pregunta:"¿Un taller caro puede tener plazas libres?",
 problema:"Agentes tiene seis plazas y cuesta 600 MXN para dos. Web cuesta 200 MXN para dos y tiene una sola plaza. Ana necesita saber por qué cada opción encaja o queda fuera.",
 teoria:[
 "La disponibilidad compara las plazas del taller con el número de asistentes. El presupuesto compara el importe de todo el grupo con el dinero que puede gastar. Las dos preguntas tienen sus propias respuestas booleanas.",
 "Conserva ambas respuestas incluso cuando una sea falsa. Un `if` seguido de `elif` podría omitir el segundo cálculo. Dos asignaciones independientes permiten distinguir las cuatro combinaciones posibles, incluso un taller lleno y demasiado caro.",
 "Después de buscar por etiquetas y cupos, una recomendación exige también que el total sea menor o igual al límite. Si la persona pregunta por ID, puedes calcular el importe aunque falte espacio y señalarlo. Cotizar un grupo en esas condiciones sirve para informar."
 ],
 partes:[["total_mxn","Importe de todas las plazas solicitadas."],[" <= ","Incluye el caso en que se gasta exactamente el dinero disponible."],["presupuesto","Límite común del grupo en la misma moneda."]],
 ejemplo:'for codigo, cupos, precio in [("T02", 6, 300), ("T04", 1, 100)]:\n    disponible = cupos >= 2\n    total_mxn = precio * 2\n    en_presupuesto = total_mxn <= 500\n    print(codigo, disponible, en_presupuesto)',salida:"T02 True False\nT04 False True",
 pasos:[["1 · Plazas","T02 recibe a dos personas y a T04 le falta una plaza."],["2 · Dinero","El total de T02 supera 500. El importe de T04 queda por debajo."],["3 · Explicar","Aumentar el presupuesto ayudaría con T02. Web seguiría sin espacio suficiente."]],
 cambios:[["El grupo dispone de 600",'print(6>=2, 300*2<=600)',"True True","Las seis plazas alcanzan y el total coincide con el límite."],["Ninguna condición se cumple",'print(1>=2, 100*2<=150)',"False False","Falta una plaza y también faltan 50 MXN."]],
 error:['cupos=6\ntotal=600\ndisponible=cupos>=2 and total<=500\nprint(disponible)',"Se informa False para disponibilidad aunque sobran cuatro lugares","Calcula los dos indicadores por separado. Combínalos al decidir la recomendación."],
 puente:"El simulador permite comparar las mismas fichas con 500 y 600 MXN. Observa que la lista con cupo conserva sus dos integrantes mientras cambia la recomendación.",
 lab:"Para tres personas y un presupuesto de 240 MXN, calcula ambos indicadores para 2 plazas a 80 MXN y 4 plazas a 100 MXN. Imprime una línea por taller, primero la disponibilidad.",
 meta:"False True\nTrue False",sol:'for cupos,precio in [(2,80),(4,100)]:\n    print(cupos>=3,precio*3<=240)',
 orientacion:"Una opción cuesta justo el límite aunque falte una plaza.",pista:"Haz las comparaciones en el mismo orden en cada vuelta.",
 quiz:['cupos=2\nprecio=250\nprint(cupos>=2, precio*2<=500)',"¿Qué ocurre en ambos límites?",["True False","False True","True True"],2,"Tanto la capacidad como el presupuesto admiten la igualdad."],
 reflexion:"Si solo devolvieras False al cotizar T02 y T04 para dos con 500 MXN, ¿qué le faltaría saber a Ana?",claves:["T02 tiene plazas y le faltan 100 MXN.","T04 entra en presupuesto y le falta una plaza."]
},
{
 titulo:"Una respuesta verificable",pregunta:"¿Qué política recibe Ana si elige Python?",
 problema:"Python y Agentes comparten las palabras de Acceso. La lista de documentos puede venir en otro orden y Ana necesita la edición que corresponde al taller elegido.",
 teoria:[
 "Combina las funciones mediante sus resultados. Primero obtienes las fichas que tienen las etiquetas y las plazas pedidas. Luego cotizas cada ID y localizas la política cuyo `taller_id` coincide con ese código. El número de posición de un documento podría cambiar.",
 "Cada opción conserva su cotización y su política completa. En una lista aparte guarda los ID recomendados por precio. Mantener estos dos niveles permite explicar una alternativa costosa y recuperar la edición exacta si cambia el presupuesto.",
 "Comprueba la relación con una prueba que cambie solo un dato. Al pasar de 599 a 600 MXN, T02 debe entrar en las recomendaciones y mantener POL-A v01. Si desaparece otra opción, cambian las plazas o se intercambian documentos, ya sabes qué parte investigar."
 ],
 partes:[['d["taller_id"]',"El documento preparado guarda el código de taller en el nivel exterior."],[" == ","La relación se comprueba por igualdad exacta."],["codigo","ID de la alternativa que estás cotizando."]],
 ejemplo:'docs = [{"taller_id": "T02", "id": "POL-A"},\n        {"taller_id": "T01", "id": "POL-P"}]\nrecomendadas = []\nfor codigo, total in [("T01", 360), ("T02", 600)]:\n    pares = [d for d in docs if d["taller_id"] == codigo]\n    if len(pares) != 1:\n        raise ValueError("Revisa la política")\n    print(codigo, pares[0]["id"])\n    if total <= 500:\n        recomendadas.append(codigo)\nprint(recomendadas)',salida:"T01 POL-P\nT02 POL-A\n['T01']",
 pasos:[["1 · Relacionar","T01 encuentra su documento en la segunda posición."],["2 · Conservar","También mostramos la política de T02, aunque exceda el límite."],["3 · Recomendar","Solo T01 está dentro de los 500 MXN."]],
 cambios:[["El límite sube a 600",'opciones=[("T01",360),("T02",600)]\nprint([i for i,t in opciones if t<=600])',"['T01', 'T02']","La cotización de Agentes entra al alcanzar el límite exacto."],["Hay opciones pero falta dinero",'totales=[360,600]\nprint(len(totales),sum(t<=350 for t in totales))',"2 0","Dos talleres admiten al grupo. Ninguno cumple su presupuesto."]],
 error:['ids=["T01","T02"]\npoliticas=["POL-A","POL-P"]\nprint(list(zip(ids,politicas)))',"zip empareja por posición y aquí intercambia las dos políticas","Usa el taller_id de cada documento y exige una única coincidencia por opción."],
 puente:"La misión devuelve datos que la terminal puede presentar y otra aplicación podrá consultar. En la unidad 06 exportarás el catálogo y los documentos con sus fuentes para poder auditar el resultado.",
 lab:"Usa las parejas (T02, POL-A) y (T01, POL-P) en ese orden. Recorre las opciones T01 por 360 y T02 por 600. Con un presupuesto de 500 imprime el ID y la política de cada recomendada.",
 meta:"T01 POL-P",sol:'docs=dict([("T02","POL-A"),("T01","POL-P")])\nfor codigo,total in [("T01",360),("T02",600)]:\n    if total<=500:\n        print(codigo,docs[codigo])',
 orientacion:"Asocia por el código de taller antes de mostrar la política.",pista:"Si las claves ya son únicas, puedes construir un diccionario con dict.",
 quiz:['r={"opciones":["T01","T02"],"recomendadas":[]}',"¿Qué le explicarías al grupo?",["El catálogo está vacío","Hay dos opciones con cupo y ambas exceden el límite","Falta el documento de T01"],1,"La lista de opciones conserva los talleres con plazas. El presupuesto decide el segundo resultado."],
 reflexion:"Si T02 baja a 240 MXN por persona, ¿qué cambia para dos con 500 MXN?",claves:["El total pasa a 480 MXN y T02 se suma a las recomendadas.","La disponibilidad y la política POL-A v01 se mantienen."]
}
];
export const extra={
 lab:"Compara dos presupuestos de 599 y 600 MXN para dos personas. Usa (T01, 5, 180), (T02, 6, 300) y (T04, 1, 100) con ID, plazas y tarifa. Muestra cada límite, los códigos con cupo y los recomendados. Separa los códigos con comas y los tres campos con una barra entre espacios.",
 meta:"599 / T01,T02 / T01\n600 / T01,T02 / T01,T02",
 sol:'filas=[("T01",5,180),("T02",6,300),("T04",1,100)]\nopciones=[(i,p*2) for i,c,p in filas if c>=2]\nfor limite in (599,600):\n    ids=",".join(i for i,t in opciones)\n    recomendadas=",".join(i for i,t in opciones if t<=limite)\n    print(limite,ids,recomendadas,sep=" / ")',
 orientacion:"Construye una sola lista de talleres con cupo para el grupo.",pista:"En cada vuelta compara el total con el límite y une los ID con join."
};
