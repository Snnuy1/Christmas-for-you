/* =========================================================================
   PUZZLE2.JS – Logic Căn phòng chung, Puzzle 2 (4 manh mối & Giải mã NOEL)
   ========================================================================= */

// ==================== PUZZLE 2 & 3: INTERACTIVE ROOM ====================
function setRoomDialog(speaker, message, actionButtons = []) {
  document.getElementById("room-dialog-speaker").textContent = speaker;
  document.getElementById("room-dialog-message").innerHTML = message;
  const wrap = document.getElementById("room-dialog-actions");
  wrap.innerHTML = "";
  actionButtons.forEach((btnCfg) => {
    const b = document.createElement("button");
    b.className = `btn btn-sm ${btnCfg.cls || "btn-primary"}`;
    b.innerHTML = btnCfg.icon ? `${sketchIcon(btnCfg.icon, 15)}<span>${btnCfg.label}</span>` : btnCfg.label;
    b.onclick = btnCfg.onClick;
    wrap.appendChild(b);
  });
}

/**
 * Cập nhật thanh mục tiêu (objective bar), các badge tiến trình và trạng thái hotspot.
 * @param {boolean} updateDialog - Chỉ ghi hộp thoại mặc định khi mới vào màn / chuyển giai đoạn;
 *   truyền `false` sau khi người chơi click vật thể để KHÔNG ghi đè mô tả món đồ vừa nhặt!
 */
