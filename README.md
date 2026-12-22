# ORIGAMI · Plataforma de cursos

## Python Foundations I en el navegador

[Abre el aula](https://origami-agent-playground.vercel.app/#/foundations/00/paso/0) desde **Empezar desde cero** en la portada de Origami. El paso 0 presenta el proyecto y conecta tu repositorio. Los 31 ejercicios muestran la teoría junto al editor. Cada ejercicio aprobado guarda un commit en tu repositorio. Solo necesitas el navegador y una cuenta de GitHub. [Documentación del aula web](scripts/aula-web/README.md).

### Opción para desarrollo local

[Descarga el aula y sigue la guía de inicio](scripts/AULA.md). Ejecuta `npm run aula` en la carpeta del proyecto y abre el [paso 0](http://127.0.0.1:5412/#/foundations/00/paso/0). El arranque prepara los ejercicios de Python automáticamente. Puedes conectar tu repositorio o practicar en local.

## Otros cursos

El catálogo incluye Agent Workshop y Python Foundations. Para iniciar los dos cursos desde sus repositorios ejecuta `npm run local`. Consulta [integración local](INTEGRACION.md) para configurar rutas, puertos y pruebas.

## Guía específica de Agent Workshop

La página del taller **W01 · Construye un agente sin SDK**: preparación del entorno, lección, microdesafíos, pistas y la vista que dibuja lo que hizo el agente. Es un **sitio estático** (HTML, CSS y JavaScript sin dependencias) pensado para publicarse en Vercel.

La plataforma **no ejecuta nada**. Cada alumna clona el repositorio de ejercicios ([`origami-agent-workshop`](#2-el-otro-repositorio-origami-agent-workshop)), escribe el código en su editor, lo comprueba en su terminal con `python comprobar.py …` y arranca un servidor local de solo lectura. La página lee ese servidor en `http://127.0.0.1:PUERTO` y muestra lo que pasó.

```
 Vercel (https)                     computadora de la alumna
┌──────────────────────┐  fetch    ┌───────────────────────────────────────┐
│ origami-agent-       │ ────────▶ │ python visualizer/server.py           │
│ playground (estático)│  solo GET │  · escucha solo en 127.0.0.1          │
│  · lección, retos    │ ◀──────── │  · lee .origami/ (resultados, eventos)│
│  · localStorage:     │   JSON    │  · nunca lee .env ni ejecuta nada     │
│    navegación        │           │ python comprobar.py 1.1 · ver 1 …     │
└──────────────────────┘           └───────────────────────────────────────┘
```

## 1. Qué hay aquí

| Ruta | Qué es |
|---|---|
| `src/index.html`, `src/curso.js` | La página y su punto de entrada. Sin frameworks, dependencias ni bundler; CSP estricta (sin scripts en línea) |
| `src/js/` | El código de la página en módulos ES: `estado` (lo compartido y lo que guarda el navegador), `dom`, `codigo`, `conexion` (servidor local), `progreso`, `lateral`, `piezas` (lo que comparten las páginas), `resultado` (lo que dijo tu terminal) y `navegacion` (rutas y arranque). Una página por archivo en `js/paginas/`. El build precarga todos los módulos (`modulepreload`) |
| `src/css/` | Los estilos, en el orden en que `index.html` los enlaza, que es el de la cascada: `base`, `marco`, `piezas`, `resultado`, una hoja por página en `css/paginas/`, `angosto` (pantallas angostas) y `portada` |
| `src/cursos.json` | La portada y las fichas de cursos. El mapa se define en `portada.cursos.recorrido`. Las conexiones siguen la numeración desde 01 salvo cuando se indican otros destinos en `siguientes`. La especialización aparece aparte. Para habilitar un paso, usa el mismo `id` al publicar el curso. **Para sumar un curso**, agrega una entrada en `cursos` (`id`: su dirección; `estado`: `disponible` o `proximamente`; `entrada`: su primera pantalla; `rutas`: sus direcciones, para «Continuar donde quedaste»; `imagen`: la de su tarjeta, en `src/cursos/`, con `ancho`, `alto` y `alt`; `ficha`: sus datos técnicos). La ventana del editor del curso (`ide`) copia datos reales del repositorio de ejercicios: los archivos de su raíz, las líneas de `provider.py` sin resolver, el payload que arma `construir_payload()` y la salida de `comprobar.py 1.1` antes de empezar. Si cambian en el repositorio, actualízalos aquí (la prueba de punta a punta avisa) |
| `src/cursos/` | La imagen de la tarjeta de cada curso: una captura de su página real. Para rehacerla, con `npm run dev` corriendo: `node scripts/imagen-curso.mjs "http://localhost:5173/#/cursos/workshop-01" ".pagina-curso .ide" src/cursos/workshop-01.webp ".ide-editor"` y anota en `cursos.json` el tamaño que imprime |
| `src/js/cisne.js` | Ilustración interactiva de la portada. Admite teclado, control táctil y la preferencia de movimiento reducido. |
| `src/js/paginas/mapa-formacion.js` y `src/css/inicio.css` | Mapa, orientación y fichas de proyectos. Las imágenes de los diez pasos comparten `src/cursos/coleccion.webp`. |
| `src/js/revelar.js` | Las transiciones entre secciones de la portada y de la página de cada curso (D-149): cada bloque aparece al entrar en pantalla y las palabras de los títulos suben desde una máscara. Sin dependencias; no se activa con «menos movimiento» y, sin JavaScript, todo se ve. No toca las páginas de las lecciones |
| `src/leccion_w01.json` | Todos los textos del Workshop 01: preparación (7 pasos), lección, microdesafíos, pistas, experimentos y cierre |
| `origami.config.json` | Configuración única: nombre del repositorio de ejercicios, puerto predeterminado, versión de API compatible |
| `scripts/build.mjs` | Genera `dist/` y `dist/config.json` (con `ORIGAMI_REPO_URL`) |
| `scripts/servir.mjs` | Servidor estático para desarrollo, con las **mismas cabeceras** que `vercel.json` |
| `vercel.json` | Sitio estático, sin instalación, cabeceras de seguridad |
| `tests/plataforma.test.mjs` | Pruebas sin navegador: configuración, cabeceras, servidor estático, reglas de seguridad de la página |
| `tests/e2e.mjs` | W01 de punta a punta con Chrome real y una copia del repositorio de ejercicios |

## 2. El otro repositorio: `origami-agent-workshop`

Es lo que clona cada alumna: `agent.py`, `provider.py`, `comprobar.py`, pruebas, checkpoints y el servidor local de solo lectura (`visualizer/server.py`). No contiene la interfaz.

Las dos piezas se conocen por configuración, no por código:

| Dato | Dónde se escribe | Para qué |
|---|---|---|
| Dirección del repositorio de ejercicios | Aquí: variable `ORIGAMI_REPO_URL` en Vercel | La página muestra el `git clone` correcto en «Prepara tu entorno → 2» |
| Dirección publicada de la plataforma | Allá: `plataforma.json` → `plataforma_url` | El servidor local solo responde a ese origen (CORS explícito) e imprime el enlace para conectarse |

Si cambias el dominio de la plataforma, hay que actualizar `plataforma.json` en el repositorio de ejercicios. Si no, el servidor de cada alumna rechaza la página.

## 3. Ejecutar en tu computadora

Requisito: **Node 22 o más nuevo**. No hay `npm install`: no hay dependencias.

```bash
ORIGAMI_REPO_URL=https://github.com/TU-USUARIO/origami-agent-workshop npm run build
```

```bash
node scripts/servir.mjs
```

La plataforma queda en `http://127.0.0.1:5173`. En la copia del repositorio de ejercicios, arranca el servidor local aceptando ese origen:

```bash
python visualizer/server.py --origen http://127.0.0.1:5173
```

Abre el enlace que imprime, o pega su código en «Prepara tu entorno → 7». `localhost:5173` también se acepta: el servidor agrega solo la variante con `localhost` o con `127.0.0.1`.

`npm run dev` hace el build y sirve en un paso (usa `ORIGAMI_REPO_URL` si está exportada).

### Python Persistence · Unidad 01

Abre `#/cursos/python-persistence` desde el curso 04 del mapa. En `#/persistencia/01/practica`
descarga `src/persistencia-01.zip`, la base de `origami-python-persistence`, y extráela en una carpeta nueva.
El estudiante puede continuar su entrega de Data Structures o usar la agenda incluida.

Desde la carpeta extraída ejecuta `python3 comprobar.py entorno`. Para ver el código y los resultados
en la guía, inicia `python3 visualizer/server.py --origen http://127.0.0.1:5173` con el origen exacto
del frontend local. Abre el enlace que imprime. La conexión usa el puerto 8795 y es independiente
de los otros cursos. En otra terminal ejecuta `python3 comprobar.py 1.1` después de editar `centro/archivos.py`.
Las pruebas de `tests/persistencia.test.mjs` verifican la unidad y el ZIP en una carpeta temporal.

### Python Persistence · Unidad 02

En `#/persistencia/02/practica` se descarga `src/persistencia-02.zip` con la 01 de referencia.
El proyecto original conserva sus plantillas. Para continuar con una entrega propia, traslada
`centro/archivos.py` y los módulos anteriores a una copia nueva y comprueba `python3 comprobar.py 1`.
Ejecuta `python3 visualizer/server.py --unidad 02 --origen http://127.0.0.1:5173` con la URL local adecuada.
Las pruebas de `tests/persistencia-json.test.mjs` verifican los ejemplos, la guía y la recuperación
de la agenda en otro proceso.

### Python Persistence · Unidad 03

La práctica en `#/persistencia/03/practica` usa `src/persistencia-03.zip`. Esta descarga incluye
referencias de las unidades 01 y 02 y la plantilla de `centro/repositorio.py`. Prueba con
`python3 comprobar.py 1` y `python3 comprobar.py 2`. Para conectar esta guía local, usa
`python3 visualizer/server.py --unidad 03 --origen http://127.0.0.1:5173` con tu origen exacto.
El visor y el proyecto usan el mismo turno de cuatro solicitudes. Las pruebas de
`tests/persistencia-repositorio.test.mjs` comparan los resultados de memoria y JSON.

### Python Persistence · Unidad 04

La práctica en `#/persistencia/04/practica` usa `src/persistencia-04.zip` con referencias de la 01 a la 03
y los cuatro bloques de `centro/sqlite_agenda.py`. El servidor se inicia con
`python3 visualizer/server.py --unidad 04 --origen http://127.0.0.1:5173`, ajustando el origen a la guía.
El visor simula las uniones de las pendientes 72 y 81. Las pruebas de `tests/persistencia-sqlite.test.mjs`
comparan su salida con SQLite, el turno de la unidad 03 y el informe al reabrir el archivo.

### Python Persistence · Unidad 05

La práctica en `#/persistencia/05/practica` usa `src/persistencia-05.zip` y `centro/migracion.py`.
La descarga incluye las referencias de la 01 a la 04. Inicia la conexión con
`python3 visualizer/server.py --unidad 05 --origen http://127.0.0.1:5173` usando el origen exacto de la guía.
El visor simula las altas provisionales, la reversión y el reintento sobre una copia del turno anterior.
`tests/persistencia-migracion.test.mjs` contrasta las salidas con la terminal, comprueba que la base original
se conserve y repite la importación desde otra carpeta.

### Python Persistence · Unidad 06

En `#/persistencia/06/practica` descarga `src/persistencia-06.zip`. Incluye las referencias hasta la 05.
Usa Python 3.11 o posterior, crea un entorno virtual con `python3 -m venv .venv` e instala los
requisitos con `.venv/bin/python -m pip install -r requirements-dev.txt` desde la carpeta extraída.
La conexión usa `python3 visualizer/server.py --unidad 06 --origen http://127.0.0.1:5173` con el origen de la guía.
La entrega de `centro/test_persistencia.py` se verifica con `.venv/bin/python comprobar.py 6`.
El ensayo y las seis pruebas trabajan con muestras aisladas. El ZIP final excluye el entorno y la agenda personal.

Para incluir las pruebas de integración con pytest en este frontend, ejecuta
`PYTHON=/ruta/absoluta/a/.venv/bin/python npm test`. Si el intérprete carece de pytest, se omiten
solo las comprobaciones que necesitan ese paquete.

### Python Data Processing · Unidad 01

En `#/procesamiento/01/practica` descarga `src/procesamiento-01.zip`. La carpeta incluye la entrega
de referencia de Knowledge Vault y las tres fuentes de Data Explorer. Para continuar tu entrega
copia los módulos y las muestras equivalentes desde tu ZIP anterior. Conserva `centro/fuentes.py`.
Comprueba el enlace con `python3 comprobar.py entorno`. La práctica de esta unidad usa Python 3.11+
y la biblioteca estándar. Con la guía en el puerto 5401 ejecuta
`python3 visualizer/server.py --origen http://127.0.0.1:5401`. Usa el origen exacto de tu guía.
Prueba la interfaz en `#/procesamiento/01/teoria/9` y el recorrido completo del ZIP con
`node --test tests/procesamiento.test.mjs`.

### Python Data Processing · Unidad 02

Abre `#/procesamiento/02/teoria` y el visor en `teoria/9`. La descarga de Práctica incluye el lector de referencia de la unidad 01 y los cuatro bloques por completar en `centro/normalizacion.py`. Puedes sustituir el lector por tu entrega. Desde la carpeta extraída ejecuta `python3 comprobar.py 1` y después `python3 visualizer/server.py --unidad 02 --origen http://127.0.0.1:5402`, ajustando el puerto al de la guía. Los resultados de la 02 se guardan por separado.

### Python Data Processing · Unidad 03

Abre `#/procesamiento/03/teoria` y el visor en `teoria/9`. El ZIP de Práctica incluye el lector y el normalizador de referencia. Puedes reemplazar ambos por tu entrega de la unidad 02. Comprueba los módulos con `python3 comprobar.py 1` y `python3 comprobar.py 2`. Conecta con `python3 visualizer/server.py --unidad 03 --origen http://127.0.0.1:5403` ajustando el puerto al de la guía. Las pruebas de esta unidad están en `tests/procesamiento-lotes.test.mjs`.

### Python Data Processing · Unidad 04

Abre `#/procesamiento/04/teoria` y el visor en `teoria/9`. El ZIP de Práctica incluye la referencia de las tres unidades anteriores y los cuatro bloques por completar en `centro/documentos.py`. Para usar tu entrega, sustituye los tres módulos anteriores en centro y comprueba las misiones 1, 2 y 3. Conecta con `python3 visualizer/server.py --unidad 04 --origen http://127.0.0.1:5404` ajustando el puerto al de la guía. Ejecuta `node --test tests/procesamiento-documentos.test.mjs` para verificar ejemplos, visor, entregas y laboratorios.

### Python Data Processing · Unidad 05

Abre `#/procesamiento/05/teoria` y el simulador en `teoria/9`. Descarga el ZIP desde Práctica. Puedes sustituir sus cuatro módulos de referencia por los de tu entrega de la unidad 04. Comprueba las misiones anteriores y ejecuta `python3 visualizer/server.py --unidad 05 --origen http://127.0.0.1:5405` con el origen de la guía local. Completa los cuatro bloques de `centro/consultas.py`. Ejecuta `node --test tests/procesamiento-consultas.test.mjs` en el frontend para comparar el simulador con las consultas de Python y verificar los ensayos y laboratorios.

### Python Data Processing · Unidad 06

Abre `#/procesamiento/06/teoria` y el simulador en `teoria/9`. El ZIP inicial permite usar los cinco módulos de referencia o traer los de la unidad 05. Para conectar la vista local ejecuta `python3 visualizer/server.py --unidad 06 --origen http://127.0.0.1:5406` con el origen de la guía. La práctica usa `centro/entrega.py`. Tras comprobar los cuatro pasos, el estudiante crea su propio ZIP con `python3 exportar.py entregar`. La prueba `node --test tests/procesamiento-entrega.test.mjs` extrae esa entrega en otra carpeta y reproduce la auditoría.

## 4. Pruebas

```bash
npm test
```

9 pruebas sin navegador, en menos de un segundo.

```bash
npm run e2e
```

Recorrido completo de W01 con Chrome real (Node 22+, Chrome o Chromium, Python 3.11+, `openssl`). Por defecto usa `../origami-agent-workshop/entregas/participante/origami-agent-workshop`; genérala antes con `python3 herramientas/generar_entregas.py` en ese repositorio, o indica otra carpeta con `--workshop`.

| Opción | Qué hace |
|---|---|
| `--modo publico` (predeterminado) | **Simula** el despliegue: la plataforma por HTTPS en `https://origami-prueba.test` con certificado propio, y Chrome la trata como dirección pública, así que se activa de verdad su regla de «acceso a la red local». Prueba el permiso concedido y negado |
| `--modo local` | La plataforma en `http://127.0.0.1` (desarrollo) |
| `--capturas carpeta` | Guarda capturas PNG de cada escenario |
| `--chrome ruta` · `--python python3` | Si no los encuentra solo |

Escenarios: **A** primera visita y preparación · **B** los tres microdesafíos, con fallos y correcciones escritos en los archivos reales · **C** `comprobar.py ver 1` con pausa real, repaso y un experimento · **D** recarga, servidor cerrado y reiniciado, ventana privada, «Reiniciar recorrido» · **E** HTTPS y permiso de red local. Además: celular de 375 px y que la página solo haga lecturas `GET` a `127.0.0.1`.

El modo `publico` es una simulación local. **No reemplaza** probar el dominio real de Vercel (sección 7).

## 5. Publicar en Vercel

Lo haces tú: este repositorio no publica nada por su cuenta.

1. Sube este repositorio a GitHub (privado o público: no tiene secretos).
2. En Vercel: **Add New → Project**, importa el repositorio. Vercel lee `vercel.json`: preset **Other**, sin instalación, build `node scripts/build.mjs`, salida `dist`. No cambies nada.
3. **Settings → Environment Variables**: crea `ORIGAMI_REPO_URL` con la dirección `https://` del repositorio de ejercicios, para **Production** y **Preview**. Sin ella, el build en Vercel **falla a propósito**, para no publicar una página con el `git clone` vacío.
4. Despliega. Anota la dirección de producción, por ejemplo `https://origami-agent-playground.vercel.app`.
5. En el repositorio de ejercicios, escribe esa dirección en `plataforma.json` y súbelo:

   ```bash
   python3 herramientas/generar_entregas.py --plataforma-url https://origami-agent-playground.vercel.app
   ```

   (Desde el repositorio de facilitación; genera la copia del participante con `plataforma.json` completo.) Para probar un despliegue de vista previa, agrega su dirección en `origenes_permitidos` de `plataforma.json`.

La plataforma no necesita variables secretas. `ORIGAMI_REPO_URL` termina en `config.json`, que es público. Solo debe contener una dirección `https://` sin usuario, contraseña ni `?token=`: el build lo rechaza.

## 6. Acceso privado para testers

Se usa la protección integrada de Vercel. No hay contraseñas en el código ni base de datos de usuarios.

Datos de la documentación de Vercel, consultada el 15-dic-2026 ([Deployment Protection](https://vercel.com/docs/deployment-protection)):

| Método | Plan | Notas |
|---|---|---|
| **Vercel Authentication**, alcance **All Deployments** | Todos, incluido Hobby | Protege también el dominio de producción. El alcance **Standard Protection** deja la producción pública |
| **Shareable Link** («Anyone with the link») | Todos | Deja entrar a quien tenga el enlace, sin cuenta de Vercel. **Hobby: un solo enlace por cuenta** |
| Solicitudes de acceso | Todos | Para personas con cuenta de Vercel. **Hobby: un solo usuario externo por cuenta** |
| Password Protection | Solo Pro (20 USD al mes por proyecto) y Enterprise | No disponible en Hobby |

Recomendado para la primera prueba (Hobby):

1. **Settings → Deployment Protection → Vercel Authentication**: actívala, elige **All Deployments** y guarda.
2. Abre el despliegue de producción → **Share** → **Anyone with the link** y copia el enlace. Ese enlace es lo que mandas a las testers.
3. Comprueba en una ventana privada: sin el enlace, Vercel pide iniciar sesión. Con el enlace, se ve la plataforma.

Para **cambiar** quién entra: en **Share**, pasa a **Only people with access** (el enlace viejo deja de servir) y crea uno nuevo. Para **quitar** la protección: desactiva Vercel Authentication en **Deployment Protection**; todos los despliegues quedan públicos. Con Pro puedes usar Password Protection en lugar del enlace.

Esto no lo pude probar sin una cuenta: si el enlace compartido sigue funcionando después de recargar o navegar dentro de la plataforma (no lo documenta Vercel), y cómo se ve el aviso de inicio de sesión. Revísalo en el paso 3.

## 7. Probar como tester nueva

En una **ventana privada** de Chrome, Edge o Firefox (Safari no sirve: ver sección 8):

1. Abre el enlace compartido. La página arranca en **Prepara tu entorno**, sin conexión.
2. Sigue los 7 pasos. El 2 debe mostrar tu `git clone` real.
3. En el paso 6, `python visualizer/server.py` imprime un enlace `https://…/#conectar=8765-…`. Ábrelo.
4. El navegador pregunta si la página puede acceder a la red local o a otros dispositivos: **Permitir**.
5. La cabecera pasa a **Servidor disponible** y el paso 7 muestra **Entorno listo**.
6. Haz W01.1 a W01.3 y `python comprobar.py ver 1`: la página cambia sola, sin recargar.
7. Cierra el navegador y vuelve: retoma donde ibas. Otra ventana privada empieza de cero.

Qué anotar: cualquier paso donde dudaste, cualquier mensaje que no entendiste y el texto exacto de los avisos del navegador.

## 8. Seguridad y límites conocidos

- **La aprobación sale solo de la terminal.** `localStorage` (clave `origami-v1`) guarda navegación, ruta elegida, pistas abiertas, la conexión y una copia del último estado, rotulada «último estado conocido». Al conectarse, manda lo que dice el servidor: un `localStorage` manipulado no aprueba nada (probado en el escenario B).
- **La página solo lee.** Hace `GET` a `http://127.0.0.1:PUERTO`, con el código de conexión en la cabecera `X-Origami-Token`, nunca en la URL. CSP: `connect-src 'self' http://127.0.0.1:*`.
- **El servidor local** escucha solo en `127.0.0.1`, comprueba `Host`, acepta solo los orígenes exactos de `plataforma.json` (nunca `*` ni `null`), sirve una lista cerrada de rutas y nunca lee `.env`.
- **Safari** (hasta la versión 27.3) bloquea `http://127.0.0.1` desde una página `https://` como contenido mixto. La página lo detecta y lo dice. Las alumnas con Mac usan Chrome, Edge, Brave o Firefox.
- **Chrome 142+, Edge, Brave y Firefox 153+** piden permiso de «red local» una vez por sitio, y otra vez en ventana privada. Si se rechaza, la página explica cómo permitirlo (probado en el escenario E, simulado).
- **Brave** tiene errores abiertos donde estas lecturas se quedan colgadas: no lo pude probar.
