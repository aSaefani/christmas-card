(() => {
  'use strict';
  const ui = window.cardLanguage;
  const byId = id => document.getElementById(id);
  const baseUrl = new URL(location.href);
  baseUrl.hash = '';
  baseUrl.search = '';
  const base = baseUrl.href;
  const hasContent = value => /[^\s\p{Cf}\p{Cc}]/u.test(value);
  const fallback = 'Sahabatku';
  const themes = ['midnight', 'golden', 'snow'];
  // Positions in a k5 link follow the three boxes from left to right.
  const giftKinds = ['wish', 'star', 'rudolph'];
  const root = document.documentElement;
  function setTheme(theme) {
    if (root.dataset.theme === theme) return;
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content =
      getComputedStyle(root).getPropertyValue('--night').trim();
    document.dispatchEvent(new Event('card-theme'));
  }
  const publicBase = location.protocol === 'file:' ? document.querySelector('link[rel=canonical]')?.href || base : base;
  const sample = new URLSearchParams(location.search).get('to')?.trim().slice(0, 60);

  // A fragment stays in the browser. Base64url transports UTF-8, it is not encryption.
  function pack(data) {
    const bytes = new TextEncoder().encode(JSON.stringify(data));
    return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function unpack(hash, type, size) {
    if (hash.length > 34000 || !hash.startsWith('#' + type + '.') || !/^[A-Za-z0-9_-]+$/.test(hash.slice(4))) return null;
    try {
      const bytes = Uint8Array.from(atob(hash.slice(4).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
      const data = JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(bytes));
      return Array.isArray(data) && data.length === size && data.every(v => typeof v === 'string') ? data : null;
    } catch { return null; }
  }
  const validName = name => name.length <= 60 && !/[\r\n]/.test(name);
  function makeLink({recipient, message, sender, wish, notes}) {
    // Keep the link format stable. Playback changes in a preview stay local.
    const data = [recipient, message, sender, wish, root.lang, 'music', 'auto'];
    if (notes.some(Boolean)) return publicBase + '#k5.' + pack([...data, root.dataset.theme, ...notes]);
    // Do not lengthen links or QR codes when the gift messages are unchanged.
    if (root.dataset.theme === 'midnight') return publicBase + '#k3.' + pack(data);
    return publicBase + '#k4.' + pack([...data, root.dataset.theme]);
  }
  function readCard(hash) {
    if (!hash) return sample ? {recipient: sample, message: 'Semoga Natalmu hangat dan penuh tawa.', sender: ''} : null;
    const data = unpack(hash, 'k1', 3) || unpack(hash, 'k2', 4) || unpack(hash, 'k3', 7) || unpack(hash, 'k4', 8) ||
      unpack(hash, 'k5', 8 + giftKinds.length);
    if (!data) return null;
    const [recipient, message, sender, wish = '', lang, audio, motion, theme = 'midnight', ...notes] = data;
    if (!themes.includes(theme)) return null;
    if (data.length >= 7 && (!['id','en'].includes(lang) || !['muted','music'].includes(audio) ||
        !['auto','reduce'].includes(motion))) return null;
    if (!validName(recipient) || !validName(sender) || !hasContent(recipient) || !hasContent(message) ||
        message.length > 4000 || wish.length > 80 || /[\r\n]/.test(wish)) return null;
    const card = {recipient, message, sender, wish};
    if (notes.length) {
      if (notes.some(note => note.length > 120)) return null;
      card.giftNotes = Object.fromEntries(giftKinds.map((kind,i) => [kind, hasContent(notes[i]) ? notes[i].trim() : '']));
    }
    window.cardSettings = lang ? {lang, audio, motion, theme} : null;
    return card;
  }
  function showName(name) {
    byId('recipient-preview').textContent = name;
    byId('recipient-preview').classList.toggle('long-name', name.length > 16);
    byId('recipient-preview').classList.toggle('extended-name', name.length > 32);
  }
  window.renderLetter = ({recipient, message, sender}) => {
    showName(recipient);
    byId('letter-recipient').textContent = recipient;
    byId('letter-message').textContent = message;
    byId('letter-sender').textContent = sender;
    byId('letter-sender').parentElement.hidden = !sender;
  };
  // Navigating between two links on the same page must also reset gifts and music.
  window.addEventListener('hashchange', () => location.reload());
  window.christmasLetter = readCard(location.hash);
  window.writing = !window.christmasLetter;
  if (!window.writing) {
    document.querySelector('.site-header').remove();
    setTheme(window.cardSettings?.theme || 'midnight');
    ui.forCard(window.cardSettings?.lang);
    // Lay out the real name before the scene measures its flight path.
    window.renderLetter(window.christmasLetter);
    if (!location.hash) ui.text(byId('letter-message'), window.christmasLetter.message);
    const {recipient, sender, wish} = window.christmasLetter;
    if (wish && hasContent(wish)) {
      byId('hidden-wish').textContent = wish;
      byId('hidden-wish').dir = 'auto';
    }
    if (hasContent(sender)) {
      const names = [sender, recipient, root.lang];
      byId('reply').href = root.dataset.theme === 'midnight'
        ? base + '#r2.' + pack(names) : base + '#r3.' + pack([...names, root.dataset.theme]);
      byId('reply').hidden = false;
    }
    return;
  }

  document.body.classList.add('writing');
  const cover = byId('main');
  cover.querySelector('.christmas-scene').inert = true;
  cover.prepend(document.querySelector('.site-header'));
  cover.querySelector('#greeting-title').setAttribute('aria-hidden', 'true');
  cover.after(byId('stationery').content);
  const reply = unpack(location.hash, 'r1', 2) || unpack(location.hash, 'r2', 3) || unpack(location.hash, 'r3', 4);
  const replying = reply && reply.slice(0, 2).every(v => validName(v) && hasContent(v)) &&
    (reply.length === 2 || ['id', 'en'].includes(reply[2])) &&
    (reply.length < 4 || themes.includes(reply[3]));
  byId('invalid-card').hidden = !location.hash || replying;
  if (replying) {
    ui.forReply(history.state?.replyLanguage || reply[2]);
    ui.text(byId('write-title'), 'Balas kartu');
    byId('to').value = reply[0];
    byId('from').value = reply[1];
    ui.text(byId('studio').querySelector('.intro'), 'Buat tautan lalu kirim sendiri.');
  }
  // Keep settings local to this draft, even with several editor tabs open.
  const picker = byId('themes');
  const initialTheme = themes.includes(history.state?.theme) ? history.state.theme :
    (replying && reply[3]) || 'midnight';
  function restoreTheme(theme) {
    picker.querySelector('input[value="' + theme + '"]').checked = true;
    setTheme(theme);
  }
  restoreTheme(initialTheme);
  function rememberSettings() {
    const state = {...history.state, theme:root.dataset.theme};
    if (replying) state.replyLanguage = root.lang;
    try { history.replaceState(state, ''); } catch { /* The link still includes the current settings. */ }
  }
  picker.addEventListener('change', event => {
    if (!themes.includes(event.target.value)) return;
    setTheme(event.target.value);
    rememberSettings();
  });
  window.addEventListener('pageshow', () => restoreTheme(root.dataset.theme));
  if (replying) document.addEventListener('card-language', rememberSettings);
  const star = byId('star-note');
  const giftFields = giftKinds.map(kind => byId('note-' + kind));
  const form = byId('compose');
  const to = byId('to'), message = byId('message'), from = byId('from');
  const preview = byId('letter-dialog'), share = byId('sharing');
  const url = byId('share-url'), note = byId('share-note');
  const qrPanel = byId('qr-panel'), download = byId('save-qr'), qrHelp = byId('qr-help');
  qrPanel.hidden = !publicBase.startsWith('https://');
  qrPanel.addEventListener('toggle', () => {
    if (!qrPanel.open || download.hasAttribute('href')) return;
    // Very dense codes are difficult to scan on paper and small screens.
    if (url.value.length > 1000) {
      ui.text(qrHelp, 'Surat terlalu panjang untuk kode QR yang mudah dipindai. Salin tautannya atau persingkat surat.');
      return;
    }
    try {
      const code = window.qrcode(0, 'M');
      code.addData(url.value);
      code.make();
      const count = code.getModuleCount();
      const cell = Math.ceil(1000 / (count + 8));
      const canvas = byId('qr');
      canvas.width = canvas.height = (count + 8) * cell;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#12362d';
      for (let row = 0; row < count; row++) {
        for (let col = 0; col < count; col++) {
          if (code.isDark(row, col)) ctx.fillRect((col + 4) * cell, (row + 4) * cell, cell, cell);
        }
      }
      download.href = canvas.toDataURL('image/png');
      download.hidden = false;
      ui.text(qrHelp, 'Siapa pun yang memindai kode ini bisa membaca suratmu. Coba pindai sebelum dicetak.');
      qrPanel.scrollIntoView({block:'nearest'});
    } catch {
      ui.text(qrHelp, 'Kode QR belum bisa dibuat. Kamu tetap bisa menyalin tautannya.');
    }
  });
  function syncForm() {
    giftFields.forEach((field,i) => {
      byId('count-' + giftKinds[i]).textContent = field.value.length + ' / ' + field.maxLength;
    });
    byId('star-count').textContent = star.value.length + ' / 80';
    ui.text(byId('use-example'), hasContent(message.value) ? 'Tambahkan di akhir surat' : 'Pakai ucapan');
    ui.text(byId('idea-note'), '');
    showName(hasContent(to.value) ? to.value.trim() : ui.t(fallback));
    byId('count').textContent = message.value.length + ' / 4000';
    to.setCustomValidity(hasContent(to.value) ? '' : ui.t('Tulis nama penerima dulu.'));
    message.setCustomValidity(hasContent(message.value) ? '' : ui.t('Tulis isi surat dulu.'));
  }
  const examplesEn = [
    'Thanks for listening to my stories, even the ones I’ve told you a hundred times. This Christmas, I’m wishing you a little spoiling of your own. Dinner soon?',
    'What I miss most at Christmas is the sound of everyone talking around the table. Thank you for always saving me a seat.',
    'My favorite moments this year were the walks home with you, trying to decide what to have for dinner. Merry Christmas, my love.',
    'Thank you for jumping in when work piled up. I hope your Christmas break comes with a few slow mornings and no alarms.',
    'We’re miles apart this Christmas, but when you hear our favorite song, picture me singing along from here.',
    'Merry Christmas! I’m so glad you’re in my life.'
  ];
  const examples = [
    'Terima kasih sudah mau dengar ceritaku yang itu-itu lagi. Natal ini, semoga giliran kamu yang dimanjakan. Kapan kita makan bareng lagi?',
    'Yang paling kurindukan saat Natal itu suara kalian ngobrol di meja makan. Terima kasih sudah selalu menyediakan tempat untukku pulang.',
    'Momen favoritku tahun ini justru yang sederhana, jalan pulang berdua sambil bingung mau makan apa. Selamat Natal, sayang.',
    'Terima kasih sudah ikut turun tangan saat pekerjaanku menumpuk. Semoga libur Natalmu tenang dan cukup panjang untuk menikmati pagi tanpa alarm.',
    'Natal ini kita berjauhan. Kalau nanti dengar lagu Natal favorit kita, ingat aku ikut nyanyi dari sini, ya.',
    'I wish we could share a table this Christmas. Until then, save me a story from today. I’ll be saving one for you, too.'
  ];
  const ideas = byId('ideas'), audience = byId('audience'), example = byId('example');
  const showIdeas = open => {
    ideas.hidden = !open;
    byId('ideas-toggle').setAttribute('aria-expanded', String(open));
  };
  byId('ideas-toggle').onclick = () => showIdeas(ideas.hidden);
  function updateExample() {
    const index = audience.selectedIndex;
    const english = document.documentElement.lang === 'en';
    example.textContent = (english ? examplesEn : examples)[index];
    example.lang = english || index === 5 ? 'en' : 'id';
    ui.text(byId('idea-note'), '');
  }
  document.addEventListener('card-language', () => {
    updateExample();
    syncForm();
    localizeDownload();
  });
  function localizeDownload() {
    download.download = document.documentElement.lang === 'en' ? 'christmas-card.png' : 'kartu-natal.png';
  }
  localizeDownload();
  audience.onchange = updateExample;
  updateExample();
  byId('use-example').onclick = () => {
    const combined = (hasContent(message.value) ? message.value + '\n\n' : '') + example.textContent;
    if (combined.length > message.maxLength) {
      ui.text(byId('idea-note'), 'Ruang tersisa tidak cukup. Persingkat dulu isi suratmu.');
      return;
    }
    message.value = combined;
    showIdeas(false);
    message.dispatchEvent(new Event('input', {bubbles:true}));
    message.focus();
    message.setSelectionRange(combined.length, combined.length);
    message.scrollTop = message.scrollHeight;
  };

  // The history entry holds only an ID. A fresh editor never loads another letter.
  const fields = [to, message, from, star, ...giftFields];
  const draftKey = 'christmas-card-draft';
  const draftId = history.state?.draftId || String(performance.timeOrigin);
  const saved = byId('draft-status'), erase = byId('erase-draft');
  let removed = null;
  function fillDraft(values) {
    fields.forEach((input, i) => { input.value = values[i] ?? ''; });
    byId('surprise').open = Boolean(star.value);
    byId('gift-notes').open = giftFields.some(field => hasContent(field.value));
    syncForm();
  }
  function saveDraft() {
    const values = fields.map(input => input.value);
    const empty = values.every(value => !value);
    byId('draft-bar').hidden = empty && !removed;
    ui.text(erase, removed ? 'Urungkan' : 'Hapus draf');
    try {
      if (!history.state?.draftId) history.replaceState({...history.state, draftId}, '');
      if (empty) sessionStorage.removeItem(draftKey);
      else sessionStorage.setItem(draftKey, JSON.stringify({draftId, values}));
      ui.text(saved, empty ? 'Draf dihapus.' : 'Draf tersimpan di tab ini.');
    } catch {
      ui.text(saved, empty ? 'Isian dikosongkan.' : 'Draf tidak tersimpan.');
    }
  }
  try {
    const draft = JSON.parse(sessionStorage.getItem(draftKey));
    if (draft && draft.draftId === history.state?.draftId && Array.isArray(draft.values) &&
        (draft.values.length === 4 || draft.values.length === fields.length) && draft.values.every((v,i) =>
          typeof v === 'string' && v.length <= fields[i].maxLength)) {
      fillDraft(draft.values);
      saveDraft();
      ui.text(saved, 'Draf dipulihkan.');
    }
  } catch { /* Private tabs may not allow storage. */ }
  erase.onclick = () => {
    if (removed) {
      fillDraft(removed);
      removed = null;
    } else {
      removed = fields.map(input => input.value);
      fillDraft([]);
      showIdeas(false);
    }
    saveDraft();
  };
  form.addEventListener('input', event => {
    if (!fields.includes(event.target)) return;
    removed = null;
    syncForm();
    saveDraft();
  });
  window.addEventListener('pageshow', syncForm);
  syncForm();

  form.addEventListener('submit', event => {
    event.preventDefault();
    syncForm();
    if (!form.reportValidity()) return;
    const card = {recipient: to.value.trim(), message: message.value, sender: hasContent(from.value) ? from.value.trim() : '',
      wish: hasContent(star.value) ? star.value.trim() : '',
      notes: giftFields.map(field => hasContent(field.value) ? field.value.trim() : '')};
    document.dispatchEvent(new CustomEvent('scene-reading', {detail:{active:true}}));
    if (event.submitter?.value !== 'create') {
      window.renderLetter(card);
      giftKinds.forEach((kind,i) => {
        byId('preview-' + kind).hidden = !card.notes[i];
        byId('text-' + kind).textContent = card.notes[i];
      });
      byId('star-preview').hidden = !card.wish;
      byId('star-text').textContent = card.wish;
      preview.showModal();
      preview.scrollTop = 0;
      return;
    }
    byId('ready-name').textContent = card.recipient;
    qrPanel.open = false;
    download.hidden = true;
    download.removeAttribute('href');
    ui.text(qrHelp, '');
    url.value = makeLink(card);
    byId('open-card').href = url.value;
    ui.text(note, '');
    ui.text(byId('share-help'), publicBase.startsWith('file:') ?
      'Tautan lokal ini hanya bisa dibuka di perangkat ini. Gunakan situs online untuk mengirim kartu.' :
      url.value.length > 2000 ? 'Tautan panjang. Pastikan aplikasi pesan tidak memotongnya saat dikirim.' :
      'Kirim tautan ini ke penerima. Kalau surat diubah, buat tautan baru.');
    share.showModal();
    share.scrollTop = 0;
  });
  byId('close-letter').onclick = () => preview.close();
  byId('back-to-edit').onclick = () => share.close();
  for (const dialog of [preview,share]) {
    dialog.addEventListener('close', () => {
      if (!preview.open && !share.open) document.dispatchEvent(new CustomEvent('scene-reading', {detail:{active:false}}));
    });
  }
  url.addEventListener('click', () => url.select());
  byId('copy-url').onclick = async () => {
    try {
      await navigator.clipboard.writeText(url.value);
      ui.text(note, 'Tautan disalin. Siap dikirim!');
    } catch {
      url.focus();
      url.select();
      ui.text(note, 'Pilih Salin pada teks yang ditandai.');
    }
  };
  const native = byId('native-share');
  native.hidden = !navigator.share || publicBase.startsWith('file:');
  native.onclick = async () => {
    try {
      await navigator.share({title: 'christmas-card', url:url.value});
    } catch (error) {
      if (error.name !== 'AbortError') ui.text(note, 'Gunakan Salin tautan untuk mengirim kartu ini.');
    }
  };
})();
