import { el, poner, rico } from "../dom.js";
import { bloqueCodigo, comando } from "../codigo.js";
import { bloque, listaDefiniciones, prediccion, preguntaAbierta } from "../piezas.js";
import { panelConexion } from "../puente.js";
import { clase, mapa, practica, repaso, evaluacion } from "./estudio.js";
import { temasMigracion, extraMigracion } from "../migracion.js";

const raiz="#/persistencia/05/", enlace=n=>raiz+"teoria/"+n, conectar=raiz+"practica";
const p=t=>el("p",null,rico(t));
const abrir=(t,...h)=>el("details",{class:"revelar"},el("summary",null,t),h);
const terminal=t=>el("pre",{class:"u-terminal pp-salida-turno",tabindex:0},t);
const visor="Visor de migración";

export const cuerpos=[
  '    documento = recuperar(ruta)\n    if documento is None:\n        raise ValueError("Falta el JSON de origen")\n    return documento',
  '    n = tarea["id"]\n    anterior = db.execute("""\n        SELECT title, priority, completed, taller_id\n        FROM tareas WHERE id = ?\n    """, (n,)).fetchone()\n    if anterior is None:\n        insertar_tarea(db, tarea)\n        return True\n    valores = (tarea["title"], tarea["priority"],\n               tarea["completed"], tarea["taller_id"])\n    if anterior != valores:\n        raise ValueError(f"Conflicto en tarea {n}")\n    return False',
  '    talleres = 0\n    tareas = 0\n    with db:\n        db.execute("BEGIN IMMEDIATE")\n        for taller in documento["talleres"]:\n            if agregar_taller(db, taller):\n                talleres += 1\n        for tarea in documento["tareas"]:\n            if agregar_tarea(db, tarea):\n                tareas += 1\n    return talleres, tareas',
  '    try:\n        documento = leer_lote(ruta)\n        return aplicar_lote(db, documento)\n    except (ValueError, OSError, sqlite3.Error, OverflowError) as error:\n        registrar_error(registro, error)\n        raise'
];

const inicial="5 tareas · 4 talleres\n#72 | Revisar diseño | Sin taller";
const finalSQL="8 tareas · 5 talleres\n#72 | Revisar diseño | Sin taller\n#90 | Editar guía | Edición\n#92 | Revisar citas | Sin taller";
const hechas="8 tareas · 5 talleres\n#47 | Leer guía | Datos\n#49 | Leer notas | Python\n#63 | Leer notas | Agentes\n#81 | Revisar diseño | Datos\n#91 | Leer notas | Datos";
const altas="Importación · altas de talleres: 1 · altas de tareas: 3";
const repetido="Importación · altas de talleres: 0 · altas de tareas: 0";
const conflicto="Conflicto en tarea 81";
export const resultadoMigracion=[conflicto,"5 tareas · 4 talleres",altas,"8 tareas · 5 talleres",repetido].join("\n");

