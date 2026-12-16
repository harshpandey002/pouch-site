// Theme: follows the device until the visitor picks one.
(function () {
  var root = document.documentElement;
  var btn = document.getElementById('theme');
  var meta = document.querySelector('meta[name="theme-color"]');
  function apply(theme, save) {
    root.dataset.theme = theme;
    if (btn) {
      btn.setAttribute('aria-pressed', String(theme === 'dark'));
      btn.querySelector('.theme-label').textContent = theme === 'dark' ? 'Light' : 'Dark';
      btn.setAttribute('aria-label', 'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' mode');
    }
    if (meta) meta.content = theme === 'dark' ? '#111110' : '#FAFAF7';
    if (save) { try { localStorage.setItem('pouch-theme', theme); } catch (e) {} }
  }
  apply(root.dataset.theme || 'light', false);
  if (btn) btn.addEventListener('click', function () { apply(root.dataset.theme === 'dark' ? 'light' : 'dark', true); });
  document.querySelectorAll('[data-set-theme]').forEach(function (el) {
    el.addEventListener('click', function () { apply(el.dataset.setTheme, true); });
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
    var saved = null;
    try { saved = localStorage.getItem('pouch-theme'); } catch (err) {}
    if (!saved) apply(e.matches ? 'dark' : 'light', false);
  });
})();

// Tour: the step nearest the middle of the screen decides what the phone shows.
(function () {
  var steps = [].slice.call(document.querySelectorAll('.step'));
  var shots = [].slice.call(document.querySelectorAll('.step-shot'));
  if (!steps.length) return;
  function show(i) {
    steps.forEach(function (s) { s.classList.toggle('is-on', s.dataset.step === i); });
    shots.forEach(function (s) { s.classList.toggle('is-on', s.dataset.step === i); });
  }
  show('0');
  if (!('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) show(e.target.dataset.step); });
  }, { rootMargin: '-50% 0px -50% 0px', threshold: 0 });
  steps.forEach(function (s) { io.observe(s); });
})();

// Currency: the same grouping rules as the app. Symbol in front, no conversion.
(function () {
  var CUR = {
    INR: { sym: '₹', indian: true, dec: 2 }, USD: { sym: '$', dec: 2 }, EUR: { sym: '€', dec: 2 },
    GBP: { sym: '£', dec: 2 }, JPY: { sym: '¥', dec: 0 }, NGN: { sym: '₦', dec: 2 },
  };
  function group(n, indian) {
    var s = String(n);
    if (!indian) return s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    if (s.length <= 3) return s;
    return s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + s.slice(-3);
  }
  var box = document.querySelector('.money');
  // The pricing page reuses this with its own amount (zero).
  var AMOUNT = box && box.dataset.amount != null ? Number(box.dataset.amount) : 124800;
  var zeros = [].slice.call(document.querySelectorAll('[data-zero]'));
  var sym = document.getElementById('sym'), int = document.getElementById('int'), frac = document.getElementById('frac');
  var chips = [].slice.call(document.querySelectorAll('.chip'));
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var c = CUR[chip.dataset.cur];
      chips.forEach(function (x) { x.classList.toggle('is-on', x === chip); x.setAttribute('aria-pressed', String(x === chip)); });
      sym.textContent = c.sym;
      int.textContent = group(AMOUNT, c.indian);
      frac.textContent = c.dec ? '.00' : '';
      zeros.forEach(function (z) { z.textContent = c.sym + (c.dec ? '0.00' : '0'); });
      box.classList.remove('is-swapping');
      void box.offsetWidth;
      box.classList.add('is-swapping');
    });
  });
})();

// Quick add: the buttons under the phone pick which step of the shortcut it shows.
(function () {
  var tabs = [].slice.call(document.querySelectorAll('.qa-tab'));
  var shots = [].slice.call(document.querySelectorAll('.qa-shot'));
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      tabs.forEach(function (t) { t.classList.toggle('is-on', t === tab); t.setAttribute('aria-pressed', String(t === tab)); });
      shots.forEach(function (s) { s.classList.toggle('is-on', s.dataset.qa === tab.dataset.qa); });
    });
  });
})();

// Pricing: three billing periods, one price.
(function () {
  var TERMS = {
    month: { per: 'a month', note: 'Billed never.' },
    year: { per: 'a year', note: 'Pay yearly and save 0%. There was nothing to take off.' },
    ever: { per: 'forever', note: 'One payment of nothing, with no renewal.' },
  };
  var terms = [].slice.call(document.querySelectorAll('.term'));
  var per = document.getElementById('per'), note = document.getElementById('price-note');
  var box = document.querySelector('.money');
  terms.forEach(function (term) {
    term.addEventListener('click', function () {
      var t = TERMS[term.dataset.term];
      terms.forEach(function (x) { x.classList.toggle('is-on', x === term); x.setAttribute('aria-pressed', String(x === term)); });
      per.textContent = t.per;
      note.textContent = t.note;
      box.classList.remove('is-swapping');
      void box.offsetWidth;
      box.classList.add('is-swapping');
    });
  });
})();
