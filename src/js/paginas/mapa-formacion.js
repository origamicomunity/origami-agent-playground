import { el, irA, poner } from "../dom.js";

// Las fichas reales determinan el acceso. Una entrega del plan sin curso publicado solo tiene vista previa.
export function recorridoFormacion(plan, cursos) {
  const catalogo = new Map(cursos.map(c => [c.id, c]));
  return [...plan.recorrido, plan.especializacion].map((paso, i) => {
    const curso = catalogo.get(paso.id);
    const especial = paso === plan.especializacion;
    const numero = String(i + 1).padStart(2, "0");
    return {
      ...paso, i, numero, curso, especial,
      nombre: curso?.titulo ?? paso.nombre,
      nivel: curso?.tarjeta?.nivel ?? paso.nivel,
      unidades: curso?.etapas?.length ?? paso.unidades,
      disponible: curso?.estado === "disponible",
      etiqueta: especial ? "Especialización" : "Curso " + numero + " · " + plan.etapas[paso.etapa],
      destinos: especial ? [] : (paso.siguientes ?? [i + 2]).map(n => n - 1),
    };
  });
}

const svg = (nombre, atributos) => {
  const nodo = document.createElementNS("http://www.w3.org/2000/svg", nombre);
  for (const [clave, valor] of Object.entries(atributos)) nodo.setAttribute(clave, valor);
  return nodo;
};

const trazos = {
  flecha: "M4 12h16m-6-6 6 6-6 6", salir: "M6 18 18 6M6 6h12v12",
  brujula: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM16 8l-2 6-6 2 2-6Z",
  cerrar: "m6 6 12 12M6 18 18 6", pausa: "M8 5v14m8-14v14", iniciar: "m7 4 13 8-13 8Z",
  lista: "M8 6h12M8 12h12M8 18h12M3 6h.1M3 12h.1M3 18h.1",
  ramas: "M2 12h4c5 0 4-7 9-7h6M6 12c5 0 4 7 9 7h6m-3-17 3 3-3 3m0 8 3 3-3 3",
};
function icono(tipo) {
  const nodo = svg("svg", {viewBox:"0 0 24 24", fill:"none", stroke:"currentColor",
    "stroke-linecap":"round", "stroke-linejoin":"round", "stroke-width":1.7, "aria-hidden":"true"});
  nodo.append(svg("path", {d:trazos[tipo]}));
  return nodo;
}
const caja = (clase, ...hijos) => el("div", {class:clase}, ...hijos);
const texto = (clase, contenido) => el("span", {class:clase}, contenido);
const boton = (clase, onclick, ...hijos) => el("button", {type:"button", class:clase, onclick}, ...hijos);
const estado = c => c.disponible ? "Disponible" : "En preparación";
const etiqueta = c => texto(c.disponible ? "status open" : "status", estado(c));
const datos = c => caja("meta", texto(null,c.nivel), el("i"),
  !c.especial && [texto(null,c.unidades + " unidades"),el("i")], etiqueta(c));

// La colección comparte una lámina con cinco figuras por fila. El recorte se conserva a cualquier tamaño.
function portada(c) {
  if (c.especial) return texto("art workshop", el("img",{src:c.curso.tarjeta.src,alt:"",loading:"lazy"}));
  const figura=el("img",{src:"/cursos/coleccion.webp",alt:"",loading:"lazy"});
  figura.style.width=1536/284*100+"%";
  figura.style.left=-[30,330,627,920,1218][c.i%5]/284*100+"%";
  figura.style.top=-(c.i<5?145:546)/316*100+"%";
  return texto("art",figura);
}

