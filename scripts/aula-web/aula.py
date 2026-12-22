"""Función de Vercel para Python Foundations I. Ningún checkout ni intérprete del sistema."""
import ast
import base64
import hashlib
import hmac
import json
import os
import re
import secrets
import sys
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qs, quote, urlencode, urlsplit
from pathlib import Path
from urllib.request import HTTPRedirectHandler, Request, build_opener

from cryptography.fernet import Fernet, InvalidToken
from curso.ejecucion_web import ejecutar, ErrorAlumno
from curso.piloto import primer_programa, INICIO
from curso.evaluacion_web import LABS, archivo_de, etapa, practicar, simular
from curso.entrada import casos
import curso

PASOS = {p["clave"]: p for p in json.loads(
    Path(curso.__file__).with_name("pasos.json").read_text(encoding="utf8"))}
CLAVES = tuple(PASOS)
OCUPADO = ("Este repositorio tiene cambios que no pertenecen a las entregas del curso. "
           "Usa el proyecto original o un repositorio vacío. No se modificó ningún archivo.")

PASO = "0.1"
TITULO = "Foundations I · 00.1 · Tu primer mensaje"
INICIAL = f'print("{INICIO}")\n'
RUTA = "/#/foundations/00/paso/0"
PRINCIPAL = "https://origami-agent-playground.vercel.app"
COOKIE = "__Host-origami"
API = "https://api.github.com"
TIEMPO = 3600


class Aviso(Exception):
    pass


class GitHubError(Exception):
    def __init__(self, status):
        self.status = status


