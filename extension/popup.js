const $ = id => document.getElementById(id), send = m => chrome.runtime.sendMessage(m);
let lang, tab, guide;
const t = () => ClickwaggleText.t(lang);
const say = text => { $('msg').textContent = text; $('msg').hidden = !text; };
const host = () => Clickwaggle.hosts(guide).join(', ');

function texts() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = t()[e.dataset.t]);
  if (guide) $('where').textContent = t().site(host());
}
function offer(g) { guide = g; say(''); $('title').textContent = g.title; $('offer').hidden = false; $('start').hidden = true; texts(); }

async function begin(mode, g) {
  await allow({ mode, tabId: tab.id, lang, guide: g }, Clickwaggle.hosts(g).map(Clickwaggle.origin));
}
async function allow(p, origins) {
  await send({ type: 'pending', p });
  if (await chrome.permissions.request({ origins })) { await send({ type: 'go' }); window.close(); }
  else { await send({ type: 'forget' }); say(t().denied); }
}
async function list() {
  const { guides = [] } = await chrome.storage.local.get('guides');
  $('mine').hidden = !guides.length;
  $('list').replaceChildren(...guides.map(g => {
    const row = document.createElement('div'), b = document.createElement('b');
    row.className = 'row'; b.textContent = g.title; row.append(b);
    const act = (text, fn) => { const x = document.createElement('button'); x.textContent = text; x.onclick = fn; row.append(x); };
    act(t().open, () => offer(g));
    act(t().edit, async () => { await chrome.storage.local.set({ draft: g }); chrome.tabs.create({ url: 'editor.html' }); });
    act(t().del, async () => { await chrome.storage.local.set({ guides: guides.filter(x => x.key !== g.key) }); list(); });
    return row;
  }));
}

$('teach').onclick = () => {
  let ok = false;
  try { const u = new URL(tab.url); ok = u.protocol === 'https:' || (u.protocol === 'http:' && u.hostname === 'localhost'); } catch {}
  if (!ok) return say(t().blocked);
  const u = new URL(tab.url);
  begin('teach', { title: tab.title || '', lang, url: u.origin + u.pathname, steps: [] }).catch(() => say(t().blocked));
};
$('follow').onclick = () => begin('follow', guide).catch(() => say(t().blocked));
$('open').onclick = () => Clickwaggle.fromLink($('link').value).then(offer, () => say(t().bad));
$('resume').onclick = () => allow({ mode: 'resume', tabId: tab.id }, [Clickwaggle.origin(new URL(tab.url).hostname)]).catch(() => say(t().blocked));
$('stop').onclick = async () => {
  await send({ type: 'stop', tabId: tab.id });
  await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: () => window.__clickwaggle?.() }).catch(() => {});
  window.close();
};
$('lang').onchange = async e => { lang = e.target.value; await chrome.storage.local.set({ lang }); texts(); list(); };

(async () => {
  lang = (await chrome.storage.local.get('lang')).lang || ClickwaggleText.own();
  $('lang').replaceChildren(...Object.entries(ClickwaggleText.LANGS).map(([k, v]) => new Option(v, k)));
  $('lang').value = lang;
  [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  texts(); list();
  if (await send({ type: 'get', tabId: tab.id })) {
    $('active').hidden = false; $('start').hidden = true;
    const here = /^https?:/.test(tab.url || '') && new URL(tab.url).hostname;
    if (here && !await chrome.permissions.contains({ origins: [Clickwaggle.origin(here)] }).catch(() => true)) { $('movedTo').textContent = t().moved(here); $('moved').hidden = false; }
  }
  else if (Clickwaggle.isLink(tab.url)) Clickwaggle.fromLink(tab.url).then(offer, () => say(t().bad));
})();
