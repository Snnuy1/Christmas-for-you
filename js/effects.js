/* =========================================================================
   EFFECTS.JS – Hand-Drawn Sketch Icons, Web Audio & BGM, Soft Snow, Toast
   ========================================================================= */

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* =========================================================================
   HỆ THỐNG ICON VẼ TAY (HAND-DRAWN SKETCH SVG, 24x24, WATERCOLOR + INK)
   ========================================================================= */
const SKETCH_ICONS = {
  envelope: `
    <rect x="2.5" y="5" width="19" height="14" rx="2.5" fill="#f7ebd6" stroke="#2c1e24" stroke-width="1.8"/>
    <path d="M3.5 6 L12 13 L20.5 6" fill="none" stroke="#2c1e24" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="12" cy="13" r="2.7" fill="#c4454f" stroke="#2c1e24" stroke-width="1.4"/>`,
  letter_heart: `
    <rect x="2.5" y="5" width="19" height="14" rx="2.5" fill="#fffdf7" stroke="#2c1e24" stroke-width="1.8"/>
    <path d="M12 15.6 C12 15.6 7.5 12.6 7.5 9.8 C7.5 8.4 8.7 7.4 10 7.4 C11 7.4 11.7 8 12 8.7 C12.3 8 13 7.4 14 7.4 C15.3 7.4 16.5 8.4 16.5 9.8 C16.5 12.6 12 15.6 12 15.6 Z" fill="#c4454f" stroke="#2c1e24" stroke-width="1.4" stroke-linejoin="round"/>`,
  bag: `
    <path d="M8.5 8 V6 C8.5 4.2 10 3 12 3 C14 3 15.5 4.2 15.5 6 V8" fill="none" stroke="#2c1e24" stroke-width="1.8" stroke-linecap="round"/>
    <rect x="4" y="7.5" width="16" height="13" rx="3" fill="#a86442" stroke="#2c1e24" stroke-width="1.8"/>
    <path d="M4.5 11.5 Q12 14 19.5 11.5" fill="none" stroke="#2c1e24" stroke-width="1.6"/>
    <circle cx="12" cy="13.2" r="1.7" fill="#f5cc72" stroke="#2c1e24" stroke-width="1.3"/>`,
  bulb: `
    <path d="M9 17.5 H15 M9.5 20.5 H14.5" stroke="#2c1e24" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M12 3.2 C8.4 3.2 6 5.8 6 9 C6 11.3 7.4 13 8.8 14.4 C9.3 15 9.5 15.6 9.5 16.5 H14.5 C14.5 15.6 14.7 15 15.2 14.4 C16.6 13 18 11.3 18 9 C18 5.8 15.6 3.2 12 3.2 Z" fill="#f7d77e" stroke="#2c1e24" stroke-width="1.8" stroke-linejoin="round"/>`,
  sound_on: `
    <path d="M4 9.5 H8 L13.5 5 V19 L8 14.5 H4 Z" fill="#f5cc72" stroke="#2c1e24" stroke-width="1.7" stroke-linejoin="round"/>
    <path d="M16.5 8.5 C18 10.2 18 13.8 16.5 15.5 M19 6 C21.4 9 21.4 15 19 18" fill="none" stroke="#2c1e24" stroke-width="1.7" stroke-linecap="round"/>`,
  sound_off: `
    <path d="M4 9.5 H8 L13.5 5 V19 L8 14.5 H4 Z" fill="#d9c9c4" stroke="#2c1e24" stroke-width="1.7" stroke-linejoin="round"/>
    <path d="M16.5 9 L21 15 M21 9 L16.5 15" stroke="#c4454f" stroke-width="2" stroke-linecap="round"/>`,
  menu: `
    <path d="M4 7 H20 M4 12 H20 M4 17 H20" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>`,
  star: `
    <path d="M12 2.6 L14.8 8.4 L21.2 9.2 L16.5 13.7 L17.7 20.1 L12 17 L6.3 20.1 L7.5 13.7 L2.8 9.2 L9.2 8.4 Z" fill="#f5cc72" stroke="#2c1e24" stroke-width="1.7" stroke-linejoin="round"/>`,
  snowflake: `
    <path d="M12 2.5 V21.5 M3.8 7.2 L20.2 16.8 M20.2 7.2 L3.8 16.8" stroke="#4f8bc2" stroke-width="1.9" stroke-linecap="round"/>
    <circle cx="12" cy="12" r="2.6" fill="#e6f4ff" stroke="#4f8bc2" stroke-width="1.6"/>`,
  bell: `
    <path d="M12 4 C8.5 4 6.5 6.8 6.5 10.8 L5 16 H19 L17.5 10.8 C17.5 6.8 15.5 4 12 4 Z" fill="#f5cc72" stroke="#2c1e24" stroke-width="1.8" stroke-linejoin="round"/>
    <circle cx="12" cy="18.2" r="2.1" fill="#d69836" stroke="#2c1e24" stroke-width="1.5"/>
    <path d="M9.5 4.2 Q12 2 14.5 4.2" fill="none" stroke="#c4454f" stroke-width="2" stroke-linecap="round"/>`,
  tree: `
    <path d="M12 3 L6.5 10.5 H9.2 L5.2 16.5 H18.8 L14.8 10.5 H17.5 Z" fill="#3e785c" stroke="#2c1e24" stroke-width="1.7" stroke-linejoin="round"/>
    <rect x="10.3" y="16.5" width="3.4" height="4.2" rx="1" fill="#8a5236" stroke="#2c1e24" stroke-width="1.5"/>
    <circle cx="10.5" cy="11.5" r="1.3" fill="#c4454f"/>
    <circle cx="13.8" cy="14" r="1.3" fill="#f5cc72"/>`,
  pine: `
    <path d="M12 3 L7 10 H9.5 L5.8 16.5 H18.2 L14.5 10 H17 Z" fill="#35634e" stroke="#2c1e24" stroke-width="1.7" stroke-linejoin="round"/>
    <rect x="10.5" y="16.5" width="3" height="4" rx="1" fill="#8a5236" stroke="#2c1e24" stroke-width="1.5"/>`,
  gift: `
    <rect x="4" y="9" width="16" height="11.5" rx="2" fill="#c4454f" stroke="#2c1e24" stroke-width="1.8"/>
    <rect x="3" y="6.5" width="18" height="3.5" rx="1.2" fill="#d85b65" stroke="#2c1e24" stroke-width="1.7"/>
    <path d="M12 6.5 V20.5 M4 14 H20" stroke="#f5cc72" stroke-width="2.2"/>
    <path d="M12 6.5 C9.5 3 6.8 4 7.8 6.5 M12 6.5 C14.5 3 17.2 4 16.2 6.5" fill="none" stroke="#f5cc72" stroke-width="2" stroke-linecap="round"/>`,
  music: `
    <path d="M9.5 17.5 V6.2 L19 4.2 V15.5" fill="none" stroke="#2c1e24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="7.2" cy="17.8" r="2.7" fill="#c4454f" stroke="#2c1e24" stroke-width="1.6"/>
    <circle cx="16.7" cy="15.8" r="2.7" fill="#c4454f" stroke="#2c1e24" stroke-width="1.6"/>`,
  musicbox: `
    <path d="M4.5 9.5 L7 4.5 H17 L19.5 9.5 Z" fill="#c4454f" stroke="#2c1e24" stroke-width="1.7" stroke-linejoin="round"/>
    <rect x="4" y="9.5" width="16" height="10" rx="2" fill="#9c2e38" stroke="#2c1e24" stroke-width="1.8"/>
    <path d="M11 16 V12.2 L14.5 11.5 V15" fill="none" stroke="#f5cc72" stroke-width="1.7" stroke-linecap="round"/>
    <circle cx="10.2" cy="16.2" r="1.4" fill="#f5cc72"/>`,
  scroll: `
    <path d="M6.5 4.5 H17.5 C18.8 4.5 19.5 5.5 19.5 6.8 V17.5 C19.5 18.8 18.5 19.5 17.2 19.5 H6.5 C5.2 19.5 4.5 18.5 4.5 17.2 V6.8 C4.5 5.5 5.2 4.5 6.5 4.5 Z" fill="#fdf8ef" stroke="#2c1e24" stroke-width="1.8"/>
    <path d="M8 9 H16 M8 12.5 H16 M8 16 H13" stroke="#725c62" stroke-width="1.6" stroke-linecap="round"/>`,
  card: `
    <rect x="3.5" y="5" width="17" height="14" rx="2.5" fill="#fcf0d2" stroke="#2c1e24" stroke-width="1.8"/>
    <path d="M12 8.5 V15.5 M8.5 12 H15.5" stroke="#c4454f" stroke-width="2" stroke-linecap="round"/>`,
  lock: `
    <path d="M8 10 V7.5 C8 5 9.8 3.5 12 3.5 C14.2 3.5 16 5 16 7.5 V10" fill="none" stroke="#2c1e24" stroke-width="2" stroke-linecap="round"/>
    <rect x="5.5" y="10" width="13" height="10.5" rx="2.5" fill="#e5ae49" stroke="#2c1e24" stroke-width="1.8"/>
    <circle cx="12" cy="15" r="1.5" fill="#2c1e24"/>`,
  unlock: `
    <path d="M14.5 10 V7 C14.5 4.8 16 3.5 18 3.5 C19.5 3.5 20.5 4.5 20.5 6" fill="none" stroke="#2c1e24" stroke-width="2" stroke-linecap="round"/>
    <rect x="5" y="10" width="13" height="10.5" rx="2.5" fill="#4f8f6f" stroke="#2c1e24" stroke-width="1.8"/>
    <circle cx="11.5" cy="15" r="1.5" fill="#fffdf8"/>`,
  key: `
    <circle cx="8" cy="12" r="4.2" fill="#f5cc72" stroke="#2c1e24" stroke-width="1.8"/>
    <circle cx="8" cy="12" r="1.4" fill="#fdf8ef" stroke="#2c1e24" stroke-width="1.2"/>
    <path d="M12.2 12 H21 M17 12 V15.2 M20 12 V14.5" stroke="#2c1e24" stroke-width="2" stroke-linecap="round"/>`,
  sparkle: `
    <path d="M12 2.5 L14.2 9.8 L21.5 12 L14.2 14.2 L12 21.5 L9.8 14.2 L2.5 12 L9.8 9.8 Z" fill="#f5cc72" stroke="#2c1e24" stroke-width="1.6" stroke-linejoin="round"/>`,
  play: `<path d="M7.5 5.5 L18.5 12 L7.5 18.5 Z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`,
  stop: `<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>`,
  check: `<path d="M4.5 12.5 L9.5 17.5 L19.5 6.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  warn: `
    <path d="M12 3.2 L21 19.5 H3 Z" fill="#f5cc72" stroke="#2c1e24" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M12 9.5 V14 M12 16.8 V17.2" stroke="#2c1e24" stroke-width="2" stroke-linecap="round"/>`,
  admin: `
    <circle cx="12" cy="8.5" r="3.8" fill="#f5cc72" stroke="#2c1e24" stroke-width="1.7"/>
    <path d="M5.5 19.5 C6.2 15.6 8.8 14 12 14 C15.2 14 17.8 15.6 18.5 19.5" fill="#e5ae49" stroke="#2c1e24" stroke-width="1.7" stroke-linecap="round"/>`,
  refresh: `<path d="M19.5 11 A7.5 7.5 0 1 0 17.2 17.2 M19.5 5.5 V11 H14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
  download: `<path d="M12 4.5 V15.5 M7.5 11.5 L12 16 L16.5 11.5 M4.5 19.5 H19.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
  trash: `<path d="M5 7 H19 M9 7 V4.5 H15 V7 M7 7 L8 19.5 H16 L17 7" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`,
  home: `<path d="M4 11.5 L12 4.5 L20 11.5 V19.5 H14.5 V14.5 H9.5 V19.5 H4 Z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>`,
  replay: `<path d="M5 10 A7.5 7.5 0 1 1 6.8 16.5 M5 4.5 V10 H10.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`
};

