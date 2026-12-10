/* QR-Knopf für alle Seiten von fraulambertz.github.io
 *
 * Fügt oben rechts einen kleinen, unauffälligen Knopf ein (nur ab 600 px Breite). Ein Klick zeigt die Adresse
 * der aktuellen Seite groß als QR-Code (z. B. am Beamer), damit die Kinder sie mit dem
 * Handy oder Tablet öffnen können. Schließen: Klick, Esc oder ×.
 *
 * Einbinden (am Ende von <body>):
 *   Startseite:   <script src="qr-knopf.js"></script>
 *   Tool-Ordner:  <script src="../qr-knopf.js"></script>
 *
 * Der QR-Code wird hier im Browser berechnet (Byte-Modus, Fehlerkorrektur M, Version 1–40),
 * es wird nichts an fremde Dienste geschickt.
 */
(function () {
  "use strict";

  /* ---------- QR-Code-Erzeugung ---------- */

  // Fehlerkorrektur-Stufe M: ECC-Codewörter pro Block und Anzahl Blöcke, Index = Version
  var ECC_PER_BLOCK = [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26,
    26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28];
  var NUM_BLOCKS = [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16,
    17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49];
  var FORMAT_ECC_M = 0;

  function rawDataModules(ver) {
    var r = (16 * ver + 128) * ver + 64;
    if (ver >= 2) {
      var n = Math.floor(ver / 7) + 2;
      r -= (25 * n - 10) * n - 55;
      if (ver >= 7) r -= 36;
    }
    return r;
  }

  function dataCodewords(ver) {
    return Math.floor(rawDataModules(ver) / 8) - ECC_PER_BLOCK[ver] * NUM_BLOCKS[ver];
  }

  function gfMul(x, y) {
    var z = 0;
    for (var i = 7; i >= 0; i--) {
      z = (z << 1) ^ ((z >>> 7) * 0x11d);
      z ^= ((y >>> i) & 1) * x;
    }
    return z;
  }

  function rsDivisor(degree) {
    var res = [];
    for (var i = 0; i < degree - 1; i++) res.push(0);
    res.push(1);
    var root = 1;
    for (i = 0; i < degree; i++) {
      for (var j = 0; j < degree; j++) {
        res[j] = gfMul(res[j], root);
        if (j + 1 < degree) res[j] ^= res[j + 1];
      }
      root = gfMul(root, 0x02);
    }
    return res;
  }

  function rsRemainder(data, divisor) {
    var res = divisor.map(function () { return 0; });
    data.forEach(function (b) {
      var factor = b ^ res.shift();
      res.push(0);
      for (var i = 0; i < res.length; i++) res[i] ^= gfMul(divisor[i], factor);
    });
    return res;
  }

  function utf8Bytes(str) {
    var bin = unescape(encodeURIComponent(str)), out = [];
    for (var i = 0; i < bin.length; i++) out.push(bin.charCodeAt(i));
    return out;
  }

  function makeQr(text) {
    var bytes = utf8Bytes(text);

    // kleinste passende Version suchen
    var ver, capBits;
    for (ver = 1; ver <= 40; ver++) {
      capBits = dataCodewords(ver) * 8;
      if (4 + (ver < 10 ? 8 : 16) + bytes.length * 8 <= capBits) break;
    }
    if (ver > 40) throw new Error("Adresse zu lang für einen QR-Code");

    // Bitstrom: Byte-Modus, Länge, Daten, Abschluss, Füllbytes
    var bits = [];
    function put(val, len) { for (var i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); }
    put(4, 4);
    put(bytes.length, ver < 10 ? 8 : 16);
    bytes.forEach(function (b) { put(b, 8); });
    put(0, Math.min(4, capBits - bits.length));
    put(0, (8 - bits.length % 8) % 8);
    for (var pad = 0xec; bits.length < capBits; pad ^= 0xec ^ 0x11) put(pad, 8);
    var data = [];
    for (var i = 0; i < bits.length; i += 8) {
      var v = 0;
      for (var k = 0; k < 8; k++) v = (v << 1) | bits[i + k];
      data.push(v);
    }

    // Fehlerkorrektur und Verschränkung der Blöcke
    var nBlocks = NUM_BLOCKS[ver], eccLen = ECC_PER_BLOCK[ver];
    var rawCw = Math.floor(rawDataModules(ver) / 8);
    var nShort = nBlocks - rawCw % nBlocks, shortLen = Math.floor(rawCw / nBlocks);
    var divisor = rsDivisor(eccLen), blocks = [], pos = 0;
    for (i = 0; i < nBlocks; i++) {
      var dat = data.slice(pos, pos + shortLen - eccLen + (i < nShort ? 0 : 1));
      pos += dat.length;
      var ecc = rsRemainder(dat, divisor);
      if (i < nShort) dat.push(0);
      blocks.push(dat.concat(ecc));
    }
    var codewords = [];
    for (i = 0; i < blocks[0].length; i++) {
      for (var j = 0; j < blocks.length; j++) {
        if (i !== shortLen - eccLen || j >= nShort) codewords.push(blocks[j][i]);
      }
    }

    // Matrix mit Funktionsmustern
    var size = ver * 4 + 17, mod = [], fn = [];
    for (i = 0; i < size; i++) {
      mod.push(new Array(size).fill(false));
      fn.push(new Array(size).fill(false));
    }
    function setFn(x, y, dark) { mod[y][x] = dark; fn[y][x] = true; }

    for (i = 0; i < size; i++) { setFn(6, i, i % 2 === 0); setFn(i, 6, i % 2 === 0); }
    [[3, 3], [size - 4, 3], [3, size - 4]].forEach(function (c) {
      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
        var d = Math.max(Math.abs(dx), Math.abs(dy)), x = c[0] + dx, y = c[1] + dy;
        if (x >= 0 && x < size && y >= 0 && y < size) setFn(x, y, d !== 2 && d !== 4);
      }
    });
    if (ver > 1) {
      var nAlign = Math.floor(ver / 7) + 2;
      var step = Math.floor((ver * 8 + nAlign * 3 + 5) / (nAlign * 4 - 4)) * 2;
      var al = [6];
      for (var p = size - 7; al.length < nAlign; p -= step) al.splice(1, 0, p);
      for (i = 0; i < nAlign; i++) for (j = 0; j < nAlign; j++) {
        if ((i === 0 && j === 0) || (i === 0 && j === nAlign - 1) || (i === nAlign - 1 && j === 0)) continue;
        for (var ay = -2; ay <= 2; ay++) for (var ax = -2; ax <= 2; ax++) {
          setFn(al[i] + ax, al[j] + ay, Math.max(Math.abs(ax), Math.abs(ay)) !== 1);
        }
      }
    }

    function drawFormat(mask) {
      var d = (FORMAT_ECC_M << 3) | mask, rem = d;
      for (var n = 0; n < 10; n++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      var f = ((d << 10) | rem) ^ 0x5412;
      function b(n) { return ((f >>> n) & 1) !== 0; }
      for (n = 0; n <= 5; n++) setFn(8, n, b(n));
      setFn(8, 7, b(6)); setFn(8, 8, b(7)); setFn(7, 8, b(8));
      for (n = 9; n < 15; n++) setFn(14 - n, 8, b(n));
      for (n = 0; n < 8; n++) setFn(size - 1 - n, 8, b(n));
      for (n = 8; n < 15; n++) setFn(8, size - 15 + n, b(n));
      setFn(8, size - 8, true);
    }
    drawFormat(0); // reserviert die Felder; echte Maske folgt unten

    if (ver >= 7) {
      var rem = ver;
      for (i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
      var vb = (ver << 12) | rem;
      for (i = 0; i < 18; i++) {
        var bit = ((vb >>> i) & 1) !== 0, a = size - 11 + i % 3, bb = Math.floor(i / 3);
        setFn(a, bb, bit); setFn(bb, a, bit);
      }
    }

    // Daten im Zickzack eintragen
    var bi = 0;
    for (var right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < size; vert++) for (j = 0; j < 2; j++) {
        var x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - vert : vert;
        if (!fn[y][x] && bi < codewords.length * 8) {
          mod[y][x] = ((codewords[bi >>> 3] >>> (7 - (bi & 7))) & 1) !== 0;
          bi++;
        }
      }
    }

    // Maske mit der kleinsten Strafpunktzahl wählen
    function maskHit(m, x, y) {
      switch (m) {
        case 0: return (x + y) % 2 === 0;
        case 1: return y % 2 === 0;
        case 2: return x % 3 === 0;
        case 3: return (x + y) % 3 === 0;
        case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
        case 5: return x * y % 2 + x * y % 3 === 0;
        case 6: return (x * y % 2 + x * y % 3) % 2 === 0;
        default: return ((x + y) % 2 + x * y % 3) % 2 === 0;
      }
    }
    function applyMask(m) {
      for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) {
        if (!fn[y][x] && maskHit(m, x, y)) mod[y][x] = !mod[y][x];
      }
    }
    var PAT1 = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0], PAT2 = PAT1.slice().reverse();
    function penalty() {
      var score = 0, dark = 0;
      function line(get) {
        var run = 1, s = 0;
        for (var i = 0; i < size; i++) {
          if (i > 0) {
            if (get(i) === get(i - 1)) run++;
            else { if (run >= 5) s += run - 2; run = 1; }
          }
          if (i + 11 <= size) {
            var m1 = true, m2 = true;
            for (var k = 0; k < 11; k++) {
              var v = get(i + k) ? 1 : 0;
              if (v !== PAT1[k]) m1 = false;
              if (v !== PAT2[k]) m2 = false;
            }
            if (m1) s += 40;
            if (m2) s += 40;
          }
        }
        if (run >= 5) s += run - 2;
        return s;
      }
      for (var r = 0; r < size; r++) {
        score += line(function (i) { return mod[r][i]; });
        score += line(function (i) { return mod[i][r]; });
      }
      for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) {
        if (mod[y][x]) dark++;
        if (x < size - 1 && y < size - 1) {
          var c = mod[y][x];
          if (c === mod[y][x + 1] && c === mod[y + 1][x] && c === mod[y + 1][x + 1]) score += 3;
        }
      }
      score += Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10;
      return score;
    }
    var best = 0, bestScore = Infinity;
    for (var m = 0; m < 8; m++) {
      applyMask(m); drawFormat(m);
      var sc = penalty();
      if (sc < bestScore) { best = m; bestScore = sc; }
      applyMask(m);
    }
    applyMask(best); drawFormat(best);
    return mod;
  }

  function qrSvg(text) {
    var mod = makeQr(text), size = mod.length, q = 4, path = "";
    for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) {
      if (mod[y][x]) path += "M" + (x + q) + " " + (y + q) + "h1v1h-1z";
    }
    var full = size + 2 * q;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + full + " " + full +
      '" shape-rendering="crispEdges" role="img" aria-label="QR-Code"><rect width="100%" height="100%" fill="#fff"/>' +
      '<path d="' + path + '" fill="#000"/></svg>';
  }

  /* ---------- Knopf und Anzeige ---------- */

  var css =
    ".qrk-btn{position:absolute;top:8px;right:8px;z-index:2147483000;width:34px;height:34px;padding:6px;" +
    "border:0;border-radius:9px;background:rgba(255,255,255,.55);color:#222;opacity:.45;cursor:pointer;" +
    "box-shadow:0 1px 3px rgba(0,0,0,.2);transition:opacity .15s}" +
    ".qrk-btn:hover,.qrk-btn:focus-visible{opacity:1}" +
    ".qrk-btn svg{display:block;width:100%;height:100%}" +
    ".qrk-ov{position:fixed;inset:0;z-index:2147483001;display:flex;align-items:center;justify-content:center;" +
    "padding:16px;background:rgba(0,0,0,.7);cursor:pointer}" +
    ".qrk-ov[hidden]{display:none}" +
    ".qrk-card{position:relative;box-sizing:border-box;max-width:100%;max-height:100%;padding:18px 18px 14px;" +
    "border-radius:16px;background:#fff;color:#111;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.4);" +
    "font:16px/1.4 \"Atkinson Hyperlegible Next\",\"Atkinson Hyperlegible\",system-ui,sans-serif}" +
    ".qrk-card svg{display:block;width:min(80vw,calc(100vh - 140px),720px);height:auto;margin:0 auto}" +
    ".qrk-url{margin-top:8px;font-size:clamp(14px,2.4vw,26px);font-weight:700;word-break:break-all}" +
    ".qrk-close{position:absolute;top:4px;right:6px;width:36px;height:36px;border:0;background:none;" +
    "font-size:28px;line-height:1;color:#555;cursor:pointer}" +
    // Auf Handys ist die Ecke oft belegt, und den Code zeigt man ohnehin vom Laptop/Beamer aus.
    "@media (max-width:600px){.qrk-btn{display:none}}" +
    "@media print{.qrk-btn,.qrk-ov{display:none!important}}";

  var ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
    '<path d="M3 3h8v8H3zm2 2v4h4V5zM13 3h8v8h-8zm2 2v4h4V5zM3 13h8v8H3zm2 2v4h4v-4z"/>' +
    '<path d="M6 6h2v2H6zM16 6h2v2h-2zM6 16h2v2H6zM13 13h3v3h-3zM16 16h2v2h-2zM18 13h3v3h-3zM13 18h3v3h-3zM18 18h3v3h-3z"/></svg>';

  function shownUrl(href) {
    // für die Anzeige unter dem Code: ohne https:// und ohne abschließendes index.html
    return href.replace(/^https?:\/\//, "").replace(/index\.html(?=$|[?#])/, "");
  }

  function init() {
    if (document.querySelector(".qrk-btn")) return;
    var style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "qrk-btn";
    btn.title = "QR-Code zu dieser Seite zeigen";
    btn.setAttribute("aria-label", "QR-Code zu dieser Seite zeigen");
    btn.innerHTML = ICON;

    var ov = document.createElement("div");
    ov.className = "qrk-ov";
    ov.hidden = true;
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    ov.setAttribute("aria-label", "QR-Code zu dieser Seite");

    function close() {
      ov.hidden = true;
      ov.innerHTML = "";
      btn.focus();
    }
    btn.addEventListener("click", function () {
      var href = location.href;
      var card = document.createElement("div");
      card.className = "qrk-card";
      card.innerHTML = qrSvg(href) +
        '<div class="qrk-url"></div><button type="button" class="qrk-close" aria-label="Schließen">×</button>';
      card.querySelector(".qrk-url").textContent = shownUrl(href);
      ov.innerHTML = "";
      ov.appendChild(card);
      ov.hidden = false;
      card.querySelector(".qrk-close").focus();
    });
    ov.addEventListener("click", close);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !ov.hidden) { e.preventDefault(); close(); }
    });

    document.body.appendChild(btn);
    document.body.appendChild(ov);
  }

  // für Tests: window.qrKnopf.svg("text")
  window.qrKnopf = { svg: qrSvg, matrix: makeQr };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
