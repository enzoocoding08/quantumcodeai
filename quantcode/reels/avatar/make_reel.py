"""Ein Avatar-Story-Reel aus einer JSON-Datei bauen.

  python make_reel.py examples/barings_de.json --voice none --stills   # Vorschau ohne Sprach-Kontingent
  python make_reel.py examples/barings_de.json                        # fertiges Reel mit Stimme

Ergebnis in out/<name>/: reel.mp4, contact.jpg (oder sheet.jpg bei --stills)
Braucht: Python (numpy, requests, pillow), ffmpeg, Node >= 22, Chrome/Edge/Chromium.
ELEVENLABS_API_KEY aus der Umgebung oder per --env <pfad-zur-.env>.
"""
import argparse
import base64
import json
import os
import shutil
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

KIT = Path(__file__).resolve().parent
SR, FPS = 44100, 30
DEFAULT_VOICE = "EXAVITQu4vr4xnSDxMaL"  # "Sarah"
CHARACTERS = ("fuchs", "bulle", "baer", "hai")
TYPES = ("title", "number", "list", "bars", "line", "outro")

ap = argparse.ArgumentParser()
ap.add_argument("story")
ap.add_argument("--voice", choices=["eleven", "edge", "none"], default="edge")
ap.add_argument("--env", help=".env-Datei mit ELEVENLABS_API_KEY")
ap.add_argument("--stills", action="store_true", help="nur ein Vorschaubild je Szene")
ap.add_argument("--out", default=str(KIT / "out"))
args = ap.parse_args()

cfg = json.loads(Path(args.story).read_text(encoding="utf-8"))
scenes = cfg["scenes"]
if cfg["character"] not in CHARACTERS:
    sys.exit(f"character muss eines von {CHARACTERS} sein")
for i, s in enumerate(scenes):
    if s.get("type") not in TYPES:
        sys.exit(f"Szene {i}: type muss eines von {TYPES} sein")
    if s.get("say_as") and len(s["say_as"].split()) != len(s["say"].split()):
        sys.exit(f"Szene {i}: say_as braucht gleich viele Woerter wie say")
cfg.setdefault("lang", "de")
cfg.setdefault("label", "Figur & Stimme computergeneriert" if cfg["lang"] == "de" else "Character & voice computer-generated")
O = Path(args.out) / cfg["name"]
O.mkdir(parents=True, exist_ok=True)

shown = [s["say"] for s in scenes]
spoken = [s.get("say_as") or s["say"] for s in scenes]
text = " ".join(spoken)
print(f"{len(text)} Zeichen Sprechtext")


def silent_alignment():
    """Geschaetzte Zeiten fuer die Vorschau ohne Sprachausgabe."""
    t, start, end = 0.0, [], []
    for c in text:
        d = .066 if c not in ".:!?" else .30
        start.append(t)
        t += d
        end.append(t)
    return {"characters": list(text), "character_start_times_seconds": start, "character_end_times_seconds": end}


def eleven():
    cache_a, cache_v = O / "alignment.json", O / "voice.mp3"
    if cache_a.exists() and cache_v.exists():
        al = json.loads(cache_a.read_text(encoding="utf-8"))
        if "".join(al["characters"]) == text:
            return al
    import requests
    key = os.environ.get("ELEVENLABS_API_KEY")
    if not key and args.env:
        for line in Path(args.env).read_text(encoding="utf-8").splitlines():
            if line.startswith("ELEVENLABS_API_KEY="):
                key = line.split("=", 1)[1].strip().strip('"')
    if not key:
        sys.exit("ELEVENLABS_API_KEY fehlt (Umgebung oder --env)")
    r = requests.post(
        f"https://api.elevenlabs.io/v1/text-to-speech/{cfg.get('voice_id', DEFAULT_VOICE)}/with-timestamps",
        headers={"xi-api-key": key, "Content-Type": "application/json"},
        json={"text": text, "model_id": "eleven_multilingual_v2",
              "voice_settings": {"stability": 0.4, "similarity_boost": 0.8, "style": 0.3}},
        timeout=180)
    if not r.ok:
        sys.exit(f"ElevenLabs-Fehler {r.status_code}: {r.text[:300]}")
    j = r.json()
    cache_v.write_bytes(base64.b64decode(j["audio_base64"]))
    cache_a.write_text(json.dumps(j["alignment"], ensure_ascii=False), encoding="utf-8")
    return j["alignment"]


