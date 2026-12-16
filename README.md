# Golden Gate Flight

3D-Flugsimulator im Browser: Fliege ein Propellerflugzeug, einen Jet oder ein Passagierflugzeug
über die Bucht von San Francisco, unter und über der Golden Gate Bridge, zur Bay Bridge, nach Alcatraz und Oakland.
Läuft am PC (Tastatur) und am iPad (Touch). Nur Flugzeuge, keine Autos.

## Starten

Einfach `index.html` im Browser öffnen (am besten Chrome, Edge, Firefox oder Safari).
Es werden keine Pakete und kein Build-Schritt gebraucht, `three.js` liegt unter `lib/`.

## Steuerung

| Aktion | PC | iPad |
|---|---|---|
| Nase hoch / runter | W / S (lange halten = Looping) | rechter Stick hoch / runter |
| Zur Seite lenken | A / D | rechter Stick seitlich |
| Rollen (Tricks) | Q / E | Tasten ◀ ▶ |
| Flügel gerade | Leertaste | Taste „Gerade“ |
| Gas | R / F oder Zifferntasten 0–9 | Regler links |
| Turbo | Shift oder T | Taste „Turbo“ |
| Kamera | C | Taste „Kamera“ |
| Neustart / Menü | N / Esc | Tasten oben rechts |

Im Startmenü wählst du Flugzeug, Tageszeit (Morgen, Mittag, Abend, Nacht), Wetter (klar, wolkig, Nebel) und Gerät.

## Grafik

Alle Oberflächen laufen über eigene Shader (keine three.js-Standardmaterialien):

- Himmelsmodell mit Tageszeit und Wetter, Wolken, Sterne und Mond
- Dunst nach Entfernung (Luftperspektive), passend zur Himmelsfarbe
- filmische Tonwertkurve mit Dithering
- weiche Schatten aus einer eigenen Sonnen-Tiefenkarte
- prozedurale Oberflächen: Gelände, Fassaden mit Fenstern (nachts beleuchtet), Bäume, Fahrbahn, Lack, Glas
- Wasser mit Wellen, Himmelsspiegelung und Sonnenglitzern
- adaptive Auflösung: sinkt bei Ruckeln, steigt bei Reserve

Das Gelände ist aus Formeln erzeugt und nur an die echte Geografie angelehnt, keine Kartendaten.

## Auf GitHub veröffentlichen

1. Auf github.com ein neues Repository anlegen (z. B. `golden-gate-flight`), ohne README.
2. Im Projektordner:
   ```
   git init
   git add .
   git commit -m "Golden Gate Flight"
   git branch -M main
   git remote add origin https://github.com/DEIN-NAME/golden-gate-flight.git
   git push -u origin main
   ```
   Alternativ im Browser: Repository öffnen, „Add file“ → „Upload files“ und alle Dateien samt Ordner `lib` hineinziehen.
3. Spielbar machen mit GitHub Pages: Repository → Settings → Pages → „Deploy from a branch“ → Branch `main`, Ordner `/ (root)`.
   Nach ein bis zwei Minuten läuft das Spiel unter `https://DEIN-NAME.github.io/golden-gate-flight/`.

## Lizenz

Der Spielcode steht unter der MIT-Lizenz (siehe `LICENSE`). `lib/three.min.js` ist three.js r128 (MIT-Lizenz, © three.js authors).