// El visor usa una copia provisional. Solo la confirmación cambia la agenda que ve el próximo turno.
export function sesionMigracion(){
  const filas=[["T05","Edición"],["T03","Datos"],["#90","Editar guía"],["#91","Leer notas"]];
  let confirmadas=new Map([["T01","Python"],["T02","Agentes"],["T03","Datos"],["T04","Web"],
    ["#47","Leer guía"],["#49","Leer notas"],["#63","Leer notas"],["#72","Revisar diseño"],["#81","Revisar diseño"]]);
  let copia, lote, fase, estados, explicacion, resumen;
  const errores=[];
  const contar=m=>[...m.keys()].filter(id=>id.startsWith("#")).length;
  function preparar(corregido){
    lote=[...filas,[corregido?"#92":"#81","Revisar citas"]];
    copia=new Map(confirmadas);
    estados=[];
    fase="listo";
    explicacion=corregido?"El equipo verificó que Revisar citas es otra tarea. Su nuevo ID es 92. Prueba de nuevo el lote completo.":
      "El JSON pasó la validación. Sigue las filas hasta llegar a la última tarea y observa los dos contadores.";
    resumen="Sin cambios";
  }
  preparar(false);
  function leer(){
    return {fase,estados:[...estados],lote,explicacion,resumen,errores:[...errores],
      tareas:contar(confirmadas),talleres:confirmadas.size-contar(confirmadas),
      provisionales:copia.size-confirmadas.size, titulo81:confirmadas.get("#81")};
  }
  function paso(){
    if(fase==="fallo"||fase==="fin")return;
    if(estados.length===lote.length){
      const nuevas=contar(copia)-contar(confirmadas), talleres=copia.size-confirmadas.size-nuevas;
      confirmadas=copia;
      fase="fin";
      resumen="Importación · altas de talleres: "+talleres+" · altas de tareas: "+nuevas;
      explicacion=nuevas?"Se confirma el lote completo. La 81 sigue hecha y la nueva 92 está libre. Repite el mismo JSON para comprobar si se duplica alguna fila.":
        "Las cinco filas ya coincidían. Repetir el archivo mantuvo las ocho tareas y los cinco talleres.";
      return;
    }
    const [id,nombre]=lote[estados.length];
    if(copia.has(id)&&copia.get(id)!==nombre){
      estados.push("conflicto");
      errores.push("ValueError · "+conflicto);
      resumen="ROLLBACK · 0 altas";
      explicacion="La 81 ya era Revisar diseño. El conflicto revierte T05, la 90 y la 91. El registro conserva el motivo.";
      copia=new Map(confirmadas);
      fase="fallo";
      return;
    }
    const existe=copia.has(id);
    estados.push(existe?"igual":"nueva");
    copia.set(id,nombre);
    fase="activo";
    resumen="Transacción abierta";
    explicacion=existe?id+" ya coincide. Se conserva sin escribir.":id+" se añadió a la transacción. Aún puedes deshacer el lote entero.";
    if(estados.length===lote.length)explicacion="Las comprobaciones terminaron. Confirma para que el próximo turno pueda recuperar los cambios.";
  }
  function ejecutar(){
    while(fase==="listo"||fase==="activo")paso();
  }
  return {leer,paso,ejecutar,
    corregir(){if(fase==="fallo")preparar(true);},
    repetir(){if(fase==="fin"){preparar(true);ejecutar();}}
  };
}

function simulador(){
  let sesion=sesionMigracion();
  const boton=(texto,accion)=>el("button",{type:"button",onclick:()=>{accion();pintar();}},texto);
  const siguiente=boton("",()=>{
    const {fase}=sesion.leer();
    if(fase==="fallo")sesion.corregir();
    else if(fase==="fin")sesion.repetir();
    else sesion.paso();
  });
  const ejecutar=boton("Ejecutar lote",()=>sesion.ejecutar());
  const reiniciar=boton("Reiniciar",()=>{sesion=sesionMigracion();});
  const tabla=el("ol",{class:"pp-lote","aria-label":"Filas del lote en orden"});
  const origen=el("code",null);
  const guardado=el("strong",null);
  const pendiente=el("strong",null);
  const nota=el("div",{class:"pp-nota-lote","aria-live":"polite","aria-atomic":"true"});
  const registro=el("div",{class:"pp-errores"});
  function pintar(){
    const d=sesion.leer(),error=d.fase==="fallo",fin=d.fase==="fin";
    const archivo=d.lote[4][0]==="#81"?"conflicto":"corregido";
    origen.textContent=archivo+".json";
    guardado.textContent=d.tareas+" tareas · "+d.talleres+" talleres";
    pendiente.textContent=d.provisionales+(d.provisionales===1?" fila nueva":" filas nuevas");
    poner(tabla,d.lote.map(([id,nombre],i)=>{
      const v=d.estados[i],estado=v==="nueva"?(error?"revertida":fin?"guardada":"provisional"):v||(i===d.estados.length?"siguiente":"en espera");
      return el("li",{"data-estado":estado},el("b",null,id),el("span",null,nombre),el("small",null,estado));
    }));
    poner(nota,el("strong",null,d.resumen),el("span",null,d.explicacion));
    nota.dataset.fase=d.fase;
    registro.textContent= d.errores.length?"errores.log · "+d.errores.at(-1):"errores.log · Sin errores";
    siguiente.textContent=error?"Corregir 81 → 92":fin?"Repetir lote":d.estados.length===5?"Confirmar lote":"Procesar "+d.lote[d.estados.length][0];
    ejecutar.hidden=error||fin||d.estados.length===5;
    ejecutar.textContent=d.fase==="activo"?"Completar lote":"Ejecutar lote";
  }
  pintar();
  return [
    bloque("ejemplo",visor,"¿Qué queda cuando falla la última fila?",
      p("Procesa las filas una a una. Antes de llegar a la 81, anticipa cuántas tareas quedarán al reabrir. Esta simulación usa los datos de la misión y deja tus archivos intactos."),
      el("div",{class:"pp-migracion"},
        el("div",{class:"pp-balances"},
          el("div",null,el("small",null,"SQLite · confirmado"),guardado),
          el("div",null,el("small",null,"Sin confirmar"),pendiente)),
        el("div",{class:"pp-fuente"},origen,el("span",null,"Estado del lote")),
        tabla,el("div",{class:"pp-controles"},siguiente,ejecutar,reiniciar),nota,registro),
      abrir("Qué compara el visor",p("En este ejemplo solo varían el ID y el título de la última tarea. En tu programa también tendrás que comparar prioridad, estado y taller. El contador provisional incluye tareas y talleres."))),
    bloque("prueba","Antes de programar","Corrige, confirma y repite",
      p("Tras el conflicto, cambia el ID a 92. Ejecuta el lote corregido y repítelo. Observa el registro incluso después de que la migración termine bien."),
      abrir("Contrastar el resultado",terminal(resultadoMigracion),p("El primer fallo deja cinco tareas. La corrección añade tres y el reintento no añade ninguna. T03 ya estaba en el catálogo.")),
      el("a",{class:"chip-python",href:conectar},"Llevarlo a mi proyecto →"))
  ];
}

