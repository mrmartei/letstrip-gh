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
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  }

  document.body.classList.add('page-load');

  // Scroll reveal for content blocks
  var targets = document.querySelectorAll('section.block, .card, .promise, .cta, .gallery-empty, .page-hero, .hero .wrap > *');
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

/* Login form (demo: nothing is sent or stored) */
(function () {
  var f = document.getElementById('login-form');
  if (!f) return;
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    document.getElementById('login-note').textContent = 'Accounts are coming soon with the Let\u2019s Trip GH app. Please contact us to book.';
  });
})();
