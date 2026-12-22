# Python Foundations I · aula en Vercel

Desde [Origami](https://origami-agent-playground.vercel.app/) pulsa **Empezar desde cero** para ir al [paso 0](https://origami-agent-playground.vercel.app/#/foundations/00/paso/0). También puedes abrir la ficha de Python Foundations I en el mapa. Las unidades 00 a 06 tienen 31 ejercicios. Todo se hace en el navegador.

## Publicación

La plataforma usa `scripts/build.mjs`. El build de producción de Vercel incluye la vista dividida y el video. La función `api/aula.js` atiende el dominio principal y comunica solo las operaciones del aula y su cookie de sesión al [servicio de Foundations](https://origami-aula-piloto.vercel.app/). Los despliegues de vista previa no admiten las sesiones de producción.

La GitHub App conserva su callback en el servicio de Foundations. El servicio devuelve un comprobante cifrado de 90 segundos a una dirección fija de la plataforma. Para canjearlo se comprueban la sesión que inició el flujo, el parámetro `state` y el verificador PKCE. El navegador vuelve al paso 0. Cada dominio usa su propia sesión y ambos recuperan las entregas desde el mismo repositorio.

Despliega primero el paquete del servicio cuando cambie la API de Python. La integración de GitHub despliega la plataforma al actualizar `main`. Si cambia el dominio oficial, actualiza las constantes de origen de ambas funciones y sus pruebas. Guarda `AULA_GITHUB` únicamente en el servicio de Foundations.

## Recorrido

1. Autoriza **Origami Learning** en GitHub y elige **Only select repositories**. Usa un repositorio personal vacío, sin README, o el mismo que ya conectaste.
2. Confirma el destino en la página. **Ejecutar** prueba el código sin publicarlo. **Comprobar y enviar** evalúa el ejercicio y publica un único commit si pasa.
3. Desde el paso 0 puedes ver el progreso y continuar. Cada ejercicio aprobado muestra su versión y el enlace al commit.
4. Los siete laboratorios usan `labs/`. Las otras 24 entregas usan `main.py`. La entrega 06 vuelve a comprobar el código de 6.3 con tres juegos de datos y conserva el archivo.
5. Al volver a entrar elige la misma cuenta y el mismo repositorio. Los borradores no enviados y las respuestas de repaso se guardan en el navegador. Las aprobaciones se recuperan de GitHub.

## Vista del ejercicio

Los 31 ejercicios abren con la teoría y el ejemplo a la izquierda y la práctica a la derecha. En pantallas de menos de 680 píxeles, las pestañas mantienen el editor y la salida al cambiar de sección. **Índice** permite abrir otros pasos y recursos. El paso 0 usa la misma cabecera y el índice. Combina la conexión, la selección del repositorio y el progreso con una presentación en video de 33 segundos. Los capítulos y su resumen se encuentran en **Contenido del video**.

## Empaquetado y verificación

Desde el frontend, prepara un directorio exclusivo para el paquete. Esta versión funciona con el mismo commit de Python Foundations que descarga `npm run aula`. Si el curso ya incluye `tests/evaluacion_web.py`, el empaquetador utiliza ese comprobador.

```sh
git clone https://github.com/origamicomunity/origami-python-foundations.git ../piloto-python
git -C ../piloto-python switch --detach 0291c8fca2467a3d61808c5afa54285c4eb17453
node scripts/aula-web/preparar.mjs ../paquete-piloto ../piloto-python
python3 -B scripts/aula-web/test_aula.py ../paquete-piloto -v
```

Las pruebas requieren Node, Python, `cryptography` y un puerto de loopback. El empaquetador toma las claves y el orden de `secuencias`. Las soluciones de integración y el simulador quedan fuera del despliegue. El comprobador web restringe la ejecución a las operaciones de Foundations I. El servidor nunca abre un intérprete del sistema con el código del alumno.

## Prueba visual local

Con el paquete de prueba ya preparado, ejecuta `python3 -B scripts/aula-web/vista_local.py ../paquete-piloto` y abre [el paso 0](http://127.0.0.1:5550/#/foundations/00/paso/0).

El servidor escucha en la interfaz local y permite saltar a cualquier ejercicio. Cuando falta una entrega anterior, usa el ejemplo correspondiente como base. Los borradores se guardan en el navegador y las aprobaciones solo en la memoria del servidor, compartida entre las pestañas de prueba. El servidor local no se incluye en el despliegue, no usa credenciales y no publica commits.

## Configuración de la GitHub App

- Habilitar cuentas externas, permiso de contenido de lectura y escritura y metadatos de lectura. Webhook desactivado.
- El callback OAuth termina en `/api/aula` y el retorno tras instalar o modificar la instalación termina en `/api/aula?instalada=1`. Usar el dominio estable del piloto.
- En el proyecto aislado de Vercel, guardar `AULA_GITHUB` como variable sensible. Es un objeto JSON con `origin` (origen HTTPS exacto sin barra final), `id` numérico de la app, `slug`, `client_id`, `client_secret` y `key` (clave de Fernet). Mantener los secretos fuera de los archivos y del HTML.
- El nombre público de instalación se configura por separado con `AULA_GITHUB_SLUG=origami-learning` en el servicio. Solo para una instalación nueva se comprueba el ID en GitHub. Durante un cambio de nombre se admite también el `slug` original de `AULA_GITHUB` si conserva ese ID. Las instalaciones existentes se reconocen por ID y mantienen sus permisos.
- La sesión cifrada dura una hora y se descarta al desconectar. Para quitar también el permiso de la app, hacerlo en GitHub.

## Cómo se conserva el progreso

El primer commit se valida contra el código y el árbol original para admitir las entregas del primer piloto. A partir del segundo, el mensaje incluye un comprobante de aprobación vinculado al alumno, al repositorio, al ejercicio, al commit anterior y al árbol de archivos. El servidor verifica los comprobantes en orden. La clave `key` debe conservarse entre despliegues. Para rotarla se necesita admitir los comprobantes anteriores durante la migración.

Los cambios se publican en la rama predeterminada sin forzarla. Si el historial se modificó fuera del aula o contiene archivos ajenos al curso, se detiene la entrega para proteger el trabajo. Un reintento con el mismo código recupera la aprobación. Si GitHub deja de responder, vuelve a abrir el ejercicio antes de reenviar.
