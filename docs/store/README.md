# Chrome Web Store: everything to paste

**Upload:** `chrome-web-store.zip` from the [latest release](https://github.com/Arthur4128/clickwaggle/releases/latest).
**Images:** `screenshot-1.png`, `screenshot-2.png`, `screenshot-3.png` (1280 x 800) and `promo.png` (440 x 280), in this folder. The icon is `extension/icons/128.png`.

## Listing

| Field | Text |
|---|---|
| Category | Accessibility |
| Language | English |
| Homepage | https://arthur4128.github.io/clickwaggle/ |
| Support | https://github.com/Arthur4128/clickwaggle/issues |
| Privacy policy | https://arthur4128.github.io/clickwaggle/privacy/ |

**Description (English)**

> Teach a website once. Anyone can follow, in their own language.
>
> Do a task on a website as usual. Clickwaggle turns your clicks into a guide that you share with a link. The other person sees, on the real website, where to click next. They always do the clicking.
>
> - Add short explanations to each step
> - Buttons and basic instructions in English, Portuguese, Spanish and Turkish
> - Explanations can be translated by the translator built into Chrome, when it is available
> - Text and voice
> - Works across websites, such as a separate sign-in page
> - Ready-made guides for some public services
>
> Private by design: what people type is never recorded, there is no account and no server, and the extension asks before it works on each website.
>
> Free and open source. Clickwaggle is not connected to the websites in its guides.

**Descrição (português)**

> Ensine um site uma vez. Qualquer pessoa consegue seguir, no idioma dela.
>
> Faça a tarefa normalmente. A Clickwaggle transforma os seus cliques em um guia que você envia por link. A outra pessoa vê, no site de verdade, onde clicar. Ela sempre dá os cliques.
>
> - Explicações curtas em cada passo
> - Botões e instruções básicas em português, inglês, espanhol e turco
> - As explicações podem ser traduzidas pelo tradutor do próprio Chrome, quando disponível
> - Texto e voz
> - Funciona quando a tarefa passa por outro site, como um login separado
> - Guias prontos para alguns serviços públicos
>
> O que a pessoa digita nunca é gravado. Não há conta nem servidor, e a extensão pede permissão para cada site.
>
> Grátis e de código aberto. A Clickwaggle não tem ligação com os sites dos guias.

## Privacy tab

**Single purpose:** Record the steps of a task on a website and show them, one at a time, on top of that website to another person.

| Permission | Why it is needed |
|---|---|
| `activeTab` | To read the address and title of the tab when the person opens the menu to teach or follow a guide. |
| `scripting` | To show the guide on top of the page the person chose. |
| `storage` | To keep the person's guides and language on their computer, and the current step of each tab. |
| Host permissions (optional) | A guide can be made for any website, so the list cannot be known in advance. No website is allowed at installation. Each one is requested when the person teaches or follows a guide there. |

**Remote code:** No. All the code is in the package.

**Data use:** guides stay on the computer or inside links the person chooses to share. The developer receives nothing. A guide contains website addresses and the names of buttons and fields, so read the current questions of the form and answer them with that in mind. It is not sold, not used for anything unrelated, and not used for credit.

## Steps

1. Create a [developer account](https://chrome.google.com/webstore/devconsole) and pay the registration fee.
2. Choose **New item** and upload the zip.
3. Paste the texts above and add the images.
4. Submit it. Google reviews it before it is published.
