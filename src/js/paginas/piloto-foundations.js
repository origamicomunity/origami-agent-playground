import { el, poner, rico } from "../dom.js";
import { leerPrefs, guardarPrefs } from "../estado.js";
import { bloqueCodigo, comando } from "../codigo.js";
import { preguntaAbierta } from "../piezas.js";
import { panelConexion, enlacesAlumno } from "../puente.js";

const p = texto => el("p", null, rico(texto));
const abrir = (titulo, ...hijos) => el("details", {class:"revelar"}, el("summary",null,titulo), hijos);
const terminal = texto => el("pre", {class:"u-terminal",tabindex:0}, texto);
const guia = ["Recibes", "Tu cambio", "Conserva"];

export function pedido(...partes) {
  return el("dl", {class:"pf-pedido"}, partes.map((t,i) =>
    el("div",null,el("dt",null,guia[i]),el("dd",null,rico(t)))));
}

export function recordar(u){
  return abrir(u===1 ? "Antes de empezar · ¿Qué versión lee Python?" : "Antes de empezar · Recuerda tu bienvenida",
    p(u===1 ? "En la unidad 00 agregaste una marca al título. Si la borras del editor y ejecutas sin guardar, ¿qué verás?" :
      "Reconstruye las cinco líneas de tu pantalla de memoria. Si quitas la cuarta llamada a print, ¿dónde aparecerá el saludo?"),
    abrir("Contrastar mi predicción",p(u===1 ? "La marca seguirá ahí. Python lee la última versión guardada de main.py." :
      "Primero vienen la barra, el título y la segunda barra. Sin la cuarta llamada, el saludo sube una línea y queda pegado al marco.")));
}

// Las ayudas y reflexiones son preferencias del navegador. Las aprobaciones vienen del comprobador.
export function ayuda(id, nivel, titulo, ...hijos) {
  const detalle=abrir(titulo,...hijos);
  if(nivel==="solución"){
    detalle.hidden=true;
    detalle.dataset.solucion="";
  }
  detalle.addEventListener("toggle",()=>{
    if(!detalle.open)return;
    const ayudas=leerPrefs().ayudasPF||{};
    const orden=["pista","ejemplo","solución"];
    if(orden.indexOf(ayudas[id])<orden.indexOf(nivel)){
      guardarPrefs({ayudasPF:{...ayudas,[id]:nivel}});
    }
  });
  return detalle;
}

export function cierre(u){
  const preguntas=[
    ["¿Cómo supiste que Python estaba ejecutando el archivo que acababas de editar?",
      ["La marca solo apareció al guardar y ejecutar el archivo correcto.","El editor modifica el archivo. Python lo ejecuta y la terminal muestra la salida.","Al quitar la marca, guardar y ejecutar, recuperé el título inicial."]],
    ["El saludo terminó pegado al marco. ¿Qué revisarías y cómo demostrarías que lo corregiste?",
      ["La cuarta llamada a print deja una línea vacía.","El saludo ocupa la quinta línea. La tercera contiene la barra inferior.","Volvería a ejecutar el archivo y comprobaría la pantalla con la prueba 1."]],
    ["¿Qué cambio de la unidad 02 solo se descubre al leer el código? ¿Cuál se ve en la terminal y cómo lo comprobaste?",
      ["En 2.1 reemplacé dos barras escritas a mano por repeticiones. Comparé las cinco líneas, incluidos los espacios.","Mejorar la estructura sin cambiar la salida se llama refactorizar.","Después centré el título y amplié el marco a 44. La separación y el saludo se conservaron.","En la 03 guardaré el ancho en una variable para evitar cambiar tres valores."]]
  ];
  if(!preguntas[u])return [];
  const [pregunta,puntos]=preguntas[u];
  const ayudas=leerPrefs().ayudasPF||{};
  const ids=u===0?["0.1","0"]:[1,2,3].map(n=>u+"."+n);
  const vistas=ids.filter(id=>ayudas[id]).map(id=>id+" · "+ayudas[id]);
  return [preguntaAbierta("pf-piloto-0"+u,{pregunta,puntos,titulo_puntos:"Contrasta tu explicación con estas ideas."},
    {etiqueta:"Tu decisión · Unidad 0"+u,requiereIntento:true}),
    el("p",{class:"nota"},vistas.length?"Ayuda más detallada que abriste en este navegador · "+vistas.join(" / "):
      "En este navegador aún no abriste pistas del proyecto de esta unidad.")];
}

