// Utilidades para construir la página sin HTML dinámico: todo el texto entra con textContent (lo que llega del
// servidor nunca se interpreta como HTML). También los iconos.

export function el(etiqueta, props, ...hijos) {
  const nodo = document.createElement(etiqueta);
  for (const [clave, valor] of Object.entries(props || {})) {
    if (valor === null || valor === undefined || valor === false) continue;
    if (clave === "class") nodo.className = valor;
    else if (clave.startsWith("on") && typeof valor === "function") nodo.addEventListener(clave.slice(2), valor);
    else if (typeof valor === "boolean") nodo[clave] = valor;
    else nodo.setAttribute(clave, String(valor));
  }
  for (const hijo of hijos.flat(Infinity)) {
    if (hijo === null || hijo === undefined || hijo === false) continue;
    nodo.append(hijo instanceof Node ? hijo : document.createTextNode(String(hijo)));
  }
  return nodo;
}

// Marcas mínimas del contenido: `código`, **negrita** y ⟨n⟩ (enlace a «Parte por parte»).
export function rico(texto) {
  const fragmento = document.createDocumentFragment();
  for (const parte of String(texto ?? "").split(/(`[^`]+`|\*\*[^*]+\*\*|⟨\d+⟩)/)) {
    if (!parte) continue;
    if (parte.length > 1 && parte.startsWith("`") && parte.endsWith("`")) fragmento.append(el("code", null, parte.slice(1, -1)));
    else if (parte.startsWith("**") && parte.endsWith("**")) fragmento.append(el("strong", null, parte.slice(2, -2)));
    else if (/^⟨\d+⟩$/.test(parte)) fragmento.append(marca(parte.slice(1, -1)));
    else fragmento.append(document.createTextNode(parte));
  }
  return fragmento;
}

export function marca(n) {
  return el("span", { class: "marca-num", "data-marca": n, "aria-label": "parte " + n }, n);
}

// Como replaceChildren, pero sin pintar null ni false como texto.
export function poner(nodo, ...hijos) {
  nodo.replaceChildren(...hijos.flat(Infinity).filter((h) => h !== null && h !== undefined && h !== false));
}

export function anunciar(texto) {
  const zona = document.getElementById("anuncio");
  zona.textContent = "";
  setTimeout(() => { zona.textContent = texto; }, 50);
}

export function hora(iso) {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "";
  return fecha.toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export function plural(n, uno, varios) {
  return n + " " + (n === 1 ? uno : varios);
}

// Las secciones se alcanzan con botones: un ancla (#…) cambiaría la ruta de la plataforma.
export function irA(titulo) {
  return () => {
    titulo.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    titulo.focus({ preventScroll: true });
  };
}

// --- Iconos ---------------------------------------------------------------------------------
export function icono(tipo) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 20 20");
  svg.setAttribute("class", "icono icono-" + tipo);
  svg.setAttribute("aria-hidden", "true");
  const forma = (nombre, atributos) => {
    const nodo = document.createElementNS(ns, nombre);
    for (const [k, v] of Object.entries(atributos)) nodo.setAttribute(k, v);
    svg.append(nodo);
  };
  const trazo = { fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" };
  switch (tipo) {
    case "superado":
    case "visto":
      forma("circle", { cx: 10, cy: 10, r: 9, fill: "currentColor" });
      forma("path", { d: "M6 10.5l2.6 2.6L14 7.6", fill: "none", stroke: "#fff", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" });
      break;
    case "al_dia_por_checkpoint":
      forma("circle", { cx: 10, cy: 10, r: 8.5, ...trazo, "stroke-dasharray": "3 2.4" });
      forma("path", { d: "M6 10.5l2.6 2.6L14 7.6", ...trazo });
      break;
    case "en_curso":
      forma("circle", { cx: 10, cy: 10, r: 8.5, ...trazo });
      forma("path", { d: "M10 1.5a8.5 8.5 0 0 1 0 17z", fill: "currentColor" });
      break;
    case "bloqueado":
      forma("rect", { x: 4.5, y: 9, width: 11, height: 8.5, rx: 1.5, ...trazo });
      forma("path", { d: "M7 9V6.5a3 3 0 0 1 6 0V9", ...trazo });
      break;
    case "ver":
      forma("path", { d: "M1.5 10s3.2-5.5 8.5-5.5S18.5 10 18.5 10s-3.2 5.5-8.5 5.5S1.5 10 1.5 10z", ...trazo });
      forma("circle", { cx: 10, cy: 10, r: 2.4, fill: "currentColor" });
      break;
    case "cierre":
      forma("path", { d: "M4.5 18V2.5M4.5 3h10l-2.5 3.5 2.5 3.5h-10", ...trazo });
      break;
    case "prep":
      forma("rect", { x: 1.5, y: 3, width: 17, height: 14, rx: 2, ...trazo });
      forma("path", { d: "M5 8l3 2.5L5 13M10 13h4.5", ...trazo });
      break;
    case "leccion":
      forma("path", { d: "M2 4.5c3-1 5.5-1 8 .8 2.5-1.8 5-1.8 8-.8V16c-3-1-5.5-1-8 .8-2.5-1.8-5-1.8-8-.8z", ...trazo });
      forma("path", { d: "M10 5.3v11.5", ...trazo });
      break;
    case "concepto":
      forma("circle", { cx: 10, cy: 10, r: 8.5, ...trazo });
      forma("path", { d: "M10 9v5M10 6.2v.1", ...trazo });
      break;
    default:
      forma("circle", { cx: 10, cy: 10, r: 8.5, ...trazo });
  }
  return svg;
}
