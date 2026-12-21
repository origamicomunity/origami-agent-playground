import { el, poner, rico } from "../dom.js";
import { bloqueCodigo, comando } from "../codigo.js";
import { sistema } from "../estado.js";
import { bloque, listaDefiniciones, prediccion, preguntaAbierta } from "../piezas.js";
import { panelConexion } from "../puente.js";
import { clase, mapa, practica, repaso, evaluacion } from "./estudio.js";
import { temasPruebas, extraPruebas } from "../pruebas-persistencia.js";

const raiz="#/persistencia/06/", enlace=n=>raiz+"teoria/"+n, conectar=raiz+"practica";
const p=t=>el("p",null,rico(t));
const abrir=(t,...h)=>el("details",{class:"revelar"},el("summary",null,t),h);
const terminal=t=>el("pre",{class:"u-terminal pp-salida-turno",tabindex:0},t);
const visor="Visor de pruebas";
const interprete=()=>sistema()==="windows"?".\\.venv\\Scripts\\python.exe":".venv/bin/python";
const py=t=>comando(interprete()+" "+t);
const pruebas="-m pytest -q centro/test_persistencia.py";
export const resultadoPruebas="Conflicto #81 · 5 tareas intactas\nMigración · 3 tareas y 1 taller nuevos\nReintento · 0 altas\nRestauración · 8 tareas y 5 talleres";

export const cuerpos=[
`    with vault.repositorio(medio) as repo:
        libre = repo.consultar(72)
        asociada = repo.consultar(81)
        assert libre["id"] == 72
        assert asociada["id"] == 81
        assert libre["title"] == asociada["title"] == "Revisar diseño"
        assert libre["taller_id"] is None
        assert libre["completed"] is False
        assert asociada["taller_id"] == "T03"
        assert asociada["completed"] is True
        assert repo.consultar(999) is None`,
`    with vault.repositorio(medio) as repo:
        assert repo.consultar(72)["completed"] is False
        informe = procesar_turno(repo, [72, 72, 999])
        assert informe == [
            "#72 · completada · Hecha",
            "#72 · ya hecha · Hecha",
            "#999 · ausente · —",
        ]
    with vault.repositorio(medio) as otra:
        assert otra.consultar(72)["completed"] is True
        assert otra.consultar(72)["taller_id"] is None
        assert otra.consultar(81)["taller_id"] == "T03"`,
`    antes = vault.leer()
    with pytest.raises(ValueError, match="81"):
        vault.importar(vault.conflicto)
    assert vault.leer() == antes
    assert "81" in vault.registro.read_text(encoding="utf-8")`,
`    assert vault.importar(vault.corregido) == (1, 3)
    final = vault.leer()
    assert len(final["tareas"]) == 8
    assert len(final["talleres"]) == 5
    por_id = {t["id"]: t for t in final["tareas"]}
    assert por_id[90]["taller_id"] == "T05"
    assert por_id[91]["completed"] is True
    assert por_id[92]["taller_id"] is None
    assert vault.importar(vault.corregido) == (0, 0)
    assert vault.leer() == final
    vault.respaldar()
    vault.base.rename(vault.base.with_suffix(".apartada"))
    assert vault.restaurar() == final`
];

