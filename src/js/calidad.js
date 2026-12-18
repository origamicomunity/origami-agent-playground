export const lecciones=[
{
 titulo:"Una tarea por función",pregunta:"¿Cómo saber qué hace una función sin leer todo el menú?",
 problema:"Tu terminal ya resiste entradas equivocadas. Ahora alguien quiere usar la conversión en otro programa. Si para entenderla tiene que recorrer el menú completo, ¿qué información le falta?",
 teoria:[
 "Una función es más fácil de reutilizar cuando su nombre expresa una tarea y puede trabajar con los datos que recibe. En la 10, convertir recibe grados, calcula un valor y lo devuelve. El teclado y la etiqueta Fahrenheit pertenecen a quien la llama.",
 "Describe ese acuerdo en una cadena de documentación o docstring. Es la primera instrucción del cuerpo de la función. Las comillas triples permiten escribir varias líneas. Python conserva ese texto en el atributo __doc__, que puedes consultar sin ejecutar el cálculo.",
 "Explica lo que necesita saber otra persona para usar la función. En una temperatura interesan las escalas. En un reparto interesa cuándo puede volver None. Un comentario con # sirve para aclarar una decisión del código, pero no ocupa el lugar de la docstring."
 ],
 partes:[["def convertir(c):","El nombre describe la acción y c recibe el dato."],['\n    """Convierte Celsius a Fahrenheit."""',"Esta cadena va antes de la primera cuenta."],["\n    return c * 9 / 5 + 32","La fórmula entrega un número sin imprimirlo."]],
 ejemplo:'def convertir(c):\n    """Convierte Celsius a Fahrenheit."""\n    return c * 9 / 5 + 32\nprint(convertir.__doc__)\nprint(convertir(0))',salida:"Convierte Celsius a Fahrenheit.\n32.0",
 pasos:[["1–3","Se define la función y se conserva la explicación."],["4","Se consulta el atributo sin llamar a convertir."],["5 → 3","Ahora se ejecuta la fórmula y se muestra el resultado."]],
 cambios:[["Comentario inicial",'def inicio():\n    # Muestra el menú\n    print("Menú")\nprint(inicio.__doc__)',"None","El comentario no se conserva como documentación."],["Solo consultar",'def aviso():\n    """Muestra un aviso."""\n    print("Atención")\nprint(aviso.__doc__)',"Muestra un aviso.","La consulta no ejecuta print dentro del cuerpo."]],
 error:['def doble(n):\n    return n * 2\n    """Devuelve el doble."""\nprint(doble.__doc__.upper())',"AttributeError. La cadena quedó después de return, por lo que __doc__ vale None.","Coloca la cadena inmediatamente debajo de def y antes del return."],
 puente:"En operaciones.py documentarás qué devuelve convertir y en qué casos calcular rechaza un reparto. Evita pedir datos dentro de esas funciones.",
 lab:"Define doble(n) con una docstring que explique su resultado. Devuelve el doble e imprime doble(4).",sol:'def doble(n):\n    """Devuelve el doble de n."""\n    return n * 2\nprint(doble(4))',meta:"8",orientacion:"Empieza por el contrato.",pista:"Escribe las comillas triples antes del return.",
 quiz:['def saludo():\n    """Dice hola."""\n    print("Hola")\nprint(saludo.__doc__)',"¿Qué se imprime?",["Hola","Dice hola.","Ambos"],1,"Se consulta el texto de la función sin llamarla."],
 reflexion:"¿Qué necesita saber quien reutiliza calcular?",claves:["Qué cantidades acepta.","En qué orden devuelve las ocho operaciones.","Qué significa recibir None."]
},
{
 titulo:"Anotar entradas y salidas",pregunta:"¿Escribir int junto al parámetro convierte el texto?",
 problema:"La persona que llama a calcular ve dos nombres cortos. ¿Cómo comunicar que debe entregar enteros y que podría recibir una lista o None?",
 teoria:[
 "Una anotación describe el tipo que esperas. Escribe dos puntos después del parámetro y la flecha -> antes del tipo de retorno. Los dos puntos del final de la línea siguen abriendo el cuerpo de la función.",
 "Python no convierte ni rechaza automáticamente un argumento por su anotación. Los editores pueden advertirte de un uso extraño. Tu programa sigue necesitando las conversiones y validaciones de la 10.",
 "list[str] expresa una lista de textos. La barra vertical permite alternativas. En list[int | float] | None, la parte entre corchetes describe cada número de la lista. La última alternativa indica que la función entera puede devolver None. Para una función que solo imprime usa -> None."
 ],
 partes:[["def grupos(","Inicia la firma."],["a: int, b: int","Cada parámetro lleva su propia anotación."],[") -> ","Antes de la flecha termina la lista de parámetros."],["int | None","Puede entregar un entero o señalar un rechazo."],[":","Abre el cuerpo."]],
 ejemplo:'def doble(n: int) -> int:\n    return n * 2\nprint(doble(3))\nprint(doble("3"))',salida:"6\n33",
 pasos:[["1","La firma indica que se espera un entero."],["3","El entero se multiplica."],["4","La llamada incumple el contrato. Python repite el texto dos veces."]],
 cambios:[["Conversión explícita",'def doble(n: int) -> int:\n    return n * 2\nprint(doble(int("3")))',"6","int transforma el argumento antes de la llamada."],["Retorno opcional",'def primero(datos: list[str]) -> str | None:\n    if datos:\n        return datos[0]\n    return None\nprint(primero([]))',"None","La firma contempla una lista vacía."]],
 error:['def siguiente(n: int) -> int:\n    return n + 1\nprint(siguiente("3"))',"TypeError. El signo + recibe una cadena y un entero.","Convierte la entrada antes de llamar a siguiente."],
 puente:"Anota mostrar_menu con list[str] y retorno None. Usa str para el nombre y el saludo. La conversión devuelve float y la calculadora puede rechazar el reparto.",
 lab:"Define total(a, b) con parámetros y retorno int, añade una docstring y devuelve la suma. Imprime total(3, 4).",sol:'def total(a: int, b: int) -> int:\n    """Devuelve la suma."""\n    return a + b\nprint(total(3, 4))',meta:"7",orientacion:"Revisa ambas entradas.",pista:"La flecha va después del paréntesis de cierre.",
 quiz:['def repetir(n: int) -> int:\n    return n * 3\nprint(repetir("2"))',"¿Qué aparece?",["6","TypeError","222"],2,"La anotación no convierte el argumento."],
 reflexion:"¿En qué se diferencia -> None de -> int | None?",claves:["El primero expresa que no se entrega un resultado útil.","El segundo admite un entero.","La persona que llama debe contemplar la ausencia del número."]
},
{
 titulo:"Un archivo como módulo",pregunta:"¿Cómo usar una herramienta que vive en otro archivo?",
 problema:"Hasta ahora, copiar convertir parecía suficiente. Si corriges la fórmula en una copia y olvidas la otra, los dos programas empiezan a dar resultados distintos.",
 teoria:[
 "Un archivo de Python puede actuar como módulo. Si operaciones.py está al lado de main.py, escribe import operaciones en main.py. Python busca el módulo por su nombre. La extensión .py pertenece al archivo y se omite en la instrucción.",
 "Al importar, Python ejecuta las instrucciones del nivel superior del módulo. Una definición crea una función disponible. Un print suelto muestra texto en ese mismo momento. Durante una ejecución normal, un segundo import del mismo módulo reutiliza el que ya se cargó.",
 "El punto permite acceder a un nombre dentro del módulo. En operaciones.convertir(25), operaciones indica dónde buscar, convertir es la herramienta y los paréntesis la llaman. Practicaremos primero con math, incluido en Python, para que puedas probarlo sin crear otro archivo."
 ],
 partes:[["import ","Solicita un módulo."],["math","Biblioteca matemática incluida en Python."],["\nprint(math.","Accede al espacio de nombres de math."],["sqrt","Nombre de la función de raíz cuadrada."],["(16))","Primero se calcula la raíz y después se imprime."]],
 ejemplo:'import math\nlado = math.sqrt(16)\nprint(lado)\nprint(lado + 1)',salida:"4.0\n5.0",
 pasos:[["1","El nombre math queda disponible."],["2","sqrt encuentra la raíz y devuelve un float."],["3–4","Puedes reutilizar ese resultado en otra cuenta."]],
 cambios:[["Otro nombre para el módulo",'import math as m\nprint(m.sqrt(25))',"5.0","as permite usar un nombre local más corto."],["Dos importaciones",'import math\nimport math\nprint(math.sqrt(0))',"0.0","Solo hay una instrucción de impresión."]],
 error:['import math\nprint(sqrt(9))',"NameError. import math crea el nombre math, pero sqrt no está suelto en tu archivo.","Escribe math.sqrt(9)."],
 puente:"Crea operaciones.py junto a main.py. Evita nombres de archivo como math.py porque pueden ocultar el módulo que querías importar.",
 lab:"Importa math y usa math.sqrt para mostrar la raíz de 81.",sol:"import math\nprint(math.sqrt(81))",meta:"9.0",orientacion:"La raíz cuadrada se llama sqrt.",pista:"Escribe el módulo antes del punto.",
 quiz:['import math\nprint(math.sqrt(36))',"¿Qué se imprime?",["6.0","36","Nada"],0,"La función se busca dentro de math."],
 reflexion:"¿Qué pasos harías si aparece ModuleNotFoundError al importar operaciones?",claves:["Revisaría la carpeta y el nombre real del archivo.","Comprobaría que esté guardado con extensión .py.","Usaría el nombre operaciones sin extensión en import."]
},
{
 titulo:"Importar nombres concretos",pregunta:"¿Puedes mover convertir sin cambiar cada llamada?",
 problema:"El programa ya contiene llamadas a convertir y calcular. Después de mover las definiciones, esos nombres tienen que llegar de algún lugar.",
 teoria:[
 "from operaciones import convertir crea un nombre local que apunta a la función del otro archivo. Puedes seguir escribiendo convertir(25). Si eliges import operaciones, en cambio, la llamada empieza por operaciones.",
 "Puedes traer varios nombres separados por una coma. Es preferible indicar cuáles necesitas para que otra persona encuentre su origen. Importar un solo nombre tampoco evita que se ejecute el código del nivel superior del módulo.",
 "Si más abajo vuelves a definir convertir en main.py, ese nombre apuntará a la definición local. Una prueba de operaciones podría pasar mientras el menú sigue usando una copia antigua. Mueve la definición completa y retira el duplicado."
 ],
 partes:[["from ","Indica de dónde se obtendrán los nombres."],["math","Módulo de origen."],[" import ","Introduce la selección."],["ceil, floor","Redondeo hacia arriba y hacia abajo."],["\nprint(ceil(2.1))","Se llama usando el nombre importado."]],
 ejemplo:'from math import ceil, floor\nprint(ceil(2.1))\nprint(floor(2.1))',salida:"3\n2",
 pasos:[["1","Se incorporan dos funciones distintas."],["2","ceil devuelve el entero superior más próximo."],["3","floor devuelve el inferior."]],
 cambios:[["Un alias explícito",'from math import ceil as arriba\nprint(arriba(3.2))',"4","La llamada usa el nombre elegido."],["Una definición que tapa otra",'from math import ceil\ndef ceil(n):\n    return 0\nprint(ceil(3.2))',"0","La última definición reemplaza el nombre importado."]],
 error:['from math import sqrt\nprint(math.sqrt(9))',"NameError. En este archivo solo se incorporó sqrt.","Llama a sqrt(9) directamente o cambia la importación a import math."],
 puente:"En 11.1 puedes usar from operaciones import convertir, calcular al principio de main.py. Así mantienes las llamadas de las opciones 2 y 3.",
 lab:"Trae ceil desde math con from e imprime ceil(4.1).",sol:"from math import ceil\nprint(ceil(4.1))",meta:"5",orientacion:"El nombre importado queda disponible directamente.",pista:"La línea inicial termina en import ceil.",
 quiz:['from math import floor as abajo\nprint(abajo(6.9))',"¿Qué se imprime?",["7","6","6.9"],1,"floor redondea hacia el entero inferior."],
 reflexion:"¿Cómo puede aprobar una prueba de convertir y fallar la opción 3?",claves:["La prueba usa la función del módulo.","Una definición repetida puede reemplazar el nombre en main.py.","Reviso qué función llama el menú y retiro la copia."]
},
{
 titulo:"Separar importación y arranque",pregunta:"¿Por qué importar main podría pedirte el nombre?",
 problema:"Quieres comprobar una función desde otra aplicación. Al importar el archivo aparece Nombre y la ejecución se queda esperando una respuesta.",
 teoria:[
 "Python asigna un nombre especial a cada módulo. Si ejecutas python main.py, dentro de ese archivo __name__ vale la cadena __main__. Si otro archivo hace import main, allí __name__ vale main. Los dos guiones bajos de cada lado forman parte de los nombres.",
 "La condición if __name__ == \"__main__\": permite reservar el arranque para la ejecución directa. Coloca las importaciones y definiciones fuera. Dentro quedan el perfil, las lecturas, el bucle y el resumen. Debes conservar la sangría relativa de las ramas del menú.",
 "Una importación silenciosa deja disponibles las herramientas sin imprimir ejemplos ni pedir datos. Para comprobarlo abre una terminal en la carpeta del proyecto y ejecuta python -c \"import main\". La opción -c ejecuta el texto entre comillas. Si vuelve el cursor sin mensaje, esa prueba salió bien."
 ],
 partes:[["if ","Comprueba cómo se inició el archivo."],["__name__","Nombre que asignó Python."],[" == ","Compara dos valores."],['"__main__"',"Texto de la ejecución directa."],[':\n    print("Inicio")',"Solo ocurre si la condición se cumple."]],
 ejemplo:'def iniciar():\n    print("Menú")\nif __name__ == "__main__":\n    iniciar()',salida:"Menú",
 pasos:[["1–2","Se prepara la función."],["3","El archivo se está ejecutando directamente."],["4 → 2","Se llama a iniciar y aparece el menú."]],
 cambios:[["Mirar el nombre del programa",'print(__name__)',"__main__","Al ejecutar el ejemplo directamente se usa el nombre especial."],["Mirar un módulo importado",'import math\nprint(math.__name__)',"math","El módulo conserva su nombre de importación."]],
 error:['if _name_ == "__main__":\n    print("Inicio")',"NameError. _name_ tiene un solo guion bajo a cada lado.","Escribe __name__ con dos a cada lado."],
 puente:"En 11.2 prueba las dos puertas del proyecto. Ejecutar main.py abre el programa. Importar main desde una prueba deja el teclado libre.",
 lab:"Define iniciar() para imprimir Inicio. Llámala únicamente bajo la condición de ejecución directa.",sol:'def iniciar():\n    print("Inicio")\nif __name__ == "__main__":\n    iniciar()',meta:"Inicio",orientacion:"La función se define antes del if.",pista:"Usa __name__ y la cadena entre comillas.",
 quiz:['import math\nprint(math.__name__ == "__main__")',"¿Qué muestra?",["True","False","NameError"],1,"math fue importado, no es el programa de entrada."],
 reflexion:"¿Qué líneas revisarías si import main abre el menú?",claves:["Busco input y print al margen izquierdo.","Reviso llamadas fuera de la condición de arranque.","Compruebo también qué ejecutan los módulos importados."]
},
{
 titulo:"Organizar dependencias",pregunta:"¿Quién debería decidir si un reparto es válido?",
 problema:"Si la calculadora y las pruebas copian la regla de cantidades, una modificación puede dejar dos criterios distintos para aceptar cero piezas.",
 teoria:[
 "Un módulo depende de otro cuando usa algo definido allí. Dibuja una flecha desde quien necesita la herramienta hacia quien la ofrece. En tu proyecto main usa menu y operaciones. A su vez, operaciones consulta validaciones.",
 "La regla puede expresarse como una pregunta que devuelve True o False. cantidades_validas comprueba si a es mayor o igual a cero y b es positivo. calcular traduce el rechazo en None. El menú decide qué aviso mostrar.",
 "Si validaciones importa a su vez operaciones para resolver la misma tarea, aparece un ciclo. Python podría necesitar una función antes de que el otro archivo termine de definirla. Mantén las reglas independientes del menú y pruébalas con datos simples."
 ],
 partes:[["def valido(n: int) -> bool:","Promete una respuesta lógica."],["\n    return ","Entrega la respuesta al llamador."],["n >= 0","Incluye el cero en el conjunto permitido."]],
 ejemplo:'def valido(n: int) -> bool:\n    return n >= 0\ndef doble(n: int) -> int | None:\n    if not valido(n):\n        return None\n    return n * 2\nprint(doble(-1))\nprint(doble(0))',salida:"None\n0",
 pasos:[["7 → 4 → 2","El valor negativo produce False."],["5","La negación activa el rechazo."],["8 → 4 → 2","Cero satisface la condición."],["6","El resultado numérico es cero."]],
 cambios:[["Regla demasiado estricta",'print(0 > 0, 0 >= 0)',"False True","Un solo signo cambia el límite."],["Dos requisitos",'a, b = 8, 0\nprint(a >= 0 and b > 0)',"False","El segundo requisito falla."]],
 error:['def valido(n):\n    return valido(n)\nprint(valido(1))',"RecursionError. La función se llama sin llegar a una respuesta.","Devuelve la comparación directamente. Una regla elemental puede resolverse con sus parámetros."],
 puente:"En validaciones.py solo necesitas cantidades_validas. En operaciones.py úsala antes de las ocho cuentas. main.py conserva la captura de errores del teclado.",
 lab:"Define valido(n) con anotaciones int y bool y una docstring. Acepta números desde cero. Imprime valido(0) y valido(-1) en líneas distintas.",sol:'def valido(n: int) -> bool:\n    """Acepta números no negativos."""\n    return n >= 0\nprint(valido(0))\nprint(valido(-1))',meta:"True\nFalse",orientacion:"El cero pertenece a la rama válida.",pista:"Devuelve el resultado de n >= 0.",
 quiz:['def valida(a, b):\n    return a >= 0 and b > 0\nprint(valida(0, 2), valida(2, 0))',"¿En qué orden aparecen?",["False True","True True","True False"],2,"El primer cero es una cantidad permitida. El segundo es un divisor inválido."],
 reflexion:"¿Por qué validaciones no necesita importar main?",claves:["La regla recibe dos enteros.","No necesita conocer el teclado ni el historial.","Así se evita una dependencia de vuelta al programa."]
},
{
 titulo:"Escribir pruebas con assert",pregunta:"¿Cómo dejar una comprobación que puedas repetir mañana?",
 problema:"Cada vez que cambias una fórmula, abres el menú, escribes datos y buscas una línea entre muchas. ¿Cómo verificar la misma idea con una sola instrucción?",
 teoria:[
 "Una prueba automática compara el comportamiento real con una expectativa elegida por ti. En assert convertir(0) == 32, la llamada calcula el resultado y == construye una condición. Cuando la condición es verdadera, el programa sigue sin mostrar un mensaje.",
 "Si la condición es falsa, Python interrumpe la ejecución con AssertionError. Puedes añadir un mensaje después de una coma para explicar qué caso falló. Empieza por una prueba pequeña y ejecuta el archivo tras cada cambio.",
 "Usa assert en tus pruebas. En el menú conserva if y except para manejar las entradas reales. Python puede omitir los assert al ejecutarse con optimización y una persona que escribe mal una cantidad necesita poder seguir usando el programa."
 ],
 partes:[["assert ","Comprueba una condición al ejecutar las pruebas."],["doble(3)","Llama a la herramienta real."],[" == 6","Compara con un resultado conocido."],[', "Doble de tres"',"Mensaje que acompaña el fallo."]],
 ejemplo:'def doble(n):\n    return n * 2\nassert doble(3) == 6\nassert doble(0) == 0\nprint("OK")',salida:"OK",
 pasos:[["3","El primer resultado coincide con 6."],["4","El cero también cumple el contrato."],["5","El mensaje aparece después de ambas comprobaciones."]],
 cambios:[["Comparar ausencia",'def vacio():\n    return None\nassert vacio() is None\nprint("OK")',"OK","is None identifica la ausencia de resultado."],["Una lista completa",'assert [1, 2] == [1, 2]\nprint("Iguales")',"Iguales","También se comparan el orden y los elementos."]],
 error:['assert 2 + 2 == 5, "Suma básica"\nprint("OK")',"AssertionError. La condición es falsa y la ejecución no llega al mensaje final.","Revisa la expectativa de forma independiente antes de modificar la función."],
 puente:"En pruebas.py importarás las funciones que usa el menú. Una prueba de división por cero debe comprobar que calcular devuelve None y deja el programa en marcha.",
 lab:"Define doble(n), comprueba con dos assert que doble(3) vale 6 y doble(0) vale 0. Al final imprime OK.",sol:'def doble(n):\n    return n * 2\nassert doble(3) == 6\nassert doble(0) == 0\nprint("OK")',meta:"OK",orientacion:"El éxito de assert es silencioso.",pista:"Usa == para comparar y deja print al final.",
 quiz:['assert 4 < 5\nprint("A")\nassert 0 > 1\nprint("B")',"¿Qué alcanza a imprimir antes del error?",["A","A y B","Nada"],0,"La segunda comprobación falla después de A."],
 reflexion:"¿Por qué assert convertir(25) es una prueba débil?",claves:["Solo comprueba si el resultado se considera verdadero.","Muchos números incorrectos pasarían.","Comparo el resultado con 77."]
},
{
 titulo:"Elegir casos que descubran fallos",pregunta:"¿Qué error puede pasar inadvertido aunque una prueba esté en verde?",
 problema:"Una función que siempre devuelve 77 aprueba la prueba de 25 °C. Necesitas un segundo caso que obligue a distinguir una fórmula de una constante.",
 teoria:[
 "Elige un ejemplo habitual, una frontera y un rechazo. En el reparto, 8 piezas en grupos de 2 dan 4 grupos. Cero piezas en grupos de 2 da 0. Ocho piezas en grupos de 0 deben dar None. Cada caso comprueba una decisión distinta.",
 "Una prueba unitaria llama a una función aislada. Una prueba de integración verifica que varias partes colaboran. Puedes acertar en calcular y tener una opción del menú que ignore su retorno. Por eso repetirás las sesiones completas de la 10.",
 "Para saber si una prueba detecta un fallo, cambia temporalmente una regla en una copia, ejecuta la prueba y observa qué comprobación se rompe. Restaura el código correcto y comprueba de nuevo. Una prueba de regresión conserva el ejemplo que detectó el defecto."
 ],
 partes:[["assert grupos(8, 2) == 4","Caso habitual."],["\nassert grupos(0, 2) == 0","Frontera válida."],["\nassert grupos(8, 0) is None","Rechazo previsto."]],
 ejemplo:'def grupos(a, b):\n    if b <= 0:\n        return None\n    return a // b\nassert grupos(8, 2) == 4\nassert grupos(0, 2) == 0\nassert grupos(8, 0) is None\nprint("3 casos")',salida:"3 casos",
 pasos:[["5","Se prueba el reparto habitual."],["6","Cero piezas sigue siendo un resultado numérico."],["7","Se evita dividir entre cero."],["8","El mensaje confirma que se alcanzó el final."]],
 cambios:[["Una sola prueba insuficiente",'def convertir(c):\n    return 77\nassert convertir(25) == 77\nprint("OK")',"OK","La coincidencia no demuestra que la fórmula sea correcta."],["Otro punto conocido",'def convertir(c):\n    return c * 9 / 5 + 32\nassert convertir(-40) == -40\nprint("OK")',"OK","Las escalas coinciden en este punto."]],
 error:['def convertir(c):\n    return 77\nassert convertir(25) == 77\nassert convertir(0) == 32',"AssertionError. La segunda prueba descubre el retorno constante.","Calcula el resultado con el parámetro y conserva los dos casos."],
 puente:"La misión revisará tus pruebas y repetirá las siete sesiones anteriores. Importar operaciones en silencio también forma parte del comportamiento esperado.",
 lab:"Define grupos(a, b). Devuelve None si b es menor o igual a cero, o el cociente entero en otro caso. Escribe tres assert para (8, 2), (0, 2) y (8, 0). Imprime 3 casos.",sol:'def grupos(a, b):\n    if b <= 0:\n        return None\n    return a // b\nassert grupos(8, 2) == 4\nassert grupos(0, 2) == 0\nassert grupos(8, 0) is None\nprint("3 casos")',meta:"3 casos",orientacion:"Cambia una entrada en cada caso.",pista:"Usa is None para el divisor cero.",
 quiz:['def f(n):\n    return 4\nassert f(2) == 4',"Si f debe duplicar números, ¿qué prueba revela el defecto?",["assert f(2) == 4","assert f(0) == 0","assert f(2) > 0"],1,"Un retorno constante falla con cero."],
 reflexion:"¿Qué revisarías si pruebas.py pasa pero el menú sigue fallando?",claves:["Qué función importa el menú.","Los datos que envía y el uso del retorno.","La sesión completa que reproduce el fallo."]
}
];
