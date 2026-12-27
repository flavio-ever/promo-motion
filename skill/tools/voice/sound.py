"""Music and effects from ElevenLabs, described in <project>/sound.json.

  python3 sound.py --plan              plan, status and end date (check BEFORE generating: ads need a paid plan)
  python3 sound.py <project>            what would be generated (free)
  python3 sound.py <project> --generate generates what is missing in music/ and sfx/; existing files are kept

Entries with "synth" instead of "prompt" are free and belong to tools/synth.mjs.
"""
import json
import pathlib
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from urllib.error import HTTPError
from urllib.request import Request, urlopen

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from elevenlabs_common import API, NO_KEY, api_key, explain, get_json  # noqa: E402

KEY, _ = api_key()
if not KEY:
    sys.exit(NO_KEY)
if "--plan" in sys.argv:
    try:
        s = get_json("/v1/user/subscription", KEY)
    except HTTPError as error:
        sys.exit(explain(error))
    except OSError:
        sys.exit("No connection to ElevenLabs.")
    end = s.get("next_character_count_reset_unix")
    print(f"plan {s.get('tier')}, {s.get('status')}; {s.get('character_count')} of {s.get('character_limit')} used; "
          f"cycle until {time.strftime('%Y-%m-%d %H:%M', time.localtime(end)) if end else '?'}")
    if s.get("tier") == "free":
        print("Free plan: do not use the audio in ads, not even after subscribing.")
    sys.exit()

project = pathlib.Path(sys.argv[1])
spec = json.loads((project / "sound.json").read_text())
jobs = [("/v1/music", {"prompt": m["prompt"], "music_length_ms": int(m["seconds"] * 1000)}, project / "music" / f"{n}.mp3")
        for n, m in spec.get("music", {}).items() if "prompt" in m]
jobs += [("/v1/sound-generation", {"text": s["prompt"], "duration_seconds": s["seconds"], "prompt_influence": s.get("influence", .5)},
          project / "sfx" / f"{n}.mp3") for n, s in spec.get("sfx", {}).items() if "prompt" in s]
jobs = [j for j in jobs if not j[2].exists()]


def make(job):
    route, body, out = job
    request = Request(API + route, json.dumps(body).encode(), {"Content-Type": "application/json"})
    request.add_unredirected_header("xi-api-key", KEY)
    try:
        data = urlopen(request, timeout=170).read()
    except HTTPError as error:
        return f"{out.name}: {explain(error)}"
    out.parent.mkdir(exist_ok=True)
    out.write_bytes(data)
    return f"{out.name}: ok"


if "--generate" in sys.argv:
    with ThreadPoolExecutor(4) as pool:
        print("\n".join(pool.map(make, jobs)) or "nothing to make")
else:
    print("\n".join(f"{o.name}: {b.get('prompt') or b.get('text')}" for _, b, o in jobs) or "nothing to make")
