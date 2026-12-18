"""Genera los ejemplos del visor ejecutando con Python cada prefijo del programa."""
import json
import subprocess
import sys
from pathlib import Path

casos = []
for sep in (" ", " / ", ""):
    for end in ("\n", " ", ""):
        lineas = [f'print("Python", "Command", sep={json.dumps(sep)}, end={json.dumps(end)})',
                  'print("Center")', 'print()', 'print("Opciones", 2 + 3)']
        salidas = [subprocess.check_output([sys.executable, "-c", "\n".join(lineas[:n])],
                                           text=True) for n in range(5)]
        casos.append(dict(sep=sep, end=end, lineas=lineas, salidas=salidas))
destino = Path(__file__).resolve().parents[1] / "src/js/ejemplos-print.js"
destino.write_text("// Generado por scripts/ejemplos_print.py\nexport const casos = " +
                   json.dumps(casos, indent=2) + ";\n", encoding="utf8")
