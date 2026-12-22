// Cada paso se corresponde con un reto del archivo del estudiante.
// título, idea, motivo, ejemplo, resultado, consigna breve, temas para profundizar.
export const pasosCurso = [
  [
    ["Tu primer mensaje",
      "Python es un lenguaje para dar instrucciones a una computadora. Puedes usarlo para ordenar archivos, analizar datos o crear aplicaciones.",
      "Con `print()` muestras en pantalla el texto entre comillas. Úsalo para saber que tu programa arrancó.",
      'print("Hola")',"Hola",
      "Cambia el texto entre comillas a `Python Command Center - Luz`. Puedes usar tu nombre. Pulsa **Ejecutar** para ver el cambio y luego **Comprobar**."],
    ["Cambia el mensaje",
      "En `print(\"Hola\")`, Python muestra lo que está entre las comillas. Puedes cambiar ese texto y volver a ejecutar la misma instrucción.",
      "Tu nombre identificaba la prueba. Ahora deja el título que verá cualquier persona que abra tu programa.",
      'print("Mi programa")',"Mi programa",
      "Quita el guion y tu palabra. Deja solo `Python Command Center` entre las comillas y comprueba el resultado."]
  ],
  [
    ["El título",
      "`print()` muestra el texto tal como lo escribes entre comillas, con sus espacios y mayúsculas.",
      "Un título en mayúsculas ayuda a reconocer el nombre del programa entre los demás mensajes.",
      'print("MI AGENDA")',"MI AGENDA",
      "Cambia el texto de tu programa a `PYTHON COMMAND CENTER`. Conserva las comillas y los paréntesis.",[3,2]],
    ["El marco",
      "Python lee las instrucciones de arriba hacia abajo. Cada `print()` deja la siguiente línea lista para otro mensaje.",
      "Puedes enmarcar el título con una línea encima y otra debajo. El orden de las instrucciones decide dónde aparece cada una.",
      'print("======")\nprint("AGENDA")\nprint("======")',"======\nAGENDA\n======",
      "Añade un `print()` antes del título y otro después. Copia esta barra de 36 signos entre las comillas de ambos.",[1,7]],
    ["La bienvenida",
      "`print()` sin texto deja una línea en blanco. Con texto, muestra el mensaje que escribas.",
      "Dejar un espacio entre el marco y el saludo hace que la bienvenida sea más fácil de leer.",
      'print("AGENDA")\nprint()\nprint("Hola.")',"AGENDA\n\nHola.",
      "Debajo del marco, deja una línea vacía y muestra `Bienvenido a tu centro de comandos.` Incluye el punto final.",[7,8]]
  ],
  [
    ["Barras automáticas",
      "En Python, `*` entre un texto y un número entero repite el texto esa cantidad de veces.", "Con un solo número puedes controlar la longitud de la barra sin contar signos.",
      'print("=" * 5)',"=====","Genera las dos barras con `* 36`. Conserva exactamente el resto de tu bienvenida.",[1,3]],
    ["El título centrado",
      "`center()` añade espacios alrededor de un texto hasta completar el ancho que le indiques.",
      "El título queda en el centro aunque cambie la longitud del marco.",
      'print("SOL".center(7, "."))',"..SOL..","Aplica `.center(36)` al título sin espacios escritos a mano. Conserva las dos barras y el saludo.",[6,7]],
    ["Un marco más ancho",
      'En `"=" * 8` y `"SOL".center(8)`, el 8 indica cuántos caracteres ocupa cada línea.',
      "Al ampliar el marco necesitas que las tres líneas sigan midiendo lo mismo.",
      'print("=" * 8)\nprint("SOL".center(8))',"========\n  SOL   ","Cambia de 36 a 44 en las dos barras y en `center()`. Mantén la separación y el saludo.",[2,8]]
  ],
  [
    ["Configura tu aplicación","Una variable le da un nombre a un valor. Con `=` guardas el valor y con el nombre lo vuelves a usar.",
      "Si el ancho está en una variable, puedes cambiar todo el marco en un solo lugar.",'ancho = 5\nprint("=" * ancho)',"=====",null,[1,2,4]],
    ["Simula el arranque","Puedes actualizar una variable usando su valor anterior.","Así cuentas los módulos a medida que terminan de cargar.",
      'total = 0\ntotal = total + 1\nprint(total)',"1",null,[5,6]],
    ["Personaliza el saludo","El signo `+` une textos. El nuevo mensaje conserva el valor que tenía cada parte cuando lo creaste.",
      "Si usas el nombre de la persona en el saludo, el programa puede recibir a distintos usuarios.",
      'nombre = "Luz"\nprint("Hola, " + nombre)',"Hola, Luz",null,[7,8]],
    ["Cambia de equipo","Una configuración reúne los valores que cambian de un equipo a otro.",
      "Comprueba si puedes adaptar la terminal a Sofia cambiando solo los cinco datos iniciales.",null,null,null,[8]]
  ],
  [
    ["Recupera el ancho","`int()` convierte un texto que representa un entero en un número.",
      "La terminal recibe el ancho como texto, pero necesita un entero para dibujar el marco.",
      'print(int("008"))',"8",null,[2,3]],
    ["Configura la sesión","`float()` admite decimales. `str()` convierte un valor en texto.",
      "La pausa se mide con decimales y el resumen debe mostrarla junto a su unidad.",
      'print(str(float("0.50")) + " s")',"0.5 s",null,[4,5]],
    ["Registra el estado","`True` y `False` indican si algo se cumple. `None` representa la ausencia de un valor.",
      "La terminal puede estar encendida aunque nadie haya escrito todavía un comando.",
      'ultimo = None\nprint(isinstance(ultimo, str))',"False",null,[6,7]],
    ["Actualiza el perfil","Los ceros de un texto se conservan. Al convertirlo en número, pueden desaparecer.",
      "La versión necesita el último cero de 2.10. Las cantidades, en cambio, se usan para calcular.",null,null,null,[1,8]]
  ],
  [
    ["Calcula con dos valores","Los operadores `+`, `-`, `*` y `/` suman, restan, multiplican y dividen números.",
      "Guarda cada resultado para mostrarlo en tu calculadora y poder usarlo después.",
      "total = 6 * 3\nprint(total)","18",null,[1,2]],
    ["Completa las ocho operaciones","`//` cuenta los grupos completos y `%` calcula el resto. `**` eleva un número a una potencia.",
      "Para repartir cajas necesitas saber cuántas puedes llenar y cuántas piezas sobran.",
      "print(11 // 4, 11 % 4)","2 3",null,[3,4,5]],
    ["Interpreta los resultados","Una comparación devuelve `True` o `False`. Con `and`, `or` y `not` puedes combinar condiciones.",
      "La calculadora puede avisarte si el reparto necesita revisión.",
      "resto = 3\nprint(resto == 0)","False",null,[6,7,8]],
    ["Cambia el reparto","Al cambiar los números de partida, Python vuelve a calcular cada resultado al ejecutar el programa.",
      "Prueba si tu calculadora también detecta un reparto con sobrantes.",null,null,null,[3]]
  ],
  [
    ["Pregunta el nombre","`input()` muestra una pregunta y espera a que escribas una respuesta. Al pulsar Enter, devuelve el texto.",
      "Quien use la terminal puede elegir su nombre sin editar el programa.",
      'nombre = input("Nombre: ")\nprint("Hola", nombre)',"Nombre: Luz\nHola Luz",null,[1,2,3]],
    ["Lee las cantidades","`input()` siempre devuelve texto. Con `int(input())` conviertes la respuesta en un entero.",
      "Así puedes calcular con las cantidades que escribe cada persona.",
      'n = int(input("Piezas: "))\nprint(n + 1)',"Piezas: 5\n6",null,[4,5,7]],
    ["Entrega un informe","`print()` acepta varios valores separados por comas y deja un espacio entre ellos.",
      "Reúne el nombre, los grupos y el resto en una sola frase para que se entienda el resultado.",
      'grupos = 2\nprint("Grupos:", grupos)',"Grupos: 2",null,[3,7]],
    ["Tu terminal interactiva","Probar el mismo programa con datos distintos ayuda a detectar resultados escritos a mano.",
      "Vas a comprobar un caso con sobrantes, uno exacto y otro donde faltan piezas para completar el primer grupo.",null,null,null,[8]]
  ]
];

