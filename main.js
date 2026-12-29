(function () {
  var btn = document.querySelector('.burger');
  var menu = document.querySelector('.menu');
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

// Mobile swipe: highlight the card that is centred in the strip
(function () {
  var strip = document.querySelector('.photo-swipe');
  if (!strip || !('IntersectionObserver' in window)) return;
  var cards = strip.querySelectorAll('.photo');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { en.target.classList.toggle('active', en.intersectionRatio > 0.6); });
  }, { root: strip, threshold: [0.6] });
  cards.forEach(function (c) { io.observe(c); });
})();
