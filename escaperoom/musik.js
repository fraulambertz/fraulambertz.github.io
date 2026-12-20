/* Hintergrundmusik für „Nachts im Museum“ – wird im Browser erzeugt (Web Audio API), keine Audiodateien, nichts aus dem Netz.
 *
 * Klang: weiche Flächen in a-Moll (8 Akkorde, 3 Abfolgen im Wechsel), darüber eine leise Celesta-Melodie aus der
 * Pentatonik (A C D E G), die mit Zufall entsteht und Motive wiederholt. 72 BPM, Echo + Hall (erzeugter Impuls).
 * Auf dem Schlussbildschirm („Ihr seid frei!“, Sonnenaufgang) wechselt die Musik nach C-Dur.
 *
 *   Musik.an()       einschalten (nur nach einem Klick möglich, Autoplay-Regeln), blendet sanft ein
 *   Musik.aus()      ausblenden und anhalten
 *   Musik.istAn()    true, wenn eingeschaltet
 *   Musik.jingle()   kurzer Erfolgsklang (nur wenn die Musik an ist); Musik.jingle("gross") = Schlussklang
 *   Musik.probe(s)   rendert s Sekunden offline (nur zum Testen), liefert ein AudioBuffer-Promise
 *
 * Am Anfang ist die Musik AUS. Die Wahl steht in localStorage unter "museum-musik"; war sie an, startet sie beim
 * nächsten Klick irgendwo auf der Seite. Der Knopf sitzt in der Kopfleiste (header.kopf), die spiel.js bei jedem
 * Bildschirmwechsel neu baut; ohne Kopfleiste (Titel, Schluss) steht er oben rechts, links neben dem QR-Knopf.
 * Ein MutationObserver auf #spiel setzt den Knopf um und spielt bei „Geschafft!“ / „Ihr seid frei!“ den Jingle.
 */
