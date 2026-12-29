## Standardansichten

Die Spieleransicht startet in **2D**. Die TV-Masteransicht startet **kompakt in 3D**, mit **zwei Zoomschritten näher** und **einem Drehschritt nach links** gegenüber der ursprünglichen Ausgangskamera. Kamera zurücksetzen stellt im jeweiligen Modus dessen Ausgangskamera wieder her. Alle Ansichten bleiben direkt umschaltbar; „Alle Statistiken“ erweitert die zunächst kompakte TV-Anzeige.

Die Vorgaben gelten beim Neuladen der jeweiligen Seite; kein Serverneustart erforderlich.

## Kronkorken als Spielwährung

Kasse, Werkzeugpreise, Investitionen, Nachschub, Upgrades und Fehlermeldungen verwenden jetzt **Kronkorken**. Die Beträge bleiben unverändert; beispielsweise kostet der Spaten weiterhin 50, jetzt als 50 Kronkorken. Einsatzmarken bleiben die begrenzte Finanzierungsressource und werden zum eingestellten Faktor in Kronkorken umgerechnet.

Die Oberfläche übersetzt auch alte Währungsangaben aus älteren Serverantworten und gespeicherten Meldungen. Speicherdaten und ihre Zahlenwerte werden dafür nicht umgerechnet. Preise in der Waffenliste dürfen auf eine zusätzliche Zeile umbrechen, damit längere Währungsnamen keine Namen überdecken.

## Strategische Angriffsmuster und diagonale Wege

Die Maulwürfe können ober- und unterirdisch diagonal zwischen benachbarten Feldern wechseln. Unterirdisch müssen beide Endpunkte zum Tunnelnetz gehören; eine gesperrte Tunnelecke darf nicht diagonal umgangen werden. Grabspuren zeigen tatsächlich zurückgelegte gerade und diagonale Abschnitte.

Eintrittspunkte werden aus wechselnden Randfeldern gezogen. Bereits kürzlich benutzte Stellen werden zunächst gemieden. Die erste Welle bleibt eine langsame Rekrutenpatrouille mit sechs Sekunden Vorwarnung. Ab Welle zwei teilen sich Gruppen auf; spätere Wellen wechseln zwischen Zangenangriff, Ablenkungsmanöver, Spezialisten-Durchbruch und Rundum-Offensive. Die Gegnerzahl bleibt an die bestehende Wellenkurve gebunden.

Spätere Trupps bevorzugen mit begrenzter Gewichtung schwächer gedeckte Zugänge und unterschiedliche Terrassenzugänge. Flankierer können Zwischenziele nutzen, Spezialisten greifen blockierte Korridore an und Bewegungsrouten werden an Knoten neu bewertet. Wege bleiben nachvollziehbar und Gegner teleportieren nicht. Das aktive Manöver wird angekündigt; Eintrittsmarkierungen bleiben erhalten.

Neue Planungsdaten und Rollen werden mitgespeichert; ältere Spielstände erhalten Vorgabewerte. Die neue Gegner-KI benötigt einen ausdrücklich genehmigten Serverneustart zur Aktivierung.

## Spaten und Aktionsfeedback

Der Spaten ist zusätzlich über einen festen Knopf am unteren linken Spielfeldrand erreichbar. Restlaufzeit, aktive Auswahl und Hieb-Abklingzeit werden dort angezeigt; ein Spaten-Cursor, eine größere Schlaganimation und eine Vorschau am Ziel machen die Bedienung klarer. Auf schmalen Geräten wird bei Spatenwahl die Abwehrleiste eingeklappt.

Maulwürfe geben beim Treffer ein kurzes Quieken und beim Ausscheiden einen abfallenden Cartoon-Laut von sich. Treffer werden unabhängig von den unmittelbar vorherigen Waffenklängen begrenzt, damit sie hörbar bleiben. Ton muss eingeschaltet sein.

Abgelehnte Aktionen erscheinen als schließbare Meldung direkt am Spielfeld und markieren das betroffene Feld rot. Fehlendes Geld wird als benötigter, vorhandener und fehlender Betrag erklärt. Bei Arbeiten im falschen Beet wird die zuständige Person genannt. Die serverseitige Prüfung bleibt maßgeblich; die Browserprüfung gibt offensichtliche Fehler früher zurück.

