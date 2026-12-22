"""Comprobador compartido por el servidor local y el aula de Vercel."""
import json
import os
import re
import secrets
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

from . import criterios, formato, piloto
from .ejecucion_web import ErrorAlumno, FaltaRespuesta
from .variables import evaluar_variables, firma_programa
from .tipos import evaluar_tipos, firma_perfil
from .operadores import evaluar_operadores, firma_calculo
from .entrada import casos, DATOS, evaluar_entrada
from .laboratorios import OBJETIVOS, evaluar_lab

FIRMAS = {"3": firma_programa, "4": firma_perfil, "5": firma_calculo}
LABS = {"lab-" + k: k for k in OBJETIVOS if re.fullmatch(r"0[1-6]\.[1-8]|extra(?:0[2-6])?", k)}


# Programa del subproceso: lee la carga por stdin, aplica límites y devuelve el resultado
# en una línea marcada con un token que el código del alumno no conoce.
_HIJO = """
import json, sys
datos = json.loads(sys.stdin.read())
sys.path[:0] = datos["ruta"]
from curso.ejecucion_web import ejecutar, ErrorAlumno, FaltaRespuesta
try:
    import resource
except ImportError:
    resource = None
if resource:
    for limite, valor in ((resource.RLIMIT_CPU, 8), (resource.RLIMIT_AS, 1 << 30),
                          (resource.RLIMIT_FSIZE, 1 << 20), (resource.RLIMIT_NOFILE, 64)):
        try:
            resource.setrlimit(limite, (valor, valor))
        except (ValueError, OSError):
            pass
try:
    r = {"salida": ejecutar(datos["codigo"], datos["respuestas"], eco=datos["eco"])}
except FaltaRespuesta as e:
    r = {"falta": [e.pregunta, e.salida]}
except ErrorAlumno as e:
    r = {"error": str(e)}
except (SyntaxError, RecursionError, ValueError, OverflowError) as e:
    r = {"excepcion": type(e).__name__}
sys.stdout.write("\\n" + datos["marca"] + json.dumps(r) + "\\n")
"""
_EXCEPCIONES = {"SyntaxError": SyntaxError, "RecursionError": RecursionError,
                "ValueError": ValueError, "OverflowError": OverflowError}


def ejecutar(codigo, respuestas=None, eco=False):
    """Corre el código del alumno en un subproceso sin variables de entorno (sin secretos),
    en un directorio temporal, con límites de CPU, memoria y archivos, y con plazo."""
    marca = secrets.token_hex(16)
    ruta = [str(Path(__file__).resolve().parent.parent)] + [str(Path(p).resolve()) for p in sys.path if p]
    carga = json.dumps({"codigo": codigo, "respuestas": respuestas, "eco": eco,
                        "marca": marca, "ruta": ruta})
    entorno = {k: os.environ[k] for k in ("SYSTEMROOT",) if k in os.environ}
    fallo = ErrorAlumno("No se pudo ejecutar tu programa. Revisa que no use demasiado tiempo ni memoria.")
    try:
        with TemporaryDirectory() as temporal:
            proceso = subprocess.run([sys.executable, "-I", "-c", _HIJO], input=carga, env=entorno,
                                     cwd=temporal, capture_output=True, text=True,
                                     encoding="utf8", errors="replace", timeout=15)
    except subprocess.TimeoutExpired:
        raise ErrorAlumno("Tu programa tardó demasiado. Revisa que no tenga un bucle infinito.") from None
    except OSError:
        raise fallo from None
    linea = next((x for x in reversed(proceso.stdout.splitlines()) if x.startswith(marca)), None)
    if proceso.returncode or linea is None:
        raise fallo
    resultado = json.loads(linea[len(marca):])
    if "salida" in resultado:
        return resultado["salida"]
    if "falta" in resultado:
        exc = FaltaRespuesta.__new__(FaltaRespuesta)
        Exception.__init__(exc, resultado["falta"][0])
        exc.pregunta, exc.salida = resultado["falta"]
        raise exc
    if "error" in resultado:
        raise ErrorAlumno(resultado["error"])
    raise _EXCEPCIONES.get(resultado.get("excepcion"), ValueError)("Código inválido.")


def etapa(clave):
    return int(clave[-1]) if "." in clave else 4


