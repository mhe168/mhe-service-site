(function () {
  'use strict';
  document.documentElement.classList.add('js');

  var hdr = document.getElementById('hdr');
  var bar = document.getElementById('bar');
  var burger = document.getElementById('burger');

  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    if (hdr) hdr.classList.toggle('on', y > 8);
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.width = (h > 0 ? Math.min(100, (y / h) * 100) : 0) + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (burger) {
    burger.addEventListener('click', function () {
      var nav = document.querySelector('.nav');
      if (!nav) return;
      var open = nav.style.display === 'flex';
      nav.style.display = open ? '' : 'flex';
      nav.style.position = 'absolute';
      nav.style.top = '70px';
      nav.style.left = '0';
      nav.style.right = '0';
      nav.style.flexDirection = 'column';
      nav.style.gap = '4px';
      nav.style.background = '#fff';
      nav.style.padding = '14px 22px 20px';
      nav.style.borderBottom = '1px solid #E2E8F0';
      nav.style.boxShadow = '0 18px 30px -22px rgba(15,23,42,.6)';
      burger.setAttribute('aria-expanded', String(!open));
    });
    document.querySelectorAll('.nav a').forEach(function (a) {
      a.addEventListener('click', function () {
        var nav = document.querySelector('.nav');
        if (nav && window.innerWidth <= 960) { nav.style.display = ''; }
      });
    });
  }

  var rv = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  var form = document.getElementById('devisForm');
  if (!form) return;
  var MAIL = 'mah@twinmail.io';

  function showErr(name, on) {
    var input = form.querySelector('[name="' + name + '"]');
    var err = document.querySelector('.err[data-for="' + name + '"]');
    if (input) input.classList.toggle('bad', on);
    if (err) err.classList.toggle('on', on);
  }

  function val(n) {
    var el = form.querySelector('[name="' + n + '"]');
    return el ? String(el.value || '').trim() : '';
  }

  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v); }

  form.addEventListener('input', function (e) {
    if (e.target && e.target.name) showErr(e.target.name, false);
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var errors = 0;
    if (val('nom').length < 2) { showErr('nom', true); errors++; }
    if (val('enseigne').length < 2) { showErr('enseigne', true); errors++; }
    if (!val('metier')) { showErr('metier', true); errors++; }
    if (val('ville').length < 2) { showErr('ville', true); errors++; }
    if (!validEmail(val('email'))) { showErr('email', true); errors++; }
    var consent = form.querySelector('[name="consent"]');
    if (!consent || !consent.checked) { showErr('consent', true); errors++; }
    if (errors) {
      var first = form.querySelector('.bad');
      if (first) { first.focus(); first.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      return;
    }
    if (val('_gotcha')) return;

    var lines = [
      'Nom : ' + val('nom'),
      'Enseigne : ' + val('enseigne'),
      'Metier : ' + val('metier'),
      'Ville : ' + val('ville'),
      'Telephone : ' + (val('tel') || 'non renseigne'),
      'Email : ' + val('email'),
      '',
      'A mettre en avant :',
      val('message') || '(rien de precis)'
    ];
    var subject = 'Demande de site - ' + val('enseigne') + ' (' + val('ville') + ')';
    var body = lines.join('\n');
    var href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);

    var card = document.getElementById('sentCard');
    var mailLink = document.getElementById('sentMail');
    var recap = document.getElementById('sentRecap');
    var copyBtn = document.getElementById('sentCopy');
    if (recap) recap.textContent = val('enseigne') + ' · ' + val('ville') + ' · ' + val('metier');
    if (mailLink) mailLink.setAttribute('href', href);
    if (copyBtn) copyBtn.dataset.body = subject + '\n\n' + body;

    form.style.display = 'none';
    if (card) {
      card.hidden = false;
      card.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
    try { window.location.href = href; } catch (err) {}
  });

  var copyBtn = document.getElementById('sentCopy');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var txt = copyBtn.dataset.body || '';
      var done = function () { copyBtn.textContent = 'Message copié ✓'; };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(done, function () { copyBtn.textContent = 'Copie impossible'; });
      } else {
        var ta = document.createElement('textarea');
        ta.value = txt;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (e) { copyBtn.textContent = 'Copie impossible'; }
        document.body.removeChild(ta);
      }
    });
  }
})();
