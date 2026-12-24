/**
 * Atmospheric FX Module
 * 1. Parallax light mist/clouds scroll coupling
 * 2. HTML5 <canvas> botanical leaves, ivory petals & gold dust with 3-tier depth-of-field
 * 3. Minimalist SVG soaring doves following natural cubic Bezier flight curves
 *
 * Non-blocking (pointer-events: none), 60fps rAF, adaptive mobile particle count,
 * auto-pauses when tab is hidden, and honors prefers-reduced-motion.
 */
(function (global) {
  'use strict';

  function initAtmosphericFX() {
    const reducedMotionQuery = global.matchMedia('(prefers-reduced-motion: reduce)');
    let isReducedMotion = reducedMotionQuery.matches;

    const canvas = document.getElementById('atmospheric-canvas');
    const ctx = canvas ? canvas.getContext('2d', { alpha: true }) : null;
    const doveLayer = document.getElementById('dove-layer');

    let width = global.innerWidth;
    let height = global.innerHeight;
    let dpr = Math.min(global.devicePixelRatio || 1, 2);
    let particles = [];
    let rafId = null;
    let lastTs = 0;
    let hasEntered = false;
    let doveLoopTimer = null;
    let activeDoveAnimations = 0;
    let scrollWindVelocity = 0;

    // Preload watercolor atmospheric sprites (falling petals, leaves & flying doves)
    const petalSprite = new Image();
    petalSprite.src = 'assets/images/florals/petal-cream.webp';
    const leafSprite = new Image();
    leafSprite.src = 'assets/images/florals/leaf-sage.webp';
    const dovePreload = new Image();
    dovePreload.src = 'assets/images/florals/dove-flying.webp';

    // ---------- 1. Canvas Botanical Petals & Gold Dust ----------
    const PALETTE = {
      leafGold: 'rgba(194, 164, 107,',   // Soft Gold
      leafBlue: 'rgba(91, 124, 168,',    // Dusty Blue Leaf
      petalIvory: 'rgba(246, 243, 236,', // Melati Cream Petal
      dustBright: 'rgba(223, 198, 144,'  // Luminous Gold Dust
    };

    function createParticle(startAbove) {
      // Depth tier: 0 = far background (small, faint, soft), 1 = mid, 2 = foreground (larger, sharper)
      const tierRoll = Math.random();
      const depth = tierRoll < 0.35 ? 0.42 : tierRoll < 0.78 ? 0.72 : 1.08;
      const isDust = Math.random() < 0.48;
      const kind = isDust ? 'dust' : Math.random() < 0.55 ? 'leaf' : 'petal';

      const baseOpacity =
        depth < 0.5 ? 0.16 + Math.random() * 0.12
        : depth < 0.85 ? 0.28 + Math.random() * 0.16
        : 0.42 + Math.random() * 0.2;

      return {
        kind,
        depth,
        x: Math.random() * width,
        y: startAbove ? -20 - Math.random() * height * 0.35 : Math.random() * height,
        size: isDust ? (1.1 + Math.random() * 1.5) * depth : (4.5 + Math.random() * 4.5) * depth,
        vy: (isDust ? 11 + Math.random() * 14 : 18 + Math.random() * 20) * (0.55 + depth * 0.55),
        vxBase: (Math.random() - 0.35) * 9 * depth,
        swayAmp: (10 + Math.random() * 18) * depth,
        swayFreq: 0.55 + Math.random() * 0.85,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.7,
        tumblePhase: Math.random() * Math.PI * 2,
        tumbleSpeed: 0.7 + Math.random() * 0.9,
        opacity: baseOpacity,
        colorBase:
          kind === 'dust'
            ? PALETTE.dustBright
            : kind === 'petal'
              ? PALETTE.petalIvory
              : Math.random() < 0.5
                ? PALETTE.leafGold
                : PALETTE.leafBlue
      };
    }

    function targetParticleCount() {
      if (width < 640) return 14;
      if (width < 1024) return 20;
      return 28;
    }

    function resizeCanvas() {
      if (!canvas || !ctx) return;
      width = global.innerWidth;
      height = global.innerHeight;
      dpr = Math.min(global.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = targetParticleCount();
      if (particles.length === 0) {
        for (let i = 0; i < count; i++) particles.push(createParticle(false));
      } else if (particles.length > count) {
        particles.length = count;
      } else {
        while (particles.length < count) particles.push(createParticle(false));
      }
    }

    function drawParticle(p, tSec) {
      if (!ctx) return;
      ctx.save();
      ctx.translate(p.x, p.y);

      if (p.kind === 'dust') {
        const twinkle = 0.7 + 0.3 * Math.sin(tSec * 2.1 + p.phase);
        const alpha = p.opacity * twinkle;
        const r = p.size * (p.depth < 0.5 ? 1.8 : 1.3);
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 2);
        grad.addColorStop(0, `${p.colorBase}${alpha.toFixed(3)})`);
        grad.addColorStop(0.5, `${p.colorBase}${(alpha * 0.45).toFixed(3)})`);
        grad.addColorStop(1, `${p.colorBase}0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, r * 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return;
      }

      // Soft Depth-of-Field flutter for botanical sprites
      const tumble = 0.38 + 0.62 * Math.abs(Math.cos(p.tumblePhase));
      ctx.rotate(p.rot);
      ctx.scale(1, tumble);

      const sprite = p.kind === 'leaf' ? leafSprite : petalSprite;
      if (sprite.complete && sprite.naturalWidth > 0) {
        const drawW = p.size * 3.1;
        const drawH = drawW * (sprite.naturalHeight / sprite.naturalWidth);
        ctx.globalAlpha = Math.min(1, p.opacity * (p.depth < 0.5 ? 0.72 : 1.05));
        ctx.drawImage(sprite, -drawW / 2, -drawH / 2, drawW, drawH);
        ctx.restore();
        return;
      }

      const alpha = p.opacity;
      if (p.depth < 0.5) {
        // Distant blurred feel via softer edge stroke
        ctx.fillStyle = `${p.colorBase}${(alpha * 0.75).toFixed(3)})`;
      } else {
        ctx.fillStyle = `${p.colorBase}${alpha.toFixed(3)})`;
      }

      const s = p.size;
      ctx.beginPath();
      if (p.kind === 'leaf') {
        // Tapered botanical olive/jasmine leaf silhouette
        ctx.moveTo(-s * 1.1, 0);
        ctx.bezierCurveTo(-s * 0.4, -s * 0.62, s * 0.45, -s * 0.55, s * 1.1, 0);
        ctx.bezierCurveTo(s * 0.45, s * 0.55, -s * 0.4, s * 0.62, -s * 1.1, 0);
      } else {
        // Curved delicate flower petal
        ctx.moveTo(0, -s);
        ctx.bezierCurveTo(s * 0.9, -s * 0.65, s * 0.85, s * 0.65, 0, s);
        ctx.bezierCurveTo(-s * 0.75, s * 0.55, -s * 0.75, -s * 0.55, 0, -s);
      }
      ctx.fill();

      // Subtle central leaf rib for foreground clarity
      if (p.depth > 0.85 && p.kind === 'leaf') {
        ctx.strokeStyle = `rgba(246, 243, 236, ${(alpha * 0.45).toFixed(3)})`;
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(-s * 0.8, 0);
        ctx.lineTo(s * 0.8, 0);
        ctx.stroke();
      }

      ctx.restore();
    }

    function tickCanvas(ts) {
      if (isReducedMotion || document.hidden || !ctx) {
        rafId = null;
        return;
      }
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      const tSec = ts / 1000;

      // Global gentle breeze oscillation + smoothed scroll-velocity wind gust
      scrollWindVelocity *= 0.92;
      if (Math.abs(scrollWindVelocity) < 0.05) scrollWindVelocity = 0;
      const windGust = Math.sin(tSec * 0.38) * 10 + Math.cos(tSec * 0.17) * 5 + scrollWindVelocity * 28;
      const verticalLift = Math.abs(scrollWindVelocity) * 16;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y += (p.vy + verticalLift * p.depth) * dt;
        p.x += (p.vxBase + windGust * (0.4 + p.depth * 0.5) + Math.sin(tSec * p.swayFreq + p.phase) * p.swayAmp * 0.45) * dt;
        p.rot += (p.rotSpeed + scrollWindVelocity * 0.65 * p.depth) * dt;
        p.tumblePhase += p.tumbleSpeed * dt;

        if (p.y > height + 30 || p.x < -50 || p.x > width + 50) {
          particles[i] = createParticle(true);
        }
        drawParticle(p, tSec);
      }

      rafId = requestAnimationFrame(tickCanvas);
    }

    function startCanvas() {
      if (isReducedMotion || !canvas || !ctx || rafId !== null) return;
      lastTs = 0;
      rafId = requestAnimationFrame(tickCanvas);
    }

    function stopCanvas() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (ctx && isReducedMotion) {
        ctx.clearRect(0, 0, width, height);
      }
    }

    // ---------- 3. Graceful Soaring Doves (Cubic Bezier Paths) ----------
    function createDoveElement(scale, opacity) {
      const wrapper = document.createElement('div');
      wrapper.className = 'dove-flight-unit';
      wrapper.style.opacity = '0';
      wrapper.innerHTML = `<img src="assets/images/florals/dove-flying.webp" alt="" aria-hidden="true" draggable="false" class="dove-sprite pointer-events-none select-none" style="width: ${Math.round(78 * scale)}px; height: auto;" />`;
      wrapper.dataset.maxOpacity = String(opacity);
      return wrapper;
    }

    function evalBezier(t, p0, p1, p2, p3) {
      const mt = 1 - t;
      const mt2 = mt * mt;
      const t2 = t * t;
      const x = mt2 * mt * p0.x + 3 * mt2 * t * p1.x + 3 * mt * t2 * p2.x + t2 * t * p3.x;
      const y = mt2 * mt * p0.y + 3 * mt2 * t * p1.y + 3 * mt * t2 * p2.y + t2 * t * p3.y;
      // Derivative for tangent heading
      const dx = 3 * mt2 * (p1.x - p0.x) + 6 * mt * t * (p2.x - p1.x) + 3 * t2 * (p3.x - p2.x);
      const dy = 3 * mt2 * (p1.y - p0.y) + 6 * mt * t * (p2.y - p1.y) + 3 * t2 * (p3.y - p2.y);
      const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
      return { x, y, angleDeg };
    }

    function launchSingleDove(flightSpec, delayMs) {
      if (!doveLayer || isReducedMotion || document.hidden) return;
      const doveEl = createDoveElement(flightSpec.scale, flightSpec.opacity);
      doveLayer.appendChild(doveEl);
      activeDoveAnimations++;

      const startAt = performance.now() + delayMs;
      const duration = flightSpec.duration;

      function step(now) {
        if (isReducedMotion || document.hidden) {
          doveEl.remove();
          activeDoveAnimations = Math.max(0, activeDoveAnimations - 1);
          return;
        }
        if (now < startAt) {
          requestAnimationFrame(step);
          return;
        }
        const rawT = Math.min(1, (now - startAt) / duration);
        // Steady, serene gliding pace blended gently with soft ease-in-out
        const easeInOut = rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) / 2;
        const t = rawT * 0.7 + easeInOut * 0.3;
        const pos = evalBezier(t, flightSpec.p0, flightSpec.p1, flightSpec.p2, flightSpec.p3);
        const floatY = Math.sin(rawT * Math.PI * 3.5 + (flightSpec.phase || 0)) * 12;

        // Smooth fade in & fade out near edges
        const edgeFade =
          rawT < 0.18 ? rawT / 0.18 : rawT > 0.8 ? (1 - rawT) / 0.2 : 1;
        const maxOp = parseFloat(doveEl.dataset.maxOpacity || '0.7');
        doveEl.style.opacity = String((maxOp * edgeFade).toFixed(3));
        doveEl.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${(pos.y + floatY).toFixed(1)}px, 0) rotate(${(pos.angleDeg * 0.22).toFixed(2)}deg)`;

        if (rawT < 1) {
          requestAnimationFrame(step);
        } else {
          doveEl.remove();
          activeDoveAnimations = Math.max(0, activeDoveAnimations - 1);
        }
      }
      requestAnimationFrame(step);
    }

    function triggerSoaringDoves(isGrandEntrance) {
      if (!doveLayer || isReducedMotion || document.hidden || activeDoveAnimations > 0) return;

      const w = global.innerWidth;
      const h = global.innerHeight;
      const isDesktop = w >= 1024;
      // On desktop split-screen, sweep smoothly from left photo field across right folio
      const startX = isDesktop ? w * 0.12 : -90;
      const endX = w + 100;
      const baseY = isGrandEntrance ? h * 0.52 : h * (0.28 + Math.random() * 0.32);

      const allFlights = [
        {
          scale: isDesktop ? 1.05 : 0.85,
          opacity: 0.88,
          duration: isGrandEntrance ? 16500 : 18500,
          delay: 0,
          phase: 0,
          p0: { x: startX, y: baseY },
          p1: { x: w * 0.34, y: baseY - h * 0.08 },
          p2: { x: w * 0.68, y: baseY - h * 0.16 },
          p3: { x: endX, y: Math.max(40, baseY - h * 0.22) }
        },
        {
          scale: isDesktop ? 0.86 : 0.72,
          opacity: 0.74,
          duration: isGrandEntrance ? 19000 : 20500,
          delay: 2600,
          phase: 1.7,
          p0: { x: startX - 40, y: baseY + 46 },
          p1: { x: w * 0.32, y: baseY - h * 0.04 },
          p2: { x: w * 0.66, y: baseY - h * 0.12 },
          p3: { x: endX, y: Math.max(65, baseY - h * 0.18) }
        },
        {
          scale: 0.7,
          opacity: 0.58,
          duration: isGrandEntrance ? 21000 : 22000,
          delay: 5400,
          phase: 3.2,
          p0: { x: startX - 70, y: baseY + 84 },
          p1: { x: w * 0.3, y: baseY - h * 0.02 },
          p2: { x: w * 0.64, y: baseY - h * 0.09 },
          p3: { x: endX, y: Math.max(95, baseY - h * 0.14) }
        }
      ];

      const flights = isDesktop ? allFlights : allFlights.slice(0, 2);
      flights.forEach((spec) => {
        launchSingleDove(spec, spec.delay);
      });
    }

    function scheduleDoveCycle() {
      clearTimeout(doveLoopTimer);
      if (isReducedMotion || !hasEntered) return;
      const nextDelay = 24000 + Math.random() * 8000;
      doveLoopTimer = setTimeout(() => {
        if (!document.hidden && !isReducedMotion) {
          triggerSoaringDoves(false);
        }
        scheduleDoveCycle();
      }, nextDelay);
    }

    // Lifecycle & Events
    resizeCanvas();
    if (!isReducedMotion) startCanvas();

    let resizeTimer = null;
    global.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resizeCanvas, 160);
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopCanvas();
      } else if (!isReducedMotion) {
        startCanvas();
      }
    });

    if (reducedMotionQuery.addEventListener) {
      reducedMotionQuery.addEventListener('change', (e) => {
        isReducedMotion = e.matches;
        if (isReducedMotion) {
          stopCanvas();
          clearTimeout(doveLoopTimer);
          if (doveLayer) doveLayer.innerHTML = '';
        } else {
          startCanvas();
          if (hasEntered) scheduleDoveCycle();
        }
      });
    }

    return {
      triggerGrandEntrance: () => {
        hasEntered = true;
        if (isReducedMotion) return;
        setTimeout(() => {
          triggerSoaringDoves(true);
          scheduleDoveCycle();
        }, 550);
      },
      setScrollVelocity: (vel) => {
        if (isReducedMotion) return;
        // Clamp velocity burst to keep motion graceful and organic
        const clamped = Math.max(-2.5, Math.min(2.5, vel));
        scrollWindVelocity = scrollWindVelocity * 0.6 + clamped * 0.4;
      }
    };
  }

  global.InvitationAtmosphere = { initAtmosphericFX };
})(window);