const pasos=[
  {nombre:"Revisa el origen",firma:"leer_lote(ruta)",tema:2,
   caso:"El equipo te entrega un JSON que se llama conflicto. Antes de decidir si lo puedes combinar con la agenda, comprueba si el documento es válido por sí mismo.",
   tareas:["Usa `recuperar(ruta)` de la unidad 02. Ya está importada. Devuelve el documento con las listas, los campos adicionales y el orden original.",
     "Si el resultado es None, lanza `ValueError` con un motivo claro. Deja que se propaguen los errores de lectura y validación. Mantén intacto el JSON.",
     "Ejecuta revisar con los dos lotes. Ambos contienen tres tareas y dos talleres. El ID 81 es único dentro del primer JSON. Todavía no has consultado la base."],
   pruebas:[["python migrar.py revisar conflicto\npython migrar.py revisar corregido","3 tareas · 2 talleres en el JSON\n3 tareas · 2 talleres en el JSON"]],
   pista:"La ausencia del archivo se comprueba con is None. Un documento con dos listas vacías es una entrada válida."},
  {nombre:"Compara antes de insertar",firma:"agregar_tarea(db, tarea)",tema:3,
   caso:"Tienes que distinguir una tarea nueva, un reenvío idéntico y un ID ocupado por datos diferentes. Usa la función resuelta agregar_taller como guía.",
   tareas:["Lee el ID de la tarea. Con `db.execute` y un parámetro busca `title, priority, completed, taller_id` en tareas para ese ID. Llama a fetchone para obtener una tupla o None.",
     "Si falta la fila, delega en `insertar_tarea(db, tarea)` de la 04 y devuelve True. Si existe, compara la tupla con los cuatro valores de la tarea en el mismo orden.",
     "Si coinciden devuelve False sin escribir. Si difieren lanza `ValueError` con el mensaje `Conflicto en tarea` seguido del ID. Reserva la confirmación para la función del lote.",
     "El comando probar usa la tarea 90 en memoria. En el tercer intento cambia solo el estado. Comprueba que esa diferencia se detecte."],
   pruebas:[["python migrar.py probar","Nueva: True\nIdéntica: False\nConflicto en tarea 90"]],
   pista:"Usa (n,) para el único parámetro. Compara los cuatro campos. Una coincidencia en el título no garantiza que la prioridad, el estado y el taller sigan iguales."},
  {nombre:"Protege el lote completo",firma:"aplicar_lote(db, documento)",tema:5,
   caso:"Tras añadir un taller y dos tareas llega el conflicto de la 81. El objetivo es volver al estado inicial de la copia, también si SQLite interrumpe una escritura.",
   tareas:["Conserva la comprobación inicial de `db.in_transaction`. Empieza dos contadores en cero. Dentro de un solo `with db:` ejecuta `db.execute(\"BEGIN IMMEDIATE\")` para comenzar antes de comparar filas.",
     "Recorre primero documento[\"talleres\"] y llama a `agregar_taller`. Después recorre documento[\"tareas\"] con `agregar_tarea`. Ambos bucles usan la misma conexión y pertenecen al mismo bloque.",
     "Suma uno al contador correspondiente solo cuando la función devuelva True. Permite que cualquier error salga del bloque. Al terminar con éxito devuelve la tupla `(talleres, tareas)` fuera del with.",
     "Ensaya los dos JSON en memoria. El primer comando debe fallar y mostrar el estado recuperado. El segundo debe aceptar el lote. Consulta el archivo para demostrar que el ensayo no lo cambió."],
   pruebas:[["python migrar.py ensayar conflicto",conflicto+"\nEstado del ensayo después del fallo\n"+inicial],
     ["python migrar.py ensayar corregido","Ensayo · altas de talleres: 1 · altas de tareas: 3"],["python migrar.py estado",inicial]],
   pista:"Si tras el fallo ves T05 o la 90, busca un commit dentro del bucle o un except que oculta la excepción. Si obtienes dos talleres nuevos, revisa el caso de T03."},
  {nombre:"Recupera el turno",firma:"migrar(db, ruta, registro)",tema:6,
   caso:"Un compañero necesita saber por qué falló la importación y qué quedó guardado. Tu entrega debe dejar una explicación, conservar el estado anterior y admitir un reintento.",
   tareas:["Dentro de un try llama a `leer_lote(ruta)` y devuelve el resultado de `aplicar_lote(db, documento)`. El bloque que controla la transacción ya está en la función anterior.",
     "Captura `ValueError`, `OSError`, `sqlite3.Error` y `OverflowError` juntos. En el except llama una vez a `registrar_error(registro, error)` y vuelve a lanzar el mismo error con `raise`.",
     "Importa conflicto. El rechazo es esperado. Consulta el registro y comprueba que sigues con cinco tareas, cuatro talleres y la 72 libre.",
     "El equipo confirmó que Revisar citas es otra tarea. Abre conflicto.json y corregido.json en datos/migracion y compara el último ID. Importa el corregido y repite desde labs. Debe haber cero altas en el reintento.",
     "Completa `prueba_migracion.py` con un caso propio. Cambia solo una prioridad, provoca el conflicto y comprueba tras reabrir que se conservó la prioridad anterior."],
   pruebas:[["python migrar.py importar conflicto",conflicto],
     ["python migrar.py registro\npython migrar.py estado","ValueError · "+conflicto+"\n"+inicial],
     ["python migrar.py importar corregido\npython migrar.py estado",altas+"\n"+finalSQL],
     ["cd labs\npython ../migrar.py importar corregido\npython ../migrar.py estado",repetido+"\n"+finalSQL],
     ["python ../migrar.py hechas\npython ../migrar.py registro\ncd ..",hechas+"\nValueError · "+conflicto]],
   pista:"El registro está fuera de SQLite para sobrevivir a la reversión. No devuelvas (0, 0) al fallar. Esa respuesta pertenece al reintento correcto que no necesitó escribir."}
];

