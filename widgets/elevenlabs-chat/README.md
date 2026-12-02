# ElevenLabs-Chat-Widget (feste Kopie)

Quelle: npm-Paket `@elevenlabs/convai-widget-embed` Version 0.29.0 (MIT, siehe `LICENSE`), Datei `dist/index.js`.
Abgelegt am 02.12.2026, damit die Seite nichts von unpkg nachlaedt und die Version fest ist.

Zwei Aenderungen gegenueber dem Original, beide Datenschutz:

1. Die Zeile `@import "https://fonts.googleapis.com/css2?family=Inter..."` ist entfernt (DEC-009, Schriften nur lokal). Das Widget nutzt dann die Schrift der Seite.
2. FingerprintJS im Widget: Standardwert `monitoring:r=!0` auf `monitoring:r=!1` gesetzt, damit keine Meldung an m1.openfpcdn.io geht. Zusaetzlich setzt `index.html` das Attribut `user-id` mit einer Zufallskennung pro Seitenaufruf. Dadurch berechnet das Widget gar keinen Geraete-Fingerabdruck und speichert keine dauerhafte Kennung.

Aktualisieren: neue Version per `npm pack @elevenlabs/convai-widget-embed@<version>` holen, beide Aenderungen erneut anwenden und mit `grep -o "https://[a-zA-Z0-9.-]*" <datei> | sort -u` pruefen, welche fremden Adressen neu dazukommen.
