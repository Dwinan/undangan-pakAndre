(function () {
  'use strict';

  const CONFIG = window.INVITATION_CONFIG;

  const STORAGE_KEY = 'undangan_dwi_andre_wishes_v1';
  let toastTimer = null;
  let currentLightboxIdx = 0;
  let lastFocusedBeforeModal = null;
  let currentWishFilter = 'Semua';

  // ---------- Helper: Toast ----------
  const toastEl = document.getElementById('toast');
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.setAttribute('data-visible', 'true');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.setAttribute('data-visible', 'false');
    }, 2800);
  }

  // ---------- 1. Bind Config Text & Guest Query Param ----------
  function bindConfig() {
    const map = {
      monogram: CONFIG.monogram,
      'couple-short': CONFIG.coupleShort,
      'event-date-summary': CONFIG.eventDateSummary,
      'event-date-full': CONFIG.eventDateFull,
      'bride-fullname': CONFIG.bride.fullname,
      'bride-parents': CONFIG.bride.parents,
      'bride-ig': CONFIG.bride.igHandle,
      'groom-fullname': CONFIG.groom.fullname,
      'groom-parents': CONFIG.groom.parents,
      'groom-ig': CONFIG.groom.igHandle,
      'akad-datetime': CONFIG.events.akad.datetimeText,
      'akad-venue': CONFIG.events.akad.venue,
      'akad-address': CONFIG.events.akad.address,
      'resepsi-datetime': CONFIG.events.resepsi.datetimeText,
      'resepsi-venue': CONFIG.events.resepsi.venue,
      'resepsi-address': CONFIG.events.resepsi.address
    };

    Object.entries(map).forEach(([key, val]) => {
      document.querySelectorAll(`[data-bind="${key}"]`).forEach((el) => {
        el.textContent = val;
      });
    });

    const brideIgLink = document.getElementById('bride-ig-link');
    const hasBrideIg = Boolean(CONFIG.bride.igHandle);
    brideIgLink.classList.toggle('hidden', !hasBrideIg);
    brideIgLink.classList.toggle('inline-flex', hasBrideIg);
    if (hasBrideIg && CONFIG.bride.igUrl) brideIgLink.href = CONFIG.bride.igUrl;

    const groomIgLink = document.getElementById('groom-ig-link');
    const hasGroomIg = Boolean(CONFIG.groom.igHandle);
    groomIgLink.classList.toggle('hidden', !hasGroomIg);
    groomIgLink.classList.toggle('inline-flex', hasGroomIg);
    if (hasGroomIg && CONFIG.groom.igUrl) groomIgLink.href = CONFIG.groom.igUrl;
    document.getElementById('akad-maps-link').href = CONFIG.events.akad.mapsUrl;
    document.getElementById('resepsi-maps-link').href = CONFIG.events.resepsi.mapsUrl;

    document.getElementById('akad-gcal-link').href = buildGoogleCalUrl(CONFIG.events.akad);
    document.getElementById('resepsi-gcal-link').href = buildGoogleCalUrl(CONFIG.events.resepsi);

    const params = new URLSearchParams(window.location.search);
    const rawGuest = params.get('to');
    const guestName = rawGuest && rawGuest.trim() ? rawGuest.trim().slice(0, 80) : 'Tamu Undangan';
    document.getElementById('guest-name').textContent = guestName;

    const rsvpNameInput = document.getElementById('rsvp-name');
    if (guestName !== 'Tamu Undangan' && !rsvpNameInput.value) {
      rsvpNameInput.value = guestName;
    }
  }

  // ---------- 2. Background Audio, Atmosphere & Container-Aware Scroll Choreography ----------
  const mainContentEl = document.getElementById('main-content');
  const audioController = window.InvitationAudio.createAudioController({
    audioId: 'bg-audio',
    buttonId: 'audio-toggle-btn',
    discId: 'audio-disc-icon',
    pausedMarkId: 'audio-paused-icon',
    musicUrl: CONFIG.musicUrl
  });

  const atmosphere = window.InvitationAtmosphere.initAtmosphericFX();
  const scrollChoreo = window.InvitationScroll.initScrollChoreography({
    atmosphere,
    scrollContainer: mainContentEl
  });

  // ---------- 3. Cover Gate Unlock ----------
  const coverGate = document.getElementById('cover-gate');
  const openBtn = document.getElementById('open-invitation-btn');
  const postCoverEls = document.querySelectorAll('.post-cover-ui');

  openBtn.addEventListener('click', () => {
    coverGate.classList.add('is-opened');
    coverGate.setAttribute('aria-hidden', 'true');
    coverGate.setAttribute('inert', '');
    document.body.classList.remove('cover-locked');

    mainContentEl.removeAttribute('inert');
    mainContentEl.scrollTop = 0;
    const heroEl = document.getElementById('hero-main');
    heroEl.classList.add('slide-in-view');
    syncFloatingSurface(heroEl);
    postCoverEls.forEach((el) => {
      el.removeAttribute('inert');
      el.setAttribute('data-visible', 'true');
    });
    audioController.startWithFadeIn();
    atmosphere.triggerGrandEntrance();
    scrollChoreo.onCoverOpened();

    setTimeout(() => {
      document.getElementById('hero-main').focus({ preventScroll: true });
    }, 500);
  });

  // Active section tracking for floating bottom navigation (mapped across 10 snap slides)
  const navLinks = document.querySelectorAll('.nav-pill');
  const floatingNav = document.getElementById('floating-nav');
  const audioToggleBtn = document.getElementById('audio-toggle-btn');
  const slideToNavMap = {
    mempelai: 'mempelai',
    'mempelai-pria': 'mempelai',
    'mempelai-puisi': 'mempelai',
    acara: 'acara',
    'acara-resepsi': 'acara',
    galeri: 'galeri',
    rsvp: 'rsvp',
    'buku-tamu': 'rsvp',
    hadiah: 'hadiah'
  };
  const allSlides = Array.from(mainContentEl.querySelectorAll('.snap-slide'));

  function syncFloatingSurface(slideEl) {
    const surface = slideEl && slideEl.classList.contains('section-navy') ? 'dark' : 'light';
    if (floatingNav) floatingNav.setAttribute('data-surface', surface);
    if (audioToggleBtn) audioToggleBtn.setAttribute('data-surface', surface);
  }

  function setActiveNav(activeId) {
    navLinks.forEach((link) => {
      const isActive = link.getAttribute('data-nav-target') === activeId;
      link.setAttribute('aria-current', isActive ? 'true' : 'false');
    });
  }

  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href').replace('#', '');
      const target = document.getElementById(targetId);
      if (!target) return;
      e.preventDefault();
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    });
  });

  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const mapped = slideToNavMap[entry.target.id] || '';
            setActiveNav(mapped);
            syncFloatingSurface(entry.target);
          }
        });
      },
      { root: mainContentEl, threshold: 0.55 }
    );
    allSlides.forEach((sec) => navObserver.observe(sec));

    const slideViewObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle('slide-in-view', entry.isIntersecting);
        });
      },
      { root: mainContentEl, threshold: 0.2 }
    );
    allSlides.forEach((sec) => slideViewObserver.observe(sec));
  } else {
    allSlides.forEach((sec) => sec.classList.add('slide-in-view'));
  }

  // ---------- 4. Live Typographic Countdown & Calendar (.ics / Google Calendar) ----------
  const cdDays = document.getElementById('cd-days');
  const cdHours = document.getElementById('cd-hours');
  const cdMins = document.getElementById('cd-mins');
  const cdSecs = document.getElementById('cd-secs');
  const cdGrid = document.getElementById('countdown-grid');
  const cdFinished = document.getElementById('countdown-finished-msg');
  const targetTime = new Date(CONFIG.countdownTargetISO).getTime();

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function updateCountdown() {
    const diff = targetTime - Date.now();
    if (diff <= 0) {
      cdDays.textContent = '00';
      cdHours.textContent = '00';
      cdMins.textContent = '00';
      cdSecs.textContent = '00';
      cdGrid.classList.add('opacity-50');
      cdFinished.classList.remove('hidden');
      return;
    }
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    cdDays.textContent = pad2(days);
    cdHours.textContent = pad2(hours);
    cdMins.textContent = pad2(mins);
    cdSecs.textContent = pad2(secs);
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  function toUTCStamp(iso) {
    return new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  }

  function buildGoogleCalUrl(evt) {
    const dates = `${toUTCStamp(evt.startISO)}/${toUTCStamp(evt.endISO)}`;
    const url = new URL('https://calendar.google.com/calendar/render');
    url.searchParams.set('action', 'TEMPLATE');
    url.searchParams.set('text', evt.title);
    url.searchParams.set('dates', dates);
    url.searchParams.set('location', [evt.venue, evt.address].filter(Boolean).join(', '));
    url.searchParams.set('details', `Undangan pernikahan ${CONFIG.coupleShort}.`);
    return url.toString();
  }

  function downloadICS(evtKey) {
    const evt = CONFIG.events[evtKey];
    if (!evt) return;
    const icsLines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Undangan Digital//DwiAndre//ID',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      `UID:${evtKey}-${Date.now()}@dwiandre.example`,
      `DTSTAMP:${toUTCStamp(new Date().toISOString())}`,
      `DTSTART:${toUTCStamp(evt.startISO)}`,
      `DTEND:${toUTCStamp(evt.endISO)}`,
      `SUMMARY:${evt.title}`,
      `LOCATION:${[evt.venue, evt.address].filter(Boolean).join(', ')}`,
      `DESCRIPTION:Undangan pernikahan ${CONFIG.coupleShort}.`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsLines], { type: 'text/calendar;charset=utf-8' });
    const href = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = href;
    a.download = `${evtKey}-dwi-andre.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 1500);
    showToast(`Kalender ${evtKey === 'akad' ? 'Akad Nikah & Resepsi' : 'Unduh Mantu'} diunduh`);
  }

  document.querySelectorAll('[data-ics-event]').forEach((btn) => {
    btn.addEventListener('click', () => downloadICS(btn.getAttribute('data-ics-event')));
  });

  // ---------- 5. Gallery Lightbox Modal ----------
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const lightboxCloseBtn = document.getElementById('lightbox-close-btn');
  const lightboxPrevBtn = document.getElementById('lightbox-prev-btn');
  const lightboxNextBtn = document.getElementById('lightbox-next-btn');

  function renderLightboxSlide(index) {
    const total = CONFIG.gallery.length;
    currentLightboxIdx = (index + total) % total;
    const item = CONFIG.gallery[currentLightboxIdx];
    delete lightboxImg.dataset.fallbackApplied;
    lightboxImg.dataset.fallbackSrc = item.fallbackSrc || '';
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    lightboxCaption.textContent = item.caption;
    lightboxCounter.textContent = `${currentLightboxIdx + 1} / ${total}`;
  }

  function openLightbox(index) {
    lastFocusedBeforeModal = document.activeElement;
    renderLightboxSlide(index);
    lightboxModal.setAttribute('aria-hidden', 'false');
    lightboxCloseBtn.focus();
  }

  function closeLightbox() {
    lightboxModal.setAttribute('aria-hidden', 'true');
    if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
      lastFocusedBeforeModal.focus();
    }
  }

  document.querySelectorAll('[data-gallery-index]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openLightbox(Number(btn.getAttribute('data-gallery-index')));
    });
  });

  lightboxCloseBtn.addEventListener('click', closeLightbox);
  lightboxPrevBtn.addEventListener('click', () => renderLightboxSlide(currentLightboxIdx - 1));
  lightboxNextBtn.addEventListener('click', () => renderLightboxSlide(currentLightboxIdx + 1));

  const lightboxStage = document.getElementById('lightbox-stage');
  lightboxModal.addEventListener('click', (e) => {
    if (e.target === lightboxModal || e.target === lightboxStage) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (lightboxModal.getAttribute('aria-hidden') === 'true') return;
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowLeft') renderLightboxSlide(currentLightboxIdx - 1);
    else if (e.key === 'ArrowRight') renderLightboxSlide(currentLightboxIdx + 1);
    else if (e.key === 'Tab') {
      const focusables = [lightboxCloseBtn, lightboxPrevBtn, lightboxNextBtn];
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // ---------- 6. RSVP & Printed Guestbook (localStorage) ----------
  const rsvpForm = document.getElementById('rsvp-form');
  const rsvpName = document.getElementById('rsvp-name');
  const rsvpGuests = document.getElementById('rsvp-guests');
  const rsvpMessage = document.getElementById('rsvp-message');
  const guestCountNote = document.getElementById('guest-count-note');
  const rsvpFeedback = document.getElementById('rsvp-feedback');
  const rsvpSubmitBtn = document.getElementById('rsvp-submit-btn');
  const wishesList = document.getElementById('wishes-list');
  const wishesEmpty = document.getElementById('wishes-empty');
  const wishesScrollWrap = document.getElementById('wishes-scroll-wrap');
  const wishesScrollBox = document.getElementById('wishes-scroll-box');
  const wishesBounceInner = document.getElementById('wishes-bounce-inner');

  function updateWishesScrollHints() {
    if (!wishesScrollWrap || !wishesScrollBox) return;
    const moreBelow = wishesScrollBox.scrollHeight - wishesScrollBox.scrollTop - wishesScrollBox.clientHeight > 6;
    wishesScrollWrap.setAttribute('data-more-below', String(moreBelow));
  }

  function loadWishes() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {}
    return CONFIG.sampleWishes.slice();
  }

  function saveWishes(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (_) {}
  }

  function syncGuestSelectState() {
    const checked = rsvpForm.querySelector('input[name="attendance"]:checked');
    const isAbsent = checked && checked.value === 'Tidak Hadir';
    rsvpGuests.disabled = isAbsent;
    rsvpGuests.classList.toggle('opacity-40', isAbsent);
    guestCountNote.classList.toggle('hidden', !isAbsent);
  }

  rsvpForm.querySelectorAll('input[name="attendance"]').forEach((radio) => {
    radio.addEventListener('change', syncGuestSelectState);
  });
  syncGuestSelectState();

  function showFormFeedback(type, text) {
    rsvpFeedback.classList.remove('hidden');
    rsvpFeedback.innerHTML = '';
    const isErr = type === 'error';
    const wrap = document.createElement('div');
    wrap.className = `flex items-start gap-2.5 border px-3.5 py-2.5 ${isErr ? 'border-[#E5A9A9]/50 text-[#FAD4D4]' : 'border-gold-bright/55 text-gold-bright'}`;

    const iconSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    iconSvg.setAttribute('class', 'w-4 h-4 shrink-0 mt-0.5');
    iconSvg.setAttribute('viewBox', '0 0 24 24');
    iconSvg.setAttribute('fill', 'none');
    iconSvg.setAttribute('stroke', 'currentColor');
    iconSvg.setAttribute('stroke-width', '1.25');
    iconSvg.setAttribute('stroke-linecap', 'round');
    iconSvg.setAttribute('stroke-linejoin', 'round');
    iconSvg.setAttribute('aria-hidden', 'true');
    iconSvg.innerHTML = isErr
      ? '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line>'
      : '<polyline points="20 6 9 17 4 12"></polyline>';

    const msgSpan = document.createElement('span');
    msgSpan.textContent = text;
    wrap.appendChild(iconSvg);
    wrap.appendChild(msgSpan);
    rsvpFeedback.appendChild(wrap);
  }

  function renderWishes() {
    const allWishes = loadWishes();
    const filtered = currentWishFilter === 'Semua'
      ? allWishes
      : allWishes.filter((w) => w.attendance === currentWishFilter);

    wishesList.innerHTML = '';
    if (filtered.length === 0) {
      wishesEmpty.classList.remove('hidden');
      updateWishesScrollHints();
      return;
    }
    wishesEmpty.classList.add('hidden');

    filtered.forEach((wish) => {
      const li = document.createElement('li');
      li.className = 'py-5';

      const header = document.createElement('div');
      header.className = 'flex flex-wrap items-baseline justify-between gap-2';

      const nameEl = document.createElement('p');
      nameEl.className = 'font-serif text-xl text-cream';
      nameEl.textContent = wish.name;

      const statusEl = document.createElement('span');
      statusEl.className = 'font-sans text-[10px] uppercase tracking-[0.18em] text-gold-bright';
      const guestMeta = wish.attendance === 'Hadir' ? ` (${wish.guests} orang)` : '';
      const sampleMeta = wish.isSample ? ' · Contoh' : '';
      statusEl.textContent = `${wish.attendance}${guestMeta}${sampleMeta}`;

      header.appendChild(nameEl);
      header.appendChild(statusEl);

      const bodyEl = document.createElement('p');
      bodyEl.className = 'mt-2 font-sans text-sm text-mist-light leading-relaxed';
      bodyEl.textContent = wish.message;

      li.appendChild(header);
      li.appendChild(bodyEl);
      wishesList.appendChild(li);
    });
    requestAnimationFrame(updateWishesScrollHints);
  }

  function initWishesOverscroll() {
    if (!wishesScrollBox || !wishesBounceInner || !wishesScrollWrap) return;
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let startY = 0;
    let activePull = 0;
    let wheelOffset = 0;
    let wheelTimer = null;

    function setOffset(px, edge) {
      if (!reducedMotionQuery.matches) {
        wishesBounceInner.style.transform = `translate3d(0, ${px.toFixed(1)}px, 0)`;
      }
      wishesScrollWrap.setAttribute('data-overscroll', edge);
    }

    function springBack() {
      activePull = 0;
      wheelOffset = 0;
      wishesBounceInner.classList.add('is-springing');
      wishesBounceInner.style.transform = 'translate3d(0, 0, 0)';
      wishesScrollWrap.setAttribute('data-overscroll', 'none');
    }

    wishesScrollBox.addEventListener('scroll', updateWishesScrollHints, { passive: true });

    wishesScrollBox.addEventListener('touchstart', (e) => {
      if (!e.touches.length) return;
      startY = e.touches[0].clientY;
      activePull = 0;
      wishesBounceInner.classList.remove('is-springing');
    }, { passive: true });

    wishesScrollBox.addEventListener('touchmove', (e) => {
      if (!e.touches.length) return;
      const dy = e.touches[0].clientY - startY;
      const atTop = wishesScrollBox.scrollTop <= 1;
      const atBottom = wishesScrollBox.scrollTop + wishesScrollBox.clientHeight >= wishesScrollBox.scrollHeight - 1;
      if ((atTop && dy > 0) || (atBottom && dy < 0)) {
        e.preventDefault();
        const sign = dy > 0 ? 1 : -1;
        activePull = sign * Math.min(34, Math.pow(Math.abs(dy), 0.72) * 1.45);
        setOffset(activePull, sign > 0 ? 'top' : 'bottom');
      } else if (activePull !== 0) {
        springBack();
      }
    }, { passive: false });

    wishesScrollBox.addEventListener('touchend', () => {
      if (activePull !== 0 || wishesScrollWrap.getAttribute('data-overscroll') !== 'none') {
        springBack();
      }
    }, { passive: true });

    wishesScrollBox.addEventListener('touchcancel', springBack, { passive: true });

    wishesScrollBox.addEventListener('wheel', (e) => {
      const atTop = wishesScrollBox.scrollTop <= 1;
      const atBottom = wishesScrollBox.scrollTop + wishesScrollBox.clientHeight >= wishesScrollBox.scrollHeight - 1;
      const hittingTop = atTop && e.deltaY < 0;
      const hittingBottom = atBottom && e.deltaY > 0;
      if (!hittingTop && !hittingBottom) return;

      e.preventDefault();
      e.stopPropagation();
      wishesBounceInner.classList.remove('is-springing');
      const step = -Math.sign(e.deltaY) * Math.min(12, Math.abs(e.deltaY) * 0.28);
      wheelOffset = Math.max(-24, Math.min(24, wheelOffset + step));
      setOffset(wheelOffset, hittingTop ? 'top' : 'bottom');
      clearTimeout(wheelTimer);
      wheelTimer = setTimeout(springBack, 150);
    }, { passive: false });

    updateWishesScrollHints();
  }

  document.querySelectorAll('.wish-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentWishFilter = btn.getAttribute('data-wish-filter');
      document.querySelectorAll('.wish-filter-btn').forEach((b) => {
        const active = b === btn;
        b.setAttribute('aria-pressed', String(active));
        b.classList.toggle('border-gold-bright', active);
        b.classList.toggle('text-cream', active);
        b.classList.toggle('bg-gold/15', active);
        b.classList.toggle('border-gold/30', !active);
        b.classList.toggle('text-mist-light', !active);
      });
      renderWishes();
    });
  });

  rsvpForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameVal = rsvpName.value.trim();
    const msgVal = rsvpMessage.value.trim();
    const attendanceEl = rsvpForm.querySelector('input[name="attendance"]:checked');
    const attendanceVal = attendanceEl ? attendanceEl.value : 'Hadir';
    const guestsVal = attendanceVal === 'Hadir' ? Number(rsvpGuests.value || 1) : 0;

    if (!nameVal) {
      showFormFeedback('error', 'Mohon isi nama Anda terlebih dahulu sebelum mengirim.');
      rsvpName.focus();
      return;
    }
    if (!msgVal) {
      showFormFeedback('error', 'Mohon tuliskan sepatah dua patah doa atau ucapan untuk kedua mempelai.');
      rsvpMessage.focus();
      return;
    }

    rsvpSubmitBtn.disabled = true;
    rsvpSubmitBtn.querySelector('span').textContent = 'Menyimpan Ucapan...';

    setTimeout(() => {
      const list = loadWishes();
      list.unshift({
        id: `wish-${Date.now()}`,
        name: nameVal,
        attendance: attendanceVal,
        guests: guestsVal,
        message: msgVal,
        isSample: false
      });
      saveWishes(list);

      rsvpMessage.value = '';
      rsvpSubmitBtn.disabled = false;
      rsvpSubmitBtn.querySelector('span').textContent = 'Kirim Konfirmasi & Ucapan';
      showFormFeedback('success', 'Terima kasih. Konfirmasi dan doa Anda telah tercatat pada buku tamu.');
      currentWishFilter = 'Semua';
      document.querySelector('[data-wish-filter="Semua"]').click();
    }, 250);
  });

  // ---------- 7. Digital Gift Accordion & Clipboard Copy ----------
  const giftToggleBtn = document.getElementById('gift-toggle-btn');
  const giftToggleLabel = document.getElementById('gift-toggle-label');
  const giftChevron = document.getElementById('gift-chevron');
  const giftPanel = document.getElementById('gift-accordion-panel');
  const giftAccountsList = document.getElementById('gift-accounts-list');

  function renderGiftAccounts() {
    giftAccountsList.innerHTML = '';
    CONFIG.gifts.forEach((gift) => {
      const row = document.createElement('div');
      row.className = 'py-3 flex items-center justify-between gap-3';

      const info = document.createElement('div');
      info.className = 'min-w-0';
      const bankEl = document.createElement('p');
      bankEl.className = 'font-sans text-[10px] uppercase tracking-[0.22em] text-gold-readable font-medium';
      bankEl.textContent = gift.bank;

      const numEl = document.createElement('p');
      numEl.className = 'mt-0.5 font-serif text-xl sm:text-2xl text-ink tabular-nums tracking-wide leading-tight';
      numEl.textContent = gift.accountNumber;

      const holderEl = document.createElement('p');
      holderEl.className = 'mt-0.5 font-sans text-[11px] text-slate truncate';
      holderEl.textContent = gift.accountHolder;

      info.appendChild(bankEl);
      info.appendChild(numEl);
      info.appendChild(holderEl);

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-1.5 border border-gold/55 text-ink font-sans text-[10px] uppercase tracking-[0.16em] transition-colors duration-300 hover:bg-navy hover:text-cream hover:border-navy shrink-0';
      copyBtn.innerHTML = `
        <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect width="14" height="14" x="8" y="8" rx="1"></rect>
          <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path>
        </svg>
        <span>Salin</span>
      `;

      copyBtn.addEventListener('click', async () => {
        const cleanDigits = gift.accountNumber.replace(/\s+/g, '');
        let copied = false;
        if (navigator.clipboard && window.isSecureContext) {
          try {
            await navigator.clipboard.writeText(cleanDigits);
            copied = true;
          } catch (_) {}
        }
        if (!copied) {
          const ta = document.createElement('textarea');
          ta.value = cleanDigits;
          ta.style.position = 'fixed';
          ta.style.left = '-9999px';
          ta.style.top = '0';
          document.body.appendChild(ta);
          ta.focus();
          ta.select();
          try {
            copied = document.execCommand('copy');
          } catch (_) {}
          ta.remove();
        }

        if (copied) {
          const labelSpan = copyBtn.querySelector('span');
          labelSpan.textContent = 'Tersalin';
          showToast(`Nomor rekening ${gift.bank} tersalin`);
          setTimeout(() => {
            labelSpan.textContent = 'Salin';
          }, 2200);
        } else {
          showToast(`Silakan salin manual: ${cleanDigits}`);
        }
      });

      row.appendChild(info);
      row.appendChild(copyBtn);
      giftAccountsList.appendChild(row);
    });
  }

  giftToggleBtn.addEventListener('click', () => {
    const isOpen = giftPanel.getAttribute('data-open') === 'true';
    const nextOpen = !isOpen;
    giftPanel.setAttribute('data-open', String(nextOpen));
    giftPanel.setAttribute('aria-hidden', String(!nextOpen));
    giftToggleBtn.setAttribute('aria-expanded', String(nextOpen));
    giftToggleLabel.textContent = nextOpen ? 'Tutup Amplop Digital' : 'Buka Amplop Digital';
    giftChevron.style.transform = nextOpen ? 'rotate(180deg)' : 'rotate(0deg)';
  });

  // Init
  bindConfig();
  renderWishes();
  initWishesOverscroll();
  renderGiftAccounts();
})();
