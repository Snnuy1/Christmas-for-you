/* =========================================================================
   PHASE5-GARDEN.JS – Chương V: Khu Vườn Giáng Sinh Tĩnh Lặng (Beyond The Gate)
   v7.1 Polish:
   • Reconstructed Modular Hand-Drawn Carved Stone Pedestals (stone_pedestal.png)
     completely independent from Displayed Objects (gramophone_prop.png,
     special_ornament.png, music_box.png) with TRUE aspect-ratio preservation
     (ZERO cropping, ZERO squishing, grounded tabletop contact shadows!)
   • Moved Wooden Garden Bench UPWARD completely OFF the West stepping-stone path
   • Removed redundant bottom-left Plaza Lamp (356, 446) — clean 2-left / 2-right
     lighting symmetry with ZERO leftover shadow or glow
   • Added window.Phase5Inspector for strict Acceptance Tests C, D, E, F
   ========================================================================= */

const Phase5Garden = (() => {
  const VIEW_W = 1040;
  const VIEW_H = 585;

  // 100% Independent Modular OMORI Assets over bare garden_ground.jpg
  const IMG_SOURCES = {
    ground: "assets/garden/garden_ground.jpg",
    grandTree: "assets/world/props/grand_tree.png",
    bench: "assets/garden/garden_bench.png",
    letterTable: "assets/garden/letter_table.png",
    // Separate Carved Stone Pedestal & Independent Displayed Keepsake Objects!
    stonePedestal: "assets/garden/stone_pedestal.png",
    gramophoneProp: "assets/garden/gramophone_prop.png",
    ornamentProp: "assets/room/objects/christmas_tree/special_ornament.png",
    musicBoxProp: "assets/room/objects/desk/music_box.png",
    lamp: "assets/world/props/street_lamp.png"
  };

  const imgs = {};
  let imgsLoaded = false;

  const inspectorFlags = {
    pedestalsVisible: true,
    displayedObjectsVisible: true
  };

  function preloadAssets() {
    if (imgsLoaded) return;
    imgsLoaded = true;
    Object.entries(IMG_SOURCES).forEach(([k, src]) => {
      const im = new Image();
      im.src = src;
      imgs[k] = im;
    });
  }

  // Solid garden boundaries & obstacle footprints (West stepping-stone path y=260..340 is 100% CLEAR!)
  const COLLIDERS = [
    { id: "bound_n", x: 0, y: 0, w: VIEW_W, h: 68 },
    { id: "bound_s", x: 0, y: VIEW_H - 34, w: VIEW_W, h: 34 },
    { id: "bound_w", x: 0, y: 0, w: 60, h: VIEW_H },
    { id: "bound_e", x: VIEW_W - 60, y: 0, w: 60, h: VIEW_H },
    { id: "col_tree", x: 486, y: 274, w: 68, h: 42 },  // Central Grand Tree trunk
    { id: "col_bench", x: 164, y: 196, w: 120, h: 36 }, // Wooden Garden Bench moved NORTH off West path!
    { id: "col_table", x: 605, y: 312, w: 68, h: 44 }   // Letter Table
  ];

  // Independent Plaza Street Lamps (REMOVED redundant bottom-left lamp (356, 446)!
  // Leaves 3 Plaza Lamps + 1 SW Keepsake Lamp = perfectly balanced 2 left / 2 right!)
  const PLAZA_LAMPS = [
    { id: "lamp_nw", x: 356, y: 196 },
    { id: "lamp_ne", x: 684, y: 196 },
    { id: "lamp_se", x: 684, y: 446 }
  ];

  // 3 Modular Carved Stone Pedestal + Independent Displayed Object Keepsakes
  const PEDESTAL_SHRINED_ITEMS = [
    {
      id: "keepsake_p1",
      inspectedKey: "gramophone",
      x: 295, y: 184,
      pedW: 70, pedH: 76,
      objImgKey: "gramophoneProp",
      objMaxW: 52, objMaxH: 64,
      objOffsetY: 3, // snugly seated on snow-stone tabletop
      glowColor: "rgba(255, 226, 128, 0.42)"
    },
    {
      id: "keepsake_p2",
      inspectedKey: "ornament",
      x: 750, y: 184,
      pedW: 70, pedH: 76,
      objImgKey: "ornamentProp",
      objMaxW: 44, objMaxH: 54,
      objOffsetY: 2,
      glowColor: "rgba(255, 154, 166, 0.40)"
    },
    {
      id: "keepsake_p3",
      inspectedKey: "musicbox",
      x: 765, y: 478,
      pedW: 70, pedH: 76,
      objImgKey: "musicBoxProp",
      objMaxW: 56, objMaxH: 58,
      objOffsetY: 4,
      glowColor: "rgba(158, 224, 192, 0.40)"
    }
  ];

  const TREE_BULBS = [
    { x: 468, y: 266, c: "#ffe484", tier: 0 }, { x: 500, y: 274, c: "#ff9ca6", tier: 0 },
    { x: 536, y: 272, c: "#9ee0c0", tier: 0 }, { x: 572, y: 264, c: "#ffe484", tier: 0 },
    { x: 478, y: 228, c: "#9ee0c0", tier: 1 }, { x: 514, y: 234, c: "#ffe484", tier: 1 },
    { x: 554, y: 226, c: "#ff9ca6", tier: 1 },
    { x: 492, y: 188, c: "#ff9ca6", tier: 2 }, { x: 522, y: 194, c: "#ffe484", tier: 2 },
    { x: 548, y: 186, c: "#9ee0c0", tier: 2 },
    { x: 504, y: 152, c: "#ffe484", tier: 3 }, { x: 536, y: 150, c: "#ff9ca6", tier: 3 },
    { x: 520, y: 112, c: "#fff2a8", tier: 4, isStar: true }
  ];

  function getMemorySummaryFromP1() {
    if (!state.p1 || !state.p1.choices || !state.p1.choices.length || typeof PUZZLE1_SONGS_CONFIG === "undefined") {
      return "những bản nhạc khuya dịu êm";
    }
    const lastIdx = Math.min(4, state.p1.choices.length - 1);
    const r = PUZZLE1_SONGS_CONFIG[lastIdx];
    const song = r && r.songs.find((s) => s.option === state.p1.choices[lastIdx]);
    return song ? `<strong>"${escapeHtml(song.title)}"</strong>` : "giai điệu cuối cùng trước khi ngủ";
  }

  function getInteractables() {
    return [
      {
        id: "central_tree",
        x: 520, y: 318, r: 92,
        title: "Cây Thông Trung Tâm Khu Vườn",
        badge: () => state.p5.treeLit ? "✦ Ngắm ánh đèn cây thông" : "✦ Thắp sáng Cây Thông Cuối Cùng",
        action: interactCentralTree
      },
      {
        id: "letter_table",
        x: 638, y: 356, r: 78,
        title: "Chiếc Bàn Gỗ & Bức Thư Giáng Sinh",
        badge: () => state.p5.treeLit ? "♥ Mở Bức Thư Cuối Cùng!" : "Chờ cây thông thắp sáng...",
        action: interactLetterTable
      },
      {
        id: "garden_bench",
        x: 224, y: 246, r: 74,
        title: "Chiếc Ghế Gỗ Yên Tĩnh",
        badge: () => "Ngồi nghỉ một chút",
        action: interactBench
      },
      {
        id: "keepsake_p1",
        x: 295, y: 184, r: 68,
        title: "Ký Ức Chương I — Máy Hát Cổ",
        badge: () => "Lắng nghe dư âm",
        action: interactKeepsakeP1
      },
      {
        id: "keepsake_p2",
        x: 750, y: 184, r: 68,
        title: "Ký Ức Chương II — Quả Châu NOEL",
        badge: () => "Chạm quả châu",
        action: interactKeepsakeP2
      },
      {
        id: "keepsake_p3",
        x: 765, y: 478, r: 68,
        title: "Ký Ức Chương III — Hộp Nhạc Kỷ Niệm",
        badge: () => "Nghe hộp nhạc",
        action: interactKeepsakeP3
      },
      {
        id: "keepsake_p4",
        x: 280, y: 468, r: 68,
        title: "Ký Ức Chương IV — Đèn Lồng Khu Phố",
        badge: () => "Sưởi ấm tay",
        action: interactKeepsakeP4
      },
      {
        id: "secret_starflower",
        x: 878, y: 256, r: 54,
        title: "Đốm Sáng Hoa Tuyết (Bí mật)",
        badge: () => "✦ Chạm ánh sao",
        action: interactStarflower
      }
    ];
  }

  // ==================== EMOTIONAL INTERACTIONS & CALLBACKS ====================
  let lightProgress = 0;
  let lightingNow = false;

  function markInspected(key) {
    if (!state.p5.inspected[key]) {
      state.p5.inspected[key] = true;
      saveState();
      updateP5HUD();
    }
  }

  function interactBench() {
    AudioEngine.click();
    markInspected("bench");
    spawnBurst(224, 210, "#ffe4a8", 10);
    setP5Dialog(
      "Chiếc Ghế Gỗ Giữa Đêm Tuyết",
      `Bạn khẽ dừng lại bên chiếc ghế gỗ phủ tuyết bên thảm cỏ phía Bắc lối đi. Giữa không gian tĩnh lặng chỉ nghe tiếng tuyết rơi rất nhẹ...<br>
      <em>"Nếu ${escapeHtml(state.playerName || "cậu")} đã đi một quãng đường dài đến tận đây, hãy thở thật chậm và tận hưởng khoảnh khắc yên bình này một chút nhé."</em>`
    );
  }

  function interactKeepsakeP1() {
    AudioEngine.collect();
    markInspected("gramophone");
    spawnBurst(295, 130, "#ffd97d", 14);
    setP5Dialog(
      "Ký Ức Chương I — Giai Điệu Đêm Khuya",
      `Chiếc máy hát đồng đặt trên bệ đá khẽ xoay một vòng, gợi lại dư âm của ${getMemorySummaryFromP1()} mà ${escapeHtml(state.playerName || "bạn")} đã lắng nghe ở đầu hành trình. Từng nốt nhạc như hòa vào làn tuyết bay lơ lửng.`
    );
  }

  function interactKeepsakeP2() {
    AudioEngine.collect();
    markInspected("ornament");
    spawnBurst(750, 130, "#ff9ca6", 14);
    setP5Dialog(
      "Ký Ức Chương II — Căn Phòng Đầy Hơi Ấm",
      `Quả châu đỏ viền hoa tuyết vàng đặt trang trọng trên bệ đá lấp lánh dưới ánh trăng, phản chiếu bốn chữ cái <strong>N - O - E - L</strong> mà bạn đã tỉ mỉ gom nhặt từ cây thông, lò sưởi, khung cửa sổ tuyết và kệ sách.`
    );
  }

  function interactKeepsakeP3() {
    AudioEngine.collect();
    markInspected("musicbox");
    spawnBurst(765, 425, "#9ee0c0", 14);
    setP5Dialog(
      "Ký Ức Chương III — Chiếc Hộp Nhạc & Tấm Bản Đồ",
      `Hộp nhạc gỗ cổ điển trên bệ đá khẽ ngân lên ba nốt trong veo. Nhờ mở khóa <strong>5320</strong>, bạn đã nhận ra món quà thật sự không nằm trong chiếc hộp — mà chính là cả chuyến đi đêm nay.`
    );
  }

  function interactKeepsakeP4() {
    AudioEngine.collect();
    markInspected("lantern");
    spawnBurst(280, 445, "#ffe484", 14);
    setP5Dialog(
      "Ký Ức Chương IV — Ánh Đèn Khu Phố Tuyết",
      `Ngọn lửa nhỏ trong chiếc đèn đường gợi nhớ Tiệm Bánh Lòng Tốt, Phòng Đồng Hồ Kiên Nhẫn, Xưởng Vẽ Dũng Cảm và cả khu phố đã dẫn lối cho bạn bước qua Cổng Giáng Sinh.`
    );
  }

  function interactStarflower() {
    AudioEngine.puzzleComplete();
    markInspected("starflower");
    spawnBurst(878, 252, "#fff2a8", 22);
    setP5Dialog(
      "Bí Mật Nhỏ — Bông Hoa Tuyết Ánh Sao",
      `Khi Linh Hồn Đỏ chạm nhẹ vào khóm tuyết lấp lánh bên tường đá, hàng chục đốm sáng vàng ấm khẽ bay lên như đom đóm giữa mùa đông! <em>"Chúc ${escapeHtml(state.playerName || "bạn")} luôn giữ được sự tò mò dịu dàng như thế này nhé."</em>`
    );
  }

  function interactCentralTree() {
    if (state.p5.treeLit) {
      AudioEngine.collect();
      spawnBurst(520, 125, "#fff2a8", 20);
      setP5Dialog(
        "Cây Thông Giáng Sinh Rực Sáng",
        `Ánh đèn vàng ấm từ cây thông lớn phủ khắp khu vườn tĩnh lặng. Hãy bước đến <strong>chiếc bàn gỗ nhỏ bên phải cây thông</strong> để mở <strong>Bức Thư Giáng Sinh</strong> dành riêng cho ${escapeHtml(state.playerName || "bạn")}!`,
        [{ icon: "letter_heart", label: "Mở Bức Thư Giáng Sinh", cls: "btn-primary", onClick: openFinalLetterFromGarden }]
      );
      return;
    }
    if (lightingNow) return;
    lightingNow = true;
    AudioEngine.puzzleComplete();
    state.p5.treeLit = true;
    addItem("garden_star_light", "Ánh Sao Khu Vườn");
    saveState();
    updateP5HUD();

    setP5Dialog(
      "✦ The Last Christmas Light — Ánh Sáng Cuối Cùng",
      `Từng tầng đèn trên cây thông lớn lần lượt bừng sáng từ gốc lên đến ngôi sao vàng trên đỉnh... Tuyết rơi chậm lại, cả khu vườn ngập tràn hơi ấm Giáng sinh.`
    );

    [0, 1, 2, 3, 4].forEach((tier, i) => {
      setTimeout(() => {
        if (i < 4) AudioEngine.collect();
        else AudioEngine.openLetter();
        TREE_BULBS.filter((b) => b.tier === tier).forEach((b) => {
          spawnBurst(b.x, b.y, b.c, b.isStar ? 32 : 12);
        });
      }, i * 420);
    });

    setTimeout(() => {
      lightingNow = false;
      spawnBurst(638, 318, "#ffe484", 24);
      setP5Dialog(
        "Bức Thư Cuối Cùng Đã Hiện Ra!",
        `Dưới tán cây thông sáng rực, <strong>chiếc bàn gỗ bên phải</strong> vừa tỏa ánh sáng ấm áp — trên bàn là <strong>Bức Thư Giáng Sinh</strong> niêm phong sáp đỏ chờ riêng ${escapeHtml(state.playerName || "bạn")}. Hãy bước tới chiếc bàn để mở thư!`,
        [{ icon: "letter_heart", label: "Đến mở Bức Thư Giáng Sinh", cls: "btn-gold", onClick: openFinalLetterFromGarden }]
      );
    }, 2200);
  }

  function interactLetterTable() {
    if (!state.p5.treeLit) {
      AudioEngine.click();
      setP5Dialog(
        "Chiếc Bàn Gỗ Dưới Gốc Thông",
        `Một chiếc bàn gỗ tròn đặt ngay cạnh gốc cây thông lớn, bên trên có một chiếc đèn nhỏ và một phong bì đang chìm trong ánh chạng vạng. Hãy thử đến <strong>thắp sáng Cây Thông Trung Tâm</strong> trước nhé!`
      );
      return;
    }
    openFinalLetterFromGarden();
  }

  function openFinalLetterFromGarden() {
    AudioEngine.openLetter();
    state.p5.letterReached = true;
    state.p5.completed = true;
    state.gameCompleted = true;
    saveState();
    spawnBurst(638, 318, "#fff2a8", 30);
    setTimeout(() => goToPhase("final"), 450);
  }

  function setP5Dialog(speaker, htmlMsg, actions = []) {
    const sp = document.getElementById("p5-dialog-speaker");
    const ms = document.getElementById("p5-dialog-message");
    const ac = document.getElementById("p5-dialog-actions");
    if (sp) sp.textContent = speaker;
    if (ms) ms.innerHTML = htmlMsg;
    if (ac) {
      ac.innerHTML = "";
      actions.forEach((btnCfg) => {
        const b = document.createElement("button");
        b.className = `btn btn-sm ${btnCfg.cls || "btn-primary"}`;
        b.innerHTML = btnCfg.icon ? `${sketchIcon(btnCfg.icon, 15)}<span>${btnCfg.label}</span>` : btnCfg.label;
        b.onclick = btnCfg.onClick;
        ac.appendChild(b);
      });
    }
  }

  function updateP5HUD() {
    const objEl = document.getElementById("p5-objective-text");
    const pillsEl = document.getElementById("p5-objective-pills");
    const memCount = Object.values(state.p5.inspected || {}).filter(Boolean).length;
    if (objEl) {
      objEl.innerHTML = state.p5.treeLit
        ? `${sketchIcon("letter_heart", 18)}<span>Phase 5: Cây thông đã rực sáng! Hãy bước đến chiếc bàn gỗ bên phải để mở Bức Thư Giáng Sinh.</span>`
        : `${sketchIcon("tree", 18)}<span>Phase 5: Khám phá Khu Vườn Giáng Sinh Tĩnh Lặng & thắp sáng Cây Thông Trung Tâm</span>`;
    }
    if (pillsEl) {
      pillsEl.innerHTML = `
        <span class="clue-pill${memCount > 0 ? " found" : ""}">✦ Ký ức đã chạm: ${memCount}/6</span>
        <span class="clue-pill${state.p5.treeLit ? " found" : ""}">${state.p5.treeLit ? "✓ " : ""}Cây Thông Sáng</span>
        <span class="clue-pill${state.p5.letterReached ? " found" : ""}">${state.p5.letterReached ? "✓ " : ""}Bức Thư Cuối</span>
      `;
    }
  }

  // ==================== REAL-TIME GARDEN ENGINE ====================
  let canvas = null;
  let ctx = null;
  let rafId = null;
  let running = false;
  let lastTs = 0;

  const player = { x: 520, y: 505, vx: 0, vy: 0, r: 16 };
  const keys = new Set();
  const dpadState = { up: false, down: false, left: false, right: false };
  const trail = [];
  const particles = [];
  const snowFlakes = Array.from({ length: 85 }, () => ({
    x: Math.random() * VIEW_W,
    y: Math.random() * VIEW_H,
    r: 1.4 + Math.random() * 2.4,
    vy: 16 + Math.random() * 24,
    vx: -8 + Math.random() * 16,
    phase: Math.random() * Math.PI * 2
  }));

  let nearbyTarget = null;
  let eventsBound = false;

  function spawnBurst(x, y, color, count = 14) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 30 + Math.random() * 80;
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 22,
        life: 0.7 + Math.random() * 0.55,
        maxLife: 1.25,
        r: 2.5 + Math.random() * 3.5,
        color
      });
    }
  }

  function isModalOpen() {
    return !!document.querySelector(".modal-backdrop:not(.hidden)");
  }

  function bindEventsOnce() {
    if (eventsBound) return;
    eventsBound = true;

    window.addEventListener("keydown", (e) => {
      if (!running || isModalOpen()) return;
      const code = e.code;
      if (["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(code)) {
        e.preventDefault();
        keys.add(code);
      } else if (code === "Space" || code === "KeyE" || code === "Enter") {
        if (nearbyTarget) {
          e.preventDefault();
          nearbyTarget.action();
        }
      }
    });

    window.addEventListener("keyup", (e) => keys.delete(e.code));
    window.addEventListener("blur", () => {
      keys.clear();
      dpadState.up = dpadState.down = dpadState.left = dpadState.right = false;
    });

    const cEl = document.getElementById("phase5Canvas");
    if (cEl) {
      cEl.addEventListener("click", (e) => {
        if (!running || isModalOpen()) return;
        const rect = cEl.getBoundingClientRect();
        const wx = ((e.clientX - rect.left) / rect.width) * VIEW_W;
        const wy = ((e.clientY - rect.top) / rect.height) * VIEW_H;
        for (const it of getInteractables()) {
          if (Math.hypot(wx - it.x, wy - it.y) <= it.r + 34) {
            if (Math.hypot(player.x - it.x, player.y - it.y) <= it.r + 60) {
              it.action();
            } else {
              AudioEngine.click();
              showToast(`Hãy đưa Linh Hồn Đỏ lại gần "${it.title}"!`);
            }
            return;
          }
        }
      });
    }

    document.querySelectorAll("#p5-dpad [data-dir]").forEach((btn) => {
      const dir = btn.dataset.dir;
      const on = (e) => { e.preventDefault(); dpadState[dir] = true; btn.classList.add("pressed"); };
      const off = (e) => { e.preventDefault(); dpadState[dir] = false; btn.classList.remove("pressed"); };
      btn.addEventListener("pointerdown", on);
      btn.addEventListener("pointerup", off);
      btn.addEventListener("pointerleave", off);
      btn.addEventListener("pointercancel", off);
    });

    const btnAct = document.getElementById("btn-p5-interact");
    if (btnAct) btnAct.addEventListener("click", () => { if (running && nearbyTarget) nearbyTarget.action(); });
  }

  function resolveCircleRect(cx, cy, r, rect) {
    const nearX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
    const nearY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
    const dx = cx - nearX, dy = cy - nearY;
    const distSq = dx * dx + dy * dy;
    if (distSq < r * r) {
      const dist = Math.sqrt(distSq) || 0.001;
      return { x: cx + (dx / dist) * (r - dist), y: cy + (dy / dist) * (r - dist) };
    }
    return { x: cx, y: cy };
  }

  function update(dt) {
    const targetLight = state.p5.treeLit ? 1 : 0;
    lightProgress += (targetLight - lightProgress) * Math.min(1, 1.35 * dt);

    let ix = 0, iy = 0;
    if (!isModalOpen()) {
      if (keys.has("KeyA") || keys.has("ArrowLeft") || dpadState.left) ix -= 1;
      if (keys.has("KeyD") || keys.has("ArrowRight") || dpadState.right) ix += 1;
      if (keys.has("KeyW") || keys.has("ArrowUp") || dpadState.up) iy -= 1;
      if (keys.has("KeyS") || keys.has("ArrowDown") || dpadState.down) iy += 1;
    }
    if (ix !== 0 && iy !== 0) { ix *= 0.7071; iy *= 0.7071; }

    const maxSpeed = 205;
    player.vx += (ix * maxSpeed - player.vx) * Math.min(1, 14 * dt);
    player.vy += (iy * maxSpeed - player.vy) * Math.min(1, 14 * dt);
    if (Math.abs(player.vx) < 2) player.vx = 0;
    if (Math.abs(player.vy) < 2) player.vy = 0;

    let nx = player.x + player.vx * dt;
    let ny = player.y + player.vy * dt;
    for (let pass = 0; pass < 2; pass++) {
      for (const rect of COLLIDERS) {
        const res = resolveCircleRect(nx, ny, player.r, rect);
        nx = res.x; ny = res.y;
      }
    }
    player.x = Math.max(66, Math.min(VIEW_W - 66, nx));
    player.y = Math.max(76, Math.min(VIEW_H - 42, ny));

    if (Math.hypot(player.vx, player.vy) > 35 && Math.random() < 0.5) {
      trail.push({ x: player.x, y: player.y + 2, life: 0.4, maxLife: 0.4, r: 5 });
    }
    for (let i = trail.length - 1; i >= 0; i--) {
      trail[i].life -= dt;
      if (trail[i].life <= 0) trail.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 18 * dt; p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    let best = null, bestDist = Infinity;
    for (const it of getInteractables()) {
      const d = Math.hypot(player.x - it.x, player.y - it.y);
      if (d <= it.r && d < bestDist) { best = it; bestDist = d; }
    }
    nearbyTarget = best;

    const btnAct = document.getElementById("btn-p5-interact");
    if (btnAct) {
      btnAct.disabled = !nearbyTarget;
      btnAct.textContent = nearbyTarget ? `✦ ${nearbyTarget.badge()}` : "Dạo bước trong khu vườn";
    }

    const snowFactor = 1 - lightProgress * 0.52;
    snowFlakes.forEach((sf) => {
      sf.y += sf.vy * snowFactor * dt;
      sf.x += (sf.vx + Math.sin(lastTs * 0.001 + sf.phase) * 12) * snowFactor * dt;
      if (sf.y > VIEW_H) { sf.y = -6; sf.x = Math.random() * VIEW_W; }
      if (sf.x < -6) sf.x = VIEW_W + 4;
      if (sf.x > VIEW_W + 6) sf.x = -4;
    });
  }

  function drawShadow(c, x, y, rx, ry, alpha = 0.28) {
    c.save();
    const g = c.createRadialGradient(x, y, rx * 0.12, x, y, rx);
    g.addColorStop(0, `rgba(34, 28, 48, ${alpha})`);
    g.addColorStop(1, "rgba(34, 28, 48, 0)");
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  /**
   * Draws an image with 100% TRUE aspect ratio preservation, bottom-centered on (cx, bottomY).
   * Eliminates ALL aspect squishing and edge cropping!
   */
  function drawContainBottomAligned(c, im, cx, bottomY, maxW, maxH) {
    if (!im || !im.complete || im.naturalWidth === 0) return { w: 0, h: 0 };
    const scale = Math.min(maxW / im.naturalWidth, maxH / im.naturalHeight);
    const dw = im.naturalWidth * scale;
    const dh = im.naturalHeight * scale;
    c.drawImage(im, cx - dw / 2, bottomY - dh, dw, dh);
    return { w: dw, h: dh };
  }

  /**
   * Renders a Modular Carved Stone Pedestal + Independent Displayed Object with
   * true proportions, tabletop contact shadow, and independent hover glow!
   */
  function drawModularPedestalAndObject(c, cfg, t) {
    const visited = Boolean(state.p5.inspected && state.p5.inspected[cfg.inspectedKey]);
    const tabletopY = cfg.y - cfg.pedH * 0.75; // exact snow-stone diamond surface of stone_pedestal.png!

    // 1. Independent Carved Stone Pedestal Layer + Ground Contact Shadow
    if (inspectorFlags.pedestalsVisible) {
      drawShadow(c, cfg.x, cfg.y - 3, cfg.pedW * 0.50, 12, 0.34);
      if (imgs.stonePedestal && imgs.stonePedestal.complete && imgs.stonePedestal.naturalWidth > 0) {
        c.drawImage(imgs.stonePedestal, cfg.x - cfg.pedW / 2, cfg.y - cfg.pedH, cfg.pedW, cfg.pedH);
      }
    }

    // 2. Independent Displayed Object Layer (TRUE aspect ratio, ZERO cropping, grounded on stone tabletop!)
    if (inspectorFlags.displayedObjectsVisible) {
      const im = imgs[cfg.objImgKey];
      // Subtle warm glow behind object
      const r = 42 + Math.sin(t * 2.8 + cfg.x) * 4;
      const g = c.createRadialGradient(cfg.x, tabletopY - cfg.objMaxH * 0.42, 4, cfg.x, tabletopY - cfg.objMaxH * 0.42, r);
      g.addColorStop(0, cfg.glowColor);
      g.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = g;
      c.beginPath(); c.arc(cfg.x, tabletopY - cfg.objMaxH * 0.42, r, 0, Math.PI * 2); c.fill();

      // Tabletop contact shadow right on the snow-stone slab!
      drawShadow(c, cfg.x, tabletopY + cfg.objOffsetY, cfg.objMaxW * 0.38, 6.5, 0.34);

      // Draw full uncropped object preserving exact native aspect ratio!
      drawContainBottomAligned(c, im, cfg.x, tabletopY + cfg.objOffsetY, cfg.objMaxW, cfg.objMaxH);
    }

    // Subtle non-overlapping completion star badge positioned beside lower-right pedestal corner
    if (visited) {
      c.save();
      c.fillStyle = "#5bc489";
      c.strokeStyle = "#2c1e24";
      c.lineWidth = 1.6;
      c.beginPath(); c.arc(cfg.x + cfg.pedW * 0.42, cfg.y - 16, 7.5, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = "#ffffff";
      c.font = "700 10px sans-serif";
      c.textAlign = "center";
      c.fillText("✓", cfg.x + cfg.pedW * 0.42, cfg.y - 12.5);
      c.restore();
    }
  }

  function drawRedSoul(c, x, y, t) {
    const bob = Math.sin(t * 3.8) * 2.5;
    const pulse = 1 + Math.sin(t * 4.6) * 0.05;
    c.save();
    drawShadow(c, x, y + 13, 16, 6, 0.3);
    const glow = c.createRadialGradient(x, y + bob, 2, x, y + bob, 30);
    glow.addColorStop(0, "rgba(255, 68, 82, 0.52)");
    glow.addColorStop(1, "rgba(255, 68, 82, 0)");
    c.fillStyle = glow;
    c.beginPath(); c.arc(x, y + bob, 30, 0, Math.PI * 2); c.fill();

    c.translate(x, y + bob);
    c.scale(pulse, pulse);
    c.beginPath();
    c.moveTo(0, 13);
    c.bezierCurveTo(-15, 3, -18, -10, -8, -14);
    c.bezierCurveTo(-2, -16, 0, -9, 0, -7);
    c.bezierCurveTo(0, -9, 2, -16, 8, -14);
    c.bezierCurveTo(18, -10, 15, 3, 0, 13);
    c.closePath();
    c.fillStyle = "#e62436";
    c.fill();
    c.lineWidth = 2.4;
    c.strokeStyle = "#3a1018";
    c.stroke();

    c.fillStyle = "#ffadb4";
    c.beginPath(); c.ellipse(-5.5, -7.5, 3.2, 2.0, -0.5, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  function render(t) {
    if (!ctx) return;
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);

    // 1. Bare Hand-Drawn Quiet Christmas Garden Background
    if (imgs.ground && imgs.ground.complete && imgs.ground.naturalWidth > 0) {
      ctx.drawImage(imgs.ground, 0, 0, VIEW_W, VIEW_H);
    } else {
      ctx.fillStyle = "#cfdbe8";
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }

    ctx.fillStyle = `rgba(28, 38, 68, ${(0.24 - lightProgress * 0.16).toFixed(3)})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    // Secret shimmering winter starflower spot (NE flowerbed)
    ctx.save();
    const sfGlow = 0.45 + Math.sin(t * 3.8) * 0.25;
    const sg = ctx.createRadialGradient(878, 256, 2, 878, 256, 30);
    sg.addColorStop(0, `rgba(255, 240, 152, ${sfGlow})`);
    sg.addColorStop(1, "rgba(255, 240, 152, 0)");
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.arc(878, 256, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff5b8";
    ctx.beginPath(); ctx.arc(878, 256, 4.5 + Math.sin(t * 4) * 1.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 2. Y-Sorted Independent Modular Garden Objects
    const drawables = [];

    // 3 Balanced Plaza Street Lamps (SW redundant lamp (356, 446) COMPLETELY REMOVED!)
    PLAZA_LAMPS.forEach((l) => {
      drawables.push({
        ySort: l.y,
        draw: () => {
          drawShadow(ctx, l.x, l.y - 2, 16, 6, 0.26);
          if (imgs.lamp && imgs.lamp.complete && imgs.lamp.naturalWidth > 0) {
            ctx.drawImage(imgs.lamp, l.x - 15, l.y - 118, 30, 120);
          }
          const nearBoost = Math.max(0, 1 - Math.hypot(player.x - l.x, player.y - l.y) / 170) * 0.25;
          const r = 74 + lightProgress * 28 + nearBoost * 30;
          const lg = ctx.createRadialGradient(l.x, l.y - 96, 4, l.x, l.y - 96, r);
          lg.addColorStop(0, `rgba(255, 226, 136, ${(0.34 + lightProgress * 0.22 + nearBoost).toFixed(3)})`);
          lg.addColorStop(1, "rgba(255, 226, 136, 0)");
          ctx.fillStyle = lg;
          ctx.beginPath(); ctx.arc(l.x, l.y - 96, r, 0, Math.PI * 2); ctx.fill();
        }
      });
    });

    // 3 Modular Carved Stone Pedestals + Independent Displayed Keepsake Objects (P1 Gramophone, P2 Ornament, P3 Music Box)
    PEDESTAL_SHRINED_ITEMS.forEach((cfg) => {
      drawables.push({
        ySort: cfg.y,
        draw: () => drawModularPedestalAndObject(ctx, cfg, t)
      });
    });

    // Keepsake 4 (SW): Phase 4 Neighborhood Memory Lantern (balances left side cleanly with NW plaza lamp!)
    drawables.push({
      ySort: 476,
      draw: () => {
        drawShadow(ctx, 280, 474, 18, 7, 0.26);
        if (imgs.lamp && imgs.lamp.complete && imgs.lamp.naturalWidth > 0) {
          ctx.drawImage(imgs.lamp, 280 - 15, 476 - 114, 30, 116);
        }
        const g = ctx.createRadialGradient(280, 386, 4, 280, 386, 62);
        g.addColorStop(0, "rgba(255, 224, 134, 0.44)");
        g.addColorStop(1, "rgba(255, 224, 134, 0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(280, 386, 62, 0, Math.PI * 2); ctx.fill();
      }
    });

    // Independent Wooden Garden Bench — MOVED NORTH COMPLETELY OFF THE WEST STONE PATH!
    drawables.push({
      ySort: 238,
      draw: () => {
        drawShadow(ctx, 224, 234, 62, 14, 0.30);
        if (imgs.bench && imgs.bench.complete && imgs.bench.naturalWidth > 0) {
          ctx.drawImage(imgs.bench, 224 - 62, 238 - 82, 124, 84);
        }
      }
    });

    // Central Grand Christmas Tree
    drawables.push({
      ySort: 316,
      draw: () => {
        drawShadow(ctx, 520, 308, 86, 26, 0.34);
        if (imgs.grandTree && imgs.grandTree.complete && imgs.grandTree.naturalWidth > 0) {
          ctx.save();
          if (lightProgress < 0.99) {
            ctx.filter = `brightness(${(0.76 + lightProgress * 0.28).toFixed(2)})`;
          }
          ctx.drawImage(imgs.grandTree, 520 - 88, 316 - 238, 176, 242);
          ctx.restore();
        }
        if (lightProgress > 0.02) {
          const halo = ctx.createRadialGradient(520, 215, 12, 520, 215, 215 * lightProgress);
          halo.addColorStop(0, `rgba(255, 234, 148, ${(0.42 * lightProgress).toFixed(3)})`);
          halo.addColorStop(1, "rgba(255, 234, 148, 0)");
          ctx.fillStyle = halo;
          ctx.beginPath(); ctx.arc(520, 215, 215 * lightProgress, 0, Math.PI * 2); ctx.fill();

          TREE_BULBS.forEach((b, idx) => {
            const tw = 0.65 + Math.sin(t * 4.5 + idx * 1.1) * 0.35;
            const br = (b.isStar ? 14 : 6.5) * lightProgress;
            const bg = ctx.createRadialGradient(b.x, b.y, 1, b.x, b.y, br * 2.5);
            bg.addColorStop(0, b.c);
            bg.addColorStop(1, "rgba(255, 240, 160, 0)");
            ctx.globalAlpha = tw * lightProgress;
            ctx.fillStyle = bg;
            ctx.beginPath(); ctx.arc(b.x, b.y, br * 2.5, 0, Math.PI * 2); ctx.fill();
            ctx.globalAlpha = 1;
          });
        }
      }
    });

    // Independent Round Wooden Table with Wax-Sealed Final Christmas Letter
    drawables.push({
      ySort: 356,
      draw: () => {
        drawShadow(ctx, 638, 350, 44, 14, 0.3);
        if (state.p5.treeLit) {
          const lg = ctx.createRadialGradient(638, 310, 6, 638, 310, 78 + Math.sin(t * 3.2) * 8);
          lg.addColorStop(0, "rgba(255, 236, 148, 0.62)");
          lg.addColorStop(1, "rgba(255, 236, 148, 0)");
          ctx.fillStyle = lg;
          ctx.beginPath(); ctx.arc(638, 310, 86, 0, Math.PI * 2); ctx.fill();
        }
        if (imgs.letterTable && imgs.letterTable.complete && imgs.letterTable.naturalWidth > 0) {
          ctx.save();
          if (!state.p5.treeLit) ctx.globalAlpha = 0.72;
          ctx.drawImage(imgs.letterTable, 638 - 42, 356 - 92, 84, 94);
          ctx.restore();
        }
      }
    });

    // Player Red Determination Soul
    drawables.push({
      ySort: player.y + 8,
      draw: () => {
        trail.forEach((tr) => {
          const a = Math.max(0, tr.life / tr.maxLife) * 0.42;
          ctx.fillStyle = `rgba(230, 36, 54, ${a})`;
          ctx.beginPath(); ctx.arc(tr.x, tr.y, tr.r * (tr.life / tr.maxLife), 0, Math.PI * 2); ctx.fill();
        });
        drawRedSoul(ctx, player.x, player.y, t);
      }
    });

    drawables.sort((a, b) => a.ySort - b.ySort);
    drawables.forEach((d) => d.draw());

    // 3. Particles
    particles.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;

    // 4. Interaction prompt
    if (nearbyTarget) {
      const py = nearbyTarget.y - 76 + Math.sin(t * 4.5) * 3;
      const text = `[E / Space] ${nearbyTarget.badge()}`;
      ctx.save();
      ctx.font = "700 14px 'Mali', sans-serif";
      const tw = ctx.measureText(text).width + 24;
      ctx.fillStyle = "rgba(44, 30, 36, 0.92)";
      ctx.strokeStyle = "#f5cc72";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(nearbyTarget.x - tw / 2, py - 18, tw, 30, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fff8e8";
      ctx.textAlign = "center";
      ctx.fillText(text, nearbyTarget.x, py + 2);
      ctx.restore();
    }

    // 5. Peaceful Drifting Snowflakes
    ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
    snowFlakes.forEach((sf) => {
      ctx.beginPath(); ctx.arc(sf.x, sf.y, sf.r, 0, Math.PI * 2); ctx.fill();
    });
  }

  function loop(ts) {
    if (!running) return;
    const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
    lastTs = ts;
    update(dt);
    render(ts / 1000);
    rafId = requestAnimationFrame(loop);
  }

  function start() {
    preloadAssets();
    bindEventsOnce();
    canvas = document.getElementById("phase5Canvas");
    if (!canvas) return;
    canvas.width = VIEW_W;
    canvas.height = VIEW_H;
    ctx = canvas.getContext("2d");

    player.x = 520;
    player.y = 505;
    player.vx = 0; player.vy = 0;
    lightProgress = state.p5.treeLit ? 1 : 0;

    updateP5HUD();
    setP5Dialog(
      "Khu Vườn Giáng Sinh Tĩnh Lặng",
      state.p5.treeLit
        ? `Cây thông trung tâm đang tỏa ánh sáng vàng ấm áp khắp khu vườn. Bạn có thể tự do dạo quanh hoặc bước đến <strong>chiếc bàn gỗ bên phải</strong> để đọc lại <strong>Bức Thư Giáng Sinh</strong>.`
        : `Phía sau Cổng Giáng Sinh là một khu vườn phủ tuyết thật yên tĩnh. Bạn có thể tự do dạo bước chạm vào <strong>ghế gỗ và những vật lưu niệm đặt trên bệ đá</strong>, rồi tiến lại gần <strong>Cây Thông Trung Tâm</strong> để thắp sáng đêm Giáng sinh nhé.`,
      state.p5.treeLit
        ? [{ icon: "letter_heart", label: "Mở Bức Thư Giáng Sinh", cls: "btn-gold", onClick: openFinalLetterFromGarden }]
        : []
    );

    running = true;
    lastTs = performance.now();
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(rafId);
    keys.clear();
    dpadState.up = dpadState.down = dpadState.left = dpadState.right = false;
  }

  // ==================== PHASE 5 MODULAR QA INSPECTOR API ====================
  window.Phase5Inspector = {
    setLayerVisible: (layer, visible) => {
      if (layer === "pedestals") inspectorFlags.pedestalsVisible = Boolean(visible);
      if (layer === "objects") inspectorFlags.displayedObjectsVisible = Boolean(visible);
    },
    getLayoutSummary: () => ({
      plazaLampsCount: PLAZA_LAMPS.length,
      leftSideLampsTotal: PLAZA_LAMPS.filter((l) => l.x < VIEW_W / 2).length + 1, // +1 SW Keepsake lamp
      rightSideLampsTotal: PLAZA_LAMPS.filter((l) => l.x >= VIEW_W / 2).length,
      benchPos: { x: 224, y: 238, collider: COLLIDERS.find((c) => c.id === "col_bench") },
      pedestalShrinesCount: PEDESTAL_SHRINED_ITEMS.length,
      loadedImages: Object.entries(imgs).filter(([, im]) => im.complete && im.naturalWidth > 0).length,
      totalImages: Object.keys(imgs).length
    })
  };

  return { start, stop };
})();
