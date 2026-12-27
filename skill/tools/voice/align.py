# /// script
# requires-python = ">=3.10"
# dependencies = ["faster-whisper>=1.1", "numpy"]
# ///
"""Listens to a finished voice and finds the time of each word: writes timing.json. It does not create a voice.

For a voice you (or an actor) recorded, and to check ElevenLabs, which sometimes returns times that are too early.

  uv run align.py <recording> <script.txt> --out <new folder> [--model small] [--language pt]
  uv run align.py <audio or video>              only prints what is said, with the times

Everything runs on your computer; the audio does not leave it. The first run downloads the speech model.
The caption keeps the words of the script. A word the model did not recognize gets an estimated time and is listed for you to check.
Without --language, the model finds out the language by itself; say it when the recording is short.
"""
import argparse
import difflib
import json
from pathlib import Path
import re
import shutil
import subprocess
import unicodedata


def norm(word):
    return re.sub(r"[^\w]", "", unicodedata.normalize("NFD", word).encode("ascii", "ignore").decode().lower())


def align(script_words, heard):
    """[(start, end, sure)] for each script word; heard = [(text, start, end)]."""
    times = [None] * len(script_words)
    a, b = [norm(w) for w in script_words], [norm(w[0]) for w in heard]
    for kind, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if kind == "equal":
            for k in range(i2 - i1):
                times[i1 + k] = (*heard[j1 + k][1:], True)
        elif kind == "replace":  # same stretch of speech, other spelling ("480 reais"): share it by word length
            start, end, size = heard[j1][1], heard[j2 - 1][2], sum(len(w) for w in script_words[i1:i2])
            for k in range(i1, i2):
                stop = start + (end - heard[j1][1]) * len(script_words[k]) / size
                times[k], start = (start, stop, i2 - i1 == j2 - j1), stop
    for i, t in enumerate(times):
        if t is None:
            before = times[i - 1][1] if i else 0.0
            after = next((x[0] for x in times[i + 1:] if x), before + 0.3)
            times[i] = (before, max(before + 0.05, min(after, before + 0.3)), False)
    return times


def onset(times, first_words, pcm, numpy):
    """The model may start a sentence inside the pause before it. Move it to where the sound really begins."""
    step = 160  # 10 ms
    level = numpy.sqrt(numpy.convolve(numpy.frombuffer(pcm, numpy.float32) ** 2, numpy.ones(step) / step, "same")[::step])
    loud = level > 0.0125  # about -38 dB
    for i in first_words:
        start, end, sure = times[i]
        a = max(0, int(start * 100) - 5)
        pause = next((k for k in range(a, min(a + 30, len(loud) - 20)) if not loud[k:k + 20].any()), None)
        if pause is None:
            continue
        back = next((k for k in range(pause, len(loud)) if loud[k]), None)
        limit = times[i + 1][1] if i + 1 < len(times) else end + 1
        if back is not None and start < back / 100 < limit:
            start = back / 100
            times[i] = (start, max(end, start + 0.06), sure)
            if i + 1 < len(times) and times[i + 1][0] < times[i][1]:
                times[i + 1] = (min(times[i][1], times[i + 1][1] - 0.05), *times[i + 1][1:])


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("audio", type=Path)
    p.add_argument("script", type=Path, nargs="?")
    p.add_argument("--out", type=Path)
    p.add_argument("--model", default="small")
    p.add_argument("--language")
    args = p.parse_args()
    from faster_whisper import WhisperModel
    import numpy

    if args.script and not args.out:
        p.error("Use --out with a new folder.")
    paragraphs = [" ".join(x.split()) for x in re.split(r"\n[ \t]*\n", args.script.read_text(encoding="utf-8-sig") if args.script else "") if x.strip()]
    words = [w for x in paragraphs for w in x.split()]
    model = WhisperModel(args.model, device="cpu", compute_type="int8")
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", str(args.audio), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                         check=True, capture_output=True).stdout
    segments, _ = model.transcribe(numpy.frombuffer(pcm, numpy.float32), language=args.language, word_timestamps=True, beam_size=5,
                                   condition_on_previous_text=False)
    segments = list(segments)
    if not args.script:
        print("\n".join(f"{s.start:6.1f}  {s.text.strip()}" for s in segments) or "No speech recognized.")
        return
    heard = [(w.word.strip(), w.start, w.end) for s in segments for w in s.words if norm(w.word)]
    if not heard:
        p.exit(1, "No speech recognized in the recording.\n")
    times = align(words, heard)
    onset(times, [i for i in range(len(words)) if i == 0 or re.search(r"[.?!…][\"”]?$", words[i - 1])], pcm, numpy)
    chars, starts, ends, voice, index = [], [], [], [], 0
    for n, paragraph in enumerate(paragraphs):
        first, items = len(chars), paragraph.split()
        for k, word in enumerate(items):
            start, end, _ = times[index]
            for c in range(len(word)):
                chars.append(word[c])
                starts.append(round(start + (end - start) * c / len(word), 3))
                ends.append(round(start + (end - start) * (c + 1) / len(word), 3))
            index += 1
            if k < len(items) - 1:
                chars.append(" ")
                starts.append(ends[-1])
                ends.append(ends[-1])
        voice.append({"voice_id": None, "start_time_seconds": starts[first], "end_time_seconds": ends[-1],
                      "character_start_index": first, "character_end_index": len(chars), "dialogue_input_index": n})
    args.out.mkdir(parents=True, exist_ok=False)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(args.audio), "-ac", "1", "-b:a", "192k", str(args.out / "voice.mp3")], check=True)
    (args.out / "timing.json").write_text(json.dumps({"alignment": {"characters": chars, "character_start_times_seconds": starts,
                                          "character_end_times_seconds": ends}, "voice_segments": voice}, ensure_ascii=False))
    take = args.audio.parent / "take.json"
    if take.exists():  # AI voice: keep who spoke each line
        shutil.copy(take, args.out / "take.json")
    else:
        (args.out / "origin.json").write_text(json.dumps({"origin": f"Own recording, aligned with whisper {args.model}"}, ensure_ascii=False))
    doubt = [f'{w} ({t[0]:.1f}s)' for w, t in zip(words, times) if not t[2]]
    print(f"{len(words)} words, {len(words) - len(doubt)} recognized." + (" Check: " + ", ".join(doubt) if doubt else ""))


if __name__ == "__main__":
    main()
