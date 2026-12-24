/* =========================================================================
   STATE.JS – Quản lý State 5 Phase, LocalStorage (Lưu/Tải/Di trú) & Router
   ========================================================================= */

// ==================== STATE MANAGEMENT ====================
function createInitialState(playerName = "") {
  return {
    playerName,
    phase: "landing",
    soundEnabled: true,
    p1: { round: 0, choices: [], score: 0, completed: false },
    p2: {
      readDesk: false,
      clues: { star: false, snowflake: false, bell: false, tree: false },
      optionals: { globe: false, tea: false, fire: false, candle: false },
      solved: false
    },
    p3: {
      stage: 1,
      drawerUnlocked: false,
      musicBoxSolved: false,
      numbers: { star: false, snowflake: false, bell: false, tree: false },
      giftUnlocked: false,
      mapRevealed: false
    },
    p4: {
      playerX: 1200,
      playerY: 1255,
      visited: { bakery: false, clockmaker: false, artist: false, librarian: false },
      artistTalked: false,
      artistLanterns: [false, false, false],
      clockObserved: false,
      shortcutOpen: false,
      optionals: { snowman: false, signpost: false, mailbox: false },
      gateUnlocked: false,
      completed: false
    },
    p5: {
      playerX: 720,
      playerY: 825,
      inspected: {
        bench: false,
        gramophone: false,
        ornament: false,
        musicbox: false,
        lantern: false,
        starflower: false
      },
      treeLit: false,
      letterReached: false,
      completed: false
    },
    finalEnvelopeOpened: false,
    gameCompleted: false,
    inventory: [],
    hintsUnlocked: {}
  };
}

let state = loadState() || createInitialState();

function saveState() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); }
  catch (e) { console.warn("Không thể lưu LocalStorage:", e); }
}

/**
 * Tải tiến trình từ LocalStorage với hỗ trợ tương thích ngược (Migration) cho bản save 3-Phase cũ.
 */
function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !parsed.playerName) return null;

    const fresh = createInitialState(parsed.playerName);
    const merged = Object.assign({}, fresh, parsed);
    merged.p1 = Object.assign({}, fresh.p1, parsed.p1 || {});
    merged.p2 = Object.assign({}, fresh.p2, parsed.p2 || {}, {
      clues: Object.assign({}, fresh.p2.clues, (parsed.p2 && parsed.p2.clues) || {}),
      optionals: Object.assign({}, fresh.p2.optionals, (parsed.p2 && parsed.p2.optionals) || {})
    });
    merged.p3 = Object.assign({}, fresh.p3, parsed.p3 || {}, {
      numbers: Object.assign({}, fresh.p3.numbers, (parsed.p3 && parsed.p3.numbers) || {})
    });
    merged.p4 = Object.assign({}, fresh.p4, parsed.p4 || {}, {
      visited: Object.assign({}, fresh.p4.visited, (parsed.p4 && parsed.p4.visited) || {}),
      optionals: Object.assign({}, fresh.p4.optionals, (parsed.p4 && parsed.p4.optionals) || {}),
      artistLanterns: Array.isArray(parsed.p4 && parsed.p4.artistLanterns)
        ? parsed.p4.artistLanterns.slice(0, 3)
        : [false, false, false]
    });
    merged.p5 = Object.assign({}, fresh.p5, parsed.p5 || {}, {
      inspected: Object.assign({}, fresh.p5.inspected, (parsed.p5 && parsed.p5.inspected) || {})
    });
    if (!Array.isArray(merged.inventory)) merged.inventory = [];
    if (!merged.hintsUnlocked || typeof merged.hintsUnlocked !== "object") merged.hintsUnlocked = {};

    // Legacy compatibility: if old save was stopped right after P3 unlock (cutscene4), safely unlock map items
    if (merged.p3.giftUnlocked && !merged.p4.completed && merged.phase === "cutscene4") {
      merged.p3.mapRevealed = true;
    }
    return merged;
  } catch (e) {
    return null;
  }
}

function clearSaveState() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
}

let hasRevealedRoomOnce = false;

function stopAllInteractiveWorlds() {
  if (typeof Phase4World !== "undefined" && typeof Phase4World.stop === "function") {
    Phase4World.stop();
  }
  if (typeof Phase5Garden !== "undefined" && typeof Phase5Garden.stop === "function") {
    Phase5Garden.stop();
  }
}

