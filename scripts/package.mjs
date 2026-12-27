// Packs app-build into the .alef package; signed when ALEF_SIGNING_KEY names a key of `alef-runtime keys`.
import { pack } from '@alef-runtime/tools';

const key = process.env.ALEF_SIGNING_KEY;
const { out, status } = await pack('app-build', { out: 'alef-file-manager.alef', ...(key ? { key } : { unsigned: true }) });
console.log(`${status}: ${out}`);
