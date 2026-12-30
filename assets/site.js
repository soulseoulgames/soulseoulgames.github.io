(() => {
  'use strict';
  const all = window.SoulSeoulLanguages;
  if (!all) return;
  const $ = s => document.querySelector(s);
  const each = (s, fn) => document.querySelectorAll(s).forEach(fn);
  const root = document.documentElement;
  const lang = $('#languages');
  const gallery = $('#gallery');
  const button = $('.lang-toggle');
  const menu = $('.menu');
  const nav = $('nav');
  const narrow = matchMedia('(max-width: 920px)');
  const byId = new Map(Object.keys(all).map(id => [id.toLowerCase(),id]));
  function matchLanguage(value) {
    const tag = (value || '').toLowerCase().replaceAll('_','-');
    if (byId.has(tag)) return byId.get(tag);
    const base = tag.split('-')[0];
    if (base === 'zh') return /-(tw|hk|mo|hant)\b/.test(tag) ? 'zh-TW' : 'zh-CN';
    if (base === 'es' && /-(419|ar|bo|br|bz|cl|co|cr|cu|do|ec|gt|hn|mx|ni|pa|pe|pr|py|sv|us|uy|ve)\b/.test(tag)) return 'es-419';
    if (base === 'nb' || base === 'nn') return 'no';
    if (base === 'in') return 'id';
    return byId.get(base);
  }
  // Public links are static HTML files. Only the two entry pages follow browser preferences.
  const entry = root.hasAttribute('data-entry');
  const isPolicy = document.body.dataset.view === 'privacy';
  const assets = entry ? 'assets/' : '../assets/';
  const route = (code, policy = isPolicy) =>
    (entry ? 'lang/' : '') + code.toLowerCase() + (policy ? '-privacy' : '') + '.html';
  const incoming = new URLSearchParams(location.search);
  const explicit = matchLanguage(incoming.get('lang'));
  if (explicit && (entry || explicit !== root.lang)) {
    const dest = new URL(route(explicit),location.href);
    incoming.delete('lang');
    dest.search = incoming.toString();
    dest.hash = location.hash;
    location.replace(dest.href);
    return;
  }
  const preferred = [...(navigator.languages || []), navigator.language].map(matchLanguage).find(Boolean);
  const locale = entry ? (preferred || 'en') : root.lang;
  const dict = all[locale] || all.ko;
  const rtl = locale === 'ar';
  const email = 'soulseoulgames@gmail.com';
  root.lang = locale;
  root.dir = rtl ? 'rtl' : 'ltr';
  if (entry) {
    const title = isPolicy ? dict.policyTitle : dict.pageTitle;
    const desc = isPolicy ? dict.scope : dict.description;
    document.title = title;
    each('meta[property="og:title"],meta[name="twitter:title"]', m => m.content = title);
    each('meta[name="description"],meta[property="og:description"],meta[name="twitter:description"]', m => m.content = desc);
    $('meta[property="og:locale"]').content = dict.ogLocale;
  }
  each('[data-t]', el => {
    if (typeof dict[el.dataset.t] === 'string') el.textContent = dict[el.dataset.t];
  });
  each('[data-label]', el => {
    const label = dict[el.dataset.label];
    el.setAttribute('aria-label',label);
    if (el.tagName === 'BUTTON') el.title = label;
  });
  each('[data-page]', el => {
    const [path, hash] = el.dataset.page.split('#');
    el.setAttribute('href', route(locale, path === 'privacy.html') + (hash ? '#' + hash : ''));
  });
  each('[data-cover]', el => {
    const flood = el.dataset.cover === 'flood';
    const src = assets + (flood ? dict.floodCover : 'game/cover-' + dict.cover + '.webp');
    if (el.getAttribute('src') !== src) el.src = src;
    el.alt = (flood ? dict.floodTitle : dict.title) + ' · Steam';
  });
  each('[data-steam]', el => {
    const address = new URL(el.href);
    address.searchParams.set('utm_source','website');
    if (dict.steamCode !== 'arabic') address.searchParams.set('l',dict.steamCode);
    else address.searchParams.delete('l');
    el.href = address.href;
  });
  if (isPolicy) {
    const date = $('time');
    date.textContent = new Date(date.dateTime + 'T00:00:00Z').toLocaleDateString(locale,{dateStyle:'long',timeZone:'UTC'});
  }
  const current = $('#current-language');
  current.textContent = dict.name;
  if (dict.name.length > 10) {
    const short = document.createElement('span');
    short.className = 'locale-short';
    short.textContent = locale.toUpperCase();
    current.classList.add('locale-long');
    current.after(short);
  }
  button.setAttribute('aria-label', dict.language + ' · ' + dict.name);
  const grid = $('.lang-grid');
  for (const [code, entry] of Object.entries(all)) {
    const a = document.createElement('a');
    a.href = route(code) + location.hash;
    a.hreflang = a.lang = code;
    a.dir = code === 'ar' ? 'rtl' : 'ltr';
    a.textContent = entry.name;
    if (code === locale) a.setAttribute('aria-current', 'true');
    grid.append(a);
  }
  function toggleMenu(open) {
    menu.setAttribute('aria-expanded',String(open));
    nav.classList.toggle('opened', open);
    menu.title = open ? dict.close : dict.menu;
    menu.setAttribute('aria-label',menu.title);
  }
  menu.addEventListener('click', () => {
    const open = !nav.classList.contains('opened');
    toggleMenu(open);
    if (open) nav.querySelector('a').focus({preventScroll:true});
  });
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) toggleMenu(false);
  });
  document.addEventListener('focusin', e => {
    if (!nav.contains(e.target) && !menu.contains(e.target)) toggleMenu(false);
  });
  narrow.addEventListener('change', () => toggleMenu(false));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('opened')) {
      toggleMenu(false);
      menu.focus();
    }
  });
  button.addEventListener('click', () => {
    each('.lang-grid a', a => { a.href = route(a.hreflang) + location.hash; });
    lang.showModal();
    const active = grid.querySelector('[aria-current]');
    if (active) grid.scrollTop = Math.max(0, active.offsetTop - grid.offsetTop - grid.clientHeight / 2 + 24);
  });
  each('dialog', dialog => {
    dialog.querySelector('[data-dismiss]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => {
      const r = dialog.getBoundingClientRect();
      if (e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) dialog.close();
    });
  });
  each('.copy', el => {
    let timeout;
    el.addEventListener('click', async () => {
      const status = el.parentElement.querySelector('.copy-note');
      let ok = false;
      try {
        await navigator.clipboard.writeText(email);
        ok = true;
      } catch {
        const range = document.createRange();
        range.selectNodeContents(el.parentElement.querySelector('a'));
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        try { ok = document.execCommand('copy'); } catch {}
        if (ok) selection.removeAllRanges();
      }
      if (!ok) return;
      el.classList.add('done');
      status.textContent = dict.copied;
      clearTimeout(timeout);
      timeout = setTimeout(() => { status.textContent = ''; el.classList.remove('done'); },2300);
    });
  });
  if (gallery) {
    let index = 0;
    const photo = $('#photo');
    const zombie = {
      title: dict.title, captions: dict.captions,
      shots: dict.captions.map((_,i) => (locale === 'ko' ? 'ko' : 'en') + '-' + (i + 1) + '.webp')
    };
    const albums = {
      zombie,
      flood: { title: dict.floodTitle, captions: dict.floodCaptions, shots: dict.floodShots }
    };
    let album = zombie;
    function show(i) {
      const { captions, shots } = album;
      const n = shots.length;
      index = (i+n)%n;
      photo.src = assets + 'game/' + shots[index];
      photo.alt = captions[index];
      $('.caption').textContent = captions[index];
      $('figcaption small').textContent = (index+1) + ' / ' + n;
    }
    each('[data-shots]', trigger => {
      const currentAlbum = albums[trigger.dataset.shots] || zombie;
      const label = currentAlbum.title + ' · ' + dict.screenshots;
      trigger.setAttribute('aria-label',label);
      trigger.addEventListener('click', () => {
        album = currentAlbum;
        gallery.setAttribute('aria-label',label);
        gallery.querySelector('.modal-head strong').textContent = label;
        show(0);
        gallery.showModal();
      });
    });
    $('.prev').addEventListener('click', () => show(index - 1));
    $('.next').addEventListener('click', () => show(index + 1));
    gallery.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') show(index + (rtl ? -1 : 1));
      if (e.key === 'ArrowLeft') show(index + (rtl ? 1 : -1));
    });
    let x,y;
    photo.addEventListener('touchstart',e => {
      x=e.touches[0].clientX;
      y=e.touches[0].clientY;
    }, {passive:true});
    photo.addEventListener('touchend', e => {
      const dx=e.changedTouches[0].clientX-x;
      const dy=e.changedTouches[0].clientY-y;
      if (Math.abs(dx)>Math.max(42,Math.abs(dy)*1.4)) show(index + (dx>0 ? -1:1)*(rtl ? -1:1));
    }, {passive:true});
  }
  root.classList.add('ready');
})();