function inicio(){
  return [
    bloque("aplicacion","01 · Knowledge Vault","Retoma la agenda de SQLite",
      p("Vas a importar tres tareas sin perder lo que ya guardaste. Trabajarás en `datos/migracion`, una carpeta separada de la base de la 04 y del JSON de la 02."),
      p("Si tu carpeta incluye `migrar.py` y `centro/migracion.py`, puedes seguir ahí. Para practicar desde cero extrae el ZIP. Incluye las soluciones de referencia de la 01 a la 04 y cuatro bloques pendientes de la 05."),
      el("a",{class:"chip-python",href:"/persistencia-05.zip",download:"persistencia-05.zip"},"Descargar proyecto de la unidad 05 ↓"),
      abrir("Quiero continuar con mi propia entrega",
        p("Conserva tu original. Copia tus módulos resueltos de centro sobre sus equivalentes en persistencia-05/centro. Mantén migracion.py, migrar.py, el servidor y los comprobadores de la nueva carpeta."),
        p("Cierra la agenda anterior. Si tienes la base de ejemplo al final de la 04, puedes traer una copia de datos/agenda.sqlite3. Si usas otros datos, los ID y totales pueden diferir. Para reproducir exactamente la guía, usa una extracción nueva y la muestra."))),
    bloque("ejemplo","02 · Terminal 1","Prepara una copia del turno anterior",
      p("Detén el servidor anterior con Ctrl+C. Abre una terminal junto a comprobar.py. Verifica las unidades anteriores con Python 3.11 o posterior."),
      comando("python comprobar.py 1"),comando("python comprobar.py 2"),comando("python comprobar.py 3"),comando("python comprobar.py 4"),
      terminal("✓ 1 · Superado\n✓ 2 · Superado\n✓ 3 · Superado\n✓ 4 · Superado"),
      p("**Solo en una carpeta nueva sin base de datos**, crea la muestra y completa la 81 para reconstruir el cierre de la 04. Si ya tienes la base, omite estos dos comandos."),
      comando("python agenda_sql.py muestra"),comando("python agenda_sql.py completar 81"),
      terminal("5 tareas · 4 talleres · 2 pendientes\n#81 · completada · Hecha"),
      p("Ahora prepara la copia de trabajo y los dos archivos JSON. El comando preparar conserva una carpeta de migración existente."),
      comando("python migrar.py preparar"),comando("python migrar.py estado"),terminal("Copia lista · conflicto.json · corregido.json\n"+inicial),
      abrir("Ya importé el lote y quiero empezar de nuevo",p("Con el programa cerrado, conserva la carpeta datos/migracion cambiándole el nombre. Ejecuta preparar otra vez para crear una copia desde el cierre de la 04. Tu código permanece en centro/migracion.py.")),
      el("a",{href:"#/persistencia/04/practica/4"},"Revisar la misión de SQLite →")),
    ...panelConexion(5,"persistencia"),
    bloque("turno","Tu código · centro/migracion.py","Tres retos y una misión",
      p("Sustituye el raise de cada bloque TODO. Los dos ayudantes agregar_taller y registrar_error ya están resueltos para que puedas estudiar cómo trabajan."),
      el("ol",{class:"arranque-ruta"},pasos.map((paso,i)=>el("li",null,el("a",{href:conectar+"/"+(i+1)},(i===3?"Misión · ":"")+paso.nombre+" →")))))];
}
function reto(k){
  const paso=pasos[k-1], final=k===4, id=final?"5":"5."+k;
  const ayuda=abrir("Comparar con una solución",bloqueCodigo(("def "+paso.firma+":\n"+
    (k===3?'    if db.in_transaction:\n        raise ValueError("La conexión ya tiene una transacción abierta.")\n':"")+cuerpos[k-1]).split("\n")),
    p("Sustituye solo el raise del bloque TODO. Explica qué datos pueden cambiar y dónde se decide el resultado del intento."));
  ayuda.dataset.solucion=""; ayuda.hidden=true;
  return [
    bloque("turno",final?"Misión final · Knowledge Vault":"Reto "+id+" · centro/migracion.py",paso.firma,
      p(paso.caso),p("Edita el bloque `TODO 5."+k+"` de `centro/migracion.py` y conserva sus marcadores."),
      el("ol",{class:"arranque-pasos"},paso.tareas.map(t=>el("li",null,rico(t)))),
      abrir("Tu código guardado · centro/migracion.py",el("div",{id:"pf-archivo","data-archivo":"migracion","data-reto":"5."+k},"Conecta el proyecto para ver tu archivo."))),
    bloque("ejemplo","Terminal 2 · persistencia-05","Ensayo en tu equipo",
      final?p("Estas salidas corresponden a la primera ejecución sobre la copia de la 04. Si ya la completaste, el lote corregido producirá cero altas y cada nuevo fallo añadirá una línea a errores.log."):null,
      paso.pruebas.map(([cmd,salida])=>[cmd.split("\n").map(linea=>comando(linea)),terminal(salida)]),
      final?[p("El comando estado muestra las pendientes y hechas muestra las completadas. La 81 conserva el título Revisar diseño. La 91 llegó hecha y la 92 quedó libre. La prueba personal se revisa por separado. Si todos tus assert se cumplen, termina sin errores."),comando("python prueba_migracion.py"),
        abrir("Cómo consultar la prioridad original",bloqueCodigo(['fila = db.execute("SELECT priority FROM tareas WHERE id = ?", (n,)).fetchone()','assert fila == ("alta",)']),
          p("Usa el ID y la prioridad de tu ejemplo. Reabre el mismo archivo antes de la consulta."))]:null),
    bloque("aplicacion","Comprobador local","Guarda y comprueba",comando("python comprobar.py "+id),
      el("div",{"data-prueba":id,class:"v-res","aria-live":"polite"}),
      abrir("Pista",p(paso.pista),el("a",{href:enlace(paso.tema)},"Repasar el concepto →")),
      p("La solución aparece tras el primer intento. El comprobador vuelve a ejecutar los pasos anteriores de la unidad en una copia temporal."),ayuda,
      final?el("a",{class:"chip-python",href:raiz+"repaso"},"Ir al repaso →"):el("a",{href:conectar},"Ver conexión y descarga →"))
  ];
}

