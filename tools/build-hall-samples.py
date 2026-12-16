import argparse
import json
import re
import subprocess
import urllib.parse
import urllib.request
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1] / "public"
SAMPLES = ROOT / "samples"
VSCO_REPO = "sgossner/VSCO-2-CE"
VSCO_COMMIT = "440300901dfe9275fd84e0b7763af1f8443ae62e"
VSCO = f"https://raw.githubusercontent.com/{VSCO_REPO}/{VSCO_COMMIT}/"
SSO_REPO = "peastman/sso"
SSO_COMMIT = "32bbdb169aef636b8216029a2e056424ba7c2abb"
SSO = f"https://raw.githubusercontent.com/{SSO_REPO}/{SSO_COMMIT}/"
VERIFIED_AT = "2026-12-16"
NOTE_RE = re.compile(r"(?<![A-Za-z])([A-G])([#b-]?)([0-8])(?!\d)", re.I)
NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
PATCH_SETTINGS = {
    "violin": (.10, .9), "viola": (.10, .9), "cello": (.10, 1.0),
    "bass": (.12, 1.0), "pizz": (.005, .6), "harp": (.005, 2.2),
    "flute": (.06, .6), "piccolo": (.05, .5), "oboe": (.05, .5),
    "clarinet": (.05, .6), "bassoon": (.05, .6), "horn": (.12, 1.0),
    "trumpet": (.03, .6), "trombone": (.06, .8), "tuba": (.08, .9),
    "timpani": (.002, 2.5), "glock": (.002, 2.0), "harpsichord": (.002, .9),
    "piano": (.002, 1.6), "organ": (.15, 1.8), "celesta": (.002, 2.0),
    "choir": (.4, 1.8), "oohs": (.35, 1.6),
}
VSCO_DIRS = {
    "violin": "Strings/Violin Section/susVib/",
    "viola": "Strings/Viola Section/susvib/",
    "cello": "Strings/Cello Section/susvib/",
    "bass": "Strings/Solo Contrabass/SusVib/",
    "flute": "Woodwinds/Flute/susNV/",
    "piccolo": "Woodwinds/Piccolo/Sus/",
    "oboe": "Woodwinds/Oboe/Sus/",
    "clarinet": "Woodwinds/Clarinet/susLong/",
    "bassoon": "Woodwinds/Bassoon/sus/",
    "horn": "Brass/F Horn/sus/",
    "trumpet": "Brass/Trumpet/sus/",
    "trombone": "Brass/Tenor Trombone/sus/",
    "tuba": "Brass/Tuba/sus/",
    "harp": "Strings/Harp/",
    "glock": "Percussion/Glock/",
}


def blob_url(repo, commit, path):
    return f"https://github.com/{repo}/blob/{commit}/{urllib.parse.quote(path, safe='/')}"