## Passende Waffenmodelle und Symbole

Die neuen Bezeichnungen haben jetzt eigene Grafiken in 3D, 2D und der Waffenliste: gelber Vibrationsstab, gebundenes Haarbüschel, Geotextilwand, kompakte rote Selbstschussfalle, Lautsprecher-Störgerät, zweibackige Zangenfalle, grüner Vergrämungsmittel-Behälter und Schlagfalle auf Holzbrett. Aufwertungen verstärken das jeweilige Gerät sichtbar. Die alten Gartenzwerg-, Sprenger-, Netz- und Glockenmodelle sind ersetzt.

Zangen- und Schlagfalle schnappen beim Auslösen zu. Das Störgerät zeigt Schallimpulse statt Wasser; die Zangenfalle zeigt eine Klemmbewegung statt eines Netzes. Der Spaten hat ein passendes Symbol, beim Tunnelumgraben erscheint kurz ein kleiner Minibagger. Preise, Reichweiten, Zielebenen und gespeicherte Geräte-IDs bleiben erhalten.

Es sind reine Browser-Änderungen: Die Spielseite neu laden genügt, ein Serverneustart ist dafür nicht nötig.

## Einstellbare Wellen, direkte Aktionsrückmeldung und neue Namen

In der Lobby steht **Wellen (1–20)** direkt über dem Spielfeld. Der Gastgeber setzt die Anzahl mit „Übernehmen“, alle anderen sehen sie. Vorgabe sind fünf Wellen. Die gewählte Zahl bleibt beim Speichern und für die nächste Familienrunde erhalten. Nach Spielstart wird sie gesperrt. Die letzte gewählte Welle und das optionale einmalige Rückkehrer-Nachspiel bestimmen den Sieg. Ab der fünften Welle bleibt die Grundmenge pro Welle gedeckelt; Gegner-Ausdauer wächst mit der Wellennummer weiter.

Wellensteuerung und Käufe zeigen sofort eine laufende Anfrage an und bleiben bis zur Antwort gesperrt. Bei „Investieren“ und „Übernehmen“ der Wellenzahl bleiben Beschriftung und Zahlenwert unverändert; Knopf und Eingabe sind nur kurz gesperrt. Nach Erfolg oder Fehler werden die Bedienelemente wieder freigegeben. Dieselbe laufende Aktion wird nicht mehrfach gesendet. Die Antwort enthält den bestätigten öffentlichen Spielzustand; Zustandsrevisionen verhindern, dass eine ältere Poll-Antwort diesen zurücksetzt. Bestehende Beschriftungen der Aktionsknöpfe werden bei unverändertem Inhalt nicht mehr alle 180 ms ersetzt.

Die Namen folgen der vom Nutzer gelieferten Reportage-Liste, bei unveränderten internen IDs und abstrakten Wirkungen:

| Bisher | Jetzt |
| --- | --- |
| Tiefensonar | Vibrationsgerät |
| Pferdehaar | Pferdehaare |
| Konfetti-Zwerg | Selbstschussfalle (Wühlmausschussgerät) |
| Schnappnetz | Zangenfalle |
| Konfettiklingel | Schlagfalle – Spezialabwehr |
| Rasensprenger | Störgerät |
| Quieknebel | Vergrämungsmittel |
| Schaufel | Spaten |
| Tunnel einstürzen | Minibagger – Tunnel umgraben |

Geotextil bleibt als zusätzliche vorhandene Abwehr bestehen. Diese Änderung ergänzt keine realen Bedien- oder Bauanleitungen. Die Geräte bleiben stilisierte Spielmodelle; ihre bisherigen Spielwirkungen bleiben erhalten.

Aktivierung: Ein Serverneustart ist erforderlich. Laufende Sitzungen werden entsprechend der Nutzeranweisung erst nach ausdrücklicher Zustimmung neu gestartet.

## Spielstand sichern und nach Neustart fortsetzen

