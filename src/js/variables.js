export const lecciones = [
  {
    "titulo": "Un nombre para un valor",
    "pregunta": "¿Cómo evitas cambiar el mismo número tres veces?",
    "problema": "En la última entrega, las dos barras y el título debían medir 44. Si olvidabas una aparición del número, el marco quedaba desparejo.",
    "teoria": [
      "Una variable es un nombre que Python asocia con un valor. Cuando escribes ancho = 44, Python obtiene primero el valor de la derecha y lo asocia con el nombre de la izquierda. Esta instrucción se llama asignación.",
      "La asignación por sí sola no escribe nada en la terminal. Para usar el valor, escribe el nombre sin comillas donde antes escribías el número. Al ejecutar el archivo de nuevo, Python vuelve a realizar las asignaciones desde el principio."
    ],
    "partes": [
      [
        "ancho",
        "Elige un nombre que indique qué representa el número."
      ],
      [
        " = ",
        "Asocia el resultado de la derecha al nombre de la izquierda."
      ],
      [
        "6",
        "Es un entero que indica cuántas copias hacer."
      ]
    ],
    "ejemplo": "ancho = 6\nprint(\"=\" * ancho)",
    "salida": "======",
    "pasos": [
      [
        "1",
        "Obtiene el entero 6 y lo asocia con ancho."
      ],
      [
        "2",
        "Lee ancho y forma seis copias del signo."
      ],
      [
        "3",
        "print recibe una cadena y la muestra."
      ]
    ],
    "cambios": [
      [
        "Cambia el origen",
        "ancho = 3\nprint('=' * ancho)",
        "===",
        "La expresión se conserva. Cambia el valor que encuentra."
      ],
      [
        "Muestra el dato",
        "ancho = 6\nprint(ancho)",
        "6",
        "print recibe el entero directamente."
      ]
    ],
    "error": [
      "6 = ancho",
      "SyntaxError. El número no puede recibir una asignación.",
      "Pon el nombre a la izquierda y el valor a la derecha."
    ],
    "puente": "Sustituye las tres apariciones de 44 en las llamadas a print por un solo nombre. La pantalla debe verse igual.",
    "lab": "Asigna el entero 8 a ancho y muestra ese valor usando el nombre.",
    "sol": "ancho = 8\nprint(ancho)",
    "meta": "8",
    "orientacion": "La primera línea prepara el valor.",
    "pista": "Escribe ancho sin comillas dentro de print.",
    "quiz": [
      "ancho = 9\nprint(ancho)",
      "¿Cuántas líneas aparecen?",
      [
        "Ninguna",
        "Una",
        "Dos"
      ],
      1,
      "Solo print escribe en la terminal."
    ],
    "reflexion": "¿Por qué no ves nada si el archivo solo contiene ancho = 9?",
    "claves": [
      "La asignación crea una asociación.",
      "Para observarla puedes usar print(ancho)."
    ]
  },
  {
    "titulo": "Texto o variable",
    "pregunta": "¿Por qué print(nombre) y print(\"nombre\") muestran cosas distintas?",
    "problema": "Esperabas leer el nombre de la aplicación, pero la terminal muestra literalmente la palabra nombre.",
    "teoria": [
      "Un literal es un valor escrito directamente en el programa. Las comillas delimitan un literal de texto. Sin comillas, una palabra como nombre es un identificador. Python busca el valor asociado a ese nombre.",
      "La búsqueda ocurre al ejecutar la instrucción. Un texto que contiene otra palabra conocida sigue siendo texto. Python no vuelve a interpretarlo como si fuera un fragmento de código."
    ],
    "partes": [
      [
        "nombre",
        "Identifica el dato que queremos recordar."
      ],
      [
        " = ",
        "Asigna la cadena de la derecha."
      ],
      [
        "\"Atlas\"",
        "Las comillas delimitan el texto. No forman parte de su contenido."
      ]
    ],
    "ejemplo": "nombre = \"Atlas\"\nprint(\"nombre\", nombre)",
    "salida": "nombre Atlas",
    "pasos": [
      [
        "1",
        "Guarda Atlas con el nombre nombre."
      ],
      [
        "2",
        "El primer argumento es texto literal. El segundo requiere una búsqueda."
      ],
      [
        "3",
        "print separa ambos valores con un espacio."
      ]
    ],
    "cambios": [
      [
        "Dos lecturas",
        "nombre = \"Sol\"\nprint(nombre, nombre)",
        "Sol Sol",
        "Ambos argumentos leen el mismo dato."
      ],
      [
        "Dos textos",
        "nombre = \"Sol\"\nprint(\"nombre\", \"Sol\")",
        "nombre Sol",
        "Ninguna de las dos cadenas necesita la variable."
      ]
    ],
    "error": [
      "nombre = Atlas",
      "NameError si Atlas no existe. Python intenta buscar otro nombre.",
      "Escribe \"Atlas\" si quieres guardar las letras."
    ],
    "puente": "Guarda PYTHON COMMAND CENTER entre comillas. Para centrarlo, llama al método sobre nombre, sin comillas.",
    "lab": "Guarda \"Orbita\" en nombre y muestra el texto de la etiqueta seguido del valor usando dos argumentos.",
    "sol": "nombre = \"Orbita\"\nprint(\"nombre\", nombre)",
    "meta": "nombre Orbita",
    "orientacion": "Decide cuál de las dos palabras debe leerse como variable.",
    "pista": "Quita las comillas del segundo argumento.",
    "quiz": [
      "dato = \"nombre\"\nnombre = \"Sol\"\nprint(dato)",
      "¿Qué sale?",
      [
        "Sol",
        "nombre",
        "dato"
      ],
      1,
      "dato contiene la cadena nombre. No se hace una segunda búsqueda."
    ],
    "reflexion": "¿En qué caso escribirías el nombre entre comillas?",
    "claves": [
      "Para mostrar sus letras como etiqueta.",
      "Para leer su valor debes omitir las comillas."
    ]
  },
  {
    "titulo": "Elegir identificadores",
    "pregunta": "¿Cómo puede una sola mayúscula cambiar el resultado?",
    "problema": "Tu programa define ancho_total, pero intenta mostrar Ancho_total. Para una persona se parecen. Python los trata como nombres diferentes.",
    "teoria": [
      "Para empezar, usa letras minúsculas y separa palabras con guiones bajos. Puedes incluir números después del primer carácter. Un espacio separaría dos palabras y un guion normal se leería como una resta.",
      "Python distingue mayúsculas y minúsculas. También reserva palabras como if y class para su propia sintaxis. Evita llamar print o len a tus datos porque ocultarías las funciones que ya conoces."
    ],
    "partes": [
      [
        "ancho_total",
        "Un solo identificador con dos palabras."
      ],
      [
        " = ",
        "La asignación lo define antes de leerlo."
      ],
      [
        "12",
        "La cantidad que representa."
      ]
    ],
    "ejemplo": "ancho_total = 12\nprint(ancho_total)",
    "salida": "12",
    "pasos": [
      [
        "1",
        "Reconoce ancho_total como un solo nombre."
      ],
      [
        "2",
        "Le asigna 12."
      ],
      [
        "3",
        "Busca exactamente la misma escritura dentro de print."
      ]
    ],
    "cambios": [
      [
        "Un dígito al final",
        "fila2 = 7\nprint(fila2)",
        "7",
        "El primer carácter es una letra."
      ],
      [
        "Dos nombres distintos",
        "alto = 3\nAlto = 9\nprint(alto, Alto)",
        "3 9",
        "Es válido, pero fácil de confundir."
      ]
    ],
    "error": [
      "ancho-total = 9",
      "SyntaxError. El guion se interpreta como una resta.",
      "Usa ancho_total tanto al asignar como al leer."
    ],
    "puente": "Usa version, sin acento, para que coincida con la consigna del proyecto. Es una convención del ejercicio.",
    "lab": "Usa el mismo identificador ancho_total en las dos líneas. Debe contener 10.",
    "sol": "ancho_total = 10\nprint(ancho_total)",
    "meta": "10",
    "orientacion": "Revisa la primera letra y el signo entre palabras.",
    "pista": "Copia el identificador de la izquierda dentro de print.",
    "quiz": [
      "nivel = 2\nNivel = 5\nprint(nivel)",
      "¿Qué valor se lee?",
      [
        "2",
        "5",
        "7"
      ],
      0,
      "Nivel y nivel son identificadores independientes."
    ],
    "reflexion": "¿Qué problema causaría escribir print = 3 antes de print(3)?",
    "claves": [
      "El nombre print pasaría a señalar un entero.",
      "Intentar llamar a ese entero produce TypeError."
    ]
  },
  {
    "titulo": "Orden de ejecución",
    "pregunta": "¿Cuándo está disponible una variable?",
    "problema": "La definición existe en el archivo, pero aparece debajo de la línea que falla. Python dice que el nombre no está definido.",
    "teoria": [
      "En estas instrucciones Python avanza de arriba hacia abajo. Antes de usar un nombre debe haber ejecutado su asignación. Que el editor muestre una línea posterior no significa que esa instrucción ya se haya ejecutado.",
      "Un NameError detiene esta ejecución antes de llegar a la línea siguiente. Lee la última línea del mensaje, identifica el nombre y revisa desde el principio del archivo dónde se define. Comprueba también si cambiaste una letra."
    ],
    "partes": [
      [
        "barra",
        "Nombre del resultado que se prepara."
      ],
      [
        " = ",
        "Primero se resuelve la expresión de la derecha."
      ],
      [
        "\"-\" * ",
        "El guion se repetirá."
      ],
      [
        "ancho",
        "Esta lectura exige que ancho ya exista."
      ]
    ],
    "ejemplo": "ancho = 4\nbarra = \"-\" * ancho\nprint(barra)",
    "salida": "----",
    "pasos": [
      [
        "1",
        "La primera línea asocia ancho con 4."
      ],
      [
        "2",
        "La segunda lee ancho y crea una barra de cuatro guiones."
      ],
      [
        "3",
        "La última muestra barra."
      ]
    ],
    "cambios": [
      [
        "Reutiliza el resultado",
        "ancho = 2\nbarra = '-' * ancho\nprint(barra, barra)",
        "-- --",
        "Ambas lecturas encuentran el texto ya creado."
      ],
      [
        "Cambia el primer dato",
        "ancho = 5\nbarra = '-' * ancho\nprint(len(barra))",
        "5",
        "El tamaño se decidió antes de construir la barra."
      ]
    ],
    "error": [
      "print(version)\nversion = '1.0'",
      "NameError. La primera lectura ocurre antes de la asignación.",
      "Sube la asignación por encima de print y vuelve a ejecutar."
    ],
    "puente": "Coloca los datos de la cabecera al principio de main.py, antes de la barra superior.",
    "lab": "Define ancho con 5, crea barra repitiendo el signo + con ancho y muestra barra. Respeta ese orden.",
    "sol": "ancho = 5\nbarra = '+' * ancho\nprint(barra)",
    "meta": "+++++",
    "orientacion": "¿Qué valor necesitas antes de crear barra?",
    "pista": "Multiplica el signo por ancho en la segunda línea.",
    "quiz": [
      "print(modo)\nmodo = 'local'",
      "¿Qué ocurre al iniciar este archivo?",
      [
        "Muestra local",
        "Muestra modo",
        "NameError"
      ],
      2,
      "La primera instrucción intenta leer un nombre que aún no existe."
    ],
    "reflexion": "¿Dónde mirarías primero si falla la creación de barra?",
    "claves": [
      "En el nombre indicado en el error.",
      "Busca su asignación antes de la línea que falla."
    ]
  },
  {
    "titulo": "Reasignar un valor",
    "pregunta": "¿Qué pasa con el valor anterior al repetir un nombre?",
    "problema": "Quieres mostrar una versión de prueba y luego una nueva en la misma ejecución.",
    "teoria": [
      "Asignar otra vez al mismo nombre cambia el valor que obtendrán las lecturas siguientes. Los mensajes ya impresos permanecen en la terminal. Para seguir el recorrido anota el valor vigente después de cada instrucción.",
      "Distingue editar y volver a ejecutar el archivo de hacer dos asignaciones durante una ejecución. En el primer caso reinicias el programa. En el segundo las asignaciones ocurren en momentos distintos de la misma ejecución."
    ],
    "partes": [
      [
        "version",
        "El nombre que definiste antes."
      ],
      [
        " = ",
        "Cambia la asociación desde esta línea."
      ],
      [
        "\"1.1\"",
        "Una etiqueta de texto conserva el punto y los dígitos."
      ]
    ],
    "ejemplo": "version = \"1.0\"\nprint(version)\nversion = \"1.1\"\nprint(version)",
    "salida": "1.0\n1.1",
    "pasos": [
      [
        "1",
        "Asocia version con 1.0 y muestra esa etiqueta."
      ],
      [
        "2",
        "Sustituye su valor por 1.1."
      ],
      [
        "3",
        "La segunda impresión lee 1.1. La primera no cambia."
      ]
    ],
    "cambios": [
      [
        "Solo una lectura",
        "modo = 'A'\nmodo = 'B'\nprint(modo)",
        "B",
        "Se lee después del reemplazo."
      ],
      [
        "Dos lecturas",
        "modo = 'A'\nprint(modo)\nprint(modo)",
        "A\nA",
        "Leer el nombre no consume su valor."
      ]
    ],
    "error": [
      "version = \"1.1\"\nversion = \"1.0\"\nprint(version)",
      "Se muestra la versión antigua porque fue la última asignación.",
      "Para una cabecera conserva una única definición al principio."
    ],
    "puente": "Edita el valor inicial de version para actualizar la cabecera al volver a ejecutar.",
    "lab": "Asigna a modo el texto prueba, muéstralo, reasigna el texto listo al mismo nombre y vuelve a mostrarlo.",
    "sol": "modo = \"prueba\"\nprint(modo)\nmodo = \"listo\"\nprint(modo)",
    "meta": "prueba\nlisto",
    "orientacion": "Busca el momento entre ambas lecturas.",
    "pista": "Reasigna modo después del primer print.",
    "quiz": [
      "x = 1\nprint(x)\nx = 2",
      "¿Qué se imprime?",
      [
        "1",
        "2",
        "1 y 2"
      ],
      0,
      "La segunda asignación no imprime nada."
    ],
    "reflexion": "¿Por qué una reasignación no corrige una línea ya impresa?",
    "claves": [
      "print usó el valor disponible en ese momento.",
      "Hace falta otra llamada para ver el nuevo valor."
    ]
  },
  {
    "titulo": "Calcular y actualizar",
    "pregunta": "¿Por qué tiene sentido ancho = ancho + 4?",
    "problema": "En matemáticas parecería una igualdad imposible. En Python describe cómo pasar de un ancho al siguiente.",
    "teoria": [
      "El signo = indica una asignación. Python evalúa toda la expresión de la derecha con los valores actuales. Solo después cambia el nombre que aparece a la izquierda.",
      "Si ancho vale 44, ancho + 4 produce 48. Al terminar la asignación ancho vale 48. Escribir solo ancho + 4 en un archivo calcula un resultado y lo descarta si no se guarda ni se muestra."
    ],
    "partes": [
      [
        "ancho",
        "Destino del valor nuevo."
      ],
      [
        " = ",
        "La actualización se realiza al final."
      ],
      [
        "ancho",
        "Aquí se lee el valor anterior."
      ],
      [
        " + 4",
        "Suma cuatro posiciones."
      ]
    ],
    "ejemplo": "ancho = 44\nancho = ancho + 4\nprint(ancho)",
    "salida": "48",
    "pasos": [
      [
        "1",
        "La primera asignación da a ancho el valor 44."
      ],
      [
        "2",
        "Calcula 44 + 4 antes de cambiar nada."
      ],
      [
        "3",
        "Guarda 48 en ancho y muestra 48."
      ]
    ],
    "cambios": [
      [
        "Sin guardar",
        "n = 2\nn + 1\nprint(n)",
        "2",
        "La suma no se asignó."
      ],
      [
        "Dos cambios",
        "n = 2\nn = n + 1\nn = n + 1\nprint(n)",
        "4",
        "Cada suma lee el último resultado."
      ]
    ],
    "error": [
      "ancho = ancho + 4",
      "NameError en un archivo nuevo. La derecha necesita un valor inicial.",
      "Define primero ancho = 44."
    ],
    "puente": "El ejercicio explora una actualización durante la ejecución. En main.py mantener un solo ancho inicial facilita cambiar la configuración.",
    "lab": "Empieza con puntos = 7. Suma 3 al valor anterior, guarda el resultado en puntos y muéstralo.",
    "sol": "puntos = 7\npuntos = puntos + 3\nprint(puntos)",
    "meta": "10",
    "orientacion": "¿Dónde se guarda la suma?",
    "pista": "Escribe puntos y el signo de asignación antes de la suma.",
    "quiz": [
      "n = 4\nn = n * 2\nprint(n)",
      "¿Qué valor muestra?",
      [
        "4",
        "6",
        "8"
      ],
      2,
      "La expresión de la derecha duplica el valor anterior."
    ],
    "reflexion": "¿Cuál de las dos apariciones de ancho se lee primero?",
    "claves": [
      "La derecha se evalúa con el dato actual.",
      "La izquierda recibe el resultado."
    ]
  },
  {
    "titulo": "Valores derivados",
    "pregunta": "¿Por qué el título todavía muestra la versión anterior?",
    "problema": "Has actualizado version y la cabecera sigue diciendo 1.0. Guardaste la cabecera antes de cambiar su ingrediente.",
    "teoria": [
      "Al asignar una expresión, Python guarda el resultado de ese momento. En estos ejemplos de texto y números, el nombre nuevo no queda enlazado a una fórmula que se ejecute sola cada vez que cambia un dato.",
      "Anota las columnas version y titulo. Cuando reasignas version solo cambia esa columna. Para poner al día el título, vuelve a construirlo después de definir la versión definitiva."
    ],
    "partes": [
      [
        "titulo",
        "Nombre del texto derivado."
      ],
      [
        " = ",
        "Asocia el texto recién construido."
      ],
      [
        "\"v\" + ",
        "Añade la letra que identifica la versión."
      ],
      [
        "version",
        "Lee la etiqueta disponible ahora."
      ]
    ],
    "ejemplo": "version = \"1.0\"\ntitulo = \"v\" + version\nversion = \"1.1\"\nprint(titulo, version)",
    "salida": "v1.0 1.1",
    "pasos": [
      [
        "1",
        "Se define version con el texto 1.0."
      ],
      [
        "2",
        "Se forma v1.0 y se guarda en titulo."
      ],
      [
        "3",
        "Cambia version a 1.1. El texto de titulo conserva su resultado anterior."
      ]
    ],
    "cambios": [
      [
        "Calcula después",
        "v = '1'\nv = '2'\nt = 'v' + v\nprint(t)",
        "v2",
        "La construcción usa el valor actual."
      ],
      [
        "Copia un número",
        "a = 4\nb = a\na = 8\nprint(b)",
        "4",
        "La asignación de a no cambia b."
      ]
    ],
    "error": [
      "n = 3\nbarra = '=' * n\nn = 5\nprint(barra)",
      "Hay tres signos. La barra se construyó cuando n valía 3.",
      "Calcula barra después de decidir el ancho final."
    ],
    "puente": "Construye titulo después de nombre y version y antes de llamar a center.",
    "lab": "Guarda la versión inicial A en anterior. Luego cambia version a B y muestra anterior y version en ese orden.",
    "sol": "version = \"A\"\nanterior = version\nversion = \"B\"\nprint(anterior, version)",
    "meta": "A B",
    "orientacion": "Observa cuándo se lee el primer valor.",
    "pista": "Mueve anterior = version por encima de la segunda asignación.",
    "quiz": [
      "a = 'X'\nb = a\na = 'Y'\nprint(b)",
      "¿Qué conserva b?",
      [
        "Y",
        "X",
        "a"
      ],
      1,
      "b recibió la cadena X antes de cambiar a."
    ],
    "reflexion": "¿Cómo harías que titulo refleje una nueva versión?",
    "claves": [
      "Elige primero la versión definitiva.",
      "Vuelve a calcular el título después del cambio."
    ]
  },
  {
    "titulo": "Una cabecera configurable",
    "pregunta": "¿Cómo demuestras que tu programa usa los datos que definiste?",
    "problema": "Una pantalla puede verse perfecta aunque alguien haya escrito la versión directamente en print. Hace falta probar qué ocurre al cambiar un dato.",
    "teoria": [
      "Separa el archivo en tres partes. Primero define los datos que esperas ajustar. Después calcula lo que depende de ellos. Por último muestra los resultados. Así puedes localizar el origen de un cambio sin buscar dentro de cada print.",
      "Prueba un solo cambio por vez. Si ajustas version deben cambiar los dígitos del título y conservarse los anchos. Si cambias ancho, deberán cambiar las dos barras y los márgenes, mientras el saludo permanece intacto."
    ],
    "partes": [
      [
        "titulo",
        "Guarda el resultado para reutilizarlo."
      ],
      [
        " = ",
        "Primero se resuelve la concatenación."
      ],
      [
        "nombre",
        "Lee el texto base."
      ],
      [
        " + \" v\" + ",
        "Añade un espacio y la letra v una sola vez."
      ],
      [
        "version",
        "Lee la versión como texto."
      ]
    ],
    "ejemplo": "nombre = \"LAB\"\nversion = \"1\"\nancho = 10\ntitulo = nombre + \" v\" + version\nprint(titulo.center(ancho, \".\"))",
    "salida": "..LAB v1..",
    "pasos": [
      [
        "1",
        "Se preparan LAB, la etiqueta 1 y el ancho 10."
      ],
      [
        "2",
        "Se unen las cadenas para obtener LAB v1, de seis posiciones."
      ],
      [
        "3",
        "center reparte los cuatro huecos en dos márgenes de dos puntos."
      ]
    ],
    "cambios": [
      [
        "Solo cambia la etiqueta",
        "v = '2'\nprint(('LAB v' + v).center(10, '.'))",
        "..LAB v2..",
        "La nueva etiqueta ocupa el mismo espacio."
      ],
      [
        "Solo cambia el ancho",
        "n = 12\nprint('LAB v1'.center(n, '.'))",
        "...LAB v1...",
        "Cada lado gana un punto."
      ]
    ],
    "error": [
      "version = 1.0\nprint(\"v\" + version)",
      "TypeError. El operador + recibe una cadena y un número.",
      "Para la etiqueta usa el texto \"1.0\". En la unidad siguiente verás cómo convertir valores."
    ],
    "puente": "El resultado final mostrará PYTHON COMMAND CENTER v1.1 en un marco de 48 columnas.",
    "lab": "Define nombre como LAB, version como el texto 2 y ancho como 12. Forma titulo con nombre y version separados por un espacio y la letra v. Centra titulo con puntos usando ancho.",
    "sol": "nombre = \"LAB\"\nversion = \"2\"\nancho = 12\ntitulo = nombre + \" v\" + version\nprint(titulo.center(ancho, \".\"))",
    "meta": "...LAB v2...",
    "orientacion": "Separa los datos del resultado.",
    "pista": "Dentro de print llama a center sobre titulo y pasa ancho y un punto.",
    "quiz": [
      "version = \"1.0\"\ntitulo = \"LAB v\" + version\nprint(titulo)",
      "¿Qué debes editar para mostrar LAB v1.1 sin cambiar la fórmula?",
      [
        "La primera línea",
        "El nombre titulo",
        "La llamada a print"
      ],
      0,
      "Al ejecutar de nuevo se reconstruye el título con el valor inicial actualizado."
    ],
    "reflexion": "¿Qué perderías si sustituyeras ancho por 12 en la última línea?",
    "claves": [
      "El resultado actual sería igual.",
      "Un cambio posterior de ancho no se aplicaría al centrado."
    ]
  }
];
