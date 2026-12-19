const alto = 610,
  ancho = 760;
const limitar = (x) => Math.min(1, Math.max(0, x));
const suavizar = (x) => {
  x = limitar(x);
  return x * x * (3 - 2 * x);
};
const suma = (p, q) => p.map((v, i) => v + q[i]);
const menos = (p, q) => p.map((v, i) => v - q[i]);
const por = (p, f) => p.map((v) => v * f);
const escalar = (a, b) => a.reduce((v, x, i) => v + x * b[i], 0);
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unitario = (a) => por(a, 1 / Math.max(0.00001, Math.hypot(...a)));
// Rotación de cada vértice en torno al eje de su pliegue.
function girar(v, a, b, angulo) {
  if (!angulo) return v;
  const u = unitario(menos(b, a)),
    p = menos(v, a),
    co = Math.cos(angulo),
    si = Math.sin(angulo);
  return suma(a, suma(por(p, co), suma(por(cruz(u, p), si), por(u, escalar(u, p) * (1 - co)))));
}
const centro = [380, 320, 0],
  yAxis = [380, 420, 0],
  xAxis = [480, 320, 0];
function proyectar([x, y, z]) {
  const escala = 1900 / (1900 - z);
  return [380 + (x - 380) * escala, 308 + (y - 308) * escala];
}
function camino(pts) {
  const p = new Path2D();
  pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  p.closePath();
  return p;
}
// La textura del papel y la silueta de código se reutilizan en todos los fotogramas.
function crearCisne(canvas) {
  const c = canvas.getContext("2d");
  let semilla = 2161;
  const random = () => ((semilla = (semilla * 16807) % 2147483647) - 1) / 2147483646;
  const grano = document.createElement("canvas");
  grano.width = grano.height = 384;
  const tinta = grano.getContext("2d"),
    polvo = tinta.createImageData(384, 384);
  for (let i = 0; i < polvo.data.length; i += 4) {
    const color = random() > 0.48 ? 255 : 0;
    polvo.data[i] = polvo.data[i + 1] = polvo.data[i + 2] = color;
    polvo.data[i + 3] = Math.round(random() * 31);
  }
  tinta.putImageData(polvo, 0, 0);
  for (let i = 0; i < 720; i++) {
    const x = random() * 382,
      y = random() * 382;
    tinta.strokeStyle = random() > 0.5 ? "#12284020" : "#f1fbff30";
    tinta.lineWidth = 0.65;
    tinta.beginPath();
    tinta.moveTo(x, y);
    tinta.lineTo(x + (random() - 0.5) * 11, y + (random() - 0.5) * 7);
    tinta.stroke();
  }
  const textura = c.createPattern(grano, "repeat");
  textura.setTransform(new DOMMatrix().scale(0.52));
  // Cada grupo de caras comparte una bisagra. Algunas se pliegan con su plano padre.
  const grupos = [];
  function grupo(inicio, fin, pivote, eje, angulo, padre) {
    const g = { inicio, fin, pivote, eje, angulo, padre, caras: [] };
    grupos.push(g);
    return g;
  }
  const cara = (g, a, b, d, colores, brillo = 0.52) =>
    g.caras.push({ p: [a, b, d], colores: colores.split(" "), brillo });
  // Ala del fondo
  const A = [223, 155, -92],
    B = [239, 333, -75],
    C = [520, 384, -37],
    D = [424, 402, -50],
    E = [325, 296, -47];
  const espalda = grupo(0.16, 0.68, B, C, -1.28);
  cara(espalda, A, E, C, "f5fdff 95deff 0083e6");
  cara(espalda, A, B, E, "d0f1ff 42bdfa 1996f5");
  cara(espalda, E, D, C, "1398e7 0767b6 03355d");
  cara(espalda, B, D, E, "095eae 003c73 032b54");
  const bajo = grupo(0.03, 0.48, B, C, 0.99);
  const cola = [149, 451, -10],
    quillaatras = [399, 505, -45],
    quillap = [318, 510, 31],
    quillad = [464, 536, 2],
    pecho = [658, 348, 5],
    pecho2 = [523, 399, 36],
    union = [446, 358, 0],
    lomo = [298, 360, -7];
  cara(bajo, B, C, quillaatras, "0a4f92 092f58 051434", 0.2);
  cara(bajo, B, cola, quillaatras, "0f5391 082944 051735", 0.2);
  cara(bajo, C, pecho2, quillaatras, "063768 142f48 0b2253", 0.12);
  cara(bajo, cola, lomo, quillaatras, "093e70 114875 041630");
  cara(bajo, quillaatras, lomo, pecho2, "0b406b 05152c 103e61");
  cara(bajo, cola, quillap, pecho2, "103e74 082239 041a3a");
  cara(bajo, lomo, union, pecho2, "0b3b64 08243b 0a233a");
  cara(bajo, quillap, pecho2, quillad, "0854ae 003e84 011e3e");
  cara(bajo, pecho2, pecho, quillad, "0089ec 006bc3 074077");
  // Pecho, cuello y cabeza
  const nuca = [426, 139, 12],
    frente = [512, 127, -14],
    centroCuello = [572, 304, 31],
    hombro = [517, 353, 14],
    canto = [563, 359, 38];
  const cuello = grupo(0.11, 0.639, hombro, pecho, -1.11);
  const interior = grupo(0.12, 0.62, hombro, pecho, 0);
  cara(interior, hombro, pecho, pecho2, "096fb8 027bc2 0c6097", 0.22);
  cara(interior, hombro, pecho2, C, "084c85 103551 093164", 0.12);
  cara(interior, C, hombro, union, "0e3558 0e365b 0a3d69", 0.12);
  cara(cuello, nuca, hombro, centroCuello, "075cae 013b74 0058af");
  cara(cuello, nuca, centroCuello, pecho, "159ef0 53caff aeeeff");
  cara(cuello, nuca, frente, pecho, "c4f0ff 7cd7ff 2da6f1");
  cara(cuello, [439, 140, 12], [514, 131, -14], [545, 179, -2], "1973ac 3db3ee 6ed4ff", 0.12);
  cara(cuello, hombro, centroCuello, canto, "057ed7 24b3fc 81d9ff");
  cara(cuello, centroCuello, pecho, canto, "cbf4ff 94e0ff 45b2fd");
  const cabeza = grupo(0.39, 0.85, nuca, frente, 1.21, cuello);
  const pico = [701, 145, -15],
    punta = [503, 43, 5],
    orilla = [545, 123, 34],
    base = [422, 140, 13],
    pliegue = [514, 145, 8];
  cara(cabeza, base, punta, orilla, "78d2ff afe6ff f9fdff");
  cara(cabeza, punta, pico, orilla, "fffff7 e0f7ff 9bdcff");
  cara(cabeza, base, orilla, pliegue, "2196dd 1b87cf 1262a6");
  cara(cabeza, pliegue, orilla, pico, "53baf4 3ba6e9 0e579b");
  const torso = grupo(0.2, 0.695, hombro, pecho, 0.86);
  const borde = [457, 390, 55];
  cara(torso, borde, pecho2, quillap, "023f82 052752 023375", 0.12);
  cara(torso, quillap, pecho2, quillad, "175f9b 0b5094 0b418a", 0.12);
  cara(torso, hombro, canto, borde, "0874c4 057bc8 48bcf9");
  cara(torso, borde, canto, pecho2, "76d9ff 46c4ff 0493ec");
  cara(torso, canto, pecho, pecho2, "baeaff 91dbff 4dbbf2");
  cara(torso, pecho2, pecho, quillad, "54caff 138ee4 003f93");
  cara(torso, [336, 510, 36], pecho2, quillad, "1d98f4 147de6 07489e");
  const ala = grupo(0.26, 0.92, [168, 478, 63], [503, 415, 80], -1.04);
  const tip = [76, 238, 65],
    a1 = [164, 475, 55],
    a2 = [306, 509, 72],
    a3 = [506, 411, 95],
    a4 = [294, 400, 126],
    a5 = [246, 372, 88],
    a6 = [196, 358, 95];
  cara(ala, tip, a1, a6, "51bfff 1486df 0354ac");
  cara(ala, a6, a1, a4, "1892ec 0379e1 024daa");
  cara(ala, a1, a2, a4, "0373cd 0058bd 003378");
  cara(ala, a4, a2, a3, "027dec 015dc1 062d6b");
  cara(ala, tip, a6, a4, "2fb7ff 0086ef 0060b8");
  cara(ala, tip, a4, a3, "a7edff 4ac3ff 0988ed");
  const solapa = grupo(0.53, 0.99, tip, a3, -1.44, ala);
  cara(solapa, tip, a3, a5, "f4ffff b8eeff 63cfff");
  cara(solapa, a5, a3, a4, "38b8ff 1389ee 0068c3");
  const aristas = [
    [tip, a3],
    [a3, a2],
    [tip, a1],
    [a1, a2],
    [a1, a4],
    [a4, a3],
    [a5, tip],
    [a5, a3],
    [A, B],
    [A, C],
    [A, E],
    [hombro, nuca],
    [nuca, frente],
    [frente, pecho],
    [pecho, quillad],
    [quillad, quillap],
    [quillap, pecho2],
    [base, punta],
    [punta, pico],
    [base, pico],
    [nuca, pecho],
    [pecho2, pecho],
  ];
  // El trazado inicial se calcula una sola vez a partir del mismo modelo.
  const capa = document.createElement("canvas");
  capa.width = ancho * 2;
  capa.height = alto * 2;
  const boceto = capa.getContext("2d");
  boceto.scale(2, 2);
  const mascara = new Path2D();
  for (const g of grupos)
    for (const cara of g.caras) {
      let puntos = cara.p.map(proyectar);
      const [a, b, d] = puntos;
      if ((b[0] - a[0]) * (d[1] - a[1]) < (d[0] - a[0]) * (b[1] - a[1])) puntos.reverse();
      mascara.addPath(camino(puntos));
    }
  boceto.save();
  boceto.clip(mascara);
  boceto.fillStyle = "#0b1927";
  boceto.fillRect(0, 0, ancho, alto);
  const palabras = [
    'print("Hola, Origami")  ',
    "def buscar(tareas):  ",
    "for tarea in tareas:  ",
    "return resultado  ",
    "if disponible:  ",
    "datos = []  ",
    "import json  ",
    'tarea["id"]  ',
    "# main.py   ",
    "len(tareas)  ",
    "def saludar():   ",
    "True   ",
    "id = 3  ",
    "tools = []  ",
  ];
  boceto.font = "600 13px Menlo,monospace";
  for (let y = 24; y < alto; y += 15.5) {
    let x = random() * 36;
    while (x < ancho) {
      const palabra = palabras[Math.floor(random() * palabras.length)];
      boceto.fillStyle = ["#c4f2ff", "#158fe2", "#9de4ff", "#4a9bdf", "#5abcff", "#1d8bef"][
        Math.floor(random() * 6)
      ];
      boceto.globalAlpha = 0.65 + 0.35 * random();
      boceto.fillText(palabra, x, y);
      x += palabra.length * 7.8;
    }
  }
  boceto.restore();
  boceto.strokeStyle = "#80cfff8c";
  boceto.lineWidth = 1.05;
  boceto.stroke(mascara);
  for (const [a, b] of aristas) {
    boceto.beginPath();
    boceto.moveTo(...proyectar(a));
    boceto.lineTo(...proyectar(b));
    boceto.stroke();
  }
  function sombra(y, ancho, alto, color) {
    c.save();
    c.translate(371, y);
    c.scale(1, alto / ancho);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, ancho);
    g.addColorStop(0, color);
    g.addColorStop(0.75, "#00040a28");
    g.addColorStop(1, "#00040a00");
    c.fillStyle = g;
    c.fillRect(-ancho, -ancho, ancho * 2, ancho * 2);
    c.restore();
  }
  const luz = unitario([-0.45, -0.72, 0.66]);
  function dibujar(t, giro = 0, inclinacion = 0) {
    c.clearRect(0, 0, ancho, alto);
    sombra(567, 241, 24, "#000107d2");
    c.save();
    c.globalAlpha = 1 - suavizar((t - 0.5) / 0.35);
    if (t < 0.85) c.drawImage(capa, 0, 0, ancho, alto);
    c.restore();
    const vista = (v) => girar(girar(v, centro, yAxis, giro), centro, xAxis, inclinacion);
    for (const g of grupos) {
      const f = suavizar((t - g.inicio) / (g.fin - g.inicio));
      const a = (1 - f) * g.angulo;
      g.transformar = (v) => {
        const p = girar(v, g.pivote, g.eje, a);
        return g.padre ? g.padre.transformar(p) : p;
      };
      if (f <= 0) continue;
      for (const tri of g.caras) {
        const puntos = tri.p.map((v) => vista(g.transformar(v)));
        const [v1, v2, v3] = puntos;
        const normal = unitario(cruz(menos(v2, v1), menos(v3, v1)));
        const intensidad = escalar(normal, luz) * Math.sign(normal[2]);
        const pts = puntos.map(proyectar),
          p = camino(pts);
        const [p1, p2, p3] = pts;
        const gr = c.createLinearGradient(p1[0], p1[1], (p3[0] + p2[0]) * 0.5, (p3[1] + p2[1]) * 0.5);
        tri.colores.forEach((s, i) => gr.addColorStop(i * 0.5, "#" + s));
        c.save();
        c.globalAlpha = suavizar(f * 2.5);
        c.fillStyle = gr;
        c.fill(p);
        c.strokeStyle = gr;
        c.lineWidth = 1.15;
        c.stroke(p);
        c.fillStyle = "rgba(0,14,39," + limitar((0.55 - intensidad) * 0.23 + Math.abs(a) * 0.15) + ")";
        c.fill(p);
        c.fillStyle = textura;
        c.fill(p);
        c.strokeStyle = "rgba(210,246,255," + tri.brillo * 0.57 + ")";
        c.lineWidth = 0.88;
        c.stroke(p);
        c.restore();
      }
    }
  }
  function medir() {
    const k = Math.min(2.5, Math.max(1.15, (canvas.clientWidth / ancho) * Math.max(2, devicePixelRatio)));
    canvas.width = Math.round(k * ancho);
    canvas.height = Math.round(k * alto);
    c.setTransform(k, 0, 0, k, 0, 0);
  }
  return { medir, dibujar };
}

