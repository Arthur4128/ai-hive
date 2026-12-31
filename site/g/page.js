const T = {
  en: ['Someone made this guide for you', 'This guide opens', 'Follow only guides from people you trust.', 'How to follow', 'Install Clickwaggle on your computer, in Chrome.', 'Come back to this page and click the Clickwaggle icon, next to the address bar.', 'Choose “Follow this guide”.', 'How to install', 'This guide link is not valid', 'Ask the person to send it again. The link must be complete.', x => `Click “${x}”`, x => `Fill in “${x}”`],
  pt: ['Alguém fez este guia para você', 'Este guia abre', 'Siga só guias de pessoas em quem você confia.', 'Como seguir', 'Instale a Clickwaggle no computador, no Chrome.', 'Volte a esta página e clique no ícone da Clickwaggle, ao lado da barra de endereço.', 'Escolha “Seguir este guia”.', 'Como instalar', 'Este link de guia não é válido', 'Peça para a pessoa enviar de novo. O link precisa estar completo.', x => `Clique em “${x}”`, x => `Preencha “${x}”`],
  es: ['Alguien hizo esta guía para usted', 'Esta guía abre', 'Siga solo guías de personas de confianza.', 'Cómo seguirla', 'Instale Clickwaggle en su computadora, en Chrome.', 'Vuelva a esta página y haga clic en el icono de Clickwaggle, junto a la barra de direcciones.', 'Elija “Seguir esta guía”.', 'Cómo instalar', 'Este enlace de guía no es válido', 'Pida que se lo envíen de nuevo. El enlace debe estar completo.', x => `Haga clic en “${x}”`, x => `Complete “${x}”`]
};
const lang = (navigator.language || 'en').slice(0, 2), t = T[lang] || T.en, put = (id, text) => document.getElementById(id).textContent = text;
document.documentElement.lang = T[lang] ? lang : 'en';
async function show() {
  try {
    const g = await Clickwaggle.decode(location.hash.slice(1));
    put('lead', t[0]); put('title', g.title); put('where', `${t[1]} ${Clickwaggle.hosts(g).join(', ')}. ${t[2]}`);
    put('howTitle', t[3]); put('a', t[4]); put('b', t[5]); put('c', t[6]); put('install', t[7]);
    document.getElementById('steps').replaceChildren(...g.steps.map(s => {
      const li = document.createElement('li'), name = s.d.label || s.d.text || '…';
      li.textContent = (s.d.field ? t[11] : t[10])(name) + (s.note ? `: ${s.note}` : ''); li.dir = 'auto';
      return li;
    }));
    document.getElementById('card').hidden = document.getElementById('how').hidden = false;
  } catch { put('lead', ''); put('title', t[8]); put('lead', t[9]); document.getElementById('card').hidden = document.getElementById('how').hidden = true; }
}
addEventListener('hashchange', show);
show();