Der Server speichert nach jeder erfolgreichen Spieleraktion und während des Betriebs alle zwei Sekunden atomar nach `data/game-state.json`. Bei regulärem Beenden mit Ctrl+C oder SIGTERM wird zusätzlich gespeichert. `data/game-state.json.bak` enthält den vorherigen Stand. Bei hartem Absturz kann bis zu etwa zwei Sekunden Simulationsfortschritt fehlen.

Der Gastgeber kann mit **„Speichern & pausieren“** die Runde einfrieren. Erst bei erfolgreicher Speicheranzeige den Server beenden. Nach dem nächsten Start lädt der Server den Stand automatisch **pausiert**; der Gastgeber wählt **„Spielstand fortsetzen“**. Während der Auszeit vergehen keine Kampfsekunden: Gegner, Wellenwarteschlange, Waffenlaufzeiten, Spaten und Abklingzeiten bleiben erhalten. Spielernamen, Browser-Anmeldungen, Spielwährung, Flaschen, Hügel, Bauten, Tunnelspuren und der Zufallszustand werden gespeichert. Die bisherigen Browserprofile können weiter benutzt werden.

Speicherfehler werden angezeigt. Ein beschädigter Hauptstand wird aus der Sicherung geladen; die beschädigte Datei bleibt als `.damaged` erhalten. Sind beide Stände unbrauchbar, bricht der Serverstart ab, statt die Dateien mit einer leeren Runde zu überschreiben. Die lokalen Dateien enthalten auch Spieler-Anmeldungen und sind deshalb nur für den Benutzer lesbar sowie aus Git ausgeschlossen.

Die Übernahme älterer Server ohne vollständigen Export ist nur in Lobby / erster Bauphase möglich (`migrate_planning_save.py`). Laufende oder spätere Wellen werden ausdrücklich abgelehnt. Nach erfolgreicher Übernahme werden einmalige Wiederaufnahme-Codes im data-Ordner bereitgestellt. Dieses Werkzeug beendet keinen Server. Laufende Sitzungen werden nur nach ausdrücklicher Rücksprache neu gestartet.

**Hinweis zum bisherigen Alt-Spielstand:** Seine Übernahme wurde abgelehnt; der Altprozess wurde dennoch beendet. Dieser Stand konnte nicht wiederhergestellt werden. Die neue Speicherfunktion sichert erst die danach laufenden Runden.

## Gartenansicht und Hover-Menü

Die 3D-Kamera passt ihren Abstand an die tatsächlichen Gartenränder und das Fenster an. Die 2D-Karte wird proportional im Verhältnis 3:2 eingepasst. Es gibt keine gestreckte Karte mehr. Doppelte Beschriftungen im Garten sind entfernt; Kasse, Welle und Flaschen bleiben in der Statusleiste. Das Kontextmenü öffnet beim kontinuierlichen Überfahren derselben Waffe erst nach 500 ms; ein bewusster Klick öffnet es direkt.

## Musikphasen & synchronisierte Wiedergabe

- **Lobby:** humorvoller Gartenmarsch.
- **Bauen:** ruhigere, melodische Planungsmusik.
- **Spiel:** drei orchestrale Intensitätsstufen. Wellen 1–2 beginnen leicht, 3–4 bedrohlicher, Welle 5 auf höchster Stufe. Spezialisten steigern mindestens auf mittel; Offiziere, Rückkehrer und das Nachspiel auf hoch. Große gleichzeitig aktive Gegnergruppen erhöhen die Stufe ebenfalls. Innerhalb derselben Welle fällt die erreichte Intensität nicht zurück. Zwischen den Wellen kehrt die Baumusik zurück.

Die Musikdateien liegen lokal unter `public/audio/`; die unveränderten Sound-Aufnahmen und die passenden Fortsetzungsdateien unter `assets/audio-source/`. Die neuen Bau- und Kampfschleifen dauern jeweils 40 Sekunden und wurden auf gemeinsamen Tempo-/Tonartvorgaben erzeugt. Phasen und Intensität bestimmt der Spielserver, nicht das einzelne Gerät. Übergänge werden überblendet. Geräusche bleiben prozedural; bei fehlender Musikdatei bleibt eine prozedurale Ersatzmusik verfügbar.

