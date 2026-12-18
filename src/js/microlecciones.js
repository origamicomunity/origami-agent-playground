export const lecciones = [
  {
    "titulo": "Instrucciones y ejecución",
    "corto": "El orden",
    "pregunta": "¿Quién decide qué aparece primero?",
    "problema": "Abres el centro de comandos y ves el saludo antes del nombre. Los dos mensajes están bien escritos. ¿En qué lugar del archivo buscarías el problema?",
    "teoria": [
      "Un programa es un conjunto de instrucciones. El editor te permite escribirlas y guardarlas en un archivo. El intérprete es el programa que lee ese archivo y ejecuta las instrucciones de Python. La terminal te deja pedirle que lo haga y ver el resultado.",
      "En este ejemplo Python comprueba primero que pueda leer la sintaxis del archivo. Luego ejecuta las instrucciones en orden, de arriba abajo. Cada llamada a `print` escribe un mensaje y, por defecto, pasa a la siguiente línea. Al guardar solo actualizas el archivo. Para ver un cambio, vuelve a ejecutarlo."
    ],
    "partes": [
      [
        "print(",
        "Inicia una instrucción que muestra algo en la terminal."
      ],
      [
        "\"Inicio\"",
        "Este es el mensaje que verá la persona."
      ],
      [
        ")",
        "Completa la llamada. Después Python continúa con la instrucción siguiente."
      ]
    ],
    "ejemplo": "print(\"Inicio\")\n# Aquí irá el menú\nprint(\"Listo\")",
    "salida": "Inicio\nListo",
    "pasos": [
      [
        "Línea 1",
        "Escribe Inicio y avanza una línea."
      ],
      [
        "Línea 2",
        "El signo # fuera de las comillas inicia un comentario. Sirve para dejar una nota en el archivo."
      ],
      [
        "Línea 3",
        "Escribe Listo. Al terminar el archivo, la terminal vuelve a aceptar comandos."
      ]
    ],
    "cambios": [
      [
        "Invierte las dos llamadas.",
        "print(\"Listo\")\nprint(\"Inicio\")",
        "Listo\nInicio",
        "Cambió el orden del programa y con él cambió el orden de los mensajes."
      ],
      [
        "Comenta la primera llamada.",
        "# print(\"Inicio\")\nprint(\"Listo\")",
        "Listo",
        "Python ignora la parte que comienza con # fuera de las comillas."
      ]
    ],
    "error": [
      "python3 main.py",
      "SyntaxError",
      "Escribiste un comando de terminal dentro de un archivo Python. Borra esa línea, guarda y escribe el comando en la terminal."
    ],
    "quiz": [
      "print(\"Uno\")\n# print(\"Dos\")\nprint(\"Tres\")",
      "¿Qué mensaje se muestra en segundo lugar?",
      [
        "Dos",
        "Tres",
        "Solo aparece Uno"
      ],
      1,
      "La línea comentada se omite. Tres es el segundo mensaje visible."
    ],
    "lab": "Ordena las tres llamadas del archivo para mostrar primero el nombre, luego el estado y al final el saludo. Conserva una llamada por mensaje.",
    "pista": "Mueve las líneas completas. Guarda el archivo antes de ejecutarlo.",
    "sol": "print(\"Centro\")\nprint(\"Listo\")\nprint(\"Hola\")",
    "puente": "En main.py el encabezado debe aparecer antes del saludo. Si lo ves después, revisa el orden de las llamadas.",
    "reflexion": "¿Por qué después de editar el archivo podrías seguir viendo el mensaje anterior?",
    "claves": [
      "El cambio puede seguir sin guardarse.",
      "Hay que ejecutar de nuevo el archivo correcto."
    ],
    "meta": "Centro\nListo\nHola"
  },
  {
    "titulo": "Funciones incorporadas",
    "corto": "Las funciones",
    "pregunta": "¿Cómo puede una misma palabra producir mensajes distintos?",
    "problema": "Queremos mostrar el nombre del programa y después su estado. ¿Hace falta aprender una instrucción distinta para cada mensaje?",
    "teoria": [
      "Una función es una operación con nombre que puedes usar muchas veces. Python ya incluye algunas funciones. Por eso puedes usar `print` desde la primera línea sin instalar ni preparar nada.",
      "Escribir el nombre identifica la función. Añadir paréntesis la llama, es decir, solicita que se ejecute. Lo que le entregas dentro de los paréntesis se llama argumento. La acción de `print` consiste en escribir los valores que recibe. Puede recibir incluso cero argumentos."
    ],
    "partes": [
      [
        "print",
        "El nombre de la operación. Las minúsculas importan."
      ],
      [
        "(",
        "Comienza la llamada."
      ],
      [
        "\"Activo\"",
        "Un argumento. Prueba a sustituir este mensaje por otro."
      ],
      [
        ")",
        "Termina la llamada."
      ]
    ],
    "ejemplo": "print\nprint(\"Activo\")\nprint(\"Pausa\")",
    "salida": "Activo\nPausa",
    "pasos": [
      [
        "print",
        "En un archivo .py se encuentra la función, pero sin paréntesis no se ejecuta ni aparece un mensaje."
      ],
      [
        "Primera llamada",
        "Python entrega Activo a la función y la ejecuta."
      ],
      [
        "Segunda llamada",
        "Se usa la misma operación con un mensaje distinto."
      ]
    ],
    "cambios": [
      [
        "Llama sin argumentos.",
        "print(\"A\")\nprint()\nprint(\"B\")",
        "A\n\nB",
        "La llamada central termina una línea vacía."
      ],
      [
        "Escribe el nombre como texto.",
        "print(\"print\")",
        "print",
        "Entre comillas, print son cinco letras. La palabra de fuera es la función."
      ]
    ],
    "error": [
      "Print(\"Hola\")",
      "NameError",
      "Python distingue mayúsculas y minúsculas. El nombre incorporado empieza con p minúscula."
    ],
    "quiz": [
      "print\nprint(\"Menú\")\nprint",
      "¿Cuántas veces se ejecuta la función en este archivo?",
      [
        "Tres",
        "Dos",
        "Una"
      ],
      2,
      "Solo una línea contiene los paréntesis de una llamada."
    ],
    "lab": "Corrige el nombre de la primera función y completa la segunda llamada. Deben aparecer dos estados en dos líneas mediante dos llamadas.",
    "pista": "Comprueba la letra inicial y busca un par de paréntesis en cada instrucción.",
    "sol": "print(\"Abierto\")\nprint(\"Cerrado\")",
    "puente": "Puedes reutilizar la misma función tanto para el título como para el saludo. Solo cambia lo que le entregas.",
    "reflexion": "¿Qué diferencia hay entre print y print() al ejecutar un archivo?",
    "claves": [
      "print es el nombre de la función.",
      "print() la ejecuta sin argumentos y escribe un salto de línea."
    ],
    "meta": "Abierto\nCerrado"
  },
  {
    "titulo": "Anatomía de print()",
    "corto": "Cada símbolo",
    "pregunta": "¿Cómo distingue Python el mensaje de las instrucciones?",
    "problema": "La pantalla debe decir Hola, mundo. ¿Por qué al escribir el mensaje directamente en el archivo Python intenta interpretarlo como código?",
    "teoria": [
      "La sintaxis es el conjunto de reglas para escribir instrucciones que Python pueda interpretar. Las comillas rectas indican dónde comienza y termina un texto. En programación llamamos cadena de caracteres o string a ese valor.",
      "Los paréntesis delimitan la llamada. Las comillas delimitan el texto dentro de ella. Puedes elegir comillas simples o dobles si cierras con el mismo tipo. La coma dentro del saludo pertenece al mensaje. Las comillas que lo delimitan no se imprimen."
    ],
    "partes": [
      [
        "print",
        "Nombre de la función incorporada."
      ],
      [
        "(",
        "Aquí empieza la llamada."
      ],
      [
        "\"",
        "La primera comilla abre la cadena."
      ],
      [
        "Hola, mundo",
        "Contenido del argumento, incluida la coma y el espacio."
      ],
      [
        "\"",
        "La segunda comilla cierra el texto."
      ],
      [
        ")",
        "Cierra la llamada."
      ]
    ],
    "ejemplo": "print(\"Hola, mundo\")",
    "salida": "Hola, mundo",
    "pasos": [
      [
        "1 · Leer",
        "Python comprueba que las comillas y los paréntesis estén cerrados."
      ],
      [
        "2 · Identificar",
        "Encuentra la función print."
      ],
      [
        "3 · Evaluar",
        "Obtiene un argumento de texto con once caracteres."
      ],
      [
        "4 · Escribir",
        "Muestra el mensaje y añade un salto de línea."
      ]
    ],
    "cambios": [
      [
        "Cambia las comillas exteriores.",
        "print('Hola, mundo')",
        "Hola, mundo",
        "Ambos estilos de comillas rectas delimitan el mismo contenido."
      ],
      [
        "Muestra las comillas como parte del texto.",
        "print('Di \"Hola\"')",
        "Di \"Hola\"",
        "Las comillas simples delimitan el texto. Las dobles quedan dentro y se ven en pantalla."
      ],
      [
        "Quita las comillas.",
        "print(Hola)",
        "NameError",
        "Sin las comillas Python busca un nombre llamado Hola. En este archivo no está definido."
      ]
    ],
    "error": [
      "print(\"Hola\"",
      "SyntaxError",
      "Busca el paréntesis que abre la llamada. La comilla de cierre termina el texto, pero aún debes cerrar el paréntesis."
    ],
    "quiz": [
      "print(\"Hola, Ana\")",
      "¿Cuántos argumentos recibe print?",
      [
        "Uno",
        "Dos",
        "Tres"
      ],
      0,
      "La coma está dentro de las comillas. Todo el mensaje forma una sola cadena."
    ],
    "lab": "Repara la llamada incompleta para mostrar exactamente el mensaje, incluidas las comillas dobles alrededor de Inicio.",
    "pista": "Prueba a delimitar todo el mensaje con comillas simples.",
    "sol": "print('Pulsa \"Inicio\"')",
    "puente": "El nombre PYTHON COMMAND CENTER contiene espacios. Al rodearlo de comillas lo entregas como un solo texto.",
    "reflexion": "¿Qué símbolos forman parte del mensaje y cuáles le sirven a Python para leerlo?",
    "claves": [
      "Las comillas exteriores y los paréntesis delimitan partes de la instrucción.",
      "Las comillas interiores de otro tipo sí pueden formar parte del mensaje."
    ],
    "meta": "Pulsa \"Inicio\""
  },
  {
    "titulo": "Texto, números y expresiones",
    "corto": "Texto y cálculo",
    "pregunta": "¿Por qué unas veces aparece 2 + 3 y otras aparece 5?",
    "problema": "En el futuro tu calculadora mostrará tanto la operación como el resultado. Necesitas poder elegir cuándo mostrar los signos y cuándo pedirle a Python que calcule.",
    "teoria": [
      "Un valor es un dato, por ejemplo el número `5` o el texto `\"Hola\"`. Una expresión es una parte del código que Python evalúa para obtener un valor. En `2 + 3` combina dos números y obtiene 5.",
      "Las comillas cambian el significado. Dentro de ellas los símbolos forman texto. Fuera, el signo + suma números o une dos textos. Primero se obtiene el valor del argumento y después se llama a print. La misma apariencia en pantalla puede ocultar valores distintos."
    ],
    "partes": [
      [
        "print(",
        "Espera el valor de la expresión."
      ],
      [
        "2",
        "Un número entero."
      ],
      [
        " + ",
        "El signo de suma combina estos números."
      ],
      [
        "3",
        "Segundo número."
      ],
      [
        ")",
        "La función recibe 5 y lo muestra."
      ]
    ],
    "ejemplo": "print(\"2 + 3\")\nprint(2 + 3)\nprint(\"2\" + \"3\")",
    "salida": "2 + 3\n5\n23",
    "pasos": [
      [
        "Texto completo",
        "Los espacios y el signo están dentro de las comillas."
      ],
      [
        "Dos números",
        "Python suma 2 y 3 antes de mostrar 5."
      ],
      [
        "Dos textos",
        "Python une los caracteres 2 y 3 en una sola cadena."
      ]
    ],
    "cambios": [
      [
        "Cambia la operación por una resta.",
        "print(8 - 3)",
        "5",
        "El intérprete realiza la resta antes de escribir."
      ],
      [
        "Compara un número y su texto.",
        "print(5)\nprint(\"5\")",
        "5\n5",
        "Ambas líneas se ven iguales. Al sumarles otro valor es cuando importa si son texto o número."
      ]
    ],
    "error": [
      "print(\"Total \" + 5)",
      "TypeError",
      "El signo + aquí intenta unir texto con un número. Usa una coma para pasarlos por separado, como en print(\"Total\", 5)."
    ],
    "quiz": [
      "print(\"4\" + \"2\")",
      "¿Qué aparecerá?",
      [
        "6",
        "42",
        "4 + 2"
      ],
      1,
      "El signo + está entre dos textos. Python los une en el orden escrito."
    ],
    "lab": "Muestra primero la operación 10 + 5 como texto. En la segunda línea deja que Python realice esa suma. Evita escribir el resultado a mano.",
    "pista": "En la segunda llamada retira las comillas de la expresión completa.",
    "sol": "print(\"10 + 5\")\nprint(10 + 5)",
    "puente": "El título del proyecto es texto. Más adelante la calculadora usará expresiones para obtener resultados que cambien con los datos.",
    "reflexion": "¿Cómo explicarías que el mismo signo + produzca 5 o 23?",
    "claves": [
      "Con dos números + suma.",
      "Con dos cadenas + une sus caracteres. Las comillas indican cuál es el caso."
    ],
    "meta": "10 + 5\n15"
  },
  {
    "titulo": "Varios argumentos",
    "corto": "Argumentos",
    "pregunta": "¿Cómo muestras una etiqueta junto a un número?",
    "problema": "La pantalla de bienvenida tendrá un número de versión. Queremos cambiar el número sin tener que reescribir el texto que lo acompaña.",
    "teoria": [
      "Una llamada puede recibir varios argumentos. Sepáralos con comas fuera de las comillas. Cada argumento se evalúa por separado, de izquierda a derecha. Después, print convierte los valores en texto para escribirlos.",
      "Por defecto aparece un espacio entre dos valores consecutivos. La coma pertenece a la sintaxis de la llamada. El espacio lo agrega print. Un espacio dentro de las comillas se conserva y puede producir una separación doble."
    ],
    "partes": [
      [
        "print(",
        "Inicia una sola llamada."
      ],
      [
        "\"Versión\"",
        "Primer argumento, una etiqueta."
      ],
      [
        ", ",
        "Esta coma separa los argumentos."
      ],
      [
        "1",
        "Segundo argumento, un número."
      ],
      [
        ")",
        "Muestra ambos valores separados por un espacio."
      ]
    ],
    "ejemplo": "print(\"Versión\", 1)\nprint(\"Opciones\", 2 + 3, \"activas\")",
    "salida": "Versión 1\nOpciones 5 activas",
    "pasos": [
      [
        "Primera línea",
        "Hay dos argumentos y un hueco entre ellos."
      ],
      [
        "Segunda línea",
        "La expresión central se reduce a 5. Se reciben tres valores."
      ],
      [
        "Salida",
        "Entre tres valores hay dos huecos. Cada uno recibe un espacio."
      ]
    ],
    "cambios": [
      [
        "Elimina la coma entre dos textos.",
        "print(\"A\" \"B\")",
        "AB",
        "Python trata estos dos textos literales contiguos como uno solo."
      ],
      [
        "Deja un espacio dentro del texto.",
        "print(\"Nivel \", 2)",
        "Nivel  2",
        "El espacio que escribiste y el que añade print se acumulan."
      ]
    ],
    "error": [
      "print(\"Versión\" 1)",
      "SyntaxError",
      "Entre una cadena y un número falta la coma. Separa los argumentos y vuelve a ejecutar."
    ],
    "quiz": [
      "print(\"Total\", 3 + 4, \"puntos\")",
      "¿Cuántos valores recibe la función?",
      [
        "Dos",
        "Cuatro",
        "Tres"
      ],
      2,
      "La suma forma un único argumento. La etiqueta y la unidad son los otros dos."
    ],
    "lab": "Muestra la palabra Opciones y el número 5 en una única llamada. Pasa el número como segundo argumento.",
    "pista": "Cierra las comillas después de Opciones y coloca una coma antes del número.",
    "sol": "print(\"Opciones\", 5)",
    "puente": "Podrías construir el título con tres palabras separadas por comas. La salida sería la misma que con una sola cadena.",
    "reflexion": "¿Qué pasa si escribes un espacio al final del primer texto?",
    "claves": [
      "Se conserva ese espacio dentro del texto.",
      "print añade otro espacio antes del argumento siguiente."
    ],
    "meta": "Opciones 5"
  },
  {
    "titulo": "Separadores con sep",
    "corto": "Separadores",
    "pregunta": "¿Cómo conviertes tres números en una fecha?",
    "problema": "Al mostrar día, mes y año, la salida habitual deja espacios. Para leer una fecha queremos colocar una barra entre los valores.",
    "teoria": [
      "Un parámetro es una opción que una función pone a tu disposición. El argumento es el valor que eliges para esa opción. En `sep=\"/\"`, sep identifica el separador y la cadena entre comillas indica qué escribir en cada hueco.",
      "Coloca sep después de los valores y sepáralo con una coma. El signo igual vincula la opción con su valor en esta llamada. Si no la eliges, print utiliza un espacio. La cadena vacía `\"\"` contiene cero caracteres y permite juntar valores sin dejar huecos."
    ],
    "partes": [
      [
        "print(",
        "Una llamada."
      ],
      [
        "14, 10, 2026",
        "Tres valores dejan dos huecos."
      ],
      [
        ", sep=",
        "Elige qué se coloca entre los valores."
      ],
      [
        "\"/\"",
        "Texto de un carácter. Se usa en ambos huecos."
      ],
      [
        ")",
        "Después del año se conserva el salto de línea."
      ]
    ],
    "ejemplo": "print(14, 10, 2026)\nprint(14, 10, 2026, sep=\"/\")\nprint(\"A\", \"B\", sep=\"\")",
    "salida": "14 10 2026\n14/10/2026\nAB",
    "pasos": [
      [
        "Valores",
        "Python obtiene 14, 10 y 2026."
      ],
      [
        "Huecos",
        "Coloca / entre 14 y 10 y otra / entre 10 y 2026."
      ],
      [
        "Final",
        "La fecha termina en 2026. El separador no aparece después del último valor."
      ]
    ],
    "cambios": [
      [
        "Prueba con un solo valor.",
        "print(\"Inicio\", sep=\" / \")",
        "Inicio",
        "Con un solo argumento no hay huecos que rellenar."
      ],
      [
        "Usa varios caracteres.",
        "print(\"Inicio\", \"Menú\", \"Salir\", sep=\" → \")",
        "Inicio → Menú → Salir",
        "El separador incluye los espacios a ambos lados de la flecha."
      ]
    ],
    "error": [
      "print(1, 2, sep=0)",
      "TypeError",
      "El separador debe ser texto o None. Si quieres escribir el carácter cero, usa comillas alrededor del 0."
    ],
    "quiz": [
      "print(1, 2, 3, sep=\"-\")",
      "¿Cuántos guiones aparecerán?",
      [
        "Dos",
        "Tres",
        "Uno"
      ],
      0,
      "Hay tres valores y dos lugares entre ellos. sep no se agrega al final."
    ],
    "lab": "Construye la fecha con los tres valores numéricos 12, 11 y 2026. Usa una sola llamada y el parámetro sep.",
    "pista": "El valor de sep debe ser una cadena que contenga la barra.",
    "sol": "print(12, 11, 2026, sep=\"/\")",
    "puente": "En el menú, un separador como `\". \"` te permitirá mostrar el número y el nombre de una opción en la misma línea.",
    "reflexion": "¿Cómo mostrarías las tres palabras del título sin dejar espacios?",
    "claves": [
      "Pasaría las tres palabras como argumentos independientes.",
      "Elegiría la cadena vacía como separador."
    ],
    "meta": "12/11/2026"
  },
  {
    "titulo": "Saltos de línea y end",
    "corto": "El cursor",
    "pregunta": "¿Por qué el título quedó pegado a la barra?",
    "problema": "El programa ejecuta dos llamadas, pero sus mensajes aparecen juntos. Para saber por qué, fíjate en el lugar donde empieza a escribir la llamada siguiente.",
    "teoria": [
      "Imagina un cursor que marca la posición del próximo carácter. Después del último valor, print añade el texto indicado por end. Su valor habitual es `\\n`, una forma de representar un salto de línea dentro de un texto. Al mostrarse, ese carácter lleva el cursor al inicio de la línea siguiente.",
      "La cadena vacía `\"\"` no mueve el cursor. Una cadena con un espacio `\" \"` lo avanza una posición. Al llamar a print sin argumentos solo se escribe end. Para dejar una fila vacía después de una línea que ya terminó basta con llamar a `print()`."
    ],
    "partes": [
      [
        "print(",
        "Inicia el mensaje."
      ],
      [
        "\"Modo\"",
        "Texto que quedará a la izquierda."
      ],
      [
        ", end=",
        "Cambia lo que ocurre al terminar esta llamada."
      ],
      [
        "\" \"",
        "Un espacio dentro de las comillas deja sitio para la siguiente palabra."
      ],
      [
        ")",
        "La próxima llamada seguirá en la misma línea."
      ]
    ],
    "ejemplo": "print(\"Modo\", end=\" \")\nprint(\"local\")\nprint()\nprint(\"Listo\")",
    "salida": "Modo local\n\nListo",
    "pasos": [
      [
        "1",
        "Escribe Modo y un espacio. El cursor continúa en la primera línea."
      ],
      [
        "2",
        "Escribe local y termina la primera línea."
      ],
      [
        "3",
        "Solo añade un salto. La segunda línea queda vacía."
      ],
      [
        "4",
        "Escribe Listo al principio de la tercera línea."
      ]
    ],
    "cambios": [
      [
        "Usa un final vacío.",
        "print(\"A\", end=\"\")\nprint(\"B\")",
        "AB",
        "B comienza justo después de A."
      ],
      [
        "Incluye un salto dentro del mensaje.",
        "print(\"A\\nB\")",
        "A\nB",
        "El salto dentro de la cadena separa las letras. El salto predeterminado termina la línea de B."
      ]
    ],
    "error": [
      "print(\"A\", end=\"\")\nprint(\"B\")",
      "Salida inesperada",
      "Es código válido. Si esperabas dos líneas, retira end de la primera llamada y deja que Python añada el salto."
    ],
    "quiz": [
      "print(\"A\", end=\"\")\nprint()\nprint(\"B\")",
      "¿Cuántas líneas vacías hay entre A y B?",
      [
        "Dos",
        "Ninguna",
        "Una"
      ],
      1,
      "La primera llamada dejó el cursor junto a A. La segunda solo terminó esa misma línea."
    ],
    "lab": "Usa tres llamadas. Escribe Modo y local en la misma línea con un espacio entre ambas palabras y muestra Listo en la línea siguiente. Ajusta end en la primera llamada.",
    "pista": "El primer end contiene exactamente un espacio. En la segunda llamada recupera el final habitual.",
    "sol": "print(\"Modo\", end=\" \")\nprint(\"local\")\nprint(\"Listo\")",
    "puente": "El marco de tu aplicación termina en la tercera línea. Una llamada vacía lleva el cursor de la cuarta a la quinta, donde empieza el saludo.",
    "reflexion": "¿Qué diferencia hay entre un separador vacío y un final vacío?",
    "claves": [
      "sep controla los huecos entre argumentos de una misma llamada.",
      "end controla la posición desde la que continuará la llamada siguiente."
    ],
    "meta": "Modo local\nListo"
  },
  {
    "titulo": "Salida, retorno y errores",
    "corto": "Mostrar y devolver",
    "pregunta": "¿Por qué en la pantalla aparece None después de Listo?",
    "problema": "Añades un print alrededor de otro para ver mejor el mensaje. Aparece una segunda línea inesperada. ¿Qué recibió la llamada exterior?",
    "teoria": [
      "Una función puede realizar una acción y también entregar un valor al código que la llamó. A ese valor lo llamamos retorno. El destino habitual de lo que print escribe es la salida estándar, también llamada stdout. Al ejecutar el programa normalmente la ves en la terminal.",
      "print escribe el mensaje y devuelve `None`, un valor especial que representa la ausencia de un resultado útil en esta operación. En una llamada anidada hay que evaluar la llamada interior para obtener el argumento de la exterior. Por eso llega a verse None. En una llamada sencilla nadie pide mostrar ese retorno."
    ],
    "partes": [
      [
        "print(",
        "La llamada exterior necesita conocer su argumento."
      ],
      [
        "print(",
        "La llamada interior escribe el mensaje."
      ],
      [
        "\"Listo\"",
        "Texto que recibe la llamada interior."
      ],
      [
        ")",
        "La llamada interior devuelve None."
      ],
      [
        ")",
        "La llamada exterior muestra el valor recibido y también devuelve None."
      ]
    ],
    "ejemplo": "print(print(\"Listo\"))",
    "salida": "Listo\nNone",
    "pasos": [
      [
        "1 · Interior",
        "Se escribe Listo y un salto de línea en stdout."
      ],
      [
        "2 · Retorno",
        "La llamada exterior recibe None, no la palabra Listo."
      ],
      [
        "3 · Exterior",
        "Se muestra None. El último retorno no se vuelve a imprimir."
      ]
    ],
    "cambios": [
      [
        "Quita la llamada exterior.",
        "print(\"Listo\")",
        "Listo",
        "La llamada sigue devolviendo None, pero nadie imprime ese retorno."
      ],
      [
        "Cambia el valor interior.",
        "print(print(2 + 3))",
        "5\nNone",
        "El cálculo cambia el primer mensaje. El valor devuelto por print sigue siendo None."
      ]
    ],
    "error": [
      "print(Listo)",
      "NameError",
      "Lee la última línea del error. Busca el nombre indicado y vuelve a la línea de tu archivo. Si querías mostrar una palabra, usa comillas."
    ],
    "quiz": [
      "print(print(\"Fin\", end=\" \"))",
      "¿Qué aparece en pantalla?",
      [
        "Fin en una línea y None en otra",
        "Fin Fin",
        "Fin None en una línea"
      ],
      2,
      "La llamada interior deja un espacio. La exterior imprime None justo a continuación."
    ],
    "lab": "Corrige el paréntesis que falta en el archivo. Conserva dos llamadas anidadas para observar el mensaje y el retorno. Después explica por qué aparece la segunda línea.",
    "pista": "Hay dos aperturas y necesitas dos cierres. Evita escribir la palabra None como texto.",
    "sol": "print(print(\"Inicio\"))",
    "puente": "Para tu bienvenida usa llamadas sencillas. Reserva la llamada anidada para investigar el retorno de una función.",
    "reflexion": "¿Por qué guardarías el resultado de un cálculo antes de mostrarlo si lo necesitaras después?",
    "claves": [
      "El cálculo produce el valor que interesa reutilizar.",
      "print lo muestra y devuelve None. En la unidad 03 aprenderás a conservar el valor en una variable."
    ],
    "meta": "Inicio\nNone"
  }
];