function renderRoomState(updateDialog = true) {
  const objText = document.getElementById("room-objective-text");
  const pills = document.getElementById("room-objective-pills");
  pills.innerHTML = "";

  document.querySelectorAll("#christmasRoomSvg .hotspot").forEach((el) => {
    el.classList.remove("pulse-glow", "collected");
  });

  const musicBoxEl = document.getElementById("hotspot-musicbox");
  musicBoxEl.classList.toggle("hidden", !state.p3.drawerUnlocked);

  // Update brass lock & perspective sliding drawer state
  const lockClosed = document.getElementById("drawer-lock-closed");
  const lockOpen = document.getElementById("drawer-lock-open");
  if (lockClosed && lockOpen) {
    lockClosed.classList.toggle("hidden", state.p3.drawerUnlocked);
    lockOpen.classList.toggle("hidden", !state.p3.drawerUnlocked);
  }
  if (typeof RoomAnimator !== "undefined") {
    RoomAnimator.setDrawerOpen(Boolean(state.p3.drawerUnlocked));
  }

  if (state.phase === "puzzle2") {
    const c = state.p2.clues;
    const foundCount = Object.values(c).filter(Boolean).length;
    objText.innerHTML = `${sketchIcon("key", 18)}<span>Puzzle 2: Tìm đủ 4 manh mối & đọc ghi chú trên bàn viết (${foundCount}/4)</span>`;

    const pillItems = [
      { sprite: "scroll", label: "Ghi chú", ok: state.p2.readDesk },
      { sprite: "star", label: "Vật trang trí", ok: c.star },
      { sprite: "snowflake", label: "Lò sưởi", ok: c.snowflake },
      { sprite: "bell", label: "Cửa sổ", ok: c.bell },
      { sprite: "tree", label: "Kệ sách", ok: c.tree }
    ];
    pillItems.forEach((p) => {
      const sp = document.createElement("span");
      sp.className = "clue-pill" + (p.ok ? " found" : "");
      sp.innerHTML = `${sketchIcon(p.sprite, 14)}<span>${p.ok ? "✓ " : ""}${p.label}</span>`;
      pills.appendChild(sp);
    });

    const optCount = state.p2.optionals ? Object.values(state.p2.optionals).filter(Boolean).length : 0;
    if (optCount > 0) {
      const optSp = document.createElement("span");
      optSp.className = "clue-pill" + (optCount === 4 ? " found" : "");
      optSp.innerHTML = `${sketchIcon("sparkle", 14)}<span>Chuyện nhỏ: ${optCount}/4</span>`;
      pills.appendChild(optSp);
    }

    if (!state.p2.readDesk) document.getElementById("hotspot-desk-p2").classList.add("pulse-glow");
    if (c.star) document.getElementById("hotspot-tree-p2").classList.add("collected");
    if (c.snowflake) document.getElementById("hotspot-fireplace-p2").classList.add("collected");
    if (c.bell) document.getElementById("hotspot-window-p2").classList.add("collected");
    if (c.tree) document.getElementById("hotspot-bookshelf-p2").classList.add("collected");

    if (updateDialog) {
      if (foundCount === 4 && state.p2.readDesk) {
        setRoomDialog(
          "Đã tìm đủ manh mối!",
          `Bạn đã thu thập đủ cả 4 mảnh giấy và đọc hướng dẫn sắp xếp. Hãy ghép 4 ký tự lại để giải mã mật thư!`,
          [{ icon: "key", label: "Đã đủ 4 manh mối – Tiến hành giải mã", cls: "btn-primary", onClick: openP2DecodeModal }]
        );
      } else if (!state.p2.readDesk) {
        setRoomDialog(
          "Căn Phòng Giáng Sinh",
          `Trên <strong>bàn viết thư</strong> có một bức thư bị xé dở và một tờ ghi chú. Hãy nhấp vào bàn viết thư hoặc khám phá các khu vực xung quanh.`
        );
      } else {
        setRoomDialog(
          "Căn Phòng Giáng Sinh",
          `Hãy tiếp tục khám phá căn phòng để tìm đủ 4 mảnh giấy manh mối (${foundCount}/4).`
        );
      }
    }
  } else if (state.phase === "puzzle3") {
    const s = state.p3.stage;
    if (s === 1) {
      objText.innerHTML = `${sketchIcon("lock", 18)}<span>Puzzle 3 (Giai đoạn 1/4): Mở chiếc ngăn kéo bị khóa trên bàn viết</span>`;
      document.getElementById("hotspot-drawer").classList.add("pulse-glow");
      pills.innerHTML = `<span class="clue-pill">${sketchIcon("lock", 14)}<span>Ngăn kéo đang khóa</span></span>`;
      if (updateDialog) {
        setRoomDialog(
          "Giai đoạn 1 – The Locked Drawer",
          `Ngăn kéo trên bàn viết thư đang bị khóa bằng một câu đố phản chiếu. Hãy nhấp vào ngăn kéo để giải mã.`,
          [{ icon: "unlock", label: "Mở ngăn kéo", cls: "btn-primary", onClick: openP3DrawerModal }]
        );
      }
    } else if (s === 2) {
      objText.innerHTML = `${sketchIcon("musicbox", 18)}<span>Puzzle 3 (Giai đoạn 2/4): Giải mã Chiếc Hộp Nhạc Cổ Điển</span>`;
      document.getElementById("hotspot-musicbox").classList.add("pulse-glow");
      pills.innerHTML = `<span class="clue-pill found">✓ Đã mở ngăn kéo</span><span class="clue-pill">${sketchIcon("musicbox", 14)}<span>Hộp nhạc tua ngược</span></span>`;
      if (updateDialog) {
        setRoomDialog(
          "Giai đoạn 2 – The Forgotten Melody",
          `Chiếc hộp nhạc cổ điển đã đặt trên bàn viết. Hãy nhấp vào hộp nhạc và lắng nghe kỹ lời nhắn khắc trên nắp hộp.`,
          [{ icon: "music", label: "Mở Hộp Nhạc", cls: "btn-primary", onClick: openP3MusicBoxModal }]
        );
      }
    } else if (s === 3 || s === 4) {
      const n = state.p3.numbers;
      const count = Object.values(n).filter(Boolean).length;
      if (count === 4 && state.p3.stage === 3) {
        state.p3.stage = 4;
        saveState();
      }

      if (state.p3.stage === 3) {
        // KHÔNG bật pulse-glow ở Giai đoạn 3 để người chơi tự quan sát & nhớ 4 biểu tượng quen thuộc!
        objText.innerHTML = `${sketchIcon("sparkle", 18)}<span>Puzzle 3 (Giai đoạn 3/4): Tự tìm 4 con số ẩn sau 4 biểu tượng quen thuộc (${count}/4)</span>`;
        if (updateDialog) {
          setRoomDialog(
            "Giai đoạn 3 – The Hidden Numbers",
            `<em>"Những con số thật không bao giờ hiện rõ ngay lập tức. Hãy tự tìm bốn con số ẩn sau bốn biểu tượng quen thuộc trong căn phòng này."</em><br>
            (Mở <strong>Túi đồ → Tấm thẻ bí mật</strong> bất cứ lúc nào để đọc lại quy tắc giải mã.)`
          );
        }
      } else {
        objText.innerHTML = `${sketchIcon("gift", 18)}<span>Puzzle 3 (Giai đoạn 4/4): Giải mã & mở khóa Chiếc Hộp Quà Cuối Cùng!</span>`;
        document.getElementById("hotspot-giftbox").classList.add("pulse-glow");
        if (updateDialog) {
          setRoomDialog(
            "Giai đoạn 4 – The Final Lock",
            `Bạn đã tìm đủ 4 con số gốc! Hãy áp dụng quy tắc trừ đi vị trí (<strong>-1, -2, -3, -4</strong>) trên <strong>Tấm Thẻ Bí Mật</strong> rồi mở khóa chiếc hộp quà dưới cây thông.`,
            [{ icon: "unlock", label: "Đã đủ 4 số ẩn – Mở khóa hộp quà", cls: "btn-gold", onClick: openP3GiftLockModal }]
          );
        }
      }

      // Hiển thị 4 con số gốc đã tìm thấy (6, 5, 5, 4) – tuyệt đối không tự trừ sẵn đáp án!
      [
        { sprite: "star", val: n.star ? "6" : "?", ok: n.star },
        { sprite: "snowflake", val: n.snowflake ? "5" : "?", ok: n.snowflake },
        { sprite: "bell", val: n.bell ? "5" : "?", ok: n.bell },
        { sprite: "tree", val: n.tree ? "4" : "?", ok: n.tree }
      ].forEach((p) => {
        const sp = document.createElement("span");
        sp.className = "clue-pill" + (p.ok ? " found" : "");
        sp.innerHTML = `${sketchIcon(p.sprite, 14)}<span>${p.val}</span>`;
        pills.appendChild(sp);
      });
    }
  }
}

