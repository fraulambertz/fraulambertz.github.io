/* Raum 6: Vigenère. Werkzeug ist das Quadrat aus ../vigenere/ (oben Klartext, links Schlüssel, Treffpunkt = Geheimbuchstabe).
   Unter dem Quadrat stehen Geheimtext, Schlüsselwort (tragen die Kinder ein) und die Antwortkästchen Buchstabe unter Buchstabe. */
(() => {
  const { ABC } = Museum;
  const LOESUNG = "SPIEGEL", WORT = "KERZE";        // WORT = Fund aus der Bibliothek
  const N = 26;
  const mod = n => ((n % N) + N) % N;
  const schluessel = [...LOESUNG].map((c, i) => WORT[i % WORT.length]);
  const geheim = [...LOESUNG].map((c, i) => ABC[mod(ABC.indexOf(c) + ABC.indexOf(schluessel[i]))]);

  Museum.raum({
    id: "kabinett",
    name: "Französisches Kabinett",
    geschichte: "In diesem Zimmer wurden früher geheime Briefe geschrieben. Auf einem Sessel liegt noch ein Zettel. Er ist mit dem Vigenère-Quadrat verschlüsselt.",
    auftrag: "Was steht auf dem Zettel? Ihr braucht das Schlüsselwort aus der Bibliothek.",
    loesung: LOESUNG,
    tipps: [
      "Schreibt das Schlüsselwort unter den Geheimtext. Wenn es zu Ende ist, fangt ihr wieder von vorne an. Habt ihr es vergessen? Tippt ganz oben auf den letzten Haken.",
      `Das Schlüsselwort heißt ${WORT}. In die gelben Kästchen gehört ${schluessel.join("")}. Sucht links das gelbe ${schluessel[0]}. Geht in dieser Zeile nach rechts bis zum ${geheim[0]}. Ganz oben in der Spalte steht der erste Buchstabe.`,
      `Die ersten drei Buchstaben sind ${[...LOESUNG].slice(0, 3).join(", ")}. Das Ding hängt an der Wand, und ihr könnt euch selbst darin sehen.`,
    ],
    geschafft: "Ihr schiebt den Spiegel zur Seite. Dahinter ist ein Geheimgang! Er führt zum Ausgang.",
    fund: { platz: 2, zahl: 34 },
    aufbau(el) {
      const knoepfe = (wer, name) => `<div class="schritte"><button type="button" data-schritt="${wer}-1" aria-label="${name}: Buchstabe zurück">−</button><button type="button" data-schritt="${wer}1" aria-label="${name}: Buchstabe vor">+</button></div>`;
      el.innerHTML = `<div class="blatt kabinett">
          <div class="quadrat" aria-hidden="true"></div>
          <div class="karten">
            <div class="kk klar"><b>Klartext</b><span class="riesig" aria-live="polite"></span>${knoepfe("k", "Klartext")}</div>
            <div class="kk wort"><b>Schlüssel</b><span class="riesig" aria-live="polite"></span>${knoepfe("w", "Schlüssel")}</div>
            <div class="kk geheim"><b>Geheimtext</b><span class="riesig" aria-live="polite"></span></div>
          </div>
        </div>
        <div class="kabinett-zeilen"><p>Geheimtext</p>
          <div class="kaestchen"><span class="wort">${geheim.map(c => `<span class="kabinett-geheim">${c}</span>`).join("")}</span></div>
          <p>Schlüsselwort</p><div class="kabinett-wort"></div><p>Klartext</p></div>`;
      el.querySelector(".kabinett-wort").append(Museum.kaestchen([LOESUNG.length], { schluessel: "kabinett-wort", name: "Schlüsselwort, Buchstabe" }).el);

      // Quadrat: felder[Zeile][Spalte], Zeile/Spalte 0 sind die Ränder
      const quadrat = el.querySelector(".quadrat"), felder = [];
      for (let z = 0; z <= N; z++) {
        felder.push([]);
        for (let s = 0; s <= N; s++) {
          const e = document.createElement("span");
          e.textContent = z && s ? ABC[mod(z + s - 2)] : z ? ABC[z - 1] : s ? ABC[s - 1] : "";
          e.grund = z && s ? "" : z ? "links" : s ? "oben" : "";
          quadrat.append(e); felder[z].push(e);
        }
      }
      const [gK, gW, gG] = el.querySelectorAll(".riesig");
      const wahl = { k: 8, w: 3 };                  // Start wie im Werkzeug ../vigenere/ und auf dem Arbeitsblatt (I, D)
      function malen() {
        const Z = wahl.w + 1, S = wahl.k + 1;
        for (let z = 0; z <= N; z++) for (let s = 0; s <= N; s++) {
          const e = felder[z][s];
          let x = "";
          if (z === Z && s === S) x = "treffer";
          else if ((!z && s === S) || (!s && z === Z)) x = "an";
          else if (z && s && ((s === S && z < Z) || (z === Z && s < S))) x = "weg";
          e.className = `${e.grund} ${x}`.trim();
        }
        gK.textContent = ABC[wahl.k]; gW.textContent = ABC[wahl.w]; gG.textContent = ABC[mod(wahl.k + wahl.w)];
      }

      // Antippen oder ziehen: oben = nur Klartext, links = nur Schlüssel, im Feld = beides
      let zug = null;
      function nimm(ev) {
        const b = quadrat.getBoundingClientRect();
        const bei = (p, ab, gr) => Math.min(N, Math.max(0, Math.floor((p - ab) / gr * (N + 1))));
        const s = bei(ev.clientX, b.left, b.width), z = bei(ev.clientY, b.top, b.height);
        if (!zug) zug = z && s ? "kw" : s ? "k" : z ? "w" : "-";
        if (zug.includes("k") && s) wahl.k = s - 1;
        if (zug.includes("w") && z) wahl.w = z - 1;
        malen();
      }
      quadrat.addEventListener("pointerdown", ev => { zug = null; quadrat.setPointerCapture(ev.pointerId); nimm(ev); });
      quadrat.addEventListener("pointermove", ev => { if (zug) nimm(ev); });
      for (const t of ["pointerup", "pointercancel"]) quadrat.addEventListener(t, () => { zug = null; });
      el.querySelectorAll("[data-schritt]").forEach(b => b.addEventListener("click", () => {
        const wer = b.dataset.schritt[0];
        wahl[wer] = mod(wahl[wer] + Number(b.dataset.schritt.slice(1)));
        malen();
      }));
      malen();
    },
  });
})();
