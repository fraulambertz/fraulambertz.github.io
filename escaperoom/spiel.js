/* Nachts im Museum – Point-and-Click-Escape-Room zu Codierung und Verschlüsselung (Klasse 5/6)
 *
 * Diese Datei ist der Spielmotor: Titel, Räume zum Absuchen, Tasche, Werkbank an der Tür, Tipps, Mondkarten, Spielstand.
 * Jeder Raum steht in einer eigenen Datei raum-….js und meldet sich mit Museum.raum({...}) an:
 *
 *   id          kurzer Name, auch Name des Bildes: bilder/<id>.webp (16:9, wird immer ganz gezeigt)
 *   name        Überschrift, z. B. "Funkraum"
 *   geschichte  1–3 kurze Sätze, erscheinen beim ersten Betreten
 *   orte        anklickbare Stellen im Bild: {x, y, b, h, name, text, nimmt, tuer}
 *                 x, y = linke obere Ecke, b, h = Breite, Höhe, alles in % des Bildes
 *                 text = was man sieht (bei nimmt: wie man den Gegenstand findet)
 *                 nimmt = id eines Gegenstands, der hier versteckt ist; tuer: true = die verschlossene Tür (öffnet die Werkbank)
 *                 id = Name der Stelle, nur nötig, wenn sie in kombis vorkommt
 *   dinge       Gegenstände zum Finden: {id: {name, wo}}; wo = Suchtipp ("Schaut euch die Rüstung genauer an.")
 *                 Bild in der Tasche: bilder/dinge/<id>.webp (fehlt es, wird eine Ersatzzeichnung gezeigt)
 *                 Gegenstände, die erst durch eine Kombination entstehen, brauchen kein wo.
 *                 Teile eines Gegenstands: bild: "blatt", form: "links" | "rechts" | "ring" | "innen" (zeigt einen Ausschnitt).
 *                 window.MuseumZeichnungen[name] = SVG-Platzhalter unter dem Bild, [name + "-auflage"] = SVG über dem Bild.
 *   kombis      (optional) Gegenstände kombinieren: [{mit: ["a", "b"] oder mit: ["a"], ort: "stellen-id",
 *                 ergibt: "c", text, wo, behalten}]. Antippen in der Tasche → „Benutzen“ → zweiten Gegenstand oder Stelle antippen.
 *                 ergibt fehlt = nur ein Ereignis (gespeichert, abfragbar mit hat("kombi:<ort>")). text = was passiert.
 *                 wo = Tipp, sobald man alles dafür hat. Verbrauchte Gegenstände verschwinden (außer die in behalten: ["kerze"]).
 *   auftrag     ein Satz über der Werkbank: Was ist zu tun?
 *   loesung     Lösungswort(e) in Großbuchstaben, ohne Umlaute, Wörter mit Leerzeichen getrennt
 *   zeichen     (optional) Array mit HTML, ein Eintrag pro Buchstabe: steht über dem Kästchen
 *   tipps       genau 3 Tipps zum Rätsel, vom kleinen Schubs bis fast zur Lösung (Suchtipps kommen automatisch aus dinge)
 *   geschafft   1–2 Sätze nach dem Lösen
 *   fund        {platz: 1–6, zeichen: "DNSA"}: ein Stück vom Lederstreifen der Skytale im Ausgang. platz = Mondphase =
 *                 Stelle im Streifen (Ausgang: ohne). Der Streifen ist DASLOESUNGSWORTISTMORGEN, in 3 Zeilen um den Stab gewickelt.
 *   aufbau(el, hat)  baut die Werkbank in el. hat(id) sagt, ob der Gegenstand in der Tasche ist; für fehlende
 *                 Gegenstände Museum.fehlt(name) einsetzen. Darf eine Funktion zum Aufräumen zurückgeben.
 *
 * Für Lehrkräfte: …/escaperoom/#raum4 öffnet Raum 4, alle Räume davor gelten als gelöst.
 * #orte (oder #raum4-orte) umrandet alle anklickbaren Stellen dauerhaft (zum Einstellen der Koordinaten).
 */
