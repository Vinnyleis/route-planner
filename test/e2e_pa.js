const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const lines = fs.readFileSync(__dirname + '/pa_addresses.txt', 'utf8').split('\n').filter(Boolean);
  const b = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } });
  const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8811/route-planner.html');
  console.log('Default start:', await p.inputValue('#start'), '| end back at start:', await p.isChecked('#ret'));
  await p.fill('#addr', lines.join('\n'));
  await p.click('#k button[data-v="4"]');
  const t0 = Date.now();
  await p.click('#go');
  const first = await Promise.race([
    p.waitForSelector('#skip', { timeout: 300000 }).then(() => 'warn'),
    p.waitForSelector('#v-res:not([hidden])', { timeout: 300000 }).then(() => 'done')]);
  if (first === 'warn') { console.log('Warning shown:', await p.textContent('.warn b')); await p.click('#skip'); await p.waitForSelector('#v-res:not([hidden])', { timeout: 300000 }); }
  await p.waitForFunction(() => document.querySelector('#golabel').textContent === 'Optimize routes', null, { timeout: 120000 });
  console.log('Finished in', ((Date.now() - t0) / 1000).toFixed(0), 's');
  console.log('Summary:', (await p.textContent('#summary')).replace(/\s+/g, ' ').trim(), '|', await p.textContent('#note'));
  for (const c of await p.$$eval('.card .m', els => els.map(e => e.textContent))) console.log('  ', c);
  const start = await p.evaluate(() => document.querySelectorAll('.pin.home').length);
  console.log('Start/end marker on map:', start ? 'still shown (BAD)' : 'hidden');
  await p.click('.card[data-i="0"] .ch'); await p.waitForTimeout(1200);
  await p.screenshot({ path: __dirname + '/screenshot-stroudsburg.png' });
  console.log('Errors:', errs.length ? errs : 'none');
  await b.close();
})().catch(e => { console.error('E2E FAILED', e); process.exit(1); });