// Simulación de lectura de los seis casos. El código de la práctica se ejecuta en el equipo del estudiante.
const casos=[
  ["Consulta","JSON","test_consulta[json]"],["Consulta","SQLite","test_consulta[sqlite]"],
  ["Reapertura","JSON","test_reapertura[json]"],["Reapertura","SQLite","test_reapertura[sqlite]"],
  ["Reversión","SQLite","test_reversion"],["Entrega","SQLite","test_entrega"]
];
const ejemplos=[
  ["Sin fallos",-1,"El mismo contrato se cumple en ambos medios. La recuperación conserva también los vínculos.",8],
  ["Vínculo incorrecto",0,"La 72 empieza libre. Solo el lector JSON confunde las dos tareas llamadas Revisar diseño al consultar el taller de la 72 pendiente.",4,"#72 · sin taller","#72 · T03"],
  ["Cambio perdido",3,"La primera sesión de SQLite vio la 72 hecha. Al cerrarse perdió la actualización. Revisa cuándo se confirma el turno.",5,"#72 · hecha","#72 · pendiente"],
  ["Reversión parcial",4,"Las cinco tareas siguen intactas, pero quedó T05. El taller y las tareas deben participar en la misma transacción.",6,"4 talleres","5 talleres"],
  ["Alta duplicada",5,"El segundo intento añadió otra tarea. Compara cada ID y sus campos antes de insertar.",7,"Reintento · (0, 0)","Reintento · (0, 1)"],
  ["Copia incompleta",5,"La restauración terminó sin errores, pero falta la tarea 92. Compara el documento completo después de apartar el original.",8,"8 tareas · 5 talleres","7 tareas · 5 talleres"]
];
export function informeSimulado(indice){
  const [nombre,fallo,detalle,tema,esperado,obtenido]=ejemplos[indice];
  const filas=casos.map(([prueba,medio,id],i)=>({prueba,medio,id,ok:i!==fallo}));
  return {nombre,filas,detalle,tema,esperado,obtenido,correctos:filas.filter(f=>f.ok).length};
}
function simulador(){
  let actual=2;
  const selector=el("div",{class:"pp-escenarios",role:"group","aria-label":"Escenario de prueba"});
  const filas=el("ol",{class:"pp-casos","aria-label":"Seis casos de prueba"});
  const nota=el("div",{class:"pp-nota-lote","aria-live":"polite"});
  const total=el("strong");
  const ejecutar=el("button",{type:"button",onclick:()=>pintar(true)},"Ejecutar pruebas");
  const corregir=el("button",{type:"button",onclick:()=>{actual=0;pintar(true);ejecutar.focus();}},"Corregir y repetir");
  ejemplos.forEach(([nombre],i)=>selector.append(el("button",{type:"button",onclick:()=>{actual=i;pintar(false);}},nombre)));
  function pintar(listo){
    const d=informeSimulado(actual),fallo=d.filas.find(f=>!f.ok);
    [...selector.children].forEach((b,i)=>b.setAttribute("aria-pressed",String(i===actual)));
    total.textContent=listo?d.correctos+" de 6 superadas":"6 por ejecutar";
    poner(filas,d.filas.map(f=>{
      const estado=listo?f.ok?"ok":"error":"pendiente";
      return el("li",{"data-estado":estado},el("span",null,f.prueba),el("small",null,f.medio),
        el("b",null,!listo?"En espera":f.ok?"✓ Pasa":"× Falla"));
    }));
    corregir.hidden=!listo||!fallo;
    nota.dataset.fase=!listo?"listo":fallo?"fallo":"fin";
    if(!listo){
      poner(nota,el("strong",null,d.nombre),el("span",null,"Predice qué fila cambiará. ¿En qué momento se haría visible el problema?"));
      return;
    }
    poner(nota,el("strong",null,fallo?"Falla · "+fallo.id:"6 passed · Agenda recuperada"),
      fallo?el("div",{class:"pp-balances"},el("div",null,el("small",null,"Esperado"),el("strong",null,d.esperado)),
        el("div",null,el("small",null,"Obtenido"),el("strong",null,d.obtenido))):null,
      el("span",null,d.detalle),el("a",{href:enlace(d.tema)},temasPruebas[d.tema-1].titulo+" →"));
  }
  pintar(false);
  return [
    bloque("ejemplo","Simulación · Knowledge Vault","¿Qué prueba detectaría el fallo?",
      p("Elige un escenario y anticipa el resultado. La consulta y la reapertura se prueban en los dos medios. Los dos últimos casos usan SQLite."),
      el("div",{class:"pp-migracion pp-pruebas"},selector,
        el("div",{class:"pp-fuente"},el("span",null,"Agenda de prueba"),total),
        filas,el("div",{class:"pp-controles"},ejecutar,corregir),nota),
      abrir("Cómo leer los resultados",p("Cada fila empieza en una copia independiente con cinco tareas y cuatro talleres. El visor simula un defecto a la vez. Corregir y repetir muestra el escenario sano. En Práctica ejecutarás pytest sobre tu propio código."))),
    bloque("aplicacion","Siguiente paso","De la simulación a tu terminal",
      p("Prueba la reversión parcial y la copia incompleta. ¿Por qué contar tareas descubre solo el segundo problema?"),
      abrir("Contrastar mi respuesta",p("En el primer caso sobra un taller y las tareas siguen siendo cinco. Compara las dos colecciones antes y después del error.")),
      el("a",{class:"chip-python",href:conectar},"Preparar mi proyecto →"))
  ];
}

