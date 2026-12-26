# FREYSE Gartenwache 6.0 — Operation Gartenfront

Kooperatives Echtzeit-Browsergame für **2–8 Personen im Heimnetz**. Der Mac ist der Host; Desktop- und Laptop-Browser verbinden sich mit ihm. Keine Installation zusätzlicher Pakete, Konten oder Internetdienste nötig. Three.js 0.180.0 liegt als lokale MIT-lizenzierte Bibliothek im Paket; alle Modelle, Pflanzen und Texturen entstehen aus dem Spielcode. **Python 3.9 oder neuer** erforderlich.

## Starten

1. ZIP vollständig entpacken.
2. Auf dem Mac `Start.command` doppelklicken. Alternativ ein Terminal in diesem Ordner öffnen und `python3 server.py` ausführen.
3. Auf dem Host **http://127.0.0.1:8883** öffnen.
4. Andere Geräte öffnen die im Terminal ausgegebene Heimnetz-Adresse mit Port **8883**. Alle Geräte müssen im selben Heimnetz sein. Kein isoliertes Gast-WLAN verwenden. Falls macOS nach eingehenden Verbindungen für Python fragt, diese im Heimnetz erlauben.
5. Jede Person tritt mit einem Namen bei. Die erste Person wird Gastgeber. Ab zwei Personen startet sie die Familienrunde.
6. Oben auf **„Ton einschalten“** klicken. Die Lautstärke lässt sich daneben regeln. Browser erlauben Audio erst nach einer Nutzeraktion. Jede Person steuert ihren Ton selbst; der Server bleibt die gemeinsame Spielinstanz.

Terminal geöffnet lassen. **Ctrl+C** beendet den Server und verwirft die Runde. Bei belegtem Port: `python3 server.py --port 8884` starten und die Browseradressen entsprechend anpassen. Keine Router-Portweiterleitung nötig. Version 6 nutzt einen anderen Standardport als Version 2 bis 5, damit eine alte Runde parallel weiterlaufen kann.

## Die neue 3D-Ansicht

**Echte 3D-Modelle über WebGL, weiter aus der Vogelperspektive.** Die neue Perspektivkamera schaut mit rund 57 Grad von oben auf das Spielbrett. Perspektivische Tiefenstaffelung, höhere Beete und Geländekanten unterscheiden sie von der früheren orthografischen Ansicht. Sie lässt sich über ↶ / ↷ in 15-Grad-Schritten drehen. ＋ / − ändern den Abstand, ⌂ setzt die Kamera zurück. Es gibt keine freie Bodenkamera.

- Erhöhter Garten als Diorama mit Erdschichten, deutlich erhöhten Beeten, Holzzaun, Gartenhaus und weicheren, kontrastreicheren Schatten. Eine sichtbare Tankstelle steht außerhalb des Gartens.
- Plastische Gemüsebeete, Rosenbüsche, Blumen und Obstbäume; gepflasterte Terrasse mit Bierkasten und einzelnen Flaschen.
- Eigene 3D-Modelle für alle acht Abwehrmittel, Hügel und Maulwürfe. Helme, kleine Füße, wippende Schritte und kreisende Sterne machen die Armee zur Cartoon-Truppe.
- Wandernde Rasenwülste unter der Erde, animiertes Auftauchen und Abtauchen. Serverbewegungen werden für die Darstellung geglättet; Regeln und Treffer bleiben serverseitig.
- Schallringe, Konfetti, Nebelblasen und Grabstaub reagieren auf tatsächliche Spielereignisse. Der Ton wird dazu passend ausgelöst und links/rechts nach der aktuellen Kamerasicht verteilt. Der Marsch und die Rückkehrer-Musik begleiten das Manöver.
- **Fokusmodus** blendet Einleitung und Anleitung aus und gibt dem Spielfeld mehr Platz. Das Familienkommando bleibt am Fensterrand.
- **Sparsam** schaltet Schatten aus und reduziert die interne Auflösung. Über **2D-Übersicht** bleibt die bisherige taktische Ansicht verfügbar. Wenn WebGL nicht verfügbar ist oder der Renderer ausfällt, wird automatisch auf 2D zurückgefallen. **Eine große Meldung nennt dies ausdrücklich.** Die Anzeige „3D aktiv“ erscheint erst nach einem erfolgreich abgeschlossenen Renderaufruf. Wenn „2D-Ersatzansicht“ angezeigt wird, wird keine 3D-Welt gerendert.

