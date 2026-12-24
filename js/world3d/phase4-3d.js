/* =========================================================================
   WORLD3D / PHASE4-3D.JS — Chương IV: Khu Phố Đêm Giáng Sinh (3D Blocky-Pixel)
   • 100% Blender GLB Assets (4 SOUL Houses, Modular 6-Part Gate, 13 Lamps,
     5 Unique Articulated NPCs + Articulated Player Traveler, Instanced Pines,
     Cobblestones, Fences, Vista Skyline)
   • Preserves 100% original story, dialogues, Phase4Interiors, triggers,
     controls (WASD/Arrows/D-Pad/Click/E/Space/M), audio/BGM & LocalStorage save
   ========================================================================= */

import {
  THREE,
  AssetCache,
  buildInstancedFromGLB,
  createGameRenderer,
  resizeRendererToStage,
  setupChristmasNightLighting,
  createPixelGroundTexture,
  createGlowSprite,
  LivingWorldFX,
  DialogueTypewriter,
  extractRigParts,
  setRigFaceExpression,
  animatePlayerRig,
  animateNpcRig,
  resolveAllCollisions,
  CameraRig3D,
  projectWorldToScreen,
  show3DPreloader,
  disposeThreeScene
} from './engine-core.js';
import { ChristmasNightSky } from './sky-weather.js';
import { Phase4Interiors3D } from './interiors-3d.js';
import { UndertaleDialogController } from './undertale-dialog.js';

const MODEL_URLS = {
  player: 'assets/models/npcs/player_traveler.glb',
  npcBaker: 'assets/models/npcs/npc_ba_cu_may.glb',
  npcArtist: 'assets/models/npcs/npc_cau_hoa_si.glb',
  npcClockmaker: 'assets/models/npcs/npc_tho_dong_ho.glb',
  npcLibrarian: 'assets/models/npcs/npc_ong_lao_thu_vien.glb',
  npcSnowman: 'assets/models/npcs/npc_nguoi_tuyet.glb',

  houseKindness: 'assets/models/phase4/house_kindness.glb',
  housePatience: 'assets/models/phase4/house_patience.glb',
  houseBravery: 'assets/models/phase4/house_bravery.glb',
  housePerseverance: 'assets/models/phase4/house_perseverance.glb',
  christmasGate: 'assets/models/phase4/christmas_gate.glb',
  vistaA: 'assets/models/shared/vista_house_a.glb',
  vistaB: 'assets/models/shared/vista_house_b.glb',

  grandTree: 'assets/models/shared/grand_tree.glb',
  pineA: 'assets/models/shared/pine_tree_a.glb',
  pineB: 'assets/models/shared/pine_tree_b.glb',
  snowBush: 'assets/models/shared/snow_bush.glb',
  snowLogs: 'assets/models/shared/snow_logs.glb',
  snowMound: 'assets/models/shared/snow_mound.glb',
  streetLamp: 'assets/models/shared/street_lamp.glb',
  stringPost: 'assets/models/shared/string_light_post.glb',
  parkBench: 'assets/models/shared/park_bench.glb',
  giftCluster: 'assets/models/shared/gift_cluster.glb',
  cobbleSlab: 'assets/models/shared/cobble_tile_slab.glb',

  fenceSeg: 'assets/models/phase4/wood_fence_segment.glb',
  fenceGate: 'assets/models/phase4/wood_fence_gate.glb',
  signpost: 'assets/models/phase4/signpost.glb',
  mailbox: 'assets/models/phase4/mailbox.glb',
  easel: 'assets/models/phase4/easel_outdoor.glb',
  clockPost: 'assets/models/phase4/clock_post.glb',
  plazaCenter: 'assets/models/phase4/p4_plaza_center.glb',
  plazaGate: 'assets/models/phase4/p4_plaza_gate.glb',
  pixelMoon: 'assets/models/shared/pixel_moon.glb',
  pixelCloud: 'assets/models/shared/pixel_cloud.glb'
};

// Coordinate conversion matching legacy 2200x1480 state saves seamlessly!
const SCALE_2D_TO_3D = 1 / 36;
const to3DX = (px) => (px - 1100) * SCALE_2D_TO_3D;
const to3DZ = (py) => (py - 740) * SCALE_2D_TO_3D;
const to2DX = (wx) => Math.round(wx / SCALE_2D_TO_3D + 1100);
const to2DY = (wz) => Math.round(wz / SCALE_2D_TO_3D + 740);

const WORLD_BOUNDS = { minX: -27.2, maxX: 27.2, minZ: -17.2, maxZ: 19.0 };

