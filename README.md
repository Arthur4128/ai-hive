<p align="center"><img src="extension/icons/128.png" alt="" width="96"></p>
<h1 align="center">Clickwaggle</h1>
<p align="center"><b>Teach a website once. Anyone can follow, in their own language.</b></p>
<p align="center">English · <a href="docs/README.pt-BR.md">Português</a></p>
<p align="center">
<a href="https://github.com/Arthur4128/clickwaggle/actions/workflows/ci.yml"><img src="https://github.com/Arthur4128/clickwaggle/actions/workflows/ci.yml/badge.svg" alt="Tests"></a>
<a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT license"></a>
<a href="https://arthur4128.github.io/clickwaggle/"><img src="https://img.shields.io/badge/website-open-ffc526" alt="Website"></a>
</p>

Your mother calls again: *"Where do I click now?"* Or a friend moved abroad and cannot read the clinic's website.

With Clickwaggle you do the task once in your browser. Your clicks become a guide, the guide becomes a **link**, and the link shows the other person **where to click, on the real website**.

![A guide in English on top of a Japanese website](docs/media/demo.gif)

## Try it in two minutes

1. Download **clickwaggle-extension.zip** from the [latest release](https://github.com/Arthur4128/clickwaggle/releases/latest) and extract it.
2. Open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and choose the `clickwaggle` folder.
3. Open the [practice site](https://arthur4128.github.io/clickwaggle/demo/), a fictional Japanese clinic.
4. Click the Clickwaggle icon, choose **Teach this site**, and book an appointment.
5. Press **Finish**, add your explanations, and copy the link.

Or try a [ready-made guide](https://arthur4128.github.io/clickwaggle/guides/) for GOV.UK, NHS, USA.gov, gov.br or service-public.fr.

It needs Chrome 120 or newer on a computer. It is not in the Chrome Web Store yet.

## How it works

| | |
|---|---|
| **Teach** | Each click becomes a step. You add short explanations in your own language. |
| **Share** | The guide is compressed inside the link. No upload, no account. |
| **Follow** | A frame shows the next button, with text and voice. **The person always does the clicking.** |
| **Understand** | Basic instructions appear in English, Portuguese, Spanish or Turkish. Your explanations can be translated by the [translator built into Chrome](https://developer.chrome.com/docs/ai/translator-api) (version 138 or newer). |

**When a website changes,** Clickwaggle looks for the step again by its text, label, name and link. If it is not sure, it says so instead of pointing to the wrong button.

## Privacy

- **What people type is never recorded.** The [tests](tests/guide.test.mjs) check this.
- **There is no server.** Nothing is sent to us, and there is no tracking.
- **It asks for each website.** The extension cannot see a site until you teach or follow a guide there.
- Names of buttons and fields do go into the guide. You review every step before sharing.
- Anyone with the link can read the guide. Do not write anything private in it.

**Safety:** a guide can open any website, so Clickwaggle always shows the address first. Follow only guides from people you trust.

## What it cannot do yet

- Phones. It works only on computers.
- Continue by itself on a second website while you teach. When the task moves to another address, such as a separate sign-in page, click the Clickwaggle icon there and choose **Continue here**. People who follow the guide allow all its websites at the start.
- Content inside frames (`iframe`) and components that are closed to extensions.
- Two identical buttons on the same page: it will say it cannot find the step.
- Close notices that cover the page, such as cookie banners. It tells the person to close them first.
- Everything on the web. In December 2026 we taught and followed short guides on GOV.UK, NHS, USA.gov, gov.br and Wikipedia in Chrome 159, and one English to Portuguese translation worked. Other websites and languages will show new problems. [Tell us what broke](https://github.com/Arthur4128/clickwaggle/issues).

## Where this is going

A bee does a "waggle dance" to show the others where to go. That is the goal: **one person's help should reach everyone who gets stuck in the same place.** Until December 2026 the project was called AI Hive.

1. **Now:** you help someone you know, with a link.
2. **Next:** Chrome Web Store, more languages, and testing with immigrant families and older people.
3. **Later:** a bigger [library of guides](https://arthur4128.github.io/clickwaggle/guides/), and phones.

## Help

You do not need to code. The most useful things are:

- **Try it on a website you use** and tell us what happened.
- **[Send a guide](https://github.com/Arthur4128/clickwaggle/issues/new?template=guide.yml)** for a public service in your country.
- **Translate the interface:** copy one block in [`extension/i18n.js`](extension/i18n.js).
- **Watch someone follow a guide** and tell us where they got stuck.

To change the code, there is no build step: edit `extension/` and reload it. See [CONTRIBUTING.md](CONTRIBUTING.md).

If you know someone who would use this, send it to them. A star also helps other people find it.

## License

[MIT](LICENSE). Made by [Arthur4128](https://github.com/Arthur4128).
