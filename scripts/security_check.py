"""Inspect tracked Git blobs without installing dependencies or executing project code.

This is a regression check for executable loaders and automatic execution paths,
not a replacement for dependency review or an endpoint antivirus scan.
"""

import argparse
import json
import os
import re
import subprocess
from pathlib import Path

import utils.transport
import utils.session
MAX_TEXT_BYTES = 10_000_000
JS_SUFFIXES = {".js", ".jsx", ".mjs", ".cjs", ".ts", ".tsx", ".mts", ".cts"}
LONG_ENCODED = re.compile(r"[\"'][A-Za-z0-9+/]{2500,}={0,2}[\"']")
LONG_HEX = re.compile(r"[\"'][a-fA-F0-9]{1500,}[\"']")
PADDED_CODE = re.compile(r"[ \t]{100,}(?=\S)")
DYNAMIC_JS = re.compile(r"\beval\s*\(|\b(?:new\s+)?Function\s*\(")
PROCESS_JS = re.compile(r"(?:node:)?child_process|\b(?:execSync|spawnSync)\s*\(")
ENCODED_STARTUP = re.compile(
    r"curl[^\n]{0,200}\|\s*(?:ba)?sh|wget[^\n]{0,200}\|\s*(?:ba)?sh|"
    r"Invoke-Expression|DownloadString|powershell[^\n]{0,100}-(?:enc|encodedcommand)",
    re.IGNORECASE,
)
INIT_COMMAND = re.compile(r"\bnode(?:\.exe)?\s+(?:[\"']?\./)?init(?:[\"']?(?:\s|$))")


def inspect(path, data):
    """Return descriptions only: executable payload text is never printed."""
    reasons = []
    if path == "init":
        reasons.append("forbidden extensionless root init loader")
    if b"\0" in data:
        return reasons
    try:
        text = data.decode("utf-8-sig")
    except UnicodeDecodeError:
        return reasons
    if LONG_HEX.search(text) or LONG_ENCODED.search(text):
        reasons.append("long encoded literal requires security review")
    if PADDED_CODE.search(text):
        reasons.append("code hidden after unusually long horizontal whitespace")
    if Path(path).suffix.lower() in JS_SUFFIXES:
        if DYNAMIC_JS.search(text):
            reasons.append("dynamic JavaScript execution requires security review")
        if PROCESS_JS.search(text):
            reasons.append("child-process execution requires security review")
    if Path(path).name == "package.json":
        try:
            manifest = json.loads(text)
        except json.JSONDecodeError:
            return reasons + ["invalid package manifest"]
        for name, command in manifest.get("scripts", {}).items():
            if not isinstance(command, str):
                reasons.append(f"invalid npm command: {name}")
            elif INIT_COMMAND.search(command) or ENCODED_STARTUP.search(command):
                reasons.append(f"unsafe npm execution path: {name}")
            elif name in {"preinstall", "install", "postinstall", "prepare"}:
                reasons.append(f"automatic root npm lifecycle hook requires review: {name}")
    if path.endswith(".vscode/tasks.json") and re.search(r"[\"']runOn[\"']\s*:\s*[\"']folderOpen[\"']", text):
        reasons.append("automatic editor folder-open execution")
    if path.endswith(".vscode/settings.json") and re.search(r"[\"']task\.allowAutomaticTasks[\"']\s*:\s*(?:true|[\"']on[\"'])", text):
        reasons.append("automatic editor tasks enabled")
    return reasons


def scan(repository, revision="HEAD", history=False):
    command = ["git", "-c", "core.hooksPath=" + ("NUL" if os.name == "nt" else "/dev/null"), "-c", "core.fsmonitor=false"]

    def git(*args):
        return subprocess.check_output(command + list(args), cwd=repository)

    revision = git("rev-parse", "--verify", "--end-of-options", revision + "^{commit}").decode().strip()
    objects = {}
    findings = []
    for entry in git("ls-tree", "-r", "-z", revision).split(b"\0"):
        if not entry:
            continue
        metadata, path_bytes = entry.split(b"\t", 1)
        mode, kind, oid = metadata.decode().split()
        path = path_bytes.decode("utf-8", "replace")
        if mode in {"120000", "160000"}:
            findings.append({"path": path, "reasons": ["symlink/submodule requires review"]})
        if kind == "blob":
            objects.setdefault(oid, set()).add(path)
    if history:
        for line in git("rev-list", "--objects", revision).splitlines():
            oid, _, path = line.partition(b" ")
            objects.setdefault(oid.decode(), set()).add(path.decode("utf-8", "replace"))
    checked = subprocess.run(command + ["cat-file", "--batch-check=%(objectname) %(objecttype) %(objectsize)"], cwd=repository, input="\n".join(objects).encode(), capture_output=True, check=True)
    blobs = [(fields[0], int(fields[2])) for line in checked.stdout.decode().splitlines() if len(fields := line.split()) == 3 and fields[1] == "blob"]
    reader = subprocess.Popen(command + ["cat-file", "--batch"], cwd=repository, stdin=subprocess.PIPE, stdout=subprocess.PIPE)
    text_count = 0
    skipped_media = []
    try:
        for oid, size in blobs:
            paths = sorted(objects[oid])
            if size > MAX_TEXT_BYTES:
                if any(Path(path).suffix.lower() in JS_SUFFIXES | {".json", ".py", ".sh", ".ps1", ".bat", ".cmd"} or path == "init" for path in paths):
                    findings.append({"paths": paths, "reasons": ["oversized executable/configuration blob requires review"]})
                else:
                    skipped_media.append({"paths": paths, "bytes": size})
                continue
            reader.stdin.write((oid + "\n").encode())
            reader.stdin.flush()
            header = reader.stdout.readline().split()
            data = reader.stdout.read(int(header[2]))
            reader.stdout.read(1)
            try:
                data.decode("utf-8-sig")
                text_count += b"\0" not in data
            except UnicodeDecodeError:
                pass
            for path in paths:
                reasons = inspect(path, data)
                if reasons:
                    findings.append({"path": path, "blob": oid, "reasons": reasons})
    finally:
        reader.stdin.close()
        reader.stdout.close()
        reader.wait()
    return {"revision": revision, "history": history, "blobs_checked": len(blobs), "text_blobs_checked": text_count, "large_media_not_scanned": skipped_media, "findings": findings}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repository", type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument("--revision", default="HEAD")
    parser.add_argument("--history", action="store_true", help="Also inspect reachable historical blob versions")
    args = parser.parse_args()
    result = scan(args.repository, args.revision, args.history)
    print(json.dumps(result, indent=2))
    raise SystemExit(1 if result["findings"] else 0)


if __name__ == "__main__":
    main()
