const T = {
  en: ['Ready-made guides', 'Open one, click the Clickwaggle icon, and the steps appear on top of the real website.', 'Open guide', 'Checked on', 'Clickwaggle is not connected to these websites. The guides stop before any personal data is sent, and nothing you type is recorded.', 'Send a guide', n => n === 1 ? '1 step' : n + ' steps'],
  pt: ['Guias prontos', 'Abra um guia, clique no ícone da Clickwaggle, e os passos aparecem em cima do site de verdade.', 'Abrir guia', 'Conferido em', 'A Clickwaggle não tem ligação com estes sites. Os guias param antes do envio de dados pessoais, e nada do que você digita é gravado.', 'Enviar um guia', n => n === 1 ? '1 passo' : n + ' passos'],
  es: ['Guías listas', 'Abra una guía, haga clic en el icono de Clickwaggle y los pasos aparecerán sobre el sitio real.', 'Abrir guía', 'Comprobada el', 'Clickwaggle no tiene relación con estos sitios. Las guías paran antes de enviar datos personales, y nada de lo que escribe se graba.', 'Enviar una guía', n => n === 1 ? '1 paso' : n + ' pasos']
};
const lang = (navigator.language || 'en').slice(0, 2), known = T[lang] ? lang : 'en', t = T[known], put = (id, text) => document.getElementById(id).textContent = text;
document.documentElement.lang = known;
put('title', t[0]); put('intro', t[1]); put('note', t[4]); put('send', t[5]);
(async () => {
  const names = new Intl.DisplayNames([known], { type: 'language' });
  const all = await (await fetch('guides.json')).json();
  all.sort((a, b) => (b.guide.lang === lang) - (a.guide.lang === lang)); // the reader's language first
  document.getElementById('list').append(...await Promise.all(all.map(async ({ checked, guide }) => {
    const card = document.createElement('article'), h = document.createElement('h2'), p = document.createElement('p'), a = document.createElement('a');
    card.className = 'card'; h.textContent = guide.title; h.lang = guide.lang;
    p.textContent = `${Clickwaggle.hosts(guide).join(', ')} · ${names.of(guide.lang)} · ${t[6](guide.steps.length)} · ${t[3]} ${new Date(checked + 'T12:00').toLocaleDateString(known)}`;
    a.className = 'b main'; a.href = '../g/#' + await Clickwaggle.encode(guide); a.textContent = t[2];
    a.setAttribute('aria-label', `${t[2]}: ${guide.title}`);
    card.append(h, p, a);
    return card;
  })));
})();
