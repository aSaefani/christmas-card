(() => {
  'use strict';
  const ui = window.cardLanguage;
  const byId = (id) => document.getElementById(id);
  const baseUrl = new URL(location.href);
  baseUrl.hash = '';
  baseUrl.search = '';
  const base = baseUrl.href;
  const hasContent = (value) => /[^\s\p{Cf}\p{Cc}]/u.test(value);
  const fallback = 'Sahabatku';
  const themes = ['midnight', 'golden', 'snow'];
  // Positions in a k5 link follow the three boxes from left to right.
  const giftKinds = ['wish', 'star', 'rudolph'];
  const root = document.documentElement;
  const defaults = '000012';

  function applyStyle(style) {
    root.dataset.paper = style[1];
    root.dataset.script = style[2];
    window.cardSong = Number(style[0]);
    document.dispatchEvent(new Event('song-choice'));
  }

  function setTheme(theme) {
    if (root.dataset.theme === theme) return;
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root)
      .getPropertyValue('--night')
      .trim();
    document.dispatchEvent(new Event('card-theme'));
  }
  const publicBase =
    location.protocol === 'file:'
      ? document.querySelector('link[rel=canonical]')?.href || base
      : base;
  const sample = new URLSearchParams(location.search).get('to')?.trim().slice(0, 60);

  // A fragment stays in the browser. Base64url transports UTF-8, it is not encryption.
  function pack(data) {
    const bytes = new TextEncoder().encode(JSON.stringify(data));
    return btoa(String.fromCharCode(...bytes))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }
  // UTF-8 never contains 255. Use it to mark a bounded copy from earlier bytes.
  function shortLink(type, data) {
    const raw = pack(data);
    const normal = publicBase + '#' + type + '.' + raw;
    if (normal.length < 850) return normal;
    const bytes = new TextEncoder().encode(JSON.stringify(data));
    const out = [],
      seen = new Map();
    for (let i = 0; i < bytes.length; ) {
      const key = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
      const last = seen.get(key);
      seen.set(key, i);
      let n = 0;
      if (last !== undefined) {
        while (n < 255 && i + n < bytes.length && bytes[last + n] === bytes[i + n]) n++;
      }
      if (n > 4) {
        out.push(255, n, (i - last) >> 8, (i - last) & 255);
        i += n;
      } else out.push(bytes[i++]);
    }
    if (out.length >= bytes.length) return normal;
    return (
      publicBase +
      '#z' +
      type.slice(1) +
      '.' +
      btoa(String.fromCharCode(...out))
        .replaceAll('+', '-')
        .replaceAll('/', '_')
        .replace(/=+$/, '')
    );
  }

  function expand(bytes) {
    const out = [];
    for (let i = 0; i < bytes.length; ) {
      const b = bytes[i++];
      if (b !== 255) out.push(b);
      else {
        const size = bytes[i++],
          offset = (bytes[i++] << 8) | bytes[i++];
        if (!size || !offset || offset > out.length || i > bytes.length)
          throw Error('Invalid reference');
        for (let j = 0; j < size; j++) out.push(out[out.length - offset]);
      }
      if (out.length > 25500) throw Error('Invalid length');
    }
    return new Uint8Array(out);
  }

  function unpack(hash, type, size) {
    const compressed = type[0] === 'k' && hash.startsWith('#z' + type.slice(1) + '.');
    if (compressed) hash = '#' + type + hash.slice(3);
    if (
      hash.length > 34000 ||
      !hash.startsWith('#' + type + '.') ||
      !/^[A-Za-z0-9_-]+$/.test(hash.slice(4))
    )
      return null;
    try {
      const bytes = Uint8Array.from(
        atob(hash.slice(4).replace(/-/g, '+').replace(/_/g, '/')),
        (c) => c.charCodeAt(0),
      );
      const data = JSON.parse(
        new TextDecoder('utf-8', { fatal: true }).decode(compressed ? expand(bytes) : bytes),
      );
      return Array.isArray(data) && data.length === size && data.every((v) => typeof v === 'string')
        ? data
        : null;
    } catch {
      return null;
    }
  }
  const validName = (name) => name.length <= 60 && !/[\r\n]/.test(name);

  function makeLink({ recipient, message, sender, wish, notes }) {
    // Keep the link format stable. Playback changes in a preview stay local.
    const data = [recipient, message, sender, wish, root.lang, 'music', 'auto'];
    const style = styleCode();
    if (style !== defaults) return shortLink('k6', [...data, root.dataset.theme, ...notes, style]);
    if (notes.some(Boolean)) return shortLink('k5', [...data, root.dataset.theme, ...notes]);
    // Do not lengthen links or QR codes when the gift messages are unchanged.
    if (root.dataset.theme === 'midnight') return shortLink('k3', data);
    return shortLink('k4', [...data, root.dataset.theme]);
  }

  function readCard(hash) {
    if (!hash)
      return sample
        ? { recipient: sample, message: 'Semoga Natalmu hangat dan penuh tawa.', sender: '' }
        : null;
    const data =
      unpack(hash, 'k1', 3) ||
      unpack(hash, 'k2', 4) ||
      unpack(hash, 'k3', 7) ||
      unpack(hash, 'k4', 8) ||
      unpack(hash, 'k5', 8 + giftKinds.length) ||
      unpack(hash, 'k6', 12);
    if (!data) return null;
    const style = data.length === 12 ? data.pop() : defaults;
    if (!/^[0-2]{6}$/.test(style)) return null;
    const [
      recipient,
      message,
      sender,
      wish = '',
      lang,
      audio,
      motion,
      theme = 'midnight',
      ...notes
    ] = data;
    if (!themes.includes(theme)) return null;
    if (
      data.length >= 7 &&
      (!ui.supported(lang) ||
        !['muted', 'music'].includes(audio) ||
        !['auto', 'reduce'].includes(motion))
    )
      return null;
    if (
      !validName(recipient) ||
      !validName(sender) ||
      !hasContent(recipient) ||
      !hasContent(message) ||
      message.length > 4000 ||
      wish.length > 80 ||
      /[\r\n]/.test(wish)
    )
      return null;
    const card = { recipient, message, sender, wish };
    if (notes.length) {
      if (notes.some((note) => note.length > 120)) return null;
      card.giftNotes = Object.fromEntries(
        giftKinds.map((kind, i) => [kind, hasContent(notes[i]) ? notes[i].trim() : '']),
      );
    }
    if (style !== defaults) {
      card.art = Object.fromEntries(giftKinds.map((kind, i) => [kind, giftKinds[style[3 + i]]]));
      applyStyle(style);
    }
    window.cardSettings = lang ? { lang, audio, motion, theme } : null;
    return card;
  }

  function showName(name) {
    byId('recipient-preview').textContent = name;
    byId('recipient-preview').classList.toggle('long-name', name.length > 16);
    byId('recipient-preview').classList.toggle('extended-name', name.length > 32);
  }
  window.renderLetter = ({ recipient, message, sender }) => {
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
    const { recipient, sender, wish } = window.christmasLetter;
    if (wish && hasContent(wish)) {
      byId('hidden-wish').textContent = wish;
      byId('hidden-wish').dir = 'auto';
    }
    if (hasContent(sender)) {
      const names = [sender, recipient, root.lang];
      byId('reply').href =
        root.dataset.theme === 'midnight'
          ? base + '#r2.' + pack(names)
          : base + '#r3.' + pack([...names, root.dataset.theme]);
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
  const reply =
    unpack(location.hash, 'r1', 2) ||
    unpack(location.hash, 'r2', 3) ||
    unpack(location.hash, 'r3', 4);
  const replying =
    reply &&
    reply.slice(0, 2).every((v) => validName(v) && hasContent(v)) &&
    (reply.length === 2 || ui.supported(reply[2])) &&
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
  const fresh = new URL(location.href).searchParams;
  const repeat = !location.hash && themes.includes(fresh.get('theme'));
  if (repeat && ui.supported(fresh.get('lang'))) ui.forReply(fresh.get('lang'));
  const initialTheme = themes.includes(history.state?.theme)
    ? history.state.theme
    : (replying && reply[3]) || (repeat && fresh.get('theme')) || 'midnight';

  function restoreTheme(theme) {
    picker.querySelector('input[value="' + theme + '"]').checked = true;
    setTheme(theme);
  }
  restoreTheme(initialTheme);

  function rememberSettings() {
    const state = { ...history.state, theme: root.dataset.theme };
    if (replying) state.replyLanguage = root.lang;
    try {
      history.replaceState(state, '');
    } catch {
      /* The link still includes the current settings. */
    }
  }
  picker.addEventListener('change', (event) => {
    if (!themes.includes(event.target.value)) return;
    setTheme(event.target.value);
    rememberSettings();
  });
  window.addEventListener('pageshow', () => restoreTheme(root.dataset.theme));
  if (replying) document.addEventListener('card-language', rememberSettings);
  const styles = ['song', 'paper', 'script', ...giftKinds.map((kind) => 'art-' + kind)].map(byId);
  const styleCode = () => styles.map((el) => el.selectedIndex).join('');
  const savedStyle = history.state?.style || (repeat && fresh.get('style'));
  if (typeof savedStyle === 'string' && /^[0-2]{6}$/.test(savedStyle)) {
    styles.forEach((el, i) => (el.selectedIndex = Number(savedStyle[i])));
    byId('customize').open = savedStyle.slice(0, 3) !== '000';
  }
  applyStyle(styleCode());
  for (const el of styles)
    el.onchange = () => {
      const style = styleCode();
      applyStyle(style);
      try {
        history.replaceState({ ...history.state, style }, '');
      } catch {}
    };
  const star = byId('star-note');
  const giftFields = giftKinds.map((kind) => byId('note-' + kind));
  const form = byId('compose');
  const to = byId('to'),
    message = byId('message'),
    from = byId('from');
  const preview = byId('letter-dialog'),
    share = byId('sharing');
  const url = byId('share-url'),
    note = byId('share-note');
  const qrPanel = byId('qr-panel'),
    download = byId('save-qr'),
    qrHelp = byId('qr-help');
  qrPanel.hidden = !publicBase.startsWith('https://');
  qrPanel.addEventListener('toggle', () => {
    if (!qrPanel.open || download.hasAttribute('href')) return;
    // Very dense codes are difficult to scan on paper and small screens.
    if (url.value.length > 1000) {
      ui.text(
        qrHelp,
        'Surat terlalu panjang untuk kode QR yang mudah dipindai. Salin tautannya atau persingkat surat.',
      );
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
      ui.text(
        qrHelp,
        'Siapa pun yang memindai kode ini bisa membaca suratmu. Coba pindai sebelum dicetak.',
      );
      qrPanel.scrollIntoView({ block: 'nearest' });
    } catch {
      ui.text(qrHelp, 'Kode QR belum bisa dibuat. Kamu tetap bisa menyalin tautannya.');
    }
  });
  const problem = byId('form-error');

  function validationHint() {
    const missing = !hasContent(to.value) && !hasContent(message.value);
    ui.text(
      problem,
      missing
        ? 'Nama penerima dan isi surat perlu diisi.'
        : !hasContent(to.value)
          ? 'Tulis nama penerima dulu.'
          : 'Tulis isi surat dulu.',
    );
  }
  form.addEventListener(
    'invalid',
    () => {
      validationHint();
      problem.hidden = false;
    },
    true,
  );

  function syncForm() {
    if (!problem.hidden) {
      problem.hidden = hasContent(to.value) && hasContent(message.value);
      if (!problem.hidden) validationHint();
    }
    giftFields.forEach((field, i) => {
      byId('count-' + giftKinds[i]).textContent = field.value.length + ' / ' + field.maxLength;
    });
    byId('star-count').textContent = star.value.length + ' / 80';
    ui.text(
      byId('use-example'),
      hasContent(message.value) ? 'Tambahkan di akhir surat' : 'Pakai ucapan',
    );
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
    'Merry Christmas! I’m so glad you’re in my life.',
    'I still remember the day you told me to try again. Thank you for believing in me. Merry Christmas!',
    'Thank you for the little chats at the gate and for taking in my parcels. Have a lovely Christmas!',
  ];
  const examples = [
    'Terima kasih sudah mau dengar ceritaku yang itu-itu lagi. Natal ini, semoga giliran kamu yang dimanjakan. Kapan kita makan bareng lagi?',
    'Yang paling kurindukan saat Natal itu suara kalian ngobrol di meja makan. Terima kasih sudah selalu menyediakan tempat untukku pulang.',
    'Momen favoritku tahun ini justru yang sederhana, jalan pulang berdua sambil bingung mau makan apa. Selamat Natal, sayang.',
    'Terima kasih sudah ikut turun tangan saat pekerjaanku menumpuk. Semoga libur Natalmu tenang dan cukup panjang untuk menikmati pagi tanpa alarm.',
    'Natal ini kita berjauhan. Kalau nanti dengar lagu Natal favorit kita, ingat aku ikut nyanyi dari sini, ya.',
    'I wish we could share a table this Christmas. Until then, save me a story from today. I’ll be saving one for you, too.',
    'Bu, Pak, saya masih ingat saat saya hampir menyerah dan diminta mencoba sekali lagi. Terima kasih sudah percaya pada saya. Selamat Natal!',
    'Terima kasih untuk sapaan di depan pagar dan bantuannya menerima paket. Selamat Natal sekeluarga!',
  ];
  const ideas = byId('ideas'),
    audience = byId('audience'),
    example = byId('example');
  const ideasByLanguage = {
    id: examples,
    en: examplesEn,
    ja: [
      'いつも同じ話に付き合ってくれてありがとう。今度は私がおごるね。',
      'みんなで囲む食卓が恋しいです。帰る場所をありがとう。',
      '一緒に歩く帰り道が大好き。メリークリスマス。',
      '忙しい時に助けてくれてありがとう。ゆっくり休んでね。',
      '遠くにいても、あの歌を聴くと君を思い出すよ。',
      'メリークリスマス！出会えてよかった。',
      '先生、もう一度挑戦する勇気をくださってありがとうございます。',
      'いつも玄関先で声をかけてくださってありがとう。素敵なクリスマスを。',
    ],
    zh: [
      '谢谢你总愿意听我讲那些老故事。下次我请客！',
      '最想念一家人围桌吃饭的声音。谢谢你们一直等我回家。',
      '今年最喜欢和你一起走回家的路。圣诞快乐，亲爱的。',
      '谢谢你在最忙的时候帮我。假期好好休息！',
      '隔着这么远，听到那首歌还是会想起你。',
      '圣诞快乐，真好能遇见你。',
      '老师，谢谢您在我想放弃时鼓励我再试一次。',
      '谢谢你每次在门口的问候。祝全家圣诞快乐！',
    ],
    ko: [
      '늘 같은 이야기도 들어 줘서 고마워. 다음에는 내가 살게!',
      '같이 식탁에 둘러앉아 웃던 시간이 그리워요. 늘 기다려 줘서 고마워요.',
      '함께 집으로 걷던 길이 가장 좋았어. 메리 크리스마스!',
      '바쁠 때 도와줘서 고마워요. 연휴에는 푹 쉬세요.',
      '멀리 있어도 그 노래를 들으면 네가 생각나.',
      '만나서 정말 기뻐. 메리 크리스마스!',
      '선생님, 다시 도전할 용기를 주셔서 감사합니다.',
      '늘 반갑게 인사해 주셔서 감사해요. 따뜻한 성탄 보내세요.',
    ],
  };
  const showIdeas = (open) => {
    ideas.hidden = !open;
    byId('ideas-toggle').setAttribute('aria-expanded', String(open));
  };
  byId('ideas-toggle').onclick = () => showIdeas(ideas.hidden);

  function updateExample() {
    const index = audience.selectedIndex;
    const lang = root.lang;
    example.textContent = ideasByLanguage[lang][index];
    example.lang = lang === 'id' && index === 5 ? 'en' : lang;
    ui.text(byId('idea-note'), '');
  }
  document.addEventListener('card-language', () => {
    updateExample();
    syncForm();
    localizeDownload();
  });

  function localizeDownload() {
    download.download =
      document.documentElement.lang === 'en' ? 'christmas-card.png' : 'kartu-natal.png';
  }
  localizeDownload();
  audience.onchange = updateExample;
  updateExample();
  byId('use-example').onclick = () => {
    const combined =
      (hasContent(message.value) ? message.value + '\n\n' : '') + example.textContent;
    if (combined.length > message.maxLength) {
      ui.text(byId('idea-note'), 'Ruang tersisa tidak cukup. Persingkat dulu isi suratmu.');
      return;
    }
    message.value = combined;
    showIdeas(false);
    message.dispatchEvent(new Event('input', { bubbles: true }));
    message.focus();
    message.setSelectionRange(combined.length, combined.length);
    message.scrollTop = message.scrollHeight;
  };

  // The history entry holds only an ID. A fresh editor never loads another letter.
  const fields = [to, message, from, star, ...giftFields];
  const draftKey = 'christmas-card-draft';
  const draftId = history.state?.draftId || String(performance.timeOrigin);
  const saved = byId('draft-status'),
    erase = byId('erase-draft');
  let removed = null;

  function fillDraft(values) {
    fields.forEach((input, i) => {
      input.value = values[i] ?? '';
    });
    byId('surprise').open = Boolean(star.value);
    byId('gift-notes').open = giftFields.some((field) => hasContent(field.value));
    syncForm();
  }

  function saveDraft() {
    const values = fields.map((input) => input.value);
    const empty = values.every((value) => !value);
    byId('draft-bar').hidden = empty && !removed;
    ui.text(erase, removed ? 'Urungkan' : 'Hapus draf');
    try {
      if (!history.state?.draftId) history.replaceState({ ...history.state, draftId }, '');
      if (empty) sessionStorage.removeItem(draftKey);
      else sessionStorage.setItem(draftKey, JSON.stringify({ draftId, values }));
      ui.text(saved, empty ? 'Draf dihapus.' : 'Draf tersimpan di tab ini.');
    } catch {
      ui.text(saved, empty ? 'Isian dikosongkan.' : 'Draf tidak tersimpan.');
    }
  }
  try {
    const draft = JSON.parse(sessionStorage.getItem(draftKey));
    if (
      draft &&
      draft.draftId === history.state?.draftId &&
      Array.isArray(draft.values) &&
      (draft.values.length === 4 || draft.values.length === fields.length) &&
      draft.values.every((v, i) => typeof v === 'string' && v.length <= fields[i].maxLength)
    ) {
      fillDraft(draft.values);
      saveDraft();
      ui.text(saved, 'Draf dipulihkan.');
    }
  } catch {
    /* Private tabs may not allow storage. */
  }
  erase.onclick = () => {
    if (removed) {
      fillDraft(removed);
      removed = null;
    } else {
      removed = fields.map((input) => input.value);
      fillDraft([]);
      showIdeas(false);
    }
    saveDraft();
  };
  form.addEventListener('input', (event) => {
    if (!fields.includes(event.target)) return;
    removed = null;
    syncForm();
    saveDraft();
  });
  window.addEventListener('pageshow', syncForm);
  syncForm();

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    syncForm();
    if (!form.reportValidity()) return;
    const card = {
      recipient: to.value.trim(),
      message: message.value,
      sender: hasContent(from.value) ? from.value.trim() : '',
      wish: hasContent(star.value) ? star.value.trim() : '',
      notes: giftFields.map((field) => (hasContent(field.value) ? field.value.trim() : '')),
    };
    document.dispatchEvent(new CustomEvent('scene-reading', { detail: { active: true } }));
    const full = event.submitter?.value === 'full';
    if (full) {
      const tab = window.open('about:blank', '_blank');
      if (tab) {
        tab.opener = null;
        tab.location.replace(makeLink(card));
        document.dispatchEvent(new CustomEvent('scene-reading', { detail: { active: false } }));
        return;
      }
    }
    if (!full && event.submitter?.value !== 'create') {
      window.renderLetter(card);
      giftKinds.forEach((kind, i) => {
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
    const next = new URL(base);
    next.searchParams.set('theme', root.dataset.theme);
    next.searchParams.set('lang', root.lang);
    next.searchParams.set('style', styleCode());
    byId('another').href = next.href;
    byId('whatsapp').href = 'https://wa.me/?text=' + encodeURIComponent(url.value);
    byId('whatsapp').hidden = !publicBase.startsWith('https://');
    ui.text(note, full ? 'Buka pratinjau dari tautan di bawah.' : '');
    ui.text(
      byId('share-help'),
      publicBase.startsWith('file:')
        ? 'Tautan lokal ini hanya bisa dibuka di perangkat ini. Gunakan situs online untuk mengirim kartu.'
        : url.value.length > 2000
          ? 'Tautan panjang. Pastikan aplikasi pesan tidak memotongnya saat dikirim.'
          : 'Kirim tautan ini ke penerima. Kalau surat diubah, buat tautan baru.',
    );
    share.showModal();
    share.scrollTop = 0;
  });
  byId('close-letter').onclick = () => preview.close();
  byId('back-to-edit').onclick = () => share.close();
  for (const dialog of [preview, share]) {
    dialog.addEventListener('close', () => {
      if (!preview.open && !share.open)
        document.dispatchEvent(new CustomEvent('scene-reading', { detail: { active: false } }));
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
  byId('save-card').onclick = () => {
    try {
      const css = getComputedStyle(root);
      const color = (name) => css.getPropertyValue('--' + name).trim();
      const paper = getComputedStyle(document.querySelector('.letter-paper'));
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const font = getComputedStyle(byId('letter-message'));
      const bodyFont = font.fontStyle + ' 32px ' + font.fontFamily;
      const lines = [];
      function wrap(value, face, step) {
        ctx.font = face;
        for (const paragraph of value.split('\n')) {
          let line = '';
          for (const word of paragraph.split(/(\s+)/)) {
            if (ctx.measureText(line + word).width > 880 && line) {
              lines.push({ line, face, step });
              line = '';
              if (!word.trim()) continue;
            }
            for (const ch of word) {
              if (ctx.measureText(line + ch).width > 880) {
                lines.push({ line, face, step });
                line = '';
              }
              line += ch;
            }
          }
          lines.push({ line, face, step });
        }
      }
      wrap(to.value.trim(), 'italic 42px Georgia', 60);
      wrap('', bodyFont, 28);
      wrap(message.value, bodyFont, 49);
      if (from.value.trim()) {
        wrap('', bodyFont, 34);
        wrap(from.value.trim(), 'italic 38px Georgia', 55);
      }
      const bodyHeight = lines.reduce((total, row) => total + row.step, 0);
      const height = Math.max(1350, 860 + bodyHeight);
      if (height > 14500) {
        ui.text(
          note,
          'Surat terlalu panjang untuk satu gambar. Kurangi baris kosong atau bagikan tautannya.',
        );
        return;
      }
      canvas.width = 1080;
      canvas.height = height;
      ctx.fillStyle = paper.backgroundColor;
      ctx.fillRect(0, 0, 1080, height);
      ctx.strokeStyle = color('ink');
      ctx.lineWidth = 2;
      ctx.strokeRect(38, 38, 1004, height - 76);
      ctx.fillStyle = color('ink');
      ctx.textAlign = 'center';
      // Keep the real tree rows and use inks that remain legible on light paper.
      const tree = byId('ascii-tree').textContent.trimEnd().split('\n');
      ctx.font = 'bold 14px monospace';
      tree.forEach((line, i) => {
        ctx.fillStyle = i < 6 ? '#936126' : color('ink');
        ctx.fillText(line.trimEnd().padEnd(49), 540, 98 + i * 12, 800);
      });
      ctx.fillStyle = color('ink');
      ctx.font = '60px Georgia';
      ctx.fillText(ui.t('Selamat Natal!'), 540, 606, 890);
      ctx.font = '24px monospace';
      ctx.fillText(ui.t('25 Desember'), 540, height - 90);
      let y = 656 + (height - 860 - bodyHeight) * 0.48;
      for (const row of lines) {
        y += row.step;
        if (root.dataset.paper === '1' && row.face === bodyFont && row.line) {
          ctx.fillStyle = '#986b3928';
          ctx.fillRect(100, y + 10, 880, 1);
        }
        ctx.fillStyle = color('ink');
        ctx.font = row.face;
        ctx.textAlign = 'left';
        ctx.fillText(row.line, 100, y, 880);
      }
      const a = document.createElement('a');
      a.download = 'christmas-letter.png';
      a.href = canvas.toDataURL('image/png');
      if (a.href === 'data:,') throw Error('Export failed');
      a.click();
    } catch {
      ui.text(note, 'Gambar belum tersimpan. Coba lagi.');
    }
  };
  const native = byId('native-share');
  native.hidden = !navigator.share || publicBase.startsWith('file:');
  native.onclick = async () => {
    try {
      await navigator.share({ title: 'christmas-card', url: url.value });
    } catch (error) {
      if (error.name !== 'AbortError')
        ui.text(note, 'Gunakan Salin tautan untuk mengirim kartu ini.');
    }
  };
})();
