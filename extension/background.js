// Keeps the state of each tab, because a guide continues when the page changes.
let line = Promise.resolve();
const queue = job => (line = line.then(job, job)); // one change at a time
const all = async () => (await chrome.storage.session.get('tabs')).tabs || {};
const save = tabs => chrome.storage.session.set({ tabs });

// Chrome may change the order of stored keys, so compare them sorted.
const same = (a, b) => JSON.stringify(Object.entries(a || {}).sort()) === JSON.stringify(Object.entries(b || {}).sort());

const inject = tabId => chrome.scripting.executeScript({ target: { tabId }, files: ['guide.js', 'i18n.js', 'content.js'] })
  .catch(e => console.warn('AI Hive cannot run on this page:', e.message));

// p: { mode: 'teach' | 'follow', tabId, lang, guide }
async function begin(p) {
  await queue(async () => { const tabs = await all(); tabs[p.tabId] = { mode: p.mode, lang: p.lang, guide: p.guide, at: 0 }; await save(tabs); });
  if (p.mode === 'teach') await inject(p.tabId);
  else await chrome.tabs.update(p.tabId, { url: p.guide.url }); // the guide appears when the page loads
}

// The popup may close while Chrome asks for permission, so the request waits here.
const go = async () => {
  const p = await queue(async () => { const { pending } = await chrome.storage.session.get('pending'); await chrome.storage.session.remove('pending'); return pending; });
  if (p) await begin(p);
};
chrome.permissions.onAdded.addListener(go);

const actions = {
  pending: m => queue(() => chrome.storage.session.set({ pending: m.p })),
  forget: () => queue(() => chrome.storage.session.remove('pending')),
  go,
  get: (m, tabId) => queue(async () => (await all())[tabId] || null),
  step: (m, tabId) => queue(async () => {
    const tabs = await all(), s = tabs[tabId];
    if (s?.mode !== 'teach') return null;
    const last = s.guide.steps.at(-1);
    if (s.guide.steps.length < 60 && !same(last?.d, m.d)) s.guide.steps.push({ note: '', d: m.d });
    await save(tabs);
    return s;
  }),
  update: (m, tabId) => queue(async () => {
    const tabs = await all(), s = tabs[tabId];
    if (!s) return null;
    if (Number.isInteger(m.at)) s.at = m.at;
    if (Array.isArray(m.tr)) s.tr = m.tr;
    await save(tabs);
    return s;
  }),
  stop: (m, tabId) => queue(async () => {
    const tabs = await all(), s = tabs[tabId];
    delete tabs[tabId];
    await save(tabs);
    if (m.keep && s?.guide.steps.length) {
      await chrome.storage.local.set({ draft: s.guide });
      await chrome.tabs.create({ url: 'editor.html' });
    }
  })
};
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  const act = actions[m?.type];
  if (!act) return;
  act(m, m.tabId ?? sender.tab?.id).then(r => reply(r ?? null), () => reply(null));
  return true;
});

chrome.tabs.onUpdated.addListener(async (tabId, info) => {
  if (info.status === 'complete' && (await all())[tabId]) inject(tabId);
});
chrome.tabs.onRemoved.addListener(tabId => queue(async () => { const tabs = await all(); if (tabs[tabId]) { delete tabs[tabId]; await save(tabs); } }));