function sketchIcon(name, size = 20) {
  const key = SKETCH_ICONS[name] ? name : "star";
  return `<svg class="sketch-icon" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true">${SKETCH_ICONS[key]}</svg>`;
}

function hydrateStaticIcons() {
  document.querySelectorAll("[data-icon]").forEach((el) => {
    const key = el.dataset.icon;
    const size = Number(el.dataset.iconSize || 18);
    el.innerHTML = sketchIcon(key, size);
  });
}

// ==================== YOUTUBE SHARED UTILITIES & COORDINATOR ====================
function extractYouTubeId(url) {
  if (!url || typeof url !== "string") return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/
  ];
  for (const p of patterns) {
    const m = trimmed.match(p);
    if (m && m[1]) return m[1];
  }
  return null;
}

const YouTubeManager = (() => {
  const callbacks = [];
  let apiReady = false;

  function notifyReady() {
    if (apiReady) return;
    apiReady = true;
    while (callbacks.length) {
      const fn = callbacks.shift();
      try { fn(); } catch (e) { console.warn("YouTube init callback error:", e); }
    }
  }

  window.onYouTubeIframeAPIReady = notifyReady;

  return {
    onReady(fn) {
      if (apiReady || (window.YT && window.YT.Player)) {
        apiReady = true;
        try { fn(); } catch (e) { console.warn("YouTube init callback error:", e); }
      } else {
        callbacks.push(fn);
      }
    }
  };
})();