def build_provenance(patch, source, file_map, shared_with=None):
    if source == "vsco":
        evidence = [
            {"label": "Repository LICENSE (CC0 1.0 Universal)", "url": blob_url(VSCO_REPO, VSCO_COMMIT, "LICENSE")},
            {"label": "Repository Readme.txt", "url": blob_url(VSCO_REPO, VSCO_COMMIT, "Readme.txt")},
        ]
        attribution = "Versilian Studios (Sam Gossner & Simon Dalzell; sample cutting by Elan Hickler/Soundemote)"
        if patch == "organ":
            evidence.append({"label": "Organ Info.txt", "url": blob_url(VSCO_REPO, VSCO_COMMIT, "Keys/Organ/Info.txt")})
            attribution = "Simon Dalzell (Ivy Audio), redistributed by Versilian Studios LLC"
        elif patch == "piano":
            evidence.append({"label": "Upright Piano Info.txt", "url": blob_url(VSCO_REPO, VSCO_COMMIT, "Keys/Upright Piano/Info.txt")})
            attribution = "Simon Dalzell (Ivy Audio), redistributed by Versilian Studios LLC"
        return {
            "source": "VSCO 2 Community Edition",
            "repository": f"https://github.com/{VSCO_REPO}",
            "branch": "master",
            "commit": VSCO_COMMIT,
            "upstreamVersion": "1.1.0 (master @ 440300901dfe)",
            "license": "CC0-1.0",
            "licenseStatus": "verified",
            "attribution": attribution,
            "verifiedAt": VERIFIED_AT,
            "evidence": evidence,
            "unresolved": None,
            "files": {
                out_path: {
                    "upstreamPath": src_path,
                    "upstreamUrl": blob_url(VSCO_REPO, VSCO_COMMIT, src_path),
                }
                for out_path, src_path in file_map.items()
            },
        }

    evidence = [
        {"label": "Repository LICENSE (CC Sampling Plus 1.0)", "url": blob_url(SSO_REPO, SSO_COMMIT, "LICENSE")},
        {"label": "Repository README.md", "url": blob_url(SSO_REPO, SSO_COMMIT, "README.md")},
    ]
    if patch == "harpsichord":
        evidence.insert(0, {
            "label": "Harpsichord README.md (Public Domain / VCSL)",
            "url": blob_url(SSO_REPO, SSO_COMMIT, "Sonatina Symphonic Orchestra/Harpsichord/README.md"),
        })
        license_text = "Public Domain (per-instrument README); CC-Sampling-Plus-1.0 (repo LICENSE)"
        license_status = "partial"
        attribution = "Versilian Community Sample Library (Flemish Harpsichord), packaged in Sonatina Symphonic Orchestra (peastman/sso)"
        unresolved = (
            "Per-instrument README in peastman/sso declares the Flemish Harpsichord from "
            "Versilian Community Sample Library (https://versilian-studios.com/vcsl) to be in "
            "the public domain, but the repository-level LICENSE is CC Sampling Plus 1.0 and "
            "no separate VCSL licence text is archived in peastman/sso."
        )
    elif patch == "celesta":
        evidence.insert(0, {
            "label": "Celeste README.md (CC0 / Freesound pack 6166)",
            "url": blob_url(SSO_REPO, SSO_COMMIT, "Sonatina Symphonic Orchestra/Samples/Celeste/README.md"),
        })
        license_text = "CC0-1.0 / Public Domain (per-instrument README); CC-Sampling-Plus-1.0 (repo LICENSE)"
        license_status = "partial"
        attribution = "stamperadam (Freesound pack 6166), packaged in Sonatina Symphonic Orchestra (peastman/sso)"
        unresolved = (
            "Per-instrument README in peastman/sso states these samples from "
            "https://freesound.org/people/stamperadam/packs/6166 are in the public domain (CC0), "
            "but the repository-level LICENSE is CC Sampling Plus 1.0 and the original Freesound "
            "pack licence record is not independently archived in peastman/sso."
        )
    else:
        license_text = "CC-Sampling-Plus-1.0 (repo LICENSE; per-file origin unresolved)"
        license_status = "unresolved"
        attribution = "Sonatina Symphonic Orchestra 1.0 (Mattias Westlund; looped by Signal Experiments)"
        unresolved = (
            "No per-instrument licence or origin file exists in Sonatina Symphonic Orchestra/Samples/Chorus/. "
            "The repository README notes that SSO 1.0 combined multiple third-party sources and that "
            "original authors and licences are unknown for some legacy soundfonts; the repository-level "
            "LICENSE is retired Creative Commons Sampling Plus 1.0, which does not grant unrestricted "
            "verbatim redistribution of standalone sample files under CC0."
        )

    record = {
        "source": "Sonatina Symphonic Orchestra",
        "repository": f"https://github.com/{SSO_REPO}",
        "branch": "master",
        "commit": SSO_COMMIT,
        "upstreamVersion": "post-v4.0 (master @ 32bbdb169aef)",
        "license": license_text,
        "licenseStatus": license_status,
        "attribution": attribution,
        "verifiedAt": VERIFIED_AT,
        "evidence": evidence,
        "unresolved": unresolved,
        "files": {
            out_path: {
                "upstreamPath": src_path,
                "upstreamUrl": blob_url(SSO_REPO, SSO_COMMIT, src_path),
            }
            for out_path, src_path in file_map.items()
        },
    }
    if shared_with:
        record["sharedWith"] = shared_with
    return record


def tree(repo, commit, cached_path=None):
    if cached_path:
        data = json.loads(Path(cached_path).read_text(encoding="utf-8"))
    else:
        result = subprocess.check_output(
            ["gh", "api", f"repos/{repo}/git/trees/{commit}?recursive=1"], text=True
        )
        data = json.loads(result)
    if data.get("truncated"):
        raise RuntimeError(f"GitHub tree for {repo}@{commit} is truncated; refusing incomplete inventory.")
    entries = data.get("tree")
    if not isinstance(entries, list) or not any(
        entry.get("type") == "blob" and "/" in entry.get("path", "") for entry in entries
    ):
        raise RuntimeError(
            f"GitHub tree for {repo}@{commit} is not a complete recursive tree (?recursive=1 required)."
        )
    return entries


def midi_for(token):
    match = NOTE_RE.fullmatch(token)
    if not match:
        return None
    letter, accidental, octave = match.groups()
    semitone = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}[letter.upper()]
    semitone += 1 if accidental == "#" else -1 if accidental.lower() in ("b", "-") else 0
    return (int(octave) + 1) * 12 + semitone


def note_in(path):
    match = NOTE_RE.search(Path(path).stem)
    return midi_for("".join(match.groups())) if match else None