const Musik = (() => {
  "use strict";
  const SCHLUESSEL = "museum-musik";
  const BPM = 72, SCHLAG = 60 / BPM, TAKT = 4 * SCHLAG;
  const LAUT = 0.85;          // Endlautstärke (gemessen: Spitze ca. −8 dBFS, Mittel ca. −23 dBFS RMS)
  const VORLAUF = 1.5;        // so weit im Voraus werden Takte geplant (Sekunden)

  // ---- Harmonien (MIDI-Nummern, tiefster Ton F3/D3, keine Bässe)
  const AKKORDE = {
    Am: [57, 60, 64, 71], F: [53, 57, 60, 64], C: [52, 55, 60, 62], G: [55, 59, 62, 64],
    Dm: [50, 57, 60, 65], Em: [52, 55, 59, 62], Esus: [52, 57, 59, 64],
    // Morgen (C-Dur)
    Cj: [48, 55, 59, 64], Am7: [57, 60, 64, 67], Fj: [53, 57, 64, 67], G6: [55, 59, 62, 67],
    Dm9: [50, 57, 60, 64], Em7: [52, 59, 62, 67]
  };
  const NACHT = [
    ["Am", "F", "C", "G", "Am", "F", "Dm", "Esus"],
    ["Am", "Em", "F", "C", "Dm", "Am", "F", "Esus"],
    ["Am", "G", "F", "Em", "Dm", "F", "Esus", "Em"]
  ];
  const MORGEN = [
    ["Cj", "Am7", "Fj", "G6", "Cj", "Em7", "Fj", "G6"],
    ["Cj", "G6", "Am7", "Em7", "Fj", "Cj", "Dm9", "G6"]
  ];
  const TON = [69, 72, 74, 76, 79, 81, 84];          // A4 … C6, Pentatonik: passt zu a-Moll und C-Dur
  const RHYTHMEN = [                                  // [Schlag, Dauer in Schlägen]
    [[0, 1], [1, 1], [2, 2]],
    [[0, 1.5], [1.5, .5], [2, 2]],
    [[0, .5], [.5, .5], [1, 1], [2, 2]],
    [[0, 2], [2, 2]],
    [[0, 1], [1, .5], [1.5, .5], [2, 1], [3, 1]],
    [[0, 3], [3, 1]],
    [[1, 1], [2, 1], [3, 1]]
  ];
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const zufall = a => a[Math.floor(Math.random() * a.length)];

  // ---- Klangerzeuger; funktioniert mit AudioContext und OfflineAudioContext
  function werk(ctx) {
    const knoten = (art, werte) => { const n = ctx["create" + art](); for (const k in werte) { if (n[k] instanceof AudioParam) n[k].value = werte[k]; else n[k] = werte[k]; } return n; };

    // Ausgang: Hochpass (kein Dröhnen) → Tiefpass (keine schrillen Höhen) → Lautstärke → Sicherheitsbegrenzer
    const master = knoten("Gain", { gain: 0 });
    const begrenzer = knoten("DynamicsCompressor", { threshold: -10, knee: 6, ratio: 4, attack: .01, release: .3 });
    const hoch = knoten("BiquadFilter", { type: "highpass", frequency: 130, Q: .7 });
    const tief = knoten("BiquadFilter", { type: "lowpass", frequency: 4500, Q: .5 });
    const mix = knoten("Gain", { gain: 1 });
    mix.connect(hoch).connect(tief).connect(master).connect(begrenzer).connect(ctx.destination);

    // Hall: erzeugter Impuls (Rauschen, das abklingt und dabei dunkler wird)
    const hall = ctx.createConvolver();
    const laenge = Math.floor(ctx.sampleRate * 2.6), imp = ctx.createBuffer(2, laenge, ctx.sampleRate);
    for (let k = 0; k < 2; k++) {
      const d = imp.getChannelData(k);
      let glatt = 0;
      for (let i = 0; i < laenge; i++) {
        const t = i / laenge, a = .25 + .7 * t;           // a wächst: das Rauschen wird zum Ende dunkler
        glatt = a * glatt + (1 - a) * (Math.random() * 2 - 1);
        d[i] = glatt * Math.pow(1 - t, 2.2) * (i < ctx.sampleRate * .012 ? i / (ctx.sampleRate * .012) : 1);
      }
    }
    hall.buffer = imp;                                   // normalize: true gleicht die Lautstärke an
    const hallAus = knoten("Gain", { gain: .55 });
    const hallEin = knoten("Gain", { gain: 1 });
    hallEin.connect(hall).connect(hallAus).connect(mix);

    // Flächen: gemeinsamer weicher Tiefpass, der ganz langsam atmet
    const flaeche = knoten("Gain", { gain: 1 });
    const flFilter = knoten("BiquadFilter", { type: "lowpass", frequency: 950, Q: .6 });
    const atem = knoten("Oscillator", { frequency: .045 }), atemTiefe = knoten("Gain", { gain: 300 });
    atem.connect(atemTiefe).connect(flFilter.frequency); atem.start();
    flaeche.connect(flFilter);
    flFilter.connect(mix);
    flFilter.connect(knoten("Gain", { gain: .7 })).connect(hallEin);
    const welle = ctx.createPeriodicWave(new Float32Array([0, 0, 0, 0, 0, 0]), new Float32Array([0, 1, .4, .2, .1, .05]));

    // Melodie: trockenes Signal, Echo (punktierte Achtel, Rückkopplung mit Tiefpass) und Hall
    const melodie = knoten("Gain", { gain: 1 });
    const echo = knoten("Delay", { delayTime: SCHLAG * .75, maxDelayTime: 2 });
    const echoZurueck = knoten("Gain", { gain: .32 }), echoFilter = knoten("BiquadFilter", { type: "lowpass", frequency: 2200 });
    const echoAus = knoten("Gain", { gain: .45 });
    melodie.connect(mix);
    melodie.connect(echo); echo.connect(echoFilter).connect(echoZurueck).connect(echo);
    echoFilter.connect(echoAus).connect(mix);
    melodie.connect(knoten("Gain", { gain: .9 })).connect(hallEin);
    echoAus.connect(hallEin);

    const weg = (...n) => () => n.forEach(x => x.disconnect());

    // eine Stimme der Fläche: zwei leicht verstimmte Oszillatoren, nur lineare Rampen (kein Knacken)
    function flaechenton(t, midi, dauer, laut) {
      const g = knoten("Gain", { gain: 0 });
      const an = 1.4, ab = 2.2;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(laut, t + an);
      g.gain.linearRampToValueAtTime(laut * .8, t + dauer);
      g.gain.linearRampToValueAtTime(0, t + dauer + ab);
      g.connect(flaeche);
      const oszis = [-6, 6].map(cent => {
        const o = knoten("Oscillator", { frequency: hz(midi), detune: cent });
        o.setPeriodicWave(welle);
        o.connect(g); o.start(t); o.stop(t + dauer + ab + .05);
        return o;
      });
      oszis[1].onended = weg(oszis[0], oszis[1], g);
    }

    // Celesta/Spieluhr: Grundton + leiser dritter Teilton, der schneller verklingt
    function glocke(t, midi, laut, ausklang) {
      const f = hz(midi), ende = t + ausklang;
      const g = knoten("Gain", { gain: 0 }), g3 = knoten("Gain", { gain: 0 });
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(laut, t + .008);
      g.gain.exponentialRampToValueAtTime(0.0001, ende);
      g3.gain.setValueAtTime(0.0001, t);
      g3.gain.exponentialRampToValueAtTime(laut * .12, t + .005);
      g3.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(.5, ausklang));
      const o = knoten("Oscillator", { type: "sine", frequency: f });
      const o3 = knoten("Oscillator", { type: "sine", frequency: f * 3 });
      o.connect(g).connect(melodie); o3.connect(g3).connect(melodie);
      o.start(t); o3.start(t); o3.stop(t + Math.min(.5, ausklang) + .02); o.stop(ende + .02);
      o3.onended = weg(o3, g3);
      o.onended = weg(o, g);
    }

    // ---- Komposition: ein Durchgang = 8 Takte; Motiv A und B wiederholen sich, dazwischen Pausen
    let abfolge = null, idx = 3, motive = null, plan = null, still = false;
    function neuerDurchgang(morgen) {
      const liste = morgen ? MORGEN : NACHT;
      let neu; do neu = zufall(liste); while (neu === abfolge && liste.length > 1);
      abfolge = neu;
      const schritte = () => Array.from({ length: 6 }, () => zufall([-2, -1, -1, 1, 1, 2, 0]));
      motive = { A: [zufall(RHYTHMEN), schritte()], B: [zufall(RHYTHMEN), schritte()] };
      plan = zufall([["A", "B", "A", "E", "-", "B", "A", "E"], ["A", "A", "B", "E", "A", "B", "-", "-"], ["-", "A", "-", "B", "A", "B", "E", "-"]]);
      still = Math.random() < .25;                       // jeder vierte Durchgang ist fast ohne Melodie
    }
    const naechsterAkkordton = (i, akkord) => {
      const pcs = AKKORDE[akkord].map(m => m % 12);
      for (const d of [0, 1, -1, 2, -2, 3, -3]) { const j = i + d; if (j >= 0 && j < TON.length && pcs.includes(TON[j] % 12)) return j; }
      return i;
    };

    function takt(t0, nr, morgen) {
      const pos = nr % 8;
      if (pos === 0 || !abfolge || (morgen !== (abfolge[0] === "Cj"))) neuerDurchgang(morgen);
      const akkord = abfolge[pos];
      AKKORDE[akkord].forEach((m, k) => flaechenton(t0 + k * .04, m, TAKT + .3, k === 0 ? .025 : .022));
      let teil = plan[pos];
      if (still && !(pos === 0 || pos === 4)) teil = "-";
      if (teil === "-") return;
      if (teil === "E") {                              // Phrasenende: ein langer Ton
        idx = naechsterAkkordton(Math.min(idx, 4), akkord);
        glocke(t0, TON[idx], .11, 3.6);
        return;
      }
      const [rhythmus, schritte] = motive[teil];
      let i = naechsterAkkordton(idx, akkord);
      rhythmus.forEach(([b, d], k) => {
        if (k > 0) {
          let s = schritte[k - 1];
          if (i + s > 5 || i + s < 0) s = -s;            // in der Mitte bleiben
          i = Math.max(0, Math.min(TON.length - 1, i + s));
        }
        if (b % 2 === 0) i = naechsterAkkordton(i, akkord);
        const laut = (b === 0 ? .12 : .09) * (.8 + Math.random() * .25);
        glocke(t0 + b * SCHLAG + Math.random() * .015, TON[i], laut, 1.4 + d * SCHLAG * .8);
      });
      idx = i;
    }

    function jingle(t, art) {
      if (art === "gross") {
        [67, 72, 76, 79, 84].forEach((m, k) => glocke(t + k * .16, m, .085, 2.2));
        [72, 76, 79].forEach(m => glocke(t + .95, m, .05, 4));
      } else {
        [72, 76, 79, 84].forEach((m, k) => glocke(t + k * .12, m, .09, k === 3 ? 2.6 : 1.6));
      }
    }

    return { master, takt, jingle };
  }

  // ---- Wiedergabe
  let ctx = null, w = null, laeuft = false, timer = null, schlaf = null, naechster = 0, nr = 0, morgen = false;

  function kontext() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC({ latencyHint: "playback" }); } catch (e) { ctx = new AC(); }
    w = werk(ctx);
    return ctx;
  }

  function planen() {
    if (!ctx || !laeuft || ctx.state !== "running") return;
    if (naechster < ctx.currentTime + .05) naechster = ctx.currentTime + .1;
    while (naechster < ctx.currentTime + VORLAUF) { w.takt(naechster, nr++, morgen); naechster += TAKT; }
  }

  function blende(ziel, dauer) {
    const g = w.master.gain, t = ctx.currentTime;
    if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t); else { g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); }
    g.linearRampToValueAtTime(ziel, t + dauer);
  }

  const merken = wert => { try { localStorage.setItem(SCHLUESSEL, wert); } catch (e) {} };

  function an() {
    if (!kontext()) return;
    clearTimeout(schlaf);
    laeuft = true; merken("an"); zeigen(); warteNichtMehr();
    const los = () => { if (laeuft) { blende(LAUT, 2.5); planen(); } };
    if (ctx.state === "running") los(); else ctx.resume().then(los, () => {});
    if (!timer) timer = setInterval(planen, 250);
  }

  function aus() {
    laeuft = false; merken("aus"); zeigen(); warteNichtMehr();
    clearInterval(timer); timer = null;
    if (!ctx) return;
    blende(0, .8);
    clearTimeout(schlaf);
    schlaf = setTimeout(() => { if (!laeuft) ctx.suspend(); }, 1000);
  }

  function jingle(art) {
    if (!laeuft || !ctx || ctx.state !== "running") return;
    w.jingle(ctx.currentTime + .05, art);
  }

  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend();
    else if (laeuft) ctx.resume().then(planen, () => {});
  });

  // Test: s Sekunden offline rendern, mit Einblenden wie im Spiel.
  // jingles = [[Sekunde, art], …]; ab morgenAb Sekunden C-Dur wie auf dem Schlussbildschirm
  function probe(s = 60, jingles = [], morgenAb = Infinity) {
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const oc = new OAC(2, Math.ceil(44100 * s), 44100), ow = werk(oc);
    ow.master.gain.setValueAtTime(0, 0);
    ow.master.gain.linearRampToValueAtTime(LAUT, 2.5);
    for (let t = .1, i = 0; t < s; t += TAKT) ow.takt(t, i++, t >= morgenAb - TAKT);
    jingles.forEach(([t, art]) => ow.jingle(t, art));
    return oc.startRendering();
  }

  // ---- Knopf
  const NOTE = `<path d="M9 17V5.5l11-2.5v11.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>
    <ellipse cx="6.3" cy="17.3" rx="3.2" ry="2.6" fill="currentColor"/><ellipse cx="17.3" cy="14.8" rx="3.2" ry="2.6" fill="currentColor"/>`;
  const knopf = document.createElement("button");
  knopf.type = "button";
  knopf.className = "musik-knopf musik-frei";
  knopf.setAttribute("aria-label", "Hintergrundmusik");
  knopf.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${NOTE}
    <g class="musik-strich"><path d="M3 3l18 18" stroke="var(--nacht,#131a35)" stroke-width="5" stroke-linecap="round"/>
    <path d="M3 3l18 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></g></svg>`;
  knopf.addEventListener("click", () => (laeuft ? aus() : an()));

  function zeigen() {
    knopf.setAttribute("aria-pressed", laeuft ? "true" : "false");
    knopf.title = laeuft ? "Musik ausschalten" : "Musik einschalten";
  }
  zeigen();

  // war die Musik an, startet sie beim nächsten Klick (Autoplay-Regeln)
  const GESTEN = ["pointerdown", "pointerup", "touchend", "keydown", "click"];
  function geste(e) {
    if (e.target && e.target.closest && e.target.closest(".musik-knopf")) return;   // der Knopf entscheidet selbst
    an();
  }
  function warteNichtMehr() { GESTEN.forEach(g => document.removeEventListener(g, geste, true)); }
  let gemerkt = null;
  try { gemerkt = localStorage.getItem(SCHLUESSEL); } catch (e) {}
  if (gemerkt === "an") GESTEN.forEach(g => document.addEventListener(g, geste, true));

  // ---- Knopf in die Kopfleiste setzen, Jingle bei „Geschafft!“
  let letzte = null;
  function umsehen(wurzel) {
    const kopf = wurzel.querySelector(":scope > header.kopf");
    if (kopf) { if (knopf.parentNode !== kopf) kopf.append(knopf); knopf.classList.remove("musik-frei"); }
    else { if (knopf.parentNode !== document.body) document.body.append(knopf); knopf.classList.add("musik-frei"); }
    const szene = wurzel.querySelector(":scope > main");
    if (!szene || szene === letzte) return;
    letzte = szene;
    const h = szene.querySelector("h1"), text = h ? h.textContent.trim() : "";
    morgen = text === "Ihr seid frei!";
    if (text === "Geschafft!") jingle();
    else if (morgen) jingle("gross");
  }
  function starten() {
    const wurzel = document.getElementById("spiel");
    if (!wurzel) { document.body.append(knopf); return; }
    umsehen(wurzel);
    new MutationObserver(() => umsehen(wurzel)).observe(wurzel, { childList: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", starten); else starten();

  return { an, aus, istAn: () => laeuft, jingle, probe };
})();
