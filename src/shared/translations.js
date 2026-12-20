(() => {
  'use strict';
  // The Indonesian source text identifies each message across all locales.
  const translations = window.cardMessages.en;
  const key = 'christmas-card-language';
  const options = document.querySelectorAll('[data-language]');
  const labels = new Map(),
    descriptions = new Map();
  const originals = [];
  const languages = ['en', 'ja', 'zh', 'ko'];
  const supported = (lang) => lang === 'id' || languages.includes(lang);
  const automatic = () => {
    const lang = navigator.language.split('-')[0].toLowerCase();
    return lang === 'in' ? 'id' : supported(lang) ? lang : 'en';
  };
  let language = automatic();
  try {
    const choice = localStorage.getItem(key);
    if (supported(choice)) language = choice;
  } catch {
    /* Switching still works without storage. */
  }

  function t(source) {
    return language !== 'id' && Object.hasOwn(translations, source)
      ? (window.cardMessages[language][source] ?? source)
      : source;
  }
  // Capture only the original markup, before any draft, link or letter content
  // is inserted. Keep text nodes separate from nested names, icons and buttons.
  function collect(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const original = node.data;
      const source = original.trim();
      // Keep exact matches for ASCII art. Prose may wrap across lines in the HTML.
      const key = Object.hasOwn(translations, source) ? source : source.replace(/\s+/g, ' ');
      if (Object.hasOwn(translations, key)) {
        originals.push(() => {
          node.data = original.replace(source, () => t(key));
        });
      }
    }
    for (const element of root.querySelectorAll('[placeholder],[aria-label],meta[content]')) {
      if (element.hasAttribute('data-language')) continue;
      for (const attr of ['placeholder', 'aria-label', 'content']) {
        const source = element.getAttribute(attr);
        if (!source || !Object.hasOwn(translations, source)) continue;
        if (attr === 'aria-label') descriptions.set(element, source);
        else originals.push(() => element.setAttribute(attr, t(source)));
      }
    }
  }
  collect(document);
  collect(document.getElementById('stationery').content);

  function text(element, source) {
    labels.set(element, source);
    element.textContent = t(source);
  }

  function aria(element, source = descriptions.get(element)) {
    descriptions.set(element, source);
    const suffix = element.dataset.opened ? '. ' + t('Sudah dibuka') : '';
    element.setAttribute('aria-label', t(source) + suffix);
  }

  function apply(lang) {
    language = lang;
    document.documentElement.lang = lang;
    for (const button of options)
      button.setAttribute('aria-pressed', String(button.dataset.language === lang));
    for (const render of originals) render();
    labels.forEach((source, element) => text(element, source));
    descriptions.forEach((source, element) => aria(element, source));
    document.dispatchEvent(new Event('card-language'));
  }
  // A received card has its own language. Never persist it as the reader's preference.
  let fixed = false;
  window.cardLanguage = {
    t,
    text,
    aria,
    supported,
    forCard(lang) {
      fixed = true;
      if (supported(lang)) apply(lang);
    },
    forReply(lang) {
      if (supported(lang)) apply(lang);
    },
  };
  for (const button of options) {
    button.addEventListener('click', () => {
      const lang = button.dataset.language;
      if (fixed || language === lang) return;
      apply(lang);
      try {
        localStorage.setItem(key, lang);
      } catch {}
    });
  }
  window.addEventListener('storage', (event) => {
    if (!fixed && (event.key === key || event.key === null))
      apply(supported(event.newValue) ? event.newValue : automatic());
  });
  apply(language);
})();
