/* Nachts im Museum – Escape-Room zu Codierung und Verschlüsselung (Klasse 5/6)
 *
 * Diese Datei ist der Spielmotor: Titelbild, Räume, Buchstabenkästchen, Tipps, Fundstücke, Spielstand.
 * Jeder Raum steht in einer eigenen Datei raum-….js und meldet sich mit Museum.raum({...}) an:
 *
 *   id          kurzer Name, auch Name des Bildes: bilder/<id>.webp
 *   name        Überschrift, z. B. "Funkraum"
 *   geschichte  1–3 kurze Sätze, die auf dem Raumbild stehen
 *   auftrag     ein Satz über dem Rätsel: Was ist zu tun?
 *   loesung     Lösungswort(e) in Großbuchstaben, ohne Umlaute, Wörter mit Leerzeichen getrennt
 *   zeichen     (optional) Array mit HTML, ein Eintrag pro Buchstabe: steht über dem Kästchen
 *   tipps       genau 3 Tipps, vom kleinen Schubs bis fast zur Lösung
 *   geschafft   1–2 Sätze nach dem Lösen
 *   fund        {platz: 1–6, zahl: Polybius-Zahl}; platz = Mondphase = Stelle im Schlusswort (Ausgang: ohne)
 *   aufbau(el)  baut das Werkzeug des Raums in el; darf eine Funktion zum Aufräumen zurückgeben
 *
 * Für Lehrkräfte: …/escaperoom/#raum4 öffnet Raum 4, alle Räume davor gelten als gelöst.
 */