export const rutaConexion=(u=0)=>"#/foundations/0"+u+"/paso/0";
export const nombresUnidad=["Primer programa","Salida con print()","Texto y formato","Variables","Tipos y conversiones","Operadores","Entrada de datos"];
export const rutaPaso=(u,k)=>!u ? "#/foundations/00/"+(k===1?1:5) : "#/foundations/0"+u+"/practica/"+k;
export const clavePaso=(u,k)=>k===pasosCurso[u].length?String(u):u+"."+k;

export const extrasPrint=[
  ["El orden de las líneas","Python sigue las instrucciones de arriba hacia abajo.","Al mover una línea decides qué mensaje ve primero la persona."],
  ["Cómo llamar a print","Python ya incluye `print`. Escribe su nombre en minúsculas y añade los paréntesis.","Un nombre mal escrito impide que el programa encuentre la instrucción."],
  ["Comillas y paréntesis","Las comillas delimitan el texto. Los paréntesis encierran lo que recibe `print`.","Puedes usar comillas simples por fuera para mostrar comillas dobles dentro de un mensaje."],
  ["Texto y cálculos","Entre comillas, `\"2 + 3\"` es texto. Sin ellas, Python calcula `2 + 3`.","Así puedes mostrar tanto una operación como su resultado."],
  ["Combinar valores","`print` separa con un espacio los valores que le pasas con comas.","Puedes mostrar una etiqueta y un número juntos."],
  ["Elegir un separador","`sep` cambia el espacio que aparece entre dos valores.","Úsalo para separar las partes de una fecha con barras."],
  ["Continuar en la misma línea","`end` decide qué se escribe al final de un mensaje.","Con `end=\" \"` puedes seguir escribiendo en la misma línea."],
  ["Qué devuelve print","`print` muestra un mensaje y devuelve `None`, que representa la ausencia de un resultado.","Si pones un print dentro de otro, el segundo muestra ese valor."],
];

