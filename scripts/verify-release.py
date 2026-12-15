#!/usr/bin/env python3
"""Check the published snapshot; use the build script to create a new APK."""
from pathlib import Path
import hashlib
import zipfile

root = Path(__file__).resolve().parent.parent
apk = root / 'release/DeepSeek-Chat-2.7.4.apk'
expected = '18a23f78f5b6913822827f05900a233d587bbb2852385de971a3e2c442cc6887'
assert hashlib.sha256(apk.read_bytes()).hexdigest() == expected, 'Published APK hash mismatch'
with zipfile.ZipFile(apk) as z:
    assert z.testzip() is None, 'APK ZIP checksum failure'
    count = 0
    for path in sorted((root / 'android/assets').rglob('*')):
        if path.is_file():
            name = 'assets/' + path.relative_to(root / 'android/assets').as_posix()
            assert z.read(name) == path.read_bytes(), f'Asset mismatch: {name}'
            count += 1
blocked = {'.keystore', '.jks', '.p12', '.pfx', '.pem', '.key'}
blocked_names = {'keys.txt', '.env', 'key.properties', 'signing.properties'}
for path in root.rglob('*'):
    if not path.is_file() or 'build' in path.relative_to(root).parts:
        continue
    assert path.suffix.lower() not in blocked, f'Private key container found: {path.relative_to(root)}'
    assert path.name.lower() not in blocked_names, f'Local secrets file: {path.relative_to(root)}'
print(f'PASS: published APK SHA-256, ZIP integrity, {count} exact assets, private-file exclusions')
