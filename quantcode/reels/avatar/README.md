# Avatar-Reels (QuantCode AI)

Tierfigur-Story-Reel (fuchs | bulle | baer | hai) aus einer JSON-Datei, mit Lippensync, Wort-Untertiteln, Grafiken, Musik und Effekten.
Eingebaut aus dem "avatar-reel-kit"; Stimme: kostenlose Edge-TTS (de-DE-ConradNeural) statt ElevenLabs (`--voice edge`, Standard).
Mit ElevenLabs-Key: `--voice eleven`.

## Ablauf
1. Thema waehlen, **jede Zahl belegen** (oder reine Rechenbeispiele ohne Marktdaten). Keine Kursziele/Empfehlungen, keine echten Personen als Figur.
2. `stories/<name>.json` schreiben (Vorlage: `stories/regel72_de.json`; Handle `@quantcode_ai`, Brand `QuantCode AI`, lang `de`).
3. Vorschau: `python make_reel.py stories/<name>.json --voice none --stills --out /tmp/avout` -> `sheet.jpg` pruefen.
4. Rendern: `python make_reel.py stories/<name>.json --voice edge --out /tmp/avout` (~2 Min) -> `reel.mp4`, `contact.jpg`.
5. mp4 nach `docs/content/queue/avatar-<datum>/`, Queue-Item `type: reel` anlegen, pushen, Runner postet.

## Umgebung (Cloud-Container)
`python3 -m venv /tmp/avenv && /tmp/avenv/bin/pip install numpy pillow requests edge-tts` (System-PIL ist kaputt),
Chromium liegt unter /opt/pw-browsers/chromium (Pfad per CHROME_PATH setzen, falls render.mjs ihn nicht findet); `--no-sandbox` ist eingebaut.
Edge-TTS braucht SSL_CERT_FILE=/root/.ccr/ca-bundle.crt (macht make_reel.py selbst).

## Rotation im Feed
Avatar-Reel (ca. alle 3 Tage) im Wechsel mit Pexels-Reel/-Bild und den Text-Karten-Posts. Siehe STAGING.md.
