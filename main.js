(function () {
  var btn = document.querySelector('.burger');
  var menu = document.querySelector('.menu');
  var navWrap = menu && menu.parentNode;
  var mqm = window.matchMedia('(max-width: 760px)');
  function place() {
    if (!menu) return;
    if (mqm.matches) { document.body.appendChild(menu); }
    else if (menu.parentNode !== navWrap) { navWrap.appendChild(menu); }
  }
  place();
  (mqm.addEventListener ? mqm.addEventListener('change', place) : mqm.addListener(place));
  var backdrop = document.createElement('div');
  backdrop.className = 'backdrop';
  document.body.appendChild(backdrop);

  function setOpen(open) {
    if (btn) { btn.classList.toggle('open', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
    if (menu) menu.classList.toggle('open', open);
    backdrop.classList.toggle('show', open);
    document.documentElement.classList.toggle('menu-open', open);
  }

  if (btn && menu) {
    btn.addEventListener('click', function () { setOpen(!menu.classList.contains('open')); });
    backdrop.addEventListener('click', function () { setOpen(false); });
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { if (a.parentNode.classList.contains('has-sub') && a === a.parentNode.firstElementChild && window.innerWidth <= 760) return; setOpen(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  }

  document.body.classList.add('page-load');

  // Scroll reveal for content blocks
  var targets = document.querySelectorAll('section.block, .card, .tour, .promise, .cta, .gallery-empty, .page-hero, .hero .wrap > *');
  targets.forEach(function (el) { el.classList.add('reveal'); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    targets.forEach(function (el) { io.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add('in'); });
  }
})();

// Mobile card stack: swipe the top photo away to reveal the next
(function () {
  var stack = document.querySelector('.photo-swipe');
  if (!stack) return;
  var mq = window.matchMedia('(max-width: 760px)');
  var cards = Array.prototype.slice.call(stack.querySelectorAll('.photo'));
  var order = cards.slice();
  var drag = null;

  function layout() {
    order.forEach(function (card, i) {
      card.style.zIndex = String(order.length - i);
      if (i === 0) {
        card.style.transform = '';
        card.style.opacity = '1';
      } else {
        var depth = Math.min(i, 3);
        var side = (i % 2 === 1) ? 1 : -1;
        card.style.transform = 'translateX(' + (side * depth * 9) + 'px) translateY(' + (depth * 6) + 'px) rotate(' + (side * depth * 3.5) + 'deg) scale(' + (1 - depth * 0.03) + ')';
        card.style.opacity = i > 3 ? '0' : '1';
      }
    });
  }

  function dismiss(dir) {
    var top = order.shift();
    top.style.transition = 'transform .45s cubic-bezier(.2,.7,.2,1), opacity .45s';
    top.style.transform = 'translateX(' + (dir * 130) + '%) rotate(' + (dir * 14) + 'deg)';
    top.style.opacity = '0';
    setTimeout(function () {
      top.style.transition = '';
      order.push(top);
      layout();
    }, 420);
    layout();
  }

  function reset(card) {
    card.style.transition = 'transform .35s cubic-bezier(.2,.7,.2,1)';
    card.style.transform = '';
    setTimeout(function () { card.style.transition = ''; }, 360);
  }

  stack.addEventListener('pointerdown', function (e) {
    if (!mq.matches || !order.length) return;
    drag = { x: e.clientX, card: order[0], id: e.pointerId, dx: 0 };
    drag.card.style.transition = 'none';
    stack.setPointerCapture(e.pointerId);
  });
  stack.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    drag.dx = e.clientX - drag.x;
    drag.card.style.transform = 'translateX(' + drag.dx + 'px) rotate(' + (drag.dx / 20) + 'deg)';
  });
  function end(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = drag.dx;
    var card = drag.card;
    drag = null;
    if (Math.abs(dx) > 70) {
      dismiss(dx > 0 ? 1 : -1);
    } else {
      reset(card);
    }
  }
  stack.addEventListener('pointerup', end);
  stack.addEventListener('pointercancel', end);

  function sync() {
    if (mq.matches) { layout(); } else { cards.forEach(function (c) { c.style.transform = ''; c.style.opacity = ''; c.style.zIndex = ''; }); order = cards.slice(); }
  }
  mq.addEventListener ? mq.addEventListener('change', sync) : mq.addListener(sync);
  sync();
})();

/* Hero slideshow */
(function () {
  var hero = document.querySelector('.hero-photo');
  if (!hero) return;
  var slides = hero.querySelectorAll('.slide'), caps = hero.querySelectorAll('.cap'), dots = hero.querySelectorAll('.dot');
  if (slides.length < 2) return;
  var i = 0, timer;
  function show(n) {
    i = (n + slides.length) % slides.length;
    for (var k = 0; k < slides.length; k++) {
      var on = k === i;
      slides[k].classList.toggle('active', on);
      if (caps[k]) caps[k].classList.toggle('active', on);
      if (dots[k]) dots[k].classList.toggle('active', on);
    }
  }
  function start() { clearInterval(timer); if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(function () { show(i + 1); }, 5000); }
  dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); start(); }); });
  document.addEventListener('visibilitychange', function () { document.hidden ? clearInterval(timer) : start(); });
  start();
})();