// Room Tooltip on Hover (with Smart Viewport Edge Clamping)
const roomViewport = document.getElementById("room-viewport");
const roomTooltip = document.getElementById("room-tooltip");
document.querySelectorAll("#christmasRoomSvg .hotspot").forEach((el) => {
  el.addEventListener("mousemove", (e) => {
    const rect = roomViewport.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    roomTooltip.textContent = el.dataset.label || "";
    roomTooltip.style.left = `${x}px`;
    roomTooltip.style.top = `${y}px`;
    const tx = x > rect.width * 0.72 ? "-100%" : (x < rect.width * 0.28 ? "0%" : "-50%");
    const ty = y < 42 ? "28%" : "-125%";
    roomTooltip.style.transform = `translate(${tx}, ${ty})`;
    roomTooltip.classList.add("visible");
  });
  el.addEventListener("mouseleave", () => {
    roomTooltip.classList.remove("visible");
  });
  el.addEventListener("click", (e) => {
    if (typeof InteractionFX !== "undefined") InteractionFX.roomClickBurst(e);
  });
});

// Room Hotspot Click Handlers (Puzzle 2)
document.getElementById("hotspot-desk-p2").addEventListener("click", () => {
  AudioEngine.openLetter();
  if (state.phase === "puzzle2") {
    state.p2.readDesk = true;
    addItem("p2_note", "Ghi chú bàn viết thư");
    saveState();
    const foundCount = Object.values(state.p2.clues).filter(Boolean).length;
    setRoomDialog(
      "Bàn Viết Thư",
      `<em>"Món quà của bạn đang được cất ở một nơi rất gần. Nhưng trước tiên, hãy tìm đủ những gì tôi đã để lại..."</em><br>
      <strong>Ghi chú bên cạnh:</strong> "Có bốn manh mối đang chờ được tìm thấy. Hãy bắt đầu từ <strong>vật trang trí trên cây thông</strong> (mang biểu tượng ngôi sao), tiếp theo là <strong>bông tuyết</strong>, sau đó là <strong>tiếng chuông</strong> và cuối cùng là <strong>cây thông</strong>."`,
      foundCount === 4
        ? [{ icon: "key", label: "Đã đủ 4 manh mối – Tiến hành giải mã", cls: "btn-primary", onClick: openP2DecodeModal }]
        : []
    );
    // updateDialog = false: giữ nguyên nội dung bàn viết, không ghi đè hộp thoại!
    renderRoomState(false);
  } else {
    setRoomDialog(
      "Bàn Viết Thư",
      `Tờ ghi chú cũ vẫn nằm trên bàn: <em>"Hãy bắt đầu từ vật trang trí trên cây thông (mang biểu tượng ngôi sao), tiếp theo là bông tuyết, sau đó là tiếng chuông và cuối cùng là cây thông."</em>`
    );
  }
});

