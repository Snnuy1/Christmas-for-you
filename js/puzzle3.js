/* =========================================================================
   PUZZLE3.JS – Logic Puzzle 3 (Nâng độ khó: LEON -> Tua ngược P1 -> 6,5,5,4 -> 5320)
   ========================================================================= */

document.getElementById("hotspot-drawer").addEventListener("click", () => {
  AudioEngine.click();
  if (state.phase === "puzzle2") {
    setRoomDialog("Ngăn Kéo Bàn Viết", `Ngăn kéo đang bị khóa chặt. Có vẻ bạn cần giải mã 4 manh mối của căn phòng trước.`);
    return;
  }
  if (!state.p3.drawerUnlocked) openP3DrawerModal();
  else setRoomDialog("Ngăn Kéo Bàn Viết", `Ngăn kéo đã mở bằng mật mã phản chiếu LEON. Bên trong từng chứa Chiếc Hộp Nhạc Cổ Điển (hiện đang đặt trên mặt bàn).`);
});

document.getElementById("hotspot-musicbox").addEventListener("click", () => {
  AudioEngine.click();
  if (!state.p3.musicBoxSolved) openP3MusicBoxModal();
  else setRoomDialog("Chiếc Hộp Nhạc Cổ Điển", `Hộp nhạc phát ra giai điệu tua ngược đầy hoài niệm. Mở <strong>Túi đồ → Tấm thẻ bí mật</strong> để xem lại quy tắc trừ vị trí.`);
});

function collectP3Number(key, digit, itemId, label, speaker, desc) {
  if (state.phase !== "puzzle3" || state.p3.stage < 3) {
    AudioEngine.click();
    setRoomDialog(speaker, `Một món đồ trang trí Giáng sinh tinh xảo. Hiện tại chưa thấy gì bất thường phía sau nó.`);
    return;
  }
  if (!state.p3.numbers[key]) {
    state.p3.numbers[key] = true;
    AudioEngine.collect();
    addItem(itemId, label);
    const allFound = Object.values(state.p3.numbers).every(Boolean);
    if (allFound) state.p3.stage = 4;
    saveState();
  } else {
    AudioEngine.click();
  }
  // Giữ nguyên mô tả đầy đủ của con số vừa tìm thấy (kể cả món thứ 4 cuối cùng!)
  setRoomDialog(
    speaker,
    desc,
    state.p3.stage === 4
      ? [{ icon: "unlock", label: "Đã đủ 4 số ẩn – Mở khóa hộp quà", cls: "btn-gold", onClick: openP3GiftLockModal }]
      : []
  );
  // updateDialog = false: KHÔNG ghi đè hộp thoại mô tả số ẩn vừa tìm thấy!
  renderRoomState(false);
}

// 4 con số gốc mới: Ngôi sao = 6, Bông tuyết = 5, Chiếc chuông = 5, Cây thông nhỏ = 4
// Áp dụng quy tắc (-1, -2, -3, -4) -> 5, 3, 2, 0 => 5320
document.getElementById("hotspot-star").addEventListener("click", () => {
  collectP3Number("star", 6, "num_star", "Số ẩn Ngôi sao: 6", "Ngôi Sao Trên Đỉnh Cây Thông",
    `Ánh vàng lóe lên phía sau <strong>Ngôi sao</strong> (vị trí 1)! Một con số gốc được khắc tinh xảo: <strong style="font-family:var(--font-hand); font-size:20px; color:var(--crimson);">6</strong>.`);
});

document.getElementById("hotspot-snowflake").addEventListener("click", () => {
  collectP3Number("snowflake", 5, "num_snowflake", "Số ẩn Bông tuyết: 5", "Bông Tuyết Gần Lò Sưởi",
    `Xoay nhẹ khung <strong>Bông tuyết</strong> (vị trí 2) trên lò sưởi, phía sau lộ ra con số gốc: <strong style="font-family:var(--font-hand); font-size:20px; color:var(--crimson);">5</strong>.`);
});

document.getElementById("hotspot-bell").addEventListener("click", () => {
  collectP3Number("bell", 5, "num_bell", "Số ẩn Chiếc chuông: 5", "Chiếc Chuông Trên Cửa Sổ",
    `Lắc nhẹ <strong>Chiếc chuông</strong> (vị trí 3) trên khung cửa sổ, bên trong có khắc con số gốc: <strong style="font-family:var(--font-hand); font-size:20px; color:var(--crimson);">5</strong>.`);
});

document.getElementById("hotspot-minitree").addEventListener("click", () => {
  collectP3Number("tree", 4, "num_tree", "Số ẩn Cây thông nhỏ: 4", "Cây Thông Nhỏ Trên Kệ Sách",
    `Nhấc chậu <strong>Cây thông nhỏ</strong> (vị trí 4) trên kệ sách lên, dưới đáy có ghi con số gốc: <strong style="font-family:var(--font-hand); font-size:20px; color:var(--crimson);">4</strong>.`);
});

