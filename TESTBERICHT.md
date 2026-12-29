## Währungsanzeige Kronkorken

Alle sichtbaren Preis-/Kassentexte und Fehlermeldungen angepasst. Frontend-Test prüft zusätzlich die Umwandlung alter Serverbezeichnungen; vorhandene numerische Spielstände bleiben unverändert. Browserprüfung auf dem isolierten Testserver zeigt Kronkorken, den festen Spatenknopf und eine verständliche, schließbare Fehlermeldung. Screenshot unter outputs/Spaten-und-Fehlermeldung.jpg. Keine laufende Spielsitzung beendet.

## Angriffstaktiken und diagonale Fortbewegung

Tests für diagonale Wege ober-/unterirdisch, keine Abkürzung durch gesperrte Tunnelecken, vier Richtungen in der Rekrutenwelle, zeitliche Vorwarnung, wechselnde spätere Manöver, gestaffelte Ablenkungs-/Hauptgruppen, Durchbruchsspezialisten, unterschiedliche gültige Pfade und Erhalt von Rollen/Wegpunkten beim Spawn. Bestehende Tests prüfen weiter 50 Rekrutenwellen ohne Flaschenverlust bei der ausgewogenen Referenzabwehr und Save/Load einer laufenden Welle. Die alten Nur-gerade-Annahmen der Pfad-/Spurtests sind auf benachbarte Diagonalfelder angepasst.

## Spaten, Maulwurfslaute und Fehlermeldungen

Frontend: fester Spatenknopf, Aktiv-/Restzeitstatus, vorgezogene Erklärung fehlender Mittel ohne POST, benannte Zuständigkeit bei Reparaturfehler, roter Fehlerort und schließbare Meldung geprüft. Audiotest: unmittelbar auf einen Schuss folgender Treffer darf nicht unterdrückt werden, Ausscheiden hat einen eigenen Laut. Prozedurale Geräusche getestet; keine Hörprüfung an physischen Lautsprechern.

## Waffenmodelle gemäß Bezeichnungen

- 3D-Modelle, Aufwertungs-Anbauten, 2D-Zeichnungen und Inline-SVG-Symbole angepasst; vorhandene IDs und Spielregeln unverändert.
- 3D-Prüfung umfasst weiterhin endliche Geometrie, Projektion/Picking aller Geräte und Aufwertungen; zusätzlich gegenläufige zuschnappende Zangen und Minibagger bei Tunnelumgrabung.
- Browserprüfung im isolierten Testgarten auf Port 8886, alle acht Geräte und mehrere Stufen in 3D und 2D. Keine Fehler oder Warnungen in der Browserkonsole. Screenshots: outputs/Waffen-neue-Modelle-3D.jpg und outputs/Waffen-neue-Modelle-2D.jpg.
- Laufender Spielserver und seine Runde nicht beendet oder verändert; keine Änderung an den Server-Spielregeln erforderlich.

## Lobby-Wellenzahl, Aktionsknöpfe und Waffennamen

- Neue Tests: ausschließlich Gastgeber / Lobby, ganze Wellenzahl 1–20, komplette Runden mit 1/3/8/20 Wellen, Abschluss nach gewählter Zahl, einmaliges Nachspiel, Speicherung und Migration alter Spielstände mit Vorgabe fünf Wellen, Weiterverwendung der internen Waffen-IDs.
- Frontend prüft fünf schnelle Startklicks bei verzögerter Antwort: genau ein POST, sofort sichtbarer Ladezustand, keine Freigabe während regulärer Poll-Aktualisierung, unmittelbare Übernahme des bestätigten Startzustands und Ablehnung einer älteren Poll-Antwort.
- HTTP-Konkurrenztest: fünf parallele Startanfragen führen genau einmal zum Wellenstart; die erfolgreiche Antwort liefert den öffentlichen Zustand ohne Spieler-Tokens.
- Keine laufende Benutzer- oder Testserversitzung für dieses Update beendet oder neu gestartet. Die neuen Serverfunktionen werden im laufenden Altprozess erst nach einem genehmigten Neustart aktiv.

## Speichern, Gartenansicht und Hover-Verzögerung

