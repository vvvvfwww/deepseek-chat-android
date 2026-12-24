#!/usr/bin/env python3
"""Check the published snapshot; use the build script to create a new APK."""
from pathlib import Path
import hashlib
import re
import subprocess
import os
import zipfile

root = Path(__file__).resolve().parent.parent
app = root / 'gradle-app/app'
config = (app / 'build.gradle.kts').read_text(encoding='utf8')
version = re.search(r'versionName = "([0-9.]+)"', config)[1]
code = re.search(r'versionCode = (\d+)', config)[1]
apk = root / f'release/DeepSeek-Chat-{version}.apk'
badging = subprocess.check_output([os.getenv('AAPT', 'aapt'), 'dump', 'badging', str(apk)]).decode('utf8')
assert f"versionCode='{code}'" in badging and f"versionName='{version}'" in badging
assert "name='com.dsh.deepseekchat'" in badging
print(version, hashlib.sha256(apk.read_bytes()).hexdigest())
assets = app / 'src/main/assets'
with zipfile.ZipFile(apk) as z:
    assert z.testzip() is None, 'APK ZIP checksum failure'
    count = 0
    for path in sorted((assets).rglob('*')):
        if path.is_file():
            name = 'assets/' + path.relative_to(assets).as_posix()
            assert z.read(name) == path.read_bytes(), f'Asset mismatch: {name}'
            count += 1
    assert count == len([n for n in z.namelist() if n.startswith('assets/') and not n.endswith('/')])
blocked = {'.keystore', '.jks', '.p12', '.pfx', '.pem', '.key'}
blocked_names = {'keys.txt', '.env', 'key.properties', 'signing.properties'}
for relative in subprocess.check_output(["git","ls-files","-z"], cwd=root).decode().split("\0"):
    path = root / relative
    if not path.is_file() or 'build' in path.relative_to(root).parts:
        continue
    assert path.suffix.lower() not in blocked, f'Private key container found: {path.relative_to(root)}'
    assert path.name.lower() not in blocked_names, f'Local secrets file: {path.relative_to(root)}'
print(f'PASS: APK version, ZIP integrity, {count} exact assets, private-file exclusions')
