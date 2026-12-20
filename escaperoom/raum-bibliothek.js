/* Raum 5: Schablone (Drehraster). Die Schablone wird aufgelegt und dreimal um 90° nach rechts gedreht;
   in jeder Lage gibt sie 9 der 36 Buchstaben frei. Die Kerze aus dem Raum macht die Schablone erst sichtbar. */
(() => {
  const WORT = "KERZENLICHT";
  const NACHRICHT = `DASPASSWORTFUERDIETUERIST${WORT}`;          // „Das Passwort für die Tür ist Kerzenlicht“
  const AB = NACHRICHT.indexOf(WORT), LAGE = Math.floor(AB / 9);       // in dieser Lage beginnt das Passwort

  // Löcher der Schablone in der Anfangslage: [Zeile, Spalte], oben links = [0, 0]
  const LOECHER = [[0, 1], [0, 3], [1, 0], [2, 3], [2, 5], [3, 1], [4, 2], [4, 4], [5, 0]];
  const rechts = ([z, s]) => [s, 5 - z];
  const LAGEN = [LOECHER];
  for (let i = 1; i < 4; i++) LAGEN.push(LAGEN[i - 1].map(rechts));
  LAGEN.forEach(l => l.sort((a, b) => a[0] - b[0] || a[1] - b[1]));        // Leserichtung

  const SEITE = Array(36).fill("");
  LAGEN.flat().forEach(([z, s], i) => { SEITE[6 * z + s] = NACHRICHT[i]; });
  console.assert(NACHRICHT.length === 36 && SEITE.every(Boolean) && AB + WORT.length === 36, "Bibliothek: Nachricht hat nicht 36 Buchstaben, Passwort nicht am Ende oder Schablone trifft nicht jedes Feld genau einmal");

  // Schablone: 10 Einheiten pro Feld, ringsum 5 Einheiten Rand mit der Marke für oben
  const loch = ([z, s]) => `M${5.9 + 10 * s} ${5.9 + 10 * z}v8.2h8.2v-8.2z`;
  const SCHABLONE = `<svg viewBox="0 0 70 70" aria-hidden="true">
    <path class="platte" fill-rule="evenodd" d="M2 .4H68Q69.6 .4 69.6 2V68Q69.6 69.6 68 69.6H2Q.4 69.6 .4 68V2Q.4 .4 2 .4Z${LOECHER.map(loch).join("")}"/>
    <path class="marke" d="M23.5 4.5L25.7 1.7L27.9 4.5ZM42.1 4.5L44.3 1.7L46.5 4.5Z"/><text x="35" y="4.5">OBEN</text></svg>`;

  // kleines Bild der Lage: das Dreieck zeigt, wo OBEN gerade ist
  const lagebild = i => `<svg viewBox="0 0 28 28" aria-hidden="true"><g transform="rotate(${90 * i} 14 14)">
    <rect x="4" y="4" width="20" height="20" rx="3"/><path d="M8.5 13L14 6.5L19.5 13Z"/></g></svg>`;
  const LAGENAMEN = ["nicht gedreht", "1-mal gedreht", "2-mal gedreht", "3-mal gedreht"];

  Museum.raum({
    id: "bibliothek",
    name: "Bibliothek",
    geschichte: "Auf dem Lesepult liegt ein offenes Buch, daneben brennt eine Kerze. Die Tür ist verschlossen. In den Ecken der Bibliothek ist es so dunkel, dass man kaum etwas sieht.",
    orte: [
      { x: 63.2, y: 38, b: 8, h: 27, name: "Tür", tuer: true },
      { x: 39.4, y: 44, b: 12.1, h: 26, name: "Lesepult",
        text: "Auf dem Pult liegt ein dickes Buch. Eine Seite ist voller Buchstaben, kreuz und quer. Mit einer Schablone könnte man sie lesen." },
      { x: 51.6, y: 42, b: 3.6, h: 11, name: "Kerze", nimmt: "kerze",
        text: "Die Kerze steckt in einem Halter mit Griff. Ihr nehmt sie mit. Sie ist heute Nacht wichtiger, als ihr denkt." },
      { x: 0, y: 61, b: 7.2, h: 16, name: "Dunkle Ecke", id: "ecke",
        text: "Das unterste Fach in der Ecke ist sehr dunkel. Ganz hinten erkennt ihr nichts. Ohne Licht greift ihr lieber nicht hinein.",
        danach: "Im Kerzenlicht seht ihr: Das Fach ist jetzt leer." },
      { x: 13.6, y: 42, b: 5, h: 7, name: "Flache Bücher", text: "Ein Stapel Bücher über Ritter und Burgen. Dazwischen steckt nichts." },
      { x: 77.8, y: 59, b: 4.6, h: 6.5, name: "Flache Bücher",
        text: "Bücher über Fische, Vulkane und Dinosaurier. Spannend, aber hier steckt nichts dazwischen." },
      { x: 19.5, y: 14, b: 11.5, h: 66, name: "Leiter", text: "Die Leiter wackelt ein bisschen. Oben auf den Regalen liegt nur Staub." },
      { x: 26.4, y: 9, b: 4, h: 10.5, name: "Glasglocke", text: "Unter der Glasglocke liegt ein glitzernder Stein. Die Glocke ist fest verschlossen." },
      { x: 52.8, y: 19.5, b: 4.8, h: 10.5, name: "Globus", text: "Ihr dreht den Globus einmal. Er quietscht leise." },
      { x: 74.3, y: 15.5, b: 5.8, h: 12.5, name: "Fernrohr", text: "Durch das Fernrohr seht ihr viele Sterne. Ein Hinweis ist nicht dabei." },
    ],
    dinge: {
      kerze: { name: "Kerze", wo: "Am Lesepult brennt etwas, das man mitnehmen kann." },
      schablone: { name: "Schablone" },
    },
    kombis: [{ mit: ["kerze"], ort: "ecke", ergibt: "schablone", behalten: ["kerze"],
      text: "Im Licht der Kerze seht ihr eine gelbe Platte mit 9 Löchern. Am Rand steht OBEN. Ihr nehmt die Schablone mit.",
      wo: "Wo ist es zu dunkel zum Suchen? Tippt in der Tasche die Kerze an, dann „Benutzen“, dann die dunkle Ecke." }],
    auftrag: "In der Buchseite steckt eine Nachricht. Wie heißt das Passwort für die Tür?",
    loesung: WORT,
    tipps: [
      "Legt die Schablone auf und lest die Buchstaben in den Löchern Zeile für Zeile, wie in einem Buch. Dreht die Schablone danach nach rechts und lest weiter.",
      `Am Anfang lest ihr ${NACHRICHT.slice(0, 9)}. Schreibt diese 9 Buchstaben in die erste Zeile. Dreht dann 3-mal und schreibt jedes Mal 9 Buchstaben auf. UE bedeutet Ü.`,
      `Dreht die Schablone, bis dort „${LAGE}-mal gedreht“ steht. Jetzt lest ihr zuerst ${NACHRICHT.slice(9 * LAGE, AB)}. Danach beginnt das Passwort. Es geht in der nächsten Lage weiter bis zum Ende.`,
    ],
    geschafft: "Die Tür springt auf. Dahinter liegt das Französische Kabinett.",
    fund: { platz: 5, zeichen: "RGST" },

    aufbau(el, hat) {
      const ruhig = matchMedia("(prefers-reduced-motion:reduce)").matches;
      el.innerHTML = `<div class="bib">
        <div class="bib-seite" role="img"><div class="bib-feld">${SEITE.map(b => `<span>${b}</span>`).join("")}</div>
          <div class="bib-auf" hidden>${SCHABLONE}</div></div>
        <div class="bib-pult">
          <button type="button" class="bib-liegt" aria-label="Schablone auflegen">${SCHABLONE}</button>
          <div class="bib-knoepfe">
            <p class="bib-stand" role="status"></p>
            <button type="button" class="gross bib-dreh"></button>
            <button type="button" class="leise bib-ab">Abnehmen</button>
          </div>
        </div>
        <div class="bib-notizen"></div></div>`;
      const q = s => el.querySelector(s);
      const seite = q(".bib-seite"), auf = q(".bib-auf"), liegt = q(".bib-liegt"), dreh = q(".bib-dreh"), ab = q(".bib-ab"), info = q(".bib-stand");
      let aufgelegt = false, drehung = 0;

      const zeilen = LAGENAMEN.map((name, i) => {
        const z = Museum.el(`<div class="bib-zeile" role="group" aria-label="Notizen, Schablone ${name}"><span class="bib-lage">${lagebild(i)}</span></div>`);
        z.append(Museum.kaestchen([9], { schluessel: `bibliothek-${i + 1}`, name: `Notiz ${name}, Buchstabe` }).el);
        q(".bib-notizen").append(z);
        return z;
      });

      function zeigen() {
        const lage = drehung % 4;
        auf.hidden = !aufgelegt;
        auf.style.transform = `rotate(${90 * drehung}deg)`;
        liegt.hidden = aufgelegt;
        ab.hidden = !aufgelegt;
        dreh.innerHTML = aufgelegt ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 12a7.5 7.5 0 1 1-2.6-5.7M17.5 2v5h-5"/></svg>Nach rechts drehen` : "Auflegen";
        info.textContent = aufgelegt ? LAGENAMEN[lage][0].toUpperCase() + LAGENAMEN[lage].slice(1) : "";
        zeilen.forEach((z, i) => z.classList.toggle("jetzt", aufgelegt && i === lage));
        seite.setAttribute("aria-label", aufgelegt
          ? "In den Löchern: " + LAGEN[lage].map(([z, s]) => `Zeile ${z + 1} ${SEITE[6 * z + s]}`).join(", ")
          : "Buchseite: " + [0, 1, 2, 3, 4, 5].map(z => SEITE.slice(6 * z, 6 * z + 6).join(" ")).join(", "));
      }

      function auflegen() {
        if (aufgelegt) return;
        const von = liegt.getBoundingClientRect();
        aufgelegt = true; drehung = 0;
        liegt.style.transform = "";
        zeigen();
        const nach = auf.getBoundingClientRect();
        if (!ruhig) auf.animate([
          { transform: `translate(${von.x + von.width / 2 - nach.x - nach.width / 2}px,${von.y + von.height / 2 - nach.y - nach.height / 2}px) scale(${von.width / nach.width})` },
          { transform: "none" }], { duration: 450, easing: "ease-out" });
      }

      dreh.addEventListener("click", () => { if (aufgelegt) { drehung++; zeigen(); } else auflegen(); });
      ab.addEventListener("click", () => { aufgelegt = false; drehung = 0; zeigen(); dreh.focus({ preventScroll: true }); });

      // Schablone antippen oder zur Seite ziehen: Loslassen legt sie immer auf
      let griff = null;
      liegt.addEventListener("click", auflegen);
      liegt.addEventListener("pointerdown", ev => { griff = [ev.clientX, ev.clientY]; liegt.setPointerCapture(ev.pointerId); });
      liegt.addEventListener("pointermove", ev => {
        if (griff) liegt.style.transform = `translate(${ev.clientX - griff[0]}px,${ev.clientY - griff[1]}px)`;
      });
      liegt.addEventListener("pointerup", () => { if (griff) { griff = null; auflegen(); } });
      liegt.addEventListener("pointercancel", () => { griff = null; liegt.style.transform = ""; });
      if (!hat("schablone")) q(".bib-pult").replaceChildren(Museum.fehlt("Schablone"));
      zeigen();
    },
  });
})();