- Save/Load-Tests: vollständige laufende Welle mit Gegnerpfaden, Warteschlange und Anmeldungen, Zufallszustand, Pausieren/Berechtigungen, fehlgeschlagener atomarer Schreibvorgang, beschädigter Hauptstand mit Backup, unlesbarer Stand ohne Überschreiben, Kampf-Timer während Auszeit sowie einmalkodierte Migration der ersten Bauphase.
- Hover-Vertrag prüft: nach 499 ms kein Menü, ab 500 ms Menü. 3D-Geometrie prüft Gartenränder und Flächenausnutzung bei 948×526, 454×499 und 1600×800.
- Echte Browser-Screenshots im separaten Testgarten auf Port 8885: 1280×800 und 466×769. Kein Seitenüberlauf; 2D-Verhältnis 1,5, keine unnötige Warnung beim bewussten Wechsel. Screenshots unter outputs/. Browserkonsole ohne Fehler/Warnungen bei der Sichtprüfung.
- Betriebsvorfall: Die Migration des Alt-Spielstands wurde abgelehnt, der alte Server aber trotzdem beendet. Der alte Stand ist verloren. Kein erfolgreicher Übernahmetest der damaligen Live-Runde; spätere Speichervorgänge betreffen die neue Runde. Seit der anschließenden Vorgabe des Nutzers wurde keine laufende Sitzung mehr beendet.

## Musikdramaturgie, Audio-Sync und direkter Ansichtswechsel

- Zusätzliche Serverprüfungen für monotone Zeit, gemeinsame Epochen, Ereigniszeitstempel, Phasenmusik, Intensität und stabile Wechselzeitpunkte.
- Zwei virtuelle Geräte mit unabhängigen Performance-/Audio-Uhren, unterschiedlicher Netz- und Ausgangslatenz: gleiche Musikposition bei spätem Beitritt, gemeinsames Takt- und Effektraster, manuelle Korrektur, Jitterfilter, Driftkorrektur, Aufwachen und Rundenwechsel geprüft. Zusätzlich Wechsel zwischen aufgenommenen Bau-/Kampfstücken, Abbruch veralteter Ladevorgänge und Vermeidung doppelter prozeduraler Musik geprüft.
- UI-Prüfung für Geräte-Korrektur und direkte 2D-/3D-Knöpfe; HTTP prüft alle neuen Audio- und Scriptdateien.
- Vier neue Sound-WAVs auf Decodierbarkeit, exakte 40-s-Länge, Peak und RMS geprüft; Originale und passende DAT-Dateien gespeichert. Keine Hörprüfung der neuen Stücke, keine visuelle Browserprüfung und keine Messung mit physischen Lautsprechern/TV-Geräten erfolgt. Die Tests belegen keine garantierte akustische Synchronität im Raum.

## Lobby-Lautstärke am TV

Lobby-Mischverstärkung von 0,8 auf 6,4 erhöht (+18,1 dB, achtfache Signalamplitude). Der gemessene WAV-Peak ergibt bei 100 % Reglerstellung einen Ausgangspegel von rund 0,466 und lässt damit Headroom. Effektlautstärke, Regler und Ausblendung bleiben erhalten. Audiotest prüft Verstärkung und Peak-Grenze. Keine Hörprüfung auf dem Fernseher durchgeführt.

## Ergänzung: festes Spieler-HUD

Offline-DOM-Integration prüft das Verschieben der ursprünglichen Bedienelemente ohne Duplikate, den Waffen-Scrollcontainer, die Einstellungsseiten, Öffnen/Schließen des Dialogs, Tastaturwechsel der Tabs, paginierte Teamlisten und Trennung von Spieler- und TV-Ansicht. Bestehende Spiel-, Netzwerk-, Frontend-, Master-, Audio- und 3D-Geometrietests bleiben enthalten. Neue UI-Dateien werden vom HTTP-Test abgerufen.

Keine visuelle Browser-, CSS-Layout- oder GPU-Prüfung durchgeführt. Größenanpassungen sind für Desktop, schmale Geräte und geringe Fensterhöhen implementiert; das tatsächliche Überlaufverhalten wurde nicht in einem Browser gemessen.

## Ergänzung: Lobbymusik

Lokale Sound-Aufnahme (32 s), auf 24 kHz umgerechnet und mit 0,6 s Überlappung zu einer 31,4-s-Schleife verbunden. WAV decodiert, keine digitale Stille oder Übersteuerung (Peak 0,291). Keine Hörprüfung durchgeführt.

Audiotest ergänzt: nur eine Lobbyquelle gleichzeitig, Wiederverwendung des decodierten Puffers, Ende bei Phasenwechsel und Stummschaltung, Neustart bei Rückkehr in die Lobby. HTTP-Test umfasst die lokale WAV-Datei.

# Masteransicht · Version 7

TV-Ansicht unter `/master` (alternativ `/?master=1`), auf demselben Server wie das Spiel. Der bestehende Standardport 8883 bleibt erhalten. Der Zuschauermodus übernimmt keine gespeicherte Spieleridentität und sendet keine Spielbefehle.

Prüfungen: Python-Regeln und HTTP, bestehendes Frontend, 3D-Geometrie, Audio und neuer TV-Vertragstest. Die tatsächliche Darstellung auf einem Fernseher und GPU-Rendering wurden nicht visuell geprüft.