Auf jedem Wiedergabegerät **Ton einschalten**. Alle müssen dieselbe Serveradresse und denselben Port verwenden. Geräte gleichen ihre lokale monotone Uhr über `/api/time` mit der Serveruhr ab. Vier Startmessungen, danach eine Messung alle fünf Sekunden; die schnellste aktuelle Netzwerkmessung wird verwendet. Systemdatum und Zeitzone der Geräte müssen nicht übereinstimmen. Auch später beitretende Geräte springen in die gemeinsame Musikposition. Größere Abweichungen werden nachkorrigiert.

Ein gemeinsamer Puffer von 350 ms ermöglicht die Planung von Effekten und Musik auf der Web-Audio-Uhr. Geschätzte Audioausgabelatenz wird berücksichtigt, sofern der Browser sie meldet. Netzwerkjitter, asymmetrische Laufzeiten, TV-Nachbearbeitung, Bluetooth und Schalllaufzeiten begrenzen die Genauigkeit: Es ist keine garantierte samplegenaue Multiroom-Anlage. Effekte, die zu spät eintreffen, werden nicht nachträglich als langer Rückstau abgespielt.

**Spieler:** Einstellungen → Ton → Geräte-Korrektur. **TV:** „Audio-Sync“ im Kopfbereich. Eine positive Korrektur verzögert das betreffende Gerät; negative Werte ziehen seine Musikposition vor. Bereich −500 bis +500 ms, Speicherung je Browserprofil (auch über Seitenneuladen). „Neu synchronisieren“ gleicht erneut ab. Die Korrektur kann keine noch unbekannten Spielereignisse vorwegnehmen. Bei Verbindungsverlust läuft die letzte Zeitbasis weiter; der Status meldet veralteten Abgleich. Browser dürfen Hintergrund-Audio pausieren.

**3D / 2D:** In der Spieleransicht direkt über dem Spielfeld umschaltbar, ohne das Einstellungsfenster zu öffnen. Ist WebGL ausgefallen, wird 3D als nicht verfügbar markiert.

Nach Aktualisierung den Server neu starten und auf allen Geräten die Seite neu laden.

