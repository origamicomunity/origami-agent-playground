"""Pruebas de los 31 ejercicios contra la función ya empaquetada. No usan una cuenta de GitHub."""
import base64
import unittest
import os
import sys
import json
import threading
import subprocess
from pathlib import Path
from http.client import HTTPConnection
from http.server import HTTPServer
from unittest.mock import patch
from urllib.parse import parse_qs, urlsplit
from cryptography.fernet import Fernet

sys.path.insert(0, str(Path(sys.argv.pop(1)).resolve()))
from api import aula
from curso import evaluacion_web

BASE = "https://aula.test"
ORIGEN = {"client_id": "id", "client_secret": "test-only", "id": 42, "slug": "aula",
          "key": Fernet.generate_key().decode(), "origin": BASE}
CODIGO = 'print("Python Command Center - Luz")'
REPO = {"id": 17, "owner": {"id": 8, "type": "User"}, "private": True,
        "archived": False, "fork": False, "full_name": "luz/terminal",
        "permissions": {"push": True}, "default_branch": "main"}
AUTH = {"usuario":"luz", "uid":8, "token":"user-token"}
DATOS = {"accion":"enviar","proyecto":"pf-17","reto":"0.1","codigo":CODIGO}


class Piloto(unittest.TestCase):
    def setUp(self):
        self.entrega = None
        self.commits = []
        self.arboles = {}
        self.intentos = 0
        self.conflicto = False
        self.abierto = False
        self.denegado = False
        self.ocupado = False
        fake = patch.object(aula, "github", self.api)
        fake.start()
        self.addCleanup(fake.stop)

    def api(self, token, path, body=None, method=None):
        if path == "/login/oauth/access_token":
            self.assertEqual(body["client_secret"], "test-only")
            self.assertTrue(body["code_verifier"])
            return {"access_token": AUTH["token"]}
        self.assertEqual(token, AUTH["token"])
        if path == "/user":
            return {"id":8,"login":"luz"}
        if path.startswith("/user/installations?"):
            return {"installations":[{"id":13, "app_id":42,"account":{"id":8},
                "repository_selection":"all" if self.abierto else "selected",
                "permissions":{"contents":"write"}}]}
        if path.startswith("/user/installations/13/repositories?"):
            return {"repositories":[] if self.denegado else [REPO]}
        if path == "/repositories/17":
            return REPO
        self.assertTrue(path.startswith("/repos/luz/terminal/"),path)
        if "/commits?per_page=" in path:
            if self.ocupado:
                return [{"commit":{"message":"README","tree":{"sha":"0"*40}},"parents":[]}]
            if not self.commits:
                raise aula.GitHubError(409)
            return self.commits[::-1]
        if path.endswith("/branches?per_page=1"):
            return []
        if "/contents/" in path and "?ref=" in path:
            ruta,sha=path.split("/contents/")[1].split("?ref=")
            c=next(x for x in self.commits if x["sha"]==sha)
            data=self.arboles[c["commit"]["tree"]["sha"]][ruta].encode()
            return {"content":base64.b64encode(data).decode(),"type":"file","encoding":"base64","size":len(data)}
        if "/git/trees/" in path:
            return {"tree":[{"path":"main.py","mode":"100644"}]}
        if path.endswith("/contents/main.py"):
            self.assertFalse(self.commits)
            self.assertEqual(set(body),{"message","content"})
            self.assertEqual(body["message"],aula.TITULO)
            self.intentos+=1
            self.entrega=body["content"]
            self.arboles["1"*40]={"main.py":base64.b64decode(self.entrega).decode()}
            c={"sha":"a"*40, "commit":{"tree":{"sha":"1"*40},"message":aula.TITULO},"parents":[]}
            self.commits.append(c)
            if self.conflicto:
                raise aula.GitHubError(422)
            return {"commit":{"sha":c["sha"],"tree":c["commit"]["tree"]}}
        if path.endswith("/git/trees"):
            self.assertEqual(method,"POST")
            item,=body["tree"]
            archivo=item["path"]
            self.assertIn(archivo, [aula.archivo_de(k) for k in aula.CLAVES])
            arbol={**self.arboles[body["base_tree"]],archivo:item["content"]}
            sha=next((k for k,v in self.arboles.items() if arbol==v),f"{len(self.arboles)+1:040x}")
            self.arboles[sha]=arbol
            return {"sha":sha}
        if path.endswith("/git/commits"):
            self.assertEqual(method,"POST")
            self.assertEqual(body["parents"],[self.commits[-1]["sha"]])
            self.candidato={"sha":f"{len(self.commits)+1:040x}",
                "parents":[{"sha":body["parents"][0]}],
                "commit":{"message":body["message"],"tree":{"sha":body["tree"]}}}
            return self.candidato
        self.assertEqual(method,"PATCH")
        self.assertEqual(path,"/repos/luz/terminal/git/refs/heads/main")
        self.assertEqual(body,{"force":False,"sha":self.candidato["sha"]})
        self.commits.append(self.candidato)
        self.intentos+=1
        if self.conflicto:
            raise aula.GitHubError(503)
        return {"object":{"sha":body["sha"]}}

    def conectar(self):
        datos, session = aula.accion({"accion":"conectar","id":17}, AUTH, ORIGEN)
        self.assertEqual(datos["repo"]["nombre"],"luz/terminal")
        return session

    def test_prueba_correccion_envio_reintento(self):
        s = self.conectar()
        for codigo in ['print("Hola")','print("Python Command Center - ")',"print(", "import os", "print(100)"]:
            d,_=aula.accion({**DATOS,"codigo":codigo}, s, ORIGEN)
            self.assertTrue(d["fallos"])
        d,_=aula.accion({**DATOS,"accion":"ejecutar","codigo":{"texto":CODIGO}}, s, ORIGEN)
        self.assertEqual(d["salida"],"Python Command Center - Luz\n")
        self.assertEqual(self.intentos,0)
        for _ in range(2):
            d,_=aula.accion(DATOS,s,ORIGEN)
            self.assertEqual(len(d["repo"]["historial"]),1)
        self.assertEqual(base64.b64decode(self.entrega).decode(),CODIGO+"\n")
        self.assertEqual(self.intentos,1)
        self.assertEqual(aula.accion({"accion":"estado","reto":"0.1"},self.conectar(),ORIGEN)[0]["codigo"],CODIGO+"\n")

    def test_reintento_si_github_proceso_la_peticion(self):
        self.conflicto=True
        d,_=aula.accion(DATOS,self.conectar(),ORIGEN)
        self.assertEqual(d["repo"]["ultimo"], "a"*40)
        self.assertEqual(self.intentos,1)

    def test_destino_alterado_sesion_o_reto_incorrecto(self):
        s=self.conectar()
        for cambio in [{"proyecto":"pf-18"},{"reto":"0.2"},{"accion":"conectar","id":18}]:
            with self.assertRaises(aula.Aviso):
                aula.accion({**DATOS,**cambio},s,ORIGEN)
        for flag in ["denegado","abierto","ocupado"]:
            setattr(self,flag,True)
            with self.assertRaises(aula.Aviso):
                aula.accion(DATOS,s,ORIGEN)
            setattr(self,flag,False)
        self.assertEqual(aula.accion(DATOS,{},ORIGEN)[0],{})
        self.assertEqual(self.intentos,0)

    def test_recorrido_completo(self):
        ejemplos=json.loads(subprocess.check_output(["node",str(Path(__file__).with_name("ejemplos.mjs"))]))
        self.assertEqual(tuple(p["clave"] for p in ejemplos),aula.CLAVES)
        anterior=aula.INICIAL
        ultimo=""
        for i,p in enumerate(ejemplos):
            with self.subTest(paso=p["clave"]):
                # Una conexión distinta por paso para comprobar la recuperación sin almacenamiento local.
                s=self.conectar()
                clave=p["clave"]
                estado,_=aula.accion({"accion":"estado","reto":clave},s,ORIGEN)
                self.assertEqual(estado["siguiente"],clave)
                self.assertEqual(estado["codigo"],aula.PASOS[clave].get("inicio",anterior))
                self.assertEqual(estado["repo"]["ultimo"],ultimo)
                d={**DATOS,"reto":clave,"codigo":p["codigo"],"ultimo":ultimo}
                fallo,_=aula.accion({**d,"codigo":'print("incorrecto")'},s,ORIGEN)
                self.assertTrue(fallo["fallos"],p)
                self.assertEqual(i,len(self.commits))
                self.conflicto=i==7
                resultado,_=aula.accion(d,s,ORIGEN)
                self.assertNotIn("fallos",resultado,resultado.get("fallos"))
                self.assertEqual(len(resultado["repo"]["historial"]),i+1)
                ultimo=resultado["repo"]["ultimo"]
                if clave not in aula.LABS:
                    anterior=p["codigo"].rstrip("\n")+"\n"
                replica,_=aula.accion(d,s,ORIGEN)
                self.assertEqual(replica["repo"]["ultimo"],ultimo)
                self.assertEqual(len(self.commits),i+1)
        self.assertFalse(resultado["siguiente"])
        self.assertEqual(len(resultado["informes"]),3)
        self.assertEqual(len(self.arboles[self.commits[-1]["commit"]["tree"]["sha"]]),8)
        self.assertEqual(self.commits[-1]["commit"]["tree"],self.commits[-2]["commit"]["tree"])
        for p in ejemplos:
            d,_=aula.accion({"accion":"estado","reto":p["clave"]},s,ORIGEN)
            self.assertEqual(d["codigo"].strip(),p["codigo"].strip())
            self.assertTrue(d["ultimaSalida"])

    def test_aislamiento_y_cambios_concurrentes(self):
        s=self.conectar()
        uno,_=aula.accion(DATOS,s,ORIGEN)
        with self.assertRaises(aula.Aviso):
            aula.accion({**DATOS,"reto":"0","codigo":aula.INICIAL,"ultimo":"anterior"},s,ORIGEN)
        aula.accion({**DATOS,"reto":"0","codigo":aula.INICIAL,"ultimo":uno["repo"]["ultimo"]},s,ORIGEN)
        for sesion in [{**s,"uid":19},{**s,"repo":{**s["repo"],"id":81}}]:
            with self.assertRaises(aula.Aviso):
                aula.accion({"accion":"estado"},sesion,ORIGEN)
        self.commits[-1]["commit"]["tree"]["sha"]="b"*40
        with self.assertRaises(aula.Aviso):
            aula.accion({"accion":"estado"},s,ORIGEN)
        self.assertEqual(len(self.commits),2)

    def test_input_y_ejecucion_acotada(self):
        s=self.conectar()
        def run(texto,respuestas):
            return aula.accion({**DATOS,"accion":"ejecutar","reto":"6.1",
                "codigo":{"texto":texto,"respuestas":respuestas}},s,ORIGEN)[0]
        self.assertEqual(run('print(input("Nombre: "))',[])["pregunta"],"Nombre: ")
        self.assertIn("Luz",run('print(input("Nombre: "))',["Luz"])["salida"])
        self.assertTrue(run("import os",[])["fallos"])
        self.assertEqual(self.intentos,0)

    @patch.dict(os.environ, {"AULA_GITHUB": "secreto"})
    def test_ejecucion_en_subproceso_sin_secretos(self):
        with patch.object(evaluacion_web.subprocess, "run", wraps=subprocess.run) as run:
            self.assertEqual(aula.ejecutar('print("Hola")'), "Hola\n")
        self.assertNotIn("AULA_GITHUB", run.call_args.kwargs["env"])

    @patch.dict(os.environ, {"AULA_GITHUB_SLUG": "origami-learning"})
    def test_primera_instalacion_al_renombrar(self):
        sin_instalar = {"installations": []}
        antes = {"id": 42, "slug": "aula"}
        despues = {"id": 42, "slug": "origami-learning"}
        with patch.object(aula, "github", side_effect=[sin_instalar, aula.GitHubError(404), antes]):
            self.assertEqual(aula.opciones(AUTH, ORIGEN)["instalar"],
                             "https://github.com/apps/aula/installations/new")
        with patch.object(aula, "github", side_effect=[sin_instalar, despues]) as api:
            self.assertEqual(aula.opciones(AUTH, {**ORIGEN, "principal": True})["instalar"],
                             "https://github.com/apps/origami-learning/installations/new?state=principal")
            api.assert_called_with(AUTH["token"], "/apps/origami-learning")
        with patch.object(aula, "github", side_effect=[sin_instalar, aula.GitHubError(404), {**antes, "id": 99}]):
            with self.assertRaises(aula.Aviso):
                aula.opciones(AUTH, ORIGEN)

    def test_progreso_tras_renombrar(self):
        sesion = self.conectar()
        uno, _ = aula.accion(DATOS, sesion, ORIGEN)
        aula.accion({**DATOS, "reto": "0", "codigo": aula.INICIAL,
                     "ultimo": uno["repo"]["ultimo"]}, sesion, ORIGEN)
        with patch.dict(os.environ, {"AULA_GITHUB_SLUG": "origami-learning"}):
            self.assertEqual(aula.opciones(AUTH, ORIGEN)["instalar"],
                             "https://github.com/settings/installations/13")
            for s in (sesion, self.conectar()):
                estado, _ = aula.accion({"accion": "estado"}, s, ORIGEN)
                self.assertEqual(len(estado["repo"]["historial"]), 2)
            self.assertEqual(self.intentos, 2)

    def test_autorizacion(self):
        auth,s = aula.accion({"accion":"autorizar"},{},ORIGEN)
        params=parse_qs(urlsplit(auth["ir"]).query)
        self.assertNotIn("test-only",auth["ir"])
        self.assertEqual(params["code_challenge_method"],["S256"])
        with self.assertRaises(aula.Aviso):
            aula.autenticar(ORIGEN,s,{"code":["x"],"state":["otro"]})
        self.assertEqual(aula.autenticar(ORIGEN,s,{"code":["x"],"state":params["state"]}),AUTH)

    @patch.dict(os.environ,{"AULA_GITHUB":json.dumps(ORIGEN)})
    def test_sesion_de_la_plataforma(self):
        with HTTPServer(("127.0.0.1",0),aula.handler) as server:
            thread=threading.Thread(target=server.serve_forever,daemon=True)
            thread.start()
            try:
                def pedir(datos=None,cookie="",path="/api/aula",origen=aula.PRINCIPAL):
                    c=HTTPConnection(*server.server_address,timeout=5)
                    c.request("POST" if datos else "GET",path,json.dumps(datos) if datos else None,
                              {"Host":"aula.test","Origin":origen,"Content-Type":"application/json",
                               "Cookie":cookie.split(";")[0],"X-Origami-Aula":"1"})
                    r=c.getresponse()
                    respuesta=r.status,r.getheader("Set-Cookie"),r.getheader("Location"),json.loads(r.read())
                    c.close()
                    return respuesta
                _,inicio,_,datos=pedir({"accion":"autorizar"})
                state=parse_qs(urlsplit(datos["ir"]).query)["state"][0]
                self.assertTrue(state.startswith("web."))
                _,otra,_,_=pedir({"accion":"autorizar"})
                _,_,url,_=pedir(path="/api/aula?code=x&state="+state)
                self.assertTrue(url.startswith(aula.PRINCIPAL+"/api/aula?retorno="))
                self.assertNotIn("code=",url)
                ticket=parse_qs(urlsplit(url).query)["retorno"][0]
                vuelta={"accion":"retorno","retorno":ticket}
                self.assertEqual(pedir(vuelta,otra)[0],400)
                self.assertEqual(pedir(vuelta)[0],400)
                self.assertEqual(pedir({**vuelta,"retorno":"invalido"},inicio)[0],400)
                st,sesion,_,datos=pedir(vuelta,inicio)
                self.assertEqual((st,datos),(200,{"conectado":True}))
                self.assertNotIn(AUTH["token"],sesion)
                self.assertEqual(pedir(vuelta,sesion)[0],400)
                self.assertEqual(pedir({"accion":"estado"},sesion,origen=BASE)[3],{})
                self.assertEqual(pedir({"accion":"estado"},sesion)[3]["usuario"],"luz")
                self.assertEqual(pedir(path="/api/aula?instalada=1&state=principal")[2],aula.PRINCIPAL+aula.RUTA)
                _,repo,_,_=pedir({"accion":"conectar","id":17},sesion)
                self.assertEqual(pedir(DATOS,repo)[0],200)
                self.assertEqual(pedir({"accion":"estado"},repo)[3]["siguiente"],"0")
                self.assertIn("Max-Age=0",pedir({"accion":"salir"},repo)[1])
            finally:
                server.shutdown()
                thread.join()

    @patch.dict(os.environ,{"AULA_GITHUB":json.dumps(ORIGEN)})
    def test_http(self):
        with HTTPServer(("127.0.0.1",0),aula.handler) as server:
            thread=threading.Thread(target=server.serve_forever,daemon=True)
            thread.start()
            try:
                def req(body=None,path="/api/aula",cookie="",origin=BASE):
                    c=HTTPConnection(*server.server_address,timeout=3)
                    c.request("POST" if body else "GET",path,json.dumps(body) if body else None,
                        {"Host":"aula.test","Origin":origin,"Content-Type":"application/json",
                         "Cookie":cookie.split(";")[0],"X-Origami-Aula":"1"})
                    r=c.getresponse()
                    val=r.status,r.getheader("Set-Cookie"),json.loads(r.read())
                    c.close()
                    return val
                self.assertEqual(req(DATOS,origin="https://otro.test")[0],403)
                st,ck,d=req({"accion":"autorizar"})
                for flag in ["HttpOnly","Secure","SameSite=Lax"]:
                    self.assertIn(flag,ck)
                state=parse_qs(urlsplit(d["ir"]).query)["state"][0]
                st,ck,_=req(None,"/api/aula?code=x&state="+state,ck)
                self.assertEqual(st,303)
                self.assertNotIn(AUTH["token"],ck)
                self.assertEqual(req({"accion":"estado"},cookie=ck)[2]["usuario"],"luz")
                _,ck,d=req({"accion":"conectar","id":17},cookie=ck)
                self.assertNotIn(AUTH["token"],str(d))
                self.assertEqual(req(DATOS,cookie=ck)[0],200)
                self.assertIn("Max-Age=0",req({"accion":"salir"},cookie=ck)[1])
            finally:
                server.shutdown()
                thread.join()


if __name__=="__main__":
    unittest.main()
