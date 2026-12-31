#!/usr/bin/env python3
"""Prepare manifest-only public app name updates from the owner registry.
Dry-run by default; no network, signing, or publishing. The caller supplies the
current verified public registry JSON and reviews/commits the changed files.
Never change package/manifest identities, start URLs, icons, or media.
"""
import argparse
import json
import re
from xml.sax.saxutils import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
# TV's current web installation is the historical RTY access, not the native YST.
# Only an explicitly supported `apps.rty` field can change that umbrella name.
MANIFESTS = {
    'rty': ('ys-tv/manifest.webmanifest', 'RTY', 'RTY — Radio Télévision Younes'),
    'radio': ('ys-tv/radio/manifest.webmanifest', 'YSR', 'YSR — La radio de Younivers'),
    'library': ('ys-library/manifest.json', 'YSL', 'YS Library'),
    'youpedia': ('youkipedia/manifest.webmanifest', 'Youpedia', 'Youpedia'),
}

NATIVE_MANIFESTS = {
    'tv': 'android/yst/src/main/AndroidManifest.xml',
    'radio': 'android/ysr/src/main/AndroidManifest.xml',
    'library': 'android/ys-library/app/src/main/AndroidManifest.xml',
    'regie': 'android/ysg/src/main/AndroidManifest.xml',
    'youpedia': 'android/youkipedia/app/src/main/AndroidManifest.xml',
}

def valid_name(value):
    return isinstance(value, str) and 0 < len(value.strip()) <= 75 and not any(ord(ch) < 32 or ord(ch) == 127 for ch in value)

def plan(root, registry):
    if not isinstance(registry, dict) or type(registry.get('revision')) is not int or not isinstance(registry.get('apps'), dict):
        raise ValueError('Registre invalide')
    changes = []
    for key, (relative, default_short, default_name) in MANIFESTS.items():
        if key not in registry['apps']:
            continue
        value = registry['apps'][key]
        if not valid_name(value):
            raise ValueError(f'Nom invalide : {key}')
        value = value.strip()
        p = root / relative
        old = json.loads(p.read_text(encoding='utf-8'))
        new = dict(old)
        if value in (default_short, default_name):
            new.update(name=default_name, short_name=default_short)
        else:
            new.update(name=value, short_name=value)
        if new != old:
            changes.append((p, old, new))
    return changes

def native_plan(root, registry):
    changes = []
    for key, relative in NATIVE_MANIFESTS.items():
        if key not in registry['apps']:
            continue
        name = registry['apps'][key]
        if not valid_name(name):
            raise ValueError(f'Nom invalide : {key}')
        path = root / relative
        old = path.read_text(encoding='utf-8')
        pattern = r'(<application\b[^>]*?\bandroid:label=")([^"]*)(")'
        new, count = re.subn(pattern, lambda m: m[1]+escape(name.strip(), {'"': '&quot;'})+m[3], old, count=1)
        if count != 1:
            raise ValueError(f'Libellé Android introuvable : {key}')
        if new != old:
            changes.append((path, new, name.strip()))
    return changes

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('registry', type=Path)
    parser.add_argument('--apply', action='store_true')
    args = parser.parse_args()
    registry = json.loads(args.registry.read_text(encoding='utf-8'))
    changes = plan(ROOT, registry)
    native = native_plan(ROOT, registry)
    for path, old, new in changes:
        print(f'{path.relative_to(ROOT)}: {old.get("name")} → {new["name"]}')
        if args.apply:
            path.write_text(json.dumps(new, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    for path, new, name in native:
        print(f'{path.relative_to(ROOT)}: nouveau libellé Android → {name}')
        if args.apply:
            path.write_text(new, encoding='utf-8')
    if not changes and not native:
        print('Aucun changement de nom des manifestes nécessaire.')
    return 0

if __name__ == '__main__':
    raise SystemExit(main())
