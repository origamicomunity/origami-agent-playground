import { secuencias, claveActividad, pendienteUnidad, rutaConexion, continuarDesdeConexion } from "./pasos-foundations.js";
import { el, poner, rico } from "../dom.js";
import { estado, leerPrefs, guardarPrefs } from "../estado.js";
import { ayuda, comparar } from "./piloto-foundations.js";
import { tareas, pantalla } from "./unidad-formato.js";
import { lecciones as uno } from "../microlecciones.js";
import { lecciones as dos } from "../texto.js";

import { variables } from "./unidad-variables.js";
import { tipos } from "./unidad-tipos.js";
import { operadores } from "./unidad-operadores.js";
import { entrada } from "./unidad-entrada.js";
import { sesiones, conversacion } from "../sesion.js";

const unidades = {3:variables,4:tipos,5:operadores,6:entrada};
const itinerario=secuencias.flat();
const desde=()=>estado.config?.ensayos ? Number(new URLSearchParams(location.search).get("desde")??estado.config.desde??3) : undefined;
const p = t => el("p",null,rico(t));
const detalle = (t,...h) => el("details", {class:"revelar"}, el("summary",null,t),h);
const boton = (t,fn,clase="") => el("button",{type:"button",class:"au-btn "+clase,onclick:fn},t);
const enlace = (ruta,t) => el("a",{href:"#/foundations/"+ruta,class:"au-btn au-primario"},t+" →");
const externo = (href,t) => el("a",{href,target:"_blank",rel:"noopener noreferrer"},t+" ↗");
const pre = t => el("pre",{tabindex:0,class:"au-salida"},t);
const nota = t => el("p",{class:"au-nota"},t);
const acceso = clave => {
  const paso=itinerario.find(p=>p.clave===clave);
  return paso?el("a",{href:paso.href,class:"au-btn au-primario"},paso.titulo+" →"):enlace("06/practica/4","Ver entrega final");
};
export async function solicitar(accion,datos={}) {
  const res=await fetch("/api/aula",{method:"POST",credentials:estado.config?.ensayos?"omit":"same-origin",
    headers:{"Content-Type":"application/json","X-Origami-Aula":"1"},
    body:JSON.stringify({accion,...datos,desde:desde()})});
  const d=await res.json().catch(()=>{throw Error("No pudimos confirmar la respuesta. Revisa tu conexión antes de reintentar.");});
  if(!res.ok || d.error)throw Error(d.error||"Revisa la conexión con el aula.");
  return d;
}

function conectarWeb(d, actuar, mensaje) {
  const aviso=mensaje || d.aviso;
  const cuenta=d.usuario;
  const elegir=cuenta && d.repos.length>0;
  const abrir=(href,t,clase="")=>el("a",{href,class:"au-btn "+clase},t+" ↗");
  return el("section",{class:"au-conexion"},
    cuenta?el("div",{class:"au-etiqueta"},"@"+cuenta):null,
    cuenta?el("h3",null,elegir?"Elige dónde guardar tu código":"Dale acceso a tu repositorio"):null,
    aviso?el("p",{class:"au-error",role:"alert"},aviso):null,
    !cuenta?[
      p("Un repositorio es la carpeta de tu proyecto en GitHub. Ahí se guarda cada ejercicio que apruebas."),
      el("ol",{class:"inicio-guia"},
        el("li",null,externo(estado.config.crearRepo,"Crea un repositorio vacío"),
          p("Puedes llamarlo `mi-terminal`. Déjalo sin README, licencia ni `.gitignore`.")),
        el("li",null,el("strong",null,"Autoriza a Origami Learning"),
          p("En GitHub, elige **Only select repositories** y selecciona solo el repositorio del curso."))),
      boton("Conectar con GitHub ↗",()=>actuar("autorizar"),"au-primario inicio-conectar"),
      nota("¿Ya empezaste? Conecta el mismo repositorio para recuperar tu progreso.")
    ]:[
      elegir?d.repos.map(r=>el("div",{class:"au-fila inicio-repo"},
        el("strong",null,r.nombre," · ",r.privado?"Privado":"Público"),
        boton("Usar este repositorio",()=>actuar("conectar",{id:r.id}),"au-primario"))):
        p("En GitHub elige **Only select repositories**, selecciona un repositorio vacío y confirma con **Install** o **Save**. Si GitHub te pide instalar la app, solo se agrega a tu cuenta."),
      el("div",{class:"au-fila"},abrir(d.instalar,elegir?"Cambiar acceso en GitHub":"Elegir repositorio en GitHub",elegir?"au-link":"au-primario"),
        externo(estado.config.crearRepo,"Crear repositorio vacío")),
      el("div",{class:"au-fila"},boton("Actualizar lista",()=>actuar("estado"),"au-link"),
        boton("Desconectar",()=>actuar("salir"),"au-link"))
    ],
    detalle("¿Qué se guarda en GitHub?",
      p("Al aprobar, Origami Learning sube un commit con tu código en `main.py` o en la carpeta `labs/`. Si el repositorio es público, cualquiera podrá leerlo."),
      p("Los borradores quedan en este navegador. Puedes continuar desde otro equipo a partir de la última entrega aprobada.")));
}