const pasos=[
 {nombre:"Consultar en los dos medios",firma:"test_consulta(vault, medio)",tema:4,
  caso:"En la muestra hay dos tareas llamadas Revisar diseño. Comprueba que cada medio distingue sus ID incluso cuando el título coincide.",
  tareas:["Abre `with vault.repositorio(medio) as repo:`. Los dos valores de medio y la preparación de vault ya están declarados.",
    "Consulta 72 y 81 con `repo.consultar(id)`. Comprueba cada ID y el título común. Exige que la 72 esté pendiente y sin taller, y que la 81 esté hecha en T03.",
    "Consulta 999. Comprueba que devuelve None. Usa assert en cada condición y deja que pytest muestre el fallo."],
  pista:"Usa completed para el estado y taller_id para la referencia. Revisa las diferencias entre is False e is None."},
 {nombre:"Reabrir el turno",firma:"test_reapertura(vault, medio)",tema:5,
  caso:"La 72 se completó en pantalla. Ahora demuestra que permanece hecha después de cerrar, tanto con JSON como con SQLite.",
  tareas:["En una primera sesión, verifica que la 72 empiece pendiente. Ejecuta `procesar_turno(repo, [72, 72, 999])` y compara la lista de tres líneas con el informe esperado.",
    "Sal del primer bloque. Abre otro `with vault.repositorio(medio)` usando el mismo escenario y un nuevo repositorio.",
    "Consulta otra vez la 72. Debe seguir hecha y libre. Comprueba que la 81 conserva T03."],
  pista:"Los dos bloques with comienzan en la misma columna. No crees un Escenario nuevo para la segunda lectura."},
 {nombre:"Detectar una reversión parcial",firma:"test_reversion(vault)",tema:6,
  caso:"La última tarea del lote tiene el ID de otra. Demuestra que no se confirma ninguna fila del intento y que sobrevive la evidencia del fallo.",
  tareas:["Guarda el resultado de `vault.leer()` antes de modificar nada. Incluye las tareas y los talleres de SQLite.",
    "Rodea solo `vault.importar(vault.conflicto)` con `pytest.raises(ValueError, match=\"81\")` usando with.",
    "Fuera del bloque, exige que una lectura nueva sea igual a la anterior. Busca el texto 81 en `vault.registro.read_text(encoding=\"utf-8\")`."],
  pista:"Si colocas los dos últimos assert dentro del bloque que recibe la excepción, Python saltará ambas comprobaciones."},
 {nombre:"Restaurar Knowledge Vault",firma:"test_entrega(vault)",tema:8,
  caso:"Otra persona debe poder reproducir la migración completa y recuperar la agenda sin acceso a tu base original. Este caso empieza en una copia nueva de la muestra.",
  tareas:["Importa `vault.corregido` con vault.importar y comprueba que devuelve (1, 3), en orden de talleres y tareas. Guarda una lectura nueva con vault.leer(). Espera ocho tareas y cinco talleres.",
    "Busca las tareas por ID. La 90 pertenece a T05, la 91 está hecha y la 92 está libre. Comprueba los tres datos.",
    "Importa otra vez el mismo lote. Exige (0, 0) y la igualdad del documento completo al reabrir.",
    "Ejecuta `vault.respaldar()`. Solo en este escenario temporal usa `vault.base.rename(vault.base.with_suffix(\".apartada\"))`. Comprueba que `vault.restaurar()` devuelve el documento que guardaste.",
    "Completa la cadena `DECISION` al comienzo del archivo. Explica con tus palabras por qué repetir el lote añade cero filas y qué ocurriría si la 90 llegara con otro título."],
  pista:"Construye un índice con {t[\"id\"]: t for t in final[\"tareas\"]}. El número de filas es insuficiente si una tarea cambió de taller."}
];

