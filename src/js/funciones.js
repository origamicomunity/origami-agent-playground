// Cada ficha alimenta las tres secciones de la unidad y su laboratorio independiente.
export const lecciones = [
{
 titulo:"Definir y llamar",pregunta:"¿Por qué escribir una función no muestra todavía el menú?",
 problema:"En cada vuelta de la unidad 08 hay que leer varias líneas para reconocer dónde se dibuja el menú. ¿Podrías darle un nombre a esa tarea y leerlo justo donde ocurre?",
 teoria:[
 "Ya has llamado a funciones como print y len. Una función reúne instrucciones bajo un nombre. Con def puedes crear una propia. Elige un verbo que describa su tarea, por ejemplo mostrar_menu.",
 "Cuando Python llega a def, crea la función y asocia el nombre con ella. Las líneas con sangría forman el cuerpo. Python las ejecutará cuando encuentre una llamada. Los paréntesis vacíos indican que esta llamada no entrega datos.",
 "Para seguir el orden, apoya el dedo en la llamada. Salta al cuerpo, recórrelo de arriba abajo y vuelve a la instrucción que quedó pendiente. Cada nueva llamada vuelve a recorrer ese cuerpo."
 ],
 partes:[["def ","Inicia la definición."],["abrir","Nombre que usarás para llamarla."],["()","Esta función no pide argumentos."],[":","Abre el cuerpo."],['\n    print("MENÚ")',"Los cuatro espacios indican qué se ejecuta al llamar."]],
 ejemplo:'def abrir():\n    print("MENÚ")\nprint("Inicio")\nabrir()\nprint("Fin")',salida:"Inicio\nMENÚ\nFin",
 pasos:[["1","Se registra abrir. La terminal sigue vacía."],["3","Se muestra Inicio."],["4 → 2","La llamada ejecuta el cuerpo y aparece MENÚ."],["5","El control vuelve al programa y aparece Fin."]],
 cambios:[["Solo la definición",'def abrir():\n    print("MENÚ")\nprint("Fin")',"Fin","El cuerpo queda disponible para más tarde."],["Dos llamadas",'def abrir():\n    print("MENÚ")\nabrir()\nabrir()',"MENÚ\nMENÚ","Hay una sola definición y dos ejecuciones."]],
 error:['abrir()\ndef abrir():\n    print("Hola")',"NameError. La llamada ocurrió demasiado pronto.","Coloca la definición antes de la primera llamada que se ejecuta."],
 puente:"En el proyecto definirás mostrar_menu antes del while y la llamarás dentro de cada vuelta. El bucle seguirá decidiendo cuándo mostrarla.",
 lab:"Define inicio() sin parámetros para imprimir Listo. Llámala dos veces.",sol:'def inicio():\n    print("Listo")\ninicio()\ninicio()',meta:"Listo\nListo",orientacion:"Cuenta las llamadas fuera del cuerpo.",pista:"Alinea ambas llamadas con def para evitar que inicio se llame a sí misma.",
 quiz:['def aviso():\n    print("A")\nprint("B")\naviso()',"¿En qué orden aparecen las letras?",["A y B","B y A","Solo B"],1,"La primera impresión ejecutada está fuera del cuerpo."],
 reflexion:"¿Qué diferencia hay entre escribir inicio e inicio()?",claves:["El nombre permite referirse a la función.","Los paréntesis ejecutan la llamada.","Una definición puede usarse varias veces."]
},
{
 titulo:"Parámetros y argumentos",pregunta:"¿Cómo saluda la misma función a dos personas distintas?",
 problema:"Si el saludo contiene el nombre de Ana escrito a mano, tendrás que editar la función cuando llegue Leo. Necesitas decidir qué parte del mensaje cambia.",
 teoria:[
 "Un parámetro es un nombre que escribes en la definición para recibir un dato. Un argumento es lo que entregas en una llamada. En def saludar(nombre), nombre es el parámetro. En saludar(\"Ana\"), el argumento es la cadena Ana.",
 "Python evalúa el argumento antes de entrar. Puedes pasar un literal, una variable o el resultado de una expresión. La variable de fuera y el parámetro de dentro pueden tener nombres diferentes.",
 "Cada llamada recibe sus propios valores. Al volver a llamar puedes cambiar el argumento sin repetir el código que construye el saludo. Una función que espera un dato obligatorio necesita recibirlo en cada llamada."
 ],
 partes:[["def saludar(","Empieza la definición."],["nombre","Parámetro disponible dentro del cuerpo."],["):\n    print(","La tarea es mostrar el mensaje."],['"Hola", nombre)',"Usa el valor recibido en esta llamada."]],
 ejemplo:'def saludar(nombre):\n    print("Hola", nombre)\nusuario = "Ana"\nsaludar(usuario)\nsaludar("Leo")',salida:"Hola Ana\nHola Leo",
 pasos:[["3","usuario apunta al texto Ana."],["4","Se evalúa usuario y nombre recibe Ana."],["2","Se imprime Hola Ana."],["5 → 2","La segunda llamada crea un nuevo nombre con Leo."]],
 cambios:[["Una expresión como argumento",'def mostrar(dato):\n    print(dato)\nmostrar(2 + 3)',"5","La suma se resuelve antes de entrar."],["Una lista como argumento",'def contar(items):\n    print(len(items))\ncontar(["A", "B"])',"2","Dos elementos viajan dentro de una sola lista."]],
 error:['def saludar(nombre):\n    print(nombre)\nsaludar()',"TypeError. Falta el argumento obligatorio.","Entrega un nombre entre los paréntesis de la llamada."],
 puente:"La lista opciones se crea una vez. Al llamar mostrar_menu(opciones), la función puede recorrer las etiquetas que recibe.",
 lab:"Define mostrar(elementos) para recorrer la lista con for e imprimir cada elemento. Llámala con la lista de textos Uno y Dos.",sol:'def mostrar(elementos):\n    for texto in elementos:\n        print(texto)\nmostrar(["Uno", "Dos"])',meta:"Uno\nDos",orientacion:"Pasa una lista completa.",pista:"El print queda dentro del for, a ocho espacios del margen.",
 quiz:['def ver(x):\n    print(x)\na = 4\nver(a * 2)',"¿Qué recibe x?",["4","a","8"],2,"La expresión a * 2 se evalúa antes de la llamada."],
 reflexion:"En mostrar(opciones), ¿de dónde sale el valor de elementos?",claves:["opciones es el argumento de la llamada.","elementos es el parámetro de la definición.","Ambos nombres pueden señalar la misma lista."]
},
{
 titulo:"Posición, nombre y valor por defecto",pregunta:"¿Cómo sabe Python qué número representa las piezas y cuál el tamaño del grupo?",
 problema:"Repartir 17 piezas en grupos de 4 produce cuatro grupos. Intercambiar los datos produce cero grupos completos. Ambas llamadas pueden ser válidas para Python.",
 teoria:[
 "Con varios parámetros, los argumentos posicionales se asignan de izquierda a derecha. Si dos cantidades son del mismo tipo, invertirlas puede producir un resultado razonable a simple vista y equivocado para tu problema.",
 "Puedes indicar el nombre de cada parámetro en la llamada. Con piezas=17 indicas a qué parámetro va el valor. Puedes cambiar el orden de los argumentos nombrados. Coloca los posicionales primero y entrega cada parámetro una sola vez.",
 "Un valor por defecto en la definición se usa cuando omites ese argumento. Coloca los parámetros obligatorios antes de los opcionales. Empieza con valores sencillos como números o textos. Una lista usada como valor por defecto puede conservar cambios entre llamadas."
 ],
 partes:[["def grupos(","Nombre de la operación."],["piezas, ","Dato obligatorio."],["tamano=2","Si se omite se usan dos piezas por grupo."],["):\n    print(piezas // tamano)","Cuenta grupos completos."]],
 ejemplo:'def grupos(piezas, tamano=2):\n    print(piezas // tamano)\ngrupos(17)\ngrupos(tamano=4, piezas=17)',salida:"8\n4",
 pasos:[["3","Se recibe 17 y se conserva el tamaño 2."],["2","17 // 2 produce 8."],["4","Los nombres asignan 17 a piezas y 4 a tamano."],["2","Ahora hay 4 grupos completos."]],
 cambios:[["Invierte los datos",'def ver(a, b):\n    print(a // b)\nver(4, 17)',"0","Ningún grupo de 17 cabe en 4."],["Sobrescribe el valor inicial",'def marco(n=3):\n    print("=" * n)\nmarco(1)\nmarco()',"=\n===","La primera llamada no altera el valor por defecto."]],
 error:['def ver(a, b=2):\n    print(a, b)\nver(1, a=3)',"TypeError. El parámetro a recibe dos valores.","Cambia la llamada a ver(1, b=3)."],
 puente:"Cuando llames a calcular(primero, segundo), respeta el orden de las cantidades. En una prueba puedes escribir calcular(a=17, b=4) si esos son los nombres definidos.",
 lab:"Define barra(ancho=3) para imprimir signos =. Llámala primero sin argumentos y luego con ancho=5 escrito por nombre.",sol:'def barra(ancho=3):\n    print("=" * ancho)\nbarra()\nbarra(ancho=5)',meta:"===\n=====",orientacion:"El valor habitual va en la definición.",pista:"Multiplica el texto por ancho. En la segunda llamada usa el nombre del parámetro.",
 quiz:['def ver(a, b=1):\n    print(a - b)\nver(b=2, a=7)',"¿Qué aparece?",["5","-5","6"],0,"Los nombres determinan qué valor ocupa cada lugar."],
 reflexion:"¿Cuándo usarías un argumento nombrado en una calculadora?",claves:["Cuando dos números puedan confundirse.","El nombre explica el papel de cada dato.","Debe coincidir con el parámetro declarado."]
},
{
 titulo:"Devolver un resultado",pregunta:"Si ya ves el total, ¿por qué no puedes sumarle uno?",
 problema:"Tu calculadora muestra los grupos y luego necesita el mismo número para el informe. Leer una línea de la terminal para recuperarlo sería innecesario.",
 teoria:[
 "Una llamada puede producir un valor que ocupa su lugar en una expresión. return evalúa lo que tiene a la derecha, termina esa llamada y entrega el resultado a quien la hizo. Puedes guardarlo en una variable o usarlo directamente.",
 "print escribe en la terminal. Su propio valor de retorno es None. Una función que llega al final sin ejecutar un return con un valor también devuelve None. Por eso un número visible en pantalla puede no estar disponible para hacer cuentas.",
 "Para comprobar qué recibió el programa, guarda la llamada en una variable e imprime esa variable una sola vez. Si la función solo calcula, puedes decidir fuera si mostrar, comparar o reutilizar el resultado."
 ],
 partes:[["def doble(n):\n    ","Recibe un número."],["return ","Termina y entrega el resultado."],["n * 2","Expresión que se evalúa antes de volver."]],
 ejemplo:'def doble(n):\n    return n * 2\ntotal = doble(4)\nprint(total + 1)',salida:"9",
 pasos:[["3","Se pausa la asignación mientras se resuelve doble(4)."],["2","Se calcula 8 y se devuelve sin imprimir."],["3","total recibe 8."],["4","La terminal muestra 9."]],
 cambios:[["Mostrar dentro",'def doble(n):\n    print(n * 2)\nprint(doble(4))',"8\nNone","El print interior muestra 8. La función llega al final y el exterior muestra None."],["Guardar sin mostrar",'def doble(n):\n    return n * 2\ntotal = doble(4)\nprint("Fin")',"Fin","El 8 queda guardado aunque no aparezca en pantalla."]],
 error:['def doble(n):\n    print(n * 2)\nprint(doble(4) + 1)',"TypeError. No puedes sumar None y un entero.","Devuelve n * 2 en vez de imprimirlo dentro."],
 puente:"El menú podrá imprimir saludar(usuario). La función construirá el texto, y la rama del menú decidirá dónde mostrarlo.",
 lab:"Define sumar(a, b) para devolver la suma. Guarda sumar(7, 5) en total. Imprime total multiplicado por dos fuera de la función.",sol:'def sumar(a, b):\n    return a + b\ntotal = sumar(7, 5)\nprint(total * 2)',meta:"24",orientacion:"El resultado intermedio debe ser 12.",pista:"Usa return dentro de sumar y deja el print fuera.",
 quiz:['def ver():\n    print("A")\nx = ver()\nprint(x)',"¿Qué líneas aparecen?",["A","A y None","None"],1,"La función muestra A y devuelve None al terminar."],
 reflexion:"¿Por qué conviene devolver el número de grupos?",claves:["Puedes usar el número en el panel y en el informe.","Puedes probar la cuenta sin capturar texto.","La presentación queda fuera de la operación."]
},
{
 titulo:"El alcance de los nombres",pregunta:"¿Qué ocurre si dos variables se llaman igual?",
 problema:"La sesión ya usa usuario y primero. Si una herramienta utiliza los mismos nombres, ¿puede cambiar sin querer el nombre de la persona?",
 teoria:[
 "El alcance indica desde qué parte del código puedes usar un nombre. Los nombres definidos en el nivel principal del archivo son globales para ese módulo. Los parámetros y los nombres que asignas dentro de una función son normalmente locales a esa llamada.",
 "Cuando lees un nombre, Python busca primero en el ámbito local. Si allí no está definido, puede encontrarlo fuera. Si asignas un valor a un nombre dentro de la función, normalmente se trata como local en todo el cuerpo. Por eso intentar leerlo antes de asignarlo puede fallar.",
 "Reasignar un parámetro a otro número deja intacto el nombre exterior. Hay una diferencia importante con las listas. Si dos nombres apuntan a la misma lista, append modifica esa lista y el cambio se observa desde ambos lugares. Para calcular sin sorpresas, recibe los datos necesarios y devuelve el resultado."
 ],
 partes:[["def avanzar(","Crea un ámbito en cada llamada."],["n","Nombre local que recibe el número."],["):\n    n = n + 1","Asocia el nombre local al número siguiente."],["\n    return n","Entrega el nuevo número."]],
 ejemplo:'def avanzar(n):\n    n = n + 1\n    return n\nn = 3\nprint(avanzar(n))\nprint(n)',salida:"4\n3",
 pasos:[["4","El nombre exterior n vale 3."],["5 → 2","La llamada recibe 3 y reasigna su n local a 4."],["3 → 5","El primer print recibe 4."],["6","Fuera de la función n sigue valiendo 3."]],
 cambios:[["Conservar el cambio",'def avanzar(n):\n    return n + 1\nn = 3\nn = avanzar(n)\nprint(n)',"4","El programa exterior guarda el retorno."],["Modificar una lista compartida",'def anotar(h):\n    h.append("A")\nhistorial = []\nanotar(historial)\nprint(historial)',"['A']","El parámetro h y el nombre historial apuntan al mismo objeto."]],
 error:['def calcular():\n    subtotal = 7\ncalcular()\nprint(subtotal)',"NameError. subtotal solo existe dentro de calcular.","Devuelve subtotal y guarda el resultado en el programa principal."],
 puente:"La función de temperatura recibirá el valor en su parámetro. Así podrás llamarla sin crear antes una variable global celsius.",
 lab:"Define subir(n) que devuelva el siguiente número. Fuera define n = 9. Imprime subir(n) y después el n exterior en otra línea.",sol:'def subir(n):\n    return n + 1\nn = 9\nprint(subir(n))\nprint(n)',meta:"10\n9",orientacion:"Dibuja dos columnas para los dos nombres n.",pista:"Imprime el valor devuelto sin reasignarlo al n exterior.",
 quiz:['def cambiar(x):\n    x = 0\nx = 6\ncambiar(x)\nprint(x)',"¿Qué aparece?",["0","None","6"],2,"Se reasigna el parámetro local."],
 reflexion:"¿Por qué append dentro de una función puede cambiar el historial exterior?",claves:["La llamada recibe la misma lista.","append modifica su contenido.","Asignar una lista nueva al parámetro tendría otro efecto."]
},
{
 titulo:"Salir antes con return",pregunta:"¿Cómo evitas una división imposible sin detener el menú?",
 problema:"El usuario pide formar grupos de tamaño cero. Antes de calcular necesitas indicar que el reparto no tiene resultado válido y devolver el control al menú.",
 teoria:[
 "Un return puede estar dentro de un if. En cuanto se ejecuta, termina la llamada completa. Las instrucciones que siguen dentro de esa función se omiten. El programa continúa donde se había hecho la llamada.",
 "Una comprobación al inicio permite salir antes de una operación peligrosa. Puedes elegir None para indicar que no hay resultado y documentar esa decisión. En el camino válido devuelve el número calculado.",
 "Usa resultado is None cuando necesites distinguir la ausencia de resultado del número cero. Tanto None como 0 se comportan como falso en un if. Con cero piezas y cuatro por grupo hay exactamente cero grupos y esa respuesta es válida."
 ],
 partes:[["if tamano <= 0:","Detecta el caso imposible."],["\n        return None","Sale sin dividir."],["\n    return piezas // tamano","Solo se alcanza con tamaño positivo."]],
 ejemplo:'def grupos(piezas, tamano):\n    if tamano <= 0:\n        return None\n    return piezas // tamano\nprint(grupos(8, 0))\nprint(grupos(0, 4))',salida:"None\n0",
 pasos:[["5 → 2","El tamaño es cero."],["3","La llamada termina y el primer print muestra None."],["6 → 2","El tamaño es cuatro. Se omite el primer return."],["4","La división entera devuelve 0."]],
 cambios:[["Comprobar un cero",'dato = 0\nprint(dato is None)',"False","Existe un resultado numérico."],["Un camino sin retorno explícito",'def positivo(n):\n    if n > 0:\n        return n\nprint(positivo(-1))',"None","La llamada llegó al final sin ejecutar return."]],
 error:['def repartir(a, b):\n    total = a // b\n    if b == 0:\n        return None\n    return total\nprint(repartir(8, 0))',"ZeroDivisionError. La comprobación llega tarde.","Mueve la división después del retorno anticipado."],
 puente:"En calcular rechazarás piezas negativas y grupos de tamaño cero o negativo. La rama del menú seguirá mostrando Revisa las cantidades. y permitirá otra elección.",
 lab:"Define repartir(a, b). Devuelve None si b es cero o negativo y en otro caso devuelve a // b. Imprime repartir(9, 0) y repartir(9, 4) en líneas separadas.",sol:'def repartir(a, b):\n    if b <= 0:\n        return None\n    return a // b\nprint(repartir(9, 0))\nprint(repartir(9, 4))',meta:"None\n2",orientacion:"Empieza por el dato que impide dividir.",pista:"Deja el segundo return alineado con el if.",
 quiz:['def f(n):\n    if n < 1:\n        return 0\n    return 8\nprint(f(0))',"¿Qué recibe print?",["0","8","None"],0,"La primera condición se cumple y termina la llamada."],
 reflexion:"¿Por qué usar is None al revisar un reparto?",claves:["Cero grupos puede ser válido.","None representa que no hubo resultado.","Un if basado solo en el valor lógico confundiría ambos casos."]
},
{
 titulo:"Varios resultados en una lista",pregunta:"¿Cómo aprovechas una misma cuenta en el panel y en el informe?",
 problema:"Tu calculadora produce ocho números. Si imprimes cada uno dentro del cálculo, el informe pierde acceso a los grupos y al resto.",
 teoria:[
 "Una función devuelve un objeto por llamada. Ese objeto puede ser una lista con varios resultados. Antes de escribir el código, acuerda qué representa cada posición. En este ejemplo la posición 0 guarda grupos y la 1 guarda piezas sueltas.",
 "Puedes leer cada posición con índices. Si conoces la cantidad exacta de elementos, también puedes escribir dos nombres separados por una coma a la izquierda del signo igual. Python asigna los elementos en orden. Esto se llama desempaquetado.",
 "Antes de desempaquetar comprueba si la función podía devolver None. Después usa nombres descriptivos para que la impresión del informe se entienda sin recordar índices. Si cambias el orden de la lista, revisa también quién la recibe."
 ],
 partes:[["grupos, ","Recibe el primer elemento."],["resto","Recibe el segundo."],[" = ","Asigna después de resolver la llamada."],["reparto(17, 4)","Devuelve una lista con dos valores."]],
 ejemplo:'def reparto(a, b):\n    return [a // b, a % b]\ndatos = reparto(17, 4)\ngrupos, resto = datos\nprint(grupos, resto)',salida:"4 1",
 pasos:[["3","Se entregan 17 y 4."],["2","Se construye y devuelve [4, 1]."],["4","grupos recibe 4 y resto recibe 1."],["5","Se imprimen ambos números."]],
 cambios:[["Usar índices",'datos = [4, 1]\nprint(datos[1])',"1","El segundo elemento es el resto."],["Cambiar el orden de lectura",'grupos, resto = [4, 1]\nprint(resto, grupos)',"1 4","Una vez asignados puedes usar los nombres en cualquier orden."]],
 error:['a, b = [1, 2, 3]',"ValueError. Sobran elementos para los dos nombres.","Usa tres nombres o selecciona las posiciones que necesitas."],
 puente:"En el reto 9.3 devolverás ocho resultados en el orden del panel. Conservarás los nombres de la unidad 08 para reutilizar el informe y los indicadores.",
 lab:"Define par(a, b) que devuelva una lista con la suma y la resta, en ese orden. Desempaqueta par(8, 3) en suma y resta. Imprime ambos en una línea.",sol:'def par(a, b):\n    return [a + b, a - b]\nsuma, resta = par(8, 3)\nprint(suma, resta)',meta:"11 5",orientacion:"Decide qué operación ocupa la primera posición.",pista:"Usa suma, resta = par(8, 3) y luego print(suma, resta).",
 quiz:['def datos():\n    return [9, 2]\na, b = datos()\nprint(a - b)',"¿Qué valor se imprime?",["2","7","11"],1,"a recibe 9 y b recibe 2."],
 reflexion:"¿Qué problema puede causar invertir dos resultados numéricos?",claves:["La longitud de la lista puede seguir siendo correcta.","Los nombres recibirían otros valores.","Usa ejemplos con resultados distintos para detectar el cambio."]
},
{
 titulo:"Una tarea por función",pregunta:"¿Cómo pruebas una herramienta sin abrir la terminal interactiva?",
 problema:"Quieres usar la misma conversión desde el menú y desde otro programa. Si la fórmula siempre pide datos por teclado, cada uso se queda esperando una respuesta.",
 teoria:[
 "Describe el contrato de cada función en una frase. Indica los datos que recibe, el resultado que entrega y qué ocurre fuera de ella. Por ejemplo, coste recibe dos números y devuelve su producto sin leer ni imprimir nada.",
 "Separa tres tareas. La interfaz lee y convierte el texto, una función calcula y otra parte presenta el resultado. Puedes combinar funciones haciendo que el retorno de una sea el argumento de otra. En una llamada anidada se resuelve primero la llamada interior.",
 "Al reorganizar código sin cambiar su comportamiento estás refactorizando. Comprueba primero una función con datos conocidos. Después repite una sesión completa y compara las preguntas, los resultados y el historial con la versión anterior."
 ],
 partes:[["print(","La interfaz muestra el resultado final."],["etiqueta(","Convierte el número en un mensaje."],["coste(3, 4)","Primero se calcula el producto."],["))","Se completan las llamadas exteriores."]],
 ejemplo:'def coste(precio, cantidad):\n    return precio * cantidad\ndef etiqueta(total):\n    return "Total " + str(total)\nprint(etiqueta(coste(3, 4)))',salida:"Total 12",
 pasos:[["1 y 3","Quedan disponibles las dos funciones."],["5 → 2","coste devuelve el entero 12."],["4","etiqueta recibe 12 y devuelve el texto Total 12."],["5","print muestra la cadena una sola vez."]],
 cambios:[["Solo el cálculo",'def coste(p, n):\n    return p * n\nprint(coste(3, 4) == 12)',"True","La prueba compara números directamente."],["Cambiar la presentación",'def coste(p, n):\n    return p * n\nprint("Importe", coste(3, 4))',"Importe 12","La operación sigue siendo la misma."]],
 error:['def coste(p, n):\n    return p * n\nprint("Total " + coste(3, 4))',"TypeError. Se intenta concatenar texto y número.","Usa str al crear el mensaje o pasa el número como otro argumento de print."],
 puente:"El comprobador llamará a tus funciones directamente y después probará el programa completo. Una herramienta que recibe números y devuelve otro puede reutilizarse en un agente.",
 lab:"Define doble(n) para devolver el doble y siguiente(n) para devolver n más uno. Imprime siguiente(doble(4)) en una sola llamada a print.",sol:'def doble(n):\n    return n * 2\ndef siguiente(n):\n    return n + 1\nprint(siguiente(doble(4)))',meta:"9",orientacion:"Empieza por el resultado que necesita siguiente.",pista:"La llamada interior devuelve 8. La exterior recibe ese número.",
 quiz:['def sumar(n):\n    return n + 3\ndef doble(n):\n    return n * 2\nprint(doble(sumar(2)))',"¿Qué se ejecuta primero al evaluar el argumento de print?",["doble(2)","print(2)","sumar(2)"],2,"La llamada interior devuelve 5 y la exterior lo duplica."],
 reflexion:"¿Qué cambiarías para usar la calculadora desde otra aplicación?",claves:["La otra aplicación suministraría los números.","La función conservaría los cálculos y su retorno.","La nueva interfaz decidiría cómo presentar los resultados."]
}
];
