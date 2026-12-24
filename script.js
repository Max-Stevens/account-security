(() => {
  'use strict';
  const form = document.getElementById('checklist-form');
  const status = document.getElementById('storage-status');
  const boxes = Array.from(form.querySelectorAll('input[type="checkbox"]'));
  const key = 'account-security-checklist-v1';
  let storageAvailable = true;
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '{}');
    boxes.forEach(box => { box.checked = saved?.[box.name] === true; });
  } catch (_) {
    storageAvailable = false;
    status.textContent = 'Browser storage is unavailable. Your ticks will last only while this page stays open.';
  }
  function save() {
    if (!storageAvailable) return;
    try {
      const values = Object.fromEntries(boxes.map(box => [box.name, box.checked]));
      localStorage.setItem(key, JSON.stringify(values));
    } catch (_) {
      storageAvailable = false;
      status.textContent = 'Browser storage is unavailable. Your ticks will last only while this page stays open.';
    }
  }
  form.addEventListener('change', save);
  form.addEventListener('reset', () => {
    // Reset occurs after the event; save the intended cleared state directly.
    if (!storageAvailable) return;
    try { localStorage.removeItem(key); } catch (_) {
      storageAvailable = false;
      status.textContent = 'Browser storage is unavailable. Your ticks will last only while this page stays open.';
    }
  });
})();

(() => {
  'use strict';
  const button = document.getElementById('generate');
  const output = document.getElementById('generator-output');
  const resultPanel = document.getElementById('generator-result');
  const tip = document.getElementById('generator-tip');
  const clear = document.getElementById('clear-generator');
  const copy = document.getElementById('copy-generator');
  const status = document.getElementById('generator-status');
  const label = document.getElementById('generate-label');
  if (!button || !output || !resultPanel || !tip || !clear || !copy || !status || !label) return;
  button.hidden = false;
  let words;
  button.addEventListener('click', async () => {
    output.textContent = '';
    status.textContent = '';
    copy.hidden = true;
    button.disabled = true;
    try {
      if (!window.isSecureContext || !window.crypto?.getRandomValues) throw new Error('Secure randomness is unavailable. Open this page over HTTPS or on localhost.');
      if (!words) {
        const response = await fetch('eff_large_wordlist.txt');
        if (!response.ok) throw new Error('Could not load the word list.');
        const lines = (await response.text()).trim().split(/\r?\n/);
        words = lines.map(line => line.trim().split(/\s+/)[1]);
        if (words.length !== 7776 || words.some(word => !/^[a-z]+(?:-[a-z]+)*$/.test(word)) || new Set(words).size !== 7776) {
          words = undefined;
          throw new Error('The word list could not be verified.');
        }
      }
      const result = [];
      const random = new Uint32Array(1);
      const limit = Math.floor(0x100000000 / words.length) * words.length;
      while (result.length < 6) {
        window.crypto.getRandomValues(random);
        if (random[0] < limit) result.push(words[random[0] % words.length]);
      }
      output.textContent = result.join(' ');
      tip.hidden = false;
      copy.hidden = false;
      label.textContent = 'Generate another';
      status.textContent = 'Passphrase generated.';
    } catch (error) {
      output.textContent = `${error.message || 'Generation failed.'} You can use the EFF physical dice instructions instead.`;
      tip.hidden = true;
      status.textContent = 'Passphrase generation failed.';
    } finally {
      clear.hidden = false;
      resultPanel.classList.add('is-open');
      button.disabled = false;
    }
  });
  clear.addEventListener('click', () => {
    output.textContent = '';
    status.textContent = '';
    clear.hidden = true;
    copy.hidden = true;
    label.textContent = 'Generate passphrase';
    resultPanel.classList.remove('is-open');
    button.focus();
  });
  copy.addEventListener('click', async () => {
    const passphrase = output.textContent;
    if (!passphrase || copy.hidden) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(passphrase);
      if (output.textContent === passphrase) status.textContent = 'Copied to clipboard.';
    } catch (_) {
      if (output.textContent === passphrase) status.textContent = 'Could not copy. Select the passphrase and copy it manually.';
    }
  });
})();
