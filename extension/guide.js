// What a guide is, how it travels in a link, and how a step finds its element again.
// Shared by the extension, the link page and the tests.
(root => {
  const SITE = 'https://arthur4128.github.io/clickwaggle/';
  const OLD_SITE = 'https://arthur4128.github.io/ai-hive/'; // the address before the new name, for links already shared
  const MAX_STEPS = 60, MAX_SITES = 8, MAX_BYTES = 200000;
  const clean = (s, n = 80) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);

  const CLICKABLE = 'a,button,input,select,textarea,summary,label,[role=button],[role=link],[role=tab],[role=menuitem],[role=option],[role=checkbox],[role=radio],[contenteditable=true],[onclick]';
  const isField = el => el.matches('textarea,select,[contenteditable=true]') ||
    (el.matches('input') && !/^(button|submit|reset|image|checkbox|radio|file)$/.test(el.type));

  // Everything that can be clicked, also inside components that keep their contents apart (open shadow roots).
  function clickables(root) {
    const out = [...root.querySelectorAll(CLICKABLE)];
    for (const el of root.querySelectorAll('*')) if (el.shadowRoot && el.id !== 'clickwaggle-host') out.push(...clickables(el.shadowRoot));
    return out;
  }
  // The clickable thing around an element, also when it is outside the component of the element.
  function clickableAt(el) {
    for (; el; el = el.getRootNode().host) { const hit = el.closest(CLICKABLE); if (hit) return hit; }
    return null;
  }
  // Some buttons have no text of their own: the style sheet writes it.
  function styleText(el) {
    const css = el.ownerDocument.defaultView?.getComputedStyle, out = [];
    if (!css) return '';
    for (const x of [el, ...el.querySelectorAll('*')].slice(0, 20)) for (const part of ['::before', '::after']) {
      const m = /^"(.*)"$/.exec(css(x, part).content);
      if (m && /\p{L}/u.test(m[1])) out.push(m[1]);
    }
    return out.join(' ');
  }

  const labelOf = el => {
    if (el.getAttribute('aria-label')) return el.getAttribute('aria-label');
    const l = el.labels?.[0];
    if (l) { // the label without what is written or chosen inside it
      const c = l.cloneNode(true);
      c.querySelectorAll('input,select,textarea,button').forEach(x => x.remove());
      if (clean(c.textContent)) return c.textContent;
    }
    return el.getAttribute('placeholder') || el.getAttribute('title') || el.querySelector?.('img[alt]')?.alt || '';
  };
  // Never reads what a person typed: a field has no text here.
  const textOf = el => isField(el) ? '' : el.matches('input') ? (/^(button|submit|reset)$/.test(el.type) ? el.value : '') : el.textContent;
  const pathOf = el => { try { return el.href ? new URL(el.href).pathname : ''; } catch { return ''; } };

  const describe = el => {
    const d = { tag: el.tagName.toLowerCase(), field: isField(el), id: clean(el.id), name: clean(el.getAttribute('name')), text: clean(textOf(el)), label: clean(labelOf(el)), path: clean(pathOf(el), 200) };
    if (!d.field && !d.text && !d.label) d.text = clean(styleText(el));
    for (const k in d) if (!d[k]) delete d[k];
    return d;
  };

  const norm = s => String(s).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const pairs = s => Array.from({ length: Math.max(0, s.length - 1) }, (_, i) => s.slice(i, i + 2));
  function similar(a, b) {
    a = norm(a); b = norm(b);
    if (!a || !b) return 0;
    if (a === b) return 1;
    const x = pairs(a), y = pairs(b), n = x.length + y.length;
    let hit = 0;
    for (const p of x) { const i = y.indexOf(p); if (i >= 0) { hit++; y.splice(i, 1); } }
    const s = n ? 2 * hit / n : 0;
    // "Option 1" and "Option 2" look alike but are different things
    return (a.match(/\d+/g) || []).join() === (b.match(/\d+/g) || []).join() ? s : s / 2;
  }

  function score(want, el) {
    if (Boolean(want.field) !== isField(el)) return 0;
    const has = describe(el);
    const signals = [
      want.id && want.id === has.id ? .75 : 0,
      want.name && want.name === has.name ? .65 : 0,
      want.path && want.path === has.path ? .6 : 0,
      want.text && has.text ? similar(want.text, has.text) : 0,
      want.label && has.label ? similar(want.label, has.label) : 0
    ].sort((a, b) => b - a);
    return signals[0] + signals.slice(1).filter(s => s >= .6).length * .1 + (want.tag === has.tag ? .05 : 0);
  }

  // Finds the element of a step, or null when nothing fits or when it is in doubt.
  // Menus and footers often repeat a link: when all the copies open the same address, any of them is right.
  function find(doc, want, visible = () => true) {
    const all = clickables(doc).filter(el => !(el.matches('label') && el.control) && visible(el))
      .map(el => ({ el, score: score(want, el) })).filter(x => x.score >= .7).sort((a, b) => b.score - a.score);
    if (!all.length) return null;
    const tied = all.filter(x => all[0].score - x.score < .03).map(x => x.el);
    return tied.length === 1 || (tied[0].href && tied.every(el => el.href === tied[0].href)) ? tied[0] : null;
  }

  // Some tasks pass through another website, such as a separate sign-in page. The guide lists them, so the person sees and allows each one.
  const okSite = h => { try { return typeof h === 'string' && /^[a-z0-9.-]+$/.test(h) && new URL('https://' + h).hostname === h; } catch { return false; } };
  const hosts = g => [new URL(g.url).hostname, ...(g.sites || [])];
  const origin = host => `${/(^|\.)localhost$/.test(host) ? 'http' : 'https'}://${host}/*`;
  function addSite(g, url) {
    const h = new URL(url).hostname;
    if (okSite(h) && !hosts(g).includes(h) && (g.sites || []).length < MAX_SITES) (g.sites ||= []).push(h);
  }

  // Guides come from other people: keep only what we know, with limits.
  function check(g) {
    if (!g || !Array.isArray(g.steps) || !g.steps.length || g.steps.length > MAX_STEPS) throw new Error('bad guide');
    const u = new URL(g.url);
    if (u.protocol !== 'https:' && !(u.protocol === 'http:' && u.hostname === 'localhost')) throw new Error('bad address');
    const sites = [...new Set(Array.isArray(g.sites) ? g.sites : [])].filter(h => okSite(h) && h !== u.hostname).slice(0, MAX_SITES);
    return {
      v: 1, title: clean(g.title, 120) || u.hostname, lang: /^[a-z]{2,3}$/.test(g.lang) ? g.lang : 'en',
      url: u.origin + u.pathname, // no query or hash: they can carry personal data
      steps: g.steps.map(s => {
        const d = { tag: clean(s?.d?.tag, 20) };
        if (s?.d?.field === true) d.field = true;
        for (const k of ['id', 'name', 'text', 'label']) if (clean(s?.d?.[k])) d[k] = clean(s.d[k]);
        if (clean(s?.d?.path)) d.path = clean(s.d.path, 200);
        return { note: clean(s?.note, 400), d };
      }),
      ...(sites.length && { sites })
    };
  }

  async function through(bytes, transform, limit = Infinity) {
    const reader = new Blob([bytes]).stream().pipeThrough(transform).getReader();
    const parts = []; let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if ((size += value.length) > limit) { await reader.cancel(); throw new Error('too big'); }
      parts.push(value);
    }
    return new Uint8Array(await new Blob(parts).arrayBuffer());
  }
  async function encode(guide) {
    const b = await through(new TextEncoder().encode(JSON.stringify(check(guide))), new CompressionStream('deflate-raw'));
    let s = ''; for (const x of b) s += String.fromCharCode(x);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  async function decode(code) {
    const s = atob(String(code).trim().replace(/-/g, '+').replace(/_/g, '/'));
    const b = await through(Uint8Array.from(s, c => c.charCodeAt(0)), new DecompressionStream('deflate-raw'), MAX_BYTES);
    return check(JSON.parse(new TextDecoder().decode(b)));
  }
  const toLink = async g => SITE + 'g/#' + await encode(g);
  const fromLink = async link => { const i = String(link).indexOf('/g/#'); if (i < 0) throw new Error('not a guide'); return decode(String(link).slice(i + 4)); };

  const isLink = url => [SITE, OLD_SITE].some(s => String(url).startsWith(s + 'g/#'));

  const api = { SITE, isLink, clickables, clickableAt, clean, isField, describe, similar, find, hosts, origin, addSite, check, encode, decode, toLink, fromLink };
  root.Clickwaggle = api;
  if (typeof module !== 'undefined') module.exports = api;
})(globalThis);
