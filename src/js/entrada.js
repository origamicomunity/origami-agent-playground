// Los ejemplos muestran la salida de Python. Las respuestas se presentan por separado.
export const lecciones = [
{
  titulo:"La terminal espera",pregunta:"¿Por qué el programa parece detenerse al llegar a input()?",
  problema:"Hasta ahora la terminal mostraba toda la pantalla de una vez. Hoy aparece una línea, el cursor se queda quieto y falta el mensaje final.",
  teoria:[
    "La entrada es la información que recibe el programa mientras se ejecuta. Python lee normalmente desde la entrada estándar, llamada stdin. En una terminal interactiva suele venir del teclado. Un comprobador también puede entregarle líneas preparadas.",
    "Cuando Python encuentra input(), espera una línea. Escribe tu respuesta en la terminal donde ejecutaste el archivo y pulsa Enter. En una lectura normal, input devuelve el texto sin el salto de línea final y el programa sigue con la siguiente instrucción.",
    "Mientras escribes, la terminal suele mostrar las teclas que pulsas. Ese eco explica por qué ves tu respuesta incluso si nunca la imprimes. En los ejemplos separamos lo que escribes de lo que emite el programa."
  ],
  partes:[["input","Función que lee una línea."],["(","Inicia la llamada."],[")","Aquí no se proporciona un mensaje. Python espera igualmente."]],
  entrada:["listo"],ejemplo:'print("Antes")\ninput()\nprint("Después")',salida:"Antes\nDespués",
  pasos:[["1","Aparece Antes."],["2","Python espera. Escribe listo y pulsa Enter. En este ejemplo se descarta la respuesta."],["3","Solo ahora aparece Después."]],
  cambios:[["Una pausa breve",'input()\nprint("Adelante")',"Adelante","Enter envía una línea vacía y termina la espera.",[""]],["Dos pausas",'input()\ninput()\nprint("Fin")',"Fin","Cada llamada consume una línea, en orden.",["uno","dos"]]],
  error:['Input()',"NameError. Python distingue mayúsculas y minúsculas.","Escribe input con i minúscula."],
  puente:"Tu aplicación dejará de asumir quién está delante. Primero esperará una respuesta y luego mostrará la sesión.",
  lab:"Imprime Inicio, lee una línea con input() sin mensaje e imprime Fin. Pulsa Enter cuando la terminal espere.",datos:[""],sol:'print("Inicio")\ninput()\nprint("Fin")',meta:"Inicio\nFin",orientacion:"Observa qué línea se ejecuta antes de la pausa.",pista:"La llamada input() va entre los dos print.",
  quiz:['print("A")\ninput()\nprint("B")',"¿Qué aparece antes de pulsar Enter?",["A","B","A y B"],0,"La segunda impresión espera a que termine la lectura."],
  reflexion:"¿Cómo distinguirías una espera normal de un error?",claves:["Una lectura pendiente acepta una respuesta en la terminal.","Un error sin manejar muestra un diagnóstico y detiene el programa."]
},
{
  titulo:"Preguntar con un mensaje",pregunta:"¿Cómo sabe la persona qué tiene que escribir?",
  problema:"Una pantalla con un cursor vacío puede parecer un fallo. Una pregunta breve permite responder sin tener que leer el código.",
  teoria:[
    "Puedes pasar a input una cadena que indica qué dato esperas. Ese mensaje se llama prompt. Se muestra antes de leer la respuesta. Terminarlo con un espacio separa la pregunta de lo que la persona teclea.",
    "print suele terminar con un salto de línea. El mensaje de input deja el cursor a continuación. Al pulsar Enter en la terminal se ve un cambio de línea. Si los datos llegan desde un archivo o una prueba automática, ese eco del teclado no aparece.",
    "El texto de la pregunta y la respuesta tienen funciones distintas. Si en input(\"Ciudad: \") escribes Lima, la llamada entrega solo los cuatro caracteres de Lima. Evita volver a escribir la etiqueta."
  ],
  partes:[["input(","Muestra el mensaje y espera."],['"Ciudad: "',"La cadena contiene la etiqueta, los dos puntos y un espacio."],[")","La respuesta llega cuando pulsas Enter."]],
  entrada:["Lima"],ejemplo:'ciudad = input("Ciudad: ")\nprint(ciudad)',salida:"Ciudad: Lima",
  pasos:[["1a","Python emite Ciudad: seguido de un espacio."],["1b","Escribes Lima. El nombre ciudad recibe Lima."],["2","print emite el valor guardado. En una terminal con eco también verías lo que tecleaste."]],
  cambios:[["Pregunta en otra línea",'print("Ciudad")\nciudad = input()\nprint(ciudad)',"Ciudad\nQuito","El primer print termina la línea antes de esperar.",["Quito"]],["Dos mensajes seguidos",'input("A: ")\ninput("B: ")\nprint("Fin")',"A: B: Fin","Sin el eco de las respuestas, los mensajes aparecen juntos.",["uno","dos"]]],
  error:['input("Nombre: ", "Edad: ")',"TypeError. input recibe como máximo un argumento posicional.","Haz una llamada por pregunta."],
  puente:"Usa mensajes constantes en la terminal. El comprobador reconocerá Nombre: seguido de un espacio y utilizará su propia respuesta.",
  lab:'Pide una ciudad con el mensaje "Ciudad: ". Guarda la respuesta en ciudad y muéstrala con print(ciudad).',datos:["Lima"],sol:'ciudad = input("Ciudad: ")\nprint(ciudad)',meta:"Ciudad: Lima",orientacion:"El espacio final va dentro de las comillas.",pista:'Usa ciudad = input("Ciudad: ").',
  quiz:['lugar = input("Lugar: ")',"Si escribes Mar, ¿qué guarda lugar?",["Lugar: Mar","Mar","None"],1,"La pregunta se muestra pero queda fuera del valor recibido."],
  reflexion:"¿Qué información debería dar una buena pregunta de terminal?",claves:["Indica el dato que se pide.","Si hay restricciones, aclara el formato o el rango."]
},
{
  titulo:"Guardar y reutilizar",pregunta:"¿Cómo haces que la ficha y el saludo recuerden el mismo nombre?",
  problema:"Pedir el nombre dos veces permite que la ficha diga Ana y la bienvenida diga Luis. Una sola lectura debe alimentar ambas partes.",
  teoria:[
    "Al ejecutar usuario = input(), Python completa primero la lectura de la derecha y después asigna la cadena al nombre usuario. Leer esa variable más adelante no vuelve a abrir el teclado.",
    "input devuelve la respuesta. print muestra sus argumentos y devuelve None. Si guardas el resultado de print(input()), verás tu respuesta pero habrás guardado None.",
    "Una cadena derivada conserva el valor que tenía al construirla. Prepara saludo después de leer usuario. Si reasignas usuario más tarde a un texto fijo, perderás el dato para las lecturas posteriores."
  ],
  partes:[["usuario","Nombre que podrás usar varias veces."],[" = ","Guarda el resultado cuando termina la lectura."],["input()","Lee una sola línea."]],
  entrada:["Ana Sol"],ejemplo:'usuario = input()\nsaludo = "Hola, " + usuario\nprint(usuario)\nprint(saludo)',salida:"Ana Sol\nHola, Ana Sol",
  pasos:[["1","Una línea incluye el espacio entre Ana y Sol."],["2","La concatenación crea el saludo."],["3 y 4","Dos impresiones usan la misma respuesta."]],
  cambios:[["Guardar lo que devuelve print","dato = print(input())\nprint(dato)","Sol\nNone","La impresión interior muestra Sol y devuelve None.",["Sol"]],["Sobrescribir la respuesta",'dato = input()\ndato = "Fijo"\nprint(dato)',"Fijo","La segunda asignación sustituye la referencia anterior.",["Ana"]]],
  error:["print(usuario)\nusuario = input()","NameError. Todavía no se ha leído el nombre.","Mueve la lectura antes del primer uso."],
  puente:"Sustituye la asignación fija de Sofia en el mismo lugar donde ya preparabas los datos. La ficha y el saludo podrán seguir usando usuario.",
  lab:'Lee una sola línea sin mensaje en nombre. Muestra nombre y luego "Hola, " unido a nombre en otra línea.',datos:["Leo"],sol:'nombre = input()\nprint(nombre)\nprint("Hola, " + nombre)',meta:"Leo\nHola, Leo",orientacion:"Hay dos impresiones y una sola pregunta.",pista:"Usa el mismo nombre de variable en las dos líneas.",
  quiz:['n = input()\nprint(n, n)',"Si respondes Luz, ¿qué imprime el programa?",["Luz","Luz Luz","Pide dos respuestas"],1,"Leer dos veces la variable no repite la llamada."],
  reflexion:"¿Qué pasaría si conservaras usuario = \"Sofia\" debajo de la lectura?",claves:["La asignación reemplazaría la respuesta.","Los mensajes construidos después utilizarían Sofia."]
},
{
  titulo:"Lo que recibe Python",pregunta:"Si escribes 007, ¿por qué se conservan los ceros?",
  problema:"Para la persona, 007 puede ser un código o una cantidad. La terminal entrega los mismos caracteres en ambos casos.",
  teoria:[
    "Cuando input termina correctamente devuelve una cadena, incluso si tecleaste solo dígitos. Python espera que el programa decida qué significado darles. Puedes consultar el tipo con type.",
    "Escribe las respuestas directamente, sin las comillas que usabas en el archivo para definir una cadena. En la terminal las comillas que teclees también forman parte del valor. Los espacios iniciales y finales se conservan.",
    "Enter sin caracteres envía una cadena vacía de longitud cero. Una línea con un espacio tiene longitud uno. La ausencia de una línea disponible es otro caso, que veremos al diagnosticar EOFError."
  ],
  partes:[["len(","Cuenta los caracteres recibidos."],["codigo","Cadena que puede incluir espacios o ceros iniciales."],[")","El salto de línea de Enter ya fue retirado."]],
  entrada:["007"],ejemplo:'codigo = input()\nprint(type(codigo))\nprint(codigo, len(codigo))',salida:"<class 'str'>\n007 3",
  pasos:[["1","Se reciben los caracteres 0, 0 y 7."],["2","type identifica una cadena."],["3","La longitud es tres y se mantienen los dos ceros."]],
  cambios:[["Enter sin texto","print(len(input()))","0","Se recibió una línea vacía.",[""]],["Un espacio a cada lado",'dato = input()\nprint("[" + dato + "]", len(dato))',"[ A ] 3","Los corchetes permiten ver los límites de la respuesta.",[" A "]]],
  error:["n = input()\nprint(n + 1)","TypeError. Aunque escribas 7, n contiene texto.","Decide si quieres concatenar texto o sumar enteros.",["7"]],
  puente:"El nombre puede contener espacios. Mantén sus caracteres y convierte únicamente las dos cantidades de la calculadora.",
  lab:"Lee codigo sin mensaje y muestra codigo y len(codigo) en un solo print.",datos:["0042"],sol:"codigo = input()\nprint(codigo, len(codigo))",meta:"0042 4",orientacion:"Los ceros iniciales importan.",pista:"Usa len sobre la cadena sin convertirla.",
  quiz:["print(len(input()))","Si escribes dos espacios y pulsas Enter, ¿qué aparece?",["0","2","3"],1,"Los espacios se conservan. El salto final se elimina."],
  reflexion:"¿Por qué conviene dejar un código de alumno como texto?",claves:["Los ceros iniciales pueden formar parte del identificador.","No hace falta hacer cuentas con ese código."]
},
{
  titulo:"Leer y convertir enteros",pregunta:"¿Por qué sumar tus respuestas puede producir 125 en lugar de 17?",
  problema:"Escribes 12 y 5. La calculadora une los dígitos porque las respuestas todavía son cadenas.",
  teoria:[
    "Separa las acciones. input recibe texto. int interpreta ese texto como un entero cuando su contenido lo permite. Si necesitas inspeccionar el original, usa dos variables, una para cada paso.",
    "También puedes anidar int(input()). Empieza a leer desde la llamada interior. Python espera una respuesta, se la pasa a int y guarda el resultado exterior. Con 012, la cadena tiene tres caracteres y el entero vale doce.",
    "Una expresión con dos cadenas y + concatena. Con dos enteros suma. Convierte ambos operandos antes de calcular. Convertir el resultado de la concatenación ya sería demasiado tarde."
  ],
  partes:[["n = ","Guarda el resultado exterior."],["int(","Interpreta el texto como entero."],["input()","Se ejecuta primero y espera una línea."],[")","Termina la conversión."]],
  entrada:["12","5"],ejemplo:"a = input()\nb = input()\nprint(a + b)\nprint(int(a) + int(b))",salida:"125\n17",
  pasos:[["1 y 2","Se leen dos cadenas independientes."],["3","La concatenación une 12 con 5."],["4","Cada cadena se convierte antes de sumar los enteros."]],
  cambios:[["Convierte al leer","n = int(input())\nprint(n + 1)","13","Primero se recibe 012 y luego se interpreta como doce.",["012"]],["Convierte demasiado tarde","a = input()\nb = input()\nprint(int(a + b))","125","La cadena ya contenía los tres dígitos unidos.",["12","5"]]],
  error:["print(int(input()))","ValueError. La cadena 3.5 no representa un entero.","Para contar grupos escribe 3. Para una medida decimal usa float.",["3.5"]],
  puente:"Reemplaza primero y segundo por lecturas convertidas con int. Así el resto, la potencia y el promedio siguen usando los operadores de la unidad 05.",
  lab:"Lee un entero en n con int(input()) y muestra n + 1.",datos:["009"],sol:"n = int(input())\nprint(n + 1)",meta:"10",orientacion:"La lectura entrega una cadena.",pista:"La llamada int envuelve a input().",
  quiz:["print(int(input()) * 2)","Si respondes 6, ¿qué aparece?",["66","12","TypeError"],1,"La conversión sucede antes de multiplicar."],
  reflexion:"¿En qué momento desaparecen los ceros iniciales de 009?",claves:["input conserva los tres caracteres.","int devuelve el entero nueve."]
},
{
  titulo:"Elegir el formato de entrada",pregunta:"¿Qué haces si una respuesta puede incluir una fracción?",
  problema:"Una pausa puede durar 0.75 segundos, mientras que el tamaño de una caja cuenta piezas completas. Las dos respuestas llegan como texto.",
  teoria:[
    "Elige la conversión según el uso. Para una medida fraccionaria puedes usar float(input()). Para contar piezas completas pide un entero. Con una etiqueta como la versión 2.10 conviene conservar los caracteres originales.",
    "Escribe un punto decimal al introducir una medida en estos ejemplos. float acepta 1.50 y devuelve el número 1.5. Si escribes 1,50, los caracteres no siguen el formato que espera float y aparece ValueError.",
    "Convertir un decimal a entero descarta la parte fraccionaria hacia cero. Evita usar esa operación para ocultar que alguien escribió una fracción cuando necesitabas una cantidad entera. Una pregunta precisa reduce las confusiones."
  ],
  partes:[["pausa = ","Nombre para la medida."],["float(","Convierte a número con parte fraccionaria."],["input()","Recibe los caracteres, incluido el punto."],[")","Entrega el número."]],
  entrada:["1.50"],ejemplo:"texto = input()\npausa = float(texto)\nprint(texto, pausa)\nprint(pausa * 2)",salida:"1.50 1.5\n3.0",
  pasos:[["1","El texto conserva el cero final."],["2","La medida numérica vale 1.5."],["3 y 4","Se comparan ambas representaciones y se calcula el doble."]],
  cambios:[["Una cantidad entera como medida","print(float(input()))","4.0","float admite los dígitos sin punto.",["4"]],["Una etiqueta de versión","print(input())","2.10","Mantener el texto conserva el cero final.",["2.10"]]],
  error:["print(float(input()))","ValueError. El texto recibido contiene una coma decimal.","Vuelve a ejecutar y escribe 0.75.",["0,75"]],
  puente:"La sesión anterior ya guarda una pausa decimal. En la calculadora pedirás solo enteros positivos para que grupos y resto sigan representando piezas.",
  lab:"Lee una medida en pausa mediante float(input()). Muestra pausa * 2.",datos:["0.75"],sol:"pausa = float(input())\nprint(pausa * 2)",meta:"1.5",orientacion:"Usa punto para la fracción.",pista:"Convierte antes de multiplicar.",
  quiz:["print(float(input()) + 1)","Si respondes 2.50, ¿qué aparece?",["2.501","3.5","3"],1,"La cantidad 2.5 admite una suma numérica."],
  reflexion:"¿Por qué pedirías un entero para el tamaño de un grupo de piezas?",claves:["El tamaño representa piezas completas.","Descartar una fracción podría cambiar el pedido sin avisar."]
},
{
  titulo:"Una conversación en orden",pregunta:"¿Qué cambia si respondes primero el tamaño del grupo?",
  problema:"El programa calcula 4 entre 17 cuando querías repartir 17 piezas en grupos de 4. Las dos entradas son válidas, pero llegaron en orden inverso.",
  teoria:[
    "Cada llamada a input consume una línea de la entrada estándar. Si hay tres preguntas, prepara tres respuestas en el mismo orden. El intérprete no deduce a qué variable querías responder.",
    "Una línea con dos palabras puede ser un nombre completo. Una línea con dos números separados por un espacio también se recibe como una sola cadena. int no puede interpretar esa cadena como un único entero.",
    "Prueba primero con valores cuyo resultado conoces. Usa una división exacta y luego otra con sobrante. Reiniciar el programa abre una sesión nueva y vuelve a ejecutar las asignaciones desde arriba."
  ],
  partes:[["grupo = ","Guarda el tamaño del grupo."],["int(","Interpreta la cantidad."],["input()","Lee la segunda respuesta después del total."],[")","Termina la conversión."]],
  entrada:["17","4"],ejemplo:"total = int(input())\ngrupo = int(input())\nprint(total // grupo, total % grupo)",salida:"4 1",
  pasos:[["1","Se lee 17 y se guarda como total."],["2","La siguiente respuesta da el tamaño 4."],["3","Cuatro grupos consumen 16 piezas. Sobra una."]],
  cambios:[["Invierte las respuestas","a = int(input())\nb = int(input())\nprint(a // b, a % b)","0 4","Con cuatro piezas no completas un grupo de diecisiete.",["4","17"]],["Dos palabras en una línea","nombre = input()\nprint(nombre)","Ana Sol","El espacio no termina la respuesta.",["Ana Sol"]]],
  error:["print(int(input()))","ValueError. La línea 17 4 contiene dos cantidades.","Introduce cada entero en su propia línea cuando el programa haga las dos preguntas.",["17 4"]],
  puente:"Pregunta por el nombre antes de construir la ficha. Pide los números al llegar a la calculadora. El informe reutiliza esas tres respuestas.",
  lab:"Lee total y grupo, en ese orden, con int(input()). Muestra total // grupo y total % grupo en un print.",datos:["19","4"],sol:"total = int(input())\ngrupo = int(input())\nprint(total // grupo, total % grupo)",meta:"4 3",orientacion:"Pulsa Enter después de cada entero.",pista:"Usa una llamada por variable.",
  quiz:["a = int(input())\nb = int(input())\nprint(a - b)","Si respondes 4 y después 17, ¿qué aparece?",["13","-13","417"],1,"La primera respuesta queda a la izquierda de la resta."],
  reflexion:"¿Cómo detectarías que invertiste las dos preguntas?",claves:["Elige números distintos y prueba una resta o división.","Compara el orden de los valores impresos con el de las respuestas."]
},
{
  titulo:"Diagnosticar una sesión",pregunta:"¿Cómo distingues una respuesta vacía, una lectura de más y una división imposible?",
  problema:"El programa funcionó con un ejemplo, pero otra sesión se detuvo. Para corregirlo necesitas saber si falló la lectura, la conversión o el cálculo.",
  teoria:[
    "Al pulsar Enter en una línea vacía, input devuelve una cadena vacía. En cambio, si una fuente de datos termina sin otra línea disponible, input produce EOFError. Es frecuente en pruebas automáticas cuando el programa hace una pregunta de más.",
    "Si llegó una línea pero int no puede convertirla, aparece ValueError. Si escribiste 0, la conversión tiene éxito. El problema surge después cuando /, // o % intenta usar cero como divisor y produce ZeroDivisionError.",
    "Lee el tipo del error y busca la línea señalada de tu archivo. Repite la prueba cambiando un solo dato. Esta unidad trabaja con entradas válidas en el proyecto. En la siguiente podrás tomar decisiones antes de ejecutar un cálculo."
  ],
  partes:[["int(","Si el texto no representa un entero falla aquí."],["input()","Si faltan respuestas falla aquí."],[")","Si recibiste cero, la conversión sí termina."]],
  entrada:["0"],ejemplo:"dato = input()\nn = int(dato)\nprint(n)\nprint(n != 0)",salida:"0\nFalse",
  pasos:[["1","La entrada trae el carácter 0."],["2","int logra obtener el entero cero."],["3 y 4","El valor se muestra y la comparación indica que no sirve como divisor."]],
  cambios:[["Línea vacía","dato = input()\nprint(len(dato))","0","Sí se recibió una línea. No había caracteres antes de Enter.",[""]],["Probar sin dividir","n = int(input())\nprint(n != 0 and 12 % n == 0)","False","El cortocircuito evita el cálculo peligroso en esta expresión.",["0"]]],
  error:["nombre = input()\notra = input()","EOFError. La prueba entregó una sola línea y la segunda lectura no encontró más datos.","En una terminal interactiva la segunda pregunta esperaría. Revisa cuántas respuestas necesita tu código.",["Luz"]],
  puente:"La misión ejecutará el mismo archivo con tres juegos de respuestas. Las personas cambian y las fórmulas permanecen iguales.",
  lab:"Lee un entero en n con int(input()). En un print muestra n != 0 and 12 % n == 0. Prueba primero con cero.",datos:["0"],sol:"n = int(input())\nprint(n != 0 and 12 % n == 0)",meta:"False",orientacion:"Reutiliza el cortocircuito de la unidad 05.",pista:"La comparación con cero debe ir antes de and.",
  quiz:["n = int(input())\nprint(12 / n)","Si respondes 0, ¿qué operación falla?",["input","int","La división"],2,"0 se lee y se convierte correctamente. La división por cero falla después."],
  reflexion:"¿En qué se diferencia Enter sin texto de quedarse sin líneas en una prueba?",claves:["Una línea vacía produce una cadena vacía.","El fin de la entrada antes de recibir una línea produce EOFError."]
}
];
