// Código y terminal: resaltado sencillo de Python, JSON y HTTP, bloques de código y comandos con su botón de copiar.

import { anunciar, el, marca, plural } from "./dom.js";
import { adaptar } from "./estado.js";

const PALABRAS = new Set(("def return with as if elif else raise try except finally for in not and or is None True False " +
  "import from while pass lambda class true false null POST").split(" "));

function partirHuecos(texto, clase) {
  const fragmento = document.createDocumentFragment();
  for (const parte of texto.split(/(_{3,})/)) {
    if (!parte) continue;
    fragmento.append(/^_{3,}$/.test(parte) ? el("span", { class: "tk-hueco" }, parte) : el("span", { class: clase }, parte));
  }
  return fragmento;
}

export function resaltar(linea) {
  const fragmento = document.createDocumentFragment();
  const patron = /(#.*$)|("(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?)|(_{3,})|(\b\d[\d_]*(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)/g;
  let anterior = 0;
  let m;
  while ((m = patron.exec(linea))) {
    if (m.index > anterior) fragmento.append(linea.slice(anterior, m.index));
    if (m[1]) fragmento.append(el("span", { class: "tk-com" }, m[0]));
    else if (m[2]) {
      const esClave = /^\s*:/.test(linea.slice(m.index + m[0].length));
      fragmento.append(partirHuecos(m[0], esClave ? "tk-key" : "tk-str"));
    } else if (m[3]) fragmento.append(el("span", { class: "tk-hueco" }, m[0]));
    else if (m[4]) fragmento.append(el("span", { class: "tk-num" }, m[0]));
    else fragmento.append(PALABRAS.has(m[5]) ? el("span", { class: "tk-kw" }, m[0]) : m[0]);
    anterior = m.index + m[0].length;
    if (m[0].length === 0) patron.lastIndex++;
  }
  if (anterior < linea.length) fragmento.append(linea.slice(anterior));
  return fragmento;
}

// Un bloque de código. Una línea que termina en ⟨n⟩ lleva la marca n de «Parte por parte».
export function bloqueCodigo(lineas, { inicio = 1, numeros = true, claseDe = () => "", etiqueta = "Código", tope = 0 } = {}) {
  const pre = el("pre", { class: "codigo" + (numeros ? "" : " sin-numeros"), tabindex: "0", "aria-label": etiqueta });
  const visibles = tope && lineas.length > tope ? lineas.slice(0, tope) : lineas;
  visibles.forEach((texto, i) => {
    const n = inicio + i;
    const marcas = [];
    const limpio = String(texto).replace(/\s*((?:⟨\d+⟩\s*)+)$/, (_, grupo) => {
      for (const m of grupo.matchAll(/⟨(\d+)⟩/g)) marcas.push(m[1]);
      return "";
    });
    const fila = el("span", { class: ("linea " + claseDe(n, limpio)).trim(), "data-marca": marcas.length ? marcas.join(" ") : null });
    if (numeros) fila.append(el("span", { class: "numero", "aria-hidden": "true" }, String(n)));
    fila.append(el("span", { class: "texto" }, resaltar(limpio), marcas.map((m) => [" ", marca(m)]), "\n"));
    pre.append(fila);
  });
  if (visibles.length < lineas.length) {
    pre.append(el("span", { class: "linea recorte" }, el("span", { class: "texto" }, "… " + plural(lineas.length - visibles.length, "línea más", "líneas más") + "\n")));
  }
  return pre;
}

export function bloqueJSON(valor, etiqueta, tope = 60) {
  return bloqueCodigo(JSON.stringify(valor, null, 2).split("\n"), { numeros: false, etiqueta, tope });
}

export function comando(original) {
  const texto = adaptar(original);
  const codigo = el("code", null, texto);
  const boton = el("button", { type: "button", class: "copiar", "aria-label": "Copiar: " + texto }, "Copiar");
  boton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(texto);
      boton.textContent = "Copiado ✓";
      anunciar("Copiado. Pégalo en tu terminal.");
    } catch {
      const rango = document.createRange();
      rango.selectNodeContents(codigo);
      const seleccion = getSelection();
      seleccion.removeAllRanges();
      seleccion.addRange(rango);
      boton.textContent = "Seleccionado: copia";
    }
    setTimeout(() => { boton.textContent = "Copiar"; }, 1800);
  });
  return el("div", { class: "comando" }, el("span", { class: "prompt", "aria-hidden": "true" }, "$"), codigo, boton);
}

export function botonCopiarTexto(texto, etiqueta) {
  const boton = el("button", { type: "button", class: "copiar copiar-bloque" }, etiqueta);
  boton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(texto);
      boton.textContent = "Copiado ✓";
      anunciar("Copiado. Pégalo en tu región, en tu editor.");
    } catch {
      boton.textContent = "No se pudo copiar: selecciónalo";
    }
    setTimeout(() => { boton.textContent = etiqueta; }, 1800);
  });
  return boton;
}