// El renderizador y los eventos viven solo mientras se muestra la portada.
export function cisneInteractivo(canvas, regla, codigo, papel) {
  const { medir, dibujar } = crearCisne(canvas);
  const reducir = matchMedia("(prefers-reduced-motion: reduce)");
  let valor = 1,
    giro = 0,
    inclinacion = 0;
  let animacion = 0,
    balanceo = 0,
    iniciado = false;
  let arrastre = null;

  function actualizar(n) {
    valor = limitar(n);
    const pct = Math.round(valor * 100);
    regla.value = String(pct);
    regla.style.setProperty("--valor", pct + "%");
    regla.setAttribute(
      "aria-valuetext",
      pct === 100 ? "Cisne de papel" : pct === 0 ? "Silueta de código" : pct + " % plegado",
    );
    codigo.setAttribute("aria-pressed", String(pct === 0));
    papel.setAttribute("aria-pressed", String(pct === 100));
    dibujar(valor, giro, inclinacion);
  }

  function detener() {
    cancelAnimationFrame(animacion);
    cancelAnimationFrame(balanceo);
    giro = inclinacion = 0;
  }

  function ir(destino, duracion = 1180) {
    detener();
    if (reducir.matches || destino === valor) return actualizar(destino);
    const inicio = performance.now(),
      desde = valor;
    function seguir(ahora) {
      const t = limitar((ahora - inicio) / duracion);
      actualizar(desde + (destino - desde) * (0.25 * t + 0.75 * suavizar(t)));
      if (t < 1) animacion = requestAnimationFrame(seguir);
    }
    animacion = requestAnimationFrame(seguir);
  }

  const observador = new ResizeObserver(() => {
    if (!canvas.isConnected || !canvas.clientWidth) return;
    medir();
    if (iniciado || reducir.matches) actualizar(valor);
    else {
      actualizar(0);
      ir(1, 1920);
    }
    iniciado = true;
  });
  observador.observe(canvas);

  function inclinar(x, y) {
    cancelAnimationFrame(balanceo);
    function mover() {
      giro += (x - giro) * 0.14;
      inclinacion += (y - inclinacion) * 0.14;
      const reposo = Math.abs(x - giro) + Math.abs(y - inclinacion) < 0.001;
      if (reposo) {
        giro = x;
        inclinacion = y;
      }
      dibujar(valor, giro, inclinacion);
      if (!reposo) balanceo = requestAnimationFrame(mover);
    }
    balanceo = requestAnimationFrame(mover);
  }

  const eventos = new AbortController();
  const escuchar = (nodo, evento, fn) => nodo.addEventListener(evento, fn, { signal: eventos.signal });
  escuchar(reducir, "change", () => {
    if (reducir.matches) ir(1);
  });
  escuchar(regla, "pointerdown", detener);
  escuchar(regla, "input", () => {
    detener();
    actualizar(Number(regla.value) / 100);
  });
  escuchar(codigo, "click", () => ir(0));
  escuchar(papel, "click", () => ir(1));
  escuchar(canvas, "pointerdown", (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    detener();
    arrastre = { id: e.pointerId, x: e.clientX, desde: valor, movido: false };
    canvas.setPointerCapture(e.pointerId);
  });
  escuchar(canvas, "pointermove", (e) => {
    if (!e.isPrimary) return;
    const r = canvas.getBoundingClientRect();
    if (arrastre && e.pointerId === arrastre.id) {
      const diferencia = e.clientX - arrastre.x;
      if (Math.abs(diferencia) > 4) arrastre.movido = true;
      if (arrastre.movido) actualizar(arrastre.desde + diferencia / (r.width * 0.56));
    } else if (e.pointerType === "mouse" && !reducir.matches && valor === 1) {
      inclinar(((e.clientX - r.left) / r.width - 0.5) * 0.4, ((e.clientY - r.top) / r.height - 0.5) * 0.22);
    }
  });
  escuchar(canvas, "pointerleave", () => {
    if (!arrastre && !reducir.matches && (giro || inclinacion)) inclinar(0, 0);
  });
  escuchar(canvas, "lostpointercapture", () => {
    arrastre = null;
  });
  escuchar(canvas, "pointerup", (e) => {
    if (e.pointerId !== arrastre?.id) return;
    if (!arrastre.movido) ir(valor > 0.5 ? 0 : 1);
    else if (valor < 0.06 || valor > 0.94) ir(Math.round(valor), 220);
    arrastre = null;
  });
  return function soltar() {
    detener();
    observador.disconnect();
    eventos.abort();
  };
}
