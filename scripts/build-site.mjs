// Puts the website together. The link page uses the same guide.js as the extension.
import { cpSync, existsSync, rmSync } from 'node:fs';
rmSync('_site', { recursive: true, force: true });
cpSync('site', '_site', { recursive: true });
cpSync('extension/guide.js', '_site/g/guide.js');
cpSync('extension/icons/128.png', '_site/icon.png');
cpSync('library/guides.json', '_site/guides/guides.json');
if (existsSync('docs/media/demo.gif')) cpSync('docs/media/demo.gif', '_site/demo.gif');
