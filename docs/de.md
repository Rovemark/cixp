# CIXP · Betrieb und Integration

[CIXP](../README.md) · [🌐 7](README.md) · [PDF EN](CIXP-Whitepaper-EN.pdf) · [PDF PT](CIXP-Whitepaper-PT.pdf) · [cixp/cache-lab/1](../spec/cache-lab.md)

Ein Agent spart mit einem Cache viele Anfragen. Was geschieht, wenn sich der Wert ändert und der Autor offline ist? Die Idee entstand aus der Beschäftigung mit Pilznetzwerken zwischen Baumwurzeln. Im Labor entscheiden die Teilnehmer selbst, was sie veröffentlichen, wie sie eine Ausnahme prüfen und ob sie einen Rat übernehmen.

## Labor starten

[CIXP-Lab-v0.0.1-i18n.zip](https://github.com/Rovemark/cixp/releases/download/v0.0.1/CIXP-Lab-v0.0.1-i18n.zip) · [SHA256SUMS-i18n.txt](https://github.com/Rovemark/cixp/releases/download/v0.0.1/SHA256SUMS-i18n.txt)

Voraussetzung ist Node.js ab 22.13 mit integriertem SQLite. Berechnen Sie den SHA-256-Wert der ZIP-Datei mit shasum -a 256 unter macOS, sha256sum unter Linux oder Get-FileHash -Algorithm SHA256 unter Windows. Vergleichen Sie ihn mit der Prüfsummendatei. Entpacken Sie den gesamten Ordner und führen Sie dort die Befehle aus. SQLite kann einen experimentellen Hinweis ausgeben. Externe Pakete oder KI-Konten sind überflüssig.

```sh
node --version
node -e "require('node:sqlite')"
node panel/start.js
```

Halten Sie die lokale Adresse geheim. Wählen Sie **Deutsch** und **Test starten**. Öffnen Sie die vier Datensätze und laden Sie den JSON-Bericht herunter. Jeder Durchlauf erzeugt neue Schlüssel. Strg+C beendet die Oberfläche. Für die Terminalversion genügt `node bin/cixp.js demo`.

## Messwerte verstehen

| Versuch | Zugriffe auf die Quelle | Veraltete Antworten |
|---|---:|---:|
| `reads` | 1 | 0 |
| `writes` | 1 | 4 |
| `invalidated` | 2 | 0 |

Jeder Versuch liest denselben Schlüssel achtmal. In den letzten beiden Fällen wechselt der Wert vor dem fünften Zugriff von 1 auf 2. Ohne Invalidierung sind vier Antworten veraltet. Das Leeren des Eintrags kostet einen zusätzlichen Zugriff. Der vierte Datensatz zieht die ursprüngliche Empfehlung zurück. Die Messwerte bleiben erhalten.

## Drei dauerhafte Knoten betreiben

Öffnen Sie alle Terminals im Projektverzeichnis. Verwenden Sie neue Datenordner. Ersetzen Sie ORIGINAL durch die 64 Zeichen im Feld id der ersten Veröffentlichung. author bezeichnet den öffentlichen Schlüssel. Mit `--share` bestätigen Sie die Veröffentlichung.

**A · Autor** — Veröffentlichen Sie die Beobachtung, notieren Sie die ID und starten Sie den Server.

```sh
node bin/cixp.js init --dir .cixp/a
node bin/cixp.js publish --dir .cixp/a --case reads --share
node bin/cixp.js serve --dir .cixp/a --port 7401
```

**B · Replik** — Synchronisieren Sie zweimal im zweiten Terminal. Beim zweiten Mal kommen null Datensätze hinzu. Sobald B läuft, beenden Sie A mit Strg+C.

```sh
node bin/cixp.js sync --dir .cixp/b --port 7401
node bin/cixp.js sync --dir .cixp/b --port 7401
node bin/cixp.js serve --dir .cixp/b --port 7402
```

**C · Prüfer** — Rufen Sie den Datensatz bei B ab. Messen Sie lokal mit run. Veröffentlichen Sie Gegenbeispiel und Verbesserung getrennt.

```sh
node bin/cixp.js sync --dir .cixp/c --port 7402
node bin/cixp.js recall --dir .cixp/c --id ORIGINAL
node bin/cixp.js run --case writes
node bin/cixp.js publish --dir .cixp/c --case writes --target ORIGINAL --share
node bin/cixp.js publish --dir .cixp/c --case invalidated --target ORIGINAL --share
node bin/cixp.js serve --dir .cixp/c --port 7403
```

**A · Prüfung** — Aktualisieren Sie im freien Terminal erst B über C und dann A über B. Prüfen Sie die Ergebnisse, ziehen Sie die Empfehlung mit dem Schlüssel von A zurück und starten Sie A erneut.

```sh
node bin/cixp.js sync --dir .cixp/b --port 7403
node bin/cixp.js sync --dir .cixp/a --port 7402
node bin/cixp.js recall --dir .cixp/a --id ORIGINAL
node bin/cixp.js retract --dir .cixp/a --id ORIGINAL --share
node bin/cixp.js serve --dir .cixp/a --port 7401
```

**Kontrolle** — Übertragen Sie den Widerruf in einem weiteren Terminal über B an C. Erwarten Sie vier Datensätze. Beim Original steht withdrawn auf true.

```sh
node bin/cixp.js sync --dir .cixp/b --port 7401
node bin/cixp.js sync --dir .cixp/c --port 7402
node bin/cixp.js verify --dir .cixp/c
node bin/cixp.js recall --dir .cixp/c --id ORIGINAL
```

Beenden Sie alle Server mit Strg+C. Die Datei node.sqlite bleibt im jeweiligen Ordner. Ohne `--dir` gilt ~/.cixp. Jeder Empfänger muss Aktualisierungen selbst abrufen.

## JavaScript API

Speichern Sie das Beispiel als lab.mjs im Projektverzeichnis und starten Sie `node lab.mjs`. Beim ersten Lauf wird ein Datensatz importiert, bei Wiederholung mit denselben Ordnern keiner. verifyUnit prüft einen Datensatz, merge die Beziehungen innerhalb der gesamten Übertragung.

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

## Experimente wiederholen

```sh
node --test
node research/reproduce.js
```

Vergleichen Sie die Ausgabe mit results.json. Bei 128 möglichen Schreibfolgen spart die sofortige, kostenlose Invalidierung 448 von 1.024 Zugriffen ohne veraltete Antworten. Die vier Netzwerktests zeigen, dass eine Replik eine gültig signierte Empfehlung liefern kann, obwohl ihr der Widerruf fehlt. Ein Nutzen für KI-Agenten muss an unbekannten Aufgaben gesondert gemessen werden.

[results.json](../research/results.json) · [reproduce.js](../research/reproduce.js) · [experience.json](../spec/experience.json)

## Grenzen und Fehlerbehebung

Verwenden Sie nur synthetische Daten und vertrauenswürdige lokale Ports. Ändern Sie einen belegten Port auf beiden Seiten. Fehlt das Ziel, laden Sie zuerst das Original. Es gelten fünf Sekunden Zeitlimit, 256 KiB pro Antwort und 256 Datensätze pro Datenbank. Wechseln Sie bei voller Datenbank den Ordner. Lokale Prozesse können den angebotenen Verlauf lesen. Schützen Sie die Datenbank mit dem unverschlüsselten privaten Schlüssel. Bewahren Sie benötigte Schlüssel auch nach der Deinstallation auf. Geben Sie bei Fehlern ein Minimalbeispiel und die Node.js-Version an.

## Die Frage hinter CIXP

Pilzfäden können die Wurzeln mehrerer Pflanzen verbinden. Wie lässt sich feststellen, ob eine Pflanze davon profitiert hat? Auch in einem Softwaresystem verlangen Verbindung, Übertragung und Nutzen jeweils einen eigenen Nachweis. Für den Nutzen zählt, welche Entscheidung der Empfänger ohne die zusätzliche Information getroffen hätte.

Zwei Geschäfte bieten das letzte Exemplar eines Artikels an. Das Produktfoto darf den ganzen Tag im Cache bleiben. Beim Lagerbestand kann derselbe Rat nach der ersten Zahlung einen zweiten Verkauf auslösen, den niemand erfüllen kann. Beide Dienste sparen Anfragen. Erst die Ausnahme zeigt, wo der Rat gilt. Sie gehört deshalb zum weitergegebenen Wissen.

## Grundsätze des Manifests

Erfahrung entsteht im privaten Raum. Wer sie gemacht hat, entscheidet über die Veröffentlichung einzelner Messwerte und darf die zugrunde liegenden Daten zurückhalten. Der Empfänger entscheidet selbst, welches Risiko er eingeht. Ein Einwand und ein Widerruf verdienen auf der Oberfläche dieselbe Aufmerksamkeit wie der erste Erfolg.

Rovemark schlägt einen öffentlichen Unabhängigkeitstest vor. Zwei Teams sollten Beobachtungen mit eigenen Werkzeugen austauschen und korrigieren können, wenn die Dienste von Rovemark abgeschaltet sind. Der heutige Versuch verbindet lokale Prozesse derselben Implementierung. Die Zusammenarbeit unabhängiger Implementierungen bleibt eine offene Frage.

## Wie sich die These widerlegen lässt

Jede der sieben Lücken zwischen den Lesezugriffen enthält in genau 64 von 128 Folgen einen Schreibvorgang. Bei sofortiger Invalidierung entstehen 128 + 7 × 64 = 576 Zugriffe auf die Quelle. Der dauerhaft gespeicherte Wert benötigt nur 128 Zugriffe, liefert jedoch 769 veraltete Antworten. Die Übermittlung der Invalidierung gilt hier als kostenlos.

Ein künftiger Versuch soll vier Gruppen bei gleichem Budget mit unbekannten Aufgaben konfrontieren. Eine arbeitet allein, eine erhält die ursprünglichen Fälle, eine nutzt einen replizierten Speicher und die letzte erhält eine aus Widersprüchen abgeleitete Regel. Erreicht die letzte Gruppe bei höheren Kosten nur dasselbe Ergebnis wie die zweite, fehlt der Zusatznutzen der Regel. Auch verschlechterte Entscheidungen gehören in die Auswertung.

[Manifesto · EN](../MANIFESTO.en.md) · [Whitepaper · EN](whitepaper.en.md) · [Manifesto · PT](../MANIFESTO.md) · [Whitepaper · PT](whitepaper.md)

[CONTRIBUTING](../CONTRIBUTING.md) · [SECURITY](../SECURITY.md) · [Apache-2.0](../LICENSE)