function entorno(){
  return [comando("python -m venv .venv"),py("-m pip install -r requirements-dev.txt"),py("-m pytest --version")];
}
function inicio(){
  return [
    bloque("aplicacion","01 · Knowledge Vault","Retoma la migración de la unidad 05",
      p("Vas a escribir cuatro pruebas que pytest ejecutará como seis casos. Trabaja con las muestras de la entrega. Tu agenda personal puede quedarse donde está."),
      el("a",{class:"chip-python",href:"/persistencia-06.zip",download:"persistencia-06.zip"},"Descargar proyecto de la unidad 06 ↓"),
      p("Extrae el ZIP en una carpeta nueva y abre persistencia-06 en tu editor. Incluye las referencias de la 01 a la 05 y los cuatro bloques que completarás en centro/test_persistencia.py."),
      abrir("Quiero continuar con mi propio código",p("Si ya tienes centro/ensayo.py y el comprobador de la 06 en tu proyecto, sigue en esa carpeta. Si vienes de la descarga de la 05, copia tus módulos resueltos de centro sobre sus equivalentes en la extracción nueva."),
        p("Conserva los archivos nuevos de la 06, las muestras, el servidor y los comprobadores. No necesitas traer datos, .curso ni .venv."))),
    bloque("ejemplo","02 · Terminal 1","Prepara el entorno de pruebas",
      p("Detén el servidor anterior con Ctrl+C. Abre una terminal junto a comprobar.py. Usa Python 3.11 o posterior. Crea el entorno una vez. Para instalar pytest necesitarás conexión a internet."),
      entorno(),p("La última línea debe mostrar la versión de pytest. Los comandos usan directamente el intérprete de .venv. Puedes continuar sin activar el entorno."),
      abrir("No se encuentra pytest",p("Verifica que estás junto a requirements-dev.txt. Confirma qué intérprete se está usando y repite la instalación con ese mismo ejecutable."),py('-c "import sys; print(sys.executable)"')),
      p("Verifica el cierre de la unidad 05 y ejecuta el ensayo incluido. Se crea una agenda temporal de cinco tareas. El conflicto de la 81 está previsto."),
      py("comprobar.py 5"),py("-m centro.ensayo"),terminal("✓ 5 · Superado\n"+resultadoPruebas),
      p("El ensayo comprueba el punto de partida. Todavía falta escribir tus pruebas."),el("a",{href:"#/persistencia/05/practica/4"},"Revisar la migración →")),
    ...panelConexion(6,"persistencia"),
    bloque("turno","Tu código · centro/test_persistencia.py","Tres retos y una entrega",
      p("Conserva la preparación de vault y los decoradores. Cambia solo el raise de cada bloque TODO. El último paso incluye tu explicación en DECISION."),
      el("ol",{class:"arranque-ruta"},pasos.map((paso,i)=>el("li",null,el("a",{href:conectar+"/"+(i+1)},(i===3?"Entrega · ":"")+paso.nombre+" →")))))];
}

function entrega(){
  return bloque("turno","Entrega final · Python Persistence","Verifica el ZIP como si lo recibieras",
    p("Busca `knowledge-vault.zip` junto a comprobar.py. Si ya existía, la terminal indicará el nuevo nombre numerado. Revisa tu código, las muestras y DECISION antes de compartirlo."),
    p("El paquete incluye los módulos de acceso, tres muestras JSON, el esquema SQL, tus pruebas, los requisitos y una guía. La base de trabajo y el entorno quedan fuera."),
    abrir("Probar la entrega en una carpeta nueva",
      p("Extrae el ZIP en otro lugar y abre una terminal dentro de entrega, junto a README.md. Reconstruye el entorno desde allí."),
      entorno(),py(pruebas),py("-m centro.ensayo"),terminal(resultadoPruebas),
      p("Comprueba que pytest muestre seis casos aprobados y que el ensayo termine con ocho tareas y cinco talleres. La copia de la 90 debe seguir vinculada a T05.")),
    p("El comprobador verifica que DECISION tenga texto. Revisa con otra persona si tu explicación distingue un reintento de un conflicto."),
    el("a",{class:"chip-python",href:raiz+"repaso"},"Ir al repaso →"));
}
function reto(k){
  const paso=pasos[k-1],final=k===4,id=final?"6":"6."+k;
  const caso=pruebas+"::"+paso.firma.split("(")[0];
  const ayuda=abrir("Comparar con una solución",bloqueCodigo(("def "+paso.firma+":\n"+cuerpos[k-1]).split("\n")),
    p("Conserva las líneas que están encima de la función. Explica qué fallo descubre cada assert antes de usar esta referencia."));
  ayuda.dataset.solucion=""; ayuda.hidden=true;
  return [
    bloque("turno",final?"Entrega final · Knowledge Vault":"Reto "+id+" · centro/test_persistencia.py",paso.firma,
      p(paso.caso),p("En `centro/test_persistencia.py` sustituye el raise de `TODO 6."+k+"`. Conserva los marcadores."),
      el("ol",{class:"arranque-pasos"},paso.tareas.map(t=>el("li",null,rico(t)))),
      k===2?terminal("#72 · completada · Hecha\n#72 · ya hecha · Hecha\n#999 · ausente · —"):null,
      abrir("Tu código guardado · centro/test_persistencia.py",el("div",{id:"pf-archivo","data-archivo":"test_persistencia","data-reto":"6."+k},"Conecta el proyecto para ver tu archivo."))),
    bloque("ejemplo","Terminal 2 · persistencia-06","Ejecuta solo este caso",
      py(caso),p(k<3?"Busca **2 passed**. Cada medio se ejecuta en su propia carpeta temporal.":"Busca **1 passed**. Esta prueba usa SQLite."),
      final?[p("Ahora ejecuta las cuatro funciones juntas. Consulta y reapertura se ejecutan dos veces cada una."),py(pruebas),terminal("......  [100%]\n6 passed")]:
        abrir("¿Por qué fallan las demás?",p("Si ejecutas el archivo completo, las funciones pendientes lanzan NotImplementedError. Con los dos puntos dobles seleccionas una función hasta que completes la entrega."))),
    bloque("aplicacion","Comprobador local",final?"Genera tu entrega":"Comprueba que tu prueba detecta errores",
      py("comprobar.py "+id),el("div",{"data-prueba":id,class:"v-res","aria-live":"polite"}),
      p("El comprobador repite los pasos anteriores y simula fallos en copias temporales. Si tu prueba también pasa con un fallo, revisa qué condición te falta."),
      abrir("Pista",p(paso.pista),el("a",{href:enlace(paso.tema)},"Repasar el concepto →")),
      p("La solución aparece tras el primer intento con el proyecto conectado."),ayuda,
      el("a",{href:conectar},"Ver conexión y descarga →")),
    final?entrega():null
  ];
}