function conectar(actuar, mensaje, valor) {
  const repo=el("input",{id:"au-repo",type:"text",autocapitalize:"off",autocomplete:"off",
    spellcheck:"false",placeholder:"usuario/mi-terminal",required:true, maxlength:160,
    value:valor ?? estado.config.repoAlumno ?? ""});
  const formulario=el("form",{class:"au-conexion",onsubmit:event=>{
    event.preventDefault();
    actuar("autorizar",{nombre:repo.value});
  }},
    el("div",{class:"au-fila"},el("h2",null,"Tu proyecto en GitHub"),externo(estado.config.crearRepo,"Crear repositorio")),
    p("Crea un repositorio vacío en tu cuenta, sin README ni licencia. Si ya empezaste, usa el que conectaste antes."),
    el("label",{for:"au-repo"},"Enlace o nombre del repositorio"),
    el("div",{class:"au-fila"},repo,el("button",{class:"au-btn au-primario",type:"submit"},"Conectar con GitHub ↗")),
    mensaje ? el("p",{class:"au-error",role:"alert"},mensaje) : null,
    nota("Al aprobar un ejercicio, Origami guarda el cambio y lo envía a GitHub. Si el repositorio es público, cualquiera podrá ver tu código."),
    detalle("¿Qué acceso voy a dar?",p("GitHub te pedirá autorizar GitHub CLI con tu cuenta de estudiante. Sus permisos abarcan más repositorios. Esta aula comprueba la cuenta y solo envía archivos al destino que conectes."),
      p("La conexión usa un perfil temporal de GitHub CLI en esta computadora. Desconecta tu cuenta al terminar. También puedes revocar el acceso de GitHub CLI desde los ajustes de GitHub.")),
    boton("Probar sin GitHub",()=>actuar("demo"),"au-link"));
  return formulario;
}

function autorizacion(d, actuar) {
  return el("section",{class:"au-conexion"},
    el("div",{class:"au-etiqueta"},"GITHUB   /   "+d.destino),
    el("h2",null,"Autoriza tu cuenta de estudiante"),
    d.codigoGit ? [
      p("Abre GitHub con la cuenta **"+d.destino.split("/")[0]+"**. Introduce este código de un solo uso y revisa los permisos de GitHub CLI antes de aceptar. Pueden incluir acceso a otros repositorios de tu cuenta."),
      el("div",{class:"au-fila"},el("code",{class:"au-clave"},d.codigoGit),
        externo(d.enlace,"Abrir GitHub")),
      nota("Vuelve a esta pestaña cuando termines. La conexión se comprobará automáticamente.")
    ]:nota("Solicitando el código de un solo uso a GitHub…"),
    boton("Cancelar",()=>actuar("salir"),"au-link"));
}