export function faseInicial(j){
  const original=document.getElementById("pf-0-"+j).content.cloneNode(true);
  if(j===0){
    const panel=abrir("Conectar mi repositorio y preparar el proyecto",panelConexion(0));
    panel.open=!leerPrefs().conexionPF;
    return [original,panel];
  }
  if(j===3)return [original,comando("python main.py"),comando("python comprobar.py 0.1"),
    el("div",{class:"v-res","data-piloto":"marca","aria-live":"polite"}),
    ayuda("0.1","pista","Pista",p("Busca el único print en la zona 1.1. Conserva las comillas rectas y el paréntesis de cierre.")),
    ayuda("0.1","ejemplo","Ver un ejemplo con otra marca",bloqueCodigo(['print("Python Command Center - Sol")']))];
  if(j===4)return [original,comando("python main.py"),comando("python comprobar.py 0"),
    el("div",{class:"v-res","data-piloto":"inicio","aria-live":"polite"}),
    ayuda("0","pista","Si aparece SyntaxError",p("Revisa si falta una comilla o un paréntesis en la línea indicada o justo antes.")),
    ayuda("0","solución","Contrastar con el título inicial",bloqueCodigo(['print("Python Command Center")']))];
  if(j===5)return [original,cierre(0)];
  return original;
}

export function mostrarInicio(zona,datos){
  const marca=datos["0.1"],fin=datos["0"];
  const aprobada=fin?.ok && (!fin.cambio || fin.anterior);
  const paso=marca?.ok;
  const firma=JSON.stringify([marca,fin,datos.repositorio]);
  if(zona.dataset.firma===firma)return;
  zona.dataset.firma=firma;
  poner(zona,el("strong",null,"● Conectado")," · "+(aprobada?"Título restaurado · 2/2":paso?"Marca comprobada · 1/2":"Entorno listo · 0/2"));
  const accion=document.querySelector("[data-piloto]");
  if(!accion)return;
  const primera=accion.dataset.piloto==="marca";
  const d=primera?marca:fin;
  const mensaje=primera && paso ? "✓ Marca comprobada. En Comprueba recuperarás el título original." :
    !primera && aprobada ? "✓ Título restaurado. Tu archivo queda listo para la unidad 01." :
    !primera && !paso ? el("a",{href:"#/foundations/00/4"},"Primero comprueba tu marca en Haz →") :
    d?.cambio ? "El archivo cambió. Vuelve a comprobarlo." :
    d?.pendientes?.[0] || "Guarda el cambio y ejecuta la comprobación en la segunda terminal.";
  poner(accion,mensaje);
  const sol=document.querySelector("[data-solucion]");
  if(sol)sol.hidden=!d;
}

export function baseAnterior() {
  return el("div",{"data-piloto":"base","aria-live":"polite"},"Buscando tu entrega 01…");
}

export function recuperar() {
  return abrir("Recuperar la versión 01 o usar una referencia",
    p("En la segunda terminal ejecuta este comando. Puedes hacerlo aunque hayas cambiado main.py."),
    comando("python comprobar.py recuperar"),
    p("Si ya guardaste una entrega 01, abre `recuperada-01.py`. Si falta, se crea `referencia-01.py` con el ejemplo del curso. La terminal indica el nombre exacto de cada copia."),
    p("Ábrela al lado de main.py. Conserva una copia de tu trabajo actual antes de trasladar las líneas que necesites. La recuperación deja main.py intacto y no aprueba la unidad 01."));
}

// Una vista por línea mantiene juntos los espacios del título y la separación antes del saludo.
export function comparar(antes,ahora,propia){
  const a=antes.split("\n"), b=ahora.split("\n");
  const filas=el("div",{class:"pf-lineas",tabindex:0,role:"region","aria-label":"Comparación de las dos salidas"});
  const titulo=propia?"Tu entrega 01":"Referencia del curso";
  const control=el("button",{type:"button",class:"boton-suave","aria-pressed":"false"},"Mostrar espacios");
  function dibujar(){
    const espacios=control.getAttribute("aria-pressed")==="true";
    const fila=(n,valor,etiqueta="")=>el("div",{class:etiqueta?"pf-distinta":""},
      el("span",null,etiqueta||String(n+1).padStart(2,"0")),
      el("code",null,valor===undefined?"(falta la línea)":valor===""?"(línea vacía)":espacios?valor.replaceAll(" ","·"):valor));
    poner(filas,Array.from({length:Math.max(a.length,b.length)},(_,n)=>a[n]===b[n]?fila(n,a[n]):
      [fila(n,a[n],(n+1)+" antes"),fila(n,b[n],(n+1)+" ahora")]));
  }
  control.onclick=()=>{
    const mostrar=control.getAttribute("aria-pressed")==="false";
    control.setAttribute("aria-pressed",String(mostrar));
    control.textContent=mostrar?"Ocultar espacios":"Mostrar espacios";
    dibujar();
  };
  dibujar();
  return el("div",{class:"pf-contraste"},el("div",{class:"u-tools"},
    el("strong",null,titulo+" · "+(antes===ahora?"5 líneas idénticas":"Hay diferencias")),control),filas);
}