function collectP2Clue(key, itemId, label, speaker, desc) {
  if (state.phase !== "puzzle2") {
    AudioEngine.click();
    setRoomDialog(speaker, `Bạn đã tìm thấy manh mối chữ cái ở đây trong Puzzle 2 rồi. Hãy chú ý các biểu tượng khác cho Puzzle 3!`);
    return;
  }
  if (!state.p2.clues[key]) {
    state.p2.clues[key] = true;
    AudioEngine.collect();
    addItem(itemId, label);
    saveState();
  } else {
    AudioEngine.click();
  }
  const foundCount = Object.values(state.p2.clues).filter(Boolean).length;
  const readyToDecode = foundCount === 4 && state.p2.readDesk;
  setRoomDialog(
    speaker,
    desc,
    readyToDecode
      ? [{ icon: "key", label: "Đã đủ 4 manh mối – Tiến hành giải mã", cls: "btn-primary", onClick: openP2DecodeModal }]
      : []
  );
  // updateDialog = false: giữ nguyên mô tả món đồ cuối cùng vừa nhặt để người chơi đọc kỹ!
  renderRoomState(false);
}

document.getElementById("hotspot-tree-p2").addEventListener("click", () => {
  collectP2Clue("star", "clue_star", "Manh mối Vật trang trí (N)", "Vật Trang Trí Trên Cây Thông",
    `Bên trong <strong>vật trang trí đặc biệt trên cây thông</strong> có giấu một mảnh giấy nhỏ khắc dấu ngôi sao, đi kèm chữ cái <strong>N</strong>.`);
});

document.getElementById("hotspot-fireplace-p2").addEventListener("click", () => {
  collectP2Clue("snowflake", "clue_snowflake", "Manh mối Bông tuyết (O)", "Chiếc Tất Bên Lò Sưởi",
    `Thò tay vào chiếc tất Giáng sinh ấm áp, bạn lấy ra một mảnh giấy: biểu tượng <strong>Bông tuyết</strong> đi kèm chữ cái <strong>O</strong>.`);
});

document.getElementById("hotspot-window-p2").addEventListener("click", () => {
  collectP2Clue("bell", "clue_bell", "Manh mối Chiếc chuông (E)", "Cửa Sổ Kính Tuyết",
    `Chạm nhẹ lên lớp sương tuyết trên cửa kính, một mảnh giấy kẹp ở khung gỗ hiện ra: biểu tượng <strong>Chiếc chuông</strong> đi kèm chữ cái <strong>E</strong>.`);
});

document.getElementById("hotspot-bookshelf-p2").addEventListener("click", () => {
  collectP2Clue("tree", "clue_tree", "Manh mối Cây thông (L)", "Kệ Sách Cổ Điển",
    `Mở quyển sách bìa đỏ nổi bật trên kệ, một mảnh giấy rơi ra: biểu tượng <strong>Cây thông</strong> đi kèm chữ cái <strong>L</strong>.`);
});

// ==================== OPTIONAL ROOM ENVIRONMENTAL STORYTELLING ====================
function inspectRoomStoryProp(key, elId, speaker, message) {
  AudioEngine.click();
  if (!state.p2.optionals) state.p2.optionals = { globe: false, tea: false, fire: false, candle: false };
  const isFirst = !state.p2.optionals[key];
  state.p2.optionals[key] = true;
  saveState();
  const el = document.getElementById(elId);
  if (el) {
    el.style.transition = "transform 0.25s ease";
    el.style.transformOrigin = "center";
    el.style.transformBox = "fill-box";
    el.style.transform = "scale(1.09) rotate(-3deg)";
    setTimeout(() => { el.style.transform = ""; }, 280);
  }
  const doneCount = Object.values(state.p2.optionals).filter(Boolean).length;
  if (isFirst) showToast(`Khám phá mẩu chuyện nhỏ (${doneCount}/4)`);
  setRoomDialog(speaker, message);
  renderRoomState(false);
}