Aktuelle Desktop-Versionen von Safari, Firefox und Chrome mit **WebGL 2** sind vorgesehen. Alle Bibliotheksdateien werden lokal vom Mac ausgeliefert; während des Spiels wird kein CDN benötigt. Die neue GPU-Darstellung wurde noch nicht in einem echten Browser abgenommen; siehe Teststand unten.

## Die ersten zwei Minuten

1. Der Gastgeber kann in der Lobby den Umtauschfaktor einstellen: **5–25 M$ pro Marke**, Standard 10.
2. Die gemeinsame Kasse startet bei **0 M$**, jede Person besitzt **50 begrenzte Einsatzmarken**. Eine ganze Anzahl über „Investieren“ in Maulwurfdollars umwandeln.
3. Der Rasen ist Gemeinschaftsfläche: Hier dürfen alle bauen, verbessern und reparieren. Nur Gemüse-, Rosen-, Blumen- und Obstbereiche haben feste Zuständigkeiten. Der Gastgeber teilt sie in der Lobby über die Auswahlfelder zu; ihre Namen stehen direkt im Beet. **Sonar unten und Konfetti-Zwerge oben kombinieren.** Ein Sprenger oder Netz gibt ihnen mehr Zeit. Baut nicht ausschließlich an den Außenrändern: Die Maulwürfe wollen zum Kasten in der Mitte.
4. Erst bauen, dann gibt der Gastgeber Welle 1 frei. Es bleiben sechs Sekunden Vorwarnzeit. Weitere Einstiegspunkte werden kurz vor dem Auftauchen markiert.
5. Während der Welle darf weiter gebaut, verbessert, investiert und repariert werden.

## Tunnel, Oberfläche und Gartenbereiche

Die Maulwürfe beginnen **unterirdisch** als wandernde Rasenwulst. Sie nutzen ein zusammenhängendes Tunnelnetz und suchen bei Sperren neue Wege. Die zuschaltbare Ansicht **Gegrabene Spuren** zeigt ausschließlich tatsächlich unterirdisch zurückgelegte Tunnelabschnitte. Es gibt kein gestricheltes Gesamtraster mehr. Nur beim Geotextilbau oder Tunneleinsturz erscheinen temporäre Bauknoten als Platzierungshilfe; diese Punkte sind keine bereits gegrabenen Spuren. Unter der gepflasterten Terrasse gibt es keine Tunnel. Vor der Terrasse müssen unterirdische Maulwürfe auftauchen. Erst oberirdisch und nach einem kurzen sichtbaren Auftauchmoment können sie eine Flasche stehlen. Auf der Terrasse können sie auch nicht wieder abtauchen.

Nach einiger Zeit tauchen sie auf. Ein sichtbarer, aufgeworfener Hügel verursacht Schaden. Die Gegner können später wieder ins Tunnelnetz wechseln. Pro Maulwurf entstehen maximal zwei Auftauchhügel. **Pro Feld ist nur ein Hügel erlaubt. Auf belegten Anlagenfeldern und auf der Terrasse entstehen keine Hügel und damit kein erneuter Hügelschaden.** Auf einem Hügel darf umgekehrt erst nach seiner Reparatur gebaut werden.

| Bereich | Bewegung | Schaden je Auftauchhügel |
| --- | --- | --- |
| Rasen | normal | 1 Gartenleben |
| Gemüsebeet | 28 % langsamer | 2 Gartenleben |
| Blumenwiese | 18 % langsamer | 2 Gartenleben |
| Obstgarten | 8 % langsamer | 2 Gartenleben |
| Rosengarten | 15 % langsamer | 3 Gartenleben |

**Gartenpflege → Hügel reparieren:** 15 M$. Einen Hügel auf dem Gemeinschaftsrasen oder im zugeteilten Beet direkt anklicken. Stellt dessen dokumentierten Schaden wieder her und beseitigt ihn. Mehrere Hügel auf einem Feld sind ausgeschlossen; es gibt keinen gestapelten Schaden. Gestohlene Flaschen werden nicht zurückgegeben.

