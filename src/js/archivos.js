// Cada ejemplo y variación es un programa autónomo. Los que escriben usan carpetas temporales.
const demo = cuerpo => 'from pathlib import Path\nfrom tempfile import TemporaryDirectory\n\nwith TemporaryDirectory() as carpeta:\n' + cuerpo.split('\n').map(l=>'    '+l).join('\n');
const conRuta = cuerpo => demo('ruta = Path(carpeta) / "nota.txt"\n'+cuerpo);

export const archivos = [
{
  titulo:"Lo que queda al salir",
  pregunta:"¿Dónde quedó la tarea 49 al cerrar la terminal?",
  problema:"En tu Smart Task Manager completaste la 49 y consultaste la 63. Volviste al menú y las dos seguían ahí. Cerraste Python y al día siguiente la lista estaba vacía. ¿En qué momento se perdió el cambio?",
  teoria:[
    "Al volver al menú, el mismo proceso sigue vivo y conserva la lista. Al salir de Python, termina el proceso. La siguiente ejecución construye una lista nueva. Guardar el archivo de código guarda las instrucciones, no los valores que tomó la lista.",
    "Un informe conserva una foto del estado en un momento preciso. Si el programa cambia la tarea después de escribir el informe, el archivo anterior sigue diciendo lo mismo hasta que vuelvas a escribirlo.",
    "En los ejemplos, `TemporaryDirectory()` crea una carpeta de ensayo que se elimina al salir del bloque. Mientras exista, puedes cerrar y volver a abrir un archivo. En la práctica elegirás una carpeta permanente."
  ],
  partes:[["ruta","Identifica el archivo del informe."],[".write_text(","Abre el archivo, reemplaza su texto y lo cierra. Es un atajo para una escritura corta."],["estado, ","Se copia el contenido actual de la variable."],['encoding="utf-8")',"Indica cómo representar el texto en el disco."]],
  ejemplo:conRuta('estado = "Pendiente"\nruta.write_text(estado, encoding="utf-8")\nestado = "Hecha"\nprint(estado)\nprint(ruta.read_text(encoding="utf-8"))'),
  salida:"Hecha\nPendiente",
  pasos:[["1 · Guardar","Se escriben los nueve caracteres de Pendiente y el archivo se cierra."],["2 · Cambiar","La variable pasa a apuntar al texto Hecha. No se vuelve a abrir el archivo."],["3 · Recuperar","La primera línea viene de la variable. La segunda, de una lectura nueva del archivo."]],
  cambios:[
    ["Guardar después del cambio",conRuta('estado = "Hecha"\nruta.write_text(estado, encoding="utf-8")\nprint(ruta.read_text(encoding="utf-8"))'),"Hecha","La escritura ya recibió el nuevo valor."],
    ["Vaciar la lista en memoria",conRuta('ids = [49, 63]\nruta.write_text(str(ids[0]), encoding="utf-8")\nids.clear()\nprint(ids)\nprint(ruta.read_text(encoding="utf-8"))'),"[]\n49","El archivo contiene texto independiente de la lista."] ],
  error:['def iniciar():\n    return []\nagenda = iniciar()\nagenda.append(49)\nprint(iniciar())',"Sale [] porque la última llamada crea otra lista","Consulta agenda para esta sesión. Entre ejecuciones, guarda antes de salir y lee al entrar."],
  puente:"La opción 6 seguirá funcionando como antes. Añadirás un informe independiente para poder consultar el último estado guardado. Todavía no podrás editar las tareas a partir de ese informe.",
  lab:"Anota el estado Pendiente, conserva una copia de ese texto en informe y cambia el estado a Hecha. Imprime el valor actual y luego la copia, en líneas distintas.",
  meta:"Hecha\nPendiente", sol:'estado = "Pendiente"\ninforme = estado\nestado = "Hecha"\nprint(estado)\nprint(informe)',
  orientacion:"Hay dos nombres y dos momentos.",pista:"Asigna informe antes de cambiar estado.",
  quiz:['estado = "Hecha"\ninforme = estado\nestado = "Pendiente"\nprint(informe)',"¿Qué muestra la copia?",["Pendiente","Hecha","Nada"],1,"Reasignar estado deja intacto el texto guardado en informe."],
  reflexion:"¿Cómo demostrarías que una tarea se conservó después de terminar Python?",claves:["Cierra el proceso que guardó la información.","Usa otro proceso para leer el dato sin crearlo de nuevo."]},
{
  titulo:"Una ruta por piezas",
  pregunta:"¿Qué diferencia hay entre nombrar un archivo y crearlo?",
  problema:"En el proyecto tienes un módulo centro/archivos.py y quieres colocar el informe en datos/agenda.txt. Si unes nombres a mano es fácil terminar con datosagenda.txt.",
  teoria:[
    "`Path`, de la biblioteca estándar pathlib, representa una ubicación. El operador `/` une componentes cuando el de la izquierda es un Path. Python usa los separadores de tu sistema.",
    "Una ruta se puede construir, inspeccionar y pasar a una función aunque todavía no exista en el disco. `name` es la última pieza, `parent` devuelve la ruta que la contiene y `suffix` devuelve la última extensión con su punto.",
    "Una ruta relativa necesita un lugar de partida. Una ruta absoluta ya incluye el punto de partida. `is_absolute()` responde sobre la forma de la ruta, no sobre si el archivo existe."
  ],
  partes:[['(Path("datos")',"Construye una ruta relativa con el primer componente."],[" / ","Añade una pieza sin escribir barras manualmente."],['"agenda.txt"',"El nombre final incluye su extensión."],[").name","Aplica esta propiedad a la ruta completa para obtener un texto."]],
  ejemplo:'from pathlib import Path\nruta = Path("datos") / "agenda.txt"\nprint(ruta.parent.name)\nprint(ruta.name)\nprint(ruta.is_absolute())',salida:"datos\nagenda.txt\nFalse",
  pasos:[["1 · Tipo","Path convierte el nombre datos en un objeto que conoce operaciones de ruta."],["2 · Unión","La ruta gana una pieza. No se crea ningún archivo."],["3 · Inspección","Se extraen carpeta y nombre. La ruta todavía depende de dónde se use."]],
  cambios:[
    ["Un nivel adicional",'from pathlib import Path\np = Path("datos") / "hoy" / "agenda.txt"\nprint(p.parent.name)',"hoy","El padre inmediato es hoy. Para llegar a datos hay que subir otro nivel."],
    ["Dos extensiones",'from pathlib import Path\np = Path("agenda.copia.txt")\nprint(p.stem, p.suffix)',"agenda.copia .txt","stem quita solo la última extensión."]],
  error:['ruta = "datos" / "agenda.txt"',"TypeError al unir dos cadenas con /",'Importa Path y convierte el primer componente con Path("datos").'],
  puente:"Devuelve una ruta desde una función y pásala a las demás. Así podrás probar con otra carpeta sin cambiar el nombre que usa el programa.",
  lab:"Construye con Path una ruta relativa para datos, el subdirectorio T03 y el archivo guía.txt. Imprime el nombre del padre, el del archivo y su extensión juntos.",
  meta:"T03 guía.txt .txt",sol:'from pathlib import Path\np = Path("datos") / "T03" / "guía.txt"\nprint(p.parent.name, p.name, p.suffix)',
  orientacion:"El padre también es un Path.",pista:"Usa p.parent.name para imprimir solo T03.",
  quiz:['from pathlib import Path\np = Path("datos") / "hoy" / "a.txt"\nprint(p.parent.name)',"¿Qué nombre se imprime?",["hoy","datos","a.txt"],0,"El padre inmediato de a.txt es hoy."],
  reflexion:"¿Por qué construir la ruta no basta para saber si puedes leerla?",claves:["Una ruta describe una dirección posible.","El archivo puede faltar o no ser legible."]},
{
  titulo:"Dos puntos de partida",
  pregunta:"¿Por qué funciona en tu editor y falla al abrir otra terminal?",
  problema:"Ejecutas informe.py desde la raíz del proyecto y todo funciona. Entras en labs y ejecutas el mismo programa con otra ruta. Ahora parece que tu agenda desapareció.",
  teoria:[
    "`Path.cwd()` indica la carpeta de trabajo del proceso. Al iniciar un programa desde una terminal suele ser la carpeta donde estás situado. Python busca una ruta relativa a partir de ahí.",
    "En un módulo guardado como archivo, `__file__` indica de dónde se cargó ese módulo. `Path(__file__).resolve()` obtiene su ruta absoluta y resuelve los enlaces simbólicos. La consola interactiva puede no tener __file__.",
    "En centro/archivos.py, un `.parent` lleva a centro y el siguiente a la raíz del proyecto. En informe.py, que está un nivel más arriba, bastaría uno. También puedes contar desde cero con `parents`. En archivos.py, `parents[0]` corresponde a centro y `parents[1]` a la raíz del proyecto."
  ],
  partes:[["Path(__file__)","Usa el archivo de este módulo como punto de partida."],[".resolve()","Fija una dirección absoluta."],[".parent","Sube desde archivos.py a centro."],[".parent","Sube de centro a la raíz del proyecto."]],
  ejemplo:'from pathlib import Path\nmodulo = Path("proyecto/centro/archivos.py").resolve()\nprint(modulo.parent.name)\nprint(modulo.parent.parent.name)\nprint(Path.cwd().is_absolute())',salida:"centro\nproyecto\nTrue",
  pasos:[["1 · Simular","La ruta representa una estructura conocida para que el ejemplo funcione en tu equipo."],["2 · Subir","El primer padre es centro y el segundo es proyecto."],["3 · Comparar","La carpeta de ejecución es absoluta, pero puede ser distinta en el siguiente arranque."]],
  cambios:[
    ["Usar este archivo",'from pathlib import Path\nprint(Path(__file__).resolve().is_absolute())',"True","Guarda el ejemplo en un .py y ejecútalo. La ubicación concreta cambia, la propiedad se conserva."],
    ["Cambiar solo la carpeta de arranque",'from pathlib import Path\nraiz = Path("proyecto").resolve()\ntrabajo = raiz / "labs"\nprint((trabajo / "datos").parent.name)\nprint((raiz / "datos").parent.name)',"labs\nproyecto","Se simulan dos bases. Cada una conduce a su propia carpeta datos."]],
  error:['from pathlib import Path\nruta = Path("datos/agenda.txt").resolve()',"La dirección es absoluta, pero nace en la carpeta de ejecución","Usa la ubicación del módulo como ancla cuando el destino debe acompañar al proyecto."],
  puente:"En el visor cambia de carpeta antes de leer. Si aparecen dos ubicaciones para un mismo informe, revisa el punto de partida antes de programar otra escritura.",
  lab:"En labs/01.3.py usa __file__ para imprimir el nombre de la carpeta que contiene este script y el nombre del propio archivo. Debe funcionar desde cualquier directorio.",
  meta:"labs 01.3.py",sol:'from pathlib import Path\nactual = Path(__file__).resolve()\nprint(actual.parent.name, actual.name)',
  orientacion:"Piensa dónde está guardado el script.",pista:"Sube un nivel desde Path(__file__).resolve() para encontrar labs.",
  quiz:['from pathlib import Path\np = Path("boveda/centro/archivos.py")\nprint(p.parents[1].name)',"¿Qué nombre tiene el segundo padre?",["archivos.py","centro","boveda"],2,"parents[0] es centro y parents[1] es boveda."],
  reflexion:"¿Por qué una ruta absoluta calculada con cwd() puede cambiar al reiniciar?",claves:["La carpeta de arranque puede cambiar.","Una ruta anclada al mismo módulo se conserva si el archivo no se mueve."]},
{
  titulo:"Preparar el destino",
  pregunta:"¿Qué cambia en el primer arranque?",
  problema:"En tu ordenador ya existe datos. Tu compañera descarga una copia limpia y recibe FileNotFoundError al intentar guardar su primer informe.",
  teoria:[
    "Abrir para escritura puede crear un archivo, pero sus carpetas deben existir. Prepara `ruta.parent` justo antes de escribir. Una consulta de lectura no debería crear carpetas vacías.",
    "`mkdir(parents=True, exist_ok=True)` permite crear los niveles que faltan y volver a usar una carpeta existente. Cada argumento resuelve un problema diferente.",
    "Si ya hay un archivo llamado datos en lugar de una carpeta, exist_ok no lo convierte en directorio. Inspecciona qué ocupa ese nombre antes de cambiarlo. No borres el archivo para que pase la prueba."
  ],
  partes:[["ruta.parent","Selecciona la carpeta que contendrá el informe."],[".mkdir(","Crea el directorio."],["parents=True, ","Prepara también los padres que falten."],["exist_ok=True)","Permite repetir la operación si ya es una carpeta."]],
  ejemplo:demo('ruta = Path(carpeta) / "datos" / "T03" / "agenda.txt"\nprint(ruta.parent.exists())\nruta.parent.mkdir(parents=True, exist_ok=True)\nprint(ruta.parent.is_dir())\nprint(ruta.exists())'),salida:"False\nTrue\nFalse",
  pasos:[["1 · Antes","Aún no existe T03."],["2 · Preparar","Se crean datos y T03 en ese orden."],["3 · Después","Existe la carpeta. El archivo agenda.txt sigue pendiente de escritura."]],
  cambios:[
    ["Segunda ejecución",demo('p = Path(carpeta) / "datos"\np.mkdir()\np.mkdir(exist_ok=True)\nprint(p.is_dir())'),"True","No hace falta comprobar la existencia con un if antes de crear."],
    ["Un directorio con extensión",conRuta('ruta.mkdir()\nprint(ruta.is_dir(), ruta.is_file())'),"True False","Un nombre terminado en .txt también puede corresponder a una carpeta."]],
  error:[conRuta('ruta.mkdir()\nruta.write_text("Hola", encoding="utf-8")'),"El destino es una carpeta. Puede aparecer IsADirectoryError o PermissionError","Prepara ruta.parent y deja libre el nombre del archivo."],
  puente:"Tu comprobador entregará a guardar una ruta de prueba con varias carpetas nuevas. Debe funcionar la primera vez y en una segunda ejecución.",
  lab:"En una carpeta temporal crea datos/T02. Repite la creación y comprueba si T02 es un directorio y si ya existe un archivo llamado agenda.txt dentro.",
  meta:"True False",sol:demo('p = Path(carpeta) / "datos" / "T02"\np.mkdir(parents=True, exist_ok=True)\np.mkdir(parents=True, exist_ok=True)\nprint(p.is_dir(), (p / "agenda.txt").exists())'),
  orientacion:"Usa TemporaryDirectory como en la teoría.",pista:"Repite mkdir con ambos argumentos en True.",
  quiz:[conRuta('ruta.parent.mkdir(exist_ok=True)\nprint(ruta.is_file())'),"¿Ya se creó nota.txt?",["True","False","FileExistsError"],1,"mkdir solo actuó sobre la carpeta."],
  reflexion:"¿Qué argumento resuelve los niveles intermedios y cuál permite repetir la operación?",claves:["parents=True crea los padres que falten.","exist_ok=True acepta el directorio si ya existe."]},
{
  titulo:"Abrir, escribir y cerrar",
  pregunta:"¿Por qué el programa puede terminar de escribir antes de que veas los datos?",
  problema:"Guardaste un informe y trataste de leerlo inmediatamente. Parte del texto aún estaba en un búfer, una zona temporal que agrupa escrituras.",
  teoria:[
    "`ruta.open()` devuelve un objeto que permite trabajar con el contenido. La ruta indica dónde está el archivo. El objeto abierto mantiene una sesión de lectura o escritura.",
    "`with` delimita la sesión. Al salir del bloque, Python cierra el archivo aunque haya un return o una excepción. Al cerrar una escritura normal se vacían los búferes de Python. Eso no garantiza recuperar una escritura interrumpida por un corte de energía.",
    "Usa `w` para reemplazar un informe completo. El contenido previo se trunca al abrir, antes de llamar a write. Usa `a` para añadir al final de un registro histórico. Ninguno de los dos añade saltos de línea por ti."
  ],
  partes:[["with ","Delimita el trabajo con el archivo."],["ruta.open(","Abre la ubicación que ya calculaste."],['"w", encoding="utf-8") ',"Crea o reemplaza el contenido como texto."],["as archivo:","Da nombre al objeto abierto. Escribe dentro del bloque indentado."]],
  ejemplo:conRuta('with ruta.open("w", encoding="utf-8") as archivo:\n    archivo.write("T03")\n    print(archivo.closed)\nprint(archivo.closed)\nprint(ruta.read_text(encoding="utf-8"))'),salida:"False\nTrue\nT03",
  pasos:[["1 · Entrar","Se abre nota.txt en modo escritura."],["2 · Dentro","write recibe tres caracteres. closed es False mientras el archivo está abierto."],["3 · Fuera","La sangría termina. El objeto ya está cerrado y otra lectura encuentra T03."]],
  cambios:[
    ["Añadir sin separador",conRuta('ruta.write_text("A", encoding="utf-8")\nwith ruta.open("a", encoding="utf-8") as f:\n    f.write("B")\nprint(ruta.read_text(encoding="utf-8"))'),"AB","El modo a conserva lo anterior. Escribe un salto si quieres dos líneas."],
    ["Abrir en w sin escribir",conRuta('ruta.write_text("Antes", encoding="utf-8")\nwith ruta.open("w", encoding="utf-8"):\n    pass\nprint(repr(ruta.read_text(encoding="utf-8")))'),"''","repr muestra las comillas del texto vacío. El truncado se produjo al abrir."]],
  error:[conRuta('with ruta.open("w", encoding="utf-8") as f:\n    pass\nf.write("T03")'),"ValueError al usar un archivo cerrado","Coloca write dentro del bloque with. Para una operación posterior, abre otra sesión."],
  puente:"Prepara todas las fichas antes de abrir el destino en w. Así, si una tarea está incompleta y falla el formato, el último informe seguirá intacto.",
  lab:"En una carpeta temporal escribe #47, abre de nuevo en modo de añadir y agrega #63 en la línea siguiente. Después del segundo cierre imprime el contenido y el estado closed.",
  meta:"#47\n#63\nTrue",sol:conRuta('with ruta.open("w", encoding="utf-8") as f:\n    f.write("#47")\nwith ruta.open("a", encoding="utf-8") as f:\n    f.write("\\n#63")\nprint(ruta.read_text(encoding="utf-8"))\nprint(f.closed)'),
  orientacion:"Cada apertura tiene su propia sangría.",pista:"La segunda escritura empieza por un salto de línea.",
  quiz:[conRuta('ruta.write_text("47", encoding="utf-8")\nwith ruta.open("w", encoding="utf-8") as f:\n    f.write("63")\nprint(ruta.read_text(encoding="utf-8"))'),"¿Qué ID queda?",["4763","47","63"],2,"w vacía el destino al abrir. El informe contiene la última versión."],
  reflexion:"¿Qué perderías al usar w para guardar cada línea dentro de un bucle?",claves:["Cada apertura trunca lo anterior.","Abre una sola vez para todas las líneas o construye primero el texto completo."]},
{
  titulo:"UTF-8 de ida y vuelta",
  pregunta:"¿Por qué guía ocupa más bytes que letras?",
  problema:"La tarea Leer guía se ve bien en una terminal y aparece como Leer guÃ­a en otra. Revisa cómo se tradujo el texto al guardarlo y al recuperarlo.",
  teoria:[
    "En Python trabajas con una cadena de texto. En el disco hay bytes. Una codificación define cómo pasar de un lado al otro. UTF-8 representa algunos caracteres con un solo byte y otros con varios.",
    "Elige `encoding=\"utf-8\"` al escribir y al leer. No dependas de la configuración predeterminada de cada equipo. `read_bytes()` permite inspeccionar los bytes originales sin interpretarlos como letras.",
    "Si los bytes no se pueden decodificar, Python puede lanzar `UnicodeDecodeError`. Con la codificación equivocada también es posible obtener texto incoherente sin ninguna excepción. Comprueba la fuente y conserva el original."
  ],
  partes:[['"guía"',"En este ejemplo los cuatro caracteres están compuestos individualmente."],['.encode(',"Convierte el texto en una secuencia de bytes."],['"utf-8")',"La í necesita dos bytes en esta representación."]],
  ejemplo:conRuta('texto = "guía"\nruta.write_text(texto, encoding="utf-8")\nprint(len(texto))\nprint(len(ruta.read_bytes()))\nprint(ruta.read_text(encoding="utf-8") == texto)'),salida:"4\n5\nTrue",
  pasos:[["1 · Contar","len del texto cuenta cuatro puntos de código."],["2 · Codificar","g, u y a ocupan un byte cada una. La í ocupa dos."],["3 · Verificar","La lectura interpreta esos cinco bytes en UTF-8 y recupera el texto original."]],
  cambios:[
    ["Quitar la tilde",'texto = "guia"\nprint(len(texto), len(texto.encode("utf-8")))',"4 4","Estos cuatro caracteres pertenecen al subconjunto ASCII."],
    ["Texto multilingüe",'texto = "Niñez · 東京"\ndatos = texto.encode("utf-8")\nprint(datos.decode("utf-8"))',"Niñez · 東京","La misma codificación permite reconstruir letras y signos de distintos idiomas."]],
  error:['datos = "guía".encode("utf-8")\nprint(datos.decode("ascii"))',"UnicodeDecodeError al interpretar la í como ASCII",'Usa decode("utf-8") para estos bytes. Ignorar el error eliminaría parte del título.'],
  puente:"El informe conservará títulos como Leer guía y Revisar diseño. Compara la cadena recuperada con la enviada, incluyendo espacios y signos.",
  lab:"Guarda el texto año en un archivo temporal con UTF-8. Lee los bytes del disco e imprime el número de caracteres, la cantidad de bytes y el texto recuperado.",
  meta:"3 4 año",sol:conRuta('ruta.write_text("año", encoding="utf-8")\ntexto = ruta.read_text(encoding="utf-8")\nprint(len(texto), len(ruta.read_bytes()), texto)'),
  orientacion:"Hay dos mediciones de longitud.",pista:"Compara len(texto) con len(ruta.read_bytes()).",
  quiz:['texto = "sí"\nprint(len(texto.encode("utf-8")))',"¿Cuántos bytes se obtienen?",["2","3","4"],1,"La s ocupa un byte y la í ocupa dos."],
  reflexion:"Si la lectura falla al decodificar, ¿por qué sería peligroso crear un informe vacío?",claves:["El archivo existe y puede tener datos válidos en otra codificación.","Conserva los bytes y revisa cómo se escribieron."]},
{
  titulo:"Ausente, vacío o ilegible",
  pregunta:"¿Cómo distingues el primer arranque de una agenda sin tareas?",
  problema:"Una persona nunca guardó un informe. Otra guardó una agenda vacía después de terminar el trabajo. Ambas esperan mensajes distintos al abrir el programa.",
  teoria:[
    "El modo `r` abre para leer sin reemplazar. Si la ruta no existe, la apertura falla con `FileNotFoundError`. Si el archivo existe y mide cero bytes, `read()` devuelve la cadena vacía.",
    "Define el contrato de tu función. En Knowledge Vault devolveremos `None` para una ruta ausente y texto para una lectura correcta, incluido `\"\"`. La interfaz decide qué mostrar en cada caso.",
    "Limita la captura al fallo que sabes resolver. Un error de permisos o de codificación requiere atención. `if not texto` agruparía dos estados que tu programa necesita distinguir. Usa `is None` antes de comparar con el texto vacío."
  ],
  partes:[["try:","Intenta abrir y leer el informe."],['with ruta.open("r", encoding="utf-8") as f:',"Si existe, la lectura no lo modifica."],["f.read()","Recupera el texto desde la posición actual, incluidos los espacios."],["except FileNotFoundError:","Gestiona solo la ausencia de la ruta."]],
  ejemplo:conRuta('try:\n    with ruta.open("r", encoding="utf-8") as f:\n        texto = f.read()\nexcept FileNotFoundError:\n    texto = None\nprint(texto is None)\nruta.write_text("", encoding="utf-8")\nprint(repr(ruta.read_text(encoding="utf-8")))'),salida:"True\n''",
  pasos:[["1 · Falta","La carpeta de ensayo está vacía. La excepción conduce al valor None."],["2 · Existe","Se crea un archivo de cero bytes."],["3 · Leer","La segunda operación tiene éxito. repr permite ver las comillas de la cadena vacía."]],
  cambios:[
    ["Un espacio cuenta",conRuta('ruta.write_text(" ", encoding="utf-8")\ntexto = ruta.read_text(encoding="utf-8")\nprint(len(texto), texto == "")'),"1 False","Aplicar strip aquí borraría información."],
    ["Leer dos veces la misma sesión",conRuta('ruta.write_text("A", encoding="utf-8")\nwith ruta.open("r", encoding="utf-8") as f:\n    print(repr(f.read()), repr(f.read()))'),"'A' ''","La primera lectura dejó el cursor al final. Vuelve a abrir para empezar desde el principio."]],
  error:['texto = ""\nif not texto:\n    print("No existe")',"Diagnóstico incorrecto para un archivo vacío","Pregunta primero si texto is None. Un archivo vacío también es un resultado válido."],
  puente:"El comando leer distingue tres salidas. Cuando falta el informe te lo dice sin crear nada. Cuando está vacío lo indica. Ante bytes inválidos deja visible el error.",
  lab:"En una carpeta temporal intenta leer una ruta ausente y muestra Ausente al capturar FileNotFoundError. Crea el archivo vacío y muestra su lectura con repr.",
  meta:"Ausente\n''",sol:conRuta('try:\n    ruta.read_text(encoding="utf-8")\nexcept FileNotFoundError:\n    print("Ausente")\nruta.write_text("", encoding="utf-8")\nprint(repr(ruta.read_text(encoding="utf-8")))'),
  orientacion:"No crees el archivo antes del primer intento.",pista:"La segunda lectura queda después del except.",
  quiz:['a = None\nb = ""\nprint(a == b, bool(a) == bool(b))',"¿Qué se imprime?",["True True","False False","False True"],2,"Son valores diferentes y ambos son falsos al evaluarlos como condición."],
  reflexion:"¿Qué consecuencia tendría capturar cualquier Exception y devolver None?",claves:["Se confundirían errores de permisos o de codificación con la ausencia.","El diagnóstico podría provocar que se reemplacen datos válidos."]},
{
  titulo:"Un informe reproducible",
  pregunta:"¿Cómo compruebas el guardado sin consultar la lista original?",
  problema:"Tu programa dice «Guardado» porque imprime la misma lista que acaba de recibir. Si otro proceso nunca puede encontrar el archivo, ese mensaje da una confianza falsa.",
  teoria:[
    "Separa tres responsabilidades. Una función transforma las tareas en líneas, otra escribe el informe y una tercera lo lee. Puedes verificar cada una con datos pequeños y repetir con otra carpeta.",
    "`\"\\n\".join(lineas)` coloca un salto entre las fichas. Respeta el orden recibido y produce texto vacío cuando la colección está vacía. Para este informe usamos títulos de una sola línea, como los que admite el menú.",
    "La prueba decisiva es ejecutar una lectura nueva sin acceso a la lista en memoria y comparar todos los campos. Este informe está hecho para personas. Separar fichas por barras no garantiza recuperar los tipos si un título contiene una barra. En la unidad 02 guardarás los registros con JSON."
  ],
  partes:[['"\\n"',"El separador es un salto de línea."],[".join(","Une textos en el orden de la colección."],["lineas","Cada elemento debe ser una cadena. La función ficha ya entrega una."],[")","El resultado se puede escribir de una sola vez."]],
  ejemplo:conRuta('lineas = ["#49 · Hecha", "#63 · Pendiente"]\nruta.write_text("\\n".join(lineas), encoding="utf-8")\nlineas.clear()\nprint(ruta.read_text(encoding="utf-8"))'),
  salida:"#49 · Hecha\n#63 · Pendiente",
  pasos:[["1 · Construir","Dos líneas producen un único salto intermedio."],["2 · Cerrar","Se escribe el informe y se descarta la lista del ejemplo."],["3 · Contrastar","El archivo sigue devolviendo ambos ID y estados. En la misión lo leerás desde otro proceso."]],
  cambios:[
    ["Sin tareas",'print(repr("\\n".join([])))',"''","Se puede reemplazar un informe anterior por texto vacío deliberadamente."],
    ["Dos títulos iguales",'lineas = ["#81 Diseño", "#72 Diseño"]\nprint("\\n".join(lineas[::-1]))',"#72 Diseño\n#81 Diseño","El formato respeta el orden que le entregues y conserva los ID."]],
  error:['print("\\n".join([49, 63]))',"TypeError porque join recibe enteros","Convierte cada elemento en texto. Para tareas usa una ficha completa en lugar de guardar solo los ID."],
  puente:"Después de exportar, inicia otra ejecución desde labs. Debe leer el mismo informe aunque el nombre de la carpeta del proyecto tenga espacios. Comprueba que las dos tareas llamadas Revisar diseño sigan siendo distinguibles.",
  lab:"Escribe en una carpeta temporal las líneas #81 Diseño y #72 Diseño. Descarta la lista, lee el archivo de nuevo y muestra el número de líneas seguido de la última en otra línea.",
  meta:"2\n#72 Diseño",sol:conRuta('lineas = ["#81 Diseño", "#72 Diseño"]\nruta.write_text("\\n".join(lineas), encoding="utf-8")\nlineas.clear()\nleidas = ruta.read_text(encoding="utf-8").splitlines()\nprint(len(leidas))\nprint(leidas[-1])'),
  orientacion:"Separa guardar de volver a consultar.",pista:"Usa splitlines() sobre el texto recuperado.",
  quiz:['print(repr("\\n".join(["A", "B"])))',"¿Dónde queda el salto?",["'A\\nB'","'A\\nB\\n'","'AB'"],0,"join coloca un separador entre dos elementos."],
  reflexion:"¿Por qué dos ejecuciones separadas prueban más que imprimir la lista después de guardar?",claves:["La segunda ejecución no tiene acceso a la lista anterior.","Tiene que localizar el mismo archivo y recuperar los datos correctos."]}
];

export const extra = {
  lab:"Un taller necesita un informe de asistencia. En una carpeta temporal prepara listas/T02.txt, guarda los nombres Inés y Tomás en líneas distintas y recupera el archivo. Muestra el nombre del archivo y luego los nombres en orden inverso, sin modificar el archivo.",
  meta:"T02.txt\nTomás\nInés", orientacion:"Primero decide qué orden debe quedar en disco.",pista:"Invierte las líneas solo después de leerlas.",
  sol:demo('ruta = Path(carpeta) / "listas" / "T02.txt"\nruta.parent.mkdir(parents=True, exist_ok=True)\nwith ruta.open("w", encoding="utf-8") as f:\n    f.write("Inés\\nTomás")\nwith ruta.open("r", encoding="utf-8") as f:\n    nombres = f.read().splitlines()\nprint(ruta.name)\nfor nombre in reversed(nombres):\n    print(nombre)')
};
