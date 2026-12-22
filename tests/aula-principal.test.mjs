import test from "node:test";
import assert from "node:assert/strict";
import { atender } from "../api/aula.js";
import { configuracion } from "../scripts/build.mjs";

const origen = "https://origami-agent-playground.vercel.app";
const url = origen + "/api/aula";
const cookie = "__Host-origami=sesion; Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age=3600";
const post = (accion, extra={}) => new Request(url, {
  method:"POST", body: JSON.stringify({accion}),
  headers: {"Content-Type":"application/json", Origin:origen, "X-Origami-Aula":"1", ...extra}
});

test("Solo la distribución principal activa el aula de GitHub en la plataforma", ()=>{
  const config = env=>configuracion(env).config;
  assert.ok(config({VERCEL:"1",VERCEL_ENV:"production"}).aulaPrincipal);
  assert.ok(!config({VERCEL:"1",VERCEL_ENV:"preview"}).aulaWeb);
  assert.ok(!config({}).aulaPrincipal);
  assert.ok(!config({ORIGAMI_AULA:"1"}).pilotoOnline);
});

test("El aula se comunica solo con el servicio previsto y separa las cookies del resto del sitio", async ()=>{
  const r=await atender(post("estado",{Cookie:"idioma=es; __Host-origami=sesion; otro=valor",
    Authorization:"no-enviar"}), async (destino, opciones)=>{
      assert.equal(destino,"https://origami-aula-piloto.vercel.app/api/aula");
      assert.equal(opciones.headers.Cookie,"__Host-origami=sesion");
      assert.equal(opciones.headers.Origin,origen);
      assert.ok(!opciones.headers.Authorization);
      assert.equal(opciones.redirect,"error");
      return Response.json({siguiente:"0.1"},{headers:{"Set-Cookie":cookie}});
    });
  assert.equal(r.status,200);
  assert.deepEqual(await r.json(),{siguiente:"0.1"});
  assert.equal(r.headers.get("Set-Cookie"),cookie);
  assert.match(r.headers.get("Cache-Control"),/no-store/);
});

test("No se envían solicitudes de terceros, operaciones inválidas ni retornos desde el editor", async ()=>{
  let llamadas=0;
  for(const pedido of [new Request("https://otro.test/api/aula"), post("enviar",{Origin:"https://otro.test"}),
    post("autorizar",{"X-Origami-Aula":"0"}), post("retorno"), post("otra")]){
    const r=await atender(pedido,()=>{llamadas++;});
    assert.ok([400,403].includes(r.status));
  }
  assert.equal(llamadas,0);
});

test("El retorno de GitHub termina en el paso 0 sin datos de sesión en la URL",async ()=>{
  const vuelta = new Request(url+"?retorno="+"a".repeat(112)+"&destino=https://otro.test");
  const ok=await atender(vuelta,async (_,opts)=>{
    assert.equal(JSON.parse(opts.body).accion,"retorno");
    return Response.json({conectado:true},{headers:{"Set-Cookie":cookie}});
  });
  assert.equal(ok.status,303);
  assert.equal(ok.headers.get("Location"),"/#/foundations/00/paso/0");
  assert.equal(ok.headers.get("Set-Cookie"),cookie);
  const fallo=await atender(vuelta,async ()=>Response.json({error:"venció"},{status:400}));
  assert.equal(fallo.headers.get("Location"),"/?conexion=cancelada#/foundations/00/paso/0");
  assert.ok(!fallo.headers.has("Set-Cookie"));
});

test("El tope de 48 KB se aplica mientras se lee el cuerpo, aunque falte Content-Length", async ()=>{
  const grande = new TextEncoder().encode(JSON.stringify({accion:"estado", relleno:"x".repeat(60000)}));
  const cuerpo = new ReadableStream({start(c){ c.enqueue(grande.slice(0,30000)); c.enqueue(grande.slice(30000)); c.close(); }});
  const pedido = new Request(url, {method:"POST", body:cuerpo, duplex:"half",
    headers:{"Content-Type":"application/json", Origin:origen, "X-Origami-Aula":"1"}});
  let llamadas=0;
  const r=await atender(pedido,()=>{llamadas++;});
  assert.equal(r.status,413);
  assert.equal(llamadas,0);
});
