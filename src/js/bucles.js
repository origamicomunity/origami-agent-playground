export const lecciones = [
{
 titulo:"Una lista para el menú",pregunta:"¿Cómo guardas cinco opciones bajo un solo nombre?",
 problema:"En la unidad 07 escribiste cinco llamadas a print para mostrar las herramientas. Si quieres contar las opciones o consultar la última, los nombres están repartidos por el archivo.",
 teoria:[
 "Una colección agrupa varios valores. Una lista de Python conserva el orden en que colocas sus elementos. Escríbelos entre corchetes y sepáralos con comas. Cada texto completo, aunque contenga varias palabras, ocupa un lugar.",
 "Un nombre como opciones puede señalar la lista entera. Puedes imprimirla para inspeccionarla. Verás los corchetes y las comillas que Python utiliza para representar su contenido. Más adelante recorrerás los elementos para presentar una interfaz limpia.",
 "len recibe la colección y devuelve cuántos elementos contiene. Una lista vacía se escribe [] y tiene longitud cero. Es un punto de partida útil cuando todavía no sabes qué herramientas abrirá una persona."
 ],
 partes:[["opciones = ","Asocia el nombre con la lista."],["[","Abre la colección."],['"Saludar", ',"Primer elemento y coma de separación."],['"Salir"',"Segundo elemento."],["]","Cierra la lista."]],
 ejemplo:'opciones = ["Saludar", "Salir"]\nprint(opciones)\nprint(len(opciones))',salida:"['Saludar', 'Salir']\n2",
 pasos:[["1","Python crea una lista con dos cadenas en orden."],["2","Se ve la representación de toda la colección."],["3","len cuenta dos elementos, independientemente de la longitud de los textos."]],
 cambios:[["Un texto con espacios",'print(len(["Consultar información"]))',"1","Dos palabras forman una sola cadena."],["Todavía sin acciones","historial = []\nprint(len(historial))","0","La lista ya existe y aún no contiene elementos."]],
 error:['opciones = ["Saludar", "Salir"',"SyntaxError. Falta el cierre de la lista.","Añade el corchete derecho. Comprueba también que exista una coma entre los textos."],
 puente:"Guardarás los cinco nombres de la unidad 07 en opciones. Deja la numeración fuera de las cadenas para generarla al recorrerlas.",
 lab:'Guarda en opciones la lista de textos Hola, Ayuda y Salir, en ese orden. Imprime su longitud con len.',sol:'opciones = ["Hola", "Ayuda", "Salir"]\nprint(len(opciones))',meta:"3",orientacion:"Cada etiqueta va entre sus propias comillas.",pista:"Imprime len(opciones).",
 quiz:['print(len(["A", "A", "B C"]))',"¿Cuántos elementos hay?",["2","3","4"],1,"Cada aparición ocupa un lugar. El espacio dentro de B C no separa elementos."],
 reflexion:"¿Qué diferencia hay entre [] y [\"\"]?",claves:["La primera lista está vacía.","La segunda contiene una cadena vacía y su longitud es uno."]
},
{
 titulo:"Índices y posiciones",pregunta:"Si la persona elige 1, ¿por qué necesitas la posición 0?",
 problema:"El menú empieza en uno, pero opciones[1] recupera la segunda herramienta. Necesitas traducir el número que ve la persona a la posición que usa Python.",
 teoria:[
 "Un índice identifica una posición. Python empieza a contar por cero. En una lista de tres elementos, los índices desde el inicio son 0, 1 y 2. Para consultar un elemento coloca el índice entre corchetes después del nombre.",
 "El índice también puede ser el resultado de una expresión. Para convertir una elección válida como la cadena \"2\", calcula int(opcion) - 1. Haz la conversión solo cuando sepas que la respuesta pertenece al menú.",
 "Puedes contar desde el final usando índices negativos. El último elemento es [-1]. Si la lista está vacía, incluso ese acceso provoca IndexError. Antes de consultar un historial, comprueba con if historial si ya contiene algo."
 ],
 partes:[["opciones[","Abre la consulta de una posición."],["int(opcion)","Convierte una elección numérica válida."],[" - 1","Ajusta la cuenta que comienza en uno."],["]","Devuelve el elemento encontrado."]],
 ejemplo:'opciones = ["Saludar", "Calcular", "Salir"]\nopcion = "2"\nprint(opciones[0])\nprint(opciones[int(opcion) - 1])\nprint(opciones[-1])',salida:"Saludar\nCalcular\nSalir",
 pasos:[["1 y 2","Se preparan tres etiquetas y la elección de pantalla 2."],["3","La posición cero contiene Saludar."],["4","Dos menos uno da el índice 1 y recupera Calcular."],["5","La posición final corresponde a Salir."]],
 cambios:[["Último índice desde el inicio",'datos = ["A", "B"]\nprint(datos[len(datos) - 1])',"B","Con dos elementos, el último índice desde el inicio vale uno."],["Protege el acceso",'datos = []\nif datos:\n    print(datos[-1])\nelse:\n    print("Vacío")',"Vacío","Una lista vacía se considera falsa."]],
 error:['datos = ["A", "B"]\nprint(datos[2])',"IndexError. El índice 2 pediría un tercer elemento.","Usa datos[1] para leer el segundo."],
 puente:"El historial mostrará el último nombre abierto. Si eliges Salir nada más empezar, el programa debe cerrar sin consultar una posición inexistente.",
 lab:'Define datos con los textos A, B y C. En un print muestra datos[0] y datos[-1].',sol:'datos = ["A", "B", "C"]\nprint(datos[0], datos[-1])',meta:"A C",orientacion:"Usa dos accesos sobre la misma lista.",pista:"El último índice desde el final es -1.",
 quiz:['opciones = ["Uno", "Dos", "Tres"]\nprint(opciones[1])',"¿Qué se ve?",["Uno","Dos","Tres"],1,"El primer texto está en la posición cero."],
 reflexion:"¿Por qué hay que comprobar si la opción es válida antes de restar uno?",claves:["Una palabra no se convierte a entero con int.","La opción 0 daría -1 y seleccionaría accidentalmente la última etiqueta."]
},
{
 titulo:"Modificar y añadir elementos",pregunta:"¿Cómo recuerdas que alguien abrió dos veces la calculadora?",
 problema:"Una variable con la última herramienta pierde los pasos anteriores. El historial debe crecer y respetar las repeticiones.",
 teoria:[
 "Las listas son mutables. Puedes reemplazar un elemento existente con una asignación como opciones[0] = \"Inicio\". Eso cambia el contenido de una posición sin cambiar la cantidad de elementos.",
 "Para añadir un elemento al final llama a historial.append(valor). La lista se modifica en el momento. La llamada devuelve None. Si escribes historial = historial.append(valor) pierdes la referencia que necesitabas.",
 "Cada llamada añade un elemento, incluso si el mismo nombre ya estaba guardado. Decide cuándo crear la lista. Si la vuelves a crear vacía antes de guardar cada acción, jamás tendrás más de una."
 ],
 partes:[["historial","Lista que va a cambiar."],[".append(","Añade un elemento al final."],['"Calcular"',"El valor que se guarda."],[")","Completa el cambio. El retorno es None."]],
 ejemplo:'historial = []\nhistorial.append("Calcular")\nhistorial.append("Calcular")\nprint(len(historial), historial[-1])',salida:"2 Calcular",
 pasos:[["1","Se crea una sola lista vacía."],["2","Calcular ocupa el índice cero."],["3","La segunda visita ocupa el índice uno."],["4","Hay dos acciones y la última es Calcular."]],
 cambios:[["Reemplaza una posición",'datos = ["A", "B"]\ndatos[0] = "X"\nprint(datos, len(datos))',"['X', 'B'] 2","Cambió la primera etiqueta y se mantienen dos posiciones."],["Observa el retorno",'datos = []\nr = datos.append("A")\nprint(r, datos)',"None ['A']","La lista cambia aunque el valor devuelto sea None."]],
 error:['datos = []\ndatos = datos.append("A")\nprint(len(datos))',"TypeError. El nombre datos ahora apunta a None.","Llama a datos.append sin asignar su retorno."],
 puente:"Crea historial antes de iniciar la sesión. Añade una etiqueta por herramienta abierta y conserva las visitas repetidas.",
 lab:'Crea historial vacío. Añade A y B con dos llamadas a append. Sustituye el primer elemento por X y muestra la lista.',sol:'historial = []\nhistorial.append("A")\nhistorial.append("B")\nhistorial[0] = "X"\nprint(historial)',meta:"['X', 'B']",orientacion:"Añadir y reemplazar son acciones distintas.",pista:'Después de los dos append usa historial[0] = "X".',
 quiz:['h = []\nr = h.append("A")\nprint(r, len(h))',"¿Qué imprime?",["A 1","None 1","None 0"],1,"La llamada cambia h y devuelve None."],
 reflexion:"¿Cuándo usarías una asignación por índice en lugar de append?",claves:["Para corregir un elemento que ya existe.","La longitud permanece igual al sustituirlo."]
},
{
 titulo:"Recorrer una lista con for",pregunta:"¿Cómo muestras cinco herramientas con una sola instrucción de impresión?",
 problema:"La lista ya contiene los nombres. Imprimir la colección entera enseña comillas y corchetes, pero la terminal necesita una opción por línea.",
 teoria:[
 "Un iterable es un valor del que Python puede tomar elementos sucesivamente. Una lista es iterable. El bucle for toma un elemento, lo asigna al nombre que elegiste y ejecuta el bloque con sangría. Cada vuelta se llama iteración.",
 "En for herramienta in opciones, herramienta recibe el valor actual. Tú eliges ese nombre. En cada vuelta cambia la referencia y se ejecutan las mismas instrucciones con un dato distinto.",
 "Cuando ya no quedan elementos, la ejecución continúa fuera del bloque. Si la lista está vacía no hay vueltas. Una cadena también es iterable, pero al recorrerla obtienes caracteres individuales."
 ],
 partes:[["for ","Inicia un recorrido."],["herramienta","Nombre para el elemento actual."],[" in ","Indica de dónde se toman los valores."],["opciones:","Colección seguida de los dos puntos."]],
 ejemplo:'opciones = ["Saludar", "Salir"]\nfor herramienta in opciones:\n    print(herramienta)\nprint("Elige")',salida:"Saludar\nSalir\nElige",
 pasos:[["1","Se preparan dos herramientas."],["2 y 3 · vuelta 1","herramienta recibe Saludar y se imprime."],["2 y 3 · vuelta 2","Ahora recibe Salir."],["4","Elige está fuera del bloque y aparece una vez."]],
 cambios:[["Lista vacía",'for dato in []:\n    print(dato)\nprint("Fin")',"Fin","No hay elementos para asignar."],["Una cadena",'for letra in "OK":\n    print(letra)',"O\nK","Cada carácter produce una vuelta."]],
 error:['for letra in "OK":\nprint(letra)',"IndentationError. Falta el bloque del recorrido.","Coloca cuatro espacios antes de print."],
 puente:"La pregunta Opción debe ir después del for. Si queda dentro, pedirás una respuesta por cada herramienta que muestres.",
 lab:'Define opciones con los textos A y B. Recorre la lista con for e imprime cada texto. Fuera del bucle imprime Fin.',sol:'opciones = ["A", "B"]\nfor dato in opciones:\n    print(dato)\nprint("Fin")',meta:"A\nB\nFin",orientacion:"El último mensaje debe aparecer una sola vez.",pista:"Alinea el último print con for.",
 quiz:['for letra in "Sol":\n    print(letra)',"¿Cuántas veces se ejecuta print?",["Una","Dos","Tres"],2,"La cadena tiene tres caracteres."],
 reflexion:"¿Qué ocurriría si el mensaje Fin estuviera dentro del bucle?",claves:["Se imprimiría en cada iteración.","Sobre una lista vacía nunca se mostraría."]
},
{
 titulo:"Numerar con range y enumerate",pregunta:"¿Cómo numeras las opciones desde 1 sin escribir números en la lista?",
 problema:"Si insertas una herramienta en medio del menú, las etiquetas que llevan el número escrito a mano dejan de coincidir con sus nuevas posiciones.",
 teoria:[
 "range permite recorrer una secuencia de enteros sin escribirlos uno a uno. range(3) proporciona 0, 1 y 2. Con dos argumentos, range(1, 4) comienza en 1 y se detiene antes del 4. El límite final queda fuera.",
 "Cuando ya tienes elementos y necesitas mostrarlos con un número, enumerate entrega en cada vuelta un contador y el elemento correspondiente. Escribe dos nombres separados por una coma para recibirlos. El contador empieza en cero por defecto.",
 "Con start=1 el contador de pantalla empieza en uno. Los índices de la lista siguen empezando en cero. Para unir el número a un punto usa str(numero) y después concatena la etiqueta."
 ],
 partes:[["for numero, texto ","Recibe el contador y el elemento de la vuelta."],["in enumerate(","Pide ambos datos a la vez."],["opciones, ","Lista que se recorre."],["start=1):","El primer número visible será 1."]],
 ejemplo:'opciones = ["Saludar", "Salir"]\nfor numero, texto in enumerate(opciones, start=1):\n    print(str(numero) + ". " + texto)',salida:"1. Saludar\n2. Salir",
 pasos:[["1","Las dos cadenas están guardadas sin numeración."],["Vuelta 1","numero vale 1 y texto contiene Saludar."],["Vuelta 2","numero vale 2 y texto contiene Salir. La lista permanece igual."]],
 cambios:[["Repite una cantidad conocida",'for n in range(1, 4):\n    print(n)',"1\n2\n3","El límite 4 queda fuera."],["Índices desde cero",'for i, letra in enumerate("AB"):\n    print(i, letra)',"0 A\n1 B","Sin start, el contador comienza en cero."]],
 error:['datos = ["A", "B"]\nfor i in range(1, 3):\n    print(datos[i])',"IndexError. El acceso final usa el índice 2 en una lista de longitud dos.","Recorre los elementos con enumerate y usa el contador solo para mostrar el número."],
 puente:"Usarás enumerate(opciones, start=1) para conservar exactamente las cinco líneas de la unidad 07.",
 lab:'Define opciones con Abrir y Salir. Usa enumerate desde 1 para mostrar el número y el nombre separados por un espacio.',sol:'opciones = ["Abrir", "Salir"]\nfor n, texto in enumerate(opciones, start=1):\n    print(n, texto)',meta:"1 Abrir\n2 Salir",orientacion:"Necesitas dos nombres en el for.",pista:"Usa print(n, texto) en cada vuelta.",
 quiz:["for n in range(2, 5):\n    print(n)","¿Cuál es el último número que aparece?",["4","5","3"],0,"El recorrido comienza en 2 y excluye 5."],
 reflexion:"¿Cuándo elegirías range y cuándo enumerate?",claves:["range sirve para recorrer números o repetir una cantidad conocida.","enumerate permite numerar elementos que ya tienes."]
},
{
 titulo:"Repetir mientras se cumpla una condición",pregunta:"¿Cómo vuelve el programa al menú sin volver a pedir tu nombre?",
 problema:"No conoces de antemano cuántas acciones realizará cada persona. El menú debe seguir disponible mientras la sesión continúe activa.",
 teoria:[
 "while comprueba una condición antes de cada vuelta. Si es verdadera, ejecuta el bloque. Al terminarlo vuelve a la condición. Si es falsa, continúa en la primera instrucción exterior. Puede ejecutar el bloque cero veces.",
 "Piensa en tres momentos. Prepara el estado inicial, comprueba si debes seguir y actualiza el estado dentro del bloque. Si nada puede volver falsa la condición ni hay una salida, el bucle puede continuar indefinidamente.",
 "En tu terminal, Ctrl+C permite interrumpir una ejecución accidental que no termina. Revisa luego qué variable controla la continuidad y en qué línea cambia. En el proyecto reutiliza en_marcha, que llega con valor True tras el arranque."
 ],
 partes:[["while ","Comprueba antes de cada vuelta."],["pendientes","Lee el estado actualizado."],[" > 0:","Entra solo si aún queda trabajo."]],
 ejemplo:'pendientes = 2\nwhile pendientes > 0:\n    print(pendientes)\n    pendientes = pendientes - 1\nprint("Fin")',salida:"2\n1\nFin",
 pasos:[["Inicio","Con 2 pendientes se entra al bloque."],["Vuelta 1","Se imprime 2 y se guarda 1."],["Vuelta 2","Se imprime 1 y se guarda 0."],["Salida","0 > 0 da False. Se imprime Fin una sola vez."]],
 cambios:[["Sin vueltas",'activo = False\nwhile activo:\n    print("Dentro")\nprint("Fuera")',"Fuera","Se comprueba la condición antes de entrar."],["Un cambio de estado",'activo = True\nwhile activo:\n    print("Sesión")\n    activo = False',"Sesión","La siguiente comprobación detiene el bucle."]],
 error:['while activo:\n    activo = False',"NameError. La primera comprobación necesita un valor inicial.","Define activo antes de while. Si lo activas al comienzo de cada vuelta puedes anular el cambio que debía detenerlo."],
 puente:"La bienvenida se ejecuta antes del while. El menú, la lectura de opcion y las decisiones deben quedar dentro. Salir cambia en_marcha a False.",
 lab:"Define n = 3. Mientras n > 0 imprime n y réstale uno guardando el resultado en n.",sol:"n = 3\nwhile n > 0:\n    print(n)\n    n = n - 1",meta:"3\n2\n1",orientacion:"Antes de ejecutar localiza la línea que cambia n.",pista:"Tanto el print como la resta llevan sangría dentro del while.",
 quiz:['n = 0\nwhile n > 0:\n    print(n)\n    n = n - 1',"¿Cuántas vueltas se completan?",["Cero","Una","Infinitas"],0,"La primera comprobación es falsa."],
 reflexion:"¿Qué problema habría si pidieras el nombre dentro del while?",claves:["La pregunta aparecería en cada vuelta.","Los datos de la sesión se preparan una sola vez antes de repetir el menú."]
},
{
 titulo:"Salir o saltar una vuelta",pregunta:"¿Cómo descartas una opción inválida sin cerrar la sesión?",
 problema:"Una entrada desconocida no debe añadirse al historial. Elegir Salir, en cambio, debe impedir que aparezca otra pregunta.",
 teoria:[
 "continue termina la vuelta actual y vuelve al inicio del bucle. En un while se comprueba otra vez la condición. En un for se toma el siguiente elemento. Las instrucciones que quedaban más abajo en el bloque se omiten.",
 "break abandona de inmediato el bucle más cercano y continúa con el código exterior. En dos bucles anidados, un break dentro del for solo abandona ese for. Para cerrar la sesión toma la decisión después de recorrer las etiquetas.",
 "Cambiar en_marcha a False permite terminar al comprobar la siguiente vuelta, pero las instrucciones restantes del bloque aún pueden ejecutarse. Un continue después del cambio evita registrar Salir. También puedes usar break para cortar en ese punto."
 ],
 partes:[["if opcion == ","Comprueba el caso especial."],['"x":',"Una etiqueta que queremos omitir."],["    continue","Salta lo que falta de la vuelta."]],
 ejemplo:'for opcion in ["1", "x", "5", "2"]:\n    if opcion == "x":\n        continue\n    if opcion == "5":\n        break\n    print(opcion)\nprint("Fin")',salida:"1\nFin",
 pasos:[["1","La primera opción llega al print."],["x","continue omite la impresión y avanza."],["5","break termina el recorrido. El 2 nunca se procesa."],["Fuera","Fin sigue estando disponible después del bucle."]],
 cambios:[["Omitir un elemento",'for n in range(3):\n    if n == 1:\n        continue\n    print(n)',"0\n2","Se omite solo la vuelta con el número uno."],["Dejar de recorrer",'for n in range(3):\n    if n == 1:\n        break\n    print(n)',"0","El número dos ya no se visita."]],
 error:["if True:\n    continue","SyntaxError. continue necesita estar dentro de un bucle.","Un if aislado no tiene una próxima vuelta. Coloca la decisión dentro del for o while correspondiente."],
 puente:"Ante una opción inválida, imprime el aviso y vuelve a preguntar. Evita convertir ese texto a entero. Tras la opción 5, la ejecución debe llegar al resumen.",
 lab:"Recorre range(6). Omite el 1 con continue, detente al llegar al 4 con break e imprime los demás valores visitados.",sol:"for n in range(6):\n    if n == 1:\n        continue\n    if n == 4:\n        break\n    print(n)",meta:"0\n2\n3",orientacion:"Las dos decisiones van dentro del for.",pista:"Coloca el print después de las dos comprobaciones, al mismo nivel que los if.",
 quiz:['for n in [1, 2, 3]:\n    if n == 2:\n        continue\n    print(n)',"¿Qué valores aparecen?",["1","1 y 3","1, 2 y 3"],1,"La segunda vuelta termina antes del print y la tercera sí se ejecuta."],
 reflexion:"¿Por qué un continue antes de actualizar un contador puede causar un bucle infinito?",claves:["El contador puede quedarse siempre en el mismo valor.","La próxima comprobación volvería a aceptar la misma condición."]
},
{
 titulo:"Una sesión con memoria",pregunta:"¿Cómo conservas la última herramienta entre dos apariciones del menú?",
 problema:"Una persona saluda, revisa la información y sale. El informe debería recordar dos visitas aunque cada vuelta del menú haya terminado.",
 teoria:[
 "Decide cuánto debe durar cada dato. La lista de opciones y el historial se crean una vez para toda la sesión. La elección se lee de nuevo en cada vuelta. Al finalizar el programa, estas listas en memoria desaparecen.",
 "El while controla la sesión. Dentro de cada vuelta, el for recorre las etiquetas completas y termina antes de pedir una sola respuesta. Después, la cadena de decisiones de la unidad 07 abre una herramienta. El registro se actualiza una sola vez por elección válida.",
 "Para cerrar, coloca el resumen fuera del while. len cuenta las visitas, incluidas las repetidas. Usa if historial antes de acceder a historial[-1]. Considera también a la persona que abre el programa y lo cierra sin usar ninguna herramienta."
 ],
 partes:[["historial.append(","Registra una visita."],["opciones[","Busca la etiqueta en la lista."],["int(opcion) - 1","Traduce el número de una herramienta válida."],["])","Cierra el acceso y la llamada."]],
 entrada:["1","2","3"],ejemplo:'opciones = ["Hola", "Ayuda", "Salir"]\nhistorial = []\nwhile True:\n    opcion = input()\n    if opcion == "3":\n        break\n    if opcion == "1" or opcion == "2":\n        historial.append(opciones[int(opcion) - 1])\nprint(len(historial))\nif historial:\n    print(historial[-1])',salida:"2\nAyuda",
 pasos:[["Antes","Se prepara una lista vacía."],["1","La posición cero aporta Hola."],["2","La posición uno añade Ayuda sin borrar Hola."],["3","break conduce al resumen. Hay dos visitas y la última es Ayuda."]],
 cambios:[["Salida inmediata",'h = []\nif h:\n    print(h[-1])\nelse:\n    print("Ninguna")',"Ninguna","El caso vacío evita un índice inválido."],["Reiniciar demasiado pronto",'for accion in ["A", "B"]:\n    h = []\n    h.append(accion)\nprint(len(h))',"1","La segunda vuelta reemplazó la lista creada en la primera."]],
 error:['h = []\nprint(h[-1])',"IndexError. Aún no existe una visita final.","Usa if h y prepara una alternativa para el caso vacío."],
 puente:"Tu misión combina herramientas correctas, una opción inválida y una salida inmediata. Al trabajar la unidad 09 podrás separar estas responsabilidades en funciones.",
 lab:'Crea historial vacío. Lee una opción por vuelta con input(). Al recibir "5" termina con break. Guarda las demás respuestas con append. Al salir imprime la longitud y, si hay datos, el último en otra línea.',datos:["A","B","5"],sol:'historial = []\nwhile True:\n    opcion = input()\n    if opcion == "5":\n        break\n    historial.append(opcion)\nprint(len(historial))\nif historial:\n    print(historial[-1])',meta:"2\nB",orientacion:"En este laboratorio cualquier texto excepto 5 cuenta como dato.",pista:"Crea la lista antes del while y deja las impresiones finales fuera.",
 quiz:['h = []\nfor dato in ["A", "A", "B"]:\n    h.append(dato)\nprint(len(h), h[-1])',"¿Qué se imprime?",["2 B","3 A","3 B"],2,"Las dos apariciones de A se guardan y la última etiqueta es B."],
 reflexion:"¿Qué parte del programa repetirías con for y qué parte con while?",claves:["El for recorre una colección conocida de opciones.","El while mantiene la sesión mientras la persona quiera continuar.","La inicialización y el cierre quedan fuera de esa repetición."]
}
];
