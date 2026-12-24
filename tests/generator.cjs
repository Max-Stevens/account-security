const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('script.js', 'utf8');
const list = fs.readFileSync('eff_large_wordlist.txt', 'utf8');
const lines = list.trim().split(/\r?\n/);
assert.equal(lines.length, 7776);
assert.equal(new Set(lines.map(line => line.trim().split(/\s+/)[1])).size, 7776);
async function run({ secure = true, wordlist = list } = {}) {
  let click;
  let clearClick;
  let calls = 0;
  let focused = false;
  const button = { hidden: true, addEventListener: (_, fn) => { click = fn; }, focus: () => { focused = true; } };
  const clear = { hidden: true, addEventListener: (_, fn) => { clearClick = fn; } };
  const classes = new Set();
  const panel = { classList: { add: value => classes.add(value), remove: value => classes.delete(value) } };
  const tip = { hidden: false };
  const output = { textContent: '' };
  const form = { querySelectorAll: () => [], addEventListener: () => {} };
  const status = { textContent: '' };
  const document = { getElementById: id => ({ 'checklist-form': form, 'storage-status': status, generate: button, 'generator-output': output, 'generator-result': panel, 'generator-tip': tip, 'clear-generator': clear })[id] };
  const window = { isSecureContext: secure, crypto: { getRandomValues: a => { a[0] = calls++ === 0 ? 0xffffffff : 0; return a; } } };
  const localStorage = { getItem: () => null };
  const fetch = async () => ({ ok: true, text: async () => wordlist });
  vm.runInNewContext(source, { document, window, localStorage, fetch, Uint32Array });
  await click();
  return { output, calls, button, clear, clearClick, classes, tip, isFocused: () => focused };
}
(async () => {
  const success = await run();
  assert.equal(success.output.textContent.split(' ').length, 6);
  assert.equal(success.calls, 7); // Reject the out-of-range sample.
  assert.equal(success.button.disabled, false);
  assert.equal(success.classes.has('is-open'), true);
  assert.equal(success.clear.hidden, false);
  success.clearClick();
  assert.equal(success.output.textContent, '');
  assert.equal(success.classes.has('is-open'), false);
  assert.equal(success.clear.hidden, true);
  assert.equal(success.isFocused(), true);
  const noCrypto = await run({ secure: false });
  assert.match(noCrypto.output.textContent, /unavailable/);
  assert.equal(noCrypto.tip.hidden, true);
  assert.match((await run({ wordlist: 'invalid' })).output.textContent, /could not be verified/);
  console.log('Word list, secure generation, rejection sampling and failure handling passed.');
})().catch(error => { console.error(error); process.exitCode = 1; });
