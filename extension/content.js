// Runs only in a tab where the person started a guide.
(async () => {
  if (window.__clickwaggle) return window.__clickwaggle();
  const H = Clickwaggle, send = m => chrome.runtime.sendMessage(m).catch(() => null);
  const host = document.createElement('div');
  host.id = 'clickwaggle-host';
  host.style.cssText = 'all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none';
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
    *{box-sizing:border-box;font-family:system-ui,sans-serif}
    #ring{position:fixed;border:4px solid #ffc526;outline:2px solid #211703;border-radius:10px;display:none}
    #card{position:fixed;width:min(350px,calc(100vw - 24px));background:#ffc526;color:#211703;border:2px solid #211703;border-radius:12px;padding:14px;pointer-events:auto;font-size:16px;line-height:1.4;box-shadow:0 6px 24px #0005}
    small{display:block;font-size:14px}p{margin:4px 0 10px;font-size:18px;font-weight:600;overflow-wrap:anywhere}p.note{font-size:16px;font-weight:400}
    button{font-size:15px;font-weight:600;min-height:40px;padding:6px 12px;margin:0 6px 6px 0;border:2px solid #211703;border-radius:8px;background:none;color:inherit;cursor:pointer}
    button.main{background:#211703;color:#fff}button:focus-visible{outline:3px solid #0b57d0;outline-offset:2px}
  </style><div id="ring"></div><div id="card" role="status"></div>`;
  const ring = root.getElementById('ring'), card = root.getElementById('card');
  let s = null, now = null, since = 0, info = '', shown = '', timer = 0;
  const t = () => ClickwaggleText.t(s.lang);

  const visible = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden' && !host.contains(el); };
  const add = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; e.dir = 'auto'; card.append(e); return e; };
  const button = (text, fn, main) => { const b = add('button', text, main && 'main'); b.type = 'button'; b.onclick = fn; };

  function close() {
    clearInterval(timer); speechSynthesis?.cancel(); host.remove(); delete window.__clickwaggle;
    removeEventListener('click', onClick, true); removeEventListener('input', onInput, true); removeEventListener('scroll', onScroll, true);
  }
  const stop = keep => { close(); return send({ type: 'stop', keep }); };
  const move = async at => { s.at = at; now = null; since = Date.now(); info = ''; look(); await send({ type: 'update', at }); };

  const auto = d => (d.field ? t().write : t().click)(d.label || d.text || '');
  const note = i => s.tr?.[i] || s.guide.steps[i].note;

  // A notice in front of the step, such as a cookie banner. The person closes it, because it may ask for a choice.
  function covered() {
    const r = s.mode === 'follow' && now?.isConnected && now.getClientRects()[0];
    const top = r && now.getRootNode().elementFromPoint?.(r.x + r.width / 2, r.y + r.height / 2);
    return Boolean(top && top !== host && !now.contains(top) && !top.contains(now) && top.closest('label')?.control !== now);
  }

  function draw() {
    const front = covered();
    const steps = s.guide.steps, key = JSON.stringify([s.mode, s.at, steps.length, info, !!s.tr, !!now, front, !now && Date.now() - since > 8000]);
    if (key === shown) return;
    shown = key; card.replaceChildren();
    if (s.mode === 'teach') {
      add('small', t().recording); add('p', t().steps(steps.length));
      button(t().finish, () => stop(true), true); button(t().cancel, () => stop(false));
      return place();
    }
    if (s.at >= steps.length) { add('p', t().finished); button(t().close, () => stop(false), true); return place(); }
    const d = steps[s.at].d;
    add('small', t().step(s.at + 1, steps.length));
    add('p', auto(d));
    if (note(s.at)) add('p', note(s.at), 'note');
    if (!now && Date.now() - since > 8000) add('small', t().missing);
    if (front) add('p', t().covered, 'note');
    if (info) add('small', info);
    if (d.field) button(t().done, () => move(s.at + 1), true);
    else if (!now) button(t().skip, () => move(s.at + 1));
    if (s.at) button(t().back, () => move(s.at - 1));
    button(t().listen, listen);
    if (!s.tr && s.guide.lang !== s.lang && steps.some(x => x.note) && 'Translator' in self) button(t().translate, translate);
    button(t().stop, () => stop(false));
    place();
  }

  // Chooses the spot that covers the fewest things the person may need to click.
  let spot = 0;
  function place(choose = true) {
    if (!s) return;
    const r = s.mode === 'follow' && now?.isConnected && now.getBoundingClientRect(), pad = 12;
    ring.style.display = r ? 'block' : 'none';
    if (r) Object.assign(ring.style, { left: r.left - 7 + 'px', top: r.top - 7 + 'px', width: r.width + 14 + 'px', height: r.height + 14 + 'px' });
    const w = card.offsetWidth, h = card.offsetHeight, right = innerWidth - w - pad, low = innerHeight - h - pad;
    const x = r ? Math.max(pad, Math.min(r.left, right)) : right, y = r ? Math.max(pad, Math.min(r.top, low)) : low;
    const spots = [...(r ? [[x, r.bottom + 16], [x, r.top - h - 16], [r.right + 16, y], [r.left - w - 16, y]] : []), [right, low], [pad, low], [right, pad], [pad, pad]];
    if (choose) {
      const things = H.clickables(document).map(el => el.getBoundingClientRect()).filter(b => b.width && b.height && b.bottom > 0 && b.top < innerHeight);
      const cost = spots.map(([a, b]) => (a < pad - 1 || b < pad - 1 || a > right + 1 || b > low + 1 ? 1e6 : 0) +
        things.filter(o => o.left < a + w && o.right > a && o.top < b + h && o.bottom > b).length);
      spot = cost.indexOf(Math.min(...cost));
    }
    const [a, b] = spots[Math.min(spot, spots.length - 1)];
    card.style.left = Math.max(pad, Math.min(a, right)) + 'px';
    card.style.top = Math.max(pad, Math.min(b, low)) + 'px';
  }
  const onScroll = () => place(false);

  function listen() {
    const i = s.at, text = note(i) || auto(s.guide.steps[i].d), u = new SpeechSynthesisUtterance(text);
    u.lang = s.guide.steps[i].note && !s.tr ? s.guide.lang : s.lang;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }
  // Uses the translator built into the browser. There is no Clickwaggle server.
  async function translate() {
    info = t().translating; draw();
    try {
      const tool = await Translator.create({ sourceLanguage: s.guide.lang, targetLanguage: s.lang });
      const tr = [];
      for (const x of s.guide.steps) tr.push(x.note ? await tool.translate(x.note) : '');
      s.tr = tr; info = ''; await send({ type: 'update', tr });
    } catch { info = t().noTranslate; }
    draw();
  }

  const target = e => { const el = e.composedPath()[0]; return el instanceof Element && !e.composedPath().includes(host) ? el : null; };
  const record = async el => { const r = await send({ type: 'step', d: H.describe(el) }); if (r && window.__clickwaggle) { s = r; draw(); } };
  function onClick(e) {
    const el = target(e);
    if (!el || !e.isTrusted) return;
    if (s.mode === 'teach') {
      const hit = H.clickableAt(el);
      if (hit && !(hit.matches('label') && hit.control)) record(hit); // a label also clicks its field
      return;
    }
    const path = e.composedPath(), inside = x => x && (path.includes(x) || el.closest('label')?.control === x);
    if (s.at >= s.guide.steps.length) return;
    if (!s.guide.steps[s.at].d.field) { if (inside(now) || inside(H.find(document, s.guide.steps[s.at].d, visible))) move(s.at + 1); }
    else { // filled in and went straight to the next step
      const n = s.guide.steps[s.at + 1];
      if (n && !n.d.field && inside(H.find(document, n.d, visible))) move(s.at + 2);
    }
  }
  function onInput(e) { const el = target(e); if (el && e.isTrusted && s.mode === 'teach' && H.isField(el)) record(el); }

  // A form can be finished without its button: with Enter, or because the person is already signed in.
  // If the forms are gone and the step after them is here, the guide goes on. It never skips anything else.
  function afterForm() {
    const steps = s.guide.steps, here = x => H.find(document, x.d, visible);
    if (now || Date.now() - since < 1000) return 0;
    for (let i = s.at; i < steps.length;) {
      const from = i;
      while (steps[i]?.d.field) i++;
      if (!i || !steps[i - 1].d.field || !steps[i + 1] || steps.slice(from, i + 1).some(here)) return 0;
      if (here(steps[++i])) return i;
      if (!steps[i].d.field) return 0; // more than one form in a row, such as user first and password later
    }
    return 0;
  }
  function look() {
    if (s.mode === 'follow' && s.at < s.guide.steps.length) {
      const before = now;
      if (!now?.isConnected || !visible(now)) now = H.find(document, s.guide.steps[s.at].d, visible);
      const skip = afterForm();
      if (skip) return void move(skip);
      if (now && now !== before) { const r = now.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) now.scrollIntoView({ block: 'center' }); }
    }
    draw(); place();
  }

  async function load() {
    const next = await send({ type: 'get' });
    if (!next) return close();
    s = next; since ||= Date.now(); shown = ''; look();
  }
  window.__clickwaggle = load;
  since = Date.now();
  s = await send({ type: 'get' });
  if (!s) return close();
  document.documentElement.append(host);
  addEventListener('click', onClick, true); addEventListener('input', onInput, true); addEventListener('scroll', onScroll, true);
  look();
  timer = setInterval(look, 300);
})();
