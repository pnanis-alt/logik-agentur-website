# Umami-Zaehlskript aktualisieren

**Stand:** 27.11.2026 (Abschnitt "Abspecken" neu)
**Gilt fuer:** `assets/umami.js` in diesem Repo

## Warum das Skript hier liegt

Frueher hat jede Seite dieser Website das Zaehlskript direkt vom Statistikserver
`stats.logik-agentur.de` geladen. Damit lief auf jeder Seite fremder Code, den der
Statistikserver bestimmt. Wer diesen Server uebernimmt, haette Code im Namen der
Website ausfuehren koennen: Formulare mitlesen, Besucher umleiten, alles.

Seit dem 24.08.2026 liegt eine feste Kopie des Skripts im Repo und wird von
GitHub Pages ausgeliefert. Der Statistikserver bekommt nur noch die fertigen
Messmeldungen (`data-host-url`). Aus einem moeglichen Totalschaden werden im
schlimmsten Fall falsche Besuchszahlen.

Hintergrund: Sicherheitsbericht `~/docs/security/bericht-website-audit-2026-08-19.md`,
Punkt P1-4.

## Abspecken: drei Stellen sind bewusst entfernt

Seit dem 27.11.2026 ist die Kopie gegenueber dem Original vom Server veraendert.
Drei Abfragen am Geraet des Besuchers sind herausgenommen:

1. Bildschirmgroesse (`screen`)
2. Browser-Sprache (`navigator.language`)
3. Blick in den Browser-Speicher (`localStorage`, Schluessel `umami.disabled`)

Grund: Nach § 25 TDDDG braucht jedes aktive Auslesen vom Geraet eine Einwilligung,
also ein Banner. Ohne diese drei Abfragen schickt das Skript nur Seitenadresse,
Seitentitel und verweisende Seite. Browser, Betriebssystem und Geraetetyp ermittelt
der Server aus der Browser-Kennung, die ohnehin mitkommt. Die Pruefung auf
"Do Not Track" bleibt drin, sie dient nur dem Widerspruch des Besuchers.
Pruefergebnis und Abwaegung: `ai-agency-clients-`, Datei
`docs/legal/entwuerfe-2026-06-23/stack-uebersicht-und-vvt.md`, Eintrag 2a.2.
Die Datenschutzerklaerung (Abschnitt 6, ab Version 2.5.4) beschreibt genau diesen
Zustand. **Wer eine ungekuerzte Kopie einspielt, macht die Datenschutzerklaerung
falsch.**

## Der Preis dafuer

Die Kopie altert nicht mit. Wird Umami auf dem Server aktualisiert, bringt das neue
Umami oft auch ein neues Zaehlskript mit. Die Kopie hier bleibt dann alt. Meist ist
das harmlos, kann aber dazu fuehren, dass neue Umami-Funktionen nicht greifen oder
im Extremfall gar nicht mehr gezaehlt wird.

**Deshalb: nach jedem Umami-Update auf dem Server diesen Ablauf durchgehen.**

## Aktueller Stand der Kopie

| Feld | Wert |
|---|---|
| Heruntergeladen am | 24.08.2026 |
| Quelle | `https://stats.logik-agentur.de/script.js` |
| Original vom Server: Groesse | 4655 Bytes |
| Original vom Server: Pruefsumme (SHA-256) | `1ad1145d19d4558c20f5469ca4a5fc50a1a46f860858c9c91bfcd56fd29a522a` |
| `last-modified` des Servers | Wed, 24 Jun 2026 23:36:36 GMT |
| Abgespeckt am | 27.11.2026 |
| Kopie im Repo: Groesse | 4527 Bytes |
| Kopie im Repo: Pruefsumme (SHA-256) | `9fa93bda0b43891f1860c591af8614665c8ea0565e296ff21d052362cebf05a6` |

Der Vergleich im naechsten Abschnitt nimmt immer die Pruefsumme des **Originals**.

## Ablauf: pruefen, ob sich etwas geaendert hat

Ein Befehl. Er laedt das aktuelle Skript vom Server und vergleicht es mit der Kopie.

```
curl -sS "https://stats.logik-agentur.de/script.js" | shasum -a 256
```

Kommt die gleiche Pruefsumme heraus wie in der Tabelle oben, ist nichts zu tun.
Kommt eine andere heraus, weiter mit dem naechsten Abschnitt.

## Ablauf: Kopie erneuern

```
cd "/Users/pantelis/Logik Agentur/Werkzeuge/logik-agentur-website"
git checkout main
git pull
curl -sS -o assets/umami.js "https://stats.logik-agentur.de/script.js"
shasum -a 256 assets/umami.js
wc -c assets/umami.js
```

Danach:

1. **Abspecken** wie im Abschnitt oben: Bildschirmgroesse, Sprache und
   `localStorage` aus dem Skript entfernen, ohne die Do-Not-Track-Pruefung anzufassen.
   Danach muessen beide Befehle passen:
   `node --check assets/umami.js` ohne Fehler und
   `grep -c -E "localStorage|screen|language" assets/umami.js` ergibt `0`.
   Laesst sich das neue Skript nicht so kuerzen, **nicht committen**, alte Kopie
   behalten und die Datenschutzerklaerung neu pruefen.
2. Pruefsumme und Groesse von Original und gekuerzter Kopie sowie das heutige Datum
   oben in die Tabelle eintragen.
3. Pruefen, dass das Skript noch `data-host-url` versteht:
   `grep -c "host-url" assets/umami.js` muss `1` ergeben. Ergibt es `0`, **nicht
   committen** und erst klaeren, wie die neue Umami-Fassung konfiguriert wird.
4. Committen und pushen.
5. Nach ein bis zwei Minuten auf `https://logik-agentur.de` gehen, Seite neu laden,
   dann in Umami unter "Realtime" nachsehen, ob der eigene Besuch ankommt.

## Wenn gar nichts mehr gezaehlt wird

Der haeufigste Grund ist, dass der Statistikserver die Messmeldungen nicht mehr
von der Website annimmt. Pruefen mit:

```
curl -sS -i -X OPTIONS "https://stats.logik-agentur.de/api/send" \
  -H "Origin: https://logik-agentur.de" \
  -H "Access-Control-Request-Method: POST" | grep -i "access-control-allow-origin"
```

Erwartet wird eine Zeile mit `access-control-allow-origin`. Fehlt sie, muss der
Statistikserver angepasst werden, nicht diese Website.

## Wiedervorlage

Dieser Punkt steht als **C2b** in `~/docs/security/offene-punkte.md` und wird bei
jedem Umami-Update auf dem Server faellig.
