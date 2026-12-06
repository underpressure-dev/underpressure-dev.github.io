/* Leinencheck: Messprotokoll als PDF.
   Eigener kleiner PDF-Schreiber ohne Abhängigkeiten: Standardschrift Helvetica (WinAnsi), Linien, Flächen.
   Läuft im Browser (window.LCPDF) und in Node (module.exports). Keine Daten verlassen das Gerät. */
(function (g) {
  'use strict';
  // Zeichenbreiten Helvetica und Helvetica-Bold, Codes 32 bis 255 (WinAnsi), in 1/1000 der Schriftgrösse
  var WH = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,761,556,278,222,556,333,1000,556,556,333,1000,667,333,1000,278,611,278,278,222,222,333,333,350,556,1000,333,1000,500,333,944,278,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500];
  var WB = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,761,556,278,278,556,500,1000,556,556,333,1000,667,333,1000,278,611,278,278,278,278,500,500,350,556,1000,333,1000,556,333,944,278,500,667,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,584,333,333,333,611,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556];
  var CP = { 0x20AC: 128, 0x201A: 130, 0x0192: 131, 0x201E: 132, 0x2026: 133, 0x2020: 134, 0x2021: 135, 0x02C6: 136, 0x2030: 137, 0x0160: 138, 0x2039: 139, 0x0152: 140, 0x017D: 142, 0x2018: 145, 0x2019: 146, 0x201C: 147, 0x201D: 148, 0x2022: 149, 0x2013: 150, 0x2014: 151, 0x02DC: 152, 0x2122: 153, 0x0161: 154, 0x203A: 155, 0x0153: 156, 0x017E: 158, 0x0178: 159, 0x2212: 45, 0x2009: 32, 0x202F: 32, 0x00A0: 32 };
  function code(ch) { var c = ch.charCodeAt(0); if (CP[c] != null) return CP[c]; if ((c >= 32 && c < 127) || (c >= 160 && c < 256)) return c; return 63; }
  function enc(s) {
    var o = '';
    for (var i = 0; i < s.length; i++) {
      var c = code(s.charAt(i));
      if (c === 40 || c === 41 || c === 92) o += '\\' + String.fromCharCode(c);
      else if (c >= 32 && c < 127) o += String.fromCharCode(c);
      else o += '\\' + ('00' + c.toString(8)).slice(-3);
    }
    return o;
  }
  function width(s, size, bold) { var w = bold ? WB : WH, t = 0; s = String(s); for (var i = 0; i < s.length; i++) t += w[code(s.charAt(i)) - 32] || 556; return t * size / 1000; }

  var PW = 595.28, PH = 841.89;
  function n(v) { return String(Math.round(v * 100) / 100); }
  function rgb(c) { c = c || '#000000'; return [1, 3, 5].map(function (i) { return n(parseInt(c.substr(i, 2), 16) / 255); }).join(' '); }

  function Doc() { this.pages = []; this.addPage(); }
  Doc.prototype.addPage = function () { this.cur = []; this.pages.push(this.cur); };
  Doc.prototype.text = function (x, y, s, o) {
    o = o || {}; s = String(s);
    var size = o.size || 9, b = !!o.bold, sp = o.spacing || 0, w = width(s, size, b) + sp * Math.max(0, s.length - 1);
    if (o.align === 'right') x -= w; else if (o.align === 'center') x -= w / 2;
    this.cur.push('BT /' + (b ? 'F2' : 'F1') + ' ' + n(size) + ' Tf ' + n(sp) + ' Tc ' + rgb(o.color || '#1a1a1a') + ' rg ' + n(x) + ' ' + n(PH - y) + ' Td (' + enc(s) + ') Tj ET');
    return w;
  };
  Doc.prototype.fill = function (pts, color) {
    this.cur.push('q ' + rgb(color) + ' rg ' + pts.map(function (p, i) { return n(p[0]) + ' ' + n(PH - p[1]) + (i ? ' l' : ' m'); }).join(' ') + ' h f Q');
  };
  // Zeichen von Under Pressure: dunkles Quadrat, unten rechts eine Ecke in der Akzentfarbe (wie im Kopf der Website)
  Doc.prototype.logo = function (x, y, s) {
    var r = s * 0.18, k = 0.5523 * r, P = [];
    this.cur.push('q ' + rgb('#0b0e12') + ' rg ' +
      [[x + r, y], [x + s - r, y]].map(function (p, i) { return n(p[0]) + ' ' + n(PH - p[1]) + (i ? ' l' : ' m'); }).join(' ') +
      ' ' + n(x + s - r + k) + ' ' + n(PH - y) + ' ' + n(x + s) + ' ' + n(PH - (y + r - k)) + ' ' + n(x + s) + ' ' + n(PH - (y + r)) + ' c' +
      ' ' + n(x + s) + ' ' + n(PH - (y + s - r)) + ' l ' + n(x + s) + ' ' + n(PH - (y + s - r + k)) + ' ' + n(x + s - r + k) + ' ' + n(PH - (y + s)) + ' ' + n(x + s - r) + ' ' + n(PH - (y + s)) + ' c' +
      ' ' + n(x + r) + ' ' + n(PH - (y + s)) + ' l ' + n(x + r - k) + ' ' + n(PH - (y + s)) + ' ' + n(x) + ' ' + n(PH - (y + s - r + k)) + ' ' + n(x) + ' ' + n(PH - (y + s - r)) + ' c' +
      ' ' + n(x) + ' ' + n(PH - (y + r)) + ' l ' + n(x) + ' ' + n(PH - (y + r - k)) + ' ' + n(x + r - k) + ' ' + n(PH - y) + ' ' + n(x + r) + ' ' + n(PH - y) + ' c h f Q');
    // Akzentdreieck, Ecke unten rechts bleibt innerhalb der Rundung
    P = [[x + s, y + r]];
    for (var t = 0; t <= 90; t += 15) P.push([x + s - r + r * Math.cos(t * Math.PI / 180), y + s - r + r * Math.sin(t * Math.PI / 180)]);
    P.push([x + r, y + s]);
    this.fill(P, '#ff7a59');
  };
  Doc.prototype.line = function (x1, y1, x2, y2, o) { this.poly([[x1, y1], [x2, y2]], o); };
  Doc.prototype.poly = function (pts, o) {
    o = o || {}; if (pts.length < 2) return;
    this.cur.push('q ' + n(o.w || 0.5) + ' w 1 j 1 J ' + rgb(o.color || '#1a1a1a') + ' RG ' + (o.dash ? '[' + o.dash.join(' ') + '] 0 d ' : '') +
      pts.map(function (p, i) { return n(p[0]) + ' ' + n(PH - p[1]) + (i ? ' l' : ' m'); }).join(' ') + ' S Q');
  };
  Doc.prototype.rect = function (x, y, w, h, o) {
    o = o || {}; var op = '';
    if (o.fill) op += rgb(o.fill) + ' rg ';
    if (o.stroke) op += rgb(o.stroke) + ' RG ' + n(o.w || 0.5) + ' w ';
    this.cur.push('q ' + op + n(x) + ' ' + n(PH - y - h) + ' ' + n(w) + ' ' + n(h) + ' re ' + (o.fill && o.stroke ? 'B' : o.fill ? 'f' : 'S') + ' Q');
  };
  Doc.prototype.wrap = function (s, size, bold, maxw) {
    var out = [];
    String(s).split(/\r?\n/).forEach(function (para) {
      var words = para.split(/\s+/).filter(Boolean), cur = '';
      if (!words.length) { out.push(''); return; }
      words.forEach(function (wd) {
        var t = cur ? cur + ' ' + wd : wd;
        if (width(t, size, bold) <= maxw || !cur) cur = t; else { out.push(cur); cur = wd; }
      });
      out.push(cur);
    });
    return out;
  };
  Doc.prototype.bytes = function (meta) {
    var objs = [], np = this.pages.length, kids = [], d = new Date(), p2 = function (v) { return ('0' + v).slice(-2); };
    var stamp = d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + p2(d.getHours()) + p2(d.getMinutes()) + p2(d.getSeconds());
    objs[1] = '<< /Type /Catalog /Pages 2 0 R >>';
    objs[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
    objs[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
    objs[5] = '<< /Title (' + enc(meta.title || '') + ') /Producer (' + enc(meta.producer || '') + ') /CreationDate (D:' + stamp + ') >>';
    this.pages.forEach(function (pg, i) {
      var pid = 6 + 2 * i, cid = 7 + 2 * i, c = pg.join('\n');
      kids.push(pid + ' 0 R');
      objs[pid] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + PW + ' ' + PH + '] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ' + cid + ' 0 R >>';
      objs[cid] = '<< /Length ' + c.length + ' >>\nstream\n' + c + '\nendstream';
    });
    objs[2] = '<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + np + ' >>';
    var out = '%PDF-1.4\n%âãÏÓ\n', off = [];
    for (var i = 1; i < objs.length; i++) { off[i] = out.length; out += i + ' 0 obj\n' + objs[i] + '\nendobj\n'; }
    var xref = out.length;
    out += 'xref\n0 ' + objs.length + '\n0000000000 65535 f \n';
    for (i = 1; i < objs.length; i++) out += ('000000000' + off[i]).slice(-10) + ' 00000 n \n';
    out += 'trailer\n<< /Size ' + objs.length + ' /Root 1 0 R /Info 5 0 R >>\nstartxref\n' + xref + '\n%%EOF\n';
    var b = new Uint8Array(out.length);
    for (i = 0; i < out.length; i++) b[i] = out.charCodeAt(i) & 255;
    return b;
  };

  // ---------- Mögliche Messfehler ----------
  // Eine Leine gilt als verdächtig, wenn ihre Abweichung um mindestens die Schwelle vom Median der bis zu vier
  // Nachbarleinen derselben Ebene und Seite abweicht (je zwei Nummern davor und danach). Echte Verzüge verlaufen
  // über mehrere Leinen, ein einzelner Ausreisser ist eher ein Ablese- oder Tippfehler.
  function med(a) { a = a.slice().sort(function (x, y) { return x - y; }); var k = a.length; return k ? (k % 2 ? a[(k - 1) / 2] : (a[k / 2 - 1] + a[k / 2]) / 2) : null; }
  function threshold(tol) { return Math.max(15, Math.round((+tol || 0) * 1.5)); }
  function suspects(d) {
    var out = [], thr = threshold(d.tol);
    (d.ebenen || []).forEach(function (e, i) {
      var have = (d.rows || []).filter(function (r) { return +r[i + 1]; });
      ['L', 'R'].forEach(function (s) {
        var devs = have.map(function (r) { var m = d.m[s + '|' + e + '|' + r[0]]; return m == null ? null : +m - (+r[i + 1]); });
        devs.forEach(function (v, j) {
          if (v == null) return;
          var nb = [j - 2, j - 1, j + 1, j + 2].map(function (q) { return devs[q]; }).filter(function (x) { return x != null; });
          if (nb.length < 2) return;
          var ref = med(nb), r = v - ref;
          if (Math.abs(r) >= thr) out.push({ k: s + '|' + e + '|' + have[j][0], s: s, e: e, ei: i, nr: have[j][0], dev: v, ref: Math.round(ref), r: Math.round(r) });
        });
      });
    });
    return out.sort(function (a, b) { return Math.abs(b.r) - Math.abs(a.r); });
  }

  // ---------- Messprotokoll ----------
  var COL = ['#1f4e79', '#9a5b2a', '#2e6b3f', '#7b2d43', '#5b4a8a', '#6f6a2a', '#3f6f7a'];
  var C = { acc: '#b8391b', ink: '#1a1a1a', mut: '#5f6368', rule: '#c4c8ce', band: '#e9ecef', zebra: '#f4f5f7', brake: '#555555' };

  function protocol(d) {
    var de = d.lang !== 'en';
    function L(a, b) { return de ? a : b; }
    function sgn(v) { return v == null ? '–' : (v > 0 ? '+' : v < 0 ? '-' : '') + Math.abs(v); }
    function mean(a) { return a.length ? Math.round(a.reduce(function (x, y) { return x + y; }, 0) / a.length) : null; }
    var doc = new Doc(), X0 = 50, X1 = PW - 50, TOP = 64, BOT = PH - 58, y = 0;
    var tol = +d.tol || 0, eb = d.ebenen || [], rows = d.rows || [], br = d.brake || [], f = d.f || {};
    var name = d.name || L('Eigener Leinenplan', 'Own line plan');
    function eName(i) { return br[i] ? L('Bremse', 'Brake') : eb[i]; }
    function eShort(i) { return br[i] ? 'Br' : eb[i]; }

    // Daten
    var items = [];
    eb.forEach(function (e, i) {
      rows.forEach(function (r) {
        var soll = +r[i + 1] || 0; if (!soll) return;
        ['L', 'R'].forEach(function (s) {
          var m = d.m[s + '|' + e + '|' + r[0]]; m = m == null ? null : +m;
          items.push({ s: s, e: e, ei: i, nr: r[0], soll: soll, m: m, dev: m == null ? null : m - soll });
        });
      });
    });
    var sides = d.sides || 'LR';
    var planned = items.filter(function (o) { return sides.indexOf(o.s) >= 0; });
    var done = items.filter(function (o) { return o.m != null; });
    var bad = done.filter(function (o) { return Math.abs(o.dev) > tol; });
    var sus = suspects({ ebenen: eb, rows: rows, m: d.m, tol: tol }), susK = {};
    sus.forEach(function (q) { susK[q.k] = q; });

    function newPage() {
      doc.addPage(); y = TOP;
      doc.logo(X0, 30.5, 11);
      doc.text(X0 + 17, 40, 'UNDER PRESSURE', { size: 7.5, bold: true, spacing: 1.2 });
      doc.text(X1, 40, L('Leinenmessprotokoll ', 'Line measurement report ') + name, { size: 7.5, color: C.mut, align: 'right' });
      doc.line(X0, 47, X1, 47, { color: C.rule });
    }
    function need(h) { if (y + h > BOT) newPage(); }
    function h2(t) { need(64); y += 13; doc.text(X0, y, t, { size: 11.5, bold: true }); y += 6; doc.line(X0, y, X1, y, { color: C.rule }); y += 14; }
    function para(t, o) {
      o = o || {}; var size = o.size || 9.2, lh = size * 1.38;
      String(t).split(/\r?\n/).forEach(function (pp, pi) { if (pi) y += size * 0.45; doc.wrap(pp, size, o.bold, (o.w || (X1 - X0))).forEach(function (ln) { need(lh); doc.text(o.x || X0, y, ln, { size: size, bold: o.bold, color: o.color }); y += lh; }); });
    }
    function kv(pairs) {
      var lw = 128;
      pairs.forEach(function (p) {
        var lines = doc.wrap(p[1] == null || p[1] === '' ? '–' : String(p[1]), 9.2, false, X1 - X0 - lw);
        need(lines.length * 12.2 + 2);
        doc.text(X0, y, p[0], { size: 8.2, color: C.mut });
        lines.forEach(function (ln, k) { doc.text(X0 + lw, y + k * 12.2, ln, { size: 9.2 }); });
        y += lines.length * 12.2 + 2.5;
      });
    }

    // Kopf
    doc.logo(X0, 36, 20);
    doc.text(X0 + 29, 50.5, 'UNDER PRESSURE', { size: 10, bold: true, spacing: 1.6 });
    doc.text(X1, 44, 'underpressure.ch', { size: 8, color: C.mut, align: 'right' });
    doc.text(X1, 55, L('Leinencheck', 'Line check'), { size: 8, color: C.mut, align: 'right' });
    doc.line(X0, 68, X1, 68, { color: C.rule });
    y = 92;
    doc.text(X0, y, L('LEINENMESSPROTOKOLL', 'LINE MEASUREMENT REPORT'), { size: 8, bold: true, color: C.acc, spacing: 1 }); y += 24;
    doc.text(X0, y, name, { size: 19, bold: true }); y += 18;
    if (d.hint) para(d.hint, { size: 9, color: C.mut });
    y += 2; doc.line(X0, y, X1, y, { w: 1, color: C.ink }); y += 6;

    h2(L('Angaben', 'Details'));
    kv([
      [L('Schirm', 'Glider'), name],
      [L('Seriennummer', 'Serial number'), f.serial],
      [L('Halter', 'Owner'), f.owner],
      [L('Gemessen von', 'Measured by'), f.by],
      [L('Ort, Datum', 'Place, date'), [f.place, f.date].filter(Boolean).join(', ')]
    ]);

    h2(L('Messaufbau', 'Measurement setup'));
    var off = (+d.offA || 0) + ' mm' + (d.offEst ? L(' (aus den Messwerten geschätzt: Ebene ' + (eb[0] || 'A') + ' liegt im Median auf dem Soll)', ' (estimated from the readings: row ' + (eb[0] || 'A') + ' is on target by median)') : '');
    var offB = (+d.offBr || 0) + ' mm' + (d.offBrEst ? L(' (aus den Messwerten geschätzt)', ' (estimated from the readings)') : '');
    var riser = d.riser === 'other' ? L('Anderer Tragegurt, Unterschied zum Original je Ebene: ', 'Other riser, difference to original per row: ') +
      eb.filter(function (e, i) { return !br[i]; }).map(function (e) { return e + ' ' + sgn(+(d.rdiff || {})[e] || 0) + ' mm'; }).join(', ') : L('Original des Herstellers', 'Manufacturer original');
    kv([
      [L('Verfahren', 'Method'), L('Handlaser gegen eine Türe, Tragegurt beziehungsweise Bremsgriff an der Klinke. Hauptleinen bis zum unteren Ende des Tragegurts, der Tragegurt zählt mit. Bremsleinen bis zum Anknüpfpunkt am Bremsgriff.', 'Hand laser against a door, riser or brake handle on the door handle. Main lines to the bottom end of the riser, the riser is included. Brake lines to the attachment point on the brake handle.')],
      [L('Startpunkt Hauptleinen', 'Start point main lines'), off],
      [L('Startpunkt Bremse', 'Start point brake'), offB],
      [L('Tragegurt', 'Riser'), riser],
      [L('Toleranz', 'Tolerance'), '± ' + tol + ' mm ' + L('(Einstellung im Leinencheck)', '(setting in the line check)')],
      [L('Messbedingungen', 'Conditions'), f.cond]
    ]);

    // Ergebnis
    h2(L('Ergebnis', 'Result'));
    var byE = eb.map(function (e, i) {
      var g = { L: [], R: [] }; done.forEach(function (o) { if (o.ei === i) g[o.s].push(o.dev); });
      return { i: i, L: mean(g.L), R: mean(g.R), both: mean(g.L.concat(g.R)), n: g.L.length + g.R.length, bad: bad.filter(function (o) { return o.ei === i; }).length };
    });
    var aRef = byE[0] ? byE[0].both : null;
    para(done.length + L(' von ', ' of ') + planned.length + L(' Leinen gemessen. ', ' lines measured. ') +
      (bad.length ? bad.length + L(' Leinen ausserhalb ± ', ' lines outside ± ') + tol + ' mm.' : L('Alle gemessenen Leinen innerhalb ± ', 'All measured lines within ± ') + tol + ' mm.') +
      L(' Abweichung = Ist minus Soll, negativ heisst zu kurz.', ' Deviation = actual minus target, negative means too short.'));
    y += 4;
    var tc = [X0, X0 + 120, X0 + 185, X0 + 250, X0 + 330, X0 + 410, X1];
    var th = [L('Ebene', 'Row'), L('gemessen', 'measured'), L('Mittel links', 'Mean left'), L('Mittel rechts', 'Mean right'), L('Links - rechts', 'Left - right'), L('gegenüber ' + (eb[0] || 'A'), 'vs. ' + (eb[0] || 'A')), L('ausserhalb', 'outside')];
    need(18 + byE.length * 14);
    doc.rect(X0, y - 10, X1 - X0, 15, { fill: C.band });
    th.forEach(function (t, k) { doc.text(k ? tc[k] - 4 + (k === 6 ? 4 : 0) : X0 + 4, y, t, { size: 8.2, bold: true, align: k ? 'right' : 'left' }); });
    y += 15;
    byE.forEach(function (q) {
      var rel = q.i === 0 ? (q.both != null ? L('Bezug', 'reference') : '–') : (!br[q.i] && q.both != null && aRef != null ? sgn(q.both - aRef) + ' mm' : '–');
      var cells = [eName(q.i), String(q.n), q.L == null ? '–' : sgn(q.L) + ' mm', q.R == null ? '–' : sgn(q.R) + ' mm', q.L != null && q.R != null ? sgn(q.L - q.R) + ' mm' : '–', rel, String(q.bad)];
      cells.forEach(function (t, k) { doc.text(k ? tc[k] - 4 + (k === 6 ? 4 : 0) : X0 + 4, y, t, { size: 9, align: k ? 'right' : 'left' }); });
      y += 4; doc.line(X0, y, X1, y, { color: C.band }); y += 10;
    });

    // Diagramm über die Spannweite
    var nr = rows.length;
    if (done.length && nr) {
      need(198);
      y += 12; doc.text(X0, y, L('Abweichung über die Spannweite', 'Deviation across the span'), { size: 9.5, bold: true }); y += 8;
      var gx0 = X0 + 30, gx1 = X1, gy0 = y + 6, gh = 132, cw = (gx1 - gx0) / (2 * nr);
      var maxAbs = Math.max(tol * 2, 10); done.forEach(function (o) { maxAbs = Math.max(maxAbs, Math.abs(o.dev)); });
      maxAbs = Math.ceil(maxAbs * 1.1 / 5) * 5;
      function Y(v) { return gy0 + gh * (0.5 - v / (2 * maxAbs)); }
      if (tol) doc.rect(gx0, Y(tol), gx1 - gx0, Y(-tol) - Y(tol), { fill: C.band });
      [maxAbs, tol, 0, -tol, -maxAbs].filter(function (v, k, a) { return a.indexOf(v) === k; }).forEach(function (v) {
        doc.line(gx0, Y(v), gx1, Y(v), { color: v === 0 ? '#8a8f96' : C.rule, w: v === 0 ? 0.8 : 0.4 });
        doc.text(gx0 - 4, Y(v) + 3, sgn(v), { size: 7.5, color: C.mut, align: 'right' });
      });
      doc.line((gx0 + gx1) / 2, gy0, (gx0 + gx1) / 2, gy0 + gh, { color: '#8a8f96', dash: [2, 2] });
      eb.forEach(function (e, i) {
        var have = rows.filter(function (r) { return +r[i + 1]; }), col = br[i] ? C.brake : COL[i % COL.length];
        ['L', 'R'].forEach(function (s) {
          var pts = [];
          have.forEach(function (r, j) {
            var o = done.filter(function (q) { return q.ei === i && q.s === s && q.nr === r[0]; })[0]; if (!o) return;
            var idx = (j + 0.5) * nr / have.length - 0.5, slot = s === 'L' ? nr - 1 - idx : nr + idx;
            pts.push({ x: gx0 + (slot + 0.5) * cw, y: Y(o.dev), out: Math.abs(o.dev) > tol, slot: slot });
          });
          pts.sort(function (a, b) { return a.slot - b.slot; });
          doc.poly(pts.map(function (p) { return [p.x, p.y]; }), { color: col, w: 1.1, dash: br[i] ? [3, 2] : null });
          pts.forEach(function (p) { var r = p.out ? 2.4 : 1.4; doc.rect(p.x - r, p.y - r, 2 * r, 2 * r, { fill: col }); });
        });
      });
      y = gy0 + gh + 12;
      doc.text(gx0, y, L('Links, Flügelende', 'Left, wing tip'), { size: 7.5, color: C.mut });
      doc.text((gx0 + gx1) / 2, y, L('Mitte', 'Centre'), { size: 7.5, color: C.mut, align: 'center' });
      doc.text(gx1, y, L('Rechts, Flügelende', 'Right, wing tip'), { size: 7.5, color: C.mut, align: 'right' });
      y += 14;
      var lx = X0;
      eb.forEach(function (e, i) {
        var col = br[i] ? C.brake : COL[i % COL.length], t = eName(i);
        doc.line(lx, y - 3, lx + 14, y - 3, { color: col, w: 1.4, dash: br[i] ? [3, 2] : null });
        lx += 18 + doc.text(lx + 18, y, t, { size: 8 }) + 14;
      });
      doc.text(X1, y, L('mm, grosse Punkte ausserhalb Toleranz, graues Band ± ', 'mm, large dots outside tolerance, grey band ± ') + tol + ' mm', { size: 7.5, color: C.mut, align: 'right' });
      y += 8;
    }

    // Auffällige Leinen
    if (bad.length) {
      h2(L('Leinen ausserhalb ± ', 'Lines outside ± ') + tol + ' mm');
      var sorted = bad.slice().sort(function (a, b) { return Math.abs(b.dev) - Math.abs(a.dev); });
      var per = 6, colw = (X1 - X0) / per;
      for (var k = 0; k < sorted.length; k += per) {
        need(13);
        sorted.slice(k, k + per).forEach(function (o, j) {
          var x = X0 + j * colw;
          doc.text(x, y, o.s + ' ' + eShort(o.ei) + o.nr, { size: 9 });
          doc.text(x + colw - 14, y, sgn(o.dev), { size: 9, bold: true, align: 'right' });
        });
        y += 13;
      }
      y += 2;
      para(L('Sortiert nach Grösse der Abweichung, in mm.', 'Sorted by size of deviation, in mm.'), { size: 8, color: C.mut });
    }

    // Mögliche Messfehler
    h2(L('Mögliche Messfehler', 'Possible measuring errors'));
    if (!sus.length) para(L('Keine Leine weicht um ' + threshold(tol) + ' mm oder mehr von ihren Nachbarleinen ab.', 'No line differs by ' + threshold(tol) + ' mm or more from its neighbouring lines.'));
    else {
      var sc = [X0 + 4, X0 + 120, X0 + 240, X1 - 4];
      need(30);
      doc.rect(X0, y - 10, X1 - X0, 15, { fill: C.band });
      [L('Leine', 'Line'), L('Abweichung', 'Deviation'), L('Nachbarleinen (Median)', 'Neighbouring lines (median)'), L('Unterschied', 'Difference')].forEach(function (t, k) { doc.text(sc[k], y, t, { size: 8.2, bold: true, align: k ? 'right' : 'left' }); });
      y += 15;
      sus.forEach(function (q) {
        need(14);
        doc.text(sc[0], y, q.s + ' ' + eShort(q.ei) + q.nr, { size: 9 });
        doc.text(sc[1], y, sgn(q.dev) + ' mm', { size: 9, align: 'right' });
        doc.text(sc[2], y, sgn(q.ref) + ' mm', { size: 9, align: 'right' });
        doc.text(sc[3], y, sgn(q.r) + ' mm', { size: 9, bold: true, align: 'right' });
        y += 4; doc.line(X0, y, X1, y, { color: C.band }); y += 10;
      });
      y += 2;
    }
    para(L('Verglichen wird jede Leine mit bis zu vier Nachbarleinen derselben Ebene und Seite. Echter Verzug verläuft meist über mehrere Leinen. Weicht eine einzelne Leine um ' + threshold(tol) + ' mm oder mehr ab, ist ein Mess-, Ablese- oder Tippfehler wahrscheinlich, aber nicht sicher. Diese Leinen vor einer Änderung nachmessen.',
      'Each line is compared with up to four neighbouring lines of the same row and side. Real trim changes usually run across several lines. If a single line differs by ' + threshold(tol) + ' mm or more, a measuring, reading or typing error is likely but not certain. Re-measure these lines before changing anything.'), { size: 7.8, color: C.mut });

    // Beurteilung, Massnahmen, Unterschrift
    function field(title, txt, blank) {
      h2(title);
      if (txt) para(txt);
      else for (var i = 0; i < blank; i++) { need(20); y += 16; doc.line(X0, y, X1, y, { color: C.rule }); y += 2; }
    }
    field(L('Beurteilung', 'Assessment'), f.remarks, 4);
    field(L('Massnahmen', 'Actions'), f.actions, 3);
    function sig() {
      need(76);
      y += 24;
      doc.line(X0, y, X0 + 210, y, { color: C.ink }); doc.line(X1 - 210, y, X1, y, { color: C.ink });
      doc.text(X0, y + 11, L('Ort, Datum', 'Place, date'), { size: 8, color: C.mut }); doc.text(X1 - 210, y + 11, L('Unterschrift', 'Signature'), { size: 8, color: C.mut });
      y += 28;
      para(L('Das Protokoll hält die Messwerte und die daraus berechneten Abweichungen fest. Es ersetzt keine Nachprüfung nach den Vorgaben des Herstellers. Die Toleranz ist im Leinencheck eingestellt und stammt nicht zwingend vom Hersteller.',
        'This report records the readings and the deviations calculated from them. It does not replace an inspection according to the manufacturer\'s instructions. The tolerance is set in the line check and does not necessarily come from the manufacturer.'), { size: 7.8, color: C.mut });
    }
    var sigDone = false;
    if (y + 100 <= BOT) { sig(); sigDone = true; }
    // Messwerte, ab neuer Seite
    newPage();
    doc.text(X0, y, L('Messwerte', 'Readings'), { size: 11.5, bold: true }); y += 6; doc.line(X0, y, X1, y, { color: C.rule }); y += 8;
    var cx = { e: X0 + 4, nr: X0 + 95, soll: X0 + 165, il: X0 + 245, al: X0 + 300, ir: X0 + 355, ar: X0 + 405, lr: X1 - 4 };
    function head() {
      doc.rect(X0, y, X1 - X0, 28, { fill: C.band });
      doc.text((cx.il + cx.al) / 2 - 22, y + 10, L('Links', 'Left'), { size: 8.2, bold: true, align: 'center' });
      doc.text((cx.ir + cx.ar) / 2 - 22, y + 10, L('Rechts', 'Right'), { size: 8.2, bold: true, align: 'center' });
      var yy = y + 23;
      doc.text(cx.e, yy, L('Ebene', 'Row'), { size: 8.2, bold: true });
      doc.text(cx.nr, yy, 'Nr', { size: 8.2, bold: true, align: 'right' });
      doc.text(cx.soll, yy, L('Soll', 'Target'), { size: 8.2, bold: true, align: 'right' });
      doc.text(cx.il, yy, L('Ist', 'Actual'), { size: 8.2, bold: true, align: 'right' });
      doc.text(cx.al, yy, L('Abw.', 'Dev.'), { size: 8.2, bold: true, align: 'right' });
      doc.text(cx.ir, yy, L('Ist', 'Actual'), { size: 8.2, bold: true, align: 'right' });
      doc.text(cx.ar, yy, L('Abw.', 'Dev.'), { size: 8.2, bold: true, align: 'right' });
      doc.text(cx.lr, yy, L('Links - rechts', 'Left - right'), { size: 8.2, bold: true, align: 'right' });
      y += 28 + 11;
    }
    head();
    var RH = 11.4, z = 0;
    eb.forEach(function (e, i) {
      rows.forEach(function (r) {
        var soll = +r[i + 1] || 0; if (!soll) return;
        if (y + RH > BOT) { newPage(); head(); z = 0; }
        var oL = items.filter(function (o) { return o.ei === i && o.s === 'L' && o.nr === r[0]; })[0], oR = items.filter(function (o) { return o.ei === i && o.s === 'R' && o.nr === r[0]; })[0];
        if (z++ % 2) doc.rect(X0, y - 8.2, X1 - X0, RH, { fill: C.zebra });
        doc.text(cx.e, y, eName(i), { size: 8.6 });
        doc.text(cx.nr, y, r[0], { size: 8.6, align: 'right' });
        doc.text(cx.soll, y, String(soll), { size: 8.6, align: 'right' });
        [[oL, cx.il, cx.al], [oR, cx.ir, cx.ar]].forEach(function (q) {
          var o = q[0];
          doc.text(q[1], y, o && o.m != null ? String(o.m) : '–', { size: 8.6, align: 'right', color: o && o.m != null ? C.ink : C.mut });
          doc.text(q[2], y, o && o.dev != null ? sgn(o.dev) + (susK[o.s + '|' + o.e + '|' + o.nr] ? '?' : '') : '–', { size: 8.6, align: 'right', bold: !!(o && o.dev != null && Math.abs(o.dev) > tol), color: o && o.dev != null ? C.ink : C.mut });
        });
        doc.text(cx.lr, y, oL && oR && oL.m != null && oR.m != null ? sgn(oL.m - oR.m) : '–', { size: 8.6, align: 'right', color: oL && oR && oL.m != null && oR.m != null ? C.ink : C.mut });
        y += RH;
      });
      doc.line(X0, y - 7.6, X1, y - 7.6, { color: C.rule }); y += 3; z = 0;
    });
    y += 4;
    para(L('Werte in mm. Ist = Laserwert minus Startpunkt (und Tragegurtunterschied). Fett: ausserhalb ± ', 'Values in mm. Actual = laser reading minus start point (and riser difference). Bold: outside ± ') + tol + L(' mm. Fragezeichen: möglicher Messfehler, nachmessen.', ' mm. Question mark: possible measuring error, re-measure.'), { size: 7.8, color: C.mut });

    if (!sigDone) sig();

    // Fusszeilen
    var np = doc.pages.length;
    doc.pages.forEach(function (pg, i) {
      doc.cur = pg;
      doc.line(X0, PH - 40, X1, PH - 40, { color: C.rule });
      doc.text(X0, PH - 28, L('Under Pressure, underpressure.ch. Erstellt mit dem Leinencheck am ', 'Under Pressure, underpressure.ch. Created with the line check on ') + (d.created || ''), { size: 7.5, color: C.mut });
      doc.text(X1, PH - 28, L('Seite ', 'Page ') + (i + 1) + L(' von ', ' of ') + np, { size: 7.5, color: C.mut, align: 'right' });
    });
    return doc.bytes({ title: L('Leinenmessprotokoll ', 'Line measurement report ') + name, producer: 'underpressure.ch Leinencheck' });
  }

  var api = { protocol: protocol, suspects: suspects, threshold: threshold, Doc: Doc, width: width };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else g.LCPDF = api;
})(typeof window !== 'undefined' ? window : this);
