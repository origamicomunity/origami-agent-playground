// Único punto de entrada del aula en la plataforma. La sesión se valida en
// el servicio de Foundations. Nunca se reenvían otras cookies ni cabeceras.
// En un preview o un ensayo se apuntan a otro despliegue con AULA_ORIGEN y AULA_SERVICIO (ver .env.example).
const origen = new URL(process.env.AULA_ORIGEN || "https://origami-agent-playground.vercel.app").origin;
const servicio = new URL(process.env.AULA_SERVICIO || "https://origami-aula-piloto.vercel.app/api/aula").href;
const inicio = "/#/foundations/00/paso/0";
const acciones = new Set(["estado", "autorizar", "elegir", "conectar", "ejecutar", "enviar", "salir"]);
const privadas = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" };

function error(status, mensaje) {
  return Response.json({ error: mensaje }, { status, headers: privadas });
}
function volver(cookie) {
  const headers = new Headers(privadas);
  headers.set("Location", cookie ? inicio : "/?conexion=cancelada" + inicio.slice(1));
  if (cookie) headers.set("Set-Cookie", cookie);
  return new Response(null, { status: 303, headers });
}
// Lee el cuerpo por partes y corta apenas supera el tope. Devuelve null si es demasiado largo.
async function leerCuerpo(pedido, tope) {
  if (!pedido.body) return "";
  const lector = pedido.body.getReader();
  const partes = [];
  let total = 0;
  for (;;) {
    const { done, value } = await lector.read();
    if (done) break;
    total += value.byteLength;
    if (total > tope) {
      await lector.cancel().catch(() => {});
      return null;
    }
    partes.push(value);
  }
  return Buffer.concat(partes).toString("utf8");
}

export async function atender(pedido, enviar = fetch) {
  const url = new URL(pedido.url);
  if (url.origin !== origen) return error(403, "Abre el aula desde la web principal de Origami.");
  const callback = pedido.method === "GET";
  let cuerpo;
  if (callback) {
    // Cualquier sitio puede navegar hasta aquí: el proxy no sabe de dónde viene la visita.
    // Contrato con el servicio: el ticket solo vale junto con la cookie que inició la autorización
    // (state y verificador PKCE guardados en ella y comparados en autenticar()). Lo cubre
    // test_sesion_de_la_plataforma en scripts/aula-web/test_aula.py: con otra cookie o sin cookie, 400.
    // El proxy nunca crea una sesión por su cuenta: solo reenvía la cookie __Host-origami del navegador.
    const retorno = url.searchParams.get("retorno");
    if (!retorno || !/^[A-Za-z0-9_=-]{80,2048}$/.test(retorno)) return volver(null);
    cuerpo = JSON.stringify({ accion: "retorno", retorno });
  } else {
    if (pedido.method !== "POST") return error(405, "Método no permitido.");
    if (pedido.headers.get("Origin") !== origen || pedido.headers.get("X-Origami-Aula") !== "1"
        || pedido.headers.get("Content-Type")?.split(";")[0] !== "application/json")
      return error(403, "Abre el aula desde Origami.");
    if (Number(pedido.headers.get("Content-Length")) > 49152) return error(413, "El ejercicio es demasiado largo.");
    // Content-Length puede faltar (chunked): el tope se aplica mientras se lee.
    const texto = await leerCuerpo(pedido, 49152).catch(() => "");
    if (texto === null) return error(413, "El ejercicio es demasiado largo.");
    let datos = null;
    try { datos = JSON.parse(texto); } catch { /* cuerpo inválido */ }
    if (!acciones.has(datos?.accion)) return error(400, "Acción inválida.");
    cuerpo = JSON.stringify(datos);
    if (Buffer.byteLength(cuerpo) > 49152) return error(413, "El ejercicio es demasiado largo.");
  }
  const headers = { "Content-Type": "application/json", "X-Origami-Aula": "1", Origin: origen };
  const sesion = pedido.headers.get("Cookie")?.match(/(?:^|;\s*)(__Host-origami=[A-Za-z0-9_=-]+)(?:;|$)/);
  if (sesion) headers.Cookie = sesion[1];
  try {
    const respuesta = await enviar(servicio, {
      method: "POST", headers, body: cuerpo, redirect: "error", cache: "no-store", signal: AbortSignal.timeout(54000)
    });
    const datos = await respuesta.json();
    const cookie = respuesta.headers.get("Set-Cookie");
    if (cookie && !/^__Host-origami=[A-Za-z0-9_=-]*; Secure; HttpOnly; SameSite=Lax; Path=\/; Max-Age=\d+$/.test(cookie))
      throw new Error("Cookie no válida");
    if (callback) return volver(respuesta.ok && datos.conectado && cookie);
    const salida = new Headers(privadas);
    if (cookie) salida.set("Set-Cookie", cookie);
    return Response.json(datos, { status: respuesta.status, headers: salida });
  } catch {
    return callback ? volver(null) : error(502, "El aula no respondió. Recarga el ejercicio para comprobar el progreso antes de volver a enviar.");
  }
}

export default { fetch: pedido => atender(pedido) };
