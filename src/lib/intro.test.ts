import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickIntro, heroIndex } from './intro.ts';

const p = (text: string, extra: Record<string, unknown> = {}) => ({ type: 'p', text, ...extra });
const body = [p('Late summer.'), p('A heading', { subhead: true }), p('First paragraph.'), p('Second.')];

test('pickIntro: no subtitle means no intro, and the first paragraph stays in the body', () => {
  const r = pickIntro('', body, 'Late summer.');
  assert.equal(r.intro, '');
  assert.deepEqual(r.blocks, body);
  assert.equal(r.firstParagraph, 'First paragraph.'); // still used for the meta description
});

test('pickIntro: whitespace-only subtitle counts as empty', () => {
  assert.equal(pickIntro('   ', body, 'Late summer.').intro, '');
});

test('pickIntro: a written subtitle is the intro and nothing leaves the body', () => {
  const r = pickIntro('  A subtitle ', body, 'Late summer.');
  assert.equal(r.intro, 'A subtitle');
  assert.deepEqual(r.blocks, body);
});

test('pickIntro: no paragraphs at all', () => {
  const r = pickIntro('', [{ type: 'img' }], '');
  assert.equal(r.intro, '');
  assert.equal(r.firstParagraph, '');
});

const img = { type: 'img' };
test('heroIndex: admin stories only use a photo placed before any text', () => {
  assert.equal(heroIndex('cms', [img, p('a')]), 0);
  assert.equal(heroIndex('cms', [p('a'), p('b'), img]), -1); // Pras's case: photo after paragraph two stays put
  assert.equal(heroIndex('cms', [p('a')]), -1);
});
test('heroIndex: archived articles keep using their first photo near the top', () => {
  assert.equal(heroIndex('legacy', [p('a'), p('b'), img]), 2);
  assert.equal(heroIndex('legacy', [...Array(9).fill(p('x')), img]), -1);
});