/* Email-code login / signup.
   Fill in AUTH below (Supabase project URL + anon key) to switch on real email codes. */
(function () {
  var AUTH = { url: '', anonKey: '' };
  var f = document.getElementById('auth-form');
  if (!f) return;
  var mode = f.getAttribute('data-mode'), note = document.getElementById('auth-note');
  var steps = f.querySelectorAll('.auth-step'), email = '';
  function show(n) { steps.forEach(function (s) { s.hidden = s.getAttribute('data-step') !== n; }); note.textContent = ''; var i = f.querySelector('.auth-step:not([hidden]) input'); if (i) i.focus(); }
  function call(path, body) {
    return fetch(AUTH.url + '/auth/v1/' + path, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: AUTH.anonKey }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.msg || j.error_description || 'Something went wrong'); return j; }); });
  }
  document.getElementById('auth-back').addEventListener('click', function () { show('email'); });
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var step = f.querySelector('.auth-step:not([hidden])').getAttribute('data-step');
    if (!AUTH.url || !AUTH.anonKey) { note.textContent = 'Email sign-in is being connected. Please check back soon or contact us to book.'; return; }
    note.textContent = 'One moment...';
    if (step === 'email') {
      email = f.elements.email.value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { note.textContent = 'Please enter a valid email.'; return; }
      var data = mode === 'signup' ? { full_name: (f.elements.name.value || '').trim() } : undefined;
      call('otp', { email: email, create_user: mode === 'signup', data: data })
        .then(function () { document.getElementById('auth-sent').textContent = 'We sent a code to ' + email + '.'; show('code'); })
        .catch(function (err) { note.textContent = err.message; });
    } else {
      var code = f.elements.code.value.trim();
      call('verify', { type: 'email', email: email, token: code })
        .then(function (j) { try { localStorage.setItem('ltgh_session', JSON.stringify({ access_token: j.access_token })); } catch (x) {} note.textContent = 'You are in. Welcome to Let\u2019s Trip GH!'; })
        .catch(function (err) { note.textContent = err.message || 'That code did not work.'; });
    }
  });
})();

/* Contact form: opens the visitor's email app with the enquiry filled in */
(function () {
  var f = document.getElementById('contact-form');
  if (!f) return;
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = function (n) { return (f.elements[n].value || '').trim(); };
    var body = 'Name: ' + v('name') + '\nEmail: ' + v('email') + '\nPhone: ' + v('phone') + '\n\n' + v('message');
    window.location.href = 'mailto:letstripghofficial@gmail.com?subject=' + encodeURIComponent('Enquiry from ' + v('name')) + '&body=' + encodeURIComponent(body);
    document.getElementById('contact-note').textContent = 'Opening your email app. If nothing opens, email letstripghofficial@gmail.com or message us on WhatsApp.';
  });
})();

/* Booking form: opens email with the request filled in */
(function () {
  var f = document.getElementById('booking-form');
  if (!f) return;
  var sp = f.elements.special, wrap = document.getElementById('special-wrap');
  sp.addEventListener('change', function () { wrap.hidden = sp.value !== 'Yes'; });
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = function (n) { return (f.elements[n].value || '').trim(); };
    var ints = Array.prototype.map.call(f.querySelectorAll('input[name=interest]:checked'), function (c) { return c.value; }).join(', ');
    var body = 'Name: ' + v('name') + '\nPhone: ' + v('phone') + '\nEmail: ' + v('email') + '\nFrom: ' + v('home') +
      '\nArrival: ' + v('arrival') + '\nDeparture: ' + v('departure') + '\nTravellers: ' + v('people') +
      '\nSpecial requirements: ' + v('special') + (v('special') === 'Yes' ? ' - ' + v('special_text') : '') +
      '\nTour: ' + v('tour') + '\nTour type: ' + v('type') + '\nInterests: ' + ints +
      '\nHeard about us: ' + v('hear') + '\n\n' + v('message');
    window.location.href = 'mailto:letstripghofficial@gmail.com?subject=' + encodeURIComponent('Booking request from ' + v('name')) + '&body=' + encodeURIComponent(body);
    document.getElementById('booking-note').textContent = 'Opening your email app. If nothing opens, email letstripghofficial@gmail.com or message us on WhatsApp.';
  });
})();
