export const lecciones=[
{
 titulo:"Leer el rastro del error",pregunta:"¿Por qué desaparece el menú al escribir ocho?",
 problema:"En la unidad 09 podías escribir x en el menú y volver a elegir. En Piezas, la misma x cierra el programa. El teclado hizo lo mismo en ambos casos. ¿Qué instrucción cambió?",
 teoria:[
 "input entrega texto. El menú compara ese texto con opciones conocidas. La calculadora intenta construir un entero antes de hacer la primera cuenta. Si int recibe una palabra, Python interrumpe esa instrucción y genera una excepción llamada ValueError.",
 "Cuando nadie atiende la excepción, Python muestra el recorrido de llamadas o traceback. Empieza por la última línea para identificar el tipo y el dato. Sube hasta la última referencia a tu archivo y busca el número de línea. Si ves varias llamadas, vuelve hacia arriba para descubrir de dónde llegó el dato.",
 "Una instrucción interrumpida no completa su asignación. En piezas = int(texto), primero debe terminar int. Si falla y piezas ya tenía un valor, ese valor viejo sigue ahí. En el ejemplo separamos la lectura de la conversión para localizar el punto de fallo."
 ],
 partes:[["piezas","Nombre que recibirá el resultado."],[" = ","Se asigna después de evaluar el lado derecho."],["int(","Intenta construir un entero."],["texto","El valor que debes comparar con el dato del mensaje."],[")","Si se produce una excepción, la asignación queda sin completar."]],
 ejemplo:'texto = "007"\nprint(texto)\npiezas = int(texto)\nprint(piezas)',salida:"007\n7",
 pasos:[["1–2","El texto conserva sus dos ceros iniciales."],["3","La conversión obtiene el entero 7."],["4","El entero se muestra sin ceros a la izquierda."]],
 cambios:[["Signo y espacios",'print(int("  -3  "))',"-3","Un signo y espacios exteriores son válidos."],["Comparar como texto",'print("007" == "7")\nprint(int("007") == 7)',"False\nTrue","La representación escrita cambia aunque el valor numérico coincida."]],
 error:['texto = "ocho"\npiezas = int(texto)\nprint("Fin")',"ValueError. La última línea incluye 'ocho' y la referencia a la línea 2 señala int.","Repite con 8. Si aparece Fin, ya localizaste el paso que necesitas proteger."],
 puente:"Prueba el caso en una copia de la 09. Anota la opción, el dato y la línea de main.py. Esos tres datos permiten repetir el fallo después de repararlo.",
 lab:"Lee una línea con input() sin mensaje. Conviértela con int y muestra el entero.",datos:["007"],sol:'texto = input()\nprint(int(texto))',meta:"7",orientacion:"Compara el texto inicial con el número.",pista:"Convierte antes de imprimir.",
 quiz:['print("A")\nn = int("x")\nprint("B")',"Antes del rastro del error, ¿qué llegó a imprimir el programa?",["A","B","A y B"],0,"La segunda línea interrumpe la ejecución."],
 reflexion:"¿Cómo localizarías un fallo dentro de una función llamada por el menú?",claves:["Leo el tipo y el dato al final.","Busco la línea de la función donde falló.","Identifico la llamada y repito las mismas entradas."]
},
{
 titulo:"Texto, número y regla",pregunta:"¿Por qué 2.5 sirve para Celsius y falla en Piezas?",
 problema:"Una persona introduce 2.5 como cantidad. Otra escribe -2.5 como temperatura. Antes de aceptar o rechazar el dato, necesitas decidir qué representa.",
 teoria:[
 "La conversión responde si Python puede interpretar el texto. int espera una representación entera. float admite una parte decimal con punto. Incluso el texto 2.0 falla con int porque contiene un punto. float también entiende enteros escritos sin punto.",
 "Después viene la regla de la herramienta. El texto -3 se convierte perfectamente en entero. Un reparto de -3 piezas se rechaza por su significado. Una temperatura de -3 grados sí tiene sentido.",
 "Convertir primero a float y después a int descarta la fracción hacia cero. Si alguien escribió 2.9 piezas, cambiar el pedido a 2 en silencio oculta el problema. En esta unidad mantenemos la entrada original y avisamos cuando no corresponde."
 ],
 partes:[["celsius","Guardará un número que permite fracciones."],[" = ","Espera a que termine la conversión."],["float(","Admite signo y punto decimal."],['"-2.5"',"El signo forma parte del texto."],[")","Produce el número -2.5."]],
 ejemplo:'texto = "-3"\nn = int(texto)\nprint(n)\nprint(n >= 0)',salida:"-3\nFalse",
 pasos:[["1","Se recibe texto."],["2","El signo es válido para int."],["3–4","La conversión funcionó y la regla de piezas falló."]],
 cambios:[["El mismo texto con dos tipos",'print(int("2"), float("2"))',"2 2.0","Los valores son equivalentes y se muestran de forma distinta."],["La fracción perdida",'print(int(float("2.9")))',"2","La parte decimal se descarta sin pedir confirmación."]],
 error:['print(float("2,5"))',"ValueError. float no interpreta la coma como separador decimal.","Usa punto para este programa. En la práctica se mostrará un aviso y podrás intentarlo otra vez."],
 puente:"Conserva int para ambas cantidades y float para Celsius. La función calcular seguirá decidiendo si dos enteros forman un reparto válido.",
 lab:"Lee una temperatura con input() sin mensaje y muestra su valor con float.",datos:["-2.5"],sol:"print(float(input()))",meta:"-2.5",orientacion:"Necesitas conservar la fracción.",pista:"Usa float directamente sobre el texto.",
 quiz:['print(float("3"))\nprint(int("3.0"))',"¿Qué sucede?",["3.0 y 3","3.0 y luego ValueError","Solo 3"],1,"La segunda conversión recibe texto con punto."],
 reflexion:"¿Qué diferencia hay entre escribir cero y escribir 0 en Por grupo?",claves:["La palabra falla al convertirse.","El dígito se convierte en entero.","Un grupo de tamaño 0 se rechaza antes de dividir."]
},
{
 titulo:"Capturar ValueError",pregunta:"¿Cómo dar una respuesta cuando falla la conversión?",
 problema:"El mensaje técnico sirve para investigar. La persona que está usando la terminal necesita saber qué dato puede corregir y seguir trabajando.",
 teoria:[
 "try abre un bloque que Python intenta ejecutar de arriba abajo. Si todas sus instrucciones terminan, se salta el bloque except y continúa debajo. Si aparece una excepción, se abandonan las instrucciones restantes del try.",
 "except ValueError atiende una excepción de ese tipo. La sangría marca el aviso que se ejecutará. Al terminar el aviso se sigue debajo del conjunto. Python no vuelve automáticamente a pedir el dato.",
 "Protege solo la operación que puede fallar de la forma prevista. Una variable mal escrita puede generar NameError. Un except sin tipo ocultaría ese defecto bajo un mensaje engañoso sobre el teclado."
 ],
 partes:[["try:","Empieza la zona protegida."],['\n    n = int("x")',"Esta conversión falla."],["\nexcept ValueError:","Alineado con try. Comprueba el tipo de excepción."],['\n    print("Revisa")',"Solo se ejecuta al capturar el fallo."]],
 ejemplo:'try:\n    n = int("x")\n    print(n)\nexcept ValueError:\n    print("Revisa")\nprint("Fin")',salida:"Revisa\nFin",
 pasos:[["1–2","La conversión genera ValueError."],["3","Se salta la impresión del número."],["4–5","El tipo coincide y aparece el aviso."],["6","La ejecución continúa debajo."]],
 cambios:[["Dato válido",'try:\n    print(int("5"))\nexcept ValueError:\n    print("Error")',"5","Se omite el aviso."],["Texto vacío",'try:\n    print(int(""))\nexcept ValueError:\n    print("Vacío")\nprint("Menú")',"Vacío\nMenú","Pulsar Enter sin escribir entrega texto vacío."]],
 error:['try:\n    print(int("dos"))\nexcept TypeError:\n    print("Error")',"ValueError. El tipo indicado en except no coincide.","Usa except ValueError para el texto incompatible con int."],
 puente:"En la opción 3 vas a proteger la lectura y la conversión de Celsius. Mantén convertir fuera del try para distinguir un error del teclado de un fallo en la fórmula.",
 lab:"Lee con int(input()) dentro de try. Imprime el entero si funciona y Error si capturas ValueError.",datos:["x"],sol:'try:\n    print(int(input()))\nexcept ValueError:\n    print("Error")',meta:"Error",orientacion:"Ubica la conversión dentro del bloque protegido.",pista:"Alinea except con try y escribe dos puntos en ambos.",
 quiz:['try:\n    int("a")\n    print("A")\nexcept ValueError:\n    print("B")\nprint("C")',"¿Qué letras aparecen?",["A y C","B","B y C"],2,"Se abandona el try y después del aviso se sigue con C."],
 reflexion:"¿Por qué conviene indicar ValueError en lugar de capturar cualquier fallo?",claves:["Conozco el error que espero.","Un defecto distinto debe seguir siendo visible.","El aviso debe corresponder al problema real."]
},
{
 titulo:"La ruta de éxito con else",pregunta:"¿Qué pasa si imprimes un número que nunca llegó a guardarse?",
 problema:"Tras un aviso, el programa intenta usar n. Si es la primera vuelta puede fallar. Si ya hubo otra, incluso podría mostrar el dato de otra persona.",
 teoria:[
 "El bloque else de un try se ejecuta cuando el bloque protegido termina normalmente. Va después de except, a su misma altura. Puedes colocar allí el trabajo que necesita una conversión exitosa.",
 "En un if, else depende de que la condición sea falsa. Aquí depende de que el try termine sin excepción ni salto. El número cero también llega al else porque int pudo construirlo.",
 "Una excepción dentro del else queda fuera del try anterior. Esto ayuda a localizar un fallo del cálculo sin culpar al dato escrito. Debajo de ambos bloques coloca solo las instrucciones que tengan sentido en las dos rutas."
 ],
 partes:[["try:\n    n = int(texto)","La asignación puede interrumpirse."],['\nexcept ValueError:\n    print("Error")',"Ruta de fallo."],["\nelse:","Ruta en la que terminó la conversión."],["\n    print(n * 2)","Solo aquí necesitas el nuevo valor."]],
 ejemplo:'n = 8\ntry:\n    n = int("x")\nexcept ValueError:\n    print("Error")\nelse:\n    print(n * 2)\nprint(n)',salida:"Error\n8",
 pasos:[["1","Ya existe un valor anterior."],["3","El nuevo valor nunca se asigna."],["4–7","Se imprime el aviso y se omite el doble."],["8","La última línea demuestra que el 8 anterior sigue ahí."]],
 cambios:[["Cero válido",'try:\n    n = int("0")\nexcept ValueError:\n    print("Error")\nelse:\n    print(n + 1)',"1","El else depende del éxito de int."],["Sin dato nuevo",'try:\n    n = int("")\nexcept ValueError:\n    print("Error")\nelse:\n    print(n)',"Error","La rama que usa n se omite."]],
 error:['try:\n    n = int("x")\nexcept ValueError:\n    print("Error")\nprint(n)',"NameError. La asignación falló y n todavía no existe.","Mueve print(n) a un else alineado con except."],
 puente:"En la calculadora, la llamada a calcular necesita dos lecturas correctas. Puedes aislar la ruta de éxito con else o salir de esa vuelta con continue, que verás enseguida.",
 lab:"Convierte una entrada a entero en try. Muestra Error ante ValueError y usa else para imprimir el doble.",datos:["4"],sol:'try:\n    n = int(input())\nexcept ValueError:\n    print("Error")\nelse:\n    print(n * 2)',meta:"8",orientacion:"El cálculo depende de que n exista.",pista:"Coloca else después de la rama de error.",
 quiz:['n = 6\ntry:\n    n = int("")\nexcept ValueError:\n    print(n)',"¿Qué muestra?",["6","0","None"],0,"La asignación interrumpida conserva el valor anterior."],
 reflexion:"¿Por qué un dato viejo puede ser más difícil de detectar que un NameError?",claves:["El programa sigue funcionando.","El resultado parece razonable pero pertenece a otra vuelta.","Pruebo una entrada válida seguida de una inválida."]
},
{
 titulo:"Comunicar un rechazo con None",pregunta:"¿Cómo distinguir cero piezas de un dato ausente?",
 problema:"Si una función devuelve 0 para señalar un fallo, la calculadora pierde la posibilidad de aceptar cero piezas. Necesitas dos resultados distintos.",
 teoria:[
 "En la 09 calcular devolvía una lista al aceptar un reparto y None al rechazarlo. Ese acuerdo entre la función y quien la llama se llama contrato. Puedes aplicar la misma idea a una conversión.",
 "return None termina la llamada y entrega un valor que expresa ausencia de resultado. La función puede dejar el mensaje a cargo del menú. Así una prueba puede llamar a la función sin teclado ni pantalla.",
 "En una condición, tanto 0 como None se consideran falsos. Comprueba explícitamente si el resultado is None antes de utilizarlo. Si usas is not None también aceptarás el cero."
 ],
 partes:[["def entero(texto):","Recibe una cadena."],["\n    try:\n        return int(texto)","Se evalúa int antes de devolver."],["\n    except ValueError:","Se llega aquí si la conversión falla."],["\n        return None","Señal que el menú puede reconocer."]],
 ejemplo:'def entero(texto):\n    try:\n        return int(texto)\n    except ValueError:\n        return None\nprint(entero("0"))\nprint(entero("x"))',salida:"0\nNone",
 pasos:[["1–5","Queda definida la función."],["6 → 3","El primer argumento produce el entero cero."],["7 → 3 → 5","La segunda conversión falla y vuelve None."]],
 cambios:[["Un cero disponible",'n = 0\nprint(n is not None)',"True","Hay resultado."],["Sin resultado",'n = None\nprint(n is None)',"True","La comparación identifica la señal acordada."]],
 error:['n = None\nprint(n + 1)',"TypeError. None no admite una suma con un entero.","Comprueba n is not None antes de sumar."],
 puente:"En 10.3 conserva la función calcular que ya escribiste. El menú va a reaccionar a None antes de registrar una operación.",
 lab:"Define entero(texto). Devuelve int(texto) o None ante ValueError. Imprime entero(input()).",datos:["0"],sol:'def entero(texto):\n    try:\n        return int(texto)\n    except ValueError:\n        return None\nprint(entero(input()))',meta:"0",orientacion:"Separa la conversión de la impresión.",pista:"Coloca los dos return dentro de la función.",
 quiz:['n = 0\nif n is not None:\n    print("Dato")\nelse:\n    print("Falta")',"¿Qué se imprime?",["Falta","Dato","Nada"],1,"Cero es un valor disponible."],
 reflexion:"¿Qué información se perdería si entero devolviera 0 ante un error?",claves:["No podría distinguir el fallo de un cero escrito.","El menú podría contar un intento incorrecto.","None conserva esa diferencia."]
},
{
 titulo:"Volver al menú con continue",pregunta:"¿Cómo descartar un intento sin cerrar la sesión?",
 problema:"Si alguien escribe ocho en Piezas, pedir a continuación Por grupo puede confundirlo. El siguiente dato debería ser una nueva opción del menú.",
 teoria:[
 "continue abandona lo que queda de la vuelta actual del bucle más cercano. En un for se intenta tomar el siguiente elemento. En un while se evalúa de nuevo la condición. Si sigue siendo verdadera, vuelve a ejecutarse el inicio del cuerpo.",
 "Cuando el aviso y continue están dentro del except, el salto ocurre solo ante la excepción. Las conversiones correctas siguen hasta el cálculo. break, en cambio, abandona el bucle por completo y llevaría al resumen de salida.",
 "Coloca las dos lecturas de la calculadora en el mismo try. Si la primera falla se omite la segunda. Si falla la segunda, la primera ya se realizó, pero el salto impide usar una pareja incompleta. En la próxima visita pedirás ambas de nuevo."
 ],
 partes:[["for texto in datos:","Una vuelta por elemento."],["\n    try:\n        n = int(texto)","Intenta convertir el dato actual."],["\n    except ValueError:\n        continue","Omite el resto de esta vuelta."],["\n    print(n)","Solo llegan aquí conversiones correctas."]],
 ejemplo:'for texto in ["2", "x", "4"]:\n    try:\n        n = int(texto)\n    except ValueError:\n        continue\n    print(n)\nprint("Fin")',salida:"2\n4\nFin",
 pasos:[["Primera vuelta","Se muestra 2."],["Segunda vuelta","El salto evita imprimir otra vez el 2."],["Tercera vuelta","Se imprime 4."],["Al terminar","Fin aparece una vez fuera del bucle."]],
 cambios:[["Cambiar a break",'for t in ["1", "x", "3"]:\n    try:\n        print(int(t))\n    except ValueError:\n        break',"1","El bucle termina antes del 3."],["Saltar dos intentos",'for t in ["x", "", "3"]:\n    try:\n        n = int(t)\n    except ValueError:\n        continue\n    print(n)',"3","El tercer dato sigue disponible."]],
 error:['def leer():\n    try:\n        return int("x")\n    except ValueError:\n        continue',"SyntaxError. continue está fuera de un bucle en esta función.","Devuelve None y deja el salto en el bucle que hizo la llamada."],
 puente:"La opción 5 conserva break. Los datos inválidos usan continue antes de historial.append. El nombre y las acciones anteriores se conservan.",
 lab:"Con for y range(3), lee tres líneas. Convierte cada una con int, salta los ValueError con continue e imprime solo los enteros.",datos:["x","2","5"],sol:'for i in range(3):\n    try:\n        n = int(input())\n    except ValueError:\n        continue\n    print(n)',meta:"2\n5",orientacion:"Protege cada vuelta por separado.",pista:"El try está dentro del for y el continue dentro del except.",
 quiz:['for n in [1, 2, 3]:\n    if n == 2:\n        continue\n    print(n)',"¿Qué valores aparecen?",["1","1 y 2","1 y 3"],2,"El salto afecta solo a la segunda vuelta."],
 reflexion:"Si falla Piezas, ¿qué pregunta espera el estudiante a continuación?",claves:["Se omite Por grupo.","Se muestra un aviso.","Vuelve Opción porque el while empieza otra vuelta."]
},
{
 titulo:"Prevenir la división por cero",pregunta:"¿Por qué except ValueError no protege una división?",
 problema:"Los textos 8 y 0 se convierten sin dificultad. El problema aparece más tarde, cuando intentas formar grupos de tamaño cero.",
 teoria:[
 "Dividir entre cero genera ZeroDivisionError. También fallan la división entera // y el resto % con divisor cero. Una captura de ValueError atiende otro tipo de problema.",
 "Conoces la regla antes de calcular. Exige piezas mayores o iguales a cero y tamaño de grupo estrictamente positivo. Una condición previa evita ejecutar las operaciones peligrosas y permite explicar el rechazo.",
 "En calcular, devolver None al principio impide llegar a las ocho cuentas. El programa principal comprueba el retorno antes de desempaquetar la lista. Si necesitas una división por sí sola en otro programa, podrías capturar ZeroDivisionError de forma específica."
 ],
 partes:[["if a < 0","Una cantidad negativa de piezas se rechaza."],[" or ","Basta con que falle una de las reglas."],["b <= 0:","El tamaño debe ser positivo."],["\n    return None","Termina antes de dividir."],["\nreturn a // b","Solo se alcanza con cantidades admitidas."]],
 ejemplo:'def grupos(a, b):\n    if a < 0 or b <= 0:\n        return None\n    return a // b\nprint(grupos(8, 0))\nprint(grupos(0, 4))',salida:"None\n0",
 pasos:[["5 → 2","El segundo dato es cero."],["3","La primera llamada vuelve sin dividir."],["6 → 2","La segunda acepta cero piezas."],["4","Se forman cero grupos completos."]],
 cambios:[["Reparto incompleto",'print(9 // 4, 9 % 4)',"2 1","Que sobre una pieza es un resultado válido."],["Captura específica",'try:\n    print(8 / 0)\nexcept ZeroDivisionError:\n    print("Sin divisor")',"Sin divisor","La excepción se produce al dividir."]],
 error:['try:\n    print(8 % 0)\nexcept ValueError:\n    print("Revisa")',"ZeroDivisionError. El operador % también necesita un divisor distinto de cero.","Valida el divisor antes de calcular el resto."],
 puente:"En 10.3 compara 8 y 0 con 0 y 4. Solo el segundo reparto debe dejar una entrada en el historial.",
 lab:"Lee dos enteros, uno por línea. Con if comprueba que el segundo sea positivo. Imprime el cociente entero con // o Revisar si el divisor no es positivo.",datos:["8","0"],sol:'a = int(input())\nb = int(input())\nif b > 0:\n    print(a // b)\nelse:\n    print("Revisar")',meta:"Revisar",orientacion:"Identifica qué dato queda a la derecha de //.",pista:"La división debe quedar dentro de la rama válida.",
 quiz:['def dividir(a, b):\n    if b <= 0:\n        return None\n    return a // b\nprint(dividir(0, 5))',"¿Qué devuelve?",["0","None","ZeroDivisionError"],0,"El divisor es 5."],
 reflexion:"¿Por qué se rechaza también un grupo de tamaño negativo aunque Python permita esa división?",claves:["La operación matemática existe.","El reparto exige un tamaño positivo.","La regla pertenece al proyecto."]
},
{
 titulo:"Probar una sesión completa",pregunta:"¿Cómo sabes que el programa se recuperó de verdad?",
 problema:"Ver un aviso demuestra que detectaste un error. Todavía necesitas comprobar que el menú volvió, que otra herramienta funciona y que el historial sigue siendo correcto.",
 teoria:[
 "Una prueba de sesión indica qué escribir, en qué orden y qué observar al salir. Empieza con una acción válida, provoca un fallo y prueba otra acción. Luego invierte el orden. Así detectas si reutilizas datos o borras una lista al volver al menú.",
 "Define una regla que deba seguir siendo cierta después de cada vuelta. En la unidad 10 el historial contiene una entrada por herramienta completada. Una opción desconocida, una conversión fallida, un reparto rechazado y la salida quedan fuera.",
 "Crea el historial una vez antes del bucle. Añade la acción después de validar y terminar el trabajo. Al salir, comprueba la longitud y consulta la última entrada solo si existe. La sesión vacía es una prueba tan importante como la que contiene varias acciones."
 ],
 partes:[["historial = []","Se crea antes del bucle."],["\nfor n in [2, -1, 0]:","Tres intentos."],["\n    if n < 0:\n        continue","El rechazo evita llegar al registro."],["\n    historial.append(n)","Conserva los valores aceptados, incluido cero."],["\nprint(len(historial))","Cuenta los éxitos."]],
 ejemplo:'historial = []\nfor n in [2, -1, 0]:\n    if n < 0:\n        continue\n    historial.append(n)\nprint(len(historial))\nprint(historial[-1])',salida:"2\n0",
 pasos:[["Inicio","La lista está vacía."],["2","Se guarda el primer éxito."],["−1","El rechazo conserva la lista."],["0","Se guarda el segundo éxito."],["Cierre","Hay dos entradas y la última vale cero."]],
 cambios:[["Sin acciones",'h = []\nif h:\n    print(h[-1])\nelse:\n    print("Ninguna")',"Ninguna","Se evita acceder a una posición inexistente."],["Repetición válida",'h = []\nfor t in ["A", "A"]:\n    h.append(t)\nprint(len(h))',"2","Cada uso cuenta aunque se repita la herramienta."]],
 error:['historial = []\nprint(historial[-1])',"IndexError. No existe una última posición en una lista vacía.","Comprueba if historial antes de consultar el último elemento."],
 puente:"Tu misión combina una opción desconocida, entradas mal escritas, un divisor cero y una temperatura válida. El cierre debe recordar solo la conversión.",
 lab:"Crea una lista vacía. Con for lee tres entradas. Usa try, int y continue para saltar los ValueError. Añade cada entero válido y muestra la longitud final.",datos:["3","x","0"],sol:'h = []\nfor i in range(3):\n    try:\n        n = int(input())\n    except ValueError:\n        continue\n    h.append(n)\nprint(len(h))',meta:"2",orientacion:"La lista debe sobrevivir a cada vuelta.",pista:"Crea la lista antes del for e imprime len después.",
 quiz:['h = []\nfor n in [0, -2, 1]:\n    if n < 0:\n        continue\n    h.append(n)\nprint(h)',"¿Qué queda registrado?",["[1]","[0, 1]","[0, -2, 1]"],1,"La condición solo descarta negativos."],
 reflexion:"¿Qué sesión usarías para detectar que un rechazo cambia la última acción?",claves:["Completo un saludo.","Provoco un reparto con divisor cero y salgo.","Espero una sola acción y Saludar como última."]
}
];
