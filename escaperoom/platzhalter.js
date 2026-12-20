/* Gezeichnete Platzhalter für die Gegenstände (SVG, viewBox 0 0 100 100).
   Liegen unter den KI-Bildern bilder/dinge/<name>.webp und bleiben sichtbar, wenn ein Bild fehlt.
   Stil wie die KI-Bilder: ein Gegenstand mittig auf dunklem Nachtblau, Licht von oben links,
   dunkle Konturlinie, weicher Schatten. Alle IDs tragen ein Kürzel des Bildes als Präfix. */
window.MuseumZeichnungen = (() => {
  const K = "#2a1a10";                       // Konturlinie
  const NACHT = "#1d264d";                   // Hintergrund
  const stops = s => s.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ""}/>`).join("");
  const lin = (id, s, x1 = 0, y1 = 0, x2 = 1, y2 = 1) =>
    `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(s)}</linearGradient>`;
  const rad = (id, s, cx = .5, cy = .5, r = .5, extra = "") =>
    `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}"${extra}>${stops(s)}</radialGradient>`;
  const svg = (inhalt, defs = "") =>
    `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>${defs}</defs>${inhalt}</svg>`;
  // Bild mit Hintergrund; n = Kürzel (Präfix der IDs): n-hg = Hintergrund, n-sch = Schatten
  const bild = (n, defs, inhalt) => svg(`<rect width="100" height="100" fill="${NACHT}"/><rect width="100" height="100" fill="url(#${n}-hg)"/>${inhalt}`,
    rad(`${n}-hg`, [[0, "#26315f"], [1, NACHT]], 42, 38, 62, ` gradientUnits="userSpaceOnUse"`) +
    rad(`${n}-sch`, [[0, "#05081a", .6], [.6, "#05081a", .3], [1, "#05081a", 0]]) + defs);
  const schatten = (n, cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${n}-sch)"/>`;
  const stern = (x, y, s, farbe = "#fdf3cf") =>
    `<path d="M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z" fill="${farbe}"/>`;
  // feste Zufallszahlen (jedes Mal dieselbe Zeichnung)
  const zufall = start => { let s = start; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  // Kritzelzeile (unlesbare Schrift) von x0 bis x1 in Höhe y
  const kritzel = (r, x0, x1, y, h = 2.6) => {
    let d = `M${x0} ${y}`, x = x0, auf = 1;
    while (x < x1 - 3) {
      const w = 2.2 + r() * 2.2, hh = (0.9 + r() * h) * auf;
      if (r() < 0.26) { d += `c${(w * 1.4).toFixed(1)} ${(-hh * 1.6).toFixed(1)} ${(-w * .6).toFixed(1)} ${(-hh * 1.6).toFixed(1)} ${w.toFixed(1)} 0`; auf = 1; }
      else { d += `c${(w * .3).toFixed(1)} ${(-hh).toFixed(1)} ${(w * .7).toFixed(1)} ${(-hh).toFixed(1)} ${w.toFixed(1)} 0`; auf = auf > 0 ? -1 : 1; }
      x += w;
      if (r() < 0.12 && x < x1 - 10) { x += 2.5 + r() * 2; d += `M${x.toFixed(1)} ${y}`; auf = 1; }
    }
    return d;
  };
  const z = {};

  /* ---------- Rom-Saal ---------- */
  z.wachstafel = bild("wt",
    lin("wt-holz", [[0, "#d39a5c"], [.5, "#a8683a"], [1, "#74401e"]]) +
    lin("wt-wachs", [[0, "#5a4030"], [.55, "#3b2a1f"], [1, "#2a1c13"]]) +
    lin("wt-rand", [[0, "#000", .45], [1, "#000", 0]], 0, 0, 0, 1) +
    lin("wt-griffel", [[0, "#f3dc9e"], [.45, "#c9a25a"], [1, "#7d5a26"]], 0, 0, 0, 1),
    `${schatten("wt", 52, 80, 42, 10)}
    <g transform="rotate(-7 50 50)">
      <rect x="16" y="20" width="68" height="58" rx="5" fill="#05081a" opacity=".35" transform="translate(2 3)"/>
      <rect x="16" y="20" width="68" height="58" rx="5" fill="url(#wt-holz)" stroke="${K}" stroke-width="1.6"/>
      <path d="M19.5 74V25.5Q19.5 23.5 21.5 23.5H79" fill="none" stroke="#f2c88e" stroke-width="1.3" opacity=".7" stroke-linecap="round"/>
      <path d="M22 22.5H58M30 76H70M81 30V68M18.4 34V62" stroke="#6b3a1a" stroke-width=".7" opacity=".55" stroke-linecap="round"/>
      <rect x="24" y="28" width="52" height="42" rx="2" fill="url(#wt-wachs)" stroke="${K}" stroke-width="1.3"/>
      <rect x="24.6" y="28.6" width="50.8" height="5" fill="url(#wt-rand)"/>
      <path d="M30 64Q40 50 66 34" stroke="#fff" stroke-width="7" opacity=".05" stroke-linecap="round"/>
      <path d="M44 66Q55 56 70 46" stroke="#fff" stroke-width="3" opacity=".05" stroke-linecap="round"/>
      <circle cx="20" cy="38" r="1.5" fill="${K}"/><circle cx="20" cy="60" r="1.5" fill="${K}"/>
    </g>
    <g transform="translate(63 85) rotate(-42)">
      <path d="M0 -3.4L7 -1.6V1.6L0 3.4Z M7 -1.5H43L52 0L43 1.5H7Z" fill="#05081a" opacity=".35" transform="translate(1.5 3)"/>
      <path d="M0 -3.4L7 -1.6V1.6L0 3.4Z M7 -1.5H43L52 0L43 1.5H7Z" fill="url(#wt-griffel)" stroke="${K}" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M9 -.6H41" stroke="#fff6d8" stroke-width=".7" opacity=".8" stroke-linecap="round"/>
    </g>`);

  /* ---------- Bibliothek ---------- */
  z.kerze = bild("kz",
    rad("kz-schein", [[0, "#ffd77a", .55], [.45, "#ffb84a", .18], [1, "#ffb84a", 0]]) +
    rad("kz-flamme", [[0, "#fffbe6"], [.35, "#ffe27a"], [.75, "#ffa431"], [1, "#e8661c"]], .5, .72, .6) +
    lin("kz-wachs", [[0, "#fffdf6"], [.45, "#f6efdf"], [1, "#cdbd9c"]], 0, 0, 1, 0) +
    lin("kz-messing", [[0, "#fbe39a"], [.4, "#d7a64a"], [1, "#8a5a1c"]], 0, 0, 1, .4) +
    lin("kz-messing2", [[0, "#9a6a24"], [1, "#5e3a10"]], 0, 0, 0, 1),
    `<circle cx="50" cy="22" r="30" fill="url(#kz-schein)"/>
    ${schatten("kz", 50, 86, 36, 7)}
    <path d="M76 78C92 78 94 60 82 59C75 58.5 74 66 79 68" fill="none" stroke="${K}" stroke-width="6" stroke-linecap="round"/>
    <path d="M76 78C92 78 94 60 82 59C75 58.5 74 66 79 68" fill="none" stroke="url(#kz-messing)" stroke-width="3.4" stroke-linecap="round"/>
    <ellipse cx="50" cy="81.5" rx="29" ry="7.5" fill="url(#kz-messing2)" stroke="${K}" stroke-width="1.5"/>
    <ellipse cx="50" cy="78.5" rx="29" ry="7.5" fill="url(#kz-messing)" stroke="${K}" stroke-width="1.5"/>
    <ellipse cx="50" cy="78" rx="22" ry="5" fill="#b9853a"/>
    <path d="M30 77Q38 73.5 50 73.3" fill="none" stroke="#fff3c4" stroke-width="1.1" opacity=".8" stroke-linecap="round"/>
    <path d="M39 78L40.5 67H59.5L61 78Q50 81 39 78Z" fill="url(#kz-messing)" stroke="${K}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M42.6 30V67.5H57.4V30Z" fill="url(#kz-wachs)" stroke="${K}" stroke-width="1.5"/>
    <path d="M44 31.5V65" stroke="#fff" stroke-width="1.6" opacity=".85" stroke-linecap="round"/>
    <path d="M55.6 30.5V40Q55.6 43 54.3 43T53 40V31Z" fill="#efe5cf" stroke="${K}" stroke-width="1" stroke-linejoin="round"/>
    <ellipse cx="50" cy="30" rx="7.4" ry="2.2" fill="#f4ead2" stroke="${K}" stroke-width="1.2"/>
    <ellipse cx="50" cy="67.3" rx="10" ry="2.6" fill="url(#kz-messing)" stroke="${K}" stroke-width="1.3"/>
    <path d="M50 30.5V25.5" stroke="#2b1c10" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M50 6C55.5 13.5 57.8 19.5 56 24C54.6 27.6 45.4 27.6 44 24C42.2 19.5 44.5 13.5 50 6Z" fill="url(#kz-flamme)" stroke="#c7581a" stroke-width=".7"/>
    <path d="M50 15C52.5 19 53 22 51.8 24.3C51 25.6 49 25.6 48.2 24.3C47 22 47.5 19 50 15Z" fill="#fffdf0"/>`);

  // Lochschablone: neun Löcher, Dreieck = oben
  const LOECHER = [[0, 1], [2, 0], [4, 1], [1, 2], [3, 3], [5, 2], [0, 4], [2, 5], [4, 4]];
  z.schablone = bild("sb",
    lin("sb-pappe", [[0, "#ffe68e"], [.5, "#f3c955"], [1, "#d39b26"]]),
    `${schatten("sb", 52, 84, 40, 9)}
    <g transform="rotate(-6 50 50)">
      <rect x="20" y="20" width="60" height="60" rx="2.5" fill="#05081a" opacity=".38" transform="translate(2.5 3.5)"/>
      <rect x="20" y="20" width="60" height="60" rx="2.5" fill="url(#sb-pappe)" stroke="${K}" stroke-width="1.6"/>
      <path d="M22.5 77V24Q22.5 22.5 24 22.5H77" fill="none" stroke="#fff6c8" stroke-width="1.2" opacity=".8" stroke-linecap="round"/>
      <path d="M30 40Q45 37 70 42M28 63Q50 60 74 66" stroke="#c99023" stroke-width=".6" opacity=".35" fill="none"/>
      ${LOECHER.map(([s, r]) => { const x = 27.4 + s * 8.4, y = 29.4 + r * 8.4;
        return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="6" height="6" fill="url(#sb-hg)" stroke="${K}" stroke-width="1"/>` +
          `<path d="M${(x + 6.8).toFixed(1)} ${(y - .3).toFixed(1)}V${(y + 6.8).toFixed(1)}H${(x - .3).toFixed(1)}" fill="none" stroke="#fff3b8" stroke-width=".8" opacity=".9"/>`; }).join("")}
      <path d="M50 22.2L53.6 27.4H46.4Z" fill="#8a4f12" stroke="${K}" stroke-width=".8" stroke-linejoin="round"/>
    </g>`);

  /* ---------- Kabinett ---------- */
  const PAPIER = [[0, "#fffaea"], [.6, "#f3e7c9"], [1, "#dccaa0"]];
  // einmal gefalteter Zettel (Falz links), die obere Hälfte liegt etwas schief, eine Ecke hebt sich
  z.zettel = bild("zt",
    lin("zt-oben", [[0, "#fffcf0"], [.6, "#f3e8cb"], [1, "#ddcba2"]]) +
    lin("zt-unten", [[0, "#e6d7b2"], [1, "#c4ad80"]]) +
    lin("zt-ecke", [[0, "#cdb88e"], [1, "#f6ecd2"]], 0, 0, 1, 1),
    `${schatten("zt", 52, 85, 42, 9)}
    <g transform="translate(50 51) scale(1.12) translate(-50 -50) rotate(-8 50 50)">
      <path d="M26 21L76 23L78 79L28 79Z" fill="#05081a" opacity=".35" transform="translate(2 3)"/>
      <path d="M26 21L76 23L78 79L28 79Z" fill="url(#zt-unten)" stroke="${K}" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M26 21L71 19L73.5 63Q67 66 61 78.5L28 79Z" fill="#3a2a18" opacity=".3" transform="translate(1.5 1.5)"/>
      <path d="M26 21L71 19L73.5 63Q67 66 61 78.5L28 79Z" fill="url(#zt-oben)" stroke="${K}" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M73.5 63Q67 66 61 78.5Q63 68 73.5 63Z" fill="url(#zt-ecke)" stroke="${K}" stroke-width="1" stroke-linejoin="round"/>
      <path d="M26 21Q24.6 50 28 79" fill="none" stroke="${K}" stroke-width="1.6"/>
      <path d="M27.6 23Q26.6 50 29.4 77" fill="none" stroke="#b9a378" stroke-width="1.6" opacity=".7"/>
      <path d="M30 23.6L67 21.6" stroke="#fff" stroke-width="1.2" opacity=".85" stroke-linecap="round"/>
    </g>`);

  z.brief = bild("br",
    lin("br-links", [[0, "#fff8e4"], [1, "#e7d7b0"]], 0, 0, 1, 0) +
    lin("br-rechts", [[0, "#efe1bf"], [.3, "#f8eed6"], [1, "#e9d9b2"]], 0, 0, 1, 0) +
    rad("br-waerme", [[0, "#c47a2c", .22], [1, "#c47a2c", 0]]),
    `${schatten("br", 52, 84, 40, 9)}
    <g transform="rotate(-5 50 50)">
      <path d="M18 18H82V82H18Z" fill="#05081a" opacity=".35" transform="translate(2 3)"/>
      <path d="M18 18H50V82H18Z" fill="url(#br-links)"/>
      <path d="M50 18H82V82H50Z" fill="url(#br-rechts)"/>
      <ellipse cx="50" cy="52" rx="30" ry="26" fill="url(#br-waerme)"/>
      <path d="M18 18H82V82H18Z" fill="none" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M50 18.8V81.2" stroke="#b39d72" stroke-width=".9" opacity=".8"/>
      <path d="M21 21H78" stroke="#fff" stroke-width="1.1" opacity=".7" stroke-linecap="round"/>
      <path d="${(() => { const r = zufall(7); return [29, 38, 47, 56, 65, 74].map((y, i) => kritzel(r, i === 0 ? 31 : 25, i === 5 ? 58 : 75, y)).join(""); })()}"
        fill="none" stroke="#7a4a1e" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round" opacity=".88"/>
    </g>`);

  z.quadrat = bild("qd",
    lin("qd-papier", PAPIER) +
    lin("qd-falz", [[0, "#000", 0], [.5, "#000", 0], [.5, "#6b5530", .12], [1, "#6b5530", 0]], 0, 0, 0, 1) +
    lin("qd-falz2", [[0, "#000", 0], [.5, "#000", 0], [.5, "#6b5530", .1], [1, "#6b5530", 0]], 0, 0, 1, 0),
    `${schatten("qd", 52, 85, 40, 9)}
    <g transform="rotate(5 50 50)">
      <path d="M19 17H81V83H19Z" fill="#05081a" opacity=".35" transform="translate(2 3)"/>
      <path d="M19 17H70L81 28V83H19Z" fill="url(#qd-papier)" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M26 24H74V34H26ZM26 34H31V76H26Z" fill="#e2cf9e" opacity=".75"/>
      <path d="${(() => { let d = ""; for (let i = 0; i <= 10; i++) { const p = (26 + i * 4.8).toFixed(1); d += `M${p} 24V76M26 ${(24 + i * 5.2).toFixed(1)}H74`; } return d; })()}"
        stroke="#7d6640" stroke-width=".6" opacity=".75"/>
      <path d="M19 17H70L81 28V83H19Z" fill="url(#qd-falz)"/>
      <path d="M19 17H70L81 28V83H19Z" fill="url(#qd-falz2)"/>
      <path d="M19.8 50H80.2M50 17.8V82.2" stroke="#a48b5e" stroke-width=".8" opacity=".75"/>
      <path d="M70 17L70 28H81Z" fill="#d9c597" stroke="${K}" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M22 20H66" stroke="#fff" stroke-width="1.1" opacity=".8" stroke-linecap="round"/>
    </g>`);

  const schnoerkel = (x, y, sx, sy) =>
    `<path transform="translate(${x} ${y}) scale(${sx} ${sy})" d="M0 7C0 2 2 0 7 0M2.5 5.5C3 3.5 4.5 2.5 6 3C7 3.4 6.6 5 5.4 4.7" fill="none" stroke="#b8862a" stroke-width="1" stroke-linecap="round"/>`;
  z.karte = bild("kt",
    lin("kt-gold", [[0, "#fff0b0"], [.35, "#e7bd55"], [.7, "#b98426"], [1, "#8a5a14"]]) +
    lin("kt-papier", [[0, "#fffaec"], [1, "#ecdcb4"]]) +
    lin("kt-kordel", [[0, "#e0574a"], [1, "#8e1d18"]], 0, 0, 1, 0),
    `${schatten("kt", 52, 80, 40, 9)}
    <g transform="rotate(-6 50 50)">
      <path d="M50 30C46 20 44 12 40 4M50 30C55 20 58 12 63 3" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/>
      <path d="M50 30C46 20 44 12 40 4M50 30C55 20 58 12 63 3" fill="none" stroke="url(#kt-kordel)" stroke-width="2.2" stroke-linecap="round"/>
      <rect x="17" y="30" width="66" height="44" rx="3.5" fill="#05081a" opacity=".38" transform="translate(2 3)"/>
      <rect x="17" y="30" width="66" height="44" rx="3.5" fill="url(#kt-gold)" stroke="${K}" stroke-width="1.5"/>
      <rect x="21" y="34" width="58" height="36" rx="1.5" fill="url(#kt-papier)" stroke="#8a5a14" stroke-width=".8"/>
      <rect x="23.6" y="36.6" width="52.8" height="30.8" rx="1" fill="none" stroke="#c89a3a" stroke-width=".7"/>
      ${schnoerkel(25.2, 38.2, 1, 1)}${schnoerkel(74.8, 38.2, -1, 1)}${schnoerkel(25.2, 65.8, 1, -1)}${schnoerkel(74.8, 65.8, -1, -1)}
      <circle cx="50" cy="33.4" r="1.9" fill="#3a2410" stroke="#fff0b0" stroke-width=".6"/>
      <path d="${(() => { const r = zufall(23); return [[38, 45], [32, 52], [42, 59]].map(([x, y]) => kritzel(r, x, 70, y, 1.6)).join(""); })()}"
        fill="none" stroke="#4e3320" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M19.5 72V33.5Q19.5 32 21 32H80" fill="none" stroke="#fff6c8" stroke-width="1" opacity=".75" stroke-linecap="round"/>
    </g>`);

  /* ---------- Ausgang ---------- */
  z.stab = bild("st",
    lin("st-holz", [[0, "#f0c78e"], [.3, "#d29a5c"], [.7, "#a7693a"], [1, "#6e3e1c"]], 0, 0, 0, 1) +
    rad("st-ende", [[0, "#f3d4a0"], [1, "#c9945a"]]),
    `${schatten("st", 54, 70, 42, 9)}
    <g transform="translate(51 50) rotate(-35)">
      <path d="M-37 -7H38V7H-37A3 7 0 0 1 -37 -7Z" fill="#05081a" opacity=".35" transform="translate(4 7) rotate(8)"/>
      <path d="M-37 -7H38V7H-37A3 7 0 0 1 -37 -7Z" fill="url(#st-holz)" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M-34 -1.5C-20 -2.5 -8 -.5 4 -1.8S26 -2.6 36 -1.2M-30 2.6C-16 1.8 -2 3.6 10 2.4S28 2.8 36 3.4M-12 -4.2C-4 -5 6 -4.6 14 -5.2" fill="none" stroke="#7a4520" stroke-width=".7" opacity=".6"/>
      <path d="M-34 -4.4H34" stroke="#fff3d8" stroke-width="1.4" opacity=".55" stroke-linecap="round"/>
      <ellipse cx="38" cy="0" rx="3" ry="7" fill="url(#st-ende)" stroke="${K}" stroke-width="1.4"/>
      <ellipse cx="38" cy=".3" rx="1.9" ry="4.4" fill="none" stroke="#a46a35" stroke-width=".6"/>
      <ellipse cx="38" cy=".5" rx=".9" ry="2" fill="none" stroke="#a46a35" stroke-width=".6"/>
    </g>`);

  /* ---------- Mondplaketten (rund, ohne Hintergrund), Licht von rechts ---------- */
  const ANTEIL = [0, .15, .32, .5, .68, .86, 1];   // beleuchteter Anteil der Mondfläche
  for (let p = 1; p <= 6; p++) {
    const n = `md${p}`, r = 34, f = ANTEIL[p];
    const b = Math.abs(1 - 2 * f) * r;              // Halbachse der Schattengrenze (Ellipse)
    const licht = f >= 1 ? `<circle cx="50" cy="50" r="${r}" fill="url(#${n}-licht)"/>`
      : `<path d="M50 ${50 - r}A${r} ${r} 0 0 1 50 ${50 + r}A${b.toFixed(2)} ${r} 0 0 ${f < .5 ? 0 : 1} 50 ${50 - r}Z" fill="url(#${n}-licht)"/>`;
    z[`mond-${p}`] = svg(
      `<circle cx="50" cy="50" r="47.5" fill="url(#${n}-grund)"/>
      <circle cx="50" cy="50" r="46.2" fill="none" stroke="url(#${n}-silber)" stroke-width="3"/>
      <circle cx="50" cy="50" r="43.2" fill="none" stroke="#c9d2e6" stroke-width=".6" opacity=".4"/>
      ${stern(23, 21, 3)}${stern(77, 19.5, 2.2)}${stern(16.5, 70, 2)}${stern(82.5, 74, 2.4)}${stern(11, 46, 1.3)}${stern(50, 10.5, 1.2)}
      <circle cx="50" cy="50" r="${r}" fill="url(#${n}-dunkel)"/>
      ${licht}
      <g fill="#7a6a3a" opacity=".13"><circle cx="62" cy="40" r="4.5"/><circle cx="56" cy="62" r="3.2"/><circle cx="71" cy="57" r="2.4"/><circle cx="40" cy="45" r="3.6"/><circle cx="44" cy="66" r="2.2"/></g>
      <circle cx="50" cy="50" r="${r}" fill="none" stroke="#0d1330" stroke-width="1"/>`,
      rad(`${n}-grund`, [[0, "#2f3f7e"], [.7, "#1d2757"], [1, "#121838"]], .42, .38, .62) +
      lin(`${n}-silber`, [[0, "#ffffff"], [.45, "#c6cedf"], [1, "#6f7891"]]) +
      rad(`${n}-dunkel`, [[0, "#4a5888"], [1, "#2f3b68"]], .4, .4, .65) +
      rad(`${n}-licht`, [[0, "#fff8d8"], [.6, "#ffe9a3"], [1, "#f0cc6e"]], .62, .4, .7));
  }

  /* ---------- Ersatz für die vorhandenen KI-Bilder ---------- */
  // Pergament: spiegelsymmetrisch (das Spiel teilt es in der Mitte)
  z.blatt = (() => {
    const r = zufall(11), links = [];
    for (let i = 1; i < 14; i++) links.push([21 + (i % 3 === 1 ? 1.2 : 0) + r() * 1.2, 16 + i * 5 + r() * 1.5 - .75]);
    const oben = [[44, 15.4], [38, 16.3], [30, 15.2]], unten = [[30, 86.2], [37, 85.2], [44, 86.4]];
    const lpfad = [[50, 15.6], ...oben, [23, 16.5], ...links, [22.5, 85.5], ...unten, [50, 85.6]];
    const rpfad = lpfad.slice().reverse().map(([x, y]) => [100 - x, y]);
    const d = "M" + [...lpfad, ...rpfad].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L") + "Z";
    return bild("bl",
      rad("bl-papier", [[0, "#fbf0d2"], [.65, "#f0dfb4"], [1, "#d9bd84"]], .5, .45, .65) +
      lin("bl-oben", [[0, "#fff", .25], [.35, "#fff", 0]], 0, 0, 0, 1),
      `${schatten("bl", 50, 86, 36, 7)}
      <path d="${d}" fill="#05081a" opacity=".35" transform="translate(0 2.5)"/>
      <path d="${d}" fill="url(#bl-papier)"/>
      <path d="${d}" fill="url(#bl-oben)"/>
      <path d="${d}" fill="none" stroke="#b98b4a" stroke-width="3" opacity=".45" stroke-linejoin="round"/>
      <path d="${d}" fill="none" stroke="#5a3a1a" stroke-width="1.1" stroke-linejoin="round"/>
      <path d="M22 16.5Q25 20 23 23Q21.6 19.5 22 16.5ZM78 16.5Q75 20 77 23Q78.4 19.5 78 16.5ZM22.5 85.5Q25.5 82 23.5 79Q22 82.5 22.5 85.5ZM77.5 85.5Q74.5 82 76.5 79Q78 82.5 77.5 85.5Z" fill="#d9b87a" stroke="#5a3a1a" stroke-width=".7" stroke-linejoin="round"/>
      <path d="M30 36Q40 31 50 35T70 33M28 66Q42 62 50 66T72 64" stroke="#d6b77c" stroke-width=".7" opacity=".6" fill="none" stroke-linecap="round"/>`);
  })();

  z.batterie = bild("bt",
    lin("bt-rot", [[0, "#6e1a12"], [.22, "#c9493a"], [.45, "#a8301f"], [1, "#4e100a"]], 0, 0, 1, 0) +
    lin("bt-band", [[0, "#cdb98a"], [.25, "#f4e8c6"], [.55, "#e2d1a4"], [1, "#9c8558"]], 0, 0, 1, 0) +
    lin("bt-gold", [[0, "#9a6a1e"], [.25, "#f6d47a"], [.6, "#c99a3c"], [1, "#6a4510"]], 0, 0, 1, 0) +
    lin("bt-deckel", [[0, "#d65a48"], [1, "#8a2416"]]),
    `${schatten("bt", 52, 86, 30, 6)}
    <path d="M31 30V80A19 6.5 0 0 0 69 80V30Z" fill="url(#bt-rot)" stroke="${K}" stroke-width="1.6"/>
    <path d="M31 45A19 6.5 0 0 0 69 45V69A19 6.5 0 0 1 31 69Z" fill="url(#bt-band)"/>
    <path d="M31 40.5A19 6.5 0 0 0 69 40.5V43A19 6.5 0 0 1 31 43ZM31 71A19 6.5 0 0 0 69 71V73.5A19 6.5 0 0 1 31 73.5Z" fill="url(#bt-gold)"/>
    <path d="M31 30V80A19 6.5 0 0 0 69 80V30" fill="none" stroke="${K}" stroke-width="1.6"/>
    <path d="M35.5 36V78" stroke="#fff" stroke-width="1.6" opacity=".3" stroke-linecap="round"/>
    <ellipse cx="50" cy="30" rx="19" ry="6.5" fill="url(#bt-deckel)" stroke="${K}" stroke-width="1.5"/>
    <ellipse cx="50" cy="30.3" rx="15.5" ry="4.6" fill="#a9988a"/>
    <ellipse cx="50" cy="30.8" rx="15.5" ry="4.2" fill="#d8c9b2"/>
    ${[42, 58].map(x => `<path d="M${x - 3.4} 31V25.5H${x + 3.4}V31Q${x} 32.6 ${x - 3.4} 31Z" fill="url(#bt-gold)" stroke="${K}" stroke-width="1.1"/>
      <ellipse cx="${x}" cy="31" rx="5.2" ry="1.6" fill="url(#bt-gold)" stroke="${K}" stroke-width="1"/>
      <path d="M${x - 4.6} 25V20.5H${x + 4.6}V25Q${x} 27 ${x - 4.6} 25Z" fill="url(#bt-gold)" stroke="${K}" stroke-width="1.1"/>
      <ellipse cx="${x}" cy="20.5" rx="4.6" ry="1.8" fill="#f7da86" stroke="${K}" stroke-width="1"/>
      <path d="M${x - 2.6} 20.9L${x + 2.6} 20.1" stroke="${K}" stroke-width=".9"/>`).join("")}`);

  // dickes Buch schräg von oben; n = Kürzel, Deckelfarben, extra = Ringe/Riemen auf dem Deckel
  const buch = (n, hell, mittel, dunkel, extra) => bild(n,
    lin(`${n}-deckel`, [[0, hell], [.55, mittel], [1, dunkel]]) +
    lin(`${n}-seiten`, [[0, "#fbf1d6"], [1, "#cdb88c"]], 0, 0, 0, 1),
    `${schatten(n, 52, 78, 42, 11)}
    <g transform="translate(51 59) rotate(-28)"><rect x="-25" y="-30" width="50" height="60" rx="3.5" fill="${dunkel}" stroke="${K}" stroke-width="1.5"/></g>
    <g transform="translate(50.5 55.5) rotate(-28)"><rect x="-23.5" y="-29" width="49" height="58" rx="1.5" fill="url(#${n}-seiten)" stroke="${K}" stroke-width="1"/>
      <path d="M-22 26H24.5M-22 27.6H24.5M23.3 -27V27M21.6 -27V27" stroke="#b49a68" stroke-width=".5"/></g>
    <g transform="translate(50 51) rotate(-28)">
      <rect x="-25" y="-30" width="50" height="60" rx="3.5" fill="url(#${n}-deckel)" stroke="${K}" stroke-width="1.6"/>
      <path d="M-22 26V-25.5Q-22 -27 -20.5 -27H21" fill="none" stroke="#fff" stroke-width="1.2" opacity=".35" stroke-linecap="round"/>
      ${extra}
    </g>`);
  z.morsetabelle = buch("mt", "#d58c4c", "#a9612e", "#6e3816",
    `<rect x="-21" y="-26" width="42" height="52" rx="2" fill="none" stroke="#f3cf98" stroke-width=".8" stroke-dasharray="2.2 1.6" opacity=".9"/>
    <path d="M14 -6H28V6H14Z" fill="#7c3f18" stroke="${K}" stroke-width="1.2"/>
    <path d="M15 -4.6H27" stroke="#c98a52" stroke-width=".7"/>
    <circle cx="18.5" cy="0" r="2.4" fill="#e8c260" stroke="${K}" stroke-width=".9"/>
    <circle cx="17.9" cy="-.6" r=".8" fill="#fff6cf"/>`);
  z.handbuch = buch("hb", "#6d9be0", "#3f6fbd", "#22427e",
    `<rect x="-17" y="-24" width="38" height="48" rx="2" fill="#fff" opacity=".06"/>
    ${[-21, -12.5, -4, 4.5, 13, 21.5].map(y => `<circle cx="-20" cy="${y}" r="1.4" fill="#16264a"/>
      <path d="M-20 ${y}C-22 ${y - 4.5} -31 ${y - 4.5} -31.5 ${y + 1}C-31.8 ${y + 4} -29 ${y + 5} -26.5 ${y + 4.6}" fill="none" stroke="${K}" stroke-width="3.8" stroke-linecap="round"/>
      <path d="M-20 ${y}C-22 ${y - 4.5} -31 ${y - 4.5} -31.5 ${y + 1}C-31.8 ${y + 4} -29 ${y + 5} -26.5 ${y + 4.6}" fill="none" stroke="#d7dde8" stroke-width="1.9" stroke-linecap="round"/>
      <path d="M-22.5 ${y - 2.6}C-25 ${y - 3.6} -28 ${y - 3.6} -29.5 ${y - 2}" fill="none" stroke="#fff" stroke-width=".7" stroke-linecap="round"/>`).join("")}`);

  // Holzscheibe um (50,50): Ring bis Radius 37, Innenscheibe bis 25, dunkle Fuge 24–28 (dort schneidet das Spiel)
  z.scheibe = bild("sc",
    lin("sc-holz", [[0, "#e2a66a"], [.5, "#bb7a44"], [1, "#8a5128"]]) +
    lin("sc-holz2", [[0, "#d99c60"], [.55, "#b6743f"], [1, "#8f5429"]], .2, 0, .8, 1) +
    rad("sc-niete", [[0, "#fff6c4"], [.35, "#e6c157"], [1, "#8a6116"]], .38, .35, .7) +
    `<clipPath id="sc-ring-clip"><path d="M50 13A37 37 0 1 1 49.99 13ZM50 23A27 27 0 1 0 50.01 23Z" clip-rule="evenodd"/></clipPath>` +
    `<clipPath id="sc-innen-clip"><circle cx="50" cy="50" r="25"/></clipPath>`,
    `<circle cx="52.5" cy="53.5" r="37.5" fill="#05081a" opacity=".4"/>
    <circle cx="50" cy="50" r="37" fill="url(#sc-holz)" stroke="${K}" stroke-width="1.6"/>
    <g clip-path="url(#sc-ring-clip)" fill="none" stroke="#7e4720" stroke-width=".8" opacity=".55">
      <path d="M12 30C30 26 60 33 90 26M10 44C30 40 50 48 92 41M10 62C34 58 60 66 90 60M14 76C40 72 62 80 88 74"/>
      <path d="M77 20L71 28M24 80L30 72M15 38L24 41" stroke-width="1.1"/>
    </g>
    <circle cx="50" cy="50" r="35.6" fill="none" stroke="#f4c890" stroke-width="1" opacity=".5" stroke-dasharray="60 200" transform="rotate(170 50 50)"/>
    <circle cx="50" cy="50" r="26.6" fill="#4a2a12" stroke="#2a1608" stroke-width="1.2"/>
    <circle cx="50" cy="50" r="25" fill="url(#sc-holz2)"/>
    <g clip-path="url(#sc-innen-clip)" fill="none" stroke="#7e4720" stroke-width=".8" opacity=".55">
      <path d="M22 36C36 32 52 40 78 33M22 50C38 46 56 54 78 47M24 64C40 60 58 67 78 62M40 44C44 42 48 43 50 45"/>
    </g>
    <circle cx="50" cy="50" r="23.6" fill="none" stroke="#f4c890" stroke-width="1" opacity=".55" stroke-dasharray="40 200" transform="rotate(175 50 50)"/>
    <circle cx="51" cy="51.5" r="5.2" fill="#05081a" opacity=".35"/>
    <circle cx="50" cy="50" r="4.8" fill="url(#sc-niete)" stroke="${K}" stroke-width="1"/>`);

  return z;
})();
