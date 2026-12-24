/* =========================================================================
   ANIMATIONS.JS – 2D Animated Storybook Engine
   Character Frame-by-Frame Animator (Blink / Talk / React), Parallax Engine,
   Cinematic Scene Transitions, Memory Collection Flight & Final Gift Sequence
   ========================================================================= */

const REDUCED_MOTION = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ==================== 1. CHARACTER FRAME-BY-FRAME ANIMATOR ====================
const CharacterAnimator = (() => {
  // Multi-frame animation sets for each character mood (base, blink, talk, happy)
  const MOOD_FRAMES = {
    warm: {
      base: "assets/img/char-warm.jpg",
      blink: "assets/img/char-warm-blink.jpg",
      talk: "assets/img/char-warm-talk.jpg",
      happy: "assets/img/char-warm-talk.jpg"
    },
    music: {
      base: "assets/img/char-music.jpg",
      blink: "assets/img/char-warm-blink.jpg",
      talk: "assets/img/char-music.jpg",
      happy: "assets/img/char-happy.jpg"
    },
    mystery: {
      base: "assets/img/char-mystery.jpg",
      blink: "assets/img/char-mystery-blink.jpg",
      talk: "assets/img/char-mystery.jpg",
      happy: "assets/img/char-mystery-blink.jpg"
    },
    happy: {
      base: "assets/img/char-happy.jpg",
      blink: "assets/img/char-warm-blink.jpg",
      talk: "assets/img/char-warm-talk.jpg",
      happy: "assets/img/char-happy.jpg"
    }
  };

  // Preload all frame variants so blinking/talking swaps have zero flicker
  const preloaded = new Set();
  function preloadAll() {
    Object.values(MOOD_FRAMES).forEach((set) => {
      Object.values(set).forEach((src) => {
        if (!preloaded.has(src)) {
          preloaded.add(src);
          const img = new Image();
          img.src = src;
        }
      });
    });
  }

  const registry = new Map(); // imgEl -> { stage, mood, blinkTimer, talkTimer, talking, reactTimer }

  function register(imgEl, mood = "warm") {
    if (!imgEl) return;
    unregister(imgEl);
    const stage = imgEl.closest(".char-stage") || imgEl.parentElement;
    if (stage) {
      stage.classList.add("char-stage", "char-state-idle");
    }
    const entry = {
      img: imgEl,
      stage,
      mood: MOOD_FRAMES[mood] ? mood : "warm",
      blinkTimer: null,
      talkTimer: null,
      reactTimer: null,
      talking: false,
      talkFrameToggle: false
    };
    registry.set(imgEl, entry);
    imgEl.src = MOOD_FRAMES[entry.mood].base;
    scheduleNextBlink(entry);
  }

  function unregister(imgEl) {
    const entry = registry.get(imgEl);
    if (!entry) return;
    clearTimeout(entry.blinkTimer);
    clearInterval(entry.talkTimer);
    clearTimeout(entry.reactTimer);
    registry.delete(imgEl);
  }

  function setMood(imgEl, mood) {
    const entry = registry.get(imgEl);
    if (!entry) {
      register(imgEl, mood);
      return;
    }
    entry.mood = MOOD_FRAMES[mood] ? mood : "warm";
    if (!entry.talking) {
      entry.img.src = MOOD_FRAMES[entry.mood].base;
    }
  }

  function scheduleNextBlink(entry) {
    if (REDUCED_MOTION) return;
    clearTimeout(entry.blinkTimer);
    const waitMs = 2600 + Math.random() * 3200; // Organic non-robotic interval
    entry.blinkTimer = setTimeout(() => {
      if (!document.body.contains(entry.img) || !registry.has(entry.img)) return;
      const frames = MOOD_FRAMES[entry.mood];
      if (!entry.talking && frames && frames.blink && entry.img.offsetParent !== null) {
        entry.img.src = frames.blink;
        setTimeout(() => {
          if (registry.has(entry.img) && !entry.talking) {
            entry.img.src = frames.base;
          }
        }, 165);
      }
      scheduleNextBlink(entry);
    }, waitMs);
  }

  function setTalking(imgEl, isTalking) {
    const entry = registry.get(imgEl);
    if (!entry) return;
    entry.talking = isTalking;
    clearInterval(entry.talkTimer);
    const frames = MOOD_FRAMES[entry.mood];

    if (isTalking && !REDUCED_MOTION) {
      if (entry.stage) {
        entry.stage.classList.remove("char-state-idle");
        entry.stage.classList.add("char-state-talk");
      }
      entry.talkFrameToggle = false;
      entry.talkTimer = setInterval(() => {
        if (!registry.has(entry.img)) return;
        entry.talkFrameToggle = !entry.talkFrameToggle;
        entry.img.src = entry.talkFrameToggle ? frames.talk : frames.base;
      }, 170);
    } else {
      if (entry.stage) {
        entry.stage.classList.remove("char-state-talk");
        entry.stage.classList.add("char-state-idle");
      }
      entry.img.src = frames.base;
    }
  }

  function react(imgEl, type = "happy", doodleText = "") {
    const entry = registry.get(imgEl);
    if (!entry || !entry.stage) return;
    const stage = entry.stage;
    const frames = MOOD_FRAMES[entry.mood];

    stage.classList.remove("char-react-happy", "char-react-curious", "char-react-wrong");
    void stage.offsetWidth; // Reflow to retrigger animation
    const cls = type === "wrong" ? "char-react-wrong" : (type === "curious" ? "char-react-curious" : "char-react-happy");
    stage.classList.add(cls);

    if (type === "happy" && frames.happy && !REDUCED_MOTION) {
      entry.img.src = frames.happy;
    } else if (type === "curious" && frames.blink && !REDUCED_MOTION) {
      entry.img.src = frames.blink;
    }

    if (doodleText) {
      const old = stage.querySelector(".char-doodle");
      if (old) old.remove();
      const d = document.createElement("div");
      d.className = "char-doodle";
      d.textContent = doodleText;
      stage.appendChild(d);
      setTimeout(() => d.remove(), 1300);
    }

    clearTimeout(entry.reactTimer);
    entry.reactTimer = setTimeout(() => {
      stage.classList.remove(cls);
      if (registry.has(entry.img) && !entry.talking) {
        entry.img.src = frames.base;
      }
    }, 820);
  }

  function playEntrance(imgEl) {
    const stage = imgEl && (imgEl.closest(".char-stage") || imgEl.parentElement);
    if (!stage || REDUCED_MOTION) return;
    stage.classList.remove("char-enter");
    void stage.offsetWidth;
    stage.classList.add("char-enter");
  }

  return { preloadAll, register, unregister, setMood, setTalking, react, playEntrance };
})();

