/* Einführung und Hover-Hinweise der Portal-Demo. Speichert nichts im Browser. */
(function () {
  'use strict';

  var css = [
    '.demo-hinweis button.demo-hilfe-link{font:inherit;color:inherit;background:none;border:0;padding:0;text-decoration:underline;cursor:pointer;margin-left:.25rem}',
    '.demo-start{position:fixed;inset:0;z-index:1000;background:rgba(15,28,46,.55);display:flex;align-items:center;justify-content:center;padding:1rem}',
    '.demo-start[hidden]{display:none}',
    '.demo-start-karte{background:var(--m-card,#fff);color:var(--m-label,var(--text));border-radius:14px;max-width:560px;width:100%;max-height:calc(100vh - 2rem);overflow:auto;padding:1.5rem 1.5rem 1.25rem;box-shadow:0 20px 50px rgba(0,0,0,.3)}',
    '.demo-start-karte h2{font-size:1.25rem;line-height:1.3;margin:0 0 .5rem;color:var(--m-label,var(--primary))}',
    '.demo-start-karte p{font-size:.95rem;line-height:1.5;margin:0 0 .75rem}',
    '.demo-start-karte ul{list-style:none;margin:0 0 .9rem;padding:0;display:grid;gap:.45rem}',
    '.demo-start-karte li{font-size:.9rem;line-height:1.45;padding:.55rem .7rem;border:1px solid var(--m-sep,var(--border));border-radius:10px;background:var(--m-grouped,var(--bg))}',
    '.demo-start-karte li strong{color:var(--m-label,var(--primary))}',
    '.demo-start-karte .demo-klein{font-size:.8rem;color:var(--m-label2,var(--text-muted))}',
    '.demo-start-knopf{font:inherit;font-weight:600;background:var(--m-accent,var(--primary));color:#fff;border:0;border-radius:10px;padding:.65rem 1.2rem;cursor:pointer;width:100%}',
    '.demo-start-knopf:focus-visible{outline:3px solid #e8a33d;outline-offset:2px}',
    '.demo-tipp{position:fixed;z-index:1100;max-width:260px;background:#14233a;color:#fff;font-size:.8rem;line-height:1.4;padding:.5rem .65rem;border-radius:8px;box-shadow:0 6px 18px rgba(0,0,0,.25);pointer-events:none}',
    '.demo-tipp[hidden]{display:none}',
  ].join('\n');
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var start = document.createElement('div');
  start.className = 'demo-start';
  start.setAttribute('role', 'dialog');
  start.setAttribute('aria-modal', 'true');
  start.setAttribute('aria-labelledby', 'demo-start-titel');
  start.innerHTML =
    '<div class="demo-start-karte">' +
    '<h2 id="demo-start-titel">Willkommen in der Demo des Kundenportals</h2>' +
    '<p>So sieht das Portal aus, das dein Hotel bekommt. Du siehst alle Gespräche deines KI-Assistenten am Telefon und im Chat, was die Gäste wollten und was noch zu tun ist. Probier es einfach aus.</p>' +
    '<ul>' +
    '<li><strong>Übersicht:</strong> die Zahlen des Monats auf einen Blick.</li>' +
    '<li><strong>Gespräche:</strong> ein Gespräch anklicken und Zusammenfassung, erfasste Angaben und Wortlaut lesen. Suchen und filtern geht auch.</li>' +
    '<li><strong>Aufgaben:</strong> Rückrufwünsche von Gästen. Klick auf "Erledigt", dann ist die Aufgabe abgehakt.</li>' +
    '<li><strong>Verbrauch:</strong> Telefonminuten und Monatsbericht.</li>' +
    '<li><strong>Änderungswünsche:</strong> Du kannst eine Antwort des Assistenten verbessern lassen. Öffne dazu ein Gespräch und klicke auf "Antwort verbessern lassen".</li>' +
    '<li><strong>Einstellungen:</strong> Mail-Empfänger und Betriebsferien.</li>' +
    '</ul>' +
    '<p class="demo-klein">Alle Gespräche, Personen und Zahlen sind erfunden. Eingaben werden nicht gesendet und sind nach dem Neuladen weg. Am Computer erklärt ein kleiner Hinweis jeden Bereich, wenn du mit der Maus darüber fährst.</p>' +
    '<button type="button" class="demo-start-knopf" id="demo-start-ok">Los geht’s</button>' +
    '</div>';
  document.body.appendChild(start);

  var knopf = document.getElementById('demo-start-ok');
  var davor = null;

  function auf() {
    davor = document.activeElement;
    start.hidden = false;
    knopf.focus({ preventScroll: true });
    start.firstChild.scrollTop = 0;
  }

  function zu() {
    start.hidden = true;
    if (davor && davor.focus) davor.focus();
  }

  knopf.addEventListener('click', zu);
  start.addEventListener('click', function (e) { if (e.target === start) zu(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !start.hidden) zu();
  });

  var hinweis = document.querySelector('.demo-hinweis');
  if (hinweis) {
    var hoehe = function () { document.body.style.setProperty('--demo-hoehe', hinweis.offsetHeight + 'px'); };
    if (window.ResizeObserver) new ResizeObserver(hoehe).observe(hinweis);
    hoehe();
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'demo-hilfe-link';
    b.textContent = 'Was kann ich hier ausprobieren?';
    b.addEventListener('click', auf);
    hinweis.appendChild(document.createTextNode(' · '));
    hinweis.appendChild(b);
  }

  /* Hover-Hinweise. Die Liste ordnet Bereiche ihren Erklärungen zu. Gesucht wird
     beim Darüberfahren, damit auch neu gezeichnete Teile (Liste, Gespräch) gelten. */
  var TIPPS = [
    ['#reiter-uebersicht', 'Die wichtigsten Zahlen des Monats: Gespräche, gelöste Anfragen, offene Aufgaben und Telefonminuten.'],
    ['#reiter [data-seite=gespraeche]', 'Alle Gespräche des Telefon- und Chat-Assistenten, die neuesten oben.'],
    ['#reiter [data-seite=aufgaben]', 'Rückrufwünsche von Gästen. Die Zahl zeigt, wie viele noch offen sind.'],
    ['#reiter-verbrauch', 'Verbrauchte Telefonminuten und die Monatsberichte.'],
    ['#reiter-antraege', 'Änderungswünsche an den Assistenten und ihr Stand.'],
    ['#reiter-einstellungen', 'Mail-Empfänger für Aufgaben und Berichte sowie die Betriebsferien.'],
    ['#call-count', 'Anzahl der Gespräche in der aktuellen Auswahl.'],
    ['#suche', 'Sucht in Name, Titel und Zusammenfassung der Gespräche.'],
    ['.filter-btn', 'Zeigt nur Anrufe, nur Chats oder alles.'],
    ['#wahl-anliegen', 'Filtert nach dem, was der Gast wollte, zum Beispiel Buchungsanfrage oder Rückrufwunsch.'],
    ['#wahl-loesung', 'Zeigt nur Gespräche, die der Assistent lösen konnte, oder nur die offenen.'],
    ['.kurz-schalter', 'Sehr kurze Anrufe unter 10 Sekunden sind meist Fehlanrufe und stehen nur auf Wunsch in der Liste.'],
    ['.call-item', 'Klicken öffnet das Gespräch mit Zusammenfassung, erfassten Angaben und Wortlaut.'],
    ['.badge-geloest', 'Der Assistent konnte die Anfrage des Gastes lösen.'],
    ['.badge-nichtgeloest', 'Der Assistent konnte nicht alles beantworten. Im Gespräch steht, warum.'],
    ['.aufgabe-kopf-knopf', 'Hakt den Rückruf als erledigt ab. Der Stand gilt sofort im ganzen Portal.'],
    ['.angaben-box', 'Diese Angaben hat der Assistent während des Gesprächs erfasst, zum Beispiel Name, Reisedaten und Rückrufnummer.'],
    ['.begruendung-box', 'Hier erklärt die Auswertung, warum die Anfrage nicht gelöst wurde.'],
    ['#seite-aufgaben .abhaken-knopf', 'Hakt den Rückruf als erledigt ab. Danach rutscht er in die Liste der erledigten Aufgaben.'],
    ['.kachel-link', 'Springt zur Liste der offenen Aufgaben oder Anträge.'],
    ['.empf-neu', 'Neue Adresse eintragen. Im echten Portal bekommt sie zuerst eine Bestätigungs-Mail.'],
    ['.ferien-form', 'Von-bis-Datum eintragen: In dieser Zeit sagen Telefon- und Chat-Assistent den Gästen, dass das Hotel geschlossen ist.'],
    ['.header-right', 'Das Portal betreibt die Logik-Agentur.'],
  ];

  var tipp = document.createElement('div');
  tipp.className = 'demo-tipp';
  tipp.setAttribute('role', 'tooltip');
  tipp.hidden = true;
  document.body.appendChild(tipp);

  var aktuell = null;

  function suche(ziel) {
    for (var i = 0; i < TIPPS.length; i++) {
      var t = ziel.closest(TIPPS[i][0]);
      if (t) return { el: t, text: TIPPS[i][1] };
    }
    return null;
  }

  function setze(e) {
    var x = Math.min(e.clientX + 14, window.innerWidth - 274);
    var y = e.clientY + 18;
    if (y > window.innerHeight - 90) y = e.clientY - 70;
    tipp.style.left = Math.max(8, x) + 'px';
    tipp.style.top = Math.max(8, y) + 'px';
  }

  if (window.matchMedia && window.matchMedia('(hover: hover)').matches) {
    document.addEventListener('mouseover', function (e) {
      if (!start.hidden) return;
      var t = e.target.nodeType === 1 ? suche(e.target) : null;
      if (!t) { aktuell = null; tipp.hidden = true; return; }
      if (t.el !== aktuell) {
        aktuell = t.el;
        tipp.textContent = t.text;
        tipp.hidden = false;
      }
      setze(e);
    });
    document.addEventListener('mousemove', function (e) { if (!tipp.hidden) setze(e); });
    document.addEventListener('mouseleave', function () { aktuell = null; tipp.hidden = true; });
    document.addEventListener('click', function () { aktuell = null; tipp.hidden = true; });
  }

  auf();
})();