export function marcarAvance(repo){
  const avance=document.getElementById("avance-piloto");
  if(avance){
    const hechos=new Set(repo?.historial.map(h=>h.reto)??[]);
    avance.textContent=repo?hechos.size+" / "+itinerario.length+" ejercicios":estado.config.aulaPrincipal?"":"Prueba web";
    for(const n of document.querySelectorAll("[data-ir-unidad]")){
      const u=Number(n.dataset.irUnidad);
      const lista=secuencias[u];
      const cantidad=lista.filter(p=>hechos.has(p.clave)).length;
      n.href=(lista.find(p=>!hechos.has(p.clave))??lista[0]).href;
      n.querySelector("[data-avance-unidad]").textContent=repo?(cantidad===lista.length?"✓":cantidad+"/"+lista.length):"";
    }
  }
  const marca=document.querySelector(".breve-ruta [data-conexion-pf]");
  if(marca){
    const local=repo?.modo==="local";
    marca.textContent=repo ? (local?"Local":"✓") : "";
    marca.setAttribute("aria-label",repo?(local?"Prueba local":"GitHub conectado"):"Sin conectar");
  }
  for(const n of document.querySelectorAll(".breve-ruta [data-clave]")){
    n.textContent=repo?.historial.some(h=>h.reto===n.dataset.clave)?"✓":"";
  }
}

function conectado(d,actuar,u){
  const {repo}=d;
  const local=repo.modo==="local";
  const prueba=estado.config.ensayos;
  const continuar=estado.config.pilotoOnline?itinerario.find(p=>p.clave===d.siguiente):continuarDesdeConexion(u,repo.historial,d.siguiente);
  const comenzar=continuar && !repo.historial.length;
  const siguiente=continuar ? el("a",{class:"au-btn au-primario",href:continuar.href},
    (comenzar?"Empezar · ":"Continuar · ")+continuar.titulo+" →") : enlace("06/paso/5","Ver entrega final");
  return el("section",{class:"au-conexion au-conectado"},
    el("div",{class:"au-fila"},
      el("h2",null,local?"Prueba local activa":"GitHub conectado"),
      el("span",{class:"au-rama"},"Rama · "+repo.rama)),
    local?p(estado.config.pilotoOnline?"Puedes probar cualquier ejercicio. Si te saltas pasos, se usa código de ejemplo como punto de partida. Las entregas se guardan hasta que se cierre el servidor local. GitHub no recibe estos cambios.":"Tus ejercicios se guardan en una copia de prueba en esta computadora. GitHub no recibe estos cambios."):
      [el("strong",null,externo(repo.url,repo.nombre)),estado.config.pilotoOnline?[
        p(continuar?"**"+repo.historial.length+" de "+itinerario.length+" ejercicios aprobados** · Unidad 0"+secuencias.findIndex(a=>a.includes(continuar)):"**Completaste Python Foundations I** · "+itinerario.length+" ejercicios aprobados"),
        el("progress",{class:"pf-progreso",max:itinerario.length,value:repo.historial.length,"aria-label":"Ejercicios aprobados"}),
        nota("Los ejercicios aprobados se guardan en GitHub. Los borradores quedan en este navegador.")
      ]:p("Al aprobar cada ejercicio, Origami crea un commit y lo envía a este repositorio.")],
    el("div",{class:"au-fila au-acciones"},siguiente,
      estado.config.pilotoOnline && !local?boton("Cambiar repositorio",()=>actuar("elegir"),"au-link"):null,
      local && estado.config.pilotoOnline?null:prueba?externo("http://127.0.0.1:"+estado.config.puertoAula+rutaConexion(),"Abrir aula con GitHub"):
        boton(local?"Salir de la prueba":"Desconectar",()=>actuar("salir"),"au-link")));
}