export function mostrarPiloto(datos){
  const base=datos["1"]?.version || datos.base01;
  const d=datos["2.1"];
  for(const nodo of document.querySelectorAll("[data-piloto]")){
    const tipo=nodo.dataset.piloto;
    if(tipo==="base"){
      poner(nodo,base?[el("p",{class:"codigo-titulo"},base.origen==="propia"?"Tu última entrega 01 comprobada":"Base de referencia del curso"),terminal(base.salida)]:
        p("Aún no hay una versión guardada. Si tu bienvenida está lista, ejecuta `python3 comprobar.py 1` antes de editar. También puedes recuperar una referencia."));
    }
    if(tipo==="comparar"){
      if(d?.anterior && d.version){
        poner(nodo,comparar(d.version.original,d.version.salida,d.version.base==="propia"));
      }else if(d?.base && !d.cambio){
        poner(nodo,comparar(d.esperado,d.obtenido,d.base==="propia"));
      }else{
        poner(nodo,base?abrir(base.origen==="propia"?"Ver mi entrega 01":"Ver la referencia",terminal(base.salida)):
          p("Necesitas una base para comparar. Comprueba la 01 o recupera una referencia."));
      }
    }
    if(tipo==="entrega"){
      const u=nodo.dataset.entrega, v=datos[u]?.version;
      poner(nodo,v?[el("p",{class:"codigo-titulo"},"Última versión aprobada · Unidad 0"+u),terminal(v.salida),
        u==="1"?p("Esta pantalla será la referencia de tu primer cambio en la unidad 02."):
          [d?.version?abrir("Comparar con mi cambio de 2.1",comparar(d.version.original,d.version.salida,d.version.base==="propia")):
            p("No hay una comparación registrada en 2.1. Tu entrega de 44 columnas se evalúa por separado."),
           p("En la unidad 03 vas a controlar los tres anchos desde una sola variable.")]]:null);
    }
  }
}
export function mostrarRepositorio(datos){
  const caja=document.getElementById("pf-repo");
  if(!caja)return;
  const repo=datos.repositorio;
  if(!repo){
    poner(caja,el("p",{class:"nota"},"Esta carpeta solo comprueba ejercicios. ",
      el("a",{href:"#/foundations/00/1"},"Conectar mi repositorio desde el inicio →")));
    return;
  }
  const firma=JSON.stringify(repo);
  if(caja.dataset.firma===firma && caja.childElementCount)return;
  caja.dataset.firma=firma;
  const previa=caja.querySelector("details")?.open;
  const commits=repo.historial||[];
  const ultimo=commits.at(-1);
  const pendientes=repo.pendiente?.length||0;
  const estado=pendientes?"Push pendiente · "+pendientes:repo.error?"Revisa la conexión":ultimo?"Enviado · "+ultimo.commit.slice(0,8):"Sin commits";
  const gitHub=repo.modo==="GitHub" && /^[\w.-]+\/[\w.-]+$/.test(repo.nombre);
  const icono=el("span",{class:"pf-git-id"},repo.nombre+" / "+repo.rama);
  const detalle=el("details",{class:"pf-git",open:!!previa || !!repo.error},
    el("summary",null,icono,el("span",{class:"pf-git-estado"},estado)),
    el("p",{class:"nota"},(gitHub?"GitHub":"Remoto local de prueba")+" · Cada cambio aprobado se guarda y se envía automáticamente. Los intentos fallidos quedan en tu equipo."),
    repo.error?p(repo.error):null,
    pendientes?comando("python comprobar.py sincronizar"):null,
    commits.length?el("ol",{class:"pf-git-lista"},commits.slice().reverse().map(v=>
      el("li",null,el("span",null,v.titulo),gitHub?
        el("a",{href:enlacesAlumno().web+repo.nombre+"/commit/"+v.commit,target:"_blank",rel:"noopener noreferrer"},v.commit.slice(0,8)+" ↗"):
        el("code",null,v.commit.slice(0,8))))):null);
  poner(caja,detalle);
}
