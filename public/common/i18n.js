(() => {
  const langs = [
    ['en-GB', 'English'],
    ['af-ZA', 'Afrikaans'],
    ['es-ES', 'Español'],
    ['fr-FR', 'Français'],
    ['pl-PL', 'Polski']
  ];
  const supported = new Map(langs.map(([code]) => [code.toLowerCase(), code]));
  const primary = value => {
    if (!value) return null;
    const exact = supported.get(String(value).toLowerCase());
    if (exact) return exact;
    return ({ af: 'af-ZA', es: 'es-ES', fr: 'fr-FR', pl: 'pl-PL', en: 'en-GB' })[String(value).split('-')[0].toLowerCase()] || null;
  };
  const params = new URLSearchParams(location.search);
  let stored = null;
  try { stored = localStorage.getItem('i18nextLng'); } catch {}
  const requested = primary(params.get('lang'));
  if (requested) {
    try { localStorage.setItem('i18nextLng', requested); } catch {}
  }
  const lang = requested || primary(stored) || (navigator.languages || []).map(primary).find(Boolean) || 'en-GB';
  const pluralRules = new Intl.PluralRules(lang);
  let locale = { ui: {} };

  document.documentElement.lang = lang;

  const t = (key, vars = {}) => {
    const count = vars.count;
    const plural = count === undefined ? null : pluralRules.select(Number(count));
    const value = plural && (locale.ui[`${key}_${plural}`] ?? locale.ui[`${key}_other`] ?? locale.fallbackUi?.[`${key}_${plural}`] ?? locale.fallbackUi?.[`${key}_other`])
      || locale.ui[key] || locale.fallbackUi?.[key] || key;
    return String(value).replace(/\{([\w.]+)\}/g, (_, name) => {
      const replacement = name === 'count' ? count : vars[name];
      return replacement === undefined ? `{${name}}` : String(replacement);
    });
  };

  function sourceForPage() {
    const page = location.pathname.split('/').pop();
    const required = ['ROE_DATA'];
    if (page === 'river.html' || page === 'hall.html') required.push('ROE_LIVES');
    if (page === 'hall.html') required.push('ROE_INSTR_EXTRA', 'ROE_INSTR_ERAS', 'ROE_HALL');
    if (page === 'terms.html') required.push('ROE_TERMS_BASE', 'ROE_TERMS_NEW', 'ROE_TERMS_MAP');
    return required;
  }

  function waitForPageData() {
    const names = sourceForPage();
    return new Promise(resolve => {
      const check = () => names.every(name => window[name] !== undefined) ? resolve() : setTimeout(check, 0);
      check();
    });
  }

  function loadLocale() {
    window.ROE_LOCALE = null;
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = new URL(`locales/${lang}.js`, document.currentScript.src).href;
      script.onload = () => resolve(window.ROE_LOCALE || { lang, ui: {} });
      script.onerror = () => reject(new Error(`Could not load locale ${lang}`));
      document.head.append(script);
    });
  }

  function translateNav() {
    const nav = document.querySelector('.sigil');
    if (!nav) return;
    const home = nav.querySelector('.mark');
    if (home) {
      home.setAttribute('aria-label', t('nav.home'));
      home.title = t('nav.home.title');
    }
    const labels = { 'river.html': t('nav.river'), 'hall.html': t('nav.hall'), 'terms.html': t('nav.lexicon') };
    for (const link of nav.querySelectorAll('a:not(.mark)')) {
      const page = link.getAttribute('href');
      if (Object.hasOwn(labels, page)) link.textContent = labels[page];
    }
    const burger = nav.querySelector('.sigil-burger');
    if (!burger) return;
    burger.setAttribute('aria-label', t('nav.menu'));
    burger.title = t('nav.menu');
    const setOpen = open => {
      nav.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
    };
    burger.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
    nav.addEventListener('keydown', event => {
      if (event.key === 'Escape' && nav.classList.contains('open')) { event.stopPropagation(); setOpen(false); burger.focus(); }
    });
    nav.addEventListener('focusout', event => { if (!nav.contains(event.relatedTarget)) setOpen(false); });
    document.addEventListener('pointerdown', event => { if (!nav.contains(event.target)) setOpen(false); });
  }

  function mergeRecords(records, translations) {
    if (!Array.isArray(records)) return;
    for (const record of records) {
      if (Object.hasOwn(record, 'nationality')) record.nationalityKey ??= record.nationality;
      const translated = translations?.[record.id];
      if (translated) Object.assign(record, translated);
    }
  }

  function applyTranslations() {
    const data = window.ROE_DATA;
    const translation = locale || {};
    for (const namespace of ['composers', 'compositions', 'eras', 'events', 'instruments']) {
      mergeRecords(data[namespace], translation[namespace]);
    }

    const lives = translation.lives || {};
    for (const [id, translated] of Object.entries(lives)) {
      const life = window.ROE_LIVES?.[id];
      if (!life) continue;
      for (const [field, index] of [['pts', 3], ['links', 'text'], ['after', 2]]) {
        const values = translated[field];
        if (!Array.isArray(values)) continue;
        const items = life[field] || [];
        values.forEach((value, i) => {
          if (typeof value !== 'string' || !value || !items[i]) return;
          if (index === 'text') items[i].text = value;
          else items[i][index] = value;
        });
      }
      if (translated.note) life.note = translated.note;
    }

    const extra = translation.instrumentExtra || {};
    for (const [id, translated] of Object.entries(extra)) {
      const target = window.ROE_INSTR_EXTRA?.[id];
      if (!target) continue;
      if (translated.showcase) Object.assign(target.showcase || {}, translated.showcase);
      if (Array.isArray(translated.greats)) translated.greats.forEach((item, i) => {
        if (item && target.greats?.[i]) Object.assign(target.greats[i], item);
      });
      if (translated.goat) Object.assign(target.goat || {}, translated.goat);
    }

    for (const [id, eras] of Object.entries(translation.instrumentEras || {})) {
      const target = window.ROE_INSTR_ERAS?.[id];
      if (target) Object.assign(target, eras);
    }

    const hall = translation.hall || {};
    for (const [id, fields] of Object.entries(hall.eras || {})) {
      const target = window.ROE_HALL?.L?.[id];
      if (target) Object.assign(target, fields);
    }
    for (const [id, fields] of Object.entries(hall.pieces || {})) {
      const target = window.ROE_HALL?.PIECES?.find(piece => piece.id === id);
      if (target) Object.assign(target, fields);
    }
    for (const [id, label] of Object.entries(hall.sections || {})) {
      const target = window.ROE_HALL?.S?.[id];
      if (target && typeof label === 'string') target[0] = label;
    }
    for (const [id, label] of Object.entries(hall.shortSections || {})) {
      const target = window.ROE_HALL?.S?.[id];
      if (target?.length > 7 && typeof label === 'string') target[7] = label;
    }

    const terms = translation.terms || {};
    const baseFields = { term: ['term'], shortDefinition: ['short', 'shortDefinition'], longDefinition: ['long', 'longDefinition'] };
    for (const term of window.ROE_TERMS_BASE || []) {
      const translated = terms[term.id];
      if (!translated) continue;
      for (const [field, sources] of Object.entries(baseFields)) {
        const value = sources.map(source => translated[source]).find(value => value !== undefined);
        if (value !== undefined) term[field] = value;
      }
    }
    for (const term of window.ROE_TERMS_NEW || []) {
      const translated = terms[term.id];
      if (translated) Object.assign(term, translated);
    }
  }

  function installSwitcher() {
    if (document.getElementById('roe-language')) return;
    const root = document.createElement('div');
    root.id = 'roe-language';
    root.className = 'roe-language';
    root.innerHTML = `<button class="btn roe-language-toggle" type="button" aria-label="${t('switch.language')}" aria-haspopup="listbox" aria-expanded="false"></button><div class="roe-language-menu reliquary" role="listbox" aria-label="${t('switch.language')}" hidden></div>`;
    const toggle = root.querySelector('button');
    const menu = root.querySelector('[role=listbox]');
    const current = langs.find(([code]) => code === lang);
    toggle.textContent = current[1];
    langs.forEach(([code, nativeName]) => {
      const option = document.createElement('button');
      option.type = 'button';
      option.className = 'roe-language-option';
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', String(code === lang));
      option.textContent = nativeName;
      option.addEventListener('click', () => setLang(code));
      menu.append(option);
    });

    const soundControl = document.querySelector('#bSound, #bSilence');
    const homeSwitcher = soundControl?.parentElement?.id === 'ui';
    document.body.append(root);
    const position = () => {
      if (homeSwitcher) {
        root.style.right = '18px';
        root.style.top = '14px';
      } else if (soundControl) {
        const rect = soundControl.getBoundingClientRect();
        root.style.right = `${Math.max(12, innerWidth - rect.left + 8)}px`;
        root.style.top = `${Math.max(8, rect.top)}px`;
      } else {
        root.style.right = '18px';
        root.style.top = '14px';
      }
    };
    position();
    addEventListener('resize', position);

    const setOpen = open => {
      menu.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      if (open) menu.querySelector('[aria-selected=true]')?.focus();
    };
    toggle.addEventListener('pointerdown', event => event.stopPropagation());
    menu.addEventListener('pointerdown', event => event.stopPropagation());
    toggle.addEventListener('click', () => setOpen(menu.hidden));
    menu.addEventListener('keydown', event => {
      if (event.key === 'Escape') { setOpen(false); toggle.focus(); }
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const options = [...menu.querySelectorAll('[role=option]')];
        const currentIndex = options.indexOf(document.activeElement);
        const nextIndex = (currentIndex + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
        options[nextIndex].focus();
      }
    });
    document.addEventListener('pointerdown', event => { if (!root.contains(event.target)) setOpen(false); });
  }

  const ready = Promise.all([loadLocale(), waitForPageData()]).then(([loaded]) => {
    locale = loaded || { ui: {} };
    applyTranslations();
    translateNav();
    installSwitcher();
    return window.ROE_I18N;
  });

  function setLang(code) {
    const normalized = primary(code);
    if (!normalized) return;
    try { localStorage.setItem('i18nextLng', normalized); } catch {}
    const next = new URL(location.href);
    next.searchParams.set('lang', normalized);
    location.assign(`${next.pathname}${next.search}${next.hash}`);
  }

  const style = document.createElement('style');
  style.textContent = `
    .roe-language{z-index:1000;position:fixed;top:14px;display:flex;gap:6px;align-items:center}
    #ui .roe-language{position:relative;top:auto;right:auto}
    .roe-language-toggle{white-space:nowrap;min-width:88px}
    .roe-language-menu{position:absolute;top:calc(100% + 6px);right:0;min-width:120px;padding:5px;display:flex;flex-direction:column;gap:3px}
    .roe-language-menu[hidden]{display:none}
    .roe-language-option{border:1px solid transparent;background:transparent;color:var(--mist,#e6d8bd);font:inherit;text-align:left;padding:6px 9px;cursor:pointer}
    .roe-language-option:hover,.roe-language-option:focus-visible,.roe-language-option[aria-selected=true]{border-color:var(--gold-faint,rgba(201,165,92,.3));background:rgba(239,212,151,.08);color:#fff2d6;outline:none}
    #ui .roe-language-menu{top:auto;bottom:calc(100% + 6px)}
    @media(max-height:500px){.roe-language{top:8px}.roe-language-toggle{min-width:0;padding:5px 8px}.roe-language-menu{max-height:calc(100vh - 48px);overflow:auto}}
  `;
  document.head.append(style);

  window.ROE_I18N = { lang, langs, ready, t, setLang };
})();
