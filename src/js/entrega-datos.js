// Cada fragmento se puede ejecutar por separado. Las escrituras de ejemplo son temporales.
export const temasEntregaDatos=[
{
 titulo:"El destino de cada fila",pregunta:"¿Qué pasó con los dos talleres que faltan?",
 problema:"El proveedor envió seis registros y Ana solo puede consultar cuatro talleres. Para entregar el catálogo necesitas explicar esa diferencia con datos que otra persona pueda revisar.",
 teoria:[
 "Conciliar un lote consiste en dar cuenta de todo lo que entró. En la unidad 03 cada registro terminó en una de dos listas. Al sumar las longitudes de las dos listas debes recuperar la cantidad que leyó el importador.",
 "El número de recibidas procede de la lectura original. Si lo vuelves a calcular sumando los resultados, cualquier pérdida quedará oculta. Por eso comparas el número que traía el informe con el total que puedes explicar ahora.",
 "Una fila rechazada puede tener varios motivos. Cuenta la fila una vez y conserva todas las razones junto a su archivo y su número de registro. Así quien corrige el CSV puede encontrarla aunque el nombre esté vacío."
 ],
 partes:[['recibidas',"Cantidad registrada al leer el CSV."],[' == ',"Comprueba si ambos lados representan la misma cantidad de registros."],['len(buenas) + len(malas)',"Cuenta las decisiones de las dos listas."]],
 ejemplo:'recibidas = 6\nbuenas = [1, 2, 3, 4]\nmalas = [(5, ["Negativo en cupos"]), (6, ["Falta nombre"])]\nprint(recibidas == len(buenas) + len(malas))\nfor registro, motivos in malas:\n    print(registro, " / ".join(motivos))',salida:"True\n5 Negativo en cupos\n6 Falta nombre",
 pasos:[["1 · Entradas","El lector informó seis filas de datos. La cabecera queda fuera."],["2 · Decisiones","Hay cuatro elementos aceptados y dos rechazados."],["3 · Evidencia","El registro 5 tiene una cantidad negativa. En el 6 falta el nombre."]],
 cambios:[["Una fila con dos problemas",'malas=[["Falta nombre","Negativo en cupos"]]\nprint(len(malas),len(malas[0]))',"1 2","El primer valor cuenta filas. El segundo cuenta los problemas de la primera fila."],["Falta un rechazo",'recibidas=6\nprint(recibidas==4+1)',"False","Quedó una fila sin explicación. Revisa el recorrido antes de entregar."]],
 error:['aceptadas=4\nrechazadas=1\nrecibidas=aceptadas+rechazadas\nprint(recibidas==aceptadas+rechazadas)',"La comparación siempre da True porque ambos lados se calcularon de la misma forma","Conserva el conteo del lector como referencia independiente."],
 puente:"La función `validar_lote` ya devuelve recibidas, aceptadas y rechazadas. Tu primer reto transformará esa información en un informe que acompañe al catálogo.",
 lab:"Un lote trae cinco filas. Se aceptaron 1, 3 y 5. La fila 2 tiene dos motivos y la 4 tiene uno. Muestra recibidas, aceptadas y rechazadas separadas por espacios.",
 meta:"5 3 2",sol:'buenas=[1,3,5]\nmalas={2:["Falta nombre","Falta nivel"],4:["Falta precio"]}\nprint(5,len(buenas),len(malas))',
 orientacion:"Distingue el registro de sus causas.",pista:"Usa len sobre la colección de registros rechazados.",
 quiz:['errores=[["Falta nombre","Falta nivel"],["Cupos negativos"]]\nprint(len(errores))',"¿Cuántas filas quedaron fuera?",["Tres","Dos","Una"],1,"Cada lista interior corresponde a una sola fila, incluso si contiene dos problemas."],
 reflexion:"Si el proveedor corrige el registro 6, ¿qué debería cambiar en el siguiente informe si todo lo demás se conserva?",claves:["El lote sigue teniendo seis registros y pasa a cinco aceptados y uno rechazado si la corrección es válida.","El registro 5 conserva su motivo y su origen."]
},
{
 titulo:"Una decisión por registro",pregunta:"¿Puede cerrar la suma y faltar una fila?",
 problema:"En un lote de cuatro registros, tres aparecen como aceptados y uno como rechazado. Al leer el detalle notas que el registro 3 figura en ambas listas.",
 teoria:[
 "El balance comprueba cantidades. Una segunda comprobación revisa qué registros componen esas cantidades. Si una fila se contó dos veces, puede ocultar la ausencia de otra.",
 "En un único CSV, `registro` comienza en 1 y aumenta con cada fila de datos. El registro identifica una entrada de la lectura. El ID de taller identifica la oferta. Dos filas pueden anunciar el mismo taller y seguir siendo entradas diferentes.",
 "Reúne los números de las dos listas y compara su versión ordenada con `list(range(1, n + 1))`. Ordenar conserva las repeticiones. Para varios archivos necesitarías incluir también el nombre de la fuente al identificar una entrada."
 ],
 partes:[["sorted(registros)","Crea una lista ordenada sin modificar el orden de las decisiones."],[" == ","La comparación considera cada posición y la longitud total."],["list(range(1, n + 1))","Genera desde el primer registro hasta n, incluido."]],
 ejemplo:'buenas = [1, 2, 3]\nmalas = [3]\nn = 4\nregistros = buenas + malas\nprint(len(registros) == n)\nprint(sorted(registros) == list(range(1, n + 1)))\nprint(sorted(set(range(1, n + 1)) - set(registros)))',salida:"True\nFalse\n[4]",
 pasos:[["1 · Contar","Aparecen cuatro decisiones. La suma cierra."],["2 · Comparar","La secuencia contiene 3 dos veces y carece de 4."],["3 · Localizar","La diferencia de conjuntos señala el número ausente."]],
 cambios:[["Las listas llegaron en otro orden",'print(sorted([3,1]+[2])==list(range(1,4)))',"True","La verificación admite cualquier orden si cada registro aparece una vez."],["Solo hay cabecera",'n=0\nprint(list(range(1,n+1)))',"[]","La lista esperada está vacía. Tampoco debería haber decisiones."]],
 error:['filas=[1,2,2,3]\nprint(set(filas)=={1,2,3})',"Al convertir a conjunto desaparece la segunda aparición del 2","Conserva la cantidad y las repeticiones al validar la secuencia completa."],
 puente:"En `conciliar` unirás registros aceptados y rechazados de talleres.csv. La operación debe detectar tanto una ausencia como una decisión repetida.",
 lab:"Combina los registros aceptados 4 y 1 con los rechazados 3 y 2. Imprime la lista ordenada y en otra línea el resultado de compararla con los cuatro registros esperados.",
 meta:"[1, 2, 3, 4]\nTrue",sol:'registros=sorted([4,1]+[3,2])\nprint(registros)\nprint(registros==list(range(1,5)))',
 orientacion:"El orden de las decisiones puede diferir del orden del CSV.",pista:"El límite superior de range queda fuera.",
 quiz:['n=3\nregistros=[1,1,3]\nprint(len(registros)==n)',"¿Por qué conviene revisar la secuencia completa?",["Se repite 1 y falta 2","El último registro es 3","Es necesario ordenar el archivo original"],0,"La cantidad de posiciones coincide aunque una fila desapareció."],
 reflexion:"¿Por qué dos filas con ID T03 deben contarse por separado al conciliar?",claves:["Cada fila ocupa un registro distinto en la fuente.","Una puede resultar admitida y la otra rechazada por duplicación."]
},
{
 titulo:"Qué publicar del catálogo",pregunta:"¿Necesita el cliente todas las columnas del CSV?",
 problema:"La columna nota cambia según el proveedor. El programa que calcula importes necesita una tarifa numérica, el código del taller y las condiciones de búsqueda.",
 teoria:[
 "Una proyección construye una vista con los campos que necesita el destinatario. Seleccionar explícitamente las claves evita que una columna nueva del proveedor se incorpore por accidente al formato que recibe otra aplicación.",
 "La ficha de la unidad 02 conserva tanto la fila original como sus datos normalizados. En la exportación tomamos los valores de `datos`. Así T03 sigue siendo una cadena y sus cupos se guardan como el número 8, aunque en el CSV figuraran como 08.",
 "Conserva el archivo y el registro alrededor de los datos. Las funciones de búsqueda de la unidad 05 seguirán encontrando las columnas donde las esperan y podrás localizar la fila de origen. Construye diccionarios nuevos para dejar intacta la evidencia."
 ],
 partes:[["{campo: ","Cada clave de salida tendrá el mismo nombre que en la ficha."],['datos[campo]',"Lee el valor ya normalizado con su tipo."],[" for campo in campos}","Repite la operación solo para las claves acordadas."]],
 ejemplo:'datos = {"id": "T03", "cupos": 8, "nota": "Uso interno"}\ncampos = ("id", "cupos")\npublicos = {campo: datos[campo] for campo in campos}\nprint(publicos)\nprint("nota" in datos)',salida:"{'id': 'T03', 'cupos': 8}\nTrue",
 pasos:[["1 · Acordar","El ejemplo reduce el contrato a dos campos para observar la proyección."],["2 · Copiar","Se guarda T03 como texto y 8 como entero."],["3 · Verificar","La nota sigue en la fuente aunque quede fuera de la salida."]],
 cambios:[["El proveedor añade una etiqueta",'d={"id":"T03","etiqueta":"nuevo"}\nprint({k:d[k] for k in ("id",)})',"{'id': 'T03'}","La lista explícita de campos mantiene el formato elegido."],["Volver al texto crudo",'f={"original":{"cupos":"08"},"datos":{"cupos":8}}\nprint(f["original"]["cupos"]*2, f["datos"]["cupos"]*2)',"0808 16","El texto se repite y el entero se multiplica. El tipo afecta la consulta."]],
 error:['datos={"id":"T03","nota":"interna"}\nsalida=datos\ndel salida["nota"]\nprint(datos)',"La eliminación también modificó el diccionario de entrada","Crea un diccionario con las claves elegidas en lugar de editar el recibido."],
 puente:"`CAMPOS` contiene id, nombre, modalidad, nivel, precio_mxn y cupos. El archivo catalogo.json guardará una lista de fichas con esas columnas dentro de datos.",
 lab:"De una ficha con id T09, precio_mxn 125 y nota interna, selecciona solo id y precio_mxn. Imprime el diccionario en ese orden y después si la fuente conserva nota.",
 meta:"{'id': 'T09', 'precio_mxn': 125}\nTrue",sol:'f={"id":"T09","precio_mxn":125,"nota":"interna"}\nprint({k:f[k] for k in ("id","precio_mxn")})\nprint("nota" in f)',
 orientacion:"Piensa qué claves consume el cliente.",pista:"Crea una nueva comprensión y pregunta por nota en el original.",
 quiz:['f={"registro":3,"datos":{"id":"T03","cupos":8}}',"¿Qué necesita buscar para leer la capacidad?",['f["cupos"]','f["registro"]','f["datos"]["cupos"]'],2,"La procedencia se guarda en el exterior y las columnas se agrupan bajo datos."],
 reflexion:"¿Qué problema ocasionaría publicar las columnas del CSV directamente?",claves:["Las cantidades seguirían siendo cadenas y las operaciones podrían dar resultados engañosos.","Aparecerían campos adicionales fuera del contrato que usa el cliente."]
},
{
 titulo:"Una política por taller",pregunta:"¿Qué ocurre si el índice llega al revés?",
 problema:"El primer documento del índice corresponde a Datos. El primer taller aceptado es Python. Si juntas las listas por posición, Ana podría recibir instrucciones equivocadas.",
 teoria:[
 "El taller se reconoce por `id` en el catálogo y por `taller_id` en el documento. Construir un índice en memoria permite localizar una política por ese vínculo aunque el archivo original venga ordenado de otra manera.",
 "Una clave repetida en un diccionario conserva la última asignación. Compara el tamaño del índice con la cantidad de documentos recibidos antes de confiar en él. Por separado, verifica que los ID del catálogo sean únicos y correspondan exactamente a las claves del índice.",
 "Una vez comprobada la relación, recorre los ID del catálogo para recuperar las políticas en ese orden. Conserva texto, edición, índice y fuente. El precio solo se consulta en el catálogo, así que una nueva tarifa deja intactas las instrucciones de Acceso."
 ],
 partes:[['{d["taller_id"]',"El código del taller será la clave de consulta."],[": d","El valor conserva el documento completo."],[" for d in docs}","Visita cada documento preparado."]],
 ejemplo:'ids = ["T01", "T02"]\ndocs = [{"taller_id": "T02", "id": "POL-A"},\n        {"taller_id": "T01", "id": "POL-P"}]\nindice = {d["taller_id"]: d for d in docs}\nprint(len(indice) == len(docs))\nprint(set(ids) == set(indice))\nprint([indice[i]["id"] for i in ids])',salida:"True\nTrue\n['POL-P', 'POL-A']",
 pasos:[["1 · Cantidad","El índice tiene dos claves para dos documentos."],["2 · Cobertura","Las claves son exactamente T01 y T02."],["3 · Orden","La primera política de salida se busca por T01 y corresponde a POL-P."]],
 cambios:[["Dos políticas para la misma clave",'pares=[("T02","A"),("T02","B")]\nprint(len(pares),len(dict(pares)))',"2 1","La pérdida de una entrada revela un vínculo repetido."],["La cantidad coincide pero cambia un ID",'print({"T01","T02"}=={"T01","T09"})',"False","Falta la política de T02 y sobra una asociada a T09."]],
 error:['ids=["T01","T02"]\npoliticas=["POL-A","POL-P"]\nprint(list(zip(ids,politicas))[0])',"La posición empareja T01 con POL-A por accidente","Recupera cada documento mediante el código de taller y comprueba los vínculos antes de ordenar."],
 puente:"En documentos.json deben viajar las cuatro políticas preparadas en la unidad 04. POL-P v03 y POL-A v01 continúan siendo dos documentos aunque compartan la sección Acceso.",
 lab:"Con las parejas (T07, POL-X) y (T03, POL-D) crea un índice y muestra los documentos en el orden T03, T07 separados por un espacio.",
 meta:"POL-D POL-X",sol:'indice=dict([("T07","POL-X"),("T03","POL-D")])\nprint(indice["T03"],indice["T07"])',
 orientacion:"Identifica qué valor usará el catálogo para pedir cada documento.",pista:"Las claves de dict son los códigos de taller.",
 quiz:['vinculos=[("T01","P"),("T01","Q")]\nprint(len(dict(vinculos)))',"¿Qué indica la salida?",["Hay dos talleres","Una clave se repitió y queda una sola entrada","Se ordenaron ambos documentos"],1,"Una segunda asignación a la misma clave reemplaza el valor anterior."],
 reflexion:"Si el proveedor sube la tarifa de T01 sin editar Acceso, ¿qué debe mantenerse en documentos.json?",claves:["El texto y la edición de POL-P se conservan.","El vínculo con T01 y la referencia al pasaje original siguen disponibles."]
},
{
 titulo:"De memoria a JSON",pregunta:"¿Qué le queda a otra persona al cerrar Python?",
 problema:"En la terminal estás viendo cuatro fichas correctas. Al salir, la siguiente sesión comienza sin las listas que acabas de construir.",
 teoria:[
 "Serializar convierte los valores en una representación que puede guardarse. `json.dumps` devuelve una cadena. Para conservarla después de cerrar Python, hace falta escribirla en un archivo y conocer la ruta que usará el lector.",
 "El contrato también incluye los tipos. Una versión como 02 necesita las comillas del JSON para conservar el cero. Un cupo debe viajar como número. `ensure_ascii=False` ayuda a leer las tildes en el archivo y UTF-8 indica cómo convertir el texto a bytes.",
 "Knowledge Vault ya sabe validar la relación entre tareas y talleres con `guardar_agenda`. Para las otras tres salidas usaremos su operación `reemplazar`. Esta escribe una copia al lado del destino y la publica al terminar. Así cada archivo tiene una responsabilidad clara."
 ],
 partes:[["json.dumps(","Convierte la estructura en una cadena JSON."],["datos, ","El diccionario contiene los valores que se van a conservar."],["ensure_ascii=False)","Mantiene caracteres como ñ y á legibles en el texto."]],
 ejemplo:'import json\nfrom pathlib import Path\nfrom tempfile import TemporaryDirectory\n\ndatos = {"nombre": "Diseño", "version": "02", "cupos": 8}\ntexto = json.dumps(datos, ensure_ascii=False)\nwith TemporaryDirectory() as carpeta:\n    ruta = Path(carpeta) / "ficha.json"\n    ruta.write_text(texto, encoding="utf-8")\n    copia = json.loads(ruta.read_text(encoding="utf-8"))\n    print(texto)\n    print(copia == datos)',salida:'{"nombre": "Diseño", "version": "02", "cupos": 8}\nTrue',
 pasos:[["1 · Convertir","El precio y los cupos del proyecto se tratan como cantidades. La versión conserva sus comillas."],["2 · Escribir","El ejemplo guarda en una carpeta temporal para poder repetirlo con seguridad."],["3 · Reabrir","Se reconstruyen los datos desde el archivo. La carpeta temporal se limpia al salir del bloque."]],
 cambios:[["La versión como texto",'import json\nprint(json.loads(\'{"version":"02"}\')["version"])',"02","La cadena pide conservar ambas posiciones."],["Una lista vacía también se exporta",'import json\nprint(json.dumps({"rechazos":[]}))','{"rechazos": []}',"La ausencia de rechazos se representa con una lista vacía dentro del informe."]],
 error:['import json\ntexto=str({"activo":True})\nprint(json.loads(texto))',"JSONDecodeError porque str produce la representación de Python","Usa json.dumps para generar las comillas y los valores booleanos propios del formato JSON."],
 puente:"`codificar` deja las claves ordenadas y el texto legible. `SALIDAS` enumera catalogo, documentos y auditoria. La agenda mantiene su contrato independiente con tareas y talleres.",
 lab:"Convierte un diccionario con nombre Diseño y version 03 a JSON legible en una sola línea, en ese orden. Imprime el texto y la versión recuperada en la línea siguiente.",
 meta:'{"nombre": "Diseño", "version": "03"}\n03',sol:'import json\ntexto=json.dumps({"nombre":"Diseño","version":"03"},ensure_ascii=False)\nprint(texto)\nprint(json.loads(texto)["version"])',
 orientacion:"Conserva la versión como cadena.",pista:"Usa dumps para crear el texto y loads para recuperar el diccionario.",
 quiz:['import json\ntexto=json.dumps([1,2])\nprint(type(texto).__name__)',"¿Qué devuelve dumps?",["str","list","Un archivo guardado"],0,"Todavía falta escribir la cadena para conservarla en disco."],
 reflexion:"¿Por qué guardas agenda.json con una función distinta de la que usas para el informe?",claves:["Knowledge Vault valida las tareas y sus referencias a talleres.","El informe describe registros y motivos y tiene su propio contrato."]
},
{
 titulo:"Guardar dos veces",pregunta:"¿Cómo evitas terminar con ocho talleres?",
 problema:"La primera exportación terminó y alguien volvió a ejecutar el comando. El proveedor mandó el mismo catálogo completo.",
 teoria:[
 "Una operación es idempotente cuando repetirla con las mismas entradas mantiene el resultado que obtuviste la primera vez. En este proyecto cada lote representa el catálogo completo que quieres publicar. Si anexaras todos sus registros, repetirías ID y las cotizaciones perderían su referencia única.",
 "Construye la nueva versión con las aceptadas del lote actual. Prepara los tres textos antes de escribir. Así, si uno no se puede convertir a JSON, puedes detenerte sin empezar a sustituir los archivos válidos. Usa la agenda para validar los vínculos antes de publicar las demás salidas.",
 "Cada reemplazo protege un archivo individual. Si el proceso se interrumpe entre dos escrituras, podrían convivir archivos de momentos distintos. El siguiente paso consiste en comprobar el conjunto completo antes de distribuirlo. Un envío parcial de cambios requeriría otras reglas de actualización."
 ],
 partes:[["estado","Nombre que representa la versión vigente."],[" = ","La variable pasa a referirse a la nueva colección."],["lote.copy()","Copia la lista completa de este envío."]],
 ejemplo:'lote = ["T01", "T02", "T03", "T04"]\nestado = []\nfor intento in (1, 2):\n    estado = lote.copy()\n    print(intento, len(estado), len(set(estado)))',salida:"1 4 4\n2 4 4",
 pasos:[["1 · Primer envío","La lista vigente pasa a tener cuatro ID distintos."],["2 · Segundo envío","El mismo lote vuelve a definir los cuatro elementos."],["3 · Comparar","El tamaño y la cantidad de códigos distintos se conservan en ambas ejecuciones."]],
 cambios:[["Anexar el mismo lote",'lote=["T01","T02"]\nfilas=lote+lote\nprint(len(filas),len(set(filas)))',"4 2","Hay cuatro posiciones para dos talleres. La suma de listas introdujo duplicados."],["El precio se actualiza",'antes={"T01":180}\ndespues={"T01":200}\nprint(len(despues),antes==despues)',"1 False","Con entradas nuevas, el contenido puede cambiar aunque la cantidad permanezca igual."]],
 error:['import json\ntexto=json.dumps([1])+json.dumps([1])\nprint(json.loads(texto))',"El lector encuentra dos documentos consecutivos y lanza JSONDecodeError","Guarda un único documento por archivo. Construye su contenido completo antes de reemplazarlo."],
 puente:"`exportar.py guardar` se puede ejecutar dos veces sobre datos/entrega. Compara las cuatro salidas. Un nombre nuevo para el ZIP final permite conservar una entrega anterior por separado.",
 lab:"Repite dos veces el lote completo T08, T09 y T10 mediante reemplazo. En cada vuelta imprime el número de intento y la cantidad de talleres separados por un espacio.",
 meta:"1 3\n2 3",sol:'lote=["T08","T09","T10"]\nfor intento in (1,2):\n    estado=lote.copy()\n    print(intento,len(estado))',
 orientacion:"El segundo intento recibe los mismos tres registros.",pista:"Usa una asignación dentro del bucle y cuenta el estado resultante.",
 quiz:['estado=["T01","T02"]\nestado.extend(["T01","T02"])\nprint(len(estado))',"¿Qué revela el 4?",["El lote tiene cuatro ID únicos","Se reemplazó la versión anterior","Se anexaron dos registros repetidos"],2,"extend suma elementos al final de la lista anterior."],
 reflexion:"¿Qué riesgo queda si se corta el proceso después de publicar la agenda y antes de publicar el catálogo?",claves:["Los archivos podrían corresponder a dos versiones distintas.","Hay que auditar las cuatro salidas y volver a generar la entrega si se detectan diferencias."]
},
{
 titulo:"Auditar lo que se guardó",pregunta:"¿Cómo encuentras un precio alterado por un peso?",
 problema:"El archivo conserva cuatro talleres. T01 pasó de 180 a 181 MXN en la copia. Ana todavía puede pagarlo y el programa sigue mostrando una recomendación.",
 teoria:[
 "Una auditoría necesita dos puntos de partida independientes. Reconstruye lo esperado desde el CSV, el índice, el texto y la agenda de muestra. Reabre por separado los archivos que recibió la otra persona. Comparar la estructura que acabas de construir consigo misma daría una falsa tranquilidad.",
 "Comprueba tanto el contenido como los tipos. En Python, `True == 1` devuelve True. El formato JSON distingue un indicador de una cantidad. Al convertir las estructuras recuperadas con las mismas reglas de codificación puedes comparar sus tipos y valores sin depender de la sangría o el orden de claves.",
 "Si falta un archivo o una cifra difiere, informa qué revisar y conserva la evidencia. Volver a guardar antes de comparar borraría el cambio. La prueba demuestra que la copia coincide con las fuentes entregadas. Para comprobar la veracidad de esas fuentes necesitarías evidencia independiente del proveedor."
 ],
 partes:[['actual["precio_mxn"]',"Tarifa tomada del archivo que acabas de abrir."],[" != ","Detecta si los dos valores difieren."],['esperado["precio_mxn"]',"Tarifa que procede del lote reconstruido."]],
 ejemplo:'import json\nesperado = {"id": "T01", "precio_mxn": 180}\nactual = json.loads(\'{"id":"T01","precio_mxn":181}\')\nprint(len(actual) == len(esperado))\nif actual["precio_mxn"] != esperado["precio_mxn"]:\n    print("Revisa", actual["id"])\n    print(actual["precio_mxn"] * 2, esperado["precio_mxn"] * 2)',salida:"True\nRevisa T01\n362 360",
 pasos:[["1 · Forma","Ambos diccionarios contienen dos claves."],["2 · Contenido","Los valores de precio_mxn difieren en un peso."],["3 · Consecuencia","Para dos personas la cotización se desvía en dos pesos aunque siga dentro del límite."]],
 cambios:[["El orden de las claves cambia",'import json\na={"id":"T01","cupos":5}\nb={"cupos":5,"id":"T01"}\nprint(json.dumps(a,sort_keys=True)==json.dumps(b,sort_keys=True))',"True","Ordenar claves evita señalar como error una diferencia de presentación."],["Un booleano ocupa el lugar del cupo",'import json\nprint(1==True)\nprint(json.dumps(1)==json.dumps(True))',"True\nFalse","JSON conserva la diferencia entre el número y el indicador."]],
 error:['esperado={"precio":180}\nactual={"precio":181}\nactual=esperado.copy()\nprint(actual==esperado)',"La asignación oculta la discrepancia que querías investigar","Lee desde el archivo y deja el valor intacto hasta que hayas registrado el resultado."],
 puente:"En `auditar` usa recuperar para la agenda y abrir_json para los otros archivos. `comprobar_igual` recibe actual, esperado y el nombre sin extensión para localizar la diferencia.",
 lab:"Compara las cadenas JSON de dos fichas. La primera contiene cupos con el número 1 y la segunda cupos con el booleano true. Imprime la igualdad de los diccionarios y después la igualdad de sus representaciones JSON.",
 meta:"True\nFalse",sol:'import json\na=json.loads(\'{"cupos":1}\')\nb=json.loads(\'{"cupos":true}\')\nprint(a==b)\nprint(json.dumps(a)==json.dumps(b))',
 orientacion:"Empieza por recuperar las estructuras de cada texto.",pista:"Aplica loads antes de la primera comparación y dumps en la segunda.",
 quiz:['antes={"precio":180}\nahora={"precio":181}\nprint(len(antes)==len(ahora))',"¿Qué comprobaste realmente?",["Que ambos precios son correctos","Que hay igual número de claves","Que la tarifa no cambió"],1,"La longitud se mantiene incluso si cambia el contenido."],
 reflexion:"Si la consulta recomienda T01 con ambos precios, ¿por qué igualmente detendrías la entrega?",claves:["La copia difiere del precio validado y el total para dos personas está desplazado dos pesos.","La decisión para 500 MXN podría coincidir por casualidad y fallar con otro límite."]
},
{
 titulo:"La prueba de entrega",pregunta:"¿Puede otra persona reproducir la respuesta de Ana?",
 problema:"Un compañero extrae tu proyecto en otra computadora. Tiene las muestras y los JSON, pero ninguna de las variables que usaste durante el desarrollo.",
 teoria:[
 "Una entrega reproducible incluye los datos de partida, las operaciones necesarias, las salidas y una guía para comprobarlas. Al extraerla en otra carpeta puedes detectar rutas personales, archivos ausentes y resultados que dependían de una sesión abierta.",
 "Primero audita las cuatro salidas recibidas. Después utiliza las fichas y las políticas que acabas de abrir para repetir la consulta de la unidad 05. Dos personas en modalidad virtual inicial deben encontrar Python y Agentes con plazas. El presupuesto de 500 MXN deja solo Python como recomendación.",
 "Por último vuelve a guardar desde las fuentes y repite la verificación. Conserva las razones de los dos rechazos y el vínculo de la tarea 81 con T03. Otra aplicación podrá consumir las consultas y localizar cada instrucción sin reconstruir el curso paso a paso."
 ],
 partes:[["[codigo ","Cada elemento devuelto identifica una opción que el grupo puede pagar."],["for codigo, total in opciones ","Toma el ID y el importe del grupo de cada opción con cupo."],["if total <= limite]","Comprueba el límite después de haber comprobado las plazas."]],
 ejemplo:'import json\ntexto = \'[["T01",5,180],["T02",6,300],["T04",1,100]]\'\nvirtuales = json.loads(texto)\nopciones = [(i, precio*2) for i, cupos, precio in virtuales if cupos>=2]\nlimite = 500\nprint(opciones)\nprint([codigo for codigo, total in opciones if total <= limite])',salida:"[('T01', 360), ('T02', 600)]\n['T01']",
 pasos:[["1 · Recuperar","La muestra reducida representa los talleres virtuales iniciales de la copia."],["2 · Consultar","T04 solo dispone de una plaza. Quedan dos opciones para el grupo."],["3 · Decidir","Python cuesta 360 y Agentes 600. Ana puede pagar el primero."]],
 cambios:[["El grupo dispone de 600 MXN",'opciones=[("T01",360),("T02",600)]\nprint([i for i,t in opciones if t<=600])',"['T01', 'T02']","Se mantienen las plazas y se incorpora Agentes a las recomendaciones."],["La tarea sigue vinculada",'agenda={81:"T03",72:None}\npoliticas={"T03":"POL-D"}\nprint(politicas.get(agenda[81]),politicas.get(agenda[72]))',"POL-D None","Al recuperar la agenda también puedes distinguir una tarea sin taller de una con política."]],
 error:['opciones=[("T01",360),("T02",600)]\nopciones=[o for o in opciones if o[1]<=500]\nprint(len(opciones))',"Mostraste una sola opción con plazas al sobrescribir la colección con las recomendaciones","Conserva las opciones originales y produce otra lista para el presupuesto."],
 puente:"El archivo `data-explorer.zip` reúne el proyecto y sus resultados. Incluye las fuentes públicas y `ENTREGA.md` con el procedimiento de revisión. El servidor, las credenciales y el historial de progreso quedan fuera.",
 lab:"Para los talleres virtuales iniciales (T01, 5, 180), (T02, 6, 300) y (T04, 1, 100), muestra los códigos con plazas para dos personas separados por espacios. En la segunda línea muestra los recomendados con 500 MXN.",
 meta:"T01 T02\nT01",sol:'filas=[("T01",5,180),("T02",6,300),("T04",1,100)]\nopciones=[(i,p*2) for i,c,p in filas if c>=2]\nprint(" ".join(i for i,t in opciones))\nprint(" ".join(i for i,t in opciones if t<=500))',
 orientacion:"Considera las plazas del grupo completo antes del dinero.",pista:"Construye las dos líneas a partir de una misma lista de opciones con cupo.",
 quiz:['archivos=["fuentes","datos","centro","ENTREGA.md"]',"¿Cómo demostrarías que los resultados son reproducibles?",["Abrir la carpeta y contar sus archivos","Enviar una captura del informe","Extraer en otra ruta, auditar, guardar de nuevo y repetir la consulta"],2,"Una nueva ejecución comprueba la lectura, las dependencias y el resultado después de repetir el lote."],
 reflexion:"¿Qué conservarías para que un futuro cliente pueda cotizar un taller y localizar su política?",claves:["El catálogo normalizado y las funciones de búsqueda y cotización por ID.","Los documentos completos con sus versiones, fuentes, texto y taller_id."]
}
];
export const extra={
 lab:"Parte de tres registros aceptados 1, 2 y 3 y un rechazo. Prueba primero con el rechazo 4 y después con el 3. En cada intento imprime si la suma da cuatro y si los registros cubren del 1 al 4 exactamente una vez.",
 meta:"True True\nTrue False",
 sol:'for rechazo in (4,3):\n    numeros=[1,2,3]+[rechazo]\n    print(len(numeros)==4,sorted(numeros)==list(range(1,5)))',
 orientacion:"Los dos intentos tienen la misma longitud.",pista:"Compara cada lista ordenada con list(range(1,5))."
};