// ==================== 2. MULTI-LAYER PARALLAX ENGINE ====================
const ParallaxEngine = (() => {
  let targetX = 0, targetY = 0;
  let curX = 0, curY = 0;
  let running = false;

  function onMouseMove(e) {
    if (REDUCED_MOTION) return;
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;  // -1 to 1
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    targetX = nx * 14;
    targetY = ny * 10;
  }

  function tick() {
    if (!running) return;
    curX += (targetX - curX) * 0.065;
    curY += (targetY - curY) * 0.065;
    document.documentElement.style.setProperty("--px", `${curX.toFixed(2)}px`);
    document.documentElement.style.setProperty("--py", `${curY.toFixed(2)}px`);
    requestAnimationFrame(tick);
  }

  function init() {
    if (REDUCED_MOTION) return;
    running = true;
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        running = false;
      } else if (!running) {
        running = true;
        requestAnimationFrame(tick);
      }
    });
    requestAnimationFrame(tick);
  }

  return { init };
})();

// ==================== 3. CINEMATIC SCENE TRANSITIONS ====================
const SceneTransition = (() => {
  let busy = false;

  function play(onMidpoint, opts = {}) {
    const overlay = document.getElementById("scene-transition-overlay");
    if (!overlay || REDUCED_MOTION || busy) {
      if (typeof onMidpoint === "function") onMidpoint();
      return;
    }
    busy = true;
    const captionEl = document.getElementById("transition-caption");
    const crestEl = document.getElementById("transition-crest");
    if (captionEl) captionEl.textContent = opts.caption || "";
    if (crestEl && typeof sketchIcon === "function") {
      crestEl.innerHTML = sketchIcon(opts.icon || "star", 28);
    }
    overlay.classList.toggle("warm-gold", Boolean(opts.warmGold));
    overlay.classList.add("active");

    setTimeout(() => {
      if (typeof onMidpoint === "function") onMidpoint();
      setTimeout(() => {
        overlay.classList.remove("active");
        setTimeout(() => { busy = false; }, 380);
      }, 180);
    }, 440);
  }

  return { play };
})();

