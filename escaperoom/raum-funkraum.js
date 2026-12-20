/* Raum 2: Morsecode. Die Lampe am Funkgerät blinkt das Wort, die Kinder notieren Punkte und Striche. */
(() => {
  const { ABC } = Museum;
  const WORT = "SIGNAL";
  const MORSE = ".- -... -.-. -.. . ..-. --. .... .. .--- -.- .-.. -- -. --- .--. --.- .-. ... - ..- ...- .-- -..- -.-- --..".split(" ");
  const codes = [...WORT].map(c => MORSE[ABC.indexOf(c)]);

  // Zeiten in ms. Punkt + Pause = 700 ms, also höchstens 1,5 Blitze pro Sekunde
  const PUNKT = 350, STRICH = 3 * PUNKT, LUECKE = PUNKT, VORLAUF = 700, NACHLAUF = 1600;

  // Punkte und Striche als Zeichnung; breit = Mindestbreite, damit kurze und lange Notizen gleich groß aussehen
  function bild(code, breit = 0) {
    let x = 0, t = "";
    for (const z of code) {
      const b = z === "." ? 1.4 : 3.4;
      t += `<rect x="${x.toFixed(1)}" width="${b}" height="1.4" rx="${z === "." ? .7 : .15}"/>`;
      x += b + .9;
    }
    const w = Math.max(x - .9, breit);
    return `<svg viewBox="${((x - .9 - w) / 2).toFixed(2)} 0 ${w.toFixed(1)} 1.4" style="--b:${w.toFixed(1)}" aria-hidden="true">${t}</svg>`;
  }
  const vorlesen = code => [...code].map(z => z === "." ? "Punkt" : "Strich").join(", ");

  const notizenLaden = () => Museum.merken("funkraum-notizen") || codes.map(() => "");
  const notizenSichern = notizen => Museum.merken("funkraum-notizen", notizen);

  const strahlen = Array.from({ length: 12 }, (_, i) => `<path d="M0 -55V${i % 2 ? -64 : -70}" transform="rotate(${i * 30})"/>`).join("");
  const schlitze = [0, 1, 2, 3, 4].map(i => `<path d="M${30 + (i % 4 ? 0 : 10)} ${50 + i * 17}H${102 - (i % 4 ? 0 : 10)}"/>`).join("");
  const GERAET = `<svg class="funk-bild" viewBox="0 0 400 160" aria-hidden="true">
    <circle class="funk-dunkel" cx="66" cy="84" r="52"/><g class="funk-schlitze">${schlitze}</g>
    <g transform="translate(200 80)"><g class="funk-strahlen">${strahlen}</g>
      <circle class="funk-ring" r="46"/><circle class="funk-glas" r="36"/><path class="funk-glanz" d="M-22 -8A24 24 0 0 1 -6 -23"/></g>
    <rect class="funk-dunkel" x="288" y="32" width="92" height="62" rx="9"/><text class="funk-anzeige" x="334" y="65"></text>
    <g class="funk-regler"><circle cx="308" cy="124" r="13"/><path d="M308 124L315 115"/><circle cx="360" cy="124" r="13"/><path d="M360 124V113"/></g></svg>`;
  const DREIECK = `<svg class="funk-play" viewBox="0 0 10 12" aria-hidden="true"><path d="M1 1L9 6L1 11Z"/></svg>`;
  const STOPP = `<svg class="funk-play" viewBox="0 0 10 12" aria-hidden="true"><path d="M0 1H10V11H0Z"/></svg>`;
  const lautsprecher = an => `<svg class="funk-ton" viewBox="0 0 24 24" aria-hidden="true"><path class="voll" d="M3 9H7L13 4V20L7 15H3Z"/><path d="${
    an ? "M16 9Q18.5 12 16 15M18.5 6.5Q23 12 18.5 17.5" : "M16.5 9.5L21.5 14.5M21.5 9.5L16.5 14.5"}"/></svg>`;

  function aufbau(el, hat) {
    const notizen = notizenLaden();
    let wahl = 0, uhr = 0, laeuft = false, audio = null, lautstaerke = null, ton = false;

    el.innerHTML = `<div class="funk">
      <div class="funk-geraet">${GERAET}
        <p class="funk-strom" hidden>Das Funkgerät hat keinen Strom.</p>
        <div class="funk-knoepfe"><button type="button" class="gross funk-start"></button><button type="button" class="leise funk-tonknopf"></button></div>
        <div class="funk-zettel" role="group" aria-label="Notizen">${codes.map(() => `<button type="button"></button>`).join("")}</div>
        <div class="funk-tasten"><button type="button">${bild(".")}Punkt</button><button type="button">${bild("-")}Strich</button><button type="button">Löschen</button></div>
      </div>
      ${hat("morsetabelle") ? `<ul class="blatt funk-tabelle" aria-label="Morsetabelle">${[...ABC].map((c, i) =>
        `<li><b>${c}</b><span role="img" aria-label="${vorlesen(MORSE[i])}">${bild(MORSE[i])}</span></li>`).join("")}</ul>` : ""}</div>`;
    if (!hat("morsetabelle")) el.firstElementChild.append(Museum.fehlt("Morsetabelle"));

    const geraet = el.querySelector(".funk-geraet"), anzeige = el.querySelector(".funk-anzeige");
    const start = el.querySelector(".funk-start"), tonKnopf = el.querySelector(".funk-tonknopf");
    const zettel = [...el.querySelectorAll(".funk-zettel button")];
    const [punkt, strich, weg] = el.querySelectorAll(".funk-tasten button");
    // Die eigenen Notizen stehen auch über den Lösungskästchen (siehe zeichen)
    const kopien = [...el.closest(".raetsel").querySelectorAll(".funk-merk")];

    function malen(i) {
      const b = zettel[i], n = notizen[i], svg = n ? bild(n, 10.5) : "";
      b.innerHTML = `<span class="funk-nr">${DREIECK}${i + 1}</span><span class="funk-notiz">${svg}</span>`;
      b.setAttribute("aria-label", `Buchstabe ${i + 1} abspielen${n ? ". Notiz: " + vorlesen(n) : ""}`);
      if (kopien[i]) kopien[i].innerHTML = svg;
    }
    function waehlen(i) {
      wahl = i;
      zettel.forEach((b, k) => k === i ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"));
    }

    // ---- Lampe und Ton
    function lampe(an) {
      geraet.classList.toggle("leuchtet", an);
      if (audio) lautstaerke.gain.setTargetAtTime(an && ton ? .12 : 0, audio.currentTime, .006);
    }
    function stopp() {
      clearTimeout(uhr); lampe(false); laeuft = false; anzeige.textContent = "";
      start.innerHTML = DREIECK + "Wort abspielen";
    }
    function abspielen(nummern) {
      stopp(); laeuft = true;
      start.innerHTML = STOPP + "Stopp";
      const schritte = [];
      for (const i of nummern) {
        schritte.push([() => { waehlen(i); anzeige.textContent = i + 1; }, VORLAUF]);
        for (const z of codes[i]) schritte.push([() => lampe(true), z === "." ? PUNKT : STRICH], [() => lampe(false), LUECKE]);
        schritte.push([() => {}, i === nummern[nummern.length - 1] ? 0 : NACHLAUF]);
      }
      const weiter = () => {
        if (!schritte.length) { stopp(); return; }
        const [tun, dauer] = schritte.shift();
        tun(); uhr = setTimeout(weiter, dauer);
      };
      weiter();
    }

    start.addEventListener("click", () => laeuft ? stopp() : abspielen(codes.map((_, i) => i)));
    zettel.forEach((b, i) => b.addEventListener("click", () => abspielen([i])));

    const tonZeigen = () => { tonKnopf.innerHTML = lautsprecher(ton) + (ton ? "Ton an" : "Ton aus"); };
    tonKnopf.addEventListener("click", () => {
      ton = !ton;
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (ton && !audio && Audio) {
        audio = new Audio(); lautstaerke = audio.createGain(); lautstaerke.gain.value = 0;
        const o = audio.createOscillator(); o.frequency.value = 620;
        o.connect(lautstaerke).connect(audio.destination); o.start();
      }
      if (audio) { audio.resume(); lampe(geraet.classList.contains("leuchtet")); }
      tonZeigen();
    });

    // ---- Notieren
    const notieren = n => { notizen[wahl] = n.slice(0, 5); notizenSichern(notizen); malen(wahl); };
    punkt.addEventListener("click", () => notieren(notizen[wahl] + "."));
    strich.addEventListener("click", () => notieren(notizen[wahl] + "-"));
    weg.addEventListener("click", () => notieren(notizen[wahl].slice(0, -1)));

    codes.forEach((_, i) => malen(i));
    waehlen(0); stopp(); tonZeigen();
    // Ohne Batterie bleibt die Lampe dunkel und alle Knöpfe am Gerät sind gesperrt
    if (!hat("kombi:funkgeraet")) {
      geraet.classList.add("ohne-strom");
      el.querySelector(".funk-strom").hidden = false;
      geraet.querySelectorAll("button").forEach(b => { b.disabled = true; });
    }
    return () => { clearTimeout(uhr); if (audio) audio.close(); };
  }

  Museum.raum({
    id: "funkraum",
    name: "Funkraum",
    geschichte: "Im Funkraum brennt nur eine Schreibtischlampe. Auf dem Tisch steht ein altes Funkgerät mit einer Signallampe. Sucht nach Hinweisen!",
    orte: [
      { x: 80.5, y: 11, b: 12, h: 56, name: "Tür", tuer: true },
      { id: "funkgeraet", x: 27.7, y: 32.4, b: 23.3, h: 22, name: "Funkgerät",
        text: "Das Funkgerät bleibt dunkel. Es hat keinen Strom. Hinten ist ein leeres Fach für eine Batterie.",
        danach: "Das Funkgerät summt leise. Es kann mit der Signallampe ein Wort blinken. Das Wort öffnet die Tür." },
      { x: 63.5, y: 41, b: 5, h: 10.5, name: "Signallampe", text: "Die Signallampe hängt an einem Kabel vom Funkgerät." },
      { x: 52, y: 43, b: 9, h: 11.5, name: "Kopfhörer",
        text: "Mit den Kopfhörern hört man das Funkgerät piepen. An der Tür könnt ihr den Ton einschalten." },
      { x: 54.3, y: 30.5, b: 10, h: 12, name: "Schreibtischlampe", text: "Die Lampe brennt noch. Ihr Licht fällt auf das Regal darüber." },
      { x: 52.8, y: 9, b: 16, h: 21.5, name: "Regal mit Globus", nimmt: "morsetabelle",
        text: "Zwischen den Büchern steckt ein dünnes Heft. Darin stehen Buchstaben mit Punkten und Strichen." },
      { x: 0, y: 6, b: 19.5, h: 31, name: "Regal mit Zahnrädern", nimmt: "batterie",
        text: "Hier liegt Bastelzeug: Zahnräder und Gläser mit Schrauben. In einem Glas steckt eine dicke Batterie." },
      { x: 22.5, y: 3, b: 28.5, h: 28, name: "Fenster", text: "Draußen scheint der Mond. Bis zum Morgen ist noch viel Zeit." },
      { x: 22, y: 60, b: 52, h: 30, name: "Tisch", text: "Ihr schaut unter den Tisch. Da liegt nur ein bisschen Staub." },
    ],
    dinge: {
      batterie: { name: "Batterie", wo: "Das Funkgerät braucht Strom. Im Regal mit den Zahnrädern liegt Bastelzeug." },
      morsetabelle: { name: "Morsetabelle", wo: "Die Schreibtischlampe leuchtet auf ein Regal. Schaut dort nach." },
    },
    kombis: [{ mit: ["batterie"], ort: "funkgeraet", text: "Ihr steckt die Batterie in das Funkgerät. Es summt und die Signallampe leuchtet kurz auf.",
      wo: "Tippt in der Tasche die Batterie an, dann „Benutzen“, dann das Funkgerät." }],
    auftrag: "Die Signallampe blinkt ein Wort in Morsecode. Notiert Punkte und Striche und lest das Wort mit der Tabelle.",
    loesung: WORT,
    zeichen: codes.map(() => `<span class="funk-merk"></span>`),
    tipps: [
      "Kurzes Licht ist ein Punkt, langes Licht ist ein Strich. Tippt auf eine Nummer, dann blinkt nur dieser Buchstabe.",
      "Tippt auf die 1. Die Lampe leuchtet dreimal kurz. Welcher Buchstabe hat in der Tabelle drei Punkte?",
      "Das Wort beginnt mit SI und endet mit L. Es ist ein Zeichen, das man mit Licht oder Ton gibt.",
    ],
    geschafft: "Das Funkgerät piept fröhlich und die Tür geht auf. Dahinter brummt ein alter Computer.",
    fund: { platz: 1, zeichen: "DNSA" },
    aufbau,
  });
})();
