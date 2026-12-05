/* Beispieldaten der Portal-Demo. Alles erfunden. */
(function () {
  'use strict';

  var ZEIT = 'Europe/Berlin';

  function teile(ms) {
    var f = new Intl.DateTimeFormat('en-CA', {
      timeZone: ZEIT, hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
    });
    var o = {};
    f.formatToParts(new Date(ms)).forEach(function (p) { o[p.type] = p.value; });
    return { j: +o.year, m: +o.month, t: +o.day, h: +o.hour, min: +o.minute };
  }

  function zweistellig(n) { return (n < 10 ? '0' : '') + n; }

  function tagText(ms) {
    var p = teile(ms);
    return p.j + '-' + zweistellig(p.m) + '-' + zweistellig(p.t);
  }

  function monatText(ms) {
    var p = teile(ms);
    return p.j + '-' + zweistellig(p.m);
  }

  /* Beginn des laufenden Monats in Berliner Zeit, als Zeitstempel in Millisekunden. */
  function monatsanfang(ms) {
    var p = teile(ms);
    var start = Date.UTC(p.j, p.m - 1, 1, 0, 0, 0);
    for (var h = -2; h <= 1; h++) {
      var kandidat = start + h * 3600000;
      var q = teile(kandidat);
      if (q.t === 1 && q.h === 0 && q.min === 0) return kandidat;
    }
    return start;
  }

  function monatVerschieben(monat, delta) {
    var t = monat.split('-');
    var d = new Date(Date.UTC(+t[0], +t[1] - 1 + delta, 1));
    return d.getUTCFullYear() + '-' + zweistellig(d.getUTCMonth() + 1);
  }

  /* Vorlagen der acht Gespräche. vor = Minuten vor jetzt, dauer in Sekunden. */
  var VORLAGEN = [
    {
      nr: 1, kanal: 'anruf', vor: 55, dauer: 152, anliegen: 'Buchungsanfrage', loesung: 'geloest',
      name: 'Sabine Kortmann', anrufer: '0171 39200 11',
      titel: 'Zimmeranfrage für zwei Personen',
      zusammenfassung: 'Der Nutzer fragt nach einem Doppelzimmer für drei Nächte. Der Assistent nimmt Zeitraum, Personenzahl und Zimmerwunsch auf und erklärt, dass das Team die Verfügbarkeit prüft und die Anfrage bestätigt.',
      felder: { guest_name: 'Sabine Kortmann', check_in_date: { tage: 35 }, check_out_date: { tage: 38 }, number_of_adults: '2', room_type_preference: 'Doppelzimmer', anruf_anliegen: 'Buchungsanfrage', nummer_erfasst: 'ja', kanal_gewaehlt: 'Telefon', rueckrufnummer: '0171 39200 11' },
      verlauf: [
        ['agent', 'Guten Tag, hier ist der KI-Assistent des Hotels Nanis. Wie kann ich helfen?'],
        ['user', 'Hallo, ich möchte gern ein Zimmer für uns zwei anfragen.'],
        ['agent', 'Sehr gern. Für welchen Zeitraum möchten Sie anreisen?'],
        ['user', 'In gut fünf Wochen, drei Nächte.'],
        ['agent', 'Möchten Sie ein Doppelzimmer?'],
        ['user', 'Ja, ein Doppelzimmer wäre schön.'],
        ['agent', 'Danke. Darf ich Ihren Namen und eine Nummer für die Rückmeldung notieren?'],
        ['user', 'Sabine Kortmann, null eins sieben eins, drei neun zwei null null, eins eins.'],
        ['agent', 'Danke, Frau Kortmann. Ich habe alles notiert. Das Team prüft die Verfügbarkeit und meldet sich bei Ihnen. Einen schönen Tag!'],
      ],
    },
    {
      nr: 2, kanal: 'anruf', vor: 190, dauer: 88, anliegen: 'Informationsfrage', loesung: 'geloest',
      name: 'Jens Wiegand', anrufer: '0171 39200 22',
      titel: 'Frage zum Parkplatz',
      zusammenfassung: 'Der Nutzer fragt, ob er mit dem Auto anreisen kann und ob es Parkplätze gibt. Der Assistent beantwortet die Frage. Weitere Anliegen gibt es nicht.',
      felder: { guest_name: 'Jens Wiegand', anruf_anliegen: 'Informationsfrage', nummer_erfasst: 'nein', kanal_gewaehlt: 'keiner' },
      verlauf: [
        ['agent', 'Guten Tag, hier ist der KI-Assistent des Hotels Nanis. Wie kann ich helfen?'],
        ['user', 'Guten Tag. Ich reise mit dem Auto an. Gibt es bei Ihnen Parkplätze?'],
        ['agent', 'Ja, für Gäste stehen Parkplätze am Haus zur Verfügung.'],
        ['user', 'Gut, dann ist das geklärt. Danke.'],
        ['agent', 'Sehr gern. Kann ich sonst noch etwas für Sie tun?'],
        ['user', 'Nein, das war alles.'],
        ['agent', 'Dann wünsche ich Ihnen einen schönen Tag.'],
      ],
    },
    {
      nr: 3, kanal: 'anruf', vor: 1790, dauer: 121, anliegen: 'Rückrufwunsch', loesung: 'nicht_geloest',
      name: 'Marlene Oster', anrufer: '0171 39200 33',
      titel: 'Gruppenanfrage, Rückruf gewünscht',
      zusammenfassung: 'Die Nutzerin plant einen Ausflug mit zwölf Personen und möchte ein Angebot. Der Assistent kann dazu keine Auskunft geben und notiert einen Rückrufwunsch mit Nummer.',
      begruendung: 'Die Frage nach einem Angebot für eine Gruppe konnte der Assistent nicht beantworten. Er hat einen Rückruf notiert.',
      felder: { guest_name: 'Marlene Oster', number_of_adults: '12', anruf_anliegen: 'Rückrufwunsch', nummer_erfasst: 'ja', kanal_gewaehlt: 'Telefon', rueckrufnummer: '0171 39200 33', unbeantwortete_frage: 'Angebot für eine Gruppe von zwölf Personen' },
      verlauf: [
        ['agent', 'Guten Tag, hier ist der KI-Assistent des Hotels Nanis. Wie kann ich helfen?'],
        ['user', 'Wir sind eine Gruppe von zwölf Leuten und möchten einen Ausflug zu Ihnen machen. Gibt es dafür ein Angebot?'],
        ['agent', 'Dazu kann ich Ihnen leider keine Auskunft geben. Das Team meldet sich gern bei Ihnen. Darf ich Ihren Namen und eine Rückrufnummer notieren?'],
        ['user', 'Marlene Oster, null eins sieben eins, drei neun zwei null null, drei drei.'],
        ['agent', 'Danke, Frau Oster. Ich habe den Rückrufwunsch notiert. Das Team ruft Sie zurück.'],
        ['user', 'Gut, danke.'],
      ],
    },
    {
      nr: 4, kanal: 'anruf', vor: 330, dauer: 104, anliegen: 'Rückrufwunsch', loesung: 'geloest',
      name: 'Tobias Feldkamp', anrufer: '030 23125 044',
      titel: 'Änderung einer Buchung, Rückruf gewünscht',
      zusammenfassung: 'Der Nutzer möchte eine bestehende Buchung um einen Tag verlängern. Der Assistent kann Buchungen nicht ändern, nimmt den Rückrufwunsch auf und nennt, dass das Team die Änderung prüft.',
      felder: { guest_name: 'Tobias Feldkamp', anruf_anliegen: 'Rückrufwunsch', nummer_erfasst: 'ja', kanal_gewaehlt: 'Telefon', rueckrufnummer: '030 23125 044' },
      verlauf: [
        ['agent', 'Guten Tag, hier ist der KI-Assistent des Hotels Nanis. Wie kann ich helfen?'],
        ['user', 'Ich habe schon gebucht und möchte um eine Nacht verlängern.'],
        ['agent', 'Buchungen kann ich leider nicht selbst ändern. Das Team kann das für Sie prüfen. Soll ich einen Rückruf notieren?'],
        ['user', 'Ja, bitte. Tobias Feldkamp, null drei null, zwei drei eins zwei fünf, null vier vier.'],
        ['agent', 'Danke, Herr Feldkamp. Ich habe es notiert. Das Team meldet sich bei Ihnen.'],
        ['user', 'Danke und tschüss.'],
      ],
    },
    {
      nr: 5, kanal: 'anruf', vor: 2600, dauer: 67, anliegen: 'Stellenanfrage', loesung: 'geloest',
      name: 'Ilse Rademacher', anrufer: '0171 39200 55',
      titel: 'Frage nach einer Stelle im Service',
      zusammenfassung: 'Die Nutzerin fragt, ob das Hotel Servicekräfte sucht. Der Assistent verweist auf eine schriftliche Bewerbung per E-Mail an das Hotel.',
      felder: { guest_name: 'Ilse Rademacher', anruf_anliegen: 'Stellenanfrage', nummer_erfasst: 'nein', kanal_gewaehlt: 'keiner' },
      verlauf: [
        ['agent', 'Guten Tag, hier ist der KI-Assistent des Hotels Nanis. Wie kann ich helfen?'],
        ['user', 'Guten Tag, ich habe eine Frage zu einer Stelle im Service.'],
        ['agent', 'Gern. Bewerbungen nimmt das Hotel schriftlich per E-Mail entgegen. Das Team meldet sich dann bei Ihnen.'],
        ['user', 'Alles klar, dann schicke ich meine Unterlagen per Mail.'],
        ['agent', 'Sehr gern. Viel Erfolg!'],
      ],
    },
    {
      nr: 6, kanal: 'chat', vor: 140, dauer: 215, anliegen: 'Buchungsanfrage', loesung: 'geloest',
      name: 'Dirk Lohmeyer', email: 'dirk.lohmeyer@example.com',
      titel: 'Einzelzimmer für vier Nächte',
      zusammenfassung: 'Der Nutzer fragt im Chat nach einem Einzelzimmer für vier Nächte. Der Assistent nimmt die Angaben auf und die E-Mail-Adresse für die Rückmeldung des Teams.',
      felder: { guest_name: 'Dirk Lohmeyer', check_in_date: { tage: 21 }, check_out_date: { tage: 25 }, number_of_adults: '1', room_type_preference: 'Einzelzimmer', anruf_anliegen: 'Buchungsanfrage', nummer_erfasst: 'nein', kanal_gewaehlt: 'E-Mail', kontakt_email: 'dirk.lohmeyer@example.com' },
      verlauf: [
        ['agent', 'Hallo, ich bin der KI-Assistent des Hotels Nanis. Wie kann ich helfen?'],
        ['user', 'Hallo, ich suche ein Einzelzimmer für vier Nächte.'],
        ['agent', 'Gern. Ab wann möchten Sie anreisen?'],
        ['user', 'In drei Wochen.'],
        ['agent', 'Danke. An welche E-Mail-Adresse soll das Team die Rückmeldung schicken?'],
        ['user', 'dirk.lohmeyer@example.com'],
        ['agent', 'Danke, Herr Lohmeyer. Ihre Anfrage ist notiert. Das Team prüft die Verfügbarkeit und schreibt Ihnen.'],
      ],
    },
    {
      nr: 7, kanal: 'chat', vor: 620, dauer: 187, anliegen: 'Rückrufwunsch', loesung: 'geloest',
      name: 'Yasemin Aydogan', anrufer: null,
      titel: 'Frühstück mit Allergie, Rückruf gewünscht',
      zusammenfassung: 'Die Nutzerin hat eine Nussallergie und fragt, ob das Frühstück darauf Rücksicht nimmt. Der Assistent kann das nicht zusichern und nimmt einen Rückrufwunsch auf.',
      felder: { guest_name: 'Yasemin Aydogan', anruf_anliegen: 'Rückrufwunsch', nummer_erfasst: 'ja', kanal_gewaehlt: 'Telefon', rueckrufnummer: '0171 39200 77', kontakt_email: 'yasemin.aydogan@example.com' },
      verlauf: [
        ['agent', 'Hallo, ich bin der KI-Assistent des Hotels Nanis. Wie kann ich helfen?'],
        ['user', 'Ich habe eine Nussallergie. Kann das Frühstück darauf Rücksicht nehmen?'],
        ['agent', 'Das kann ich Ihnen leider nicht verbindlich zusichern. Das Team kann das mit Ihnen persönlich klären. Soll es Sie anrufen?'],
        ['user', 'Ja, bitte. Meine Nummer ist null eins sieben eins, drei neun zwei null null, sieben sieben.'],
        ['agent', 'Danke, Frau Aydogan. Ich habe den Rückrufwunsch notiert.'],
      ],
    },
    {
      nr: 8, kanal: 'chat', vor: 4300, dauer: 142, anliegen: 'Sonstiges', loesung: 'nicht_geloest',
      name: 'Henrik Vollmer', anrufer: null,
      titel: 'Frage zu einem Gutschein',
      zusammenfassung: 'Der Nutzer möchte einen Gutschein einlösen. Der Assistent kann Gutscheine nicht prüfen und verweist auf das Team. Der Nutzer wünscht keine Rückmeldung.',
      begruendung: 'Der Assistent konnte nicht prüfen, ob der Gutschein gültig ist, und hat nur an das Team verwiesen.',
      felder: { guest_name: 'Henrik Vollmer', anruf_anliegen: 'Sonstiges', nummer_erfasst: 'nein', kanal_gewaehlt: 'keiner', unbeantwortete_frage: 'Ist mein Gutschein noch gültig?' },
      verlauf: [
        ['agent', 'Hallo, ich bin der KI-Assistent des Hotels Nanis. Wie kann ich helfen?'],
        ['user', 'Ich habe einen Gutschein. Ist er noch gültig?'],
        ['agent', 'Gutscheine kann ich leider nicht prüfen. Das Team kann das beantworten. Möchten Sie, dass es sich meldet?'],
        ['user', 'Nein danke, ich schreibe lieber selbst eine Mail.'],
        ['agent', 'Gern. Einen schönen Tag noch.'],
      ],
    },
  ];

  var KRITERIEN = ['anfrage_gelst', 'keine_halluzination', 'kein_transparenzloop', 'gesprchsabschluss_korrekt'];

  function bewertung(v) {
    var b = {};
    KRITERIEN.forEach(function (k) { b[k] = { result: 'success' }; });
    if (v.loesung === 'nicht_geloest') {
      b.anfrage_gelst = { result: 'failure', rationale: v.begruendung || '' };
    }
    return b;
  }

  /* Baut alle Daten neu, bezogen auf den Zeitpunkt jetzt (Millisekunden). */
  function erzeuge(jetzt) {
    var anfang = monatsanfang(jetzt);
    var heute = tagText(jetzt);
    var monat = monatText(jetzt);

    var gespraeche = VORLAGEN.map(function (v, i) {
      /* Am Monatsanfang rücken alle Gespräche in die ersten Stunden des Monats,
         damit sie zu "dieser Monat" passen. */
      var ende = jetzt - v.vor * 60000;
      var frueh = anfang + (i + 1) * 600000;
      var spaet = jetzt - (i + 1) * 60000;
      var t = Math.min(Math.max(ende, frueh), Math.max(spaet, frueh));
      if (jetzt - anfang < 100 * 60000) t = anfang + Math.floor(((jetzt - anfang) * (i + 1)) / (VORLAGEN.length + 1));
      var start = Math.floor(t / 1000) - v.dauer;

      var f = {};
      Object.keys(v.felder).forEach(function (k) {
        var w = v.felder[k];
        if (w && typeof w === 'object') {
          w = tagText(jetzt + w.tage * 86400000);
        }
        f[k] = w;
      });

      var verlauf = v.verlauf.map(function (z, n) {
        return { role: z[0], message: z[1], time_in_call_secs: Math.round((v.dauer * n) / v.verlauf.length) };
      });

      var chat = v.kanal === 'chat';
      var g = {
        call_id: 'conv_demo' + (v.nr < 10 ? '0' : '') + v.nr + 'x7k2' + v.nr,
        kanal: v.kanal,
        kanal_label: chat ? 'Chat' : 'Anruf',
        timestamp: start,
        duration_sec: v.dauer,
        title: v.titel,
        summary: v.zusammenfassung,
        category: v.anliegen,
        guest_name: v.name,
        status: 'done',
        loesung: v.loesung,
        felder: f,
        bewertung: bewertung(v),
        transcript: verlauf,
        telefon: chat ? null : { anrufer: v.anrufer, angerufen: '030 23125 100', richtung: 'inbound' },
        _ende_ms: t,
        _anliegen: v.anliegen,
      };
      return g;
    });

    var rueckrufe = gespraeche.filter(function (g) { return g._anliegen === 'Rückrufwunsch'; });
    var aufgaben = rueckrufe.map(function (g) {
      return {
        call_id: g.call_id,
        status: 'offen',
        erstellt: new Date(g._ende_ms).toISOString(),
        erledigt_am: null,
        erledigt_von: null,
      };
    });

    var antraege = [{
      nummer: 1,
      call_id: gespraeche[7].call_id,
      erstellt: new Date(jetzt - 3 * 86400000).toISOString(),
      art: 'fehler',
      thema: 'antwort_fehlte',
      thema_label: 'Antwort fehlte',
      was_passiert: 'Der Assistent konnte nicht sagen, ob ein Gutschein noch gültig ist.',
      soll_antwort: 'Er soll sagen, wo man die Gültigkeit erfährt.',
      freitext_geloescht: null,
      status: 'in_arbeit',
      status_am: new Date(jetzt - 2 * 86400000).toISOString(),
      rueckmeldung: 'Wir ergänzen eine Antwort dazu und melden uns, sobald sie live ist.',
    }];

    var vormonat = monatVerschieben(monat, -1);
    return {
      jetzt: jetzt,
      heute: heute,
      monat: monat,
      vormonat: vormonat,
      gespraeche: gespraeche,
      aufgaben: aufgaben,
      antraege: antraege,
      antraegeZaehler: 1,
      anliegen: ['Buchungsanfrage', 'Informationsfrage', 'Rückrufwunsch', 'Stellenanfrage', 'Sonstiges'],
      rezeptionszeiten: [{ von: '08:00', bis: '11:00' }, { von: '14:00', bis: '18:00' }],
      /* Frühere Monate: kleine feste Werte. */
      verlauf: [
        { monat: monatVerschieben(monat, -5), minuten: 9, anrufe: 5, chats: 2, kurz: 1 },
        { monat: monatVerschieben(monat, -4), minuten: 12, anrufe: 6, chats: 3, kurz: 0 },
        { monat: monatVerschieben(monat, -3), minuten: 8, anrufe: 4, chats: 2, kurz: 2 },
        { monat: monatVerschieben(monat, -2), minuten: 11, anrufe: 6, chats: 3, kurz: 1 },
        { monat: vormonat, minuten: 10, anrufe: 5, chats: 3, kurz: 1 },
      ],
      vormonatBisHeute: { gespraeche: 6, anrufe: 4, chats: 2, geloest: 4, bewertet: 5 },
      bericht: { kontakte: 8, anrufe: 5, chats: 3, uebergaben: 3, minuten: 10, kurz: 1 },
      mailAufgaben: [{ adresse: 'empfang@example.com', status: 'aktiv', bis: null, mail_ok: null }],
      mailBerichte: [],
      ferien: null,
    };
  }

  window.DEMO_DATEN = {
    erzeuge: erzeuge,
    teile: teile,
    tagText: tagText,
    monatText: monatText,
    monatVerschieben: monatVerschieben,
    zweistellig: zweistellig,
  };
})();
