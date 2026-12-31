import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
const H = createRequire(import.meta.url)('../extension/guide.js');
const doc = html => new JSDOM(`<body>${html}</body>`, { url: 'https://example.com/a' }).window.document;
const one = (html, sel) => H.describe(doc(html).querySelector(sel));
const guide = (extra = {}) => ({ title: 'Book', lang: 'ja', url: 'https://example.com/start?token=secret#x', steps: [{ note: 'はじめに', d: { tag: 'a', text: '新規予約' } }], ...extra });

test('a guide survives the trip through a link', async () => {
  const link = await H.toLink(guide()), back = await H.fromLink(link);
  assert.match(link, /\/g\/#[\w-]+$/);
  assert.equal(back.steps[0].note, 'はじめに');
  assert.equal(back.steps[0].d.text, '新規予約');
});
test('the query and hash of the address are left out', () => assert.equal(H.check(guide()).url, 'https://example.com/start'));
test('dangerous or broken guides are refused', async () => {
  for (const url of ['javascript:alert(1)', 'http://example.com', 'file:///etc/passwd', 'chrome://settings']) assert.throws(() => H.check(guide({ url })), url);
  assert.throws(() => H.check(guide({ steps: [] })));
  assert.throws(() => H.check(guide({ steps: Array(61).fill(guide().steps[0]) })));
  await assert.rejects(H.decode('not a guide'));
  await assert.rejects(H.fromLink('nonsense'));
});
test('a link that unpacks into something huge is refused', async () => {
  const s = new Blob([JSON.stringify({ x: 'a'.repeat(5e6) })]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  const code = Buffer.from(await new Response(s).arrayBuffer()).toString('base64url');
  await assert.rejects(H.decode(code), /too big/);
});
test('unknown properties do not enter a guide', () => {
  const g = H.check(guide({ evil: 1, steps: [{ note: 'x', run: 'y', d: { tag: 'a', text: 'b', onclick: 'z' } }] }));
  assert.deepEqual(Object.keys(g), ['v', 'title', 'lang', 'url', 'steps']);
  assert.deepEqual(g.steps, [{ note: 'x', d: { tag: 'a', text: 'b' } }]);
});
test('typed and chosen values are never described', () => {
  for (const [html, sel] of [
    ['<label>Name <input value="SECRET"></label>', 'input'], ['<label>Note <textarea>SECRET</textarea></label>', 'textarea'],
    ['<label>City <select><option selected>SECRET</select></label>', 'select'], ['<div contenteditable="true">SECRET</div>', 'div'],
    ['<input type="password" value="SECRET" placeholder="Password">', 'input']
  ]) assert.ok(!JSON.stringify(one(html, sel)).includes('SECRET'), html);
});
test('a renamed or moved button is still found', () => {
  const want = one('<button id="b1">Confirm appointment</button>', 'button');
  assert.equal(H.find(doc('<button id="z">Cancel</button><button id="b1">Finish</button>'), want)?.id, 'b1');
  assert.equal(H.find(doc('<a>Home</a><button id="new">Confirm your appointment</button>'), want)?.id, 'new');
});
test('it gives up instead of pointing to the wrong thing', () => {
  const want = one('<button id="b1">Confirm appointment</button>', 'button');
  assert.equal(H.find(doc('<button>Cancel appointment</button>'), want), null);
  assert.equal(H.find(doc('<button>Confirm appointment</button><button>Confirm appointment</button>'), want), null);
  assert.equal(H.find(doc('<a>Option 2</a>'), one('<a>Option 1</a>', 'a')), null);
});
test('repeated links are fine only when they open the same address', () => {
  const want = one('<a href="/help">Help</a>', 'a');
  assert.equal(H.find(doc('<a id="top" href="/help">Help</a><a href="/help">Help</a>'), want)?.id, 'top');
  assert.equal(H.find(doc('<a href="https://one.example/help">Help</a><a href="https://two.example/help">Help</a>'), want), null);
});
test('buttons inside components are found', () => {
  const make = id => { const d = doc('<div id="box"></div><button>Other</button>'); d.querySelector('#box').attachShadow({ mode: 'open' }).innerHTML = `<button id="${id}"><span>Sign in with your account</span></button>`; return d; };
  const inner = make('a').querySelector('#box').shadowRoot;
  const want = H.describe(H.clickableAt(inner.querySelector('span')));
  assert.equal(want.text, 'Sign in with your account');
  assert.equal(H.find(make('b'), want)?.id, 'b');
});
test('a guide keeps only real names of other websites', () => {
  const g = H.check(guide({ sites: ['login.example.com', 'login.example.com', 'example.com', 'bad host', 'a/b', 'x@y.com', 7, 'javascript:1'] }));
  assert.deepEqual(g.sites, ['login.example.com']);
  assert.deepEqual(H.hosts(g).map(H.origin), ['https://example.com/*', 'https://login.example.com/*']);
  assert.equal('sites' in H.check(guide()), false);
});
test('links made before the new name still open', async () => {
  const link = await H.toLink(guide()), old = link.replace('/clickwaggle/', '/ai-hive/');
  assert.ok(H.isLink(link) && H.isLink(old) && old !== link);
  assert.deepEqual(await H.fromLink(old), await H.fromLink(link));
  assert.ok(!H.isLink('https://example.com/ai-hive/g/#x') && !H.isLink(undefined));
});
test('the ready-made guides are valid', async () => {
  const all = createRequire(import.meta.url)('../library/guides.json');
  assert.equal(new Set(all.map(x => x.id)).size, all.length);
  for (const { id, checked, guide } of all) {
    assert.match(checked, /^\d{4}-\d\d-\d\d$/, id);
    const { steps, ...rest } = guide, back = await H.fromLink(await H.toLink(guide));
    assert.deepEqual(back, { v: 1, ...rest, steps }, id); // nothing was cut or changed
    assert.ok(guide.url.startsWith('https://'), id);
  }
});
test('a field is found by its label', () => {
  const want = one('<label for="x">Full name</label><input id="x">', 'input');
  assert.equal(H.find(doc('<label for="q">Full name</label><input id="q"><button>Full name</button>'), want)?.id, 'q');
});
