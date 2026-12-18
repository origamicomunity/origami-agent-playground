export const lecciones = [
  {
    "titulo": "Caracteres y espacios",
    "pregunta": "¿Por qué dos títulos iguales a simple vista ocupan anchos distintos?",
    "problema": "Un compañero copia el título y añade un espacio al final. En la terminal cuesta verlo, pero al centrarlo cambia el reparto del margen.",
    "teoria": [
      "Una cadena es una secuencia de caracteres. Las comillas le indican a Python dónde empieza y acaba el texto. Los espacios dentro de ellas cuentan, incluso cuando no hay ninguna letra a su lado.",
      "Dibuja una casilla por carácter. En A B hay una A, una casilla vacía y una B. Las barras verticales del ejemplo son marcas de referencia que añadimos al texto para ver sus límites. El salto que print añade al final queda fuera de esas marcas."
    ],
    "partes": [
      [
        "print(",
        "Muestra el valor que recibe."
      ],
      [
        "\"|",
        "Abre la cadena y dibuja el borde izquierdo."
      ],
      [
        " A ",
        "Un espacio, una letra y otro espacio ocupan tres posiciones."
      ],
      [
        "|\"",
        "Cierra el borde y después la cadena."
      ],
      [
        ")",
        "Termina la llamada."
      ]
    ],
    "ejemplo": "print(\"| A |\")",
    "salida": "| A |",
    "pasos": [
      [
        "1",
        "Lee lo que hay entre comillas."
      ],
      [
        "2",
        "Conserva ambos espacios alrededor de A."
      ],
      [
        "3",
        "Escribe cinco caracteres antes del salto."
      ]
    ],
    "cambios": [
      [
        "Quita un margen",
        "print(\"|A |\")",
        "|A |",
        "Solo desaparece el espacio izquierdo."
      ],
      [
        "Deja el interior vacío",
        "print(\"||\")",
        "||",
        "Los dos límites quedan juntos."
      ]
    ],
    "error": [
      "print(\"|\", \"A\", \"|\")",
      "Aparecen dos espacios que no escribiste dentro de las cadenas.",
      "print separa argumentos. Usa sep=\"\" para que los límites se toquen con la letra."
    ],
    "puente": "Revisa si tu título de 1.1 empieza con espacios manuales. Los quitarás al centrarlo.",
    "lab": "Escribe una sola cadena con un espacio a cada lado de OK y dos bordes verticales.",
    "meta": "| OK |",
    "sol": "print(\"| OK |\")",
    "orientacion": "¿Qué queda entre cada borde y el texto?",
    "pista": "Pon los dos espacios dentro de las comillas.",
    "quiz": [
      "print(\"[ ]\")",
      "¿Cuántos caracteres hay entre los corchetes?",
      [
        "Ninguno",
        "Uno",
        "Tres"
      ],
      1,
      "Entre los dos corchetes solo está el espacio."
    ],
    "reflexion": "¿Cómo mostrarías que un título termina en dos espacios?",
    "claves": [
      "Añade un borde visible justo al final.",
      "Distingue los espacios de la cadena del salto de print."
    ]
  },
  {
    "titulo": "Medir con len()",
    "pregunta": "¿Cómo compruebas el ancho sin contar a mano?",
    "problema": "Una barra parece completa, pero el comprobador detecta un signo de menos. Puedes pedirle a Python que cuente por ti.",
    "teoria": [
      "len recibe una cadena y devuelve un número entero. Cuenta los elementos de la cadena, incluidos los espacios. Una cadena vacía tiene longitud cero. No cuenta las comillas delimitadoras.",
      "En print(len(...)) hay dos llamadas. La interior produce el número y la exterior lo muestra. Para letras simples y signos del proyecto, esa medida coincide con las columnas usadas. Algunos emojis y letras combinadas pueden ocupar un ancho visual diferente."
    ],
    "partes": [
      [
        "print(",
        "La llamada exterior espera un valor."
      ],
      [
        "len(",
        "Calcula la longitud."
      ],
      [
        "\"A B\"",
        "La cadena tiene dos letras y un espacio."
      ],
      [
        ")",
        "Devuelve el entero 3."
      ],
      [
        ")",
        "Muestra el entero."
      ]
    ],
    "ejemplo": "print(len(\"A B\"))",
    "salida": "3",
    "pasos": [
      [
        "1",
        "Forma la cadena A, espacio, B."
      ],
      [
        "2",
        "len cuenta tres elementos y devuelve 3."
      ],
      [
        "3",
        "print muestra 3 y termina la línea."
      ]
    ],
    "cambios": [
      [
        "Sin espacios",
        "print(len(\"AB\"))",
        "2",
        "Solo quedan dos letras."
      ],
      [
        "Cadena vacía",
        "print(len(\"\"))",
        "0",
        "No hay nada entre las comillas."
      ]
    ],
    "error": [
      "print(len(36))",
      "TypeError. Un entero no tiene longitud.",
      "Si quieres contar las cifras, usa len(\"36\"). Si quieres el ancho, usa 36."
    ],
    "puente": "PYTHON COMMAND CENTER mide 21 caracteres, incluidos dos espacios. En un ancho de 36 sobran 15.",
    "lab": "Mide el texto MODO LOCAL con len dentro de print. Conserva el espacio.",
    "meta": "10",
    "sol": "print(len(\"MODO LOCAL\"))",
    "orientacion": "¿Necesitas mostrar las letras o su cantidad?",
    "pista": "Coloca la cadena entre los paréntesis de len.",
    "quiz": [
      "print(len(\" A \"))",
      "¿Qué número aparece?",
      [
        "1",
        "2",
        "3"
      ],
      2,
      "Dos espacios y una letra suman tres."
    ],
    "reflexion": "¿Qué diferencia hay entre len y print?",
    "claves": [
      "len devuelve un entero.",
      "print muestra un valor en la terminal."
    ]
  },
  {
    "titulo": "Repetir un símbolo",
    "pregunta": "¿Cómo dibujas una barra de cualquier longitud?",
    "problema": "Cambiar una barra de 36 a 44 signos contando ocho pulsaciones es fácil de hacer mal. Una expresión puede representar todas las copias.",
    "teoria": [
      "El operador * cambia de significado según sus valores. Con dos números multiplica. Con una cadena y un entero repite el texto completo tantas veces como indique el entero. El resultado sigue siendo una cadena.",
      "El número indica copias, no ancho. Una copia de dos letras ocupa dos posiciones. Cero copias o una cantidad negativa producen texto vacío. print sigue añadiendo el salto de línea."
    ],
    "partes": [
      [
        "print(",
        "Recibe el resultado de la repetición."
      ],
      [
        "\"=\"",
        "Una copia ocupa un carácter."
      ],
      [
        " * ",
        "Pide repetir el texto."
      ],
      [
        "6",
        "Seis copias. Es un entero sin comillas."
      ],
      [
        ")",
        "Imprime una única cadena."
      ]
    ],
    "ejemplo": "print(\"=\" * 6)",
    "salida": "======",
    "pasos": [
      [
        "1",
        "Identifica el texto y el entero."
      ],
      [
        "2",
        "Une seis copias sin separador."
      ],
      [
        "3",
        "Muestra una sola barra de seis signos."
      ]
    ],
    "cambios": [
      [
        "Repite un patrón",
        "print(\"ab\" * 3)",
        "ababab",
        "Tres copias de dos letras miden seis."
      ],
      [
        "Cambia a números",
        "print(2 * 3)",
        "6",
        "Al no haber cadena, Python multiplica."
      ]
    ],
    "error": [
      "print(\"=\" * \"6\")",
      "TypeError. Las dos entradas son cadenas.",
      "Quita las comillas del 6 para indicar cuántas copias necesitas."
    ],
    "puente": "En 1.2A y 1.2B reemplaza una tira entera de signos por un solo signo multiplicado por 36.",
    "lab": "Forma una barra de doce guiones repitiendo un solo guion con *. No copies los doce signos.",
    "meta": "------------",
    "sol": "print(\"-\" * 12)",
    "orientacion": "¿Qué longitud tiene una copia?",
    "pista": "Cambia únicamente la cantidad de copias.",
    "quiz": [
      "print(\"3\" * 2)",
      "¿Qué muestra?",
      [
        "33",
        "6",
        "32"
      ],
      0,
      "El 3 está entre comillas. Se repite la cadena."
    ],
    "reflexion": "¿Por qué '=-' repetido 36 veces no cabe en 36 posiciones?",
    "claves": [
      "Una copia ocupa dos posiciones.",
      "36 copias miden 72. Para 36 posiciones necesitas 18."
    ]
  },
  {
    "titulo": "Unir las piezas",
    "pregunta": "¿Cómo añades bordes sin introducir espacios?",
    "problema": "Quieres distinguir los márgenes reales de los espacios que añade print cuando recibe varios argumentos.",
    "teoria": [
      "El signo + entre dos cadenas crea otra cadena con la segunda justo después de la primera. Se llama concatenación. No agrega espacios ni modifica los textos originales.",
      "En una expresión con * y +, la repetición se calcula antes que la unión. Los paréntesis permiten agrupar lo que quieres repetir. Cuando print recibe una única cadena ya formada, el separador no interviene."
    ],
    "partes": [
      [
        "print(",
        "Una llamada para el resultado final."
      ],
      [
        "\"[\" + ",
        "Inicia con el límite izquierdo."
      ],
      [
        "\"-\" * 4",
        "Forma cuatro signos antes de unir."
      ],
      [
        " + \"]\"",
        "Cierra el borde derecho."
      ],
      [
        ")",
        "Muestra seis caracteres."
      ]
    ],
    "ejemplo": "print(\"[\" + \"-\" * 4 + \"]\")",
    "salida": "[----]",
    "pasos": [
      [
        "1",
        "Calcula cuatro copias del guion."
      ],
      [
        "2",
        "Une el corchete izquierdo con la barra."
      ],
      [
        "3",
        "Agrega el derecho y muestra el resultado."
      ]
    ],
    "cambios": [
      [
        "Agrupa primero",
        "print((\"A\" + \"B\") * 2)",
        "ABAB",
        "Se repite el grupo AB."
      ],
      [
        "Sin agrupar",
        "print(\"A\" + \"B\" * 2)",
        "ABB",
        "Solo B se repite."
      ]
    ],
    "error": [
      "print(\"Ancho \" + 36)",
      "TypeError. + no puede unir directamente una cadena y un entero.",
      "Usa print(\"Ancho\", 36) para mostrar ambos valores."
    ],
    "puente": "Usa bordes temporales para inspeccionar el título. Retíralos antes de comprobar la entrega.",
    "lab": "Crea un indicador con seis signos = entre corchetes. Combina + y * en un solo argumento.",
    "meta": "[======]",
    "sol": "print(\"[\" + \"=\" * 6 + \"]\")",
    "orientacion": "¿Qué parte se repite y cuáles aparecen una sola vez?",
    "pista": "Multiplica solo el signo de igualdad.",
    "quiz": [
      "print(\"<\" + \"o\" * 2 + \">\")",
      "¿Cuál es el resultado?",
      [
        "<o><o>",
        "<oo>",
        "< o o >"
      ],
      1,
      "Primero se forman dos letras o. Los extremos se añaden una vez."
    ],
    "reflexion": "¿Qué cambiaría al pasar tres argumentos a print?",
    "claves": [
      "El separador predeterminado añade dos espacios.",
      "Con + decides cada carácter del resultado."
    ]
  },
  {
    "titulo": "Métodos de cadena",
    "pregunta": "¿Cómo transformas un texto sin reescribirlo?",
    "problema": "El nombre de una aplicación llega en minúsculas y quieres destacarlo sin copiar sus letras.",
    "teoria": [
      "Un método es una operación que pertenece a un valor. El punto permite buscar una operación en la cadena. El método upper devuelve una versión en mayúsculas. Los paréntesis ejecutan esa operación aunque no le pases argumentos.",
      "Las cadenas son inmutables. El texto de partida se conserva. Para ver el cambio debes usar el resultado que te entrega el método. Aquí lo pasamos a print, pero también podríamos medirlo con len."
    ],
    "partes": [
      [
        "print(",
        "Espera el resultado."
      ],
      [
        "\"Inicio\"",
        "La cadena de partida."
      ],
      [
        ".",
        "Busca un método del texto."
      ],
      [
        "upper()",
        "Produce una cadena en mayúsculas."
      ],
      [
        ")",
        "Muestra el resultado."
      ]
    ],
    "ejemplo": "print(\"Inicio\".upper())",
    "salida": "INICIO",
    "pasos": [
      [
        "1",
        "Lee la palabra Inicio."
      ],
      [
        "2",
        "Ejecuta upper sobre ella."
      ],
      [
        "3",
        "Entrega INICIO a print."
      ]
    ],
    "cambios": [
      [
        "Minúsculas",
        "print(\"MENU\".lower())",
        "menu",
        "lower transforma estas letras en minúsculas."
      ],
      [
        "Con números",
        "print(\"v2\".upper())",
        "V2",
        "El 2 permanece igual."
      ]
    ],
    "error": [
      "print(\"hola\".upper)",
      "Sin paréntesis muestras una referencia al método.",
      "Usa upper() para obtener el texto transformado."
    ],
    "puente": "Al centrar usarás la misma notación con punto. Esa vez el método recibirá un número.",
    "lab": "Muestra CENTRAL a partir del texto Central con upper().",
    "meta": "CENTRAL",
    "sol": "print(\"Central\".upper())",
    "orientacion": "¿Dónde termina la cadena original?",
    "pista": "Escribe el punto y upper() después de las comillas.",
    "quiz": [
      "print(\"a1\".upper())",
      "¿Qué imprime?",
      [
        "A1",
        "a1",
        "A"
      ],
      0,
      "El método transforma la letra y conserva el número."
    ],
    "reflexion": "¿Por qué hace falta el par de paréntesis después de upper?",
    "claves": [
      "El nombre identifica el método.",
      "Los paréntesis ejecutan la transformación."
    ]
  },
  {
    "titulo": "Centrar con center()",
    "pregunta": "¿Cómo se calculan los dos márgenes?",
    "problema": "Si el título cambia de longitud, los espacios manuales dejan de servir. Necesitas indicar cuánto debe medir toda la línea.",
    "teoria": [
      "center recibe el ancho total deseado. Python resta la longitud del texto y distribuye el espacio disponible a ambos lados. El resultado es otra cadena. Si el ancho es menor o igual a la longitud original, el texto no se recorta.",
      "El segundo argumento opcional cambia el espacio por un único carácter de relleno. Un punto permite ver la distribución. Si sobran posiciones impares, los márgenes difieren en una. Deja que Python decida de qué lado va la posición extra."
    ],
    "partes": [
      [
        "print(",
        "Muestra la cadena centrada."
      ],
      [
        "\"OK\"",
        "Dos letras ocupan dos lugares."
      ],
      [
        ".center(",
        "Pide centrar el texto."
      ],
      [
        "8",
        "Ancho total de ocho."
      ],
      [
        ", \".\"",
        "Rellena cada hueco con un punto."
      ],
      [
        "))",
        "Cierra primero center y luego print."
      ]
    ],
    "ejemplo": "print(\"OK\".center(8, \".\"))",
    "salida": "...OK...",
    "pasos": [
      [
        "1",
        "Resta 2 de 8. Quedan 6 posiciones."
      ],
      [
        "2",
        "Reparte tres puntos a cada lado."
      ],
      [
        "3",
        "Comprueba que la línea mide ocho."
      ]
    ],
    "cambios": [
      [
        "Sin espacio disponible",
        "print(\"MENU\".center(2, \".\"))",
        "MENU",
        "center conserva la palabra completa."
      ],
      [
        "Margen impar",
        "print(\"ABC\".center(6, \".\"))",
        ".ABC..",
        "Quedan tres huecos, uno a la izquierda y dos a la derecha."
      ]
    ],
    "error": [
      "print(\"OK\".center(8, \"--\"))",
      "TypeError. El relleno debe ser exactamente un carácter.",
      "Usa un solo guion como segundo argumento."
    ],
    "puente": "En 1.1 centra el título limpio con center(36). El relleno predeterminado son espacios.",
    "lab": "Centra OK en diez posiciones y usa puntos como relleno.",
    "meta": "....OK....",
    "sol": "print(\"OK\".center(10, \".\"))",
    "orientacion": "¿Se indican los huecos o el ancho completo?",
    "pista": "El primer argumento incluye las dos letras.",
    "quiz": [
      "print(\"SOL\".center(7, \"-\"))",
      "¿Qué se muestra?",
      [
        "-SOL-",
        "---SOL---",
        "--SOL--"
      ],
      2,
      "Siete menos tres deja cuatro huecos."
    ],
    "reflexion": "¿Por qué el ancho 36 no exige añadir 36 espacios?",
    "claves": [
      "El ancho incluye el título.",
      "Las 21 posiciones del título dejan 15 libres."
    ]
  },
  {
    "titulo": "Componer transformaciones",
    "pregunta": "¿En qué orden se aplican dos métodos?",
    "problema": "El título puede traer espacios manuales. Si los centras también, la línea medirá lo correcto pero el nombre se verá desplazado.",
    "teoria": [
      "strip() devuelve una cadena sin espacios en blanco en los extremos. Respeta los espacios interiores. Puedes encadenar otro método porque el resultado de strip sigue siendo una cadena.",
      "Lee la cadena de izquierda a derecha. Cada método trabaja con lo que devolvió el anterior. Si centras con espacios y después aplicas strip, quitas el relleno recién creado. Para medir el ancho final usa len por fuera."
    ],
    "partes": [
      [
        "print(",
        "Muestra la transformación completa."
      ],
      [
        "\"  A B \"",
        "Hay espacios en ambos extremos."
      ],
      [
        ".strip()",
        "Quedan tres caracteres."
      ],
      [
        ".center(7, \".\")",
        "Agrega dos puntos a cada lado."
      ],
      [
        ")",
        "Muestra siete caracteres."
      ]
    ],
    "ejemplo": "print(\"  A B \".strip().center(7, \".\"))",
    "salida": "..A B..",
    "pasos": [
      [
        "1",
        "Lee los seis caracteres originales."
      ],
      [
        "2",
        "Elimina dos espacios iniciales y uno final."
      ],
      [
        "3",
        "Centra los tres restantes en siete posiciones."
      ]
    ],
    "cambios": [
      [
        "Limpia al final",
        "print(len(\"AB\".center(8).strip()))",
        "2",
        "Los márgenes de espacios desaparecen."
      ],
      [
        "Limpia primero",
        "print(len(\" AB \".strip().center(8)))",
        "8",
        "La última operación reserva ocho posiciones."
      ]
    ],
    "error": [
      "print(\" X \".center(5, \".\").strip())",
      "Los puntos en los extremos impiden que strip llegue a los espacios interiores.",
      "Aplica strip antes de center."
    ],
    "puente": "Limpia los espacios manuales del título antes de centrar. Conserva los espacios entre las tres palabras.",
    "lab": "Usa strip y después center sobre el texto original para mostrar GO entre guiones en una línea de ocho.",
    "meta": "---GO---",
    "sol": "print(\"  GO \".strip().center(8, \"-\"))",
    "orientacion": "¿Qué método quita los márgenes anteriores?",
    "pista": "Encadena center(8, \"-\") después de strip().",
    "quiz": [
      "print(\" A B \".strip())",
      "¿Qué queda entre A y B?",
      [
        "Nada",
        "Un espacio",
        "Dos espacios"
      ],
      1,
      "strip solo quita blancos en los extremos."
    ],
    "reflexion": "¿Qué falla si usas strip después de centrar con espacios?",
    "claves": [
      "Los márgenes nuevos también son blancos.",
      "Limpia primero y centra después."
    ]
  },
  {
    "titulo": "Verificar el formato",
    "pregunta": "¿Cómo sabes si el marco sigue alineado al cambiar el ancho?",
    "problema": "Has cambiado las barras y el título parece centrado, pero una de las tres líneas usa el ancho antiguo. Mirar la terminal no siempre basta.",
    "teoria": [
      "Una regla que debe seguir cumpliéndose después de un cambio se llama invariante. En nuestra cabecera, ambas barras son idénticas y las tres líneas miden lo mismo. Para verificarlo, mide el texto ya transformado.",
      "len devuelve un entero. Puedes mostrar varias medidas con una sola llamada a print y compararlas a simple vista. Quita los mensajes de diagnóstico antes de entregar. Comprueba también la línea vacía y el saludo, que deben seguir intactos."
    ],
    "partes": [
      [
        "print(",
        "Muestra dos medidas separadas."
      ],
      [
        "len(\"=\" * 8)",
        "Calcula ocho copias y cuenta ocho."
      ],
      [
        ", ",
        "Separa los dos argumentos."
      ],
      [
        "len(\"OK\".center(8))",
        "Mide la línea con sus márgenes."
      ],
      [
        ")",
        "Escribe ambos números."
      ]
    ],
    "ejemplo": "print(len(\"=\" * 8), len(\"OK\".center(8)))",
    "salida": "8 8",
    "pasos": [
      [
        "1",
        "Forma una barra de ocho y mide su longitud."
      ],
      [
        "2",
        "Centra OK en ocho y mide el resultado."
      ],
      [
        "3",
        "Compara los dos ochos en la terminal."
      ]
    ],
    "cambios": [
      [
        "Anchos distintos",
        "print(len(\"-\" * 8), len(\"OK\".center(6)))",
        "8 6",
        "El título todavía usa seis."
      ],
      [
        "Texto demasiado largo",
        "print(len(\"INICIO\".center(4)))",
        "6",
        "El método no corta las letras."
      ]
    ],
    "error": [
      "print(len(print(\"OK\")))",
      "TypeError. La llamada interior imprime OK y devuelve None.",
      "Mide el texto antes de mostrarlo con print(len(\"OK\"))."
    ],
    "puente": "Cambia los tres anchos a 44. La unidad 03 mostrará cómo guardar ese número una sola vez.",
    "lab": "Muestra las longitudes de una barra de 14 signos = y del texto INICIO centrado al mismo ancho. Usa dos llamadas a len dentro de print.",
    "meta": "14 14",
    "sol": "print(len(\"=\" * 14), len(\"INICIO\".center(14)))",
    "orientacion": "¿Qué parte de la segunda medida todavía falta?",
    "pista": "Centra INICIO antes de contar.",
    "quiz": [
      "print(len(\"OK\".center(6)), len(\"*\" * 5))",
      "¿Qué medidas obtienes?",
      [
        "2 5",
        "6 6",
        "6 5"
      ],
      2,
      "El título tiene seis posiciones, la barra solo cinco."
    ],
    "reflexion": "Si las tres medidas coinciden, ¿ya sabes que la pantalla completa es correcta?",
    "claves": [
      "Comprueba también el contenido y el orden.",
      "El saludo y la fila vacía siguen siendo parte de la entrega."
    ]
  }
];