function goToPhase(phase, skipTransition = false) {
  const prevPhase = state.phase;
  const shouldTransition = !skipTransition && typeof SceneTransition !== "undefined" && prevPhase !== phase && phase !== "landing";

  const applyPhase = () => {
    state.phase = phase;
    saveState();

    document.getElementById("screen-landing").classList.add("hidden");
    document.getElementById("screen-game").classList.add("hidden");
    document.getElementById("screen-final").classList.add("hidden");
    document.getElementById("view-puzzle1").classList.add("hidden");
    document.getElementById("view-room").classList.add("hidden");
    const viewP4 = document.getElementById("view-phase4");
    const viewP5 = document.getElementById("view-phase5");
    if (viewP4) viewP4.classList.add("hidden");
    if (viewP5) viewP5.classList.add("hidden");

    stopAllInteractiveWorlds();

    if (!phase.startsWith("cutscene") && typeof CutsceneEngine !== "undefined" && typeof CutsceneEngine.stop === "function") {
      CutsceneEngine.stop();
    }
    stopYouTubePlayback();

    const showCornerBtns = phase === "landing" || phase === "final";
    document.getElementById("btn-admin-corner").classList.toggle("hidden", !showCornerBtns);
    const soundCorner = document.getElementById("btn-sound-corner");
    if (soundCorner) soundCorner.classList.toggle("hidden", !showCornerBtns);

    // Sync Undertale "Home" BGM (auto-pauses on puzzle1, auto-resumes elsewhere)
    AudioEngine.syncBgmForPhase(phase);

    updateHUD();

    if (phase === "landing") {
      document.body.dataset.scene = "landing";
      SnowEngine.setHeavy(false);
      renderLandingScreen();
      document.getElementById("screen-landing").classList.remove("hidden");
    } else if (phase.startsWith("cutscene")) {
      document.body.dataset.scene = "cutscene";
      CutsceneEngine.start(phase);
    } else if (phase === "puzzle1") {
      document.body.dataset.scene = "puzzle1";
      SnowEngine.setHeavy(false);
      document.getElementById("screen-game").classList.remove("hidden");
      document.getElementById("view-puzzle1").classList.remove("hidden");
      renderPuzzle1();
    } else if (phase === "puzzle2" || phase === "puzzle3") {
      document.body.dataset.scene = "room";
      SnowEngine.setHeavy(false);
      document.getElementById("screen-game").classList.remove("hidden");
      document.getElementById("view-room").classList.remove("hidden");
      const portrait = document.getElementById("room-dialog-portrait");
      if (portrait && typeof CharacterAnimator !== "undefined") {
        CharacterAnimator.setMood(portrait, phase === "puzzle3" ? "mystery" : "warm");
      }
      if (!hasRevealedRoomOnce && typeof InteractionFX !== "undefined") {
        hasRevealedRoomOnce = true;
        InteractionFX.triggerRoomCameraReveal();
      }
      renderRoomState(true);
    } else if (phase === "phase4") {
      document.body.dataset.scene = "world";
      SnowEngine.setHeavy(false);
      document.getElementById("screen-game").classList.remove("hidden");
      if (viewP4) viewP4.classList.remove("hidden");
      if (typeof Phase4World !== "undefined") Phase4World.start();
    } else if (phase === "phase5") {
      document.body.dataset.scene = "garden";
      SnowEngine.setHeavy(false);
      document.getElementById("screen-game").classList.remove("hidden");
      if (viewP5) viewP5.classList.remove("hidden");
      if (typeof Phase5Garden !== "undefined") Phase5Garden.start();
    } else if (phase === "final") {
      document.body.dataset.scene = "final";
      SnowEngine.setHeavy(true);
      document.getElementById("screen-final").classList.remove("hidden");
      renderFinalScreen();
    }
  };

  if (shouldTransition) {
    const captions = {
      cutscene1: { caption: "Đêm Giáng sinh bắt đầu...", icon: "envelope" },
      puzzle1:   { caption: "Chương I — Giai Điệu Khuya", icon: "music" },
      cutscene2: { caption: "Cánh cửa căn phòng khẽ mở...", icon: "sparkle" },
      puzzle2:   { caption: "Chương II — Căn Phòng Ký Ức", icon: "key" },
      cutscene3: { caption: "Tấm gương mùa đông...", icon: "lock" },
      puzzle3:   { caption: "Chương III — Chiếc Hộp Quà Bí Ẩn", icon: "gift" },
      cutscene4: { caption: "Hành trình mới đang chờ ngoài kia...", icon: "letter_heart", warmGold: true },
      phase4:    { caption: "Chương IV — Khu Phố Tuyết Đêm", icon: "star" },
      cutscene5: { caption: "Cánh Cổng Giáng Sinh hé mở...", icon: "sparkle", warmGold: true },
      phase5:    { caption: "Chương V — Khu Vườn Giáng Sinh Tĩnh Lặng", icon: "tree", warmGold: true },
      final:     { caption: "Bức Thư Giáng Sinh", icon: "letter_heart", warmGold: true }
    };
    SceneTransition.play(applyPhase, captions[phase] || {});
  } else {
    applyPhase();
  }
}