**Gartenpflege → Tunnel einstürzen:** 30 M$. Einen Tunnelknoten auf dem Gemeinschaftsrasen oder im zugeteilten Beet anklicken. Er bleibt 20 Sekunden gesperrt; Gegner planen ihre Wege neu. Geotextil versiegelt einen Knoten länger, bis es durchgegraben wurde. Ist kein unterirdischer Umweg frei, können Gegner an der Blockade warten bzw. sie durchgraben. Oberirdische Gegner werden von unterirdischen Sperren nicht angehalten.

## Sanfter Einstieg und Wellenkurve

Welle 1 ist eine Rekrutenrunde: **zwei langsame Maulwürfe pro Person**, jeweils 26 Ausdauer, größere Abstände und sechs Sekunden Vorwarnzeit. Die folgenden Hauptwellen bringen 3, 4, 5 und 6 normale Gegner pro Person; Geschwindigkeit und Ausdauer steigen schrittweise. Gestohlene Flaschen können zusätzliche Rückkehrer erzeugen.

Ein automatisierter Vergleich mit 50 Zufallsstarts und einer Kombination aus vier Sonaren und vier Zwergen um die Terrasse verlor in Welle 1 keine Flasche. Das ist keine Garantie für jede beliebige Platzierung. Reine unterirdische Abwehr kann oberirdische Wühler weiterhin nicht treffen. Der neue **Abwehrcheck** nennt deshalb die Anzahl beider Abwehrarten.

## Tankstelle: Flaschen nachkaufen

**150 M$ pro Flasche**, ausschließlich aus der Spielkasse. Über „Tankstelle“ in der Werkzeugleiste oder durch Anklicken der 3D-Zapfsäule außerhalb des Gartens wird genau eine Flasche nachgekauft. Der Kasten fasst maximal 20. Käufe sind nur in einer laufenden Runde möglich, auch während der Baupause. Bei leerem Kasten und bereits verlorener Runde kann der Kauf sie nicht nachträglich retten.

Nachkaufen stellt keine Gartenleben wieder her und entfernt keine angekündigten Rückkehrer. Es gibt keine Umrechnung aus tatsächlichen Schlucken oder Konsumvorgaben.

## Interaktive Schaufel

**50 M$ für acht Kampfsekunden**, maximal ein Hiebversuch pro Spielsekunde.

1. Sobald oberirdische Maulwürfe angreifen, „Schaufel kaufen“ drücken.
2. Die Schaufel ist direkt ausgewählt. Gezielt auf einen **oberirdischen** Maulwurf klicken. In 3D wird der sichtbare Körper ausgewählt; ein Goldring markiert das Ziel.
3. Ein erfolgreicher Hieb verjagt einen Gegner unmittelbar mit einem Cartoon-„Plöpp“ und Konfetti. Keine grafische Verletzung. Die normale Abwehrprämie geht in die gemeinsame Kasse.
4. Ein Fehlversuch verbraucht ebenfalls die eine Sekunde bis zum nächsten Versuch. Unterirdische Gegner sind nicht erreichbar.
5. Restzeit und Bereitschaft stehen direkt unter dem Kaufknopf. Eine bereits aktive Schaufel kann ohne erneuten Kauf wieder ausgewählt werden.

Die Aktion ist in allen Beeten erlaubt, auch um anderen zu helfen. Sie zählt als aktive Abwehr, nicht als Bauen. Baupausen und leere Vorwarnphasen pausieren ihre Restzeit; bei vorhandenen Gegnern läuft sie weiter, auch wenn gerade alle unterirdisch sind. Pro Kauf sind höchstens acht gültige Hiebe möglich. Zeit und Abklingzeit werden vom Server geprüft.

## Abwehrmittel

| Mittel | Kosten | Zielebene und Wirkung |
| --- | --- | --- |
| Tiefensonar | 35 M$ | Nur unterirdisch. Einzelzielschaden, 82 % Trefferchance. |
| Pferdehaar | 20 M$ | Nur unterirdisch. Schickt einen Gegner kurz rückwärts; wechselhafte Wirkung. Hält 40 Sekunden. |
| Geotextil · Meterware | 25 M$ pro Feld | Mit gedrückter Maustaste eine gerade Reihe aus 1–5 Feldern ziehen. Vier Spielsekunden Bauzeit; zwingt unterirdisch zu Umwegen. |
| Konfetti-Zwerg | 45 M$ | Nur oberirdisch. Präzise Einzelzieltreffer. |
| Rasensprenger | 40 M$ | Nur oberirdisch. Verlangsamt alle Ziele im Radius auf 40 % ihrer Geschwindigkeit. |
| Schnappnetz | 50 M$ | Nur oberirdisch. Hält ein Ziel zwei Sekunden fest und verursacht Schaden. |
| Quieknebel | 55 M$ | Trifft unterirdische Gegner und zwingt sie fünf Sekunden an die Oberfläche. Rein fiktiver Comic-Effekt. Das Auftauchen kann einen Hügel verursachen: bewusst mit oberirdischer Abwehr kombinieren. |
| Konfettiklingel | 60 M$ | In angekündigten Rückkehrer-Wellen verfügbar. Trifft betrunkene Spezialgegner auf beiden Ebenen, stoppt ihre besondere Fähigkeit und hält sie kurz fest. Hält 50 Sekunden. |

