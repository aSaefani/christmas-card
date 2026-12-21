(() => {
  'use strict';
  if (!('serviceWorker' in navigator) || !window.isSecureContext || location.protocol === 'file:')
    return;

  const ui = window.cardLanguage;
  const byId = (id) => document.getElementById(id);
  const scope = new URL('./', location.href);
  const storageKey = 'christmas-card-saved-v1';
  const registration = navigator.serviceWorker
    .register('./service-worker.js')
    .then(() => navigator.serviceWorker.ready)
    .then(() => true)
    .catch(() => false);

  // Only explicit saves write a private fragment. Never store arbitrary URLs.
  function letters() {
    const list = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (!Array.isArray(list)) throw Error();
    return list.filter(
      (item) =>
        typeof item?.hash === 'string' &&
        /^#[kz][1-7]\.[\w-]{1,43000}$/.test(item.hash) &&
        typeof item.name === 'string',
    );
  }

  function update(list) {
    if (list.length) localStorage.setItem(storageKey, JSON.stringify(list));
    else localStorage.removeItem(storageKey);
  }

  if (!window.writing) {
    if (!location.hash) return;
    const save = byId('save-offline');
    const status = byId('offline-status');
    const library = byId('open-library');
    const hash = location.hash;
    byId('keep-letter').hidden = false;

    function saved() {
      save.hidden = true;
      library.hidden = false;
      ui.text(status, 'Tersimpan di browser ini.');
    }

    async function check(saveNow) {
      save.disabled = true;
      try {
        const ready = await Promise.race([
          registration,
          new Promise((resolve) => setTimeout(() => resolve(false), 8000)),
        ]);
        if (!ready || !(await caches.match(scope.href))) throw Error();
        const list = letters();
        if (list.some((item) => item.hash === hash)) return saved();
        if (!saveNow) {
          save.hidden = false;
          library.hidden = true;
          ui.text(status, '');
          return;
        }
        list.unshift({ hash, name: window.christmasLetter.recipient, date: Date.now() });
        update(list);
        saved();
      } catch {
        if (saveNow) ui.text(status, 'Gagal menyimpan. Periksa koneksi dan izin penyimpanan.');
      } finally {
        save.disabled = false;
      }
    }
    save.onclick = () => check(true);
    window.addEventListener('pageshow', () => check(false));
    window.addEventListener('storage', (event) => {
      if (!event.key || event.key === storageKey) check(false);
    });
    return;
  }

  if (new URLSearchParams(location.search).get('saved') !== '1') return;

  const library = byId('library');
  const install = byId('install-app');
  const help = byId('install-help');
  const list = byId('saved-list');
  library.hidden = false;
  let prompt;
  install.hidden =
    matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  byId('install-label').hidden = install.hidden;
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    prompt = event;
    help.hidden = true;
  });
  window.addEventListener('appinstalled', () => {
    install.hidden = true;
    byId('install-label').hidden = true;
    help.hidden = true;
  });
  install.onclick = async () => {
    if (!prompt) {
      help.hidden = !help.hidden;
      return;
    }
    const request = prompt;
    prompt = null;
    try {
      await request.prompt();
    } catch {
      help.hidden = false;
    }
  };

  function showLetters() {
    list.replaceChildren();
    const empty = byId('empty-list');
    try {
      const items = letters();
      empty.hidden = items.length > 0;
      empty.textContent = ui.t('Belum ada surat tersimpan.');
      for (const item of items) {
        const row = document.createElement('li');
        const link = document.createElement('a');
        link.href = scope.href + item.hash;
        link.dir = 'auto';
        link.textContent =
          item.name + ' · ' + new Date(item.date).toLocaleDateString(document.documentElement.lang);
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'paper-link';
        remove.textContent = ui.t('Hapus');
        remove.onclick = () => {
          if (!confirm(ui.t('Hapus surat dari perangkat ini?'))) return;
          try {
            update(letters().filter((entry) => entry.hash !== item.hash));
            showLetters();
          } catch {
            empty.hidden = false;
            empty.textContent = ui.t('Penyimpanan tidak tersedia.');
          }
        };
        row.append(link, remove);
        list.append(row);
      }
    } catch {
      empty.hidden = false;
      empty.textContent = ui.t('Penyimpanan tidak tersedia.');
    }
  }
  showLetters();
  library.open = true;
  if (list.childElementCount) {
    requestAnimationFrame(() => library.scrollIntoView({ block: 'center' }));
  }
  document.addEventListener('card-language', showLetters);
  window.addEventListener('pageshow', showLetters);
  window.addEventListener('storage', showLetters);
})();