const examen=[
 [1,"import sys\nprint(sys.executable)","¿Qué dato obtienes si pytest no aparece al importarlo?",["La versión de pytest","La ruta del intérprete actual","Los paquetes que faltan"],1,"Usa esa ruta para verificar con qué Python instalaste el paquete."],
 [3,'@pytest.fixture\ndef vault(tmp_path):\n    return Escenario(tmp_path)',"Dos casos solicitan vault. ¿Qué comparten con la configuración de esta unidad?",["La misma carpeta temporal","Los cambios de la 72","La misma muestra inicial en copias distintas"],2,"Cada caso recibe una carpeta diferente y una copia de los datos de partida."],
 [5,'with vault.repositorio("sqlite") as repo:\n    repo.completar(72)\n    assert repo.consultar(72)["completed"]',"¿Qué falta para verificar la persistencia?",["Consultar en una sesión nueva","Completar también la 81","Repetir el assert dentro del mismo bloque"],0,"Una conexión puede leer cambios todavía pendientes."],
 [6,'with pytest.raises(ValueError, match="81"):\n    vault.importar(vault.conflicto)\n    assert vault.leer() == antes',"¿Por qué la última línea no protege los datos?",["Debe comparar solo cantidades","La excepción salta esa línea","Se necesita otro ValueError"],1,"Escribe el assert fuera del bloque para que se ejecute tras el rechazo esperado."],
 [8,"vault.respaldar()\nassert vault.respaldo.exists()","¿Qué habría que hacer para demostrar la recuperación?",["Comparar el tamaño de los archivos","Volver a leer la base original","Apartar el original temporal y comparar lo restaurado con la lectura previa"],2,"La existencia de un archivo no demuestra que conserve todos los registros."]];
const terminos=[
 ["Entorno virtual","Instalación aislada de paquetes para un proyecto."],["pip","Herramienta que instala paquetes para el intérprete elegido."],
 ["pytest","Herramienta que descubre y ejecuta pruebas de Python."],["Caso de prueba","Ejecución concreta con entradas y resultados esperados."],
 ["assert","Instrucción que genera AssertionError si la condición es falsa."],["Fixture","Preparación que pytest proporciona a una prueba cuando esta la solicita."],
 ["tmp_path","Fixture que entrega una ruta temporal propia de cada caso."],["Parametrización","Ejecución de una misma prueba con distintos valores."],
 ["Contrato","Comportamiento que deben respetar todos los medios de almacenamiento."],["Reapertura","Lectura desde otra sesión sobre el mismo destino."],
 ["pytest.raises","Bloque que comprueba que se produce la excepción esperada."],["Reversión","Anulación de los cambios de una transacción sin confirmar."],
 ["Idempotencia","Propiedad por la que repetir una operación con la misma entrada conserva el estado que dejó la primera ejecución."],
 ["Restauración","Reconstrucción del estado desde un respaldo. Se comprueba comparando los datos recuperados con una referencia previa."]];
