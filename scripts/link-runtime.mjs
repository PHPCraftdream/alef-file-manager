// Installs the unpublished @alef-runtime packages from a clone of alef-runtime.
// package.json is rewritten only for the duration of `npm install` and then restored.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const runtime = resolve(root, process.env.ALEF_RUNTIME_DIR || '../alef-runtime');
const packs = join(root, '.runtime', 'packs');
const names = ['api', 'tools'];

function run(command, args, cwd) {
  const { status, error } = spawnSync(command, args, { cwd, stdio: 'inherit' });
  if (status !== 0) throw new Error(`${args.join(' ')} failed${error ? `: ${error.message}` : ''}`);
}

// npm is run through node: npm.cmd cannot be spawned without a shell on Windows.
const npm = (args, cwd) => {
  if (!process.env.npm_execpath) throw new Error('Run this as `npm run link:runtime`.');
  run(process.execPath, [process.env.npm_execpath, ...args], cwd);
};

function hasTypescript() {
  try {
    createRequire(join(runtime, 'packages', 'api', 'build.mjs')).resolve('typescript/package.json');
    return true;
  } catch {
    return false;
  }
}

function main() {
  if (!existsSync(join(runtime, 'packages', 'api', 'package.json'))) {
    throw new Error('alef-runtime not found: clone it next to this repository or set ALEF_RUNTIME_DIR.');
  }
  if (!hasTypescript()) npm(['ci', '--ignore-scripts'], runtime);
  run(process.execPath, ['build.mjs'], join(runtime, 'packages', 'api'));

  rmSync(packs, { recursive: true, force: true });
  mkdirSync(packs, { recursive: true });
  for (const name of names) {
    npm(['pack', '--ignore-scripts', '--pack-destination', packs], join(runtime, 'packages', name));
  }

  const manifestFile = join(root, 'package.json');
  const original = readFileSync(manifestFile, 'utf8');
  const manifest = JSON.parse(original);
  for (const name of names) {
    const { version } = JSON.parse(readFileSync(join(runtime, 'packages', name, 'package.json'), 'utf8'));
    const section = name === 'api' ? manifest.dependencies : manifest.devDependencies;
    section[`@alef-runtime/${name}`] = `file:.runtime/packs/alef-runtime-${name}-${version}.tgz`;
    // Same version, new content: npm would keep the old copy.
    rmSync(join(root, 'node_modules', '@alef-runtime', name), { recursive: true, force: true });
  }
  // Ctrl+C stops npm; this process must live on to restore package.json.
  process.on('SIGINT', () => {});
  try {
    writeFileSync(manifestFile, `${JSON.stringify(manifest, null, 2)}\n`);
    npm(['install', '--no-package-lock', ...process.argv.slice(2)], root);
  } finally {
    writeFileSync(manifestFile, original);
  }
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