const examen=[
 [2,'doc = {"tareas": [], "talleres": []}',"¿En qué se diferencia este documento de una ruta ausente?",["No hay diferencia","Es un lote válido con cero altas","Hay que crear una tarea vacía"],1,"La ausencia de un archivo solicitado es un error. Una agenda con dos listas vacías cumple el contrato."],
 [3,'anterior = ("Leer", "alta", 0, None)\nnueva = ("Leer", "alta", False, "T03")',"Para el mismo ID, ¿qué decisión corresponde?",["Conflicto","Coincidencia","Alta"],0,"El estado coincide, pero la referencia de taller cambió."],
 [5,'try:\n    with db:\n        insertar_90(db)\n        raise ValueError("Conflicto en tarea 81")\nexcept ValueError:\n    registrar_fallo()', "Si insertar_90 abrió una transacción y no confirmó, ¿qué ocurre al salir de with?",["Se confirma la 90","Se elimina la 81 anterior","Se revierte la 90"],2,"La excepción atraviesa el bloque antes de llegar al except. La 81 ya estaba confirmada."],
 [6,'except ValueError as error:\n    registrar_error(registro, error)\n    raise',"¿Qué consigue la última línea?",["Devuelve cero altas","Propaga el error original","Borra el archivo de errores"],1,"El programa que llamó a migrar puede distinguir el fallo de una ejecución correcta."],
 [7,'primera = migrar(db, ruta, registro)\nsegunda = migrar(db, ruta, registro)',"Si la primera llamada añadió un taller y tres tareas y nada cambió entre intentos, ¿qué devuelve la segunda?",["(0, 0)","(1, 3)","(5, 8)"],0,"La tupla cuenta altas de ese intento. La segunda ejecución conserva todas las filas."]];