def simular(codigo, clave):
    # Los casos pertenecen al comprobador. Los datos de la prueba libre no acreditan una entrega.
    if clave.startswith("6"):
        salidas = []
        for caso in casos(etapa(clave)):
            valores = caso[:1] if clave == "6.1" else caso
            try:
                salidas.append(ejecutar(codigo, [str(x) for x in valores]))
            except ErrorAlumno as exc:
                raise ErrorAlumno(f"Sesión de {caso[0]} · {exc}") from exc
        return salidas
    return [ejecutar(codigo, DATOS.get(LABS.get(clave), []))]


def evaluar(clave, texto, salidas, versiones, referencia):
    salida = salidas[0]
    resultado = salida.removesuffix("\n")
    if clave.startswith("0"):
        return list(piloto.primer_programa(clave, resultado, versiones))
    if clave.startswith("1"):
        pruebas = list(criterios.evaluar(clave, salida))
        if clave in ("1.1", "1.2"):
            n = 1 if clave == "1.1" else 3
            pruebas.append((len(salida.splitlines()) == n, f"En este paso muestra solo {n} línea(s)."))
        return pruebas
    with TemporaryDirectory() as temporal:
        archivo = Path(temporal) / "intento.py"
        archivo.write_bytes(texto)
        if clave in LABS:
            return list(evaluar_lab(LABS[clave], salida, archivo))
        if clave[0] in FIRMAS:
            firma = None
            if etapa(clave) == 4:
                anterior = Path(temporal) / "anterior.py"
                anterior.write_bytes(referencia)
                firma = FIRMAS[clave](anterior)
            if clave.startswith("3"):
                return list(evaluar_variables(clave, salida, archivo, etapa(clave), firma))
            prueba = evaluar_tipos if clave.startswith("4") else evaluar_operadores
            return list(prueba(salida, archivo, etapa(clave), firma))
        if clave.startswith("6"):
            pruebas = list(evaluar_entrada(archivo, etapa(clave), salidas, referencia == texto))
            # Una vez publicado 6.3 se conserva intacto. Detecta aquí respuestas
            # fijadas al ejemplo que bloquearían la verificación de la entrega.
            if clave == "6.3" and all(ok for ok, _ in pruebas):
                variantes = simular(texto.decode("utf8"), "6")
                pruebas.append((all(ok for ok, _ in evaluar_entrada(archivo, 4, variantes, True)),
                                "Prueba también con Ana Sol, 17 y 4. Usa los valores leídos en cada cálculo."))
            return pruebas
        pruebas = list(formato.evaluar_formato(clave, salida, archivo, 44 if clave == "2" else 36))
        if clave == "2.1":
            pruebas.extend(piloto.comparar(resultado, piloto.punto_partida(versiones)))
        return pruebas


def archivo_de(clave):
    return "labs/" + LABS[clave] + ".py" if clave in LABS else "main.py"


def practicar(accion, clave, codigo, versiones, referencia=None):
    """Devuelve la ejecución, la pregunta pendiente o la corrección sin publicar archivos."""
    mensajes = {}
    try:
        if accion == "ejecutar":
            respuestas = []
            if isinstance(codigo, dict):
                codigo, respuestas = codigo.get("texto"), codigo.get("respuestas", [])
            return {"salida": ejecutar(codigo, respuestas, eco=True)}
        if not isinstance(codigo, str):
            raise ErrorAlumno("Comprueba el archivo con las pruebas del curso.")
        salidas = simular(codigo, clave)
        salida = salidas[0]
        if clave.startswith("6"):
            caso = casos(etapa(clave))[0]
            valores = caso[:1] if clave == "6.1" else caso
            # La terminal muestra las respuestas. La evaluación compara solo stdout.
            salida = ejecutar(codigo, [str(x) for x in valores], eco=True)
        mensajes["salida"] = salida
        texto = (codigo if codigo.endswith("\n") else codigo + "\n").encode("utf8")
        pruebas = evaluar(clave, texto, salidas, versiones, referencia)
    except FaltaRespuesta as exc:
        if accion == "ejecutar":
            return {"pregunta": exc.pregunta, "salida": exc.salida}
        return {"salida": exc.salida, "fallos": ["Tu programa pide otra respuesta. Revisa cuántas llamadas a input requiere el reto."]}
    except ErrorAlumno as exc:
        return {"fallos": [str(exc)], "salida": ""}
    errores = [motivo for ok, motivo in pruebas if not ok]
    if clave == "6" and referencia != texto:
        errores = ["Usa la misma versión que aprobaste en 6.3."]
    if errores:
        return {**mensajes, "fallos": errores, "criterios": [bool(ok) for ok, _ in pruebas]}
    return mensajes
