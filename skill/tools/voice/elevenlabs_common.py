"""ElevenLabs key and calls shared by the voice tools.

The key is never printed. It is looked for in the ELEVENLABS_API_KEY variable, in the `.env` of the current
folder and in ~/.config/promo-motion/elevenlabs.env. Keep `.env` out of version control (this repository ignores it).
"""
import json
import os
from pathlib import Path
from urllib.request import Request, urlopen

API = "https://api.elevenlabs.io"
NO_KEY = """ElevenLabs key not found. To connect:
  1. Create the key at https://elevenlabs.io/app/developers/api-keys
  2. Save it in ~/.config/promo-motion/elevenlabs.env, in one line: ELEVENLABS_API_KEY=your-key
  3. Test it, without spending credits: python3 sound.py --plan
It also works without an account: recorded voice (align.py) and music from the synthesizer."""


def explain(error):
    """The reason ElevenLabs itself gives (key, permission, credits, plan)."""
    try:
        detail = json.loads(error.read()).get("detail")
        reason = detail.get("message") if isinstance(detail, dict) else detail
    except (ValueError, OSError, AttributeError):
        reason = None
    return f"ElevenLabs answered HTTP {error.code}: {reason or 'no explanation; check key, permissions and credits.'}"


def _read_key(path):
    try:
        lines = Path(path).read_text(encoding="utf-8").splitlines()
    except OSError:
        return None
    for line in lines:
        name, sep, value = line.strip().partition("=")
        if sep and name.strip().removeprefix("export ").strip() == "ELEVENLABS_API_KEY":
            value = value.strip().strip('"').strip("'")
            if value:
                return value
    return None


def key_sources(cwd=None):
    return [Path(cwd or os.getcwd()) / ".env",
            Path.home() / ".config" / "promo-motion" / "elevenlabs.env"]


def api_key(cwd=None):
    """Returns (key, source) without showing the value; (None, None) when there is no key."""
    key = os.getenv("ELEVENLABS_API_KEY")
    if key:
        return key, "environment"
    for path in key_sources(cwd):
        key = _read_key(path)
        if key:
            return key, str(path)
    return None, None


def get_json(path, key, timeout=60):
    request = Request(API + path)
    request.add_unredirected_header("xi-api-key", key)
    with urlopen(request, timeout=timeout) as response:
        return json.load(response)


def post_json(path, payload, key, timeout=120):
    request = Request(API + path, json.dumps(payload).encode(), {"Content-Type": "application/json"})
    request.add_unredirected_header("xi-api-key", key)
    with urlopen(request, timeout=timeout) as response:
        return json.load(response), response.headers.get("request-id")
