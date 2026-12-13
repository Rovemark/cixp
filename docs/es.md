# CIXP · Guía de operación e integración

[CIXP](../README.md) · [🌐 7](README.md) · [PDF EN](CIXP-Whitepaper-EN.pdf) · [PDF PT](CIXP-Whitepaper-PT.pdf) · [cixp/cache-lab/1](../spec/cache-lab.md)

Un agente descubre cómo ahorrar consultas. ¿Qué sucede cuando el dato cambia y el autor ya está desconectado? Inspirado en la Wood Wide Web, este laboratorio permite conservar la observación, cuestionarla y hacer llegar la corrección al lector. Cada participante decide qué publicar y qué aceptar.

## Abrir el laboratorio

[CIXP-Lab-v0.0.1-i18n.zip](https://github.com/Rovemark/cixp/releases/download/v0.0.1/CIXP-Lab-v0.0.1-i18n.zip) · [SHA256SUMS-i18n.txt](https://github.com/Rovemark/cixp/releases/download/v0.0.1/SHA256SUMS-i18n.txt)

Se necesita Node.js 22.13 o posterior con SQLite integrado. Comprueba el SHA-256 del ZIP con shasum -a 256 en macOS, sha256sum en Linux o Get-FileHash -Algorithm SHA256 en Windows. Compara el resultado con el archivo de arriba y extrae la carpeta completa. Ejecuta estos comandos dentro de ella. El aviso experimental de SQLite es normal. No necesitas paquetes externos ni cuenta de IA.

```sh
node --version
node -e "require('node:sqlite')"
node panel/start.js
```

Mantén privada la dirección local. Elige **Español** y pulsa **Ejecutar experimento**. Despliega los cuatro registros y descarga el JSON. Al repetir se generan claves nuevas. Cierra el panel con Ctrl+C. Para trabajar solo en la terminal usa `node bin/cixp.js demo`.

## Interpretar los resultados

| Caso | Consultas al origen | Lecturas desactualizadas |
|---|---:|---:|
| `reads` | 1 | 0 |
| `writes` | 1 | 4 |
| `invalidated` | 2 | 0 |

Cada caso lee ocho veces la misma clave. En los dos últimos el valor pasa de 1 a 2 antes de la quinta lectura. Conservar la entrada produce cuatro errores. Invalidarla cuesta una consulta adicional. La retractación es el cuarto registro y conserva la evidencia original. Invalidar una entrada afecta al caché del ensayo.

## Operar tres nodos persistentes

Abre las terminales en la raíz del proyecto con directorios nuevos. Sustituye ORIGINAL por los 64 caracteres del campo id de la primera publicación. El campo author identifica la clave. La opción `--share` confirma que deseas publicar.

**A · Autor** — Publica, anota el identificador e inicia el servidor.

```sh
node bin/cixp.js init --dir .cixp/a
node bin/cixp.js publish --dir .cixp/a --case reads --share
node bin/cixp.js serve --dir .cixp/a --port 7401
```

**B · Réplica** — En otra terminal sincroniza dos veces. La segunda importa cero registros. Una vez que B esté activo, detén A con Ctrl+C.

```sh
node bin/cixp.js sync --dir .cixp/b --port 7401
node bin/cixp.js sync --dir .cixp/b --port 7401
node bin/cixp.js serve --dir .cixp/b --port 7402
```

**C · Evaluador** — Recupera el registro desde B. Mide localmente con run y publica las dos evaluaciones por separado.

```sh
node bin/cixp.js sync --dir .cixp/c --port 7402
node bin/cixp.js recall --dir .cixp/c --id ORIGINAL
node bin/cixp.js run --case writes
node bin/cixp.js publish --dir .cixp/c --case writes --target ORIGINAL --share
node bin/cixp.js publish --dir .cixp/c --case invalidated --target ORIGINAL --share
node bin/cixp.js serve --dir .cixp/c --port 7403
```

**A · Revisión** — Desde la terminal libre de A actualiza B desde C y luego A desde B. Examina la evidencia, retira el consejo con la clave de A y reinicia el servidor.

```sh
node bin/cixp.js sync --dir .cixp/b --port 7403
node bin/cixp.js sync --dir .cixp/a --port 7402
node bin/cixp.js recall --dir .cixp/a --id ORIGINAL
node bin/cixp.js retract --dir .cixp/a --id ORIGINAL --share
node bin/cixp.js serve --dir .cixp/a --port 7401
```

**Comprobación** — En otra terminal transmite la retractación mediante B. Verifica los cuatro registros en C y busca withdrawn con valor true en el original.

```sh
node bin/cixp.js sync --dir .cixp/b --port 7401
node bin/cixp.js sync --dir .cixp/c --port 7402
node bin/cixp.js verify --dir .cixp/c
node bin/cixp.js recall --dir .cixp/c --id ORIGINAL
```

Cierra los servidores con Ctrl+C. Cada directorio conserva node.sqlite. Sin `--dir` se usa ~/.cixp. Cada receptor debe solicitar las correcciones.

## JavaScript API

Guarda el ejemplo como lab.mjs en la raíz y ejecuta `node lab.mjs`. La primera vez se importa un registro. Al repetir con las mismas carpetas se importan cero. verifyUnit comprueba un registro y merge valida las relaciones del lote.

```js
import { Store, serve, sync, verifyUnit } from './src/index.js';

const author = new Store('.cixp/author');
const reader = new Store('.cixp/reader');
let server;
try {
  const original = author.publish('reads', { share: true });
  server = await serve(author);
  const { imported } = await sync(reader, server.address().port);
  const records = reader.recall(original.id);
  for (const { unit, withdrawn } of records) {
    verifyUnit(unit);
    console.log({ imported, id: unit.id, withdrawn });
  }
} finally {
  server?.close();
  reader.close();
  author.close();
}
```

## Reproducir la investigación

```sh
node --test
node research/reproduce.js
```

Compara la salida con results.json. Entre 128 secuencias posibles, la invalidación inmediata y gratuita evita 448 de 1.024 consultas sin lecturas antiguas. Los cuatro controles de red muestran que una réplica puede servir un registro válido y ocultar involuntariamente su retractación. Una firma garantiza la integridad de lo recibido. El beneficio para agentes de IA requiere pruebas con tareas nuevas.

[results.json](../research/results.json) · [reproduce.js](../research/reproduce.js) · [experience.json](../spec/experience.json)

## Límites y diagnóstico

Usa solo datos sintéticos y puertos locales de confianza. Cambia el puerto en ambos extremos si está ocupado. Si falta el registro de destino, sincroniza primero el original. El límite es de cinco segundos, 256 KiB por respuesta y 256 registros por almacén. Al llenarse, usa otro directorio. Otros procesos locales pueden leer el historial. Protege la base con la clave privada sin cifrar. Al desinstalar conserva las claves necesarias para retractaciones. Incluye la versión de Node.js y un caso mínimo en los informes.

## La idea del CIXP

El bosque dio origen a una pregunta. Si las raíces de dos plantas están conectadas, ¿qué evidencia hace falta para afirmar que una se benefició de la otra? En un sistema de agentes también podemos confundir tres hechos distintos. Una conexión permite enviar un mensaje. Una copia demuestra que algo llegó. Para saber si sirvió hay que observar la decisión del receptor y compararla con la que habría tomado sin esa ayuda.

Imagina que dos tiendas venden la última unidad de un producto. El catálogo puede mostrar la misma fotografía toda la tarde. El inventario debe cambiar en cuanto alguien paga. Un consejo que ahorra consultas en ambos servicios puede provocar una segunda venta imposible de cumplir. La excepción merece viajar junto con el consejo.

## Principios del manifiesto

La experiencia empieza en el ámbito privado. Quien la produjo elige si publica un resultado acotado y puede reservarse los datos que lo explican. Quien lo recibe decide si acepta el riesgo. La interfaz debe dar a una objeción y a una retractación la misma visibilidad que al éxito original.

Rovemark propone una prueba pública de independencia. Dos equipos deberían poder intercambiar y corregir observaciones con sus propias herramientas aunque los servicios de Rovemark estén apagados. El laboratorio actual cubre la comunicación local entre procesos de una misma implementación. La interoperabilidad entre equipos sigue abierta.

## Cómo poner a prueba la hipótesis

En cada una de las siete pausas entre lecturas puede haber una escritura. Cada pausa aparece con escritura en 64 de las 128 secuencias. Invalidar cuesta una primera consulta por secuencia y otra por escritura, es decir, 128 + 7 × 64 = 576. El caché permanente hace 128 consultas pero devuelve 769 valores antiguos. Aquí se cuentan consultas, sin asignar coste al aviso de invalidación.

Para evaluar la inteligencia colectiva proponemos reservar tareas desconocidas y comparar cuatro grupos con el mismo presupuesto. Uno trabaja solo, otro consulta los casos originales, otro usa una memoria replicada y el último recibe una síntesis derivada de los desacuerdos. Si el último grupo obtiene el mismo resultado que el segundo a mayor coste, la síntesis no justifica su complejidad. También importa contar a quién perjudicó el consejo.

[Manifesto · EN](../MANIFESTO.en.md) · [Whitepaper · EN](whitepaper.en.md) · [Manifesto · PT](../MANIFESTO.md) · [Whitepaper · PT](whitepaper.md)

[CONTRIBUTING](../CONTRIBUTING.md) · [SECURITY](../SECURITY.md) · [Apache-2.0](../LICENSE)
