// Cada ejemplo y sus variaciones se ejecutan en Python en las pruebas de integración.
export const lecciones = [
{
  titulo:"El tipo de un valor", pregunta:"Si ves 56 en la terminal, ¿cómo sabes si es texto?",
  problema:"Sofia recibe dos configuraciones que muestran 56. Solo una funciona al repetir el signo del marco. La terminal oculta una diferencia importante.",
  teoria:[
    "Un valor tiene un tipo que determina qué operaciones admite. Una cadena (str) representa texto. Un entero (int) representa una cantidad sin parte decimal. Las comillas de \"56\" le indican a Python que prepare texto, aunque todos sus caracteres sean dígitos.",
    "print muestra una representación legible de cada valor. Para investigar lo que recibiste, usa type(valor). Lee el nombre entre comillas en la salida, por ejemplo str. La palabra class es parte de la forma en que Python muestra el tipo.",
    "Python tiene tipado dinámico. Un nombre puede señalar primero una cadena y luego un entero. La segunda asignación cambia qué valor lees con ese nombre. El texto original sigue siendo texto si otro nombre lo conserva."
  ],
  partes:[["print(","Muestra el resultado de la consulta."],["type(","Consulta el tipo actual."],["dato","Lee el último valor asignado a este nombre."],["))","Termina primero la consulta y después la impresión."]],
  ejemplo:'dato = "56"\nprint(dato, type(dato))\ndato = 56\nprint(dato, type(dato))',
  salida:"56 <class 'str'>\n56 <class 'int'>",
  pasos:[["1","Las comillas crean una cadena de dos caracteres."],["2","El valor se ve como 56 y type revela str."],["3","El mismo nombre recibe el entero 56."],["4","El aspecto del 56 sigue igual. El tipo ahora es int."]],
  cambios:[["Mismo aspecto",'print("7", 7)',"7 7","print no reproduce las comillas del código."],["Guarda la referencia anterior",'dato = "7"\ncopia = dato\ndato = 7\nprint(type(copia))',"<class 'str'>","copia sigue apuntando al texto."]],
  error:['print(type(ancho))',"NameError si ancho aún no existe.","Asigna un valor antes de consultar su tipo."],
  puente:"Antes de tocar el marco, consulta type(ancho). Si recibes str ya sabes por qué conviene revisar el origen de los datos.",
  lab:'Guarda "08" en dato e imprime su tipo usando type.', sol:'dato = "08"\nprint(type(dato))',meta:"<class 'str'>",orientacion:"El cero inicial forma parte del texto.",pista:"Anida type(dato) dentro de print.",
  quiz:['dato = "4"\ndato = 4\nprint(type(dato))',"¿Qué tipo se muestra?",["str","int","Los dos"],1,"Se consulta el valor de la última asignación."],
  reflexion:"¿Por qué ver 56 en pantalla no basta para decidir si puedes sumarle 1?",claves:["print muestra igual el texto y el entero.","type permite distinguirlos."]
},
{
  titulo:"Texto o cantidad",pregunta:"¿Por qué 2 + 3 puede terminar en 23?",
  problema:"La etiqueta de versión 2.10 debe conservar su cero. En cambio, un límite de 05 operaciones debe servir para contar.",
  teoria:[
    "Elige el tipo por el uso del dato. Un código postal, una versión y un identificador pueden contener dígitos sin representar cantidades. Una cadena conserva los caracteres en su orden original.",
    "Con dos cadenas, + concatena los caracteres. Con dos enteros, suma las cantidades. Al multiplicar una cadena por un entero, Python la repite. Comprueba los dos lados del símbolo antes de predecir el resultado.",
    "Si una operación recibe tipos incompatibles aparece TypeError. Python no puede saber si al escribir \"2\" + 3 querías obtener 23 o 5. En cambio, print acepta varios argumentos y muestra cada uno por separado."
  ],
  partes:[['"2"',"Una cadena de un carácter."],[" + ","Con dos cadenas significa concatenar."],['"3"',"El segundo carácter queda a la derecha del primero."]],
  ejemplo:'print("2" + "3")\nprint(2 + 3)\nprint("2" * 3)',salida:"23\n5\n222",
  pasos:[["1","Une los caracteres 2 y 3."],["2","Suma dos cantidades enteras."],["3","Repite tres veces el carácter 2."]],
  cambios:[["Etiqueta con ceros",'print("v" + "2.10")',"v2.10","La versión conserva el último cero."],["Dos argumentos",'print("Límite", 5)',"Límite 5","La coma separa los argumentos. print añade un espacio."]],
  error:['print("=" * "5")',"TypeError. La cantidad de repeticiones es texto.","Usa el entero 5 para indicar cuántas copias quieres."],
  puente:"Conserva version como cadena aunque tenga un punto. Las versiones 2.1 y 2.10 pueden identificar entregas distintas.",
  lab:'Guarda "007" en codigo y concatena el prefijo "ID-" usando +.',sol:'codigo = "007"\nprint("ID-" + codigo)',meta:"ID-007",orientacion:"Decide si el dato es una cantidad o un identificador.",pista:"Mantén los ceros dentro de las comillas.",
  quiz:['print("3" * 2)',"¿Qué aparece?",["6","33","32"],1,"Se repite el texto dos veces."],
  reflexion:"¿Qué perderías al tratar el identificador 007 como una cantidad?",claves:["Los ceros iniciales.","En un identificador cada carácter puede importar."]
},
{
  titulo:"De texto a entero",pregunta:"¿Cómo dibujas una barra si el ancho llega como \"056\"?",
  problema:"El equipo entrega todos los ajustes escritos entre comillas. La repetición y el centrado necesitan una cantidad entera.",
  teoria:[
    "int recibe un valor y, cuando es posible, devuelve un entero. Con la cadena \"056\" interpreta los dígitos en base diez. El resultado es 56 porque el cero de la izquierda no cambia la cantidad.",
    "Una conversión produce un valor que debes guardar o utilizar. Llamar a int(ancho_texto) en una línea aislada deja ancho_texto igual. Conserva dos nombres para poder comparar el original con el resultado.",
    "Haz la conversión antes de construir los valores derivados. Una sola variable ancho puede alimentar la barra, el separador y el centrado. Así evitas repetir la conversión en cada print."
  ],
  partes:[["ancho","Nombre para la cantidad."],[" = ","Guarda el resultado de la derecha."],["int(","Interpreta una cantidad entera."],["ancho_texto","Lee los caracteres originales."],[")","Entrega el entero."]],
  ejemplo:'ancho_texto = "006"\nancho = int(ancho_texto)\nprint(ancho_texto, ancho)\nprint("=" * ancho)',salida:"006 6\n======",
  pasos:[["1","Guarda tres caracteres."],["2","Interpreta esos dígitos como seis."],["3","Se ven ambos valores porque se guardaron por separado."],["4","La repetición recibe el entero."]],
  cambios:[["Espacios exteriores",'print(int(" 12 "))',"12","int permite espacios alrededor del número."],["Centra un título",'n = int("06")\nprint("OK".center(n, "."))',"..OK..","center usa seis columnas."]],
  error:['dato = "6"\nint(dato)\nprint("-" * dato)',"TypeError. La conversión no se guardó.","Usa n = int(dato) y repite el guion con n."],
  puente:"En la configuración de Sofia sustituye el valor fijo del ancho por una conversión. Las fórmulas existentes pueden seguir leyendo ancho.",
  lab:'Define texto como "04". Convierte texto a un entero llamado n y repite + con n.',sol:'texto = "04"\nn = int(texto)\nprint("+" * n)',meta:"++++",orientacion:"Usa un nombre para cada tipo.",pista:"Escribe n = int(texto) antes de multiplicar.",
  quiz:['a = "09"\nb = int(a)\nprint(a, b + 1)',"¿Qué se imprime?",["9 10","09 91","09 10"],2,"a conserva los caracteres y b permite sumar."],
  reflexion:"¿Qué ventaja tiene guardar también la cadena original?",claves:["Puedes comparar lo que llegó con la cantidad obtenida.","Puedes mostrar el formato original al investigar un problema."]
},
{
  titulo:"Medidas con decimales",pregunta:"¿Qué ocurre con una pausa de 0.75 segundos?",
  problema:"El tiempo entre operaciones puede ser menor que un segundo. Guardarlo como entero haría desaparecer esa fracción.",
  teoria:[
    "Un float representa un número de punto flotante. Es útil para medidas con fracciones como 0.75 segundos. Para escribir un valor decimal en código Python usa un punto. En float(\"1.50\") el texto también debe usar punto.",
    "La cantidad y su presentación son distintas. El valor de 1.50 puede mostrarse como 1.5. Muchos decimales se almacenan de forma aproximada, así que una medición y una etiqueta de versión requieren tratamientos distintos.",
    "int aplicado a un float descarta la parte fraccionaria hacia cero. No redondea. Además, int(\"1.5\") falla porque recibe caracteres con punto en vez de un número ya convertido."
  ],
  partes:[["pausa","Guarda una medida en segundos."],[" = float(","Convierte texto decimal a un número."],['"0.75"',"El punto separa la parte entera de la fracción."],[")","El resultado admite cálculos."]],
  ejemplo:'texto = "1.50"\npausa = float(texto)\nprint(texto, pausa)\nprint(pausa + 0.5)',salida:"1.50 1.5\n2.0",
  pasos:[["1","La cadena conserva el cero."],["2","float devuelve la medida 1.5."],["3","Compara el formato inicial y la representación numérica."],["4","Dos medidas se suman en segundos."]],
  cambios:[["Fracción pequeña",'print(float("0.25") * 2)',"0.5","Dos cuartos forman medio segundo."],["Conversión que pierde información","print(int(1.9), int(-1.9))","1 -1","Se descarta la fracción hacia cero en ambos casos."]],
  error:['print(float("0,75"))',"ValueError. La coma no es válida en este texto decimal.","Escribe 0.75 dentro de las comillas."],
  puente:"La pausa será un ajuste visible. Mostrarla en la ficha permite revisar su valor sin hacer que el programa espere.",
  lab:'Convierte "0.75" con float, guarda el resultado en pausa y muestra el doble.',sol:'pausa = float("0.75")\nprint(pausa * 2)',meta:"1.5",orientacion:"Empieza por decidir qué valor admite fracciones.",pista:"Multiplica pausa por 2 después de convertir.",
  quiz:['print(float("2.10"))',"¿Qué se muestra?",["2.10","2.1","210"],1,"El cero final no distingue cantidades."],
  reflexion:"¿Por qué sería un problema usar int sobre una pausa de 0.75?",claves:["El resultado sería 0.","Se perdería la fracción de segundo."]
},
{
  titulo:"Construir mensajes con str",pregunta:"¿Cómo guardas «5 operaciones» para usarlo más tarde?",
  problema:"Puedes mostrar una etiqueta y un número con print, pero para guardar un mensaje completo necesitas construir una cadena.",
  teoria:[
    "str(valor) devuelve una representación de texto. Con str(5) obtienes el carácter 5 que puedes unir a otras cadenas con +. La cantidad original queda disponible para seguir contando.",
    "Distingue dos acciones. print(\"Límite\", 5) muestra dos argumentos con un espacio. La expresión \"Límite \" + str(5) crea un único texto que puedes guardar, centrar o imprimir varias veces. En la concatenación tú decides dónde van los espacios.",
    "Convertir de vuelta a texto no recupera el formato de origen. Tras convertir \"005\" en 5, str recibe el entero y produce \"5\". Guarda el original si necesitas conservar su aspecto."
  ],
  partes:[["str(","Genera texto a partir de un valor."],["limite","Lee la cantidad sin modificarla."],[") + ","Une el resultado con otra cadena."],['" operaciones"',"El espacio inicial separa el número de la unidad."]],
  ejemplo:'limite = 5\nmensaje = str(limite) + " operaciones"\nprint(mensaje)\nprint(limite + 1)',salida:"5 operaciones\n6",
  pasos:[["1","limite apunta al entero 5."],["2","str produce texto y + añade la unidad."],["3","Se muestra el mensaje guardado."],["4","La variable original todavía permite sumar."]],
  cambios:[["Conversión de ida y vuelta",'print(str(int("005")))',"5","El entero intermedio ya perdió los ceros."],["Orden de las operaciones",'print(str(2 + 3), str(2) + str(3))',"5 23","A la izquierda se suma primero. A la derecha se unen dos textos."]],
  error:['print("Pausa " + 0.5)',"TypeError. + recibe una cadena y un float.","Convierte la medida con str(0.5) antes de concatenar."],
  puente:"Crea un resumen reutilizable con el límite de operaciones y la pausa. Ambas cantidades conservarán su tipo numérico.",
  lab:'Asigna 12 al entero n. Guarda en etiqueta el texto "Cupo " unido a str(n) y muestra etiqueta.',sol:'n = 12\netiqueta = "Cupo " + str(n)\nprint(etiqueta)',meta:"Cupo 12",orientacion:"Conserva el espacio al final de Cupo.",pista:"Usa + entre dos textos.",
  quiz:['n = 4\ns = str(n)\nprint(s + "1", n + 1)',"¿Qué aparece?",["5 5","41 5","41 41"],1,"s es texto y n sigue siendo entero."],
  reflexion:"¿Cuándo preferirías guardar el mensaje en una variable?",claves:["Cuando quieras reutilizarlo o centrarlo.","Puedes conservar las cantidades originales para cálculos."]
},
{
  titulo:"Estados con bool",pregunta:"¿Por qué bool(\"False\") da True?",
  problema:"Una etiqueta de estado parece decir que el sistema está apagado. Al convertirla a bool el resultado indica lo contrario.",
  teoria:[
    "Un valor booleano representa dos posibilidades, True y False. Se escriben con la primera letra mayúscula y sin comillas. Puedes guardar en en_marcha si la terminal ya completó su arranque.",
    "bool(valor) consulta el valor lógico según las reglas del tipo. En números, cero es falso y cualquier cantidad distinta de cero es verdadera. En cadenas, la cadena vacía es falsa y cualquier cadena con caracteres es verdadera, incluso un espacio.",
    "El texto \"False\" tiene cinco caracteres. bool comprueba si está vacío y no interpreta su significado. Para representar el estado en este proyecto asigna directamente False al inicio y True cuando se complete la carga."
  ],
  partes:[["bool(","Consulta el valor lógico."],['"False"',"Hay cinco caracteres dentro de las comillas."],[")","Al ser texto no vacío devuelve True."]],
  ejemplo:'en_marcha = False\nprint(en_marcha)\nen_marcha = True\nprint(en_marcha, bool("False"))',salida:"False\nTrue True",
  pasos:[["1","Se guarda el booleano falso."],["2","La terminal muestra el estado inicial."],["3","El mismo nombre pasa a señalar True."],["4","El texto no vacío también produce True por una razón diferente."]],
  cambios:[["Cero como número o texto",'print(bool(0), bool("0"))',"False True","La cadena contiene un carácter."],["Espacio y cadena vacía",'print(bool(" "), bool(""))',"True False","El espacio cuenta como carácter."]],
  error:['en_marcha = false',"NameError. Python busca un nombre llamado false.","Escribe False con mayúscula inicial y sin comillas."],
  puente:"El estado legible Operativo describe la fase. El indicador en_marcha permite representar si el sistema está listo con un valor lógico.",
  lab:'Guarda "0" en dato. Muestra bool(dato) y después bool(int(dato)) en el mismo print.',sol:'dato = "0"\nprint(bool(dato), bool(int(dato)))',meta:"True False",orientacion:"Compara la cadena y la cantidad.",pista:"La segunda consulta convierte primero a entero.",
  quiz:['print(bool(""), bool(-1))',"¿Qué pareja aparece?",["False False","True False","False True"],2,"Una cadena vacía es falsa y un entero negativo distinto de cero es verdadero."],
  reflexion:"¿Por qué evitarías bool sobre la etiqueta apagado?",claves:["Es texto no vacío, así que obtendrías True.","Asigna False cuando conoces el estado inicial."]
},
{
  titulo:"Datos pendientes y comprobación",pregunta:"¿Cómo representas que todavía nadie ejecutó un comando?",
  problema:"El arranque terminó, pero el historial está sin estrenar. Escribir cero sugeriría una cantidad y una cadena vacía seguiría siendo texto.",
  teoria:[
    "None es un valor especial que puedes usar para indicar ausencia. Su tipo se llama NoneType. Una variable con None ya está definida y puede consultarse. Un nombre que nunca se asignó provoca NameError.",
    "type devuelve el tipo concreto. isinstance(valor, tipo) responde True o False según si el valor pertenece a ese tipo o a uno derivado. Escribe str o int sin comillas como segundo argumento. La consulta deja el dato intacto.",
    "False, 0, una cadena vacía y None producen False al consultar bool. Eso no los hace equivalentes. Si quieres saber específicamente si falta un valor, la expresión dato is None comprueba esa ausencia.",
    "Puedes encontrar una anotación como limite: int = 5. La parte : int documenta el tipo esperado. Python no convierte el valor ni lo comprueba automáticamente por esa anotación."
  ],
  partes:[["isinstance(","Pregunta por un tipo."],["ultimo, ","Lee el valor actual."],["str","Indica el tipo de texto."],[")","Devuelve una respuesta booleana."]],
  ejemplo:'ultimo = None\nprint(type(ultimo))\nprint(isinstance(ultimo, str))\nultimo = "ayuda"\nprint(isinstance(ultimo, str))',salida:"<class 'NoneType'>\nFalse\nTrue",
  pasos:[["1","El nombre existe y representa ausencia."],["2","El tipo concreto es NoneType."],["3","None no pertenece a str."],["4 y 5","Tras registrar un comando, la consulta sí encuentra texto."]],
  cambios:[["Ausencia o cadena vacía",'print(None is None)\ndato = ""\nprint(dato is None)',"True\nFalse","Una cadena sin caracteres sigue siendo una cadena."],["Anotación sin conversión",'n: int = "5"\nprint(isinstance(n, int))',"False","La anotación describe una intención. El valor sigue siendo texto."]],
  error:['print(isinstance(5, "int"))',"TypeError. El segundo argumento es una cadena.","Pasa el tipo int sin comillas."],
  puente:"Usa None para el último comando y comprueba con isinstance si ya hay texto registrado. No hace falta pedir datos al usuario.",
  lab:"Asigna None a ultimo. Muestra su tipo y en la línea siguiente consulta con isinstance si es str.",sol:"ultimo = None\nprint(type(ultimo))\nprint(isinstance(ultimo, str))",meta:"<class 'NoneType'>\nFalse",orientacion:"La palabra None va sin comillas.",pista:"En la segunda línea de salida imprime isinstance(ultimo, str).",
  quiz:['dato = "None"\nprint(isinstance(dato, str))',"¿Qué se imprime?",["True","False","None"],0,"Las comillas convierten la palabra en una cadena literal."],
  reflexion:"¿Por qué el texto None puede causar confusión en un historial?",claves:["Se ve igual al imprimir, pero es un comando de texto.","isinstance distingue el texto del valor ausente."]
},
{
  titulo:"Convertir y validar",pregunta:"¿Un ancho que se puede convertir siempre sirve para el marco?",
  problema:"El equipo envía tres anchos, 064, ancho y -3. Uno funciona, otro detiene el programa y el tercero produce una barra vacía.",
  teoria:[
    "Convertir es obtener una representación de otro tipo. Validar es comprobar si el valor cumple las reglas de la aplicación. int acepta un signo negativo, aunque una terminal de ancho negativo carezca de sentido.",
    "ValueError indica aquí que una cadena tiene un contenido que la conversión no sabe interpretar. TypeError aparece si el tipo de argumento es incompatible, como al pasar None a int. Lee la última línea del error y localiza en tu archivo la operación que falló.",
    "Cuando falla una conversión sin manejar el error, el programa se detiene en esa línea. Para investigar, muestra el valor y su tipo antes de convertir. Usa una prueba por vez. Compara después la longitud de la barra con la que esperabas.",
    "En esta unidad revisarás los valores manualmente. Una barra de cero caracteres y un título que no cabe son señales de una configuración inadecuada aunque Python termine sin errores."
  ],
  partes:[["int(","Solicita un entero."],['"-3"',"El signo menos es válido."],[")","Devuelve -3. La aplicación todavía debe decidir si sirve."]],
  ejemplo:'ancho = int("-3")\nbarra = "=" * ancho\nprint(ancho)\nprint(len(barra))',salida:"-3\n0",
  pasos:[["1","Python puede convertir los dos caracteres."],["2","Una repetición negativa da una cadena vacía."],["3","El ancho convertido vale -3."],["4","La barra tiene cero caracteres. El marco no cumple su propósito."]],
  cambios:[["Ancho útil",'print(len("=" * int("064")))',"64","La conversión produce el número de columnas esperado."],["Una cantidad demasiado pequeña",'print("ORIGAMI".center(3, "."))',"ORIGAMI","center conserva el título si ya supera el ancho indicado."]],
  error:['ancho = int("ancho")\nprint(ancho)',"ValueError. Los caracteres no representan un entero.","Revisa el origen y usa dígitos. El print posterior no llega a ejecutarse."],
  puente:"Antes de entregar el perfil nuevo, provoca un fallo con la palabra ancho y prueba después un ancho negativo. Repara el dato y verifica el marco completo.",
  lab:'Convierte "-2" con int y guarda el entero en ancho. Crea barra repitiendo = con ancho. Muestra ancho y len(barra) juntos.',sol:'ancho = int("-2")\nbarra = "=" * ancho\nprint(ancho, len(barra))',meta:"-2 0",orientacion:"Una cantidad negativa puede convertirse.",pista:"Mide la cadena resultante con len.",
  quiz:['n = int("3.0")\nprint(n)',"¿Qué sucede?",["Imprime 3","ValueError","Imprime 3.0"],1,"El punto hace que la cadena no tenga formato de entero."],
  reflexion:"¿Qué comprobarías después de convertir un ancho?",claves:["Que sea positivo y el título quepa.","Que ambas barras, el separador y el centrado usen esa medida."]
}
];
