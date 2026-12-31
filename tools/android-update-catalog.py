#!/usr/bin/env python3
"""Build a native release catalog only from verified APK identities."""
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path
from urllib.parse import quote

directory, buildtools, expected, version = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3].lower(), int(sys.argv[4])
packages = {
    "YST": "fr.younivers.yst", "YSR": "fr.younivers.ysr",
    "YSG": "fr.younivers.ysg", "YS-Library": "com.ys.library",
    "Youpedia": "com.ys.youkipedia",
}
assert re.fullmatch(r"[a-f0-9]{64}", expected)
apps = {}
for basename, package in packages.items():
    apk = directory / f"{basename}-{version}.apk"
    verification = subprocess.check_output([str(buildtools/"apksigner"), "verify", "--print-certs", str(apk)], text=True)
    digests = re.findall(r"Signer #\d+ certificate SHA-256 digest: ([0-9a-fA-F]+)", verification)
    assert [x.lower() for x in digests] == [expected], f"Wrong signer: {basename}"
    badging = subprocess.check_output([str(buildtools/"aapt"), "dump", "badging", str(apk)], text=True)
    details = re.search(r"package: name='([^']+)' versionCode='(\d+)'", badging)
    name = re.search(r"^application-label:'([^']+)'", badging, re.M)
    assert details and details.group(1)==package and int(details.group(2))==version, f"Wrong identity: {basename}"
    assert name and apk.stat().st_size<=100*1024*1024, f"Wrong size/label: {basename}"
    apps[package] = {
        "label": name.group(1), "versionCode": version,
        "certSha256": expected, "sha256": hashlib.sha256(apk.read_bytes()).hexdigest(),
        "size": apk.stat().st_size,
        "url": "https://github.com/lmaghrebin83/Film/releases/download/android-stable/"+quote(apk.name),
    }
(directory/"updates.json").write_text(json.dumps({"schema":1,"apps":apps},ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
