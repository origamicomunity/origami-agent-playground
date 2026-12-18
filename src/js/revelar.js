// Transiciones entre secciones de la portada y de la página de cada curso (D-149). Adaptadas de dos componentes de
// 21st.dev, reescritos sin React, sin Tailwind y sin dependencias:
//   · «Blur Fade» (Magic UI): cada bloque aparece al entrar en pantalla con opacidad, un desenfoque corto y una subida.
//   · «Text Reveal (Mask)» (soralabs): las palabras de cada título suben, una tras otra, desde detrás de una máscara.
// Los bloques que entran juntos (dos tarjetas en una fila, los tres pasos) aparecen escalonados, en orden de lectura.
// El paso del hero a la sección siguiente (el texto se aleja y el fondo queda atrás) está en css/portada.css, sin JavaScript.
// Son decorativas: el texto está en la página desde el principio, así que lectores de pantalla, «buscar en la página» y
// las pruebas lo leen igual. Sin JavaScript, al imprimir o con «menos movimiento» en el sistema, nada se oculta ni se mueve.

// Lo que se revela, por su clase en js/paginas/portada.js. Un bloque dentro de otro bloque no se marca: entra con el de afuera.
const TITULOS = [".portada-hero h1", ".seccion-cabecera h2", ".portada-cierre h2"].join(", ");
const BLOQUES = [
  ".hero-centro .portada-lead", ".hero-centro .acceso-fila",
  ".portada-kicker", ".seccion-lead", ".catalogo > li", ".paso-como",
  ".portada-hero-lado", ".portada-clonar", ".pagina-curso .ide", ".portada-metricas > li",
  ".curso-proyecto > *", ".panel-etapas", ".cierre-texto", ".cierre-accion",
].join(", ");

const PASO_MS = 90; // entre bloques que entran a la vez
const MAX_ESCALONES = 6; // así nunca se espera más de medio segundo
const PALABRA_MS = 55; // entre palabras de un título (igual que en css/portada.css)
const DURACION_TITULO_MS = 900; // lo que tarda cada palabra en subir (igual que en css/portada.css)

// Envuelve cada palabra del título en una máscara (span.rv-palabra) con la palabra dentro (span.rv-palabra-in). Respeta
// los elementos de adentro (como el span.tenue del hero) y los espacios: el texto del título queda idéntico.
function partirPalabras(titulo) {
  let n = 0;
  const recorrer = (nodo) => {
    for (const hijo of [...nodo.childNodes]) {
      if (hijo.nodeType === Node.ELEMENT_NODE) {
        recorrer(hijo);
        continue;
      }
      if (hijo.nodeType !== Node.TEXT_NODE) continue;
      // Solo los espacios comunes separan palabras: un espacio de no separación sigue uniéndolas.
      const piezas = hijo.textContent.split(/([ \t\n\r]+)/).filter(Boolean).map((parte) => {
        if (/^[ \t\n\r]+$/.test(parte)) return document.createTextNode(parte);
        const dentro = document.createElement("span");
        dentro.className = "rv-palabra-in";
        dentro.textContent = parte;
        dentro.style.setProperty("--rv-p", String(n++));
        const mascara = document.createElement("span");
        mascara.className = "rv-palabra";
        mascara.append(dentro);
        return mascara;
      });
      hijo.replaceWith(...piezas);
    }
  };
  recorrer(titulo);
  return n;
}

// Prepara la página recién pintada y devuelve con qué soltarla al navegar a otra.
export function activarTransiciones(raiz) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return () => {};
  const titulos = [...raiz.querySelectorAll(TITULOS)];
  const candidatos = [...raiz.querySelectorAll(BLOQUES)].filter((b) => !titulos.some((t) => t.contains(b)));
  const bloques = candidatos.filter((b) => !candidatos.some((otro) => otro !== b && otro.contains(b)));
  const palabras = new Map(titulos.map((t) => [t, partirPalabras(t)]));
  for (const t of titulos) t.classList.add("rv-titulo");
  for (const b of bloques) b.classList.add("rv-bloque");
  raiz.classList.add("rv-activo");
  const esperas = [];
  const observador = new IntersectionObserver((entradas) => {
    const entran = entradas.filter((e) => e.isIntersecting).map((e) => e.target);
    const orden = (n) => { const r = n.getBoundingClientRect(); return [Math.round(r.top), r.left]; };
    entran.sort((a, b) => { const [ta, la] = orden(a), [tb, lb] = orden(b); return ta - tb || la - lb; });
    entran.forEach((nodo, i) => {
      observador.unobserve(nodo);
      const retraso = Math.min(i, MAX_ESCALONES) * PASO_MS;
      nodo.style.setProperty("--rv-retraso", retraso + "ms");
      nodo.classList.add("rv-visible");
      // Cuando la última palabra terminó de subir, la máscara ya no hace falta: se quita para no recortar acentos.
      if (palabras.has(nodo)) esperas.push(setTimeout(() => nodo.classList.add("rv-fin"), retraso + palabras.get(nodo) * PALABRA_MS + DURACION_TITULO_MS));
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  for (const nodo of [...titulos, ...bloques]) observador.observe(nodo);
  return () => {
    observador.disconnect();
    for (const espera of esperas) clearTimeout(espera);
  };
}
