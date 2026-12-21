// Los ejemplos funcionan con la biblioteca estándar, sin archivos del proyecto.
export const temasLotes=[
{
 titulo:"Una fila, una decisión",pregunta:"¿Tiene sentido descartar seis talleres porque dos llegaron mal?",
 problema:"La unidad 02 dejó T05 con −2 cupos y T06 sin nombre. Ana quiere ofrecer los talleres que sí puede identificar y pedir al proveedor una corrección precisa del resto.",
 teoria:[
 "Un lote es un conjunto de registros que vas a procesar juntos. Para auditarlo necesitas saber qué ocurrió con cada entrada. Un taller aceptado se integra al catálogo. Una fila rechazada conserva su procedencia y los motivos para poder revisarla.",
 "Normalizar permitió leer `\"-2\"` como el entero `-2`. Validar responde otra pregunta. ¿Se puede ofrecer un taller con plazas negativas? Para nuestra agenda, la respuesta es que requiere revisión. Cambiarlo por cero presentaría un dato falso.",
 "Cada fila recibe una sola decisión aunque incumpla varias reglas. Para contar usa los registros de origen, incluso si se repite un ID. El número de motivos puede ser mayor que el de filas rechazadas."
 ],
 partes:[['if ',"Abre una decisión para la fila actual."],["cupos < 0","Regla para un entero ya conocido. Cero es válido."],[":","El bloque indentado procesa el caso negativo."]],
 ejemplo:'for codigo, cupos in [("T03",8), ("T05",-2), ("T04",0)]:\n    if cupos < 0:\n        print(codigo, "revisar")\n    else:\n        print(codigo, "aceptar")',salida:"T03 aceptar\nT05 revisar\nT04 aceptar",
 pasos:[["1 · T03","Ocho plazas cumplen la regla."],["2 · T05","El valor se pudo leer, pero requiere revisión."],["3 · T04","En este ensayo quedan cero plazas. El taller puede figurar en el catálogo aunque esté lleno."]],
 cambios:[["También hay un nombre vacío",'errores = ["Falta nombre", "Negativo en cupos"]\nprint(len(errores), len([errores]))',"2 1","Una lista de dos causas pertenece a un solo rechazo."],["Cambiar el límite",'print(0 < 0, 0 <= 0)',"False True","Usar menor o igual expulsaría a todos los talleres llenos."]],
 error:['for n in [8,-2,1]:\n    if n < 0:\n        break\n    print(n)',"La última fila desaparece al detener el bucle","Registra el problema de esa fila y sigue con la próxima."],
 puente:"En talleres.csv hay seis registros. Antes de escribir código anota qué harías con cada fila y comprueba al final que tu informe explica las seis.",
 lab:"Clasifica los cupos 3, -1 y 0, en ese orden. Imprime una línea por cantidad con aceptar o revisar. Revisa únicamente los valores negativos.",
 meta:"aceptar\nrevisar\naceptar",sol:'for n in (3,-1,0):\n    print("revisar" if n < 0 else "aceptar")',
 orientacion:"Simula el recorrido con el dedo. No te detengas en la segunda fila.",pista:"Una condición dentro del for decide qué palabra imprimir.",
 quiz:['print(int("-2") < 0)',"¿Qué demuestra el resultado?",["La conversión falló","Un entero legible incumple la regla de cupos","Hay cero plazas"],1,"Se obtuvo un entero y luego se detectó el signo negativo."],
 reflexion:"¿Por qué guardarías una fila que no puede entrar en el catálogo?",claves:["La persona que envió los datos puede localizarla y corregirla.","Permite demostrar qué pasó con cada registro recibido."]
},
{
 titulo:"Todos los motivos de una fila",pregunta:"¿Cómo informas dos problemas sin contar dos veces al taller?",
 problema:"El registro 4 del reenvío trae un nombre hecho de espacios y −1 cupos. Si comunicas solo el primer error, el proveedor podría corregirlo y recibir otro rechazo por el mismo envío.",
 teoria:[
 "La unidad 02 ya acordó representaciones distintas para los datos ausentes. Un nombre limpio vacío se reconoce con `== \"\"`. Una cantidad ausente se reconoce con `is None`. Un precio de cero puede indicar un taller gratuito.",
 "Prepara una lista nueva de motivos para cada ficha. Comprueba nombre, modalidad y nivel. Después revisa precio_mxn y cupos. Así, dos personas reciben los problemas en el mismo orden al repetir la prueba.",
 "Las reglas de campos distintos son independientes. Dentro de un campo numérico la ausencia y el signo se excluyen. Si la cantidad falta, evita compararla con cero. Una lista vacía de motivos significa que la ficha superó estas reglas."
 ],
 partes:[["if n is None:","Detecta una cantidad ausente."],['\n    causas.append("Falta cupos")',"Registra el problema en la lista de esta fila."],["\nelif n < 0:","Compara solo si la cantidad está presente."],['\n    causas.append("Negativo en cupos")',"Guarda el segundo diagnóstico posible."]],
 ejemplo:'nombre = ""\nn = -1\ncausas = []\nif nombre == "":\n    causas.append("Falta nombre")\nif n is None:\n    causas.append("Falta cupos")\nelif n < 0:\n    causas.append("Negativo en cupos")\nprint(causas)',salida:"['Falta nombre', 'Negativo en cupos']",
 pasos:[["1 · Nombre","La celda limpia vacía agrega un motivo."],["2 · Presencia","−1 es un valor presente. Se puede comparar."],["3 · Signo","Se agrega otro motivo a la misma lista."]],
 cambios:[["Cero o ausencia",'for n in (None,0):\n    print(not n, n is None)',"True True\nTrue False","La primera prueba confunde ambos casos."],["Reiniciar la lista",'for nombre in ("", "SQL"):\n    causas=[]\n    if not nombre:\n        causas.append("Falta nombre")\n    print(causas)',"['Falta nombre']\n[]","La segunda ficha empieza sin los errores de la primera."]],
 error:['n=None\nprint(n < 0)',"TypeError al comparar None con un entero","Primero verifica la ausencia y usa elif para evaluar el signo."],
 puente:"El primer reto devuelve los motivos. El código del taller ya pasó su patrón en la unidad 02. La nota es opcional y no participa en la decisión.",
 lab:"Para las cantidades None, 0 y -3 escribe una línea por valor. Muestra falta, válido o negativo según corresponda.",
 meta:"falta\nválido\nnegativo",sol:'for n in [None,0,-3]:\n    if n is None:\n        print("falta")\n    elif n < 0:\n        print("negativo")\n    else:\n        print("válido")',
 orientacion:"¿Cuál de los tres valores no se puede comparar con cero?",pista:"Usa if, elif y else dentro del bucle.",
 quiz:['n = 0\nprint(n is None, n < 0)',"¿Qué imprime para un precio gratuito?",["True False","False True","False False"],2,"El cero está presente y no es negativo."],
 reflexion:"¿Por qué usarías dos if para nombre y cupos, pero un elif dentro de cupos?",claves:["Nombre y cupos pueden fallar a la vez.","Si el cupo falta, no se debe comprobar su signo."]
},
{
 titulo:"Una iteración a la vez",pregunta:"¿Dónde quedó la primera ficha después de mirar una muestra?",
 problema:"Quieres ver el primer taller antes de procesar el envío. Luego el informe empieza en T02. El CSV sigue intacto. ¿Qué se consumió?",
 teoria:[
 "Un iterable ofrece elementos para recorrer, como la lista del lector CSV. `iter(filas)` devuelve un iterador que recuerda en qué punto del recorrido está. `next(it)` pide el próximo elemento y avanza.",
 "Un for sobre el mismo iterador continúa desde ese punto. Al agotarse, next sin valor alternativo lanza StopIteration. El bucle gestiona ese final automáticamente. Con `next(it, \"fin\")` puedes mostrar qué ocurrió sin interrumpir el ejemplo.",
 "Una lista permite obtener un iterador nuevo. Pedir `iter(it)` a un iterador devuelve el mismo recorrido. Si la función recibe un iterador, cuenta las filas mientras las procesa. Convertirlo en lista solo para contar las consumiría."
 ],
 partes:[["siguiente = ","Guarda un elemento o la señal de final."],["next(it, ","Solicita una sola ficha al iterador."],['"fin")',"Se devuelve cuando ya no quedan elementos."]],
 ejemplo:'filas = ["T01", "T02", "T03"]\nit = iter(filas)\nprint(next(it))\nprint(list(it))\nprint(next(it, "fin"))\nprint(len(filas))',salida:"T01\n['T02', 'T03']\nfin\n3",
 pasos:[["1 · Mirar","next entrega T01 y avanza."],["2 · Consumir","list recoge T02 y T03. El iterador queda agotado."],["3 · Comprobar","La lista original conserva tres elementos."]],
 cambios:[["Misma lista, dos recorridos",'a=["T01","T02"]\nprint(next(iter(a)), next(iter(a)))',"T01 T01","Cada iterador comienza al principio de la lista."],["Reutilizar el iterador",'it=iter(["T01","T02"])\nprint(next(it), next(iter(it)))',"T01 T02","El segundo iter comparte la posición."]],
 error:['it=iter([1,2])\nprint(len(list(it)))\nprint(list(it))',"El contador consumió las filas antes de validarlas","Incrementa el contador en el mismo bucle que toma las decisiones."],
 puente:"leer_catalogo sigue devolviendo una lista. Al entregar iter(filas) al validador podrás probar que tu código funciona con una fuente de una sola pasada.",
 lab:"Crea un iterador sobre A, B y C. Imprime el primer valor, luego la lista de los restantes y finalmente la palabra fin usando next con valor alternativo.",
 meta:"A\n['B', 'C']\nfin",sol:'it=iter(["A","B","C"])\nprint(next(it))\nprint(list(it))\nprint(next(it,"fin"))',
 orientacion:"Reutiliza el mismo iterador para las tres operaciones.",pista:"list(it) consume lo que queda.",
 quiz:['it=iter([4,5,6])\nnext(it)\nprint(sum(it))',"¿Cuánto suma el resto?",["11","15","0"],0,"La primera llamada ya consumió el 4."],
 reflexion:"Si una fuente se puede recorrer una sola vez, ¿dónde contarías las filas?",claves:["Dentro del bucle que procesa cada registro.","Evitaría consumir una fila de muestra sin procesarla después."]
},
{
 titulo:"Generadores con yield",pregunta:"¿Cómo entregas una decisión sin esperar al informe completo?",
 problema:"En un envío de mil filas la primera puede revisarse enseguida. Te interesa observar cada decisión cuando se solicita, incluida la última.",
 teoria:[
 "Una función que contiene `yield` es una función generadora. Al llamarla obtienes un generador. El cuerpo comienza a ejecutarse al pedirle su primer elemento. El generador también es un iterador.",
 "Al llegar a `yield`, Python entrega el valor y deja la función en pausa. Conserva sus variables locales y el punto del bucle. La siguiente petición la reanuda. Un return termina el recorrido.",
 "Puedes separar el trabajo que produce las decisiones del que prepara el informe. Aquí el lector de la unidad 01 aún carga el CSV completo y el informe final conserva las fichas. Lo que evitas es construir otra lista intermedia de decisiones."
 ],
 partes:[["yield ","Entrega un resultado y suspende la ejecución."],["posicion, ","Primer elemento del par que recibe quien recorre."],["codigo","Segundo elemento. Las variables se conservan al reanudar."]],
 ejemplo:'def emitir(codigos):\n    for codigo in codigos:\n        print("leo", codigo)\n        yield codigo\n\nit = emitir(["T01","T02"])\nprint("listo")\nprint(next(it))\nprint(next(it))',salida:"listo\nleo T01\nT01\nleo T02\nT02",
 pasos:[["1 · Crear","Aparece listo antes de leer el primer código."],["2 · Pedir","La primera llamada imprime leo T01 y recibe T01."],["3 · Reanudar","La segunda continúa hasta entregar T02."]],
 cambios:[["Una sola petición",'def generar():\n    yield 1\n    print("segunda")\n    yield 2\nprint(next(generar()))',"1","La ejecución quedó en pausa antes del segundo mensaje."],["Entregar pares",'def pares():\n    yield 3, "T03"\nfor registro, codigo in pares():\n    print(registro, codigo)',"3 T03","El for separa el par en dos variables."]],
 error:['def enviar(filas):\n    for f in filas:\n        return f\nprint(enviar(["T01","T02"]))',"Solo se obtiene T01 y la función termina","Usa yield dentro del bucle y recorre el generador para obtener cada decisión."],
 puente:"recorrer entregará un par por registro. El primer elemento indicará el destino y el segundo contendrá la ficha o la evidencia del rechazo.",
 lab:"Escribe un generador que entregue los dobles de 2, 3 y 4. Imprime el primer doble con next y luego la lista de los restantes.",
 meta:"4\n[6, 8]",sol:'def dobles():\n    for n in (2,3,4):\n        yield n*2\nit=dobles()\nprint(next(it))\nprint(list(it))',
 orientacion:"Crea una única instancia del generador.",pista:"Deja el yield dentro del for.",
 quiz:['def prueba():\n    print("inicio")\n    yield 1\nit=prueba()\nprint("fin")',"¿Qué aparece al crear el generador sin pedir elementos?",["inicio y fin","fin","1"],1,"Sin next o un recorrido, el cuerpo queda pendiente."],
 reflexion:"¿Qué parte del proyecto todavía usa memoria proporcional al tamaño del lote?",claves:["El lector devuelve una lista de entradas.","El informe conserva las fichas aceptadas y rechazadas."]
},
{
 titulo:"Errores que permiten continuar",pregunta:"¿Cómo impides que un cupo con decimales oculte las filas siguientes?",
 problema:"El registro 2 del reenvío trae 2.5 cupos. La función cantidad de la unidad anterior lanza ValueError. La corrección de ese taller llega en el registro 5.",
 teoria:[
 "Un formato que incumple el contrato puede impedir que exista una ficha limpia. Rodea solo la llamada a normalizar con `try`. Cuando falla con `ValueError`, guarda el mensaje junto a la fila original. No apliques reglas numéricas a una ficha que no llegó a crearse.",
 "La posición del try decide dónde continúa la ejecución. Si abarca todo el for, el primer error saca al programa del recorrido. Una función que revisa una sola fila puede devolver su rechazo y dejar que el bucle pida la siguiente.",
 "Un fallo de programación requiere otro tratamiento. Si falta una clave que el lector garantizaba, un KeyError merece investigación. Capturar cualquier excepción podría presentar un fallo de tu código como un dato incorrecto del proveedor."
 ],
 partes:[["except ","Permite responder a un error previsto del bloque try."],["ValueError","Tipo de excepción que usa la normalización para el formato inválido."],[" as error:","Da un nombre al error para guardar su mensaje con str(error)."]],
 ejemplo:'for n, s in enumerate(["8","2.5","0"], 1):\n    try:\n        cantidad = int(s)\n    except ValueError:\n        print(n, "revisar")\n        continue\n    print(n, cantidad)',salida:"1 8\n2 revisar\n3 0",
 pasos:[["1 · Convertir","La primera cantidad se convierte en ocho."],["2 · Aislar","La segunda produce ValueError. continue salta al próximo registro."],["3 · Seguir","El cero de la tercera fila se conserva."]],
 cambios:[["Captura exterior",'try:\n    for s in ["8","2.5","0"]:\n        print(int(s))\nexcept ValueError:\n    print("revisar")',"8\nrevisar","El bucle terminó antes de llegar al cero."],["Explicar el rechazo",'try:\n    raise ValueError("Revisa cupos.")\nexcept ValueError as error:\n    print([str(error)])',"['Revisa cupos.']","La lista conserva la razón concreta que dio el normalizador."]],
 error:['for s in ["8","2.5"]:\n    try:\n        n=int(s)\n    except ValueError:\n        pass\n    print(n)',"Se imprime 8 dos veces. La segunda conversión dejó el valor anterior en n","Devuelve el rechazo desde revisar o salta al próximo registro después de documentarlo."],
 puente:"Las funciones de la unidad 02 siguen decidiendo qué formatos aceptan. Si una conversión falla, el informe conserva el primer error comunicado. Si la ficha se creó, motivos puede detectar varios problemas a la vez.",
 lab:"Recorre los textos 4, x y 0. Intenta convertir cada uno a entero. Imprime el número o la palabra revisar en su propia línea. Continúa después de x.",
 meta:"4\nrevisar\n0",sol:'for s in ["4","x","0"]:\n    try:\n        print(int(s))\n    except ValueError:\n        print("revisar")',
 orientacion:"El bucle debe llegar al cero.",pista:"Coloca try y except ValueError dentro del for.",
 quiz:['for s in ["x","3"]:\n    try:\n        n=int(s)\n    except ValueError:\n        continue\n    print(n)',"¿Qué llega a la terminal?",["x","3","Nada"],1,"El continue salta el print solo para la primera fila."],
 reflexion:"¿Por qué dejarías visible un error inesperado del programa?",claves:["Permite corregir el validador antes de culpar al proveedor.","Solo se sabe cómo tratar los errores de formato acordados."]
},
{
 titulo:"El primer código válido",pregunta:"¿Cuál de las dos fichas de T03 se queda con el lugar?",
 problema:"En reenvio.csv una fila anuncia ocho cupos para T03. Más tarde llega « t03 » con doce. Para T07 llega primero un decimal y luego una corrección a cero.",
 teoria:[
 "El acuerdo de este lote conserva la primera ficha válida por ID normalizado. El código indica identidad. La posición determina la prioridad en este ejercicio. Otro proveedor podría exigir una fecha o rechazar todas las versiones en conflicto.",
 "Un conjunto creado con `set()` sirve para recordar los códigos ya admitidos. `codigo in vistos` consulta si un taller ya tiene lugar. `vistos.add(codigo)` registra una admisión. Conserva las fichas en listas para mantener su orden de llegada.",
 "Primero resuelve el formato y las reglas de la ficha. Solo una fila válida puede reservar su ID. Así la primera T07, con 2.5 cupos, deja disponible el código para la corrección. Crea el conjunto dentro del recorrido para que otro lote empiece limpio."
 ],
 partes:[["if codigo ","El ID ya pasó la normalización y las reglas."],["in vistos:","Comprueba si una ficha anterior ocupó el código."],['\n    yield "repetido", codigo',"Expone una segunda aparición sin sustituir la ficha aceptada."]],
 ejemplo:'vistos = set()\nfor codigo, valido in [("T07",False),("T07",True),("T07",True)]:\n    if not valido:\n        print("revisar")\n    elif codigo in vistos:\n        print("duplicado")\n    else:\n        vistos.add(codigo)\n        print("aceptar")',salida:"revisar\naceptar\nduplicado",
 pasos:[["1 · Rechazar","Una ficha inválida deja el conjunto vacío."],["2 · Reservar","La corrección válida incorpora T07 al conjunto."],["3 · Detectar","Una segunda ficha válida con el mismo ID queda documentada como duplicada."]],
 cambios:[["Antes y después de normalizar",'a=" t03 "\nprint(a in {"T03"})\nprint(a.strip().upper() in {"T03"})',"False\nTrue","La comparación usa el ID normalizado."],["Dos envíos independientes",'for lote in [["T01"],["T01"]]:\n    vistos=set()\n    print(lote[0] in vistos)\n    vistos.add(lote[0])',"False\nFalse","Cada lote crea su conjunto una sola vez."]],
 error:['catalogo={}\nfor codigo, n in [("T03",8),("T03",12)]:\n    catalogo[codigo]=n\nprint(catalogo["T03"])',"La última versión sustituyó la primera sin dejar evidencia","Comprueba el ID antes de aceptar y registra la repetición como rechazo."],
 puente:"En el visor invierte el reenvío. El taller T03 cambiará de cupos aunque los totales coincidan. El orden del archivo es una decisión importante cuando falta una fecha de actualización.",
 lab:"Procesa los códigos ya normalizados A, B, A, A con un conjunto. Imprime nuevo o repetido para cada aparición.",
 meta:"nuevo\nnuevo\nrepetido\nrepetido",sol:'vistos=set()\nfor codigo in ["A","B","A","A"]:\n    print("repetido" if codigo in vistos else "nuevo")\n    vistos.add(codigo)',
 orientacion:"Una misma letra puede aparecer más de dos veces.",pista:"Crea el conjunto antes del for. Consulta la pertenencia antes de usar add.",
 quiz:['vistos=set()\nfor codigo, ok in [("T07",False),("T07",True)]:\n    if ok and codigo not in vistos:\n        vistos.add(codigo)\nprint(len(vistos))',"¿Cuántos códigos quedan admitidos?",["0","1","2"],1,"Solo la aparición válida reservó el código."],
 reflexion:"¿Qué le preguntarías al proveedor si dos versiones válidas difieren en cupos?",claves:["Qué criterio determina la versión vigente y si existe una fecha de actualización.","Cómo documentar la otra versión mientras se resuelve la discrepancia."]
},
{
 titulo:"Evidencia para cada rechazo",pregunta:"¿Cómo sabrá el proveedor cuál de las dos T03 debe revisar?",
 problema:"Un mensaje que diga «T03 duplicado» deja dos candidatos. Además, un código incompleto podría impedir identificar el taller. Necesitas una dirección que también funcione en ese caso.",
 teoria:[
 "Archivo y registro localizan una entrada dentro de este envío. Conserva ambos tal como llegaron del lector. Si inviertes una lista o la filtras, el registro original mantiene su valor. La posición en la lista nueva puede ser distinta.",
 "Cuando falla el formato, las celdas originales siguen disponibles. Al rechazar guarda una copia de esas celdas y una lista de motivos. Así se puede revisar la diferencia entre `\" t03 \"` y T03 o comprobar qué signo traía un cupo.",
 "El generador entrega pares. El destino permite saber qué información contiene la segunda parte. Una aceptada conserva original y datos normalizados. Una rechazada conserva original y motivos. Ambas mantienen archivo y registro."
 ],
 partes:[['destino, ',"Nombre del grupo al que pertenece el registro."],['ficha = ',"Diccionario con los detalles de la decisión."],['next(decisiones)',"Pide el siguiente par producido por el generador."]],
 ejemplo:'fila={"archivo":"reenvio.csv","registro":3,"datos":{"id":" t03 "}}\nrechazo={"registro":fila["registro"],"original":fila["datos"].copy(),\n         "motivos":["ID duplicado"]}\nfila["datos"]["id"]="T99"\nprint(fila["archivo"], rechazo["registro"])\nprint(repr(rechazo["original"]["id"]), rechazo["motivos"][0])',salida:"reenvio.csv 3\n' t03 ' ID duplicado",
 pasos:[["1 · Localizar","La fila llegó del tercer registro del archivo."],["2 · Copiar","La copia independiente conserva las celdas de texto del CSV."],["3 · Explicar","Aunque cambió el ejemplo de entrada, repr confirma los espacios originales."]],
 cambios:[["Invertir el recorrido",'filas=[{"registro":2},{"registro":5}]\nfor i, f in enumerate(reversed(filas),1):\n    print(i,f["registro"])',"1 5\n2 2","El índice nuevo no sustituye al registro original."],["Mostrar todos los motivos",'causas=["Falta nombre","Negativo en cupos"]\nprint(" / ".join(causas))',"Falta nombre / Negativo en cupos","Se conservan como lista y se unen solo al imprimir."]],
 error:['fila={"id":" t03 "}\noriginal=fila\nfila["id"]="T03"\nprint(repr(original["id"]))',"El registro guardado perdió los espacios","Copia el diccionario de celdas antes de usarlo como evidencia."],
 puente:"Abre la función rechazar de centro/lotes.py. Recibe la entrada del lector y ya prepara el par para que lo uses tanto en revisar como en recorrer.",
 lab:"Recibe registros con números 7 y 12 de lote.csv. Recorre la lista en orden inverso e imprime el archivo y el registro de origen, separados por un espacio.",
 meta:"lote.csv 12\nlote.csv 7",sol:'filas=[{"archivo":"lote.csv","registro":n} for n in (7,12)]\nfor f in reversed(filas):\n    print(f["archivo"],f["registro"])',
 orientacion:"El registro ya está en la entrada.",pista:"Usa reversed sobre la lista y conserva los números 7 y 12.",
 quiz:['fila={"registro":8,"id":"T09"}\nfor i, f in enumerate([fila],1):\n    print(i,f["registro"])',"¿Qué ubicación debes enviar al proveedor?",["1","8","T09 sin registro"],1,"En este archivo la incidencia procede del registro 8."],
 reflexion:"¿Qué conserva un rechazo cuando el ID ni siquiera tiene un formato válido?",claves:["El archivo y el registro aún permiten encontrar la entrada.","Las celdas originales y el motivo documentan la incidencia."]
},
{
 titulo:"Un balance que se puede repetir",pregunta:"Si 6 = 4 + 2, ¿ya puedes confiar en el catálogo?",
 problema:"Dos informes anuncian cuatro aceptadas y dos rechazadas. En uno se contó T01 dos veces y falta T04. El total coincide, pero el catálogo cambió.",
 teoria:[
 "El informe se construye en una sola pasada. Cada par incrementa el contador de recibidas y aporta una ficha a su destino. Al terminar debe cumplirse que las recibidas sean la suma de aceptadas y rechazadas.",
 "La igualdad comprueba cantidades. Para detectar una sustitución, compara además las ubicaciones recibidas con las de salida y revisa los códigos admitidos. La tarea 81 debe seguir encontrando exactamente un T03.",
 "Repetir la validación desde las mismas filas y en el mismo orden debe producir un informe equivalente. Prepara un iterador nuevo y listas vacías en cada llamada. Guardar o actualizar ese resultado en disco será una decisión de la entrega final."
 ],
 partes:[['informe[destino]',"Selecciona la lista que corresponde al par."],['.append(',"Agrega exactamente una ficha sin reemplazar las anteriores."],['ficha)',"Conserva toda la evidencia disponible para esa decisión."]],
 ejemplo:'informe={"recibidas":0,"aceptadas":[],"rechazadas":[]}\nfor destino, registro in [("aceptadas",1),("rechazadas",2),("aceptadas",3)]:\n    informe["recibidas"]+=1\n    informe[destino].append(registro)\na=informe["aceptadas"]\nr=informe["rechazadas"]\nprint(informe["recibidas"],len(a),len(r))\nprint(sorted(a+r))',salida:"3 2 1\n[1, 2, 3]",
 pasos:[["1 · Contar","Cada decisión incrementa recibidas exactamente una vez."],["2 · Clasificar","Los registros 1 y 3 se admiten, el 2 se rechaza."],["3 · Conciliar","Las tres ubicaciones aparecen al unir ambos grupos."]],
 cambios:[["Mismo tamaño, distinta evidencia",'origen=[1,2,3]\nsalida=[1,1,3]\nprint(len(origen)==len(salida))\nprint(sorted(origen)==sorted(salida))',"True\nFalse","La comparación ordenada detecta el registro perdido."],["Repetir desde la lista",'filas=[1,2,3]\nit=iter(filas)\nprint(sum(it),sum(it),sum(iter(filas)))',"6 0 6","La segunda suma usa un iterador agotado. La tercera crea otro."]],
 error:['aceptadas=[]\nfor lote in [["T01"],["T01"]]:\n    aceptadas.extend(lote)\n    print(len(aceptadas))',"Los resultados del primer informe se acumulan en el siguiente","Crea un informe nuevo por llamada y contrasta ambos resultados."],
 puente:"La misión deja cuatro talleres utilizables y dos incidencias explicadas. T03 mantiene ocho cupos y su vínculo con POL-D v02. En la unidad 04 prepararás el documento asociado.",
 lab:"Recibe las decisiones A, R, A, A, R. Usa un único recorrido e imprime las cantidades recibidas, aceptadas y rechazadas, separadas por espacios. En la siguiente línea imprime el resultado de comprobar el balance.",
 meta:"5 3 2\nTrue",sol:'n=0\ng={"A":[],"R":[]}\nfor i,d in enumerate(iter("ARAAR")):\n    n+=1\n    g[d].append(i)\na,r=len(g["A"]),len(g["R"])\nprint(n,a,r)\nprint(n==a+r)',
 orientacion:"Cada decisión tiene un solo destino.",pista:"Cuenta una vez por vuelta y compara el total con la suma al terminar.",
 quiz:['a=[1,1,3]\nr=[4]\nprint(len(a)+len(r)==4)',"¿Qué te permite afirmar el resultado?",["Se procesó cada origen una vez","Todos los ID son válidos","Las cantidades cuadran"],2,"La suma no detecta la repetición del registro 1 y la ausencia del 2."],
 reflexion:"¿Qué revisarías después de comparar los totales de dos informes?",claves:["Los registros de origen, los motivos y los ID admitidos.","Los datos de cada taller para detectar si cambió la versión elegida."]
}
];

export const extra={
 lab:"Una biblioteca recibe los pares (A, -1), (A, 0), (B, 3) y (A, 2). Crea un generador que marque cada entrada como negativo, aceptado o duplicado. Conserva el primer valor válido de cada código. Imprime el código y su decisión en cada línea.",
 meta:"A negativo\nA aceptado\nB aceptado\nA duplicado",
 sol:'def revisar(pares):\n    vistos=set()\n    for clave,n in pares:\n        if n<0:\n            yield clave,"negativo"\n        elif clave in vistos:\n            yield clave,"duplicado"\n        else:\n            vistos.add(clave)\n            yield clave,"aceptado"\nfor clave,estado in revisar([("A",-1),("A",0),("B",3),("A",2)]):\n    print(clave,estado)',
 orientacion:"Piensa en qué momento merece A reservar el código.",pista:"Comprueba el signo antes del conjunto. Usa yield en cada camino."
};
