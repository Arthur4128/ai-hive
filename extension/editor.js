const $ = id => document.getElementById(id);
(async () => {
  const { draft, lang = ClickwaggleText.own() } = await chrome.storage.local.get(['draft', 'lang']);
  const t = ClickwaggleText.t(lang);
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = t[e.dataset.t]);
  if (!draft) { $('form').hidden = true; $('msg').textContent = t.none; return; }
  const guide = draft;
  guide.key ||= crypto.randomUUID();
  $('title').value = guide.title;
  $('lang').replaceChildren(...Object.entries(ClickwaggleText.LANGS).map(([k, v]) => new Option(v, k)));
  $('lang').value = guide.lang;

  function draw() {
    $('steps').replaceChildren(...guide.steps.map((s, i) => {
      const box = document.createElement('div'), row = document.createElement('div'), b = document.createElement('b'), x = document.createElement('button');
      box.className = 'step'; row.className = 'row';
      b.textContent = `${i + 1}. ${(s.d.field ? t.write : t.click)(s.d.label || s.d.text || '')}`;
      x.textContent = t.del; x.onclick = () => { guide.steps.splice(i, 1); draw(); };
      row.append(b, x);
      const l = document.createElement('label'), n = document.createElement('span'), a = document.createElement('textarea');
      n.textContent = t.note; a.value = s.note; a.maxLength = 400; a.oninput = () => { s.note = a.value; };
      l.append(n, a); box.append(row, l);
      return box;
    }));
  }
  draw();

  $('copy').onclick = async () => {
    if (!guide.steps.length) { $('msg').textContent = t.empty; return; }
    guide.title = $('title').value; guide.lang = $('lang').value;
    const link = await Clickwaggle.toLink(guide), done = { ...Clickwaggle.check(guide), key: guide.key };
    const { guides = [] } = await chrome.storage.local.get('guides');
    await chrome.storage.local.set({ draft: done, guides: [done, ...guides.filter(g => g.key !== done.key)] });
    $('link').value = link; $('link').hidden = false;
    try { await navigator.clipboard.writeText(link); $('msg').textContent = t.copied; } catch { $('msg').textContent = t.copyHand; $('link').select(); }
  };
})();