const predicciones=[
 ["La segunda sesión",'with vault.repositorio("json") as repo:\n    repo.completar(72)\nwith vault.repositorio("json") as otro:\n    print(otro.consultar(72)["completed"])',"True","El segundo bloque lee el archivo actualizado en la misma carpeta."],
 ["Una fila rechazada",'antes = vault.leer()\nwith pytest.raises(ValueError):\n    vault.importar(vault.conflicto)\nprint(vault.leer() == antes)',"True","Se revierten tareas y talleres. El registro de errores está en otro archivo."],
 ["La siguiente importación",'for intento in range(2):\n    print(vault.importar(vault.corregido))\nprint(len(vault.leer()["tareas"]))',"(1, 3)\n(0, 0)\n8","Solo la primera ejecución añade un taller y tres tareas."]];
function contenido(g,k){
  if(g===0){
    if(!k)return mapa(temasPruebas,enlace,"¿Cómo demostrarías a otra persona que puede recuperar su agenda? Vas a probar el mismo turno en JSON y SQLite, provocar un fallo y reconstruir Knowledge Vault desde una copia.",visor);
    if(k===9)return simulador();
    if(k===10)return bloque("teoria","Referencia","Glosario",listaDefiniciones(terminos.map(([termino,texto])=>({termino,texto}))));
    return clase(k,temasPruebas,"Knowledge Vault");
  }
  if(g===1){
    if(!k)return inicio();
    if(k<=4)return reto(k);
    if(k===13)return practica(1,[extraPruebas],"extra06","persistencia-06",interprete());
    return practica(k-4,temasPruebas,"06","persistencia-06",interprete());
  }
  if(!k)return [prediccion("pp06-inicio",{pregunta:"El turno termina con la 72 hecha. ¿Qué harías para comprobar que se guardó?",opciones:["Imprimir otra vez el informe","Cerrar y consultar desde otra sesión sobre el mismo destino","Crear una agenda nueva"],correcta:1,explicacion:"Una lectura independiente distingue el estado guardado de lo que mostró la sesión anterior."},{etiqueta:"Diagnóstico"}),
    el("div",{class:"u-tools"},el("a",{class:"chip-python",href:raiz+"repaso/1"},"Empezar por tema →"),el("a",{href:raiz+"repaso/10"},"Ir a la evaluación →"))];
  if(k===9)return [p("Cada fragmento empieza en un escenario vault nuevo con cinco tareas y cuatro talleres. Predice qué imprime Python."),predicciones.map(([t,c,s,d])=>bloque("ejemplo","Predicciones",t,bloqueCodigo(c.split("\n")),abrir("Verificar",terminal(s),p(d))))];
  if(k===10)return [evaluacion(examen,temasPruebas,enlace,"pp06-final-"),
    preguntaAbierta("pp06-cierre",{pregunta:"Te piden importar otro archivo de tareas. ¿Qué pruebas repetirías para proteger los datos anteriores y sus talleres?",puntos:["Compararía el contrato de consulta y reapertura en JSON y SQLite.","Probaría un conflicto, revisaría el registro y comprobaría que ambas tablas conservan sus filas.","Repetiría el lote válido y restauraría la copia en otra ruta para comprobar todos los campos."]}),
    bloque("aplicacion","Cierre de Python Persistence","Tu agenda ya se puede recuperar",
      p("Antes de cerrar el curso, comprueba que puedes extraer knowledge-vault.zip en otra carpeta, instalar los requisitos y repetir los seis casos. Explica por qué la 81 sigue siendo Revisar diseño."),
      p("Conserva el ZIP para Python Data Processing. Allí vas a transformar datos externos y usar estas operaciones para incorporarlos sin perder la relación entre cada tarea y su taller."),
      el("div",{class:"u-tools"},el("a",{class:"chip-python",href:conectar+"/4"},"Revisar mi entrega →"),el("a",{href:"#/cursos/python-data-processing"},"Continuar con Data Explorer →"),el("a",{href:"#/"},"Volver al mapa de formación →")))];
  return repaso(k,temasPruebas,"PP06",enlace);
}
export const unidadPruebas={
  curso:"python-persistence",titulo:"Pruebas de persistencia",proyecto:"Knowledge Vault",archivo:"test_persistencia.py",
  visor,lecciones:temasPruebas,contenido,retos:pasos.slice(0,3).map(x=>x.nombre),
  mision:"Entrega final · "+pasos[3].nombre,claves:["6.1","6.2","6.3"],conectar
};
