// Perfil de la ruta en coordenadas normalizadas. Cada franja tapa las de atrás.
function altura(x, v) {
  const colina = (a,b,w,h) => Math.exp(-(((x-a)/w)**2 + ((v-b)/h)**2));
  return (413 + 290*v - 267*colina(.8,.32,.129,.32) - 155*colina(.58,.62,.14,.31)
    - 128*colina(.99,.16,.11,.28) - 63*colina(.34,.89,.19,.25)
    + 13*Math.sin(25*x+7*v) + 11*Math.cos(19*x-12*v)
    + 5*Math.sin(58*x+5*v) + 2.7*Math.sin(92*x+12*v)) / 690;
}

export function campoConstelaciones(pausa) {
  const canvas = document.createElement("canvas");
  canvas.className = "constelaciones";
  canvas.setAttribute("aria-hidden","true");
  const ctx = canvas.getContext("2d");
  const quieto = matchMedia("(prefers-reduced-motion: reduce)");
  let enPantalla = false, detenido = false, cuadro = 0, anterior = 0, tiempo = 0;
  let ancho = 0, alto = 0, franjas = [], estrellas = [];
  function medir() {
    const caja = canvas.getBoundingClientRect();
    ancho = caja.width;
    alto = caja.height;
    const dpr = Math.min(devicePixelRatio,2);
    canvas.width = Math.ceil(ancho*dpr);
    canvas.height = Math.ceil(alto*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const movil = matchMedia("(max-width: 760px)").matches;
    const filas = movil ? 62 : 108;
    // Las curvas y los gradientes se calculan solo cuando cambia el tamaño.
    franjas = Array.from({length:filas},(_,i)=>{
      const v = i/filas;
      const trazo = new Path2D();
      for(let x=-12; x<ancho+20; x+=4) {
        const t = movil ? .427+.573*x/ancho : x/ancho;
        trazo.lineTo(x,alto*altura(t,v));
      }
      const relleno = new Path2D(trazo);
      relleno.lineTo(ancho+20,alto+20);
      relleno.lineTo(-12,alto+20);
      relleno.closePath();
      const tinta = ctx.createLinearGradient(0,0,ancho,0);
      for(let k=0;k<=16;k++){
        const brillo = .72+.28*Math.cos(9*v+k*.49);
        tinta.addColorStop(k/16,"rgba(29,157,249," + brillo + ")");
      }
      return {v,trazo,relleno,tinta};
    });
    estrellas = Array.from({length:Math.floor(ancho*.35)},()=>[Math.random()*ancho,Math.random()*alto*.76]);
    dibujar();
  }
  function dibujar(){
    ctx.clearRect(0,0,ancho,alto);
    ctx.fillStyle="#159cfa";
    estrellas.forEach(([x,y],i)=>{
      ctx.globalAlpha=.4+.25*Math.sin(i+tiempo);
      ctx.fillRect(x,y,1.3,1.3);
    });
    franjas.forEach(({trazo,relleno,tinta,v},i)=>{
      ctx.save();
      ctx.translate(Math.sin(tiempo+v*8)*4,Math.sin(tiempo*1.25+v*9)*alto*.012);
      ctx.globalAlpha=1;
      ctx.fillStyle="#101720";
      ctx.fill(relleno);
      ctx.strokeStyle=tinta;
      ctx.lineWidth=i%6 ? .85 : 1.35;
      ctx.globalAlpha=.66+.21*Math.cos(tiempo*2-v*17);
      ctx.stroke(trazo);
      ctx.restore();
    });
    ctx.globalAlpha=1;
  }
  function animar(ahora){
    cuadro=0;
    if(!canvas.isConnected)return soltar();
    if(ahora-anterior>=32){
      tiempo+=Math.min(60,ahora-anterior)*.00085;
      anterior=ahora;
      dibujar();
    }
    programar();
  }
  function programar(){
    if(!canvas.isConnected)return soltar();
    const activo=enPantalla && !document.hidden && !quieto.matches && !detenido;
    if(activo && !cuadro)cuadro=requestAnimationFrame(animar);
    if(!activo){cancelAnimationFrame(cuadro);cuadro=0;}
  }
  pausa.onclick=()=>{
    detenido=!detenido;
    pausa.textContent=detenido ? "▶" : "Ⅱ";
    pausa.title=detenido ? "Reanudar animación" : "Pausar animación";
    pausa.setAttribute("aria-label",pausa.title);
    programar();
  };
  const tamano=new ResizeObserver(()=>canvas.isConnected ? medir() : soltar());
  const vista=new IntersectionObserver(entradas=>{
    enPantalla=entradas.at(-1).isIntersecting;
    programar();
  });
  function soltar(){
    cancelAnimationFrame(cuadro);
    vista.disconnect();
    tamano.disconnect();
    document.removeEventListener("visibilitychange",programar);
    quieto.removeEventListener("change",programar);
  }
  vista.observe(canvas);
  tamano.observe(canvas);
  document.addEventListener("visibilitychange",programar);
  quieto.addEventListener("change",programar);
  return canvas;
}