const optGlobe = document.getElementById("snow_globe");
if (optGlobe) {
  optGlobe.addEventListener("click", () => {
    inspectRoomStoryProp(
      "globe", "snow_globe", "Quả Cầu Tuyết Thủy Tinh",
      `Bạn khẽ lắc quả cầu tuyết nhỏ trên kệ sách — những hạt tuyết li ti xoay tròn quanh cây thông bé xíu bên trong. Dưới đế gỗ có dòng chữ mờ: <em>"Dù mùa đông ngoài kia có lạnh đến đâu, trong căn phòng nhỏ này vẫn luôn có tuyết rơi thật êm."</em> (Khám phá tùy chọn)`
    );
  });
}

const optTea = document.getElementById("teacup_on_books");
if (optTea) {
  optTea.addEventListener("click", () => {
    inspectRoomStoryProp(
      "tea", "teacup_on_books", "Tách Trà Gốm Ấm",
      `Một tách trà quế gừng đặt gọn trên chồng sách cũ, hương thơm dịu nhẹ vẫn còn phảng phất. Hình như người viết thư đã thức rất khuya bên tách trà này để chuẩn bị từng món quà nhỏ cho bạn. (Khám phá tùy chọn)`
    );
  });
}

const optFire = document.getElementById("fireplace-flames");
if (optFire) {
  optFire.addEventListener("click", () => {
    inspectRoomStoryProp(
      "fire", "fireplace-flames", "Ngọn Lửa Trong Lò Sưởi",
      `Tiếng củi nổ lách tách dịu nhẹ. Hơi ấm từ lò sưởi lan ra khắp tấm thảm đỏ — giống hệt cảm giác bình yên mỗi khi ta trở về một nơi thật sự thuộc về mình. (Khám phá tùy chọn)`
    );
  });
}

const optCandle = document.getElementById("desk-candle");
if (optCandle) {
  optCandle.addEventListener("click", () => {
    inspectRoomStoryProp(
      "candle", "desk-candle", "Ngọn Nến Đồng Trên Bàn Viết",
      `Ngọn lửa nhỏ khẽ rung rinh khi bạn đến gần. Giọt sáp đỏ còn vương nhẹ cạnh chân nến — có lẽ chính ngọn lửa này đã nung chảy dấu sáp niêm phong cho một bức thư vô cùng đặc biệt. (Khám phá tùy chọn)`
    );
  });
}

// ==================== PUZZLE 2 DECODE MODAL ====================
function setupAutoAdvanceInputs(containerSelector) {
  const inputs = Array.from(document.querySelectorAll(`${containerSelector} .code-char-input`));
  inputs.forEach((inp, idx) => {
    inp.value = "";
    inp.oninput = () => {
      inp.value = inp.value.replace(/[^a-zA-Z]/g, "").toUpperCase().slice(0, 1);
      if (inp.value && idx < inputs.length - 1) inputs[idx + 1].focus();
    };
    inp.onkeydown = (e) => {
      if (e.key === "Backspace" && !inp.value && idx > 0) inputs[idx - 1].focus();
    };
  });
  setTimeout(() => inputs[0] && inputs[0].focus(), 80);
}

function openP2DecodeModal() {
  document.getElementById("p2-decode-feedback").textContent = "";
  setupAutoAdvanceInputs("#p2-code-slots");
  openModal("modal-p2-decode");
}

document.getElementById("btn-p2-submit").addEventListener("click", () => {
  const code = Array.from(document.querySelectorAll("#p2-code-slots .code-char-input"))
    .map((i) => i.value.trim().toUpperCase()).join("");
  const fb = document.getElementById("p2-decode-feedback");
  if (code === "NOEL") {
    AudioEngine.puzzleComplete();
    closeModal("modal-p2-decode");
    state.p2.solved = true;
    addItem("christmas_clue", "Christmas Clue (NOEL)");
    saveState();
    goToPhase("cutscene3");
  } else {
    AudioEngine.wrong();
    fb.textContent = "Chưa đúng thứ tự rồi! Hãy kiểm tra lại tờ ghi chú trên bàn viết thư nhé.";
  }
});
