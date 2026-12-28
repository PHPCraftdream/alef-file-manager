import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const styles = new URL('../src/styles/', import.meta.url);

/** Tones that paint on hover, on selection or as a field. */
const PAINTS = ['tone-control-soft', 'tone-accent-soft', 'tone-danger-soft', 'tone-accent-outline'];

/** Rows and tabs whose text sits in children that carry the inset. */
const CARRIED = new Set(['file-row', 'file-tile', 'tree-row', 'tab-item']);

/** The name of a utility and what it applies. */
const pair = (match: RegExpExecArray): [string, string] => [match[1], match[2]];

/** What every shape utility applies. */
function shapes(): Map<string, string> {
  const css = readFileSync(new URL('traits.css', styles), 'utf8');
  const found = css.matchAll(/@utility (shape-[\w-]+) \{\s*@apply ([^;]+);/g);
  return new Map(Array.from(found, pair));
}

test('whatever is painted keeps its text away from its edges', () => {
  const applied = shapes();
  const bare: string[] = [];
  const directory = new URL('functions/', styles);
  for (const file of readdirSync(directory)) {
    const css = readFileSync(new URL(file, directory), 'utf8');
    for (const [, name, body] of css.matchAll(/\.([\w-]+) \{\s*@apply ([^;]+);/g)) {
      const traits = body.split(/\s+/);
      if (CARRIED.has(name) || !traits.some((trait) => PAINTS.includes(trait))) continue;
      // An inline inset, or a fixed box that holds a centred drawing.
      const roomy = traits.some((trait) => /(^| )(p|px|ps|w)-/.test(applied.get(trait) ?? ''));
      if (!roomy) bare.push(`${file}: .${name}`);
    }
  }
  assert.deepEqual(bare, []);
});
