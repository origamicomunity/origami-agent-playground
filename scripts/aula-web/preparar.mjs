// Empaqueta únicamente la práctica y los módulos que importa, sin tocar el sitio principal.
import { readFileSync, mkdirSync, writeFileSync, copyFileSync, existsSync } from "node:fs";
import { secuencias } from "../../src/js/paginas/pasos-foundations.js";
import { dirname, join, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { copiarVista } from "./recursos.mjs";
const aqui=dirname(fileURLToPath(import.meta.url));
const src=resolve(aqui,"../../src");
const [destino,curso]=process.argv.slice(2);
if(!destino || !curso)throw new Error("Indica el directorio del piloto y el directorio del curso Python.");
const proyecto=resolve(destino);
if(existsSync(join(proyecto,".git")) || existsSync(join(proyecto,"src")))throw new Error("Usa un directorio de prueba independiente.");
const publico=join(proyecto,"public");
const copiar=(origen,dest)=>{mkdirSync(dirname(dest),{recursive:true});copyFileSync(origen,dest);};
const leidos=new Set();
function modulo(ruta) {
  if(leidos.has(ruta))return;
  if(!ruta.startsWith(src+"/"))throw Error("Importación fuera del frontend");
  leidos.add(ruta);
  copiar(ruta,join(publico,relative(src,ruta)));
  for(const m of readFileSync(ruta,"utf8").matchAll(/(?:from\s*|import\s*)["'](\.[^"']+\.js)["']/g)){
    modulo(resolve(dirname(ruta),m[1]));
  }
}
for(const ruta of ["js/estado.js","js/paginas/recorrido-foundations.js","js/paginas/unidad-print.js","js/paginas/pasos-foundations.js"])modulo(join(src,ruta));
for(const f of ["origami.png","cursos/origami-barco.webp"])copiar(join(src,f),join(publico,f));
const hojas=["base","marco","piezas","resultado","angosto","portada","foundations","identidad","python","proyecto-python","aula"];
for(const h of hojas)copiar(join(src,"css",h+".css"),join(publico,"css",h+".css"));
copiarVista(publico);
hojas.push("aula-doble");
copiar(join(aqui,"entrada.js"),join(publico,"entrada.js"));
writeFileSync(join(publico,"index.html"),`<!doctype html>
<html lang="es"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Python Foundations I · Origami</title>
<link rel="icon" href="/origami.png">
${hojas.map(h=>`<link rel="stylesheet" href="/css/${h}.css">`).join("\n")}
<script type="module" src="/entrada.js"></script></head>
<body class="unidad-py curso-python aula">
<a class="saltar" href="#contenido">Saltar al contenido</a>
<header class="barra-superior">
  <a class="marca" href="#/foundations/00/paso/0" aria-label="Origami · Volver al paso 0">
    <img class="logo" src="/origami.png" alt="" width="40" height="36">
    <span><strong>ORIGAMI</strong> <span class="marca-sub" id="marca-sub">Python Foundations I</span></span>
  </a><span class="au-etiqueta"><span id="avance-piloto" aria-live="polite">Prueba web</span></span>
</header>
<div class="marco"><nav class="lateral" id="lateral" aria-label="Pasos de la práctica"></nav>
<main id="contenido" class="contenido" tabindex="-1">Abriendo Python Foundations I…</main></div>
<p class="anuncio" id="anuncio" aria-live="polite"></p></body></html>`);
const modulos=["ejecucion_web","piloto","criterios","formato","variables","tipos","operadores","entrada","laboratorios"];
// El curso publicado en 0291c8f aún importa los laboratorios de la segunda parte
// al iniciar. El comprobador web admite exclusivamente los pasos del manifiesto.
if(!existsSync(join(curso,"tests","evaluacion_web.py"))){
  modulos.push("condicionales","bucles","funciones","validacion","calidad","entrega");
  copiar(join(aqui,"evaluacion_web.py"),join(proyecto,"curso","evaluacion_web.py"));
}else modulos.push("evaluacion_web");
for(const nombre of modulos)copiar(join(curso,"tests",nombre+".py"),join(proyecto,"curso",nombre+".py"));
writeFileSync(join(proyecto,"curso","__init__.py"),"");
const pasos=secuencias.flatMap((unidad,u)=>unidad.map(({clave,titulo,inicio},i)=>({
  clave,titulo,unidad:u,paso:i+1,inicio
})));
if(pasos.length!==31 || new Set(pasos.map(p=>p.clave)).size!==31)throw Error("Revisa el recorrido de Foundations I.");
writeFileSync(join(proyecto,"curso","pasos.json"),JSON.stringify(pasos,null,2)+"\n");
copiar(join(aqui,"aula.py"),join(proyecto,"api","aula.py"));
writeFileSync(join(proyecto,"requirements.txt"),"cryptography>=46,<50\n");
writeFileSync(join(proyecto,".vercelignore"),".env*\n.git*\n__pycache__\n*.pyc\n.venv\n");
const headers=JSON.parse(readFileSync(join(aqui,"../../vercel.json"))).headers[0].headers;
headers.find(h=>h.key==="Content-Security-Policy").value=headers[0].value.replace(" http://127.0.0.1:*","")
  .replace("img-src 'self'", "media-src 'self'; img-src 'self'");
headers.push({key:"X-Robots-Tag",value:"noindex, nofollow"},{key:"Cache-Control",value:"no-store"});
writeFileSync(join(proyecto,"vercel.json"),JSON.stringify({framework:null,outputDirectory:"public",
  functions:{"api/aula.py":{includeFiles:"curso/**",maxDuration:60}},
  headers:[{source:"/(.*)",headers}]},null,2)+"\n");
console.log(leidos.size,"módulos del editor preparados.");
