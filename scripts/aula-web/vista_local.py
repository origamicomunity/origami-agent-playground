"""Previsualiza cualquier paso sin OAuth, Git ni credenciales. Solo escucha en loopback."""
import json
import os
import re
import sys
import subprocess
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Lock

paquete = Path(sys.argv[1]).resolve()
sys.path.insert(0, str(paquete))
from api import aula

puerto = int(sys.argv[2]) if len(sys.argv) > 2 else 5550
origen = f"http://127.0.0.1:{puerto}"
casos = json.loads(subprocess.check_output(["node", str(Path(__file__).with_name("ejemplos.mjs"))]))
bases = {p["clave"]: p["codigo"].rstrip("\n") + "\n" for p in casos}
assert tuple(bases) == aula.CLAVES
aprobados = {}
bloqueo = Lock()


def version(clave):
    return aprobados.get(clave, bases[clave])


def ejercicio(datos):
    op, clave = datos["accion"], datos.get("reto")
    if clave is not None and clave not in bases:
        raise ValueError("Elige un ejercicio del recorrido.")
    if op == "ejecutar":
        return aula.practicar(op, clave, datos["codigo"], {})
    if op not in ("estado", "enviar"):
        raise ValueError("Acción de prueba desconocida.")

    salida = {}
    versiones = {}
    if clave:
        previos = aula.CLAVES[:aula.CLAVES.index(clave)]
        versiones = {k: {"ok": True} for k in previos}
        if clave == "2.1":
            versiones["1"]["version"] = {"salida": aula.ejecutar(version("1")).removesuffix("\n"),
                                         "origen": "propia"}
        if op == "enviar" and clave not in aprobados:
            codigo = datos["codigo"]
            if not isinstance(codigo, str) or len(codigo) > 8192:
                raise ValueError("El editor admite hasta 8192 caracteres.")
            codigo = codigo if codigo.endswith("\n") else codigo + "\n"
            if clave == aula.PASO:
                try:
                    texto, errores = aula.evaluar(codigo)
                except aula.Aviso as error:
                    return {"fallos": [str(error)], "salida": ""}
                if errores:
                    return {"fallos": errores, "salida": texto}
                salida = {"salida": texto}
            else:
                referencia = version(clave + ".3").encode() if clave in ("3","4","5","6") else None
                salida = aula.practicar(op, clave, codigo, versiones, referencia)
                if salida.get("fallos"):
                    return salida
            aprobados[clave] = codigo
        anterior = next((version(k) for k in reversed(previos) if k not in aula.LABS), aula.INICIAL)
        codigo = aprobados.get(clave, aula.PASOS[clave].get("inicio", anterior))

    historial = [{"reto": k, "titulo": aula.PASOS[k]["titulo"], "commit": f"local-{i:02d}"}
                 for i,k in enumerate(bases, 1) if k in aprobados]
    estado = aula.presentar({}, {"id": "vista", "nombre": "prueba/local", "rama": "local"},
                            historial, clave if clave in aprobados else None,
                            aprobados.get(clave), versiones or {"local": {}})
    estado["repo"]["modo"] = "local"
    estado["siguiente"] = next((k for k in bases if k not in aprobados), None)
    if clave:
        estado.update(archivo=aula.archivo_de(clave), codigo=codigo, versiones=versiones)
    return {**estado, **salida}


class Vista(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self):
        # El reproductor pide un rango de bytes cuando se elige un capítulo.
        rango = re.fullmatch(r"bytes=(\d{1,16})-(\d{0,16})", self.headers.get("Range", ""))
        if self.path != "/media/presentacion.mp4" or not rango:
            return super().do_GET()
        video = Path("media/presentacion.mp4")
        largo = video.stat().st_size
        inicio = int(rango[1])
        fin = min(int(rango[2] or largo - 1), largo - 1)
        if inicio > fin:
            return self.send_error(416)
        self.send_response(206)
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Type", "video/mp4")
        self.send_header("Content-Length", str(fin - inicio + 1))
        self.send_header("Content-Range", f"bytes {inicio}-{fin}/{largo}")
        self.end_headers()
        with video.open("rb") as entrada:
            entrada.seek(inicio)
            self.wfile.write(entrada.read(fin - inicio + 1))

    def do_POST(self):
        if (self.path != "/api/aula" or self.headers.get("Origin") != origen
                or self.headers.get("X-Origami-Aula") != "1"):
            return self.send_error(403)
        largo = int(self.headers.get("Content-Length", 0))
        if not 0 < largo <= 65536:
            return self.send_error(413)
        try:
            datos = json.loads(self.rfile.read(largo))
            with bloqueo:
                respuesta = ejercicio(datos)
        except (KeyError, ValueError, TypeError, aula.Aviso) as error:
            respuesta = {"error": str(error)}
        contenido = json.dumps(respuesta).encode()
        self.send_response(200)
        self.send_header("Content-Length", str(len(contenido)))
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(contenido)

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    os.chdir(paquete / "public")
    print(origen + "/#/foundations/00/paso/0", flush=True)
    with ThreadingHTTPServer(("127.0.0.1", puerto), Vista) as servidor:
        try:
            servidor.serve_forever()
        except KeyboardInterrupt:
            pass