// El orden didáctico es independiente de los identificadores de archivo.
// Los ejercicios breves usan las mismas pruebas, borradores y commits anteriores.
const ejercicios = [
  [],
  [
    {lab:5, inicio:'print("Opciones")', contenido:[
      "Texto y números",
      "Una coma separa los valores que recibe `print()`. Python deja un espacio entre ellos al mostrarlos.",
      "Así puedes indicar cuántas opciones tiene el menú de tu terminal.",
      'print("Comandos", 3)',"Comandos 3",
      "Muestra `Opciones 5` en una sola línea. Añade el número `5` después de una coma, fuera de las comillas.",[5]
    ]},
    {lab:9, inicio:'print(1, "Saludar")\nprint("disponible")', contenido:[
      "Una opción de menú",
      "`sep` elige qué va entre los valores de un `print()`. `end` elige qué va al final, en lugar del salto de línea.",
      "Puedes mostrar el número, la acción y su estado en una sola línea del menú.",
      'print(2, "Salir", sep=". ", end=" – ")\nprint("activo")',"2. Salir – activo",
      'Ajusta el primer `print()` para que las dos llamadas muestren `1. Saludar – disponible`. Conserva el segundo `print()`.',[6,7]
    ]}
  ],
  [{lab:8, inicio:'print(len("=" * 14), len("INICIO"))', contenido:[
    "Comprueba el ancho",
    "`len()` cuenta los caracteres de un texto, incluidos los espacios.",
    "Mide la barra y el título para saber si ocupan el mismo ancho sin contar a mano.",
    'print(len("SOL"), len("SOL".center(8)))',"3 8",
    "Centra `INICIO` en 14 posiciones dentro del segundo `len()`. Comprueba que ambas medidas sean 14.",[2,8]
  ]}],
  [{lab:7, inicio:'version = "A"\nversion = "B"\nprint(anterior, version)', contenido:[
    "Conserva la versión anterior",
    "Al asignar un texto a otro nombre, ese nombre conserva el valor que tenía el texto en ese momento.",
    "Guarda la versión anterior para comparar la configuración antes y después de un cambio.",
    'modo = "inicio"\nprevio = modo\nmodo = "listo"\nprint(previo, modo)',"inicio listo",
    "Guarda el valor de `version` en `anterior` antes de cambiarlo a B. Muestra `A B`.",[7]
  ]}],
  [{lab:6, inicio:'dato = "0"\nprint(bool(dato))', contenido:[
    "¿Qué significa cero?",
    '`bool()` convierte un valor en `True` o `False`. Un texto con caracteres cuenta como verdadero, incluso si contiene solo un cero.',
    "Convierte primero el texto a un número si quieres comprobar que queda cupo para otra operación.",
    'print(bool(""), bool(0), bool(2))',"False False True",
    "En el mismo `print()` añade `bool(int(dato))` después de una coma. Compara qué sucede con y sin conversión.",[6]
  ]}],
  [{lab:8, inicio:'a = 12\nb = 0\nprint(a % b == 0)', contenido:[
    "Evita dividir por cero",
    "Si la primera condición de `and` es falsa, Python omite la segunda.",
    "Comprueba que el tamaño del grupo sea distinto de cero antes de calcular el resto.",
    "grupo = 0\nprint(grupo != 0 and 10 % grupo == 0)","False",
    "Añade la comprobación `b != 0` antes de calcular el resto. Usa `and` para que la terminal muestre `False` sin fallar.",[8]
  ]}],
  [{lab:6, inicio:'pausa = input()\nprint(pausa * 2)', contenido:[
    "Lee una pausa decimal",
    "`input()` entrega texto. `float()` lo convierte en un número que admite decimales.",
    "Una pausa de menos de un segundo necesita decimales. Si multiplicas el texto directamente, se repite.",
    'pausa = float("1.25")\nprint(pausa * 2)',"2.5",
    "Convierte con `float()` la respuesta de `input()` antes de guardarla en `pausa`. Prueba con `0.75`.",[6]
  ]}]
];