def variation(path):
    match = re.search(r"[_-]v(\d+)(?:[_\-.]|$)", path, re.I)
    return int(match.group(1)) if match else 0


def grouped(files, note_fn=note_in):
    result = defaultdict(list)
    for path in files:
        note = note_fn(path)
        if note is not None:
            result[note].append(path)
    return result


def choose_single(files):
    return sorted(files, key=lambda path: (variation(path), "rr1" not in path.lower(), path))[
        len(files) // 2
    ]


def note_files(tree_items, prefix):
    return sorted(
        item["path"] for item in tree_items
        if item["path"].startswith(prefix)
        and item["path"].lower().endswith((".wav", ".flac"))
    )


def make_layer(files_by_note, source, layered=False, choose=None):
    notes = {}
    for note, files in sorted(files_by_note.items()):
        selected = choose(files) if choose else choose_single(files)
        notes[str(note)] = (source, selected)
    return notes


def make_velocity_layers(files_by_note, source):
    soft, loud = {}, {}
    for note, files in sorted(files_by_note.items()):
        ordered = sorted(files, key=lambda path: (variation(path), path))
        soft[str(note)] = (source, ordered[0])
        if len(ordered) > 1:
            loud[str(note)] = (source, ordered[-1])
    return soft, loud


def raw_bytes(source, path):
    url = source + urllib.parse.quote(path, safe="/")
    request = urllib.request.Request(url, headers={"User-Agent": "Hall-sample-builder"})
    error = None
    for attempt in range(3):
        try:
            with urllib.request.urlopen(request, timeout=60) as response:
                return response.read()
        except Exception as exc:
            error = exc
    raise error


def convert(asset):
    patch, note, source, source_path, output_path = asset
    dest = ROOT / urllib.parse.unquote(output_path)
    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.is_file():
        return patch, note, source_path, dest
    audio = raw_bytes(source, source_path)
    subprocess.run(
        [
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", "pipe:0",
            "-af",
            "silenceremove=start_periods=1:start_duration=0.04:start_threshold=-55dB,"
            "atrim=duration=6,afade=t=out:st=5.7:d=0.3",
            "-ac", "1", "-ar", "44100", "-c:a", "libmp3lame", "-b:a", "128k",
            str(dest),
        ],
        input=audio,
        check=True,
    )
    return patch, note, source_path, dest


