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
