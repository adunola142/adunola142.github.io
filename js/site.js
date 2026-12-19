(function () {
  var root = document.documentElement;
  var header = document.querySelector('.site-header');

  // Theme toggle (remembers the choice when storage is available)
  var toggle = document.querySelector('.theme-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var dark = root.dataset.theme
        ? root.dataset.theme === 'dark'
        : window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.dataset.theme = dark ? 'light' : 'dark';
      try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
    });
  }

  // Mobile menu
  var menu = document.querySelector('.menu-btn');
  if (menu) {
    menu.addEventListener('click', function () {
      var open = header.classList.toggle('open');
      menu.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Header border on scroll
  var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Tappable prototypes
  document.querySelectorAll('[data-proto]').forEach(function (wrap) {
    var screenBox = wrap.querySelector('.proto-screen');
    var screens = {};
    wrap.querySelectorAll('.scr').forEach(function (s) { screens[s.dataset.n] = s; });
    var nameEl = wrap.querySelector('.proto-name');
    var hintEl = wrap.querySelector('.proto-hint');
    var backBtn = wrap.querySelector('.proto-back');
    var toast = wrap.querySelector('.proto-toast');
    var total = Object.keys(screens).length;
    var visited = { '1': true };
    var history = ['1'];
    var toastTimer, flashTimer;

    function show(n, dir) {
      var cur = history[history.length - 1];
      if (n === cur) return;
      var from = screens[cur], to = screens[n];
      if (!to) return;
      to.classList.toggle('from-left', dir === 'back');
      void to.offsetWidth;
      from.classList.remove('on');
      to.classList.add('on');
      to.classList.remove('from-left');
      visited[n] = true;
      update(n);
      if (to.dataset.auto) {
        var parts = to.dataset.auto.split(':');
        setTimeout(function () { if (history[history.length - 1] === n) go(parts[1]); }, +parts[0]);
      }
    }
    function update(n) {
      nameEl.textContent = screens[n].dataset.name;
      hintEl.textContent = Object.keys(visited).length + ' of ' + total + ' screens explored';
      backBtn.disabled = history.length < 2;
    }
    function go(n) { show(n, 'fwd'); history.push(n); update(n); }
    function back() {
      if (history.length < 2) return;
      var cur = history.pop();
      var prev = history[history.length - 1];
      history.push(cur); show(prev, 'back'); history.pop(); history.pop(); history.push(prev); update(prev);
    }
    function say(msg) {
      toast.textContent = msg; toast.classList.add('show');
      clearTimeout(toastTimer); toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 1800);
    }
    function flash() {
      screenBox.classList.remove('flash'); void screenBox.offsetWidth; screenBox.classList.add('flash');
      clearTimeout(flashTimer); flashTimer = setTimeout(function () { screenBox.classList.remove('flash'); }, 1000);
    }

    screenBox.addEventListener('click', function (e) {
      var hs = e.target.closest('.hs');
      if (!hs) { flash(); return; }
      var t = hs.dataset.go;
      if (t === 'back') back();
      else if (t.charAt(0) === '!') say(t.slice(1));
      else go(t);
    });
    backBtn.addEventListener('click', back);
    wrap.querySelector('.proto-restart').addEventListener('click', function () {
      var cur = history[history.length - 1];
      if (cur !== '1') show('1', 'back');
      history = ['1']; update('1');
    });

    // Show where to tap the first time the phone scrolls into view
    if ('IntersectionObserver' in window) {
      var seen = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { setTimeout(flash, 500); seen.disconnect(); } });
      }, { threshold: 0.6 });
      seen.observe(screenBox);
    }
  });

  // Gentle reveal on scroll
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }
})();