def main():
    parser = argparse.ArgumentParser(description="Build Hall audio samples and provenance manifest.")
    parser.add_argument("--manifest-only", action="store_true", help="Write manifest.json without downloading or converting audio.")
    parser.add_argument("--vsco-tree", help="Optional cached GitHub tree JSON for sgossner/VSCO-2-CE.")
    parser.add_argument("--sso-tree", help="Optional cached GitHub tree JSON for peastman/sso.")
    args = parser.parse_args()

    vsco_tree = tree(VSCO_REPO, VSCO_COMMIT, args.vsco_tree)
    sso_tree = tree(SSO_REPO, SSO_COMMIT, args.sso_tree)
    patch_layers = {}

    for patch, directory in VSCO_DIRS.items():
        files = note_files(vsco_tree, directory)
        if patch == "harp":
            files = [path for path in files if not path.endswith("KSHarp_G1_mp.wav")]
        if patch in ("violin", "viola", "cello", "bass", "horn"):
            patch_layers[patch] = make_velocity_layers(grouped(files), "vsco")
        else:
            patch_layers[patch] = (make_layer(grouped(files), "vsco"),)

    pizz_files = note_files(vsco_tree, "Strings/Violin Section/Pizz/")
    patch_layers["pizz"] = (make_layer(grouped(pizz_files), "vsco"),)

    timpani = []
    for drum, note in zip(range(1, 6), (42, 54, 56, 53, 61)):
        path = f"Percussion/Timpani/Timpani{drum}_Hit_v3_rr1_Sum.wav"
        timpani.append((note, ("vsco", path)))
    patch_layers["timpani"] = (dict((str(note), sample) for note, sample in timpani),)

    organ_files = note_files(vsco_tree, "Keys/Organ/Loud/")
    organ_notes = {}
    for path in organ_files:
        match = re.search(r"Rode_Man3Open_(\d+)\.wav$", path)
        if match:
            note = 47 + int(match.group(1))
            organ_notes[str(note)] = ("vsco", path)
    patch_layers["organ"] = (organ_notes,)

    piano_files = [
        path for path in note_files(vsco_tree, "Keys/Upright Piano/")
        if "Player_dyn2_rr1_" in path
    ]
    piano_notes = {}
    for path in piano_files:
        match = re.search(r"_(\d+)\.wav$", path)
        if match:
            note = 21 + int(match.group(1)) * 2
            piano_notes[str(note)] = ("vsco", path)
    patch_layers["piano"] = (piano_notes,)

    sso_prefix = "Sonatina Symphonic Orchestra/Samples/"
    harpsi_files = note_files(sso_tree, sso_prefix + "Harpsichord/Sustains/")
    harpsi_groups = grouped(harpsi_files)
    harpsi_notes = {}
    for note, files in harpsi_groups.items():
        region = "Low/" if note < 60 else "High/"
        matching = [path for path in files if f"/{region}" in path]
        harpsi_notes[str(note)] = ("sso", choose_single(matching or files))
    patch_layers["harpsichord"] = (harpsi_notes,)

    celeste_files = [
        path for path in note_files(sso_tree, sso_prefix + "Celeste/")
        if path.endswith("-soft.flac")
    ]
    patch_layers["celesta"] = (make_layer(grouped(celeste_files), "sso"),)

    choir_files = note_files(sso_tree, sso_prefix + "Chorus/")
    choir_notes = make_layer(grouped(choir_files), "sso")
    patch_layers["choir"] = (choir_notes,)

    manifest = {}
    assets = []
    inventory = {}
    choir_file_map = {}
    for patch, layers in patch_layers.items():
        output_layers = []
        file_map = {}
        patch_source = None
        for index, layer in enumerate(layers):
            if not layer:
                continue
            velocity = [0, 76] if len(layers) == 2 and index == 0 else (
                [77, 127] if len(layers) == 2 else [0, 127]
            )
            output_notes = {}
            for note_text, (source, source_path) in layer.items():
                patch_source = source
                note = int(note_text)
                web_note = NOTE_NAMES[note % 12].replace("#", "%23")
                layer_suffix = ("-soft" if index == 0 else "-loud") if len(layers) == 2 else ""
                output_path = f"samples/{patch}/{web_note}{note // 12 - 1}{layer_suffix}.mp3"
                output_notes[note_text] = output_path
                file_map[output_path] = source_path
                assets.append((patch, note, VSCO if source == "vsco" else SSO, source_path, output_path))
            output_layers.append({"vel": velocity, "notes": output_notes})
        attack, release = PATCH_SETTINGS[patch]
        manifest[patch] = {
            "layers": output_layers,
            "attack": attack,
            "release": release,
            "provenance": build_provenance(patch, patch_source, file_map),
        }
        if patch == "choir":
            choir_file_map = file_map
        inventory[patch] = sum(len(layer["notes"]) for layer in output_layers)

    manifest["oohs"] = {
        "layers": [{"vel": [0, 127], "notes": dict(manifest["choir"]["layers"][0]["notes"])}],
        "attack": PATCH_SETTINGS["oohs"][0],
        "release": PATCH_SETTINGS["oohs"][1],
        "provenance": build_provenance("oohs", "sso", choir_file_map, shared_with="choir"),
    }
    inventory["oohs"] = inventory["choir"]

    if not args.manifest_only:
        SAMPLES.mkdir(exist_ok=True)
        failures = []
        with ThreadPoolExecutor(max_workers=8) as pool:
            futures = [pool.submit(convert, asset) for asset in assets]
            for future in as_completed(futures):
                try:
                    patch, note, source_path, dest = future.result()
                    print(f"{patch}: {note} <- {source_path} ({dest.stat().st_size} bytes)")
                except Exception as exc:
                    failures.append(str(exc))
                    print(f"FAILED: {exc}")
        if failures:
            raise SystemExit(f"{len(failures)} sample conversions failed")

        expected = {ROOT / urllib.parse.unquote(asset[-1]) for asset in assets}
        for path in SAMPLES.rglob("*.mp3"):
            if path not in expected and not path.is_relative_to(SAMPLES / "audition"):
                path.unlink()
    (SAMPLES / "manifest.json").write_text(
        json.dumps(manifest, indent=2) + "\n", encoding="utf-8"
    )
    total = sum(path.stat().st_size for path in SAMPLES.rglob("*.mp3"))
    for patch, count in inventory.items():
        size_patch = "choir" if patch == "oohs" else patch
        size = sum(path.stat().st_size for path in (SAMPLES / size_patch).glob("*.mp3"))
        source = "SSO (shared with choir)" if patch == "oohs" else (
            "SSO" if patch in ("harpsichord", "celesta", "choir") else "VSCO 2 CE"
        )
        print(f"INVENTORY {patch}: {source}, {count} notes, {size / 1024:.1f} KiB")
    print(f"TOTAL: {total / (1024 * 1024):.2f} MiB in {len(assets)} samples")
    if total > 60 * 1024 * 1024:
        raise SystemExit("Sample budget exceeded: 60 MiB")


if __name__ == "__main__":
    main()