**Upgrades:** Mouseover zeigt Preise und Wirkung. **Mit der Maus über eine Anlage fahren:** Direkt an ihr öffnet sich ein ringförmiges Menü mit den zwei Upgrade-Optionen, Zielstufe und Preis. Ein Kontextfenster erklärt beide Optionen mit ihren aktuellen und neuen Werten. Eine Option auswählen und dann ausdrücklich **„Für … M$ ausbauen“** drücken. Das Auswählen oder Überfahren allein gibt kein Geld aus. Auch die rechte Werkzeugleiste führt zunächst zu dieser Bestätigung. Alternativ bleiben die ausführlichen Optionen nach einem Kartenklick rechts verfügbar. Escape oder × schließt den Ring. Auf dem Gemeinschaftsrasen dürfen alle Anlagen verbessern; im Beet nur die zugeteilte Person. Kein automatischer Kauf durch den Kartenklick. Stufe 2 kostet 30 M$, Stufe 3 kostet 60 M$. Auswahlmöglichkeiten unterscheiden sich je Werkzeug: zum Beispiel Reichweite oder Schaden, stärkere Versiegelung oder Schnellbau, größere Regenfläche oder längere Verlangsamung.

Pferdehaar und Klingel laufen nach ihrer angezeigten Zeit aus. **In der Planungsphase steht die Spielzeit still:** Pferdehaar, Klingel, Baubeginn, Einsturzfristen und Hilfe-Abklingzeit laufen erst während der nächsten Welle weiter. Die sechs Sekunden Vorwarnzeit nach der Freigabe zählen bereits als Spielzeit. Nur die ausdrücklich angebotene Laufzeitverbesserung verlängert diese Dauer. Die Luftebene bleibt eine spätere Erweiterung; diese Version konzentriert sich auf Untergrund und Oberfläche.

## Bierkasten und betrunkene Rückkehrer

Der Kasten enthält **20 einzeln sichtbare virtuelle Bierflaschen**. Leere Plätze bleiben sichtbar. Nur ein **oberirdischer** Gegner auf der Terrasse kann **eine Flasche** stehlen. Anschließend verschwindet er. Ein möglicher neuer Hügel am Terrassenrand kostet 2 Gartenleben; ist dieses Feld bereits beschädigt oder von einer Anlage belegt, entsteht weder ein weiterer Hügel noch ein zusätzlicher Schaden.

Jede gestohlene Flasche bringt **genau einen betrunkenen Cartoon-Rückkehrer in der nächsten Welle**. Dessen Typ wird am Wellenstart mit einer Gegenstrategie angekündigt. Die Rückkehrer werden in die normale Welle eingemischt; alle Rückkehrer einer Welle teilen einen Typ. Er wechselt gegenüber der vorigen Rückkehrer-Welle:

- **Zickzack-Zappel:** schneller, mit überraschenden Haken an der Oberfläche.
- **Tunnel-Tänzer:** kehrt nach dem Abtauchen schneller wieder an die Oberfläche zurück.
- **Polter-Offizier:** mehr Ausdauer und schnelleres Durchgraben von Geotextil.
- **Flaschenflitzer:** stoßweise Sprints zum Kasten.

Die Konfettiklingel schaltet diese Spezialfähigkeiten aus. Sprenger, Netze und die passende Kombination beider Zielebenen helfen ebenfalls. Der Auftritt erhält einen eigenen Klang und eine Markierung.

**Letzte Welle:** Diebe aus Welle fünf erzeugen ein einziges **Nachspiel**, das der Gastgeber wie eine Welle startet. Es enthält nur diese Rückkehrer. Verluste im Nachspiel erzeugen keine weiteren Gegner; damit gibt es keine endlose Rückkehrerkette.