// ==================== 4. INTERACTION VFX (ROOM BURST, MEMORY FLIGHT, MUSIC NOTES) ====================
const InteractionFX = (() => {
  // Hand-drawn ink/sparkle burst at room click coordinates
  function roomClickBurst(evt) {
    if (REDUCED_MOTION || !evt) return;
    const viewport = document.getElementById("room-viewport");
    if (!viewport) return;
    const rect = viewport.getBoundingClientRect();
    const x = evt.clientX - rect.left;
    const y = evt.clientY - rect.top;
    if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;

    const ring = document.createElement("div");
    ring.className = "room-click-burst";
    ring.style.left = `${x}px`;
    ring.style.top = `${y}px`;
    viewport.appendChild(ring);
    setTimeout(() => ring.remove(), 620);
  }

  // Cinematic glowing memory orb flying into Inventory Bag button
  function flyToInventory(iconKey = "sparkle") {
    if (REDUCED_MOTION) return;
    const targetBtn = document.getElementById("btn-open-inventory");
    if (!targetBtn || targetBtn.offsetParent === null) return;

    const targetRect = targetBtn.getBoundingClientRect();
    const startX = window.innerWidth * 0.5;
    const startY = window.innerHeight * 0.48;

    const orb = document.createElement("div");
    orb.className = "memory-fly-orb";
    orb.style.left = `${startX}px`;
    orb.style.top = `${startY}px`;
    orb.style.transform = "scale(0.35)";
    orb.innerHTML = typeof sketchIcon === "function" ? sketchIcon(iconKey, 28) : "✦";
    document.body.appendChild(orb);

    requestAnimationFrame(() => {
      orb.style.transform = "scale(1.15)";
      setTimeout(() => {
        orb.style.left = `${targetRect.left + targetRect.width / 2}px`;
        orb.style.top = `${targetRect.top + targetRect.height / 2}px`;
        orb.style.transform = "scale(0.45)";
        orb.style.opacity = "0";
      }, 150);
    });

    setTimeout(() => {
      orb.remove();
      targetBtn.classList.remove("bag-collect-bounce");
      void targetBtn.offsetWidth;
      targetBtn.classList.add("bag-collect-bounce");
      setTimeout(() => targetBtn.classList.remove("bag-collect-bounce"), 600);
    }, 960);
  }

  // Trigger room camera reveal on first entry
  function triggerRoomCameraReveal() {
    const vp = document.getElementById("room-viewport");
    if (!vp || REDUCED_MOTION) return;
    vp.classList.remove("room-camera-reveal");
    void vp.offsetWidth;
    vp.classList.add("room-camera-reveal");
  }

  // Puzzle 1 floating musical notes from currently playing song card
  let noteTimer = null;
  function startMusicNotes(cardEl) {
    stopMusicNotes();
    if (REDUCED_MOTION || !cardEl) return;
    const glyphs = ["♪", "♫", "♬", "✦"];
    const spawn = () => {
      if (!cardEl.classList.contains("playing")) {
        stopMusicNotes();
        return;
      }
      const n = document.createElement("span");
      n.className = "floating-music-note";
      n.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
      n.style.right = `${16 + Math.random() * 44}px`;
      cardEl.appendChild(n);
      setTimeout(() => n.remove(), 1850);
    };
    spawn();
    noteTimer = setInterval(spawn, 620);
  }

  function stopMusicNotes() {
    clearInterval(noteTimer);
    noteTimer = null;
  }

  return { roomClickBurst, flyToInventory, triggerRoomCameraReveal, startMusicNotes, stopMusicNotes };
})();

// ==================== 5. SPECIAL CINEMATIC: FINAL GIFT OPENING SEQUENCE ====================
function playFinalGiftSequence(onComplete) {
  const modal = document.getElementById("final-gift-cinematic");
  if (!modal || REDUCED_MOTION) {
    if (typeof onComplete === "function") onComplete();
    return;
  }

  const caption = document.getElementById("gift-cine-caption");
  modal.classList.remove("hidden", "phase-unlock", "phase-open");
  if (caption) caption.textContent = "Ổ khóa 5 - 3 - 2 - 0 khẽ bật mở...";

  // Step 1: Padlock pops off & box anticipates
  setTimeout(() => {
    modal.classList.add("phase-unlock");
    if (typeof AudioEngine !== "undefined") AudioEngine.collect();
  }, 420);

  // Step 2: Ribbons untie, lid lifts off, warm light rays & letter rise
  setTimeout(() => {
    modal.classList.add("phase-open");
    if (caption) caption.textContent = "Bên trong hộp quà là một tấm bản đồ phủ tuyết và ngọn lửa Quyết Tâm...";
    if (typeof AudioEngine !== "undefined") AudioEngine.openLetter();
  }, 1150);

  // Step 3: Warm golden transition into Phase 3 Map Reveal
  setTimeout(() => {
    modal.classList.add("hidden");
    modal.classList.remove("phase-unlock", "phase-open");
    if (typeof onComplete === "function") onComplete();
  }, 2400);
}