// ==================== AUDIO ENGINE (WEB AUDIO SFX + HYBRID BGM "HOME" WITH SMOOTH FADE) ====================
const AudioEngine = (() => {
  let ctx = null;
  let userInteracted = false;

  // Hybrid BGM: supports Local MP3 (`bgmLocalFile`) + YouTube IFrame Player (`#yt-bgm-player`)
  let bgmYtPlayer = null;
  let bgmYtReady = false;
  let bgmYtFailed = false;
  let bgmAudioEl = null;
  let bgmPausedForPuzzle1 = false;

  // Smooth Fade State (zero race conditions via cancelAnimationFrame)
  let fadeRafId = null;
  let currentBgmVol = 0; // 0..100 normalized scale
  let lastSyncedPhase = null;

  function ensureCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function playTone(freq, duration = 0.14, type = "sine", volume = 0.08, delay = 0) {
    if (!state.soundEnabled) return;
    const c = ensureCtx();
    if (!c || !freq) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function getTargetVolume() {
    const v = BGM_CONFIG && typeof BGM_CONFIG.volume === "number" ? BGM_CONFIG.volume : 38;
    return Math.max(0, Math.min(100, v));
  }

  function getBgmLocalPath() {
    if (!BGM_CONFIG) return "";
    return (BGM_CONFIG.bgmLocalFile || BGM_CONFIG.mp3Url || "").trim();
  }

  function getBgmYoutubeUrl() {
    if (!BGM_CONFIG) return "";
    return (BGM_CONFIG.bgmYoutubeUrl || BGM_CONFIG.youtubeUrl || "").trim();
  }

  function cancelFade() {
    if (fadeRafId !== null) {
      cancelAnimationFrame(fadeRafId);
      fadeRafId = null;
    }
  }

  function applyBgmVolume(vol0to100) {
    const clamped = Math.max(0, Math.min(100, vol0to100));
    currentBgmVol = clamped;
    if (bgmAudioEl) {
      try { bgmAudioEl.volume = clamped / 100; } catch (e) {}
      return;
    }
    if (!bgmYtFailed && bgmYtReady && bgmYtPlayer && typeof bgmYtPlayer.setVolume === "function") {
      try { bgmYtPlayer.setVolume(Math.round(clamped)); } catch (e) {}
    }
  }

  function isBgmPlaying() {
    if (bgmAudioEl) return !bgmAudioEl.paused;
    if (!bgmYtFailed && bgmYtReady && bgmYtPlayer && typeof bgmYtPlayer.getPlayerState === "function") {
      try {
        const st = bgmYtPlayer.getPlayerState();
        return st === YT.PlayerState.PLAYING || st === YT.PlayerState.BUFFERING;
      } catch (e) { return false; }
    }
    return false;
  }

  function hardStartBgm() {
    if (bgmAudioEl) {
      bgmAudioEl.play().catch(() => {});
      return;
    }
    if (!bgmYtFailed && bgmYtReady && bgmYtPlayer && typeof bgmYtPlayer.playVideo === "function") {
      try {
        bgmYtPlayer.unMute();
        bgmYtPlayer.playVideo();
      } catch (e) {}
    }
  }

  function hardPauseBgm() {
    if (bgmAudioEl) {
      try { bgmAudioEl.pause(); } catch (e) {}
      return;
    }
    if (bgmYtReady && bgmYtPlayer && typeof bgmYtPlayer.pauseVideo === "function") {
      try { bgmYtPlayer.pauseVideo(); } catch (e) {}
    }
  }

  /**
   * Giảm âm lượng BGM mượt mà về 0 rồi mới pause() (hỗ trợ cả <audio> và YouTube Player).
   */
  function fadeOutBGM(durationMs = 1500) {
    cancelFade();
    if (!isBgmPlaying() && currentBgmVol <= 0.5) {
      applyBgmVolume(0);
      hardPauseBgm();
      return;
    }
    if (durationMs <= 0) {
      applyBgmVolume(0);
      hardPauseBgm();
      return;
    }

    const startVol = currentBgmVol > 0 ? currentBgmVol : getTargetVolume();
    const startTime = performance.now();

    function step(now) {
      const progress = Math.min(1, (now - startTime) / durationMs);
      // Ease-out quad curve for silky smooth fade down
      const eased = 1 - (1 - progress) * (1 - progress);
      const nextVol = startVol * (1 - eased);
      applyBgmVolume(nextVol);

      if (progress < 1) {
        fadeRafId = requestAnimationFrame(step);
      } else {
        fadeRafId = null;
        applyBgmVolume(0);
        hardPauseBgm();
      }
    }

    fadeRafId = requestAnimationFrame(step);
  }

  /**
   * Đặt âm lượng = 0 (nếu chưa phát), bắt đầu phát rồi tăng mượt lên targetVolume.
   */
  function fadeInBGM(targetVolume = getTargetVolume(), durationMs = 1800) {
    cancelFade();
    if (!userInteracted || !state.soundEnabled || bgmPausedForPuzzle1) return;

    const target = Math.max(0, Math.min(100, targetVolume));
    const alreadyPlaying = isBgmPlaying();
    if (!alreadyPlaying) {
      applyBgmVolume(0);
      hardStartBgm();
    }

    if (durationMs <= 0) {
      applyBgmVolume(target);
      return;
    }

    const startVol = alreadyPlaying ? currentBgmVol : 0;
    if (Math.abs(target - startVol) < 0.5 && alreadyPlaying) {
      applyBgmVolume(target);
      return;
    }

    const startTime = performance.now();

    function step(now) {
      // Abort safely if user muted or entered puzzle1 mid-fade
      if (!state.soundEnabled || bgmPausedForPuzzle1) {
        fadeRafId = null;
        return;
      }
      const progress = Math.min(1, (now - startTime) / durationMs);
      // Smooth ease-in-out quad curve
      const eased = progress < 0.5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;
      const nextVol = startVol + (target - startVol) * eased;
      applyBgmVolume(nextVol);

      if (progress < 1) {
        fadeRafId = requestAnimationFrame(step);
      } else {
        fadeRafId = null;
        applyBgmVolume(target);
      }
    }

    fadeRafId = requestAnimationFrame(step);
  }

  function stopBgmImmediate() {
    cancelFade();
    applyBgmVolume(0);
    hardPauseBgm();
  }

  function initLocalAudio(path) {
    if (!path || bgmAudioEl) return;
    bgmAudioEl = new Audio(path);
    bgmAudioEl.loop = true;
    bgmAudioEl.preload = "auto";
    bgmAudioEl.volume = 0;
  }

  function initBgmPlayer() {
    const localPath = getBgmLocalPath();
    if (localPath) {
      initLocalAudio(localPath);
      return;
    }

    const bgmId = extractYouTubeId(getBgmYoutubeUrl());
    if (!bgmId) return;

    YouTubeManager.onReady(() => {
      if (bgmYtPlayer || !document.getElementById("yt-bgm-player")) return;
      const playerVars = {
        enablejsapi: 1,
        autoplay: 0,
        controls: 0,
        loop: 1,
        playlist: bgmId,
        modestbranding: 1,
        rel: 0,
        playsinline: 1
      };
      if (window.location.protocol === "http:" || window.location.protocol === "https:") {
        playerVars.origin = window.location.origin;
      }

      bgmYtPlayer = new YT.Player("yt-bgm-player", {
        height: "200",
        width: "200",
        videoId: bgmId,
        playerVars,
        events: {
          onReady: (ev) => {
            bgmYtReady = true;
            try {
              ev.target.unMute();
              ev.target.setVolume(0);
            } catch (e) {}
            if (userInteracted && state.soundEnabled && !bgmPausedForPuzzle1) {
              fadeInBGM(getTargetVolume(), 1400);
            }
          },
          onStateChange: (ev) => {
            if (ev.data === YT.PlayerState.ENDED && state.soundEnabled && !bgmPausedForPuzzle1) {
              try {
                ev.target.seekTo(0);
                ev.target.playVideo();
              } catch (e) {}
            }
          },
          onError: () => {
            bgmYtFailed = true;
            const fallbackPath = getBgmLocalPath();
            if (fallbackPath) {
              initLocalAudio(fallbackPath);
              if (userInteracted && state.soundEnabled && !bgmPausedForPuzzle1) {
                fadeInBGM(getTargetVolume(), 1400);
              }
            }
          }
        }
      });
    });
  }

  function syncBgmForPhase(phase) {
    const enteringPuzzle1 = phase === "puzzle1";
    const leavingPuzzle1 = lastSyncedPhase === "puzzle1" && !enteringPuzzle1;
    lastSyncedPhase = phase;
    bgmPausedForPuzzle1 = enteringPuzzle1;

    if (!state.soundEnabled) {
      stopBgmImmediate();
      return;
    }

    if (enteringPuzzle1) {
      // Mượt mà giảm âm lượng BGM xuống 0 trong 1500ms khi bước vào Puzzle 1
      fadeOutBGM(1500);
    } else if (userInteracted) {
      if (leavingPuzzle1 || !isBgmPlaying()) {
        // Vang lên từ từ 1800ms khi rời Puzzle 1 sang Cutscene 2 / Puzzle 2 hoặc khi chưa phát
        fadeInBGM(getTargetVolume(), 1800);
      }
    }
  }

  function unlock() {
    userInteracted = true;
    ensureCtx();
    bgmPausedForPuzzle1 = state.phase === "puzzle1";
    if (state.soundEnabled && !bgmPausedForPuzzle1 && !isBgmPlaying() && fadeRafId === null) {
      fadeInBGM(getTargetVolume(), 1200);
    }
  }

  document.addEventListener("pointerdown", () => {
    userInteracted = true;
    if (state.soundEnabled && state.phase !== "puzzle1" && !isBgmPlaying() && fadeRafId === null) {
      fadeInBGM(getTargetVolume(), 1200);
    }
  }, { passive: true });

  initBgmPlayer();

  return {
    unlock,
    fadeOutBGM,
    fadeInBGM,
    stopBgmImmediate,
    startBGM() {
      userInteracted = true;
      bgmPausedForPuzzle1 = state.phase === "puzzle1";
      if (state.soundEnabled && !bgmPausedForPuzzle1 && !isBgmPlaying()) {
        fadeInBGM(getTargetVolume(), 1400);
      }
    },
    syncBgmForPhase,
    setYouTubeActive(active) {
      if (active) {
        bgmPausedForPuzzle1 = true;
        fadeOutBGM(600);
      } else {
        syncBgmForPhase(state.phase);
      }
    },
    click() { playTone(620, 0.06, "triangle", 0.06); },
    blip() { playTone(380 + Math.random() * 45, 0.045, "square", 0.028); },
    openLetter() {
      playTone(440, 0.12, "triangle", 0.07, 0);
      playTone(554.37, 0.14, "triangle", 0.07, 0.08);
      playTone(659.25, 0.22, "triangle", 0.08, 0.16);
    },
    collect() {
      playTone(587.33, 0.11, "sine", 0.08, 0);
      playTone(880, 0.22, "triangle", 0.09, 0.09);
    },
    correct() {
      playTone(523.25, 0.12, "triangle", 0.08, 0);
      playTone(659.25, 0.12, "triangle", 0.08, 0.09);
      playTone(783.99, 0.24, "triangle", 0.09, 0.18);
    },
    wrong() {
      playTone(230, 0.14, "sawtooth", 0.06, 0);
      playTone(185, 0.22, "sawtooth", 0.06, 0.12);
    },
    puzzleComplete() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        playTone(f, 0.28, "triangle", 0.09, i * 0.11);
      });
    }
  };
})();

