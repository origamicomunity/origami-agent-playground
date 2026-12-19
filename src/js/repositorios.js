// Cada ejemplo se puede ejecutar por separado con Python 3.11 o posterior.
const etiqueta='def etiqueta(n, hecha):\n    estado = "Hecha" if hecha else "Pendiente"\n    return f"#{n} · {estado}"\n\n';
const libreta='class Libreta:\n    def __init__(self, nombre):\n        self.nombre = nombre\n        self.ids = []\n\n';
const contador='class Contador:\n    def __init__(self):\n        self.total = 0\n\n    def anotar(self):\n        self.total += 1\n        return self.total\n\n';
const origen='class Fuente:\n    def __init__(self, valor):\n        self.valor = valor\n\n    def leer(self):\n        return self.valor\n\n';
const lector='class Lector:\n    def __init__(self, fuente):\n        self.fuente = fuente\n\n    def consultar(self):\n        return self.fuente.leer()\n\n';
const cambios='def cambiar(hecha):\n    if hecha:\n        return True, "ya hecha"\n    return True, "completada"\n\n';

export const temasRepo=[
{
  titulo:"¿Basta una función?",
  pregunta:"¿Por qué ficha puede seguir siendo una función?",
  problema:"Ayer completaste la 63. Hoy quieres ensayar el cierre de la 47 sin tocar agenda.json. ¿De verdad hace falta cambiar también la función que imprime su estado?",
  teoria:[
    "Una función agrupa instrucciones y recibe los datos que necesita en sus argumentos. Para componer un texto basta con pasarle el ID y el estado. Puedes probarla sin abrir una agenda.",
    "Una función es pura si devuelve el mismo resultado ante los mismos valores de entrada y no provoca cambios observables fuera de ella. `ficha` es un buen ejemplo. Una función también puede escribir un archivo, pero en ese caso tiene un efecto externo.",
    "En la unidad 02 pasabas una ruta a cada operación. Cuando varias operaciones usan el mismo destino, resulta útil reunirlas alrededor de ese destino. Antes de introducir una clase, señala el dato que necesitarían compartir. Si no lo encuentras, empieza por una función."
  ],
  partes:[["def etiqueta(","Da nombre a una operación."],["n, ","El código de la tarea se recibe por argumento."],["hecha):","El llamador también entrega el estado. La función conoce lo necesario para formar la etiqueta."]],
  ejemplo:etiqueta+'print(etiqueta(47, False))\nprint(etiqueta(47, True))',
  salida:"#47 · Pendiente\n#47 · Hecha",
  pasos:[["1 · Recibir","La primera llamada recibe 47 y False."],["2 · Elegir","El condicional selecciona Pendiente y return entrega la cadena."],["3 · Volver a llamar","La segunda llamada recibe True. Ninguna de las dos escribe en disco."]],
  cambios:[
    ["Repetir sin cambios",etiqueta+'print(etiqueta(47, False) == etiqueta(47, False))',"True","Ambos resultados dependen de los argumentos visibles."],
    ["Usar el ID cero",etiqueta+'print(etiqueta(0, True))',"#0 · Hecha","El ID identifica una tarea. El estado lo decide el segundo argumento."]],
  error:['def etiqueta(n):\n    return f"#{n} · {estado}"\n\nprint(etiqueta(47))',"NameError al buscar estado","Pasa el estado como argumento. Una variable global oculta de dónde procede ese valor."],
  puente:"Conserva las funciones de la agenda que buscan por ID, crean fichas y calculan cambios. Vas a decidir por separado quién conoce el lugar donde se guarda cada versión.",
  lab:"Define resumen(pendientes, hechas). Devuelve la suma de las dos cantidades. Imprime sus resultados para (1, 2) y (0, 4) en una línea.",
  meta:"3 4", sol:'def resumen(pendientes, hechas):\n    return pendientes + hechas\n\nprint(resumen(1, 2), resumen(0, 4))',
  orientacion:"Toda la información entra por los parámetros.",pista:"Usa return dentro de la función y un único print fuera.",
  quiz:[etiqueta+'texto = etiqueta(63, False)\nprint(texto)',"¿Qué se imprime?",["#63 · Hecha","#63 · Pendiente","None"],1,"False elige Pendiente. La función devuelve el texto y print lo muestra."],
  reflexion:"¿Por qué dejarías ficha como función si el proyecto ya tiene clases?",claves:["Recibe un registro y devuelve texto sin conservar estado entre llamadas.","Puede probarse igual con una tarea leída desde memoria o desde JSON."]},
{
  titulo:"Clase e instancia",
  pregunta:"¿Cómo puedes tener dos agendas abiertas al mismo tiempo?",
  problema:"Necesitas un ensayo y una sesión real. Si usas un único nombre para ambas, ¿cómo vas a saber cuál estás cambiando?",
  teoria:[
    "`class` define un tipo de objeto. La definición reúne los datos y las operaciones que tendrán sentido para sus instancias. El cuerpo se escribe con sangría. Para nombrar clases se suele usar una mayúscula al comienzo de cada palabra.",
    "Llamar a `Agenda()` crea aquí un objeto nuevo, una instancia. Guardarlo en una variable permite volver a usarlo. Con el punto puedes asignar o consultar un atributo, un dato asociado a esa instancia.",
    "`a is b` pregunta si dos nombres apuntan al mismo objeto. Dos instancias pueden tener atributos con valores iguales y seguir siendo objetos diferentes. En cambio, `b = a` crea otro nombre para el mismo objeto."
  ],
  partes:[["ensayo = ","El nombre permite volver a encontrar la instancia."],["Agenda","La clase que acabas de definir."],["()","Llama a la clase para obtener una instancia."]],
  ejemplo:'class Agenda:\n    pass\n\nensayo = Agenda()\nreal = Agenda()\nensayo.nombre = "Copia"\nreal.nombre = "Archivo"\nprint(ensayo.nombre, real.nombre)\nprint(ensayo is real)',
  salida:"Copia Archivo\nFalse",
  pasos:[["1 · Definir","pass deja el cuerpo vacío mientras exploras las instancias."],["2 · Crear","Las dos llamadas producen dos objetos distintos."],["3 · Nombrar","Cada asignación afecta al objeto de la izquierda del punto."]],
  cambios:[
    ["Un alias",'class Agenda:\n    pass\n\na = Agenda()\nb = a\nb.nombre = "Copia"\nprint(a.nombre, a is b)',"Copia True","Al existir una sola instancia, ambos nombres ven el mismo atributo."],
    ["El mismo texto en dos objetos",'class Agenda:\n    pass\n\na, b = Agenda(), Agenda()\na.nombre = b.nombre = "Clase"\nprint(a.nombre == b.nombre, a is b)',"True False","Coinciden los nombres de las agendas. Sus identidades son distintas."]],
  error:['class Agenda:\n    pass\n\nprint(Agenda().nombre)',"AttributeError porque esta instancia todavía no tiene nombre","Asigna el atributo antes de leerlo. El inicializador de la siguiente lección garantiza ese paso."],
  puente:"Gestionarás dos instancias de RepositorioTareas. El destino depende del objeto que reciba cada una al crearse.",
  lab:'Define la clase Bandeja con pass. Crea dos instancias y asigna a cada una un atributo codigo con el texto T03. Imprime si coinciden los códigos y si las instancias son el mismo objeto.',
  meta:"True False",sol:'class Bandeja:\n    pass\n\na, b = Bandeja(), Bandeja()\na.codigo = b.codigo = "T03"\nprint(a.codigo == b.codigo, a is b)',
  orientacion:"Cuenta cuántas veces llamas a la clase.",pista:"Compara los atributos con == y los objetos con is.",
  quiz:['class Caja:\n    pass\n\na = Caja()\nb = a\nb.id = 0\nprint(a.id)',"¿Qué muestra la terminal?",["0","None","AttributeError"],0,"El alias b apunta al mismo objeto que a."],
  reflexion:"¿Por qué escribir real = ensayo puede arruinar una prueba de independencia?",claves:["Los dos nombres señalan la misma instancia.","Una segunda llamada a la clase permite elegir otro destino."]},
{
  titulo:"El constructor y self",
  pregunta:"¿Qué debe quedar listo al crear el repositorio?",
  problema:"Cada agenda necesita un destino. Si lo asignas a mano después de crearla, es fácil intentar usarla antes de que esté configurada.",
  teoria:[
    "Al escribir `Libreta(\"Ensayo\")`, Python crea una instancia y llama a `__init__` para inicializarla. En la conversación cotidiana se habla del constructor. En sentido estricto, __init__ recibe la instancia ya creada y configura su estado inicial.",
    "`self` es el nombre convencional del primer parámetro. Representa la instancia que recibe la llamada. Python lo proporciona automáticamente. En `self.nombre = nombre`, la derecha es un parámetro local y la izquierda es un atributo que seguirá disponible.",
    "El inicializador termina sin devolver un valor explícito. Conviene limitarlo a preparar el objeto. Posponer las lecturas para el momento de la consulta evita abrir archivos al crear la instancia y permite observar cambios de otra sesión."
  ],
  partes:[["self.","La instancia que se está configurando."],["nombre = ","El atributo al que podrás volver desde otros métodos."],["nombre","El valor recibido como argumento al crear el objeto."]],
  ejemplo:libreta+'a = Libreta("Ensayo")\nb = Libreta("Real")\na.ids.append(47)\nprint(a.nombre, a.ids)\nprint(b.nombre, b.ids)',
  salida:"Ensayo [47]\nReal []",
  pasos:[["1 · Recibir","En la primera llamada, self identifica a y nombre contiene Ensayo."],["2 · Inicializar","Cada ejecución de __init__ crea una lista propia."],["3 · Observar","El cambio en a.ids deja b.ids vacía."]],
  cambios:[
    ["Cambiar un atributo",libreta+'a = Libreta("A")\na.nombre = "Turno"\nprint(a.nombre)',"Turno","El atributo vive mientras exista el objeto y admite una asignación nueva."],
    ["Un atributo de clase compartido",'class Libreta:\n    ids = []\n\na, b = Libreta(), Libreta()\na.ids.append(47)\nprint(b.ids)',"[47]","La lista se creó una vez en la clase. Las dos instancias la encuentran al buscar ids."]],
  error:['class Libreta:\n    def __init__(self, nombre):\n        nombre = nombre\n\nprint(Libreta("A").nombre)',"AttributeError al leer nombre","La asignación solo reutilizó la variable local. Crea el atributo con self.nombre."],
  puente:"En el reto 3.1 guardarás el objeto recibido en self.almacen. Si abrieras agenda.json en ese momento, ya no podrías preparar el ensayo de forma independiente.",
  lab:'Define Sesion(nombre) con un atributo nombre y una lista ids nueva en cada instancia. Crea A y B, añade 0 a los ID de A e imprime el nombre y los ID de B.',
  meta:"B []",sol:'class Sesion:\n    def __init__(self, nombre):\n        self.nombre = nombre\n        self.ids = []\n\na, b = Sesion("A"), Sesion("B")\na.ids.append(0)\nprint(b.nombre, b.ids)',
  orientacion:"La lista debe nacer dentro de __init__.",pista:"Asigna self.ids = [] en cada llamada.",
  quiz:[libreta+'a = Libreta("A")\nb = Libreta("B")\nprint(a.ids is b.ids)',"¿Comparten una lista?",["Sí","Falta un argumento","No"],2,"La expresión [] se evalúa al inicializar cada instancia."],
  reflexion:"¿Qué diferencia hay entre conservar el almacén y conservar el resultado de leerlo?",claves:["El almacén permite consultar la versión actual en cualquier momento.","Una lectura anticipada puede quedar desactualizada o fallar al crear la instancia."]},
{
  titulo:"Métodos y llamadas",
  pregunta:"¿Por qué consultar(47) necesita dos parámetros en la definición?",
  problema:"Escribes repo.consultar(47) y recibes un mensaje de Python que habla de dos argumentos. Solo escribiste uno entre los paréntesis.",
  teoria:[
    "Una función definida dentro de una clase puede usarse como método de una instancia. Al llamar a `objeto.metodo(valor)`, Python pasa el objeto como primer argumento. Por eso en la definición ves `self` además de valor.",
    "El método usa atributos de la instancia, recibe los datos de la petición y puede devolver un resultado con `return`. El resultado de una llamada y el estado que queda en el objeto son dos cosas distintas.",
    "`c.anotar` obtiene un método ligado a c. `c.anotar()` lo ejecuta. Guardar el método en otra variable permite llamarlo más adelante sobre esa misma instancia."
  ],
  partes:[["c.","Selecciona al receptor."],["anotar","Busca el método asociado a esa instancia."],["()","Ejecuta el método. Python suministra self."]],
  ejemplo:contador+'c = Contador()\nprimero = c.anotar()\nsegundo = c.anotar()\nprint(primero, segundo, c.total)',
  salida:"1 2 2",
  pasos:[["1 · Inicializar","El contador comienza en cero."],["2 · Invocar","La primera llamada cambia el atributo y devuelve 1. Ese entero queda en primero."],["3 · Repetir","El atributo llega a 2. La variable primero conserva el resultado anterior."]],
  cambios:[
    ["Guardar el método",contador+'c = Contador()\naccion = c.anotar\nprint(c.total)\nprint(accion())',"0\n1","Asignar el método a accion deja el contador en cero hasta la llamada."],
    ["Hacer explícito el receptor",contador+'c = Contador()\nprint(Contador.anotar(c), c.anotar())',"1 2","Con la clase escribes el receptor. Con la instancia Python lo añade."]],
  error:['class Buscador:\n    def buscar(n):\n        return n\n\nprint(Buscador().buscar(47))',"TypeError porque llegan la instancia y el ID","Define buscar(self, n). Al invocarlo desde el objeto usa solo el ID."],
  puente:"El constructor recibe el almacén una vez. Para consultar una tarea cambias el ID en cada llamada a repo.consultar(identificador).",
  lab:"Define Contador con total inicial cero y un método sumar(self, cantidad) que acumule y devuelva el nuevo total. Imprime los resultados de sumar 2 y luego 3 a la misma instancia.",
  meta:"2 5",sol:'class Contador:\n    def __init__(self):\n        self.total = 0\n\n    def sumar(self, cantidad):\n        self.total += cantidad\n        return self.total\n\nc = Contador()\nprint(c.sumar(2), c.sumar(3))',
  orientacion:"Conserva el acumulado en el objeto.",pista:"Devuelve self.total después de sumarle cantidad.",
  quiz:[contador+'c = Contador()\nf = c.anotar\nprint(c.total)',"¿Cuánto vale total?",["1","0","None"],1,"La variable f guarda el método. Aún no hubo llamada."],
  reflexion:"¿Qué representa cada parámetro en def consultar(self, identificador)?",claves:["self identifica el repositorio que recibió la llamada.","identificador indica qué tarea se quiere buscar en esta ocasión."]},
{
  titulo:"Composición y dependencias",
  pregunta:"¿Cómo cambias de destino sin cambiar el código de consulta?",
  problema:"El ensayo debe usar una copia y la sesión real debe llegar al archivo. Si cada método abre por su cuenta agenda.json, ¿cómo impides que una prueba escriba ahí?",
  teoria:[
    "Un objeto que necesita a otro para realizar su trabajo tiene una dependencia. En este proyecto el repositorio necesita un almacén. La composición consiste en reunir objetos y delegar a cada uno una parte del trabajo.",
    "Puedes construir el almacén fuera del repositorio y pasarlo como argumento. A esta forma de proporcionar la dependencia se la llama inyección por constructor. El repositorio conserva una referencia al objeto recibido.",
    "Si ambos almacenes ofrecen `leer()` y `guardar(documento)` con el mismo comportamiento acordado, el repositorio puede usarlos igual. El lugar donde se elige memoria o JSON queda en turno.py. El repositorio desconoce la ruta y el formato del archivo."
  ],
  partes:[["return ","Entrega el resultado al llamador."],["self.fuente.","Busca el objeto que recibió el lector al inicializarse."],["leer()","Delega la lectura en el objeto guardado."]],
  ejemplo:origen+lector+'a = Lector(Fuente("Ensayo"))\nb = Lector(Fuente("Archivo"))\nprint(a.consultar(), b.consultar())',
  salida:"Ensayo Archivo",
  pasos:[["1 · Componer","Cada Lector recibe una Fuente. Los lectores comparten el código de la clase."],["2 · Delegar","Cada llamada a consultar llega a la fuente de su propia instancia."],["3 · Distinguir","La diferencia de salida se explica por la fuente elegida en cada construcción."]],
  cambios:[
    ["Dos lectores, un origen",origen+lector+'f = Fuente(47)\na, b = Lector(f), Lector(f)\nf.valor = 63\nprint(a.consultar(), b.consultar())',"63 63","Aquí las instancias son diferentes y comparten a propósito la misma fuente."],
    ["Cambiar la implementación",lector+'class Fija:\n    def leer(self):\n        return 0\n\nprint(Lector(Fija()).consultar())',"0","La clase Fija también sabe responder a leer. El lector no necesita comprobar su nombre."]],
  error:[lector+'print(Lector("agenda.json").consultar())',"AttributeError porque una cadena carece de leer","Entrega un objeto que implemente el método. El texto de la ruta solo sería un dato para construirlo."],
  puente:"En centro/almacenes.py ya tienes AlmacenMemoria y AlmacenJSON. Observa cómo el segundo delega en recuperar y guardar_agenda de la unidad 02.",
  lab:'Crea una clase Fija con leer que devuelva 47. Construye un Lector que reciba esa fuente y tenga consultar sin argumentos adicionales. Imprime el resultado de consultar.',
  meta:"47",sol:lector+'class Fija:\n    def leer(self):\n        return 47\n\nprint(Lector(Fija()).consultar())',
  orientacion:"El lector recibe y conserva la fuente.",pista:"El cuerpo de consultar puede devolver self.fuente.leer().",
  quiz:[origen+lector+'f = Fuente("A")\na, b = Lector(f), Lector(f)\nprint(a is b, a.fuente is b.fuente)',"¿Qué se comparte?",["True True","False False","False True"],2,"Hay dos lectores y una sola fuente."],
  reflexion:"¿Qué debes cambiar para usar una fuente de prueba?",claves:["Elegir otra instancia al construir el repositorio.","Mantener los métodos y los resultados que el repositorio espera."]},
{
  titulo:"El contrato de consulta",
  pregunta:"¿Qué ve una segunda sesión cuando cambia la primera?",
  problema:"Dos personas consultan la tarea 47. Una la completa y la otra aún la ve pendiente porque leyó el documento al iniciar el programa.",
  teoria:[
    "Un contrato describe lo que una operación recibe, lo que devuelve y los efectos que puede causar. `consultar(id)` lee la versión actual y entrega una copia de la tarea o None. Consultar no guarda.",
    "El almacén separa dos situaciones. Devuelve None si falta el documento y un diccionario si existe, incluso con cero tareas. Para una consulta individual ambas pueden terminar en None. Un documento dañado debe producir un error visible.",
    "Lee dentro del método para que la respuesta refleje la última versión disponible. Una copia evita que el llamador cambie los datos por accidente. `dict.copy()` basta para los campos simples de una tarea. Para aislar también listas y diccionarios anidados, AlmacenMemoria usa `deepcopy`."
  ],
  partes:[["doc = ","Esta variable vive durante una llamada."],["self.almacen.","Usa la dependencia que se configuró al crear la instancia."],["leer()","Trae el estado disponible ahora."]],
  ejemplo:origen+lector+'fuente = Fuente({"id": 47, "hecha": False})\nrepo = Lector(fuente)\nantes = repo.consultar().copy()\nfuente.valor["hecha"] = True\nprint(antes["hecha"], repo.consultar()["hecha"])',
  salida:"False True",
  pasos:[["1 · Tomar una copia","antes guarda un diccionario propio con el estado pendiente."],["2 · Cambiar la fuente","Otra operación cambia el valor en el origen."],["3 · Volver a leer","La copia anterior conserva False. Una nueva lectura obtiene True."]],
  cambios:[
    ["Alias en lugar de copia",'t = {"id": 47}\na = t\na["id"] = 0\nprint(t["id"])',"0","Son dos nombres para el mismo diccionario."],
    ["Una lista anidada",'from copy import deepcopy\ndoc = {"ids": [47]}\na = doc.copy()\nb = deepcopy(doc)\na["ids"].append(63)\nprint(doc["ids"], b["ids"])',"[47, 63] [47]","La copia superficial conserva la referencia a la lista. La copia profunda tiene su propia lista."]],
  error:[origen+'f = Fuente(47)\nantiguo = f.leer()\nf.valor = 63\nprint(antiguo)',"Sale 47 aunque la fuente ya contiene 63","Si necesitas el dato actual, vuelve a llamar a leer dentro de la consulta."],
  puente:"En consultar reutiliza buscar_por_id, el alias de consultar de centro.agenda. Esa función ya recorre la lista, reconoce el ID cero y devuelve una copia.",
  lab:'Crea un documento con la clave ids y la lista [47]. Haz una copia profunda, agrega 63 a la lista copiada e imprime las listas del original y de la copia en una línea.',
  meta:"[47] [47, 63]",sol:'from copy import deepcopy\ndoc = {"ids": [47]}\ncopia = deepcopy(doc)\ncopia["ids"].append(63)\nprint(doc["ids"], copia["ids"])',
  orientacion:"El diccionario contiene una lista.",pista:"Importa deepcopy de copy y aplícalo al documento completo.",
  quiz:[origen+lector+'f = Fuente(1)\nlector = Lector(f)\nf.valor = 2\nprint(lector.consultar())',"¿Qué valor llega al hacer la consulta?",["2","1","None"],0,"El lector conserva la fuente y consulta su valor en cada llamada."],
  reflexion:"¿Por qué sería peligroso devolver None ante cualquier error al consultar?",claves:["Se confundiría la ausencia de una tarea con datos dañados.","La persona podría tomar decisiones basadas en una agenda que nunca llegó a leerse."]},
{
  titulo:"Guardar solo si cambia",
  pregunta:"¿Cuántas escrituras necesita completar dos veces la tarea 47?",
  problema:"Llegan dos pedidos seguidos para cerrar la misma tarea. Quieres confirmar ambos, pero solo el primero modifica la agenda.",
  teoria:[
    "Un método puede coordinar varias acciones. En `completar` la secuencia es leer el documento, decidir con una función qué cambia y pedir al almacén que guarde si corresponde.",
    "`completar_por_id` devuelve la lista actualizada y un estado. Si el estado es `completada`, guarda esa lista con los talleres del documento leído. Para `ya hecha` y `ausente` devuelve el estado sin guardar. Si falta el documento, informa `sin agenda`.",
    "Esta separación permite probar por un lado el cálculo del nuevo estado y por otro los efectos sobre el almacén. Si guardar falla, deja que el error llegue al llamador. Comunicar éxito antes de confirmar la escritura ocultaría el problema."
  ],
  partes:[["actual, estado = ","Recoge el resultado y la razón del cambio."],["completar_por_id(","La decisión sigue en la función de la agenda."],['doc["tareas"], ',"Trabaja con la lista recién leída."],["identificador)","Selecciona la tarea por ID."]],
  ejemplo:cambios+'hecha = False\nescrituras = 0\nfor intento in range(2):\n    hecha, estado = cambiar(hecha)\n    if estado == "completada":\n        escrituras += 1\n    print(estado, escrituras)',
  salida:"completada 1\nya hecha 1",
  pasos:[["1 · Primera petición","La función recibe False y calcula el nuevo estado."],["2 · Guardar","Solo completada incrementa el contador de escrituras."],["3 · Repetir","El siguiente intento parte de True. Informa ya hecha y mantiene el contador en uno."]],
  cambios:[
    ["Empezar con una tarea ya hecha",cambios+'actual, estado = cambiar(True)\nprint(estado, estado == "completada")',"ya hecha False","No hay nada que actualizar."],
    ["Una agenda vacía",'doc = {"tareas": [], "talleres": []}\nprint(doc is None, len(doc["tareas"]))',"False 0","Existe un documento, pero el ID buscado estará ausente."]],
  error:['for estado in ["completada", "ya hecha", "ausente"]:\n    if estado:\n        print("guardar")',"Se solicita guardar tres veces","Las tres cadenas son verdaderas en un condicional. Compara el valor exacto con completada."],
  puente:"Los dos almacenes reciben el mismo documento con tareas y talleres. Si mañana usas otro medio, la regla para decidir cuándo guardar seguirá siendo la misma.",
  lab:'Recorre los estados completada, ya hecha, ausente y completada en ese orden. Cuenta solo los que requieren guardar e imprime el total.',
  meta:"2",sol:'total = 0\nfor estado in ["completada", "ya hecha", "ausente", "completada"]:\n    if estado == "completada":\n        total += 1\nprint(total)',
  orientacion:"Cada estado es una cadena no vacía.",pista:"Incrementa el contador solo al recibir completada.",
  quiz:[cambios+'hecha, _ = cambiar(False)\nprint(cambiar(hecha)[1])',"¿Qué estado corresponde al segundo intento?",["completada","ya hecha","ausente"],1,"La primera llamada produjo True. Ese valor alimenta la siguiente."],
  reflexion:"¿Qué perderías si al guardar construyeras un catálogo nuevo a partir de las tareas?",claves:["Los talleres que aún no tienen tareas, como T04.","Otros campos del catálogo que las tareas no contienen."]},
{
  titulo:"Un turno, dos almacenes",
  pregunta:"¿Cómo pruebas la operación real sin modificar el archivo?",
  problema:"El equipo quiere ver qué ocurriría al procesar 47, 47, 63 y 999. Necesitas ensayar esa secuencia sin alterar los datos y después contrastarla con el resultado persistente.",
  teoria:[
    "`procesar_turno` recibe un repositorio y una secuencia. Su trabajo es pedir las operaciones en orden y reunir las respuestas. Una función basta aquí porque no necesita conservar configuración entre turnos.",
    "El código que llama solo necesita conocer `completar(id)` y `consultar(id)`. Puedes darle un objeto de prueba que responda a esas llamadas. Eso permite contar operaciones o reproducir un fallo sin abrir un archivo.",
    "Para comparar los dos medios, empieza con los mismos datos. La secuencia debe producir las mismas líneas. Al finalizar, comprueba algo distinto en cada caso. El ensayo deja intacto el archivo y la ejecución con JSON permite recuperar el cambio tras cerrar Python.",
    "Cada llamada a completar se guarda por separado. Si la tercera falla, las dos primeras podrían haber quedado aplicadas. Ejecutar una lista de operaciones no garantiza que todas se confirmen juntas."
  ],
  partes:[["procesar_turno(","La función describe un turno completo."],["repo, ","Pasa un objeto con las operaciones acordadas."],["[47, 47, 63, 999])","La secuencia conserva el orden, los repetidos y el ID ausente."]],
  ejemplo:'class Registro:\n    def __init__(self):\n        self.pedidos = []\n\n    def consultar(self, n):\n        self.pedidos.append(n)\n        return n == 47\n\ndef revisar(repo, ids):\n    return [repo.consultar(n) for n in ids]\n\nr = Registro()\nprint(revisar(r, [47, 47, 999]))\nprint(r.pedidos)',
  salida:"[True, True, False]\n[47, 47, 999]",
  pasos:[["1 · Preparar","El objeto de prueba empieza sin pedidos y responde True solo para 47."],["2 · Ejecutar","La comprensión llama a consultar una vez por elemento de la lista."],["3 · Comprobar","El historial muestra que se respetaron el orden y el segundo 47."]],
  cambios:[
    ["Eliminar repeticiones por accidente",'ids = [47, 47, 63, 999]\nprint(len(ids), len(set(ids)))',"4 3","Un conjunto perdería el segundo intento de la 47."],
    ["Otra fuente, el mismo lector",lector+'class Prueba:\n    def leer(self):\n        return "simulado"\n\nprint(Lector(Prueba()).consultar())',"simulado","El lector usa el método acordado sin consultar el tipo de la fuente."]],
  error:['class Prueba:\n    def consultar(self, n):\n        return n\n\nr = Prueba()\nprint(r.ruta)',"AttributeError al pedir una ruta que el objeto no necesita","Una función cliente debe usar las operaciones acordadas. La ubicación del archivo pertenece al almacén."],
  puente:"En la misión usarás procesar_turno dos veces. La única decisión que cambia es qué almacén recibe el repositorio. Esta separación prepara el paso a SQLite en la unidad 04.",
  lab:"Define una clase Registro con una lista propia pedidos y un método consultar que añada cada ID. Llama al método con 47, 47, 63 y 999. Imprime la lista completa.",
  meta:"[47, 47, 63, 999]",sol:'class Registro:\n    def __init__(self):\n        self.pedidos = []\n\n    def consultar(self, n):\n        self.pedidos.append(n)\n\nr = Registro()\nfor n in [47, 47, 63, 999]:\n    r.consultar(n)\nprint(r.pedidos)',
  orientacion:"Una lista puede guardar el mismo valor dos veces.",pista:"Usa append dentro del método y deja el print fuera del bucle.",
  quiz:['ids = [47, 47, 63, 999]\nprint(len(ids) - len(set(ids)))',"¿Cuántos intentos se perderían al deduplicar?",["0","2","1"],2,"Solo la segunda aparición de 47 desaparece."],
  reflexion:"¿Qué demuestra comparar las líneas de ambos turnos y qué falta verificar?",claves:["Las mismas entradas produjeron los mismos estados en ambos medios.","Hay que reabrir el JSON y comprobar que solo el turno real cambió el archivo."]}
];

export const extraRepo={
  lab:"Construye dos contadores independientes que respondan a registrar(). Escribe una función repetir(contador, veces) que invoque ese método las veces indicadas y devuelva el total acumulado. Imprime en una línea los resultados de usar el primero dos veces, el segundo una y el primero una más.",
  meta:"2 1 3",
  orientacion:"La función recibe la instancia que va a usar. Cada objeto conserva su total.",
  pista:"Crea las dos instancias fuera de repetir. Dentro, recorre range(veces) y devuelve contador.total.",
  sol:'class Contador:\n    def __init__(self):\n        self.total = 0\n\n    def registrar(self):\n        self.total += 1\n\ndef repetir(contador, veces):\n    for _ in range(veces):\n        contador.registrar()\n    return contador.total\n\na, b = Contador(), Contador()\nprint(repetir(a, 2), repetir(b, 1), repetir(a, 1))'
};