const Museum = (() => {
  "use strict";
  const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const SPEICHER = "museum-escaperoom";
  const raeume = [];
  const wurzel = document.getElementById("spiel");
  let aufraeumen = null, orteZeigen = false, hand = null;   // hand = id des Gegenstands, den man gerade benutzt

  // ---- Spielstand (bleibt auf dem Gerät)
  const leer = () => ({ geloest: 0, tipps: {}, suchtipps: {}, gefunden: {}, weg: {}, gesehen: {}, entwurf: {}, start: 0, ende: 0 });
  let stand = leer();
  try { stand = Object.assign(leer(), JSON.parse(localStorage.getItem(SPEICHER) || "{}")); } catch (e) {}
  const sichern = () => { try { localStorage.setItem(SPEICHER, JSON.stringify(stand)); } catch (e) {} };

  // ---- kleine Helfer, auch für die Räume
  const el = html => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const sauber = t => t.toUpperCase().replace(/Ä/g, "AE").replace(/Ö/g, "OE").replace(/Ü/g, "UE").replace(/ẞ|ß/g, "SS").replace(/[^A-Z]/g, "");

  // Mond als SVG: 1 = schmale Sichel … 6 = Vollmond (zunehmend, Licht rechts)
  function mond(platz) {
    const r = 20, b = r * [0, .74, .38, 0, -.36, -.72, -1][platz];       // b > 0: Sichel, b < 0: mehr als halb
    const licht = platz >= 6 ? `<circle r="${r}" fill="#ffe9a3"/>`
      : `<path d="M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${Math.abs(b).toFixed(1)} ${r} 0 0 ${b > 0 ? 0 : 1} 0 ${-r}Z" fill="#ffe9a3"/>`;
    return `<svg class="mond" viewBox="-22 -22 44 44" aria-hidden="true"><circle r="${r}" fill="#34406b"/>${licht}</svg>`;
  }
  const MONDNAMEN = ["", "schmale Sichel", "breite Sichel", "Halbmond", "mehr als Halbmond", "fast Vollmond", "Vollmond"];

  // gefundene Streifenstücke in der Reihenfolge, in der sie gefunden wurden: [{platz, zeichen, raum}]
  const fundstuecke = () => raeume.slice(0, stand.geloest).filter(r => r.fund).map(r => ({ ...r.fund, raum: r.name }));
  // Gezeichnete Platzhalter (platzhalter.js): Museum.zeichnungen[name] = SVG; liegen unter den Gemini-Bildern
  const zeichnung = name => (window.MuseumZeichnungen || {})[name];
  // Bild aus bilder/…; fehlt es, bleibt die Ersatzzeichnung darunter sichtbar
  // auflage = SVG, das über dem Bild liegt (z. B. Buchstaben auf der Cäsar-Scheibe)
  const bild = (pfad, ersatz, auflage = "") => `<span class="bild">${ersatz}<img src="bilder/${pfad}.webp" alt="" onerror="this.remove()">${auflage}</span>`;
  const karte = f => `<span class="karte" role="img" aria-label="Streifenstück mit ${MONDNAMEN[f.platz]}: ${[...f.zeichen].join(" ")}">${bild("mond-" + f.platz, zeichnung("mond-" + f.platz) || mond(f.platz))}<b>${f.zeichen}</b></span>`;
  const PAPIER = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 4H25L32 11V36H9Z" fill="#fbf6e9" stroke="#c9b98f" stroke-width="2"/><path d="M14 16H27M14 22H27M14 28H23" stroke="#c9b98f" stroke-width="2"/></svg>`;
  // Bild eines Gegenstands; dinge[id].bild = anderes Bild nutzen, form = "links" | "rechts" | "ring" | "innen" (Ausschnitt davon)
  const ding = (raum, id) => { const d = raum.dinge?.[id] || {};
    const name = d.bild || id;
    return `<span class="ausschnitt ${d.form || ""}">${bild("dinge/" + name, zeichnung(name) || PAPIER, zeichnung(name + "-auflage") || "")}</span>`; };
  const fehlt = name => el(`<div class="fehlt"><b>?</b><span>${name ? name + ": " : ""}noch nicht gefunden. Sucht weiter im Raum.</span></div>`);

  /* Buchstabenkästchen. woerter: Array mit Wortlängen, zeichen: HTML über jedem Kästchen (optional).
     Ist ein Schlüssel angegeben, bleibt der Inhalt gespeichert. Rückgabe: {el, wert(), felder} */
  function kaestchen(woerter, { zeichen = [], schluessel = "", name = "Buchstabe", beiEingabe = () => {} } = {}) {
    const box = el(`<div class="kaestchen"></div>`), felder = [];
    const alt = (schluessel && stand.entwurf[schluessel]) || "";
    for (const laenge of woerter) {
      const wort = el(`<span class="wort"></span>`);
      for (let k = 0; k < laenge; k++) {
        const i = felder.length;
        const z = el(`<label class="stelle">${zeichen[i] ? `<span class="zeichen">${zeichen[i]}</span>` : ""}<input
          class="feld" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="${name} ${i + 1}"></label>`);
        const f = z.querySelector("input");
        f.value = (alt[i] || " ").trim();
        felder.push(f); wort.append(z);
      }
      box.append(wort);
    }
    felder.forEach((f, i) => {
      let vorher = f.value;
      f.addEventListener("focus", () => { vorher = f.value; f.select(); });
      f.addEventListener("input", () => {
        let neu = sauber(f.value);
        if (neu.length === 2 && vorher && neu.includes(vorher)) neu = neu.replace(vorher, "");
        f.value = neu[0] || "";
        for (let j = 1; j < neu.length && felder[i + j]; j++) felder[i + j].value = neu[j];
        vorher = f.value;
        if (neu) { const ziel = felder[Math.min(i + neu.length, felder.length - 1)]; if (ziel !== f) ziel.focus(); }
        if (schluessel) { stand.entwurf[schluessel] = felder.map(x => x.value || " ").join(""); sichern(); }
        beiEingabe();
      });
      f.addEventListener("keydown", ev => {
        const geh = d => { if (felder[i + d]) { felder[i + d].focus(); ev.preventDefault(); } };
        if (ev.key === "Backspace" && !f.value) geh(-1);
        else if (ev.key === "ArrowLeft") geh(-1);
        else if (ev.key === "ArrowRight") geh(1);
      });
    });
    return { el: box, felder, wert: () => felder.map(f => f.value || " ").join("") };
  }

  // Notizen eines Raums: merken("funkraum-notizen", wert) speichert, ohne wert wird gelesen. „Neu anfangen“ löscht alles.
  function merken(schluessel, wert) {
    if (wert !== undefined) { stand.entwurf[schluessel] = wert; sichern(); }
    return stand.entwurf[schluessel];
  }

  // ---- Bildschirme
  function zeige(bild, inhalt, klasse = "") {
    if (aufraeumen) { aufraeumen(); aufraeumen = null; }
    document.querySelectorAll("dialog.fenster").forEach(d => d.remove());
    document.body.className = klasse;
    document.body.dataset.bild = bild;
    document.body.style.setProperty("--bild", `url("bilder/${bild}.webp")`);
    wurzel.replaceChildren(...inhalt);
    window.scrollTo(0, 0);
  }

  function kopf(nr) {
    const k = el(`<header class="kopf"><nav class="raeume" aria-label="Räume"></nav><div class="funde" aria-label="Gefundene Streifenstücke"></div></header>`);
    raeume.forEach((r, i) => {
      const b = el(`<button type="button" class="punkt" aria-label="Raum ${i + 1}: ${r.name}">${i < stand.geloest ? "✓" : i + 1}</button>`);
      b.disabled = i > stand.geloest;
      if (i === nr) b.setAttribute("aria-current", "true");
      b.addEventListener("click", () => szene(i));
      k.firstElementChild.append(b);
    });
    k.lastElementChild.innerHTML = fundstuecke().map(karte).join("");
    return k;
  }

  function titel() {
    const angefangen = stand.start && !stand.ende;
    const s = el(`<main class="titel"><h1>Nachts im Museum</h1>
      <p>Ihr seid im Museum der Geheimschriften eingeschlossen! Der Nachtwächter hat jede Tür mit einem Code gesichert.
      Sucht in jedem Raum nach Hinweisen und knackt die Codes, dann kommt ihr hinaus.</p><div class="knoepfe"></div></main>`);
    const knoepfe = s.querySelector(".knoepfe");
    const knopf = (text, klasse, tun) => { const b = el(`<button type="button" class="${klasse}">${text}</button>`); b.addEventListener("click", tun); knoepfe.append(b); };
    if (angefangen) knopf("Weiterspielen", "gross", () => szene(Math.min(stand.geloest, raeume.length - 1)));
    knopf(angefangen ? "Neu anfangen" : "Los geht’s", angefangen ? "leise" : "gross", () => {
      if (angefangen && !confirm("Wirklich neu anfangen? Der Spielstand wird gelöscht.")) return;
      stand = leer(); stand.start = Date.now(); sichern(); szene(0);
    });
    zeige("titel", [s], "voll");
  }

  // ---- Fenster (Dialog) für Fundstücke, Stellen im Bild, Geschichte und Tipps
  function fenster(inhalt, { knopf = "OK", zurueck = false, danach = () => {} } = {}) {
    const d = el(`<dialog class="fenster"><div class="fensterinhalt"></div><form method="dialog">${zurueck ? `<button class="leise" value="">Zurück</button>` : ""}<button class="gross" value="ja">${knopf}</button></form></dialog>`);
    d.firstElementChild.append(...[inhalt].flat());
    d.addEventListener("close", () => { d.remove(); danach(d.returnValue); });
    d.addEventListener("click", ev => { if (ev.target === d) d.close(); });     // Klick neben das Fenster schließt
    document.body.append(d);
    d.showModal();
    return d;
  }

  const gefunden = r => stand.gefunden[r.id] || [];
  const hatDing = (r, id) => gefunden(r).includes(id) && !(stand.weg[r.id] || []).includes(id);
  const ergebnisse = r => (r.kombis || []).map(k => k.ergibt).filter(Boolean);
  const nimm = (r, id) => { if (!gefunden(r).includes(id)) (stand.gefunden[r.id] = gefunden(r)).push(id); };
  const zuSuchen = r => Object.keys(r.dinge || {}).filter(id => !gefunden(r).includes(id) && !ergebnisse(r).includes(id));
  const kombiFertig = (r, k) => k.ergibt ? gefunden(r).includes(k.ergibt) : gefunden(r).includes("kombi:" + k.ort);
  const kombiBereit = r => (r.kombis || []).filter(k => !kombiFertig(r, k) && k.mit.every(id => hatDing(r, id)));

  // Gegenstand in der Hand auf einen zweiten Gegenstand oder eine Stelle anwenden
  function benutze(r, nr, ziel) {
    const inHand = hand; hand = null;
    const k = (r.kombis || []).find(k => !kombiFertig(r, k) && k.mit.includes(inHand) &&
      (ziel.ort ? k.ort === ziel.ort && k.mit.length === 1 : !k.ort && k.mit.length === 2 && k.mit.includes(ziel.ding) && ziel.ding !== inHand));
    if (!k) {
      fenster([el(`<p>${["Das passt nicht zusammen.", "Damit passiert nichts.", "Hm, so klappt das nicht."][Math.floor(Math.random() * 3)]}</p>`)],
        { danach: () => szene(nr) });
      return;
    }
    const weg = (stand.weg[r.id] = stand.weg[r.id] || []);
    for (const id of k.mit) if (!(k.behalten || []).includes(id) && !weg.includes(id)) weg.push(id);
    nimm(r, k.ergibt || "kombi:" + k.ort); sichern();
    const neu = k.ergibt && r.dinge[k.ergibt];
    fenster([el(`<h2>${neu ? neu.name : "Es klappt!"}</h2>`), el(`<p>${k.text}</p>`),
      ...(neu ? [el(`<div class="gross-ding">${ding(r, k.ergibt)}</div>`), el(`<p class="eingesteckt">Neu in der Tasche: <b>${neu.name}</b></p>`)] : [])],
      { danach: () => szene(nr) });
  }

  function tasche(r, nr, imRaum) {
    const t = el(`<div class="tasche" aria-label="Tasche"></div>`);
    for (const id of gefunden(r).filter(id => r.dinge?.[id] && hatDing(r, id))) {
      const d = r.dinge[id];
      const b = el(`<button type="button" class="ding${hand === id ? " in-der-hand" : ""}" aria-label="${d.name}${hand === id ? " (in der Hand)" : ""}">${ding(r, id)}</button>`);
      b.addEventListener("click", () => {
        if (hand && hand !== id) { benutze(r, nr, { ding: id }); return; }
        if (hand === id) { hand = null; szene(nr); return; }
        fenster([el(`<div class="gross-ding">${ding(r, id)}</div>`), el(`<h2>${d.name}</h2>`)],
          { knopf: "Benutzen", zurueck: true, danach: v => { if (v) { hand = id; szene(nr); } } });
      });
      t.append(b);
    }
    for (let i = 0; i < zuSuchen(r).length; i++) t.append(el(`<span class="ding leer" aria-label="Noch nicht gefunden">?</span>`));
    if (!t.children.length) t.hidden = true;
    return t;
  }

  function tippFenster(r) {
    const fertig = raeume.indexOf(r) < stand.geloest;
    const liste = el(`<ol class="tippliste"></ol>`), knopf = el(`<button type="button" class="leise">Noch ein Tipp</button>`);
    // Suchtipps: zuerst fehlende Gegenstände, dann Kombinationen, für die man schon alles hat
    const offen = () => [...zuSuchen(r).map(id => ["d:" + id, r.dinge[id].wo]),
      ...kombiBereit(r).map(k => ["k:" + (k.ergibt || k.ort), k.wo])].filter(([, t]) => t);
    const gezeigt = () => stand.suchtipps[r.id] || [];
    const malen = () => {
      const such = offen().filter(([id]) => gezeigt().includes(id)).map(([, t]) => t);
      const n = stand.tipps[r.id] || 0;
      liste.innerHTML = [...such, ...r.tipps.slice(0, n)].map(t => `<li>${t}</li>`).join("") || "<li class=leer>Noch kein Tipp.</li>";
      // Rätseltipps erst, wenn es nichts mehr zu suchen oder zu kombinieren gibt
      knopf.hidden = fertig || (offen().length ? offen().every(([id]) => gezeigt().includes(id)) : n >= r.tipps.length);
    };
    knopf.addEventListener("click", () => {
      const neu = offen().find(([id]) => !gezeigt().includes(id));
      if (neu) stand.suchtipps[r.id] = [...gezeigt(), neu[0]];
      else if (!offen().length) stand.tipps[r.id] = (stand.tipps[r.id] || 0) + 1;
      sichern(); malen();
    });
    malen();
    if (!fertig && !knopf.hidden && !liste.querySelector("li:not(.leer)")) knopf.click();
    fenster([el(`<h2>Tipps</h2>`), liste, knopf], { knopf: "Schließen" });
  }

  function leiste(r, nr, imRaum) {
    const l = el(`<footer class="leiste"></footer>`);
    const knopf = (text, klasse, tun) => { const b = el(`<button type="button" class="${klasse}">${text}</button>`); b.addEventListener("click", tun); return b; };
    l.append(imRaum ? knopf("Zur Tür", "gross", () => { hand = null; werkbank(nr); }) : knopf("Zurück in den Raum", "leise", () => szene(nr)));
    if (hand && imRaum) {
      const h = el(`<p class="hand"><span>In der Hand: <b>${r.dinge[hand].name}</b>. Tippt, wo ihr es benutzen wollt.</span> <button type="button" class="leise">Abbrechen</button></p>`);
      h.querySelector("button").addEventListener("click", () => { hand = null; szene(nr); });
      l.append(h);
    }
    l.append(tasche(r, nr, imRaum));
    if (imRaum) l.append(knopf("Lupe", "leise", () => {
      const f = document.querySelector(".bildrahmen");
      f.classList.remove("lupe"); void f.offsetWidth; f.classList.add("lupe");
    }));
    l.append(knopf("Tipp", "leise", () => tippFenster(r)));
    return l;
  }

  // ---- Der Raum: Bild mit anklickbaren Stellen
  function szene(nr) {
    const r = raeume[nr];
    const m = el(`<main class="ort"><p class="quer">Tipp: Haltet das Gerät quer.</p><div class="bildrahmen">
      <img src="bilder/${r.id}.webp" alt="${r.name}"></div></main>`);
    const rahmen = m.querySelector(".bildrahmen");
    if (hand) rahmen.classList.add("mit-hand");
    if (orteZeigen) rahmen.classList.add("alle");
    for (const o of r.orte || []) {
      const b = el(`<button type="button" class="stelle-im-bild${o.tuer ? " tuer" : ""}" aria-label="${o.name}"
        style="left:${o.x}%;top:${o.y}%;width:${o.b}%;height:${o.h}%"></button>`);
      b.addEventListener("click", () => {
        if (hand && !o.tuer) { benutze(r, nr, { ort: o.id }); return; }
        if (o.tuer) { hand = null; werkbank(nr); return; }
        const d = o.nimmt && r.dinge[o.nimmt];
        if (d && !gefunden(r).includes(o.nimmt)) {
          nimm(r, o.nimmt); sichern();
          fenster([el(`<h2>${o.name}</h2>`), el(`<p>${o.text}</p>`), el(`<div class="gross-ding">${ding(r, o.nimmt)}</div>`),
            el(`<p class="eingesteckt">Ihr steckt ein: <b>${d.name}</b></p>`)], { danach: () => szene(nr) });
        } else {
          const k = (r.kombis || []).find(k => k.ort && k.ort === o.id && kombiFertig(r, k));
          fenster([el(`<h2>${o.name}</h2>`), el(`<p>${k ? o.danach || "Hier habt ihr schon alles gefunden." : d ? "Hier ist nichts mehr." : o.text}</p>`)]);
        }
      });
      rahmen.append(b);
    }
    zeige(r.id, [kopf(nr), m, leiste(r, nr, true)], "im-raum");
    if (!stand.gesehen[r.id]) {
      stand.gesehen[r.id] = 1; sichern();
      fenster([el(`<h2>${r.name}</h2>`), el(`<p>${r.geschichte}</p>`)], { knopf: "Umsehen" });
    }
  }

  // ---- Werkbank an der Tür: Code-Schloss und gefundene Werkzeuge
  function werkbank(nr) {
    const r = raeume[nr], fertig = nr < stand.geloest;
    const m = el(`<main class="raetsel raum-${r.id}"><h1>${r.name}</h1><p class="auftrag">${r.auftrag}</p>
      <div class="werkzeug"></div>
      <form class="antwort"><div class="platz"></div><button class="gross">Tür öffnen</button><p class="meldung" role="status"></p></form></main>`);
    const buchstaben = sauber(r.loesung);
    const meldung = m.querySelector(".meldung");
    if (fertig) stand.entwurf[r.id] = buchstaben;
    const k = kaestchen(r.loesung.split(" ").map(w => w.length), {
      zeichen: r.zeichen, schluessel: r.id, name: "Lösung, Buchstabe", beiEingabe: () => { meldung.textContent = ""; } });
    m.querySelector(".platz").append(k.el);

    if (fertig) {
      k.felder.forEach(f => { f.readOnly = true; });
      const b = m.querySelector(".antwort .gross");
      b.textContent = "Weiter"; b.type = "button";
      b.addEventListener("click", () => stand.geloest >= raeume.length ? schluss() : szene(stand.geloest));
    } else m.querySelector("form").addEventListener("submit", ev => {
      ev.preventDefault();
      const wert = k.wert();
      if (wert.includes(" ")) { meldung.textContent = "Es fehlen noch Buchstaben."; return; }
      if (wert === buchstaben) { geloest(nr); return; }
      const richtig = [...wert].filter((c, i) => c === buchstaben[i]).length;
      meldung.textContent = `Die Tür bleibt zu. ${richtig} von ${buchstaben.length} Buchstaben ${richtig === 1 ? "stimmt" : "stimmen"}.`;
      k.el.classList.remove("wackelt"); void k.el.offsetWidth; k.el.classList.add("wackelt");
    });

    zeige(r.id, [kopf(nr), m, leiste(r, nr, false)], "raum");
    aufraeumen = r.aufbau(m.querySelector(".werkzeug"), id => fertig || (id.startsWith("kombi:") ? gefunden(r).includes(id) : hatDing(r, id))) || null;
  }

  function geloest(nr) {
    const r = raeume[nr];
    stand.geloest = Math.max(stand.geloest, nr + 1);
    if (nr === raeume.length - 1) { stand.ende = Date.now(); sichern(); schluss(); return; }
    sichern();
    const s = el(`<main class="szene"><div class="tafel"><h1>Geschafft!</h1><p>${r.geschafft}</p>
      ${r.fund ? `<div class="fund">${karte(r.fund)}<p>Hinter der Tür liegt ein Stück Lederstreifen mit Buchstaben und einem Mond. Es steckt jetzt oben in eurer Leiste.</p></div>` : ""}
      <button type="button" class="gross">Weiter</button></div></main>`);
    s.querySelector("button").addEventListener("click", () => szene(nr + 1));
    zeige(r.id, [kopf(nr), s], "voll");
    s.querySelector("button").focus({ preventScroll: true });
  }

  function schluss() {
    const min = Math.max(1, Math.round((stand.ende - stand.start) / 60000));
    const tipps = Object.values(stand.tipps).reduce((a, b) => a + b, 0);
    const s = el(`<main class="szene"><div class="tafel"><h1>Ihr seid frei!</h1>
      <p>Die große Tür springt auf. Draußen geht gerade die Sonne auf. Ihr habt alle Codes geknackt!</p>
      <p class="bilanz"><span><b>${min}</b> ${min === 1 ? "Minute" : "Minuten"}</span><span><b>${tipps}</b> ${tipps === 1 ? "Tipp" : "Tipps"}</span></p>
      <button type="button" class="leise">Zum Anfang</button></div></main>`);
    s.querySelector("button").addEventListener("click", titel);
    zeige("schluss", [s], "voll morgen");
  }

  function springen() {
    const m = location.hash.match(/^#raum(\d+)(-orte)?$/);
    if (location.hash === "#orte") { orteZeigen = true; history.replaceState(null, "", location.pathname); return false; }
    if (!m) return false;
    orteZeigen = !!m[2];
    const nr = Math.min(raeume.length, Math.max(1, +m[1])) - 1;
    stand = leer(); stand.start = Date.now(); stand.geloest = nr; sichern();
    history.replaceState(null, "", location.pathname);
    szene(nr);
    return true;
  }

  return {
    ABC, el, sauber, mond, karte, fundstuecke, kaestchen, merken, fehlt, raeume, dingBild: ding,
    raum: r => raeume.push(r),
    start() { window.addEventListener("hashchange", springen); if (!springen()) titel(); },
  };
})();
