// Keep existing game, bookmark and localized links usable.
(() => {
  const link = document.querySelector('link[rel=canonical]');
  const name = location.pathname.split('/').pop();
  const target = new URL(name === 'privacy-flood.html' ? 'privacy.html' : name.replace('-privacy-flood.html','-privacy.html'), location.href);
  const lang = new URLSearchParams(location.search).get('lang');
  if (lang && /^[a-zA-Z]{2}(?:[-_][a-zA-Z0-9]{2,4})?$/.test(lang)) target.searchParams.set('lang',lang);
  target.hash = 'flood';
  if (link && target.pathname !== location.pathname) location.replace(target.href);
})();
