/* Progressive enhancement: content and navigation work without JavaScript. */
(() => {
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#primary-nav');
  const mobile = matchMedia('(max-width: 1120px)');

  function setMenu(open, restoreFocus = false) {
    header.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'ปิดเมนู' : 'เปิดเมนู');
    if (restoreFocus) toggle.focus();
  }

  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
  document.addEventListener('click', event => {
    if (!header.contains(event.target)) setMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (!header.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && header.classList.contains('menu-open')) setMenu(false, true);
  });
  mobile.addEventListener('change', () => setMenu(false));
  const updateHeader = () => header.classList.toggle('scrolled', scrollY > 30);
  updateHeader();
  addEventListener('scroll', updateHeader, { passive: true });

  // A direct link to any service standard also opens the relevant accordion.
  function revealHash() {
    let hash;
    try { hash = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    const target = document.getElementById(hash);
    if (target?.matches('.standards details')) target.open = true;
  }
  revealHash();
  addEventListener('hashchange', revealHash);

  // The same real facility photos are available in a keyboard-accessible viewer.
  const dialog = document.querySelector('#photo-dialog');
  if (dialog && typeof dialog.showModal === 'function') {
    const image = dialog.querySelector('figure img');
    const caption = dialog.querySelector('figcaption');
    document.querySelectorAll('[data-photo]').forEach(button => {
      button.setAttribute('aria-haspopup', 'dialog');
      button.addEventListener('click', () => {
        image.src = button.dataset.photo;
        image.alt = button.dataset.caption;
        caption.textContent = button.dataset.caption;
        dialog.showModal();
        document.body.classList.add('dialog-open');
      });
    });
    dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => document.body.classList.remove('dialog-open'));
  }

  // Charts have pre-rendered values and an accessible table; this adds selection.
  const readout = document.querySelector('#chart-readout');
  const months = [...document.querySelectorAll('.chart-month')];
  function selectMonth(group) {
    months.forEach(item => item.classList.toggle('active', item === group));
    if (readout) readout.textContent = group.dataset.chartLabel;
  }
  months.forEach(group => {
    group.addEventListener('mouseenter', () => selectMonth(group));
    group.addEventListener('focus', () => selectMonth(group));
    group.addEventListener('click', () => selectMonth(group));
    group.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectMonth(group); }
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        const offset = event.key === 'ArrowRight' ? 1 : -1;
        months[(months.indexOf(group) + offset + months.length) % months.length].focus();
      }
    });
  });

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const activeEffects = new Set();

  // Skeletons follow the actual load/decode lifecycle, including cached images.
  document.querySelectorAll('.photo-button, .card-photo').forEach(container => {
    const image = container.querySelector('img');
    if (!image) return;
    const skeleton = document.createElement('span');
    skeleton.className = 'media-skeleton';
    skeleton.setAttribute('aria-hidden', 'true');
    container.append(skeleton);
    container.classList.add('media-loading');
    container.setAttribute('aria-busy', 'true');
    let settled = false;
    const settle = () => {
      if (settled) return;
      settled = true;
      container.classList.remove('media-loading');
      container.removeAttribute('aria-busy');
      skeleton.remove();
    };
    const loaded = () => {
      if (typeof image.decode === 'function') image.decode().then(settle, settle);
      else settle();
    };
    image.addEventListener('load', loaded, { once: true });
    image.addEventListener('error', settle, { once: true });
    if (image.complete) { if (image.naturalWidth) loaded(); else settle(); }
  });

  // A separate dark skeleton covers only the photographic background.
  const sky = document.querySelector('.hero.photo-sky, .masthead.photo-sky');
  if (sky) {
    const backdrop = new Image();
    sky.classList.add('sky-loading');
    const settle = () => sky.classList.remove('sky-loading');
    backdrop.addEventListener('load', () => {
      if (typeof backdrop.decode === 'function') backdrop.decode().then(settle, settle);
      else settle();
    }, { once: true });
    backdrop.addEventListener('error', settle, { once: true });
    backdrop.src = 'assets/photo/bowin-evening-hero.png';
    if (backdrop.complete) settle();
  }

  // Content appears once, as it enters the viewport, with a short local stagger.
  const revealSelectors = [
    '.hero-copy > *', '.hero-facts', '.masthead .breadcrumb', '.masthead .eyebrow',
    '.masthead h1', '.masthead-intro', '.quicklinks-inner > a', '.split > *',
    '.section-heading', '.service-card', '.social-panel', '.fact-grid > div',
    '.principles-grid > article', '.community-band .wrap > *', '.service-row > *',
    '.facility-gallery > figure', '.standards-layout > div:last-child > .section-label',
    '.standards-layout > div:last-child > h2', '.standards-layout > div:last-child > p',
    '.standards details', '.standards-link', '.report-panel', '.contact-info > *',
    '.map-area', '.before-visit > *', '.contact-banner .wrap > *', '.footer-grid > *',
  ];
  const revealTargets = [...document.querySelectorAll(revealSelectors.join(','))];
  const revealAnimations = new Map();
  const staggerGroups = new Map();
  let revealObserver;
  function showContent(element, immediate = false) {
    if (!element.classList.contains('reveal-pending')) return;
    revealObserver?.unobserve(element);
    element.classList.remove('reveal-pending');
    if (immediate || reducedMotion.matches || typeof element.animate !== 'function') return;
    const animation = element.animate(
      [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: 650, delay: Number(element.dataset.revealDelay || 0), easing: 'cubic-bezier(.2,.65,.3,1)', fill: 'backwards' },
    );
    revealAnimations.set(element, animation);
    animation.finished.then(() => revealAnimations.delete(element), () => revealAnimations.delete(element));
  }
  if (!reducedMotion.matches && 'IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) showContent(entry.target); });
    }, { threshold: 0.08, rootMargin: '0px 0px -18px 0px' });
    revealTargets.forEach(element => {
      const group = element.closest('section, nav, footer') || element.parentElement;
      const index = staggerGroups.get(group) || 0;
      staggerGroups.set(group, index + 1);
      element.dataset.revealDelay = String(Math.min(index * 80, 320));
      element.classList.add('reveal-pending');
      revealObserver.observe(element);
    });
  }
  // Keyboard navigation must never leave a focused control visually hidden.
  document.addEventListener('focusin', event => {
    for (let element = event.target; element instanceof Element; element = element.parentElement) {
      showContent(element, true);
      revealAnimations.get(element)?.cancel();
    }
  });

  function runEffect(duration, render, finish, delay = 0) {
    let frame, started;
    const effect = {
      finish() {
        cancelAnimationFrame(frame);
        render(1);
        finish?.();
        activeEffects.delete(effect);
      },
    };
    activeEffects.add(effect);
    function tick(now) {
      if (started === undefined) started = now;
      const progress = Math.max(0, Math.min(1, (now - started - delay) / duration));
      render(1 - Math.pow(1 - progress, 3));
      if (progress < 1) frame = requestAnimationFrame(tick);
      else { finish?.(); activeEffects.delete(effect); }
    }
    frame = requestAnimationFrame(tick);
    return effect;
  }

  const chart = document.querySelector('.stats-chart');
  let chartObserver, chartStarted = false, chartEffect;
  if (chart && !reducedMotion.matches && 'IntersectionObserver' in window) {
    const bars = [...chart.querySelectorAll('.chart-month rect')].map((bar, index) => {
      const label = bar.nextElementSibling;
      const finalY = Number(bar.getAttribute('y'));
      const finalHeight = Number(bar.getAttribute('height'));
      const finalValue = Number(label.textContent);
      const labelY = label.getAttribute('y');
      // Final values stay in accessible labels and in the unmodified data table.
      label.setAttribute('aria-hidden', 'true');
      return { bar, label, finalY, finalHeight, finalValue, labelY, delay: Math.floor(index / 2) * 100 + (index % 2) * 45 };
    });
    const restoreChart = () => {
      bars.forEach(({ bar, label, finalY, finalHeight, finalValue, labelY }) => {
        bar.setAttribute('y', String(finalY));
        bar.setAttribute('height', String(finalHeight));
        label.textContent = String(finalValue);
        label.setAttribute('y', labelY);
      });
      chart.classList.remove('chart-animating', 'chart-awaiting');
      chart.dataset.animated = 'true';
    };
    bars.forEach(({ bar, label, finalY, finalHeight }) => {
      bar.setAttribute('y', String(finalY + finalHeight));
      bar.setAttribute('height', '0');
      label.setAttribute('y', String(finalY + finalHeight - 10));
      label.textContent = '0';
    });
    chart.classList.add('chart-awaiting');
    chartObserver = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting) || chartStarted) return;
      chartStarted = true;
      chartObserver.disconnect();
      chart.classList.remove('chart-awaiting');
      chart.classList.add('chart-animating');
      const duration = 1250;
      // One RAF loop animates all bars and their labels together, in month order.
      let frame, start;
      chartEffect = {
        finish() { cancelAnimationFrame(frame); restoreChart(); activeEffects.delete(chartEffect); },
      };
      activeEffects.add(chartEffect);
      function draw(now) {
        if (start === undefined) start = now;
        const elapsed = now - start;
        bars.forEach(({ bar, label, finalY, finalHeight, finalValue, delay }) => {
          const progress = Math.max(0, Math.min(1, (elapsed - delay) / duration));
          const eased = 1 - Math.pow(1 - progress, 3);
          const height = finalHeight * eased;
          const y = finalY + finalHeight - height;
          bar.setAttribute('height', String(height));
          bar.setAttribute('y', String(y));
          label.textContent = String(Math.round(finalValue * eased));
          label.setAttribute('y', String(y - 10));
        });
        if (elapsed < duration + 545) frame = requestAnimationFrame(draw);
        else chartEffect.finish();
      }
      frame = requestAnimationFrame(draw);
    }, { threshold: 0.18 });
    chartObserver.observe(chart);
    // Selecting or focusing the chart gives its exact final values immediately.
    const completeChart = () => {
      chartObserver.disconnect();
      chartStarted = true;
      if (chartEffect) chartEffect.finish();
      else restoreChart();
    };
    chart.addEventListener('focusin', completeChart);
    chart.addEventListener('pointerdown', completeChart);
    reducedMotion.addEventListener('change', event => { if (event.matches) completeChart(); });
    addEventListener('beforeprint', completeChart);
  }

  // Tables count up independently when they become visible. The chart's source
  // table remains untouched so its exact values are always available to readers.
  const countTargets = [...document.querySelectorAll('.clinic-table td')]
    .filter(cell => /^\d+$/.test(cell.textContent.trim()));
  let counterObserver;
  if (!reducedMotion.matches && 'IntersectionObserver' in window) {
    counterObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const table = entry.target;
        counterObserver.unobserve(table);
        [...table.querySelectorAll('td[data-count-value]')].forEach((cell, index) => {
          const value = Number(cell.dataset.countValue);
          runEffect(1000, progress => { cell.textContent = String(Math.round(value * progress)); }, null, Math.min(index * 18, 250));
        });
      });
    }, { threshold: 0.15 });
    countTargets.forEach(cell => {
      cell.dataset.countValue = cell.textContent.trim();
      cell.setAttribute('aria-label', cell.textContent.trim());
      cell.textContent = '0';
    });
    document.querySelectorAll('.clinic-table').forEach(table => counterObserver.observe(table));
  }

  function completeMotion() {
    revealObserver?.disconnect();
    counterObserver?.disconnect();
    revealTargets.forEach(element => showContent(element, true));
    revealAnimations.forEach(animation => animation.cancel());
    activeEffects.forEach(effect => effect.finish());
    countTargets.forEach(cell => {
      if (cell.dataset.countValue) cell.textContent = cell.dataset.countValue;
    });
  }
  reducedMotion.addEventListener('change', event => { if (event.matches) completeMotion(); });
  addEventListener('beforeprint', completeMotion);
  addEventListener('pageshow', event => { if (event.persisted) completeMotion(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) activeEffects.forEach(effect => effect.finish());
  });
})();
