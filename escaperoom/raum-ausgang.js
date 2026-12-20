/* Raum 7: Schlussrätsel mit der Skytale. Die 6 Lederstücke aus den Räumen 1–6 werden nach dem wachsenden Mond
   aneinandergelegt und um einen Stab gewickelt. Die richtige Dicke (Buchstaben pro Runde) verrät ein Zettel. */
(() => {
  const WORT = "MORGEN";
  const NACHRICHT = `DASLOESUNGSWORTIST${WORT}`;
  const DICKE = 3, DICKEN = [2, 3, 4, 5, 6];

  // Skytale: Nachricht zeilenweise auf den Stab schreiben (DICKE Zeilen), abwickeln = spaltenweise lesen
  const breite = NACHRICHT.length / DICKE;
  const STREIFEN = [...NACHRICHT].map((c, i) => NACHRICHT[(i % DICKE) * breite + Math.floor(i / DICKE)]).join("");
  // Streifen der Länge l mit n Buchstaben pro Runde wickeln: Zeile r = Buchstaben r, r+n, r+2n, …
  const wickeln = (s, n) => Array.from({ length: n }, (_, r) => [...s].filter((c, i) => i % n === r));

  const funde = Museum.raeume.filter(r => r.fund).map(r => r.fund).sort((a, b) => a.platz - b.platz);
  console.assert(Number.isInteger(breite) && funde.map(f => f.platz).join() === "1,2,3,4,5,6"
    && funde.map(f => f.zeichen).join("") === STREIFEN && wickeln(STREIFEN, DICKE).map(z => z.join("")).join("") === NACHRICHT,
    `Ausgang: Die Lederstücke ergeben nicht ${STREIFEN}`, funde);

  const STERN = `<svg class="ausgang-stern" viewBox="0 0 24 24" role="img" aria-label="Stern"><path d="M12 1.5l3 6.7 7.3.7-5.5 4.9 1.6 7.2L12 17.3 5.6 21l1.6-7.2L1.7 8.9 9 8.2z"/></svg>`;

  Museum.raum({
    id: "ausgang",
    name: "Ausgang",
    geschichte: "Der Geheimgang endet in einer Halle mit einer großen Tür. Das ist der Ausgang! Eure Lederstücke gehören zu einem langen Streifen. Der Nachtwächter sagt immer: Wer etwas sucht, muss auch mal etwas hochheben.",
    orte: [
      { x: 43, y: 38, b: 14.2, h: 33, name: "Große Tür", tuer: true },
      { x: 73, y: 24.5, b: 5, h: 15.5, name: "Steinplatte", nimmt: "stab",
        text: "Ihr hebt die Steinplatte in der Nische an. Dahinter lehnt ein glatter Holzstab." },
      { x: 83, y: 41.5, b: 9.7, h: 16, name: "Blumentopf", nimmt: "zettel",
        text: "Ihr hebt den Blumentopf hoch. Darunter klemmt ein Zettel vom Nachtwächter. Darauf sind Sterne gemalt." },
      { x: 7, y: 42, b: 10.5, h: 15.5, name: "Blumentopf", text: "Ein Farn im Topf. Unter dem Topf ist nur ein feuchter Fleck." },
      { x: 44.6, y: 9.5, b: 11, h: 20, name: "Rundes Fenster", text: "Der Mond scheint hell durch das runde Fenster." },
      { x: 7.8, y: 10.5, b: 6.4, h: 20, name: "Sternenringe", text: "Ringe aus Messing zeigen, wie die Sterne laufen. Sie sind schwer und rühren sich nicht." },
      { x: 86.3, y: 10.5, b: 6.4, h: 20, name: "Globus", text: "Ein großer Globus. Irgendwo darauf liegt euer Museum." },
      { x: 22.8, y: 28.5, b: 3.8, h: 9.5, name: "Kristall", text: "Ein Kristall glitzert im Fackellicht. Mehr ist in der Nische nicht." },
      { x: 37.3, y: 25, b: 4, h: 19, name: "Banner", text: "Ein Stoffbanner mit Rauten. Dahinter ist nur die Wand." },
      { x: 72, y: 49.5, b: 6.6, h: 16, name: "Regal mit Steinen", text: "Bunte Steine aus aller Welt. Jeder hat ein Schild, aber keins hilft euch weiter." },
    ],
    dinge: {
      stab: { name: "Holzstab", wo: "Schaut in die Nischen hoch oben an der rechten Wand." },
      zettel: { name: "Zettel des Nachtwächters", wo: "Habt ihr schon unter beide Blumentöpfe geschaut?" },
    },
    auftrag: "Legt die Lederstücke aneinander und wickelt den Streifen um den Stab. Welches Wort öffnet die Tür?",
    loesung: WORT,
    tipps: [
      "Legt die Lederstücke nach dem Mond in die Reihe: zuerst die schmale Sichel, zuletzt den Vollmond. Wie dick der Stab ist, verrät der Zettel.",
      `Die schmale Sichel hat ${STREIFEN.slice(0, STREIFEN.length / 6)}. Auf dem Zettel ergeben zwei gleiche Sterne zusammen ${2 * DICKE}. Ein Stern ist also ${DICKE}.`,
      `Stellt den Stab auf ${DICKE} Buchstaben pro Runde. Lest die Zeilen von links nach rechts: ${NACHRICHT.slice(0, breite)} … Das Wort steht ganz am Ende.`,
    ],
    aufbau(el, hat) {
      const karten = Museum.fundstuecke();
      const raum = el.closest(".raetsel");
      raum.classList.add("ausgang");
      el.innerHTML = `<p class="blatt ausgang-reim">Nacht für Nacht wächst der Mond heran,<br>mit der schmalen Sichel fängt er an.</p>
        <div class="ausgang-streifen" role="group" aria-label="Lederstreifen">${karten.map(() => `<button type="button" class="ausgang-ort"></button>`).join("")}</div>
        <div class="ausgang-karten" role="group" aria-label="Eure Lederstücke">${karten.map(() => `<button type="button" class="ausgang-ort"></button>`).join("")}</div>
        <div class="ausgang-rechts"><div class="ausgang-zettel"></div><div class="ausgang-werk"></div></div>`;

      // Zettel mit dem Sternrätsel: Stern + Stern = 2·DICKE
      const zettel = el.querySelector(".ausgang-zettel");
      if (hat("zettel")) zettel.outerHTML = `<div class="blatt ausgang-zettel"><p>${STERN} + ${STERN} = ${2 * DICKE}</p>
        <p>Mein Stab: <span>${STERN} Buchstaben pro Runde</span></p></div>`;
      else zettel.replaceWith(Museum.fehlt("Zettel des Nachtwächters"));

      // Orte: erst die 6 Plätze im Streifen, dann für jedes Stück sein Platz auf dem Tisch
      const reihe = [...el.querySelectorAll(".ausgang-streifen .ausgang-ort")], orte = [...reihe, ...el.querySelectorAll(".ausgang-karten .ausgang-ort")];
      const heim = k => reihe.length + k;
      // liegt[Stück] = Ort; die Ordnung bleibt gespeichert, auch wenn man den Raum verlässt
      const alt = Museum.merken("ausgang-karten");
      const liegt = Array.isArray(alt) && alt.length === karten.length && new Set(alt).size === alt.length && alt.every(o => o >= 0 && o < orte.length)
        ? alt : karten.map((f, k) => heim(k));
      let gewaehlt = -1, dicke = DICKEN.includes(Museum.merken("ausgang-dicke")) ? Museum.merken("ausgang-dicke") : DICKEN[0];

      // Der Stab: Dicke wählen, der Streifen wird darum gewickelt
      const werk = el.querySelector(".ausgang-werk");
      let stab = null;
      if (hat("stab")) {
        werk.innerHTML = `<div class="ausgang-dicke" role="group" aria-label="Dicke des Stabs: Buchstaben pro Runde"><span>Buchstaben pro Runde</span>
          ${DICKEN.map(n => `<button type="button" class="leise" data-n="${n}">${n}</button>`).join("")}</div><div class="ausgang-stab" role="img"></div>`;
        stab = werk.querySelector(".ausgang-stab");
        werk.querySelectorAll("[data-n]").forEach(b => b.addEventListener("click", () => {
          dicke = +b.dataset.n; Museum.merken("ausgang-dicke", dicke); zeigen();
        }));
      } else werk.replaceWith(Museum.fehlt("Holzstab"));

      function zeigen() {
        Museum.merken("ausgang-karten", liegt);
        orte.forEach((o, i) => {
          const k = liegt.indexOf(i), platz = i < reihe.length ? `Platz ${i + 1} im Streifen` : "Tisch";
          o.innerHTML = k < 0 ? "" : Museum.karte(karten[k]);
          o.classList.toggle("gewaehlt", k >= 0 && k === gewaehlt);
          o.classList.toggle("frei", k < 0 && gewaehlt >= 0);
          o.setAttribute("aria-pressed", k >= 0 && k === gewaehlt);
          o.setAttribute("aria-label", k < 0 ? `${platz}, leer` : `${platz}, ${o.firstElementChild.getAttribute("aria-label")}`);
        });
        if (!stab) return;
        werk.querySelectorAll("[data-n]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.n === dicke));
        // Streifen aus den Plätzen; leere Plätze bleiben Lücken
        const s = reihe.map((o, i) => { const k = liegt.indexOf(i); return k < 0 ? "    " : karten[k].zeichen; }).join("");
        const zeilen = wickeln(s, dicke), spalten = zeilen[0].length;
        stab.style.setProperty("--n", dicke); stab.style.setProperty("--s", spalten);
        stab.innerHTML = `<span class="ausgang-holz"></span>` + Array.from({ length: spalten }, (_, c) =>
          `<span class="ausgang-runde">${zeilen.map(z => `<span>${(z[c] || " ").trim()}</span>`).join("")}</span>`).join("");
        stab.setAttribute("aria-label", `Stab mit ${dicke} Buchstaben pro Runde. ` +
          zeilen.map((z, r) => `Zeile ${r + 1}: ${z.map(c => c.trim() || "Lücke").join(" ")}`).join(". "));
      }

      // Stück k an einen Ort legen. Liegt dort schon eins, tauschen die beiden; auf dem Tisch hat jedes seinen festen Platz.
      function legen(k, ort) {
        const dort = liegt.indexOf(ort);
        if (ort >= reihe.length) liegt[k] = heim(k);
        else {
          if (dort >= 0 && dort !== k) liegt[dort] = liegt[k] < reihe.length ? liegt[k] : heim(dort);
          liegt[k] = ort;
        }
        gewaehlt = -1;
        zeigen();
      }

      function tippen(ort) {
        const dort = liegt.indexOf(ort);
        if (gewaehlt < 0) gewaehlt = dort;
        else if (dort === gewaehlt) return legen(gewaehlt, heim(gewaehlt)); // noch einmal antippen: zurück auf den Tisch
        else if (ort >= reihe.length && dort >= 0) gewaehlt = dort;         // doch ein anderes Stück vom Tisch
        else return legen(gewaehlt, ort);
        zeigen();
      }

      let zug = null, gezogen = false;
      orte.forEach((o, ort) => {
        o.addEventListener("click", ev => { ev.preventDefault(); if (!gezogen) tippen(ort); });
        o.addEventListener("pointerdown", ev => {
          const k = liegt.indexOf(ort);
          gezogen = false;
          zug = k < 0 || ev.button ? null : { k, x: ev.clientX, y: ev.clientY };
          if (zug) o.setPointerCapture(ev.pointerId);
        });
        o.addEventListener("pointermove", ev => {
          if (!zug) return;
          const dx = ev.clientX - zug.x, dy = ev.clientY - zug.y;
          if (!gezogen && Math.hypot(dx, dy) < 9) return;
          gezogen = true;
          o.classList.add("zieht");
          o.firstElementChild.style.transform = `translate(${dx}px,${dy}px)`;
        });
        const ende = ev => {
          if (!zug) return;
          const { k } = zug;
          zug = null;
          o.classList.remove("zieht");
          if (!gezogen) return;
          setTimeout(() => { gezogen = false; });                           // der Klick nach dem Ziehen zählt nicht
          const unten = document.elementsFromPoint(ev.clientX, ev.clientY);
          const ziel = ev.type === "pointerup" ? orte.findIndex(x => unten.includes(x)) : -1;
          if (ziel >= 0) legen(k, ziel);
          else if (ev.type === "pointerup" && unten.includes(el.querySelector(".ausgang-karten"))) legen(k, heim(k));
          else zeigen();
        };
        o.addEventListener("pointerup", ende);
        o.addEventListener("pointercancel", ende);
      });
      zeigen();
    },
  });
})();
