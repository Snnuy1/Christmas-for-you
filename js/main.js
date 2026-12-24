/* =========================================================================
   MAIN.JS – Màn hình mở đầu, Gắn sự kiện HUD/Modal toàn cục & Khởi chạy game
   ========================================================================= */

// ==================== LANDING SCREEN ====================
function renderLandingScreen() {
  const saved = loadState();
  const input = document.getElementById("playerNameInput");
  const freshActions = document.getElementById("landing-actions-fresh");
  const savedActions = document.getElementById("landing-actions-saved");
  const saveInfo = document.getElementById("landing-save-info");

  if (saved && saved.phase !== "landing") {
    input.value = saved.playerName;
    freshActions.classList.add("hidden");
    savedActions.classList.remove("hidden");
    const phaseLabels = {
      cutscene1: "Đoạn mở đầu",
      puzzle1: `Chương I – Giai Điệu (Vòng ${Math.min(saved.p1.round + 1, 5)}/5)`,
      cutscene2: "Chuyển tiếp sang Chương II",
      puzzle2: "Chương II – Căn phòng manh mối",
      cutscene3: "Chuyển tiếp sang Chương III",
      puzzle3: `Chương III – Hộp Quà Bí Ẩn (Giai đoạn ${saved.p3.stage}/4)`,
      cutscene4: "Bước ra Khu Phố Tuyết",
      phase4: "Chương IV – Hành Trình Khu Phố Tuyết",
      cutscene5: "Bước qua Cổng Giáng Sinh",
      phase5: "Chương V – Khu Vườn Giáng Sinh Tĩnh Lặng",
      final: "Bức Thư Giáng Sinh Cuối Cùng"
    };
    saveInfo.innerHTML = `${sketchIcon("scroll", 16)} Tìm thấy tiến trình đã lưu của "<strong>${escapeHtml(saved.playerName)}</strong>" tại: ${phaseLabels[saved.phase] || saved.phase}`;
    saveInfo.classList.remove("hidden");
  } else {
    freshActions.classList.remove("hidden");
    savedActions.classList.add("hidden");
    saveInfo.classList.add("hidden");
  }
}

function startNewJourney() {
  const name = document.getElementById("playerNameInput").value.trim();
  const err = document.getElementById("landing-error");
  if (!name) {
    err.textContent = "Vui lòng nhập tên của bạn trước khi mở bức thư nhé!";
    AudioEngine.wrong();
    return;
  }
  err.textContent = "";
  AudioEngine.unlock();
  AudioEngine.openLetter();
  AudioEngine.startBGM(false);
  state = createInitialState(name);
  saveState();

  const envEl = document.getElementById("landing-envelope-svg");
  const landChar = document.getElementById("landing-char-img");
  if (landChar && typeof CharacterAnimator !== "undefined") {
    CharacterAnimator.react(landChar, "happy", "✦");
  }
  if (envEl && !REDUCED_MOTION) {
    envEl.classList.add("opening-bloom");
    setTimeout(() => {
      envEl.classList.remove("opening-bloom");
      goToPhase("cutscene1");
    }, 520);
  } else {
    goToPhase("cutscene1");
  }
}

document.getElementById("btn-start-game").addEventListener("click", startNewJourney);
document.getElementById("landing-envelope-svg").addEventListener("click", () => {
  if (!document.getElementById("landing-actions-saved").classList.contains("hidden")) {
    document.getElementById("btn-continue-game").click();
  } else {
    startNewJourney();
  }
});
document.getElementById("playerNameInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") startNewJourney();
});

document.getElementById("btn-continue-game").addEventListener("click", () => {
  const saved = loadState();
  if (!saved) return;
  AudioEngine.unlock();
  AudioEngine.click();
  AudioEngine.startBGM(saved.phase === "final");
  state = saved;
  goToPhase(state.phase === "landing" ? "cutscene1" : state.phase);
});

document.getElementById("btn-new-game").addEventListener("click", () => {
  showConfirm(
    "Chơi mới từ đầu?",
    "Tiến trình đã lưu trước đó sẽ bị xóa để bắt đầu lại từ đầu. Bạn có chắc chắn muốn tiếp tục?",
    () => {
      clearSaveState();
      startNewJourney();
    }
  );
});

// ==================== HUD & GLOBAL MODAL EVENTS ====================
document.getElementById("btn-open-inventory").addEventListener("click", () => {
  AudioEngine.click();
  renderInventory();
  openModal("modal-inventory");
});

