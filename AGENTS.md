# Laufende Spiel- und Serversitzungen

Auf ausdrücklichen Nutzerwunsch: Keine laufende Server- oder Spielsitzung ohne vorherige Rücksprache und Zustimmung beenden oder neu starten. Diese Regel gilt auch bei Updates und Fehlerbehebungen.

Vor einem genehmigten Neustart den erfolgreichen, lesbaren Spielstand prüfen. Bei fehlgeschlagener Sicherung oder Migration abbrechen und die Sitzung weiterlaufen lassen. Ein Neustartversuch ist niemals ein Grund, einen ungesicherten Prozess zu beenden.

UI-Prüfungen verwenden einen getrennten Testgarten und verändern nicht die echte Runde. Flüchtige In-Process-Testfixtures sind keine Benutzersitzungen.

# Versionskontrolle

Auf ausdrücklichen Nutzerwunsch jede abgeschlossene Änderung nach passenden Prüfungen committen. Auch Änderungen an Dokumentation und Projektanweisungen einschließen. Den Commit im Abschluss nennen. Nicht automatisch pushen. Lokale Spielstände, Anmeldedaten, private Audio-Fortsetzungsdateien und temporäre Testausgaben nicht committen.
