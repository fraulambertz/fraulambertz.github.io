/* Raum 4: Cäsar. Werkzeug ist die Scheibe aus ../caesar/ (außen Klartext fest, innen Geheimtext drehbar, Zahl bei A = Schlüssel).
   Den Schlüssel verrät ein Zettel: so viele brennende Öllampen im Bild, so groß der Schlüssel. */
(() => {
  // Buchstaben auf der gemalten Holzscheibe (bilder/dinge/scheibe.webp): außen Klartext dunkelbraun, innen Geheimtext dunkelrot.
  // Mitte und Fuge wie im Bild gemessen (Mitte 49.2 %, Fuge 25.5 %, Rand 35.3 %), passend zu den Ausschnitten in stil.css.
  {
    const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", M = 49.2;
    const pos = (i, r) => { const w = (i * 360 / 26 - 90) * Math.PI / 180; return [(M + r * Math.cos(w)).toFixed(2), (M + r * Math.sin(w)).toFixed(2)]; };
    const ring = (r, gr, farbe) => [...A].map((c, i) => { const [x, y] = pos(i, r);
      return `<text x="${x}" y="${y}" font-size="${gr}" fill="${farbe}" transform="rotate(${(i * 360 / 26).toFixed(1)} ${x} ${y})">${c}</text>`; }).join("");
    window.MuseumZeichnungen = window.MuseumZeichnungen || {};
    window.MuseumZeichnungen["scheibe-auflage"] = `<svg viewBox="0 0 100 100" aria-hidden="true"><g font-family="Atkinson Hyperlegible Next,system-ui,sans-serif"
      font-weight="800" text-anchor="middle" dominant-baseline="central" opacity=".82">${ring(30.6, 4.4, "#3a210f")}${ring(21.4, 3.9, "#7a1a12")}</g></svg>`;
  }

  const { ABC } = Museum;
  const LOESUNG = "FOLGE DEM ADLER", SCHLUESSEL = 5;   // = Zahl der brennenden Öllampen im Raumbild (unten in orte)
  const N = 26, STEP = 360 / N;
  const mod = n => ((n % N) + N) % N;
  const geheim = [...LOESUNG.replace(/ /g, "")].map(c => ABC[mod(ABC.indexOf(c) + SCHLUESSEL)]);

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
    geschichte: "Öllampen werfen warmes Licht in den Saal. Auf der Tür steht eine Botschaft in Cäsars Geheimschrift. Cäsar hat sein Werkzeug im Saal versteckt, sogar in Teilen.",
    orte: [
      { x: 44.6, y: 42, b: 10.6, h: 31.5, name: "Tür", tuer: true },
      { x: 34, y: 5.5, b: 32, h: 30, name: "Adler", text: "Ein goldener Adler breitet seine Flügel aus. Er hält nichts in den Krallen." },
      { x: 1.8, y: 56, b: 5.4, h: 18, name: "Großer Krug", text: "Der Krug ist leer. Auf der anderen Seite des Saals steht sein Zwilling." },
      { x: 92.2, y: 56, b: 6, h: 18, name: "Großer Krug", nimmt: "ring", text: "Im Krug klappert etwas. Ihr holt einen Ring mit Buchstaben heraus. In der Mitte ist ein Loch." },
      { x: 0, y: 74, b: 14.5, h: 21, name: "Tisch", nimmt: "notiz", text: "Unter der Tischplatte klemmt ein Zettel. Unten steht nur ein C." },
      { x: 85.5, y: 74, b: 14.5, h: 21, name: "Tisch", text: "Unter diesem Tisch hängt nur eine Spinnwebe. Und unter dem anderen?" },
      { x: 16.2, y: 53, b: 23.5, h: 26, name: "Steinbank", nimmt: "innen", text: "In dem kleinen Krug liegt eine runde Scheibe mit Buchstaben und Zahlen." },
      { x: 60, y: 53, b: 23.7, h: 26, name: "Steinbank", text: "Schalen und Krüge. In keinem ist etwas drin." },
      { x: 22, y: 80, b: 56, h: 18, name: "Mosaik", text: "Ein Boden aus tausend kleinen Steinchen. Das Muster läuft rund um den Saal." },
      // Lampen zuletzt, damit sie über Bank und Tisch liegen. Genau SCHLUESSEL brennen, die Schale ist eine falsche Fährte.
      { x: 7.2, y: 63.5, b: 5.4, h: 9, name: "Öllampe", text: "Eine kleine Öllampe. Ihre Flamme flackert." },
      { x: 17.4, y: 61.5, b: 5.6, h: 8, name: "Öllampe", text: "Eine Öllampe aus Ton. Sie brennt ruhig." },
      { x: 32.6, y: 60.6, b: 5, h: 8, name: "Öllampe", text: "Eine Öllampe. Die Flamme ist klein, aber hell." },
      { x: 61.8, y: 61.2, b: 4.6, h: 7.4, name: "Schale", text: "Eine leere Schale. Hier brennt nichts." },
      { x: 77, y: 61.5, b: 5.4, h: 8, name: "Öllampe", text: "Eine Öllampe mit Deckel. Ihre Flamme flackert." },
      { x: 87.2, y: 63.5, b: 5, h: 9, name: "Öllampe", text: "Eine kleine Öllampe. Sie macht warmes Licht." },
    ],
    dinge: {
      ring: { name: "Äußerer Ring", bild: "scheibe", form: "ring", wo: "Schaut in die großen Krüge auf den Tischen." },
      innen: { name: "Innere Scheibe", bild: "scheibe", form: "innen", wo: "Auf den Steinbänken stehen kleine Krüge. Schaut hinein." },
      scheibe: { name: "Cäsar-Scheibe", bild: "scheibe" },
      notiz: { name: "Zettel", bild: "zettel", wo: "Schaut unter die Holztische." },
    },
    kombis: [{ mit: ["ring", "innen"], ergibt: "scheibe", text: "Ihr legt die Scheibe in den Ring. Sie passt genau und lässt sich drehen!",
      wo: "Der Ring und die Scheibe gehören zusammen. Tippt in der Tasche den Ring an, dann „Benutzen“, dann die Scheibe." }],
    auftrag: "Was steht in Cäsars Botschaft auf der Tür?",
    loesung: LOESUNG,
    zeichen: geheim.map(c => `<span class="romsaal-geheim">${c}</span>`),
    tipps: [
      "Lest den Zettel. Zählt dann im Saal die Öllampen, die brennen. Die Lupe zeigt, was man antippen kann.",
      `Es sind ${SCHLUESSEL} brennende Lampen. Dreht die Scheibe, bis die ${SCHLUESSEL} bei A steht. Sucht dann innen das ${geheim[0]}. Außen daneben steht der erste Buchstabe.`,
      `Aus ${geheim[0]} wird F, aus ${geheim[1]} wird O. Die ersten beiden Wörter heißen FOLGE DEM. Das letzte Wort ist ein großer Vogel.`,
    ],
    geschafft: "Die Tür unter dem Adler geht auf. Dahinter liegt die Bibliothek.",
    fund: { platz: 3, zeichen: "MLWO" },
    aufbau(el, hat) {
      el.innerHTML = `<div class="blatt romsaal">
        ${hat("notiz") ? `<div class="romsaal-notiz"><p>Mein Schlüssel ist so groß wie die Zahl der brennenden Öllampen in diesem Saal.</p><p class="gez">C.</p></div>` : `<div class="romsaal-fehlt" data-name="Zettel"></div>`}
        ${hat("scheibe") ? `<div class="romsaal-scheibe">${scheibe()}
          <div class="romsaal-knoepfe"><button type="button" aria-label="Schlüssel um 1 kleiner">−</button><button type="button" aria-label="Schlüssel um 1 größer">+</button></div></div>` : `<div class="romsaal-fehlt" data-name="Cäsar-Scheibe"></div>`}
      </div>`;
      el.querySelectorAll(".romsaal-fehlt").forEach(x => x.replaceWith(Museum.fehlt(x.dataset.name)));
      if (!hat("scheibe")) return;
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
