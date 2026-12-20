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
    geschichte: "Nur eine Laterne brennt. Die Tür zum Funkraum ist mit einem Code verschlossen. Seht euch in der Halle um!",
    orte: [
      { x: 59.5, y: 48, b: 8.6, h: 26, name: "Tür", tuer: true },
      { x: 39.8, y: 50, b: 8.2, h: 31, name: "Ritterrüstung", nimmt: "haelfte1",
        text: "In der Hand der Rüstung steckt ein Stück Papier. Es ist nur eine Hälfte, jemand hat das Blatt zerrissen." },
      { x: 48.7, y: 45.5, b: 3.6, h: 31, name: "Laterne", text: "Die Laterne gibt warmes Licht. Sonst ist hier nichts." },
      { x: 13.4, y: 50, b: 22, h: 32, name: "Treppe", text: "Oben ist alles dunkel. Ihr bleibt lieber unten." },
      { x: 0, y: 44, b: 5.8, h: 19.5, name: "Gemälde", text: "Ein Bild mit Bäumen. Dahinter ist nichts versteckt." },
      { x: 76.2, y: 52, b: 8.4, h: 11, name: "Gemälde", text: "Ein Bild mit einem See. Hübsch, aber kein Hinweis." },
      { x: 62, y: 17, b: 8, h: 9, name: "Skelett", text: "Das Skelett von einem Mammut. Es grinst, aber es verrät nichts." },
      { x: 75, y: 76, b: 17.6, h: 6, name: "Teppich", nimmt: "haelfte2", text: "Unter dem Teppich schaut eine Ecke Papier hervor. Es ist die andere Hälfte!" },
      { x: 0, y: 87, b: 37, h: 13, name: "Teppich", text: "Unter diesem Teppich ist nur Staub." },
    ],
    dinge: {
      haelfte1: { name: "Linke Hälfte", bild: "blatt", form: "links", wo: "Schaut euch die Ritterrüstung genauer an." },
      haelfte2: { name: "Rechte Hälfte", bild: "blatt", form: "rechts", wo: "Habt ihr schon unter die Teppiche geschaut?" },
      blatt: { name: "Blatt der Freimaurer" },
    },
    kombis: [{ mit: ["haelfte1", "haelfte2"], ergibt: "blatt", text: "Ihr legt die beiden Hälften aneinander. Sie passen genau!",
      wo: "Tippt in der Tasche eine Hälfte an, dann „Benutzen“, dann die andere Hälfte." }],
    auftrag: "Auf der Tür sind seltsame Zeichen. Welches Wort ist es?",
    loesung: WORT,
    zeichen: [...WORT].map(symbol),
    tipps: [
      "Jedes Zeichen zeigt die Linien, die auf dem Blatt um einen Buchstaben herum sind. Achtet auch auf den Punkt.",
      "Das erste Zeichen hat einen Punkt. Der Buchstabe steht also in einer Tafel mit Punkten.",
      "Das erste Zeichen ist ein L, das zweite ein A. Das Wort ist etwas, das leuchtet.",
    ],
    geschafft: "Ihr nehmt die Laterne mit. Jetzt seht ihr den Weg zum Funkraum.",
    fund: { platz: 4, zeichen: "OORE" },
    aufbau(el, hat) {
      if (!hat("blatt")) { el.append(Museum.fehlt("Blatt der Freimaurer")); return; }
      el.innerHTML = `<div class="blatt freimaurer">${gitter(0, false)}${gitter(9, true)}${kreuz(18, false)}${kreuz(22, true)}</div>`;
    },
  });
})();
