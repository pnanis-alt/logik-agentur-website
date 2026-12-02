# Umbau nach der Auswertung vom 01.12.2026

Stand 02.12.2026. **Live seit 02.12.2026** (main bis Commit 762116d, Pages-Build erfolgreich, live geprüft). Der Arbeitszweig `webseite-auswertung-2026-12` ist gelöscht.
Grundlage: externe Auswertung `logik-agentur-website-auswertung.md` (lag in Pantelis' Downloads).

## Vorgaben von Pantelis

* Einstiegspreise auf der Seite: Einrichtung ab 799 €, laufender Betrieb ab 199 € im Monat (zuerst 149 € genannt, dann auf 199 € geändert). Netto, nur B2B.
* Die frühere Regel "Preis wird auf der Seite gar nicht erwähnt" (16.09.2026) ist damit aufgehoben.
* Viele Inhalte auf Unterseiten statt einer langen Seite.

## Was umgesetzt ist

| Punkt der Auswertung | Umsetzung |
|---|---|
| 1 Hero reduzieren | Eine Aussage: "Der KI-Telefonassistent für kleine und mittlere Betriebe." Kurzer Text, Demo-Nummer, ein Knopf |
| 2 Testanruf-Knopf kräftig | Voller Akzent, Weiß auf #B54C14 hat 5,24 zu 1, helle Kante gegen das dunkle Blau |
| 3 Mobil Demo-Nummer oben | Bei 390 x 844 px endet die Nummer bei 519 px, der Knopf bei 577 px, also im ersten Bildschirm |
| 4 Chat-Knopf | Ruht auf allen Breiten, solange der obere Bereich oder das Menü offen ist. Am Handy nur runder Knopf |
| 5 Einstiegspreis | Im Hero und im neuen Abschnitt "Was es kostet" |
| 6 Text halbieren | Startseite 5.115 sichtbare Zeichen statt rund 17.000 |
| 7 Technik, Datenschutz, Branchen | Eigene Seiten `technik.html` und `branchen.html` |
| 8 Telefon als Einstieg | Hauptmodul auf der Startseite, alle Module auf `leistungen.html` |
| 9 Erstgespräch zwei- bis dreimal | Startseite: Kopfzeile, Abschluss, Fußzeile. Je-Modul-Links nur noch auf `leistungen.html` |
| 13 Hero-Text heller | 92 % statt 76 % Weiß |
| 14 Kopfzeile flacher | Logo 44 / 52 / 60 px statt 64 / 80 / 112 px, ohne Claim und ohne Wellen-Naht. Kopfzeile am Rechner 77 px statt rund 180 px |
| 15 Abwechslung | Preise als Kacheln, Ablauf als Zeitleiste, Über mich mit Zitat und Pressekarte |
| 16 "Anbieterübersicht auf Nachfrage" | Ersetzt durch: Liste der Unter-Auftragsverarbeiter gehört zum AVV, kommt mit den Vertragsunterlagen vor der Unterschrift |
| 17 Vertretung | Neue Frage auf `fragen.html`, nur mit Fakten aus den AGB (automatische Weiterleitung bei Ausfall, Support werktags 9 bis 18 Uhr) |

Höhe der Startseite: am Rechner 5,8 Bildschirme statt rund 12, am Handy 10,5 statt rund 22. Den größten Teil am Handy nimmt der Rechner ein, der laut Auswertung bleiben soll.

## Offen, braucht Material oder eine Entscheidung von Pantelis

1. **Zahlen aus dem Hotel** (Punkt 10), etwa angenommene Anrufe pro Monat. Nicht eingebaut, keine Zahlen erfunden.
2. **Kundenstimme** (Punkt 11). Es gibt noch keine. Frühere Entscheidung: keine Kundenreferenzen auf der Startseite. Bei der ersten echten Stimme neu entscheiden.
3. **Zeitungsausschnitt und Betriebsfotos** (Punkt 12). Der Artikel ist nur verlinkt, weil Text und Bild beim Verlag liegen. Ein Ausschnitt bräuchte die Erlaubnis des Verlags.
4. **Vertretung bei Krankheit und Urlaub** (Punkt 17). Die neue Frage beantwortet nur Ausfall der Technik und Supportzeiten. Wer bei längerer Abwesenheit Änderungen einpflegt, steht nirgends. Antwort von Pantelis nötig.
5. **Erledigt 02.12.2026: Demo-Assistenten nennen die Preise.** Telefon-Demo und Chat nennen ab 799 € und ab 199 € im Monat wie die Seite. Der Website-Chat läuft seit 02.12.2026 über den ElevenLabs-Chat-Agenten (Prompt v1.8), Famulor ist von der Seite entfernt (Commit 8dbf109, Datenschutz 2.6.0).
6. **Gesprächskarte im Hero**: Der Assistent sagt dort, das Erstgespräch sei kostenfrei. Das bleibt richtig.
7. **Preis knapp über der Untergrenze**: 199 € liegen über der internen Untergrenze für einen kleinen Kunden mit Vertriebspartner (Rechenstand 26.11.2026, Repo `ai-agency-clients-`, `docs/preise/`). Die Angebotsregel dort ist noch nicht beschlossen.

## Nicht angefasst

Datenschutzerklärung, AGB, Impressum, Presse-Seite, Rechner, Gesprächskarte, Demo-Nummer, Testanruf-Fenster.

## Nach dem Livegang (02.12.2026)

* Erledigt: Freigabe Pantelis, Merge und Push, alle vier Unterseiten liefern 200, `docs/` und `CLAUDE.md` liefern 404, Handy-Ansicht live geprüft.
* Hero nach Rückmeldung Pantelis geändert: Überschrift "Der KI-Telefonassistent, der rangeht, wenn du nicht kannst.", Fälle als Häkchen-Liste.
* Erledigt 02.12.2026: Sitemap in der Google Search Console neu eingereicht (Status erfolgreich, Google erkennt 10 statt 6 Seiten). Indexierung beantragt für Startseite, leistungen.html, branchen.html, technik.html und fragen.html. Erste Daten brauchen einige Tage.
* Offen: Punkt 5 oben, Demo-Assistenten auf die Preise angleichen.
