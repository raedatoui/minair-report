// Build the website as a deploy would, then serve exactly what the deploy would upload, under its Hosting rules.
import { spawnSync } from 'node:child_process';
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { listFiles } from 'firebase-tools/lib/listFiles.js';

const root = fileURLToPath(new URL('../', import.meta.url));

function run(...args) {
    const { status, error } = spawnSync('pnpm', args, { cwd: root, stdio: 'inherit' });
    if (error) throw error;
    if (status !== 0) process.exit(status ?? 1);
}

run('build:web');

// Without the site name: the stack has no real project.
const { site: _, ...hosting } = JSON.parse(readFileSync(path.join(root, 'firebase.json'), 'utf8')).hosting;
// The emulator would also serve ignored files; only uploads leave them out.
const built = path.join(root, hosting.public);
const uploaded = path.join(root, '.hosting');
rmSync(uploaded, { recursive: true, force: true });
for (const file of listFiles(built, hosting.ignore)) cpSync(path.join(built, file), path.join(uploaded, file));

const config = {
    hosting: { ...hosting, public: '.hosting' },
    emulators: { hosting: { host: '0.0.0.0', port: 3000 }, ui: { enabled: false } },
};
writeFileSync(path.join(root, 'firebase.stack.json'), JSON.stringify(config));
// Projects named demo-* never reach real Firebase resources.
run('exec', 'firebase', 'emulators:start', '--config', 'firebase.stack.json', '--only', 'hosting', '--project', 'demo-minair-report');
