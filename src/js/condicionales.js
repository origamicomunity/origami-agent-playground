export const lecciones = [
{
 titulo:"Elegir un camino con if",pregunta:"¿Cómo evitas que la calculadora se abra cuando solo quieres saludar?",
 problema:"Hasta ahora, incluso para ver tu nombre, acababas respondiendo cuántas piezas tenías. Necesitas poder saltarte parte del archivo.",
 teoria:[
 "El flujo de ejecución es el orden en que Python ejecuta las instrucciones. Hasta aquí normalmente avanzabas de arriba abajo. Con if introduces una pregunta que decide si se ejecuta un grupo de líneas.",
 "La condición es la expresión que sigue a if. En este ejemplo una comparación devuelve True o False. Si resulta verdadera, Python entra en el bloque. Si resulta falsa, lo salta y busca la primera instrucción que está fuera.",
 "La línea de if termina en dos puntos. Debajo se escribe el bloque con sangría. Al volver al margen anterior, el código continúa tanto si se cumplió la condición como si no."
 ],
 partes:[["if ","Inicia una decisión."],["resto","Lee lo que sobró."],[" > 0","Pregunta si queda alguna pieza."],[":","Anuncia el bloque que depende de la respuesta."]],
 ejemplo:'resto = 2\nif resto > 0:\n    print("Revisar")\nprint("Fin")',salida:"Revisar\nFin",
 pasos:[["1","Se guarda el entero 2."],["2","La comparación 2 > 0 da True."],["3","Se muestra Revisar dentro del bloque."],["4","Fuera del bloque se muestra Fin."]],
 cambios:[["Sin sobrantes",'resto = 0\nif resto > 0:\n    print("Revisar")\nprint("Fin")',"Fin","Se omite solo la línea con sangría."],["Una condición guardada",'activo = True\nif activo:\n    print("Listo")',"Listo","Puedes consultar un booleano directamente."]],
 error:['if True\n    print("Inicio")',"SyntaxError. Falta el final de la cabecera.","Añade dos puntos después de True."],
 puente:"La primera rama de tu menú dependerá de la respuesta almacenada en opcion. El bloque se ejecutará únicamente al elegir el saludo.",
 lab:"Define resto = 3. Si resto > 0, imprime Revisar. Fuera del bloque imprime Fin.",sol:'resto = 3\nif resto > 0:\n    print("Revisar")\nprint("Fin")',meta:"Revisar\nFin",orientacion:"Distingue la acción opcional de la que siempre ocurre.",pista:"Alinea el último print con if.",
 quiz:['n = 0\nif n > 0:\n    print("A")\nprint("B")',"¿Qué aparece?",["A","B","A y B"],1,"La condición es falsa y B está fuera del bloque."],
 reflexion:"¿Qué se ejecuta cuando falla la condición de un if sin alternativa?",claves:["Se omite el bloque con sangría.","El programa continúa en la instrucción siguiente al bloque, si existe."]
},
{
 titulo:"Comparar la opción recibida",pregunta:"¿Por qué escribir 2 puede no activar la opción 2?",
 problema:"La persona elige correctamente y el programa ignora su petición. El valor recibido y el que aparece en la condición se ven iguales al imprimirlos.",
 teoria:[
 "Recuerda la unidad 06. input devuelve una cadena. Si alguien escribe 2, el programa guarda el texto de un carácter \"2\". La comparación con el entero 2 da False. Para elegir una etiqueta del menú puedes conservar la cadena.",
 "Un signo = asigna un valor. Dos signos == preguntan si dos valores son iguales. En opcion = input() guardas la respuesta. En opcion == \"2\" la consultas sin modificarla.",
 "Al comparar cadenas cuentan las mayúsculas y los espacios. Enter quita el salto de línea, pero un espacio que tecleaste antes de pulsarlo sigue ahí. Si mantienes la elección como texto, incluso una palabra puede llegar a la alternativa de opción inválida."
 ],
 partes:[["opcion","La respuesta leída, sin convertir."],[" == ","Produce un booleano al comparar."],['"2"',"La etiqueta es texto, igual que la respuesta."]],
 entrada:["2"],ejemplo:'opcion = input()\nprint(opcion == 2)\nif opcion == "2":\n    print("Calcular")',salida:"False\nCalcular",
 pasos:[["1","La respuesta es la cadena de un carácter 2."],["2","Una cadena y un entero no son iguales."],["3 y 4","La comparación entre las dos cadenas coincide y se imprime Calcular."]],
 cambios:[["Espacio al final",'print("2 " == "2")',"False","Hay un carácter adicional en la primera cadena."],["Distingue mayúsculas",'print("Salir" == "salir", "Salir" != "salir")',"False True","La primera letra es diferente."]],
 error:['opcion = "1"\nif opcion = "1":\n    print("Hola")',"SyntaxError. Se escribió una asignación en el lugar de la comparación.","Usa == para preguntar si opcion contiene el texto 1."],
 puente:"Deja opcion como texto. Convierte a números únicamente los datos que necesites para calcular o convertir una temperatura.",
 lab:'Lee opcion con input() sin mensaje. Si es el texto "2", imprime Calcular. Si no coincide, no imprimas nada.',datos:["2"],sol:'opcion = input()\nif opcion == "2":\n    print("Calcular")',meta:"Calcular",orientacion:"Comprueba el tipo que entrega input.",pista:'Compara opcion == "2".',
 quiz:['opcion = "5"\nprint(opcion == 5)',"¿Qué responde Python?",["True","False","ValueError"],1,"El texto y el número pertenecen a tipos distintos."],
 reflexion:"¿Por qué conviene evitar int al leer la elección del menú?",claves:["Las opciones son etiquetas.","Una palabra puede ser tratada como opción desconocida sin provocar ValueError."]
},
{
 titulo:"Sangría y bloques",pregunta:"¿Por qué aparece una pregunta de la calculadora aunque hayas elegido salir?",
 problema:"La pregunta por las piezas quedó bajo el if, pero la del tamaño del grupo sigue apareciendo siempre. El margen izquierdo explica la diferencia.",
 teoria:[
 "La sangría es el espacio al inicio de una línea. En Python determina qué instrucciones pertenecen juntas. En este curso usamos cuatro espacios por nivel. Dentro de un bloque alinea las instrucciones que dependen de la misma condición.",
 "Volver al margen del if cierra su bloque. Una línea en blanco puede ayudar a leer el archivo, pero por sí sola no termina el bloque. Sigue el margen hasta encontrar la primera línea con menos sangría.",
 "Cuando una variable se crea dentro de una rama que se omite, esa asignación no ocurre. Leerla después puede causar NameError. Mantén en el mismo camino la lectura de los datos, el cálculo y el informe que depende de ellos."
 ],
 partes:[['if opcion == "2":',"Abre el bloque de cálculo."],['    print("Datos")',"Los cuatro espacios colocan la impresión dentro del bloque."]],
 ejemplo:'opcion = "5"\nif opcion == "2":\n    print("Piezas")\n    print("Por grupo")\nprint("Fin")',salida:"Fin",
 pasos:[["1 y 2","Se eligió salir. La condición es falsa."],["3 y 4","Se omiten las dos instrucciones al mismo nivel."],["5","Fin está alineado con if y se ejecuta."]],
 cambios:[["Mueve una línea al margen",'if False:\n    print("Piezas")\nprint("Por grupo")',"Por grupo","La segunda impresión quedó fuera."],["Dos líneas dependientes",'if True:\n    n = 4\n    print(n * 2)',"8","La asignación ocurre antes de la impresión en el mismo bloque."]],
 error:['if True:\nprint("Hola")',"IndentationError. Python esperaba un bloque con sangría.","Añade cuatro espacios antes de print. Configura el editor para insertar espacios de forma consistente."],
 puente:"Al mover el bloque de la unidad 06, incluye las dos lecturas, las fórmulas y todos los print del informe. Usa la selección de varias líneas de tu editor.",
 lab:"Define activo = True. Dentro de if activo imprime Inicio y luego Datos. Imprime Fin fuera del bloque.",sol:'activo = True\nif activo:\n    print("Inicio")\n    print("Datos")\nprint("Fin")',meta:"Inicio\nDatos\nFin",orientacion:"Solo dos líneas dependen del estado.",pista:"Alinea Inicio y Datos entre sí. Fin vuelve al margen original.",
 quiz:['if False:\n    x = 4\nprint(x)',"En un archivo nuevo, ¿qué ocurre?",["4","Nada","NameError"],2,"La asignación se omitió. Al llegar al print, x aún no existe."],
 reflexion:"¿Qué revisarías si al salir el programa sigue pidiendo piezas?",claves:["Comprueba la sangría de cada input.","Verifica que las lecturas pertenecen a la opción de calcular."]
},
{
 titulo:"Dos caminos con else",pregunta:"¿Cómo das una respuesta cuando la condición es falsa?",
 problema:"El programa avisa si sobran piezas, pero cuando el reparto es exacto termina en silencio. La persona necesita saber qué pasó en ambos casos.",
 teoria:[
 "else recoge el caso en el que falla la condición de if. Se alinea con ese if, lleva dos puntos y abre su propio bloque. No necesita otra pregunta porque ya conocemos el resultado de la primera.",
 "Una pareja if y else elige exactamente uno de sus dos bloques. Primero evalúa la condición una sola vez. Cuando termina la rama elegida, la ejecución continúa debajo de toda la estructura.",
 "Antes de escribir la comparación, decide qué ocurre en el límite. Si la regla es que el tamaño sea mayor que cero, el caso alternativo incluye tanto cero como números negativos."
 ],
 partes:[["else","Se alcanza si la condición anterior dio False."],[":","Abre un bloque alternativo sin otra condición."]],
 ejemplo:'resto = 0\nif resto == 0:\n    print("Exacto")\nelse:\n    print("Revisar")\nprint("Fin")',salida:"Exacto\nFin",
 pasos:[["1 y 2","Cero coincide con el valor buscado."],["3","Se imprime Exacto."],["4 y 5","Se omite la alternativa."],["6","Ambos caminos llegan a Fin."]],
 cambios:[["Un sobrante",'resto = 1\nif resto == 0:\n    print("Exacto")\nelse:\n    print("Revisar")',"Revisar","El caso falso ya tiene una respuesta."],["En el límite",'n = 0\nif n > 0:\n    print("Válido")\nelse:\n    print("Revisar")',"Revisar","La comparación estricta deja el cero fuera."]],
 error:['if False:\n    print("A")\nelse True:\n    print("B")',"SyntaxError. else no admite una condición.","Escribe else: si solo quedan dos caminos."],
 puente:"La rama alternativa de la calculadora explicará qué corregir cuando los números no permitan un reparto.",
 lab:"Lee un entero en resto con int(input()). Si vale cero imprime Exacto. En caso contrario imprime Revisar mediante else.",datos:["1"],sol:'resto = int(input())\nif resto == 0:\n    print("Exacto")\nelse:\n    print("Revisar")',meta:"Revisar",orientacion:"Hay dos respuestas excluyentes.",pista:"Escribe else: alineado con if.",
 quiz:['n = 0\nif n >= 0:\n    print("A")\nelse:\n    print("B")',"¿Qué letra aparece?",["A","B","Ambas"],0,"La igualdad está incluida en >=."],
 reflexion:"¿Qué diferencia hay entre un print dentro de else y otro después del bloque completo?",claves:["El primero requiere que la condición sea falsa.","El segundo se alcanza desde cualquiera de las dos ramas."]
},
{
 titulo:"Varias opciones con elif",pregunta:"¿Cómo eliges una sola herramienta entre cinco?",
 problema:"Al combinar dos if independientes con un else, a veces ves Hola y Opción inválida en la misma ejecución. Las preguntas pertenecen a estructuras distintas.",
 teoria:[
 "elif significa que, si las preguntas anteriores fallaron, Python debe probar otra condición. Escribe un if inicial, tantos elif como casos adicionales necesites y un else al final si quieres cubrir el resto.",
 "Python recorre la cadena de arriba abajo. Al encontrar la primera condición verdadera ejecuta su bloque y omite las demás preguntas de esa cadena. Cuando varias condiciones podrían cumplirse, su orden cambia el resultado.",
 "Dos if independientes sí se evalúan por separado. Un else pertenece a la cadena alineada que lo precede inmediatamente. Usa una sola cadena para acciones excluyentes y preguntas independientes si pueden ocurrir varias acciones."
 ],
 partes:[["elif ","Solo se considera si las ramas anteriores fallaron."],['opcion == "5"',"Pregunta si se eligió salir."],[":","Da paso a las instrucciones de salida."]],
 ejemplo:'opcion = "5"\nif opcion == "1":\n    print("Hola")\nelif opcion == "5":\n    print("Adiós")\nelse:\n    print("Inválida")',salida:"Adiós",
 pasos:[["1 y 2","La opción 5 no coincide con 1."],["4","La segunda comparación sí coincide."],["5","Se ejecuta el mensaje de despedida."],["6 y 7","La cadena ya eligió una respuesta."]],
 cambios:[["Dos decisiones separadas",'n = 1\nif n == 1:\n    print("Hola")\nif n == 5:\n    print("Adiós")\nelse:\n    print("Inválida")',"Hola\nInválida","El else solo depende del segundo if."],["Dos condiciones verdaderas",'n = 12\nif n > 0:\n    print("Positivo")\nelif n > 10:\n    print("Grande")',"Positivo","Se eligió la primera coincidencia. Pon el caso más específico antes si debe tener prioridad."]],
 error:['elif True:\n    print("Hola")',"SyntaxError. Falta el if que inicia la decisión.","Inicia la cadena con if y reserva elif para preguntas posteriores."],
 puente:"La opción de salida debe pertenecer a la misma cadena que el saludo. El último else atenderá cualquier etiqueta desconocida.",
 lab:'Lee opcion con input(). Usa if, elif y else para mostrar Hola con "1", Adiós con "5" e Inválida para cualquier otra respuesta.',datos:["5"],sol:'opcion = input()\nif opcion == "1":\n    print("Hola")\nelif opcion == "5":\n    print("Adiós")\nelse:\n    print("Inválida")',meta:"Adiós",orientacion:"Hay dos comparaciones y un caso general.",pista:"Alinea if, elif y else al mismo nivel.",
 quiz:['x = 8\nif x > 3:\n    print("A")\nelif x > 5:\n    print("B")',"¿Qué aparece?",["B","A y B","A"],2,"La primera condición verdadera decide toda la cadena."],
 reflexion:"¿Por qué dos if pueden imprimir dos respuestas donde una cadena solo imprime una?",claves:["Cada if inicia una decisión independiente.","Un elif se evalúa únicamente si fallaron las condiciones anteriores."]
},
{
 titulo:"Cuándo un valor cuenta como verdadero",pregunta:"¿Qué significa dejar una respuesta vacía?",
 problema:"Alguien pulsa Enter sin escribir su nombre. Quieres distinguir esa respuesta de la cadena que contiene un cero o un espacio.",
 teoria:[
 "En una condición, Python puede interpretar directamente un valor según su valor lógico. Una cadena vacía se considera falsa. Una cadena con al menos un carácter se considera verdadera, incluso si contiene un espacio.",
 "Un número igual a cero se considera falso. El texto \"0\" contiene un carácter, así que se considera verdadero. Convertir antes de preguntar puede cambiar la respuesta. El valor None también se considera falso.",
 "Elige la pregunta según tu intención. if opcion comprueba si recibiste una cadena con contenido. Para saber si esa respuesta designa una herramienta concreta necesitas compararla con su etiqueta."
 ],
 partes:[["if ","Consulta el valor lógico."],["nombre","Una cadena vacía cuenta como falsa."],[":","El bloque siguiente se ejecuta si hay algún carácter."]],
 entrada:[""],ejemplo:'nombre = input()\nif nombre:\n    print(nombre)\nelse:\n    print("Visitante")',salida:"Visitante",
 pasos:[["1","Enter sin texto entrega una cadena vacía."],["2","La cadena se considera falsa."],["4 y 5","Se utiliza el nombre alternativo."]],
 cambios:[["Una cifra escrita",'if "0":\n    print("Hay texto")',"Hay texto","La cadena contiene un carácter."],["Cero convertido",'if int("0"):\n    print("Sí")\nelse:\n    print("No")',"No","La conversión produjo el número cero."]],
 error:['if nombre:\n    print(nombre)',"NameError si nunca se asignó nombre.","Lee primero el dato. Una variable inexistente es distinta de una variable con texto vacío."],
 puente:"En el menú, una opción vacía y una palabra desconocida deben recibir una respuesta comprensible. El else final permite atender ambas.",
 lab:"Lee nombre sin mensaje. Usa if nombre para imprimirlo si tiene contenido y else para imprimir Visitante en caso contrario.",datos:[""],sol:'nombre = input()\nif nombre:\n    print(nombre)\nelse:\n    print("Visitante")',meta:"Visitante",orientacion:"Prueba primero pulsando solo Enter.",pista:"La condición puede ser el nombre de la variable sin comparaciones.",
 quiz:['if " ":\n    print("A")\nelse:\n    print("B")',"¿Qué se imprime?",["A","B","Nada"],0,"El espacio entre comillas cuenta como carácter."],
 reflexion:"¿Bastaría if opcion para saber si la respuesta corresponde a Saludar?",claves:["Cualquier texto no vacío entraría en el bloque.","Para distinguir la opción de saludo, compara con la cadena 1."]
},
{
 titulo:"Combinar reglas de validación",pregunta:"¿Qué valores deben pasar antes de calcular un reparto?",
 problema:"La calculadora de la unidad 06 se detiene con un divisor cero. Además, un número negativo de piezas carece de sentido para este reparto.",
 teoria:[
 "Escribe primero la regla en palabras. Admitiremos cero o más piezas y un tamaño de grupo estrictamente positivo. Las dos condiciones deben cumplirse al mismo tiempo, así que las unimos con and.",
 "Para detectar los casos que incumplen la regla puedes preguntar si hay piezas negativas o si el tamaño es menor o igual que cero. Con or basta un motivo para rechazar el reparto. not permite negar una condición completa.",
 "Haz la comprobación antes de calcular. Si una división ya falló, ningún if posterior podrá corregirla. Esta regla presupone que las respuestas se convirtieron a enteros. Una palabra que llega a int sigue provocando ValueError."
 ],
 partes:[["primero >= 0","Acepta una cantidad vacía de piezas."],[" and ","Exige ambas reglas."],["segundo > 0","Excluye tamaños cero y negativos."]],
 ejemplo:'primero = 0\nsegundo = 4\nif primero >= 0 and segundo > 0:\n    print(primero // segundo)\nelse:\n    print("Revisar")',salida:"0",
 pasos:[["1 y 2","Cero piezas y grupos de cuatro."],["3","Las dos condiciones se cumplen."],["4","No se llena ningún grupo. El cálculo es válido."]],
 cambios:[["Tamaño imposible",'a = 8\nb = 0\nif a < 0 or b <= 0:\n    print("Revisar")',"Revisar","El tamaño cero basta para rechazar el reparto."],["Niega la regla completa",'a = -1\nb = 4\nif not (a >= 0 and b > 0):\n    print("Revisar")',"Revisar","El total negativo impide aceptar el reparto."]],
 error:["n = 0\nresultado = 8 / n\nif n > 0:\n    print(resultado)","ZeroDivisionError. La división está antes de la comprobación.","Mueve la operación dentro del bloque que exige n > 0."],
 puente:"En Calcular, pide las dos cantidades y comprueba sus límites. Mantén las ocho operaciones y el informe dentro del camino válido.",
 lab:"Lee a y b con int(input()), una línea por número. Usa if a >= 0 and b > 0 para imprimir a // b. En otro caso imprime Revisar.",datos:["8","0"],sol:'a = int(input())\nb = int(input())\nif a >= 0 and b > 0:\n    print(a // b)\nelse:\n    print("Revisar")',meta:"Revisar",orientacion:"Cero es válido a la izquierda, pero no a la derecha.",pista:"El cálculo debe tener cuatro espacios de sangría.",
 quiz:['a = 0\nb = 2\nprint(a >= 0 and b > 0)',"¿Se acepta el reparto?",["True","False","ZeroDivisionError"],0,"El total puede ser cero y el divisor es positivo."],
 reflexion:"¿Qué prueba detectaría que usaste > en lugar de >= para las piezas?",claves:["Usa cero piezas y un tamaño positivo.","Debe obtenerse un reparto válido con cero grupos."]
},
{
 titulo:"Decisiones dentro de otra decisión",pregunta:"¿Cómo compruebas las piezas solo cuando alguien elige Calcular?",
 problema:"Una opción desconocida y un reparto imposible necesitan mensajes distintos. Cada problema ocurre en un nivel diferente del programa.",
 teoria:[
 "Una condición anidada es un if dentro del bloque de otra decisión. La primera pregunta determina qué herramienta se abre. Solo cuando eliges la calculadora aparecen las dos lecturas y la pregunta sobre el reparto.",
 "Usa cuatro espacios para las instrucciones de la herramienta y ocho para las que pertenecen además a su validación. Alinea cada else con el if al que debe responder. Sigue el margen hacia arriba si dudas de qué alternativa estás leyendo.",
 "Para probar todas las rutas, cambia una decisión a la vez. Ensaya una opción desconocida, una calculadora con datos válidos y otra con divisor cero. En esta unidad el archivo termina tras cada elección. Repetir el menú será el siguiente paso."
 ],
 partes:[['if opcion == "2":',"Comprueba primero la herramienta."],["    if b > 0:","La segunda decisión depende de la primera."],["        print(8 // b)","Se requieren las dos condiciones para llegar aquí."]],
 entrada:["2","0"],ejemplo:'opcion = input()\nif opcion == "2":\n    b = int(input())\n    if b > 0:\n        print(8 // b)\n    else:\n        print("Tamaño inválido")\nelse:\n    print("Otra opción")',salida:"Tamaño inválido",
 pasos:[["1 y 2","El texto 2 abre la herramienta."],["3 y 4","Se recibe cero y la segunda condición falla."],["6 y 7","Se elige el else interior, sin dividir."],["8 y 9","El else exterior se omite porque la opción era correcta."]],
 cambios:[["Camino válido",'if True:\n    if 4 > 0:\n        print(8 // 4)',"2","Se cumplen las dos condiciones."],["La segunda lectura se omite",'opcion = input()\nif opcion == "2":\n    print(input())\nelse:\n    print("Otra opción")',"Otra opción","Solo se proporciona una línea porque nunca se entra a Calcular.",["5"]]],
 error:['if True:\n    if True:\n    print("Dentro")',"IndentationError. La segunda condición necesita su propio bloque.","Coloca ocho espacios antes de print."],
 puente:"La misión reúne una cadena de cinco opciones con una decisión adicional dentro de la calculadora. Saludar y salir deben funcionar sin pedir números.",
 lab:'Lee opcion con input(). Solo para "2", lee b con int(input()). Si b > 0 imprime 8 // b y si no imprime Revisar. Para otras opciones imprime Otra.',datos:["2","0"],sol:'opcion = input()\nif opcion == "2":\n    b = int(input())\n    if b > 0:\n        print(8 // b)\n    else:\n        print("Revisar")\nelse:\n    print("Otra")',meta:"Revisar",orientacion:"Dibuja dos niveles de decisión.",pista:"El else de Revisar se alinea con el segundo if. El de Otra vuelve al margen.",
 quiz:['opcion = "5"\nif opcion == "2":\n    n = input()\nprint("Fin")',"¿Cuántas respuestas necesita este archivo?",["Una","Dos","Ninguna"],2,"La opción ya está asignada y la única lectura se omite."],
 reflexion:"¿Por qué un tamaño inválido no debe mostrar Opción inválida?",claves:["La elección de la herramienta ya fue válida.","El problema está en los datos de la rama interior."]
}
];
