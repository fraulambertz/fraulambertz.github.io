/* Raum 3: Binärcode. Jede Lämpchenreihe ist eine Zahl, jede Zahl ein Buchstabe (A = 1 … Z = 26). */
(() => {
  const { ABC } = Museum;
  const WORT = "ROBOTER";
  const ANZAHL = ["null", "eine", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn"][WORT.length];
  const WERTE = [16, 8, 4, 2, 1];
  const reihen = [...WORT].map(c => WERTE.map(w => (ABC.indexOf(c) + 1) & w ? 1 : 0));

  function aufbau(el, hat) {
    el.innerHTML = `<div class="saal">
      <div class="saal-computer">
        <div class="saal-schirm">${reihen.map((r, i) => `<button type="button" class="saal-reihe" aria-label="Reihe ${i + 1}: ${r.join(" ")}">
          <span class="saal-nr">${i + 1}.</span>${r.map(b => `<span class="saal-lampe${b ? " an" : ""}">${b}</span>`).join("")}</button>`).join("")}</div>
        <div class="saal-pult">${WERTE.map(w => `<button type="button" role="switch" aria-checked="false" aria-label="Schalter ${w}">
          <span class="saal-wert">${w}</span><span class="saal-hebel"></span></button>`).join("")}</div>
        <p class="saal-summe" aria-live="polite"></p>
      </div>
      ${hat("handbuch") ? `<ul class="blatt saal-tabelle" aria-label="Handbuch: Zahlen und Buchstaben">${[...ABC].map((c, i) =>
        `<li><span>${i + 1}</span><b>${c}</b></li>`).join("")}</ul>` : ""}</div>`;
    if (!hat("handbuch")) el.firstElementChild.append(Museum.fehlt("Handbuch"));

    const zeilen = [...el.querySelectorAll(".saal-reihe")], schalter = [...el.querySelectorAll(".saal-pult button")];
    const summe = el.querySelector(".saal-summe");

    // Angetippte Reihe umranden, damit man beim Nachstellen nicht verrutscht
    const waehlen = i => zeilen.forEach((z, k) => z.setAttribute("aria-pressed", k === i));
    zeilen.forEach((z, i) => z.addEventListener("click", () => waehlen(i)));
    waehlen(0);

    // Zeigt nur, welche Werte zählen; ausrechnen müssen die Kinder selbst
    function rechnung() {
      const an = WERTE.filter((w, i) => schalter[i].getAttribute("aria-checked") === "true");
      summe.textContent = an.length ? an.join(" + ") + " = ?" : "";
    }
    schalter.forEach(s => s.addEventListener("click", () => {
      s.setAttribute("aria-checked", s.getAttribute("aria-checked") !== "true");
      rechnung();
    }));
  }

  Museum.raum({
    id: "computersaal",
    name: "Computersaal",
    geschichte: `Hier stehen riesige alte Computer. An einem leuchten ${ANZAHL} Reihen mit Lämpchen.`,
    orte: [
      { x: 44.6, y: 35, b: 10.8, h: 36, name: "Tür", tuer: true },
      { x: 23.4, y: 29, b: 8.2, h: 44, name: "Computer mit Lämpchen",
        text: `Hier leuchten ${ANZAHL} Reihen mit Lämpchen. Darunter sind fünf Schalter. Ohne Handbuch ist das schwer zu verstehen. Der kleine Computer links gehört auch dazu.` },
      { x: 6.8, y: 48, b: 8.6, h: 25, name: "Kleiner Computer", nimmt: "handbuch",
        text: "Unter dem kleinen Computer ist ein Fach. Darin liegt ein dickes Handbuch mit einer Tabelle." },
      { x: 84.7, y: 48, b: 8.6, h: 25, name: "Kleiner Computer", text: "Der Bildschirm bleibt dunkel. Das Fach darunter ist leer." },
      { x: 15.6, y: 29, b: 7.6, h: 44, name: "Bandspulen",
        text: "Auf solchen Spulen haben Computer früher ihre Daten gespeichert. Jetzt stehen sie still." },
      { x: 60.6, y: 45, b: 7.9, h: 16, name: "Bildschirm", text: "Auf dem Bildschirm steht nichts. Die Tasten klemmen." },
      { x: 73.3, y: 38, b: 6, h: 12, name: "Kabel", text: "Viele dicke Kabel. Lieber nicht daran ziehen!" },
      { x: 27.5, y: 5, b: 4.8, h: 12, name: "Lampe", text: "Die Lampe hängt hoch oben. Sie gibt warmes Licht." },
      { x: 5.2, y: 5, b: 6.4, h: 22, name: "Fenster", text: "Hinter dem Fenster funkeln die Sterne." },
    ],
    dinge: { handbuch: { name: "Handbuch", wo: "Zum Computer mit den Lämpchen gehört auch der kleine Computer links. Schaut ihn euch an." } },
    auftrag: "Jede Reihe ist eine Zahl in Binärcode. Jede Zahl steht für einen Buchstaben.",
    loesung: WORT,
    zeichen: reihen.map(r => `<span class="saal-mini">${r.join("")}</span>`),
    tipps: [
      "Stellt eine Reihe mit den Schaltern nach. Bei 1 zählt der Wert, bei 0 zählt er nicht.",
      "In der ersten Reihe zählen die 16 und die 2. Rechnet 16 + 2 und sucht die Zahl im Handbuch.",
      "Die ersten drei Zahlen sind 18, 15 und 2. Die erste und die letzte Reihe sind gleich. Gesucht ist eine Maschine, die von allein arbeitet.",
    ],
    geschafft: "Ein kleiner Roboter rollt aus der Ecke und öffnet euch die Tür. Dahinter liegt der Rom-Saal.",
    fund: { platz: 6, zeichen: "EUIN" },
    aufbau,
  });
})();
