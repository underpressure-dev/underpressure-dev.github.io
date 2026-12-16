/* Leitstand-Simulation der Seite RF-Spektrum. Alle Daten sind synthetisch und entstehen im Browser. */
(function () {
  'use strict';
  var sim = document.querySelector('.rf-sim');
  if (!sim) return;
  var de = (document.documentElement.lang || 'de').slice(0, 2) === 'de';
  var T = de ? {
    pause: 'Pause', play: 'Fortsetzen', sim: 'SIMULATION', freq: 'Frequenz (MHz)', noise: 'Rauschboden',
    level: 'Pegel', now: 'jetzt', bc: 'Rundfunksignal', nb: 'Schmalbandträger', off: 'zurzeit nicht aktiv', on: 'aktiv',
    range: 'Frequenzbereich', time: 'Zeit', dur: 'Dauer', peak: 'Spitzenpegel', snr: 'SNR', cls: 'Klassifikations\u00advorschlag',
    show: 'Im Spektrum anzeigen', cont: 'dauerhaft', example: 'Synthetischer Ausschnitt',
    speed: 'Geschwindigkeit', course: 'Kurs', extra: 'Mehrweglänge', delay: 'Laufzeitdifferenz', dopp: 'Dopplerablage', post: 'Spitze nach Integration',
    overNoise: 'dB über Rauschen', corrX: 'Mehrweglänge (km)', corrY: 'dB über Rauschen', rdX: 'Mehrweglänge (km)', rdY: 'Doppler (Hz)',
    offs: 'Ablage von 227.360 MHz (kHz)', tx: 'Beispielsender', rx: 'Empfänger', obj: 'Objekt ',
    st: 'Beispielstation ', brg: 'Peilung ', fix: 'Schnittpunkt', nofix: 'Kein Schnittpunkt: mindestens zwei Stationen nötig', event: 'Ereignis', hidden: 'ausgeblendet',
    spread: 'Sektoren: angenommener Winkelfehler ±3°', fixed: 'aus den sichtbaren Peilungen berechnet', simulated: 'simuliert', freqL: 'Frequenz'
  } : {
    pause: 'Pause', play: 'Resume', sim: 'SIMULATION', freq: 'Frequency (MHz)', noise: 'Noise floor',
    level: 'Level', now: 'now', bc: 'Broadcast signal', nb: 'Narrowband carrier', off: 'currently inactive', on: 'active',
    range: 'Frequency range', time: 'Time', dur: 'Duration', peak: 'Peak level', snr: 'SNR', cls: 'Suggested classification',
    show: 'Show in spectrum', cont: 'continuous', example: 'Synthetic excerpt',
    speed: 'Speed', course: 'Course', extra: 'Extra path length', delay: 'Delay', dopp: 'Doppler offset', post: 'Peak after integration',
    overNoise: 'dB above noise', corrX: 'Extra path length (km)', corrY: 'dB above noise', rdX: 'Extra path length (km)', rdY: 'Doppler (Hz)',
    offs: 'Offset from 227.360 MHz (kHz)', tx: 'Example transmitter', rx: 'Receiver', obj: 'Object ',
    st: 'Example station ', brg: 'Bearing ', fix: 'Intersection', nofix: 'No intersection: at least two stations needed', event: 'Event', hidden: 'hidden',
    spread: 'Sectors: assumed angular error ±3°', fixed: 'computed from the visible bearings', simulated: 'simulated', freqL: 'Frequency'
  };
  var $ = function (s) { return sim.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(sim.querySelectorAll(s)); };
  var C = { grid: '#1c242d', txt: '#8d98a3', trace: '#7fd6b5', acc: '#ff7a59', fg: '#dfe3e7', dim: '#4d5a67' };
  var FONT = '10px ui-monospace, "Cascadia Mono", Consolas, monospace';
  var reduceQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  function gauss() { return (Math.random() + Math.random() + Math.random() + Math.random() - 2) * 1.732; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function clockStr(s) { s = Math.floor(s); return pad(Math.floor(s / 3600) % 24) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60); }
  function fx(v, d) { var s = v.toFixed(d); if (/^-0(\.0+)?$/.test(s)) s = s.slice(1); return s.replace('-', '−'); }
  function sgn(v, d) { return (v > 0 ? '+' : '') + fx(v, d); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function kv(dl, rows) {
    dl.textContent = '';
    rows.forEach(function (r) { var d = el('div'); d.appendChild(el('dt', null, r[0])); d.appendChild(el('dd', null, r[1])); dl.appendChild(d); });
  }
  function ctx2d(cv) {
    var w = cv.clientWidth, h = cv.clientHeight, r = Math.min(window.devicePixelRatio || 1, 2);
    if (!w || !h) return null;
    if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
    var g = cv.getContext('2d');
    g.setTransform(r, 0, 0, r, 0, 0);
    g.clearRect(0, 0, w, h);
    g.font = FONT; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.lineWidth = 1; g.setLineDash([]);
    return { g: g, w: w, h: h, r: r };
  }
  function mark(c) {
    c.g.save(); c.g.font = FONT; c.g.textAlign = 'right'; c.g.fillStyle = 'rgba(255,122,89,.75)';
    c.g.fillText(T.sim, c.w - 6, 12); c.g.restore();
  }
  function axes(c, o) {
    var g = c.g, m = { l: 38, r: 10, t: 18, b: o.xlabel ? 32 : 20 };
    var pw = c.w - m.l - m.r, ph = c.h - m.t - m.b;
    var X = function (v) { return m.l + (v - o.x0) / (o.x1 - o.x0) * pw; };
    var Y = function (v) { return m.t + (o.y1 - v) / (o.y1 - o.y0) * ph; };
    g.strokeStyle = C.grid; g.fillStyle = C.txt;
    var xt = (pw < 420 && o.xtS) ? o.xtS : o.xt;
    xt.forEach(function (v) {
      var x = Math.round(X(v)) + .5; g.beginPath(); g.moveTo(x, m.t); g.lineTo(x, m.t + ph); g.stroke();
      g.textAlign = 'center'; g.fillText(o.xf ? o.xf(v) : fx(v, 0), Math.min(Math.max(x, m.l + 6), c.w - 14), m.t + ph + 13);
    });
    o.yt.forEach(function (v) {
      var y = Math.round(Y(v)) + .5; g.beginPath(); g.moveTo(m.l, y); g.lineTo(m.l + pw, y); g.stroke();
      g.textAlign = 'right'; g.fillText(fx(v, 0), m.l - 5, y + 3);
    });
    g.textAlign = 'left';
    if (o.ylabel) g.fillText(o.ylabel, 4, 11);
    if (o.xlabel) { g.textAlign = 'center'; g.fillText(o.xlabel, m.l + pw / 2, c.h - 4); g.textAlign = 'left'; }
    return { X: X, Y: Y, m: m, pw: pw, ph: ph };
  }

  /* ---------- Szenario A: UKW-Band ---------- */
  var F0 = 209, F1 = 230, N = 1024, FLOOR = -95;
  var SIG = [
    { f: 209.936, p: -38 }, { f: 211.648, p: -52 }, { f: 213.36, p: -29 }, { f: 215.072, p: -46 }, { f: 216.928, p: -34 },
    { f: 220.352, p: -43 }, { f: 222.064, p: -57 }, { f: 223.936, p: -36 }, { f: 227.36, p: -31 },
    { f: 218.64, p: -68, nb: true }
  ];
  function nbOn(t) { var s = ((t % 30) + 30) % 30; return s < 8; }
  function levelOf(s, t) { return s.p + 1.6 * Math.sin(t * 0.7 + s.f) + 0.9 * Math.sin(t * 2.3 + s.f * 3); }
  function makeRow(t) {
    var row = new Float32Array(N), i, df = (F1 - F0) / N;
    for (i = 0; i < N; i++) row[i] = FLOOR + 2.3 * gauss();
    SIG.forEach(function (s) {
      if (s.nb && !nbOn(t)) return;
      var lv = levelOf(s, t), hw = s.nb ? 0.013 : 0.768, c = (s.f - F0) / df, span = Math.ceil(hw * 1.8 / df);
      for (i = Math.max(0, Math.floor(c - span)); i <= Math.min(N - 1, Math.ceil(c + span)); i++) {
        var d = Math.abs((i + .5) * df + F0 - s.f) / hw, v = lv - 6 * Math.pow(d, 4) + 1.5 * gauss();
        if (s.nb && Math.abs(i + .5 - c) <= 1) v = lv + .6 * gauss();
        if (v > row[i]) row[i] = v;
      }
    });
    return row;
  }
  var RATE = 4, ROWS = 240, START = 9 * 3600 + 14 * 60;
  var tNow = START, hist = [], markerIdx = 4;
  (function () { for (var k = ROWS - 1; k >= 0; k--) hist.push({ t: tNow - k / RATE, v: makeRow(tNow - k / RATE) }); })();

  var lut = (function () {
    var stops = [[0, 6, 9, 12], [.18, 12, 26, 30], [.4, 27, 82, 74], [.62, 127, 214, 181], [.82, 255, 122, 89], [1, 255, 235, 224]], out = [], i, k;
    for (i = 0; i < 256; i++) {
      var x = i / 255;
      for (k = 1; k < stops.length - 1 && x > stops[k][0]; k++);
      var a = stops[k - 1], b = stops[k], u = (x - a[0]) / (b[0] - a[0]);
      out.push([a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, a[3] + (b[3] - a[3]) * u]);
    }
    return out;
  })();
  var wfBuf = document.createElement('canvas'); wfBuf.width = N / 2; wfBuf.height = ROWS;
  var wfG = wfBuf.getContext('2d'), wfLine = wfG.createImageData(N / 2, 1);
  function paintLine(v, y) {
    var d = wfLine.data, i;
    for (i = 0; i < N / 2; i++) {
      var l = Math.max(v[2 * i], v[2 * i + 1]), q = Math.round((l + 102) / 77 * 255);
      var c = lut[Math.max(0, Math.min(255, q))], o = i * 4;
      d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
    }
    wfG.putImageData(wfLine, 0, y);
  }
  hist.forEach(function (h, k) { paintLine(h.v, ROWS - 1 - k); });
  function pushRow(t) {
    var v = makeRow(t);
    hist.push({ t: t, v: v }); hist.shift();
    wfG.drawImage(wfBuf, 0, 0, N / 2, ROWS - 1, 0, 1, N / 2, ROWS - 1);
    paintLine(v, 0);
  }

  var cSpec = $('[data-c="spec"]'), cWf = $('[data-c="wf"]'), cTime = $('[data-c="time"]');
  var FT = [210, 214, 218, 222, 226, 230], FTS = [210, 220, 230];
  function idxOf(f) { return Math.max(0, Math.min(N - 1, Math.floor((f - F0) / (F1 - F0) * N))); }
  function levelAt(v, f) { var i = idxOf(f), m = v[i]; if (i > 0) m = Math.max(m, v[i - 1]); if (i < N - 1) m = Math.max(m, v[i + 1]); return m; }
  function drawA() {
    var s = SIG[markerIdx], last = hist[hist.length - 1].v, c, a, g;
    if ((c = ctx2d(cSpec))) {
      g = c.g; a = axes(c, { x0: F0, x1: F1, y0: -110, y1: -10, xt: FT, xtS: FTS, yt: [-100, -80, -60, -40, -20], ylabel: 'dBFS', xlabel: T.freq });
      g.setLineDash([3, 4]); g.strokeStyle = C.dim; g.beginPath(); g.moveTo(a.m.l, a.Y(FLOOR)); g.lineTo(a.m.l + a.pw, a.Y(FLOOR)); g.stroke(); g.setLineDash([]);
      g.strokeStyle = C.trace; g.beginPath();
      var cols = Math.floor(a.pw), x, i;
      for (x = 0; x < cols; x++) {
        var i0 = Math.floor(x / cols * N), i1 = Math.max(i0 + 1, Math.floor((x + 1) / cols * N)), m = -200;
        for (i = i0; i < i1; i++) if (last[i] > m) m = last[i];
        if (x) g.lineTo(a.m.l + x, a.Y(m)); else g.moveTo(a.m.l, a.Y(m));
      }
      g.stroke();
      var mx = a.X(s.f), ml = levelAt(last, s.f);
      g.strokeStyle = C.acc; g.beginPath(); g.moveTo(mx, a.m.t); g.lineTo(mx, a.m.t + a.ph); g.stroke();
      g.strokeRect(mx - 4, a.Y(ml) - 4, 8, 8);
      mark(c);
    }
    if ((c = ctx2d(cWf))) {
      g = c.g; a = axes(c, { x0: F0, x1: F1, y0: -60, y1: 0, xt: FT, xtS: FTS, yt: [], ylabel: 's', xlabel: T.freq });
      g.imageSmoothingEnabled = false;
      g.drawImage(wfBuf, a.m.l, a.m.t, a.pw, a.ph);
      g.fillStyle = C.txt; g.textAlign = 'right';
      [0, -20, -40, -60].forEach(function (v) { g.fillText(fx(v, 0), a.m.l - 5, Math.min(a.Y(v) + 3, a.m.t + a.ph)); });
      g.strokeStyle = 'rgba(255,122,89,.55)'; g.setLineDash([2, 3]);
      g.beginPath(); g.moveTo(a.X(s.f), a.m.t); g.lineTo(a.X(s.f), a.m.t + a.ph); g.stroke(); g.setLineDash([]);
      mark(c);
    }
    if ((c = ctx2d(cTime))) {
      g = c.g; a = axes(c, { x0: -60, x1: 0, y0: -110, y1: -10, xt: [-60, -45, -30, -15, 0], xtS: [-60, -30, 0], yt: [-100, -60, -20], ylabel: 'dBFS', xf: function (v) { return v ? fx(v, 0) + ' s' : T.now; } });
      g.strokeStyle = C.acc; g.beginPath();
      var t1 = hist[hist.length - 1].t;
      hist.forEach(function (h, k) { var px = a.X(Math.max(-60, h.t - t1)), py = a.Y(levelAt(h.v, s.f)); if (k) g.lineTo(px, py); else g.moveTo(px, py); });
      g.stroke(); mark(c);
    }
    var lv = levelAt(last, s.f), act = !s.nb || nbOn(hist[hist.length - 1].t);
    var txt = fx(s.f, 3) + ' MHz  |  ' + fx(lv, 0) + ' dBFS  |  ' + (act ? T.snr + ' ' + fx(lv - FLOOR, 0) + ' dB' : T.off);
    var out = $('[data-read-a]');
    if (out.textContent !== txt) out.textContent = txt;
  }
  var sel = $('[data-marker]');
  SIG.map(function (s, i) { return { s: s, i: i }; }).sort(function (a, b) { return a.s.f - b.s.f; }).forEach(function (o) {
    var op = el('option', null, fx(o.s.f, 3) + ' MHz, ' + (o.s.nb ? T.nb : T.bc)); op.value = o.i; if (o.i === markerIdx) op.selected = true; sel.appendChild(op);
  });
  sel.addEventListener('change', function () { markerIdx = +sel.value; drawA(); });
  [cSpec, cWf].forEach(function (cv) {
    cv.addEventListener('click', function (ev) {
      var b = cv.getBoundingClientRect(), f = F0 + (ev.clientX - b.left - 39) / (b.width - 50) * (F1 - F0), best = 0;
      SIG.forEach(function (s, i) { if (Math.abs(s.f - f) < Math.abs(SIG[best].f - f)) best = i; });
      markerIdx = best; sel.value = best; drawA();
    });
  });
  var wrapA = $('[data-specwrap]');
  $$('[data-view]').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('[data-view]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      wrapA.setAttribute('data-view-is', b.getAttribute('data-view')); drawA();
    });
  });

  /* ---------- Szenario B: Ereignisse ---------- */
  var EV = [
    { a: '09:13:30', d: 8, f0: 218.627, f1: 218.653, p: -68, m: 9, k: de ? 'Schmalbandträger, zeitweise aktiv, nicht zugeordnet' : 'Narrowband carrier, intermittent, unassigned', shape: 'line' },
    { a: '09:13:00', d: 8, f0: 218.627, f1: 218.653, p: -68, m: 9, k: de ? 'Schmalbandträger, Wiederholung nach 30 s' : 'Narrowband carrier, repeats after 30 s', shape: 'line' },
    { a: '09:12:41', d: 0, f0: 226.592, f1: 228.128, p: -31, m: 4, k: de ? 'DAB+-Ensemble, dauerhaft' : 'DAB+ ensemble, continuous', shape: 'fm' },
    { a: '09:11:57', d: 0.4, f0: 212.1, f1: 215.3, p: -78, k: de ? 'Kurzer breitbandiger Impuls, mögliche Störung' : 'Short broadband pulse, possible interference', shape: 'pulse' },
    { a: '09:10:15', d: 115, f0: 221.296, f1: 222.832, p: -57, m: 7, k: de ? 'Pegelanstieg um 9 dB, mögliche Ausbreitungsänderung' : 'Level rise of 9 dB, possible change in propagation', shape: 'rise' },
    { a: '09:09:03', d: 0.7, f0: 225.548, f1: 225.748, p: -81, k: de ? 'Kurzzeitiges Signal auf sonst freiem Kanal, unklar (Störung oder Nebenaussendung)' : 'Short signal on an otherwise empty channel, unclear (interference or spurious emission)', shape: 'burst' }
  ];
  var evSel = 0, evList = $('[data-events]'), evDet = $('[data-evdetail]'), evCanvas = null;
  function evDur(e) { return e.d === 0 ? T.cont : fx(e.d, e.d < 1 ? 1 : 0) + ' s'; }
  function evDraw() {
    if (!evCanvas) return;
    var c = ctx2d(evCanvas); if (!c) return;
    var e = EV[evSel], wide = e.shape === 'pulse' ? 8 : (e.shape === 'line' ? .2 : Math.max(1, (e.f1 - e.f0) * 2));
    var mid = (e.f0 + e.f1) / 2, x0 = mid - wide / 2, x1 = mid + wide / 2;
    var dec = wide > 2 ? 0 : (wide < .5 ? 2 : 1);
    var tk = [x0 + wide * .1, mid, x1 - wide * .1];
    var a = axes(c, { x0: x0, x1: x1, y0: 0, y1: 1, xt: tk, yt: [], xf: function (v) { return fx(v, Math.max(dec, 2)); }, xlabel: T.freq, ylabel: T.example });
    var g = c.g, x = a.X(e.f0), w = Math.max(2, a.X(e.f1) - x), top = a.m.t, h = a.ph;
    g.fillStyle = '#0b1114'; g.fillRect(a.m.l, top, a.pw, h);
    var y0 = .3, y1 = .7;
    if (e.shape === 'fm') { y0 = 0; y1 = 1; }
    if (e.shape === 'pulse' || e.shape === 'burst') { y0 = .47; y1 = .53; }
    if (e.shape === 'rise') { y0 = 0; y1 = 1; }
    var rows = 60, r, q;
    for (r = 0; r < rows; r++) {
      var u = r / rows, on = u >= y0 && u < y1;
      for (q = 0; q < 90; q++) {
        var px = a.m.l + q / 90 * a.pw, inX = px + a.pw / 90 > x && px < x + w;
        var l = FLOOR + 3 * gauss();
        if (on && inX) { l = e.p + 3 * gauss(); if (e.shape === 'rise') l -= 9 * u; }
        var col = lut[Math.max(0, Math.min(255, Math.round((l + 102) / 77 * 255)))];
        g.fillStyle = 'rgb(' + (col[0] | 0) + ',' + (col[1] | 0) + ',' + (col[2] | 0) + ')';
        g.fillRect(px, top + u * h, a.pw / 90 + .6, h / rows + .6);
      }
    }
    g.strokeStyle = C.acc; g.setLineDash([3, 3]);
    g.strokeRect(x - 2, top + y0 * h + (y0 ? -2 : 1), w + 4, (y1 - y0) * h + (y0 ? 4 : -2));
    mark(c);
  }
  function evRender() {
    evList.textContent = '';
    EV.forEach(function (e, i) {
      var b = el('button'); b.type = 'button'; b.setAttribute('aria-pressed', i === evSel ? 'true' : 'false');
      b.appendChild(el('span', 't', e.a));
      b.appendChild(el('span', 'f', fx((e.f0 + e.f1) / 2, 2) + ' MHz'));
      b.appendChild(el('span', 's', fx(e.p, 0) + ' dBFS'));
      b.appendChild(el('span', 'k', e.k));
      b.addEventListener('click', function () {
        evSel = i;
        Array.prototype.forEach.call(evList.children, function (x, k) { x.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
        evDetail();
      });
      evList.appendChild(b);
    });
    evDetail();
  }
  function evDetail() {
    var e = EV[evSel];
    evDet.textContent = '';
    evCanvas = el('canvas', 'rf-c rf-c-ev'); evCanvas.setAttribute('role', 'img'); evCanvas.setAttribute('aria-label', T.example + ': ' + e.k);
    evDet.appendChild(evCanvas);
    var dl = el('dl', 'rf-kv');
    kv(dl, [[T.time, e.a], [T.dur, evDur(e)], [T.range, fx(e.f0, 3) + ' – ' + fx(e.f1, 3) + ' MHz'], [T.peak, fx(e.p, 0) + ' dBFS'], [T.snr, fx(e.p - FLOOR, 0) + ' dB'], [T.cls, e.k]]);
    evDet.appendChild(dl);
    if (e.m !== undefined) {
      var b = el('button', null, T.show); b.type = 'button';
      b.addEventListener('click', function () { markerIdx = e.m; sel.value = e.m; select(0, true); });
      evDet.appendChild(b);
    }
    evDraw();
  }

  /* ---------- Szenario C: passives Radar ---------- */
  var LIGHT = 299792458, FC = 227.36e6, LAMBDA = LIGHT / FC;
  var TX = { x: -18, y: 12 }, RX = { x: 0, y: 0 };
  var OBJ = [
    { x: 6, y: 18, v: 230, c: 250, snr: 22 },
    { x: -6, y: -16, v: 140, c: 40, snr: 17 },
    { x: 18, y: 4, v: 70, c: 330, snr: 14 }
  ];
  function state(o, t) {
    var r = o.c * Math.PI / 180, vx = o.v * Math.sin(r), vy = o.v * Math.cos(r);
    var x = o.x + vx * t / 1000, y = o.y + vy * t / 1000;
    var dt = Math.hypot(x - TX.x, y - TX.y), dr = Math.hypot(x - RX.x, y - RX.y);
    var rate = ((x - TX.x) * vx + (y - TX.y) * vy) / dt + ((x - RX.x) * vx + (y - RX.y) * vy) / dr;
    var L = Math.hypot(TX.x - RX.x, TX.y - RX.y), dR = dt + dr - L;
    return { x: x, y: y, sum: dt + dr, L: L, dR: dR, tau: dR * 1e9 / LIGHT, fd: -rate / LAMBDA };
  }
  var objSel = 0, tSel = 0;
  function seeded(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
  function drawChannel(cv, top, seed) {
    var c = ctx2d(cv); if (!c) return;
    var a = axes(c, { x0: -1200, x1: 1200, y0: -110, y1: -10, xt: [-800, 0, 800], yt: [-100, -60, -20], ylabel: 'dBFS', xlabel: T.offs });
    var rnd = seeded(seed), sh = seeded(5), g = c.g, i, n = 260;
    g.strokeStyle = C.trace; g.beginPath();
    for (i = 0; i <= n; i++) {
      var f = -1200 + 2400 * i / n, common = (sh() - .5) * 7, l = top - 7 * Math.pow(Math.abs(f) / 790, 14) - 1.5 * Math.pow(f / 790, 2) + common + (rnd() - .5) * 2;
      l = Math.max(l, FLOOR + (rnd() - .5) * 6);
      if (i) g.lineTo(a.X(f), a.Y(l)); else g.moveTo(a.X(f), a.Y(l));
    }
    g.stroke(); mark(c);
  }
  function drawCorr(s, o) {
    var c = ctx2d($('[data-c="corr"]')); if (!c) return;
    var a = axes(c, { x0: 0, x1: 60, y0: -5, y1: 30, xt: [0, 10, 20, 30, 40, 50, 60], xtS: [0, 20, 40, 60], yt: [0, 10, 20], ylabel: T.corrY, xlabel: T.corrX });
    var g = c.g, rnd = seeded(31 + objSel * 7 + tSel), i, n = 1800, nz = [], k;
    for (k = 0; k < 303; k++) nz.push(Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * 2.2 - 2);
    g.strokeStyle = C.trace; g.beginPath();
    for (i = 0; i <= n; i++) {
      var x = 60 * i / n, u = x / 0.2, j = Math.floor(u), fr = u - j, sm = fr * fr * (3 - 2 * fr);
      var noise = nz[j] * (1 - sm) + nz[j + 1] * sm, d = (x - s.dR) / 0.2;
      var mainl = Math.exp(-d * d * 1.6) * Math.pow(10, o.snr / 10);
      var l = 10 * Math.log10(Math.pow(10, noise / 10) + mainl);
      if (i) g.lineTo(a.X(x), a.Y(Math.max(-5, l))); else g.moveTo(a.X(x), a.Y(Math.max(-5, l)));
    }
    g.stroke();
    var px = a.X(s.dR);
    g.strokeStyle = C.acc; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(px, a.m.t); g.lineTo(px, a.m.t + a.ph); g.stroke(); g.setLineDash([]);
    g.fillStyle = C.acc; g.textAlign = px > c.w * .65 ? 'right' : 'left';
    g.fillText(fx(s.dR, 1) + ' km / ' + fx(s.tau, 1) + ' µs', px + (px > c.w * .65 ? -7 : 7), a.m.t + 11);
    mark(c);
  }
  function drawRD() {
    var c = ctx2d($('[data-c="rd"]')); if (!c) return;
    var a = axes(c, { x0: 0, x1: 60, y0: -450, y1: 450, xt: [0, 20, 40, 60], yt: [-400, -200, 0, 200, 400], ylabel: T.rdY, xlabel: T.rdX });
    var g = c.g, rnd = seeded(77), nx = 40, ny = 80, i, j;
    for (i = 0; i < nx; i++) for (j = 0; j < ny; j++) {
      var v = rnd() * rnd(), col = lut[Math.round(20 + v * 75)];
      g.fillStyle = 'rgb(' + (col[0] | 0) + ',' + (col[1] | 0) + ',' + (col[2] | 0) + ')';
      g.fillRect(a.m.l + i * a.pw / nx, a.m.t + j * a.ph / ny, a.pw / nx + .6, a.ph / ny + .6);
    }
    g.strokeStyle = 'rgba(141,152,163,.45)'; g.setLineDash([2, 4]); g.beginPath(); g.moveTo(a.m.l, a.Y(0)); g.lineTo(a.m.l + a.pw, a.Y(0)); g.stroke(); g.setLineDash([]);
    OBJ.forEach(function (o, k) {
      var s = state(o, tSel), x = a.X(s.dR), y = a.Y(s.fd), q = lut[Math.round(150 + o.snr * 4)], cw = a.pw / nx;
      g.fillStyle = 'rgb(' + (q[0] | 0) + ',' + (q[1] | 0) + ',' + (q[2] | 0) + ')';
      g.fillRect(x - cw / 2, y - 2.5, cw, 5);
      g.strokeStyle = k === objSel ? C.acc : C.txt; g.strokeRect(x - 11, y - 11, 22, 22);
      g.fillStyle = k === objSel ? C.acc : C.fg; g.textAlign = 'left'; g.fillText(String(k + 1), x + 15, y + 3);
    });
    mark(c);
  }
  function drawGeo() {
    var c = ctx2d($('[data-c="geo"]')); if (!c) return;
    var g = c.g, xmin = -34, xmax = 32, ymin = -30, ymax = 34, sc = Math.min((c.w - 16) / (xmax - xmin), (c.h - 16) / (ymax - ymin));
    var ox = c.w / 2 - (xmin + xmax) / 2 * sc, oy = c.h / 2 + (ymin + ymax) / 2 * sc;
    var X = function (x) { return ox + x * sc; }, Y = function (y) { return oy - y * sc; }, k;
    g.strokeStyle = C.grid;
    for (k = -60; k <= 60; k += 10) {
      g.beginPath(); g.moveTo(X(k), 0); g.lineTo(X(k), c.h); g.stroke();
      g.beginPath(); g.moveTo(0, Y(k)); g.lineTo(c.w, Y(k)); g.stroke();
    }
    var s = state(OBJ[objSel], tSel), A = s.sum / 2, f = s.L / 2, B = Math.sqrt(Math.max(0, A * A - f * f));
    g.save(); g.translate(X((TX.x + RX.x) / 2), Y((TX.y + RX.y) / 2)); g.rotate(-Math.atan2(RX.y - TX.y, RX.x - TX.x));
    g.strokeStyle = 'rgba(255,122,89,.6)'; g.setLineDash([4, 4]); g.beginPath(); g.ellipse(0, 0, A * sc, B * sc, 0, 0, 2 * Math.PI); g.stroke(); g.restore();
    g.setLineDash([]);
    g.strokeStyle = C.dim; g.beginPath(); g.moveTo(X(TX.x), Y(TX.y)); g.lineTo(X(RX.x), Y(RX.y)); g.stroke();
    g.strokeStyle = C.acc; g.beginPath(); g.moveTo(X(TX.x), Y(TX.y)); g.lineTo(X(s.x), Y(s.y)); g.lineTo(X(RX.x), Y(RX.y)); g.stroke();
    g.fillStyle = C.fg;
    g.fillRect(X(TX.x) - 4, Y(TX.y) - 4, 8, 8); g.textAlign = 'left'; g.fillText(T.tx, X(TX.x) - 10, Y(TX.y) - 9);
    g.beginPath(); g.moveTo(X(0), Y(0) - 6); g.lineTo(X(0) + 6, Y(0) + 5); g.lineTo(X(0) - 6, Y(0) + 5); g.fill(); g.fillText(T.rx, X(0) + 10, Y(0) + 14);
    OBJ.forEach(function (o, i) {
      var p = state(o, tSel), r = o.c * Math.PI / 180;
      g.strokeStyle = g.fillStyle = i === objSel ? C.acc : C.trace;
      g.beginPath(); g.arc(X(p.x), Y(p.y), 4.5, 0, 2 * Math.PI); g.stroke();
      g.beginPath(); g.moveTo(X(p.x), Y(p.y)); g.lineTo(X(p.x) + 18 * Math.sin(r), Y(p.y) - 18 * Math.cos(r)); g.stroke();
      g.fillText(String(i + 1), X(p.x) + 8, Y(p.y) - 8);
    });
    g.fillStyle = C.txt; g.fillText('10 km', 8, c.h - 14);
    g.strokeStyle = C.txt; g.beginPath(); g.moveTo(8, c.h - 8); g.lineTo(8 + 10 * sc, c.h - 8); g.stroke();
    mark(c);
  }
  function drawC() {
    var o = OBJ[objSel], s = state(o, tSel);
    drawChannel($('[data-c="ref"]'), -22, 11);
    drawChannel($('[data-c="surv"]'), -41, 23);
    drawCorr(s, o); drawRD(); drawGeo();
    kv($('[data-read-c]'), [
      [T.speed, o.v + ' m/s'], [T.course, o.c + '°'], [T.extra, fx(s.dR, 2) + ' km'],
      [T.delay, fx(s.tau, 1) + ' µs'], [T.dopp, sgn(s.fd, 0) + ' Hz'], [T.post, o.snr + ' ' + T.overNoise]
    ]);
  }
  $$('[data-obj]').forEach(function (b) {
    b.addEventListener('click', function () {
      objSel = +b.getAttribute('data-obj');
      $$('[data-obj]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      drawC();
    });
  });
  var tIn = $('[data-t]');
  tIn.value = 0;
  tIn.addEventListener('input', function () { tSel = +tIn.value; $('[data-t-out]').textContent = tSel + ' s'; drawC(); });

  /* ---------- Szenario D: Lagebild auf Reliefgrund, Positionen frei erfunden ---------- */
  var IW = 1812, IH = 1280, PXKM = 4.75;
  var ST = [
    { n: 'A', x: 540, y: 640, e: 1.4, on: true },
    { n: 'B', x: 1225, y: 345, e: -1.1, on: true },
    { n: 'C', x: 850, y: 990, e: 0.7, on: true }
  ];
  var EM = { x: 1350, y: 735 };
  var relief = new Image();
  relief.onload = function () { if (cur === 3) drawD(); };
  function loadRelief() { if (!relief.src) relief.src = '/assets/img/relief-ch.webp'; }
  function bearing(s) { var b = Math.atan2(EM.x - s.x, s.y - EM.y) * 180 / Math.PI + s.e; return (b + 360) % 360; }
  function fixOf(list) {
    if (list.length < 2) return null;
    var a11 = 0, a12 = 0, a22 = 0, b1 = 0, b2 = 0;
    list.forEach(function (s) {
      var r = bearing(s) * Math.PI / 180, nx = Math.cos(r), ny = Math.sin(r), d = nx * s.x + ny * s.y;
      a11 += nx * nx; a12 += nx * ny; a22 += ny * ny; b1 += nx * d; b2 += ny * d;
    });
    var det = a11 * a22 - a12 * a12;
    return Math.abs(det) < 1e-9 ? null : { x: (a22 * b1 - a12 * b2) / det, y: (a11 * b2 - a12 * b1) / det };
  }
  function drawD() {
    loadRelief();
    var vis = ST.filter(function (s) { return s.on; }), fix = fixOf(vis);
    var rows = [[T.freqL, '218.640 MHz'], [T.time, '09:13:30, 8 s']];
    ST.forEach(function (s) { rows.push([T.brg + s.n, s.on ? fx(bearing(s), 1) + '°' : T.hidden]); });
    rows.push([T.fix, fix ? T.fixed : T.nofix]);
    kv($('[data-read-d]'), rows);
    var c = ctx2d($('[data-c="map"]')); if (!c) return;
    var g = c.g, sc = c.w / IW, small = c.w < 520;
    if (relief.complete && relief.naturalWidth) g.drawImage(relief, 0, 0, c.w, IH * sc);
    g.fillStyle = 'rgba(4,8,9,.28)'; g.fillRect(0, 0, c.w, c.h);
    var X = function (x) { return x * sc; }, Y = function (y) { return y * sc; };
    function label(text, x, y, color, align) {
      g.font = FONT; var w = g.measureText(text).width + 12, l = align === 'right' ? x - w : x;
      l = Math.max(3, Math.min(c.w - w - 3, l));
      g.fillStyle = 'rgba(6,9,12,.88)'; g.fillRect(l, y - 12, w, 18);
      g.fillStyle = color; g.textAlign = 'left'; g.fillText(text, l + 6, y + 1);
    }
    vis.forEach(function (s) {
      var r = bearing(s) * Math.PI / 180, L = Math.hypot(EM.x - s.x, EM.y - s.y) * 1.22, e = 3 * Math.PI / 180;
      g.fillStyle = 'rgba(255,122,89,.13)';
      g.beginPath(); g.moveTo(X(s.x), Y(s.y));
      g.lineTo(X(s.x + L * Math.sin(r - e)), Y(s.y - L * Math.cos(r - e)));
      g.lineTo(X(s.x + L * Math.sin(r + e)), Y(s.y - L * Math.cos(r + e)));
      g.closePath(); g.fill();
      g.beginPath(); g.moveTo(X(s.x), Y(s.y)); g.lineTo(X(s.x + L * Math.sin(r)), Y(s.y - L * Math.cos(r)));
      g.strokeStyle = 'rgba(4,7,9,.7)'; g.lineWidth = 3.5; g.stroke();
      g.strokeStyle = C.acc; g.lineWidth = 1.4; g.setLineDash([7, 4]); g.stroke(); g.setLineDash([]);
    });
    vis.forEach(function (s) {
      var x = X(s.x), y = Y(s.y), q = small ? 6 : 8;
      g.fillStyle = '#fff'; g.strokeStyle = '#06090c'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x, y - q); g.lineTo(x + q, y + q * .8); g.lineTo(x - q, y + q * .8); g.closePath(); g.stroke(); g.fill();
      label(small ? s.n : T.st + s.n, x - 10, y + q + 20, '#fff');
    });
    if (fix) {
      var px = X(fix.x), py = Y(fix.y), rr = small ? 10 : 15;
      g.beginPath(); g.arc(px, py, rr, 0, 2 * Math.PI);
      g.moveTo(px - rr - 8, py); g.lineTo(px - 5, py); g.moveTo(px + 5, py); g.lineTo(px + rr + 8, py);
      g.moveTo(px, py - rr - 8); g.lineTo(px, py - 5); g.moveTo(px, py + 5); g.lineTo(px, py + rr + 8);
      g.strokeStyle = '#06090c'; g.lineWidth = 4; g.stroke();
      g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.stroke();
      if (!small) label(T.fix + ' (' + T.simulated + ')', px + rr + 4, py + rr + 26, C.acc, 'right');
    }
    g.lineWidth = 1;
    var bar = 50 * PXKM * sc;
    g.strokeStyle = C.txt; g.beginPath(); g.moveTo(10, c.h - 14); g.lineTo(10, c.h - 9); g.lineTo(10 + bar, c.h - 9); g.lineTo(10 + bar, c.h - 14); g.stroke();
    g.fillStyle = C.txt; g.textAlign = 'left'; g.fillText('~50 km', 10, c.h - 19);
    g.fillText('N', 10, 16); g.beginPath(); g.moveTo(13, 38); g.lineTo(13, 21); g.moveTo(9, 26); g.lineTo(13, 21); g.lineTo(17, 26); g.stroke();
    if (!small) { g.textAlign = 'right'; g.fillText(T.spread, c.w - 8, c.h - 8); }
    mark(c);
  }
  $$('[data-st]').forEach(function (cb) {
    cb.checked = true;
    cb.addEventListener('change', function () { ST[+cb.getAttribute('data-st')].on = cb.checked; drawD(); });
  });

  /* ---------- Szenario E: Systemstatus ---------- */
  var STATUS = de ? [
    ['Empfänger', [['Beispielstation A, Referenzkanal', '227.360 MHz, 2.048 MS/s', 'Aktiv', 'ok'], ['Beispielstation A, Überwachungskanal', '227.360 MHz, 2.048 MS/s', 'Aktiv', 'ok'], ['Beispielstation B, Breitband', '209 bis 230 MHz, 25 MS/s', 'Aktiv', 'ok'], ['Beispielstation C, Breitband', 'keine Aufgabe zugeteilt', 'Bereit', 'wait']]],
    ['Verbindungen', [['A zum Leitstand', 'Antwortzeit 38 ms', 'Verbunden', 'ok'], ['B zum Leitstand', 'Antwortzeit 54 ms', 'Verbunden', 'ok'], ['C zum Leitstand', 'Antwortzeit 47 ms', 'Verbunden', 'ok']]],
    ['Verarbeitung, Auslastung', [['FFT und Wasserfall', 'Station B', 34], ['Korrelation', 'Station A', 71], ['Ereignisverarbeitung', 'Leitstand', 12], ['Darstellung', 'Leitstand', 18]]]
  ] : [
    ['Receivers', [['Example station A, reference channel', '227.360 MHz, 2.048 MS/s', 'Active', 'ok'], ['Example station A, surveillance channel', '227.360 MHz, 2.048 MS/s', 'Active', 'ok'], ['Example station B, wideband', '209 to 230 MHz, 25 MS/s', 'Active', 'ok'], ['Example station C, wideband', 'no task assigned', 'Ready', 'wait']]],
    ['Links', [['A to control room', 'Response time 38 ms', 'Connected', 'ok'], ['B to control room', 'Response time 54 ms', 'Connected', 'ok'], ['C to control room', 'Response time 47 ms', 'Connected', 'ok']]],
    ['Processing, load', [['FFT and waterfall', 'Station B', 34], ['Correlation', 'Station A', 71], ['Event processing', 'Control room', 12], ['Display', 'Control room', 18]]]
  ];
  (function () {
    var box = $('[data-status]'), NS = 'http://www.w3.org/2000/svg';
    STATUS.forEach(function (grp) {
      var t = el('div', 'rf-tbl'); t.appendChild(el('h4', null, grp[0]));
      grp[1].forEach(function (r) {
        var row = el('div', 'rf-row'); row.appendChild(el('span', null, r[0])); row.appendChild(el('span', 'd', r[1]));
        var v = el('span', 'v');
        if (typeof r[2] === 'number') {
          var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 100 6'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
          [['bg', 100], ['fg', r[2]]].forEach(function (q) { var rc = document.createElementNS(NS, 'rect'); rc.setAttribute('class', q[0]); rc.setAttribute('width', q[1]); rc.setAttribute('height', 6); svg.appendChild(rc); });
          v.appendChild(svg); v.appendChild(document.createTextNode(r[2] + ' %'));
        } else { v.className = 'v ' + r[3]; v.appendChild(document.createTextNode(r[2])); }
        row.appendChild(v); t.appendChild(row);
      });
      box.appendChild(t);
    });
  })();

  /* ---------- Reiter ---------- */
  var tabs = $$('[role="tab"]'), panels = $$('[role="tabpanel"]'), cur = 0;
  function drawCurrent() {
    if (cur === 0) drawA(); else if (cur === 1) evDraw(); else if (cur === 2) drawC(); else if (cur === 3) drawD();
  }
  function select(i, focus) {
    cur = i;
    tabs.forEach(function (t, k) { var on = k === i; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; panels[k].hidden = !on; });
    if (focus) tabs[i].focus();
    drawCurrent();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(i, false); });
    t.addEventListener('keydown', function (ev) {
      var n = tabs.length, to = null;
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') to = (i + 1) % n;
      else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') to = (i + n - 1) % n;
      else if (ev.key === 'Home') to = 0;
      else if (ev.key === 'End') to = n - 1;
      if (to !== null) { ev.preventDefault(); select(to, true); }
    });
  });

  sim.classList.add('is-live');
  evRender();
  select(0, false);

  /* ---------- Zeit, Pause, Sichtbarkeit ---------- */
  var userPaused = !!reduceQ.matches, visible = !('IntersectionObserver' in window), timer = null;
  var pb = $('[data-pause]'), clock = $('[data-clock]');
  function tick() {
    tNow += 1 / RATE;
    pushRow(tNow);
    clock.textContent = clockStr(tNow);
    if (cur === 0) drawA();
  }
  function sync() {
    var run = !userPaused && visible && !document.hidden;
    if (run && !timer) timer = window.setInterval(tick, 1000 / RATE);
    if (!run && timer) { window.clearInterval(timer); timer = null; }
    pb.textContent = userPaused ? T.play : T.pause;
  }
  pb.addEventListener('click', function () { userPaused = !userPaused; sync(); });
  if (reduceQ.addEventListener) reduceQ.addEventListener('change', function () { if (reduceQ.matches) { userPaused = true; sync(); } });
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { visible = es[es.length - 1].isIntersecting; sync(); }).observe(sim);
  }
  var rt = null;
  function redraw() { window.clearTimeout(rt); rt = window.setTimeout(drawCurrent, 80); }
  if ('ResizeObserver' in window) new ResizeObserver(redraw).observe(sim); else window.addEventListener('resize', redraw);
  sync();
})();
