# Probar Python Foundations I

El aula funciona en tu computadora. Puedes hacer los 31 ejercicios desde el navegador. Para guardar cada entrega en tu GitHub necesitas una cuenta personal y un repositorio vacío.

## Arranque

1. Ten a mano [Node.js 22 o superior](https://nodejs.org/), [Python 3.11 o superior](https://www.python.org/downloads/) y [Git](https://git-scm.com/downloads). Para subir las entregas instala también [GitHub CLI](https://cli.github.com/). Puedes probar el curso sin cuenta con **Probar sin GitHub**.
2. [Descarga el piloto](https://github.com/origamicomunity/origami-agent-playground/archive/refs/heads/piloto-foundations-i.zip), descomprime la carpeta y abre una terminal dentro de ella, donde está `package.json`.
3. Ejecuta `npm run aula`. La primera vez se descarga el material de Python desde GitHub. No hace falta instalar paquetes de npm.
4. Abre el [paso 0 · Conectar repositorio](http://127.0.0.1:5412/#/foundations/00/paso/0) en la misma computadora. Mantén abierta la terminal.

## Primera prueba

- **Con GitHub.** [Crea un repositorio](https://github.com/new) en tu cuenta, por ejemplo `mi-terminal`. Puede ser privado. Déjalo sin README, licencia ni .gitignore. Pega su enlace en el paso 0 y autoriza GitHub CLI con la cuenta propietaria. Lee los permisos antes de continuar. Introduce el código de autorización solo en GitHub.
- **Sin GitHub.** Elige **Probar sin GitHub**. Los ejercicios se guardan en una copia local separada. Esta copia no se transfiere al conectar una cuenta.
- **Empezar.** En «Tu primer mensaje», escribe un nombre de prueba dentro de las comillas después del título, por ejemplo `Python Command Center - Luz`. Pulsa **Ejecutar** para ver el resultado. Al elegir **Comprobar y enviar**, si el ejercicio pasa las pruebas se crea un commit y se envía al repositorio. En el modo local el botón dice **Comprobar**.
- **Cerrar y volver.** Para terminar usa **Desconectar** o **Salir de la prueba** en el paso 0 y pulsa Ctrl+C en la terminal. Conserva la carpeta del piloto. Para seguir, ejecuta `npm run aula` en la misma carpeta y vuelve a elegir la misma opción o el mismo repositorio.

## Configuración local

El piloto usa el puerto 5412. Puedes cambiarlo con `AULA_PUERTO`. Los proyectos se guardan fuera de la web en `.origami/aula/proyectos`. Usa una copia del piloto por persona en un equipo personal. No publiques ni compartas la carpeta después de empezar. Comparte siempre el enlace de descarga limpio.

Para desarrollar con un clon local del [proyecto Python](https://github.com/origamicomunity/origami-python-foundations/tree/piloto-foundations-i), define `ORIGAMI_FOUNDATIONS_DIR` antes de ejecutar `npm run aula`. Para elegir otro intérprete utiliza `PYTHON`. La distribución estática habitual de Vercel no incluye el servidor del aula.

## Recorrido del estudiante

El paso 0 muestra la conexión compartida antes de los ejercicios en cada unidad. Si el aula ya tiene una sesión activa, el estudiante puede ver el destino, revisar su progreso o continuar. La conexión no cuenta como ejercicio ni genera un commit.

Las unidades 00 a 06 reúnen 31 pasos en un solo recorrido numerado. Hay 24 cambios o entregas de `main.py` y 7 ejercicios breves con archivo propio. Cada paso presenta la idea, su uso en el programa y el editor en la misma vista. Los ejemplos muestran código y resultado. Las explicaciones largas se abren bajo el editor. El menú «Recursos y repaso» agrupa las herramientas de consulta y las evaluaciones.

La secuencia se define en `src/js/paginas/pasos-foundations.js`. La numeración de pantalla es independiente de las claves de Git. Los avances existentes se conservan y la comprobación de `main.py` sigue sus propios requisitos. Las rutas de teoría y repaso por tema abren el ejercicio relacionado, con el contenido original desplegable.

## Autorización y envío

El inicio de sesión usa GitHub CLI en un directorio temporal privado por sesión, con un perfil aislado del Git de la computadora. Los permisos de GitHub CLI son más amplios que el repositorio elegido. Por eso esta modalidad es solo para pruebas en un equipo personal. Al finalizar la autorización, gh escribe su perfil en una carpeta privada temporal. El servidor recupera la credencial de esa sesión y borra el perfil. La credencial permanece en memoria hasta desconectar, una hora de inactividad o el cierre del servidor. Si se interrumpe la autorización en ese momento puede quedar el perfil temporal. La alumna puede revocar la autorización en GitHub. Para una versión alojada conviene usar una GitHub App con acceso limitado al repo elegido y almacenamiento seguro de credenciales.

El servidor acepta únicamente solicitudes locales de su mismo origen con la sesión del navegador. La alumna confirma el repositorio vacío y la cuenta propietaria. La primera conexión prepara el proyecto en local. El archivo de cada ejercicio se envía al aprobar. El intérprete de expresiones de estas unidades recorre el árbol sintáctico y aplica operaciones permitidas con límites de tamaño. Nunca carga ni ejecuta módulos del alumno. La unidad 06 admite respuestas interactivas y verifica la entrega con los tres casos previstos. Foundations II continúa con el recorrido anterior.

## Revisión local

La variante opcional `AULA_ENSAYO=1` se activa tanto en el build como en el servidor y deshabilita las acciones de GitHub. El enlace al aula con GitHub apunta al puerto local 5412 por defecto. Para cambiarlo configura `AULA_PUERTO_REAL` al compilar. La vista de prueba ofrece las bases de las unidades 03 a 06. Para revisar desde el inicio, añade `AULA_DESDE=0` al build. Prepara una copia en cada subcarpeta correspondiente de `AULA_DATOS` (`0` a `6`), con su remoto `practica.git` y el proyecto aprobado hasta la unidad anterior. La base `0` comienza vacía. El selector de progreso o `?desde=1` antes del fragmento de la URL permite cambiar de copia. Los borradores se separan por copia y por reto. Usa siempre una carpeta distinta para el aula de estudiantes.
