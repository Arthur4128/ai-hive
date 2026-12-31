# Contributing

**Found a website where it fails?** Open an issue with the address, the step that failed and your Chrome version. Remove personal data from screenshots.

**Found a security or privacy problem?** Please use [a private report](https://github.com/Arthur4128/clickwaggle/security/advisories/new) instead of a public issue.

**Changing the code**

| File | What it does |
|---|---|
| `extension/guide.js` | What a guide is, the link, and how a step finds its element |
| `extension/content.js` | What appears on top of the website |
| `extension/background.js` | Keeps the guide going when the page changes |
| `extension/popup.*`, `extension/editor.*` | The menu and the review page |
| `extension/i18n.js` | All interface texts |
| `library/guides.json` | The ready-made guides |
| `site/` | The website, the link page and the practice site |

```
npm install
npm test
npx playwright install chromium
npm run test:browser
```

Three rules keep people safe: never record what is typed, never click for the person, and never send data to a server.
