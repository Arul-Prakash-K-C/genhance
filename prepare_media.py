"""Remakes the site's films and captions from the promo videos.
Usage: python prepare_media.py path/to/ffmpeg
The promo talks about the Level 1 books and shows one sum. Those two parts are left out here,
so the film speaks for the whole academy. The promo videos themselves are not changed."""
import pathlib, re, subprocess, sys

HERE = pathlib.Path(__file__).parent
PROMO, OUT = HERE.parent / "genhance-academy-promo", HERE / "public" / "media"
FF, FADE = sys.argv[1], 0.3
PARTS = [(0, 23.3), (29.35, 48.9), (58.2, 77)]  # seconds of the promo that stay
HOLD = 48.3  # the picture of part 2 stops here (the books fade in after it), its sound goes on
FILMS = {"en": "GenHance Abacus Academy Promo", "ta": "GenHance Abacus Academy Promo - Tamil"}

shift, at = [], 0
for a, b in PARTS:
    shift.append(at - a)
    at += b - a - FADE

def graph():
    g = []
    for i, (a, b) in enumerate(PARTS):
        end = HOLD if i == 1 else b
        hold = f",tpad=stop_mode=clone:stop_duration={b - end:.2f}" if end != b else ""
        g.append(f"[0:v]trim={a}:{end},setpts=PTS-STARTPTS{hold},scale=1280:720,fps=30,settb=AVTB,format=yuv420p[v{i}]")
        g.append(f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS[a{i}]")
    for i in (1, 2):
        v, s = ("v0", "a0") if i == 1 else ("vx", "ax")
        o = "x" if i == 1 else "o"
        g.append(f"[{v}][v{i}]xfade=duration={FADE}:offset={PARTS[i][0] + shift[i]:.2f}[v{o}]")
        g.append(f"[{s}][a{i}]acrossfade=d={FADE}[a{o}]")
    return ";".join(g)

def clock(t): return f"{int(t // 3600):02}:{int(t // 60 % 60):02}:{t % 60:06.3f}"

def captions(name, lang):
    out = ["WEBVTT\n"]
    cues = lambda n: re.split(r"\n\s*\n", (PROMO / f"{n}.srt").read_text("utf-8-sig").strip())
    for block, english in zip(cues(name), cues(FILMS["en"])):   # both films have English captions
        when, text = block.splitlines()[1], english.splitlines()[2:]
        t0, t1 = (sum(float(x) * k for x, k in zip(t.strip().replace(",", ".").split(":"), (3600, 60, 1))) for t in when.split("-->"))
        for (a, b), s in zip(PARTS, shift):
            if a <= t0 and t1 <= b:
                out.append(f"{len(out)}\n{clock(t0 + s)} --> {clock(t1 + s)}\n" + "\n".join(text) + "\n")
    (OUT / f"film-{lang}.vtt").write_text("\n".join(out), "utf-8", newline="\n")

jobs = []
for lang, name in FILMS.items():
    captions(name, lang)
    jobs.append(subprocess.Popen([FF, "-v", "error", "-y", "-i", PROMO / f"{name}.mp4", "-filter_complex", graph(), "-map", "[vo]", "-map", "[ao]",
        "-c:v", "libx264", "-preset", "fast", "-crf", "25", "-maxrate", "1500k", "-bufsize", "3000k", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", OUT / f"film-{lang}.mp4"]))
sys.exit(max(j.wait() for j in jobs))