## Gewinnen, Geld verdienen und helfen

- **Familie gewinnt:** fünf Hauptwellen und gegebenenfalls das Nachspiel überstanden; mindestens ein Gartenleben und eine Flasche übrig.
- **Maulwürfe gewinnen sofort:** Gartenleben bei null **oder** Bierkasten leer.
- Abgewehrter normaler Gegner: **8 M$**, betrunkener Rückkehrer: **10 M$** für die gemeinsame Kasse.
- Jede bestandene Welle mit anschließender Baupause bringt **40 M$ pro Person** Bonus.
- Ein anderes Familienmitglied kann man alle **25 Spielsekunden** unterstützen. Gegner auf dem Gemeinschaftsrasen und in dessen zugeteilten Beeten stehen drei Sekunden still.
- Die Schlussauswertung vergibt humorvolle Titel wie Rasenretter, Nachbarschaftsheld, Sparfuchs und Gartenarchitekt.

Einsatzmarken und Flaschen sind Spielwerte ohne Vorgaben für tatsächlichen Konsum. Freiwillige Anstoßmomente zwischen Wellen sind mit jedem Lieblingsgetränk möglich.

## Klangkulisse

Alle Klänge und die eigene Marschmelodie entstehen über die Web-Audio-Schnittstelle im Browser. Es werden keine Samples, Musikdienste oder externen Schriftarten geladen.

- Marschmusik während der Wellen.
- Eine andere musikalische Begleitung in Rückkehrer-Wellen.
- Tieferes und dichteres Rumoren vor späteren Wellen.
- Cartoon-Quieken, Buddeln, Auftauchen, Treffer, Bau- und Reparaturgeräusche.
- Eigene Signale für Diebstahl, Rückkehrer, Sieg und Niederlage.
- Jeder Browser kann Ton und Lautstärke unabhängig einstellen. Das Timing der Musik ist lokal; der Spielzustand bleibt synchronisiert.

## Technische Grenzen und Teststand

- Für aktuelle Safari-, Firefox- und Chrome-Versionen auf Desktop/Laptop entwickelt; kein Mobilgerätefokus.
- **Eine echte Browser- und Audioabnahme bleibt offen:** Die vorhandene Freigabe für Browserprüfungen wurde zuvor abgelehnt und nicht durch eine andere Browseroberfläche umgangen. Eine erneute Freigabe zur direkten Browserprüfung wurde angefragt; bis zu deren Bestätigung bleiben die Sichtprüfung und das Probehören offen. Die neue Bedienlogik wurde zusätzlich isoliert mit einer simulierten DOM-/Canvas-Schnittstelle geprüft; dies ersetzt keine Sichtprüfung und keinen Hörtest.
- Bestanden: 46 Python-Regeltests, HTTP-Mehrspielertest mit konkurrierenden Investitionen, JavaScript-Syntaxprüfungen, Offline-Frontend-Vertragstests und ein isolierter Audio-Scheduling-Test einschließlich Stereo-Verteilung ohne Lautsprecher. Zusätzlich: 3D-Geometrie-, Projektions- und Animationsprüfungen ohne GPU.
- Für die neu abgestimmte Spiellogik bestanden neun vollständige Simulationen mit 2, 4 und 8 Personen und jeweils drei Zufallsstarts: mit abgestimmter Abwehr, Upgrades und Reparaturen gewinnbar. Menschliches Balancing und ein zweiter physischer Rechner bleiben zu prüfen.
- Zustand liegt nur im Arbeitsspeicher. Kein Speichern, keine öffentlichen Benutzerkonten. Server nur im vertrauten Heimnetz betreiben.
- Pro Browserprofil eine Person. Ein zweiter Tab teilt den Platz. Zum Testen mehrerer Personen einen anderen Browser oder ein privates Fenster nutzen.
- Neuladen im selben Browser erhält den Platz. Neue Personen können nur in der Lobby beitreten. Verbindungsabbruch pausiert die Runde nicht. In der Lobby kann ein Platz verlassen werden; automatischer Gastgeberwechsel fehlt.
- Alle Wirkungen sind erfundene Spielbalance, kein Ratgeber für echte Tierbekämpfung.

## Tests selbst ausführen

