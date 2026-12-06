(function () {
  'use strict';
  // ===== EDIT THIS LINE: where cake requests are sent =====
  var CONFIG = { email: 'hello@example.com', phone: '9719006064', business: 'Noble Cakes' };

  var root = document.documentElement;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------- theme ---------- */
  var tbtn = $('#theme');
  function setTheme(t) { root.setAttribute('data-theme', t); tbtn.textContent = t === 'dark' ? 'Light mode' : 'Dark mode'; }
  var saved = null; try { saved = localStorage.getItem('noble-theme'); } catch (e) {}
  setTheme(saved === 'light' ? 'light' : 'dark');
  tbtn.addEventListener('click', function () {
    var n = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; setTheme(n);
    try { localStorage.setItem('noble-theme', n); } catch (e) {}
  });

  /* ---------- pages ---------- */
  var views = ['cakes', 'order', 'kitchen', 'contact'];
  function route() {
    var h = (location.hash || '').slice(1); if (views.indexOf(h) < 0) h = 'cakes';
    views.forEach(function (v) { $('#v-' + v).hidden = v !== h; });
    $$('nav a').forEach(function (a) { if (a.dataset.v === h) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route); route();

  /* ---------- gallery data ---------- */
  var photos = [], sel = null, st = { g: { cur: 'all', exp: false }, o: { cur: 'all' } };
  try { sel = sessionStorage.getItem('noble-pick') || null; } catch (e) {}
  function byId(id) { return photos.filter(function (p) { return p.id === id; })[0]; }

  function tile(p, pick) {
    var f = document.createElement('figure'); f.dataset.cat = p.cat; f.dataset.id = p.id;
    var im = document.createElement('img'); im.src = p.thumb || p.file; im.alt = p.caption; im.dataset.full = p.file; im.loading = 'lazy'; im.decoding = 'async';
    im.addEventListener('error', function () { f.remove(); apply(); });
    if (pick) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'pickbtn'; b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', 'Select: ' + p.caption);
      var t = document.createElement('span'); t.className = 'tick'; t.textContent = '\u2713'; t.setAttribute('aria-hidden', 'true');
      b.appendChild(im); b.appendChild(t); f.appendChild(b);
      var z = document.createElement('button'); z.type = 'button'; z.className = 'zoom'; z.setAttribute('aria-label', 'Enlarge: ' + p.caption); z.textContent = '\u2922'; f.appendChild(z);
    } else { im.tabIndex = 0; im.setAttribute('role', 'button'); im.setAttribute('aria-label', 'Enlarge photo: ' + p.caption); f.appendChild(im); }
    var c = document.createElement('figcaption'); c.textContent = p.caption; f.appendChild(c);
    return f;
  }
  function render() {
    var g = $('#gallery'), pk = $('#pick'); g.textContent = ''; pk.textContent = '';
    photos.forEach(function (p) { g.appendChild(tile(p, false)); pk.appendChild(tile(p, true)); });
    apply(); markSel();
  }
  function apply() {
    var m = 0;
    $$('#gallery figure').forEach(function (f) { var ok = st.g.cur === 'all' || f.dataset.cat === st.g.cur; if (ok) m++; f.hidden = !(ok && (st.g.exp || m <= 6)); });
    var mb = $('#more'); mb.hidden = m <= 6; mb.textContent = st.g.exp ? 'Show fewer' : 'Show more cakes (' + (m - 6) + ' more)';
    $$('#pick figure').forEach(function (f) { f.hidden = !(st.o.cur === 'all' || f.dataset.cat === st.o.cur); });
  }
  function wireFilters(box, key) {
    var bs = $$(box + ' button');
    bs.forEach(function (b) { b.addEventListener('click', function () {
      bs.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      st[key].cur = b.dataset.f; if (key === 'g') st.g.exp = false; apply();
    }); });
  }
  wireFilters('#gfilters', 'g'); wireFilters('#ofilters', 'o');
  $('#more').addEventListener('click', function () { st.g.exp = !st.g.exp; apply(); if (!st.g.exp) $('#gfilters').scrollIntoView({ behavior: 'smooth' }); });

  function useData(d) { photos = (d.photos || []).filter(function (p) { return p && p.id && p.file && p.caption; }); render(); }
  function fail() {
    // gallery.json could not be read (for example the page was opened straight from a folder): use the copy built into this page
    var d = null; try { d = JSON.parse($('#gdata').textContent); } catch (e) {}
    if (d && d.photos && d.photos.length) { useData(d); return; }
    var m = $('#gmsg'); m.textContent = 'The cake photos could not be loaded. Please check your connection and refresh.'; m.hidden = false;
  }
  fetch('gallery.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('x'); return r.json(); }).then(useData).catch(fail);

  /* ---------- choosing a cake ---------- */
  function choose(id) { sel = id || null; try { sessionStorage.setItem('noble-pick', sel || ''); } catch (e) {} markSel(); }
  function markSel() {
    var p = sel && byId(sel); if (sel && !p && photos.length) sel = null;
    $$('#pick figure').forEach(function (f) { var on = !!p && f.dataset.id === p.id; f.classList.toggle('on', on); f.querySelector('.pickbtn').setAttribute('aria-pressed', on ? 'true' : 'false'); });
    $('#selbar').hidden = !p; $('#reqsel').hidden = !p; $('#reqnone').hidden = !!p;
    if (p) { $('#selimg').src = p.thumb || p.file; $('#seltxt').textContent = p.caption; $('#reqimg').src = p.thumb || p.file; $('#reqcap').textContent = p.caption; }
  }
  $('#pick').addEventListener('click', function (e) {
    var z = e.target.closest('.zoom'); if (z) { openLb($('img', z.closest('figure')), z); return; }
    var b = e.target.closest('.pickbtn'); if (b) { var id = b.closest('figure').dataset.id; choose(sel === id ? null : id); }
  });
  $('#selclear').addEventListener('click', function () { choose(null); });
  $('#selgo').addEventListener('click', function () { $('#request').scrollIntoView({ behavior: 'smooth' }); });
  $('#reqchange').addEventListener('click', function () { $('#pick').scrollIntoView({ behavior: 'smooth' }); });

  /* ---------- request form ---------- */
  var form = $('#rf'), status = $('#rstatus');
  function say(t) { status.textContent = t; }
  function reqText() {
    var p = sel && byId(sel), v = function (n) { return form.elements[n].value.trim(); };
    return ['Cake request - ' + CONFIG.business, '',
      'Design: ' + (p ? p.caption + ' (' + new URL(p.file, location.href).href + ')' : 'My own idea (see notes)'),
      'Name: ' + v('name'), 'Contact: ' + v('contact'), 'Event date: ' + (v('date') || 'Not sure yet'),
      'Servings: ' + v('servings'), 'Notes: ' + (v('notes') || '-')].join('\n');
  }
  function ready() {
    if (!form.elements.name.value.trim()) { say('Please add your name.'); form.elements.name.focus(); return false; }
    if (!form.elements.contact.value.trim()) { say('Please add a phone number or email so we can reply.'); form.elements.contact.focus(); return false; }
    say(''); return true;
  }
  $('#rmail').addEventListener('click', function () {
    if (!ready()) return; var p = sel && byId(sel);
    location.href = 'mailto:' + CONFIG.email + '?subject=' + encodeURIComponent('Cake request' + (p ? ': ' + p.caption : '')) + '&body=' + encodeURIComponent(reqText());
    say('Your email app should open. If nothing happens, use \u201cCopy request\u201d and paste it into a message.');
  });
  $('#rsms').addEventListener('click', function () {
    if (!ready()) return; location.href = 'sms:' + CONFIG.phone + '?&body=' + encodeURIComponent(reqText());
    say('Your messages app should open. If nothing happens, use \u201cCopy request\u201d.');
  });
  $('#rcopy').addEventListener('click', function () {
    if (!ready()) return; var t = reqText();
    function fallback() { var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); say('Request copied. Paste it into a message to us.'); } catch (e) { say('Could not copy. Please select and copy the details manually.'); } a.remove(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { say('Request copied. Paste it into a message to us.'); }, fallback); else fallback();
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); });

  /* ---------- enlarge (lightbox) ---------- */
  var lb = $('#lb'), lbi = $('img', lb), lbc = $('p', lb), lbs = $('#lbchoose'), list = [], idx = 0, last = null;
  function items(img) {
    var box = img.closest('#gallery,#pick,.foods'); if (!box) return [img];
    return $$('figure', box).filter(function (f) { return !f.hidden; }).map(function (f) { return $('img', f); });
  }
  function show(i) {
    idx = (i + list.length) % list.length; var im = list[idx], f = im.closest('figure');
    lbi.src = im.dataset.full || im.src; lbi.alt = im.alt; lbc.textContent = im.alt;
    var one = list.length < 2; $('.pv', lb).hidden = one; $('.nx', lb).hidden = one;
    lbs.hidden = !(f && f.dataset.id);
  }
  function openLb(img, from) { last = from || img; list = items(img); show(Math.max(0, list.indexOf(img))); lb.hidden = false; document.body.style.overflow = 'hidden'; $('.x', lb).focus(); }
  function closeLb() { lb.hidden = true; lbi.removeAttribute('src'); document.body.style.overflow = ''; if (last) last.focus(); }
  $$('.foods img, .hero > img').forEach(function (im) { im.tabIndex = 0; im.setAttribute('role', 'button'); im.setAttribute('aria-label', 'Enlarge photo: ' + im.alt); });
  document.addEventListener('click', function (e) { var im = e.target.closest('#gallery img, .foods img, .hero > img'); if (im) openLb(im); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('#gallery img, .foods img, .hero > img')) { e.preventDefault(); openLb(e.target); } return; }
    if (e.key === 'Escape') closeLb(); else if (e.key === 'ArrowLeft' && list.length > 1) show(idx - 1); else if (e.key === 'ArrowRight' && list.length > 1) show(idx + 1);
  });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  $('.x', lb).addEventListener('click', closeLb);
  $('.pv', lb).addEventListener('click', function () { show(idx - 1); });
  $('.nx', lb).addEventListener('click', function () { show(idx + 1); });
  lbs.addEventListener('click', function () { var f = list[idx].closest('figure'); if (f && f.dataset.id) { choose(f.dataset.id); closeLb(); location.hash = '#order'; } });
  var sx = null;
  lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { if (sx === null || list.length < 2) return; var dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50) show(dx < 0 ? idx + 1 : idx - 1); }, { passive: true });
  /* tap the © line 5 times to open the photo manager */
  var cp = $('footer span'), taps = 0, tt;
  if (cp) cp.addEventListener('click', function () { taps++; clearTimeout(tt); tt = setTimeout(function () { taps = 0; }, 1500); if (taps >= 5) location.href = 'admin.html'; });
})();
