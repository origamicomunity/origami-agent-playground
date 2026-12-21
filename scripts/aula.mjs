// Piloto para un navegador local. No se monta en el despliegue estático.
import { crearServidor } from "./servir.mjs";
import { spawn, execFile } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const puerto = Number(process.env.AULA_PUERTO || 5412);
const host = "127.0.0.1:" + puerto;
const web = fileURLToPath(new URL("../", import.meta.url));
const dist = realpathSync(resolve(web, process.env.ORIGAMI_DIST || "dist"));
const puente = resolve(web, process.env.ORIGAMI_FOUNDATIONS_DIR || "../origami-python-foundations", "aula.py");
const base = resolve(web, process.env.AULA_DATOS || "../alumnos-locales");
process.umask(0o077);
mkdirSync(base, { recursive: true });
if (realpathSync(base).startsWith(dist) || !existsSync(puente)) throw Error("Comprueba la carpeta privada y el puente de Foundations.");
const sesiones = new Map();
// Solo para la revisión local. Las carpetas contienen remotos Git de
// práctica y no comparten cookies, historial ni autorización con el aula real.
const ensayos = process.env.AULA_ENSAYO === "1" ? new Map() : null;
function cerrar(s) {
  s.login?.kill();
  if (s.home && !s.ensayo) rmSync(s.home, { recursive: true, force: true });
  delete s.home;
  delete s.login;
  delete s.codigo;
  delete s.credencial;
  delete s.proyecto;
  delete s.error;
  delete s.destino;
}
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.once(signal, () => process.exit());
process.on("exit", () => { for (const s of sesiones.values()) cerrar(s); });
setInterval(() => {
  for (const [id,s] of sesiones) if (!s.ocupada && Date.now() - s.uso > 3600000) {
    cerrar(s);
    sesiones.delete(id);
  }
}, 60000).unref();

// Entorno en blanco. gh y git nunca leen ni cambian el perfil personal de la máquina.
function entorno(s) {
  return {
    ...(s.credencial ? { GH_TOKEN:s.credencial } : {}),
    ...(process.platform === "win32" ? {SystemRoot:process.env.SystemRoot, USERPROFILE:s.home, TEMP:tmpdir(), TMP:tmpdir()} : {}),
    PYTHONUTF8:"1", PATH: process.env.PATH, HOME: s.home, LANG: "en_US.UTF-8", NO_COLOR: "1",
    GH_CONFIG_DIR: join(s.home, "gh"), ...(process.platform === "win32" ? {} : {GH_BROWSER:"/usr/bin/true"}), GH_HOST: "github.com",
    GH_NO_UPDATE_NOTIFIER: "1", GH_NO_EXTENSION_UPDATE_NOTIFIER: "1",
    GIT_CONFIG_NOSYSTEM: "1", GIT_TERMINAL_PROMPT: "0"
  };
}

function autorizar(s, nombre) {
  cerrar(s);
  s.destino = nombre;
  s.home = mkdtempSync(join(tmpdir(), "origami-aula-"));
  // gh inicia sesión en un perfil nuevo 0700 para no modificar el llavero personal.
  // Se elimina el perfil de gh en cuanto termina la autorización.
  const proceso = spawn("gh", ["auth", "login", "--web", "--hostname", "github.com",
    "--git-protocol", "https", "--insecure-storage"], {
    env: entorno(s), cwd: s.home, stdio:["ignore","pipe","pipe"], timeout: 900000
  });
  s.login = proceso;
  let inicio = "";
  function leer(buf) {
    if (s.login !== proceso || s.codigo) return;
    inicio = (inicio + buf.toString()).slice(-2000);
    const clave = inicio.match(/\b([A-Z0-9]{4}-[A-Z0-9]{4})\b/);
    if (clave) s.codigo = clave[1];
  }
  proceso.stderr.on("data", leer);
  proceso.stdout.on("data", leer);
  proceso.once("error", () => {});
  proceso.once("close", code => {
    if (s.login !== proceso) return;
    delete s.codigo;
    const fallo = () => {
      cerrar(s);
      s.error = "La autorización se canceló o venció. Inicia la conexión otra vez.";
    };
    const env = entorno(s);
    if (code !== 0 || !existsSync(join(env.GH_CONFIG_DIR, "hosts.yml"))) return fallo();
    // Solo el perfil recién creado en esta sesión. Nunca se envían credenciales
    // al navegador, a los argumentos del proceso ni a la carpeta del proyecto.
    const lectura = execFile("gh", ["auth", "token", "--hostname", "github.com"],
      {env,cwd:s.home,timeout:5000}, (error, salida) => {
        if (s.login !== lectura) return;
        if (error || !salida.trim()) return fallo();
        rmSync(env.GH_CONFIG_DIR, {recursive:true,force:true});
        s.credencial = salida.trim();
        delete s.login;
      });
    s.login = lectura;
  });
}

