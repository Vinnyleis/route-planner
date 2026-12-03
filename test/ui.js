const { chromium, devices } = require('playwright');
const fs = require('fs');
(async () => {
  const lines = fs.readFileSync(__dirname + '/pa_addresses.txt', 'utf8').split('\n').filter(Boolean);
  const b = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } });
  const errs = [];
  for (const [name, opts] of [['desktop', { viewport: { width: 1400, height: 900 } }], ['phone', { ...devices['iPhone 13'] }]]) {
    const ctx = await b.newContext(opts); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(name + ': ' + e.message));
    await p.goto('http://localhost:8811/route-planner.html');
    await p.waitForTimeout(1500);
    await p.screenshot({ path: `${__dirname}/ui-${name}-plan.png` });
    await p.fill('#addr', lines.join('\n'));
    await p.click('#k button[data-v="4"]');
    await p.click('#go');
    await p.waitForSelector('#v-res:not([hidden])', { timeout: 300000 });
    await p.waitForFunction(() => document.querySelector('#golabel').textContent === 'Optimize routes', null, { timeout: 120000 });
    await p.waitForTimeout(1500);
    await p.screenshot({ path: `${__dirname}/ui-${name}-routes.png` });
    await p.click('.card[data-i="0"] .ch'); await p.waitForTimeout(900);
    await p.screenshot({ path: `${__dirname}/ui-${name}-open.png` });
    console.log(name, 'ok:', (await p.textContent('#summary')).replace(/\s+/g, ' ').trim());
    await ctx.close();
  }
  console.log('Errors:', errs.length ? errs : 'none');
  await b.close();
})().catch(e => { console.error('FAILED', e); process.exit(1); });
