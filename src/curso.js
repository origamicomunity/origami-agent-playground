// ORIGAMI · plataforma de Agent Workshop y Python Foundations (repositorio origami-agent-playground).
// La terminal ejecuta, la página enseña (D-76, D-77): esta página no inicia procesos ni escribe archivos.
// Vive publicada (HTTPS) y lee, a través del servidor local de cada alumna (http://127.0.0.1:PUERTO), lo que dejó
// `python comprobar.py`: el resultado de cada comprobación, el código actual de sus regiones y los eventos reales.
// La aprobación de un microdesafío sale siempre de ese servidor; este navegador solo guarda la navegación (D-108).
// Todo el texto se inserta con textContent: nada de lo que llega del servidor se interpreta como HTML.
// Cada parte vive en un módulo de js/ (ver README): este archivo solo arranca la página.

import { iniciar } from "./js/navegacion.js";

iniciar();