document.getElementById("hotspot-giftbox").addEventListener("click", () => {
  AudioEngine.click();
  if (state.phase !== "puzzle3" || state.p3.stage < 3) {
    setRoomDialog("Chiếc Hộp Quà Dưới Cây Thông",
      `Chiếc hộp quà Giáng sinh lớn được khóa bằng ổ khóa 4 chữ số. Có lẽ bạn cần giải mã hết các bí mật trước đó để biết mật mã.`);
    return;
  }
  openP3GiftLockModal();
});

// ==================== STAGE 1: LOCKED DRAWER (LEON) ====================
function openP3DrawerModal() {
  document.getElementById("p3-drawer-feedback").textContent = "";
  setupAutoAdvanceInputs("#p3-drawer-slots");
  openModal("modal-p3-drawer");
}

document.getElementById("btn-p3-drawer-submit").addEventListener("click", () => {
  const code = Array.from(document.querySelectorAll("#p3-drawer-slots .code-char-input"))
    .map((i) => i.value.trim().toUpperCase()).join("");
  const fb = document.getElementById("p3-drawer-feedback");
  if (code === "LEON") {
    AudioEngine.correct();
    closeModal("modal-p3-drawer");
    state.p3.drawerUnlocked = true;
    state.p3.stage = 2;
    addItem("music_box", "Chiếc Hộp Nhạc Cổ Điển");
    saveState();
    renderRoomState(true);
  } else if (code === "NOEL") {
    AudioEngine.wrong();
    fb.textContent = "Đó là mật mã cũ... Hãy đọc kỹ câu đố: tấm gương mùa đông luôn phản chiếu NGƯỢC lại!";
  } else {
    AudioEngine.wrong();
    fb.textContent = "Ngăn kéo vẫn khóa. Gợi ý: xoay ngược mật mã 4 chữ cái từ Puzzle 2.";
  }
});

