#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
here="$PWD"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
cp ../android-tv/{AndroidManifest.xml,MainActivity.java,build.sh} "$work/"
cp -r ../android-tv/assets "$work/"
python3 - "$work" <<'PY'
from pathlib import Path
import sys
import xml.etree.ElementTree as ET
p=Path(sys.argv[1])
m=p/'AndroidManifest.xml'
ns='http://schemas.android.com/apk/res/android'
ET.register_namespace('android',ns)
a=lambda name: '{'+ns+'}'+name
tree=ET.parse(m)
root=tree.getroot()
root.set('package','fr.you_space.ystv.firetv')
for feature in root.findall('uses-feature'):
 if feature.get(a('name'))=='android.software.leanback':
  feature.set(a('required'),'false')
activity=root.find('application/activity')
activity.set(a('name'),'fr.you_space.ystv.tv.MainActivity')
intent=ET.SubElement(activity,'intent-filter')
ET.SubElement(intent,'action',{a('name'):'android.intent.action.MAIN'})
ET.SubElement(intent,'category',{a('name'):'android.intent.category.LAUNCHER'})
tree.write(m,encoding='unicode')
java=p/'MainActivity.java'
s=java.read_text().replace('case KeyEvent.KEYCODE_CHANNEL_UP:', 'case KeyEvent.KEYCODE_MEDIA_FAST_FORWARD:case KeyEvent.KEYCODE_CHANNEL_UP:').replace('case KeyEvent.KEYCODE_CHANNEL_DOWN:', 'case KeyEvent.KEYCODE_MEDIA_REWIND:case KeyEvent.KEYCODE_CHANNEL_DOWN:')
java.write_text(s)
PY
bash "$work/build.sh"
mkdir -p "$here/dist"
cp "$work/dist/YS.TV-AndroidTV-test.apk" "$here/dist/YS.TV-FireTV-test.apk"
(cd "$here/dist" && sha256sum YS.TV-FireTV-test.apk > YS.TV-FireTV-test.apk.sha256)
sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
tools="$(find "$sdk/build-tools" -maxdepth 1 -type d -name '[0-9]*' | grep -E '/[0-9]+\.[0-9]+\.[0-9]+$' | sort -V | tail -1)"
"$tools/apksigner" verify --verbose "$here/dist/YS.TV-FireTV-test.apk"
"$tools/aapt2" dump badging "$here/dist/YS.TV-FireTV-test.apk" | tee "$work/fire-badging.txt"
grep -q "package: name='fr.you_space.ystv.firetv'" "$work/fire-badging.txt"
grep -q '^launchable-activity:' "$work/fire-badging.txt"
grep -q '^leanback-launchable-activity:' "$work/fire-badging.txt"