const terminos=[
 ["Migración","Traslado de datos entre representaciones o sistemas según reglas explícitas."],
 ["Origen y destino","El documento que lees y el lugar al que quieres incorporar sus datos."],
 ["Lote","Conjunto de registros tratados como una unidad de trabajo."],
 ["Proyección","Selección de los campos que representa el esquema de destino."],
 ["Conflicto","Un ID existente tiene otros valores en alguna columna que importa la aplicación."],
 ["Transacción","Grupo de operaciones que se confirman o se revierten juntas."],
 ["Atomicidad","Propiedad que impide que quede confirmada solo una parte de la transacción."],
 ["BEGIN IMMEDIATE","En SQLite, instrucción que intenta iniciar una transacción de escritura de inmediato."],
 ["Commit","Confirmación de los cambios pendientes de la transacción."],
 ["Rollback","Reversión de los cambios de la transacción que sigue abierta."],
 ["Registro de errores","Historial persistente de fallos y motivos para su revisión."],
 ["Idempotencia","Propiedad de una operación que deja los datos en el mismo estado al repetirla con la misma entrada."],
 ["Copia de seguridad","Instantánea independiente que permite recuperar un estado anterior."]];
const predicciones=[
 ["La fila que falta",'origen = {90, 91, 81}\ndestino = {47, 49, 63, 72, 81}\nprint(sorted(origen - destino))\nprint(sorted(origen & destino))',"[90, 91]\n[81]","Los dos primeros ID son nuevos. Hay que comparar la fila 81 antes de decidir."],
 ["La excepción oculta",'# Solo existe la 81, ya confirmada.\nwith db:\n    db.execute("INSERT INTO tareas (id) VALUES (90)")\n    try:\n        raise ValueError("Conflicto")\n    except ValueError:\n        pass\nprint(db.execute("SELECT id FROM tareas ORDER BY id").fetchall())',"[(81,), (90,)]","En esta tabla de una sola columna, el error se ocultó dentro del bloque. La salida normal confirmó la 90."],
 ["El informe después de corregir",'# Abre la copia tras importar el lote corregido.\nprint([n for n, titulo, nombre in informe(db, False)])',"[72, 90, 92]","La 72 ya estaba pendiente. La 90 y la 92 llegan pendientes. La 91 se guardó hecha."]];
