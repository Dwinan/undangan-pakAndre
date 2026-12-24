/**
 * Scroll Choreography Module
 * - Ultra-thin top scroll progress indicator (scaleX)
 * - Container-aware scroll tracking for CSS Scroll Snap (<main id="main-content">)
 * - Multi-layer GPU parallax (translate3d)
 * - Scroll-scrubbed editorial photo slow-zoom (scale 1.08 -> 1.0) & clip-path unmask
 * - Choreographed staggered reveals with fast-scroll anti-stuck guarantee
 * - Progressive SVG line drawing for the Love Story timeline
 * - Scroll velocity coupling to atmospheric wind particles
 */
(function (global) {
  'use strict';

  function initScrollChoreography(options) {
    const atmosphere = options && options.atmosphere ? options.atmosphere : null;
    const scrollEl = options && options.scrollContainer ? options.scrollContainer : null;
    const reducedMotionQuery = global.matchMedia('(prefers-reduced-motion: reduce)');
    let isReducedMotion = reducedMotionQuery.matches;

    const progressBar = document.getElementById('scroll-progress-bar');
    const parallaxEls = Array.from(document.querySelectorAll('[data-parallax-cloud], [data-parallax-speed]'));
    const zoomImgs = Array.from(document.querySelectorAll('.scroll-scrub-zoom'));
    const revealEls = Array.from(document.querySelectorAll('.reveal-item'));
    const timelineList = document.getElementById('timeline-list');
    const timelinePath = document.getElementById('timeline-progress-line');

    // Apply staggered transition delays cleanly
    revealEls.forEach((el) => {
      const delay = el.getAttribute('data-stagger');
      if (delay) {
        el.style.transitionDelay = `${delay}ms`;
      }
    });

    // Progressive SVG line length setup
    let timelinePathLength = 0;
    if (timelinePath) {
      timelinePathLength = 1000;
      timelinePath.style.strokeDasharray = String(timelinePathLength);
      timelinePath.style.strokeDashoffset = isReducedMotion ? '0' : String(timelinePathLength);
    }

    function getScrollTop() {
      return scrollEl ? scrollEl.scrollTop : (global.scrollY || 0);
    }

    function getMaxScroll() {
      if (scrollEl) {
        return Math.max(1, scrollEl.scrollHeight - scrollEl.clientHeight);
      }
      const vh = global.innerHeight || 800;
      return Math.max(1, document.documentElement.scrollHeight - vh);
    }

    function getViewportBounds() {
      if (scrollEl) {
        const rect = scrollEl.getBoundingClientRect();
        return { top: rect.top, bottom: rect.bottom, height: Math.max(1, rect.height) };
      }
      const vh = global.innerHeight || 800;
      return { top: 0, bottom: vh, height: vh };
    }

    // Damped scroll interpolation for silky scrubbing without hijacking native touch scroll
    let targetScrollY = getScrollTop();
    let smoothScrollY = targetScrollY;
    let lastRawScrollY = targetScrollY;
    let lastVelTs = performance.now();
    let rafActive = false;

    function clamp01(v) {
      return v < 0 ? 0 : v > 1 ? 1 : v;
    }

    function forceRevealVisibleInViewport() {
      const vp = getViewportBounds();
      const triggerBottom = vp.bottom - Math.min(24, vp.height * 0.04);
      for (let i = 0; i < revealEls.length; i++) {
        const el = revealEls[i];
        if (el.classList.contains('is-visible')) continue;
        const rect = el.getBoundingClientRect();
        // Anti-stuck guarantee: any element entering or already scrolled above viewport reveals
        if (rect.top <= triggerBottom) {
          el.classList.add('is-visible');
        }
      }
    }

    function updateScrubbedFrame() {
      const vp = getViewportBounds();
      const maxScroll = getMaxScroll();

      // 1. Top Scroll Progress Indicator
      if (progressBar) {
        const ratio = clamp01(smoothScrollY / maxScroll);
        progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      if (isReducedMotion) {
        if (timelinePath) timelinePath.style.strokeDashoffset = '0';
        return;
      }

      // 2. Multi-Layer Parallax
      for (let i = 0; i < parallaxEls.length; i++) {
        const el = parallaxEls[i];
        const speed = parseFloat(
          el.getAttribute('data-parallax-speed') || el.getAttribute('data-parallax-cloud') || '0.06'
        );
        const offsetY = Math.round(smoothScrollY * speed * 10) / 10;
        el.style.transform = `translate3d(0, ${offsetY}px, 0)`;
      }

      // 3. Scroll-Scrubbed Editorial Photo Zoom (scale 1.08 -> 1.0)
      for (let i = 0; i < zoomImgs.length; i++) {
        const img = zoomImgs[i];
        const rect = img.getBoundingClientRect();
        if (rect.bottom < vp.top - 120 || rect.top > vp.bottom + 120) continue;
        const progress = clamp01((vp.bottom - rect.top) / (vp.height * 0.85 + rect.height));
        const scale = 1.08 - progress * 0.08;
        img.style.transform = `scale(${scale.toFixed(4)}) translate3d(0, 0, 0)`;
      }

      // 4. Progressive Love Story Line Drawing (draws to 100% when #kisah snaps into view)
      if (timelineList && timelinePath && timelinePathLength > 0) {
        const rect = timelineList.getBoundingClientRect();
        const visibleRatio = clamp01((vp.bottom - rect.top) / Math.max(1, rect.height * 0.9));
        const dashOffset = timelinePathLength * (1 - visibleRatio);
        timelinePath.style.strokeDashoffset = dashOffset.toFixed(1);
      }
    }

    function loop() {
      const diff = targetScrollY - smoothScrollY;
      smoothScrollY += diff * 0.16;
      updateScrubbedFrame();

      if (Math.abs(diff) > 0.35) {
        requestAnimationFrame(loop);
      } else {
        smoothScrollY = targetScrollY;
        updateScrubbedFrame();
        rafActive = false;
      }
    }

    function scheduleScrub() {
      if (!rafActive) {
        rafActive = true;
        requestAnimationFrame(loop);
      }
    }

    const scrollTarget = scrollEl || global;
    scrollTarget.addEventListener(
      'scroll',
      () => {
        const now = performance.now();
        const rawY = getScrollTop();
        const dt = Math.max(8, now - lastVelTs);
        const vel = (rawY - lastRawScrollY) / dt; // px per ms
        lastRawScrollY = rawY;
        lastVelTs = now;
        targetScrollY = rawY;

        if (atmosphere && typeof atmosphere.setScrollVelocity === 'function') {
          atmosphere.setScrollVelocity(vel);
        }

        forceRevealVisibleInViewport();
        scheduleScrub();
      },
      { passive: true }
    );

    // Primary IntersectionObserver for choreographed staggered reveals
    if ('IntersectionObserver' in global && !isReducedMotion) {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { root: scrollEl || null, threshold: 0.05, rootMargin: '0px 0px -8px 0px' }
      );
      revealEls.forEach((el) => revealObserver.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    }

    if (reducedMotionQuery.addEventListener) {
      reducedMotionQuery.addEventListener('change', (e) => {
        isReducedMotion = e.matches;
        if (isReducedMotion) {
          revealEls.forEach((el) => el.classList.add('is-visible'));
          zoomImgs.forEach((img) => {
            img.style.transform = 'scale(1)';
          });
          if (timelinePath) timelinePath.style.strokeDashoffset = '0';
        }
        updateScrubbedFrame();
      });
    }

    // Initial pass
    updateScrubbedFrame();

    return {
      onCoverOpened: () => {
        targetScrollY = getScrollTop();
        smoothScrollY = targetScrollY;
        forceRevealVisibleInViewport();
        updateScrubbedFrame();
        setTimeout(forceRevealVisibleInViewport, 500);
      }
    };
  }

  global.InvitationScroll = { initScrollChoreography };
})(window);
