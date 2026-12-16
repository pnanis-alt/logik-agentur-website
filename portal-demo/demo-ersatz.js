/* Ersatz für die Portal-Schnittstelle der Demo. Jeder Abruf unter /api/ wird hier
   im Browser beantwortet. Es gibt kein Netz, keinen Speicher im Browser und keine Cookies:
   Änderungen leben nur im Arbeitsspeicher der Seite. */
(function () {
  'use strict';

  var D = window.DEMO_DATEN;
  var echtesFetch = window.fetch.bind(window);
  var z = D.erzeuge(Date.now());
  var MAIL_MUSTER = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var THEMEN = {
    antwort_falsch: 'Antwort war falsch',
    antwort_fehlte: 'Antwort fehlte',
    nicht_verstanden: 'Assistent hat nicht verstanden',
    weiterleitung_falsch: 'Weiterleitung oder Rückruf falsch',
    sonstiges: 'Sonstiges',
  };
  var LISTEN = {
    aufgaben: 'Aufgaben-Mails mit Rückrufwünschen',
    berichte: 'Verbrauchswarnung und Monatsbericht',
  };

  function antwort(code, rumpf) {
    return new Response(JSON.stringify(rumpf), {
      status: code,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  function fehler(code, text) { return antwort(code, { error: text }); }

  function ohneInnenleben(g) {
    var k = {};
    Object.keys(g).forEach(function (n) {
      if (n !== 'transcript' && n !== 'telefon' && n.charAt(0) !== '_') k[n] = g[n];
    });
    return k;
  }

  function einzeln(g) {
    var k = {};
    Object.keys(g).forEach(function (n) { if (n.charAt(0) !== '_') k[n] = g[n]; });
    return k;
  }

  function gespraech(id) {
    for (var i = 0; i < z.gespraeche.length; i++) {
      if (z.gespraeche[i].call_id === id) return z.gespraeche[i];
    }
    return null;
  }

  function enthaelt(text, q) {
    return String(text || '').toLowerCase().indexOf(q) !== -1;
  }

  function liste(params) {
    var q = (params.get('q') || '').trim().toLowerCase();
    var anl = params.get('anliegen') || '';
    var los = params.get('loesung') || '';
    var treffer = z.gespraeche.filter(function (g) {
      if (q && !(enthaelt(g.title, q) || enthaelt(g.summary, q) || enthaelt(g.guest_name, q) || enthaelt(g.category, q))) return false;
      if (anl && g.category !== anl) return false;
      if (los === 'geloest' && g.loesung !== 'geloest') return false;
      if (los === 'nicht_geloest' && g.loesung !== 'nicht_geloest') return false;
      if (los === 'offene_frage' && !String(g.felder.unbeantwortete_frage || '').trim()) return false;
      return true;
    });
    treffer.sort(function (a, b) { return b.timestamp - a.timestamp; });
    return antwort(200, { calls: treffer.map(ohneInnenleben), next_cursor: null, has_more: false });
  }

  function aufgabeAnsicht(a) {
    var g = gespraech(a.call_id);
    var ende = Date.parse(a.erstellt);
    return {
      call_id: a.call_id,
      status: a.status,
      erstellt: a.erstellt,
      erledigt_am: a.erledigt_am,
      erledigt_von: a.erledigt_von,
      alt: a.status === 'offen' && Date.now() - ende > 24 * 3600000,
      gespraech_vorhanden: Boolean(g),
      gespraech_stand: g ? 'ok' : 'abgelaufen',
      zeitpunkt: g ? g.timestamp : null,
      kanal_label: g ? g.kanal_label : null,
      anliegen: g ? g.category : null,
      name: g ? g.guest_name : null,
      rueckrufnummer: g ? g.felder.rueckrufnummer || null : null,
    };
  }

  function offeneAufgaben() {
    return z.aufgaben.filter(function (a) { return a.status === 'offen'; }).length;
  }

  function offeneAntraege() {
    return z.antraege.filter(function (a) { return a.status === 'offen' || a.status === 'in_arbeit'; }).length;
  }

  function minutenVon(gespraeche) {
    var sek = 0;
    gespraeche.forEach(function (g) { if (g.kanal === 'anruf') sek += g.duration_sec; });
    return Math.round(sek / 60);
  }

  function verbrauch() {
    var anrufe = z.gespraeche.filter(function (g) { return g.kanal === 'anruf'; }).length;
    var chats = z.gespraeche.length - anrufe;
    var aktuell = { monat: z.monat, minuten: minutenVon(z.gespraeche), anrufe: anrufe, chats: chats, kurz: 0 };
    var berichte = {};
    berichte[z.vormonat] = {
      zahlen: {
        kontakte: z.bericht.kontakte, anrufe: z.bericht.anrufe, chats: z.bericht.chats,
        uebergaben: z.bericht.uebergaben, minuten: z.bericht.minuten, kurz: z.bericht.kurz,
        fair_use_minuten: null, fair_use_anteil: null,
      },
      versandt: new Date(Date.parse(z.heute.slice(0, 7) + '-01T08:00:00Z')).toISOString(),
    };
    return {
      aktuell: aktuell,
      verlauf: z.verlauf.concat([aktuell]),
      fair_use_minuten: null,
      mindestdauer_sek: 10,
      stand: new Date(z.jetzt).toISOString(),
      vollstaendig: true,
      warnungen: null,
      berichte: berichte,
      letzter_lauf: null,
    };
  }

  function inMinuten(hhmm) {
    var t = hhmm.split(':');
    return Number(t[0]) * 60 + Number(t[1]);
  }

  function uebersicht() {
    var alle = z.gespraeche;
    var anrufe = alle.filter(function (g) { return g.kanal === 'anruf'; });
    var bewertet = alle.filter(function (g) { return g.bewertung && g.bewertung.anfrage_gelst; });
    var geloest = bewertet.filter(function (g) { return g.bewertung.anfrage_gelst.result === 'success'; });
    var ausserhalb = anrufe.filter(function (g) {
      var p = D.teile(g.timestamp * 1000);
      var m = p.h * 60 + p.min;
      return !z.rezeptionszeiten.some(function (f) { return m >= inMinuten(f.von) && m < inMinuten(f.bis); });
    });
    var zaehler = {};
    alle.forEach(function (g) { zaehler[g.category] = (zaehler[g.category] || 0) + 1; });
    var anliegen = Object.keys(zaehler).map(function (n) { return { name: n, anzahl: zaehler[n] }; })
      .sort(function (a, b) { return b.anzahl - a.anzahl; });
    var v = z.vormonatBisHeute;
    var bis = new Date(z.jetzt);
    bis.setUTCMonth(bis.getUTCMonth() - 1);
    return {
      stand: new Date(z.jetzt).toISOString(),
      monat: z.monat,
      vormonat_bis: bis.toISOString(),
      anliegen_tage: 30,
      anbieter: {
        fehler: null,
        unvollstaendig: false,
        gespraeche: { aktuell: alle.length, vormonat: v.gespraeche, anrufe: anrufe.length, chats: alle.length - anrufe.length },
        geloest: {
          aktuell: {
            geloest: geloest.length, bewertet: bewertet.length, ohne_bewertung: alle.length - bewertet.length,
            anteil: bewertet.length ? Math.round((geloest.length / bewertet.length) * 100) : null,
          },
          vormonat: {
            geloest: v.geloest, bewertet: v.bewertet, ohne_bewertung: 0,
            anteil: Math.round((v.geloest / v.bewertet) * 100),
          },
        },
        ausserhalb: {
          zustand: 'ok', anrufe: anrufe.length, ausserhalb: ausserhalb.length,
          anteil: anrufe.length ? Math.round((ausserhalb.length / anrufe.length) * 100) : 0,
        },
        anliegen: anliegen,
        minuten: { minuten: minutenVon(alle), fair_use_minuten: null, anteil: null },
      },
      offen: { fehler: null, aufgaben: offeneAufgaben(), antraege: offeneAntraege() },
    };
  }

  function antraegeAnsicht() {
    return {
      antraege: z.antraege.slice().sort(function (a, b) { return b.nummer - a.nummer; }),
      arten: ['fehler', 'wunsch'],
      themen: THEMEN,
      text_max: 1000,
      stand: new Date(z.jetzt).toISOString(),
    };
  }

  function antragAnlegen(r) {
    var callId = typeof r.call_id === 'string' ? r.call_id : '';
    if (!gespraech(callId)) return fehler(400, 'Ungueltige Gespraechskennung');
    if (r.art !== 'fehler' && r.art !== 'wunsch') return fehler(400, 'Bitte Fehler oder Wunsch waehlen');
    if (!Object.prototype.hasOwnProperty.call(THEMEN, r.thema)) return fehler(400, 'Bitte ein Thema waehlen');
    var was = String(r.was_passiert || '').trim();
    var soll = String(r.soll_antwort || '').trim();
    if (was.length > 1000 || soll.length > 1000) return fehler(400, 'Freitext zu lang, hoechstens 1000 Zeichen');
    if (r.thema === 'sonstiges' && !was) return fehler(400, 'Bei Sonstiges bitte kurz beschreiben, was passiert ist');
    z.antraegeZaehler += 1;
    var jetzt = new Date().toISOString();
    z.antraege.push({
      nummer: z.antraegeZaehler, call_id: callId, erstellt: jetzt, art: r.art, thema: r.thema,
      thema_label: THEMEN[r.thema], was_passiert: was || null, soll_antwort: soll || null,
      freitext_geloescht: null, status: 'offen', status_am: jetzt, rueckmeldung: null,
    });
    return antwort(201, { nummer: z.antraegeZaehler, status: 'offen' });
  }

  function einstellungenAnsicht() {
    return {
      zustand: 'ok',
      listen: { aufgaben: z.mailAufgaben.slice(), berichte: z.mailBerichte.slice() },
      namen: LISTEN,
      max_adressen: 5,
      gueltig_stunden: 48,
      mails_heute_frei: 10,
    };
  }

  function einstellungenAendern(r) {
    if (!r || typeof r.adresse !== 'string') return fehler(400, 'Ungueltige Mailadresse');
    var adresse = r.adresse.trim().toLowerCase();
    if (typeof r.liste !== 'string' || !Object.prototype.hasOwnProperty.call(LISTEN, r.liste)) return fehler(400, 'Unbekannte Liste');
    if (r.aktion !== 'hinzufuegen' && r.aktion !== 'entfernen') return fehler(400, 'Unbekannte Aktion');
    if (adresse.length > 254 || !MAIL_MUSTER.test(adresse)) return fehler(400, 'Ungueltige Mailadresse');
    var feld = r.liste === 'aufgaben' ? 'mailAufgaben' : 'mailBerichte';
    var eintraege = z[feld];
    var stelle = -1;
    eintraege.forEach(function (e, i) { if (e.adresse === adresse) stelle = i; });
    if (r.aktion === 'hinzufuegen') {
      if (stelle !== -1) return fehler(400, 'Diese Adresse steht schon auf der Liste');
      if (eintraege.length >= 5) return fehler(400, 'Hoechstens 5 Adressen je Liste');
      eintraege.push({ adresse: adresse, status: 'wartet', bis: new Date(Date.now() + 48 * 3600000).toISOString(), mail_ok: true });
    } else {
      if (stelle === -1) return fehler(400, 'Diese Adresse steht nicht auf der Liste');
      if (r.liste === 'aufgaben' && eintraege.length === 1) return fehler(400, 'Mindestens eine Adresse muss bleiben');
      eintraege.splice(stelle, 1);
    }
    var a = einstellungenAnsicht();
    a.mail_ok = true;
    return antwort(200, a);
  }

  function tagPlus(tag, n) {
    var t = tag.split('-');
    var d = new Date(Date.UTC(+t[0], +t[1] - 1, +t[2] + n));
    return d.getUTCFullYear() + '-' + D.zweistellig(d.getUTCMonth() + 1) + '-' + D.zweistellig(d.getUTCDate());
  }

  function tagDe(s) { return s.split('-').reverse().join('.'); }

  function ferienAnsicht() {
    var f = z.ferien;
    var phase = !f ? 'keine' : z.heute < f.von ? 'geplant' : z.heute > f.bis ? 'vorbei' : 'aktiv';
    var danach = f ? tagDe(tagPlus(f.bis, 1)) : '';
    return {
      eingerichtet: true,
      heute: z.heute,
      max_tage: 60,
      zustand: 'ok',
      phase: phase,
      ferien: f ? { von: f.von, bis: f.bis } : null,
      satz: f ? 'Aktuelle Hinweise des Hotels: Betriebsferien. Das Hotel ist vom ' + tagDe(f.von)
        + ' bis einschließlich ' + tagDe(f.bis) + ' geschlossen. Erste mögliche Anreise: ' + danach
        + '. Ab dem ' + danach + ' ist das Team wieder persönlich erreichbar.' : null,
      uebertragung: 'bestaetigt',
      bestaetigt_am: null,
    };
  }

  function ferienAendern(r) {
    if (r && r.aktion === 'entfernen') {
      z.ferien = null;
      return antwort(200, ferienAnsicht());
    }
    if (!r || r.aktion !== 'speichern') return fehler(400, 'Unbekannte Aktion');
    var ok = /^\d{4}-\d{2}-\d{2}$/;
    if (!ok.test(r.von || '') || !ok.test(r.bis || '')) return fehler(400, 'Bitte zwei gültige Daten angeben');
    if (r.von > r.bis) return fehler(400, 'Der erste Ferientag liegt nach dem letzten');
    if (r.bis < z.heute) return fehler(400, 'Der letzte Ferientag liegt in der Vergangenheit');
    var tage = Math.round((Date.parse(r.bis) - Date.parse(r.von)) / 86400000) + 1;
    if (tage > 60) return fehler(400, 'Höchstens 60 Tage am Stück');
    z.ferien = { von: r.von, bis: r.bis };
    return antwort(200, ferienAnsicht());
  }

  function abhaken(r) {
    var id = r && typeof r.call_id === 'string' ? r.call_id : '';
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(id)) return fehler(400, 'Ungueltige Gespraechskennung');
    var treffer = z.aufgaben.filter(function (a) { return a.call_id === id; })[0];
    if (!treffer) return fehler(404, 'Aufgabe nicht gefunden');
    if (treffer.status === 'erledigt') return antwort(200, { status: 'schon_erledigt' });
    treffer.status = 'erledigt';
    treffer.erledigt_am = new Date().toISOString();
    treffer.erledigt_von = 'Demo';
    return antwort(200, { status: 'erledigt' });
  }

  function lies(init) {
    try { return JSON.parse((init && init.body) || '{}'); } catch (e) { return null; }
  }

  function bearbeite(adresse, init) {
    var u = new URL(adresse, location.href);
    var pfad = u.pathname;
    var post = Boolean(init && init.method && init.method.toUpperCase() === 'POST');

    if (pfad === '/api/me') {
      return antwort(200, { kunde: 'Hotel Nanis', kunde_id: 'demo', rolle: 'chef', agentur: false, anzeige: { person: 'gast', logo: 'logo-nanis.jpg' }, anliegen: z.anliegen, aufbewahrung_tage: 90 });
    }
    if (pfad === '/api/calls') return liste(u.searchParams);
    var m = /^\/api\/calls\/([A-Za-z0-9_-]{1,64})$/.exec(pfad);
    if (m) {
      var g = gespraech(m[1]);
      return g ? antwort(200, einzeln(g)) : fehler(404, 'Nicht gefunden');
    }
    if (pfad === '/api/aufgaben') {
      return antwort(200, { aufgaben: z.aufgaben.map(aufgabeAnsicht), stand: new Date(z.jetzt).toISOString(), alt_ab_stunden: 24 });
    }
    if (pfad === '/api/aufgaben/abhaken' && post) return abhaken(lies(init));
    if (pfad === '/api/verbrauch') return antwort(200, verbrauch());
    if (pfad === '/api/uebersicht') return antwort(200, uebersicht());
    if (pfad === '/api/antraege') return post ? antragAnlegen(lies(init) || {}) : antwort(200, antraegeAnsicht());
    if (pfad === '/api/einstellungen') return post ? einstellungenAendern(lies(init)) : antwort(200, einstellungenAnsicht());
    if (pfad === '/api/betriebsferien') return post ? ferienAendern(lies(init)) : antwort(200, ferienAnsicht());
    return fehler(404, 'Nicht gefunden');
  }

  window.fetch = function (eingabe, init) {
    var adresse = typeof eingabe === 'string' ? eingabe : (eingabe && eingabe.url) || '';
    var pfad = new URL(adresse, location.href).pathname;
    if (pfad.indexOf('/api/') === 0) {
      return Promise.resolve(bearbeite(adresse, init));
    }
    return echtesFetch(eingabe, init);
  };
})();
