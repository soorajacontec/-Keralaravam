// Rebuilds the web app (dev/app.html -> index.html) and copies it from the
// repository root into android-app/www, ready for "cap sync". The web app and
// the Android app share one source, so every change lands in both.
import { cpSync, rmSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const www = join(here, '..', 'www');

const py = process.platform === 'win32' ? 'python' : 'python3';
const b = spawnSync(py, [join('dev', 'build.py')], { cwd: root, stdio: 'inherit' });
if (b.status !== 0) { console.error('dev/build.py failed; web app not rebuilt.'); process.exit(b.status || 1); }

rmSync(www, { recursive: true, force: true });
mkdirSync(www, { recursive: true });

for (const f of ['index.html', 'sw.js', 'manifest.webmanifest']) cpSync(join(root, f), join(www, f));
for (const d of ['icons', 'vendor', 'audio']) cpSync(join(root, d), join(www, d), { recursive: true });

if (!existsSync(join(www, 'audio')) || readdirSync(join(www, 'audio')).length === 0) {
  console.warn('WARNING: audio/ is empty. Copy the MP3s from audio_backup/ into audio/ before building the APK.');
}
console.log('Web app copied to android-app/www');