- `python3 test_game.py` — Regeln und Spiellogik.
- `python3 test_network.py` — unabhängiger temporärer HTTP-Server, verändert keine laufende Runde.
- Optional bei installiertem Node.js: `node test_audio.cjs` — prüft das Scheduling von Musik und Effekten mit einer simulierten Audioschnittstelle. Erzeugt keinen hörbaren Ton.

## Neue Bedienhilfen in Version 4

- **Festes Familienkommando am unteren Fensterrand:** Die nächste Welle freigeben und die Runde neu starten, ohne zur Werkzeugleiste scrollen zu müssen. Nur der Gastgeber steuert diese Aktionen.
- **Schall und Treffer getrennt sehen:** Sonar zeichnet echte, vom Sender ausgehende Schallringe und eine Ziellinie beim Feuern. Treffer zeigen Schadenszahlen; Fehlschüsse „DANEBEN“. Auch Sprenger, Netze, Nebel und Zwerge haben unterschiedliche Auslöseanimationen.
- **Beschädigtes Geotextil erkennen:** Risse, tatsächliche Haltbarkeit und Lebensbalken sowie Staub und „WIRD UNTERGRABEN“. Beim Zusammenbruch erscheint „BARRIERE DURCHBROCHEN“. Aktuell wird Geotextil durch unterirdische Gegner beschädigt; andere Anlagen nehmen keinen Infrastruktur-Schaden.
- **Geotextil ausrollen:** Werkzeug wählen, auf einem freien Feld die Maustaste drücken und gerade ziehen. Maximal fünf Felder. Die Vorschau nennt die Gesamtkosten. Die Reihe muss mindestens einen echten Tunnel kreuzen und vollständig auf erlaubten, freien Feldern liegen. Bei einem Fehler wird die ganze Reihe abgelehnt, ohne Geldabzug. Einzelne Segmente lassen sich anschließend getrennt verbessern.
- **Saubere Belegung:** Erst Hügel reparieren, dann am gleichen Feld eine Anlage bauen. Auftauchende Gegner können auf einer Anlage oder einem bestehenden Hügel keinen weiteren Hügel erzeugen.

Optional bei installiertem Node.js: `node test_frontend.cjs` prüft ohne Browser und ohne Netzwerk die UI-Verträge für Zeichnungsaufrufe, gemeinsame Rechte, Upgrade-Auswahl ohne Kauf, ausdrückliche Kaufbestätigung, Schaufel-/Nachkaufanfragen, Randpositionen des Upgrade-Rings, Geotextil-Ziehaktion und feste Kommandoleiste.

## Designreferenzen

Für die Trennung der Upgrade-Varianten wurden die offiziellen Beschreibungen von [Kingdom Rush Frontiers](https://play.kingdomrush.com/kingdom-rush-frontiers) und [Bloons TD 6](https://store.steampowered.com/app/960090/Bloons_TD_6/) herangezogen. Der ringförmige Aufbau der FREYSE-Oberfläche ist eine eigene Umsetzung der gewünschten Bedienung; es werden keine fremden Grafiken oder Spielassets verwendet.

## Zusätzliche Prüfungen und Lizenzen

Optional bei installiertem Node.js: `node test_world3d.mjs` prüft die 3D-Geometrie, Projektion und Eingabezuordnung für 1.152 Gartenfeld-/Kamerakombinationen, Auswahl aller acht Anlagen, Anvisieren oberirdischer Gegner und der Tankstelle, wirkliche Tunnelspuren, sichtbare Ausbauteile, Unter-/Obergrundmodelle, Flaschenplätze, Effekte, Renderfehler-Fallback und Neustart. Es öffnet keinen Browser und erzeugt keine GPU-Ausgabe oder Screenshots.

`public/world3d.js` enthält die eigenen Modelle, Animationen, Beleuchtung und Kamera. `public/vendor/THREE-LICENSE.txt` enthält die MIT-Lizenz von Three.js. Es werden keine fremden Spielgrafiken, Modelle oder Musikaufnahmen übernommen.

## Server und Gastgeber sind zwei verschiedene Dinge

Der Mac führt den Netzwerkserver aus. Die erste Person, die einer leeren Lobby beitritt, bekommt die Spielleitung mit Wellen- und Neustartknopf. Der Port bestimmt nur die Spielinstanz, nicht die Spielleitung. Wenn jemand vor dem Weitergeben der Adresse schon beitritt, ist diese Person deshalb bereits Gastgeber. Alle müssen exakt dieselbe Adresse inklusive Port benutzen.
