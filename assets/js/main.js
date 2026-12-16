/* =========================================================
   THIAGO PAIM — interações e animações
   ========================================================= */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGSAP = typeof gsap !== 'undefined';
  let lenis = null;

  $('.js-year') && ($('.js-year').textContent = new Date().getFullYear());

  /* ---------- Vídeos: carregam perto da tela e tocam só quando visíveis ---------- */
  const videos = $$('video[data-src]');
  const load = v => {
    if (v.dataset.loaded) return;
    v.dataset.loaded = 1;
    v.src = v.dataset.src;
    if (v.hasAttribute('data-optional')) {
      v.addEventListener('loadeddata', () => v.closest('.ccard')?.classList.add('has-video'), { once: true });
      v.addEventListener('error', () => v.remove(), { once: true });
    }
  };
  // longe da tela o vídeo é descarregado: libera rede e memória para fotos e outros vídeos
  const unload = v => {
    if (!v.dataset.loaded) return;
    v.pause(); v.removeAttribute('src'); v.load(); delete v.dataset.loaded;
  };
  const io = new IntersectionObserver(entries => {
    entries.forEach(({ target: v, isIntersecting }) => {
      if (isIntersecting) { load(v); v.play().catch(() => {}); }
      else unload(v);
    });
  }, { rootMargin: '200px 200px' });
  videos.forEach(v => io.observe(v));
  // hero carrega já
  $$('.hero video').forEach(load);

  /* ---------- Lightbox ---------- */
  const lb = $('.lightbox'), lbv = $('.lightbox video'), lbi = $('.lightbox img');
  const openLB = (src, type = 'video') => {
    lb.classList.toggle('is-video', type === 'video');
    lb.classList.toggle('is-image', type === 'image');
    if (type === 'video') { lbv.src = src; lbv.play().catch(() => {}); }
    else lbi.src = src;
    lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false');
    lenis && lenis.stop();
  };
  const closeLB = () => {
    lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true');
    lbv.pause(); setTimeout(() => { lbv.removeAttribute('src'); lbi.removeAttribute('src'); }, 400); lenis && lenis.start();
  };
  $$('figure[data-img]').forEach(el => el.addEventListener('click', () => openLB(el.dataset.img, 'image')));
  $$('[data-video]').forEach(el => el.addEventListener('click', () => {
    const v = el.querySelector('video');
    if (v && v.hasAttribute('data-optional') && !el.closest('.has-video')) return;
    openLB(el.dataset.video);
  }));
  $('.lightbox__close').addEventListener('click', closeLB);
  lb.addEventListener('click', e => { if (e.target === lb) closeLB(); });
  addEventListener('keydown', e => e.key === 'Escape' && lb.classList.contains('is-open') && closeLB());

  /* ---------- FAQ ---------- */
  $$('.qa__q').forEach(q => q.addEventListener('click', () => {
    const item = q.parentElement, open = item.classList.contains('is-open');
    $$('.qa').forEach(i => i.classList.remove('is-open'));
    if (!open) item.classList.add('is-open');
    setTimeout(() => hasGSAP && ScrollTrigger.refresh(), 650);
  }));

  /* ---------- Menu mobile ---------- */
  const burger = $('.nav__burger');
  const toggleMenu = force => {
    const on = force ?? !document.body.classList.contains('menu-open');
    document.body.classList.toggle('menu-open', on);
    burger.setAttribute('aria-expanded', on);
    $('.menu').setAttribute('aria-hidden', !on);
    lenis && (on ? lenis.stop() : lenis.start());
  };
  burger.addEventListener('click', () => toggleMenu());
  $$('.menu a').forEach(a => a.addEventListener('click', () => toggleMenu(false)));

  /* ---------- Timecode REC no hero ---------- */
  const tc = $('.js-tc');
  if (tc) {
    const t0 = performance.now(), p = n => String(n).padStart(2, '0');
    const tick = () => {
      const f = Math.floor((performance.now() - t0) / (1000 / 24));
      const s = Math.floor(f / 24);
      tc.textContent = `${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}:${p(f % 24)}`;
      requestAnimationFrame(tick);
    };
    tick();
  }

  if (!hasGSAP) { document.body.classList.remove('is-loading'); $('.preloader')?.remove(); return; }

  gsap.registerPlugin(ScrollTrigger, SplitText);

  /* ---------- Scroll suave ---------- */
  if (!reduce && typeof Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: 0, duration: 1.6 });
    }));
  }
  lenis && lenis.stop();

  /* ---------- Nav some ao descer, volta ao subir ---------- */
  const nav = $('.nav');
  let lastY = 0;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: self => {
      const y = self.scroll();
      nav.classList.toggle('is-scrolled', y > 40);
      nav.classList.toggle('is-hidden', y > lastY && y > 400 && !document.body.classList.contains('menu-open'));
      lastY = y;
    }
  });

  /* ---------- Cursor ---------- */
  if (fine) {
    const c = $('.cursor'), d = $('.cursor-dot'), label = $('.cursor__label');
    const cx = gsap.quickTo(c, 'x', { duration: .55, ease: 'power3' }), cy = gsap.quickTo(c, 'y', { duration: .55, ease: 'power3' });
    const dx = gsap.quickTo(d, 'x', { duration: .12 }), dy = gsap.quickTo(d, 'y', { duration: .12 });
    addEventListener('pointermove', e => { cx(e.clientX); cy(e.clientY); dx(e.clientX); dy(e.clientY); });
    $$('[data-cursor]').forEach(el => {
      el.addEventListener('pointerenter', () => { label.textContent = el.dataset.cursor; c.classList.add('is-label'); });
      el.addEventListener('pointerleave', () => c.classList.remove('is-label'));
    });
    $$('a, button').forEach(el => {
      if (el.closest('[data-cursor]')) return;
      el.addEventListener('pointerenter', () => c.classList.add('is-hover'));
      el.addEventListener('pointerleave', () => c.classList.remove('is-hover'));
    });

    /* Botões magnéticos */
    $$('.magnetic').forEach(el => {
      const xTo = gsap.quickTo(el, 'x', { duration: .6, ease: 'elastic.out(1,.4)' });
      const yTo = gsap.quickTo(el, 'y', { duration: .6, ease: 'elastic.out(1,.4)' });
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * .35);
        yTo((e.clientY - r.top - r.height / 2) * .35);
      });
      el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });

    /* Prévia de imagem nos serviços */
    const pv = $('.svc-preview'), pvImg = $('.svc-preview img');
    const px = gsap.quickTo(pv, 'x', { duration: .7, ease: 'power3' }), py = gsap.quickTo(pv, 'y', { duration: .7, ease: 'power3' });
    $$('.svc').forEach(s => {
      s.addEventListener('pointerenter', () => { pvImg.src = s.dataset.img; pv.classList.add('is-on'); });
      s.addEventListener('pointerleave', () => pv.classList.remove('is-on'));
      s.addEventListener('pointermove', e => { px(e.clientX + 30); py(e.clientY - 160); });
    });
  }

  /* ---------- Split de títulos ---------- */
  const heroSplits = $$('.hero .js-split').map(el => new SplitText(el, { type: 'chars,words', wordsClass: 'split-line' }));
  const ctaSplits = $$('.cta .js-split').map(el => new SplitText(el, { type: 'lines', linesClass: 'split-line', mask: 'lines' }));

  /* ---------- PRELOADER + INTRO ---------- */
  const count = { v: 0 };
  const countEl = $('.js-count'), bar = $('.js-bar');
  const intro = gsap.timeline({ paused: true });
  intro
    .from(heroSplits.flatMap(s => s.chars), { yPercent: 115, rotate: 6, duration: 1.1, ease: 'expo.out', stagger: .018 })
    .from('.hero__media', { scale: 1.25, duration: 2, ease: 'expo.out' }, 0)
    .from('.hero__eyebrow, .hero__sub, .hero__ctas > *', { y: 30, opacity: 0, duration: 1, ease: 'expo.out', stagger: .08 }, .35)
    .from('.hero__frame', { opacity: 0, duration: 1.2 }, .5)
    .from('.nav > *', { y: -40, opacity: 0, duration: 1, ease: 'expo.out', stagger: .08 }, .4)
    .from('.hero__scroll', { opacity: 0, y: 20, duration: .8 }, .9);

  let finished = false;
  const finishLoad = () => {
    if (finished) return;
    finished = true;
    gsap.timeline({
      onComplete: () => {
        $('.preloader')?.remove();
        document.body.classList.remove('is-loading');
        lenis && lenis.start();
        ScrollTrigger.refresh();
      }
    })
      .to('.preloader__inner > *', { y: -30, opacity: 0, duration: .5, ease: 'power3.in', stagger: .04 })
      .to('.preloader', { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' }, '-=.1')
      .add(() => intro.play(), '-=.65');
  };

  if (reduce) { count.v = 100; finishLoad(); }
  else {
    let loaded = false, minDone = false;
    const maybe = () => loaded && minDone && finishLoad();
    gsap.to(count, {
      v: 100, duration: 2.1, ease: 'power2.inOut',
      onUpdate: () => { countEl.textContent = String(Math.round(count.v)).padStart(2, '0'); gsap.set(bar, { scaleX: count.v / 100 }); },
      onComplete: () => { minDone = true; maybe(); }
    });
    const done = () => { loaded = true; maybe(); };
    if (document.readyState === 'complete') done(); else addEventListener('load', done, { once: true });
    setTimeout(done, 3000); // nunca prende o visitante
  }

  if (reduce) return;

  /* ---------- HERO: colunas em parallax + encolhe ao rolar ---------- */
  const heroTl = gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  $$('.hero__col').forEach(col => heroTl.to(col, { yPercent: +col.dataset.speed, ease: 'none' }, 0));
  heroTl
    .to('.hero__media', { scale: .86, borderRadius: 40, ease: 'none' }, 0)
    .to('.hero__content', { yPercent: -35, opacity: 0, ease: 'none' }, 0)
    .to('.hero__frame', { opacity: 0, ease: 'none' }, 0);

  /* ---------- Marquee contínuo (acelera com a rolagem) ---------- */
  const track = $('.marquee__track');
  const mq = gsap.to(track, { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });
  ScrollTrigger.create({
    onUpdate: self => {
      const v = gsap.utils.clamp(-6, 6, self.getVelocity() / 300);
      gsap.to(mq, { timeScale: 1 + Math.abs(v), duration: .3, overwrite: true });
      gsap.to(mq, { timeScale: 1, duration: 1.2, delay: .3, overwrite: false });
    }
  });

  /* ---------- Manifesto: palavras acendem conforme rola ---------- */
  const mText = $('.js-words');
  if (mText) {
    const s = new SplitText(mText, { type: 'words', wordsClass: 'w' });
    gsap.to(s.words, {
      opacity: 1, ease: 'none', stagger: .1,
      scrollTrigger: { trigger: mText, start: 'top 78%', end: 'bottom 45%', scrub: true }
    });
  }

  /* ---------- Parede de reels: linhas em direções opostas ---------- */
  $$('.wall__row').forEach(row => {
    const dir = +row.dataset.dir;
    gsap.fromTo(row,
      { xPercent: dir < 0 ? 0 : -30 },
      { xPercent: dir < 0 ? -30 : 0, ease: 'none', scrollTrigger: { trigger: '.wall', start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.from('.reel', {
    y: 80, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .05,
    scrollTrigger: { trigger: '.wall', start: 'top 85%' }
  });

  /* ---------- Títulos de seção: linhas sobem ---------- */
  $$('.js-reveal').forEach(el => {
    const s = new SplitText(el, { type: 'lines', linesClass: 'split-line', mask: 'lines' });
    gsap.from(s.lines, {
      yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: .1,
      scrollTrigger: { trigger: el, start: 'top 85%' }
    });
  });
  $$('.eyebrow').forEach(el => gsap.from(el, { opacity: 0, x: -20, duration: .9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));

  /* ---------- Breakpoints ---------- */
  const mm = gsap.matchMedia();

  /* ---------- CASE PRINCIPAL: scroll horizontal fixo ---------- */
  mm.add('(min-width: 761px)', () => {
    const fTrack = $('.feature__track');
    const dist = () => fTrack.scrollWidth - innerWidth;
    const hTween = gsap.to(fTrack, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: '.feature', start: 'top top', end: () => '+=' + dist(), pin: '.feature__pin',
        scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: self => gsap.set('.feature__progress span', { scaleX: self.progress })
      }
    });
    $$('.fpanel--car').forEach(p => {
      gsap.fromTo(p.querySelector('video'), { scale: 1.35, xPercent: 6 }, {
        scale: 1.05, xPercent: -6, ease: 'none',
        scrollTrigger: { trigger: p, containerAnimation: hTween, start: 'left right', end: 'right left', scrub: true }
      });
      gsap.from(p.querySelectorAll('h3, .serif, .chips li'), {
        y: 50, opacity: 0, stagger: .06, ease: 'expo.out', duration: 1,
        scrollTrigger: { trigger: p, containerAnimation: hTween, start: 'left 70%' }
      });
    });
  });
  mm.add('(max-width: 760px)', () => {
    // no celular vira um carrossel com arraste nativo
    const pin = $('.feature__pin');
    pin.style.height = 'auto'; pin.style.overflowX = 'auto'; pin.style.padding = '90px 0';
    pin.style.scrollSnapType = 'x mandatory';
    $$('.fpanel').forEach(p => p.style.scrollSnapAlign = 'center');
    return () => { pin.removeAttribute('style'); $$('.fpanel').forEach(p => p.style.removeProperty('scroll-snap-align')); };
  });

  /* ---------- Cartas empilhadas: a anterior recua quando a próxima chega ---------- */
  const cards = $$('.ccard');
  cards.forEach((card, i) => {
    gsap.from(card, { y: 120, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: card, start: 'top 95%' } });
    const next = cards[i + 1];
    if (!next) return;
    mm.add('(min-width: 761px)', () => {
      gsap.to(card, {
        scale: .9, opacity: .35, filter: 'blur(2px)', ease: 'none',
        scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 12%', scrub: true }
      });
    });
  });

  /* ---------- Fotos de artistas: revelação + parallax ---------- */
  $$('.aphoto').forEach(f => {
    gsap.fromTo(f.querySelector('.aphoto__in'), { clipPath: 'inset(100% 0 0 0 round 22px)' }, {
      clipPath: 'inset(0% 0 0 0 round 22px)', duration: 1.4, ease: 'expo.inOut',
      scrollTrigger: { trigger: f, start: 'top 85%' }
    });
    gsap.fromTo(f.querySelector('img'), { yPercent: -10, scale: 1.15 }, {
      yPercent: 4, scale: 1, ease: 'none',
      scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  /* ---------- Interlagos: faixa horizontal fixa + palavra gigante no sentido oposto ---------- */
  mm.add('(min-width: 761px)', () => {
    const strip = $('.track__strip');
    if (!strip) return;
    const dist = () => strip.scrollWidth - innerWidth;
    const tTween = gsap.to(strip, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: '.track', start: 'top top', end: () => '+=' + dist() * 1.1, pin: '.track__pin',
        scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: self => gsap.set('.track__progress span', { scaleX: self.progress })
      }
    });
    gsap.fromTo('.track__word', { xPercent: 10 }, {
      xPercent: -45, ease: 'none',
      scrollTrigger: { trigger: '.track', start: 'top top', end: () => '+=' + dist() * 1.1, scrub: 1, invalidateOnRefresh: true }
    });
    $$('.tshot').forEach(sh => {
      gsap.fromTo(sh.querySelector('img, video'), { xPercent: 8 }, {
        xPercent: -8, ease: 'none',
        scrollTrigger: { trigger: sh, containerAnimation: tTween, start: 'left right', end: 'right left', scrub: true }
      });
      gsap.from(sh, {
        y: sh.classList.contains('tshot--mid') ? 80 : -80, rotate: sh.classList.contains('tshot--mid') ? 3 : -3, opacity: 0, ease: 'expo.out', duration: 1.2,
        scrollTrigger: { trigger: sh, containerAnimation: tTween, start: 'left 92%' }
      });
    });
  });

  /* ---------- Still automotivo: colunas em velocidades diferentes ---------- */
  mm.add('(min-width: 761px)', () => {
    $$('.stills__col').forEach(col => gsap.fromTo(col, { yPercent: -(+col.dataset.speed) / 2 }, {
      yPercent: +col.dataset.speed, ease: 'none',
      scrollTrigger: { trigger: '.stills__grid', start: 'top bottom', end: 'bottom top', scrub: true }
    }));
  });
  $$('.still').forEach(f => {
    gsap.fromTo(f, { clipPath: 'inset(18% 0 18% 0 round 20px)', opacity: .2 }, {
      clipPath: 'inset(0% 0 0% 0 round 20px)', opacity: 1, ease: 'none',
      scrollTrigger: { trigger: f, start: 'top 98%', end: 'top 55%', scrub: true }
    });
  });

  /* ---------- Bastidores: foto com parallax + lista entra ---------- */
  gsap.fromTo('.kit__photo img', { yPercent: -10 }, { yPercent: 2, ease: 'none', scrollTrigger: { trigger: '.kit', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.kit__photo', { clipPath: 'inset(0 0 100% 0 round 28px)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: '.kit', start: 'top 80%' } });
  gsap.from('.kit__list li', { x: 40, opacity: 0, duration: 1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: '.kit__list', start: 'top 85%' } });
  gsap.from('.manifesto__portrait', { clipPath: 'inset(100% 0 0 0 round 22px)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: '.manifesto', start: 'top 75%' } });

  /* ---------- Serviços entram em sequência ---------- */
  gsap.from('.svc', { y: 50, opacity: 0, duration: 1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: '.svc-list', start: 'top 80%' } });

  /* ---------- Contadores ---------- */
  $$('.js-num').forEach(el => {
    const o = { v: 0 }, to = +el.dataset.to, suf = el.dataset.suffix || '';
    gsap.to(o, {
      v: to, duration: 2.2, ease: 'power3.out',
      onUpdate: () => el.textContent = Math.round(o.v) + suf,
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
  });
  gsap.from('.stat', { y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: '.stats', start: 'top 85%' } });

  /* ---------- Processo: linha preenche e passos acendem ---------- */
  const steps = $$('.step');
  gsap.to('.steps__line span', {
    scaleX: 1, ease: 'none',
    scrollTrigger: {
      trigger: '.steps', start: 'top 75%', end: 'bottom 55%', scrub: true,
      onUpdate: self => steps.forEach((s, i) => s.classList.toggle('is-active', self.progress >= i / steps.length + .02))
    }
  });
  ScrollTrigger.create({ trigger: '.steps', start: 'top 75%', onEnter: () => steps[0].classList.add('is-active') });

  /* ---------- CTA: vídeo dá zoom-out + título sobe ---------- */
  gsap.to('.cta__bg', { scale: 1, ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  gsap.from('.cta', { clipPath: 'inset(10% 6% 10% 6% round 60px)', ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'top 30%', scrub: true } });
  gsap.from(ctaSplits.flatMap(s => s.lines), { yPercent: 110, duration: 1.3, ease: 'expo.out', stagger: .12, scrollTrigger: { trigger: '.cta', start: 'top 55%' } });
  gsap.from('.cta__btn', { scale: 0, rotate: -90, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.cta', start: 'top 45%' } });

  /* ---------- Rodapé: marca gigante sobe ---------- */
  gsap.from('.footer__giant', { yPercent: 40, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  // as seções fixas foram criadas fora da ordem da página: reordena para os cálculos de posição
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
  addEventListener('load', () => { ScrollTrigger.sort(); ScrollTrigger.refresh(); });
})();
