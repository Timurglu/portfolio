(() => {
  const storageKey = 'portfolio-language';
  const original = new WeakMap();

  function preferredLanguage() {
    try { return localStorage.getItem(storageKey) === 'en' ? 'en' : 'ru'; }
    catch { return 'ru'; }
  }

  function applyLanguage(language) {
    document.documentElement.lang = language;
    for (const element of document.querySelectorAll('[data-en], [data-en-label], [data-en-alt]')) {
      if (!original.has(element)) original.set(element, {
        text: element.textContent,
        label: element.getAttribute('aria-label'),
        alt: element.getAttribute('alt')
      });
      const russian = original.get(element);
      if (element.hasAttribute('data-en')) element.textContent = language === 'en' ? element.dataset.en : russian.text;
      if (element.hasAttribute('data-en-label')) element.setAttribute('aria-label', language === 'en' ? element.dataset.enLabel : russian.label);
      if (element.hasAttribute('data-en-alt')) element.alt = language === 'en' ? element.dataset.enAlt : russian.alt;
    }
    for (const button of document.querySelectorAll('[data-language-toggle]')) {
      button.textContent = language.toUpperCase();
      button.setAttribute('aria-label', language === 'en' ? 'Switch to Russian' : 'Переключить на английский');
    }
  }

  applyLanguage(preferredLanguage());
  document.addEventListener('click', event => {
    if (!event.target.closest('[data-language-toggle]')) return;
    const language = document.documentElement.lang === 'ru' ? 'en' : 'ru';
    try { localStorage.setItem(storageKey, language); } catch {}
    applyLanguage(language);
    document.dispatchEvent(new Event('portfolio-languagechange'));
  });
})();