const Phase4World3D = (() => {
  let renderer = null;
  let scene = null;
  let camera = null;
  let camRig = null;
  let fx = null;
  let skyWeather = null;
  let utDialog = null;
  let loadedAssets = null;
  let stageEl = null;
  let canvasEl = null;
  let hudOverlayEl = null;
  let promptEl = null;
  let radarCanvas = null;
  let radarCtx = null;
  let fadeCurtainEl = null;
  let exitHouseBtnEl = null;
  let controlsChipEl = null;
  let defaultChipHtml = '';
  let interiors3D = null;
  let isTransitioning = false;

  let running = false;
  let loading = false;
  let rafId = null;
  let lastTs = 0;
  let elapsed = 0;
  let fpsAvg = 60;
  let savePosTimer = 0;
  let eventsBound = false;

  // Player 3D physical state
  const player = { x: 0, z: 14.8, vx: 0, vz: 0, yaw: Math.PI, r: 0.55, rig: null };
  const keys = new Set();
  const dpadState = { up: false, down: false, left: false, right: false };
  let nearbyTarget = null;
  let dialogueZoomTimer = 0;
  let activeTalkNpc = null;
  let stringPosts = [];
  let grandTreeRoot = null;

  // Live scene handles
  let houses = [];
  let lamps = [];
  let npcs = [];
  let gateRig = null;
  let eastFenceGateLeaf = null;
  let fenceGateAngle = 0;
  let activeDoorTransition = null;
  let grandTreeBulbs = [];
  let crestLabels = [];

  const GATE_POS = { x: 0, z: -11.6 };
  const gate = {
    state: 'closed', // closed | unlocking | opening | open | entering
    timer: 0,
    leafAngle: 0,
    lockOpacity: 1,
    portalGlow: 0
  };

  // ==================== PROGRESSION HELPERS ====================
  function getMainLeadsCount() {
    const v = state.p4.visited;
    return [v.bakery, v.clockmaker, v.artist].filter(Boolean).length;
  }

  function syncYardLampsFromState() {
    lamps.forEach((l) => {
      if (l.kind === 'yard') {
        l.on = Boolean(state.p4.artistLanterns[l.yardIdx]);
        l.intensity = l.on ? 1 : 0;
      }
    });
  }

  function refreshProgress() {
    syncYardLampsFromState();
    // Update Bravery artist celebration state
    const artistNpc = npcs.find((n) => n.id === 'npc_artist');
    if (artistNpc) artistNpc.celebrate = Boolean(state.p4.visited.artist);

    if (!state.p4.gateUnlocked && getMainLeadsCount() >= 3) {
      state.p4.gateUnlocked = true;
      addItem('gate_key_charm', 'Dấu Ấn Cổng Giáng Sinh');
      saveState();
      AudioEngine.puzzleComplete();
      if (fx) fx.spawnBurst(GATE_POS.x, 2.6, GATE_POS.z, '#ffe484', 28, 3.6);
      showToast('✦ Đủ 3 Dấu Ấn SOUL! Hãy tiến lên Cổng Giáng Sinh để mở cổng!');
    }
    updateP4HUD();
    updateHouseCrestBadges();
  }

  function ensureUtDialog() {
    if (utDialog) return utDialog;
    const barEl = document.querySelector('#view-phase4 .room-dialog-bar');
    if (!barEl) return null;
    utDialog = new UndertaleDialogController(barEl, {
      getNpcAsset: (key) => (loadedAssets && loadedAssets[key]) || null,
      onTalkStateChange: (npcId) => {
        const indoor = Boolean(interiors3D && interiors3D.isActive());
        if (indoor) {
          activeTalkNpc = (npcId && interiors3D.npc && interiors3D.npc.id === npcId) ? interiors3D.npc : null;
          interiors3D.setDialogueFocus(activeTalkNpc ? activeTalkNpc.id : null);
        } else {
          activeTalkNpc = npcId ? (npcs.find((n) => n.id === npcId) || null) : null;
          if (camRig) camRig.setDialogueFocus(activeTalkNpc ? { x: activeTalkNpc.x, z: activeTalkNpc.z } : null);
          if (activeTalkNpc && fx) {
            fx.spawnBreathPuff(activeTalkNpc.x, activeTalkNpc.style === 'snowman' ? 1.24 : 1.44, activeTalkNpc.z, activeTalkNpc.rig.root.rotation.y);
          }
        }
      },
      onFinishLine: (npcId) => {
        if (!npcId) return;
        const indoor = Boolean(interiors3D && interiors3D.isActive());
        const obj = indoor
          ? (interiors3D.npc && interiors3D.npc.id === npcId ? interiors3D.npc : null)
          : (npcs.find((n) => n.id === npcId) || null);
        if (obj && obj.rig) {
          setRigFaceExpression(obj.rig, Boolean(obj.rig._currentBlink), 'closed');
        }
      }
    });
    return utDialog;
  }

  function openP4Dialog(opts) {
    const dlg = ensureUtDialog();
    if (!dlg) return;
    keys.clear();
    dpadState.up = dpadState.down = dpadState.left = dpadState.right = false;
    dlg.open(opts);
  }

  function exitDialogueFocus() {
    if (utDialog && utDialog.isOpen) {
      utDialog.close();
    } else if (activeTalkNpc) {
      activeTalkNpc = null;
      if (camRig) camRig.setDialogueFocus(null);
      if (interiors3D && interiors3D.isActive()) interiors3D.setDialogueFocus(null);
    }
  }

  async function runFadeTransition(midFn) {
    if (isTransitioning) return;
    isTransitioning = true;
    keys.clear();
    dpadState.up = dpadState.down = dpadState.left = dpadState.right = false;
    exitDialogueFocus();
    if (fadeCurtainEl) fadeCurtainEl.classList.add('active');
    await new Promise((r) => setTimeout(r, 230));
    try {
      await midFn();
    } finally {
      await new Promise((r) => setTimeout(r, 60));
      if (fadeCurtainEl) fadeCurtainEl.classList.remove('active');
      await new Promise((r) => setTimeout(r, 230));
      isTransitioning = false;
    }
  }

  async function enterHouse3DWithFade(houseKey) {
    if (!interiors3D || isTransitioning) return;
    await runFadeTransition(async () => {
      await interiors3D.open(houseKey, stageEl);
      crestLabels.forEach(({ el }) => { el.style.display = 'none'; });
      if (radarCanvas) radarCanvas.classList.add('hidden');
      if (exitHouseBtnEl) exitHouseBtnEl.classList.remove('hidden');
      if (controlsChipEl) {
        controlsChipEl.innerHTML = `<span class="soul-dot"></span><span>${interiors3D.getHouseTitle()}</span><span>•</span><span>WASD: Đi lại • E: Tương tác • Esc: Ra hiên</span>`;
      }
    });
  }

  async function exitHouse3DWithFade() {
    if (!interiors3D || !interiors3D.isActive() || isTransitioning) return;
    const hk = interiors3D.getActiveHouse();
    AudioEngine.openLetter();
    await runFadeTransition(async () => {
      interiors3D.close(true);
      if (radarCanvas) radarCanvas.classList.remove('hidden');
      if (exitHouseBtnEl) exitHouseBtnEl.classList.add('hidden');
      if (controlsChipEl && defaultChipHtml) controlsChipEl.innerHTML = defaultChipHtml;
      onExitHouse(hk);
      if (camRig) camRig.snapTo(player.x, player.z);
    });
  }

  function updateP4HUD() {
    const objEl = document.getElementById('p4-objective-text');
    const pillsEl = document.getElementById('p4-objective-pills');
    const leads = getMainLeadsCount();
    if (objEl) {
      if (gate.state === 'open') {
        objEl.innerHTML = `${sketchIcon('star', 18)}<span>Phase 4: Cổng Giáng Sinh đã mở rộng! Hãy bước thẳng qua cổng sang Khu Vườn!</span>`;
      } else if (state.p4.gateUnlocked) {
        objEl.innerHTML = `${sketchIcon('star', 18)}<span>Phase 4: Đủ 3 Dấu Ấn SOUL! Hãy đến mở Cổng Giáng Sinh ở chính Bắc!</span>`;
      } else {
        objEl.innerHTML = `${sketchIcon('scroll', 18)}<span>Phase 4: Gặp gỡ cư dân & mở cửa thăm các ngôi nhà SOUL để tìm lối tới Cổng Giáng Sinh (${leads}/3)</span>`;
      }
    }
    if (pillsEl) {
      const v = state.p4.visited;
      const items = [
        { label: 'Kindness', ok: v.bakery, c: '#46b878' },
        { label: 'Patience', ok: v.clockmaker, c: '#5cc8e6' },
        { label: 'Bravery', ok: v.artist, c: '#f08c32' },
        { label: 'Cổng Bắc', ok: state.p4.gateUnlocked, c: '#e5b84b' }
      ];
      pillsEl.innerHTML = items
        .map((it) => `<span class="clue-pill${it.ok ? ' found' : ''}" style="border-color:${it.c};">${it.ok ? '✓ ' : ''}${it.label}</span>`)
        .join('');
    }
  }

  function openP4MapModal() {
    AudioEngine.openLetter();
    const modal = document.getElementById('modal-p4-map');
    if (!modal) return;
    const notesEl = document.getElementById('p4-map-notes');
    const v = state.p4.visited;
    const lit = state.p4.artistLanterns.filter(Boolean).length;
    const rows = [
      {
        ok: v.bakery, color: '#46b878',
        title: 'Kindness · Nhà Lòng Tốt (Tiệm Bánh — Tây Nam)',
        text: v.bakery
          ? 'Đã rót trà ấm giúp Bà Cụ Mây & nhận chỉ dẫn lên góc Tây Bắc.'
          : 'Trò chuyện cùng Bà Cụ Mây & mở cửa vào tiệm bánh ấm áp ở góc Tây Nam.'
      },
      {
        ok: v.clockmaker, color: '#5cc8e6',
        title: 'Patience · Nhà Sự Kiên Nhẫn (Thợ Đồng Hồ — Tây Bắc)',
        text: v.clockmaker
          ? 'Đã tĩnh tâm quan sát 3 chi tiết trong phòng & nhận hướng sang Xưởng Vẽ Đông Nam.'
          : 'Gặp Bác Thợ Đồng Hồ bên trụ đồng hồ hoặc mở cửa bước vào căn phòng yên tĩnh ở góc Tây Bắc.'
      },
      {
        ok: v.artist, color: '#f08c32',
        title: 'Bravery · Nhà Lòng Dũng Cảm (Xưởng Vẽ — Đông Nam)',
        text: v.artist
          ? 'Đã thắp sáng đủ 3 chiếc đèn đường ngoài sân Xưởng Vẽ & nhận Dấu Ấn Dũng Cảm!'
          : `Trò chuyện với Cậu Họa Sĩ & thắp sáng 3 ngọn đèn đường đang tắt ngoài sân (${lit}/3).`
      },
      {
        ok: v.librarian, color: '#9b6cd9', optional: true,
        title: 'Perseverance · Nhà Sự Kiên Trì (Thư Viện — Đông Bắc · Tùy chọn)',
        text: v.librarian
          ? 'Đã ghép trọn nhật ký cùng Ông Lão & mở Cổng Hàng Rào Gỗ Lối Tắt!'
          : 'Gặp Ông Lão Thư Viện ở góc Đông Bắc để đọc câu chuyện phụ & mở lối tắt.'
      }
    ];
    notesEl.innerHTML = rows
      .map((r) => `
        <div class="route-note-item ${r.ok ? 'done' : ''} ${r.optional ? 'optional' : ''}" style="border-left: 5px solid ${r.color};">
          <div class="route-note-head"><span>${r.ok ? '✓' : r.optional ? '☆' : '○'} ${r.title}</span></div>
          <div class="route-note-desc">${r.text}</div>
        </div>
      `)
      .join('');

    const gateBanner = document.getElementById('p4-map-gate-status');
    if (gateBanner) {
      gateBanner.className = 'p4-gate-banner' + (state.p4.gateUnlocked ? ' unlocked' : '');
      gateBanner.innerHTML = state.p4.gateUnlocked
        ? `${sketchIcon('star', 18)} <strong>Cổng Giáng Sinh (Chính Bắc) SẴN SÀNG MỞ!</strong> Hãy đến mở cổng và bước qua vào Khu Vườn!`
        : `${sketchIcon('lock', 18)} Cổng Giáng Sinh (Chính Bắc): Đã thu thập <strong>${getMainLeadsCount()}/3</strong> Dấu Ấn SOUL chính.`;
    }
    openModal('modal-p4-map');
  }

  // ==================== INTERACTIONS (100% ORIGINAL STORY + UNDERTALE CHOICES + ZERO PARENS) ====================
  function beginEnterHouse(house) {
    if (activeDoorTransition || isTransitioning || (interiors3D && interiors3D.isActive())) return;
    exitDialogueFocus();
    AudioEngine.openLetter();
    house.targetDoorAngle = 1.28;
    activeDoorTransition = { house, timer: 0, phase: 'opening' };
    dialogueZoomTimer = 0.65;
    if (fx) fx.spawnBurst(house.doorPos.x, 1.4, house.doorPos.z, house.soulColor, 18, 2.4);
  }

  function onExitHouse(houseKey) {
    const h = houses.find((x) => x.key === houseKey);
    if (h) {
      h.targetDoorAngle = 0;
      activeDoorTransition = { house: h, timer: 0, phase: 'closing' };
      player.x = h.doorPos.x;
      player.z = h.doorPos.z + 1.05;
      player.yaw = 0;
      state.p4.playerX = to2DX(player.x);
      state.p4.playerY = to2DY(player.z);
      saveState();
    }
    refreshProgress();
  }

  function igniteYardLamp(lamp) {
    if (lamp.on) return;
    lamp.on = true;
    state.p4.artistTalked = true;
    state.p4.artistLanterns[lamp.yardIdx] = true;
    AudioEngine.collect();
    if (fx) fx.spawnBurst(lamp.x, 3.2, lamp.z - 0.5, '#ffe484', 22, 3.2);
    const litCount = state.p4.artistLanterns.filter(Boolean).length;
    showToast(`✦ Đã thắp sáng đèn đường sân Xưởng Vẽ · ${litCount}/3!`);
    if (litCount >= 3 && !state.p4.visited.artist) {
      state.p4.visited.artist = true;
      AudioEngine.correct();
      dialogueZoomTimer = 1.4;
      if (fx) fx.spawnBurst(16.4, 2.2, 8.2, '#f08c32', 28, 3.4);
      openP4Dialog({
        speaker: 'Cậu Họa Sĩ',
        npcKey: 'npcArtist',
        npcId: 'npc_artist',
        pages: [
          `Cả ba ngọn đèn đường ngoài sân Xưởng Vẽ đều đã bừng sáng rực rỡ giữa đêm tuyết!`,
          `Cậu thật sự rất dũng cảm. Tớ trao cho cậu <strong>Dấu Ấn Lòng Dũng Cảm</strong> nhé!`
        ],
        choices: [{ label: 'Rời đi', isLeave: true }]
      });
    } else {
      openP4Dialog({
        speaker: 'Ngọn Đèn Đường Bừng Sáng',
        pages: [
          `Ánh sáng vàng ấm từ Trái Tim Quyết Tâm vừa thắp sáng ngọn đèn bên trong lồng kính.`,
          `Hiện đã có <strong>${litCount} trên 3</strong> ngọn đèn ngoài sân Xưởng Vẽ bừng sáng.`
        ]
      });
    }
    saveState();
    refreshProgress();
  }

  function interactChristmasGate() {
    if (gate.state !== 'closed') return;
    if (!state.p4.gateUnlocked) {
      AudioEngine.wrong();
      const left = 3 - getMainLeadsCount();
      openP4Dialog({
        speaker: 'Cổng Giáng Sinh',
        pages: [
          `Ổ khóa đồng khắc hình bông tuyết vẫn đóng chặt hai cánh cổng sắt phủ tuyết.`,
          `Bạn cần thu thập đủ ba Dấu Ấn SOUL chính là Lòng Tốt, Kiên Nhẫn và Dũng Cảm — hiện còn thiếu <strong>${left}</strong> Dấu Ấn nữa.`
        ],
        choices: [
          { label: 'Mở Bản Đồ Khu Phố', onSelect: () => { exitDialogueFocus(); openP4MapModal(); } },
          { label: 'Rời đi', isLeave: true }
        ]
      });
      return;
    }
    gate.state = 'unlocking';
    gate.timer = 0;
    dialogueZoomTimer = 2.4;
    AudioEngine.collect();
    if (fx) fx.spawnBurst(GATE_POS.x, 2.1, GATE_POS.z, '#ffe484', 28, 3.6);
    openP4Dialog({
      speaker: 'Cổng Giáng Sinh',
      pages: [
        `Ba luồng sáng Lòng Tốt, Kiên Nhẫn và Dũng Cảm đang hòa vào ổ khóa đồng trên cánh cổng...`
      ]
    });
  }

  // ---- 5 Outdoor NPCs: Undertale Multi-Page Natural Dialogue + 3D Face Portrait + Choices ----
  function talkToBaker() {
    AudioEngine.openLetter();
    const h = houses.find((x) => x.key === 'kindness');
    const pName = escapeHtml(state.playerName || 'cháu');
    const done = Boolean(state.p4.visited.bakery);
    openP4Dialog({
      speaker: 'Bà Cụ Mây',
      npcKey: 'npcBaker',
      npcId: 'npc_baker',
      pages: done
        ? [
            `Chào ${pName}, đêm nay ngoài trời gió tuyết lành lạnh quá cháu nhỉ.`,
            `Cháu đã giúp bà pha xong ấm trà quế rồi, cảm ơn tấm lòng ấm áp của cháu nhiều lắm!`
          ]
        : [
            `Chào ${pName}! Ngoài phố đêm nay tuyết rơi dày quá, hai tay cháu có lạnh không?`,
            `Tiệm Bánh Quế của bà lúc nào cũng đỏ lửa, mùi quế mật ong thơm nức cả góc phố này luôn đấy.`
          ],
      choices: [
        {
          label: done ? 'Hỏi lại đường lên Cổng Giáng Sinh' : 'Hỏi đường đến Cổng Giáng Sinh',
          onSelect: () => {
            openP4Dialog({
              speaker: 'Bà Cụ Mây',
              npcKey: 'npcBaker',
              npcId: 'npc_baker',
              pages: done
                ? [
                    `Từ Cây Thông Quảng Trường, cháu cứ rẽ lên góc <strong>Tây Bắc</strong> tìm <strong>Nhà Thợ Đồng Hồ</strong> nhé.`,
                    `Ngôi nhà có mặt đồng hồ vàng ngay trên mái, rất dễ nhận ra luôn đó cháu.`
                  ]
                : [
                    `Cổng Giáng Sinh nằm ở tít phía Bắc cơ, nhưng cháu cần gom đủ ba Dấu Ấn của khu phố trước đã.`,
                    `Cháu ghé vào trong tiệm <strong>rót giúp bà ấm trà quế nóng trên bàn gỗ</strong> để dành cho khách đi đêm nhé, rồi bà trao ngay Dấu Ấn Lòng Tốt cho cháu!`
                  ],
              choices: [
                ...(h ? [{ label: 'Mở cửa vào Tiệm Bánh Quế', onSelect: () => beginEnterHouse(h) }] : []),
                { label: 'Rời đi', isLeave: true }
              ]
            });
          }
        },
        ...(h ? [{ label: done ? 'Ghé lại vào Tiệm Bánh Quế' : 'Mở cửa vào Tiệm Bánh Quế', onSelect: () => beginEnterHouse(h) }] : []),
        { label: 'Rời đi', isLeave: true }
      ]
    });
  }

  function talkToArtist() {
    AudioEngine.click();
    state.p4.artistTalked = true;
    saveState();
    const lit = state.p4.artistLanterns.filter(Boolean).length;
    const h = houses.find((x) => x.key === 'bravery');
    const pName = escapeHtml(state.playerName || 'bạn');
    if (!state.p4.visited.artist && lit >= 3) {
      state.p4.visited.artist = true;
      saveState();
      AudioEngine.correct();
      refreshProgress();
      openP4Dialog({
        speaker: 'Cậu Họa Sĩ',
        npcKey: 'npcArtist',
        npcId: 'npc_artist',
        pages: [
          `Tuyệt vời quá!! Cậu đã thắp sáng đủ cả ba ngọn đèn đường ngoài sân rồi!`,
          `Cả khoảng sân giờ rực rỡ như một bức tranh màu nước ấm áp vậy.`,
          `Nhận lấy <strong>Dấu Ấn Lòng Dũng Cảm</strong> nhé! Cổng Giáng Sinh ở chính Bắc đang chờ cậu đó.`
        ],
        choices: [{ label: 'Rời đi', isLeave: true }]
      });
      return;
    }
    const done = Boolean(state.p4.visited.artist);
    openP4Dialog({
      speaker: 'Cậu Họa Sĩ',
      npcKey: 'npcArtist',
      npcId: 'npc_artist',
      pages: done
        ? [
            `Chào ${pName}! Nhờ cậu mà cả ba ngọn đèn đường ngoài sân giờ sáng ấm cả một góc trời.`,
            `Đêm Giáng sinh thế này mới đúng là nguồn cảm hứng tuyệt nhất để vẽ tranh.`
          ]
        : [
            `Chào ${pName}! Cậu cũng đang đi tìm đường lên Cổng Giáng Sinh phải không?`,
            `Tớ đang vẽ dở bức tranh ngoài sân thì gió tuyết bất ngờ thổi tắt mất mấy ngọn đèn đường rồi.`
          ],
      choices: [
        {
          label: done ? 'Hỏi về bức tranh Cổng Giáng Sinh' : 'Hỏi về thử thách những ngọn đèn đường',
          onSelect: () => {
            openP4Dialog({
              speaker: 'Cậu Họa Sĩ',
              npcKey: 'npcArtist',
              npcId: 'npc_artist',
              pages: done
                ? [
                    `Tớ đã vẽ bức tranh Cổng Giáng Sinh đặt ngay trên giá vẽ trong xưởng phía sau tớ.`,
                    `Khi đủ ba Dấu Ấn chính, cậu cứ tiến thẳng lên chính Bắc để mở cánh cổng sắt nhé!`
                  ]
                : [
                    `Có tất cả <strong>ba chiếc đèn đường cổ</strong> quanh sân ngoài xưởng vẽ vừa bị tắt, hiện mới sáng ${lit} trên 3 ngọn.`,
                    `Cậu hãy dũng cảm băng qua tuyết chạm vào từng ngọn đèn đang tắt để thắp chúng lên nhé, tớ sẽ trao cho cậu <strong>Dấu Ấn Lòng Dũng Cảm</strong>!`
                  ],
              choices: [
                ...(h ? [{ label: 'Vào thăm Xưởng Vẽ Đêm Đông', onSelect: () => beginEnterHouse(h) }] : []),
                { label: 'Rời đi', isLeave: true }
              ]
            });
          }
        },
        ...(h ? [{ label: 'Vào thăm Xưởng Vẽ Đêm Đông', onSelect: () => beginEnterHouse(h) }] : []),
        { label: 'Rời đi', isLeave: true }
      ]
    });
  }

  function talkToClockmaker() {
    AudioEngine.openLetter();
    const pName = escapeHtml(state.playerName || 'cháu');
    const done = Boolean(state.p4.visited.clockmaker);
    openP4Dialog({
      speaker: 'Bác Thợ Đồng Hồ',
      npcKey: 'npcClockmaker',
      npcId: 'npc_clockmaker',
      pages: done
        ? [
            `Chào ${pName}, cháu thật sự có sự tĩnh tâm rất đáng quý đấy.`,
            `Không phải ai giữa đêm tuyết vội vã này cũng chịu chậm lại để lắng nghe tiếng đồng hồ đâu.`
          ]
        : [
            `Chào ${pName}, đêm nay tiếng chuông đồng hồ giữa quảng trường vang xa lắm phải không?`,
            `Tôi vừa ra ngoài này chỉnh lại trụ đồng hồ công cộng cho kịp khoảnh khắc Giao thừa.`
          ],
      choices: [
        {
          label: done ? 'Hỏi lại hướng đi tiếp theo' : 'Hỏi về ngôi nhà phía Tây Bắc',
          onSelect: () => {
            openP4Dialog({
              speaker: 'Bác Thợ Đồng Hồ',
              npcKey: 'npcClockmaker',
              npcId: 'npc_clockmaker',
              pages: done
                ? [
                    `Kim đồng hồ III giờ đã chỉ rõ hướng cho cháu rồi đấy.`,
                    `Hãy sang góc <strong>Đông Nam</strong> ghé <strong>Xưởng Vẽ Đêm Đông</strong> giúp cậu họa sĩ trẻ nhé!`
                  ]
                : [
                    `Căn nhà ở góc <strong>Tây Bắc</strong> kia là phòng làm việc của tôi, cửa vẫn để hé sẵn cho khách.`,
                    `Nếu ${pName} đủ kiên nhẫn, hãy bước vào căn phòng yên tĩnh ấy và <strong>tự mình quan sát ba chi tiết bên trong</strong> nhé.`
                  ],
              choices: [{ label: 'Rời đi', isLeave: true }]
            });
          }
        },
        {
          label: 'Hỏi về chiếc đồng hồ quả quýt vàng',
          onSelect: () => {
            openP4Dialog({
              speaker: 'Bác Thợ Đồng Hồ',
              npcKey: 'npcClockmaker',
              npcId: 'npc_clockmaker',
              pages: [
                `Chiếc đồng hồ này đã đi cùng tôi qua hơn ba mươi mùa Giáng sinh ở khu phố tuyết này rồi.`,
                `Thời gian chỉ thực sự đẹp khi ta dành nó cho những người mình thương quý, cháu ạ.`
              ],
              choices: [{ label: 'Rời đi', isLeave: true }]
            });
          }
        },
        { label: 'Rời đi', isLeave: true }
      ]
    });
  }

  function talkToLibrarian() {
    AudioEngine.openLetter();
    const h = houses.find((x) => x.key === 'perseverance');
    const pName = escapeHtml(state.playerName || 'cháu');
    const done = Boolean(state.p4.visited.librarian);
    openP4Dialog({
      speaker: 'Ông Lão Thư Viện',
      npcKey: 'npcLibrarian',
      npcId: 'npc_librarian',
      pages: done
        ? [
            `Ồ, chào ${pName}! Chiếc cổng hàng rào gỗ lối tắt phía Nam thư viện giờ đã mở rộng rồi đấy.`,
            `Chúc cháu một đêm Giáng sinh thật ấm áp ở Khu Vườn phía sau Cổng Bắc nhé.`
          ]
        : [
            `Ồ, hiếm có vị khách nào kiên trì đi tận lên góc Đông Bắc phủ tuyết này lắm!`,
            `Ánh đèn lồng của ta vẫn sáng suốt đêm cho những ai yêu thích những trang chuyện cũ.`
          ],
      choices: [
        {
          label: done ? 'Hỏi về lối tắt hàng rào gỗ' : 'Hỏi về câu chuyện trong thư viện',
          onSelect: () => {
            openP4Dialog({
              speaker: 'Ông Lão Thư Viện',
              npcKey: 'npcLibrarian',
              npcId: 'npc_librarian',
              pages: done
                ? [
                    `Con đường phía Đông nối thẳng từ thư viện xuống Xưởng Vẽ giờ đã thông thoáng, đi lại nhanh hơn nhiều lắm.`,
                    `Cứ ghé thư viện ngồi bên lò sưởi bất cứ lúc nào cháu muốn nhé!`
                  ]
                : [
                    `Bên trong thư viện nhỏ của ta có lưu giữ <strong>hai mảnh nhật ký</strong> kể về Người Gửi Thư đêm nay.`,
                    `Mời ${pName} mở cửa vào đọc để nhận <strong>Đèn Lồng Tuyết</strong> và mở <strong>Cổng Lối Tắt Phía Đông</strong> nhé!`
                  ],
              choices: [
                ...(h ? [{ label: 'Mở cửa vào Thư Viện Nhỏ', onSelect: () => beginEnterHouse(h) }] : []),
                { label: 'Rời đi', isLeave: true }
              ]
            });
          }
        },
        ...(h ? [{ label: done ? 'Ghé lại vào Thư Viện Nhỏ' : 'Mở cửa vào Thư Viện Nhỏ', onSelect: () => beginEnterHouse(h) }] : []),
        { label: 'Rời đi', isLeave: true }
      ]
    });
  }

  function interactSnowman() {
    AudioEngine.collect();
    state.p4.optionals.snowman = true;
    saveState();
    if (fx) fx.spawnBurst(-4.3, 1.4, 3.2, '#ffffff', 16, 2.4);
    openP4Dialog({
      speaker: 'Người Tuyết Quảng Trường',
      npcKey: 'npcSnowman',
      npcId: 'npc_snowman',
      pages: [
        `Chào cậu!! Đôi cành cây của tớ đang vẫy nhiệt tình đón gió tuyết đây nè!`,
        `Đêm nay vầng trăng tròn đẹp và đèn đường sáng ấm quá chừng luôn.`
      ],
      choices: [
        {
          label: 'Hỏi thăm đêm Giáng sinh ngoài phố',
          onSelect: () => {
            openP4Dialog({
              speaker: 'Người Tuyết Quảng Trường',
              npcKey: 'npcSnowman',
              npcId: 'npc_snowman',
              pages: [
                `Cả khu phố đêm nay đều đang chờ bước chân của cậu đấy!`,
                `Nhớ trò chuyện cùng cư dân và mở cửa ghé thăm bên trong từng ngôi nhà ấm áp nhé!`
              ],
              choices: [{ label: 'Rời đi', isLeave: true }]
            });
          }
        },
        { label: 'Rời đi', isLeave: true }
      ]
    });
  }

  function interactSignpost() {
    AudioEngine.click();
    state.p4.optionals.signpost = true;
    saveState();
    openP4Dialog({
      speaker: 'Biển Chỉ Đường Quảng Trường',
      pages: [
        `<strong>↑ CHÍNH BẮC:</strong> Cổng Giáng Sinh dẫn vào Khu Vườn Tĩnh Lặng.`,
        `<strong>↙ TÂY NAM:</strong> Tiệm Bánh Quế · Nhà Lòng Tốt &nbsp;|&nbsp; <strong>↖ TÂY BẮC:</strong> Nhà Thợ Đồng Hồ · Sự Kiên Nhẫn.`,
        `<strong>↘ ĐÔNG NAM:</strong> Xưởng Vẽ Đêm Đông · Lòng Dũng Cảm &nbsp;|&nbsp; <strong>↗ ĐÔNG BẮC:</strong> Thư Viện Nhỏ · Sự Kiên Trì.`
      ]
    });
  }

  function interactMailbox() {
    AudioEngine.openLetter();
    state.p4.optionals.mailbox = true;
    saveState();
    openP4Dialog({
      speaker: 'Hộp Thư Đỏ Đầu Phố',
      pages: [
        `Bên trong hộp thư đỏ có một tấm thiệp nhỏ được gấp ngay ngắn.`,
        `"Gửi ${escapeHtml(state.playerName || 'bạn')} — mỗi ngôi nhà trong khu phố này đều lưu giữ một đức tính của trái tim. Khi đủ ba Dấu Ấn chính, hãy quay lên Cổng Bắc nhé!"`
      ]
    });
  }

  function interactParkBench() {
    AudioEngine.click();
    openP4Dialog({
      speaker: 'Chiếc Ghế Gỗ Quảng Trường',
      pages: [
        `Từ chiếc ghế phủ tuyết này nhìn lên, cả cây thông quảng trường và những ô cửa sổ ấm áp của bốn ngôi nhà đều sáng rực giữa đêm đông.`
      ]
    });
  }

  // ==================== COLLIDERS & INTERACTABLE REGISTRY ====================
  function getColliders() {
    const list = [
      // 4 SOUL House footprints (accurate 7.8m x 5.8m building boxes!)
      ...houses.map((h) => ({
        id: `col_${h.key}`,
        minX: h.x - 3.9,
        maxX: h.x + 3.9,
        minZ: h.z - 2.9,
        maxZ: h.z + 2.9
      })),
      // Central Grand Tree base
      { id: 'col_tree', minX: -1.7, maxX: 1.7, minZ: -1.3, maxZ: 2.1 },
      // Christmas Gate Left & Right Stone Pillars (always solid!)
      { id: 'col_gate_l', minX: GATE_POS.x - 3.4, maxX: GATE_POS.x - 1.85, minZ: GATE_POS.z - 0.9, maxZ: GATE_POS.z + 0.9 },
      { id: 'col_gate_r', minX: GATE_POS.x + 1.85, maxX: GATE_POS.x + 3.4, minZ: GATE_POS.z - 0.9, maxZ: GATE_POS.z + 0.9 },
      // Park Bench & Clock Post
      { id: 'col_bench', minX: -7.9, maxX: -5.5, minZ: 0.4, maxZ: 1.4 },
      { id: 'col_clockpost', minX: -6.5, maxX: -5.5, minZ: -4.4, maxZ: -3.4 },
      // NPC personal space radii (soft small boxes so player never walks through NPCs!)
      ...npcs.map((n) => ({ id: `col_${n.id}`, minX: n.x - 0.48, maxX: n.x + 0.48, minZ: n.z - 0.48, maxZ: n.z + 0.48 }))
    ];

    // Christmas Gate center blocker: SOLID until gate is open!
    if (gate.state !== 'open' && gate.state !== 'entering') {
      list.push({ id: 'col_gate_center', minX: GATE_POS.x - 1.9, maxX: GATE_POS.x + 1.9, minZ: GATE_POS.z - 0.65, maxZ: GATE_POS.z + 0.65 });
    }

    // East Shortcut Wooden Fence (z = -1.6 between SE Bravery & NE Perseverance)
    if (!state.p4.shortcutOpen) {
      list.push({ id: 'col_fence_closed', minX: 11.2, maxX: 21.8, minZ: -2.15, maxZ: -1.15 });
    } else {
      list.push({ id: 'col_fence_l', minX: 11.2, maxX: 15.1, minZ: -2.15, maxZ: -1.15 });
      list.push({ id: 'col_fence_r', minX: 17.7, maxX: 21.8, minZ: -2.15, maxZ: -1.15 });
    }

    return list;
  }

  function getInteractables() {
    const items = [];
    // 4 House Doors
    houses.forEach((h) => {
      items.push({
        id: `house_${h.key}`,
        x: h.doorPos.x,
        y: 2.3,
        z: h.doorPos.z + 0.5,
        r: 2.35,
        title: h.badgeName,
        badge: () => (state.p4.visited[h.stateKey] ? `Mở cửa vào lại (${h.trait})` : `Mở cửa vào nhà (${h.trait})`),
        action: () => beginEnterHouse(h)
      });
    });

    // 5 Articulated NPCs
    npcs.forEach((n) => {
      items.push({
        id: n.id,
        x: n.x,
        y: 2.15,
        z: n.z,
        r: 2.35,
        title: n.name,
        badge: n.badgeFn,
        action: n.action
      });
    });

    // Christmas Gate
    if (gate.state === 'closed') {
      items.push({
        id: 'christmas_gate',
        x: GATE_POS.x,
        y: 2.9,
        z: GATE_POS.z + 1.0,
        r: 3.1,
        title: 'Cổng Giáng Sinh (Christmas Gate)',
        badge: () => (state.p4.gateUnlocked ? '✦ Mở Khóa & Mở Cổng Giáng Sinh!' : `Cổng đang khóa (${getMainLeadsCount()}/3 Dấu Ấn)`),
        action: interactChristmasGate
      });
    }

    // 3 Unlit Bravery Yard Lamps
    lamps
      .filter((l) => l.kind === 'yard' && !l.on)
      .forEach((l) => {
        items.push({
          id: l.id,
          x: l.x,
          y: 3.2,
          z: l.z,
          r: 2.25,
          title: l.label,
          badge: () => '✦ Thắp sáng ngọn đèn đường',
          action: () => igniteYardLamp(l)
        });
      });

    // Optional Street Props
    items.push(
      { id: 'prop_signpost', x: 3.4, y: 2.5, z: 2.9, r: 2.0, title: 'Biển Chỉ Đường', badge: () => 'Đọc biển chỉ đường', action: interactSignpost },
      { id: 'prop_mailbox', x: -2.2, y: 1.9, z: 13.0, r: 2.0, title: 'Hộp Thư Đỏ', badge: () => 'Kiểm tra hộp thư', action: interactMailbox },
      { id: 'prop_bench', x: -6.7, y: 1.5, z: 0.9, r: 2.1, title: 'Ghế Gỗ Quảng Trường', badge: () => 'Nghỉ chân ngắm đèn', action: interactParkBench }
    );
    return items;
  }

  // ==================== BUILD 3-TIER 3D CHRISTMAS TOWN SCENE ====================
  async function buildScene() {
    scene = new THREE.Scene();
    const stageWrap = stageEl;
    camera = new THREE.PerspectiveCamera(42, (stageWrap.clientWidth || 1040) / (stageWrap.clientHeight || 585), 0.5, 220);
    setupChristmasNightLighting(scene, {
      skyHex: 0x101932,
      fogDensity: 0.0115,
      hemiSky: 0x82aef2,
      hemiGround: 0x262e48,
      hemiIntensity: 0.88,
      moonIntensity: 1.32,
      shadowBounds: 40
    });

    // Balanced 3/4 Horizon Camera: shows rich town facades + streets AND upper starry sky with Full Moon!
    camRig = new CameraRig3D(camera, {
      ox: 0,
      oy: 7.5,
      oz: 17.0,
      lookY: 2.55,
      lookZ: -2.4,
      bounds: { minX: -22.0, maxX: 22.0, minZ: -14.5, maxZ: 17.5 }
    });

    show3DPreloader(stageWrap, true, 0.05, 'Đang nạp 68 mô hình 3D Blender...');
    const assets = await AssetCache.preload(MODEL_URLS, (p) => {
      show3DPreloader(stageWrap, true, 0.05 + p * 0.65, `Đang nạp khu phố 3D (${Math.round(p * 65)}%)...`);
    });
    loadedAssets = assets;
    ensureUtDialog();

    interiors3D = new Phase4Interiors3D({
      openDialog: (opts) => openP4Dialog(opts),
      closeDialog: () => exitDialogueFocus(),
      onProgressChanged: () => refreshProgress(),
      onRequestExit: () => exitHouse3DWithFade(),
      getTalkInfo: () => (utDialog ? utDialog.getTalkInfo() : { activeNpcId: null, isTyping: false, mouthState: 'closed' })
    });
    await interiors3D.preload((p) => {
      show3DPreloader(stageWrap, true, 0.70 + p * 0.25, `Đang nạp nội thất 3D 4 ngôi nhà (${Math.round(70 + p * 25)}%)...`);
    });

    // Crisp Christmas Eve Sky Dome + Full Moon (100% cleanly framed inside upper sky!) + Stars + Clouds + Mist!
    skyWeather = new ChristmasNightSky(scene, {
      moonTemplate: assets.pixelMoon,
      cloudTemplate: assets.pixelCloud
    }, {
      moonOffset: new THREE.Vector3(-4.8, 8.6, -64),
      moonScale: 1.48,
      moonHaloScale: 24,
      cloudCount: 5,
      starCount: 190,
      frostCount: 14,
      sparkleCount: 150,
      bounds: { xMin: -28, xMax: 28, zMin: -18, zMax: 18 },
      frostOpacity: 0.18
    });

    fx = new LivingWorldFX(scene, { xMin: -36, xMax: 36, zMin: -28, zMax: 28, height: 18 });

    // ---- 1. SNOWY WINTER GROUND PLANE (Crisp Pixel Texture!) ----
    const snowTex = createPixelGroundTexture('#253456', '#2e4068', '#1d2945', 34);
    const groundMat = new THREE.MeshStandardMaterial({
      map: snowTex,
      roughness: 0.92,
      metalness: 0.0
    });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 140), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // ---- 2. TIER 1: SCULPTED PLAZAS & INSTANCED RAISED COBBLESTONE ROADS ----
    const plazaCenter = AssetCache.clone(assets.plazaCenter);
    plazaCenter.position.set(0, 0, 0.6);
    scene.add(plazaCenter);

    const plazaGate = AssetCache.clone(assets.plazaGate);
    plazaGate.position.set(GATE_POS.x, 0, GATE_POS.z + 1.2);
    scene.add(plazaGate);

    // Instanced Cobblestone Road Slabs along N-S Avenue, Southern Ave, Northern Ave & East Shortcut
    const cobbleTransforms = [];
    // N-S Main Avenue (z from -12 to +18)
    for (let z = -12; z <= 18; z += 2.0) {
      if (Math.abs(z - 0.6) < 4.5) continue; // covered by center plaza
      cobbleTransforms.push({ x: -1.0, y: 0, z }, { x: 1.0, y: 0, z });
    }
    // Southern Avenue (z = +10.2, x from -16 to +16)
    for (let x = -16; x <= 16; x += 2.0) {
      cobbleTransforms.push({ x, y: 0, z: 9.4 }, { x, y: 0, z: 11.2 });
    }
    // Northern Avenue (z = -3.6, x from -16 to +16)
    for (let x = -16; x <= 16; x += 2.0) {
      cobbleTransforms.push({ x, y: 0, z: -4.2 }, { x, y: 0, z: -2.4 });
    }
    // Eastern Shortcut Road (x = +16.4, z from -3 to +10)
    for (let z = -2.4; z <= 9.6; z += 2.0) {
      cobbleTransforms.push({ x: 15.6, y: 0, z }, { x: 17.2, y: 0, z });
    }
    scene.add(buildInstancedFromGLB(assets.cobbleSlab, cobbleTransforms, { castShadow: false, receiveShadow: true }));

    // ---- 3. FOUR MODULAR SOUL HOUSES (REAL 3D HINGED DOORS + CHIMNEY SMOKE!) ----
    houses = [];
    const houseConfigs = [
      {
        key: 'kindness', stateKey: 'bakery', trait: 'Kindness', badgeName: 'Lòng Tốt · Tiệm Bánh',
        soulColor: '#46b878', asset: assets.houseKindness,
        x: -16.8, z: 6.2, doorOffsetX: 1.35, chimneyOff: [-2.1, 6.9, -0.75]
      },
      {
        key: 'bravery', stateKey: 'artist', trait: 'Bravery', badgeName: 'Dũng Cảm · Xưởng Vẽ',
        soulColor: '#f08c32', asset: assets.houseBravery,
        x: 16.4, z: 6.2, doorOffsetX: -1.35, chimneyOff: [-2.25, 7.0, -0.85]
      },
      {
        key: 'patience', stateKey: 'clockmaker', trait: 'Patience', badgeName: 'Kiên Nhẫn · Thợ Đồng Hồ',
        soulColor: '#5cc8e6', asset: assets.housePatience,
        x: -16.6, z: -7.8, doorOffsetX: 0.0, chimneyOff: [2.2, 6.8, -0.85]
      },
      {
        key: 'perseverance', stateKey: 'librarian', trait: 'Perseverance', badgeName: 'Kiên Trì · Thư Viện (Tùy chọn)',
        soulColor: '#9b6cd9', asset: assets.housePerseverance,
        x: 16.4, z: -7.8, doorOffsetX: 0.0, chimneyOff: [-2.25, 7.3, -0.75]
      }
    ];

    houseConfigs.forEach((cfg) => {
      const model = AssetCache.clone(cfg.asset, true);
      model.position.set(cfg.x, 0, cfg.z);
      scene.add(model);
      camRig.registerOccluder(model);

      const doorLeaf = model.getObjectByName('Door_Leaf');
      const hangingSign = model.getObjectByName('Hanging_Sign');
      // Subtle warm porch glow sprite + strategic porch light
      const porchGlow = createGlowSprite(cfg.soulColor, 3.8, 0.28);
      porchGlow.position.set(cfg.x + cfg.doorOffsetX, 1.5, cfg.z + 3.2);
      scene.add(porchGlow);

      // Chimney smoke emitter!
      fx.addChimney(cfg.x + cfg.chimneyOff[0], cfg.chimneyOff[1], cfg.z + cfg.chimneyOff[2]);

      houses.push({
        ...cfg,
        model,
        doorLeaf,
        hangingSign,
        doorAngle: 0,
        targetDoorAngle: 0,
        doorPos: { x: cfg.x + cfg.doorOffsetX, z: cfg.z + 3.2 }
      });
    });

    // ---- 4. MODULAR 6-PART CHRISTMAS GATE (NORTHERN LANDMARK) ----
    const gateModel = AssetCache.clone(assets.christmasGate, true);
    gateModel.position.set(GATE_POS.x, 0, GATE_POS.z);
    scene.add(gateModel);
    const portalSprite = createGlowSprite('#ffe68a', 6.8, 0.0);
    portalSprite.position.set(GATE_POS.x, 2.4, GATE_POS.z - 0.8);
    scene.add(portalSprite);
    const gateLight = new THREE.PointLight(0xffdc88, 1.8, 16, 1.8);
    gateLight.position.set(GATE_POS.x, 3.6, GATE_POS.z + 0.5);
    scene.add(gateLight);

    gateRig = {
      root: gateModel,
      leafL: gateModel.getObjectByName('Leaf_L'),
      leafR: gateModel.getObjectByName('Leaf_R'),
      lockCrest: gateModel.getObjectByName('Lock_Crest'),
      portalSprite,
      gateLight
    };

    // ---- 5. EAST SHORTCUT WOODEN FENCE + HINGED GATE ----
    const fenceSegTransforms = [
      { x: 12.2, y: 0, z: -1.65 },
      { x: 14.3, y: 0, z: -1.65 },
      { x: 18.6, y: 0, z: -1.65 },
      { x: 20.8, y: 0, z: -1.65 }
    ];
    scene.add(buildInstancedFromGLB(assets.fenceSeg, fenceSegTransforms));

    const fenceGateModel = AssetCache.clone(assets.fenceGate, true);
    fenceGateModel.position.set(16.4, 0, -1.65);
    scene.add(fenceGateModel);
    eastFenceGateLeaf = fenceGateModel.getObjectByName('Gate_Leaf');

    // ---- 6. TOWN SQUARE HERO CHRISTMAS TREE + GIFTS + VIGNETTE PROPS ----
    const grandTree = AssetCache.clone(assets.grandTree, true);
    grandTree.position.set(0, 0.14, 0.4);
    scene.add(grandTree);
    grandTreeRoot = grandTree;
    camRig.registerOccluder(grandTree);
    grandTreeBulbs = [];
    ['Tier_0', 'Tier_1', 'Tier_2', 'Tier_3', 'Star_Top'].forEach((n) => {
      const part = grandTree.getObjectByName(n);
      if (part) grandTreeBulbs.push(part);
    });
    const treeStarGlow = createGlowSprite('#fff2a6', 3.4, 0.75);
    treeStarGlow.position.set(0, 7.6, 0.4);
    scene.add(treeStarGlow);
    const squareLight = new THREE.PointLight(0xffd27a, 3.2, 22, 1.6);
    squareLight.position.set(0, 4.6, 1.6);
    scene.add(squareLight);

    // Gifts clustered at base of Grand Tree
    const gifts1 = AssetCache.clone(assets.giftCluster);
    gifts1.position.set(1.6, 0.14, 2.0);
    gifts1.rotation.y = 0.4;
    scene.add(gifts1);
    const gifts2 = AssetCache.clone(assets.giftCluster);
    gifts2.position.set(-1.7, 0.14, 1.8);
    gifts2.rotation.y = -0.7;
    gifts2.scale.setScalar(0.88);
    scene.add(gifts2);

    // Park Bench, Signpost, Mailbox, Easel, Town Clock Post
    const bench = AssetCache.clone(assets.parkBench);
    bench.position.set(-6.7, 0, 0.9);
    bench.rotation.y = 0.25;
    scene.add(bench);

    const signpost = AssetCache.clone(assets.signpost);
    signpost.position.set(3.4, 0, 2.9);
    scene.add(signpost);

    const mailbox = AssetCache.clone(assets.mailbox);
    mailbox.position.set(-2.2, 0, 13.0);
    mailbox.rotation.y = 0.35;
    scene.add(mailbox);

    const easel = AssetCache.clone(assets.easel);
    easel.position.set(19.2, 0, 9.5);
    easel.rotation.y = -0.55;
    scene.add(easel);

    const clockPost = AssetCache.clone(assets.clockPost);
    clockPost.position.set(-6.0, 0, -3.9);
    scene.add(clockPost);

    // String light posts framing the main south entrance (gentle wind sway!)
    stringPosts = [];
    [
      { x: -3.2, z: 14.5 }, { x: 3.2, z: 14.5 },
      { x: -3.2, z: 7.4 }, { x: 3.2, z: 7.4 }
    ].forEach((p) => {
      const sp = AssetCache.clone(assets.stringPost);
      sp.position.set(p.x, 0, p.z);
      scene.add(sp);
      stringPosts.push(sp);
      const g = createGlowSprite('#ffe088', 2.0, 0.6);
      g.position.set(p.x, 3.55, p.z);
      scene.add(g);
    });

    // ---- 7. 13 UNIFIED MODULAR STREET LAMPS (10 ALWAYS-ON + 3 INTERACTIVE BRAVERY YARD) ----
    lamps = [];
    const lampDefs = [
      { id: 'lamp_s_l',    x: -3.6, z: 12.2, kind: 'street', on: true, hasLight: false },
      { id: 'lamp_s_r',    x: 3.6,  z: 12.2, kind: 'street', on: true, hasLight: true },
      { id: 'lamp_sq_nw',  x: -5.4, z: -1.8, kind: 'street', on: true, hasLight: true },
      { id: 'lamp_sq_ne',  x: 5.4,  z: -1.8, kind: 'street', on: true, hasLight: false },
      { id: 'lamp_w_s',    x: -10.2, z: 8.6, kind: 'street', on: true, hasLight: true },
      { id: 'lamp_w_n',    x: -10.2, z: -5.2, kind: 'street', on: true, hasLight: false },
      { id: 'lamp_e_n',    x: 10.2, z: -5.2, kind: 'street', on: true, hasLight: true },
      { id: 'lamp_gate_l', x: -4.4, z: -9.8, kind: 'street', on: true, hasLight: false },
      { id: 'lamp_gate_r', x: 4.4,  z: -9.8, kind: 'street', on: true, hasLight: false },
      { id: 'lamp_start',  x: 0.0,  z: 17.6, kind: 'street', on: true, hasLight: false },
      // 3 Interactive Bravery Yard Lamps (start OFF, ignite dynamically to ON!)
      { id: 'yard_lamp_0', x: 11.4, z: 9.2,  kind: 'yard', yardIdx: 0, label: 'Đèn đường sân Tây (#1)', on: false, hasLight: true },
      { id: 'yard_lamp_1', x: 16.4, z: 13.8, kind: 'yard', yardIdx: 1, label: 'Đèn đường sân Nam (#2)', on: false, hasLight: true },
      { id: 'yard_lamp_2', x: 21.8, z: 9.2,  kind: 'yard', yardIdx: 2, label: 'Đèn đường sân Đông (#3)', on: false, hasLight: true }
    ];

    lampDefs.forEach((def, idx) => {
      const m = AssetCache.clone(assets.streetLamp, true);
      m.position.set(def.x, 0, def.z);
      scene.add(m);
      const bulbObj = m.getObjectByName('Bulb_Core');
      let bulbMat = null;
      if (bulbObj) {
        bulbObj.traverse((n) => {
          if (n.isMesh && !bulbMat) bulbMat = n.material;
        });
      }
      const halo = createGlowSprite('#ffe296', 2.8, def.on ? 0.78 : 0.0);
      halo.position.set(def.x, 3.18, def.z + 0.56);
      scene.add(halo);

      // Subtle orange pulsing discovery ring on unlit yard lamps
      let beacon = null;
      if (def.kind === 'yard') {
        beacon = createGlowSprite('#f08c32', 2.2, 0.55);
        beacon.position.set(def.x, 3.18, def.z + 0.56);
        scene.add(beacon);
      }

      let ptLight = null;
      if (def.hasLight) {
        ptLight = new THREE.PointLight(0xffcf78, def.on ? 2.4 : 0.0, 14, 1.8);
        ptLight.position.set(def.x, 3.2, def.z + 0.6);
        scene.add(ptLight);
      }

      lamps.push({
        ...def,
        model: m,
        bulbMat,
        halo,
        beacon,
        ptLight,
        intensity: def.on ? 1 : 0,
        phase: idx * 1.13,
        speed: 2.2 + (idx % 4) * 0.35
      });
    });
    syncYardLampsFromState();

    // ---- 8. TIER 2 & TIER 3 PERIMETER FRAMING + BACKGROUND VISTA SKYLINE (INSTANCED!) ----
    const pineATransforms = [];
    const pineBTransforms = [];
    // Playable perimeter & Tier 2 pines (clear southern camera sightlines in front of Kindness & Bravery houses!)
    const innerPines = [
      [-23.5, -13.5, 1.05], [-21.5, -9.8, 0.92], [-24.0, -1.8, 1.12], [-22.8, 2.2, 0.96],
      [-23.5, 12.0, 1.08], [-21.2, 16.4, 0.94], [-9.4, -13.2, 1.05], [-6.8, -13.6, 0.92],
      [6.8, -13.6, 0.92], [9.4, -13.2, 1.05], [23.8, -13.2, 1.08], [22.0, -9.2, 0.90],
      [24.2, -0.8, 1.12], [23.8, 12.2, 1.06], [21.4, 16.4, 0.95], [-8.5, 18.8, 0.96],
      [8.5, 18.8, 0.96], [-15.2, 20.4, 1.10], [15.2, 20.4, 1.10]
    ];
    innerPines.forEach(([x, z, s], i) => {
      const item = { x, y: 0, z, ry: (i * 1.7) % (Math.PI * 2), s };
      (i % 2 === 0 ? pineATransforms : pineBTransforms).push(item);
    });
    // Tier 3 Outer Forest Ridge encircling the whole winter valley
    for (let i = 0; i < 42; i++) {
      const ang = (Math.PI * 2 * i) / 42;
      const rx = 34 + (i % 3) * 5.5;
      const rz = 24 + ((i + 1) % 3) * 4.5;
      const x = Math.cos(ang) * rx;
      const z = Math.sin(ang) * rz;
      if (Math.abs(x) < 6 && z < -18) continue; // Keep starry northern skyline clear behind Christmas Gate!
      const s = 1.15 + (i % 4) * 0.24;
      (i % 2 === 0 ? pineATransforms : pineBTransforms).push({ x, y: 0, z, ry: i * 1.3, s });
    }
    scene.add(buildInstancedFromGLB(assets.pineA, pineATransforms));
    scene.add(buildInstancedFromGLB(assets.pineB, pineBTransforms));

    // Tier 3 Distant Vista Houses glowing gently through night fog
    const vistaConfigs = [
      { asset: assets.vistaA, x: -29, z: -18, ry: 0.35 },
      { asset: assets.vistaB, x: -12, z: -22, ry: 0.12 },
      { asset: assets.vistaA, x: 12,  z: -22, ry: -0.14 },
      { asset: assets.vistaB, x: 29,  z: -18, ry: -0.4 },
      { asset: assets.vistaA, x: -31, z: 2,   ry: 1.35 },
      { asset: assets.vistaB, x: 31,  z: 2,   ry: -1.35 }
    ];
    vistaConfigs.forEach((v) => {
      const vh = AssetCache.clone(v.asset);
      vh.position.set(v.x, 0, v.z);
      vh.rotation.y = v.ry;
      scene.add(vh);
      fx.addChimney(v.x + 1.1, 6.2, v.z);
    });

    // Instanced Snow Bushes, Roadside Snow Mounds & Firewood Logs
    const bushTransforms = [
      { x: -21.2, z: 8.6, s: 0.9 }, { x: -12.2, z: 8.4, s: 0.85 },
      { x: -21.2, z: -5.4, s: 0.9 }, { x: -12.0, z: -5.6, s: 0.85 },
      { x: 11.8, z: -5.4, s: 0.85 }, { x: 21.0, z: -5.4, s: 0.92 },
      { x: 11.8, z: 8.4, s: 0.82 }, { x: 21.2, z: 8.6, s: 0.9 },
      { x: -4.8, z: -12.2, s: 0.95 }, { x: 4.8, z: -12.2, s: 0.95 }
    ];
    scene.add(buildInstancedFromGLB(assets.snowBush, bushTransforms));

    const moundTransforms = [
      { x: -6.5, z: 12.6, ry: 0.2, s: 1.1 }, { x: 6.5, z: 12.6, ry: -0.25, s: 1.15 },
      { x: -10.5, z: 2.2, ry: 0.8, s: 1.05 }, { x: 10.5, z: 2.2, ry: -0.7, s: 1.05 },
      { x: -24.5, z: 7.5, ry: 1.4, s: 1.3 }, { x: 24.5, z: 7.5, ry: -1.3, s: 1.3 }
    ];
    scene.add(buildInstancedFromGLB(assets.snowMound, moundTransforms));

    const logsTransforms = [
      { x: -21.4, z: 6.2, ry: 0.4, s: 0.95 },
      { x: 21.0, z: -7.6, ry: -0.3, s: 0.95 }
    ];
    scene.add(buildInstancedFromGLB(assets.snowLogs, logsTransforms));

    // ---- 9. ARTICULATED PLAYER & 5 UNIQUE PHASE 4 NPCS ----
    const playerModel = AssetCache.clone(assets.player, true);
    player.rig = extractRigParts(playerModel);
    const heartGlow = createGlowSprite('#ff3b52', 1.4, 0.52);
    heartGlow.position.set(0, 1.05, 0.35);
    playerModel.add(heartGlow);
    scene.add(playerModel);

    npcs = [];
    const npcConfigs = [
      {
        id: 'npc_baker', name: 'Bà Cụ Mây (Tiệm Bánh)', style: 'baker',
        asset: assets.npcBaker, x: -13.6, z: 9.0, baseYaw: 0.45,
        badgeFn: () => (state.p4.visited.bakery ? 'Trò chuyện: Bà Cụ Mây ✓' : '✦ Trò chuyện: Bà Cụ Mây'),
        action: talkToBaker
      },
      {
        id: 'npc_artist', name: 'Cậu Họa Sĩ (Xưởng Vẽ)', style: 'artist',
        asset: assets.npcArtist, x: 18.2, z: 9.6, baseYaw: -0.4,
        badgeFn: () => {
          const lit = state.p4.artistLanterns.filter(Boolean).length;
          return state.p4.visited.artist ? 'Trò chuyện: Cậu Họa Sĩ ✓' : `✦ Trò chuyện: Cậu Họa Sĩ (${lit}/3 đèn)`;
        },
        action: talkToArtist,
        celebrate: Boolean(state.p4.visited.artist)
      },
      {
        id: 'npc_clockmaker', name: 'Bác Thợ Đồng Hồ', style: 'clockmaker',
        asset: assets.npcClockmaker, x: -5.1, z: -3.2, baseYaw: 0.65,
        badgeFn: () => (state.p4.visited.clockmaker ? 'Trò chuyện: Bác Thợ Đồng Hồ ✓' : '✦ Hỏi Bác Thợ Đồng Hồ'),
        action: talkToClockmaker
      },
      {
        id: 'npc_librarian', name: 'Ông Lão Thư Viện', style: 'librarian',
        asset: assets.npcLibrarian, x: 14.2, z: -4.4, baseYaw: -0.35,
        badgeFn: () => (state.p4.visited.librarian ? 'Trò chuyện: Ông Lão ✓' : '☆ Trò chuyện: Ông Lão Thư Viện'),
        action: talkToLibrarian
      },
      {
        id: 'npc_snowman', name: 'Người Tuyết Quảng Trường', style: 'snowman',
        asset: assets.npcSnowman, x: -4.3, z: 3.2, baseYaw: 0.42,
        badgeFn: () => 'Chào Người Tuyết',
        action: interactSnowman
      }
    ];

    npcConfigs.forEach((cfg) => {
      const m = AssetCache.clone(cfg.asset, true);
      m.position.set(cfg.x, 0, cfg.z);
      m.rotation.y = cfg.baseYaw;
      scene.add(m);
      npcs.push({ ...cfg, model: m, rig: extractRigParts(m) });
    });

    buildHouseCrestBadges();
    show3DPreloader(stageWrap, false);
  }

  // ==================== FLOATING 3D->2D HUD OVERLAYS & MINI-RADAR ====================
  function ensureHudOverlay() {
    if (!stageEl) return;
    controlsChipEl = stageEl.querySelector('.world-controls-chip');
    if (controlsChipEl && !defaultChipHtml) defaultChipHtml = controlsChipEl.innerHTML;

    hudOverlayEl = stageEl.querySelector('.w3d-hud-layer');
    if (!hudOverlayEl) {
      hudOverlayEl = document.createElement('div');
      hudOverlayEl.className = 'w3d-hud-layer';
      stageEl.appendChild(hudOverlayEl);
    }
    hudOverlayEl.innerHTML = '';

    // Compact Floating Utility Toolbar for Full-Viewport 3D Mode
    const toolsBar = document.createElement('div');
    toolsBar.className = 'w3d-topbar-tools';
    const makeBtn = (label, onClick, extraCls = '') => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `w3d-tool-btn ${extraCls}`.trim();
      b.textContent = label;
      b.addEventListener('click', onClick);
      toolsBar.appendChild(b);
      return b;
    };
    exitHouseBtnEl = makeBtn('← Ra ngoài hiên (Esc)', () => exitHouse3DWithFade(), 'w3d-exit-house-btn hidden');
    makeBtn('🎒 Túi đồ', () => document.getElementById('btn-open-inventory')?.click());
    makeBtn('💡 Gợi ý', () => document.getElementById('btn-open-hint')?.click());
    makeBtn('🗺 Bản đồ', () => openP4MapModal());
    const soundBtn = makeBtn(state.soundEnabled ? '🔊 Âm thanh' : '🔇 Đã tắt', () => {
      document.getElementById('btn-toggle-sound')?.click();
      soundBtn.textContent = state.soundEnabled ? '🔊 Âm thanh' : '🔇 Đã tắt';
    });
    makeBtn('☰ Menu', () => document.getElementById('btn-open-menu')?.click());
    hudOverlayEl.appendChild(toolsBar);

    promptEl = document.createElement('div');
    promptEl.className = 'w3d-floating-prompt hidden';
    hudOverlayEl.appendChild(promptEl);

    radarCanvas = document.createElement('canvas');
    radarCanvas.className = 'w3d-mini-radar';
    radarCanvas.width = 148;
    radarCanvas.height = 98;
    hudOverlayEl.appendChild(radarCanvas);
    radarCtx = radarCanvas.getContext('2d');

    fadeCurtainEl = stageEl.querySelector('.w3d-fade-curtain');
    if (!fadeCurtainEl) {
      fadeCurtainEl = document.createElement('div');
      fadeCurtainEl.className = 'w3d-fade-curtain';
      stageEl.appendChild(fadeCurtainEl);
    }
  }

  function buildHouseCrestBadges() {
    if (!hudOverlayEl) return;
    crestLabels.forEach((c) => c.el.remove());
    crestLabels = houses.map((h) => {
      const el = document.createElement('div');
      el.className = 'w3d-house-crest';
      el.style.borderColor = h.soulColor;
      hudOverlayEl.appendChild(el);
      return { house: h, el };
    });
    updateHouseCrestBadges();
  }

  function updateHouseCrestBadges() {
    crestLabels.forEach(({ house, el }) => {
      const done = state.p4.visited[house.stateKey];
      el.classList.toggle('done', Boolean(done));
      el.textContent = `${done ? '✓ ' : '♥ '}${house.badgeName}`;
    });
  }

  function updateProjectedOverlays() {
    if (!camera || !stageEl) return;
    // House floating crests above rooftops
    crestLabels.forEach(({ house, el }) => {
      const p = projectWorldToScreen(new THREE.Vector3(house.x, 6.1, house.z), camera, stageEl);
      const inView = p.visible && p.x > 40 && p.x < stageEl.clientWidth - 40 && p.y > -20 && p.y < stageEl.clientHeight - 40;
      el.style.display = inView ? 'block' : 'none';
      if (inView) {
        el.style.left = `${p.x.toFixed(1)}px`;
        el.style.top = `${Math.max(56, p.y).toFixed(1)}px`;
      }
    });

    // Nearby interaction prompt bubble
    if (promptEl) {
      if (nearbyTarget && !isUiBlocked()) {
        const p = projectWorldToScreen(new THREE.Vector3(nearbyTarget.x, nearbyTarget.y + 0.55, nearbyTarget.z), camera, stageEl);
        promptEl.textContent = `[E / Space] ${nearbyTarget.badge()}`;
        promptEl.style.left = `${Math.max(110, Math.min(stageEl.clientWidth - 110, p.x)).toFixed(1)}px`;
        promptEl.style.top = `${Math.max(46, Math.min(stageEl.clientHeight - 54, p.y)).toFixed(1)}px`;
        promptEl.classList.remove('hidden');
      } else {
        promptEl.classList.add('hidden');
      }
    }

    // Mini-Radar
    if (radarCtx) {
      const mw = radarCanvas.width;
      const mh = radarCanvas.height;
      radarCtx.clearRect(0, 0, mw, mh);
      radarCtx.fillStyle = 'rgba(16, 22, 40, 0.85)';
      radarCtx.fillRect(0, 0, mw, mh);
      const mapX = (wx) => ((wx + 31) / 62) * mw;
      const mapZ = (wz) => ((wz + 20) / 41) * mh;
      houses.forEach((h) => {
        const done = state.p4.visited[h.stateKey];
        radarCtx.fillStyle = h.soulColor;
        radarCtx.globalAlpha = done ? 1 : 0.72;
        radarCtx.fillRect(mapX(h.x) - 4, mapZ(h.z) - 4, 8, 8);
        if (done) {
          radarCtx.strokeStyle = '#ffffff';
          radarCtx.lineWidth = 1.4;
          radarCtx.strokeRect(mapX(h.x) - 4, mapZ(h.z) - 4, 8, 8);
        }
      });
      radarCtx.globalAlpha = 1;
      radarCtx.fillStyle = state.p4.gateUnlocked ? '#ffe678' : '#9db3cc';
      radarCtx.beginPath();
      radarCtx.arc(mapX(GATE_POS.x), mapZ(GATE_POS.z), state.p4.gateUnlocked ? 5 : 3.5, 0, Math.PI * 2);
      radarCtx.fill();
      radarCtx.fillStyle = '#ff2e44';
      radarCtx.beginPath();
      radarCtx.arc(mapX(player.x), mapZ(player.z), 4.2, 0, Math.PI * 2);
      radarCtx.fill();
    }
  }

  // ==================== INPUT & EVENTS ====================
  function isUiBlocked() {
    return !!document.querySelector('.modal-backdrop:not(.hidden)') || isTransitioning || Boolean(utDialog && utDialog.isOpen);
  }

  function bindEventsOnce() {
    if (eventsBound) return;
    eventsBound = true;

    window.addEventListener('keydown', (e) => {
      if (!running || !!document.querySelector('.modal-backdrop:not(.hidden)') || isTransitioning) return;
      if (utDialog && utDialog.isOpen) {
        if (utDialog.handleKeyDown(e)) return;
      }
      const code = e.code;
      const indoor = Boolean(interiors3D && interiors3D.isActive());
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
        e.preventDefault();
        keys.add(code);
      } else if (code === 'Space' || code === 'KeyE' || code === 'Enter' || code === 'KeyZ') {
        if (indoor && interiors3D.nearbyTarget) {
          e.preventDefault();
          interiors3D.nearbyTarget.action();
        } else if (!indoor && nearbyTarget) {
          e.preventDefault();
          nearbyTarget.action();
        }
      } else if (code === 'Escape') {
        if (indoor) exitHouse3DWithFade();
      } else if (code === 'KeyM') {
        e.preventDefault();
        openP4MapModal();
      }
    });

    window.addEventListener('keyup', (e) => keys.delete(e.code));
    window.addEventListener('blur', () => {
      keys.clear();
      dpadState.up = dpadState.down = dpadState.left = dpadState.right = false;
    });
    window.addEventListener('resize', () => {
      if (running && renderer && camera && stageEl) {
        resizeRendererToStage(renderer, camera, stageEl);
        if (interiors3D) interiors3D.resize(stageEl.clientWidth || window.innerWidth, stageEl.clientHeight || window.innerHeight);
      }
    });

    // Click in 3D canvas: raycast onto ground plane (outdoors OR inside 3D house!)
    const cEl = document.getElementById('phase4Canvas');
    if (cEl) {
      const clickRay = new THREE.Raycaster();
      const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      const hitPt = new THREE.Vector3();
      cEl.addEventListener('click', (e) => {
        if (!running || isUiBlocked() || !camera) return;
        const rect = cEl.getBoundingClientRect();
        const ndc = new THREE.Vector2(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          -((e.clientY - rect.top) / rect.height) * 2 + 1
        );
        if (interiors3D && interiors3D.isActive()) {
          interiors3D.handleClick(ndc);
          return;
        }
        clickRay.setFromCamera(ndc, camera);
        if (!clickRay.ray.intersectPlane(groundPlane, hitPt)) return;
        for (const it of getInteractables()) {
          if (Math.hypot(hitPt.x - it.x, hitPt.z - it.z) <= it.r + 1.3) {
            if (Math.hypot(player.x - it.x, player.z - it.z) <= it.r + 2.2) {
              it.action();
            } else {
              AudioEngine.click();
              showToast(`Hãy đưa nhân vật đến gần "${it.title}" để tương tác!`);
            }
            return;
          }
        }
      });
    }

    document.querySelectorAll('#p4-dpad [data-dir]').forEach((btn) => {
      const dir = btn.dataset.dir;
      const on = (e) => { e.preventDefault(); dpadState[dir] = true; btn.classList.add('pressed'); };
      const off = (e) => { e.preventDefault(); dpadState[dir] = false; btn.classList.remove('pressed'); };
      btn.addEventListener('pointerdown', on);
      btn.addEventListener('pointerup', off);
      btn.addEventListener('pointerleave', off);
      btn.addEventListener('pointercancel', off);
    });

    const btnAct = document.getElementById('btn-p4-interact');
    if (btnAct) {
      btnAct.addEventListener('click', () => {
        if (!running || isUiBlocked()) return;
        if (interiors3D && interiors3D.isActive()) {
          if (interiors3D.nearbyTarget) interiors3D.nearbyTarget.action();
        } else if (nearbyTarget) {
          nearbyTarget.action();
        }
      });
    }
    const btnMap = document.getElementById('btn-p4-map');
    if (btnMap) btnMap.addEventListener('click', openP4MapModal);
  }

  // ==================== MAIN 60 FPS SIMULATION LOOP ====================
  function update(dt) {
    elapsed += dt;
    if (dialogueZoomTimer > 0) dialogueZoomTimer = Math.max(0, dialogueZoomTimer - dt);
    if (utDialog) utDialog.update(dt, elapsed);

    // ---- ACTIVE 3D HOUSE INTERIOR BRANCH (ISOLATED FROM OUTDOOR SNOW & FOG!) ----
    if (interiors3D && interiors3D.isActive()) {
      let ix = 0, iz = 0;
      const canMoveIn = !isUiBlocked();
      if (canMoveIn) {
        if (keys.has('KeyA') || keys.has('ArrowLeft') || dpadState.left) ix -= 1;
        if (keys.has('KeyD') || keys.has('ArrowRight') || dpadState.right) ix += 1;
        if (keys.has('KeyW') || keys.has('ArrowUp') || dpadState.up) iz -= 1;
        if (keys.has('KeyS') || keys.has('ArrowDown') || dpadState.down) iz += 1;
      }
      if (ix !== 0 && iz !== 0) { ix *= 0.7071; iz *= 0.7071; }
      interiors3D.update(dt, elapsed, ix, iz, canMoveIn);

      const btnAct = document.getElementById('btn-p4-interact');
      if (btnAct) {
        const tgt = interiors3D.nearbyTarget;
        btnAct.disabled = !tgt;
        btnAct.textContent = tgt ? `✦ ${tgt.badge()}` : 'Khám phá căn phòng';
      }
      return;
    }

    const wind = skyWeather ? skyWeather.wind : { x: 0.3, z: 0.1, gust: 0.3 };

    // 1. Animate 13 modular lamps (warm organic flicker + smooth OFF->ON ignition!)
    lamps.forEach((l) => {
      const target = l.on ? 1 : 0;
      l.intensity += (target - l.intensity) * Math.min(1, 5.5 * dt);
      const flicker = 0.94 + Math.sin(elapsed * l.speed + l.phase) * 0.045 + Math.cos(elapsed * l.speed * 1.6 + l.phase) * 0.02;
      const g = l.intensity * flicker;
      if (l.bulbMat) {
        l.bulbMat.emissiveIntensity = g > 0.04 ? 2.6 * g : 0.04;
        if (l.bulbMat.emissive) l.bulbMat.emissive.setHex(g > 0.04 ? 0xffe078 : 0x26354d);
      }
      if (l.halo) l.halo.material.opacity = 0.75 * g;
      if (l.ptLight) l.ptLight.intensity = 2.6 * g;
      if (l.beacon) {
        l.beacon.visible = !l.on;
        if (!l.on) {
          const p = 0.35 + Math.sin(elapsed * 4.2 + l.phase) * 0.25;
          l.beacon.material.opacity = p;
          l.beacon.scale.setScalar(2.0 + Math.sin(elapsed * 4.2 + l.phase) * 0.35);
        }
      }
    });

    // 2. Animate East Shortcut Wooden Fence Gate
    const targetFenceAng = state.p4.shortcutOpen ? 1.35 : 0;
    fenceGateAngle += (targetFenceAng - fenceGateAngle) * Math.min(1, 4.5 * dt);
    if (eastFenceGateLeaf) eastFenceGateLeaf.rotation.y = fenceGateAngle;

    // 3. Animate 4 SOUL House Hinged Doors + Wind-Swaying Hanging Signs!
    houses.forEach((h, hi) => {
      h.doorAngle += (h.targetDoorAngle - h.doorAngle) * Math.min(1, 8.5 * dt);
      if (h.doorLeaf) h.doorLeaf.rotation.y = h.doorAngle;
      if (h.hangingSign) {
        h.hangingSign.rotation.z = Math.sin(elapsed * 2.4 + hi * 1.5) * 0.08 * wind.gust + wind.x * 0.04;
      }
    });
    if (activeDoorTransition) {
      activeDoorTransition.timer += dt;
      if (activeDoorTransition.phase === 'opening' && activeDoorTransition.timer >= 0.52) {
        const hk = activeDoorTransition.house.key;
        activeDoorTransition = null;
        enterHouse3DWithFade(hk);
      } else if (activeDoorTransition.phase === 'closing' && activeDoorTransition.timer >= 0.42) {
        activeDoorTransition = null;
      }
    }

    // 4. Animate Christmas Gate 6-State Machine
    const easeOutCubic = (u) => 1 - Math.pow(1 - u, 3);
    if (gate.state === 'unlocking') {
      gate.timer += dt;
      if (gateRig && gateRig.lockCrest) {
        gateRig.lockCrest.rotation.z = Math.sin(gate.timer * 28) * 0.14;
        const sc = 1 + Math.sin(gate.timer * 18) * 0.14;
        gateRig.lockCrest.scale.setScalar(Math.max(0.01, sc * (1 - Math.max(0, (gate.timer - 0.4) / 0.45))));
      }
      if (gate.timer >= 0.85) {
        gate.state = 'opening';
        gate.timer = 0;
        if (gateRig && gateRig.lockCrest) gateRig.lockCrest.visible = false;
        AudioEngine.puzzleComplete();
        if (fx) fx.spawnBurst(GATE_POS.x, 2.8, GATE_POS.z, '#fff2a8', 36, 4.2);
      }
    } else if (gate.state === 'opening') {
      gate.timer += dt;
      const u = Math.min(1, gate.timer / 1.35);
      gate.leafAngle = easeOutCubic(u) * 1.38;
      gate.portalGlow = easeOutCubic(u);
      if (u >= 1) {
        gate.state = 'open';
        updateP4HUD();
        openP4Dialog({
          speaker: 'Cổng Giáng Sinh Đã Mở Rộng',
          pages: [
            `Hai cánh cổng sắt phủ tuyết đã từ từ mở toang, để lộ ánh sáng vàng ấm chảy tràn từ phía sau.`,
            `Hãy bước thẳng qua <strong>Cổng Giáng Sinh</strong> để tiến vào <strong>Khu Vườn Giáng Sinh Tĩnh Lặng</strong>!`
          ]
        });
      }
    } else if (gate.state === 'open') {
      gate.leafAngle = 1.38;
      gate.portalGlow = 1;
      if (Math.abs(player.x - GATE_POS.x) < 2.2 && player.z < GATE_POS.z - 0.5) {
        gate.state = 'entering';
        state.p4.completed = true;
        saveState();
        AudioEngine.openLetter();
        if (fx) fx.spawnBurst(player.x, 1.4, player.z, '#fff2a8', 36, 4.0);
        setTimeout(() => goToPhase('cutscene5'), 650);
      }
    }

    if (gateRig) {
      if (gateRig.leafL) gateRig.leafL.rotation.y = gate.leafAngle;
      if (gateRig.leafR) gateRig.leafR.rotation.y = -gate.leafAngle;
      const glowAmt = Math.max(gate.portalGlow, state.p4.gateUnlocked ? 0.35 : 0);
      gateRig.portalSprite.material.opacity = glowAmt * (0.62 + Math.sin(elapsed * 3.0) * 0.08);
      gateRig.gateLight.intensity = 1.6 + glowAmt * 3.6;
    }

    // 5. Player Movement & Sliding Collision
    let ix = 0, iz = 0;
    const canMove = !isUiBlocked() && !activeDoorTransition &&
      gate.state !== 'unlocking' && gate.state !== 'opening' && gate.state !== 'entering';
    if (canMove) {
      if (keys.has('KeyA') || keys.has('ArrowLeft') || dpadState.left) ix -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight') || dpadState.right) ix += 1;
      if (keys.has('KeyW') || keys.has('ArrowUp') || dpadState.up) iz -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown') || dpadState.down) iz += 1;
    }
    if (ix !== 0 && iz !== 0) { ix *= 0.7071; iz *= 0.7071; }

    const maxSpeed = 6.8; // brisk comfortable pace across 62m town (~248px/s equivalent!)
    player.vx += (ix * maxSpeed - player.vx) * Math.min(1, 15 * dt);
    player.vz += (iz * maxSpeed - player.vz) * Math.min(1, 15 * dt);
    if (Math.abs(player.vx) < 0.05) player.vx = 0;
    if (Math.abs(player.vz) < 0.05) player.vz = 0;

    const speed = Math.hypot(player.vx, player.vz);
    if (speed > 0.25) {
      player.yaw = Math.atan2(player.vx, player.vz);
    }

    const res = resolveAllCollisions(
      player.x + player.vx * dt,
      player.z + player.vz * dt,
      player.r,
      getColliders(),
      WORLD_BOUNDS
    );
    player.x = res.x;
    player.z = res.z;

    if (player.rig) {
      player.rig.root.position.set(player.x, 0, player.z);
      animatePlayerRig(player.rig, speed / maxSpeed, elapsed, dt, player.yaw, fx, player, {
        wind,
        listeningToNpc: activeTalkNpc
      });
    }

    // 6. Animate all 5 Unique NPCs (Blinking Eyes + Typewriter Lip-Sync + Distinct Gestures + Cold Breath!)
    const talkInfo = utDialog ? utDialog.getTalkInfo() : { activeNpcId: null, isTyping: false, mouthState: 'closed' };
    npcs.forEach((n) => animateNpcRig(n, player, elapsed, dt, { wind, fx, talkInfo }));

    // 7. Gentle Grand Tree bulb twinkle + synchronized wind sway on tree crown & string posts!
    grandTreeBulbs.forEach((b, idx) => {
      const s = 0.92 + Math.sin(elapsed * 3.4 + idx * 1.2) * 0.14;
      b.scale.setScalar(s);
    });
    if (grandTreeRoot) {
      grandTreeRoot.rotation.z = Math.sin(elapsed * 1.5) * 0.012 * wind.gust + wind.x * 0.006;
    }
    stringPosts.forEach((sp, idx) => {
      sp.rotation.z = Math.sin(elapsed * 2.1 + idx) * 0.014 * wind.gust;
    });

    // 8. Save player position periodically
    savePosTimer += dt;
    if (savePosTimer > 2.0) {
      savePosTimer = 0;
      state.p4.playerX = to2DX(player.x);
      state.p4.playerY = to2DY(player.z);
      saveState();
    }

    // 9. Closest interactable
    let best = null;
    let bestDist = Infinity;
    if (canMove) {
      for (const it of getInteractables()) {
        const d = Math.hypot(player.x - it.x, player.z - it.z);
        if (d <= it.r && d < bestDist) { best = it; bestDist = d; }
      }
    }
    nearbyTarget = best;

    const btnAct = document.getElementById('btn-p4-interact');
    if (btnAct) {
      btnAct.disabled = !nearbyTarget;
      btnAct.textContent = nearbyTarget ? `✦ ${nearbyTarget.badge()}` : 'Di chuyển lại gần';
    }

    // 10. Living World FX, Sky/Moon/Clouds/Wind & 3/4 Horizon + Dialogue Focus Camera
    if (fx) fx.update(dt, elapsed, wind);
    if (camRig) {
      // Glide camera cleanly NORTH of the Town Square Grand Tree (z = 0.4, radius 2.9m) when at Christmas Gate!
      const nearNorthGate = player.z < -4.6 && Math.abs(player.x) < 8.5;
      const northBias = nearNorthGate ? -3.4 : 0;
      const targetZoom = dialogueZoomTimer > 0 ? 0.84 : (nearNorthGate ? 0.36 : 1.0);
      camRig.update(player.x, player.z, dt, targetZoom, northBias);
    }
    if (skyWeather && camera) {
      skyWeather.update(dt, elapsed, camera.position);
    }
  }

  function loop(ts) {
    if (!running) return;
    const rawDt = (ts - lastTs) / 1000 || 0.016;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));
    lastTs = ts;
    if (rawDt > 0.001) fpsAvg = fpsAvg * 0.92 + (1 / rawDt) * 0.08;

    update(dt);
    if (renderer) {
      if (interiors3D && interiors3D.isActive()) {
        interiors3D.render(renderer, promptEl, stageEl, isUiBlocked());
      } else if (scene && camera) {
        renderer.render(scene, camera);
        updateProjectedOverlays();
      }
    }
    rafId = requestAnimationFrame(loop);
  }

  async function start() {
    if (loading) return;
    bindEventsOnce();
    canvasEl = document.getElementById('phase4Canvas');
    stageEl = canvasEl ? canvasEl.parentElement : null;
    if (!canvasEl || !stageEl) return;

    loading = true;
    ensureHudOverlay();
    if (!renderer) renderer = createGameRenderer(canvasEl);

    try {
      await buildScene();
    } finally {
      loading = false;
    }

    // Restore player position cleanly from saved 2D/3D state
    player.x = to3DX(state.p4.playerX || 1100);
    player.z = to3DZ(state.p4.playerY || 1275);
    player.vx = 0;
    player.vz = 0;
    player.yaw = Math.PI;
    const clamped = resolveAllCollisions(player.x, player.z, player.r, getColliders(), WORLD_BOUNDS);
    player.x = clamped.x;
    player.z = clamped.z;
    if (player.rig) player.rig.root.position.set(player.x, 0, player.z);

    // Sync gate state cleanly
    if (gate.state === 'entering') gate.state = 'open';
    if (gate.state === 'open' && gateRig && gateRig.lockCrest) gateRig.lockCrest.visible = false;
    fenceGateAngle = state.p4.shortcutOpen ? 1.35 : 0;

    resizeRendererToStage(renderer, camera, stageEl);
    camRig.snapTo(player.x, player.z);

    updateP4HUD();
    if (utDialog) utDialog.close();
    showToast('✦ Đêm Giáng Sinh: Dùng WASD di chuyển, Space/E trò chuyện & mở cửa các ngôi nhà SOUL!');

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
    if (interiors3D) {
      interiors3D.close(true);
    }
    if (fadeCurtainEl) fadeCurtainEl.classList.remove('active');
    if (controlsChipEl && defaultChipHtml) controlsChipEl.innerHTML = defaultChipHtml;
    isTransitioning = false;
    exitDialogueFocus();
    if (utDialog) { utDialog.dispose(); utDialog = null; }
    if (skyWeather) { skyWeather.dispose(); skyWeather = null; }
    if (fx) { fx.dispose(); fx = null; }
    if (scene) { disposeThreeScene(scene, renderer); scene = null; }
    if (hudOverlayEl) hudOverlayEl.innerHTML = '';
    crestLabels = [];
  }

  // ==================== QA INSPECTOR API (FULL PARITY + 3D METRICS) ====================
  window.Phase4Inspector = {
    is3D: true,
    isReady: () => running && npcs.length === 5,
    getFps: () => Math.round(fpsAvg),
    getPlayerPos: () => ({ x: Number(player.x.toFixed(2)), z: Number(player.z.toFixed(2)) }),
    getNpcList: () => npcs.map((n) => ({ id: n.id, name: n.name, x: n.x, z: n.z })),
    getLamps: () => lamps.map((l) => ({ id: l.id, kind: l.kind, on: l.on, intensity: Number(l.intensity.toFixed(2)) })),
    getGateState: () => ({
      state: gate.state,
      leafAngleDeg: Math.round((gate.leafAngle * 180) / Math.PI),
      centerBlocked: getColliders().some((c) => c.id === 'col_gate_center')
    }),
    triggerGateOpen: () => {
      state.p4.visited.bakery = true;
      state.p4.visited.clockmaker = true;
      state.p4.visited.artist = true;
      state.p4.gateUnlocked = true;
      gate.state = 'closed';
      interactChristmasGate();
    },
    forceGateOpenState: () => {
      state.p4.gateUnlocked = true;
      gate.state = 'open';
      gate.leafAngle = 1.38;
      gate.portalGlow = 1;
      if (gateRig && gateRig.lockCrest) gateRig.lockCrest.visible = false;
      updateP4HUD();
    },
    teleport3D: (x, z) => {
      player.x = x;
      player.z = z;
      if (player.rig) player.rig.root.position.set(x, 0, z);
      if (camRig) {
        const nearNorth = z < -4.6 && Math.abs(x) < 8.5;
        camRig.zoomFactor = nearNorth ? 0.36 : 1.0;
        camRig.snapTo(x, nearNorth ? z - 3.4 : z);
      }
    },
    interactNpc: (id) => {
      const n = npcs.find((x) => x.id === id);
      if (n) n.action();
    },
    skipTypewriter: () => { if (utDialog) utDialog.advanceOrSkip(); },
    advanceDialog: () => { if (utDialog) utDialog.advanceOrSkip(); },
    selectDialogChoice: (idx) => { if (utDialog) utDialog.selectChoice(idx); },
    moveDialogChoice: (d) => { if (utDialog) utDialog.moveChoice(d); },
    exitDialogue: () => exitDialogueFocus(),
    getDialogDebug: () => (utDialog ? utDialog.getDebugState() : null),
    getFurnitureRotations: () => (interiors3D && interiors3D.isActive() ? interiors3D.getFurnitureRotations() : []),
    getDialogueState: () => {
      const ti = utDialog ? utDialog.getTalkInfo() : { activeNpcId: null, isTyping: false, mouthState: 'closed' };
      return {
        activeNpcId: ti.activeNpcId,
        isTyping: ti.isTyping,
        mouthState: ti.mouthState,
        dialogueBlend: camRig ? Number(camRig.dialogueBlend.toFixed(2)) : 0
      };
    },
    getNpcFaceState: (id) => {
      const n = npcs.find((x) => x.id === id);
      if (!n || !n.rig) return null;
      return {
        hasAll5Meshes: Boolean(n.rig.eyesOpen && n.rig.eyesClosed && n.rig.mouthClosed && n.rig.mouthSmall && n.rig.mouthWide),
        eyesOpen: n.rig.eyesOpen ? n.rig.eyesOpen.visible : null,
        eyesClosed: n.rig.eyesClosed ? n.rig.eyesClosed.visible : null,
        mouthClosed: n.rig.mouthClosed ? n.rig.mouthClosed.visible : null,
        mouthSmall: n.rig.mouthSmall ? n.rig.mouthSmall.visible : null,
        mouthWide: n.rig.mouthWide ? n.rig.mouthWide.visible : null
      };
    },
    getSkyInfo: () => {
      if (!skyWeather || !camera || !stageEl) return null;
      const mp = skyWeather.getMoonWorldPosition();
      const proj = projectWorldToScreen(mp, camera, stageEl);
      const onScreen = proj.visible && proj.x > 0 && proj.x < stageEl.clientWidth && proj.y > 0 && proj.y < stageEl.clientHeight;
      return {
        moonOnScreen: onScreen,
        moonScreenPos: { x: Math.round(proj.x), y: Math.round(proj.y) },
        cloudCount: skyWeather.clouds.length,
        snowLayers: fx ? fx.snowLayers.length : 0,
        wind: { x: Number(skyWeather.wind.x.toFixed(2)), gust: Number(skyWeather.wind.gust.toFixed(2)) }
      };
    },
    enterHouse: (key) => {
      const h = houses.find((x) => x.key === key);
      if (h) beginEnterHouse(h);
    },
    enterHouse3D: async (key) => {
      await enterHouse3DWithFade(key);
    },
    exitHouse3D: async () => {
      await exitHouse3DWithFade();
    },
    getInteriorState: () => {
      if (!interiors3D || !interiors3D.isActive()) return { isActive: false };
      return {
        isActive: true,
        house: interiors3D.getActiveHouse(),
        title: interiors3D.getHouseTitle(),
        hasFog: Boolean(interiors3D.scene && interiors3D.scene.fog),
        playerPos: { x: Number(interiors3D.player.x.toFixed(2)), z: Number(interiors3D.player.z.toFixed(2)) },
        collidersCount: interiors3D.colliders.length,
        interactables: interiors3D.interactables.map((it) => it.id),
        npcFaceState: interiors3D.getNpcFaceState(),
        fireFlamesCount: interiors3D.fireFlames.length,
        hasClockPendulum: Boolean(interiors3D.clockPendulum),
        dialogueBlend: interiors3D.camRig ? Number(interiors3D.camRig.dialogueBlend.toFixed(2)) : 0
      };
    },
    interactInteriorById: (id) => {
      if (!interiors3D || !interiors3D.isActive()) return false;
      const it = interiors3D.interactables.find((x) => x.id === id);
      if (!it) return false;
      it.action();
      return true;
    },
    teleportInterior: (x, z) => {
      if (!interiors3D || !interiors3D.isActive()) return null;
      const res = resolveAllCollisions(x, z, interiors3D.player.r, interiors3D.colliders, { minX: -3.55, maxX: 3.55, minZ: -2.65, maxZ: 2.85 });
      interiors3D.player.x = res.x;
      interiors3D.player.z = res.z;
      if (interiors3D.player.rig) interiors3D.player.rig.root.position.set(res.x, 0.095, res.z);
      return { requested: { x, z }, resolved: { x: Number(res.x.toFixed(2)), z: Number(res.z.toFixed(2)) } };
    },
    getRenderInfo: () => renderer ? {
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures
    } : null
  };

  return { start, stop, openMap: openP4MapModal, refreshProgress };
})();

window.Phase4World = Phase4World3D;
