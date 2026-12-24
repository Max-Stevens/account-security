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
  let calls = 0;
  const button = { hidden: true, addEventListener: (_, fn) => { click = fn; } };
  const output = { textContent: '' };
  const form = { querySelectorAll: () => [], addEventListener: () => {} };
  const status = { textContent: '' };
  const document = { getElementById: id => ({ 'checklist-form': form, 'storage-status': status, generate: button, 'generator-output': output })[id] };
  const window = { isSecureContext: secure, crypto: { getRandomValues: a => { a[0] = calls++ === 0 ? 0xffffffff : 0; return a; } } };
  const localStorage = { getItem: () => null };
  const fetch = async () => ({ ok: true, text: async () => wordlist });
  vm.runInNewContext(source, { document, window, localStorage, fetch, Uint32Array });
  await click();
  return { output: output.textContent, calls, button };
}
(async () => {
  const success = await run();
  assert.equal(success.output.split(' ').length, 6);
  assert.equal(success.calls, 7); // Reject the out-of-range sample.
  assert.equal(success.button.disabled, false);
  assert.match((await run({ secure: false })).output, /unavailable/);
  assert.match((await run({ wordlist: 'invalid' })).output, /could not be verified/);
  console.log('Word list, secure generation, rejection sampling and failure handling passed.');
})().catch(error => { console.error(error); process.exitCode = 1; });