def edge():
    """Kostenlose Stimme (Microsoft Edge TTS) mit Wortzeiten -> Zeichen-Alignment wie bei ElevenLabs."""
    cache_a, cache_v = O / "alignment.json", O / "voice.mp3"
    if cache_a.exists() and cache_v.exists():
        al = json.loads(cache_a.read_text(encoding="utf-8"))
        if "".join(al["characters"]) == text:
            return al
    import asyncio
    import certifi
    certifi.where = lambda: os.environ.get("SSL_CERT_FILE", "/root/.ccr/ca-bundle.crt")
    import edge_tts
    voice_name = cfg.get("edge_voice", "de-DE-ConradNeural" if cfg["lang"] == "de" else "en-US-GuyNeural")
    rate = cfg.get("edge_rate", "+0%")

    async def run():
        words = []
        with open(cache_v, "wb") as f:
            async for ch in edge_tts.Communicate(text, voice_name, rate=rate, boundary="WordBoundary").stream():
                if ch["type"] == "audio":
                    f.write(ch["data"])
                elif ch["type"] == "WordBoundary":
                    words.append((ch["offset"] / 1e7, (ch["offset"] + ch["duration"]) / 1e7))
        return words

    wb = asyncio.run(run())
    toks = text.split()
    if len(wb) != len(toks):
        sys.exit(f"Edge-TTS lieferte {len(wb)} Wortzeiten fuer {len(toks)} Woerter")
    chars, st, en = [], [], []
    for k, (tok, (a, b)) in enumerate(zip(toks, wb)):
        for j, c in enumerate(tok):
            chars.append(c)
            st.append(a + (b - a) * j / len(tok))
            en.append(a + (b - a) * (j + 1) / len(tok))
        if k < len(toks) - 1:
            chars.append(" ")
            st.append(b)
            en.append(wb[k + 1][0])
    al = {"characters": chars, "character_start_times_seconds": st, "character_end_times_seconds": en}
    cache_a.write_text(json.dumps(al, ensure_ascii=False), encoding="utf-8")
    return al


if args.voice in ("eleven", "edge"):
    align = eleven() if args.voice == "eleven" else edge()
    speed = float(cfg.get("speed", 1.07))
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(O / "voice.mp3"), "-af", f"atempo={speed}",
                          "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    voice = np.frombuffer(raw, dtype=np.float32).copy()
    voice *= 0.92 / max(1e-6, np.abs(voice).max())
else:
    align, speed = silent_alignment(), 1.0
    voice = np.zeros(int(align["character_end_times_seconds"][-1] * SR), dtype=np.float32)

for k in ("character_start_times_seconds", "character_end_times_seconds"):
    align[k] = [v / speed for v in align[k]]
sents, pos = [], 0
for show, say in zip(shown, spoken):
    words, i = [], pos
    for sw, w in zip(show.split(), say.split()):
        words.append({"w": sw, "s": align["character_start_times_seconds"][i],
                      "e": align["character_end_times_seconds"][i + len(w) - 1]})
        i += len(w) + 1
    sents.append({"s": words[0]["s"], "e": words[-1]["e"], "words": words})
    pos += len(say) + 1

dur = round(len(voice) / SR + 1.3, 2)
n = int(dur * SR)
voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]
hop = SR // FPS
env = np.array([np.sqrt(np.mean(voice[i:i + hop] ** 2) + 1e-12) for i in range(0, n, hop)])
env = np.clip(env / max(1e-3, np.percentile(env, 95)), 0, 1)
(O / "data.js").write_text("const DATA=" + json.dumps(
    {"cfg": cfg, "character": cfg["character"], "sentences": sents, "align": align,
     "env": [round(float(v), 3) for v in env], "fps": FPS, "duration": dur}, ensure_ascii=False) + ";", encoding="utf-8")
for f in ("scene.html", "chars.js"):
    shutil.copy(KIT / "engine" / f, O / f)


def word_time(k, sub):
    for w in sents[k]["words"]:
        if sub.lower() in w["w"].lower():
            return w["s"]
    return sents[k]["s"]


if args.stills:
    times = ",".join(f"{min(dur - .1, s['s'] + (s['e'] - s['s']) * .8):.2f}" for s in sents)
    subprocess.run(["node", str(KIT / "engine" / "render.mjs"), str(O), "stills", times], check=True, timeout=400)
    from PIL import Image
    files = sorted(O.glob("still_*.jpg"))[:len(sents)]
    sheet = Image.new("RGB", (432 * 4, 768 * ((len(files) + 3) // 4)))
    for i, f in enumerate(files):
        sheet.paste(Image.open(f).resize((432, 768)), (432 * (i % 4), 768 * (i // 4)))
    sheet.save(O / "sheet.jpg", quality=90)
    print("Vorschau:", O / "sheet.jpg")
    sys.exit()

# Ton: Musik und Effekte werden selbst erzeugt
hit_words = [(i, s["hit"]) for i, s in enumerate(scenes) if s.get("hit")]
ding_words = [(i, it["at"]) for i, s in enumerate(scenes) if s["type"] == "list" for it in s["items"] if it.get("at")]
numbers = [(i, s) for i, s in enumerate(scenes) if s["type"] in ("number", "line")]
tense_from = sents[numbers[0][0]]["s"] if numbers else dur
tense_to = sents[numbers[0][0]]["e"] if numbers else dur
ticks = [(word_time(i, "") , word_time(i, s["at"]) + .5) for i, s in numbers if s.get("at")]
exec((KIT / "engine" / "audio.py").read_text(encoding="utf-8"))

subprocess.run(["node", str(KIT / "engine" / "render.mjs"), str(O), "video"], check=True, timeout=1500)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(O / "video_noaudio.mp4"), "-i", str(O / "mix.wav"),
                "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-ac", "2", "-c:v", "libx264", "-crf", "24",
                "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", "-shortest",
                str(O / "reel.mp4")], check=True)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(O / "reel.mp4"), "-vf",
                "fps=1/1.7,scale=216:384,tile=8x4", "-frames:v", "1", str(O / "contact.jpg")], check=True)
shutil.rmtree(O / "headless-profile", ignore_errors=True)
print("Fertig:", O / "reel.mp4", f"({dur:.0f} s)")
