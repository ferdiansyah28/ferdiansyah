(() => {
  'use strict';

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer  = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const isMobile     = () => matchMedia('(max-width: 820px)').matches;

  $('#year').textContent = new Date().getFullYear();

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$('.reveal');
  revealEls.forEach((el, i) => el.style.setProperty('--d', `${(i % 4) * 0.07}s`));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  /* ---------- Navbar: scrollspy + sliding indicator ---------- */
  const nav       = $('#nav');
  const navInner  = $('.nav__inner', nav);
  const indicator = $('.nav__indicator', nav);
  const links     = $$('.nav__link', nav);
  const sections  = $$('[data-section]');
  let activeId = 'home';

  function moveIndicator() {
    const active = links.find((l) => l.dataset.target === activeId);
    if (!active) return;
    const x = active.offsetLeft;
    indicator.style.width = active.offsetWidth + 'px';
    indicator.style.transform = `translateX(${x}px)`;
    indicator.classList.add('ready');
  }
  function setActive(id) {
    if (id === activeId && indicator.classList.contains('ready')) return;
    activeId = id;
    links.forEach((l) => {
      const on = l.dataset.target === id;
      l.classList.toggle('is-active', on);
      if (on) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
    });
    moveIndicator();
  }
  function spy() {
    const mid = innerHeight * 0.4;
    let current = sections[0].id;
    sections.forEach((s) => {
      const r = s.getBoundingClientRect();
      if (r.top <= mid) current = s.id;
    });
    // bagian "About" juga mencakup Resume; Experience punya panel sendiri
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = 'contact';
    setActive(current);
  }
  let ticking = false;
  addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(() => { spy(); ticking = false; }); ticking = true; }
  }, { passive: true });
  addEventListener('resize', moveIndicator);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveIndicator);
  moveIndicator(); spy();

  /* ---------- Buttons: ripple ---------- */
  $$('.btn').forEach((btn) => {
    btn.addEventListener('pointerdown', (e) => {
      if (reduceMotion) return;
      const r = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height) * 2;
      const s = document.createElement('span');
      s.className = 'ripple';
      s.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
      btn.appendChild(s);
      s.addEventListener('animationend', () => s.remove());
    });
  });

  /* ---------- Cards: subtle 3D tilt on pointer move ---------- */
  if (finePointer && !reduceMotion) {
    $$('.card').forEach((card) => {
      const max = card.classList.contains('card--slim') ? 3 : 5;
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.classList.add('is-tilting');
        card.style.setProperty('--ry', `${(px * max * 2).toFixed(2)}deg`);
        card.style.setProperty('--rx', `${(-py * max * 2).toFixed(2)}deg`);
      });
      card.addEventListener('pointerleave', () => {
        card.classList.remove('is-tilting');
        card.style.setProperty('--ry', '0deg');
        card.style.setProperty('--rx', '0deg');
      });
    });
  }

  /* ---------- Hero: Vanta.js NET (pause saat tak terlihat) ---------- */
  const heroBg = $('#vanta');
  let vanta = null;
  function startVanta() {
    if (vanta || reduceMotion || !window.VANTA || !window.THREE) return;
    try {
      const mobile = isMobile();
      vanta = window.VANTA.NET({
        el: heroBg,
        THREE: window.THREE,
        mouseControls: true,
        touchControls: true,
        gyroControls: false,
        minHeight: 200,
        minWidth: 200,
        scale: 1,
        scaleMobile: 1,
        color: 0xfdae15,
        backgroundColor: 0x1e3322,
        points: mobile ? 7 : 10,
        maxDistance: mobile ? 18 : 22,
        spacing: mobile ? 20 : 17,
        showDots: true
      });
    } catch (err) {
      vanta = null; // WebGL tidak tersedia: hero tetap tampil dengan warna dasar
    }
  }
  function stopVanta() { if (vanta) { vanta.destroy(); vanta = null; } }
  function initVanta() {
    startVanta();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => { e.isIntersecting ? startVanta() : stopVanta(); }, { threshold: 0 })
        .observe($('#home'));
    }
  }
  if (window.VANTA && window.THREE) initVanta(); else addEventListener('load', initVanta);

  /* ---------- Rough Notation: highlight "Ferdy" ---------- */
  function initMark() {
    const el = $('#mark-ferdy');
    if (!el || !window.RoughNotation) return;
    const a = window.RoughNotation.annotate(el, {
      type: 'highlight',
      color: 'rgba(253,174,21,.92)',
      animationDuration: 900,
      iterations: 2,
      padding: [2, 8],
      multiline: false
    });
    const reveal = () => setTimeout(() => a.show(), 350);
    if (reduceMotion) { a.animate = false; }
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { reveal(); io.disconnect(); } }, { threshold: 0.6 });
      io.observe(el);
    } else { a.show(); }
    // gambar ulang saat ukuran berubah
    let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { a.hide(); a.show(); }, 200); });
  }
  if (window.RoughNotation) initMark(); else addEventListener('load', initMark);

  /* ---------- Experience: sticky panel (grup + counter + progress) ---------- */
  const items   = $$('.xp-item');
  const nowEl   = $('#xp-now');
  const totalEl = $('#xp-total');
  const groupEl = $('#xp-group');
  const barEl   = $('#xp-bar');
  const pad = (n) => String(n).padStart(2, '0');
  totalEl.textContent = pad(items.length);

  function updateXp() {
    const line = isMobile() ? innerHeight * 0.38 : innerHeight * 0.45;
    let idx = -1;
    items.forEach((it, i) => {
      const r = it.getBoundingClientRect();
      if (r.top <= line) idx = i;
    });
    const listTop = $('.xp__list').getBoundingClientRect().top;
    if (idx < 0) idx = listTop <= line ? 0 : -1;
    const shown = Math.max(idx, 0);

    items.forEach((it, i) => it.classList.toggle('is-current', i === idx));
    nowEl.textContent = pad(shown + 1);
    barEl.style.width = ((shown + 1) / items.length * 100) + '%';
    const g = items[shown].dataset.group;
    if (groupEl.textContent !== g) {
      groupEl.textContent = g;
      groupEl.classList.add('bump');
      setTimeout(() => groupEl.classList.remove('bump'), 220);
    }
  }
  let xpTick = false;
  addEventListener('scroll', () => {
    if (!xpTick) { requestAnimationFrame(() => { updateXp(); xpTick = false; }); xpTick = true; }
  }, { passive: true });
  addEventListener('resize', updateXp);
  updateXp();
})();
