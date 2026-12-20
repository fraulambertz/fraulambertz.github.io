/* Raum 1: Freimaurer-Code (Aufwärmrätsel). Jeder Buchstabe wird durch die Linien um sein Feld ersetzt. */
(() => {
  const { ABC } = Museum;
  const WORT = "LATERNE";

  // Linien um ein Feld, Koordinaten 0–40. Gitter: A–I, mit Punkt J–R. Kreuz: S–V, mit Punkt W–Z.
  function symbol(c) {
    const i = ABC.indexOf(c), punkt = (i >= 9 && i < 18) || i >= 22;
    let linien, p = [20, 20];
    if (i < 18) {
      const z = Math.floor((i % 9) / 3), s = i % 3;
      linien = [[z > 0, "M6 6H34"], [z < 2, "M6 34H34"], [s > 0, "M6 6V34"], [s < 2, "M34 6V34"]].filter(l => l[0]).map(l => l[1]).join("");
    } else {
      const k = (i - 18) % 4;              // oben, links, rechts, unten
      linien = ["M6 8L20 32L34 8", "M8 6L32 20L8 34", "M32 6L8 20L32 34", "M6 32L20 8L34 32"][k];
      p = [[20, 14], [14, 20], [26, 20], [20, 26]][k];
    }
    return `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="${linien}" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="square"/>${
      punkt ? `<circle cx="${p[0]}" cy="${p[1]}" r="3.6" fill="currentColor"/>` : ""}</svg>`;
  }

  // Die vier Tafeln, aus denen man die Zeichen abliest
  function gitter(ab, punkt) {
    let t = `<path d="M50 5V145M100 5V145M5 50H145M5 100H145"/>`;
    for (let i = 0; i < 9; i++) {
      const x = 25 + 50 * (i % 3), y = 25 + 50 * Math.floor(i / 3);
      t += `<text x="${x}" y="${punkt ? y - 5 : y}">${ABC[ab + i]}</text>` + (punkt ? `<circle cx="${x}" cy="${y + 15}" r="3.6"/>` : "");
    }
    return `<svg viewBox="0 0 150 150">${t}</svg>`;
  }
  function kreuz(ab, punkt) {
    const orte = [[75, 28], [28, 75], [122, 75], [75, 122]], punkte = [[75, 52], [52, 75], [98, 75], [75, 98]];
    const t = orte.map(([x, y], i) => `<text x="${x}" y="${y}">${ABC[ab + i]}</text>` + (punkt ? `<circle cx="${punkte[i][0]}" cy="${punkte[i][1]}" r="3.6"/>` : "")).join("");
    return `<svg viewBox="0 0 150 150"><path d="M10 10L140 140M140 10L10 140"/>${t}</svg>`;
  }

  Museum.raum({
    id: "halle",
    name: "Eingangshalle",
    geschichte: "Nur eine Laterne brennt. Neben der Tür zum Funkraum hängt ein Schild mit seltsamen Zeichen. Auf dem Boden liegt ein altes Blatt der Freimaurer.",
    auftrag: "Was steht auf dem Schild?",
    loesung: WORT,
    zeichen: [...WORT].map(symbol),
    tipps: [
      "Jedes Zeichen zeigt die Linien, die auf dem Blatt um einen Buchstaben herum sind. Achtet auch auf den Punkt.",
      "Das erste Zeichen hat einen Punkt. Der Buchstabe steht also in einer Tafel mit Punkten.",
      "Das erste Zeichen ist ein L, das zweite ein A. Das Wort ist etwas, das leuchtet.",
    ],
    geschafft: "Ihr nehmt die Laterne mit. Jetzt seht ihr den Weg zum Funkraum.",
    fund: { platz: 4, zahl: 22 },
    aufbau(el) {
      el.innerHTML = `<div class="blatt freimaurer">${gitter(0, false)}${gitter(9, true)}${kreuz(18, false)}${kreuz(22, true)}</div>`;
    },
  });
})();