async function python(s, peticion) {
  return new Promise((resolver, rechazar) => {
    const p = spawn(process.env.AULA_PYTHON || "python3", ["-B", puente, s.ensayo || base], {
      cwd: s.home, env: entorno(s), timeout: 105000, stdio:["pipe","pipe","ignore"]
    });
    let texto = "";
    p.stdout.setEncoding("utf8").on("data", t => { texto += t; });
    p.stdin.on("error", () => {});
    p.once("error", rechazar);
    p.once("close", () => {
      try { resolver(JSON.parse(texto)); } catch { rechazar(Error()); }
    });
    p.stdin.end(JSON.stringify(peticion));
  });
}

async function atender(s, p) {
  const { accion, reto } = p;
  if (ensayos && !["ejecutar","estado","enviar","sincronizar"].includes(accion))
    return {error:"Esta vista solo permite practicar en un repositorio local."};
  if (accion === "salir") { cerrar(s); return {}; }
  if (accion === "autorizar") {
    const nombre = String(p.nombre).trim().replace(/^https:\/\/github\.com\//i,"").replace(/\/$/,"").replace(/\.git$/i,"");
    if (!/^[A-Za-z0-9-]{1,39}\/[A-Za-z0-9_.-]{1,100}$/.test(nombre) || /^origamicomunity\/|\/\.{1,2}$/i.test(nombre))
      return {error:"Usa el enlace de tu propio repositorio de GitHub, sin parámetros ni credenciales."};
    autorizar(s, nombre);
  }
  if (accion === "demo") {
    cerrar(s);
    s.home = mkdtempSync(join(tmpdir(), "origami-demo-"));
    s.destino = "demo";
  }
  if (s.error) return {error:s.error};
  if (s.login) return {esperando:true, codigoGit:s.codigo, destino:s.destino, enlace:"https://github.com/login/device"};
  if (!s.home || (!s.credencial && s.destino !== "demo")) return {};
  if (!s.proyecto && !["estado","demo"].includes(accion)) return {error:"Primero conecta tu repositorio."};
  if (s.proyecto && !["estado","ejecutar","enviar","sincronizar"].includes(accion)) return {error:"Acción desconocida."};
  if (accion !== "estado" && s.proyecto && s.proyecto !== p.proyecto) return {error:"Cambió el proyecto. Actualiza esta página."};
  const resultado = await python(s, {accion:s.proyecto ? accion : "conectar", reto, proyecto:s.proyecto,
    nombre:s.destino, codigo:p.codigo, ultimo:p.ultimo});
  if (resultado.error && !s.proyecto && !ensayos) cerrar(s);
  if (resultado.proyecto) s.proyecto = resultado.proyecto;
  if (resultado.repo?.modo === "GitHub") resultado.repo.url = "https://github.com/" + resultado.repo.nombre;
  return resultado;
}

let cola = Promise.resolve();
async function api(req,res) {
  function json(datos, status=200) {
    res.writeHead(status, {"Content-Type":"application/json", "Cache-Control":"no-store", "X-Content-Type-Options":"nosniff"});
    res.end(JSON.stringify(datos));
  }
  if (req.headers.host !== host || req.headers.origin !== "http://" + host || req.method !== "POST"
      || req.headers["x-origami-aula"] !== "1" || req.headers["content-type"] !== "application/json")
    return json({error:"Solicitud fuera del aula."},403);
  try {
    let cuerpo = "";
    req.setEncoding("utf8");
    for await (const t of req) {
      cuerpo += t;
      if (cuerpo.length > 40000) return json({error:"Acorta el código antes de probarlo."},413);
    }
    const p = JSON.parse(cuerpo);
    let s;
    if (ensayos) {
      const u = Number(p.desde);
      if (![0,1,2,3,4,5,6].includes(u)) return json({error:"Elige una unidad de prueba entre 00 y 06."},400);
      const carpeta = join(base, String(u));
      if (!existsSync(join(carpeta, "practica.git"))) return json({error:"Falta la base de la prueba."},400);
      if (!ensayos.has(u)) ensayos.set(u, {home:carpeta, ensayo:carpeta, destino:"demo"});
      s = ensayos.get(u);
    } else {
      let id = req.headers.cookie?.match(/(?:^|; )aula=([a-f0-9]{48})(?:;|$)/)?.[1];
      if (!sesiones.has(id)) {
        id = randomBytes(24).toString("hex");
        res.setHeader("Set-Cookie", "aula=" + id + "; Path=/api/aula; HttpOnly; SameSite=Strict");
        sesiones.set(id, {});
      }
      s = sesiones.get(id);
      s.uso = Date.now();
    }
    const tarea = cola.then(async () => {
      s.ocupada = true;
      try { return await atender(s,p); } finally { s.ocupada = false; }
    });
    cola = tarea.catch(() => {});
    json(await tarea);
  } catch { json({error:"No se pudo completar la operación. Revisa el aula y vuelve a intentarlo."},400); }
}
crearServidor({dir:dist,aula:api}).on("error",error=>{
  if (error.code !== "EADDRINUSE") throw error;
  console.error("El puerto "+puerto+" está en uso. Cierra el aula anterior o configura AULA_PUERTO.");
  process.exitCode=1;
}).listen(puerto,"127.0.0.1",()=>console.log("Aula · http://"+host+"/#/foundations/00/paso/0"));