document.getElementById("btn-open-hint").addEventListener("click", () => {
  AudioEngine.click();
  renderHints();
  openModal("modal-hint");
});

function toggleGlobalSound() {
  state.soundEnabled = !state.soundEnabled;
  saveState();
  if (!state.soundEnabled) {
    // Tắt nhạc thủ công -> hủy fade và dừng ngay lập tức
    AudioEngine.stopBgmImmediate();
  } else {
    AudioEngine.unlock();
    if (state.phase !== "puzzle1") {
      // Bật lại ngoài Puzzle 1 -> fade in nhẹ 500ms
      AudioEngine.fadeInBGM(undefined, 500);
    }
    AudioEngine.click();
  }
  updateHUD();
}

document.getElementById("btn-toggle-sound").addEventListener("click", toggleGlobalSound);
const btnSoundCorner = document.getElementById("btn-sound-corner");
if (btnSoundCorner) {
  btnSoundCorner.addEventListener("click", toggleGlobalSound);
}

document.getElementById("btn-open-menu").addEventListener("click", () => {
  AudioEngine.click();
  document.getElementById("menu-player-name").textContent = state.playerName || "—";
  openModal("modal-menu");
});

document.getElementById("btn-menu-resume").addEventListener("click", () => closeModal("modal-menu"));
document.getElementById("btn-menu-title").addEventListener("click", () => {
  closeModal("modal-menu");
  stopYouTubePlayback();
  if (typeof stopAllInteractiveWorlds === "function") stopAllInteractiveWorlds();
  document.getElementById("screen-game").classList.add("hidden");
  document.getElementById("screen-final").classList.add("hidden");
  document.getElementById("btn-admin-corner").classList.remove("hidden");
  const sc = document.getElementById("btn-sound-corner");
  if (sc) sc.classList.remove("hidden");
  AudioEngine.syncBgmForPhase("landing");
  document.body.dataset.scene = "landing";
  renderLandingScreen();
  document.getElementById("screen-landing").classList.remove("hidden");
});
document.getElementById("btn-menu-reset").addEventListener("click", () => {
  closeModal("modal-menu");
  showConfirm(
    "Xóa dữ liệu & Chơi lại?",
    "Toàn bộ tiến trình hiện tại sẽ bị xóa. Bạn có chắc chắn muốn chơi lại từ đầu?",
    () => {
      clearSaveState();
      state = createInitialState();
      goToPhase("landing");
    }
  );
});

document.getElementById("btn-confirm-ok").addEventListener("click", () => {
  closeModal("modal-confirm");
  if (typeof confirmCallback === "function") confirmCallback();
  confirmCallback = null;
});
["btn-confirm-cancel", "btn-confirm-cancel-x"].forEach((id) => {
  document.getElementById(id).addEventListener("click", () => {
    closeModal("modal-confirm");
    confirmCallback = null;
  });
});

document.querySelectorAll("[data-close-modal]").forEach((btn) => {
  btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
});
document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop && backdrop.id !== "modal-confirm") {
      backdrop.classList.add("hidden");
    }
  });
});

// ==================== INITIALIZE APP ====================
(function init() {
  hydrateStaticIcons();
  document.body.dataset.scene = "landing";
  if (typeof CharacterAnimator !== "undefined") {
    CharacterAnimator.preloadAll();
    CharacterAnimator.register(document.getElementById("landing-char-img"), "warm");
    CharacterAnimator.register(document.getElementById("p1-char-img"), "music");
    CharacterAnimator.register(document.getElementById("room-dialog-portrait"), "warm");
    CharacterAnimator.register(document.getElementById("final-char-img"), "happy");
  }
  if (typeof ParallaxEngine !== "undefined") {
    ParallaxEngine.init();
  }
  if (typeof RoomAnimator !== "undefined") {
    RoomAnimator.start();
  }
  updateHUD();
  renderLandingScreen();
  document.getElementById("screen-landing").classList.remove("hidden");
  document.getElementById("btn-admin-corner").classList.remove("hidden");
  const sc = document.getElementById("btn-sound-corner");
  if (sc) sc.classList.remove("hidden");

  // Unlock & start Undertale "Home" BGM on the user's very first interaction (autoplay-safe)
  const onFirstInteract = () => {
    AudioEngine.unlock();
    document.removeEventListener("click", onFirstInteract, true);
    document.removeEventListener("keydown", onFirstInteract, true);
  };
  document.addEventListener("click", onFirstInteract, true);
  document.addEventListener("keydown", onFirstInteract, true);
})();
