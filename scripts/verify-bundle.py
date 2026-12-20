"""Validate release contents and compare the signer with the private upload store."""
import hashlib
import os
import re
import subprocess
import xml.etree.ElementTree as ET
from pathlib import Path
from zipfile import ZipFile

os.chdir(Path(__file__).resolve().parents[1])
bundle = Path('android/app/build/outputs/bundle/release/app-release.aab').resolve()
tool = ['java', '-jar', os.getenv('BUNDLETOOL', '.android-tools/bundletool.jar')]
private = Path.home() / '.config/shadow-thief'
store = os.getenv('ST_UPLOAD_STORE', private / 'shadow-thief-upload.jks')
secret = os.getenv('ST_UPLOAD_PASSWORD_FILE', private / 'store.password')
alias = os.getenv('ST_UPLOAD_ALIAS', 'shadow-thief')


def run(*args):
    return subprocess.check_output(args, text=True)


def require(condition, message):
    if not condition:
        raise SystemExit(message)


def fingerprint(*args):
    info = run('keytool', '-J-Duser.language=en', *args)
    return re.search(r'SHA256:\s*([A-F0-9:]+)', info).group(1)


require(bundle.is_file(), 'Missing release AAB')
run(*tool, 'validate', f'--bundle={bundle}')
sig = run('jarsigner', '-J-Duser.language=en', '-verify', bundle)
require('jar verified.' in sig and 'unsigned entries' not in sig, 'Incomplete signature')
cert = fingerprint('-printcert', '-jarfile', bundle)
require(cert == fingerprint('-list', '-v', '-keystore', store, '-alias', alias,
                           '-storepass:file', secret), 'Wrong upload certificate')
xml = ET.fromstring(run(*tool, 'dump', 'manifest', '--module=base', f'--bundle={bundle}'))
a = '{http://schemas.android.com/apk/res/android}'
require(xml.get('package') == 'com.shadowthief.game', 'Unexpected ID')
for node, fields in [(xml, dict(versionName='1.0.0', versionCode='1')),
                     (xml.find('uses-sdk'), dict(minSdkVersion='23', targetSdkVersion='36')),
                     (xml.find('application'), dict(allowBackup='false', usesCleartextTraffic='false'))]:
    for field, value in fields.items():
        require(node.get(a + field) == value, field)
require(xml.find('application').get(a+'debuggable', 'false') == 'false', 'Debug enabled')
for perm in xml.findall('uses-permission'):
    require(perm.get(a+'name') == xml.get('package')+'.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION',
            'Review permissions')
with ZipFile(bundle) as z:
    require(not any(name.endswith('.so') for name in z.namelist()), 'Review native alignment')
    require(Path('dist/index.html').is_file(), 'Build dist first')
    for path in Path('dist').rglob('*'):
        if path.is_file():
            require(path.read_bytes() == z.read('base/assets/public/'+str(path.relative_to('dist'))),
                    f'Stale asset {path}')
    require(z.read('base/assets/capacitor.config.json'), 'Missing Capacitor configuration')
print(bundle, bundle.stat().st_size, 'bytes')
print('Certificate SHA256', cert)
print('Bundle SHA256', hashlib.sha256(bundle.read_bytes()).hexdigest())