function cabecera(d,u,preparacion){
  const repo=d.repo;
  const historial=repo.historial;
  const hechos=new Set(historial.map(h=>h.reto));
  const n=itinerario.filter(p=>hechos.has(p.clave)).length;
  const local=repo.modo==="local";
  return el("section",{class:"au-cuenta"},
    el("div",{class:"au-fila"},
      el("strong",null,local?"Prueba local · sin GitHub":externo(repo.url,repo.nombre)),
      el("span",{class:"au-rama"},"⑂ "+repo.rama),
      estado.config?.ensayos ? el("label",{class:"au-desde"},"Base de prueba",
        el("select",{onchange:e=>location.assign("?desde="+e.target.value+secuencias[Number(e.target.value)][0].href)},
          (estado.config.desde===0?[0,1,2,3,4,5,6]:[3,4,5,6]).map(x=>el("option",{value:x,selected:x===desde()},"Desde 0"+x)))) :
        preparacion?null:el("a",{href:rutaConexion(u)},"Ver conexión")),
    el("div",{class:"au-pasos"},secuencias.map((unidad,j)=>{
      const pendiente=pendienteUnidad(j,historial);
      const enlace=pendiente||unidad[0];
      return el("a",{href:enlace.href,title:enlace.titulo,"aria-current":u===j?"step":null,
        "aria-label":"Unidad 0"+j+" · "+(pendiente?.titulo||"completa"),
        class:!pendiente?"hecho":j===u?"actual":""},"0"+j);
    }),el("span",null,n+"/"+itinerario.length+" pasos")),
    historial.length?detalle("Historial de envíos · "+historial.length,
      el("div",{class:"au-historial"},[...historial].reverse().map(h=>el("div",{class:"au-fila"},h.titulo,
        local?el("code",null,h.commit.slice(0,7)):externo(repo.url+"/commit/"+h.commit,h.commit.slice(0,7)))))):null);
}

function retoDatos(u,k,consignas,d){
  if(u>=3){
    const curso=unidades[u];
    if(k>4){
      const l=k===13?curso.practicaWeb(k):curso.lecciones[k-5];
      return {...l,tarea:p(l.lab),pista:l.pista||l.orientacion||"Comprueba el orden, las variables y la salida esperada."};
    }
    const reto=curso.practicaWeb(k);
    return {...reto,tarea:[
      el("ol",{class:"arranque-pasos"},reto.pasos.map(t=>el("li",null,rico(t)))),
      u===6?nota("Al ejecutar, responde con Enter. Al comprobar, el aula usa los datos de prueba."):null
    ]};
  }
  if(!u)return k===1?{
    meta:"Python Command Center - Luz",pista:"Busca la comilla después de Center. Escribe tu marca justo antes de ella.",
    sol:'print("Python Command Center - Luz")'
  }:{
    meta:"Python Command Center",pista:"Revisa la última letra, el espacio y las dos comillas.",sol:'print("Python Command Center")'
  };
  if(k===13)return u===1?{
    tarea:p("Muestra la opción de menú en dos llamadas. La primera recibe 1 y Saludar y usa `sep` y `end`. La segunda agrega el estado."),
    meta:"1. Saludar – disponible",pista:"Usa un punto y un espacio para separar el número del texto.",
    sol:'print(1, "Saludar", sep=". ", end=" – ")\nprint("disponible")'
  }:{
    tarea:p("Usa tres llamadas a print. Repite + para las dos barras y centra LAB con puntos. Cada línea debe medir diez."),
    meta:"++++++++++\n...LAB....\n++++++++++",pista:"Indica el relleno como segundo argumento de center.",
    sol:'print("+" * 10)\nprint("LAB".center(10, "."))\nprint("+" * 10)'
  };
  if(k>4) {
    const l=(u===1?uno:dos)[k-5];
    return {...l,tarea:p(l.lab)};
  }
  if(u===1) {
    const [,,,meta,pista,sol]=consignas[k-1];
    return {meta,pista,sol:sol.split("  #")[0]};
  }
  const [,,,,pista,ejemplo,sol,tema]=tareas[k-1];
  return {meta:k===1?d.versiones["1"].version.salida:pantalla(k===3?44:36),pista,ejemplo,sol,tema};
}

