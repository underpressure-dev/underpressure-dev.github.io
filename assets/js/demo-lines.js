/* Demo "Leinencheck": Gleitschirmleinen mit Handlaser gegen eine Türe messen.
   Plan als Text (Semikolon, Tabulator, Komma oder Leerzeichen), Werte in mm. Alles bleibt im Browser. */
(function () {
  'use strict';
  var UP = window.UP, frame = document.getElementById('app'), root = document.getElementById('lcRoot');
  if (!UP || !frame || !root) return;
  var de = UP.lang === 'de';
  function L(a, b) { return de ? a : b; }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var DEF = [
    'Name: Advance BiBeta 6 41, ' + L('Gesamtleinenlänge Standard', 'total line length standard'),
    L('Hinweis: 1 = Schirmmitte, 16 = Flügelende. Messung unter 50 N Zug.', 'Note: 1 = centre, 16 = wing tip. Measured under 50 N tension.'),
    'Nr;A;B;C;D;E;' + L('Bremse', 'Brake'),
    '1;9315;9256;9296;9366;9522;9788', '2;9265;9203;9246;9306;9466;9527', '3;9208;9153;9192;9254;9405;9358',
    '4;9227;9172;9215;9283;9428;9317', '5;9127;9078;9109;9162;9300;9128', '6;9078;9027;9061;9102;9239;8955',
    '7;8990;8941;8985;9005;9120;8856', '8;8998;8955;8998;9019;9122;8856', '9;8798;8779;8794;8832;;8734',
    '10;8713;8687;8722;8735;;8588', '11;8713;8681;8725;8739;;8482', '12;8523;8507;8524;8538;;8506',
    '13;8464;8441;8475;8475;;', '14;8451;8429;8483;8485;;', '15;8145;8170;8209;8304;;', '16;8095;8214;8209;8345;;'].join('\n');
  var COLORS = ['#3b6ea8', '#2f8a6b', '#b07a1f', '#8a4fa3', '#a8473b', '#6b7380', '#2b8a99', '#7a6a2b'];

  var st = UP.store('lines', function () { return { plan: DEF, korr: 0, tol: 10, seiten: 'LR', folge: 'ebene', mess: {}, pos: 0 }; });
  var S = st.data;

  root.innerHTML =
    '<div class="lc-grid"><section class="lc-card lc-now" aria-live="polite">' +
      '<p class="lc-small" id="lcPlan"></p><div class="lc-big" id="lcBig"></div><p id="lcDesc"></p>' +
      '<p>' + L('Soll', 'Target') + ' <b class="lc-mono lc-soll" id="lcSoll"></b> mm</p>' +
      '<div class="lc-row"><div><label for="lcIst">' + L('Laserwert (mm oder m)', 'Laser reading (mm or m)') + '</label><input id="lcIst" class="lc-ist" inputmode="decimal" autocomplete="off"></div>' +
      '<button type="button" class="a-btn p" id="lcTake">' + L('Übernehmen', 'Enter') + '</button><button type="button" class="a-btn" id="lcPrev">' + L('Zurück', 'Back') + '</button><button type="button" class="a-btn" id="lcSkip">' + L('Überspringen', 'Skip') + '</button></div>' +
      '<p class="lc-mono lc-last" id="lcLast"></p><div class="lc-bar"><i id="lcProg"></i></div><p class="lc-small" id="lcProgTxt"></p>' +
    '</section><section class="lc-card"><h3>' + L('Einstellungen', 'Settings') + '</h3>' +
      '<div class="lc-row"><div><label for="lcKorr">' + L('Korrektur (mm)', 'Correction (mm)') + '</label><input id="lcKorr" class="lc-num" inputmode="numeric"></div>' +
      '<div><label for="lcTol">' + L('Toleranz ± (mm)', 'Tolerance ± (mm)') + '</label><input id="lcTol" class="lc-num" inputmode="numeric"></div></div>' +
      '<div class="lc-row"><div><label for="lcSeiten">' + L('Seiten', 'Sides') + '</label><select id="lcSeiten"><option value="LR">' + L('Links, dann rechts', 'Left, then right') + '</option><option value="L">' + L('Nur links', 'Left only') + '</option><option value="R">' + L('Nur rechts', 'Right only') + '</option></select></div>' +
      '<div><label for="lcFolge">' + L('Reihenfolge', 'Order') + '</label><select id="lcFolge"><option value="ebene">' + L('Ebene für Ebene (A1, A2 …)', 'Row by row (A1, A2 …)') + '</option><option value="nr">' + L('Nummer für Nummer (A1, B1 …)', 'Number by number (A1, B1 …)') + '</option></select></div></div>' +
      '<p class="lc-small">' + L('Korrektur: Abstand Türblatt bis Innenseite Leinenschloss mit dem Massband messen und negativ eintragen. Toleranz laut Messanleitung des Herstellers.', 'Correction: measure the distance from the door surface to the inside of the maillon with a tape and enter it as a negative value. Tolerance as per the manufacturer\'s measuring instructions.') + '</p>' +
    '</section></div>' +
    '<section class="lc-card"><h3>' + L('So ist der Schirm verzogen', 'How the wing is out of trim') + '</h3><p class="lc-small">' +
      L('Abweichung vom Soll über die Spannweite, von Flügelende links über die Mitte bis Flügelende rechts. Das graue Band ist die Toleranz. Über null: Leine zu lang, unter null: zu kurz.', 'Deviation from target across the span, from left wing tip through the centre to right wing tip. The grey band is the tolerance. Above zero: line too long, below zero: too short.') +
      '</p><div class="lc-chart" id="lcChart"></div><div class="lc-legend" id="lcLegend"></div><ul class="lc-sum" id="lcSum"></ul>' +
      '<div class="lc-scroll"><table class="lc-t"><thead><tr><th>' + L('Ebene', 'Row') + '</th><th>' + L('Mittel links', 'Mean left') + '</th><th>' + L('Mittel rechts', 'Mean right') + '</th><th>' + L('Links − rechts', 'Left − right') + '</th><th>' + L('Gegenüber A', 'Relative to A') + '</th></tr></thead><tbody id="lcTrim"></tbody></table></div>' +
    '</section>' +
    '<section class="lc-card"><h3>' + L('Messwerte', 'Measurements') + '</h3><div class="lc-scroll lc-res"><table class="lc-t"><thead><tr><th>' + L('Leine', 'Line') + '</th><th>' + L('Soll', 'Target') + '</th><th>' + L('Ist', 'Actual') + '</th><th>' + L('Abweichung', 'Deviation') + '</th></tr></thead><tbody id="lcRes"></tbody></table></div>' +
      '<div class="lc-row"><button type="button" class="a-btn" id="lcCsv">' + L('CSV speichern', 'Save CSV') + '</button><button type="button" class="a-btn" id="lcPrint">' + L('Drucken', 'Print') + '</button><button type="button" class="a-btn d" id="lcClear">' + L('Messwerte löschen', 'Clear measurements') + '</button></div></section>' +
    '<details class="lc-card"><summary>' + L('Leinenplan laden oder bearbeiten', 'Load or edit line plan') + '</summary>' +
      '<p class="lc-small">' + L('Erste Zeile optional «Name: …», zweite optional «Hinweis: …». Dann eine Kopfzeile mit den Ebenen und je Zeile Nummer und Längen in mm. Trennzeichen: Semikolon, Tabulator (aus Excel kopiert), Komma oder Leerzeichen. Leere Felder bei Leerzeichen mit «-» füllen.',
        'First line optional "Name: …", second optional "Note: …". Then a header row with the line rows and one line per number with lengths in mm. Separators: semicolon, tab (copied from Excel), comma or spaces. With spaces, fill empty cells with "-".') + '</p>' +
      '<div class="lc-row"><label class="a-btn" for="lcFile">' + L('Datei laden (CSV, TXT)', 'Load file (CSV, TXT)') + '</label><input type="file" id="lcFile" accept=".csv,.txt,.tsv,text/csv,text/plain" hidden><button type="button" class="a-btn" id="lcDef">' + L('Beispiel BiBeta 6 41', 'Example BiBeta 6 41') + '</button></div>' +
      '<textarea id="lcPlanTxt" spellcheck="false" aria-label="' + L('Leinenplan', 'Line plan') + '"></textarea>' +
      '<div class="lc-row"><button type="button" class="a-btn p" id="lcApply">' + L('Plan übernehmen', 'Use plan') + '</button><span class="lc-small" id="lcPlanMsg"></span></div>' +
    '</details>';

  function parse(t) {
    var lines = String(t).replace(/^﻿/, '').split(/\r?\n/).map(function (l) { return l.trim(); }).filter(function (l) { return l && l.charAt(0) !== '#'; });
    var name = '', hint = '';
    if (/^name\s*:/i.test(lines[0] || '')) name = lines.shift().replace(/^name\s*:/i, '').trim();
    if (/^(hinweis|note)\s*:/i.test(lines[0] || '')) hint = lines.shift().replace(/^(hinweis|note)\s*:/i, '').trim();
    var h = lines.shift() || '';
    var sep = h.indexOf('\t') >= 0 ? '\t' : h.indexOf(';') >= 0 ? ';' : h.indexOf(',') >= 0 ? ',' : /\s+/;
    function cells(l) { return l.split(sep).map(function (s) { return s.trim(); }); }
    return { name: name, hint: hint, ebenen: cells(h).slice(1).filter(Boolean), rows: lines.map(cells) };
  }
  function num(s) { var v = parseFloat(String(s || '').replace(',', '.')); return v > 0 ? v : 0; }
  function isBrake(e) { return /^(br|brems|brake)/i.test(e); }
  function liste() {
    var p = parse(S.plan), out = [];
    S.seiten.split('').forEach(function (s) {
      function add(r, i) { var v = num(r[i + 1]); if (v) out.push({ k: s + '|' + p.ebenen[i] + '|' + r[0], s: s, e: p.ebenen[i], ei: i, nr: r[0], soll: v }); }
      if (S.folge === 'nr') p.rows.forEach(function (r) { p.ebenen.forEach(function (e, i) { add(r, i); }); });
      else p.ebenen.forEach(function (e, i) { p.rows.forEach(function (r) { add(r, i); }); });
    });
    return { p: p, out: out };
  }
  function short(o) { return (isBrake(o.e) ? 'Br' : o.e) + o.nr; }
  function sgn(d) { return (d > 0 ? '+' : '') + d; }
  function devHtml(d) {
    var ok = Math.abs(d) <= S.tol;
    return '<span class="' + (ok ? 'lc-ok' : 'lc-bad') + '">' + sgn(d) + ' mm' + (d === 0 ? '' : d > 0 ? L(' zu lang', ' too long') : L(' zu kurz', ' too short')) + (ok ? '' : L(' (ausserhalb)', ' (out of tolerance)')) + '</span>';
  }
  function mean(a) { return a.length ? Math.round(a.reduce(function (x, y) { return x + y; }, 0) / a.length) : null; }

  function render() {
    var r = liste(), p = r.p, out = r.out;
    if (S.pos >= out.length) S.pos = Math.max(0, out.length - 1);
    var c = out[S.pos];
    $('lcPlan').textContent = (p.name || L('Eigener Plan', 'Own plan')) + (p.hint ? ' · ' + p.hint : '');
    if (c) {
      var count = p.rows.filter(function (x) { return num(x[c.ei + 1]); }).length;
      $('lcBig').textContent = c.s + ' ' + short(c);
      $('lcDesc').textContent = (c.s === 'L' ? L('Linke Seite', 'Left side') : L('Rechte Seite', 'Right side')) + '. ' +
        (isBrake(c.e) ? L('Bremsleine, an der Austrittskante', 'Brake line, at the trailing edge') : c.ei === 0 ? L('Ebene ' + c.e + ', vorderste Leinen an der Eintrittskante', 'Row ' + c.e + ', front lines at the leading edge') : L('Ebene ' + c.e + ', ' + (c.ei + 1) + '. Ebene von vorne', 'Row ' + c.e + ', row ' + (c.ei + 1) + ' from the front')) +
        '. ' + L('Leine Nr. ', 'Line no. ') + c.nr + L(' von ', ' of ') + count + '.';
      $('lcSoll').textContent = c.soll;
    } else { $('lcBig').textContent = '–'; $('lcDesc').textContent = L('Der Plan enthält keine Leinen.', 'The plan contains no lines.'); $('lcSoll').textContent = ''; }
    var done = out.filter(function (o) { return S.mess[o.k] != null; });
    var bad = done.filter(function (o) { return Math.abs(S.mess[o.k] - o.soll) > S.tol; });
    $('lcProg').style.width = (out.length ? done.length / out.length * 100 : 0) + '%';
    $('lcProgTxt').textContent = done.length + L(' von ', ' of ') + out.length + L(' Leinen gemessen, ', ' lines measured, ') + bad.length + L(' ausserhalb Toleranz', ' out of tolerance');
    $('lcRes').innerHTML = out.map(function (o, i) {
      var m = S.mess[o.k];
      return '<tr data-i="' + i + '"' + (i === S.pos ? ' class="cur"' : '') + '><td>' + o.s + ' ' + esc(short(o)) + '</td><td>' + o.soll + '</td><td>' + (m != null ? m : '') + '</td><td>' + (m != null ? devHtml(m - o.soll) : '') + '</td></tr>';
    }).join('');
    $('lcKorr').value = S.korr; $('lcTol').value = S.tol; $('lcSeiten').value = S.seiten; $('lcFolge').value = S.folge;
    trim(p, out);
    st.save();
  }

  // Verzug: Diagramm über die Spannweite, Mittelwerte je Ebene, kurze Zusammenfassung
  function trim(p, out) {
    var n = p.rows.length, W = 760, H = 260, padL = 44, padR = 10, padT = 14, padB = 30;
    var pts = {}, maxAbs = Math.max(S.tol * 2, 10);
    out.forEach(function (o) {
      var m = S.mess[o.k]; if (m == null) return;
      var d = m - o.soll, idx = p.rows.findIndex(function (r) { return r[0] === o.nr; });
      var slot = o.s === 'L' ? n - 1 - idx : n + idx;
      (pts[o.e] = pts[o.e] || { L: [], R: [] })[o.s].push({ slot: slot, d: d });
      maxAbs = Math.max(maxAbs, Math.abs(d));
    });
    maxAbs = Math.ceil(maxAbs * 1.1 / 5) * 5;
    var cw = (W - padL - padR) / (2 * n);
    function x(slot) { return padL + cw * (slot + 0.5); }
    function y(d) { return padT + (H - padT - padB) * (0.5 - d / (2 * maxAbs)); }
    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + L('Abweichung über die Spannweite', 'Deviation across the span') + '">';
    svg += '<rect class="lc-tolband" x="' + padL + '" y="' + y(S.tol) + '" width="' + (W - padL - padR) + '" height="' + (y(-S.tol) - y(S.tol)) + '"/>';
    [maxAbs, S.tol, 0, -S.tol, -maxAbs].forEach(function (v) {
      svg += '<line class="lc-grid' + (v === 0 ? ' z' : '') + '" x1="' + padL + '" x2="' + (W - padR) + '" y1="' + y(v) + '" y2="' + y(v) + '"/><text class="lc-ax" x="' + (padL - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + sgn(v) + '</text>';
    });
    var mid = padL + cw * n;
    svg += '<line class="lc-mid" x1="' + mid + '" x2="' + mid + '" y1="' + padT + '" y2="' + (H - padB) + '"/>';
    svg += '<text class="lc-ax" x="' + (padL + 2) + '" y="' + (H - 8) + '">' + L('Flügelende links', 'Left tip') + '</text><text class="lc-ax" x="' + mid + '" y="' + (H - 8) + '" text-anchor="middle">' + L('Mitte', 'Centre') + '</text><text class="lc-ax" x="' + (W - padR - 2) + '" y="' + (H - 8) + '" text-anchor="end">' + L('Flügelende rechts', 'Right tip') + '</text>';
    var legend = '';
    p.ebenen.forEach(function (e, i) {
      var col = COLORS[i % COLORS.length], g = pts[e];
      legend += '<span><svg width="14" height="4" aria-hidden="true"><rect width="14" height="4" fill="' + col + '"/></svg>' + esc(isBrake(e) ? L('Bremse', 'Brake') : e) + '</span>';
      if (!g) return;
      ['L', 'R'].forEach(function (s) {
        var a = g[s].slice().sort(function (u, v) { return u.slot - v.slot; });
        if (a.length > 1) svg += '<polyline fill="none" stroke="' + col + '" stroke-width="2" points="' + a.map(function (q) { return x(q.slot) + ',' + y(q.d); }).join(' ') + '"/>';
        a.forEach(function (q) { svg += '<circle cx="' + x(q.slot) + '" cy="' + y(q.d) + '" r="' + (Math.abs(q.d) > S.tol ? 5 : 3) + '" fill="' + col + '"' + (Math.abs(q.d) > S.tol ? ' class="lc-out"' : '') + '/>'; });
      });
    });
    $('lcChart').innerHTML = svg + '</svg>';
    $('lcLegend').innerHTML = legend;

    var rows = '', relA = [], aMean = null, sym = [];
    p.ebenen.forEach(function (e, i) {
      var g = pts[e] || { L: [], R: [] };
      var mL = mean(g.L.map(function (q) { return q.d; })), mR = mean(g.R.map(function (q) { return q.d; }));
      var both = mean(g.L.concat(g.R).map(function (q) { return q.d; }));
      if (i === 0) aMean = both;
      var rel = (!isBrake(e) && i > 0 && both != null && aMean != null) ? both - aMean : null;
      if (rel != null) relA.push([e, rel]);
      if (mL != null && mR != null) sym.push(mL - mR);
      function cell(v) { return v == null ? '–' : sgn(v); }
      rows += '<tr><td>' + esc(isBrake(e) ? L('Bremse', 'Brake') : e) + '</td><td>' + cell(mL) + '</td><td>' + cell(mR) + '</td><td>' + cell(mL != null && mR != null ? mL - mR : null) + '</td><td>' + (i === 0 && both != null ? L('Bezug', 'reference') : cell(rel)) + '</td></tr>';
    });
    $('lcTrim').innerHTML = rows;

    var sum = [];
    var nDone = out.filter(function (o) { return S.mess[o.k] != null; }).length;
    if (!nDone) sum.push(L('Noch keine Messwerte. Sobald Leinen gemessen sind, erscheint hier der Verzug.', 'No measurements yet. Once lines are measured, the trim shows here.'));
    else {
      var nBad = out.filter(function (o) { return S.mess[o.k] != null && Math.abs(S.mess[o.k] - o.soll) > S.tol; }).length;
      sum.push(nBad ? nBad + L(' Leinen ausserhalb ±', ' lines outside ±') + S.tol + ' mm.' : L('Alle gemessenen Leinen innerhalb ±', 'All measured lines within ±') + S.tol + ' mm.');
      var s = mean(sym);
      if (s != null) sum.push(Math.abs(s) <= 3 ? L('Symmetrie: links und rechts gleich lang (Mittel ' + sgn(s) + ' mm).', 'Symmetry: left and right equal (mean ' + sgn(s) + ' mm).')
        : L('Symmetrie: links im Mittel ' + Math.abs(s) + ' mm ' + (s > 0 ? 'länger' : 'kürzer') + ' als rechts.', 'Symmetry: left on average ' + Math.abs(s) + ' mm ' + (s > 0 ? 'longer' : 'shorter') + ' than right.'));
      if (relA.length) {
        sum.push(L('Trimm gegenüber A (Mittel beider Seiten): ', 'Trim relative to A (mean of both sides): ') + relA.map(function (q) { return q[0] + ' ' + sgn(q[1]) + ' mm'; }).join(', ') + '.');
        var back = relA[relA.length - 1][1];
        if (Math.abs(back) > S.tol) sum.push(back < 0 ? L('Die hinterste Ebene ist kürzer als A: Der Anstellwinkel wird grösser, der Schirm eher langsamer.', 'The rearmost row is shorter than A: the angle of attack increases, the wing tends to fly slower.')
          : L('Die hinterste Ebene ist länger als A: Der Anstellwinkel wird kleiner, der Schirm eher schneller.', 'The rearmost row is longer than A: the angle of attack decreases, the wing tends to fly faster.'));
      }
    }
    $('lcSum').innerHTML = sum.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
  }

  function take() {
    var v = num($('lcIst').value); if (!v) return;
    if (v < 100) v *= 1000;
    var r = liste(), c = r.out[S.pos]; if (!c) return;
    var korr = +S.korr || 0, m = Math.round(v + korr);
    S.mess[c.k] = m;
    $('lcLast').innerHTML = c.s + ' ' + esc(short(c)) + ': ' + L('Laser ', 'laser ') + Math.round(v) + (korr < 0 ? ' − ' : ' + ') + Math.abs(korr) + ' = ' + m + ' mm, ' + L('Soll ', 'target ') + c.soll + ', ' + devHtml(m - c.soll);
    $('lcIst').value = '';
    if (S.pos < r.out.length - 1) S.pos++;
    render(); $('lcIst').focus();
  }
  function setPlan(t) {
    var p = parse(t);
    if (!p.ebenen.length || !p.rows.length) { $('lcPlanMsg').textContent = L('Plan nicht lesbar: Kopfzeile oder Zeilen fehlen.', 'Plan not readable: header or rows missing.'); return; }
    if (Object.keys(S.mess).length && !window.confirm(L('Ein neuer Plan löscht die bisherigen Messwerte. Weiter?', 'A new plan clears the current measurements. Continue?'))) return;
    S.plan = t; S.mess = {}; S.pos = 0; $('lcPlanTxt').value = t; $('lcLast').textContent = '';
    $('lcPlanMsg').textContent = L('Übernommen: ', 'Loaded: ') + p.ebenen.length + L(' Ebenen, ', ' rows, ') + p.rows.length + L(' Nummern.', ' numbers.');
    render();
  }

  $('lcTake').addEventListener('click', take);
  $('lcIst').addEventListener('keydown', function (ev) { if (ev.key === 'Enter') take(); });
  $('lcSkip').addEventListener('click', function () { S.pos++; render(); $('lcIst').focus(); });
  $('lcPrev').addEventListener('click', function () { S.pos = Math.max(0, S.pos - 1); render(); $('lcIst').focus(); });
  $('lcRes').addEventListener('click', function (ev) { var tr = ev.target.closest('tr'); if (tr) { S.pos = +tr.getAttribute('data-i'); render(); root.scrollIntoView({ block: 'start' }); $('lcIst').focus(); } });
  ['lcKorr', 'lcTol'].forEach(function (id) { $(id).addEventListener('change', function () { S[id === 'lcKorr' ? 'korr' : 'tol'] = parseFloat($(id).value.replace(',', '.')) || 0; render(); }); });
  ['lcSeiten', 'lcFolge'].forEach(function (id) { $(id).addEventListener('change', function () { S[id === 'lcSeiten' ? 'seiten' : 'folge'] = $(id).value; S.pos = 0; render(); }); });
  $('lcClear').addEventListener('click', function () { if (window.confirm(L('Alle Messwerte löschen?', 'Clear all measurements?'))) { S.mess = {}; S.pos = 0; $('lcLast').textContent = ''; render(); } });
  $('lcApply').addEventListener('click', function () { setPlan($('lcPlanTxt').value); });
  $('lcDef').addEventListener('click', function () { setPlan(DEF); });
  $('lcFile').addEventListener('change', function () {
    var f = this.files && this.files[0]; if (!f) return;
    var rd = new FileReader();
    rd.onload = function () { var t = String(rd.result); if (!/^name\s*:/im.test(t)) t = 'Name: ' + f.name.replace(/\.[^.]+$/, '') + '\n' + t; setPlan(t); };
    rd.readAsText(f); this.value = '';
  });
  $('lcPrint').addEventListener('click', function () { window.print(); });
  $('lcCsv').addEventListener('click', function () {
    var r = liste();
    var rows = [[L('Seite', 'Side'), L('Ebene', 'Row'), 'Nr', L('Soll mm', 'Target mm'), L('Ist mm', 'Actual mm'), L('Abweichung mm', 'Deviation mm')]].concat(r.out.map(function (o) {
      var m = S.mess[o.k]; return [o.s, o.e, o.nr, o.soll, m != null ? m : '', m != null ? m - o.soll : ''];
    }));
    UP.download(L('leinencheck', 'line-check') + '-' + new Date().toISOString().slice(0, 10) + '.csv', UP.csv(rows), 'text/csv');
  });

  function reset() { st.reset(); window.location.reload(); }
  $('lcPlanTxt').value = S.plan;
  UP.initTheme(frame);
  render();
  UP.init(reset);
})();
