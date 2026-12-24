"""Build and verify a local-only UTS 0.10.0 Beta candidate with Python stdlib."""
import argparse
import hashlib
import http.server
import json
import pathlib
import shutil
import threading
import urllib.request
import zipfile
from functools import partial

ROOT = pathlib.Path(__file__).resolve().parent.parent
VERSION = "0.10.0-beta"
FILES = [
    "game.js", "audio.js",
    "art/pixels.js", "art/crew.js", "art/pilot-sprite.js",
    "art/pilot-gemini.png", "art/ocean.js", "art/buildings.js",
    "fonts/kufi.woff",
    "slice/index.html", "slice/practice.html", "slice/qa.html", "slice/benchmark.html",
    "slice/slice.css", "slice/game.js", "slice/voyage.js", "slice/cast.js",
    "slice/voyage-art.js", "slice/world-art.js", "slice/art.js",
    "slice/story-cards.js", "slice/chapters.js", "slice/app.js", "slice/practice.js",
    "slice/alpha-routes.js", "slice/qa.js", "slice/benchmark.js",
    "slice/test.cjs", "slice/alpha-test.cjs", "slice/browser-qa.cjs", "slice/input-route.cjs",
    "slice/README.md", "slice/LOCAL-PLAY.txt", "slice/HAT-005.md",
]
def digest(data):
    return hashlib.sha256(data).hexdigest()

def build(dest, payload):
    with zipfile.ZipFile(dest, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for name, data in sorted(payload.items()):
            entry = zipfile.ZipInfo(name, (2026, 12, 24, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            z.writestr(entry, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("output", type=pathlib.Path)
    parser.add_argument("extract", type=pathlib.Path)
    parser.add_argument("--commit", required=True)
    args = parser.parse_args()
    out = args.output.resolve()
    extracted = args.extract.resolve()
    out.mkdir(parents=True, exist_ok=True)
    if extracted.exists():
        raise RuntimeError("Extraction directory must not exist")
    if len(FILES) != len(set(FILES)):
        raise RuntimeError("Duplicate allowlist entry")
    payload = {}
    for name in FILES:
        src = ROOT / name
        if not src.is_file() or src.is_symlink():
            raise RuntimeError("Missing or symlinked required file: " + name)
        payload[name] = src.read_bytes()
    payload["LOCAL-PLAY.txt"] = payload["slice/LOCAL-PLAY.txt"]
    # Preserve any existing attribution/license notices in the asset directories.
    for folder in ("art", "fonts"):
        for src in sorted((ROOT / folder).iterdir()):
            if src.is_file() and not src.is_symlink() and src.name.upper().startswith(("LICENSE", "COPYING", "NOTICE", "OFL")):
                payload[src.relative_to(ROOT).as_posix()] = src.read_bytes()
    manifest = {name: digest(data) for name, data in sorted(payload.items())}
    payload["MANIFEST.sha256"] = "".join(f"{sha}  {name}\n" for name, sha in manifest.items()).encode()
    archive = out / "UTS-P03-0.10.0-local.zip"
    second = out / ".repeat.zip"
    build(archive, payload)
    build(second, payload)
    sha = digest(archive.read_bytes())
    if sha != digest(second.read_bytes()):
        raise RuntimeError("Non-reproducible package")
    second.unlink()
    with zipfile.ZipFile(archive) as z:
        if z.testzip() is not None or sorted(z.namelist()) != sorted(payload):
            raise RuntimeError("Invalid archive")
        z.extractall(extracted)
    for name, data in payload.items():
        if digest((extracted / name).read_bytes()) != digest(data):
            raise RuntimeError("Extraction mismatch: " + name)
    with http.server.ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(extracted))) as server:
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            origin = f"http://127.0.0.1:{server.server_port}/"
            for name, data in payload.items():
                with urllib.request.urlopen(origin + name, timeout=5) as response:
                    if response.status != 200 or digest(response.read()) != digest(data):
                        raise RuntimeError("HTTP mismatch: " + name)
            with urllib.request.urlopen(origin + "slice/", timeout=5) as response:
                if response.read() != payload["slice/index.html"]:
                    raise RuntimeError("Default launch path mismatch")
        finally:
            server.shutdown()
            thread.join()
    report = {
        "status": "PASS", "version": VERSION, "commit": args.commit,
        "archive": archive.name, "bytes": archive.stat().st_size, "sha256": sha,
        "files": len(payload), "verified_file_hashes": len(payload),
        "http_responses_verified": len(payload) + 1, "repeat_build_equal": True,
        "archive_crc": "PASS", "scope": "local package integrity and loopback HTTP only",
    }
    (out / "UTS-P03-0.10.0-local.zip.sha256").write_text(f"{sha}  {archive.name}\n")
    (out / "package-qualification.json").write_text(json.dumps(report, indent=2) + "\n")
    print("PACKAGE_QUALIFICATION " + json.dumps(report))

if __name__ == "__main__":
    main()
