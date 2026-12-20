/* Raum 7: Schlussrätsel. Die 6 Mondkarten nach dem wachsenden Mond ordnen und die Zahlen mit dem Polybius-Quadrat lesen. */
(() => {
  const WORT = "MORGEN";
  const QUADRAT = Museum.ABC.replace("J", "");                              // I und J teilen sich ein Feld
  const zahl = c => { const i = QUADRAT.indexOf(c === "J" ? "I" : c); return 10 * (Math.floor(i / 5) + 1) + i % 5 + 1; };
  const BEISPIEL = "H";

  // Die Zahlen stehen in den anderen Räumen; nach dem Mond geordnet müssen sie das Schlusswort ergeben
  const funde = Museum.raeume.filter(r => r.fund).map(r => r.fund).sort((a, b) => a.platz - b.platz);
  console.assert(funde.map(f => f.platz).join() === "1,2,3,4,5,6" && funde.map(f => f.zahl).join() === [...WORT].map(zahl).join(),
    `Ausgang: Die Mondkarten ergeben nicht ${WORT}`, funde);

  const tafel = `<table class="blatt ausgang-quadrat"><caption><b>${zahl(BEISPIEL)}</b> = Zeile ${Math.floor(zahl(BEISPIEL) / 10)}, Spalte ${zahl(BEISPIEL) % 10} = <b>${BEISPIEL}</b></caption>
    <tr><td></td>${[1, 2, 3, 4, 5].map(s => `<th scope="col">${s}</th>`).join("")}</tr>
    ${[0, 1, 2, 3, 4].map(z => `<tr><th scope="row">${z + 1}</th>${[...QUADRAT.slice(5 * z, 5 * z + 5)].map(c => `<td>${c === "I" ? "I/J" : c}</td>`).join("")}</tr>`).join("")}</table>`;

  Museum.raum({
    id: "ausgang",
    name: "Ausgang",
    geschichte: "Der Geheimgang endet an der großen Museumstür. Nur noch ein Wort fehlt, dann seid ihr draußen. Jetzt braucht ihr eure 6 Mondkarten.",
    auftrag: "Welches Wort öffnet die Tür?",
    loesung: WORT,
    zeichen: Array(6).fill(`<button type="button" class="ausgang-ort"></button>`),
    tipps: [
      "Legt die Mondkarten in die 6 Plätze über den Kästchen: zuerst die schmale Sichel, zuletzt den Vollmond.",
      `Jede Zahl ist ein Buchstabe im Quadrat. Die erste Ziffer ist die Zeile, die zweite Ziffer ist die Spalte. Die schmale Sichel hat die ${zahl(WORT[0])}: Zeile ${Math.floor(zahl(WORT[0]) / 10)}, Spalte ${zahl(WORT[0]) % 10}.`,
      `Die Zahlen heißen der Reihe nach ${[...WORT].map(zahl).join(", ")}. Das Wort beginnt mit ${WORT.slice(0, 2)}. Es ist der Teil vom Tag, der nach der Nacht kommt.`,
    ],
    aufbau(el) {
      const karten = Museum.fundstuecke();
      const raum = el.closest(".raetsel");
      raum.classList.add("ausgang");
      el.innerHTML = `<p class="blatt ausgang-reim">Nacht für Nacht wächst der Mond heran,<br>mit der schmalen Sichel fängt er an.</p>
        ${tafel}<div class="ausgang-karten" role="group" aria-label="Eure Mondkarten">${karten.map(() => `<button type="button" class="ausgang-ort"></button>`).join("")}</div>`;

      // Orte: erst die Plätze an der Tür, dann für jede Karte ihr Platz auf dem Tisch
      const tuer = [...raum.querySelectorAll(".antwort .ausgang-ort")], orte = [...tuer, ...el.querySelectorAll(".ausgang-ort")];
      const heim = k => tuer.length + k;
      const liegt = karten.map((f, k) => heim(k));                          // liegt[Karte] = Ort
      let gewaehlt = -1;

      function zeigen() {
        orte.forEach((o, i) => {
          const k = liegt.indexOf(i), platz = i < tuer.length ? `Platz ${i + 1} an der Tür` : "Tisch";
          o.innerHTML = k < 0 ? "" : Museum.karte(karten[k]);
          o.classList.toggle("gewaehlt", k >= 0 && k === gewaehlt);
          o.classList.toggle("frei", k < 0 && gewaehlt >= 0);
          o.setAttribute("aria-pressed", k >= 0 && k === gewaehlt);
          o.setAttribute("aria-label", k < 0 ? `${platz}, leer` : `${platz}, ${o.firstElementChild.getAttribute("aria-label")}`);
        });
      }

      // Karte k an einen Ort legen. Liegt dort schon eine, tauschen die beiden; auf dem Tisch hat jede ihren festen Platz.
      function legen(k, ort) {
        const dort = liegt.indexOf(ort);
        if (ort >= tuer.length) liegt[k] = heim(k);
        else {
          if (dort >= 0 && dort !== k) liegt[dort] = liegt[k] < tuer.length ? liegt[k] : heim(dort);
          liegt[k] = ort;
        }
        gewaehlt = -1;
        zeigen();
      }

      function tippen(ort) {
        const dort = liegt.indexOf(ort);
        if (gewaehlt < 0) gewaehlt = dort;
        else if (dort === gewaehlt) return legen(gewaehlt, heim(gewaehlt)); // noch einmal antippen: zurück auf den Tisch
        else if (ort >= tuer.length && dort >= 0) gewaehlt = dort;          // doch eine andere Karte vom Tisch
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
          const ziel = ev.type === "pointerup" ? orte.findIndex(x => unten.includes(x) || (x !== o && unten.includes(x.closest(".stelle")))) : -1;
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
