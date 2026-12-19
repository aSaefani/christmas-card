(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const baseUrl = new URL(location.href);
  baseUrl.hash = '';
  baseUrl.search = '';
  const base = baseUrl.href;
  const hasContent = value => /[^\s\p{Cf}\p{Cc}]/u.test(value);
  const fallback = 'Sahabatku';
  const publicBase = location.protocol === 'file:' ? document.querySelector('link[rel=canonical]')?.href || base : base;
  const sample = new URLSearchParams(location.search).get('to')?.trim().slice(0, 60);

  // A fragment stays in the browser. Base64url transports UTF-8, it is not encryption.
  function makeLink({recipient, message, sender}) {
    const json = JSON.stringify([recipient, message, sender]);
    const bytes = new TextEncoder().encode(json);
    const payload = btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return publicBase + '#k1.' + payload;
  }
  function readCard(hash) {
    if (!hash) return sample ? {recipient: sample, message: 'Semoga Natalmu hangat dan penuh tawa.', sender: ''} : null;
    if (hash.length > 34000 || !/^#k1\.[A-Za-z0-9_-]+$/.test(hash)) return null;
    try {
      const bytes = Uint8Array.from(atob(hash.slice(4).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
      const data = JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(bytes));
      if (!Array.isArray(data) || data.length !== 3 || data.some(v => typeof v !== 'string')) return null;
      const [recipient, message, sender] = data;
      if (!hasContent(recipient) || !hasContent(message) || recipient.length > 60 || sender.length > 60 ||
          message.length > 4000 || /[\r\n]/.test(recipient + sender)) return null;
      return {recipient, message, sender};
    } catch { return null; }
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
  byId('new-letter').href = base;
  if (!window.writing) {
    // Lay out the real name before the scene measures its flight path.
    window.renderLetter(window.christmasLetter);
    return;
  }

  document.body.classList.add('writing');
  const cover = byId('main');
  cover.querySelector('.christmas-scene').inert = true;
  cover.querySelector('.greeting').prepend(byId('enable-animation'), byId('sound-toggle'));
  cover.querySelector('#greeting-title').setAttribute('aria-hidden', 'true');
  cover.after(byId('stationery').content);
  byId('invalid-card').hidden = !location.hash;
  const form = byId('compose');
  const to = byId('to'), message = byId('message'), from = byId('from');
  const preview = byId('letter-dialog'), share = byId('sharing');
  const url = byId('share-url'), note = byId('share-note');
  function syncForm() {
    showName(hasContent(to.value) ? to.value.trim() : fallback);
    byId('count').textContent = message.value.length + ' / 4000';
    to.setCustomValidity(hasContent(to.value) ? '' : 'Tulis nama penerima dulu.');
    message.setCustomValidity(hasContent(message.value) ? '' : 'Tulis isi surat dulu.');
  }
  form.addEventListener('input', syncForm);
  window.addEventListener('pageshow', syncForm);
  syncForm();

  form.addEventListener('submit', event => {
    event.preventDefault();
    syncForm();
    if (!form.reportValidity()) return;
    const card = {recipient: to.value.trim(), message: message.value, sender: hasContent(from.value) ? from.value.trim() : ''};
    document.dispatchEvent(new CustomEvent('scene-reading', {detail:{active:true}}));
    if (event.submitter?.value !== 'create') {
      window.renderLetter(card);
      preview.showModal();
      preview.scrollTop = 0;
      return;
    }
    byId('ready-name').textContent = card.recipient;
    url.value = makeLink(card);
    byId('open-card').href = url.value;
    note.textContent = '';
    byId('share-help').textContent = publicBase.startsWith('file:') ?
      'Tautan lokal ini hanya bisa dibuka di perangkat ini. Gunakan situs online untuk mengirim kartu.' :
      url.value.length > 2000 ? 'Tautan panjang. Pastikan aplikasi pesan tidak memotongnya saat dikirim.' :
      'Kirim tautan ini ke penerima. Kalau surat diubah, buat tautan baru.';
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
      note.textContent = 'Tautan disalin. Siap dikirim!';
    } catch {
      url.focus();
      url.select();
      note.textContent = 'Pilih Salin pada teks yang ditandai.';
    }
  };
  const native = byId('native-share');
  native.hidden = !navigator.share || publicBase.startsWith('file:');
  native.onclick = async () => {
    try {
      await navigator.share({title: 'christmas-card', url:url.value});
    } catch (error) {
      if (error.name !== 'AbortError') note.textContent = 'Gunakan Salin tautan untuk mengirim kartu ini.';
    }
  };
})();