// k numera las actividades de cada unidad: 1..RETOS_PROYECTO son los retos de main.py. Los laboratorios van
// desplazados RETOS_PROYECTO posiciones (lab 5 → k 9) y K_EXTRA es el laboratorio extra.
export const RETOS_PROYECTO=4;
export const K_EXTRA=13;
// Desde la 03 el cuarto reto de main.py es la misión que cierra la unidad: los laboratorios se insertan antes.
const POSICION_MISION=RETOS_PROYECTO-1;

if(ejercicios.length!==pasosCurso.length)throw new Error("ejercicios y pasosCurso deben tener una entrada por unidad");

export function claveActividad(u,k){
  if(k===K_EXTRA)return u===1?"lab-extra":"lab-extra0"+u;
  return k>RETOS_PROYECTO?"lab-0"+u+"."+(k-RETOS_PROYECTO):clavePaso(u,k);
}

export const secuencias=pasosCurso.map((proyecto,u)=>{
  const orden=proyecto.map((contenido,i)=>({k:i+1,contenido}));
  orden.splice(POSICION_MISION,0,...ejercicios[u].map(({lab,...datos})=>({...datos,k:lab+RETOS_PROYECTO})));
  return orden.map(({k,contenido,inicio},i)=>({
    k,contenido,inicio,titulo:contenido[0],clave:claveActividad(u,k),
    href:u?"#/foundations/0"+u+"/paso/"+(i+1):rutaPaso(0,k)
  }));
});

export function pendienteUnidad(u,historial){
  const hechos=new Set(historial.map(h=>h.reto));
  return secuencias[u].find(p=>!hechos.has(p.clave));
}

/** El paso 0 se comparte. Nunca forma parte de las entregas de Git. */
export function continuarDesdeConexion(u,historial,siguiente){
  const pendiente=pendienteUnidad(u,historial);
  const requerida=secuencias.findIndex(lista=>lista.some(p=>p.clave===siguiente));
  if(requerida>=0 && requerida<u){
    const previa=pendienteUnidad(requerida,historial);
    if(previa)return previa;
  }
  if(pendiente)return pendiente;
  for(let j=u+1;j<secuencias.length;j++){
    const proximo=pendienteUnidad(j,historial);
    if(proximo)return proximo;
  }
  return null;
}