// ==================== SOFT NATURAL SNOW & WARM DUST MOTES CANVAS ====================
const SnowEngine = (() => {
  const canvas = document.getElementById("snowCanvas");
  const ctx = canvas.getContext("2d");
  let flakes = [];
  let heavy = false;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function initFlakes(count) {
    flakes = Array.from({ length: count }, (_, i) => {
      const isWarmMote = i % 6 === 0;
      return {
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: isWarmMote ? (Math.random() * 2.2 + 1.4) : (Math.random() * 2.8 + 1.2),
        speedY: isWarmMote ? (Math.random() * 0.35 + 0.15) : (Math.random() * 0.8 + 0.3),
        speedX: (Math.random() - 0.5) * 0.35,
        phase: Math.random() * Math.PI * 2,
        alpha: Math.random() * 0.5 + 0.3,
        warm: isWarmMote
      };
    });
  }

  function loop(t) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const f of flakes) {
      f.y += heavy ? f.speedY * 1.6 : f.speedY;
      f.x += f.speedX + Math.sin(t * 0.0008 + f.phase) * 0.35;
      if (f.y > canvas.height + 8) {
        f.y = -8;
        f.x = Math.random() * canvas.width;
      }
      if (f.x > canvas.width + 8) f.x = -8;
      if (f.x < -8) f.x = canvas.width + 8;

      const shimmer = 0.72 + 0.28 * Math.sin(t * 0.002 + f.phase);
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = f.warm
        ? `rgba(255, 224, 150, ${(f.alpha * shimmer).toFixed(3)})`
        : `rgba(255, 252, 248, ${(f.alpha * shimmer).toFixed(3)})`;
      ctx.fill();
    }
    requestAnimationFrame(loop);
  }

  resize();
  initFlakes(68);
  window.addEventListener("resize", resize);
  requestAnimationFrame(loop);

  return {
    setHeavy(isHeavy) {
      heavy = isHeavy;
      if (isHeavy && flakes.length < 130) initFlakes(135);
      if (!isHeavy && flakes.length > 80) initFlakes(68);
    }
  };
})();

// ==================== TOAST & CONFIRM HELPERS ====================
function showToast(msg, isError = false) {
  const container = document.getElementById("toast-container");
  const el = document.createElement("div");
  el.className = "toast" + (isError ? " error" : "");
  el.innerHTML = `${sketchIcon(isError ? "warn" : "sparkle", 18)}<span>${msg}</span>`;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateY(-8px)";
    el.style.transition = "all 0.28s ease";
    setTimeout(() => el.remove(), 300);
  }, 3200);
}

let confirmCallback = null;
function showConfirm(title, message, onOk) {
  document.getElementById("confirm-title").textContent = title;
  document.getElementById("confirm-message").textContent = message;
  confirmCallback = onOk;
  openModal("modal-confirm");
}

function openModal(id) { document.getElementById(id).classList.remove("hidden"); }
function closeModal(id) { document.getElementById(id).classList.add("hidden"); }