function contenido(g,k){
  if(g===0){
    if(!k)return mapa(temasMigracion,enlace,"La última tarea del JSON usa un ID que ya ocupa otra tarea. Aprende a recuperar la agenda completa, dejar constancia del fallo y repetir el lote corregido sin duplicados.",visor);
    if(k===9)return simulador();
    if(k===10)return bloque("teoria","Referencia","Glosario",listaDefiniciones(terminos.map(([termino,texto])=>({termino,texto}))));
    return clase(k,temasMigracion,"Knowledge Vault");
  }
  if(g===1){
    if(!k)return inicio();
    if(k<=4)return reto(k);
    if(k===13)return practica(1,[extraMigracion],"extra05","persistencia-05");
    return practica(k-4,temasMigracion,"05","persistencia-05");
  }
  if(!k)return [prediccion("pp05-inicio",{pregunta:"La tercera fila falla. ¿Qué revisarías antes de repetir el proceso?",opciones:["Solo si existe el archivo JSON","El motivo y los datos que siguen confirmados al reabrir","La cantidad de líneas de mi programa"],correcta:1,explicacion:"La causa explica qué corregir. El estado recuperado permite saber si quedó una parte del intento."},{etiqueta:"Diagnóstico"}),
    el("div",{class:"u-tools"},el("a",{class:"chip-python",href:raiz+"repaso/1"},"Empezar por tema →"),el("a",{href:raiz+"repaso/10"},"Ir a la evaluación →"))];
  if(k===9)return [p("Predice cada salida por separado. En el segundo caso usa una tabla de práctica con solo la columna id."),predicciones.map(([t,c,s,d])=>bloque("ejemplo","Predicciones",t,bloqueCodigo(c.split("\n")),abrir("Verificar",terminal(s),p(d))))];
  if(k===10)return [evaluacion(examen,temasMigracion,enlace,"pp05-final-"),
    preguntaAbierta("pp05-cierre",{pregunta:"Si mañana automatizas la prueba de recuperación, ¿qué conservarías como evidencia antes del fallo, después del fallo y tras el reintento?",puntos:["Guardaría la agenda de partida con sus ID, estados y referencias.","Comprobaría el motivo del fallo y la igualdad de los datos al reabrir.","Tras corregir, verificaría el resultado y repetiría el mismo lote para comprobar que se mantienen las filas y se obtienen cero altas."]}),
    el("a",{href:conectar+"/4"},"Revisar la misión →")];
  return repaso(k,temasMigracion,"PP05",enlace);
}
export const unidadMigracion={
  curso:"python-persistence", titulo:"Migración y recuperación", proyecto:"Knowledge Vault", archivo:"migracion.py",
  visor, lecciones:temasMigracion, contenido, retos:pasos.slice(0,3).map(x=>x.nombre),
  mision:"Misión final · "+pasos[3].nombre, claves:["5.1","5.2","5.3"], conectar,
  siguiente:"#/persistencia/06/teoria", tituloSiguiente:"Unidad 06 · Pruebas de persistencia"
};
