/* =========================================================================
   PHASE4-WORLD.JS – Chương IV: Khu Phố Đêm Giáng Sinh (Complete Nighttime
   Modular Overhaul — v7.0)
   • Authentic OMORI Nighttime Hand-Drawn Environment + Cobblestone Roads
   • 100% Modular Lamp System (Independent Body + Bulb/Diffuser + Glow ON/OFF)
   • 4 Modular SOUL Houses (Kindness, Bravery, Patience, Perseverance) with
     REAL Independent Hinged Opening Doors + Explorable Interior Scenes
   • 5-Part Modular Christmas Gate + Brass Padlock Crest with 6-State Hinged
     Opening Animation & Physical Walk-Through Transition to Phase 5
   • Zero Primitive Geometric Placeholders + Full Phase4Inspector QA API
   ========================================================================= */

const Phase4World = (() => {
  const WORLD_W = 2200;
  const WORLD_H = 1480;
  const VIEW_W = 1040;
  const VIEW_H = 585;

  // ==================== 1. MODULAR ASSET REGISTRY (ZERO FLATTENING) ====================
  const IMG_SOURCES = {
    // Bare nighttime terrain & seamless cobblestone path texture
    snowNight: "assets/world/snow_ground_night.jpg",
    cobbleTile: "assets/world/cobble_path_night.jpg",

    // Modular Lamp Family (100% independent body + independent ON diffuser/bulb)
    lampBodyOff: "assets/world/props/lamp_body_off.png",
    lampBulbOn: "assets/world/props/lamp_bulb_on.png",

    // 4 Modular SOUL Houses (independent body with doorway cavity + independent hinged door leaf)
    houseKindnessBody: "assets/world/houses/house_kindness_body.png",
    doorKindness: "assets/world/houses/door_kindness.png",
    houseBraveryBody: "assets/world/houses/house_bravery_body.png",
    doorBravery: "assets/world/houses/door_bravery.png",
    housePatienceBody: "assets/world/houses/house_patience_body.png",
    doorPatience: "assets/world/houses/door_patience.png",
    housePerseveranceBody: "assets/world/houses/house_perseverance_body.png",
    doorPerseverance: "assets/world/houses/door_perseverance.png",

    // 6-Component Modular Christmas Gate
    gatePillarLeft: "assets/world/gate/gate_pillar_left.png",
    gatePillarRight: "assets/world/gate/gate_pillar_right.png",
    gateArchTop: "assets/world/gate/gate_arch_top.png",
    gateLeafLeft: "assets/world/gate/gate_leaf_left.png",
    gateLeafRight: "assets/world/gate/gate_leaf_right.png",
    gateLockCrest: "assets/world/gate/gate_lock_crest.png",

    // Hand-drawn modular outdoor props (ZERO primitive placeholders!)
    grandTree: "assets/world/props/grand_tree.png",
    pine: "assets/world/props/pine_tree.png",
    fenceSeg: "assets/world/props/fence_segment.png",
    fenceGate: "assets/world/props/fence_gate.png",
    snowBush: "assets/world/props/snow_bush.png",
    snowLogs: "assets/world/props/snow_logs.png",
    bench: "assets/garden/garden_bench.png",
    snowman: "assets/world/props/snowman.png",
    signpost: "assets/world/props/signpost.png",
    mailbox: "assets/world/props/mailbox.png"
  };

  const imgs = {};
  let imgsLoaded = false;
  let cobblePattern = null;

  function preloadAssets() {
    if (imgsLoaded) return;
    imgsLoaded = true;
    Object.entries(IMG_SOURCES).forEach(([k, src]) => {
      const im = new Image();
      im.src = src;
      imgs[k] = im;
    });
  }

  // ==================== 2. INSPECTOR / MODULARITY VISIBILITY FLAGS ====================
  const inspectorFlags = {
    lampBodyVisible: true,
    lampLightVisible: true,
    gateParts: {
      pillarLeft: true,
      pillarRight: true,
      archTop: true,
      leafLeft: true,
      leafRight: true,
      lockCrest: true,
      lights: true
    }
  };

  // ==================== 3. FOUR MODULAR SOUL HOUSES DEFINITION ====================
  // Door rects are normalized to each house's native dimensions so doors align to 0.00px!
  const SOUL_HOUSES = [
    {
      key: "kindness",
      stateKey: "bakery",
      trait: "Kindness",
      badgeName: "Lòng Tốt · Tiệm Bánh",
      soulColor: "#46b878",
      windowGlow: "rgba(255, 212, 128, 0.36)",
      accentGlow: "rgba(92, 214, 146, 0.20)",
      bodyImg: "houseKindnessBody",
      doorImg: "doorKindness",
      x: 490, y: 1038, w: 300, h: 277,
      natW: 359, natH: 332,
      doorNat: { x: 212, y: 204, w: 54, h: 100 },
      interactPos: { x: 542, y: 1055 },
      collider: { x: 352, y: 900, w: 276, h: 138 },
      windows: [{ rx: 0.29, ry: 0.68, r: 66 }, { rx: 0.66, ry: 0.42, r: 42 }],
      doorAngle: 0, targetDoorAngle: 0
    },
    {
      key: "bravery",
      stateKey: "artist",
      trait: "Bravery",
      badgeName: "Dũng Cảm · Xưởng Vẽ",
      soulColor: "#f08c32",
      windowGlow: "rgba(255, 182, 92, 0.38)",
      accentGlow: "rgba(240, 140, 50, 0.22)",
      bodyImg: "houseBraveryBody",
      doorImg: "doorBravery",
      x: 1690, y: 1042, w: 300, h: 295,
      natW: 358, natH: 352,
      doorNat: { x: 98, y: 205, w: 41, h: 81 },
      interactPos: { x: 1638, y: 1062 },
      collider: { x: 1552, y: 904, w: 276, h: 138 },
      windows: [{ rx: 0.72, ry: 0.65, r: 74 }, { rx: 0.71, ry: 0.42, r: 38 }],
      doorAngle: 0, targetDoorAngle: 0
    },
    {
      key: "patience",
      stateKey: "clockmaker",
      trait: "Patience",
      badgeName: "Kiên Nhẫn · Thợ Đồng Hồ",
      soulColor: "#5cc8e6",
      windowGlow: "rgba(148, 224, 248, 0.34)",
      accentGlow: "rgba(92, 200, 230, 0.20)",
      bodyImg: "housePatienceBody",
      doorImg: "doorPatience",
      x: 500, y: 545, w: 300, h: 283,
      natW: 354, natH: 334,
      doorNat: { x: 154, y: 226, w: 45, h: 76 },
      interactPos: { x: 500, y: 565 },
      collider: { x: 362, y: 408, w: 276, h: 136 },
      windows: [{ rx: 0.21, ry: 0.71, r: 52 }, { rx: 0.80, ry: 0.71, r: 52 }],
      doorAngle: 0, targetDoorAngle: 0
    },
    {
      key: "perseverance",
      stateKey: "librarian",
      trait: "Perseverance",
      badgeName: "Kiên Trì · Thư Viện (Tùy chọn)",
      soulColor: "#9b6cd9",
      windowGlow: "rgba(232, 182, 245, 0.34)",
      accentGlow: "rgba(155, 108, 217, 0.20)",
      bodyImg: "housePerseveranceBody",
      doorImg: "doorPerseverance",
      x: 1690, y: 545, w: 300, h: 298,
      natW: 361, natH: 358,
      doorNat: { x: 162, y: 236, w: 54, h: 98 },
      interactPos: { x: 1690, y: 568 },
      collider: { x: 1552, y: 408, w: 276, h: 136 },
      windows: [{ rx: 0.29, ry: 0.73, r: 58 }, { rx: 0.48, ry: 0.45, r: 44 }, { rx: 0.80, ry: 0.72, r: 44 }],
      doorAngle: 0, targetDoorAngle: 0
    }
  ];

  // ==================== 4. MODULAR LAMP NETWORK (13 UNIFIED ILLUSTRATED LAMPS) ====================
  // 10 always-on nighttime street lamps + 3 interactive Bravery Yard lamps (start OFF, ignite to ON!)
  const LAMPS = [
    { id: "lamp_s_l",    x: 960,  y: 1180, kind: "street", phase: 0.4,  speed: 2.3, on: true,  intensity: 1 },
    { id: "lamp_s_r",    x: 1240, y: 1180, kind: "street", phase: 1.9,  speed: 2.7, on: true,  intensity: 1 },
    { id: "lamp_sq_nw",  x: 915,  y: 720,  kind: "street", phase: 3.1,  speed: 2.1, on: true,  intensity: 1 },
    { id: "lamp_sq_ne",  x: 1285, y: 720,  kind: "street", phase: 4.5,  speed: 2.5, on: true,  intensity: 1 },
    { id: "lamp_w_s",    x: 735,  y: 1005, kind: "street", phase: 0.9,  speed: 2.8, on: true,  intensity: 1 },
    { id: "lamp_w_n",    x: 735,  y: 535,  kind: "street", phase: 2.4,  speed: 2.2, on: true,  intensity: 1 },
    { id: "lamp_e_n",    x: 1465, y: 535,  kind: "street", phase: 3.8,  speed: 2.6, on: true,  intensity: 1 },
    { id: "lamp_gate_l", x: 938,  y: 382,  kind: "street", phase: 1.2,  speed: 2.4, on: true,  intensity: 1 },
    { id: "lamp_gate_r", x: 1262, y: 382,  kind: "street", phase: 5.1,  speed: 2.2, on: true,  intensity: 1 },
    { id: "lamp_start",  x: 1100, y: 1365, kind: "street", phase: 2.7,  speed: 2.5, on: true,  intensity: 1 },
    // 3 Interactive Bravery Yard Lamps — SAME professional modular lamp asset, starting in OFF state!
    { id: "yard_lamp_0", x: 1465, y: 1020, kind: "yard", yardIdx: 0, label: "Đèn đường sân Tây (#1)", phase: 0.7, speed: 2.6, on: false, intensity: 0 },
    { id: "yard_lamp_1", x: 1690, y: 1205, kind: "yard", yardIdx: 1, label: "Đèn đường sân Nam (#2)", phase: 2.1, speed: 2.4, on: false, intensity: 0 },
    { id: "yard_lamp_2", x: 1920, y: 1020, kind: "yard", yardIdx: 2, label: "Đèn đường sân Đông (#3)", phase: 4.0, speed: 2.9, on: false, intensity: 0 }
  ];

  // Independent Nighttime Decorative Props (ZERO geometric placeholders!)
  const PINES = [
    { x: 195, y: 270, s: 1.05 }, { x: 265, y: 345, s: 0.9 }, { x: 195, y: 650, s: 1.1 },
    { x: 225, y: 785, s: 0.94 }, { x: 205, y: 1165, s: 1.05 }, { x: 310, y: 1270, s: 0.92 },
    { x: 765, y: 270, s: 1.02 }, { x: 862, y: 255, s: 0.9 }, { x: 1338, y: 255, s: 0.9 },
    { x: 1435, y: 270, s: 1.02 }, { x: 1995, y: 275, s: 1.05 }, { x: 1940, y: 365, s: 0.88 },
    { x: 2010, y: 690, s: 1.08 }, { x: 1995, y: 1165, s: 1.05 }, { x: 1890, y: 1275, s: 0.92 },
    { x: 815, y: 1285, s: 0.94 }, { x: 1385, y: 1285, s: 0.94 }
  ];

  const BUSHES = [
    { x: 345, y: 1055, s: 0.42 }, { x: 655, y: 1045, s: 0.38 },
    { x: 350, y: 555, s: 0.4 }, { x: 660, y: 550, s: 0.38 },
    { x: 1535, y: 555, s: 0.38 }, { x: 1850, y: 555, s: 0.42 },
    { x: 1535, y: 1050, s: 0.36 }, { x: 1855, y: 1050, s: 0.4 },
    { x: 930, y: 280, s: 0.44 }, { x: 1270, y: 280, s: 0.44 }
  ];

  const LOGS_PROPS = [
    { x: 300, y: 985, s: 0.34 },
    { x: 1875, y: 495, s: 0.34 }
  ];

  // Independent Christmas Tree Fairy Light Bulbs (asynchronous organic twinkle!)
  const TREE_LIGHTS = [
    { dx: -44, dy: -66, c: "#ffe484", p: 0.2, sp: 2.1 },
    { dx: -12, dy: -56, c: "#ff8c98", p: 1.5, sp: 2.6 },
    { dx: 24,  dy: -60, c: "#8de4be", p: 2.8, sp: 1.9 },
    { dx: 48,  dy: -68, c: "#ffe484", p: 4.1, sp: 2.4 },
    { dx: -34, dy: -108, c: "#8de4be", p: 0.9, sp: 2.5 },
    { dx: 0,   dy: -102, c: "#ffe484", p: 3.3, sp: 2.2 },
    { dx: 36,  dy: -110, c: "#ff8c98", p: 5.0, sp: 2.8 },
    { dx: -24, dy: -152, c: "#ff8c98", p: 1.8, sp: 2.0 },
    { dx: 12,  dy: -148, c: "#ffe484", p: 3.9, sp: 2.7 },
    { dx: 28,  dy: -158, c: "#8de4be", p: 0.5, sp: 2.3 },
    { dx: -12, dy: -196, c: "#ffe484", p: 2.4, sp: 2.6 },
    { dx: 14,  dy: -194, c: "#ff8c98", p: 4.7, sp: 2.1 },
    { dx: 0,   dy: -248, c: "#fff2a8", p: 1.1, sp: 1.8, isStar: true }
  ];

  // Independent Christmas Gate Arch Fairy Bulbs
  const GATE_ARCH_BULBS = [
    { rx: -68, ry: -178, c: "#ffe484", p: 0.4 },
    { rx: -50, ry: -206, c: "#ff9ca6", p: 1.7 },
    { rx: -28, ry: -222, c: "#ffe484", p: 3.0 },
    { rx: 28,  ry: -222, c: "#ffe484", p: 4.2 },
    { rx: 50,  ry: -206, c: "#9ee0c0", p: 5.5 },
    { rx: 68,  ry: -178, c: "#ffe484", p: 2.1 }
  ];

  // Night Sky Stars (visible in Northern Sky Strip y=0..140)
  const NIGHT_STARS = Array.from({ length: 68 }, (_, i) => ({
    x: ((i * 197 + 43) % (WORLD_W - 80)) + 40,
    y: ((i * 71 + 19) % 116) + 12,
    r: 1.0 + (i % 3) * 0.75,
    p: i * 0.9
  }));

  // ==================== 5. CHRISTMAS GATE 6-STATE MACHINE ====================
  // States: "closed" | "unlocking" | "opening" | "open" | "entering"
  const GATE_POS = { x: 1100, y: 346, w: 256, h: 290 };
  const gate = {
    state: "closed",
    timer: 0,
    leafAngle: 0,       // 0 -> 1.38 rad (~79 deg)
    lockOpacity: 1,
    lockScale: 1,
    portalGlow: 0
  };
  let fenceGateAngle = 0; // 0 -> 1.35 rad when Perseverance opens East shortcut!
  let activeDoorTransition = null; // { house, timer, phase: 'opening'|'closing' }

  // ==================== 6. COLLISION ENGINE (PATH & COLLISION SEPARATED) ====================
  function getColliders() {
    const list = [
      // Outer snowy world boundary
      { id: "bound_n", x: 0, y: 0, w: WORLD_W, h: 150 },
      { id: "bound_s", x: 0, y: WORLD_H - 60, w: WORLD_W, h: 60 },
      { id: "bound_w", x: 0, y: 0, w: 115, h: WORLD_H },
      { id: "bound_e", x: WORLD_W - 115, y: 0, w: 115, h: WORLD_H },

      // 4 SOUL House footprints
      ...SOUL_HOUSES.map((h) => Object.assign({ id: `col_${h.key}` }, h.collider)),

      // Town Square Christmas Tree trunk
      { id: "col_tree", x: 1058, y: 745, w: 84, h: 48 },

      // Christmas Gate Left & Right Stone Pillars (always solid!)
      { id: "col_gate_l", x: 966, y: 252, w: 66, h: 88 },
      { id: "col_gate_r", x: 1168, y: 252, w: 66, h: 88 }
    ];

    // Gate center collision: SOLID when closed/unlocking/opening; REMOVED when open/entering!
    if (gate.state !== "open" && gate.state !== "entering") {
      list.push({ id: "col_gate_center", x: 1030, y: 274, w: 140, h: 58 });
    }

    // East Shortcut Wooden Fence (between Bravery SE & Perseverance NE)
    if (!state.p4.shortcutOpen) {
      list.push({ id: "col_fence_closed", x: 1490, y: 668, w: 410, h: 34 });
    } else {
      list.push({ id: "col_fence_l", x: 1490, y: 668, w: 132, h: 34 });
      list.push({ id: "col_fence_r", x: 1756, y: 668, w: 144, h: 34 });
    }

    return list;
  }

  // ==================== 7. PROGRESSION & INTERACTABLES ====================
  function getMainLeadsCount() {
    const v = state.p4.visited;
    return [v.bakery, v.clockmaker, v.artist].filter(Boolean).length;
  }

  function syncYardLampsFromState() {
    LAMPS.forEach((l) => {
      if (l.kind === "yard") {
        l.on = Boolean(state.p4.artistLanterns[l.yardIdx]);
        l.intensity = l.on ? 1 : 0;
      }
    });
  }

  function refreshProgress() {
    syncYardLampsFromState();
    if (!state.p4.gateUnlocked && getMainLeadsCount() >= 3) {
      state.p4.gateUnlocked = true;
      addItem("gate_key_charm", "Dấu Ấn Cổng Giáng Sinh");
      saveState();
      AudioEngine.puzzleComplete();
      spawnBurst(GATE_POS.x, GATE_POS.y - 95, "#ffe484", 26);
      showToast("✦ Đủ 3 Dấu Ấn SOUL! Hãy tiến lên Cổng Giáng Sinh để mở cổng!");
    }
    updateP4HUD();
  }

  function getInteractables() {
    const items = SOUL_HOUSES.map((h) => ({
      id: `house_${h.key}`,
      x: h.interactPos.x,
      y: h.interactPos.y,
      r: 82,
      title: h.badgeName,
      badge: () => {
        const done = state.p4.visited[h.stateKey];
        return done ? `Mở cửa vào lại (${h.trait})` : `Mở cửa vào nhà (${h.trait})`;
      },
      action: () => beginEnterHouse(h)
    }));

    // Christmas Gate interaction
    if (gate.state === "closed") {
      items.push({
        id: "christmas_gate",
        x: GATE_POS.x,
        y: GATE_POS.y + 20,
        r: 108,
        title: "Cổng Giáng Sinh (Christmas Gate)",
        badge: () => state.p4.gateUnlocked
          ? "✦ Mở Khóa & Mở Cổng Giáng Sinh!"
          : `Cổng đang khóa (${getMainLeadsCount()}/3 Dấu Ấn)`,
        action: interactChristmasGate
      });
    }

    // 3 Unlit Modular Bravery Yard Street Lamps
    LAMPS.filter((l) => l.kind === "yard" && !l.on).forEach((l) => {
      items.push({
        id: l.id,
        x: l.x,
        y: l.y,
        r: 66,
        title: l.label,
        badge: () => "✦ Thắp sáng ngọn đèn đường",
        action: () => igniteYardLamp(l)
      });
    });

    // Optional Street Props
    items.push(
      { id: "prop_signpost", x: 1220, y: 845, r: 62, title: "Biển Chỉ Đường", badge: () => "Đọc biển chỉ đường", action: interactSignpost },
      { id: "prop_snowman",  x: 945,  y: 855, r: 62, title: "Người Tuyết Đêm Đông", badge: () => "Chào Người Tuyết", action: interactSnowman },
      { id: "prop_mailbox",  x: 1018, y: 1215, r: 58, title: "Hộp Thư Đỏ", badge: () => "Kiểm tra hộp thư", action: interactMailbox },
      { id: "prop_bench",    x: 845,  y: 780, r: 62, title: "Ghế Gỗ Quảng Trường", badge: () => "Nghỉ chân ngắm đèn", action: interactParkBench }
    );

    return items;
  }

  // ==================== 8. DOOR ANIMATION -> INTERIOR -> DOOR CLOSE ====================
  function beginEnterHouse(house) {
    if (activeDoorTransition || Phase4Interiors.isOpen()) return;
    AudioEngine.openLetter();
    house.targetDoorAngle = 1.28; // ~73 deg real hinged swing!
    activeDoorTransition = { house, timer: 0, phase: "opening" };
    spawnBurst(house.interactPos.x, house.interactPos.y - 36, house.soulColor, 14);
    setP4Dialog(
      `Đang mở cửa — ${house.badgeName}`,
      `Cánh cửa gỗ khẽ xoay bản lề mở rộng, luồng ánh sáng ấm áp từ bên trong tràn ra hiên tuyết...`
    );
  }

  function onExitHouse(houseKey) {
    const h = SOUL_HOUSES.find((x) => x.key === houseKey);
    if (h) {
      // Gently swing the independent door closed behind the player!
      h.targetDoorAngle = 0;
      activeDoorTransition = { house: h, timer: 0, phase: "closing" };
      // Keep exact doorstep position outside!
      player.x = h.interactPos.x;
      player.y = h.interactPos.y + 18;
      state.p4.playerX = Math.round(player.x);
      state.p4.playerY = Math.round(player.y);
      saveState();
    }
    refreshProgress();
    setP4Dialog(
      "Khu Phố Đêm Giáng Sinh",
      state.p4.gateUnlocked
        ? `Bạn đã gom đủ <strong>3 Dấu Ấn SOUL (Kindness · Patience · Bravery)</strong>! Hãy tiến lên <strong>Cổng Giáng Sinh ở chính Bắc</strong> để mở hai cánh cổng sắt!`
        : `Dùng phím <strong>WASD / Mũi tên</strong> di chuyển Linh Hồn Quyết Tâm. Hãy ghé thăm các ngôi nhà SOUL còn lại (<strong>${getMainLeadsCount()}/3</strong> Dấu Ấn chính).`,
      [{ icon: "scroll", label: "Mở Bản Đồ (M)", cls: "btn-outline", onClick: openP4MapModal }]
    );
  }

  // ==================== 9. INTERACTIVE MODULAR YARD LAMPS (OFF -> ON) ====================
  function igniteYardLamp(lamp) {
    if (lamp.on) return;
    lamp.on = true;
    state.p4.artistTalked = true;
    state.p4.artistLanterns[lamp.yardIdx] = true;
    AudioEngine.collect();
    spawnBurst(lamp.x, lamp.y - 110, "#ffe484", 20);
    const litCount = state.p4.artistLanterns.filter(Boolean).length;
    showToast(`✦ Đã thắp sáng đèn đường sân Xưởng Vẽ (${litCount}/3)!`);
    if (litCount >= 3 && !state.p4.visited.artist) {
      state.p4.visited.artist = true;
      AudioEngine.correct();
      spawnBurst(1690, 990, "#f08c32", 24);
      setP4Dialog(
        "Dấu Ấn Lòng Dũng Cảm (Orange Soul — Hoàn tất!)",
        `Cả <strong>3 ngọn đèn đường</strong> ngoài sân Xưởng Vẽ đều đã bừng sáng ấm áp giữa đêm tuyết! Cậu Họa Sĩ vẫy tay qua khung cửa sổ rực sáng và trao cho bạn <strong>Dấu Ấn Lòng Dũng Cảm</strong>!`
      );
    } else {
      setP4Dialog(
        "Ngọn Đèn Đường Bừng Sáng!",
        `Ánh sáng vàng ấm từ Trái Tim Đỏ thắp sáng bóng đèn bên trong lồng kính! (<strong>${litCount}/3</strong> đèn ngoài sân Xưởng Vẽ đã sáng.)`
      );
    }
    saveState();
    refreshProgress();
  }

  // ==================== 10. CHRISTMAS GATE 6-STATE INTERACTION ====================
  function interactChristmasGate() {
    if (gate.state !== "closed") return;
    if (!state.p4.gateUnlocked) {
      AudioEngine.wrong();
      const left = 3 - getMainLeadsCount();
      setP4Dialog(
        "Cổng Giáng Sinh (Đang Khóa)",
        `Ổ khóa đồng khắc bông tuyết vẫn đóng chặt hai cánh cổng sắt. Hãy thu thập đủ <strong>3 Dấu Ấn SOUL chính</strong> (Kindness · Patience · Bravery — còn thiếu <strong>${left}</strong>) rồi quay lại mở cổng nhé!`,
        [{ icon: "scroll", label: "Mở Bản Đồ Khu Phố", cls: "btn-primary", onClick: openP4MapModal }]
      );
      return;
    }
    // STATE 2 -> STATE 3 (UNLOCKING)
    gate.state = "unlocking";
    gate.timer = 0;
    AudioEngine.collect();
    spawnBurst(GATE_POS.x, GATE_POS.y - 96, "#ffe484", 24);
    setP4Dialog(
      "Đang Mở Khóa Cổng Giáng Sinh...",
      `Ba luồng sáng <strong>Lòng Tốt · Kiên Nhẫn · Dũng Cảm</strong> hòa vào ổ khóa đồng trên cánh cổng!`
    );
  }

  function interactSignpost() {
    AudioEngine.click();
    state.p4.optionals.signpost = true;
    saveState();
    setP4Dialog(
      "Biển Chỉ Đường Quảng Trường Đêm",
      `<strong>↑ CHÍNH BẮC:</strong> Cổng Giáng Sinh (Christmas Gate)<br>
       <strong>↙ TÂY NAM:</strong> Nhà Lòng Tốt (Tiệm Bánh) &nbsp;|&nbsp; <strong>↖ TÂY BẮC:</strong> Nhà Kiên Nhẫn (Thợ Đồng Hồ)<br>
       <strong>↘ ĐÔNG NAM:</strong> Nhà Dũng Cảm (Xưởng Vẽ) &nbsp;|&nbsp; <strong>↗ ĐÔNG BẮC:</strong> Nhà Kiên Trì (Thư Viện · Tùy chọn)`
    );
  }

  function interactSnowman() {
    AudioEngine.collect();
    state.p4.optionals.snowman = true;
    saveState();
    spawnBurst(945, 815, "#ffffff", 14);
    setP4Dialog(
      "Người Tuyết Quảng Trường",
      `<em>*Đôi cành cây nhỏ khẽ vẫy chào dưới ánh đèn vàng!*</em><br>
       "Đêm nay đèn đường sáng ấm quá chừng — nhớ ghé mở cửa bước vào từng ngôi nhà SOUL nhé!"`
    );
  }

  function interactMailbox() {
    AudioEngine.openLetter();
    state.p4.optionals.mailbox = true;
    saveState();
    setP4Dialog(
      "Hộp Thư Đỏ Đầu Phố",
      `Bên trong có tấm thiệp nhỏ: <em>"Gửi ${escapeHtml(state.playerName || "bạn")} — mỗi ngôi nhà trong khu phố này đều mang một đức tính của trái tim. Khi đủ 3 Dấu Ấn chính, hãy quay lên Cổng Bắc và tự tay bước qua cánh cổng đang mở nhé!"</em>`
    );
  }

  function interactParkBench() {
    AudioEngine.click();
    setP4Dialog(
      "Chiếc Ghế Gỗ Quảng Trường",
      `Từ chiếc ghế phủ tuyết này nhìn lên, cả cây thông quảng trường và những ô cửa sổ ấm áp của bốn ngôi nhà SOUL sáng rực như một bức tranh màu nước giữa đêm đông.`
    );
  }

  // ==================== 11. NEIGHBORHOOD MAP & ROUTE JOURNAL MODAL ====================
  function openP4MapModal() {
    AudioEngine.openLetter();
    const modal = document.getElementById("modal-p4-map");
    if (!modal) return;
    const notesEl = document.getElementById("p4-map-notes");
    const v = state.p4.visited;
    const lit = state.p4.artistLanterns.filter(Boolean).length;
    const rows = [
      {
        ok: v.bakery, color: "#46b878",
        title: "Kindness · Nhà Lòng Tốt (Tiệm Bánh — Tây Nam)",
        text: v.bakery
          ? "Đã rót trà ấm giúp Bà Cụ Mây & nhận chỉ dẫn lên góc Tây Bắc."
          : "Mở cửa vào tiệm bánh ấm áp ở góc Tây Nam để trò chuyện với Bà Cụ Mây."
      },
      {
        ok: v.clockmaker, color: "#5cc8e6",
        title: "Patience · Nhà Sự Kiên Nhẫn (Thợ Đồng Hồ — Tây Bắc)",
        text: v.clockmaker
          ? "Đã tĩnh tâm quan sát 3 chi tiết trong phòng & nhận hướng sang Xưởng Vẽ Đông Nam."
          : "Mở cửa bước vào căn phòng Thợ Đồng Hồ yên tĩnh ở góc Tây Bắc."
      },
      {
        ok: v.artist, color: "#f08c32",
        title: "Bravery · Nhà Lòng Dũng Cảm (Xưởng Vẽ — Đông Nam)",
        text: v.artist
          ? "Đã thắp sáng đủ 3 chiếc đèn đường ngoài sân Xưởng Vẽ & nhận Dấu Ấn Dũng Cảm!"
          : `Mở cửa thăm Xưởng Vẽ & thắp sáng 3 ngọn đèn đường đang tắt ngoài sân (${lit}/3).`
      },
      {
        ok: v.librarian, color: "#9b6cd9", optional: true,
        title: "Perseverance · Nhà Sự Kiên Trì (Thư Viện — Đông Bắc · Tùy chọn)",
        text: v.librarian
          ? "Đã ghép trọn nhật ký cùng Ông Lão & mở Cổng Hàng Rào Gỗ Lối Tắt!"
          : "Khám phá tùy chọn ở góc Đông Bắc để đọc câu chuyện phụ & mở lối tắt."
      }
    ];
    notesEl.innerHTML = rows.map((r) => `
      <div class="route-note-item ${r.ok ? "done" : ""} ${r.optional ? "optional" : ""}" style="border-left: 5px solid ${r.color};">
        <div class="route-note-head"><span>${r.ok ? "✓" : (r.optional ? "☆" : "○")} ${r.title}</span></div>
        <div class="route-note-desc">${r.text}</div>
      </div>
    `).join("");

    const gateBanner = document.getElementById("p4-map-gate-status");
    if (gateBanner) {
      gateBanner.className = "p4-gate-banner" + (state.p4.gateUnlocked ? " unlocked" : "");
      gateBanner.innerHTML = state.p4.gateUnlocked
        ? `${sketchIcon("star", 18)} <strong>Cổng Giáng Sinh (Chính Bắc) SẴN SÀNG MỞ!</strong> Hãy đến mở cổng và bước qua vào Khu Vườn!`
        : `${sketchIcon("lock", 18)} Cổng Giáng Sinh (Chính Bắc): Đã thu thập <strong>${getMainLeadsCount()}/3</strong> Dấu Ấn SOUL chính.`;
    }
    openModal("modal-p4-map");
  }

  function setP4Dialog(speaker, htmlMsg, actions = []) {
    const sp = document.getElementById("p4-dialog-speaker");
    const ms = document.getElementById("p4-dialog-message");
    const ac = document.getElementById("p4-dialog-actions");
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

  function updateP4HUD() {
    const objEl = document.getElementById("p4-objective-text");
    const pillsEl = document.getElementById("p4-objective-pills");
    const leads = getMainLeadsCount();
    if (objEl) {
      if (gate.state === "open") {
        objEl.innerHTML = `${sketchIcon("star", 18)}<span>Phase 4: Cổng Giáng Sinh đã mở rộng! Hãy điều khiển Linh Hồn Đỏ bước thẳng qua cổng!</span>`;
      } else if (state.p4.gateUnlocked) {
        objEl.innerHTML = `${sketchIcon("star", 18)}<span>Phase 4: Đủ 3 Dấu Ấn SOUL! Hãy đến mở Cổng Giáng Sinh ở chính Bắc!</span>`;
      } else {
        objEl.innerHTML = `${sketchIcon("scroll", 18)}<span>Phase 4: Mở cửa thăm các ngôi nhà SOUL để tìm đường tới Cổng Giáng Sinh (${leads}/3)</span>`;
      }
    }
    if (pillsEl) {
      const v = state.p4.visited;
      const items = [
        { label: "Kindness", ok: v.bakery, c: "#46b878" },
        { label: "Patience", ok: v.clockmaker, c: "#5cc8e6" },
        { label: "Bravery", ok: v.artist, c: "#f08c32" },
        { label: "Cổng Bắc", ok: state.p4.gateUnlocked, c: "#e5b84b" }
      ];
      pillsEl.innerHTML = items.map((it) =>
        `<span class="clue-pill${it.ok ? " found" : ""}" style="border-color:${it.c};">${it.ok ? "✓ " : ""}${it.label}</span>`
      ).join("");
    }
  }

  // ==================== 12. REAL-TIME ENGINE STATE ====================
  let canvas = null;
  let ctx = null;
  let rafId = null;
  let running = false;
  let lastTs = 0;

  const player = { x: 1100, y: 1275, vx: 0, vy: 0, r: 16 };
  const cam = { x: 580, y: 800 };
  const keys = new Set();
  const dpadState = { up: false, down: false, left: false, right: false };
  const trail = [];
  const particles = [];
  const snowFlakes = Array.from({ length: 82 }, () => ({
    x: Math.random() * VIEW_W,
    y: Math.random() * VIEW_H,
    r: 1.2 + Math.random() * 2.2,
    vy: 18 + Math.random() * 26,
    vx: -9 + Math.random() * 18,
    phase: Math.random() * Math.PI * 2
  }));

  let nearbyTarget = null;
  let savePosTimer = 0;
  let eventsBound = false;

  function spawnBurst(wx, wy, color, count = 16) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 45 + Math.random() * 95;
      particles.push({
        x: wx, y: wy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 22,
        life: 0.55 + Math.random() * 0.45,
        maxLife: 1.0,
        r: 2.5 + Math.random() * 3.5,
        color
      });
    }
  }

  function isUiBlocked() {
    return !!document.querySelector(".modal-backdrop:not(.hidden)") || Phase4Interiors.isOpen();
  }

  function bindEventsOnce() {
    if (eventsBound) return;
    eventsBound = true;

    window.addEventListener("keydown", (e) => {
      if (!running || isUiBlocked()) return;
      const code = e.code;
      if (["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(code)) {
        e.preventDefault();
        keys.add(code);
      } else if (code === "Space" || code === "KeyE" || code === "Enter") {
        if (nearbyTarget) {
          e.preventDefault();
          nearbyTarget.action();
        }
      } else if (code === "KeyM") {
        e.preventDefault();
        openP4MapModal();
      }
    });

    window.addEventListener("keyup", (e) => keys.delete(e.code));
    window.addEventListener("blur", () => {
      keys.clear();
      dpadState.up = dpadState.down = dpadState.left = dpadState.right = false;
    });

    const cEl = document.getElementById("phase4Canvas");
    if (cEl) {
      cEl.addEventListener("click", (e) => {
        if (!running || isUiBlocked()) return;
        const rect = cEl.getBoundingClientRect();
        const wx = ((e.clientX - rect.left) / rect.width) * VIEW_W + cam.x;
        const wy = ((e.clientY - rect.top) / rect.height) * VIEW_H + cam.y;
        for (const it of getInteractables()) {
          if (Math.hypot(wx - it.x, wy - it.y) <= it.r + 38) {
            if (Math.hypot(player.x - it.x, player.y - it.y) <= it.r + 56) {
              it.action();
            } else {
              AudioEngine.click();
              showToast(`Hãy đưa Linh Hồn Đỏ đến gần "${it.title}" để tương tác!`);
            }
            return;
          }
        }
      });
    }

    document.querySelectorAll("#p4-dpad [data-dir]").forEach((btn) => {
      const dir = btn.dataset.dir;
      const on = (e) => { e.preventDefault(); dpadState[dir] = true; btn.classList.add("pressed"); };
      const off = (e) => { e.preventDefault(); dpadState[dir] = false; btn.classList.remove("pressed"); };
      btn.addEventListener("pointerdown", on);
      btn.addEventListener("pointerup", off);
      btn.addEventListener("pointerleave", off);
      btn.addEventListener("pointercancel", off);
    });

    const btnAct = document.getElementById("btn-p4-interact");
    if (btnAct) btnAct.addEventListener("click", () => { if (running && nearbyTarget) nearbyTarget.action(); });
    const btnMap = document.getElementById("btn-p4-map");
    if (btnMap) btnMap.addEventListener("click", openP4MapModal);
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

  function easeOutCubic(u) { return 1 - Math.pow(1 - u, 3); }

  function update(dt) {
    // 1. Animate modular lamp smooth OFF <-> ON intensity transitions
    LAMPS.forEach((l) => {
      const target = l.on ? 1 : 0;
      l.intensity += (target - l.intensity) * Math.min(1, 5.5 * dt);
    });

    // 2. Animate East wooden shortcut fence gate swing
    const targetFenceAng = state.p4.shortcutOpen ? 1.32 : 0;
    fenceGateAngle += (targetFenceAng - fenceGateAngle) * Math.min(1, 4.5 * dt);

    // 3. Animate 4 SOUL House independent hinged doors
    SOUL_HOUSES.forEach((h) => {
      h.doorAngle += (h.targetDoorAngle - h.doorAngle) * Math.min(1, 8.5 * dt);
    });
    if (activeDoorTransition) {
      activeDoorTransition.timer += dt;
      if (activeDoorTransition.phase === "opening" && activeDoorTransition.timer >= 0.52) {
        const houseKey = activeDoorTransition.house.key;
        activeDoorTransition = null;
        Phase4Interiors.open(houseKey, onExitHouse);
      } else if (activeDoorTransition.phase === "closing" && activeDoorTransition.timer >= 0.42) {
        activeDoorTransition = null;
      }
    }

    // 4. Animate Christmas Gate 6-State Machine
    if (gate.state === "unlocking") {
      gate.timer += dt;
      gate.lockScale = 1 + Math.sin(gate.timer * 18) * 0.14;
      gate.lockOpacity = Math.max(0, 1 - Math.max(0, (gate.timer - 0.35) / 0.45));
      if (gate.timer >= 0.82) {
        gate.state = "opening";
        gate.timer = 0;
        gate.lockOpacity = 0;
        AudioEngine.puzzleComplete();
        spawnBurst(GATE_POS.x, GATE_POS.y - 105, "#fff2a8", 32);
      }
    } else if (gate.state === "opening") {
      gate.timer += dt;
      const u = Math.min(1, gate.timer / 1.35);
      gate.leafAngle = easeOutCubic(u) * 1.38; // Both independent wrought-iron leaves swing smoothly 0 -> ~79 deg!
      gate.portalGlow = easeOutCubic(u);
      if (u >= 1) {
        gate.state = "open";
        updateP4HUD();
        setP4Dialog(
          "Cổng Giáng Sinh Đã Mở Rộng!",
          `Hai cánh cổng sắt đã mở toang, để lộ ánh sáng ấm áp từ phía sau! Hãy điều khiển <strong>Linh Hồn Đỏ bước thẳng qua cổng</strong> để tiến vào <strong>Khu Vườn Giáng Sinh Tĩnh Lặng (Chương V)</strong>!`
        );
      }
    } else if (gate.state === "open") {
      gate.leafAngle = 1.38;
      gate.lockOpacity = 0;
      gate.portalGlow = 1;
      // STATE 6 — PLAYER PHYSICAL ENTRY THROUGH OPEN GATEWAY!
      if (Math.abs(player.x - GATE_POS.x) < 76 && player.y < 276) {
        gate.state = "entering";
        state.p4.completed = true;
        saveState();
        AudioEngine.openLetter();
        spawnBurst(player.x, player.y, "#fff2a8", 34);
        setTimeout(() => goToPhase("cutscene5"), 650);
      }
    }

    // 5. Player movement & sliding collision
    let ix = 0, iy = 0;
    const canMove = !isUiBlocked() && !activeDoorTransition && gate.state !== "unlocking" && gate.state !== "opening" && gate.state !== "entering";
    if (canMove) {
      if (keys.has("KeyA") || keys.has("ArrowLeft") || dpadState.left) ix -= 1;
      if (keys.has("KeyD") || keys.has("ArrowRight") || dpadState.right) ix += 1;
      if (keys.has("KeyW") || keys.has("ArrowUp") || dpadState.up) iy -= 1;
      if (keys.has("KeyS") || keys.has("ArrowDown") || dpadState.down) iy += 1;
    }
    if (ix !== 0 && iy !== 0) { ix *= 0.7071; iy *= 0.7071; }

    const maxSpeed = 248;
    player.vx += (ix * maxSpeed - player.vx) * Math.min(1, 16 * dt);
    player.vy += (iy * maxSpeed - player.vy) * Math.min(1, 16 * dt);
    if (Math.abs(player.vx) < 2) player.vx = 0;
    if (Math.abs(player.vy) < 2) player.vy = 0;

    let nx = player.x + player.vx * dt;
    let ny = player.y + player.vy * dt;
    const colliders = getColliders();
    for (let pass = 0; pass < 2; pass++) {
      for (const rect of colliders) {
        const res = resolveCircleRect(nx, ny, player.r, rect);
        nx = res.x; ny = res.y;
      }
    }
    player.x = Math.max(125, Math.min(WORLD_W - 125, nx));
    player.y = Math.max(158, Math.min(WORLD_H - 72, ny));

    savePosTimer += dt;
    if (savePosTimer > 2.0) {
      savePosTimer = 0;
      state.p4.playerX = Math.round(player.x);
      state.p4.playerY = Math.round(player.y);
      saveState();
    }

    // Trail & Particles
    if (Math.hypot(player.vx, player.vy) > 40 && Math.random() < 0.55) {
      trail.push({ x: player.x, y: player.y + 2, life: 0.36, maxLife: 0.36, r: 5 + Math.random() * 3 });
    }
    for (let i = trail.length - 1; i >= 0; i--) {
      trail[i].life -= dt;
      if (trail[i].life <= 0) trail.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 52 * dt; p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    // Smooth camera follow (gently frames full Christmas Gate arch + starry sky when walking north!)
    const northBias = player.y < 520 ? 0.72 : 0.52;
    const targetCamX = Math.max(0, Math.min(WORLD_W - VIEW_W, player.x - VIEW_W * 0.5));
    const targetCamY = Math.max(0, Math.min(WORLD_H - VIEW_H, player.y - VIEW_H * northBias));
    cam.x += (targetCamX - cam.x) * Math.min(1, 7.5 * dt);
    cam.y += (targetCamY - cam.y) * Math.min(1, 7.5 * dt);

    // Closest interactable
    let best = null, bestDist = Infinity;
    if (canMove) {
      for (const it of getInteractables()) {
        const d = Math.hypot(player.x - it.x, player.y - it.y);
        if (d <= it.r && d < bestDist) { best = it; bestDist = d; }
      }
    }
    nearbyTarget = best;

    const btnAct = document.getElementById("btn-p4-interact");
    if (btnAct) {
      btnAct.disabled = !nearbyTarget;
      btnAct.textContent = nearbyTarget ? `✦ ${nearbyTarget.badge()}` : "Di chuyển lại gần";
    }

    snowFlakes.forEach((sf) => {
      sf.y += sf.vy * dt;
      sf.x += (sf.vx + Math.sin(lastTs * 0.001 + sf.phase) * 14) * dt;
      if (sf.y > VIEW_H) { sf.y = -6; sf.x = Math.random() * VIEW_W; }
      if (sf.x < -6) sf.x = VIEW_W + 4;
      if (sf.x > VIEW_W + 6) sf.x = -4;
    });
  }

  // ==================== 13. HAND-DRAWN NIGHTTIME RENDERER ====================
  function drawNightGroundAndSky(c, t) {
    // 1. Mirror-tiled seamless nighttime snow ground (ZERO visible seams!)
    const sg = imgs.snowNight;
    if (sg && sg.complete && sg.naturalWidth > 0) {
      const tw = 740, th = 420;
      for (let gx = 0; gx < WORLD_W; gx += tw) {
        const flipX = (Math.round(gx / tw) % 2) === 1;
        for (let gy = 110; gy < WORLD_H; gy += th) {
          const flipY = (Math.round((gy - 110) / th) % 2) === 1;
          c.save();
          c.translate(gx + (flipX ? tw : 0), gy + (flipY ? th : 0));
          c.scale(flipX ? -1 : 1, flipY ? -1 : 1);
          c.drawImage(sg, 0, 0, tw + 2, th + 2);
          c.restore();
        }
      }
    } else {
      c.fillStyle = "#263554";
      c.fillRect(0, 0, WORLD_W, WORLD_H);
    }

    // 2. Deep Starry Christmas Night Sky Strip at Northern Horizon (y = 0..145)
    const skyGrad = c.createLinearGradient(0, 0, 0, 152);
    skyGrad.addColorStop(0, "#0f172e");
    skyGrad.addColorStop(0.68, "#1b2848");
    skyGrad.addColorStop(1, "rgba(38, 53, 84, 0)");
    c.fillStyle = skyGrad;
    c.fillRect(0, 0, WORLD_W, 152);

    // Subtle twinkling stars & hand-drawn crescent moon above the Christmas Gate!
    NIGHT_STARS.forEach((st) => {
      const alpha = 0.42 + Math.sin(t * 2.1 + st.p) * 0.38;
      c.fillStyle = `rgba(232, 240, 255, ${alpha.toFixed(2)})`;
      c.beginPath();
      c.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      c.fill();
    });
    // Soft moonlit glow over Northern Gate horizon
    const mg = c.createRadialGradient(1100, 74, 12, 1100, 74, 240);
    mg.addColorStop(0, "rgba(182, 212, 255, 0.24)");
    mg.addColorStop(1, "rgba(182, 212, 255, 0)");
    c.fillStyle = mg;
    c.beginPath();
    c.arc(1100, 74, 240, 0, Math.PI * 2);
    c.fill();
  }

  function traceSmoothRoadPath(c) {
    c.beginPath();
    // Main North-South Avenue (South Start -> Town Square -> North Gate)
    c.moveTo(1100, 1385);
    c.lineTo(1100, 248);

    // Smooth Southern Avenue with rounded house entrance curves (Kindness SW <-> Main <-> Bravery SE)
    c.moveTo(490, 1050);
    c.quadraticCurveTo(490, 1110, 560, 1110);
    c.lineTo(1620, 1110);
    c.quadraticCurveTo(1690, 1110, 1690, 1055);

    // Smooth Northern Avenue with rounded house entrance curves (Patience NW <-> Main <-> Perseverance NE)
    c.moveTo(500, 565);
    c.quadraticCurveTo(500, 615, 570, 615);
    c.lineTo(1620, 615);
    c.quadraticCurveTo(1690, 615, 1690, 565);

    // Eastern Shortcut Walkway connecting Bravery (SE) <-> Perseverance (NE)
    c.moveTo(1690, 1080);
    c.lineTo(1690, 585);
  }

  function drawHandPaintedRoads(c) {
    c.save();
    c.lineCap = "round";
    c.lineJoin = "round";

    // Build seamless cobblestone CanvasPattern once texture loads
    if (!cobblePattern && imgs.cobbleTile && imgs.cobbleTile.complete && imgs.cobbleTile.naturalWidth > 0) {
      const tmp = document.createElement("canvas");
      tmp.width = 180; tmp.height = 180;
      const tctx = tmp.getContext("2d");
      tctx.drawImage(imgs.cobbleTile, 0, 0, 180, 180);
      cobblePattern = c.createPattern(tmp, "repeat");
    }

    // 1. Soft moonlit snow-bank curb cushion along road edges
    c.strokeStyle = "rgba(128, 156, 198, 0.36)";
    c.lineWidth = 128;
    traceSmoothRoadPath(c);
    c.stroke();

    // Dark hand-drawn ink curb border
    c.strokeStyle = "rgba(22, 26, 44, 0.65)";
    c.lineWidth = 108;
    traceSmoothRoadPath(c);
    c.stroke();

    // 2. Real Hand-Painted Night Cobblestone Texture Fill across entire road network!
    c.strokeStyle = cobblePattern || "#4e566d";
    c.lineWidth = 102;
    traceSmoothRoadPath(c);
    c.stroke();

    // 3. Central Town Square Rounded Cobblestone Plaza
    c.fillStyle = "rgba(128, 156, 198, 0.32)";
    c.beginPath(); c.ellipse(1100, 770, 232, 166, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = cobblePattern || "#4e566d";
    c.strokeStyle = "rgba(24, 28, 46, 0.72)";
    c.lineWidth = 3.2;
    c.beginPath(); c.ellipse(1100, 770, 220, 154, 0, 0, Math.PI * 2); c.fill(); c.stroke();

    // 4. Northern Christmas Gate Stone Plaza
    c.fillStyle = "rgba(128, 156, 198, 0.30)";
    c.beginPath(); c.ellipse(1100, 355, 188, 98, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = cobblePattern || "#4e566d";
    c.beginPath(); c.ellipse(1100, 355, 176, 88, 0, 0, Math.PI * 2); c.fill(); c.stroke();

    c.restore();
  }

  function drawContactShadow(c, x, y, rx, ry, alpha = 0.42) {
    c.save();
    const grad = c.createRadialGradient(x, y, rx * 0.1, x, y, rx);
    grad.addColorStop(0, `rgba(10, 14, 28, ${alpha})`);
    grad.addColorStop(1, "rgba(10, 14, 28, 0)");
    c.fillStyle = grad;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  function drawModularLamp(c, l, t) {
    // 1. Independent Ground Contact Shadow
    drawContactShadow(c, l.x, l.y - 2, 22, 8, 0.44);

    const w = 44, h = 154;
    const x0 = l.x - w / 2, y0 = l.y - h;
    const flicker = 0.94 + Math.sin(t * l.speed + l.phase) * 0.045 + Math.cos(t * (l.speed * 1.7) + l.phase) * 0.025;
    const glowAmt = l.intensity * flicker;

    // 2. Environmental Ground Light Pool (ON state only, independent lighting component!)
    if (inspectorFlags.lampLightVisible && glowAmt > 0.02) {
      c.save();
      c.globalCompositeOperation = "screen";
      const poolR = 138 * (0.85 + 0.15 * glowAmt);
      const pool = c.createRadialGradient(l.x, l.y - 16, 6, l.x, l.y - 16, poolR);
      pool.addColorStop(0, `rgba(255, 210, 118, ${(0.36 * glowAmt).toFixed(3)})`);
      pool.addColorStop(0.55, `rgba(255, 186, 88, ${(0.14 * glowAmt).toFixed(3)})`);
      pool.addColorStop(1, "rgba(255, 180, 72, 0)");
      c.fillStyle = pool;
      c.beginPath();
      c.ellipse(l.x, l.y - 14, poolR, poolR * 0.64, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    // 3. Independent Main Lamp Structure (UNLIT wrought-iron body + glass housing, NO baked glow!)
    if (inspectorFlags.lampBodyVisible && imgs.lampBodyOff && imgs.lampBodyOff.complete && imgs.lampBodyOff.naturalWidth > 0) {
      c.drawImage(imgs.lampBodyOff, x0, y0, w, h);
    }

    // 4. Independent Bulb Diffuser & Outer Atmospheric Halo (ON state only!)
    if (inspectorFlags.lampLightVisible && glowAmt > 0.02) {
      if (imgs.lampBulbOn && imgs.lampBulbOn.complete && imgs.lampBulbOn.naturalWidth > 0) {
        c.save();
        c.globalAlpha = Math.min(1, glowAmt);
        c.drawImage(imgs.lampBulbOn, x0, y0, w, h);
        c.restore();
      }
      c.save();
      c.globalCompositeOperation = "screen";
      const headY = y0 + h * 0.255;
      const haloR = 76 * (0.9 + 0.1 * glowAmt);
      const halo = c.createRadialGradient(l.x, headY, 3, l.x, headY, haloR);
      halo.addColorStop(0, `rgba(255, 240, 178, ${(0.72 * glowAmt).toFixed(3)})`);
      halo.addColorStop(0.35, `rgba(255, 206, 110, ${(0.32 * glowAmt).toFixed(3)})`);
      halo.addColorStop(1, "rgba(255, 192, 90, 0)");
      c.fillStyle = halo;
      c.beginPath();
      c.arc(l.x, headY, haloR, 0, Math.PI * 2);
      c.fill();
      c.restore();
    } else if (l.kind === "yard" && !l.on) {
      // Subtle cool pulsing discovery ring on unlit interactive Bravery yard lamps
      const pulse = 0.35 + Math.sin(t * 4.0 + l.phase) * 0.28;
      c.save();
      c.strokeStyle = `rgba(240, 140, 50, ${pulse.toFixed(2)})`;
      c.lineWidth = 2.4;
      c.beginPath();
      c.arc(l.x, y0 + h * 0.255, 22 + Math.sin(t * 4.0) * 3, 0, Math.PI * 2);
      c.stroke();
      c.restore();
    }
  }

  function drawModularSoulHouse(c, h, t) {
    // 1. Tailored house footprint shadow
    drawContactShadow(c, h.x, h.y - 8, h.w * 0.50, 32, 0.46);

    const x0 = h.x - h.w / 2;
    const y0 = h.y - h.h;
    const sx = h.w / h.natW;
    const sy = h.h / h.natH;

    // 2. Subtle nighttime SOUL-accented window light spill on snow around house
    c.save();
    c.globalCompositeOperation = "screen";
    const pulse = 0.92 + Math.sin(t * 2.0 + h.x * 0.01) * 0.08;
    const spill = c.createRadialGradient(h.x, h.y - 20, 20, h.x, h.y - 20, 185);
    spill.addColorStop(0, h.accentGlow);
    spill.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = spill;
    c.beginPath();
    c.ellipse(h.x, h.y - 12, 185, 95, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();

    // 3. Modular House Body PNG (with warm interior doorway cavity behind the independent door!)
    const body = imgs[h.bodyImg];
    if (body && body.complete && body.naturalWidth > 0) {
      c.drawImage(body, x0, y0, h.w, h.h);
    }

    // 4. Independent Hinged Wooden Door Leaf pivoting around its real left hinge!
    const door = imgs[h.doorImg];
    if (door && door.complete && door.naturalWidth > 0) {
      const dx = x0 + h.doorNat.x * sx;
      const dy = y0 + h.doorNat.y * sy;
      const dw = h.doorNat.w * sx;
      const dh = h.doorNat.h * sy;

      // When door opens, warm interior light pours out onto the doorstep!
      if (h.doorAngle > 0.06) {
        const openAmt = Math.min(1, h.doorAngle / 1.25);
        c.save();
        c.globalCompositeOperation = "screen";
        const dg = c.createRadialGradient(dx + dw * 0.5, dy + dh * 0.75, 4, dx + dw * 0.5, dy + dh * 1.1, 86 * openAmt);
        dg.addColorStop(0, `rgba(255, 228, 145, ${(0.58 * openAmt).toFixed(3)})`);
        dg.addColorStop(1, "rgba(255, 228, 145, 0)");
        c.fillStyle = dg;
        c.beginPath();
        c.ellipse(dx + dw * 0.5, dy + dh + 10, 74 * openAmt, 38 * openAmt, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }

      // Draw actual swinging Door Leaf pivoted on left hinge edge (dx, dy)
      c.save();
      c.translate(dx, dy);
      const cosA = Math.max(0.16, Math.cos(h.doorAngle));
      const skewY = -Math.sin(h.doorAngle) * 0.16;
      c.transform(cosA, skewY, 0, 1, 0, 0);
      c.drawImage(door, 0, 0, dw, dh);
      c.restore();
    }

    // 5. Individual Nighttime Window Glows (unique per house!)
    c.save();
    c.globalCompositeOperation = "screen";
    h.windows.forEach((win) => {
      const wx = x0 + h.w * win.rx;
      const wy = y0 + h.h * win.ry;
      const wg = c.createRadialGradient(wx, wy, 4, wx, wy, win.r * pulse);
      wg.addColorStop(0, h.windowGlow);
      wg.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = wg;
      c.beginPath();
      c.arc(wx, wy, win.r * pulse, 0, Math.PI * 2);
      c.fill();
    });
    c.restore();

    // 6. Clean SOUL Trait Identity Crest Badge above roof
    const done = state.p4.visited[h.stateKey];
    c.save();
    c.font = "700 13px 'Mali', sans-serif";
    const label = (done ? "✓ " : "♥ ") + h.badgeName;
    const tw = ctx.measureText(label).width + 22;
    const bx = h.x - tw / 2, by = y0 - 26;
    c.fillStyle = done ? "rgba(42, 92, 68, 0.94)" : "rgba(26, 24, 38, 0.90)";
    c.strokeStyle = h.soulColor;
    c.lineWidth = 2.2;
    c.beginPath();
    c.roundRect(bx, by, tw, 25, 11);
    c.fill(); c.stroke();
    c.fillStyle = done ? "#fffdf8" : "#fdf5e8";
    c.textAlign = "center";
    c.fillText(label, h.x, by + 17);
    c.restore();
  }

  function drawModularChristmasGate(c, t) {
    const gx = GATE_POS.x;
    const gy = GATE_POS.y;
    const scale = GATE_POS.w / 307; // exact ratio from 307x348 native source!
    const x0 = gx - (307 * scale) / 2;
    const y0 = gy - 348 * scale;

    // 1. Dynamic Pillar & Moving Gate Leaf Shadows!
    if (inspectorFlags.gateParts.pillarLeft) {
      drawContactShadow(c, x0 + 32 * scale, gy - 6, 36, 13, 0.46);
    }
    if (inspectorFlags.gateParts.pillarRight) {
      drawContactShadow(c, x0 + 275 * scale, gy - 6, 36, 13, 0.46);
    }
    // Dynamic shadows under left/right leaves shift inward as leaves physically rotate!
    const leafShadowSpan = Math.cos(gate.leafAngle) * 76 * scale;
    const leafShadowDepth = Math.sin(gate.leafAngle) * 46 * scale;
    if (inspectorFlags.gateParts.leafLeft) {
      drawContactShadow(c, x0 + 63 * scale + leafShadowSpan * 0.5, gy - 12 - leafShadowDepth * 0.45, Math.max(14, leafShadowSpan * 0.6), 11 + leafShadowDepth * 0.25, 0.36);
    }
    if (inspectorFlags.gateParts.leafRight) {
      drawContactShadow(c, x0 + 244 * scale - leafShadowSpan * 0.5, gy - 12 - leafShadowDepth * 0.45, Math.max(14, leafShadowSpan * 0.6), 11 + leafShadowDepth * 0.25, 0.36);
    }

    // 2. Golden Portal Light pouring from beyond the Gate as leaves open!
    if (gate.portalGlow > 0.02 || state.p4.gateUnlocked) {
      const amt = Math.max(gate.portalGlow, state.p4.gateUnlocked ? 0.32 : 0);
      c.save();
      c.globalCompositeOperation = "screen";
      const pg = c.createRadialGradient(gx, gy - 110, 14, gx, gy - 100, 185 * (0.7 + 0.3 * amt));
      pg.addColorStop(0, `rgba(255, 234, 142, ${(0.55 * amt + Math.sin(t * 3.2) * 0.06).toFixed(3)})`);
      pg.addColorStop(1, "rgba(255, 224, 120, 0)");
      c.fillStyle = pg;
      c.beginPath();
      c.arc(gx, gy - 105, 185, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    // 3. INDEPENDENT LEFT WROUGHT-IRON GATE LEAF (Pivoted at Left Pillar Hinge x=63)
    if (inspectorFlags.gateParts.leafLeft && imgs.gateLeafLeft && imgs.gateLeafLeft.complete) {
      const hingeX = x0 + 63 * scale;
      const topY = y0 + 118 * scale;
      c.save();
      c.translate(hingeX, topY);
      // Real hinged inward perspective swing: cos(angle) foreshortens width, sin(angle) tilts top edge inward!
      const cosA = Math.max(0.14, Math.cos(gate.leafAngle));
      const skewY = -Math.sin(gate.leafAngle) * 0.24;
      c.transform(cosA, skewY, 0, 1, 0, 0);
      c.drawImage(imgs.gateLeafLeft, 0, 0, 91 * scale, 218 * scale);
      c.restore();
    }

    // 4. INDEPENDENT RIGHT WROUGHT-IRON GATE LEAF (Pivoted at Right Pillar Hinge x=244)
    if (inspectorFlags.gateParts.leafRight && imgs.gateLeafRight && imgs.gateLeafRight.complete) {
      const hingeX = x0 + 244 * scale;
      const topY = y0 + 118 * scale;
      c.save();
      c.translate(hingeX, topY);
      const cosA = Math.max(0.14, Math.cos(gate.leafAngle));
      const skewY = Math.sin(gate.leafAngle) * 0.24;
      c.transform(cosA, skewY, 0, 1, 0, 0);
      c.drawImage(imgs.gateLeafRight, -91 * scale, 0, 91 * scale, 218 * scale);
      c.restore();
    }

    // 5. INDEPENDENT LEFT & RIGHT STONE PILLARS (always solidly anchored!)
    if (inspectorFlags.gateParts.pillarLeft && imgs.gatePillarLeft && imgs.gatePillarLeft.complete) {
      c.drawImage(imgs.gatePillarLeft, x0, y0 + 98 * scale, 65 * scale, 250 * scale);
    }
    if (inspectorFlags.gateParts.pillarRight && imgs.gatePillarRight && imgs.gatePillarRight.complete) {
      c.drawImage(imgs.gatePillarRight, x0 + 242 * scale, y0 + 98 * scale, 65 * scale, 250 * scale);
    }

    // 6. INDEPENDENT UPPER EVERGREEN ARCH & RED VELVET BOW
    if (inspectorFlags.gateParts.archTop && imgs.gateArchTop && imgs.gateArchTop.complete) {
      c.drawImage(imgs.gateArchTop, x0 + 32 * scale, y0, 244 * scale, 162 * scale);
    }

    // 7. INDEPENDENT GATE LIGHTING (Twin Pillar Lantern Halos + 6 Asynchronous Garland Bulbs!)
    if (inspectorFlags.gateParts.lights) {
      c.save();
      c.globalCompositeOperation = "screen";
      [x0 + 33 * scale, x0 + 274 * scale].forEach((lx, i) => {
        const ly = y0 + 132 * scale;
        const fl = 0.85 + Math.sin(t * 2.8 + i * 2.1) * 0.12;
        const lg = c.createRadialGradient(lx, ly, 4, lx, ly, 72 * fl);
        lg.addColorStop(0, "rgba(255, 236, 160, 0.72)");
        lg.addColorStop(1, "rgba(255, 210, 110, 0)");
        c.fillStyle = lg;
        c.beginPath(); c.arc(lx, ly, 72 * fl, 0, Math.PI * 2); c.fill();
      });
      GATE_ARCH_BULBS.forEach((b) => {
        const tw = 0.55 + Math.sin(t * 3.1 + b.p) * 0.4;
        const bg = c.createRadialGradient(gx + b.rx, gy + b.ry, 1, gx + b.rx, gy + b.ry, 16);
        bg.addColorStop(0, b.c);
        bg.addColorStop(1, "rgba(255,255,255,0)");
        c.globalAlpha = tw;
        c.fillStyle = bg;
        c.beginPath(); c.arc(gx + b.rx, gy + b.ry, 16, 0, Math.PI * 2); c.fill();
      });
      c.restore();
    }

    // 8. INDEPENDENT REMOVABLE BRASS WINTER PADLOCK CREST (State 1–3)
    if (inspectorFlags.gateParts.lockCrest && gate.lockOpacity > 0.02 && imgs.gateLockCrest && imgs.gateLockCrest.complete) {
      c.save();
      const lx = gx;
      const ly = gy - 88;
      c.translate(lx, ly);
      c.scale(gate.lockScale, gate.lockScale);
      c.globalAlpha = gate.lockOpacity;
      if (state.p4.gateUnlocked) {
        const glow = c.createRadialGradient(0, 0, 4, 0, 0, 38);
        glow.addColorStop(0, "rgba(255, 236, 136, 0.75)");
        glow.addColorStop(1, "rgba(255, 236, 136, 0)");
        c.fillStyle = glow;
        c.beginPath(); c.arc(0, 0, 38, 0, Math.PI * 2); c.fill();
      }
      c.drawImage(imgs.gateLockCrest, -20, -28, 40, 58);
      c.restore();
    }
  }

  function drawModularEastFence(c) {
    // 100% Hand-Drawn Wooden Picket Fence + Hinged Wooden Gate (ZERO raw rectangles!)
    const y = 690;
    const drawSeg = (x, w, h) => {
      drawContactShadow(c, x + w / 2, y - 4, w * 0.48, 10, 0.36);
      if (imgs.fenceSeg && imgs.fenceSeg.complete) {
        c.drawImage(imgs.fenceSeg, x, y - h, w, h);
      }
    };
    drawSeg(1490, 128, 86);
    drawSeg(1760, 138, 86);

    // Center Hinged Wooden Fence Gate (physically swings open when Perseverance unlocks shortcut!)
    const gx = 1618, gw = 142, gh = 92;
    drawContactShadow(c, gx + gw * 0.45 * Math.cos(fenceGateAngle), y - 4, Math.max(22, gw * 0.44 * Math.cos(fenceGateAngle)), 10, 0.36);
    if (imgs.fenceGate && imgs.fenceGate.complete) {
      c.save();
      c.translate(gx, y - gh);
      const cosA = Math.max(0.16, Math.cos(fenceGateAngle));
      const skewY = -Math.sin(fenceGateAngle) * 0.22;
      c.transform(cosA, skewY, 0, 1, 0, 0);
      c.drawImage(imgs.fenceGate, 0, 0, gw, gh);
      c.restore();
    }
  }

  function drawRedSoul(c, x, y, t) {
    const bob = Math.sin(t * 4.2) * 2.4;
    const pulse = 1 + Math.sin(t * 5.0) * 0.05;
    c.save();
    drawContactShadow(c, x, y + 14, 18, 7, 0.42);
    c.save();
    c.globalCompositeOperation = "screen";
    const glow = c.createRadialGradient(x, y + bob, 2, x, y + bob, 44);
    glow.addColorStop(0, "rgba(255, 68, 82, 0.62)");
    glow.addColorStop(1, "rgba(255, 68, 82, 0)");
    c.fillStyle = glow;
    c.beginPath(); c.arc(x, y + bob, 44, 0, Math.PI * 2); c.fill();
    c.restore();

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

    ctx.save();
    ctx.translate(-Math.round(cam.x), -Math.round(cam.y));

    // 1. Deep Christmas Night Snow Ground & Starry Northern Sky
    drawNightGroundAndSky(ctx, t);

    // 2. Smooth Hand-Painted Night Cobblestone Road Network
    drawHandPaintedRoads(ctx);

    // 3. Y-Sorted Modular World Entities
    const drawables = [];

    // 4 Modular SOUL Houses
    SOUL_HOUSES.forEach((h) => {
      drawables.push({ ySort: h.y, draw: () => drawModularSoulHouse(ctx, h, t) });
    });

    // 5-Part Modular Christmas Gate
    drawables.push({ ySort: GATE_POS.y, draw: () => drawModularChristmasGate(ctx, t) });

    // Modular Hand-Drawn East Shortcut Wooden Fence & Gate
    drawables.push({ ySort: 690, draw: () => drawModularEastFence(ctx) });

    // Town Square Grand Christmas Tree + 13 Independent Asynchronous Fairy Light Bulbs
    drawables.push({
      ySort: 790,
      draw: () => {
        drawContactShadow(ctx, 1100, 780, 92, 28, 0.44);
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        const pool = ctx.createRadialGradient(1100, 745, 16, 1100, 745, 185);
        pool.addColorStop(0, "rgba(255, 218, 128, 0.34)");
        pool.addColorStop(1, "rgba(255, 200, 100, 0)");
        ctx.fillStyle = pool;
        ctx.beginPath(); ctx.ellipse(1100, 755, 185, 110, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        if (imgs.grandTree && imgs.grandTree.complete) {
          ctx.drawImage(imgs.grandTree, 1100 - 102, 790 - 285, 204, 288);
        }

        // Individual asynchronous tree bulbs
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        TREE_LIGHTS.forEach((b) => {
          const tw = 0.52 + Math.sin(t * b.sp + b.p) * 0.44;
          const r = b.isStar ? 28 : 14;
          const g = ctx.createRadialGradient(1100 + b.dx, 790 + b.dy, 1, 1100 + b.dx, 790 + b.dy, r);
          g.addColorStop(0, b.c);
          g.addColorStop(1, "rgba(255, 240, 160, 0)");
          ctx.globalAlpha = tw;
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(1100 + b.dx, 790 + b.dy, r, 0, Math.PI * 2); ctx.fill();
        });
        ctx.restore();
      }
    });

    // All 13 Unified Modular Lamps (10 ON streetlamps + 3 interactive OFF->ON Bravery yard lamps)
    LAMPS.forEach((l) => {
      drawables.push({ ySort: l.y, draw: () => drawModularLamp(ctx, l, t) });
    });

    // Snowy Pine Trees, Evergreen Holly Bushes, Firewood Logs, Park Bench, Snowman, Signpost, Mailbox
    PINES.forEach((p) => {
      const w = 114 * p.s, h = 158 * p.s;
      drawables.push({
        ySort: p.y,
        draw: () => {
          drawContactShadow(ctx, p.x, p.y - 6, w * 0.42, 16, 0.40);
          if (imgs.pine && imgs.pine.complete) ctx.drawImage(imgs.pine, p.x - w / 2, p.y - h, w, h);
        }
      });
    });

    BUSHES.forEach((b) => {
      const w = 276 * b.s, h = 235 * b.s;
      drawables.push({
        ySort: b.y,
        draw: () => {
          drawContactShadow(ctx, b.x, b.y - 5, w * 0.44, 14, 0.38);
          if (imgs.snowBush && imgs.snowBush.complete) ctx.drawImage(imgs.snowBush, b.x - w / 2, b.y - h, w, h);
        }
      });
    });

    LOGS_PROPS.forEach((lp) => {
      const w = 370 * lp.s, h = 198 * lp.s;
      drawables.push({
        ySort: lp.y,
        draw: () => {
          drawContactShadow(ctx, lp.x, lp.y - 4, w * 0.45, 13, 0.36);
          if (imgs.snowLogs && imgs.snowLogs.complete) ctx.drawImage(imgs.snowLogs, lp.x - w / 2, lp.y - h, w, h);
        }
      });
    });

    drawables.push({
      ySort: 785,
      draw: () => {
        drawContactShadow(ctx, 845, 780, 48, 12, 0.40);
        if (imgs.bench && imgs.bench.complete) ctx.drawImage(imgs.bench, 845 - 48, 785 - 64, 96, 64);
      }
    });
    drawables.push({
      ySort: 855,
      draw: () => {
        drawContactShadow(ctx, 945, 850, 32, 12, 0.38);
        if (imgs.snowman && imgs.snowman.complete) ctx.drawImage(imgs.snowman, 945 - 38, 855 - 92, 76, 94);
      }
    });
    drawables.push({
      ySort: 845,
      draw: () => {
        drawContactShadow(ctx, 1220, 840, 22, 8, 0.38);
        if (imgs.signpost && imgs.signpost.complete) ctx.drawImage(imgs.signpost, 1220 - 34, 845 - 90, 68, 92);
      }
    });
    drawables.push({
      ySort: 1215,
      draw: () => {
        drawContactShadow(ctx, 1018, 1212, 20, 8, 0.38);
        if (imgs.mailbox && imgs.mailbox.complete) ctx.drawImage(imgs.mailbox, 1018 - 25, 1215 - 82, 50, 82);
      }
    });

    // Red Determination Soul + Crimson Trail
    drawables.push({
      ySort: player.y + 8,
      draw: () => {
        trail.forEach((tr) => {
          const a = Math.max(0, tr.life / tr.maxLife) * 0.45;
          ctx.fillStyle = `rgba(230, 36, 54, ${a})`;
          ctx.beginPath(); ctx.arc(tr.x, tr.y, tr.r * (tr.life / tr.maxLife), 0, Math.PI * 2); ctx.fill();
        });
        drawRedSoul(ctx, player.x, player.y, t);
      }
    });

    drawables.sort((a, b) => a.ySort - b.ySort);
    drawables.forEach((d) => d.draw());

    // 4. Particles
    particles.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;

    // 5. Floating Interaction Prompt
    if (nearbyTarget) {
      const py = nearbyTarget.y - 84 + Math.sin(t * 5) * 3;
      const text = `[E / Space] ${nearbyTarget.badge()}`;
      ctx.save();
      ctx.font = "700 14px 'Mali', sans-serif";
      const tw = ctx.measureText(text).width + 24;
      ctx.fillStyle = "rgba(22, 18, 32, 0.94)";
      ctx.strokeStyle = "#f5cc72";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(nearbyTarget.x - tw / 2, py - 18, tw, 30, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fff8e8";
      ctx.textAlign = "center";
      ctx.fillText(text, nearbyTarget.x, py + 2);
      ctx.restore();
    }

    ctx.restore();

    // 6. Balanced Nighttime Vignette & Gentle Drifting Snowflakes
    const vig = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.36, VIEW_W / 2, VIEW_H / 2, VIEW_W * 0.68);
    vig.addColorStop(0, "rgba(18, 26, 48, 0)");
    vig.addColorStop(1, "rgba(10, 14, 30, 0.44)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    ctx.fillStyle = "rgba(236, 244, 255, 0.86)";
    snowFlakes.forEach((sf) => {
      ctx.beginPath(); ctx.arc(sf.x, sf.y, sf.r, 0, Math.PI * 2); ctx.fill();
    });

    // 7. Corner Mini-Radar with SOUL House Colors
    drawMiniRadar(ctx);
  }

  function drawMiniRadar(c) {
    const mw = 136, mh = 90;
    const mx = VIEW_W - mw - 14, my = 14;
    c.save();
    c.fillStyle = "rgba(18, 20, 34, 0.84)";
    c.strokeStyle = "rgba(245, 204, 114, 0.78)";
    c.lineWidth = 2;
    c.beginPath(); c.roundRect(mx, my, mw, mh, 10); c.fill(); c.stroke();

    const sx = mw / WORLD_W, sy = mh / WORLD_H;
    SOUL_HOUSES.forEach((h) => {
      const done = state.p4.visited[h.stateKey];
      c.fillStyle = h.soulColor;
      c.globalAlpha = done ? 1 : 0.72;
      c.fillRect(mx + h.x * sx - 4, my + h.y * sy - 4, 8, 8);
      if (done) {
        c.strokeStyle = "#ffffff";
        c.lineWidth = 1.2;
        c.strokeRect(mx + h.x * sx - 4, my + h.y * sy - 4, 8, 8);
      }
    });
    c.globalAlpha = 1;
    // Christmas Gate
    c.fillStyle = state.p4.gateUnlocked ? "#ffe678" : "#9db3cc";
    c.beginPath(); c.arc(mx + GATE_POS.x * sx, my + GATE_POS.y * sy, state.p4.gateUnlocked ? 5 : 3.5, 0, Math.PI * 2); c.fill();
    // Red Soul Player
    c.fillStyle = "#ff2e44";
    c.beginPath(); c.arc(mx + player.x * sx, my + player.y * sy, 4.2, 0, Math.PI * 2); c.fill();
    c.restore();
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
    syncYardLampsFromState();
    canvas = document.getElementById("phase4Canvas");
    if (!canvas) return;
    canvas.width = VIEW_W;
    canvas.height = VIEW_H;
    ctx = canvas.getContext("2d");

    player.x = state.p4.playerX || 1100;
    player.y = state.p4.playerY || 1275;
    player.vx = 0; player.vy = 0;
    cam.x = Math.max(0, Math.min(WORLD_W - VIEW_W, player.x - VIEW_W * 0.5));
    cam.y = Math.max(0, Math.min(WORLD_H - VIEW_H, player.y - VIEW_H * 0.52));

    // Reset gate visual state cleanly to match progression
    if (gate.state === "entering") gate.state = "open";
    fenceGateAngle = state.p4.shortcutOpen ? 1.32 : 0;

    updateP4HUD();
    setP4Dialog(
      "Khu Phố Đêm Giáng Sinh",
      state.p4.gateUnlocked
        ? `Cả 3 Dấu Ấn SOUL đã hội tụ! Hãy điều khiển <strong>Linh Hồn Đỏ</strong> tiến lên <strong>Cổng Giáng Sinh ở chính Bắc</strong> để mở hai cánh cổng sắt!`
        : `Đêm Giáng sinh rực sáng ánh đèn đường! Dùng phím <strong>WASD / Mũi tên</strong> để đưa <strong>Linh Hồn Đỏ</strong> đến gõ và <strong>mở cửa bước vào các ngôi nhà SOUL</strong> (Kindness · Patience · Bravery · Perseverance) hỏi đường lên Cổng Bắc!`,
      [{ icon: "scroll", label: "Mở Bản Đồ (M)", cls: "btn-outline", onClick: openP4MapModal }]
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
    if (typeof Phase4Interiors !== "undefined" && Phase4Interiors.isOpen()) {
      Phase4Interiors.close();
    }
  }

  // ==================== 14. PHASE 4 MODULAR QA INSPECTOR API ====================
  window.Phase4Inspector = {
    getLamps: () => LAMPS.map((l) => ({ id: l.id, kind: l.kind, on: l.on, intensity: Number(l.intensity.toFixed(2)) })),
    setLampState: (id, isOn) => {
      const l = LAMPS.find((x) => x.id === id);
      if (l) { l.on = Boolean(isOn); l.intensity = l.on ? 1 : 0; return true; }
      return false;
    },
    setLampLayerVisible: (layer, visible) => {
      if (layer === "body") inspectorFlags.lampBodyVisible = Boolean(visible);
      if (layer === "light") inspectorFlags.lampLightVisible = Boolean(visible);
    },
    getGateParts: () => Object.assign({}, inspectorFlags.gateParts),
    setGatePartVisible: (part, visible) => {
      if (part in inspectorFlags.gateParts) inspectorFlags.gateParts[part] = Boolean(visible);
    },
    getGateState: () => ({
      state: gate.state,
      leafAngleDeg: Math.round((gate.leafAngle * 180) / Math.PI),
      lockOpacity: Number(gate.lockOpacity.toFixed(2)),
      centerBlocked: getColliders().some((c) => c.id === "col_gate_center")
    }),
    triggerGateOpen: () => {
      state.p4.visited.bakery = true;
      state.p4.visited.clockmaker = true;
      state.p4.visited.artist = true;
      state.p4.gateUnlocked = true;
      gate.state = "closed";
      interactChristmasGate();
    },
    forceGateOpenState: () => {
      state.p4.gateUnlocked = true;
      gate.state = "open";
      gate.leafAngle = 1.38;
      gate.lockOpacity = 0;
      gate.portalGlow = 1;
      updateP4HUD();
    },
    getHouses: () => SOUL_HOUSES.map((h) => ({
      key: h.key, trait: h.trait, doorAngleDeg: Math.round((h.doorAngle * 180) / Math.PI),
      visited: Boolean(state.p4.visited[h.stateKey])
    })),
    openHouseDoor: (key) => {
      const h = SOUL_HOUSES.find((x) => x.key === key);
      if (h) { h.doorAngle = 1.28; h.targetDoorAngle = 1.28; return true; }
      return false;
    },
    enterHouse: (key) => {
      const h = SOUL_HOUSES.find((x) => x.key === key);
      if (h) beginEnterHouse(h);
    },
    teleportPlayer: (x, y) => {
      player.x = x; player.y = y;
      cam.x = Math.max(0, Math.min(WORLD_W - VIEW_W, player.x - VIEW_W * 0.5));
      cam.y = Math.max(0, Math.min(WORLD_H - VIEW_H, player.y - VIEW_H * 0.52));
    },
    getLoadedImagesReport: () => {
      const entries = Object.entries(imgs);
      const broken = entries.filter(([, im]) => !im.complete || im.naturalWidth === 0).map(([k]) => k);
      return { total: entries.length, loaded: entries.length - broken.length, broken };
    }
  };

  return { start, stop, openMap: openP4MapModal, refreshProgress };
})();
