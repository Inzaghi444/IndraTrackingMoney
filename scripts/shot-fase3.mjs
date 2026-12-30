import { chromium } from 'playwright-core';
import { mkdirSync, existsSync } from 'node:fs';

const OUT = 'screenshots';
mkdirSync(OUT, { recursive: true });
const executablePath = ['C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'].find((p) => existsSync(p));
const browser = await chromium.launch({ executablePath });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: 'dark' });
const page = await ctx.newPage();
page.on('pageerror', (e) => console.log('[pageerror]', String(e).slice(0, 300)));

await page.goto('http://localhost:3000/', { waitUntil: 'networkidle' });
await page.waitForTimeout(1600);
await page.screenshot({ path: `${OUT}/landing-desktop.png`, fullPage: true });
console.log('ok: landing-desktop');

await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle' });
await page.waitForTimeout(1400);
await page.screenshot({ path: `${OUT}/login-desktop.png`, fullPage: true });
console.log('ok: login-desktop');

await page.setViewportSize({ width: 390, height: 844 });
await page.goto('http://localhost:3000/', { waitUntil: 'networkidle' });
await page.waitForTimeout(1400);
await page.screenshot({ path: `${OUT}/landing-mobile.png`, fullPage: true });
console.log('ok: landing-mobile');

await browser.close();