const Museum = (() => {
  "use strict";
  const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const SPEICHER = "museum-escaperoom";
  const raeume = [];
  const wurzel = document.getElementById("spiel");
  let aufraeumen = null;

  // ---- Spielstand (bleibt auf dem Gerät)
  const leer = () => ({ geloest: 0, tipps: {}, entwurf: {}, start: 0, ende: 0 });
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

  // gefundene Mondkarten in der Reihenfolge, in der sie gefunden wurden: [{platz, zahl, raum}]
  const fundstuecke = () => raeume.slice(0, stand.geloest).filter(r => r.fund).map(r => ({ ...r.fund, raum: r.name }));
  const karte = f => `<span class="karte" role="img" aria-label="${MONDNAMEN[f.platz]}: ${f.zahl}">${mond(f.platz)}<b>${f.zahl}</b></span>`;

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
    document.body.className = klasse;
    document.body.dataset.bild = bild;
    document.body.style.setProperty("--bild", `url("bilder/${bild}.webp")`);
    wurzel.replaceChildren(...inhalt);
    window.scrollTo(0, 0);
  }

  function kopf(nr) {
    const k = el(`<header class="kopf"><nav class="raeume" aria-label="Räume"></nav><div class="funde" aria-label="Gefundene Mondkarten"></div></header>`);
    raeume.forEach((r, i) => {
      const b = el(`<button type="button" class="punkt" aria-label="Raum ${i + 1}: ${r.name}">${i < stand.geloest ? "✓" : i + 1}</button>`);
      b.disabled = i > stand.geloest;
      if (i === nr) b.setAttribute("aria-current", "true");
      b.addEventListener("click", () => raetsel(i));
      k.firstElementChild.append(b);
    });
    k.lastElementChild.innerHTML = fundstuecke().map(karte).join("");
    return k;
  }

  function titel() {
    const angefangen = stand.start && !stand.ende;
    const s = el(`<main class="titel"><h1>Nachts im Museum</h1>
      <p>Ihr seid im Museum der Geheimschriften eingeschlossen! Der Nachtwächter hat jede Tür mit einem Code gesichert.
      Knackt alle Codes, dann kommt ihr hinaus.</p><div class="knoepfe"></div></main>`);
    const knoepfe = s.querySelector(".knoepfe");
    const knopf = (text, klasse, tun) => { const b = el(`<button type="button" class="${klasse}">${text}</button>`); b.addEventListener("click", tun); knoepfe.append(b); };
    if (angefangen) knopf("Weiterspielen", "gross", () => szene(Math.min(stand.geloest, raeume.length - 1)));
    knopf(angefangen ? "Neu anfangen" : "Los geht’s", angefangen ? "leise" : "gross", () => {
      if (angefangen && !confirm("Wirklich neu anfangen? Der Spielstand wird gelöscht.")) return;
      stand = leer(); stand.start = Date.now(); sichern(); szene(0);
    });
    zeige("titel", [s], "voll");
  }

  function szene(nr) {
    const r = raeume[nr];
    const s = el(`<main class="szene"><div class="tafel"><h1>${r.name}</h1><p>${r.geschichte}</p>
      <button type="button" class="gross">Umsehen</button></div></main>`);
    s.querySelector("button").addEventListener("click", () => raetsel(nr));
    zeige(r.id, [kopf(nr), s], "voll");
    s.querySelector("button").focus({ preventScroll: true });
  }

  function raetsel(nr) {
    const r = raeume[nr], fertig = nr < stand.geloest;
    const m = el(`<main class="raetsel"><h1>${r.name}</h1><p class="auftrag">${r.auftrag}</p>
      <div class="werkzeug"></div>
      <form class="antwort"><div class="platz"></div><button class="gross">Tür öffnen</button><p class="meldung" role="status"></p></form>
      <section class="tipps"><button type="button" class="leise"></button><ol></ol></section></main>`);
    const buchstaben = sauber(r.loesung);
    const meldung = m.querySelector(".meldung");
    if (fertig) stand.entwurf[r.id] = buchstaben;
    const k = kaestchen(r.loesung.split(" ").map(w => w.length), {
      zeichen: r.zeichen, schluessel: r.id, name: "Lösung, Buchstabe", beiEingabe: () => { meldung.textContent = ""; } });
    m.querySelector(".platz").append(k.el);

    // Tipps: einer nach dem anderen
    const tKnopf = m.querySelector(".tipps button"), tListe = m.querySelector(".tipps ol");
    const tippsZeigen = () => {
      const n = stand.tipps[r.id] || 0;
      tListe.innerHTML = r.tipps.slice(0, n).map(t => `<li>${t}</li>`).join("");
      tKnopf.textContent = n ? "Noch ein Tipp" : "Tipp";
      tKnopf.hidden = n >= r.tipps.length || fertig;
    };
    tKnopf.addEventListener("click", () => { stand.tipps[r.id] = (stand.tipps[r.id] || 0) + 1; sichern(); tippsZeigen(); });
    tippsZeigen();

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

    zeige(r.id, [kopf(nr), m], "raum");
    aufraeumen = r.aufbau(m.querySelector(".werkzeug")) || null;
  }

  function geloest(nr) {
    const r = raeume[nr];
    stand.geloest = Math.max(stand.geloest, nr + 1);
    if (nr === raeume.length - 1) { stand.ende = Date.now(); sichern(); schluss(); return; }
    sichern();
    const s = el(`<main class="szene"><div class="tafel"><h1>Geschafft!</h1><p>${r.geschafft}</p>
      ${r.fund ? `<div class="fund">${karte(r.fund)}<p>Diese Karte lag vor der Tür. Sie steckt jetzt oben in eurer Leiste.</p></div>` : ""}
      <button type="button" class="gross">Weiter</button></div></main>`);
    s.querySelector("button").addEventListener("click", () => szene(nr + 1));
    zeige(r.id, [kopf(nr), s], "voll");
    s.querySelector("button").focus({ preventScroll: true });
  }

  function schluss() {
    const min = Math.max(1, Math.round((stand.ende - stand.start) / 60000));
    const tipps = Object.values(stand.tipps).reduce((a, b) => a + b, 0);
    const s = el(`<main class="szene"><div class="tafel"><h1>Ihr seid frei!</h1>
      <p>Die Tür geht auf und draußen geht gerade die Sonne auf. Ihr habt alle Codes geknackt.</p>
      <p class="bilanz"><span><b>${min}</b> ${min === 1 ? "Minute" : "Minuten"}</span><span><b>${tipps}</b> ${tipps === 1 ? "Tipp" : "Tipps"}</span></p>
      <button type="button" class="leise">Zum Anfang</button></div></main>`);
    s.querySelector("button").addEventListener("click", titel);
    zeige("schluss", [s], "voll morgen");
  }

  function springen() {
    const m = location.hash.match(/^#raum(\d+)$/);
    if (!m) return false;
    const nr = Math.min(raeume.length, Math.max(1, +m[1])) - 1;
    stand = leer(); stand.start = Date.now(); stand.geloest = nr; sichern();
    history.replaceState(null, "", location.pathname);
    szene(nr);
    return true;
  }

  return {
    ABC, el, sauber, mond, karte, fundstuecke, kaestchen, merken, raeume,
    raum: r => raeume.push(r),
    start() { window.addEventListener("hashchange", springen); if (!springen()) titel(); },
  };
})();