function terreno(canvas,sel){
  const box=canvas.getBoundingClientRect(),w=box.width,h=box.height,d=Math.min(window.devicePixelRatio||1,2);
  if(!w||!h)return;
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
  const ctx=canvas.getContext("2d");ctx.scale(d,d);
  const g=(a,b,s)=>Math.exp(-Math.pow((a-b)/s,2));
  for(let j=0;j<=87;j++){
    const z=j/87;
    ctx.beginPath();
    for(let i=0;i<=430;i++){
      const x=i/430;
      const ridge=(.35*g(x,.14+.06*z,.095)*g(z,.4,.34)+.63*g(x,.426-.05*z,.12)*g(z,.42,.38)+.59*g(x,.86-.11*z,.14)*g(z,.52,.3)+.63*g(x,.98-.015*z,.098)*g(z,.36,.35));
      const y=h*(.605+.52*z-ridge+.042*Math.sin(18*x+6*z)+.032*Math.cos(43*x-6*z)+.009*Math.sin(104*x+15*z)+.004*Math.cos(x*202-z*15));
      if(!i)ctx.moveTo(0,y);else ctx.lineTo(w*x,y);
    }
    ctx.lineTo(w,h+2);ctx.lineTo(0,h+2);
    ctx.fillStyle="#10141a";ctx.fill();
    const col=ctx.createLinearGradient(0,0,w,0);
    const bright=(.24+.57*g(z,.47,.44))*(1-.62*z);
    for(let n=0;n<11;n++){
      const t=n/10,a=.15+.85*g(t,sel,.18);
      col.addColorStop(t,'rgba('+Math.floor(132-77*a)+','+Math.floor(150+28*a)+','+Math.floor(166+89*a)+','+bright+')');
    }
    ctx.strokeStyle=col;ctx.lineWidth=.8;ctx.stroke();
  }
}
// Las coordenadas expresan porcentajes dentro del relieve. En móvil se amplía una etapa por vez.
const ancho = [[5.7,65],[14,44],[22.9,59],[32.5,38],[41.8,22],[50.7,49],[61.4,20],[61.4,65],[73.2,47],[82.6,26],[94,15]];
const medio = [[6.3,67],[14.3,38],[23.6,62],[32,32],[42,14],[49.5,48],[60,19],[60,72],[71.6,46],[82,25],[93.7,10]];
const movil = [
  [[14,65],[49,28],[87,51]], [[14,66],[49,32],[87,50]], [[14,17],[14,62],[45,47],[68,20],[88,53]]
];

