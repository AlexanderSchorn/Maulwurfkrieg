# FREYSE Gartenwache 6 – Prüfung und Änderungen

## Ergebnis

Perspektivische Vogelkamera statt orthografischer Projektion, höhere Beete und Geländeübergänge, mehr Schattenkontrast, Gartenhaus und außerhalb gelegene Tankstelle. Die Oberfläche behauptet erst nach einem Renderaufruf mit tatsächlichen Zeichenaufrufen „3D aktiv“; fehlendes WebGL, Shader-/Renderfehler oder Kontextverlust werden als 2D-Ersatzansicht klar gemeldet.

Upgrades haben ein erklärendes Kontextfenster, aktuelle und neue Werte, sichtbare Anbauteile und eine ausdrückliche Kaufbestätigung. Das bloße Auswählen kauft nichts. Tunnelspuren basieren ausschließlich auf tatsächlich unterirdisch durchlaufenen Kanten; kein gestricheltes Gesamtnetz mehr.

Neue Wellenkurve: zwei, drei, vier, fünf und sechs normale Gegner pro Person. Welle 1: langsame Rekruten mit 26 Ausdauer, größeren Abständen und sechs Sekunden Vorwarnzeit. Tankstelle: eine Flasche für 150 M$, maximal 20, Rückkehrer bleiben angekündigt. Schaufel: 50 M$, acht Kampfsekunden, ein Versuch je Sekunde, nur oberirdische Ziele, Cartoon-Verjagen ohne grafische Verletzungen.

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