Technischer Bezug: [Web-Audio-Ausgabezeitstempel](https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/getOutputTimestamp), [Startzeit und Abspielposition](https://developer.mozilla.org/en-US/docs/Web/API/AudioBufferSourceNode/start).

## Spieleransicht: festes HUD

Spielfeld, Ressourcen und Wellensteuerung bleiben im sichtbaren Fenster. Nur die Waffenliste rechts besitzt einen Scrollbereich; darin liegen auch Gartenpflege und aufklappbare Werkzeugdetails. Kasse und Soforthilfe lassen sich über ihre Überschriften aufklappen. „Abwehr ausblenden“ vergrößert das Spielfeld; derselbe Knopf bringt die Leiste zurück. Auf schmalen Geräten startet sie geschlossen und öffnet über dem rechten Spielfeldrand.

„Einstellungen“ öffnet ein modales Fenster mit Tabs für Ton, Bild, Team, Beete und Spielhilfe. Die Teamliste und Spielhilfe sind seitenweise erreichbar, ohne die Spielseite zu scrollen. Pfeiltasten wechseln im Tabmenü, Escape oder „Schließen“ beendet das Fenster. Die gemeinsame Runde läuft dabei weiter. Zuständigkeiten und der Umtauschfaktor bleiben den bisherigen Gastgeberregeln unterworfen. Die TV-Masteransicht verwendet weiterhin ihr eigenes Layout.

Gestaltungsgrundlagen: feste HUD-Bedienelemente und lesbare Beschriftungen gemäß [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/intermediate/); natives Dialogelement mit Fokusführung gemäß [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog).

## Lobbymusik

„Ton einschalten“ startet in der Lobby einen eigenen humorvollen Gartenmarsch. Er läuft als lokale Audioschleife mit kurzem Überblenden am Übergang, folgt dem Lautstärkeregler und blendet beim Spielstart aus. In Bau- und Kampfphasen läuft die bisherige Klangkulisse. Auch in der TV-Masteransicht verfügbar; keine Internetverbindung erforderlich. Nach Server-Neustart die Seite neu laden.

Die Musik wurde mit Sound als originelles Instrumentalstück erzeugt. Laufzeitdatei: `public/audio/lobby.wav`; unveränderte Aufnahme und zugehörige Fortsetzungsdatei: `assets/audio-source/`.

# FREYSE Gartenwache 7 · TV-Masteransicht

## Auf dem Flatscreen

1. `Start.command` auf dem Mac öffnen (Python 3 erforderlich).
2. Auf dem Fernseher oder einem per HDMI angeschlossenen Rechner die ausgegebene **Heimnetz-Adresse mit `/master`** öffnen, zum Beispiel `http://<IP-des-Macs>:8883/master`. Die IP kann sich ändern; maßgeblich ist die Adresse im Terminal.
3. Auf „Vollbild“ klicken. Kamera und Schatten lassen sich über dem Spielfeld einstellen. „Kompakte Anzeige“ blendet die rechte Statistik und die Teamleiste für ein größeres Spielfeld aus.
4. Die Spieler öffnen dieselbe Adresse **ohne `/master`** auf ihren Geräten. Alle müssen denselben Server und Port verwenden. Ein TV auf Port 8883 zeigt keine Runde von Port 8882.

Die Masteransicht ist ein Zuschauer und belegt keinen Spielerplatz. Auch wenn im selben Browser bereits ein Spieler angemeldet ist, übernimmt sie dessen Identität nicht und sendet keine Spielbefehle. Wellensteuerung und Käufe bleiben auf den Spielergeräten.

Live angezeigt: Gartenleben, Teamkasse, Welle, 20 einzelne Flaschenplätze, Gegner je Ebene, anstehende Gegner, aktive und kommende Rückkehrer, verbleibende Hügel und deren Gartenpunkte je Bereich, Namen/Zuständigkeiten sowie gebaute Abwehr, abgewehrte Gegner, Reparaturen, Hilfen und Marken je Spieler. Der Ereignisstreifen zeigt die letzten drei unterschiedlichen Lageberichte. Der Wellenbalken zeigt den Anteil bereits abgewehrter oder durchgebrochener Gegner der aktuellen Welle, keinen Siegfortschritt.

Ton benötigt einen Klick auf „Ton einschalten“. Für gemeinsame Lautsprecher empfiehlt sich Ton nur auf dem Fernseher. Bei Verbindungsverlust bleiben die letzten Werte sichtbar und werden deutlich als unterbrochen markiert. WebGL-Ausfälle werden als 2D-Ersatzansicht angezeigt.

Die Ansicht passt sich an 1080p und 4K an. Browser-Zoom 100 % verwenden. Voraussetzung ist ein Browser mit WebGL 2; ein HDMI-Rechner ist bei schwachen TV-Browsern sinnvoll. Keine Internetverbindung zum Spielen erforderlich.


---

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

1. Der Gastgeber kann in der Lobby den Umtauschfaktor einstellen: **5–25 Kronkorken pro Marke**, Standard 10.
2. Die gemeinsame Kasse startet bei **0 Kronkorken**, jede Person besitzt **50 begrenzte Einsatzmarken**. Eine ganze Anzahl über „Investieren“ in Kronkorken umwandeln.
3. Der Rasen ist Gemeinschaftsfläche: Hier dürfen alle bauen, verbessern und reparieren. Nur Gemüse-, Rosen-, Blumen- und Obstbereiche haben feste Zuständigkeiten. Der Gastgeber teilt sie in der Lobby über die Auswahlfelder zu; ihre Namen stehen direkt im Beet. **Sonar unten und Selbstschussfallee oben kombinieren.** Ein Sprenger oder Netz gibt ihnen mehr Zeit. Baut nicht ausschließlich an den Außenrändern: Die Maulwürfe wollen zum Kasten in der Mitte.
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

**Gartenpflege → Hügel reparieren:** 15 Kronkorken. Einen Hügel auf dem Gemeinschaftsrasen oder im zugeteilten Beet direkt anklicken. Stellt dessen dokumentierten Schaden wieder her und beseitigt ihn. Mehrere Hügel auf einem Feld sind ausgeschlossen; es gibt keinen gestapelten Schaden. Gestohlene Flaschen werden nicht zurückgegeben.

**Gartenpflege → Minibagger · Tunnel umgraben:** 30 Kronkorken. Einen Tunnelknoten auf dem Gemeinschaftsrasen oder im zugeteilten Beet anklicken. Er bleibt 20 Sekunden gesperrt; Gegner planen ihre Wege neu. Geotextil versiegelt einen Knoten länger, bis es durchgegraben wurde. Ist kein unterirdischer Umweg frei, können Gegner an der Blockade warten bzw. sie durchgraben. Oberirdische Gegner werden von unterirdischen Sperren nicht angehalten.

## Sanfter Einstieg und Wellenkurve

Welle 1 ist eine Rekrutenrunde: **zwei langsame Maulwürfe pro Person**, jeweils 26 Ausdauer, größere Abstände und sechs Sekunden Vorwarnzeit. Die folgenden Hauptwellen bringen 3, 4, 5 und 6 normale Gegner pro Person; Geschwindigkeit und Ausdauer steigen schrittweise. Gestohlene Flaschen können zusätzliche Rückkehrer erzeugen.

Ein automatisierter Vergleich mit 50 Zufallsstarts und einer Kombination aus vier Sonaren und vier Zwergen um die Terrasse verlor in Welle 1 keine Flasche. Das ist keine Garantie für jede beliebige Platzierung. Reine unterirdische Abwehr kann oberirdische Wühler weiterhin nicht treffen. Der neue **Abwehrcheck** nennt deshalb die Anzahl beider Abwehrarten.

## Tankstelle: Flaschen nachkaufen

**150 Kronkorken pro Flasche**, ausschließlich aus der Spielkasse. Über „Tankstelle“ in der Werkzeugleiste oder durch Anklicken der 3D-Zapfsäule außerhalb des Gartens wird genau eine Flasche nachgekauft. Der Kasten fasst maximal 20. Käufe sind nur in einer laufenden Runde möglich, auch während der Baupause. Bei leerem Kasten und bereits verlorener Runde kann der Kauf sie nicht nachträglich retten.

Nachkaufen stellt keine Gartenleben wieder her und entfernt keine angekündigten Rückkehrer. Es gibt keine Umrechnung aus tatsächlichen Schlucken oder Konsumvorgaben.

## Interaktive Spaten

**50 Kronkorken für acht Kampfsekunden**, maximal ein Hiebversuch pro Spielsekunde.

1. Sobald oberirdische Maulwürfe angreifen, „Spaten kaufen“ drücken.
2. Die Spaten ist direkt ausgewählt. Gezielt auf einen **oberirdischen** Maulwurf klicken. In 3D wird der sichtbare Körper ausgewählt; ein Goldring markiert das Ziel.
3. Ein erfolgreicher Hieb verjagt einen Gegner unmittelbar mit einem Cartoon-„Plöpp“ und Konfetti. Keine grafische Verletzung. Die normale Abwehrprämie geht in die gemeinsame Kasse.
4. Ein Fehlversuch verbraucht ebenfalls die eine Sekunde bis zum nächsten Versuch. Unterirdische Gegner sind nicht erreichbar.
5. Restzeit und Bereitschaft stehen direkt unter dem Kaufknopf. Eine bereits aktive Spaten kann ohne erneuten Kauf wieder ausgewählt werden.

Die Aktion ist in allen Beeten erlaubt, auch um anderen zu helfen. Sie zählt als aktive Abwehr, nicht als Bauen. Baupausen und leere Vorwarnphasen pausieren ihre Restzeit; bei vorhandenen Gegnern läuft sie weiter, auch wenn gerade alle unterirdisch sind. Pro Kauf sind höchstens acht gültige Hiebe möglich. Zeit und Abklingzeit werden vom Server geprüft.

## Abwehrmittel

| Mittel | Kosten | Zielebene und Wirkung |
| --- | --- | --- |
| Vibrationsgerät | 35 Kronkorken | Nur unterirdisch. Einzelzielschaden, 82 % Trefferchance. |
| Pferdehaar | 20 Kronkorken | Nur unterirdisch. Schickt einen Gegner kurz rückwärts; wechselhafte Wirkung. Hält 40 Sekunden. |
| Geotextil · Meterware | 25 Kronkorken pro Feld | Mit gedrückter Maustaste eine gerade Reihe aus 1–5 Feldern ziehen. Vier Spielsekunden Bauzeit; zwingt unterirdisch zu Umwegen. |
| Selbstschussfalle | 45 Kronkorken | Nur oberirdisch. Präzise Einzelzieltreffer. |
| Störgerät | 40 Kronkorken | Nur oberirdisch. Verlangsamt alle Ziele im Radius auf 40 % ihrer Geschwindigkeit. |
| Zangenfalle | 50 Kronkorken | Nur oberirdisch. Hält ein Ziel zwei Sekunden fest und verursacht Schaden. |
| Vergrämungsmittel | 55 Kronkorken | Trifft unterirdische Gegner und zwingt sie fünf Sekunden an die Oberfläche. Rein fiktiver Comic-Effekt. Das Auftauchen kann einen Hügel verursachen: bewusst mit oberirdischer Abwehr kombinieren. |
| Schlagfalle | 60 Kronkorken | In angekündigten Rückkehrer-Wellen verfügbar. Trifft betrunkene Spezialgegner auf beiden Ebenen, stoppt ihre besondere Fähigkeit und hält sie kurz fest. Hält 50 Sekunden. |

**Upgrades:** Mouseover zeigt Preise und Wirkung. **Mit der Maus über eine Anlage fahren:** Direkt an ihr öffnet sich ein ringförmiges Menü mit den zwei Upgrade-Optionen, Zielstufe und Preis. Ein Kontextfenster erklärt beide Optionen mit ihren aktuellen und neuen Werten. Eine Option auswählen und dann ausdrücklich **„Für … Kronkorken ausbauen“** drücken. Das Auswählen oder Überfahren allein gibt kein Geld aus. Auch die rechte Werkzeugleiste führt zunächst zu dieser Bestätigung. Alternativ bleiben die ausführlichen Optionen nach einem Kartenklick rechts verfügbar. Escape oder × schließt den Ring. Auf dem Gemeinschaftsrasen dürfen alle Anlagen verbessern; im Beet nur die zugeteilte Person. Kein automatischer Kauf durch den Kartenklick. Stufe 2 kostet 30 Kronkorken, Stufe 3 kostet 60 Kronkorken. Auswahlmöglichkeiten unterscheiden sich je Werkzeug: zum Beispiel Reichweite oder Schaden, stärkere Versiegelung oder Schnellbau, größere Regenfläche oder längere Verlangsamung.

Pferdehaar und Klingel laufen nach ihrer angezeigten Zeit aus. **In der Planungsphase steht die Spielzeit still:** Pferdehaar, Klingel, Baubeginn, Einsturzfristen und Hilfe-Abklingzeit laufen erst während der nächsten Welle weiter. Die sechs Sekunden Vorwarnzeit nach der Freigabe zählen bereits als Spielzeit. Nur die ausdrücklich angebotene Laufzeitverbesserung verlängert diese Dauer. Die Luftebene bleibt eine spätere Erweiterung; diese Version konzentriert sich auf Untergrund und Oberfläche.

## Bierkasten und betrunkene Rückkehrer

Der Kasten enthält **20 einzeln sichtbare virtuelle Bierflaschen**. Leere Plätze bleiben sichtbar. Nur ein **oberirdischer** Gegner auf der Terrasse kann **eine Flasche** stehlen. Anschließend verschwindet er. Ein möglicher neuer Hügel am Terrassenrand kostet 2 Gartenleben; ist dieses Feld bereits beschädigt oder von einer Anlage belegt, entsteht weder ein weiterer Hügel noch ein zusätzlicher Schaden.

Jede gestohlene Flasche bringt **genau einen betrunkenen Cartoon-Rückkehrer in der nächsten Welle**. Dessen Typ wird am Wellenstart mit einer Gegenstrategie angekündigt. Die Rückkehrer werden in die normale Welle eingemischt; alle Rückkehrer einer Welle teilen einen Typ. Er wechselt gegenüber der vorigen Rückkehrer-Welle:

- **Zickzack-Zappel:** schneller, mit überraschenden Haken an der Oberfläche.
- **Tunnel-Tänzer:** kehrt nach dem Abtauchen schneller wieder an die Oberfläche zurück.
- **Polter-Offizier:** mehr Ausdauer und schnelleres Durchgraben von Geotextil.
- **Flaschenflitzer:** stoßweise Sprints zum Kasten.

Die Schlagfalle schaltet diese Spezialfähigkeiten aus. Sprenger, Netze und die passende Kombination beider Zielebenen helfen ebenfalls. Der Auftritt erhält einen eigenen Klang und eine Markierung.

**Letzte Welle:** Diebe aus Welle fünf erzeugen ein einziges **Nachspiel**, das der Gastgeber wie eine Welle startet. Es enthält nur diese Rückkehrer. Verluste im Nachspiel erzeugen keine weiteren Gegner; damit gibt es keine endlose Rückkehrerkette.

## Gewinnen, Geld verdienen und helfen

- **Familie gewinnt:** fünf Hauptwellen und gegebenenfalls das Nachspiel überstanden; mindestens ein Gartenleben und eine Flasche übrig.
- **Maulwürfe gewinnen sofort:** Gartenleben bei null **oder** Bierkasten leer.
- Abgewehrter normaler Gegner: **8 Kronkorken**, betrunkener Rückkehrer: **10 Kronkorken** für die gemeinsame Kasse.
- Jede bestandene Welle mit anschließender Baupause bringt **40 Kronkorken pro Person** Bonus.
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

Optional bei installiertem Node.js: `node test_frontend.cjs` prüft ohne Browser und ohne Netzwerk die UI-Verträge für Zeichnungsaufrufe, gemeinsame Rechte, Upgrade-Auswahl ohne Kauf, ausdrückliche Kaufbestätigung, Spaten-/Nachkaufanfragen, Randpositionen des Upgrade-Rings, Geotextil-Ziehaktion und feste Kommandoleiste.

## Designreferenzen

Für die Trennung der Upgrade-Varianten wurden die offiziellen Beschreibungen von [Kingdom Rush Frontiers](https://play.kingdomrush.com/kingdom-rush-frontiers) und [Bloons TD 6](https://store.steampowered.com/app/960090/Bloons_TD_6/) herangezogen. Der ringförmige Aufbau der FREYSE-Oberfläche ist eine eigene Umsetzung der gewünschten Bedienung; es werden keine fremden Grafiken oder Spielassets verwendet.

## Zusätzliche Prüfungen und Lizenzen

Optional bei installiertem Node.js: `node test_world3d.mjs` prüft die 3D-Geometrie, Projektion und Eingabezuordnung für 1.152 Gartenfeld-/Kamerakombinationen, Auswahl aller acht Anlagen, Anvisieren oberirdischer Gegner und der Tankstelle, wirkliche Tunnelspuren, sichtbare Ausbauteile, Unter-/Obergrundmodelle, Flaschenplätze, Effekte, Renderfehler-Fallback und Neustart. Es öffnet keinen Browser und erzeugt keine GPU-Ausgabe oder Screenshots.

`public/world3d.js` enthält die eigenen Modelle, Animationen, Beleuchtung und Kamera. `public/vendor/THREE-LICENSE.txt` enthält die MIT-Lizenz von Three.js. Es werden keine fremden Spielgrafiken, Modelle oder Musikaufnahmen übernommen.

## Server und Gastgeber sind zwei verschiedene Dinge

Der Mac führt den Netzwerkserver aus. Die erste Person, die einer leeren Lobby beitritt, bekommt die Spielleitung mit Wellen- und Neustartknopf. Der Port bestimmt nur die Spielinstanz, nicht die Spielleitung. Wenn jemand vor dem Weitergeben der Adresse schon beitritt, ist diese Person deshalb bereits Gastgeber. Alle müssen exakt dieselbe Adresse inklusive Port benutzen.
