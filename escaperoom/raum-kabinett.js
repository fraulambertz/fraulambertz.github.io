/* Raum 6: Vigenère. Werkzeug ist das Quadrat aus ../vigenere/ (oben Klartext, links Schlüssel, Treffpunkt = Geheimbuchstabe).
   Unter dem Quadrat stehen Geheimtext, Schlüsselwort (tragen die Kinder ein) und die Antwortkästchen Buchstabe unter Buchstabe.
   Das Schlüsselwort steht in Spiegelschrift auf einer Karte im Raum; vor dem Spiegel wird sie lesbar. */
(() => {
  const { ABC } = Museum;
  const LOESUNG = "SPIEGEL", WORT = "PARIS";        // WORT steht in Spiegelschrift auf der Karte
  const N = 26;
  const mod = n => ((n % N) + N) % N;
  const schluessel = [...LOESUNG].map((c, i) => WORT[i % WORT.length]);
  const geheim = [...LOESUNG].map((c, i) => ABC[mod(ABC.indexOf(c) + ABC.indexOf(schluessel[i]))]);

  // Karte mit dem Schlüsselwort; gespiegelt = so, wie sie im Raum hängt
  const karte = gespiegelt => `<div class="kabinett-karte${gespiegelt ? " gespiegelt" : ""}" role="img"
    aria-label="${gespiegelt ? "Karte in Spiegelschrift" : "Spiegelbild der Karte"}: Schlüsselwort ${WORT}"><div aria-hidden="true"><small>SCHLÜSSELWORT:</small><b>${WORT}</b></div></div>`;

  Museum.raum({
    id: "kabinett",
    name: "Französisches Kabinett",
    geschichte: "In diesem Zimmer wurden früher geheime Briefe geschrieben. Irgendwo ist noch eine geheime Nachricht versteckt. Auch das Schlüsselwort ist hier im Zimmer.",
    orte: [
      { x: 54.5, y: 34.5, b: 11.2, h: 37, name: "Tür", tuer: true },
      { x: 33.6, y: 17, b: 13.8, h: 42, name: "Spiegel", id: "spiegel",
        text: "Ein großer Spiegel mit goldenem Rahmen. Ihr seht euch selbst darin und winkt.",
        danach: "Im Spiegel ist alles seitenverkehrt. Ihr winkt mit rechts, euer Spiegelbild mit links." },
      { x: 8.6, y: 56, b: 9.4, h: 23, name: "Sessel", text: "Ihr hebt das Kissen hoch. Darunter ist nichts. Vielleicht im anderen Sessel?" },
      { x: 81.3, y: 56, b: 10, h: 23, name: "Sessel", nimmt: "zettel", text: "Ihr hebt das Kissen hoch. Darunter liegt ein Zettel. Seltsam: Er ist ganz leer." },
      { x: 18.3, y: 42, b: 6.3, h: 31.5, name: "Kerzenleuchter", id: "leuchter", nimmt: "quadrat",
        text: "Um den Fuß des Leuchters ist ein Blatt gewickelt. Darauf ist ein großes Quadrat voller Buchstaben.",
        danach: "Die Kerzen brennen warm und ruhig." },
      { x: 76.4, y: 42, b: 4.7, h: 31.5, name: "Kerzenleuchter", id: "leuchter",
        text: "Die Kerzen brennen warm und ruhig. Am Fuß ist nichts. Vielleicht beim anderen Leuchter?",
        danach: "Die Kerzen brennen warm und ruhig." },
      { x: 52.5, y: 14.5, b: 15, h: 12.5, name: "Verzierung", text: "Goldene Schnörkel über der Tür. Sehr schön, aber kein Hinweis." },
      { x: 96.2, y: 8, b: 3.8, h: 52, name: "Fenster", text: "Draußen ist es dunkel. Die Sterne funkeln." },
      { x: 0, y: 63, b: 7.6, h: 18, name: "Kordel", nimmt: "karte",
        text: "Am Pfosten der Kordel hängt eine kleine Karte. Die Schrift darauf sieht seltsam verdreht aus." },
      { x: 26, y: 78, b: 48, h: 20, name: "Parkett", text: "Der Holzboden glänzt. Hier wurde gerade geputzt." },
    ],
    dinge: {
      zettel: { name: "Leerer Zettel", wo: "Schaut unter die Kissen der Sessel." },
      brief: { name: "Zettel mit Geheimschrift" },
      quadrat: { name: "Vigenère-Quadrat", wo: "Schaut euch die großen Kerzenleuchter auf dem Boden genauer an." },
      karte: { name: "Karte mit Spiegelschrift", wo: "Im Museum hängen an den Absperrungen oft kleine Karten. Schaut euch die rote Kordel an." },
      spiegelkarte: { name: "Karte im Spiegel", bild: "karte" },
    },
    kombis: [{ mit: ["zettel"], ort: "leuchter", ergibt: "brief",
      text: "Ihr haltet den Zettel vorsichtig über die Kerzen. Langsam erscheinen braune Buchstaben! Das war Geheimtinte aus Zitronensaft.",
      wo: "Der Zettel ist nicht ganz leer. Wärme macht Geheimtinte sichtbar. Tippt den Zettel in der Tasche an, dann „Benutzen“, dann einen Kerzenleuchter." },
    { mit: ["karte"], ort: "spiegel", ergibt: "spiegelkarte", behalten: [],
      text: "Ihr haltet die Karte vor den Spiegel. Im Spiegel könnt ihr die Schrift lesen!",
      wo: "Die Schrift auf der Karte ist seitenverkehrt. Was dreht alles um? Tippt die Karte in der Tasche an, dann „Benutzen“, dann den Spiegel." }],
    auftrag: "Was steht auf dem Zettel? Das Schlüsselwort ist hier im Zimmer versteckt.",
    loesung: LOESUNG,
    tipps: [
      "Schreibt das Schlüsselwort von der Karte in die gelben Kästchen unter den Geheimtext. Wenn es zu Ende ist, fangt ihr wieder von vorne an.",
      `Das Schlüsselwort heißt ${WORT}. In die gelben Kästchen gehört ${schluessel.join("")}. Sucht links das gelbe ${schluessel[0]}. Geht in dieser Zeile nach rechts bis zum ${geheim[0]}. Ganz oben in der Spalte steht der erste Buchstabe.`,
      `Die ersten drei Buchstaben sind ${[...LOESUNG].slice(0, 3).join(", ")}. Das Ding hängt an der Wand, und ihr könnt euch selbst darin sehen.`,
    ],
    geschafft: "Ihr schiebt den Spiegel zur Seite. Dahinter ist ein Geheimgang! Er führt zum Ausgang.",
    fund: { platz: 2, zeichen: "GTSS" },
    aufbau(el, hat) {
      const knoepfe = (wer, name) => `<div class="schritte"><button type="button" data-schritt="${wer}-1" aria-label="${name}: Buchstabe zurück">−</button><button type="button" data-schritt="${wer}1" aria-label="${name}: Buchstabe vor">+</button></div>`;
      el.innerHTML = `${hat("quadrat") ? `<div class="blatt kabinett">
          <div class="quadrat" aria-hidden="true"></div>
          <div class="karten">
            <div class="kk klar"><b>Klartext</b><span class="riesig" aria-live="polite"></span>${knoepfe("k", "Klartext")}</div>
            <div class="kk wort"><b>Schlüssel</b><span class="riesig" aria-live="polite"></span>${knoepfe("w", "Schlüssel")}</div>
            <div class="kk geheim"><b>Geheimtext</b><span class="riesig" aria-live="polite"></span></div>
          </div>
        </div>` : ""}
        <div class="kabinett-zeilen">${hat("spiegelkarte") ? `<div class="kabinett-paar">${karte(true)}<span class="kabinett-glas">${karte(false)}</span></div>`
            : hat("karte") ? karte(true) : `<div class="kabinett-fehlt" data-name="Schlüsselwort"></div>`}
          <p>Geheimtext</p>
          ${hat("brief") ? `<div class="kaestchen"><span class="wort">${geheim.map(c => `<span class="kabinett-geheim">${c}</span>`).join("")}</span></div>` : `<div class="kabinett-fehlt" data-name="Zettel"></div>`}
          <p>Schlüsselwort</p><div class="kabinett-wort"></div><p>Klartext</p></div>`;
      el.querySelector(".kabinett-wort").append(Museum.kaestchen([LOESUNG.length], { schluessel: "kabinett-wort", name: "Schlüsselwort, Buchstabe" }).el);
      el.querySelectorAll(".kabinett-fehlt").forEach(x => x.replaceWith(x.dataset.name === "Schlüsselwort" ? Museum.fehlt("Schlüsselwort")
        : hat("zettel") ? Museum.el(`<div class="fehlt"><b>?</b><span>Der Zettel ist noch leer.</span></div>`) : Museum.fehlt("Zettel mit Geheimschrift")));
      if (!hat("quadrat")) { el.prepend(Museum.fehlt("Vigenère-Quadrat")); return; }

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
