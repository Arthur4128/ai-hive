// Uses the real extension in a real Chromium: teaches the practice site, then follows the guide.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.gif': 'image/gif' };
const server = createServer((q, r) => {
  // A small website whose login is on another website, for step 7.
  const path = q.url.split('?')[0], signedIn = /sid=1/.test(q.headers.cookie || '');
  const page = body => r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end('<!DOCTYPE html><title>Login</title>' + body);
  const to = (location, cookie) => r.writeHead(303, { location, ...(cookie && { 'set-cookie': cookie }) }).end();
  const onLogin = q.headers.host.startsWith('login.'), loginSite = base.replace('localhost', 'login.localhost');
  if (path === '/start') return page('<a href="/login">Enter</a>');
  if (path === '/logout') return to('/start', 'sid=; Max-Age=0; Path=/');
  if (path === '/back') return to('/account', 'sid=1; Path=/');
  if (path === '/login') return q.method === 'POST' ? to(base + 'back') : signedIn ? to('/account') : !onLogin ? to(loginSite + 'login') : page('<form method="post"><label>User <input name="user"></label><label>Password <input type="password" name="pass"></label><button>Sign in</button></form>');
  if (path === '/account') return signedIn ? page('<a href="/login">Appointments</a>') : to('/login');
  let p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (/[\\/]$/.test(p)) p += 'index.html';
  try { const b = readFileSync(join('_site', p)); r.writeHead(200, { 'content-type': types[extname(p)] || 'text/plain' }).end(b); } catch { r.writeHead(404).end(); }
}).listen(0);
await new Promise(r => server.on('listening', r));
const base = `http://localhost:${server.address().port}/`;

// Tests cannot click Chrome's own permission window, so this copy is allowed on localhost from the start.
const dir = mkdtempSync(join(tmpdir(), 'clickwaggle-'));
cpSync('extension', dir, { recursive: true });
const manifest = JSON.parse(readFileSync(join(dir, 'manifest.json')));
writeFileSync(join(dir, 'manifest.json'), JSON.stringify({ ...manifest, host_permissions: ['http://*.localhost/*'] }));

const ctx = await chromium.launchPersistentContext('', { channel: 'chromium', viewport: { width: 1000, height: 640 }, args: [`--disable-extensions-except=${dir}`, `--load-extension=${dir}`] });
ctx.setDefaultTimeout(8000);
const worker = async () => ctx.serviceWorkers()[0] || ctx.waitForEvent('serviceworker');
const begin = async (page, mode, lang, guide) => {
  await page.bringToFront();
  await (await worker()).evaluate(async ([mode, lang, guide]) => {
    const [tab] = await chrome.tabs.query({ active: true, url: 'http://localhost/*' });
    await begin({ mode, tabId: tab.id, lang, guide });
  }, [mode, lang, guide]);
};
mkdirSync('shots', { recursive: true });
let n = 0;
const shot = async page => { await page.waitForTimeout(400); await page.screenshot({ path: `shots/${String(++n).padStart(2, '0')}.png` }); };
const card = page => page.locator('#clickwaggle-host #card');
const says = async (page, text) => { await card(page).getByText(text).first().waitFor({ timeout: 12000 }); };