function consigna(datos,u,k){
  const panel=el("div",{class:"au-panel",id:"au-panel"});
  const apartados=[["Consigna",datos.tarea]];
  if(datos.tabla)apartados.push([u===6?"Datos de prueba":"Tabla de valores",datos.tabla]);
  apartados.push([u===6?"Conversación":"Salida esperada",u===6 && k===4?
    sesiones.map(caso=>detalle(caso[0],pre(conversacion(4,caso)))):pre(datos.meta)]);
  const controles=apartados.map(([nombre],i)=>boton(nombre,()=>mostrar(i),"au-link"));
  function mostrar(i){
    controles.forEach((c,j)=>{
      c.setAttribute("aria-pressed",String(i===j));
      c.setAttribute("aria-controls","au-panel");
    });
    poner(panel,apartados[i][1]);
  }
  mostrar(0);
  return el("section",{class:"au-consigna","aria-label":"Guía del reto"},
    el("div",{class:"au-opciones"},controles),panel);
}

function editor(d,u,k,consignas,actuar,refrescar,guia){
  const reto=claveActividad(u,k);
  const completo=d.repo.historial.find(h=>h.reto===reto);
  const local=d.repo.modo==="local";
  const id=u && k<4?u+"."+k:reto;
  const datos=retoDatos(u,k,consignas,d);
  if(guia.tarea)datos.tarea=p(local?guia.tarea:guia.tarea.replace("**Comprobar**","**Comprobar y enviar**"));
  const entrega=reto==="6";
  const fijo=Boolean(completo)||entrega;
  const llave=[desde()??"",d.proyecto,reto].filter(v=>v!=="").join("-");
  const borrador=leerPrefs().borradoresPF?.[llave];
  const codigo=el("textarea",{wrap:"off",spellcheck:"false",autocorrect:"off",autocomplete:"off",
    autocapitalize:"off","aria-label":"Código Python de "+d.archivo,maxlength:8192});
  const base=fijo?d.codigo:guia.inicio??d.codigo;
  codigo.value=!fijo && borrador?.base===d.codigo ? borrador.codigo : base;
  const minimo=k>4?3:u>=3?10:u===2?5:u===1?[2,3,5][k-1]:2;
  const alto=Math.max(minimo,Math.min(16,codigo.value.trimEnd().split("\n").length));
  codigo.rows=alto;
  codigo.readOnly=fijo;
  const nums=el("div",{class:"au-nums","aria-hidden":"true"});
  const salida=pre("Pulsa Ejecutar para ver el resultado.");
  const aviso=el("div",{role:"status"});
  const entrada=el("div",{class:"au-prompt"});
  const etiqueta=el("span",null,completo?"Versión enviada":entrega?"Versión de 6.3 · solo lectura":"Borrador");
  const solucion=datos.sol?ayuda(id,"solución",u>=4 && k<=3?"Comparar con un ejemplo":"Comparar con una solución",pre(datos.sol)):null;
  let temporizador=null;
  const guardarBorrador=()=>{
    temporizador=null;
    guardarPrefs({borradoresPF:{...leerPrefs().borradoresPF,[llave]:{codigo:codigo.value,base:d.codigo}}});
  };
  const borrar=()=>{clearTimeout(temporizador); temporizador=null; const copia={...leerPrefs().borradoresPF}; delete copia[llave]; guardarPrefs({borradoresPF:copia});};
  const numerar=()=>{
    nums.textContent=codigo.value.split("\n").map((_,n)=>n+1).join("\n");
    nums.scrollTop=codigo.scrollTop;
  };
  numerar();
  codigo.onscroll=()=>{nums.scrollTop=codigo.scrollTop;};
  codigo.onblur=()=>{if(temporizador){clearTimeout(temporizador); guardarBorrador();}};
  codigo.oninput=()=>{
    numerar();
    clearTimeout(temporizador);
    temporizador=setTimeout(guardarBorrador,400);
    etiqueta.textContent="Borrador en este navegador";
    poner(aviso);
    poner(entrada);
    salida.textContent="Código modificado. Vuelve a ejecutar.";
  };
  const ejecutar=boton("▷ Ejecutar",()=>probar("ejecutar"));
  const enviar=boton(local?"Comprobar":"Comprobar y enviar",()=>probar("enviar"),"au-primario");
  codigo.onkeydown=e=>{
    if(!ejecutar.disabled && (e.ctrlKey||e.metaKey) && e.key==="Enter"){e.preventDefault(); ejecutar.click();}
  };
  const salto=fin=>{
    codigo.focus();
    const n=fin?codigo.value.length:0;
    codigo.setSelectionRange(n,n);
    codigo.scrollTop=fin?codigo.scrollHeight:0;
  };
  const ampliar=boton("Ampliar",()=>{
    codigo.rows=codigo.rows===alto?30:alto;
    ampliar.textContent=codigo.rows===alto?"Ampliar":"Reducir";
  },"au-link");
  function preguntar(texto,respuestas){
    const campo=el("input",{type:"text",maxlength:160,autocomplete:"off",spellcheck:"false",
      "aria-label":texto.trim()||"Respuesta de Python",placeholder:"Escribe y pulsa Enter"});
    const formulario=el("form",{class:"au-fila",onsubmit:e=>{
      e.preventDefault();
      probar("ejecutar",[...respuestas,campo.value]);
    }},el("label",null,texto||"input()"),campo,el("button",{type:"submit",class:"au-btn"},"Responder ↵"));
    poner(entrada,formulario);
    campo.focus({preventScroll:true});
    formulario.scrollIntoView({block:"nearest"});
  }
  async function probar(accion,respuestas=[]){
    if(ejecutar.disabled)return;
    ejecutar.disabled=enviar.disabled=codigo.readOnly=true;
    poner(entrada);
    poner(aviso,nota(accion==="ejecutar"?"Ejecutando…":entrega?"Comprobando las tres sesiones…":"Comprobando tu solución…"));
    try{
      const archivo=accion==="ejecutar"?{texto:codigo.value,respuestas}:codigo.value;
      const r=await solicitar(accion,{proyecto:d.proyecto,reto,ultimo:d.repo.ultimo,codigo:archivo});
      if(!r.repo && !("salida" in r))throw Error("La conexión venció. Vuelve a conectar tu repositorio para recuperar el borrador.");
      if(r.repo) {borrar(); refrescar(r); return;}
      if(!aviso.isConnected)return;
      salida.textContent=r.salida||("pregunta" in r?"Esperando una respuesta…":"(sin salida)");
      if("pregunta" in r){
        poner(aviso);
        salida.scrollTop=salida.scrollHeight;
        preguntar(r.pregunta,respuestas);
        return;
      }
      if(accion==="enviar" && solucion)solucion.hidden=false;
      const revision=r.criterios && k===4 && u>=3?objetivos(u,r.criterios):null;
      poner(aviso,r.fallos?[
        el("p",{class:"au-error"},"Revisa tu intento · "+r.fallos[0]),
        r.fallos.length>1?detalle("Otras comprobaciones pendientes",el("ul",null,r.fallos.slice(1).map(t=>el("li",null,t)))):null,
        revision
      ]:nota(completo?"Prueba terminada. Tu entrega sigue intacta.":"Ejecución terminada. Puedes seguir probando o comprobar tu solución."),
        reto==="2.1" && r.salida ? comparar(datos.meta,r.salida.replace(/\n$/,""),true):null);
      if(u>=5 || respuestas.length)salida.scrollTop=salida.scrollHeight;
    }catch(e){poner(aviso,el("p",{class:"au-error"},e.message),boton("Revisar conexión",()=>actuar("estado")));}
    finally {
      if(aviso.isConnected && !entrada.childElementCount)aviso.scrollIntoView({block:"nearest"});
      ejecutar.disabled=enviar.disabled=false;
      codigo.readOnly=fijo;
    }
  }
  const resumen=el("div");
  if(completo){
    if(solucion)solucion.hidden=false;
    salida.textContent=d.salida ?? d.versiones[reto]?.version?.salida ?? d.ultimaSalida ?? "";
    const unidad=secuencias[u];
    const fin=guia.paso===unidad.length;
    const proximo=guia.paso?unidad[guia.paso]:pendienteUnidad(u,d.repo.historial)||unidad.at(-1);
    const siguiente=proximo?el("a",{href:proximo.href,class:"au-btn au-primario"},
      (guia.paso?"Siguiente · ":"Volver a ")+proximo.titulo+" →"):
      u===6?enlace("06/repaso/10","Evaluación final"):
        el("a",{href:secuencias[u+1][0].href,class:"au-btn au-primario"},"Ir a la unidad 0"+(u+1)+" →");
    poner(resumen,el("div",{class:"au-ok"},
      el("strong",null,local?"✓ Aprobado y guardado en la prueba local":"✓ Aprobado y enviado a GitHub")," · ",
      local?el("code",null,completo.commit.slice(0,7)):externo(d.repo.url+"/commit/"+completo.commit,"Ver commit "+completo.commit.slice(0,7)),
      entrega?[el("h2",null,"Completaste el proyecto de Foundations I"),
        el("ul",{class:"au-informes"},d.informes.map(t=>el("li",null,t))),
        p("Puedes volver a ejecutar tu programa con otros datos. Prueba con Luz, 20 piezas y grupos de 4.")]:null,
      el("div",{class:"au-fila"},siguiente,fin && u>0 && u<6?el("a",{href:"#/foundations/0"+u+"/repaso/10"},"Repaso opcional"):null)),
      k===4 && u>=3?objetivos(u):null,
      reto==="2.1"?comparar(datos.meta,salida.textContent.replace(/\n$/,""),true):null);
  }
  const proyecto=u>=3 && k<=4;
  const controles=el("div",{class:"au-controles"},ejecutar,!completo?enviar:null);
  return el("section",{class:"au-reto"},
    u>=3 && k<=4 ? consigna(datos,u,k) :
      [completo?detalle("Revisar la consigna",datos.tarea):
        el("div",{class:"breve-turno"},el("strong",null,"Tu turno"),datos.tarea,
          u===1 && k===2?el("code",{class:"breve-barra"},datos.meta.split("\n")[0]):null),
        (!guia.inicio && (k>=5||u===2))?detalle("Salida esperada",pre(datos.meta)):null],
    datos.datos?nota("Al ejecutar, responde en este orden · "+datos.datos.map(v=>v===""?"Enter sin escribir":v).join(" → ")):null,
    entrega && !completo?nota("Vas a validar el archivo exacto de 6.3. Si supera las tres sesiones, el commit final registrará la entrega sin cambiar el código."):null,
    el("section",{class:"au-ide"},
      el("div",{class:"au-barra"},el("strong",{title:d.archivo},guia.inicio?"Ejercicio "+guia.paso+" · Python":d.archivo),etiqueta,
        u>=3 && k<=4 ? el("div",{class:"au-atajos"},boton("Inicio",()=>salto(false),"au-link"),
          boton("Final",()=>salto(true),"au-link"),ampliar):null,proyecto?controles:null),
      el("div",{class:"au-entrada"},nums,codigo),
      !proyecto?controles:null,
      el("div",{class:"au-barra"},"Salida de Python"),salida,entrada),
    aviso,resumen,
    !completo && !local?nota("Si apruebas, enviaremos "+d.archivo+" a "+d.repo.nombre+" · "+d.repo.rama+"."):null,
    ayuda(id,"pista","Necesito una pista",p(datos.pista),datos.tema?el("a",{href:"#/foundations/0"+u+"/teoria/"+datos.tema},"Repasar el concepto →"):null),
    datos.ejemplo?ayuda(id,"ejemplo","Ver un ejemplo corto",pre(datos.ejemplo)):null,solucion);
}

