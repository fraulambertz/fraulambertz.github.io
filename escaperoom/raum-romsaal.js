/* Raum 4: Cäsar. Werkzeug ist die Scheibe aus ../caesar/ (außen Klartext fest, innen Geheimtext drehbar, Zahl bei A = Schlüssel).
   Den Schlüssel verrät der Tempel: so viele Säulen, so groß der Schlüssel. */
(() => {
  const { ABC } = Museum;
  const LOESUNG = "FOLGE DEM ADLER", SCHLUESSEL = 7;
  const N = 26, STEP = 360 / N;
  const mod = n => ((n % N) + N) % N;
  const geheim = [...LOESUNG.replace(/ /g, "")].map(c => ABC[mod(ABC.indexOf(c) + SCHLUESSEL)]);

  // ---- Tempel mit SCHLUESSEL Säulen, hell vor dunklem Innenraum, damit man sie gut zählen kann
  function tempel() {
    const abstand = 42, breite = 22, links = 34, w = 2 * links + (SCHLUESSEL - 1) * abstand, m = w / 2;
    let s = "";
    for (let i = 0; i < SCHLUESSEL; i++) {
      const x = links + i * abstand;
      s += `<g class="saeule"><path d="M${x - breite / 2 + 2} 104H${x + breite / 2 - 2}L${x + breite / 2} 200H${x - breite / 2}Z"/>
        <rect x="${x - 15}" y="96" width="30" height="9" rx="2"/><rect x="${x - 15}" y="198" width="30" height="9" rx="2"/></g>`;
    }
    return `<svg class="tempel" viewBox="0 0 ${w} 240" role="img" aria-label="Römischer Tempel mit ${SCHLUESSEL} Säulen">
      <rect class="innen" x="16" y="90" width="${w - 32}" height="118"/>
      <path class="stein" d="M${m} 8L${w - 6} 72H6Z"/><path class="giebel" d="M${m} 24L${w - 54} 64H54Z"/>
      <path class="kranz" d="M${m - 10} 36Q${m - 20} 52 ${m} 59Q${m + 20} 52 ${m + 10} 36"/>
      <rect class="stein" x="10" y="72" width="${w - 20}" height="24"/>${s}
      <rect class="stein" x="12" y="207" width="${w - 24}" height="14"/><rect class="stein" x="3" y="221" width="${w - 6}" height="15"/></svg>`;
  }

  // ---- Scheibe, Maße wie in ../caesar/
  const f = n => n.toFixed(2);
  const pos = (grad, r) => { const a = grad * Math.PI / 180; return [r * Math.sin(a), -r * Math.cos(a)]; };
  function keil(grad, r1, r2) {
    const p = (g, r) => pos(g, r).map(f).join(" "), a = grad - STEP / 2, b = grad + STEP / 2;
    return `M${p(a, r2)}A${r2} ${r2} 0 0 1 ${p(b, r2)}L${p(b, r1)}A${r1} ${r1} 0 0 0 ${p(a, r1)}Z`;
  }
  // Ein Ring steht als Ganzes im SVG; beim Drehen wandern die Buchstaben, bleiben aber aufrecht
  const strich = (i, r1, r2, k) => { const [a, b] = pos((i + .5) * STEP, r1), [c, d] = pos((i + .5) * STEP, r2); return `<line class="${k}" x1="${f(a)}" y1="${f(b)}" x2="${f(c)}" y2="${f(d)}"/>`; };
  const schrift = (i, r, k, t) => { const [x, y] = pos(i * STEP, r); return `<text class="${k}${i ? "" : " a"}" x="${f(x)}" y="${f(y)}">${t}</text>`; };

  function scheibe() {
    const alle = [...ABC];
    return `<svg class="scheibe" viewBox="-200 -200 400 400" role="slider" tabindex="0" aria-label="Cäsar-Scheibe, Schlüssel" aria-valuemin="0" aria-valuemax="25">
      <circle class="ring-klar" r="198"/><path class="marke" d="${keil(0, 150, 198)}"/>
      ${alle.map((c, i) => strich(i, 150, 198, "str-klar") + schrift(i, 174, "t-klar", c)).join("")}
      <g class="innen">
        <circle class="ring-geheim" r="150"/><circle class="ring-zahl" r="118"/>
        <g class="dreh"><path class="marke" d="${keil(0, 118, 150)}"/>${alle.map((c, i) => strich(i, 92, 150, "str-geheim")).join("")}</g>
        ${alle.map((c, i) => schrift(i, 134, "t-geheim", c)).join("")}${alle.map((c, i) => schrift(i, 105, "t-zahl", i)).join("")}
        <circle class="nabe" r="92"/><text class="nabe-text" y="-54">SCHLÜSSEL</text>
        <text class="nabe-zahl" y="2"></text><text class="nabe-paar" y="56"></text>
      </g></svg>`;
  }

  Museum.raum({
    id: "romsaal",
    name: "Rom-Saal",
    geschichte: "Hier ist alles über das alte Rom. Auch Julius Cäsar hat geheime Botschaften geschrieben. Eine davon steht an der Tür.",
    auftrag: "Was steht in Cäsars Botschaft?",
    loesung: LOESUNG,
    zeichen: geheim.map(c => `<span class="romsaal-geheim">${c}</span>`),
    tipps: [
      "Der Schlüssel ist eine Zahl. Der Tempel verrät sie euch.",
      `Der Tempel hat ${SCHLUESSEL} Säulen. Dreht den roten Ring, bis die ${SCHLUESSEL} bei A steht. Sucht dann innen das rote ${geheim[0]}. Außen daneben steht der erste Buchstabe.`,
      `Aus ${geheim[0]} wird F, aus ${geheim[1]} wird O. Die ersten beiden Wörter heißen FOLGE DEM. Das letzte Wort ist ein großer Vogel.`,
    ],
    geschafft: "An der Wand hängt ein goldener Adler. Er zeigt auf eine Tür. Dahinter liegt die Bibliothek.",
    fund: { platz: 3, zahl: 42 },
    aufbau(el) {
      el.innerHTML = `<div class="blatt romsaal">
        <div class="romsaal-tempel">${tempel()}<p>Cäsars Schlüssel ist so groß wie die Zahl der Säulen an diesem Tempel.</p></div>
        <div class="romsaal-scheibe">${scheibe()}
          <div class="romsaal-knoepfe"><button type="button" aria-label="Schlüssel um 1 kleiner">−</button><button type="button" aria-label="Schlüssel um 1 größer">+</button></div></div>
      </div>`;
      const q = s => el.querySelector(s);
      const svg = q(".scheibe"), dreh = q(".dreh"), geheimEls = [...el.querySelectorAll(".t-geheim")], zahlEls = [...el.querySelectorAll(".t-zahl")];
      const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
      let key = 0, ziel = 0, gezeigt = 0, lauf = 0, zug = null;   // ziel und gezeigt in Buchstaben, ohne Grenze

      function malen() {
        dreh.setAttribute("transform", `rotate(${f(-gezeigt * STEP)})`);
        for (const [els, r] of [[geheimEls, 134], [zahlEls, 105]]) els.forEach((t, i) => {
          const [x, y] = pos((i - gezeigt) * STEP, r);
          t.setAttribute("x", f(x)); t.setAttribute("y", f(y));
        });
      }
      function keyZeigen() {
        q(".nabe-zahl").textContent = key;
        q(".nabe-paar").textContent = `A → ${ABC[key]}`;
        svg.setAttribute("aria-valuenow", key);
        svg.setAttribute("aria-valuetext", `Schlüssel ${key}: A wird zu ${ABC[key]}`);
      }
      function gleiten() {
        cancelAnimationFrame(lauf);
        const d = ziel - gezeigt;
        if (ruhig || Math.abs(d) < .01) gezeigt = ziel;
        else { gezeigt += d * .22; lauf = requestAnimationFrame(gleiten); }
        malen();
      }
      const schritt = d => { ziel = Math.round(ziel) + d; key = mod(ziel); keyZeigen(); gleiten(); };

      // innen anfassen und drehen; außen bleibt die Seite mit dem Finger verschiebbar
      const ort = ev => { const b = svg.getBoundingClientRect(); return [ev.clientX - b.left - b.width / 2, ev.clientY - b.top - b.height / 2]; };
      const winkel = ev => { const [x, y] = ort(ev); return Math.atan2(x, -y) * 180 / Math.PI; };
      svg.addEventListener("pointerdown", ev => {
        if (Math.hypot(...ort(ev)) / svg.getBoundingClientRect().width * 400 > 150) return;
        cancelAnimationFrame(lauf);
        zug = { w: winkel(ev), x: ev.clientX, y: ev.clientY, los: false };
        svg.setPointerCapture(ev.pointerId);
      });
      svg.addEventListener("pointermove", ev => {
        if (!zug || (!zug.los && Math.hypot(ev.clientX - zug.x, ev.clientY - zug.y) < 6)) return;
        zug.los = true; svg.classList.add("zieht");
        const w = winkel(ev);
        gezeigt -= (((w - zug.w + 540) % 360) - 180) / STEP;
        zug.w = w; ziel = Math.round(gezeigt);
        if (mod(ziel) !== key) { key = mod(ziel); keyZeigen(); }
        malen();
      });
      for (const t of ["pointerup", "pointercancel"]) svg.addEventListener(t, () => { if (zug) { zug = null; svg.classList.remove("zieht"); gleiten(); } });
      svg.addEventListener("keydown", ev => {
        const d = { ArrowRight: 1, ArrowUp: 1, "+": 1, ArrowLeft: -1, ArrowDown: -1, "-": -1 }[ev.key];
        if (d) { schritt(d); ev.preventDefault(); }
      });
      el.querySelectorAll(".romsaal-knoepfe button").forEach((b, i) => b.addEventListener("click", () => schritt(i ? 1 : -1)));

      keyZeigen(); malen();
      return () => cancelAnimationFrame(lauf);
    },
  });
})();
