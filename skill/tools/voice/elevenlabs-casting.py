#!/usr/bin/env python3
"""Voice casting: the hook of the script in several voices, to choose by ear.

Without --generate it lists the candidates (the most used voices of the library in the language and accent
you ask for, plus the ones given with --voice) and the cost in characters; nothing is spent.
With --generate it makes one short sample per voice in a new folder, with casting.json and listen.html to
compare in the browser. Then make the full take with elevenlabs-dialogue.py before animating: the scene
follows the real times of the speech.
"""
import argparse
import base64
import html
import json
from pathlib import Path
import re
import sys
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode

sys.path.insert(0, str(Path(__file__).resolve().parent))
from elevenlabs_common import NO_KEY, api_key, explain, get_json, post_json  # noqa: E402

DIALOGUE = "/v1/text-to-dialogue/with-timestamps?output_format=mp3_44100_128"
MAX_SAMPLE = 400


def hook(script, paragraph):
    paragraphs = [" ".join(p.split()) for p in re.split(r"\n[ \t]*\n", script) if p.strip()]
    if not 1 <= paragraph <= len(paragraphs):
        raise ValueError(f"Choose a paragraph from 1 to {len(paragraphs)}.")
    return paragraphs[paragraph - 1]


def pick_popular(voices, accent, top, gender=None):
    """Voices with the accent asked for, from the most used in the last year to the least."""
    wanted = accent.lower()
    matches = [
        v for v in voices
        if (wanted in (v.get("accent") or "").lower() or wanted in (v.get("locale") or "").lower())
        and (not gender or (v.get("gender") or "").lower() == gender)
    ]
    matches.sort(key=lambda v: v.get("usage_character_count_1y") or 0, reverse=True)
    return [
        {
            "name": v.get("name", "?"),
            "voice_id": v["voice_id"],
            "source": "library",
            "usage_1y": v.get("usage_character_count_1y") or 0,
            "gender": v.get("gender"),
            "age": v.get("age"),
            "use_case": v.get("use_case"),
        }
        for v in matches[:top]
    ]


def slug(name):
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")[:40] or "voice"


def listening_page(text, picks):
    rows = "\n".join(
        f'<li><strong>{html.escape(p["name"])}</strong> <small>({html.escape(p["source"])})</small>'
        f'<br><audio controls preload="none" src="{html.escape(p["file"])}"></audio></li>'
        for p in picks
    )
    return (
        '<!doctype html><meta charset="utf-8"><title>Voice casting</title>'
        '<style>body{font:16px sans-serif;max-width:640px;margin:2rem auto;padding:0 1rem}'
        "li{margin:1rem 0}audio{width:100%}</style>"
        f"<h1>Voice casting</h1><p>{html.escape(text)}</p><ol>{rows}</ol>"
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("script", type=Path, help="Script with paragraphs separated by blank lines")
    parser.add_argument("--paragraph", type=int, default=1, help="Paragraph of the sample (default: the hook)")
    parser.add_argument("--text", help="Sample text instead of the paragraph")
    parser.add_argument("--language", default="en")
    parser.add_argument("--accent", default="", help="Accent or locale of the library (american, british, brazilian, pt-BR); empty for any")
    parser.add_argument("--gender", choices=["female", "male", "neutral"], help="Only voices of this gender")
    parser.add_argument("--top", type=int, default=3, help="How many popular voices from the library")
    parser.add_argument("--voice", action="append", default=[], metavar="NAME=ID", help="Extra voice, such as your own clone")
    parser.add_argument("--model", default="eleven_v3")
    parser.add_argument("--out", type=Path, help="New folder for the samples")
    parser.add_argument("--generate", action="store_true", help="Make the samples and spend credits")
    args = parser.parse_args()
    try:
        text = args.text or hook(args.script.read_text(encoding="utf-8-sig"), args.paragraph)
        if len(text) > MAX_SAMPLE:
            raise ValueError(f"The sample has {len(text)} characters; use up to {MAX_SAMPLE} (only the hook).")
        key, source = api_key()
        if not key:
            parser.error(NO_KEY)
        query = urlencode({"page_size": 100, "language": args.language, "sort": "usage_character_count_1y"})
        picks = pick_popular(get_json("/v1/shared-voices?" + query, key)["voices"], args.accent, args.top, args.gender)
        for item in args.voice:
            name, _, voice_id = item.partition("=")
            if not name or not voice_id:
                raise ValueError("Use --voice NAME=ID.")
            picks.append({"name": name, "voice_id": voice_id, "source": "given"})
        cost = len(text) * len(picks)
        print(f"Sample ({len(text)} characters): {text}")
        for i, p in enumerate(picks, 1):
            usage = f"{p['usage_1y']:,} characters/year" if p.get("usage_1y") else p["source"]
            print(f"  {i}. {p['name']} | {p['voice_id']} | {usage}")
        print(f"Cost: {cost} characters ({len(picks)} voices). Key: {source}.")
        if not args.generate:
            return
        if args.out is None:
            parser.error("Use --out with a new folder for the samples.")
        args.out.mkdir(parents=True, exist_ok=False)
        for i, p in enumerate(picks, 1):
            payload = {"model_id": args.model, "language_code": args.language, "inputs": [{"text": text, "voice_id": p["voice_id"]}]}
            response, request_id = post_json(DIALOGUE, payload, key)
            p["file"] = f"{i:02d}-{slug(p['name'])}.mp3"
            p["request_id"] = request_id
            (args.out / p["file"]).write_bytes(base64.b64decode(response["audio_base64"], validate=True))
        (args.out / "casting.json").write_text(
            json.dumps({"text": text, "model_id": args.model, "voices": picks}, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        (args.out / "listen.html").write_text(listening_page(text, picks), encoding="utf-8")
        print(f"Samples in {args.out}; listen in {args.out / 'listen.html'}.")
    except HTTPError as error:
        parser.exit(1, explain(error) + "\n")
    except FileExistsError:
        parser.exit(1, "The folder already exists. Use a new one.\n")
    except (URLError, TimeoutError):
        parser.exit(1, "The connection failed. Check the account history before repeating.\n")
    except (OSError, ValueError, KeyError) as error:
        parser.exit(1, f"Could not prepare the casting: {error}\n")


if __name__ == "__main__":
    main()