let failed = false;
try {
  // 1. Teach
  const page = await ctx.newPage();
  await page.goto(base + 'demo/index.html');
  await begin(page, 'teach', 'en', { title: 'Book a doctor', lang: 'en', url: page.url(), steps: [] });
  await says(page, '0 steps'); await shot(page);
  let done = 0;
  for (const name of ['新規予約', '内科', '14日（木）']) { await page.getByRole('link', { name }).click(); await says(page, ++done === 1 ? '1 step' : `${done} steps`); }
  await page.getByLabel('お名前').fill('');
  await page.getByLabel('お名前').click(); await page.keyboard.type('Ana Secret');
  await says(page, '4 steps'); await shot(page);
  await page.getByRole('button', { name: '予約する' }).click();
  await says(page, '5 steps');
  const [editor] = await Promise.all([ctx.waitForEvent('page'), card(page).getByRole('button', { name: 'Finish' }).click()]);

  // 2. Review and share
  await editor.waitForLoadState();
  const notes = ['Start here, even if it is your first time.', 'General medicine. Choose this one if you are not sure.', 'Pick the day that suits you.', 'Your name, as on your residence card.', 'This books the appointment.'];
  assert.equal(await editor.locator('textarea').count(), 5);
  for (const [i, x] of notes.entries()) await editor.locator('textarea').nth(i).fill(x);
  await editor.setViewportSize({ width: 1000, height: 640 }); await shot(editor);
  await editor.locator('#copy').click();
  await editor.locator('#link').waitFor();
  const link = await editor.locator('#link').inputValue(), code = link.split('#')[1];
  const guide = await editor.evaluate(l => Clickwaggle.fromLink(l), link);
  assert.ok(!JSON.stringify(guide).includes('Secret'), 'what was typed must not be in the guide');
  console.log('link length:', link.length);

  // 3. The link page
  const other = await ctx.newPage();
  await other.goto(`${base}g/#${code}`);
  await other.getByRole('heading', { name: 'Book a doctor' }).waitFor();
  assert.equal(await other.locator('#steps li').count(), 5);
  await shot(other);

  // 4. The popup reads a pasted link
  const popup = await ctx.newPage();
  await popup.goto(editor.url().replace('editor.html', 'popup.html'));
  await popup.locator('#link').fill('nonsense'); await popup.locator('#open').click();
  await popup.locator('#msg').waitFor();
  await popup.locator('#link').fill(link); await popup.locator('#open').click();
  await popup.locator('#where', { hasText: 'localhost' }).waitFor();
  await popup.close();

  // 5. Follow
  await begin(other, 'follow', 'en', guide);
  await other.waitForURL('**/demo/index.html');
  await says(other, 'Step 1 of 5'); await says(other, notes[0]); await shot(other);
  await other.reload(); await says(other, 'Step 1 of 5'); // survives a reload
  await other.getByRole('link', { name: '新規予約' }).click();
  await says(other, 'Step 2 of 5'); await shot(other);
  await card(other).getByRole('button', { name: 'Back' }).click(); await says(other, 'Step 1 of 5');
  await says(other, 'I can’t find this step'); // the first step is not on this page
  await card(other).getByRole('button', { name: 'Skip' }).click(); await says(other, 'Step 2 of 5');
  await other.getByRole('link', { name: '内科' }).click();
  await says(other, 'Step 3 of 5'); await shot(other);
  await other.getByRole('link', { name: '14日（木）' }).click();
  await says(other, 'Step 4 of 5'); await shot(other);
  await other.getByLabel('お名前').fill('Ana');
  await card(other).getByRole('button', { name: 'I did it' }).click();
  await says(other, 'Step 5 of 5'); await shot(other);
  await other.getByRole('button', { name: '予約する' }).click();
  await says(other, 'Done!'); await shot(other);
  await card(other).getByRole('button', { name: 'Close' }).click();
  await other.reload(); await other.waitForTimeout(800);
  assert.equal(await other.locator('#clickwaggle-host').count(), 0, 'nothing stays after the guide ends');

  // 6. Portuguese, and going straight from a field to the next button
  await begin(other, 'follow', 'pt', guide);
  for (const [i, name] of ['新規予約', '内科', '14日（木）'].entries()) { await says(other, `Passo ${i + 1} de 5`); await other.getByRole('link', { name }).click(); }
  await says(other, 'Passo 4 de 5');
  await other.getByLabel('お名前').fill('Ana'); await other.getByRole('button', { name: '予約する' }).click();
  await says(other, 'Pronto!');
  await card(other).getByRole('button', { name: 'Fechar' }).click();

  // 7. A login: what is typed stays out, and the form may end with Enter or not appear at all
  await other.goto(base + 'logout');
  await begin(other, 'teach', 'en', { title: 'Sign in', lang: 'en', url: base + 'start', steps: [] });
  await says(other, '0 steps');
  await other.getByRole('link', { name: 'Enter' }).click(); await says(other, '1 step');
  await other.getByLabel('User').click(); await other.keyboard.type('secret.user');
  await other.getByLabel('Password').click(); await other.keyboard.type('Secret-pass-9');
  await says(other, '3 steps');
  await other.getByRole('button', { name: 'Sign in' }).click(); await says(other, '4 steps');
  await other.getByRole('link', { name: 'Appointments' }).click(); await says(other, '5 steps');
  const stored = await (await worker()).evaluate(async () => (await chrome.storage.session.get('tabs')).tabs);
  assert.ok(!/secret/i.test(JSON.stringify(stored)), 'the login must not be stored');
  const login = Object.values(stored).find(x => x.mode === 'teach').guide;
  assert.deepEqual(login.sites, ['login.localhost']);
  await card(other).getByRole('button', { name: 'Cancel' }).click();
  await other.goto(base + 'logout');
  await begin(other, 'follow', 'en', login); await says(other, 'Step 1 of 5');
  await other.getByRole('link', { name: 'Enter' }).click(); await says(other, 'Step 2 of 5');
  await other.getByLabel('User').fill('a'); await other.getByLabel('Password').fill('b'); await other.keyboard.press('Enter');
  await other.waitForURL('**/account'); await says(other, 'Step 5 of 5');
  await begin(other, 'follow', 'en', login); // already signed in
  await says(other, 'Step 1 of 5'); await other.getByRole('link', { name: 'Enter' }).click();
  await other.waitForURL('**/account'); await says(other, 'Step 5 of 5');

  const hasTranslator = await (await worker()).evaluate(async () => {
    const [tab] = await chrome.tabs.query({ active: true, url: 'http://localhost/*' });
    return (await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: () => 'Translator' in self }))[0].result;
  });
  console.log('built-in translator visible to the guide in this Chromium:', hasTranslator);
  console.log('all browser checks passed');
} catch (e) {
  failed = true; console.error(e);
  for (const [i, p] of ctx.pages().entries()) await p.screenshot({ path: `shots/failure-${i}.png` }).catch(() => {});
}
await ctx.close(); server.close();
process.exit(failed ? 1 : 0);