---

# FREYSE Gartenwache 6 – Prüfung und Änderungen

## Ergebnis

Perspektivische Vogelkamera statt orthografischer Projektion, höhere Beete und Geländeübergänge, mehr Schattenkontrast, Gartenhaus und außerhalb gelegene Tankstelle. Die Oberfläche behauptet erst nach einem Renderaufruf mit tatsächlichen Zeichenaufrufen „3D aktiv“; fehlendes WebGL, Shader-/Renderfehler oder Kontextverlust werden als 2D-Ersatzansicht klar gemeldet.

Upgrades haben ein erklärendes Kontextfenster, aktuelle und neue Werte, sichtbare Anbauteile und eine ausdrückliche Kaufbestätigung. Das bloße Auswählen kauft nichts. Tunnelspuren basieren ausschließlich auf tatsächlich unterirdisch durchlaufenen Kanten; kein gestricheltes Gesamtnetz mehr.

Neue Wellenkurve: zwei, drei, vier, fünf und sechs normale Gegner pro Person. Welle 1: langsame Rekruten mit 26 Ausdauer, größeren Abständen und sechs Sekunden Vorwarnzeit. Tankstelle: eine Flasche für 150 Kronkorken, maximal 20, Rückkehrer bleiben angekündigt. Schaufel: 50 Kronkorken, acht Kampfsekunden, ein Versuch je Sekunde, nur oberirdische Ziele, Cartoon-Verjagen ohne grafische Verletzungen.

## Bestanden

- 46 Regeltests. Neu unter anderem: Nachkaufpreis und Obergrenze, Erhalt angekündigter Rückkehrer, Schaufelkauf erst bei sichtbaren Gegnern, Trefferpräzision, unterirdische Unangreifbarkeit, Fehlschlag-Cooldown, maximal acht gültige Hiebe, Pausen und Ablauf, Fremdbeet-Hilfe, echte Grabspuren und sanfter Wellenanstieg.
- 50 Zufallsstarts der ersten Welle mit zwei Personen, jeweils 20 investierten Marken und vier Sonaren plus vier Zwergen um die Terrasse: keine gestohlene Flasche. Dies gilt für das geprüfte Verteidigungsmuster, nicht beliebige Platzierungen.
- Neun vollständige Simulationen mit zwei, vier und acht Personen und je drei Zufallsstarts: mit abgestimmter Abwehr, Upgrades und Reparaturen gewinnbar. Menschliches Balancing bleibt nötig.
- HTTP-Mehrspielertest mit acht gleichzeitigen Einsätzen und acht gleichzeitigen Tankstellenanfragen: kein negatives Guthaben und kein Überschreiten des vollen Kastens. Alle Frontend-/Bibliotheksdateien werden ausgeliefert.
- Offline-Frontend-Verträge: Erst Upgrade-Vorschau ohne Anfrage, dann explizite Kaufanfrage; Schaufelziel und Flaschennachkauf; Randpositionen, Geotextil-Ziehen und Fokusmodus.
- 3D-Geometrie mit Perspektivkamera: 1.152 Projektions-/Rückrechnungen, erhöhte Beete, alle acht Anlagen, sichtbare Anbauteile, ausschließlich oberirdische Gegnerauswahl, anklickbare Tankstelle, zwei echte Grabspuren, Effekte, Neustart und expliziter Renderfehler-Fallback. Keine GPU-Ausgabe.
- Audio-Scheduling einschließlich Nachkauf, Schaufel und Stereo-Panner; JavaScript-Syntax und HTML-/Modulverweise geprüft.
- ZIP-Integrität und ausführbares Startskript geprüft.

## Offene Sicht-/Hörprüfung

Die frühere Browserfreigabe wurde abgelehnt. Eine erneute Freigabe für diese Version wurde angefragt, ist bis zur Erstellung dieses Pakets aber noch nicht bestätigt. Deshalb wurden kein Browser geöffnet, keine GPU-Ausgabe oder Screenshots erzeugt und kein Hörtest vorgenommen. Die Offline-Tests ersetzen keine grafische Abnahme. Dies ist eine wesentliche Einschränkung für die Beurteilung der gewünschten Optik und Geräteverträglichkeit.

## Betrieb

Neue Instanz auf Port 8883; ältere Spielrunden bleiben unverändert. Python 3.9+ auf dem Host; aktueller Desktopbrowser mit WebGL 2 für die räumliche Ansicht. Keine Netzabhängigkeit außerhalb des Heimnetzes beim Spielen. Keine Speicherung und kein automatischer Gastgeberwechsel. Die erste beigetretene Person steuert die Runde; der Port bestimmt nur die gewählte Serverinstanz.
