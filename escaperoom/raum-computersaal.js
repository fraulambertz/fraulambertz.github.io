/* Raum 3: Binärcode. Fünf Reihen Lämpchen = fünf Zahlen = fünf Buchstaben (A = 1 … Z = 26). */
(() => {
  const { ABC } = Museum;
  const WORT = "ROBOT";
  const WERTE = [16, 8, 4, 2, 1];
  const reihen = [...WORT].map(c => WERTE.map(w => (ABC.indexOf(c) + 1) & w ? 1 : 0));

  function aufbau(el) {
    el.innerHTML = `<div class="saal">
      <div class="saal-computer">
        <div class="saal-schirm">${reihen.map((r, i) => `<button type="button" class="saal-reihe" aria-label="Reihe ${i + 1}: ${r.join(" ")}">
          <span class="saal-nr">${i + 1}.</span>${r.map(b => `<span class="saal-lampe${b ? " an" : ""}">${b}</span>`).join("")}</button>`).join("")}</div>
        <div class="saal-pult">${WERTE.map(w => `<button type="button" role="switch" aria-checked="false" aria-label="Schalter ${w}">
          <span class="saal-wert">${w}</span><span class="saal-hebel"></span></button>`).join("")}</div>
        <p class="saal-summe" aria-live="polite"></p>
      </div>
      <ul class="blatt saal-tabelle" aria-label="Zahlen und Buchstaben">${[...ABC].map((c, i) => `<li><span>${i + 1}</span><b>${c}</b></li>`).join("")}</ul></div>`;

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
    geschichte: "Hier stehen riesige alte Computer. An einem leuchten fünf Reihen mit Lämpchen.",
    auftrag: "Jede Reihe ist eine Zahl in Binärcode. Jede Zahl steht für einen Buchstaben.",
    loesung: WORT,
    zeichen: reihen.map(r => `<span class="saal-mini">${r.join("")}</span>`),
    tipps: [
      "Stellt eine Reihe mit den Schaltern nach. Bei 1 zählt der Wert, bei 0 zählt er nicht.",
      "In der ersten Reihe zählen die 16 und die 2. Rechnet 16 + 2 und sucht die Zahl in der Tabelle.",
      "Die ersten drei Zahlen sind 18, 15 und 2. Die zweite und die vierte Reihe sind gleich. Gesucht ist eine Maschine, die sich bewegt.",
    ],
    geschafft: "Ein kleiner Roboter rollt aus der Ecke und öffnet euch die Tür. Dahinter liegt der Rom-Saal.",
    fund: { platz: 6, zahl: 33 },
    aufbau,
  });
})();
