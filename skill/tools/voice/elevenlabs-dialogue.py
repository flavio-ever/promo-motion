#!/usr/bin/env python3
"""Prepare or make a voice take with ElevenLabs Text to Dialogue."""

import argparse
import base64
import hashlib
import json
from pathlib import Path
import re
import sys
from urllib.error import HTTPError, URLError

sys.path.insert(0, str(Path(__file__).resolve().parent))
from elevenlabs_common import NO_KEY, api_key, explain, post_json  # noqa: E402


ENDPOINT = "/v1/text-to-dialogue/with-timestamps?output_format=mp3_44100_128"
MAX_CHARACTERS = 2_000


def assignments(items, label):
    result = {}
    for item in items:
        key, _, value = item.partition("=")
        if not key or not value or key in result:
            raise ValueError(f"{label} invalid or repeated: use NAME=VALUE.")
        result[key] = value
    return result


def prepare(script, first, through, speakers, voices, model, language="en"):
    paragraphs = [" ".join(part.split()) for part in re.split(r"\n[ \t]*\n", script) if part.strip()]
    count = len(paragraphs)
    last = through if through is not None else count
    if not 1 <= first <= last <= count:
        raise ValueError(f"Choose a range from 1 to {count} paragraphs of the script.")
    paragraph_numbers = {str(index) for index in range(1, count + 1)}
    for number in speakers:
        if number not in paragraph_numbers:
            raise ValueError(f"There is no such paragraph to give a voice to: {number}.")

    inputs = [
        {"paragraph": number, "speaker": speakers.get(str(number), "narrator"), "text": text}
        for number, text in enumerate(paragraphs[first - 1:last], first)
    ]
    characters = sum(len(line["text"]) for line in inputs)
    if characters > MAX_CHARACTERS:
        raise ValueError(f"The take has {characters} characters. Choose up to {MAX_CHARACTERS} per take.")
    return {
        "model_id": model,
        "language_code": language,
        "characters": characters,
        "inputs": [{**line, "voice_id": voices.get(line["speaker"])} for line in inputs],
    }


def create_dialogue(plan, key):
    payload = {name: plan[name] for name in ("model_id", "language_code")}
    payload["inputs"] = [
        {"text": line["text"], "voice_id": line["voice_id"]} for line in plan["inputs"]
    ]
    return post_json(ENDPOINT, payload, key)


def save_take(output, plan, script_hash, key):
    # Reserve a distinct take before the paid request so two invocations cannot share it.
    output.mkdir(parents=True, exist_ok=False)
    try:
        response, request_id = create_dialogue(plan, key)
        audio = base64.b64decode(response.pop("audio_base64"), validate=True)
        if not audio:
            raise ValueError("ElevenLabs returned empty audio.")
        (output / "voice.mp3").write_bytes(audio)
        (output / "timing.json").write_text(
            json.dumps(response, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
        (output / "take.json").write_text(
            json.dumps({
                **plan,
                "request_id": request_id,
                "script_sha256": script_hash,
                "voice_sha256": hashlib.sha256(audio).hexdigest(),
            }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
    finally:
        if not any(output.iterdir()):
            output.rmdir()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("script", type=Path, help="Script with paragraphs separated by blank lines")
    parser.add_argument("--from", dest="first", type=int, default=1, help="First paragraph of the take")
    parser.add_argument("--through", type=int, help="Last paragraph of the take")
    parser.add_argument("--speaker", action="append", default=[], metavar="PARAGRAPH=ROLE")
    parser.add_argument("--voice", action="append", default=[], metavar="ROLE=ID")
    parser.add_argument("--model", default="eleven_v3")
    parser.add_argument("--language", default="en", help="Language of the speech: en, pt, es...")
    parser.add_argument("--out", type=Path, help="New folder for the take")
    parser.add_argument("--generate", action="store_true", help="Send the text to ElevenLabs and spend credits")
    args = parser.parse_args()

    try:
        script = args.script.read_bytes()
        plan = prepare(
            script.decode("utf-8-sig").replace("\r\n", "\n"), args.first, args.through,
            assignments(args.speaker, "Role"), assignments(args.voice, "Voice"), args.model, args.language,
        )
        if not args.generate:
            print(json.dumps(plan, ensure_ascii=False, indent=2))
            return

        if args.out is None:
            parser.error("Use --out with a new folder to save the take.")
        missing = sorted({line["speaker"] for line in plan["inputs"] if not line["voice_id"]})
        if missing:
            parser.error("Say --voice ROLE=ID for: " + ", ".join(missing))
        if len({line["voice_id"] for line in plan["inputs"]}) > 10:
            parser.error("ElevenLabs accepts up to 10 different voices per take.")
        key, _ = api_key()
        if not key:
            parser.error(NO_KEY)
        save_take(args.out, plan, hashlib.sha256(script).hexdigest(), key)
        print(f"Take saved in {args.out}.")
    except HTTPError as error:
        parser.exit(1, explain(error) + "\n")
    except FileExistsError:
        parser.exit(1, "The folder of the take already exists. Use a new one.\n")
    except (URLError, TimeoutError):
        parser.exit(1, "The connection failed. Check the account history before generating again.\n")
    except (OSError, ValueError, KeyError) as error:
        parser.exit(1, f"Could not prepare or save the take: {error}\n")


if __name__ == "__main__":
    main()
