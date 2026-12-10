/**
 * Audio Player Module
 * Handles local MP3 playback (<audio loop preload="auto">), smooth 2s cubic fade-in
 * on Cover Gate unlock, vinyl button rotation state, smart visibilitychange pause/resume,
 * and a gentle Web Audio fallback if the audio file cannot be played.
 */
(function (global) {
  'use strict';

  function createAudioController(options) {
    const audioEl = document.getElementById(options.audioId || 'bg-audio');
    const toggleBtn = document.getElementById(options.buttonId || 'audio-toggle-btn');
    const discEl = document.getElementById(options.discId || 'audio-disc-icon');
    const pausedMarkEl = document.getElementById(options.pausedMarkId || 'audio-paused-icon');
    const musicUrl = options.musicUrl || '';

    const TARGET_VOLUME = 0.8;
    const FADE_IN_MS = 2000;
    const FADE_OUT_MS = 450;

    let isPlaying = false;
    let wasPlayingBeforeHide = false;
    let fadeRafId = null;
    let hasLoadedSource = false;

    // Web Audio fallback state (used only if local MP3 fails to load/play)
    let audioCtx = null;
    let masterGain = null;
    let ambientTimer = null;
    let usingFallback = false;

    function updateUI() {
      if (!toggleBtn) return;
      toggleBtn.setAttribute('aria-pressed', String(isPlaying));
      toggleBtn.setAttribute(
        'aria-label',
        isPlaying ? 'Jeda musik latar' : 'Putar musik latar'
      );
      if (discEl) {
        discEl.classList.toggle('is-spinning', isPlaying);
        discEl.classList.toggle('hidden', !isPlaying);
      }
      if (pausedMarkEl) {
        pausedMarkEl.classList.toggle('hidden', isPlaying);
      }
    }

    function cancelFade() {
      if (fadeRafId !== null) {
        cancelAnimationFrame(fadeRafId);
        fadeRafId = null;
      }
    }

    function animateVolume(from, to, durationMs, onComplete) {
      cancelFade();
      if (!audioEl) {
        if (onComplete) onComplete();
        return;
      }
      const start = performance.now();
      audioEl.volume = Math.max(0, Math.min(1, from));

      function step(now) {
        const elapsed = now - start;
        const progress = Math.min(1, elapsed / durationMs);
        // Smooth cubic ease-out for gentle entrance
        const eased = 1 - Math.pow(1 - progress, 3);
        audioEl.volume = Math.max(0, Math.min(1, from + (to - from) * eased));
        if (progress < 1) {
          fadeRafId = requestAnimationFrame(step);
        } else {
          fadeRafId = null;
          if (onComplete) onComplete();
        }
      }
      fadeRafId = requestAnimationFrame(step);
    }

    function startFallbackAmbient() {
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return;
      usingFallback = true;
      if (!audioCtx) {
        audioCtx = new AudioCtx();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = 0.001;
        masterGain.connect(audioCtx.destination);
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
      masterGain.gain.linearRampToValueAtTime(0.08, audioCtx.currentTime + 2.0);

      const scale = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33];
      let stepIdx = 0;

      function playNote() {
        if (!isPlaying || !audioCtx) return;
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const noteGain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(scale[stepIdx % scale.length], now);
        stepIdx += stepIdx % 3 === 0 ? 2 : 1;

        noteGain.gain.setValueAtTime(0.0001, now);
        noteGain.gain.exponentialRampToValueAtTime(0.35, now + 0.6);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.6);

        osc.connect(noteGain);
        noteGain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 3.8);
      }

      clearInterval(ambientTimer);
      playNote();
      ambientTimer = setInterval(playNote, 2400);
    }

    function stopFallbackAmbient() {
      clearInterval(ambientTimer);
      if (audioCtx && masterGain) {
        const now = audioCtx.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.45);
      }
    }

    function ensureSource() {
      if (!audioEl || !musicUrl || hasLoadedSource) return;
      audioEl.src = musicUrl;
      audioEl.load();
      hasLoadedSource = true;
    }

    async function play(withLongFade) {
      const fadeDuration = withLongFade ? FADE_IN_MS : 800;
      if (audioEl && musicUrl && !usingFallback) {
        try {
          ensureSource();
          audioEl.volume = 0;
          await audioEl.play();
          isPlaying = true;
          updateUI();
          animateVolume(0, TARGET_VOLUME, fadeDuration);
          return;
        } catch (_) {
          // Fall back silently if audio file is unavailable or blocked
        }
      }
      isPlaying = true;
      startFallbackAmbient();
      updateUI();
    }

    function pause(immediate) {
      cancelFade();
      isPlaying = false;
      updateUI();

      if (usingFallback) {
        stopFallbackAmbient();
        return;
      }
      if (audioEl && !audioEl.paused) {
        if (immediate) {
          audioEl.pause();
          audioEl.volume = 0;
        } else {
          const currentVol = audioEl.volume || TARGET_VOLUME;
          animateVolume(currentVol, 0, FADE_OUT_MS, () => {
            if (!isPlaying) audioEl.pause();
          });
        }
      }
    }

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        if (isPlaying) {
          wasPlayingBeforeHide = false;
          pause(false);
        } else {
          play(false);
        }
      });
    }

    // Smart Visibility Handling: pause when tab is hidden, resume when visible again
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (isPlaying) {
          wasPlayingBeforeHide = true;
          pause(true);
        }
      } else if (wasPlayingBeforeHide) {
        wasPlayingBeforeHide = false;
        play(false);
      }
    });

    global.addEventListener('pagehide', () => {
      if (isPlaying) pause(true);
    });

    // Preload metadata/audio lazily when idle
    if (audioEl && musicUrl) {
      ensureSource();
    }
    updateUI();

    return {
      startWithFadeIn: () => play(true),
      play: () => play(false),
      pause: () => pause(false),
      isPlaying: () => isPlaying
    };
  }

  global.InvitationAudio = { createAudioController };
})(window);
