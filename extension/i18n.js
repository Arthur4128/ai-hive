// Interface texts. To add a language, copy one block and translate the values.
globalThis.ClickwaggleText = (() => {
  const T = {
    en: {
      teach: 'Teach this site', teachHelp: 'Do the task as usual. Each click becomes a step. If it moves to another website, click the Clickwaggle icon there to continue.', moved: x => `The task moved to ${x}. Continue only if you trust this website.`, resume: 'Continue here', ready: 'See ready-made guides', covered: 'A notice is in front of this. Close it first.', follow: 'Follow this guide', stop: 'Stop', cancel: 'Cancel',
      recording: 'Recording', steps: n => n === 1 ? '1 step' : n + ' steps', finish: 'Finish', step: (i, n) => `Step ${i} of ${n}`,
      click: x => x ? `Click “${x}”` : 'Click the highlighted item', write: x => x ? `Fill in “${x}”` : 'Fill in the highlighted field',
      done: 'I did it', back: 'Back', skip: 'Skip', listen: 'Listen', translate: 'Translate', translating: 'Translating…', noTranslate: 'Translation is not available in this browser or for this language.',
      missing: 'I can’t find this step on the page. The site may have changed.', finished: 'Done! You reached the end of the guide.', close: 'Close',
      paste: 'Paste a guide link', open: 'Open', bad: 'This is not a valid guide link.', site: x => `This guide opens ${x}. Follow only guides from people you trust.`,
      blocked: 'Clickwaggle cannot work on this page. Open a normal website first.', denied: 'Without permission for this site, the guide cannot appear.',
      mine: 'My guides', edit: 'Edit', del: 'Delete', language: 'My language', running: 'A guide is active in this tab.',
      review: 'Review your guide', title: 'Title', written: 'Language of your explanations', note: 'Explanation (optional)', copy: 'Save and copy link', copied: 'Link copied. Send it to anyone.', copyHand: 'Saved. Copy the link below.',
      privacy: 'What people type is never recorded. The names of buttons and fields are, so remove any step that shows personal information.', empty: 'Keep at least one step.', none: 'No guide to review.'
    },
    pt: {
      teach: 'Ensinar neste site', teachHelp: 'Faça a tarefa normalmente. Cada clique vira um passo. Se for para outro site, clique no ícone da Clickwaggle lá para continuar.', moved: x => `A tarefa foi para ${x}. Continue só se você confia neste site.`, resume: 'Continuar aqui', ready: 'Ver guias prontos', covered: 'Há um aviso na frente disto. Feche o aviso primeiro.', follow: 'Seguir este guia', stop: 'Parar', cancel: 'Cancelar',
      recording: 'Gravando', steps: n => n === 1 ? '1 passo' : n + ' passos', finish: 'Terminar', step: (i, n) => `Passo ${i} de ${n}`,
      click: x => x ? `Clique em “${x}”` : 'Clique no item destacado', write: x => x ? `Preencha “${x}”` : 'Preencha o campo destacado',
      done: 'Já fiz', back: 'Voltar', skip: 'Pular', listen: 'Ouvir', translate: 'Traduzir', translating: 'Traduzindo…', noTranslate: 'A tradução não está disponível neste navegador ou para este idioma.',
      missing: 'Não encontrei este passo na página. O site pode ter mudado.', finished: 'Pronto! Você chegou ao fim do guia.', close: 'Fechar',
      paste: 'Cole o link de um guia', open: 'Abrir', bad: 'Este link de guia não é válido.', site: x => `Este guia abre ${x}. Siga só guias de pessoas em quem você confia.`,
      blocked: 'A Clickwaggle não funciona nesta página. Abra um site comum primeiro.', denied: 'Sem permissão para este site, o guia não pode aparecer.',
      mine: 'Meus guias', edit: 'Editar', del: 'Apagar', language: 'Meu idioma', running: 'Há um guia ativo nesta aba.',
      review: 'Revise o seu guia', title: 'Título', written: 'Idioma das suas explicações', note: 'Explicação (opcional)', copy: 'Salvar e copiar link', copied: 'Link copiado. Envie para quem quiser.', copyHand: 'Salvo. Copie o link abaixo.',
      privacy: 'O que a pessoa digita nunca é gravado. Os nomes de botões e campos são, então apague qualquer passo que mostre informação pessoal.', empty: 'Deixe pelo menos um passo.', none: 'Nenhum guia para revisar.'
    },
    es: {
      teach: 'Enseñar en este sitio', teachHelp: 'Haga la tarea normalmente. Cada clic se convierte en un paso. Si pasa a otro sitio, haga clic allí en el icono de Clickwaggle para continuar.', moved: x => `La tarea pasó a ${x}. Continúe solo si confía en este sitio.`, resume: 'Continuar aquí', ready: 'Ver guías listas', covered: 'Hay un aviso delante de esto. Ciérrelo primero.', follow: 'Seguir esta guía', stop: 'Parar', cancel: 'Cancelar',
      recording: 'Grabando', steps: n => n === 1 ? '1 paso' : n + ' pasos', finish: 'Terminar', step: (i, n) => `Paso ${i} de ${n}`,
      click: x => x ? `Haga clic en “${x}”` : 'Haga clic en el elemento resaltado', write: x => x ? `Complete “${x}”` : 'Complete el campo resaltado',
      done: 'Ya lo hice', back: 'Volver', skip: 'Saltar', listen: 'Escuchar', translate: 'Traducir', translating: 'Traduciendo…', noTranslate: 'La traducción no está disponible en este navegador o para este idioma.',
      missing: 'No encuentro este paso en la página. El sitio puede haber cambiado.', finished: '¡Listo! Llegó al final de la guía.', close: 'Cerrar',
      paste: 'Pegue el enlace de una guía', open: 'Abrir', bad: 'Este enlace de guía no es válido.', site: x => `Esta guía abre ${x}. Siga solo guías de personas de confianza.`,
      blocked: 'Clickwaggle no funciona en esta página. Abra primero un sitio normal.', denied: 'Sin permiso para este sitio, la guía no puede aparecer.',
      mine: 'Mis guías', edit: 'Editar', del: 'Borrar', language: 'Mi idioma', running: 'Hay una guía activa en esta pestaña.',
      review: 'Revise su guía', title: 'Título', written: 'Idioma de sus explicaciones', note: 'Explicación (opcional)', copy: 'Guardar y copiar enlace', copied: 'Enlace copiado. Envíelo a quien quiera.', copyHand: 'Guardado. Copie el enlace de abajo.',
      privacy: 'Lo que la persona escribe nunca se graba. Los nombres de botones y campos sí, así que borre cualquier paso que muestre información personal.', empty: 'Deje al menos un paso.', none: 'No hay guía para revisar.'
    },
    tr: {
      teach: 'Bu sitede öğret', teachHelp: 'İşi her zamanki gibi yapın. Her tıklama bir adım olur.', follow: 'Bu kılavuzu izle', stop: 'Durdur', cancel: 'Vazgeç',
      recording: 'Kaydediliyor', steps: n => n + ' adım', finish: 'Bitir', step: (i, n) => `Adım ${i} / ${n}`,
      click: x => x ? `“${x}” öğesine tıklayın` : 'Vurgulanan öğeye tıklayın', write: x => x ? `“${x}” alanını doldurun` : 'Vurgulanan alanı doldurun',
      done: 'Yaptım', back: 'Geri', skip: 'Atla', listen: 'Dinle', translate: 'Çevir', translating: 'Çevriliyor…', noTranslate: 'Çeviri bu tarayıcıda veya bu dil için kullanılamıyor.',
      missing: 'Bu adımı sayfada bulamıyorum. Site değişmiş olabilir.', finished: 'Bitti! Kılavuzun sonuna geldiniz.', close: 'Kapat',
      paste: 'Kılavuz bağlantısını yapıştırın', open: 'Aç', bad: 'Bu geçerli bir kılavuz bağlantısı değil.', site: x => `Bu kılavuz ${x} adresini açar. Yalnızca güvendiğiniz kişilerin kılavuzlarını izleyin.`,
      blocked: 'Clickwaggle bu sayfada çalışamaz. Önce normal bir web sitesi açın.', denied: 'Bu site için izin verilmezse kılavuz görünemez.',
      mine: 'Kılavuzlarım', edit: 'Düzenle', del: 'Sil', language: 'Dilim', running: 'Bu sekmede etkin bir kılavuz var.',
      review: 'Kılavuzunuzu gözden geçirin', title: 'Başlık', written: 'Açıklamalarınızın dili', note: 'Açıklama (isteğe bağlı)', copy: 'Kaydet ve bağlantıyı kopyala', copied: 'Bağlantı kopyalandı. İstediğiniz kişiye gönderin.', copyHand: 'Kaydedildi. Aşağıdaki bağlantıyı kopyalayın.',
      privacy: 'İnsanların yazdıkları asla kaydedilmez. Düğmelerin ve alanların adları ise kaydedilir; bu yüzden kişisel bilgi gösteren adımları silin.', empty: 'En az bir adım bırakın.', none: 'Gözden geçirilecek kılavuz yok.'
    }
  };
  const LANGS = { en: 'English', pt: 'Português', es: 'Español', fr: 'Français', de: 'Deutsch', it: 'Italiano', ja: '日本語', ko: '한국어', zh: '中文', vi: 'Tiếng Việt', hi: 'हिन्दी', ar: 'العربية', ru: 'Русский', uk: 'Українська', tr: 'Türkçe' };
  const own = () => { const l = (navigator.language || 'en').slice(0, 2); return LANGS[l] ? l : 'en'; };
  return { LANGS, own, t: l => ({ ...T.en, ...T[l] }) };
})();
