// Cada lección conecta el ejemplo trazado con un laboratorio y una predicción independiente.
export const lecciones = [
{
  titulo:"Una expresión, un resultado", pregunta:"¿Cómo obtiene tu terminal una respuesta a partir de dos datos?",
  problema:"Sofia necesita sumar dos cantidades, conocer su diferencia y calcular su producto. Escribir cada resultado a mano obligaría a revisar toda la pantalla al cambiar los datos.",
  teoria:[
    "Una expresión es un fragmento de código que Python puede evaluar para obtener un valor. En 8 + 3, el símbolo + es el operador y los dos valores son los operandos. También puedes usar nombres que apunten a valores.",
    "Con números, + suma, - resta y * multiplica. Para restar importa el orden. Si calculas cuánto queda al gastar 3 de 8, la cuenta es 8 - 3. Invertir los nombres produce una diferencia negativa.",
    "En una asignación se evalúa primero la expresión de la derecha. Guardar el resultado te permite mostrarlo y reutilizarlo después en una comparación. Si cambias un operando más tarde, vuelve a calcular el resultado."
  ],
  partes:[["resta","Guarda la diferencia."],[" = ","Asigna el resultado de la derecha."],["primero","Cantidad de partida."],[" - ","Resta el valor de la derecha."],["segundo","Cantidad que quitas."]],
  ejemplo:"primero = 8\nsegundo = 3\nsuma = primero + segundo\nresta = primero - segundo\nproducto = primero * segundo\nprint(suma, resta, producto)",salida:"11 5 24",
  pasos:[["1 y 2","Quedan disponibles los enteros 8 y 3."],["3","Se guarda 11 en suma."],["4","La diferencia en ese orden es 5."],["5 y 6","El producto vale 24. print lee las tres respuestas."]],
  cambios:[["Invierte la resta","print(3 - 8)","-5","El signo indica que faltan cinco unidades."],["Cambia el dato después del cálculo","a = 8\ntotal = a + 3\na = 9\nprint(total)","11","La expresión se evaluó cuando a valía 8."]],
  error:['print("8" - 3)',"TypeError. El primer operando es texto.","Convierte el texto con int antes de restar."],
  puente:"En tu calculadora definirás primero y segundo una sola vez. Todas las operaciones leerán esos dos valores.",
  lab:"Define a = 9 y b = 4. Muestra en un solo print la suma, la resta y el producto de a y b en ese orden.",sol:"a = 9\nb = 4\nprint(a + b, a - b, a * b)",meta:"13 5 36",orientacion:"Separa las expresiones con comas.",pista:"Para la resta usa a - b.",
  quiz:["a = 5\nb = 8\nprint(a - b, b - a)","¿Qué se imprime?",["3 3","-3 3","-3 -3"],1,"Cambiar el orden invierte el signo."],
  reflexion:"¿Por qué conviene guardar suma antes de imprimirla?",claves:["Puedes comparar después ese resultado con el producto.","El nombre describe qué representa la cantidad."]
},
{
  titulo:"Dividir una cantidad",pregunta:"Si repartes 12 entre 3, ¿por qué aparece 4.0?",
  problema:"Una medición puede repartirse en fracciones. El número de cajas completas exige otra respuesta. Primero necesitas entender qué entrega la barra simple.",
  teoria:[
    "En una división, el valor de la izquierda es el dividendo y el de la derecha es el divisor. La pregunta 7 / 2 es cuánto corresponde a cada parte si permites fracciones.",
    "Con los enteros que usamos aquí, / devuelve un float aunque el reparto sea exacto. El resultado 4.0 representa cuatro unidades. Puedes comprobar el tipo con type sin convertir nada.",
    "Un divisor igual a cero provoca ZeroDivisionError y detiene la ejecución. Cero como dividendo sí es válido cuando el divisor es distinto de cero. Mira el lado derecho de la barra al investigar el fallo."
  ],
  partes:[["12","Cantidad total."],[" / ","Calcula el cociente con fracciones."],["3","Número de partes iguales. Debe ser distinto de cero."]],
  ejemplo:"total = 12\npartes = 3\ncociente = total / partes\nprint(cociente)\nprint(type(cociente))",salida:"4.0\n<class 'float'>",
  pasos:[["1 y 2","Reparte 12 unidades entre tres partes."],["3","Cada parte recibe 4.0."],["4 y 5","Se muestran el valor y su tipo."]],
  cambios:[["Reparto con fracción","print(7 / 2)","3.5","La fracción forma parte del resultado."],["Total vacío","print(0 / 4)","0.0","Cada parte recibe cero. El divisor es 4."]],
  error:["print(4 / 0)","ZeroDivisionError. El divisor vale cero.","Revisa el segundo dato antes de ejecutar. Más adelante aprenderás a decidir cuándo dividir."],
  puente:"Conserva la división con su fracción. El panel tendrá otra línea para contar grupos completos.",
  lab:"Asigna 15 a total y 4 a partes. Guarda total / partes en cuota e imprime cuota.",sol:"total = 15\npartes = 4\ncuota = total / partes\nprint(cuota)",meta:"3.75",orientacion:"Mira qué cantidad se reparte.",pista:"Usa una sola barra.",
  quiz:["print(8 / 2)","¿Qué representación verás?",["4","4.0","2.0"],1,"La barra simple devuelve un float con estos operandos."],
  reflexion:"¿Por qué 0 / 5 funciona y 5 / 0 se detiene?",claves:["El primero reparte una cantidad vacía entre cinco partes.","En el segundo el divisor vale cero."]
},
{
  titulo:"Grupos y sobrantes",pregunta:"¿Cuántas cajas llenas salen de 17 piezas si caben 5 en cada una?",
  problema:"No puedes enviar una fracción de caja llena. Además de saber cuántas se completan, necesitas saber cuántas piezas quedan sueltas.",
  teoria:[
    "Con enteros positivos, // cuenta los grupos completos y % calcula el resto. En 17 // 5 caben tres grupos. Esos grupos usan 15 piezas y 17 % 5 devuelve las dos que sobran.",
    "Puedes reconstruir el total multiplicando los grupos por el tamaño de cada grupo y sumando el resto. Con divisor positivo, el resto está entre cero y un valor menor que el divisor. Si vale cero, el reparto es exacto.",
    "La regla general de // es redondear el cociente hacia abajo. Con números negativos se nota la diferencia respecto de int, que descarta la fracción hacia cero. Tanto // como % fallan con divisor cero."
  ],
  partes:[["17","Piezas disponibles."],[" % ","Devuelve lo que sobra tras formar grupos."],["5","Tamaño de cada grupo."]],
  ejemplo:"total = 17\ntamano = 5\ngrupos = total // tamano\nresto = total % tamano\nprint(grupos, resto)\nprint(grupos * tamano + resto)",salida:"3 2\n17",
  pasos:[["1 y 2","Hay 17 piezas y cada caja admite 5."],["3","Tres cajas completas usan 15 piezas."],["4 y 5","Quedan dos piezas. Se muestran 3 y 2."],["6","Tres veces cinco más dos recupera el total."]],
  cambios:[["Sin sobrantes","print(20 // 5, 20 % 5)","4 0","Las cuatro cajas contienen todas las piezas."],["Hacia abajo","print(-7 // 2, int(-7 / 2))","-4 -3","El entero inferior a -3.5 es -4. Truncar hacia cero da -3."]],
  error:["print(15 % 0)","ZeroDivisionError. El tamaño del grupo vale cero.","Elige un tamaño positivo para este reparto."],
  puente:"Los resultados grupos y resto te permitirán comprobar un reparto sin redondear a mano.",
  lab:"Define total = 23 y tamano = 6. Muestra total // tamano y total % tamano en un print.",sol:"total = 23\ntamano = 6\nprint(total // tamano, total % tamano)",meta:"3 5",orientacion:"Distingue las cajas llenas de las piezas sueltas.",pista:"Usa primero // y después %.",
  quiz:["print(3 // 5, 3 % 5)","¿Qué aparece si faltan piezas para la primera caja?",["1 2","0 3","3 0"],1,"No se completa ningún grupo y sobran las tres piezas."],
  reflexion:"¿Cómo verificarías un reparto sin repetir la división?",claves:["Multiplica los grupos completos por su tamaño.","Suma el resto y compara con el total original."]
},
{
  titulo:"Potencias y signos",pregunta:"¿Qué diferencia hay entre 3 * 4 y 3 ** 4?",
  problema:"Un proceso empieza con una copia y la triplica en cada ronda. Tras cuatro rondas, sumar tres cuatro veces da una predicción equivocada.",
  teoria:[
    "La potencia a ** b usa a como base y b como exponente. Para un exponente entero positivo, multiplicas la base por sí misma tantas veces como indica el exponente. Tres elevado a cuatro equivale a 3 * 3 * 3 * 3.",
    "La base y el exponente cumplen funciones distintas. Dos elevado a tres vale ocho, mientras que tres elevado a dos vale nueve. Una base distinta de cero elevada a cero da uno.",
    "Los paréntesis aclaran si el signo negativo pertenece a la base. En -2 ** 2 primero se calcula la potencia y luego se aplica el signo. En (-2) ** 2 los dos factores son negativos."
  ],
  partes:[["3","Base que se repite."],[" ** ","Calcula una potencia."],["4","Exponente. Aquí indica cuatro factores."]],
  ejemplo:"base = 3\nrondas = 4\nprint(base * rondas)\nprint(base ** rondas)",salida:"12\n81",
  pasos:[["1 y 2","El factor es tres y hay cuatro rondas."],["3","El producto simple es 12."],["4","Las cantidades por ronda son 3, 9, 27 y 81."]],
  cambios:[["Exponente cero","print(7 ** 0)","1","Partes de una copia y aún no multiplicaste."],["Incluye el signo","print(-2 ** 2, (-2) ** 2)","-4 4","Los paréntesis cambian la base."]],
  error:["print(2 * * 3)","SyntaxError. Hay dos símbolos separados.","Escribe ** sin espacio entre los asteriscos. El símbolo ^ hace otra operación en Python."],
  puente:"Añade una línea para potencia. Usa primero como base y segundo como exponente, incluso cuando cambie el perfil.",
  lab:"Define base = 2 y rondas = 5. Muestra la potencia usando ambos nombres.",sol:"base = 2\nrondas = 5\nprint(base ** rondas)",meta:"32",orientacion:"Cada ronda duplica el resultado anterior.",pista:"Usa dos asteriscos juntos.",
  quiz:["print(2 ** 3, 3 ** 2)","¿Qué aparece?",["6 6","8 9","9 8"],1,"Dos por dos por dos da ocho. Tres por tres da nueve."],
  reflexion:"¿Qué cambia al encerrar una base negativa entre paréntesis?",claves:["El signo forma parte de la base.","Con exponente par, los factores negativos se emparejan."]
},
{
  titulo:"El orden de las operaciones",pregunta:"¿Por qué 8 + 4 / 2 no calcula el promedio?",
  problema:"Quieres el valor medio entre dos lecturas. El programa devuelve 10, un número mayor que las dos. El resultado ya te da una pista sobre la fórmula.",
  teoria:[
    "La precedencia determina qué operadores se agrupan primero. En los ejemplos de esta unidad, resuelve las expresiones entre paréntesis, luego las potencias, después *, /, // y %, y finalmente + y -. Los espacios ayudan a leer pero no alteran esa agrupación.",
    "Los operadores de suma y resta se agrupan de izquierda a derecha. Lo mismo ocurre entre los del grupo de multiplicación y división. Las potencias encadenadas se agrupan de derecha a izquierda. Cuando te cueste leer una expresión, añade paréntesis o guarda resultados parciales.",
    "Para el promedio de dos valores necesitas sumar ambos antes de dividir entre dos. Una comprobación útil es mirar si el promedio queda entre las dos lecturas, incluidos los extremos."
  ],
  partes:[["(","Abre el grupo que quieres evaluar junto."],["a + b","Suma las dos lecturas."],[")","Cierra el grupo."],[" / 2","Divide el total entre la cantidad de lecturas."]],
  ejemplo:"a = 8\nb = 4\nprint(a + b / 2)\nprint((a + b) / 2)",salida:"10.0\n6.0",
  pasos:[["1 y 2","Las lecturas son 8 y 4."],["3","Primero se divide 4 entre 2. Después se suma 8."],["4","El grupo da 12 y la división posterior da 6.0."]],
  cambios:[["Misma prioridad","print(12 / 3 * 2, 12 / (3 * 2))","8.0 2.0","Sin paréntesis, la división se agrupa primero por estar a la izquierda."],["Potencias encadenadas","print(2 ** 3 ** 2, (2 ** 3) ** 2)","512 64","Python interpreta la primera como 2 elevado a 9."]],
  error:["print((8 + 4) / 2","SyntaxError. Falta cerrar la llamada exterior.","Cada apertura necesita su cierre. Cuenta por separado el grupo y print."],
  puente:"El promedio será la octava operación de tu calculadora. Puedes calcularlo con (primero + segundo) / 2 o reutilizar suma.",
  lab:"Usa a = 14 y b = 6. Calcula el promedio con (a + b) / 2 dentro de print.",sol:"a = 14\nb = 6\nprint((a + b) / 2)",meta:"10.0",orientacion:"Identifica qué debe estar completo antes de dividir.",pista:"Agrupa la suma dentro de otro par de paréntesis.",
  quiz:["print(2 + 3 * 4 ** 2)","¿Qué valor se obtiene?",["80","50","196"],1,"La potencia da 16. Multiplica por 3 y suma 2."],
  reflexion:"¿Cómo detectarías un promedio incorrecto sin mirar el código?",claves:["Debe estar entre las dos lecturas.","Con dos lecturas iguales, el promedio debe coincidir con ambas."]
},
{
  titulo:"Comparar resultados",pregunta:"¿Cómo averigua la terminal si el reparto fue exacto?",
  problema:"Una persona entiende que un resto de cero significa que todas las piezas caben. Para que la terminal lo comunique, debes expresar esa pregunta en Python.",
  teoria:[
    "Una comparación entre estos números devuelve un booleano, True o False. Usa == para preguntar si dos valores son iguales y != para comprobar si son distintos. El signo = por sí solo asigna un valor a un nombre.",
    "Los símbolos > y < comparan cantidades de manera estricta. Con >= o <= también aceptas la igualdad. Si tu sesión permite ocho operaciones, hacer ocho cumple el límite. La prueba adecuada es 8 <= limite.",
    "Compara cantidades en tipos compatibles. El texto \"5\" y el entero 5 no son iguales. En cambio, 5 y 5.0 representan la misma cantidad. Para ordenar números recibidos como texto, conviértelos antes."
  ],
  partes:[["exacto","Guarda una respuesta lógica."],[" = ","Asigna el resultado."],["resto","Lee cuántas piezas sobraron."],[" == ","Pregunta si hay igualdad."],["0","El valor que indica que nada quedó suelto."]],
  ejemplo:"resto = 10 % 5\nexacto = resto == 0\nprint(exacto)\nprint(8 < 8, 8 <= 8)",salida:"True\nFalse True",
  pasos:[["1","Al agrupar diez de cinco en cinco no sobra nada."],["2","Comparar cero con cero produce True."],["3","Se muestra la respuesta guardada."],["4","La segunda comparación admite el límite exacto."]],
  cambios:[["Diferencia de tipos",'print("5" == 5, 5 == 5.0)',"False True","Una cifra escrita como cadena y un entero son valores distintos."],["Compara resultados","print(3 * 2 > 3 + 2, 3 != 2, 3 >= 3)","True True True","Las operaciones aritméticas se agrupan antes de las comparaciones."]],
  error:["resto = 0\nprint(resto = 0)","TypeError. print interpreta resto como un argumento con nombre que no admite.","Escribe print(resto == 0) para pasarle el resultado de una comparación."],
  puente:"En el informe final mostrarás si el producto supera a la suma y si el resto indica un reparto exacto.",
  lab:"Define resto = 2 y limite = 8. En un print compara resto == 0 y 8 <= limite.",sol:"resto = 2\nlimite = 8\nprint(resto == 0, 8 <= limite)",meta:"False True",orientacion:"La segunda prueba debe aceptar la igualdad.",pista:"Usa == para preguntar y <= para incluir el límite.",
  quiz:["n = 7\nprint(n != 7, n >= 7)","¿Qué pareja aparece?",["True False","False False","False True"],2,"Siete es igual a siete. La primera pregunta pide diferencia."],
  reflexion:"¿Cómo cambia la regla si escribes 8 < limite en vez de 8 <= limite?",claves:["Con límite 8 la primera expresión devuelve False.","La segunda admite utilizar el cupo completo."]
},
{
  titulo:"Combinar condiciones",pregunta:"¿Cuándo alcanza el cupo de una sesión activa?",
  problema:"La calculadora tiene ocho operaciones. Que el cupo alcance importa, pero también necesitas saber si la terminal terminó de arrancar.",
  teoria:[
    "Trabajaremos con expresiones que devuelven booleanos. Con and se deben cumplir las dos condiciones. Con or basta que se cumpla al menos una, incluso cuando se cumplen ambas. not invierte el valor lógico de la expresión que lo sigue.",
    "Construye primero preguntas pequeñas que puedas nombrar, como hay_cupo y en_marcha. Luego combina sus respuestas. Para saber si hay que revisar la sesión, pregunta si está apagada o si falta cupo.",
    "Entre los operadores lógicos, not se agrupa antes que and y and antes que or. Usa paréntesis cuando quieras negar una pregunta completa. Con otros tipos, and y or pueden devolver uno de sus operandos. Aquí usamos comparaciones y estados booleanos."
  ],
  partes:[["en_marcha","Primera condición. ¿Está lista la terminal?"],[" and ","Exige que ambas respuestas sean verdaderas."],["(8 <= limite)","Segunda condición. ¿Caben ocho operaciones?"]],
  ejemplo:"en_marcha = True\nlimite = 5\nhay_cupo = 8 <= limite\nprint(en_marcha and hay_cupo)\nprint(not en_marcha or not hay_cupo)",salida:"False\nTrue",
  pasos:[["1 y 2","El sistema funciona pero permite cinco operaciones."],["3","Ocho supera el cupo. hay_cupo vale False."],["4","La combinación exige ambas condiciones."],["5","Falta cupo, así que al menos una razón para revisar es verdadera."]],
  cambios:[["Tabla de verdad de and","print(True and True, True and False)\nprint(False and True, False and False)","True False\nFalse False","Las filas corresponden al primer valor True y False. Las columnas siguen el mismo orden para el segundo."],["Tabla de verdad de or","print(True or True, True or False)\nprint(False or True, False or False)","True True\nTrue False","Solo dos valores falsos producen False."]],
  error:["print(True && False)","SyntaxError. Python no usa && para combinar condiciones.","Escribe True and False."],
  puente:"Reutiliza en_marcha y limite de la unidad 04. El indicador disponible describe la sesión. En esta etapa las operaciones se muestran siempre.",
  lab:"Guarda True en activa y 6 en limite. En un print muestra activa and 8 <= limite y luego not activa or 8 > limite.",sol:"activa = True\nlimite = 6\nprint(activa and 8 <= limite, not activa or 8 > limite)",meta:"False True",orientacion:"Piensa qué pregunta responde cada comparación.",pista:"Separa las dos expresiones con una coma.",
  quiz:["print(not (True or False))","¿Qué devuelve la expresión?",["True","False","None"],1,"Primero se resuelve or y después se niega True."],
  reflexion:"¿Por qué usar or para indicar que la sesión requiere revisión?",claves:["Con un solo problema ya hay que revisar.","Una sesión inactiva o un límite insuficiente son dos causas independientes."]
},
{
  titulo:"Cortocircuito y división por cero",pregunta:"¿Cómo compruebas un reparto sin calcular un resto imposible?",
  problema:"Alguien deja el tamaño del grupo en cero. Quieres que una consulta de reparto responda False sin ejecutar 10 % 0.",
  teoria:[
    "Python evalúa and de izquierda a derecha. Si la primera condición es falsa, ya conoce el resultado lógico y omite la segunda. Con or ocurre lo contrario. Cuando la primera es verdadera, puede omitir lo que queda. A esto se le llama evaluación en cortocircuito.",
    "Para preguntar si hay reparto exacto, comprueba primero que el divisor sea distinto de cero. Solo después evalúa el resto. Si inviertes el orden, la operación peligrosa ocurre antes de poder evitarla.",
    "El cortocircuito solo protege la expresión donde lo usas. Una división anterior en otra línea se ejecutará igualmente. En la calculadora completa seguirás usando un divisor positivo. Los casos con cero se ensayan por separado en el visor y en el laboratorio."
  ],
  partes:[["b != 0","Comprueba primero si se puede dividir."],[" and ","Si la respuesta es False, termina aquí."],["a % b == 0","Solo se evalúa cuando b es distinto de cero."]],
  ejemplo:"a = 10\nb = 0\nexacto = b != 0 and a % b == 0\nprint(exacto)",salida:"False",
  pasos:[["1 y 2","El divisor recibido es cero."],["3a","b != 0 devuelve False."],["3b","and omite el cálculo del resto. Se guarda False."],["4","La impresión sí llega a ejecutarse."]],
  cambios:[["Divisor válido","a = 10\nb = 5\nprint(b != 0 and a % b == 0)","True","La primera comparación permite calcular el resto."],["Con or","b = 0\nprint(b == 0 or 10 % b != 0)","True","La primera condición ya confirma que el reparto merece revisión."]],
  error:["b = 0\nprint(10 % b == 0 and b != 0)","ZeroDivisionError. La primera expresión ya intenta calcular el resto.","Coloca la comprobación de b antes del cálculo."],
  puente:"Antes de probar un nuevo par de números, verifica el divisor. En la unidad 06 los datos vendrán de la persona que use la terminal.",
  lab:"Define a = 12 y b = 0. Muestra en un print si b != 0 y a % b == 0 usando and en ese orden.",sol:"a = 12\nb = 0\nprint(b != 0 and a % b == 0)",meta:"False",orientacion:"El resto con cero nunca debe ejecutarse.",pista:"Empieza por b != 0 and para descartar el caso imposible.",
  quiz:["b = 0\nprint(b == 0 or 9 / b > 1)","¿Qué sucede?",["ZeroDivisionError","False","True"],2,"or encuentra True y omite la división."],
  reflexion:"¿Por qué una comprobación al final del archivo no protege una división anterior?",claves:["Python ejecuta las líneas en orden.","La condición debe preceder a la operación dentro de la misma expresión lógica."]
}
];