class SinRedireccion(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def github(token, path, body=None, method=None):
    oauth = path == "/login/oauth/access_token"
    url = ("https://github.com" if oauth else API) + path
    headers = {"Accept": "application/json" if oauth else "application/vnd.github+json",
               "User-Agent": "Origami-Learning", "Content-Type": "application/json"}
    if token:
        headers["Authorization"] = "Bearer " + token
    data = None if body is None else json.dumps(body).encode()
    req = Request(url, data=data, headers=headers,
                  method=method or ("POST" if oauth else "GET" if data is None else "PUT"))
    try:
        with build_opener(SinRedireccion).open(req, timeout=7) as response:
            return json.load(response)
    except HTTPError as e:
        raise GitHubError(e.code) from None
    except (URLError, TimeoutError, OSError, ValueError):
        raise GitHubError(503) from None


def evaluar(codigo):
    # El primer reto necesita una sola instrucción. Solo se ejecuta si el AST confirma que es
    # print("literal"): esta ruta también depende del sandbox de ejecutar().
    if not isinstance(codigo, str) or len(codigo) > 2048 or "\0" in codigo:
        raise Aviso("Usa una instrucción breve con print().")
    try:
        codigo.encode()
        tree = ast.parse(codigo)
        if not (len(tree.body) == 1 and isinstance(tree.body[0], ast.Expr)
                and isinstance(call := tree.body[0].value, ast.Call)
                and isinstance(call.func, ast.Name) and call.func.id == "print"
                and len(call.args) == 1 and not call.keywords
                and isinstance(call.args[0], ast.Constant) and isinstance(call.args[0].value, str)):
            raise Aviso('En este ejercicio usa una sola línea como print("Hola").')
        salida = ejecutar(codigo)
        salida.encode()
    except (SyntaxError, RecursionError, ValueError, OverflowError, ErrorAlumno):
        raise Aviso("Comprueba las comillas y los paréntesis de print().") from None
    fallos = [msg for ok, msg in primer_programa(PASO, salida.removesuffix("\n"), {}) if not ok]
    return salida, fallos


def slug_instalacion(token, cfg):
    # El nombre público puede cambiar sin rotar las credenciales ni la clave de progreso.
    # Antes y después del cambio, solo se ofrece la app que conserva el ID de Origami.
    nuevo = os.environ.get("AULA_GITHUB_SLUG") or cfg["slug"]
    for slug in dict.fromkeys((nuevo, cfg["slug"])):
        if not re.fullmatch(r"[a-z0-9-]+", slug):
            continue
        try:
            app = github(token, "/apps/" + slug)
        except GitHubError as exc:
            if exc.status == 404:
                continue
            raise
        if app["id"] == cfg["id"] and app["slug"] == slug:
            return slug
    raise Aviso("No pudimos verificar la aplicación de Origami en GitHub. Actualiza la lista para volver a intentarlo.")


def opciones(s, cfg):
    token = s["token"]
    installs = github(token, "/user/installations?per_page=100")["installations"]
    actual = next((i for i in installs if i["app_id"] == cfg["id"]
                   and i["account"]["id"] == s["uid"] and not i.get("suspended_at")), None)
    d = {"usuario": s["usuario"], "repos": []}
    if not actual:
        slug = slug_instalacion(token, cfg)
        d["instalar"] = f"https://github.com/apps/{slug}/installations/new"
        if cfg.get("principal"):
            d["instalar"] += "?state=principal"
        return d
    iid = int(actual["id"])
    d["instalar"] = "https://github.com/settings/installations/" + str(iid)
    if actual["repository_selection"] != "selected":
        d["aviso"] = "Cambia el acceso en GitHub a «Only select repositories» y elige el de la práctica."
        return d
    if actual["permissions"].get("contents") != "write":
        d["aviso"] = "Para enviar tu práctica, acepta el permiso de escritura de contenido en GitHub."
        return d
    repos = github(token, f"/user/installations/{iid}/repositories?per_page=100")
    d["repos"] = [{"id": r["id"], "nombre": r["full_name"], "privado": r["private"]}
                  for r in repos["repositories"] if r["owner"]["id"] == s["uid"]
                  and not r.get("archived") and not r.get("fork") and not r.get("disabled")]
    return d


def destino(s, cfg, rid):
    allowed = opciones(s, cfg)
    if type(rid) is not int or rid not in [r["id"] for r in allowed["repos"]]:
        raise Aviso("Elige un repositorio propio y habilítalo para Origami en GitHub.")
    repo = github(s["token"], f"/repositories/{rid}")
    if (repo["id"] != rid or repo["owner"]["id"] != s["uid"] or repo["owner"]["type"] != "User"
            or repo["archived"] or repo["fork"] or not repo.get("permissions", {}).get("push")
            or not re.fullmatch(r"[\w-]+/[\w.-]+", repo["full_name"])):
        raise Aviso("Usa un repositorio personal con permiso de escritura.")
    return {"id": rid, "nombre": repo["full_name"], "rama": repo["default_branch"],
            "privado": repo["private"]}


def mensaje(s, cfg, repo, clave, padre, arbol):
    """Vincula la aprobación al alumno, su repo y el contenido exacto del commit."""
    paso = PASOS[clave]
    titulo = f'Foundations I · {paso["unidad"]:02}.{paso["paso"]} · {paso["titulo"]}'
    if not padre:
        return TITULO  # El primer commit también admite entregas del piloto original.
    key = hmac.digest(base64.urlsafe_b64decode(cfg["key"]), b"origami/progreso/v1", "sha256")
    datos = json.dumps([s["uid"], repo["id"], clave, padre, arbol]).encode()
    firma = hmac.new(key, datos, "sha256").hexdigest()
    return f"{titulo}\n\nOrigami-Entrega: {clave} {firma}"


def contenido(s, repo, clave, sha):
    path = archivo_de(clave)
    f = github(s["token"], f'/repos/{repo["nombre"]}/contents/{path}?ref={sha}')
    if f["type"] != "file" or f["size"] > 32768 or f.get("encoding") != "base64":
        raise Aviso(OCUPADO)
    return base64.b64decode(f["content"]).decode("utf8")


def lectura(s, cfg, repo):
    """El historial de la rama es la fuente de progreso incluso en otra sesión."""
    ruta = "/repos/" + repo["nombre"]
    try:
        commits = github(s["token"], ruta + "/commits?per_page=32")
    except GitHubError as e:
        if e.status != 409:
            raise
        if github(s["token"], ruta + "/branches?per_page=1"):
            raise Aviso(OCUPADO)
        return []
    if len(commits) > len(PASOS):
        raise Aviso(OCUPADO)
    historial = []
    padre = ""
    for clave, c in zip(PASOS, reversed(commits)):
        if [p["sha"] for p in c["parents"]] != ([padre] if padre else []):
            raise Aviso(OCUPADO)
        info = c["commit"]
        arbol = info["tree"]["sha"]
        esperado = mensaje(s, cfg, repo, clave, padre, arbol)
        if not hmac.compare_digest(info["message"].encode(), esperado.encode()):
            raise Aviso(OCUPADO)
        historial.append({"reto": clave, "titulo": PASOS[clave]["titulo"],
                          "commit": c["sha"], "arbol": arbol})
        padre = c["sha"]
    if len(historial) == 1:
        # Antes de acreditar el primer ejercicio sin firma, validar árbol y código.
        arbol = github(s["token"], ruta + "/git/trees/" + historial[0]["arbol"])
        if (arbol.get("truncated") or len(arbol["tree"]) != 1
                or arbol["tree"][0]["path"] != "main.py" or arbol["tree"][0]["mode"] != "100644"):
            raise Aviso(OCUPADO)
        _, fallos = evaluar(contenido(s, repo, PASO, padre))
        if fallos:
            raise Aviso(OCUPADO)
    return historial


def siguiente(historial):
    return CLAVES[len(historial)] if len(historial) < len(CLAVES) else None


def publicar(s, cfg, repo, historial, clave, codigo):
    token = s["token"]
    ruta = "/repos/" + repo["nombre"]
    path = archivo_de(clave)
    padre = historial[-1]["commit"] if historial else ""
    try:
        if not padre:
            # El primer archivo crea la rama por defecto. Sin sha no reemplaza un archivo.
            r = github(token, ruta + "/contents/main.py",
                       {"message": TITULO, "content": base64.b64encode(codigo.encode()).decode()})
            sha = r["commit"]["sha"]
            arbol = r["commit"]["tree"]["sha"]
        else:
            # Un ejercicio de verificación puede aprobar exactamente el mismo main.py.
            # Su commit conserva el árbol, incluidos todos los laboratorios anteriores.
            arbol = github(token, ruta + "/git/trees", {
                "base_tree": historial[-1]["arbol"],
                "tree": [{"path": path, "mode": "100644", "type": "blob", "content": codigo}]
            }, method="POST")["sha"]
            r = github(token, ruta + "/git/commits", {
                "message": mensaje(s, cfg, repo, clave, padre, arbol),
                "tree": arbol, "parents": [padre]
            }, method="POST")
            sha = r["sha"]
            ref = ruta + "/git/refs/heads/" + quote(repo["rama"], safe="/")
            guardado = github(token, ref, {"sha": sha, "force": False}, method="PATCH")
            if guardado["object"]["sha"] != sha:
                raise GitHubError(409)
        return historial + [{"reto": clave, "titulo": PASOS[clave]["titulo"],
                             "commit": sha, "arbol": arbol}]
    except GitHubError as e:
        if e.status not in (409, 422, 503):
            raise
        # GitHub pudo haber movido la rama antes de que se cortara la respuesta.
        nuevo = lectura(s, cfg, repo)
        if (len(nuevo) > len(historial) and nuevo[:len(historial)] == historial
                and contenido(s, repo, clave, nuevo[len(historial)]["commit"]) == codigo):
            return nuevo
        raise Aviso("GitHub no confirmó esta entrega. Recarga el ejercicio antes de volver a enviarlo.")


def versiones(s, repo, historial, clave):
    datos = {h["reto"]: {"ok": True} for h in historial}
    if clave == "2.1" and "1" in datos:
        sha = next(h["commit"] for h in historial if h["reto"] == "1")
        base = contenido(s, repo, "1", sha)
        datos["1"]["version"] = {"salida": ejecutar(base).removesuffix("\n"), "origen": "propia"}
    return datos


def presentar(s, repo, historial, clave=None, codigo=None, datos=None):
    siguiente_reto = siguiente(historial)
    ultimo = historial[-1]["commit"] if historial else ""
    estado = {"proyecto": "pf-" + str(repo["id"]), "siguiente": siguiente_reto,
              "versiones": {}, "repo": {**repo, "historial": historial,
                  "ultimo": ultimo, "modo": "GitHub", "pendiente": [],
                  "url": "https://github.com/" + repo["nombre"]}}
    if not clave:
        return estado
    hecho = next((h for h in historial if h["reto"] == clave), None)
    if not hecho and clave != siguiente_reto:
        return estado
    if codigo is None:
        if hecho:
            codigo = contenido(s, repo, clave, hecho["commit"])
        elif clave in LABS:
            codigo = PASOS[clave]["inicio"]
        elif historial:
            # Un laboratorio crea su propio archivo y nunca sustituye al proyecto.
            codigo = contenido(s, repo, clave, ultimo)
        else:
            codigo = INICIAL
    estado.update(archivo=archivo_de(clave), codigo=codigo,
                  versiones=datos or versiones(s, repo, historial, clave))
    if hecho:
        salidas = simular(codigo, clave)
        estado["ultimaSalida"] = salidas[0]
        if clave.startswith("6"):
            respuestas = [str(x) for x in casos(etapa(clave))[0]]
            estado["ultimaSalida"] = ejecutar(codigo, respuestas, eco=True)
        if clave == "6":
            estado["informes"] = [t.rstrip().split("\n")[-1] for t in salidas]
    return estado


def actividad(d, s, cfg, repo):
    op = d["accion"]
    clave = d.get("reto")
    if clave is not None and (not isinstance(clave, str) or clave not in PASOS):
        raise Aviso("Elige uno de los ejercicios de Foundations I.")
    if op == "estado":
        return presentar(s, repo, lectura(s, cfg, repo), clave)
    if (op not in ("ejecutar", "enviar") or not clave
            or d.get("proyecto") != "pf-" + str(repo["id"])):
        raise Aviso("Abre tu proyecto desde el paso 0.")
    codigo = d.get("codigo")
    if op == "ejecutar":
        # La ejecución libre no escribe archivos ni acredita pasos.
        return practicar(op, clave, codigo, {})
    if not isinstance(codigo, str) or len(codigo) > 8192:
        raise Aviso("El editor admite hasta 8192 caracteres.")
    if destino(s, cfg, repo["id"]) != repo:
        raise Aviso("El destino cambió en GitHub. Vuelve a conectar el repositorio.")
    historial = lectura(s, cfg, repo)
    ultimo = historial[-1]["commit"] if historial else ""
    codigo = codigo if codigo.endswith("\n") else codigo + "\n"
    if clave != siguiente(historial) or d.get("ultimo", "") != ultimo:
        hecho = next((h for h in historial if h["reto"] == clave), None)
        if hecho and contenido(s, repo, clave, hecho["commit"]) == codigo:
            return presentar(s, repo, historial, clave, codigo)
        raise Aviso("Tu progreso cambió o falta un ejercicio anterior. Recarga la página para continuar.")
    datos = versiones(s, repo, historial, clave)
    referencia = None
    if clave in ("3", "4", "5", "6"):
        previo = next(h for h in historial if h["reto"] == clave + ".3")
        referencia = contenido(s, repo, previo["reto"], previo["commit"]).encode()
    if clave == PASO:
        try:
            salida, fallos = evaluar(codigo)
        except Aviso as error:
            return {"fallos": [str(error)], "salida": ""}
        resultado = {"salida": salida}
        if fallos:
            return {**resultado, "fallos": fallos}
    else:
        resultado = practicar(op, clave, codigo, datos, referencia)
        if resultado.get("fallos"):
            return resultado
    historial = publicar(s, cfg, repo, historial, clave, codigo)
    return {**presentar(s, repo, historial, clave, codigo, datos), **resultado}


def accion(d, s, cfg):
    op = d.get("accion")
    if op == "salir":
        return {}, {}
    if op == "autorizar":
        state, verifier = secrets.token_urlsafe(32), secrets.token_urlsafe(48)
        if cfg.get("principal"):
            state = "web." + state
        challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).decode().rstrip("=")
        params = {"client_id": cfg["client_id"], "redirect_uri": cfg["origin"] + "/api/aula",
                  "state": state, "code_challenge": challenge, "code_challenge_method": "S256"}
        return {"ir": "https://github.com/login/oauth/authorize?" + urlencode(params)}, {
            "state": state, "verifier": verifier}
    if "token" not in s:
        return {}, None
    if op == "elegir" or (op == "estado" and not s.get("repo")):
        return opciones(s, cfg), {**s, "repo": None} if op == "elegir" else None
    if op == "conectar":
        repo = destino(s, cfg, d.get("id"))
        return presentar(s, repo, lectura(s, cfg, repo)), {**s, "repo": repo}
    repo = s.get("repo")
    if not repo:
        raise Aviso("Conecta tu repositorio en el paso 0.")
    return actividad(d, s, cfg, repo), None