function objetivos(u,criterios){
  const items=unidades[u].objetivos||["Configuración centralizada","Cabecera dinámica","Información del sistema","Estado inicial","Contador de módulos","Cambio de estado","Saludo personalizado","Cambio de configuración"];
  const lista=items.map((nombre,i)=>[nombre,!criterios||criterios[i]]);
  return detalle("Objetivos de la misión · "+lista.filter(([,ok])=>ok).length+"/"+lista.length,
    el("ul",null,lista.map(([t,ok])=>el("li",{class:ok?"u-ok":"u-fallo"},(ok?"✓ ":"Revisa · ")+t))));
}

export function aula(u,k,consignas,guia) {
  const preparacion=k===0;
  const raiz=el("div",{class:"au"},nota("Comprobando la conexión…"));
  const reto=preparacion?undefined:claveActividad(u,k);
  let secuencia=0, valor, opciones={};
  function pintar(d){
    if(!raiz.isConnected)return;
    if(estado.config.pilotoOnline && d.ir){location.assign(d.ir);return;}
    marcarAvance(d.repo);
    if(!d.repo && !preparacion){
      location.replace(rutaConexion(u));
      return;
    }
    if(d.esperando){
      if(!raiz.querySelector(".au-clave"))poner(raiz,autorizacion(d,actuar));
      const n=secuencia;
      setTimeout(()=>{if(raiz.isConnected && n===secuencia)actuar("estado");},1400);
      return;
    }
    if(!d.repo){
      opciones=d;
      const fallo=estado.config.pilotoOnline && new URLSearchParams(location.search).has("conexion");
      if(fallo)history.replaceState(null,"",location.pathname+location.hash);
      poner(raiz,estado.config.pilotoOnline?conectarWeb(d,actuar,fallo?"La autorización se canceló o venció. Puedes volver a intentarlo.":null):conectar(actuar,null,valor));
      return;
    }
    let contenido;
    if(d.repo.pendiente.length) contenido=[p("La prueba pasó. Hay un commit pendiente de envío. Comprueba tu conexión y reintenta sin duplicar el commit."),
      boton("Reintentar envío",()=>actuar("sincronizar",{proyecto:d.proyecto}),"au-primario")];
    else if(preparacion)contenido=conectado(d,actuar,u);
    else if(!d.archivo)contenido=[p("Primero completa este paso para seguir con tu propio código."),acceso(d.siguiente)];
    else contenido=editor(d,u,k,consignas,actuar,pintar,guia);
    const cuenta=detalle(preparacion?"Progreso e historial":d.repo.modo==="local"?"Prueba local · Ver progreso":"GitHub · "+d.repo.nombre,cabecera(d,u,preparacion));
    cuenta.classList.add("breve-cuenta");
    poner(raiz,contenido,cuenta);
    if(d.salida!==undefined)raiz.querySelector(".au-ok")?.scrollIntoView({block:"nearest"});
  }
  async function actuar(accion,datos={}) {
    const n=++secuencia;
    if(accion==="autorizar")valor=datos.nombre;
    if(accion==="salir")valor=undefined;
    if(accion!=="estado")poner(raiz,nota("Preparando tu proyecto…"));
    try {
      const d=await solicitar(accion,{reto,...datos});
      if(n===secuencia)pintar(d);
    } catch(e) {
      if(n!==secuencia || !raiz.isConnected)return;
      if(preparacion && !estado.config.ensayos && accion!=="sincronizar"){
        marcarAvance(null);
        poner(raiz,estado.config.pilotoOnline?conectarWeb(opciones,actuar,e.message):conectar(actuar,e.message,valor));
        return;
      }
      poner(raiz,el("p",{class:"au-error",role:"alert"},e.message),
        boton("Reintentar",()=>actuar("estado")),
        !preparacion?el("a",{href:rutaConexion(u)},"Ir al paso 0 →"):null);
    }
  }
  queueMicrotask(()=>actuar("estado"));
  return raiz;
}