export function mapaFormacion(plan, cursos, titulo, rutaPaginaCurso, avanceCurso) {
  const pasos = recorridoFormacion(plan,cursos);
  const taller = pasos.at(-1);
  const cantidad = plan.recorrido.length;
  const grupos = plan.etapas.map((_,i) => pasos.filter(c => c.etapa===i));
  const bifurcacion = pasos.find(c => c.destinos.length === 2);
  const ramas = bifurcacion.destinos.map(i => pasos[i]);
  const union = pasos[ramas[0].destinos[0]];
  const disponibles = pasos.filter(c => !c.especial && c.disponible).length;
  const detalle = el("article", {class:"detail", id:"detalle-formacion", "aria-live":"polite","aria-atomic":"true"});
  const ventana = el("dialog", {"aria-labelledby":"titulo-ficha"});
  const avance = caja("progreso-especializacion");
  const tag = c => texto("tag",c.etiqueta);
  let actual = pasos[0];

  function abrir(c) {
    if(!c.disponible) return boton("utility",()=>catalogo(true),"Ver disponibles",icono("lista"));
    return el("a",{class:"btn",href:rutaPaginaCurso(c.curso)},c.especial?"Ver workshop":"Ver curso",icono("salir"));
  }

  function fila(c) {
    return boton("tile",()=>ficha(c),portada(c),
      el("span",null,el("small",null,c.etiqueta),el("b",null,c.nombre)),etiqueta(c),icono("flecha"));
  }

  function mostrar(nombre,...contenido) {
    const encabezado=el("h2",{id:"titulo-ficha",tabindex:"-1"},nombre);
    const cerrar=boton("icon",()=>ventana.close(),icono("cerrar"));
    cerrar.setAttribute("aria-label","Cerrar");
    poner(ventana,caja("sheet",caja("bar",texto("tag","Origami"),cerrar),encabezado,contenido));
    if(!ventana.open) ventana.showModal();
    ventana.scrollTop=0;
    encabezado.focus({preventScroll:true});
  }
  ventana.addEventListener("click",e=>{if(e.target===ventana) ventana.close()});

  function ficha(c, sugerencia=false) {
    const ubicar = boton("utility",()=>{
      ventana.close();
      seleccionar(c);
      irA(titulo)();
    },"Ubicar en el mapa",icono("brujula"));
    const sigue=c.destinos.length===2?"Dos caminos en paralelo":c.destinos[0]===cantidad?"Después de la prueba de acceso":"Siguiente paso";
    mostrar((sugerencia?"Punto de partida sugerido · ":"")+c.nombre,
      caja("focus",portada(c),el("div",null,tag(c),el("h3",null,c.proyecto),datos(c))),
      caja("read",el("h3",null,"¿Con qué llegás?"),el("p",null,c.entrada),
        el("h3",null,"¿Qué vas a construir?"),el("p",null,c.logro),
        el("h3",null,c.especial?"¿Dónde encaja?":"¿Qué te llevás al siguiente paso?"),el("p",null,c.puente)),
      caja("actions",abrir(c),ubicar),
      c.destinos.length>0 && caja("follow",texto("tag",sigue),c.destinos.map(i=>fila(pasos[i]))));
  }

  function catalogo(soloDisponibles=false) {
    const lista=caja("listado");
    const todas=boton("",()=>filtrar(false),"Ruta completa");
    const activas=boton("",()=>filtrar(true),"Disponibles");
    function filtrar(solo) {
      todas.setAttribute("aria-pressed",String(!solo));
      activas.setAttribute("aria-pressed",String(solo));
      poner(lista,[...grupos,[taller]].map((grupo,i)=>{
        const visibles=grupo.filter(c=>!solo || c.disponible);
        return visibles.length>0 && el("section",{class:"stage"},el("h3",null,plan.etapas[i]??"Especialización"),visibles.map(fila));
      }));
    }
    filtrar(soloDisponibles);
    mostrar("Los "+cantidad+" cursos de la ruta",
      el("p",null,disponibles+" disponibles y "+(cantidad-disponibles)+" en preparación. El workshop se ofrece por separado."),
      caja("filter",todas,activas),lista);
  }

  function paralelo() {
    mostrar("Dos caminos, una entrega",
      el("p",null,"Después del curso "+bifurcacion.numero+" podés empezar por cualquiera de las dos ramas. Necesitás ambas para llegar al "+union.numero+"."),
      caja("branch-view",fila(bifurcacion),caja("divide",icono("ramas"),"En paralelo o en el orden que prefieras"),
        ramas.map(fila),caja("divide",icono("flecha"),"Las dos ramas se unen"),fila(union)),
      el("p",null,"El asistente mantiene la conversación. El buscador recupera documentos. Al unirlos, podés responder con una fuente verificable."));
  }
  function orientar() {
    const opciones=[
      [0,"Nunca programé","Quiero escribir mi primera línea de Python."],
      [1,"Ya escribo programas simples","Puedo pedir datos y operar con ellos."],
      [2,"Ya uso funciones y menús","Quiero organizar tareas y trabajar con datos."],
      [3,"Ya manejo colecciones","Quiero recuperar la agenda después de cerrar la terminal."],
      [4,"Ya guardo y recupero datos","Quiero convertir archivos externos en un catálogo confiable."],
      [6,"Ya construyo servicios y APIs","Quiero combinar modelos de lenguaje y búsqueda."],
      [cantidad,"Ya trabajo con modelos de lenguaje","Quiero conocer la especialización en agentes."]
    ];
    mostrar("¿Qué podés hacer hoy?",el("p",null,"Elegí la última habilidad que ya dominás. Esta sugerencia no modifica tu progreso."),
      caja("choices",opciones.map(([i,nombre,descripcion])=>boton("tile",()=>ficha(pasos[i],true),
        el("span",null,el("b",null,nombre),el("small",null,descripcion)),icono("flecha")))));
  }

  const botones=plan.etapas.map((nombre,i)=>boton("",()=>seleccionar(grupos[i][0]),el("small",null,"0"+(i+1)),nombre));
  const pines=pasos.map(c=>el("button",{
    class:"pin"+(c.disponible?" open":"")+(c.especial?" work":""),
    type:"button","data-curso":c.id,"aria-label":c.etiqueta+", "+c.nombre+", "+estado(c),
    "aria-controls":detalle.id, onclick:()=>c===actual?ficha(c):seleccionar(c),
  },c.especial?el("img",{src:"/origami.png",alt:""}):c.numero,el("span",{"data-short":""},c.corto)));
  const fondo=el("canvas",{class:"terrain","aria-hidden":"true"});
  const trazo=svg("svg",{class:"trace","aria-hidden":"true"});
  const grafico=caja("chart",fondo,trazo,caja("pins",pines));
  const pausa=boton("icon",()=>movimiento(!pausado));
  const leyenda=caja("legend",el("i",{class:"open"}),"Disponible",el("i"),"En preparación");
  const paisaje=caja("landscape",
    el("div",{class:"group-tabs",role:"group","aria-label":"Etapas de la ruta"},botones),
    grafico,caja("terrain-foot",leyenda,boton("inline branch",paralelo,icono("ramas"),ramas.map(c=>c.numero).join(" y ")+" en paralelo"),pausa));
  let pausado=false;
  function movimiento(detenido) {
    pausado=detenido;
    paisaje.classList.toggle("paused",pausado);
    poner(pausa,icono(pausado?"iniciar":"pausa"));
    pausa.setAttribute("aria-label",pausado?"Reproducir recorrido":"Pausar recorrido");
  }

  function dibujar() {
    const w=grafico.clientWidth,h=grafico.clientHeight;
    if(!w || !h)return;
    const etapa=actual.etapa??grupos.length-1;
    const puntos=w<640?movil[etapa]:w<910?medio:ancho;
    const primero=w<640?grupos[etapa][0].i:0;
    const posicion=i=>puntos[i-primero]?.map((p,k)=>p*(k?h:w)/100);
    const caminos=[];
    pasos.forEach((c,i)=>{
      const p=posicion(i),pin=pines[i];
      pin.hidden=!p;
      if(!p)return;
      pin.style.left=p[0]+"px";pin.style.top=p[1]+"px";
      for(const destino of c.destinos) {
        const q=posicion(destino);
        if(!q)continue;
        const m=(p[0]+q[0])/2;
        const d="M"+p.join(" ")+" C"+m+" "+p[1]+" "+m+" "+q[1]+" "+q.join(" ");
        const vecino=actual===c||actual.i===destino;
        const completo=c.disponible && pasos[destino].disponible;
        caminos.push(svg("path",{d,class:"edge"+(completo?" solid":"")+(vecino?" lit":"")}));
        if(vecino || c.destinos.length>1 || destino===union.i)caminos.push(svg("path",{d,class:"beam"}));
      }
    });
    trazo.replaceChildren(...caminos);
    terreno(fondo,posicion(actual.i)[0]/w);
  }

  function seleccionar(c) {
    actual=c;
    botones.forEach((b,i)=>b.setAttribute("aria-pressed",String(i===(c.etapa??grupos.length-1))));
    pines.forEach((b,i)=>{
      b.classList.toggle("selected",c.i===i);
      b.setAttribute("aria-pressed",String(c.i===i));
    });
    poner(detalle,caja("change",portada(c)),
      caja("change",tag(c),el("h3",null,c.nombre),caja("compact-project",c.proyecto),el("p",null,c.logro),datos(c)),
      caja("tail",el("small",null,c.especial?"Siguiente etapa":"Tu entrega"),el("strong",null,c.proyecto),
        abrir(c),boton("more",()=>ficha(c),"Ver cómo se conecta",icono("flecha"))));
    dibujar();
  }
  grafico.addEventListener("keydown",e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const i=pines.indexOf(e.target);
    const destino={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:cantidad}[e.key];
    if(i<0||!pasos[destino])return;
    e.preventDefault();
    seleccionar(pasos[destino]);
    pines[destino].focus({preventScroll:true});
  });
  const nodo=el("section",{class:"portada-seccion portada-cursos formacion","aria-labelledby":titulo.id},
    el("header",{class:"seccion-cabecera intro"},
      el("div",null,titulo,el("p",{class:"seccion-lead"},plan.lead)),
      boton("utility",()=>catalogo(),icono("lista"),"Ver los "+cantidad+" cursos")),
    paisaje,detalle,
    caja("extras",boton("guide",orientar,icono("brujula"),"¿Por dónde empiezo?"),
      boton("",()=>catalogo(),"Todos los cursos"),
      el("a",{href:rutaPaginaCurso(taller.curso)},taller.proyecto+" ↗")),
    avance,ventana);
  const observador=new ResizeObserver(dibujar);
  observador.observe(grafico);
  seleccionar(actual);
  movimiento(false);
  return {
    nodo,
    refrescar:()=>poner(avance,avanceCurso(taller.curso)),
    soltar(){observador.disconnect();if(ventana.open)ventana.close()},
  };
}
