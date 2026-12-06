(function () {
  var dp = null;
  var bar = document.getElementById('ibar'), txt = document.getElementById('itxt');
  var ib = document.getElementById('ibtn'), cl = document.getElementById('iclose'), fl = document.getElementById('installLink');
  var standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function dismissed() { try { return localStorage.getItem('noble-install-dismissed') === '1'; } catch (e) { return false; } }
  function showBar() { if (!standalone && !dismissed()) bar.hidden = false; }

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); dp = e;
    txt.textContent = 'Install Noble Cakes & Kitchen on your device for quick access.';
    ib.hidden = false; fl.hidden = standalone; showBar();
  });
  window.addEventListener('appinstalled', function () { dp = null; bar.hidden = true; fl.hidden = true; });

  if (ios && !standalone) {
    ib.hidden = true; fl.hidden = false;
    txt.textContent = 'To install: tap the Share button, then “Add to Home Screen”.';
    showBar();
  }

  function install() {
    if (dp) { dp.prompt(); dp.userChoice.then(function () { dp = null; bar.hidden = true; fl.hidden = true; }); }
    else { bar.hidden = false; }
  }
  ib.addEventListener('click', install);
  fl.addEventListener('click', install);
  cl.addEventListener('click', function () { bar.hidden = true; try { localStorage.setItem('noble-install-dismissed', '1'); } catch (e) {} });

  var tc = document.querySelector('meta[name="theme-color"]');
  function sync() { if (tc) tc.setAttribute('content', document.documentElement.getAttribute('data-theme') === 'light' ? '#faf8f3' : '#0e0d0b'); }
  new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  sync();
})();
