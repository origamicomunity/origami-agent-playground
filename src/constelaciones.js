// Fondo del hero de la portada: puntos que derivan despacio y se unen con una línea cuando están cerca.
// Es decoración de la portada (D-147): no representa al agente ni a ningún evento, y no aparece dentro de los cursos.
// Idea tomada de «Constellation Field» (21st.dev; MengTo/threeui, licencia MIT), reescrita para ORIGAMI sin dependencias
// y sin iframe: colores de la marca, se detiene fuera de pantalla o con la pestaña oculta, y queda quieta si la persona
// pidió menos movimiento en su sistema.

const ENLACE = 150; // px: distancia máxima para unir dos puntos
const ATRACCION = 200; // px: radio en el que el puntero atrae un poco a los puntos
const AREA_POR_PUNTO = 15000; // px² de pantalla por punto: más pantalla, más puntos
const MIN_PUNTOS = 22;
const MAX_PUNTOS = 90;

export function campoConstelaciones() {
  const canvas = document.createElement("canvas");
  canvas.className = "constelaciones";
  canvas.setAttribute("aria-hidden", "true");
  const ctx = canvas.getContext("2d");
  const quieto = matchMedia("(prefers-reduced-motion: reduce)");
  const puntero = { x: -1e4, y: -1e4 };
  let ancho = 0;
  let alto = 0;
  let color = "#E2BD84";
  let nodos = [];
  let cuadro = 0;
  let anterior = 0;
  let enPantalla = true;
  let zona = null;

  const azar = (min, max) => min + Math.random() * (max - min);
  const nuevoNodo = () => ({ x: azar(0, ancho), y: azar(0, alto), vx: azar(-0.16, 0.16), vy: azar(-0.16, 0.16), r: azar(0.9, 2.1), fase: azar(0, 6.3) });

  function medir() {
    const caja = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const antes = [ancho, alto];
    ancho = Math.max(1, Math.round(caja.width));
    alto = Math.max(1, Math.round(caja.height));
    canvas.width = Math.round(ancho * dpr);
    canvas.height = Math.round(alto * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    color = getComputedStyle(canvas).getPropertyValue("--t-acento").trim() || color;
    const cuantos = Math.min(MAX_PUNTOS, Math.max(MIN_PUNTOS, Math.round((ancho * alto) / AREA_POR_PUNTO)));
    if (!nodos.length) {
      nodos = Array.from({ length: cuantos }, nuevoNodo);
      return;
    }
    // Al cambiar de tamaño se conservan los puntos (escalados): la imagen no salta.
    for (const n of nodos) { n.x *= ancho / antes[0]; n.y *= alto / antes[1]; }
    while (nodos.length < cuantos) nodos.push(nuevoNodo());
    nodos.length = cuantos;
  }

  function mover(paso) {
    for (const n of nodos) {
      n.x += n.vx * paso;
      n.y += n.vy * paso;
      if (n.x < 0 || n.x > ancho) { n.vx = -n.vx; n.x = Math.min(ancho, Math.max(0, n.x)); }
      if (n.y < 0 || n.y > alto) { n.vy = -n.vy; n.y = Math.min(alto, Math.max(0, n.y)); }
      const d = Math.hypot(n.x - puntero.x, n.y - puntero.y);
      if (d < ATRACCION) { n.x -= (n.x - puntero.x) * 0.004 * paso; n.y -= (n.y - puntero.y) * 0.004 * paso; }
    }
  }

  function dibujar(tiempo) {
    ctx.clearRect(0, 0, ancho, alto);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 1;
    for (let i = 0; i < nodos.length; i++) {
      const a = nodos[i];
      for (let j = i + 1; j < nodos.length; j++) {
        const b = nodos[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d >= ENLACE) continue;
        ctx.globalAlpha = 0.06 + (1 - d / ENLACE) * 0.3;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
    for (const n of nodos) {
      const brillo = 0.7 + Math.sin(tiempo * 0.001 + n.fase) * 0.3;
      ctx.globalAlpha = brillo * 0.16;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r * 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = brillo * 0.9;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function cuadroSiguiente(tiempo) {
    cuadro = 0;
    if (!canvas.isConnected) return soltar();
    const paso = anterior ? Math.min(3, (tiempo - anterior) / (1000 / 60)) : 1;
    anterior = tiempo;
    mover(paso);
    dibujar(tiempo);
    programar();
  }

  function programar() {
    const anima = enPantalla && !document.hidden && !quieto.matches && canvas.isConnected && ancho > 1;
    if (anima && !cuadro) cuadro = requestAnimationFrame(cuadroSiguiente);
    if (!anima && cuadro) { cancelAnimationFrame(cuadro); cuadro = 0; }
    if (!anima) anterior = 0;
  }

  const alMoverPuntero = (e) => {
    const caja = canvas.getBoundingClientRect();
    puntero.x = e.clientX - caja.left;
    puntero.y = e.clientY - caja.top;
  };
  const alSalirPuntero = () => { puntero.x = -1e4; puntero.y = -1e4; };
  const alCambiarVisibilidad = () => (canvas.isConnected ? programar() : soltar());
  const alCambiarMovimiento = () => { dibujar(performance.now()); programar(); };

  const tamano = new ResizeObserver(() => {
    if (!canvas.isConnected) return soltar();
    if (!zona) {
      zona = canvas.parentElement;
      zona.addEventListener("pointermove", alMoverPuntero);
      zona.addEventListener("pointerleave", alSalirPuntero);
    }
    medir();
    dibujar(performance.now());
    programar();
  });
  const vista = new IntersectionObserver((entradas) => {
    enPantalla = entradas[entradas.length - 1].isIntersecting;
    programar();
  });

  // Al salir de la portada el lienzo deja el documento: se cortan el bucle y todos los observadores.
  function soltar() {
    if (cuadro) cancelAnimationFrame(cuadro);
    cuadro = 0;
    tamano.disconnect();
    vista.disconnect();
    document.removeEventListener("visibilitychange", alCambiarVisibilidad);
    quieto.removeEventListener("change", alCambiarMovimiento);
    if (zona) {
      zona.removeEventListener("pointermove", alMoverPuntero);
      zona.removeEventListener("pointerleave", alSalirPuntero);
    }
  }

  tamano.observe(canvas);
  vista.observe(canvas);
  document.addEventListener("visibilitychange", alCambiarVisibilidad);
  quieto.addEventListener("change", alCambiarMovimiento);
  return canvas;
}
