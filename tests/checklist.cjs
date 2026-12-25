const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const script = fs.readFileSync('script.js', 'utf8');
const key = 'account-security-checklist-v1';
function load(initial, failRead = false, failWrite = false) {
  let stored = initial;
  const handlers = {};
  const boxes = ['manager', 'master', 'mfa', 'recovery', 'import', 'passwords', 'passkeys'].map(name => ({ name, checked: false }));
  const status = { textContent: '' };
  const form = { querySelectorAll: selector => { assert.equal(selector, '.step-head input[type="checkbox"]'); return boxes; }, addEventListener: (name, callback) => { handlers[name] = callback; } };
  const localStorage = {
    getItem: () => { if (failRead) throw Error('blocked'); return stored; },
    setItem: (_, value) => { if (failWrite) throw Error('blocked'); stored = value; },
    removeItem: () => { if (failWrite) throw Error('blocked'); stored = null; }
  };
  vm.runInNewContext(script, { document: { getElementById: id => id === 'checklist-form' ? form : id === 'storage-status' ? status : null }, localStorage });
  return { boxes, status, handlers, stored: () => stored };
}
const app = load(JSON.stringify({ manager: true, master: false, passwords: true, passkeys: true }));
assert.equal(app.boxes[0].checked, true);
assert.equal(app.boxes[4].checked, false);
assert.equal(app.boxes[5].checked, true);
assert.equal(app.boxes[6].checked, true);
app.boxes[1].checked = true;
app.handlers.change();
assert.deepEqual(JSON.parse(app.stored()), { manager: true, master: true, mfa: false, recovery: false, import: false, passwords: true, passkeys: true });
app.handlers.reset();
assert.equal(app.stored(), null);
const blockedRead = load(null, true);
assert.match(blockedRead.status.textContent, /unavailable/);
blockedRead.boxes[0].checked = true;
blockedRead.handlers.change();
assert.equal(blockedRead.boxes[0].checked, true);
const blockedWrite = load(null, false, true);
blockedWrite.handlers.change();
assert.match(blockedWrite.status.textContent, /unavailable/);
const malformed = load('{invalid');
assert.match(malformed.status.textContent, /unavailable/);
console.log('Checklist persistence, reset, malformed data and storage failures passed.');
