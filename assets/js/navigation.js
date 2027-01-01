/* Mobile Navigation und Formularhinweise. Keine Abhängigkeiten. */
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var btn = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
    });
  }
  var form = document.querySelector('form.enquiry');
  if (form) {
    form.addEventListener('submit', function (e) {
      var bad = null;
      form.querySelectorAll('.err').forEach(function (n) { n.remove(); });
      form.querySelectorAll('.field').forEach(function (f) { f.classList.remove('invalid'); });
      form.querySelectorAll('[required]').forEach(function (el) {
        var msg = '';
        if (!el.value.trim()) { msg = form.dataset.msgRequired; }
        else if (el.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value)) { msg = form.dataset.msgEmail; }
        if (msg) {
          var f = el.closest('.field'); f.classList.add('invalid');
          var p = document.createElement('p'); p.className = 'err'; p.id = el.id + '-e'; p.textContent = msg; f.appendChild(p);
          el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', p.id);
          if (!bad) { bad = el; }
        } else { el.removeAttribute('aria-invalid'); }
      });
      if (bad) { e.preventDefault(); bad.focus(); }
    });
  }
})();