def autenticar(cfg, s, q):
    state = q.get("state", [""])[0]
    code = q.get("code", [""])[0]
    if (not s.get("verifier") or not code or not state.isascii()
            or not hmac.compare_digest(s["state"], state)):
        raise Aviso("La autorización venció o se canceló. Vuelve a conectar GitHub.")
    token = github(None, "/login/oauth/access_token", {
        "client_id": cfg["client_id"], "client_secret": cfg["client_secret"],
        "code": code, "redirect_uri": cfg["origin"] + "/api/aula", "code_verifier": s["verifier"]
    }).get("access_token")
    if not token:
        raise Aviso("GitHub no confirmó la autorización. Inténtalo de nuevo.")
    user = github(token, "/user")
    return {"token": token, "uid": user["id"], "usuario": user["login"]}


class handler(BaseHTTPRequestHandler):
    principal = False

    def log_message(self, *args):
        pass  # Nunca registrar parámetros de la autorización.

    def registrar(self, data, exc):
        # Solo la acción y el tipo de error. Nunca tokens, cookies ni el código del alumno.
        accion = data.get("accion")
        if not (isinstance(accion, str) and re.fullmatch(r"[a-z]{1,16}", accion)):
            accion = "?"
        print(f"aula: {accion} · {type(exc).__name__}", file=sys.stderr, flush=True)

    def sesion(self, ttl=TIEMPO):
        cookies = SimpleCookie(self.headers.get("Cookie", ""))
        try:
            datos = json.loads(self.cipher.decrypt(cookies[COOKIE].value.encode(), ttl=ttl))
            if datos.pop("principal", False) != self.principal or "retorno" in datos:
                return {}
            return datos
        except (InvalidToken, KeyError, ValueError):
            return {}

    def responder(self, data, status=200, sesion=None, redir=None):
        body = json.dumps(data, ensure_ascii=True).encode()
        self.send_response(303 if redir else status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "private, no-store")
        self.send_header("Referrer-Policy", "no-referrer")
        if sesion is not None:
            if sesion and self.principal:
                sesion = {**sesion, "principal": True}
            value = self.cipher.encrypt(json.dumps(sesion).encode()).decode() if sesion else ""
            duracion = (600 if "state" in sesion else TIEMPO) if sesion else 0
            self.send_header("Set-Cookie",
                f"{COOKIE}={value}; Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age={duracion}")
        if redir:
            self.send_header("Location", redir)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def configurar(self):
        cfg = json.loads(os.environ.get("AULA_GITHUB", "{}"))
        if not cfg or "https://" + self.headers.get("Host", "") != cfg["origin"]:
            self.responder({"error": "Abre el aula desde la página oficial de Origami."}, 503)
            return
        self.cipher = Fernet(cfg["key"].encode())
        return cfg

    def do_GET(self):
        cfg = self.configurar()
        if not cfg:
            return
        q = parse_qs(urlsplit(self.path).query)
        state = q.get("state", [""])[0]
        # El retorno de instalación solo refresca la lista. Nunca autoriza un id de la URL.
        if "instalada" in q:
            principal = state == "principal" or not self.sesion().get("token")
            return self.responder({}, redir=(PRINCIPAL if principal else "") + RUTA)
        # La GitHub App tiene un único callback. El navegador entrega el retorno
        # cifrado al dominio que inició la autorización, donde está la cookie PKCE.
        if state.startswith("web."):
            code = q.get("code", [""])[0]
            if "error" in q or not re.fullmatch(r"web\.[A-Za-z0-9_-]{43}", state) or not 0 < len(code) <= 256:
                return self.responder({}, redir=PRINCIPAL + "/?conexion=cancelada" + RUTA[1:])
            retorno = self.cipher.encrypt(json.dumps({"retorno": True, "code": code, "state": state}).encode())
            return self.responder({}, redir=PRINCIPAL + "/api/aula?" + urlencode({"retorno": retorno}))
        if not ("code" in q or "error" in q):
            return self.responder({"error": "Usa el paso 0 para conectar."}, 400)
        try:
            sesion = autenticar(cfg, self.sesion(600), q)
        except (Aviso, GitHubError, KeyError):
            return self.responder({}, redir="/?conexion=cancelada" + RUTA[1:])
        self.responder({}, sesion=sesion, redir=RUTA)

    def do_POST(self):
        cfg = self.configurar()
        if not cfg:
            return
        self.principal = self.headers.get("Origin") == PRINCIPAL
        if ((not self.principal and self.headers.get("Origin") != cfg["origin"]) or
                self.headers.get("X-Origami-Aula") != "1" or
                self.headers.get_content_type() != "application/json"):
            return self.responder({"error": "Abre el aula desde Origami."}, 403)
        length = self.headers.get("Content-Length", "")
        if not re.fullmatch("[0-9]{1,5}", length) or not 0 < int(length) <= 49152:
            return self.responder({"error": "El ejercicio es demasiado largo."}, 413)
        try:
            data = json.loads(self.rfile.read(int(length)))
            if not isinstance(data, dict):
                raise ValueError()
        except (ValueError, RecursionError):
            return self.responder({"error": "Solicitud inválida."}, 400)
        try:
            if self.principal:
                cfg["principal"] = True
                if data.get("accion") == "retorno":
                    return self.completar_retorno(cfg, data.get("retorno"))
            response, nueva = accion(data, self.sesion(), cfg)
            self.responder(response, sesion=nueva)
        except Aviso as exc:
            self.responder({"error": str(exc)}, 400)
        except GitHubError as exc:
            if exc.status == 401:
                return self.responder({"error": "La sesión venció. Vuelve a conectar GitHub."}, 401, {})
            mensaje = ("Revisa los permisos de Origami en el repositorio y vuelve a conectarlo."
                       if exc.status in (403, 404) else
                       "No pudimos confirmar el estado en GitHub. Vuelve a intentarlo.")
            self.responder({"error": mensaje}, 502)
        except (KeyError, TypeError, ValueError, RecursionError, OverflowError) as exc:
            self.registrar(data, exc)
            self.responder({"error": "No pudimos verificar el repositorio. Revisa tu conexión."}, 502)
        except Exception as exc:
            # Un error de programación no debe cortar la respuesta sin JSON.
            self.registrar(data, exc)
            self.responder({"error": "El aula tuvo un error inesperado. Recarga el ejercicio para comprobar el progreso."}, 500)

    def completar_retorno(self, cfg, ticket):
        try:
            if not isinstance(ticket, str) or len(ticket) > 2048:
                raise InvalidToken
            datos = json.loads(self.cipher.decrypt(ticket.encode(), ttl=90))
            if datos.get("retorno") is not True:
                raise InvalidToken
            q = {"state": [datos["state"]], "code": [datos["code"]]}
            sesion = autenticar(cfg, self.sesion(600), q)
        except (InvalidToken, Aviso, GitHubError, KeyError, ValueError):
            return self.responder({"error": "Vuelve a conectar GitHub."}, 400)
        return self.responder({"conectado": True}, sesion=sesion)
