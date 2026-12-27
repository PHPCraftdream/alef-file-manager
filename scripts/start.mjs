// Runs the package on the installed runtime; ALEF_BIN names the executable.
import { spawnSync } from 'node:child_process';

const runtime = process.env.ALEF_BIN || 'alef';
const trust = process.env.ALEF_SIGNING_KEY ? [] : ['--allow-unsigned'];
const { status, error } = spawnSync(runtime, ['run', 'alef-file-manager.alef', ...trust, ...process.argv.slice(2)], { stdio: 'inherit' });
if (error) console.error(`Alef runtime not found (${error.message}): set ALEF_BIN.`);
process.exitCode = status ?? 1;
