# fraulambertz.github.io – Tools und Spiele für Schüler

Kleine Lern-Tools und Spiele für Schülerinnen und Schüler einer Gesamtschule (Mathe, Informatik), auf Deutsch.
Statische Seite auf GitHub Pages: https://fraulambertz.github.io – ein Push auf `main` ist nach 1–2 Minuten online.

## Aufbau
- `index.html` – Startseite: eine Kachel (`<a class="tool">`, Emoji + Name) pro Tool.
- `<tool>/index.html` – ein Ordner pro Tool, Name klein ohne Leerzeichen (`morse`, `plusminus`, …).
  Am liebsten eine einzige HTML-Datei; CSS/JS nur bei großen Tools auslagern (`spaceacademy`).
- Kein Build, keine Pakete, kein Server: alles läuft direkt im Browser.
- Ordner nie umbenennen: Die Adressen stehen als QR-Codes auf gedruckten Arbeitsblättern
  (Typst-Repo `/home/dev/typst`).

## Gestaltung
- Übersichtlich, nicht überladen: pro Bildschirm nur das, was gerade gebraucht wird;
  kurze Texte in einfacher Sprache; große Schrift und Schaltflächen.
- Muss auf Handy, Tablet und Laptop funktionieren (auch mit Touch).
- Neues Tool → Kachel auf der Startseite ergänzen.

## Testen
- `python3 -m http.server 8000` im Repo, dann http://localhost:8000 öffnen; auf JS-Fehler achten.
