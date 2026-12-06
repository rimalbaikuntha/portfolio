(function () {
  document.documentElement.classList.add('js');

  // Intro terminal: types a SQL query, prints a result, then reveals the page
  (function () {
    var root = document.documentElement;
    var out = document.getElementById('intro-code');
    if (!root.classList.contains('intro') || !out) return;
    var bar = document.querySelector('.term-progress i');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var done = false, loaded = document.readyState === 'complete', scriptDone = false, timers = [];

    function el(cls, text) { var s = document.createElement('span'); if (cls) s.className = cls; s.textContent = text || ''; out.appendChild(s); return s; }
    function wait(ms) { return new Promise(function (r) { timers.push(setTimeout(r, reduce ? 0 : ms)); }); }
    function progress(p) { if (bar) bar.style.width = p + '%'; }
    function type(cls, text, speed) {
      var s = el(cls), i = 0;
      return new Promise(function (r) {
        if (reduce) { s.textContent = text; return r(); }
        (function step() {
          if (done) return r();
          s.textContent = text.slice(0, ++i);
          if (i < text.length) timers.push(setTimeout(step, speed + Math.random() * speed * .8)); else r();
        })();
      });
    }
    function line(cls, text) { el(cls, text + '\n'); }

    var rows = [
      ['name', 'Baikuntha Rimal'],
      ['role', 'Co-founder & Director'],
      ['company', 'Addressgraph Nepal'],
      ['experience', '10+ years'],
      ['featured', 'Kataho']
    ];
    var w1 = 12, w2 = 23, rule = '+' + '-'.repeat(w1 + 2) + '+' + '-'.repeat(w2 + 2) + '+';
    function pad(s, n) { return s + ' '.repeat(Math.max(0, n - s.length)); }

    function finish() {
      if (done) return; done = true;
      timers.forEach(clearTimeout);
      try { sessionStorage.setItem('br-intro', '1'); } catch (e) {}
      progress(100);
      root.classList.add('intro-out', 'landing');
      window.scrollTo(0, 0);
      setTimeout(function () {
        root.classList.remove('intro', 'intro-out');
        var l = document.querySelector('.intro-loader'); if (l) l.remove();
      }, reduce ? 300 : 1000);
      setTimeout(function () { root.classList.remove('landing'); }, reduce ? 300 : 2400);
      document.removeEventListener('keydown', finish);
    }
    function maybeFinish() { if (loaded && scriptDone) wait(450).then(finish); }

    window.addEventListener('load', function () { loaded = true; maybeFinish(); });
    document.addEventListener('keydown', finish);
    document.querySelector('.intro-loader').addEventListener('click', finish);

    wait(350)
      .then(function () { el('p', 'mysql> '); return type('kw', 'SELECT', 70); })
      .then(function () { return type('op', ' * ', 70); })
      .then(function () { return type('kw', 'FROM', 70); })
      .then(function () { return type('id', ' baikuntharimal.com.np', 55); })
      .then(function () { return type('', ';', 70); })
      .then(function () { progress(30); return wait(380); })
      .then(function () { el('', '\n'); line('dim', 'Connecting to portfolio database...'); return wait(320); })
      .then(function () {
        progress(55); line('dim', rule);
        line('', '| ' + pad('field', w1) + ' | ' + pad('value', w2) + ' |'); line('dim', rule);
        return rows.reduce(function (p, r) {
          return p.then(function () {
            el('', '| ' + pad(r[0], w1) + ' | '); el('val', pad(r[1], w2)); el('', ' |\n');
            return wait(120);
          });
        }, Promise.resolve());
      })
      .then(function () { line('dim', rule); progress(80); return wait(250); })
      .then(function () { line('ok', rows.length + ' rows in set (0.42 sec)'); el('', '\n'); el('p', 'mysql> '); return type('dim', 'Rendering homepage...', 28); })
      .then(function () { progress(92); scriptDone = true; maybeFinish(); });
  })();

  // Mobile menu
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('site-nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.textContent = open ? 'Close' : 'Menu';
    });
  }

  // Pause the morphing portrait shape for people who prefer less motion
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('svg.blob').forEach(function (s) { if (s.pauseAnimations) s.pauseAnimations(); });
  }

  // Gentle reveal on scroll
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Contact form
  var form = document.getElementById('contact-form');
  if (form) {
    var status = document.getElementById('form-status');
    var submit = form.querySelector('button[type="submit"]');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      status.className = 'form-status';
      status.textContent = '';
      submit.disabled = true;
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, body: j }; }); })
        .then(function (res) {
          if (res.ok && res.body.success) {
            status.className = 'form-status ok';
            status.textContent = 'Thank you. Your message has been received and I will reply personally.';
            form.reset();
          } else {
            throw new Error(res.body.error || 'failed');
          }
        })
        .catch(function () {
          status.className = 'form-status err';
          status.textContent = 'Sorry, the message could not be sent. Please try again, or reach me on LinkedIn.';
        })
        .finally(function () { submit.disabled = false; });
    });
  }
})();
