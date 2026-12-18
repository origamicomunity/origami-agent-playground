export const lecciones=[
{
 titulo:"Qué recibe otra persona",pregunta:"¿Qué tendría que copiar alguien para usar tu programa?",
 problema:"En tu equipo todo funciona. Envías main.py y la primera línea falla porque falta operaciones. Antes de corregir la fórmula, piensa en qué recibió la otra persona.",
 teoria:[
 "Una entrega reúne lo necesario para ejecutar, comprobar y entender el proyecto. En la unidad 11 separaste funciones en archivos. Esa organización te permite seguir las dependencias desde el arranque hasta la regla más pequeña.",
 "Recorre cada importación. El programa usa menu y operaciones. Las operaciones consultan validaciones. Añade las pruebas y las instrucciones que explican cómo arrancar. Los módulos incluidos en Python ya vienen con el intérprete.",
 "Trabaja sobre una copia en la carpeta entrega. Mantén fuera de ella los ejercicios, el comprobador del curso, el historial de Git, los códigos de conexión y las carpetas temporales. Una lista explícita de archivos evita depender de todo lo que haya en tu escritorio."
 ],
 partes:[["archivos = [","Empieza un inventario."],['"menu.py", ',"Presentación."],['"operaciones.py", ',"Cálculos."],['"validaciones.py"]',"Reglas que necesitan los cálculos."]],
 ejemplo:'archivos = ["menu.py", "operaciones.py"]\narchivos.append("validaciones.py")\nprint(len(archivos))\nprint(archivos[-1])',salida:"3\nvalidaciones.py",
 pasos:[["1","Se enumeran dos módulos."],["2","Al revisar operaciones aparece una dependencia adicional."],["3–4","La lista ya tiene tres nombres y se muestra el último."]],
 cambios:[["Buscar una dependencia",'print("menu.py" in ["menu.py", "pruebas.py"])',"True","in pregunta si el nombre está en la lista."],["Revisar una omisión",'print("validaciones.py" not in ["operaciones.py"])',"True","Falta un archivo que usa la calculadora."]],
 error:['import modulo_inexistente_centro12',"ModuleNotFoundError. Python no encuentra el módulo solicitado.","Comprueba su nombre y ubicación. Revisa también las importaciones del archivo que lo necesita."],
 puente:"Tu entrega tendrá seis archivos de Python dentro de centro y un README junto a esa carpeta. El proyecto anterior seguirá en la raíz del repositorio.",
 lab:"Guarda menu.py, operaciones.py y validaciones.py como textos en una lista. Imprime su longitud con len.",sol:'archivos = ["menu.py", "operaciones.py", "validaciones.py"]\nprint(len(archivos))',meta:"3",orientacion:"Cada archivo es un elemento.",pista:"Llama a len con la lista completa.",
 quiz:['archivos = ["menu.py", "operaciones.py"]\nprint("validaciones.py" in archivos)',"¿Qué aparece?",["True","False","2"],1,"La lista contiene solo los dos primeros módulos."],
 reflexion:"¿Cómo decidirías si debes incluir un archivo?",claves:["Reviso si participa en la ejecución o en las pruebas.","Incluyo las instrucciones para reproducirlas.","Excluyo información privada y cachés."]
},
{
 titulo:"Dar entrada al paquete",pregunta:"¿Qué ejecuta Python cuando escribes python -m centro?",
 problema:"Hay varios archivos y cada uno cumple una tarea. Quien recibe la carpeta necesita un punto claro desde el que iniciar la aplicación.",
 teoria:[
 "Un paquete agrupa módulos bajo un nombre. En este proyecto centro es una carpeta con un archivo __init__.py que puede quedar vacío. Python lo ejecuta al cargar el paquete. Por eso allí evitamos las preguntas y las impresiones.",
 "Desde la carpeta entrega ejecuta python -m centro en la terminal. La opción -m pide a Python que busque el módulo o paquete por nombre. Al encontrar el paquete, ejecuta centro/__main__.py como programa de entrada. El nombre lleva dos guiones bajos a cada lado de main.",
 "Copia el contenido del main.py de la 11 a __main__.py y conserva la condición de arranque. Al ejecutar el paquete, __name__ vale __main__. Al importar centro.__main__ como módulo, esa condición es falsa y el menú queda en silencio."
 ],
 partes:[["if ","Abre la condición de arranque."],["__name__","Nombre asignado por Python."],[" == ","Compara los dos nombres."],['"__main__":',"Nombre especial de la ejecución directa."],['\n    print("Inicio")',"Esta línea solo se ejecuta al arrancar."]],
 ejemplo:'print(__name__)\nif __name__ == "__main__":\n    print("Inicio")',salida:"__main__\nInicio",
 pasos:[["1","Al ejecutar este ejemplo, el nombre especial es __main__."],["2","La comparación resulta verdadera."],["3","Se entra al bloque de arranque."]],
 cambios:[["Consultar una biblioteca",'import math\nprint(math.__name__)',"math","Un módulo importado tiene su propio nombre."],["Simular una importación",'nombre = "centro.__main__"\nprint(nombre == "__main__")',"False","El nombre completo importado no coincide con el de ejecución."]],
 error:['_nombre = "centro"\nprint(_name_)',"NameError. _name_ no existe.","Para consultar el nombre que asigna Python escribe __name__."],
 puente:"Usa python -m centro desde entrega. Si ya estás dentro de centro, sube un nivel con cd .. para que Python encuentre la carpeta.",
 lab:"Ejecuta un archivo que imprima el valor de __name__ sin escribir el resultado como cadena.",sol:"print(__name__)",meta:"__main__",orientacion:"Revisa los guiones bajos.",pista:"Usa el nombre especial como argumento de print.",
 quiz:['nombre = "centro.__main__"\nif nombre == "__main__":\n    print("Menú")\nprint("Fin")',"¿Qué aparece?",["Menú","Menú y Fin","Fin"],2,"La condición es falsa."],
 reflexion:"¿Por qué dejarías __init__.py en silencio?",claves:["Se carga también durante las importaciones.","Las pruebas deben poder usar funciones sin teclado.","El menú tiene su entrada en __main__.py."]
},
{
 titulo:"Encontrar los módulos vecinos",pregunta:"¿Por qué una importación puede funcionar en tu equipo y fallar al copiar?",
 problema:"En la raíz aún tienes operaciones.py de la 11. Si el paquete usa esa copia por accidente, una prueba desde tu equipo puede ocultar que falta un archivo.",
 teoria:[
 "Dentro de centro, from .operaciones import convertir usa el punto para indicar el paquete actual. La función está en un archivo vecino. La llamada convertir(25) conserva exactamente la forma que tenía en la unidad 11.",
 "También puedes usar el nombre completo desde fuera del paquete, por ejemplo from centro.operaciones import convertir. Elige el nombre que corresponde a la ubicación desde la que estás trabajando.",
 "Al ejecutar python centro/__main__.py como archivo suelto, Python puede perder el contexto del paquete y las importaciones relativas fallan. Usa -m desde la carpeta que contiene centro. Para las bibliotecas de Python como math se mantiene la importación sin punto."
 ],
 partes:[["from ","Presenta el origen."],[".","Busca dentro del paquete actual."],["operaciones","Módulo vecino, sin extensión."],[" import convertir","Trae la función al archivo actual."]],
 ejemplo:'from math import sqrt\nprint(sqrt(25))',salida:"5.0",
 pasos:[["1","math forma parte de Python y se importa sin punto."],["2","El nombre sqrt ya está disponible en este archivo."]],
 cambios:[["Usar el módulo completo",'import math\nprint(math.sqrt(36))',"6.0","El punto de math.sqrt accede a una función del módulo."],["Dar un alias",'from math import sqrt as raiz\nprint(raiz(16))',"4.0","El origen sigue siendo math." ]],
 error:['from .operaciones import convertir',"ImportError. Este ejemplo ejecutado como archivo suelto no tiene paquete conocido.","Usa esa importación dentro de centro y ejecuta python -m centro desde entrega."],
 puente:"Revisa las importaciones de __main__.py, operaciones.py y pruebas.py. Si olvidas .validaciones, el primer error puede aparecer al cargar operaciones.",
 lab:"Trae sqrt desde math con from e imprime la raíz de 49.",sol:"from math import sqrt\nprint(sqrt(49))",meta:"7.0",orientacion:"math está incluido en Python.",pista:"No pongas un punto antes de math.",
 quiz:['from math import sqrt as raiz\nprint(raiz(9))',"¿Qué se imprime?",["3.0","9","NameError"],0,"raiz es el nombre local de sqrt."],
 reflexion:"¿Cómo detectarías una dependencia accidental de la carpeta de la 11?",claves:["Copiaría únicamente entrega a una ubicación limpia.","Ejecutaría el paquete y las pruebas desde allí.","Revisaría el primer módulo que Python no encuentra."]
},
{
 titulo:"Recorrer las cinco opciones",pregunta:"¿Por qué cinco opciones producen cuatro acciones?",
 problema:"La aplicación saluda, calcula, convierte, informa y sale. Una persona espera cinco acciones en el historial. ¿Cómo demostrarías qué debe contar?",
 teoria:[
 "Una prueba de aceptación recorre una tarea completa desde el punto de vista de quien usa el programa. Define una secuencia realista y el resultado esperado antes de ejecutarla. Esa predicción permite descubrir un fallo aunque el programa termine sin errores.",
 "Ana inicia una sesión, pide un saludo, reparte 8 piezas en grupos de 2, convierte 25 grados, consulta la información y sale. Las opciones 1 a 4 completan una herramienta. La opción 5 cierra la sesión antes de añadir un registro.",
 "Observa resultados intermedios y el cierre. Deben aparecer cuatro grupos completos, 77.0 grados Fahrenheit y cuatro acciones. La última es Consultar información. Si solo cuentas acciones, una conversión equivocada podría pasar inadvertida."
 ],
 partes:[['for op in ["1", "2", "3", "4", "5"]:',"Orden de las opciones."],['\n    if op == "5":',"Detecta la salida."],["\n        break","Termina antes de registrar."],["\n    h.append(op)","Solo las cuatro anteriores llegan aquí."]],
 ejemplo:'h = []\nfor op in ["1", "2", "3", "4", "5"]:\n    if op == "5":\n        break\n    h.append(op)\nprint(len(h), h[-1])',salida:"4 4",
 pasos:[["1","La sesión empieza vacía."],["2–5","Cada herramienta terminada agrega una entrada."],["3–4","Salir detiene el bucle."],["6","Se muestran el total y la última opción completada."]],
 cambios:[["Salir enseguida",'h = []\nprint(len(h))',"0","Abrir el menú no cuenta como acción."],["Repetir una herramienta",'h = ["1", "1"]\nprint(len(h))',"2","Cada uso completado cuenta."]],
 error:['h = []\nprint(h[-1])',"IndexError. Una sesión vacía no tiene última acción.","Comprueba si la lista tiene elementos antes de consultar la última posición."],
 puente:"La primera sesión de entrega usa Ana → 1 → 2 → 8 → 2 → 3 → 25 → 4 → 5. Los números de piezas, grupo y temperatura son respuestas dentro de una herramienta.",
 lab:"Recorre las opciones de 1 a 5 con for. Corta con break al llegar a 5. Usa append para registrar las anteriores y muestra len del historial.",sol:'h = []\nfor n in range(1, 6):\n    if n == 5:\n        break\n    h.append(n)\nprint(len(h))',meta:"4",orientacion:"Revisa el orden del registro y la salida.",pista:"El break va antes del append.",
 quiz:['h = []\nfor n in [1, 4, 5, 2]:\n    if n == 5:\n        break\n    h.append(n)\nprint(h)',"¿Qué queda?",["[1, 4, 5]","[1, 4]","[1, 4, 2]"],1,"La opción 5 termina el recorrido."],
 reflexion:"¿Qué observarías además de Acciones: 4?",claves:["Que el saludo corresponda a Ana.","Que haya cuatro grupos y 77.0 grados Fahrenheit.","Que la última herramienta sea la consulta."]
},
{
 titulo:"Demostrar la recuperación",pregunta:"¿Cómo distinguir un aviso correcto de una recuperación completa?",
 problema:"La terminal muestra un aviso al escribir frío. Si después usa una temperatura vieja o borra el historial, el aviso solo ha resuelto parte del problema.",
 teoria:[
 "Una sesión de recuperación necesita tres momentos. Primero completa una acción conocida. Después provoca un fallo. Por último utiliza otra herramienta y revisa que el programa conserve la acción anterior y registre la nueva.",
 "En la sesión de Leo se mezclan tres fallos distintos. La letra x es una opción desconocida. El divisor cero se convierte correctamente, pero incumple la regla del reparto. La palabra frío falla al convertirse a float. Cada rechazo debe devolver el control al menú.",
 "Cero grados sí es una temperatura válida. Debes obtener 32.0 grados Fahrenheit. Al salir espera dos acciones, el saludo y la conversión. Si aparecen más, busca un registro antes del continue. Si falta el saludo, comprueba dónde se inicializa el historial."
 ],
 partes:[["try:\n    n = int(t)","Intenta convertir la entrada actual."],["\nexcept ValueError:","Captura texto que no representa un entero."],["\n    continue","Descarta solo este intento."],["\nprint(n)","Solo se usa el nuevo número después de convertirlo."]],
 ejemplo:'h = []\nfor t in ["2", "x", "0"]:\n    try:\n        n = int(t)\n    except ValueError:\n        continue\n    h.append(n)\nprint(h)',salida:"[2, 0]",
 pasos:[["Primera vuelta","Se registra el 2."],["Segunda vuelta","La letra falla. El salto conserva la lista."],["Última vuelta","El cero es válido y se guarda."]],
 cambios:[["Número válido",'print(float("0") * 9 / 5 + 32)',"32.0","Cero es una entrada válida."],["Divisor rechazado",'print(8 >= 0 and 0 > 0)',"False","El tamaño de grupo debe superar cero."]],
 error:['print(float("frío"))',"ValueError. La palabra no representa una temperatura numérica.","Captura ValueError y vuelve al menú antes de registrar la conversión."],
 puente:"Prueba Leo → 1 → x → 2 → 8 → 0 → 3 → frío → 3 → 0 → 5. La última acción debe ser Convertir temperatura.",
 lab:"Recorre los textos x, 0 y 3. Convierte con int dentro de try, usa continue ante ValueError e imprime los números válidos.",sol:'for t in ["x", "0", "3"]:\n    try:\n        n = int(t)\n    except ValueError:\n        continue\n    print(n)',meta:"0\n3",orientacion:"El cero también se muestra.",pista:"Evita filtrar con if n.",
 quiz:['h = ["Saludar"]\nfor t in ["x", "0"]:\n    try:\n        n = int(t)\n    except ValueError:\n        continue\n    h.append(n)\nprint(len(h))',"¿Cuál es el total?",["1","2","3"],1,"Se conserva el saludo y se añade el cero."],
 reflexion:"¿Por qué probarías una acción válida antes y después del error?",claves:["La primera me deja un estado conocido.","La segunda demuestra que la aplicación sigue disponible.","El resumen permite comprobar que el fallo no altera el historial."]
},
{
 titulo:"Entregar pruebas repetibles",pregunta:"¿Cómo comprobar las cuentas sin recorrer el menú cada vez?",
 problema:"Otra persona cambia una línea de la fórmula. Necesita una forma rápida de saber si aún obtiene los resultados esperados.",
 teoria:[
 "Las pruebas viajan con la aplicación. Desde entrega, python -m centro.pruebas ejecuta el módulo pruebas dentro del paquete. Así usa las mismas operaciones que el programa principal sin pedir el nombre de una persona.",
 "Conserva los seis assert de la 11 y añade dos ejemplos conocidos. Comprueba que convertir(0) devuelve 32 y que calcular(8, 2) entrega cuatro grupos completos. Recuerda que el índice 4 es la quinta posición porque la primera tiene índice 0.",
 "Una comprobación debe poder fallar cuando la herramienta se equivoca. En una copia cambia una expectativa, observa el AssertionError y restaura el valor. El mensaje de éxito solo debe aparecer después de todas las comprobaciones."
 ],
 partes:[["assert ","Exige que la comparación sea verdadera."],["calcular(8, 2)","Obtiene los ocho resultados."],["[4]","Selecciona los grupos completos."],[" == 4","Compara con una respuesta conocida."]],
 ejemplo:'def grupos(a, b):\n    return a // b\nassert grupos(8, 2) == 4\nassert grupos(0, 2) == 0\nprint("OK")',salida:"OK",
 pasos:[["1–2","Se define el cálculo."],["3","Se prueba el caso habitual."],["4","Se conserva el caso de cero piezas."],["5","Las dos comprobaciones terminaron."]],
 cambios:[["Ver la quinta posición",'r = [10, 6, 16, 4.0, 4, 0, 64, 5.0]\nprint(r[4])',"4","El índice 4 apunta al quinto elemento."],["Usar un valor conocido",'assert 0 * 9 / 5 + 32 == 32\nprint("OK")',"OK","Un punto de referencia ayuda a detectar un cambio de fórmula."]],
 error:['assert 8 // 2 == 5\nprint("OK")',"AssertionError. Ocho piezas en grupos de dos forman cuatro grupos.","Revisa la expectativa y conserva la comparación correcta."],
 puente:"Para que viajar con el proyecto tenga sentido, pruebas.py importa las funciones reales. Copiar la fórmula dentro de cada assert dejaría sin probar el código que usa el menú.",
 lab:"Define grupos(a, b) con división entera. Prueba con assert los casos (8, 2) y (0, 2). Al terminar imprime OK.",sol:'def grupos(a, b):\n    return a // b\nassert grupos(8, 2) == 4\nassert grupos(0, 2) == 0\nprint("OK")',meta:"OK",orientacion:"Prueba un caso normal y una frontera.",pista:"Compara la llamada con el resultado esperado usando ==.",
 quiz:['r = [10, 6, 16, 4.0, 4, 0, 64, 5.0]\nprint(r[5])',"¿Qué muestra?",["4","5.0","0"],2,"La sexta posición contiene el resto."],
 reflexion:"¿Qué diferencia hay entre probar el módulo y probar la sesión de Ana?",claves:["El módulo comprueba funciones sin teclado.","Ana verifica la interacción y el historial.","Ambos deben usar el mismo código."]
},
{
 titulo:"Escribir un README útil",pregunta:"¿Podría una persona empezar sin preguntarte dónde abrir la terminal?",
 problema:"El programa está completo, pero la guía solo dice ejecuta Python. Quien acaba de descomprimir la carpeta todavía desconoce el directorio, el comando y qué esperar.",
 teoria:[
 "README.md es un archivo de texto que se lee antes de empezar. La extensión md corresponde a Markdown. Un signo # seguido de espacio crea el título y dos signos ## marcan una sección. El README no se ejecuta como código.",
 "Explica qué hace el programa y qué versión de Python usaste. Indica la carpeta desde la que se ejecuta cada comando. Si el comando cambia entre equipos, explica cuándo usar python3 en lugar de python. Incluye también la forma de correr las pruebas y su mensaje de éxito.",
 "Añade una sesión breve que se pueda reproducir. En los ejemplos usamos flechas para separar respuestas. Explica que cada valor se confirma con Enter. Incluye un resultado concreto para que el lector sepa si terminó bien."
 ],
 partes:[['" → "',"Separador visible entre dos entradas."],[".join(","Une los textos intercalando ese separador."],['["Ana", "1", "5"]',"Cada respuesta debe ser texto."],[")","El resultado se puede copiar como ejemplo."]],
 ejemplo:'pasos = ["Ana", "1", "5"]\nprint(" → ".join(pasos))\nprint("Acciones: 1")',salida:"Ana → 1 → 5\nAcciones: 1",
 pasos:[["1","Se escriben las entradas en orden."],["2","join crea una sola línea legible."],["3","Se muestra el cierre esperado."]],
 cambios:[["Dos líneas",'print("\\n".join(["## Pruebas", "python -m centro.pruebas"]))',"## Pruebas\npython -m centro.pruebas","El salto separa el título del comando."],["Una respuesta",'print(" → ".join(["Ana"]))',"Ana","No se agrega una flecha al final."]],
 error:['print(" → ".join(["Ana", 1, 5]))',"TypeError. join necesita textos y recibió enteros.","Escribe las opciones como cadenas o conviértelas antes de unirlas."],
 puente:"Completarás entrega/README.md con cuatro secciones. No modifiques el README general del curso. En el ejemplo de la entrega usa la sesión de Ana con las cinco opciones.",
 lab:"Usa join para unir los textos Ana, 1 y 5 con una flecha rodeada de espacios. Imprime una sola línea.",sol:'print(" → ".join(["Ana", "1", "5"]))',meta:"Ana → 1 → 5",orientacion:"Las tres entradas son textos.",pista:"El separador se escribe antes de .join.",
 quiz:['print("-".join(["A", "B", "C"]))',"¿Qué aparece?",["A-B-C","A-B-C-","ABC"],0,"El separador solo se coloca entre elementos."],
 reflexion:"¿Qué debe poder hacer alguien usando únicamente tu README?",claves:["Identificar los requisitos y abrir la carpeta correcta.","Ejecutar el programa y sus pruebas.","Reproducir una sesión y comparar el resultado."]
},
{
 titulo:"Ensayar la entrega limpia",pregunta:"¿Cómo sabes que el ZIP funciona fuera de tu carpeta?",
 problema:"Tu equipo contiene las soluciones anteriores y el servidor. La persona que recibe el ZIP tendrá únicamente lo que empaquetes.",
 teoria:[
 "Un archivo ZIP reúne varios archivos y conserva sus rutas. Al descomprimirlo debe aparecer la carpeta entrega con README.md y el paquete centro. Para esta entrega usaremos una lista cerrada de siete archivos. El comprobador del curso se queda fuera.",
 "La prueba decisiva consiste en abrir una copia limpia en otra ubicación. Desde ella ejecuta las pruebas y la aplicación usando solo las instrucciones del README. Así descubres dependencias de carpetas vecinas y nombres que solo funcionaban en tu equipo.",
 "Si corriges un archivo, el ZIP anterior conserva el contenido viejo. Vuelve a comprobar la versión y genera una nueva entrega. Revisa su nombre antes de compartirla. El comprobador guarda el archivo en tu equipo y no lo envía a nadie."
 ],
 partes:[["for nombre in archivos:","Recorre los nombres candidatos."],['\n    if nombre.endswith(".py"):',"En este ejemplo identifica archivos Python por su sufijo."],["\n        print(nombre)","Muestra los candidatos para revisarlos."]],
 ejemplo:'archivos = ["menu.py", "notas.txt", "pruebas.py"]\nfor nombre in archivos:\n    if nombre.endswith(".py"):\n        print(nombre)',salida:"menu.py\npruebas.py",
 pasos:[["1","La lista mezcla código y notas."],["2–4","Se muestra menu.py."],["Siguiente vuelta","El sufijo de las notas no coincide."],["Final","Se incluye pruebas.py. En la entrega también se necesita el README."]],
 cambios:[["Revisar el README",'print("README.md".endswith(".py"))',"False","Filtrar solo por extensión excluiría la guía."],["Elegir por nombre",'permitidos = ["menu.py", "README.md"]\nprint("privado.py" in permitidos)',"False","Una lista explícita excluye archivos inesperados aunque tengan la misma extensión."]],
 error:['archivos = ["menu.py"]\nprint(archivos[1])',"IndexError. Solo hay un archivo y su posición es 0.","Comprueba la longitud o recorre los elementos antes de usarlos."],
 puente:"La misión comprueba la misma versión que aprobaste en 12.3. El ZIP contiene el código, las pruebas y la guía, sin incluir el servidor ni el progreso personal.",
 lab:"Recorre menu.py, notas.txt y pruebas.py con for. Usa endswith para mostrar solo los nombres terminados en .py.",sol:'for nombre in ["menu.py", "notas.txt", "pruebas.py"]:\n    if nombre.endswith(".py"):\n        print(nombre)',meta:"menu.py\npruebas.py",orientacion:"La extensión incluye el punto.",pista:"Usa nombre.endswith con la cadena .py.",
 quiz:['archivos = ["menu.py", "README.md"]\nprint("pruebas.py" in archivos)',"¿Incluye las pruebas?",["True","False","No se puede saber"],1,"El archivo de pruebas no figura en el inventario."],
 reflexion:"¿Qué harías después de corregir una instrucción en el README?",claves:["Volvería a aprobar 12.3.","Generaría un nuevo ZIP con el comprobador.","Lo extraería en una carpeta limpia y seguiría la guía."]
}
];
