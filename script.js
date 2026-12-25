(() => {
  'use strict';
  const form = document.getElementById('checklist-form');
  const status = document.getElementById('storage-status');
  const boxes = Array.from(form.querySelectorAll('.step-head input[type="checkbox"]'));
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
  document.querySelectorAll?.('.step').forEach((step, index) => {
    const head = step.querySelector('.step-head');
    const details = step.querySelector(':scope > details');
    const title = head?.querySelector('strong');
    if (!head || !details || !title) return;
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'step-toggle';
    toggle.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
    details.id = `step-details-${index + 1}`;
    toggle.setAttribute('aria-controls', details.id);
    head.appendChild(toggle);
    step.classList.add('header-disclosure');
    function update() {
      toggle.setAttribute('aria-expanded', String(details.open));
      toggle.setAttribute('aria-label', `${details.open ? 'Collapse' : 'Expand'} ${title.textContent}`);
    }
    head.addEventListener('click', event => {
      if (event.target.closest('.checkbox-hit')) return;
      event.preventDefault();
      details.open = !details.open;
      update();
    });
    details.addEventListener('toggle', update);
    update();
  });
})();

(() => {
  'use strict';
  const button = document.getElementById('generate');
  const output = document.getElementById('generator-output');
  const resultPanel = document.getElementById('generator-result');
  const clear = document.getElementById('clear-generator');
  const copy = document.getElementById('copy-generator');
  const label = document.getElementById('generate-label');
  const options = document.getElementById('generator-options');
  const capitals = document.getElementById('option-capitals');
  const digits = document.getElementById('option-digits');
  const useSeparator = document.getElementById('option-separator');
  const separator = document.getElementById('separator-symbol');
  const wordCount = document.getElementById('word-count');
  if (!button || !output || !resultPanel || !clear || !copy || !label || !options || !capitals || !digits || !useSeparator || !separator || !wordCount) return;
  button.hidden = false;
  options.hidden = false;
  let words;
  let selectedWords;
  let generation = 0;
  const random = new Uint32Array(1);
  function randomBelow(n) {
    const limit = Math.floor(0x100000000 / n) * n;
    do { window.crypto.getRandomValues(random); } while (random[0] >= limit);
    return random[0] % n;
  }
  function renderPassphrase() {
    const maskLimit = (1 << selectedWords.length) - 1;
    const capitalMask = capitals.checked ? randomBelow(maskLimit) + 1 : 0;
    const digitMask = digits.checked ? randomBelow(maskLimit) + 1 : 0;
    const formatted = selectedWords.map((word, index) => {
      if (capitalMask & (1 << index)) word = word[0].toUpperCase() + word.slice(1);
      if (digitMask & (1 << index)) {
        const digit = String(randomBelow(10));
        word = randomBelow(2) ? word + digit : digit + word;
      }
      return word;
    });
    output.textContent = formatted.join(useSeparator.checked ? separator.value : ' ');
    copy.textContent = 'Copy';
  }
  button.addEventListener('click', async () => {
    const currentGeneration = ++generation;
    selectedWords = undefined;
    output.textContent = '';
    copy.textContent = 'Copy';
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
      if (currentGeneration !== generation) return;
      selectedWords = Array.from({ length: Number(wordCount.value) }, () => words[randomBelow(words.length)]);
      renderPassphrase();
      copy.hidden = false;
      label.textContent = 'Generate another';
    } catch (error) {
      if (currentGeneration !== generation) return;
      output.textContent = `${error.message || 'Generation failed.'} You can use the EFF physical dice instructions instead.`;
    } finally {
      if (currentGeneration === generation) {
        clear.hidden = false;
        resultPanel.classList.add('is-open');
      }
      button.disabled = false;
    }
  });
  clear.addEventListener('click', () => {
    generation++;
    selectedWords = undefined;
    output.textContent = '';
    copy.textContent = 'Copy';
    clear.hidden = true;
    copy.hidden = true;
    label.textContent = 'Generate passphrase';
    resultPanel.classList.remove('is-open');
    button.focus();
  });
  options.addEventListener('change', () => {
    separator.disabled = !useSeparator.checked;
    if (selectedWords) {
      const count = Number(wordCount.value);
      while (selectedWords.length < count) selectedWords.push(words[randomBelow(words.length)]);
      selectedWords.length = count;
      renderPassphrase();
    }
  });
  document.getElementById('checklist-form').addEventListener('reset', () => {
    generation++;
    selectedWords = undefined;
    output.textContent = '';
    copy.textContent = 'Copy';
    clear.hidden = true;
    copy.hidden = true;
    label.textContent = 'Generate passphrase';
    separator.disabled = true;
    resultPanel.classList.remove('is-open');
  });
  copy.addEventListener('click', async () => {
    const passphrase = output.textContent;
    if (!passphrase || copy.hidden) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(passphrase);
      if (output.textContent === passphrase) copy.textContent = 'Copied';
    } catch (_) {
      if (output.textContent === passphrase) copy.textContent = 'Copy failed — select text';
    }
  });
})();
