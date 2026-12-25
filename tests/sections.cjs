const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const script = fs.readFileSync('script.js', 'utf8');
const form = { querySelectorAll: () => [], addEventListener: () => {} };
const status = { textContent: '' };
const handlers = {};
const attrs = {};
const button = { setAttribute: (name, value) => { attrs[name] = value; } };
const title = { textContent: 'Create a strong master password' };
const head = { querySelector: () => title, appendChild: child => assert.equal(child, button), addEventListener: (name, fn) => { handlers[name] = fn; } };
const details = { open: false, addEventListener: (name, fn) => { handlers[name] = fn; } };
const classes = new Set();
const step = { querySelector: selector => selector === '.step-head' ? head : details, classList: { add: name => classes.add(name) } };
const document = {
  getElementById: id => id === 'checklist-form' ? form : id === 'storage-status' ? status : null,
  querySelectorAll: selector => { assert.equal(selector, '.step'); return [step]; },
  createElement: tag => { assert.equal(tag, 'button'); return button; }
};
vm.runInNewContext(script, { document, localStorage: { getItem: () => null } });
assert.equal(classes.has('header-disclosure'), true);
assert.equal(attrs['aria-expanded'], 'false');
assert.equal(attrs['aria-controls'], details.id);
let prevented = false;
const textClick = { target: { closest: () => null }, preventDefault: () => { prevented = true; } };
handlers.click(textClick);
assert.equal(prevented, true);
assert.equal(details.open, true);
assert.equal(attrs['aria-expanded'], 'true');
assert.match(attrs['aria-label'], /^Collapse/);
handlers.click(textClick);
assert.equal(details.open, false);
let checkboxPrevented = false;
handlers.click({ target: { closest: selector => { assert.equal(selector, '.checkbox-hit'); return {}; } }, preventDefault: () => { checkboxPrevented = true; } });
assert.equal(checkboxPrevented, false);
assert.equal(details.open, false);
details.open = true;
handlers.toggle();
assert.equal(attrs['aria-expanded'], 'true');
console.log('Header and chevron toggles, checkbox independence and accessibility state passed.');
