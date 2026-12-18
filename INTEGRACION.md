# Desarrollo local de ORIGAMI

Un frontend sirve los dos cursos. Los ejercicios y las comprobaciones viven en repositorios independientes. Usa Node 22 o posterior y Python 3.11 o posterior.

## Arranque conjunto

En origami-agent-playground ejecuta `npm run local`. Compila la plataforma y mantiene los tres servidores en una terminal. Abre los enlaces privados que imprime para conectar cada curso en el mismo navegador. Deja la terminal abierta y usa otra para trabajar. Ctrl+C detiene los tres procesos.

| Repositorio | Puerto local | Qué se edita |
|---|---|---|
| origami-agent-playground | 5187 | Catálogo, navegación, teoría, vistas y preguntas |
| origami-agent-workshop | 8765 | Agente, ejercicios y pruebas de W01 |
| origami-python-foundations | 8771 | main.py, labs, comprobador y servidor de Foundations |

El catálogo está en http://127.0.0.1:5187/. La guía retira el fragmento del enlace al conectar y conserva cada sesión por separado. No compartas los enlaces. Usa una sola instancia por servidor. Si solo necesitas la interfaz, npm run dev mantiene el servidor habitual en el puerto 5173.

## Configuración en otra computadora

De forma predeterminada los tres repositorios se buscan uno al lado de otro. Si se encuentran en rutas distintas, desde el frontend registra las rutas de tus copias de confianza una sola vez. Usa las carpetas de ejercicios del estudiante.

    git config --local origami.workshop /ruta/a/origami-agent-workshop
    git config --local origami.foundations /ruta/a/origami-python-foundations

Las variables ORIGAMI_WORKSHOP_DIR y ORIGAMI_FOUNDATIONS_DIR tienen prioridad sobre esas rutas. Ninguna ruta de esta computadora forma parte del código versionado. El lanzador transmite el origen local a los servidores sin modificar la dirección publicada de W01.

## Pruebas

En el frontend ejecuta npm test. La prueba que combina contenido y ejercicios de Foundations usa una carpeta temporal y requiere el segundo repositorio. Si está ausente se indica como omitida. Para verificar W01 con Chrome ejecuta:

    npm run e2e -- --modo local --workshop "$(git config --local origami.workshop)"

En origami-python-foundations ejecuta python3 -B -m unittest y python3 comprobar.py entorno. Lee el README de cada curso para sus comandos de entrega.

## Límites del piloto

Las unidades 00 y 01 están disponibles, las posteriores solo tienen programa. La URL de Foundations apunta a la plataforma local. Antes de distribuir el curso hay que configurar su dominio público en plataforma.json y validar la conexión desde ese origen. El lanzador local, los resultados y los códigos de sesión no forman parte del despliegue web.
