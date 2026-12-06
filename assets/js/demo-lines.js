/* Demo "Leinencheck": Gleitschirmleinen mit Handlaser gegen eine Türe messen.
   Leinenplan aus PDF (pdf.js, lokal), CSV oder Text. Werte in mm. Alles bleibt im Browser. */
(function () {
  'use strict';
  var UP = window.UP, frame = document.getElementById('app'), root = document.getElementById('lcRoot');
  if (!UP || !frame || !root) return;
  var VENDOR = ((document.currentScript && document.currentScript.src) || '').replace(/js\/demo-lines\.js.*$/, 'vendor/pdfjs/');
  var de = UP.lang === 'de';
  function L(a, b) { return de ? a : b; }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var DEF = [
    'Name: Advance Pi 3 16, ' + L('Gesamtleinenlänge Standard', 'total line length standard'),
    L('Hinweis: 1 = Schirmmitte, 12 = Flügelende. Messung unter 50 N Zug.', 'Note: 1 = centre, 12 = wing tip. Measured under 50 N tension.'),
    'Nr;A;B;C;D;' + L('Bremse', 'Brake'),
    '1;5431;5332;5428;5515;5554', '2;5400;5303;5407;5494;5423', '3;5407;5311;5383;5466;5350', '4;5386;5292;5378;5457;5338',
    '5;5361;5271;5337;;5287', '6;5375;5285;5314;;5215', '7;5333;5266;5257;;5179', '8;5307;5249;5265;;5192',
    '9;5246;5202;5069;;5125', '10;5256;5216;;;5056', '11;5120;5086;;;5015', '12;4965;4996;;;4969'].join('\n');
  // Ozone UltraLite 5: «EN line check sheet» aus der Leinenliste von Ozone, Längen inkl. Tragegurt, K = Bremse
  var UL5 = [
    ['13', '4417,4358,4411,4560,4841|4389,4331,4386,4535,4676|4383,4327,4382,4530,4552|4409,4355,4408,4553,4486|4402,4349,4401,4546,4428|4385,4334,4387,4529,4374|4394,4346,4397,4534,4297|4428,4383,4433,4562,4286|4470,4429,4476,4602,4331|4419,4381,4432,4553,4210|4424,4390,4439,4551,4224|4405,4374,4421,4527,4248|4390,4363,4411,4510,4276|4422,4396,4438,4530,4335|4204,4204,4253,4330|4149,4181,4202,4252'],
    ['15', '4752,4690,4747,4904,5228|4723,4663,4721,4879,5055|4719,4659,4718,4875,4926|4746,4689,4747,4899,4855|4740,4685,4741,4893,4795|4723,4670,4727,4875,4736|4734,4683,4739,4882,4657|4770,4722,4777,4911,4645|4815,4772,4822,4953,4690|4763,4723,4777,4903,4572|4767,4731,4784,4901,4586|4747,4715,4766,4876,4611|4732,4704,4755,4858,4639|4762,4736,4781,4876,4693|4532,4532,4584,4666|4472,4505,4529,4581'],
    ['17', '5385,5318,5381,5541,5916|5354,5289,5353,5513,5722|5347,5283,5348,5508,5573|5373,5311,5374,5530,5494|5360,5300,5361,5518,5419|5333,5275,5338,5490,5341|5334,5279,5341,5488,5237|5362,5310,5370,5509,5215|5387,5342,5394,5528,5254|5313,5272,5328,5457,5124|5301,5265,5319,5439,5116|5256,5223,5275,5388,5137|5221,5193,5245,5352,5176|5247,5220,5265,5363,5268|4932,4931,4986,5076|4865,4905,4923,4983'],
    ['19', '5700,5630,5695,5862,6270|5668,5600,5667,5834,6069|5662,5595,5663,5829,5915|5689,5625,5691,5852,5831|5676,5614,5678,5840,5753|5649,5589,5654,5813,5671|5650,5593,5657,5810,5564|5679,5625,5688,5832,5540|5706,5660,5714,5853,5578|5630,5587,5647,5781,5434|5617,5579,5636,5761,5425|5571,5537,5593,5709,5447|5535,5506,5561,5671,5485|5559,5532,5580,5679,5572|5231,5229,5287,5382|5159,5200,5220,5282'],
    ['21', '5981,5909,5974,6146,6579|5949,5878,5945,6118,6371|5943,5873,5942,6113,6213|5971,5904,5971,6138,6125|5958,5894,5958,6126,6044|5931,5869,5934,6098,5959|5933,5874,5938,6096,5850|5963,5907,5970,6119,5824|5992,5944,5999,6142,5861|5914,5870,5930,6067,5717|5900,5861,5919,6047,5708|5852,5817,5873,5993,5730|5815,5785,5841,5953,5768|5837,5809,5858,5960,5851|5498,5497,5555,5653|5422,5464,5485,5549'],
    ['23', '6278,6203,6272,6451,6905|6246,6172,6243,6422,6691|6240,6168,6240,6418,6527|6270,6201,6271,6444,6435|6257,6190,6258,6432,6352|6229,6165,6234,6404,6263|6232,6171,6239,6402,6152|6263,6205,6272,6426,6124|6292,6243,6302,6450,6161|6213,6168,6231,6374,6016|6198,6158,6219,6352,6007|6148,6113,6173,6297,6029|6110,6079,6139,6255,6067|6131,6102,6154,6261,6147|5781,5780,5842,5944|5701,5743,5767,5833'],
    ['25', '6584,6506,6580,6765,7257|6551,6475,6551,6736,7036|6546,6472,6548,6732,6867|6577,6506,6580,6759,6771|6565,6495,6568,6748,6685|6536,6470,6544,6719,6591|6540,6476,6549,6717,6478|6572,6512,6584,6742,6439|6603,6545,6617,6771,6475|6521,6468,6545,6692,6284|6505,6457,6532,6669,6274|6455,6411,6485,6612,6297|6414,6376,6450,6569,6334|6434,6398,6464,6573,6412|6072,6072,6137,6243|5988,6031,6058,6127']];
  var BIBETA = [
    'Name: Advance BiBeta 6 41, ' + L('Gesamtleinenlänge Standard', 'total line length standard'),
    L('Hinweis: 1 = Schirmmitte, 16 = Flügelende. Messung unter 50 N Zug.', 'Note: 1 = centre, 16 = wing tip. Measured under 50 N tension.'),
    'Nr;A;B;C;D;E;' + L('Bremse', 'Brake'),
    '1;9315;9256;9296;9366;9522;9788', '2;9265;9203;9246;9306;9466;9527', '3;9208;9153;9192;9254;9405;9358',
    '4;9227;9172;9215;9283;9428;9317', '5;9127;9078;9109;9162;9300;9128', '6;9078;9027;9061;9102;9239;8955',
    '7;8990;8941;8985;9005;9120;8856', '8;8998;8955;8998;9019;9122;8856', '9;8798;8779;8794;8832;;8734',
    '10;8713;8687;8722;8735;;8588', '11;8713;8681;8725;8739;;8482', '12;8523;8507;8524;8538;;8506',
    '13;8464;8441;8475;8475;;', '14;8451;8429;8483;8485;;', '15;8145;8170;8209;8304;;', '16;8095;8214;8209;8345;;'].join('\n');
  // Ozone Rapido 3X: «Linked line check sheet» aus der Leinenliste von Ozone, K = Bremse. Ob der Tragegurt mitgezählt ist, steht in der Liste nicht.
  var R3X = [
    ['5.9', '2196,2192,2286,2356,2789|2149,2145,2238,2311,2616|2127,2124,2217,2287,2524|2132,2130,2216,2283,2464|2120,2119,2206,,2435|2097,2097,2178,,2448|2097,2099,2176|2124,2126,2195|2113,2116,2182|2101,2103,2163|2094,2095,2148|2094,2093,2142|2055,2058,2121|2019,2021,2082'],
    ['6.5', '2318,2315,2412,2486,2919|2270,2266,2363,2440,2743|2248,2245,2342,2415,2647|2253,2252,2341,2411,2584|2241,2240,2330,,2553|2217,2218,2301,,2562|2217,2220,2299|2244,2247,2318|2234,2236,2305|2220,2222,2285|2212,2213,2269|2211,2211,2261|2169,2173,2238|2131,2133,2196'],
    ['8', '2639,2634,2743,2825,3258|2588,2583,2691,2776,3075|2567,2563,2671,2752,2973|2578,2574,2674,2751,2907|2566,2564,2665,,2873|2541,2541,2634,,2873|2543,2544,2633|2575,2577,2656|2563,2565,2642|2547,2549,2619|2538,2539,2601|2538,2536,2593|2489,2492,2565|2445,2447,2518'],
    ['9', '2839,2833,2950,3036,3487|2787,2781,2897,2987,3300|2767,2762,2877,2963,3194|2780,2776,2882,2964,3127|2769,2766,2874,,3090|2744,2743,2842,,3086|2747,2748,2842|2782,2784,2868|2769,2771,2853|2753,2754,2829|2743,2743,2810|2742,2740,2801|2687,2692,2765|2640,2643,2713'],
    ['11', '3205,3199,3328,3424,3901|3150,3144,3271,3372,3699|3131,3126,3253,3349,3586|3150,3146,3262,3353,3513|3140,3137,3255,,3473|3113,3113,3221,,3467|3118,3120,3223|3158,3161,3253|3145,3147,3237|3127,3128,3210|3116,3116,3189|3114,3113,3180|3054,3057,3143|3001,3003,3087'],
    ['13', '3533,3525,3665,3770,4288|3477,3470,3608,3717,4078|3459,3453,3591,3695,3959|3480,3475,3602,3701,3883|3472,3468,3597,,3840|3446,3445,3564,,3827|3453,3454,3567|3496,3498,3599|3483,3485,3583|3465,3465,3556|3453,3452,3533|3449,3447,3520|3385,3389,3479|3327,3329,3417'],
    ['15', '3836,3827,3978,4091,4646|3780,3771,3920,4037,4429|3763,3755,3904,4015,4303|3786,3780,3917,4023,4225|3779,3774,3913,,4178|3755,3752,3881,,4160|3763,3763,3885|3808,3809,3919|3796,3797,3904|3777,3777,3875|3764,3763,3850|3758,3756,3835|3689,3695,3790|3627,3630,3721']];
  var TEMPLATES = [['pi3-16', 'Advance Pi 3 16', DEF], ['bibeta6-41', 'Advance BiBeta 6 41', BIBETA]].concat(UL5.map(function (u) {
    return ['ul5-' + u[0], 'Ozone UltraLite 5 ' + u[0], ['Name: Ozone UltraLite 5 ' + u[0] + ', ' + L('Gesamtleinenlänge', 'total line length'),
      L('Hinweis: 1 = Schirmmitte, 16 = Flügelende. Längen inklusive Tragegurt. K = Bremse.', 'Note: 1 = centre, 16 = wing tip. Lengths including riser. K = brake.'),
      'Nr;A;B;C;D;' + L('Bremse', 'Brake')].concat(u[1].split('|').map(function (r, i) { var c = r.split(','); while (c.length < 5) c.push(''); return (i + 1) + ';' + c.join(';'); })).join('\n')];
  })).concat(R3X.map(function (u) { return ['r3x-' + u[0], 'Ozone Rapido 3X ' + u[0], r3xPlan(u, '')]; }))
    .concat([['r3x-11-bsp', 'Ozone Rapido 3X 11, ' + L('Beispielmessung', 'example measurement'), r3xPlan(R3X[4], L(', Beispielmessung (erfundene Werte)', ', example measurement (made-up values)')), 'example']]);
  function r3xPlan(u, extra) {
    var n = u[1].split('|').length;
    return ['Name: Ozone Rapido 3X ' + u[0] + extra,
      L('Hinweis: 1 = Schirmmitte, ' + n + ' = Flügelende. Längen laut Leinenliste von Ozone, K = Bremse. Ob der Tragegurt mitgezählt ist, gibt die Liste nicht an: massgebend ist die Messanleitung.', 'Note: 1 = centre, ' + n + ' = wing tip. Lengths from Ozone\'s line list, K = brake. The list does not state whether the riser is included: the measuring instructions apply.'),
      'Nr;A;B;C;D;' + L('Bremse', 'Brake')].concat(u[1].split('|').map(function (r, i) { var c = r.split(','); while (c.length < 5) c.push(''); return (i + 1) + ';' + c.join(';'); })).join('\n');
  }
  // Beispielmessung zur Anschauung: erfundene Werte mit typischen Mustern.
  // Hintere Ebenen verkürzt, rechtes Flügelende kurz, eine Leine vertippt. Startpunkt 95 mm.
  function exampleRaw(plan) {
    var p = parse(plan), raw = {}, seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed % 7) - 3; }
    var trim = { A: 0, B: -2, C: -9, D: -16 };
    p.rows.forEach(function (row) {
      var nr = +row[0];
      ['L', 'R'].forEach(function (sd) {
        p.ebenen.forEach(function (e, i) {
          var soll = +row[i + 1]; if (!soll) return;
          var dev = isBrake(e) ? -6 : trim[e] || 0;
          if (sd === 'R' && !isBrake(e) && nr >= 10) dev -= 11;
          if (sd === 'L' && e === 'C' && nr === 5) dev += 38;
          raw[sd + '|' + e + '|' + nr] = soll + dev + rnd() + 95;
        });
      });
    });
    return raw;
  }
  var COLORS = ['#3b6ea8', '#2f8a6b', '#b07a1f', '#8a4fa3', '#a8473b', '#6b7380', '#2b8a99', '#7a6a2b'];

  var st = UP.store('lines', function () { return { plan: DEF, offA: 0, offBr: 0, riser: 'orig', rdiff: {}, tol: 10, seiten: 'LR', folge: 'ebene', raw: {}, pos: 0, prot: {} }; });
  var S = st.data;
  if (!S.prot) S.prot = {};
  if (S.offA == null) { S.offA = Math.abs(+S.korr || 0); S.offBr = Math.abs(+S.korrBr || 0); S.riser = 'orig'; S.rdiff = {}; }
  // Gespeichert werden die Laserwerte. Startpunkt und Tragegurt werden bei jeder Anzeige abgezogen, so lassen sie sich nachträglich ändern.
  function offOf(e) { return isBrake(e) ? (+S.offBr || 0) : (+S.offA || 0) + (S.riser === 'other' ? (+S.rdiff[e] || 0) : 0); }
  if (!S.raw) { S.raw = {}; Object.keys(S.mess || {}).forEach(function (k) { S.raw[k] = S.mess[k] + offOf(k.split('|')[1]); }); delete S.mess; }
  var M = {}, SUS = {};
  function calcM() { M = {}; Object.keys(S.raw).forEach(function (k) { M[k] = Math.round(S.raw[k] - offOf(k.split('|')[1])); }); }

  function sw(cls) { return '<svg width="16" height="12" aria-hidden="true"><rect class="' + cls + '" x="1" y="1" width="14" height="10" rx="2"/></svg>'; }

  // Felder des Messprotokolls: Schlüssel, Beschriftung
  var PROT = [['serial', L('Seriennummer', 'Serial number')], ['owner', L('Halter', 'Owner')], ['by', L('Gemessen von', 'Measured by')], ['place', L('Ort', 'Place')], ['date', L('Datum der Messung', 'Date of measurement')],
    ['cond', L('Messbedingungen', 'Conditions')], ['remarks', L('Beurteilung', 'Assessment')], ['actions', L('Massnahmen', 'Actions')]];
  function protLabel(q) { return '<label for="lcP_' + q[0] + '">' + esc(q[1]) + '</label>'; }
  function protField(q) { return '<div>' + protLabel(q) + '<input id="lcP_' + q[0] + '" data-p="' + q[0] + '" autocomplete="off"></div>'; }
  function fmtDate(d) { return ('0' + d.getDate()).slice(-2) + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + '.' + d.getFullYear(); }
  function isoDay(t) { var m = /^\s*(\d{1,2})\.(\d{1,2})\.(\d{4})\s*$/.exec(t || ''); return m ? m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) : new Date().toISOString().slice(0, 10); }
  function savePdf() {
    if (!window.LCPDF) { $('lcPdfMsg').textContent = L('Der PDF-Baustein fehlt. Seite neu laden.', 'The PDF module is missing. Reload the page.'); return; }
    calcM();
    var p = parse(S.plan), f = {};
    PROT.forEach(function (q) { f[q[0]] = String(S.prot[q[0]] || '').trim(); });
    var bytes = window.LCPDF.protocol({ lang: de ? 'de' : 'en', name: p.name, hint: p.hint, ebenen: p.ebenen, brake: p.ebenen.map(isBrake), rows: p.rows, m: M, sides: S.seiten, tol: S.tol,
      offA: S.offA, offBr: S.offBr, offEst: !!S.offEst, offBrEst: !!S.offBrEst, riser: S.riser, rdiff: S.rdiff, f: f, created: fmtDate(new Date()) });
    var slug = String(p.name || L('leinenplan', 'line-plan')).toLowerCase().replace(/[äàâ]/g, 'a').replace(/[öô]/g, 'o').replace(/[üû]/g, 'u').replace(/[éèê]/g, 'e').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    UP.saveBlob(L('leinenprotokoll-', 'line-report-') + slug + '-' + isoDay((S.prot || {}).date) + '.pdf', new Blob([bytes], { type: 'application/pdf' }));
    $('lcPdfMsg').textContent = L('PDF gespeichert, ', 'PDF saved, ') + Math.round(bytes.length / 1024) + ' KB.';
  }

  function stepH(n, t, sub) { return '<div class="lc-sh"><span class="lc-no" aria-hidden="true">' + n + '</span><div><h3>' + t + '</h3>' + (sub ? '<p class="lc-small">' + sub + '</p>' : '') + '</div></div>'; }
  function fld(id, label, extra) { return '<div class="lc-f"><label for="' + id + '">' + label + '</label>' + extra + '</div>'; }

  root.innerHTML =
    // 1 Schirm
    '<section class="lc-card lc-top">' + stepH(1, L('Schirm wählen', 'Choose the glider'), L('Vorlage wählen oder den Leinenplan des Herstellers als PDF oder CSV laden.', 'Choose a template or load the manufacturer\'s line plan as PDF or CSV.')) +
      '<div class="lc-topgrid"><div class="lc-top-t"><p class="lc-kicker">' + L('Aktueller Leinenplan', 'Current line plan') + '</p><p class="lc-pname" id="lcPlan"></p><p class="lc-small" id="lcPlanInfo"></p></div>' +
      '<div class="lc-top-a"><div class="lc-tplrow">' + fld('lcTpl', L('Vorlage', 'Template'), '<select id="lcTpl" class="lc-tpl">' + TEMPLATES.map(function (t) { return '<option value="' + t[0] + '">' + esc(t[1]) + '</option>'; }).join('') + '</select>') +
      '<button type="button" class="a-btn p" id="lcDef">' + L('Laden', 'Load') + '</button></div>' +
      '<div class="lc-or"><span>' + L('oder', 'or') + '</span></div>' +
      '<input type="file" id="lcFile" class="lc-file" accept=".pdf,.csv,.txt,.tsv,application/pdf,text/csv,text/plain"><label class="a-btn" for="lcFile">' + L('Eigene Datei laden (PDF, CSV)', 'Load own file (PDF, CSV)') + '</label>' +
      '<p class="lc-small lc-drop">' + L('Datei auch per Ziehen auf die Demo. Eine gespeicherte Messung (CSV) lässt sich hier wieder öffnen.', 'You can also drop the file onto the demo. A saved measurement (CSV) can be reopened here.') + '</p></div></div>' +
      '<p class="lc-small lc-msg" id="lcMsg" role="status"></p></section>' +

    '<section class="lc-card lc-imp" id="lcImp" hidden><h3>' + L('Leinenplan erkannt, bitte prüfen', 'Line plan detected, please check') + '</h3>' +
      '<ul class="lc-sum" id="lcImpSum"></ul>' +
      '<div class="lc-row"><div class="lc-grow"><label for="lcImpName">' + L('Schirm', 'Glider') + '</label><input id="lcImpName" class="lc-name" autocomplete="off"></div>' +
      '<div id="lcImpSelW"><label for="lcImpSel">' + L('Tabelle im PDF', 'Table in PDF') + '</label><select id="lcImpSel"></select></div></div>' +
      '<p class="lc-small">' + L('Vergleichen Sie die Werte mit dem PDF, bevor Sie messen. Die Erkennung liest den Text der Datei und kann sich bei ungewohnten Layouts irren.', 'Compare the values with the PDF before measuring. Detection reads the text of the file and can be wrong with unusual layouts.') + '</p>' +
      '<div class="lc-scroll"><table class="lc-t" id="lcImpPrev"></table></div>' +
      '<div class="lc-row"><button type="button" class="a-btn p" id="lcImpOk">' + L('Plan übernehmen', 'Use plan') + '</button><button type="button" class="a-btn" id="lcImpNo">' + L('Verwerfen', 'Discard') + '</button></div></section>' +

    // 2 Aufbau
    '<section class="lc-card lc-start">' + stepH(2, L('Aufbau an der Türe', 'Set-up at the door'), L('Einmal einrichten, dann bleibt alles gleich bis zur letzten Leine.', 'Set up once, then everything stays the same until the last line.')) +
      '<div class="lc-setupgrid"><figure class="lc-fig"><img src="/assets/img/lc-aufbau.webp" srcset="/assets/img/lc-aufbau.webp 720w, /assets/img/lc-aufbau@2x.webp 1080w" sizes="(max-width: 700px) 100vw, 300px" width="720" height="1115" loading="lazy" decoding="async" alt="' +
        L('Messaufbau im Flur: Tragegurt mit Karabiner an der Türklinke (1), gespannte Leine (2), Laser in der Hand am Anknüpfpunkt der Leine am Schirm, auf die Türe gerichtet (3), Schirm am Boden hinter der messenden Person (4).', 'Set-up in a hallway: riser with carabiner on the door handle (1), tensioned line (2), laser in the hand at the line attachment on the wing, aimed at the door (3), wing on the floor behind the person measuring (4).') + '">' +
        '<figcaption class="lc-small">' + L('Die Nummern im Bild entsprechen den Schritten 1 bis 4.', 'The numbers in the picture match steps 1 to 4.') + '</figcaption></figure>' +
      '<ol class="lc-steps">' +
        '<li><b>' + L('An die Klinke hängen.', 'Hang on the door handle.') + '</b> ' + L('Den Tragegurt mit einem Karabiner an die Türklinke hängen. Für die Bremsleinen kommt statt des Tragegurts der Bremsgriff an die Klinke. Was gerade dran ist, zeigt der Kasten bei Schritt 3.', 'Hang the riser on the door handle with a carabiner. For the brake lines, the brake handle goes on the handle instead of the riser. Step 3 always shows what belongs there.') + '</li>' +
        '<li><b>' + L('Leine spannen.', 'Tension the line.') + '</b> ' + L('Rückwärts von der Türe weggehen, bis die Leine gerade ist und nicht mehr durchhängt. Der Hersteller gibt den Zug vor, bei Advance 50 N. Das sind rund 5 kg an einer Kofferwaage.', 'Walk backwards away from the door until the line is straight and no longer sags. The manufacturer sets the tension, 50 N for Advance. That is about 5 kg on a luggage scale.') + '</li>' +
        '<li><b>' + L('Laser ansetzen.', 'Place the laser.') + '</b> ' + L('Die Rückseite des Lasers genau an den Punkt halten, wo die Leine am Schirm angenäht ist, und auf das Türblatt zielen. Am Gerät den Bezug «hinten» einstellen. Wert ablesen und bei Schritt 3 eintippen.', 'Hold the back of the laser exactly at the point where the line is sewn to the wing and aim at the door. Set the device reference to rear. Read the value and type it in at step 3.') + '</li>' +
        '<li><b>' + L('Schirm liegen lassen.', 'Leave the wing on the floor.') + '</b> ' + L('Der Schirm bleibt hinter Ihnen am Boden. Nur die gemessene Leine ist gespannt, die anderen hängen locker.', 'The wing stays on the floor behind you. Only the line being measured is tensioned, the others hang loose.') + '</li>' +
      '</ol></div>' +
      '<h4 class="lc-h4">' + L('Startpunkt: Abstand Türblatt bis Ende der Leine', 'Starting point: distance from door to the end of the line') + '</h4>' +
      '<p class="lc-small">' + L('Der Laser misst bis zum Türblatt. Die Leine endet aber schon vorher: bei den Hauptleinen dort, wo die Tragegurtschlaufe im Karabiner aufliegt, bei der Bremse am Anknüpfpunkt am Bremsgriff. Diesen Abstand einmal mit dem Massband messen und eintragen. Er wird von jedem Laserwert abgezogen und mit der Messung gespeichert. Mit Karabiner sind das schnell 10 cm.', 'The laser measures to the door. But the line ends before that: for the main lines where the riser loop rests in the carabiner, for the brake at the attachment point on the brake handle. Measure this distance once with a tape and enter it. It is subtracted from every laser reading and saved with the measurement. With a carabiner this is easily 10 cm.') + '</p>' +
      '<div class="lc-fields">' +
        fld('lcOffA', L('Hauptleinen (mm)', 'Main lines (mm)'), '<input id="lcOffA" inputmode="numeric">') +
        fld('lcOffBr', L('Bremse (mm)', 'Brake (mm)'), '<input id="lcOffBr" inputmode="numeric">') +
        fld('lcRiser', L('Tragegurt', 'Riser'), '<select id="lcRiser"><option value="orig">' + L('Original des Herstellers', 'Manufacturer original') + '</option><option value="other">' + L('Anderer Tragegurt (Aftermarket)', 'Other riser (aftermarket)') + '</option></select>') +
      '</div>' +
      '<div id="lcRiserW" hidden><p class="lc-small">' + L('Der Leinenplan gilt mit dem Originaltragegurt. Tragen Sie je Ebene ein, um wie viel der montierte Tragegurt länger ist als das Original, kürzer negativ. Beide in derselben Stellung messen. Der Unterschied wird abgezogen, so vergleicht der Leinencheck nur die Leinen.', 'The line plan applies with the original riser. Enter per row how much longer the fitted riser is than the original, shorter as negative. Measure both in the same position. The difference is subtracted, so the line check compares only the lines.') + '</p><div class="lc-row" id="lcRiserF"></div></div>' +
      '<div class="lc-row"><button type="button" class="a-btn" id="lcEst">' + L('Startpunkt aus Messwerten schätzen', 'Estimate starting point from measurements') + '</button><span class="lc-small">' + L('Wenn der Abstand unbekannt ist: zuerst messen, dann schätzen lassen.', 'If the distance is unknown: measure first, then estimate.') + '</span></div><p class="lc-small" id="lcEstMsg" role="status"></p>' +
    '</section>' +

    // 3 Messen
    '<div class="lc-grid"><section class="lc-card lc-now" aria-live="polite"><div class="lc-nowhead">' + stepH(3, L('Messen', 'Measure'), '') + '</div><div>' +
      '<p class="lc-kicker">' + L('Nächste Leine', 'Next line') + '</p>' +
      '<div class="lc-big" id="lcBig"></div><p id="lcDesc"></p><p class="lc-setup" id="lcSetup"></p>' +
      '<p>' + L('Soll', 'Target') + ' <b class="lc-mono lc-soll" id="lcSoll"></b> mm</p></div>' +
      '<div><div class="lc-row"><div><label for="lcIst">' + L('Laserwert (mm oder m)', 'Laser reading (mm or m)') + '</label><input id="lcIst" class="lc-ist" inputmode="decimal" autocomplete="off"></div>' +
      '<button type="button" class="a-btn p" id="lcTake">' + L('Übernehmen', 'Enter') + '</button><button type="button" class="a-btn" id="lcPrev">' + L('Zurück', 'Back') + '</button><button type="button" class="a-btn" id="lcSkip">' + L('Überspringen', 'Skip') + '</button></div>' +
      '<p class="lc-mono lc-last" id="lcLast"></p><div class="lc-bar"><i id="lcProg"></i></div><p class="lc-small" id="lcProgTxt"></p></div>' +
    '</section><section class="lc-card"><h3>' + L('Leinenbild am Flügel', 'Line map on the wing') + '</h3>' +
      '<p class="lc-small">' + L('Draufsicht, Eintrittskante oben, links und rechts wie vom Piloten aus gesehen, Nummer 1 in der Mitte. Jedes Feld ist ein Aufhängepunkt. Feld antippen, um diese Leine zu messen.', 'Top view, leading edge at the top, left and right as seen by the pilot, number 1 in the centre. Each cell is an attachment point. Tap a cell to measure that line.') + '</p>' +
      '<div class="lc-scroll"><div class="lc-wing" id="lcWing"></div></div>' +
      '<div class="lc-legend"><span>' + sw('lc-k') + L('nicht gemessen', 'not measured') + '</span><span>' + sw('lc-k ok') + L('in Toleranz', 'within tolerance') + '</span><span>' + sw('lc-k lo') + L('zu lang', 'too long') + '</span><span>' + sw('lc-k sh') + L('zu kurz', 'too short') + '</span><span>' + sw('lc-k cur') + L('aktuelle Leine', 'current line') + '</span><span>' + sw('lc-k sus') + L('möglicher Messfehler', 'possible measuring error') + '</span></div>' +
    '</section></div>' +

    // 4 Auswertung
    '<section class="lc-card">' + stepH(4, L('Auswertung', 'Evaluation'), L('Wie der Schirm verzogen ist und welche Werte nachgemessen werden sollten.', 'How the wing is out of trim and which readings should be re-measured.')) + '<ul class="lc-sum" id="lcSum"></ul>' +
      '<div class="lc-scroll"><table class="lc-t lc-trimt"><thead><tr><th>' + L('Ebene', 'Row') + '</th><th>' + L('Mittel links', 'Mean left') + '</th><th>' + L('Mittel rechts', 'Mean right') + '</th><th>' + L('Links − rechts', 'Left − right') + '</th><th>' + L('Gegenüber A', 'Relative to A') + '</th></tr></thead><tbody id="lcTrim"></tbody></table></div>' +
      '<h4 class="lc-h4">' + L('Abweichung über die Spannweite', 'Deviation across the span') + '</h4>' +
      '<p class="lc-small">' + L('Je Ebene eine Linie. Das graue Band ist die Toleranz. Über null: Leine zu lang, unter null: zu kurz.', 'One line per row. The grey band is the tolerance. Above zero: line too long, below zero: too short.') + '</p>' +
      '<div class="lc-scroll"><div class="lc-chart" id="lcChart"></div></div><div class="lc-legend" id="lcLegend"></div>' +
    '</section>' +

    // 5 Protokoll und Messwerte
    '<section class="lc-card lc-prot">' + stepH(5, L('Protokoll und Export', 'Report and export'), L('Angaben ergänzen und das Messprotokoll als PDF speichern. Leere Felder bleiben im PDF zum Ausfüllen von Hand frei. Alles entsteht im Browser, es wird nichts übertragen.', 'Complete the details and save the measurement report as PDF. Empty fields are left blank for filling in by hand. Everything is created in the browser, nothing is transmitted.')) +
      '<div class="lc-fields">' + PROT.slice(0, 5).map(function (q) { return fld('lcP_' + q[0], esc(q[1]), '<input id="lcP_' + q[0] + '" data-p="' + q[0] + '" autocomplete="off">'); }).join('') +
        '<div class="lc-f lc-wide"><label for="lcP_cond">' + esc(PROT[5][1]) + '</label><input id="lcP_cond" data-p="cond" autocomplete="off" placeholder="' + L('zum Beispiel Trimmer geschlossen, Spannung 50 N', 'for example trimmers closed, tension 50 N') + '"></div></div>' +
      '<div class="lc-fields lc-fields2">' + PROT.slice(6).map(function (q) { return '<div class="lc-f">' + protLabel(q) + '<textarea id="lcP_' + q[0] + '" data-p="' + q[0] + '" rows="4"></textarea></div>'; }).join('') + '</div>' +
      '<div class="lc-row lc-actions"><button type="button" class="a-btn p" id="lcPdf">' + L('Protokoll als PDF speichern', 'Save report as PDF') + '</button><button type="button" class="a-btn" id="lcCsv">' + L('Messung als CSV speichern', 'Save measurement as CSV') + '</button><button type="button" class="a-btn" id="lcPrint">' + L('Drucken', 'Print') + '</button></div>' +
      '<p class="lc-small" id="lcPdfMsg" role="status"></p>' +
      '<details class="lc-sub"><summary>' + L('Alle Messwerte', 'All readings') + ' <span class="lc-small" id="lcResN"></span></summary>' +
        '<div class="lc-scroll lc-res"><table class="lc-t"><thead><tr><th>' + L('Leine', 'Line') + '</th><th>' + L('Soll', 'Target') + '</th><th>' + L('Ist', 'Actual') + '</th><th>' + L('Abweichung', 'Deviation') + '</th></tr></thead><tbody id="lcRes"></tbody></table></div>' +
        '<div class="lc-row"><button type="button" class="a-btn d" id="lcClear">' + L('Alle Messwerte löschen', 'Clear all readings') + '</button></div></details>' +
    '</section>' +

    '<details class="lc-card"><summary>' + L('Einstellungen', 'Settings') + '</summary>' +
      '<div class="lc-fields">' +
      fld('lcTol', L('Toleranz ± (mm)', 'Tolerance ± (mm)'), '<input id="lcTol" inputmode="numeric">') +
      fld('lcSeiten', L('Seiten', 'Sides'), '<select id="lcSeiten"><option value="LR">' + L('Links, dann rechts', 'Left, then right') + '</option><option value="L">' + L('Nur links', 'Left only') + '</option><option value="R">' + L('Nur rechts', 'Right only') + '</option></select>') +
      fld('lcFolge', L('Reihenfolge', 'Order'), '<select id="lcFolge"><option value="ebene">' + L('Ebene für Ebene (A1, A2 …)', 'Row by row (A1, A2 …)') + '</option><option value="nr">' + L('Nummer für Nummer (A1, B1 …)', 'Number by number (A1, B1 …)') + '</option></select>') + '</div>' +
      '<p class="lc-small">' + L('Toleranz laut Messanleitung des Herstellers. Steht sie im PDF, wird sie beim Laden übernommen.', 'Tolerance as per the manufacturer\'s measuring instructions. If it is in the PDF, it is taken over on loading.') + '</p>' +
    '</details>' +
    '<details class="lc-card"><summary>' + L('Leinenplan als Text bearbeiten', 'Edit line plan as text') + '</summary>' +
      '<p class="lc-small">' + L('Erste Zeile optional «Name: …», zweite optional «Hinweis: …». Dann eine Kopfzeile mit den Ebenen und je Zeile Nummer und Längen in mm. Trennzeichen: Semikolon, Tabulator (aus Excel kopiert), Komma oder Leerzeichen. Leere Felder bei Leerzeichen mit «-» füllen.',
        'First line optional "Name: …", second optional "Note: …". Then a header row with the line rows and one line per number with lengths in mm. Separators: semicolon, tab (copied from Excel), comma or spaces. With spaces, fill empty cells with "-".') + '</p>' +
      '<textarea id="lcPlanTxt" class="lc-code" spellcheck="false" aria-label="' + L('Leinenplan', 'Line plan') + '"></textarea>' +
      '<div class="lc-row"><button type="button" class="a-btn p" id="lcApply">' + L('Plan übernehmen', 'Use plan') + '</button></div>' +
    '</details>';

  function parse(t) {
    var lines = String(t).replace(/^﻿/, '').split(/\r?\n/).map(function (l) { return l.trim(); }).filter(function (l) { return l && l.charAt(0) !== '#'; });
    var name = '', hint = '';
    if (/^name\s*:/i.test(lines[0] || '')) name = lines.shift().replace(/^name\s*:/i, '').trim();
    if (/^(hinweis|note)\s*:/i.test(lines[0] || '')) hint = lines.shift().replace(/^(hinweis|note)\s*:/i, '').trim();
    var h = lines.shift() || '';
    var sep = h.indexOf('\t') >= 0 ? '\t' : h.indexOf(';') >= 0 ? ';' : h.indexOf(',') >= 0 ? ',' : /\s+/;
    function cells(l) { return l.split(sep).map(function (s) { return s.trim(); }); }
    var eb = cells(h).slice(1), rows = lines.map(cells);
    // Nur Ebenen behalten, die im Plan wirklich Längen haben (A, B, C und je nach Schirm D, E, Bremse)
    var keep = eb.map(function (e, i) { return e && rows.some(function (r) { return num(r[i + 1]); }) ? i : -1; }).filter(function (i) { return i >= 0; });
    return { name: name, hint: hint, ebenen: keep.map(function (i) { return eb[i]; }), rows: rows.map(function (r) { return [r[0]].concat(keep.map(function (i) { return r[i + 1] || ''; })); }) };
  }
  function num(s) { var v = parseFloat(String(s || '').replace(',', '.')); return v > 0 ? v : 0; }
  function isBrake(e) { return /^(br|brems|brake|k)$|^(br|brems|brake)/i.test(e); }
  function eName(e) { return isBrake(e) ? L('Bremse', 'Brake') : e; }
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
  function sgn(d) { return (d > 0 ? '+' : d < 0 ? '−' : '') + Math.abs(d); }
  function devHtml(d) {
    var ok = Math.abs(d) <= S.tol;
    return '<span class="' + (ok ? 'lc-ok' : 'lc-bad') + '">' + sgn(d) + ' mm' + (d === 0 ? '' : d > 0 ? L(' zu lang', ' too long') : L(' zu kurz', ' too short')) + (ok ? '' : L(' (ausserhalb)', ' (out of tolerance)')) + '</span>';
  }
  function mean(a) { return a.length ? Math.round(a.reduce(function (x, y) { return x + y; }, 0) / a.length) : null; }

  function render() {
    calcM();
    var r = liste(), p = r.p, out = r.out;
    // Mögliche Messfehler: einzelne Leinen, die deutlich von ihren Nachbarleinen abweichen (gleiche Regel wie im PDF-Protokoll)
    SUS = {}; if (window.LCPDF) window.LCPDF.suspects({ ebenen: p.ebenen, rows: p.rows, m: M, tol: S.tol }).forEach(function (q) { SUS[q.k] = q; });
    if (S.pos >= out.length) S.pos = Math.max(0, out.length - 1);
    var c = out[S.pos];
    $('lcPlan').textContent = p.name || L('Eigener Plan', 'Own plan');
    $('lcPlanInfo').textContent = [p.ebenen.map(eName).join(', '), p.rows.length + L(' Nummern je Seite', ' numbers per side'), out.length + L(' Leinen zu messen', ' lines to measure'), p.hint].filter(Boolean).join(' · ');
    if (c) {
      var count = p.rows.filter(function (x) { return num(x[c.ei + 1]); }).length;
      $('lcBig').textContent = c.s + ' ' + short(c);
      $('lcDesc').textContent = (c.s === 'L' ? L('Linke Seite', 'Left side') : L('Rechte Seite', 'Right side')) + '. ' +
        (isBrake(c.e) ? L('Bremsleine, an der Austrittskante', 'Brake line, at the trailing edge') : c.ei === 0 ? L('Ebene ' + c.e + ', vorderste Leinen an der Eintrittskante', 'Row ' + c.e + ', front lines at the leading edge') : L('Ebene ' + c.e + ', ' + (c.ei + 1) + '. Ebene von vorne', 'Row ' + c.e + ', row ' + (c.ei + 1) + ' from the front')) +
        '. ' + L('Leine Nr. ', 'Line no. ') + c.nr + L(' von ', ' of ') + count + (c.nr === '1' ? L(', in der Mitte', ', in the centre') : +c.nr === count ? L(', am Flügelende', ', at the wing tip') : '') + '.';
      $('lcSetup').textContent = isBrake(c.e) ? L('An die Klinke: Bremsgriff. Gemessen bis zum Anknüpfpunkt der Leine am Griff, Tragegurt zählt nicht mit.', 'On the door handle: brake handle. Measured to the line attachment on the handle, the riser is not included.')
        : L('An die Klinke: Tragegurt, Schlaufe im Karabiner. Gemessen bis zum unteren Ende des Tragegurts, Tragegurt zählt mit.', 'On the door handle: riser, loop in the carabiner. Measured to the bottom end of the riser, the riser is included.');
      $('lcSoll').textContent = c.soll;
    } else { $('lcSetup').textContent = ''; $('lcBig').textContent = '–'; $('lcDesc').textContent = L('Der Plan enthält keine Leinen.', 'The plan contains no lines.'); $('lcSoll').textContent = ''; }
    var done = out.filter(function (o) { return M[o.k] != null; });
    var bad = done.filter(function (o) { return Math.abs(M[o.k] - o.soll) > S.tol; });
    $('lcProg').style.width = (out.length ? done.length / out.length * 100 : 0) + '%';
    $('lcProgTxt').textContent = done.length + L(' von ', ' of ') + out.length + L(' Leinen gemessen, ', ' lines measured, ') + bad.length + L(' ausserhalb Toleranz', ' out of tolerance');
    $('lcResN').textContent = '(' + done.length + L(' von ', ' of ') + out.length + ')';
    $('lcRes').innerHTML = out.map(function (o, i) {
      var m = M[o.k];
      return '<tr' + (i === S.pos ? ' class="cur"' : '') + '><td><button type="button" class="linkish" data-i="' + i + '">' + o.s + ' ' + esc(short(o)) + '</button></td><td>' + o.soll + '</td><td>' + (m != null ? m : '') + '</td><td>' + (m != null ? devHtml(m - o.soll) : '') + (SUS[o.k] ? ' <span class="lc-susm">' + L('nachmessen', 're-measure') + '</span>' : '') + '</td></tr>';
    }).join('');
    $('lcOffA').value = S.offA; $('lcOffBr').value = S.offBr; $('lcRiser').value = S.riser; $('lcRiserW').hidden = S.riser !== 'other';
    var main = p.ebenen.filter(function (e) { return !isBrake(e); }), sig = main.join('|');
    if ($('lcRiserF').getAttribute('data-sig') !== sig) {
      $('lcRiserF').setAttribute('data-sig', sig);
      $('lcRiserF').innerHTML = main.map(function (e) { return '<div><label for="lcRd' + esc(e) + '">' + L('Ebene ', 'Row ') + esc(e) + ' (mm)</label><input id="lcRd' + esc(e) + '" data-e="' + esc(e) + '" class="lc-num" inputmode="numeric"></div>'; }).join('');
    }
    main.forEach(function (e) { var f = $('lcRd' + e); if (f && document.activeElement !== f) f.value = S.rdiff[e] || 0; });
    $('lcTol').value = S.tol; $('lcSeiten').value = S.seiten; $('lcFolge').value = S.folge;
    wing(p, out, c);
    trim(p, out);
    st.save();
  }

  // Leinenbild: Draufsicht des Flügels, je Aufhängepunkt ein Feld
  function wing(p, out, cur) {
    var n = p.rows.length, E = p.ebenen.length;
    if (!n || !E) { $('lcWing').innerHTML = ''; return; }
    var W = 760, gap = 30, side = 8, cw = (W - 2 * side - gap) / (2 * n), mid = W / 2, rowH = 26, top = 30, sweep = 26;
    var idx = {}; out.forEach(function (o, i) { idx[o.k] = i; });
    function le(t) { return top + sweep * t * t; }
    function cy(t, i) { return le(t) + 17 + i * rowH * (1 - 0.4 * t * t); }
    function tAt(k) { return (k + 0.5) / n; }
    function cx(s, k) { return s === 'L' ? mid - gap / 2 - (k + 0.5) * cw : mid + gap / 2 + (k + 0.5) * cw; }
    var H = Math.ceil(cy(0, E - 1) + 34);
    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + L('Leinenbild: Aufhängepunkte am Flügel mit Abweichung', 'Line map: attachment points on the wing with deviation') + '">';
    var a = [], b = [], span = n * cw + gap / 2;
    for (var j = 0; j <= 80; j++) {
      var xx = side + (W - 2 * side) * j / 80, t = Math.min(1, Math.max(0, (Math.abs(xx - mid) - gap / 2) / (n * cw)));
      var f = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(xx - mid) / span, 8)));
      a.push(xx.toFixed(1) + ',' + (le(t) + 2).toFixed(1));
      b.unshift(xx.toFixed(1) + ',' + (le(t) + 2 + (cy(t, E - 1) + 12 - le(t) - 2) * (0.25 + 0.75 * f)).toFixed(1));
    }
    svg += '<polygon class="lc-wshape" points="' + a.concat(b).join(' ') + '"/>';
    svg += '<text class="lc-ax" x="' + mid + '" y="' + (top - 10) + '" text-anchor="middle">' + L('Eintrittskante', 'Leading edge') + '</text>';
    p.ebenen.forEach(function (e, i) {
      svg += '<text class="lc-rl" x="' + mid + '" y="' + (cy(0, i) + 4).toFixed(1) + '" text-anchor="middle">' + esc(isBrake(e) ? 'Br' : e) + '</text>';
      // Jede Ebene verteilt ihre Punkte über die ganze Spannweite, auch wenn sie weniger Leinen hat
      var have = p.rows.filter(function (r) { return num(r[i + 1]); }), ni = have.length;
      have.forEach(function (r, j) {
        var v = num(r[i + 1]), k = (j + 0.5) * n / ni - 0.5;
        ['L', 'R'].forEach(function (s) {
          var key = s + '|' + e + '|' + r[0], m = M[key], d = m != null ? m - v : null;
          var cls = d == null ? '' : Math.abs(d) <= S.tol ? ' ok' : d > 0 ? ' lo' : ' sh';
          if (SUS[key]) cls += ' sus';
          if (cur && cur.k === key) cls += ' cur';
          var x0 = cx(s, k), y0 = cy(tAt(k), i), w = Math.min(cw * 0.86, 30);
          svg += '<g class="lc-c' + cls + '"' + (idx[key] != null ? ' data-i="' + idx[key] + '"' : '') + '><title>' + s + ' ' + esc((isBrake(e) ? 'Br' : e) + r[0]) + ': ' + L('Soll ', 'target ') + v + (m != null ? ', ' + L('Ist ', 'actual ') + m + ', ' + sgn(d) + ' mm' : '') + (SUS[key] ? ', ' + L('möglicher Messfehler, nachmessen', 'possible measuring error, re-measure') : '') + '</title>' +
            '<rect x="' + (x0 - w / 2).toFixed(1) + '" y="' + (y0 - 8).toFixed(1) + '" width="' + w.toFixed(1) + '" height="16" rx="3"/>' +
            (w >= 15 ? '<text' + (d == null ? ' class="nr"' : '') + ' x="' + x0.toFixed(1) + '" y="' + (y0 + 3.5).toFixed(1) + '">' + (d == null ? esc(r[0]) : sgn(d)) + '</text>' : '') + '</g>';
        });
      });
    });
    svg += '<text class="lc-ax" x="' + side + '" y="' + (H - 4) + '">' + L('Links', 'Left') + '</text><text class="lc-ax" x="' + mid + '" y="' + (H - 4) + '" text-anchor="middle">' + L('Mitte', 'Centre') + '</text><text class="lc-ax" x="' + (W - side) + '" y="' + (H - 4) + '" text-anchor="end">' + L('Rechts', 'Right') + '</text>';
    $('lcWing').innerHTML = svg + '</svg>';
  }

  // Verzug: Diagramm über die Spannweite, Mittelwerte je Ebene, kurze Zusammenfassung
  function trim(p, out) {
    var n = p.rows.length, W = 760, H = 260, padL = 44, padR = 10, padT = 14, padB = 30;
    var pts = {}, maxAbs = Math.max(S.tol * 2, 10);
    out.forEach(function (o) {
      var m = M[o.k]; if (m == null) return;
      var have = p.rows.filter(function (r) { return num(r[o.ei + 1]); }), j = have.findIndex(function (r) { return r[0] === o.nr; }), idx = (j + 0.5) * n / have.length - 0.5, d = m - o.soll;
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
      svg += '<line class="lc-gl' + (v === 0 ? ' z' : '') + '" x1="' + padL + '" x2="' + (W - padR) + '" y1="' + y(v) + '" y2="' + y(v) + '"/><text class="lc-ax" x="' + (padL - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + sgn(v) + '</text>';
    });
    var mid = padL + cw * n;
    svg += '<line class="lc-mid" x1="' + mid + '" x2="' + mid + '" y1="' + padT + '" y2="' + (H - padB) + '"/>';
    svg += '<text class="lc-ax" x="' + (padL + 2) + '" y="' + (H - 8) + '">' + L('Flügelende links', 'Left tip') + '</text><text class="lc-ax" x="' + mid + '" y="' + (H - 8) + '" text-anchor="middle">' + L('Mitte', 'Centre') + '</text><text class="lc-ax" x="' + (W - padR - 2) + '" y="' + (H - 8) + '" text-anchor="end">' + L('Flügelende rechts', 'Right tip') + '</text>';
    var legend = '';
    p.ebenen.forEach(function (e, i) {
      var col = COLORS[i % COLORS.length], g = pts[e];
      legend += '<span><svg width="14" height="4" aria-hidden="true"><rect width="14" height="4" fill="' + col + '"/></svg>' + esc(eName(e)) + '</span>';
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
      rows += '<tr><td>' + esc(eName(e)) + '</td><td>' + cell(mL) + '</td><td>' + cell(mR) + '</td><td>' + cell(mL != null && mR != null ? mL - mR : null) + '</td><td>' + (i === 0 && both != null ? L('Bezug', 'reference') : cell(rel)) + '</td></tr>';
    });
    $('lcTrim').innerHTML = rows;

    var sum = [];
    var nDone = out.filter(function (o) { return M[o.k] != null; }).length;
    if (!nDone) sum.push(L('Noch keine Messwerte. Sobald Leinen gemessen sind, erscheint hier der Verzug.', 'No measurements yet. Once lines are measured, the trim shows here.'));
    else {
      var nBad = out.filter(function (o) { return M[o.k] != null && Math.abs(M[o.k] - o.soll) > S.tol; }).length;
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
    var sl = Object.keys(SUS).map(function (k) { return SUS[k]; }).sort(function (a, b) { return Math.abs(b.r) - Math.abs(a.r); });
    if (nDone && window.LCPDF) sum.push(sl.length ? L('Mögliche Messfehler, bitte nachmessen: ', 'Possible measuring errors, please re-measure: ') + sl.slice(0, 10).map(function (q) { return q.s + ' ' + (isBrake(q.e) ? 'Br' : q.e) + q.nr + ' (' + sgn(q.dev) + L(', Nachbarn ', ', neighbours ') + sgn(q.ref) + ')'; }).join(', ') + (sl.length > 10 ? L(' und ', ' and ') + (sl.length - 10) + L(' weitere', ' more') : '') + L('. Diese Leinen weichen um ', '. These lines differ by ') + window.LCPDF.threshold(S.tol) + L(' mm oder mehr von ihren Nachbarleinen ab.', ' mm or more from their neighbouring lines.')
      : L('Keine einzelne Leine weicht auffällig von ihren Nachbarleinen ab, grobe Messfehler sind nicht zu erkennen.', 'No single line differs noticeably from its neighbouring lines, no gross measuring errors are apparent.'));
    $('lcSum').innerHTML = sum.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
  }

  // ---------- PDF lesen: Text mit Position, Tabelle und Schirm erkennen ----------
  function pdfPages(buf) {
    return import(VENDOR + 'pdf.min.mjs').then(function (lib) {
      lib.GlobalWorkerOptions.workerSrc = VENDOR + 'pdf.worker.min.mjs';
      return lib.getDocument({ data: buf, isEvalSupported: false, disableFontFace: true, useSystemFonts: false }).promise;
    }).then(function (doc) {
      var pages = [], chain = Promise.resolve();
      for (var i = 1; i <= Math.min(doc.numPages, 40); i++) (function (i) {
        chain = chain.then(function () { return doc.getPage(i); }).then(function (pg) { return pg.getTextContent(); }).then(function (tc) {
          var w = [];
          tc.items.forEach(function (it) {
            if (!it.str || !it.str.trim()) return;
            var x = it.transform[4], y = it.transform[5], h = Math.abs(it.transform[3]) || 8, cwid = (it.width || it.str.length * h * 0.5) / it.str.length, re = /\S+/g, m;
            while ((m = re.exec(it.str))) w.push({ t: m[0], x: x + m.index * cwid, x2: x + (m.index + m[0].length) * cwid, y: y, h: h });
          });
          w.sort(function (a, b) { return b.y - a.y || a.x - b.x; });
          var lines = [], cur = null;
          w.forEach(function (q) { if (!cur || Math.abs(cur.y - q.y) > Math.max(2, q.h * 0.45)) { cur = { y: q.y, w: [], page: i }; lines.push(cur); } cur.w.push(q); });
          lines.forEach(function (l) { l.w.sort(function (a, b) { return a.x - b.x; }); l.text = l.w.map(function (q) { return q.t; }).join(' '); });
          pages.push(lines);
        });
      })(i);
      return chain.then(function () { return pages; });
    });
  }
  var HEADW = /^(Br|BR|Bremse|Bremsen|Brake|Brakes|Stabilo|Stab|K)$/i;
  function isHeadTok(t) { return /^[A-F]$/.test(t) || HEADW.test(t); }
  function numTok(t) { t = t.replace(/['’]/g, ''); return /^\d+([.,]\d+)?$/.test(t) ? parseFloat(t.replace(',', '.')) : null; }
  function isHeader(l) {
    var h = l.w.filter(function (q) { return isHeadTok(q.t.replace(/[:.]$/, '')); }), letters = h.filter(function (q) { return /^[A-F]$/.test(q.t.replace(/[:.]$/, '')); });
    return letters.length >= 2 && h.length >= l.w.length * 0.6 ? h : null;
  }
  function cleanTitle(s) {
    return s.replace(/\b(gesamt|total)?\s*leinenl(?:ä|ae|a)ngen?\b|\bleinenplan\b|\b(total|overall)?\s*line\s*(lengths?|plan)\b|\bl[äa]ngen\b/gi, ' ')
      .replace(/(gesamt|total)leinenl(?:ä|ae|a)ngen?/gi, ' ').replace(/[_\s]+/g, ' ').replace(/^[\s\-:,·]+|[\s\-:,·]+$/g, '');
  }
  var BRANDS = [['Advance', /\badvance\b/i], ['Ozone', /\bozone\b/i], ['Gin', /\b(Gin|GIN)\b/], ['Nova', /\b(Nova|NOVA)\b/], ['Skywalk', /\bskywalk\b/i], ['Niviuk', /\bniviuk\b/i], ['Phi', /\b(Phi|PHI)\b/], ['Supair', /\bsupair\b/i], ['Swing', /\b(Swing|SWING)\b/], ['U-Turn', /\bu-?turn\b/i], ['Mac Para', /\bmac\s?para\b/i], ['Gradient', /\bgradient\b/i], ['Dudek', /\bdudek\b/i], ['Sky Paragliders', /\bsky paragliders\b/i], ['Airdesign', /\bair\s?design\b/i], ['BGD', /\bBGD\b/], ['Icaro', /\bicaro\b/i], ['Triple Seven', /\btriple seven\b/i], ['Nervures', /\bnervures\b/i]];
  var MODELS = { Advance: 'alpha|bibeta|pi|epsilon|iota|sigma|omega|xi', Ozone: 'rush|swift|buzz|mojo|zeno|enzo|alpina|ultralite|photon|moxie', Gin: 'bolero|carrera|explorer|puma|leopard|yeti|evora|camino|bonanza', Nova: 'mentor|prion|triton|sector|phantom|aonic', Skywalk: 'chili|mescal|tequila|cayenne|arak', Niviuk: 'artik|ikuma|koyot|klimber|kode|takoo', Phi: 'maestro|tenor|symphonia|allegro|sonata' };

  function detect(pages, fname) {
    var tables = [], all = [];
    pages.forEach(function (lines) {
      all = all.concat(lines);
      for (var i = 0; i < lines.length; i++) {
        var hd = isHeader(lines[i]); if (!hd) continue;
        var rows = [];
        for (var j = i + 1; j < lines.length; j++) {
          var l = lines[j]; if (isHeader(l)) break;
          var first = l.w[0] && l.w[0].t, vals = l.w.slice(1).filter(function (q) { return numTok(q.t) != null; });
          if (/^\d{1,2}$/.test(first || '') && vals.length >= 2 && vals.length >= (l.w.length - 1) * 0.7) rows.push({ nr: first, v: vals });
          else if (rows.length) break;
        }
        if (rows.length < 3) continue;
        var allv = []; rows.forEach(function (r) { r.v.forEach(function (q) { allv.push(numTok(q.t)); }); });
        allv.sort(function (a, b) { return a - b; });
        var med = allv[Math.floor(allv.length / 2)];
        rows.forEach(function (r) { r.v = r.v.filter(function (q) { return numTok(q.t) > med * 0.3; }); });
        var cols = hd.map(function (q) { return { e: q.t.replace(/[:.]$/, ''), xs: [], c: (q.x + q.x2) / 2 }; });
        rows.forEach(function (r) { if (r.v.length === cols.length) r.v.forEach(function (q, k) { cols[k].xs.push((q.x + q.x2) / 2); }); });
        cols.forEach(function (c) { if (c.xs.length) c.c = c.xs.reduce(function (a, b) { return a + b; }, 0) / c.xs.length; });
        var f = med < 30 ? 1000 : med < 1500 ? 10 : 1;
        var grid = rows.map(function (r) {
          var cells = cols.map(function () { return ''; }), dist = cols.map(function () { return Infinity; });
          r.v.forEach(function (q) {
            var x = (q.x + q.x2) / 2, best = 0;
            cols.forEach(function (c, k) { if (Math.abs(c.c - x) < Math.abs(cols[best].c - x)) best = k; });
            if (Math.abs(cols[best].c - x) < dist[best]) { dist[best] = Math.abs(cols[best].c - x); cells[best] = String(Math.round(numTok(q.t) * f)); }
          });
          return [r.nr].concat(cells);
        });
        var above = [];
        for (var k = i - 1; k >= 0 && above.length < 2; k--) if (/[a-zäöü]{3,}/i.test(lines[k].text) && !isHeader(lines[k])) above.unshift(lines[k].text);
        var used = cols.map(function (c, k) { return grid.some(function (r) { return r[k + 1]; }) ? k : -1; }).filter(function (k) { return k >= 0; });
        grid = grid.map(function (r) { return [r[0]].concat(used.map(function (k) { return r[k + 1]; })); });
        cols = used.map(function (k) { return cols[k]; });
        tables.push({ page: lines[i].page, ebenen: cols.map(function (c) { return c.e; }), rows: grid, unit: f === 1000 ? 'm' : f === 10 ? 'cm' : 'mm', title: above });
      }
    });
    if (!tables.length) {
      // Listenform: "A1 9315", "Br3 9358"
      var map = {}, ord = [], nrs = {};
      all.forEach(function (l) {
        l.w.forEach(function (q, k) {
          var m = /^([A-F]|Br|BR|K)(\d{1,2})$/.exec(q.t), nx = l.w[k + 1];
          if (!m || !nx || numTok(nx.t) == null) return;
          if (!map[m[1]]) { map[m[1]] = {}; ord.push(m[1]); }
          map[m[1]][m[2]] = numTok(nx.t); nrs[m[2]] = 1;
        });
      });
      var nlist = Object.keys(nrs).sort(function (a, b) { return a - b; });
      if (ord.length >= 2 && nlist.length >= 3) {
        var vs = []; ord.forEach(function (e) { nlist.forEach(function (n) { if (map[e][n]) vs.push(map[e][n]); }); }); vs.sort(function (a, b) { return a - b; });
        var md = vs[Math.floor(vs.length / 2)], ff = md < 30 ? 1000 : md < 1500 ? 10 : 1;
        tables.push({ page: 1, ebenen: ord, unit: ff === 1000 ? 'm' : ff === 10 ? 'cm' : 'mm', title: [], rows: nlist.map(function (n) { return [n].concat(ord.map(function (e) { return map[e][n] ? String(Math.round(map[e][n] * ff)) : ''; })); }) });
      }
    }
    var text = all.map(function (l) { return l.text; }).join('\n'), base = String(fname || '').replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ');
    var brand = '';
    BRANDS.forEach(function (b) { if (!brand && (b[1].test(text) || b[1].test(base))) brand = b[0]; });
    var hint = '', tension = '', tol = null;
    all.forEach(function (l) {
      if (!hint && /\b1\s*=/.test(l.text) && /=/.test(l.text.replace(/\b1\s*=/, ''))) hint = l.text.replace(/\s+(\d+\s*=)/g, ', $1');
      var m = /(\d+(?:[.,]\d+)?)\s*(daN|N)\b/.exec(l.text);
      if (!tension && m && /(zug|spannung|belast|tension|load|force|kraft)/i.test(l.text)) tension = m[1] + ' ' + m[2];
      var t = /±\s*(\d+(?:[.,]\d+)?)\s*mm/.exec(l.text);
      if (tol == null && t) tol = parseFloat(t[1].replace(',', '.'));
    });
    tables.forEach(function (tb) {
      var tt = cleanTitle(tb.title.join(' · ')) || cleanTitle(base) || L('Leinenplan', 'Line plan'), b = brand, guessed = false;
      if (!b) Object.keys(MODELS).forEach(function (k) { if (!b && new RegExp('\\b(' + MODELS[k] + ')\\b', 'i').test(tt + ' ' + base)) { b = k; guessed = true; } });
      tb.brand = b; tb.guessed = guessed;
      tb.name = (b && tt.toLowerCase().indexOf(b.toLowerCase()) < 0 ? b + ' ' : '') + tt;
    });
    return { tables: tables, hint: hint, tension: tension, tol: tol };
  }

  var IMP = null;
  function showImport(res) {
    IMP = res;
    $('lcImpSel').innerHTML = res.tables.map(function (t, i) { return '<option value="' + i + '">' + esc(L('Seite ', 'Page ') + t.page + ': ' + t.name) + '</option>'; }).join('');
    $('lcImpSelW').hidden = res.tables.length < 2;
    impPick(0);
    $('lcImp').hidden = false;
    $('lcImp').scrollIntoView({ block: 'start' });
    $('lcImpName').focus({ preventScroll: true });
  }
  function impPick(i) {
    var t = IMP.tables[i], cnt = 0;
    t.rows.forEach(function (r) { r.slice(1).forEach(function (v) { if (v) cnt++; }); });
    $('lcImpName').value = t.name;
    var li = [
      L('Schirm: ', 'Glider: ') + t.name + (t.brand ? (t.guessed ? L(' (Hersteller aus dem Modellnamen geschlossen, bitte prüfen)', ' (manufacturer inferred from the model name, please check)') : '') : L(' (Hersteller steht nicht im PDF, bei Bedarf ergänzen)', ' (manufacturer not stated in the PDF, add it if needed)')),
      L('Ebenen: ', 'Rows: ') + t.ebenen.map(eName).join(', ') + L(', Nummern 1 bis ', ', numbers 1 to ') + t.rows.length + ', ' + cnt + L(' Längen je Seite, also ', ' lengths per side, so ') + cnt * 2 + L(' Leinen', ' lines'),
      L('Einheit im PDF: ', 'Unit in PDF: ') + t.unit + (t.unit !== 'mm' ? L(', umgerechnet in mm', ', converted to mm') : '')
    ];
    if (IMP.tension) li.push(L('Messzug laut PDF: ', 'Measuring tension per PDF: ') + IMP.tension);
    li.push(IMP.tol != null ? L('Toleranz laut PDF: ±', 'Tolerance per PDF: ±') + IMP.tol + ' mm' : L('Keine Toleranz im PDF gefunden, die bisherige Einstellung bleibt (±', 'No tolerance found in the PDF, the current setting stays (±') + S.tol + ' mm)');
    if (IMP.hint) li.push(L('Hinweis im PDF: ', 'Note in PDF: ') + IMP.hint);
    $('lcImpSum').innerHTML = li.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    $('lcImpPrev').innerHTML = '<thead><tr><th>Nr</th>' + t.ebenen.map(function (e) { return '<th>' + esc(eName(e)) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      t.rows.map(function (r) { return '<tr>' + r.map(function (v) { return '<td>' + (v ? esc(v) : '–') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  }
  function impApply() {
    var t = IMP.tables[+$('lcImpSel').value || 0], name = $('lcImpName').value.trim() || t.name, tol = IMP.tol;
    var hint = [IMP.hint ? IMP.hint + '.' : '', IMP.tension ? L('Messung unter ', 'Measured under ') + IMP.tension + '.' : ''].filter(Boolean).join(' ').replace(/\.\./g, '.');
    var txt = ['Name: ' + name].concat(hint ? [L('Hinweis: ', 'Note: ') + hint] : []).concat(['Nr;' + t.ebenen.join(';')]).concat(t.rows.map(function (r) { return r.join(';'); })).join('\n');
    if (setPlan(txt) && tol != null) { S.tol = tol; render(); }
  }
  function closeImp() { $('lcImp').hidden = true; IMP = null; }

  function msg(t) { $('lcMsg').textContent = t; }
  function handleFile(f) {
    if (!f) return;
    if (/pdf$/i.test(f.type) || /\.pdf$/i.test(f.name)) {
      msg(L('PDF wird gelesen …', 'Reading PDF …'));
      f.arrayBuffer().then(pdfPages).then(function (pages) {
        if (!pages.some(function (p) { return p.length; })) { msg(L('Das PDF enthält keinen lesbaren Text, vermutlich ein Scan. Bitte die Tabelle als Text eingeben.', 'The PDF contains no readable text, probably a scan. Please enter the table as text.')); return; }
        var res = detect(pages, f.name);
        if (!res.tables.length) { msg(L('Im PDF wurde keine Leinentabelle gefunden. Erwartet wird eine Kopfzeile mit A, B, C … und je Zeile eine Nummer mit Längen.', 'No line table found in the PDF. Expected is a header with A, B, C … and one row per number with lengths.')); return; }
        msg(''); showImport(res);
      }).catch(function () { msg(L('Das PDF konnte nicht gelesen werden.', 'The PDF could not be read.')); });
      return;
    }
    var rd = new FileReader();
    rd.onload = function () { var t = String(rd.result); if (/^﻿?(seite|side)\s*[;,\t]\s*(ebene|row)/i.test(t)) { importMeas(t, f.name); return; } if (!/^name\s*:/im.test(t)) t = 'Name: ' + f.name.replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ') + '\n' + t; setPlan(t); };
    rd.readAsText(f);
  }

  // Startpunkt schätzen: Ebene A liegt danach im Mittel (Median) auf dem Soll, die Bremse ebenso.
  // Ein gemeinsamer Fehler aller Leinen ist so nicht erkennbar, die Abweichungen gelten relativ zu A.
  function median(a) { a = a.slice().sort(function (x, y) { return x - y; }); var n = a.length; return n ? (n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2) : null; }
  function estimate() {
    var p = parse(S.plan), main = p.ebenen.filter(function (e) { return !isBrake(e); }), ref = main[0], dA = [], dB = [];
    p.ebenen.forEach(function (e, i) {
      p.rows.forEach(function (r) {
        var v = num(r[i + 1]); if (!v) return;
        ['L', 'R'].forEach(function (s) {
          var raw = S.raw[s + '|' + e + '|' + r[0]]; if (raw == null) return;
          if (isBrake(e)) dB.push(raw - v); else if (e === ref) dA.push(raw - v - (S.riser === 'other' ? (+S.rdiff[e] || 0) : 0));
        });
      });
    });
    if (dA.length < 3) { $('lcEstMsg').textContent = L('Dafür braucht es mindestens drei gemessene Leinen der Ebene ', 'This needs at least three measured lines of row ') + (ref || 'A') + '.'; return; }
    S.offA = Math.round(median(dA)); S.offEst = true;
    var t = L('Startpunkt Hauptleinen: ', 'Starting point main lines: ') + S.offA + L(' mm, Median der Ebene ', ' mm, median of row ') + ref + L(' aus ', ' from ') + dA.length + L(' Leinen.', ' lines.');
    if (dB.length) { S.offBr = Math.round(median(dB)); S.offBrEst = true; t += ' ' + L('Bremse: ', 'Brake: ') + S.offBr + L(' mm aus ', ' mm from ') + dB.length + (dB.length === 1 ? L(' Leine.', ' line.') : L(' Leinen.', ' lines.')); }
    t += ' ' + L('Ebene ' + ref + ' liegt damit im Mittel auf dem Soll, alle anderen Abweichungen gelten relativ zu ' + ref + '. Ob alle Leinen gemeinsam zu lang oder zu kurz sind, zeigt die Schätzung nicht. Dafür Startpunkt und Tragegurt mit dem Massband messen.' + (dB.length ? ' Bei der Bremse gleicht sie auch eine gemeinsame Längenänderung aller Bremsleinen aus.' : ''),
      'Row ' + ref + ' is now on target on average, all other deviations are relative to ' + ref + '. Whether all lines together are too long or too short is not shown by the estimate. For that, measure starting point and riser with a tape.' + (dB.length ? ' For the brake it also cancels a common length change of all brake lines.' : ''));
    $('lcEstMsg').textContent = t;
    render();
  }
  // Eigene Mess-CSV wieder laden: Plan und Messwerte entstehen daraus
  function importMeas(t, fname) {
    var lines = String(t).replace(/^\uFEFF/, '').split(/\r?\n/).filter(function (l) { return l.trim(); });
    var sep = lines[0].indexOf(';') >= 0 ? ';' : lines[0].indexOf('\t') >= 0 ? '\t' : ',';
    var head = lines[0].split(sep).map(function (x) { return x.trim().toLowerCase(); });
    function col(re) { for (var i = 0; i < head.length; i++) if (re.test(head[i])) return i; return -1; }
    var cLaser = col(/^(laser|laser reading)/), cOff = col(/^(startpunkt|start point) mm/), cEst = col(/^(startpunkt|start point) (geschätzt|estimated)/), cRd = col(/^(tragegurt|riser) mm/), cName = col(/^(schirm|glider)$/);
    var eb = [], nrs = [], soll = {}, raw = {}, offA = null, offBr = null, estA = false, estB = false, rd = {}, gname = '';
    lines.slice(1).forEach(function (l) {
      var c = l.split(sep).map(function (x) { return x.trim(); }); if (c.length < 4) return;
      var s = c[0], e = c[1], nr = c[2], v = num(c[3]), ist = num(c[4]);
      if (eb.indexOf(e) < 0) eb.push(e);
      if (nrs.indexOf(nr) < 0) nrs.push(nr);
      if (v && soll[e + '|' + nr] == null) soll[e + '|' + nr] = v;
      if (cName >= 0 && c[cName] && !gname) gname = c[cName];
      if (cOff >= 0 && c[cOff] !== '' && c[cOff] != null) {
        var o = parseFloat(String(c[cOff]).replace(',', '.')) || 0, est = cEst >= 0 && /^(ja|yes)$/i.test(c[cEst] || '');
        if (isBrake(e)) { if (offBr == null) { offBr = o; estB = est; } } else if (offA == null) { offA = o; estA = est; }
      }
      if (cRd >= 0 && !isBrake(e) && rd[e] == null && c[cRd] !== '') rd[e] = parseFloat(String(c[cRd]).replace(',', '.')) || 0;
      var lv = cLaser >= 0 ? num(c[cLaser]) : 0;
      if (lv) raw[s + '|' + e + '|' + nr] = lv; else if (ist && cLaser < 0) raw[s + '|' + e + '|' + nr] = ist;
    });
    nrs.sort(function (a, b) { return a - b; });
    var name = gname || L('Messung aus ', 'Measurement from ') + String(fname || '').replace(/\.[^.]+$/, '');
    var plan = ['Name: ' + name, 'Nr;' + eb.join(';')].concat(nrs.map(function (n) { return n + ';' + eb.map(function (e) { return soll[e + '|' + n] || ''; }).join(';'); })).join('\n');
    if (!setPlan(plan)) return;
    var full = cLaser >= 0 && cOff >= 0, other = Object.keys(rd).some(function (e) { return rd[e]; });
    S.raw = raw; S.offA = full ? offA || 0 : 0; S.offBr = full ? offBr || 0 : 0; S.offEst = full && estA; S.offBrEst = full && estB;
    S.riser = other ? 'other' : 'orig'; S.rdiff = other ? rd : {};
    msg(L('Messung geladen: ', 'Measurement loaded: ') + Object.keys(raw).length + (full
      ? L(' Messwerte mit Startpunkt (Hauptleinen ' + S.offA + ' mm, Bremse ' + S.offBr + ' mm)' + (other ? ' und Tragegurtunterschied' : '') + '.', ' readings with starting point (main lines ' + S.offA + ' mm, brake ' + S.offBr + ' mm)' + (other ? ' and riser difference' : '') + '.')
      : L(' Messwerte aus einer älteren Datei ohne Startpunkt. Die Werte sind so übernommen, wie sie gespeichert wurden, der Startpunkt steht auf null.', ' readings from an older file without starting point. The values are taken as saved, the starting point is set to zero.')));
    render();
  }

  function take() {
    var v = num($('lcIst').value); if (!v) return;
    if (v < 100) v *= 1000;
    var r = liste(), c = r.out[S.pos]; if (!c) return;
    var off = +(isBrake(c.e) ? S.offBr : S.offA) || 0, rd = !isBrake(c.e) && S.riser === 'other' ? (+S.rdiff[c.e] || 0) : 0, m = Math.round(v - off - rd);
    S.raw[c.k] = Math.round(v);
    $('lcLast').innerHTML = c.s + ' ' + esc(short(c)) + ': ' + L('Laser ', 'laser ') + Math.round(v) + (off ? ' − ' + off + L(' Startpunkt', ' start point') : '') + (rd ? (rd > 0 ? ' − ' : ' + ') + Math.abs(rd) + L(' Tragegurt', ' riser') : '') + ' = ' + m + ' mm, ' + L('Soll ', 'target ') + c.soll + ', ' + devHtml(m - c.soll);
    $('lcIst').value = '';
    if (S.pos < r.out.length - 1) S.pos++;
    render(); $('lcIst').focus();
  }
  function setPlan(t) {
    var p = parse(t);
    if (!p.ebenen.length || !p.rows.length) { msg(L('Plan nicht lesbar: Kopfzeile oder Zeilen fehlen.', 'Plan not readable: header or rows missing.')); return false; }
    if (Object.keys(S.raw).length && !window.confirm(L('Ein neuer Plan löscht die bisherigen Messwerte. Weiter?', 'A new plan clears the current measurements. Continue?'))) return false;
    S.plan = t; S.raw = {}; S.pos = 0; $('lcPlanTxt').value = t; $('lcLast').textContent = '';
    closeImp();
    msg(L('Übernommen: ', 'Loaded: ') + (p.name || L('eigener Plan', 'own plan')) + '.');
    render();
    return true;
  }
  function go(i) { if (i == null || isNaN(i)) return; S.pos = i; render(); $('lcIst').focus({ preventScroll: true }); }

  $('lcTake').addEventListener('click', take);
  $('lcIst').addEventListener('keydown', function (ev) { if (ev.key === 'Enter') take(); });
  $('lcSkip').addEventListener('click', function () { S.pos++; render(); $('lcIst').focus(); });
  $('lcPrev').addEventListener('click', function () { S.pos = Math.max(0, S.pos - 1); render(); $('lcIst').focus(); });
  $('lcRes').addEventListener('click', function (ev) { var b = ev.target.closest('[data-i]'); if (b) { go(+b.getAttribute('data-i')); $('lcBig').scrollIntoView({ block: 'center' }); } });
  $('lcWing').addEventListener('click', function (ev) { var g = ev.target.closest('[data-i]'); if (g) go(+g.getAttribute('data-i')); });
  var FIELD = { lcOffA: 'offA', lcOffBr: 'offBr', lcTol: 'tol' };
  $('lcEst').addEventListener('click', estimate);
  $('lcRiser').addEventListener('change', function () { S.riser = this.value; render(); });
  $('lcRiserF').addEventListener('change', function (ev) { var e = ev.target.getAttribute('data-e'); if (e) { S.rdiff[e] = parseFloat(ev.target.value.replace(',', '.')) || 0; render(); } });
  ['lcOffA', 'lcOffBr', 'lcTol'].forEach(function (id) { $(id).addEventListener('change', function () { S[FIELD[id]] = parseFloat($(id).value.replace(',', '.')) || 0; if (id === 'lcOffA') S.offEst = false; if (id === 'lcOffBr') S.offBrEst = false; render(); }); });
  ['lcSeiten', 'lcFolge'].forEach(function (id) { $(id).addEventListener('change', function () { S[id === 'lcSeiten' ? 'seiten' : 'folge'] = $(id).value; S.pos = 0; render(); }); });
  $('lcClear').addEventListener('click', function () { if (window.confirm(L('Alle Messwerte löschen?', 'Clear all measurements?'))) { S.raw = {}; S.pos = 0; $('lcLast').textContent = ''; render(); } });
  $('lcApply').addEventListener('click', function () { setPlan($('lcPlanTxt').value); });
  $('lcDef').addEventListener('click', function () {
    var v = $('lcTpl').value, t = TEMPLATES.filter(function (x) { return x[0] === v; })[0];
    if (!setPlan(t[2])) return;
    if (t[3] === 'example') {
      S.raw = exampleRaw(t[2]); S.offA = 95; S.offBr = 95; S.offEst = false; S.offBrEst = false; S.riser = 'orig'; S.rdiff = {}; S.pos = 0;
      S.prot = { remarks: L('Beispielmessung mit erfundenen Werten. Sie zeigt nur, wie Auswertung und Protokoll aussehen.', 'Example measurement with made-up values. It only shows what the evaluation and report look like.') };
      msg(L('Beispielmessung geladen. Die Messwerte sind erfunden und zeigen nur, wie die Auswertung aussieht: hintere Ebenen verkürzt, rechtes Flügelende kurz, eine vertippte Leine. Startpunkt 95 mm.', 'Example measurement loaded. The readings are made up and only show what the evaluation looks like: rear rows shortened, right wing tip short, one mistyped line. Starting point 95 mm.'));
      PROT.forEach(function (q) { $('lcP_' + q[0]).value = S.prot[q[0]] || ''; });
      render();
    }
  });
  $('lcFile').addEventListener('change', function () { handleFile(this.files && this.files[0]); this.value = ''; });
  $('lcImpSel').addEventListener('change', function () { impPick(+this.value); });
  $('lcImpOk').addEventListener('click', impApply);
  $('lcImpNo').addEventListener('click', function () { closeImp(); msg(''); });
  frame.addEventListener('dragover', function (ev) { ev.preventDefault(); frame.classList.add('lc-dragging'); });
  frame.addEventListener('dragleave', function (ev) { if (!frame.contains(ev.relatedTarget)) frame.classList.remove('lc-dragging'); });
  frame.addEventListener('drop', function (ev) { ev.preventDefault(); frame.classList.remove('lc-dragging'); handleFile(ev.dataTransfer && ev.dataTransfer.files[0]); });
  $('lcPdf').addEventListener('click', savePdf);
  root.querySelector('.lc-prot').addEventListener('input', function (ev) { var k = ev.target.getAttribute('data-p'); if (k) { S.prot[k] = ev.target.value; st.save(); } });
  PROT.forEach(function (q) { $('lcP_' + q[0]).value = S.prot[q[0]] || ''; });
  $('lcPrint').addEventListener('click', function () { window.print(); });
  $('lcCsv').addEventListener('click', function () {
    calcM(); var r = liste(), name = r.p.name || '';
    var rows = [[L('Seite', 'Side'), L('Ebene', 'Row'), 'Nr', L('Soll mm', 'Target mm'), L('Ist mm', 'Actual mm'), L('Abweichung mm', 'Deviation mm'),
      L('Laser mm', 'Laser mm'), L('Startpunkt mm', 'Start point mm'), L('Startpunkt geschätzt', 'Start point estimated'), L('Tragegurt mm', 'Riser mm'), L('Schirm', 'Glider')]].concat(r.out.map(function (o, i) {
      var m = M[o.k], br = isBrake(o.e), rdv = !br && S.riser === 'other' ? (+S.rdiff[o.e] || 0) : 0;
      return [o.s, o.e, o.nr, o.soll, m != null ? m : '', m != null ? m - o.soll : '', S.raw[o.k] != null ? S.raw[o.k] : '', br ? (+S.offBr || 0) : (+S.offA || 0),
        (br ? S.offBrEst : S.offEst) ? L('ja', 'yes') : L('nein', 'no'), rdv, i ? '' : name];
    }));
    UP.download(L('leinencheck', 'line-check') + '-' + new Date().toISOString().slice(0, 10) + '.csv', UP.csv(rows), 'text/csv');
  });

  function reset() { st.reset(); window.location.reload(); }
  $('lcPlanTxt').value = S.plan;
  UP.initTheme(frame);
  render();
  UP.init(reset);
})();