// ==================== STAGE 2: VINTAGE MUSIC BOX (REVERSED P1 MELODY) ====================
let mbSelection = ["A", "A", "A", "A", "A"];
function openP3MusicBoxModal() {
  mbSelection = ["A", "A", "A", "A", "A"];
  document.getElementById("p3-musicbox-feedback").textContent = "";
  const rows = document.getElementById("p3-musicbox-rows");
  rows.innerHTML = "";

  // Hiển thị 5 hàng theo chiều tua ngược từ Vòng 5 (One Last Song) -> Vòng 1 (My Vibe)
  const reversedRounds = [...PUZZLE1_SONGS_CONFIG].reverse();
  reversedRounds.forEach((r, idx) => {
    const row = document.createElement("div");
    row.className = "musicbox-row";
    row.innerHTML = `
      <div>
        <div style="font-family:var(--font-hand); font-weight:700; font-size:15px; color:var(--crimson-deep);">Bước ${idx + 1} – Vòng ${r.round}: ${r.topic}</div>
        <div style="font-size:12px; color:var(--ink-muted);">Lựa chọn của bạn ở Vòng ${r.round}</div>
      </div>
      <div class="musicbox-choices">
        ${["A", "B", "C"].map((opt) => `<button type="button" class="mb-opt-btn ${opt === "A" ? "active" : ""}" data-row="${idx}" data-opt="${opt}" aria-label="${opt}">${opt}</button>`).join("")}
      </div>
    `;
    row.querySelectorAll(".mb-opt-btn").forEach((btn) => {
      btn.onclick = () => {
        AudioEngine.click();
        mbSelection[idx] = btn.dataset.opt;
        row.querySelectorAll(".mb-opt-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
      };
    });
    rows.appendChild(row);
  });
  openModal("modal-p3-musicbox");
}

document.getElementById("btn-p3-mb-peek").addEventListener("click", () => {
  AudioEngine.click();
  renderInventory("music_memory");
  openModal("modal-inventory");
});

document.getElementById("btn-p3-mb-submit").addEventListener("click", () => {
  const forwardTarget = state.p1.choices;
  const reversedTarget = [...forwardTarget].reverse();
  const fb = document.getElementById("p3-musicbox-feedback");

  const isReversedMatch = reversedTarget.length === 5 && mbSelection.every((val, i) => val === reversedTarget[i]);
  const isForwardOnly = forwardTarget.length === 5 && mbSelection.every((val, i) => val === forwardTarget[i]);

  if (isReversedMatch) {
    AudioEngine.puzzleComplete();
    closeModal("modal-p3-musicbox");
    state.p3.musicBoxSolved = true;
    state.p3.stage = 3;
    addItem("secret_card", "Tấm thẻ bí mật");
    saveState();
    renderRoomState(false);
    setRoomDialog(
      "Tấm Thẻ Bí Mật (Từ Hộp Nhạc)",
      `<em>"Những con số thật không bao giờ hiện rõ ngay lập tức. Hãy tự tìm bốn con số ẩn sau bốn biểu tượng quen thuộc trong căn phòng này. Khi sắp xếp chúng theo thứ tự cũ (Ngôi sao → Bông tuyết → Chiếc chuông → Cây thông), hãy <strong>trừ đi số thứ tự vị trí của nó (-1, -2, -3, -4)</strong> để giải mã dãy số cuối cùng."</em>`
    );
  } else if (isForwardOnly) {
    AudioEngine.wrong();
    fb.textContent = "Giai điệu nghe quen thuộc... nhưng hình như đang chạy sai chiều thời gian.";
  } else {
    AudioEngine.wrong();
    fb.textContent = "Giai điệu chưa khớp! Hãy xem lại Music Memory và tua ngược từ Vòng 5 về Vòng 1 nhé.";
  }
});

// ==================== STAGE 4: FINAL GIFT BOX PADLOCK (5320) ====================
let giftDials = [0, 0, 0, 0];
function openP3GiftLockModal() {
  giftDials = [0, 0, 0, 0];
  document.getElementById("p3-gift-feedback").textContent = "";
  renderGiftDials();
  openModal("modal-p3-giftlock");
}

function renderGiftDials() {
  const wrap = document.getElementById("p3-gift-dials");
  wrap.innerHTML = "";
  giftDials.forEach((val, idx) => {
    const col = document.createElement("div");
    col.className = "dial-col";
    col.innerHTML = `
      <button type="button" class="dial-btn" data-dir="1">▲</button>
      <div class="dial-num" aria-label="${val}">${val}</div>
      <button type="button" class="dial-btn" data-dir="-1">▼</button>
    `;
    col.querySelectorAll(".dial-btn").forEach((b) => {
      b.onclick = () => {
        AudioEngine.click();
        const dir = Number(b.dataset.dir);
        giftDials[idx] = (giftDials[idx] + dir + 10) % 10;
        const numEl = col.querySelector(".dial-num");
        numEl.setAttribute("aria-label", String(giftDials[idx]));
        numEl.textContent = String(giftDials[idx]);
      };
    });
    wrap.appendChild(col);
  });
}

document.getElementById("btn-p3-gift-submit").addEventListener("click", () => {
  const code = giftDials.join("");
  const fb = document.getElementById("p3-gift-feedback");
  if (code === "5320") {
    AudioEngine.puzzleComplete();
    closeModal("modal-p3-giftlock");
    state.p3.giftUnlocked = true;
    state.p3.mapRevealed = true;
    addItem("neighborhood_map", "Bản đồ Khu Phố Tuyết");
    addItem("determination_soul", "Linh Hồn Quyết Tâm");
    saveState();
    // Phase 3 KHÔNG còn là kết thúc: mở hoạt cảnh tiết lộ Bản Đồ & Trái Tim Quyết Tâm -> sang Phase 4!
    if (typeof playFinalGiftSequence === "function") {
      playFinalGiftSequence(() => openP3GiftMapReveal());
    } else {
      openP3GiftMapReveal();
    }
  } else if (code === "6554") {
    AudioEngine.wrong();
    fb.textContent = "Bạn đã tìm đúng bốn con số gốc, nhưng quên áp dụng quy tắc trừ đi vị trí (-1, -2, -3, -4) trên Tấm Thẻ Bí Mật rồi!";
  } else {
    AudioEngine.wrong();
    fb.textContent = "Ổ khóa chưa mở... Hãy kiểm tra 4 con số gốc đã tìm được và áp dụng quy tắc trên Tấm Thẻ Bí Mật nhé!";
  }
});

// ==================== PHASE 3 -> PHASE 4: GIFT REVEAL (MAP + DETERMINATION SOUL) ====================
function openP3GiftMapReveal() {
  const modal = document.getElementById("modal-p3-map-reveal");
  if (!modal) {
    goToPhase("cutscene4", true);
    return;
  }
  const nameEl = document.getElementById("map-reveal-player-name");
  if (nameEl) nameEl.textContent = state.playerName || "bạn";
  const imgWrap = document.getElementById("map-reveal-scroll");
  if (imgWrap) {
    imgWrap.classList.remove("unfolded");
    void imgWrap.offsetWidth;
    setTimeout(() => imgWrap.classList.add("unfolded"), 80);
  }
  openModal("modal-p3-map-reveal");
}

const btnEnterPhase4 = document.getElementById("btn-enter-phase4");
if (btnEnterPhase4) {
  btnEnterPhase4.addEventListener("click", () => {
    AudioEngine.openLetter();
    closeModal("modal-p3-map-reveal");
    goToPhase("cutscene4");
  });
}
