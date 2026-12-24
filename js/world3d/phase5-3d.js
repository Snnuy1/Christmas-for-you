/* =========================================================================
   WORLD3D / PHASE5-3D.JS — Chương V: Khu Vườn Giáng Sinh Tĩnh Lặng (3D)
   • Serene enclosed 3D Blocky-Pixel Christmas Courtyard beyond the Gate
   • Hero 7.6m Grand Christmas Tree with 5-Tier Sequential Lighting Climax
     ("The Last Christmas Light": Tier_0 -> Tier_1 -> Tier_2 -> Tier_3 -> Star_Top)
   • 3 Carved Stone Pedestals holding independent 3D Blender Keepsakes
     (Gramophone, NOEL Ornament, Music Box) + SW Memory Lantern + 2L/2R Lamps
   • Wooden Bench safely NORTH of West stepping-stone path + ZERO corner pines!
   • Articulated Player Traveler + Articulated Người Gửi Thư (`npc_nguoi_gui_thu.glb`)
   • Preserves 100% original story, dialogues, Final Letter transition & BGM/SFX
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
import { UndertaleDialogController } from './undertale-dialog.js';

const MODEL_URLS = {
  player: 'assets/models/npcs/player_traveler.glb',
  npcSender: 'assets/models/npcs/npc_nguoi_gui_thu.glb',

  grandTree: 'assets/models/shared/grand_tree.glb',
  pineA: 'assets/models/shared/pine_tree_a.glb',
  pineB: 'assets/models/shared/pine_tree_b.glb',
  streetLamp: 'assets/models/shared/street_lamp.glb',
  parkBench: 'assets/models/shared/park_bench.glb',
  giftCluster: 'assets/models/shared/gift_cluster.glb',
  snowBush: 'assets/models/shared/snow_bush.glb',
  snowMound: 'assets/models/shared/snow_mound.glb',

  gardenPlaza: 'assets/models/phase5/p5_garden_plaza.glb',
  stepStone: 'assets/models/phase5/p5_stepping_stone.glb',
  stonePedestal: 'assets/models/phase5/stone_pedestal.glb',
  gramophone: 'assets/models/phase5/keepsake_gramophone.glb',
  ornament: 'assets/models/phase5/keepsake_ornament.glb',
  musicBox: 'assets/models/phase5/keepsake_musicbox.glb',
  letterTable: 'assets/models/phase5/letter_table.glb',
  starflower: 'assets/models/phase5/starflower_cluster.glb',
  gardenWall: 'assets/models/phase5/stone_garden_wall.glb',
  wallPillar: 'assets/models/phase5/stone_wall_pillar.glb',
  entryArch: 'assets/models/phase5/garden_entry_arch.glb',
  pixelMoon: 'assets/models/shared/pixel_moon.glb',
  pixelCloud: 'assets/models/shared/pixel_cloud.glb'
};

const GARDEN_BOUNDS = { minX: -15.6, maxX: 15.6, minZ: -8.8, maxZ: 9.2 };

const Phase5Garden3D = (() => {
  let renderer = null;
  let scene = null;
  let camera = null;
  let camRig = null;
  let fx = null;
  let skyWeather = null;
  let utDialog = null;
  let loadedAssets = null;
  let lights = null;
  let stageEl = null;
  let canvasEl = null;
  let hudOverlayEl = null;
  let promptEl = null;

  let running = false;
  let loading = false;
  let rafId = null;
  let lastTs = 0;
  let elapsed = 0;
  let fpsAvg = 60;
  let eventsBound = false;

  const player = { x: 0, z: 7.4, vx: 0, vz: 0, yaw: Math.PI, r: 0.55, rig: null };
  const keys = new Set();
  const dpadState = { up: false, down: false, left: false, right: false };
  let nearbyTarget = null;
  let climaxZoomTimer = 0;
  let activeTalkNpc = null;
  let grandTreeRoot = null;

  let lightProgress = 0;
  let lightingNow = false;
  let litTiersCount = 0; // 0..5 sequential tiers!

  // Scene references
  let treeTierObjects = [];
  let treeStarGlow = null;
  let treeBodyGlow = null;
  let treePointLight = null;
  let letterTableGlow = null;
  let letterPointLight = null;
  let starflowerGlow = null;
  let senderNpc = null;
  let keepsakeMeshes = [];
  let lampHandles = [];

  const COLLIDERS = [
    { id: 'col_tree', minX: -1.7, maxX: 1.7, minZ: -2.0, maxZ: 1.3 },
    { id: 'col_table', minX: 3.1, maxX: 5.0, minZ: 0.6, maxZ: 2.5 },
    { id: 'col_bench', minX: -11.4, maxX: -8.6, minZ: -3.7, maxZ: -2.5 }, // Safely NORTH of West stepping-stone path!
    { id: 'col_ped_1', minX: -8.4, maxX: -6.8, minZ: -5.4, maxZ: -3.8 },
    { id: 'col_ped_2', minX: 6.8, maxX: 8.4, minZ: -5.4, maxZ: -3.8 },
    { id: 'col_ped_3', minX: 7.4, maxX: 9.0, minZ: 4.7, maxZ: 6.3 },
    { id: 'col_sender', minX: -4.2, maxX: -3.2, minZ: -2.7, maxZ: -1.7 }
  ];

  // ==================== STORY & MEMORY INTERACTIONS (100% ORIGINAL) ====================
  function getMemorySummaryFromP1() {
    if (!state.p1 || !state.p1.choices || !state.p1.choices.length || typeof PUZZLE1_SONGS_CONFIG === 'undefined') {
      return 'những bản nhạc khuya dịu êm';
    }
    const lastIdx = Math.min(4, state.p1.choices.length - 1);
    const r = PUZZLE1_SONGS_CONFIG[lastIdx];
    const song = r && r.songs.find((s) => s.option === state.p1.choices[lastIdx]);
    return song ? `<strong>"${escapeHtml(song.title)}"</strong>` : 'giai điệu cuối cùng trước khi ngủ';
  }

  function markInspected(key) {
    if (!state.p5.inspected[key]) {
      state.p5.inspected[key] = true;
      saveState();
      updateP5HUD();
    }
  }

  function ensureUtDialog() {
    if (utDialog) return utDialog;
    const barEl = document.querySelector('#view-phase5 .room-dialog-bar');
    if (!barEl) return null;
    utDialog = new UndertaleDialogController(barEl, {
      getNpcAsset: (key) => (loadedAssets && loadedAssets[key]) || null,
      onTalkStateChange: (npcId) => {
        activeTalkNpc = (npcId && senderNpc && senderNpc.id === npcId) ? senderNpc : null;
        if (camRig) camRig.setDialogueFocus(activeTalkNpc ? { x: activeTalkNpc.x, z: activeTalkNpc.z } : null);
        if (activeTalkNpc && fx) {
          fx.spawnBreathPuff(activeTalkNpc.x, 1.44, activeTalkNpc.z, activeTalkNpc.rig.root.rotation.y);
        }
      },
      onFinishLine: (npcId) => {
        if (npcId && senderNpc && senderNpc.id === npcId && senderNpc.rig) {
          setRigFaceExpression(senderNpc.rig, Boolean(senderNpc.rig._currentBlink), 'closed');
        }
      }
    });
    return utDialog;
  }

  function openP5Dialog(opts) {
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
    }
  }

  function updateP5HUD() {
    const objEl = document.getElementById('p5-objective-text');
    const pillsEl = document.getElementById('p5-objective-pills');
    const memCount = Object.values(state.p5.inspected || {}).filter(Boolean).length;
    if (objEl) {
      objEl.innerHTML = state.p5.treeLit
        ? `${sketchIcon('letter_heart', 18)}<span>Phase 5: Cây thông đã rực sáng! Hãy bước đến chiếc bàn gỗ bên phải để mở Bức Thư Giáng Sinh.</span>`
        : `${sketchIcon('tree', 18)}<span>Phase 5: Khám phá Khu Vườn Giáng Sinh Tĩnh Lặng 3D & thắp sáng Cây Thông Trung Tâm</span>`;
    }
    if (pillsEl) {
      pillsEl.innerHTML = `
        <span class="clue-pill${memCount > 0 ? ' found' : ''}">✦ Ký ức đã chạm: ${memCount}/6</span>
        <span class="clue-pill${state.p5.treeLit ? ' found' : ''}">${state.p5.treeLit ? '✓ ' : ''}Cây Thông Sáng</span>
        <span class="clue-pill${state.p5.letterReached ? ' found' : ''}">${state.p5.letterReached ? '✓ ' : ''}Bức Thư Cuối</span>
      `;
    }
  }

  function interactBench() {
    AudioEngine.click();
    markInspected('bench');
    if (fx) fx.spawnBurst(-10.0, 1.2, -3.1, '#ffe4a8', 12, 2.0);
    openP5Dialog({
      speaker: 'Chiếc Ghế Gỗ Giữa Đêm Tuyết',
      pages: [
        `Bạn khẽ dừng lại bên chiếc ghế gỗ phủ tuyết, lắng nghe tiếng tuyết rơi rất khẽ trong khu vườn yên bình.`,
        `"Nếu ${escapeHtml(state.playerName || 'cậu')} đã đi một quãng đường dài đến tận đây, hãy thở thật chậm và tận hưởng khoảnh khắc này một chút nhé."`
      ]
    });
  }

  function interactKeepsakeP1() {
    AudioEngine.collect();
    markInspected('gramophone');
    if (fx) fx.spawnBurst(-7.6, 2.0, -4.6, '#ffd97d', 16, 2.4);
    openP5Dialog({
      speaker: 'Ký Ức Chương I · Máy Hát Cổ',
      pages: [
        `Chiếc máy hát đồng trên bệ đá khẽ xoay một vòng, ngân lên dư âm của ${getMemorySummaryFromP1()}.`,
        `Từng nốt nhạc dịu êm như tan vào làn tuyết đang bay lơ lửng giữa khu vườn đêm.`
      ]
    });
  }

  function interactKeepsakeP2() {
    AudioEngine.collect();
    markInspected('ornament');
    if (fx) fx.spawnBurst(7.6, 2.0, -4.6, '#ff9ca6', 16, 2.4);
    openP5Dialog({
      speaker: 'Ký Ức Chương II · Quả Châu NOEL',
      pages: [
        `Quả châu đỏ viền hoa tuyết vàng đặt trang trọng trên bệ đá lấp lánh dưới ánh trăng tròn.`,
        `Bốn chữ cái <strong>N - O - E - L</strong> mà bạn tỉ mỉ gom nhặt từ căn phòng ấm áp vẫn tỏa sáng dịu dàng.`
      ]
    });
  }

  function interactKeepsakeP3() {
    AudioEngine.collect();
    markInspected('musicbox');
    if (fx) fx.spawnBurst(8.2, 2.0, 5.5, '#9ee0c0', 16, 2.4);
    openP5Dialog({
      speaker: 'Ký Ức Chương III · Hộp Nhạc Kỷ Niệm',
      pages: [
        `Chiếc hộp nhạc gỗ cổ điển trên bệ đá khẽ vang lên ba nốt trong veo giữa không gian tĩnh lặng.`,
        `Nhờ mở khóa mật mã <strong>5320</strong>, bạn đã nhận ra món quà thật sự chính là cả chuyến hành trình đêm nay.`
      ]
    });
  }

  function interactKeepsakeP4() {
    AudioEngine.collect();
    markInspected('lantern');
    if (fx) fx.spawnBurst(-8.2, 3.2, 5.5, '#ffe484', 16, 2.4);
    openP5Dialog({
      speaker: 'Ký Ức Chương IV · Ánh Đèn Khu Phố',
      pages: [
        `Ngọn lửa nhỏ bên trong lồng đèn gợi nhớ Tiệm Bánh Lòng Tốt, Phòng Đồng Hồ Kiên Nhẫn và Xưởng Vẽ Dũng Cảm.`,
        `Chính những cuộc gặp gỡ ấy đã dẫn lối cho bạn bước qua Cổng Giáng Sinh.`
      ]
    });
  }

  function interactStarflower() {
    AudioEngine.puzzleComplete();
    markInspected('starflower');
    if (fx) fx.spawnBurst(12.2, 1.1, -1.6, '#fff2a8', 24, 3.0);
    openP5Dialog({
      speaker: 'Bông Hoa Tuyết Ánh Sao',
      pages: [
        `Khi bạn chạm nhẹ vào khóm hoa tuyết bên tường đá, hàng chục đốm sáng vàng ấm khẽ bay lên như đom đóm giữa mùa đông.`,
        `"Chúc ${escapeHtml(state.playerName || 'bạn')} luôn giữ được sự tò mò dịu dàng như thế này nhé."`
      ]
    });
  }

  function interactSenderNpc() {
    AudioEngine.openLetter();
    const pName = escapeHtml(state.playerName || 'cậu');
    if (state.p5.treeLit) {
      openP5Dialog({
        speaker: 'Người Gửi Thư',
        npcKey: 'npcSender',
        npcId: 'npc_sender',
        pages: [
          `Cây thông đã sáng rực rồi, nhìn ánh đèn vàng phủ lên tuyết đẹp quá phải không ${pName}?`,
          `Cảm ơn cậu vì đã đi trọn cả năm chương để đến tận khu vườn này cùng tớ.`
        ],
        choices: [
          {
            label: 'Lắng nghe lời nhắn cuối cùng',
            onSelect: () => {
              openP5Dialog({
                speaker: 'Người Gửi Thư',
                npcKey: 'npcSender',
                npcId: 'npc_sender',
                pages: [
                  `Mọi giai điệu, mảnh ký ức và ánh đèn đêm nay đều là cách tớ muốn nói rằng tớ trân quý cậu nhiều đến nhường nào.`,
                  `<strong>Bức Thư Giáng Sinh</strong> tớ viết riêng cho cậu đang chờ ngay trên chiếc bàn gỗ bên phải kia đấy.`
                ],
                choices: [
                  { label: 'Mở Bức Thư Giáng Sinh ngay', onSelect: openFinalLetterFromGarden },
                  { label: 'Rời đi', isLeave: true }
                ]
              });
            }
          },
          { label: 'Mở Bức Thư Giáng Sinh ngay', onSelect: openFinalLetterFromGarden },
          { label: 'Rời đi', isLeave: true }
        ]
      });
    } else {
      openP5Dialog({
        speaker: 'Người Gửi Thư',
        npcKey: 'npcSender',
        npcId: 'npc_sender',
        pages: [
          `Chào ${pName}... Cuối cùng cậu cũng bước qua được Cổng Giáng Sinh rồi.`,
          `Cứ thong thả hít thở không khí mùa đông ở đây một chút nhé, không cần vội đâu.`
        ],
        choices: [
          {
            label: 'Hỏi về khu vườn tĩnh lặng này',
            onSelect: () => {
              openP5Dialog({
                speaker: 'Người Gửi Thư',
                npcKey: 'npcSender',
                npcId: 'npc_sender',
                pages: [
                  `Khu vườn này là nơi tớ cất giữ lại những kỷ niệm nhỏ dọc theo cả chuyến đi của hai đứa mình.`,
                  `Cậu có thể dạo quanh chạm vào từng bệ đá kỷ vật trước khi thắp sáng Cây Thông Trung Tâm nhé.`
                ],
                choices: [{ label: 'Rời đi', isLeave: true }]
              });
            }
          },
          {
            label: 'Hỏi cách thắp sáng Cây Thông Trung Tâm',
            onSelect: () => {
              openP5Dialog({
                speaker: 'Người Gửi Thư',
                npcKey: 'npcSender',
                npcId: 'npc_sender',
                pages: [
                  `Cậu chỉ cần bước lại gần <strong>Cây Thông Trung Tâm</strong> và chạm nhẹ vào nó bằng Trái Tim Quyết Tâm thôi.`,
                  `Khi cả năm tầng đèn bừng sáng, bức thư tớ viết riêng cho cậu trên chiếc bàn gỗ bên phải sẽ hiện rõ.`
                ],
                choices: [{ label: 'Rời đi', isLeave: true }]
              });
            }
          },
          { label: 'Rời đi', isLeave: true }
        ]
      });
    }
  }

  function interactCentralTree() {
    if (state.p5.treeLit) {
      AudioEngine.collect();
      if (fx) fx.spawnBurst(0, 7.2, -0.3, '#fff2a8', 24, 3.2);
      openP5Dialog({
        speaker: 'Cây Thông Giáng Sinh Rực Sáng',
        pages: [
          `Ánh đèn vàng ấm từ cây thông lớn phủ dịu khắp khu vườn tĩnh lặng dưới ánh trăng tròn.`,
          `Hãy bước đến <strong>chiếc bàn gỗ bên phải</strong> để mở <strong>Bức Thư Giáng Sinh</strong> dành riêng cho ${escapeHtml(state.playerName || 'bạn')}.`
        ],
        choices: [
          { label: 'Mở Bức Thư Giáng Sinh ngay', onSelect: openFinalLetterFromGarden },
          { label: 'Rời đi', isLeave: true }
        ]
      });
      return;
    }
    if (lightingNow) return;
    lightingNow = true;
    climaxZoomTimer = 2.8;
    AudioEngine.puzzleComplete();
    state.p5.treeLit = true;
    addItem('garden_star_light', 'Ánh Sao Khu Vườn');
    saveState();
    updateP5HUD();

    openP5Dialog({
      speaker: 'Ánh Sáng Giáng Sinh Cuối Cùng',
      pages: [
        `Từng tầng đèn trên cây thông lớn lần lượt bừng sáng từ gốc lên đến ngôi sao vàng trên đỉnh...`,
        `Tuyết rơi chậm lại, cả khu vườn ngập tràn hơi ấm Giáng sinh.`
      ]
    });

    const tierHeights = [1.9, 3.1, 4.3, 5.5, 7.4];
    const tierColors = ['#ffe484', '#ff9ca6', '#9ee0c0', '#ffe484', '#fff2a8'];
    tierHeights.forEach((h, i) => {
      setTimeout(() => {
        litTiersCount = i + 1;
        if (i < 4) AudioEngine.collect();
        else AudioEngine.openLetter();
        if (fx) fx.spawnBurst(0, h, -0.3, tierColors[i], i === 4 ? 38 : 18, i === 4 ? 4.2 : 2.8);
      }, i * 420);
    });

    setTimeout(() => {
      lightingNow = false;
      if (senderNpc) senderNpc.celebrate = true;
      if (fx) fx.spawnBurst(4.0, 1.5, 1.5, '#ffe484', 26, 3.0);
      openP5Dialog({
        speaker: 'Bức Thư Cuối Cùng Đã Hiện Ra',
        pages: [
          `Dưới tán cây thông sáng rực, <strong>chiếc bàn gỗ bên phải</strong> vừa tỏa ánh sáng vàng ấm áp.`,
          `Trên mặt bàn là <strong>Bức Thư Giáng Sinh</strong> niêm phong sáp đỏ đang chờ riêng ${escapeHtml(state.playerName || 'bạn')}.`
        ],
        choices: [
          { label: 'Mở Bức Thư Giáng Sinh ngay', onSelect: openFinalLetterFromGarden },
          { label: 'Dạo thêm một chút nữa', isLeave: true }
        ]
      });
    }, 2250);
  }

  function interactLetterTable() {
    if (!state.p5.treeLit) {
      AudioEngine.click();
      openP5Dialog({
        speaker: 'Chiếc Bàn Gỗ Dưới Gốc Thông',
        pages: [
          `Trên chiếc bàn tròn đặt một chiếc đèn nhỏ cùng một phong bì đang lặng im trong ánh chạng vạng.`,
          `Hãy bước tới <strong>thắp sáng Cây Thông Trung Tâm</strong> trước rồi quay lại mở thư nhé!`
        ]
      });
      return;
    }
    openFinalLetterFromGarden();
  }

  function openFinalLetterFromGarden() {
    exitDialogueFocus();
    AudioEngine.openLetter();
    state.p5.letterReached = true;
    state.p5.completed = true;
    state.gameCompleted = true;
    saveState();
    if (fx) fx.spawnBurst(4.0, 1.6, 1.5, '#fff2a8', 32, 3.6);
    setTimeout(() => goToPhase('final'), 450);
  }

  function getInteractables() {
    return [
      { id: 'central_tree', x: 0, y: 3.4, z: -0.3, r: 3.2, title: 'Cây Thông Trung Tâm Khu Vườn', badge: () => (state.p5.treeLit ? '✦ Ngắm ánh đèn cây thông' : '✦ Thắp sáng Cây Thông Cuối Cùng'), action: interactCentralTree },
      { id: 'letter_table', x: 4.05, y: 1.8, z: 1.55, r: 2.4, title: 'Chiếc Bàn Gỗ & Bức Thư Giáng Sinh', badge: () => (state.p5.treeLit ? '♥ Mở Bức Thư Cuối Cùng!' : 'Chờ cây thông thắp sáng...'), action: interactLetterTable },
      { id: 'npc_sender', x: -3.7, y: 2.2, z: -2.2, r: 2.4, title: 'Người Gửi Thư', badge: () => '✦ Trò chuyện: Người Gửi Thư', action: interactSenderNpc },
      { id: 'garden_bench', x: -10.0, y: 1.6, z: -3.1, r: 2.4, title: 'Chiếc Ghế Gỗ Yên Tĩnh', badge: () => 'Ngồi nghỉ một chút', action: interactBench },
      { id: 'keepsake_p1', x: -7.6, y: 2.2, z: -4.6, r: 2.3, title: 'Ký Ức Chương I — Máy Hát Cổ', badge: () => 'Lắng nghe dư âm', action: interactKeepsakeP1 },
      { id: 'keepsake_p2', x: 7.6, y: 2.2, z: -4.6, r: 2.3, title: 'Ký Ức Chương II — Quả Châu NOEL', badge: () => 'Chạm quả châu', action: interactKeepsakeP2 },
      { id: 'keepsake_p3', x: 8.2, y: 2.2, z: 5.5, r: 2.3, title: 'Ký Ức Chương III — Hộp Nhạc Kỷ Niệm', badge: () => 'Nghe hộp nhạc', action: interactKeepsakeP3 },
      { id: 'keepsake_p4', x: -8.2, y: 3.1, z: 5.5, r: 2.3, title: 'Ký Ức Chương IV — Đèn Lồng Khu Phố', badge: () => 'Sưởi ấm tay', action: interactKeepsakeP4 },
      { id: 'secret_starflower', x: 12.2, y: 1.3, z: -1.6, r: 2.1, title: 'Đốm Sáng Hoa Tuyết (Bí mật)', badge: () => '✦ Chạm ánh sao', action: interactStarflower }
    ];
  }

  // ==================== BUILD 3D QUIET CHRISTMAS GARDEN ====================
  async function buildScene() {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(42, (stageEl.clientWidth || 1040) / (stageEl.clientHeight || 585), 0.5, 220);
    lights = setupChristmasNightLighting(scene, {
      skyHex: 0x161d38,
      fogDensity: 0.0115,
      hemiSky: 0x89a8e8,
      hemiGround: 0x2c2944,
      hemiIntensity: 0.78,
      moonIntensity: 1.22,
      shadowBounds: 26
    });

    // Poetic Horizon 3/4 Camera: frames the Grand Christmas Tree with the LARGE Full Moon glowing directly behind it!
    camRig = new CameraRig3D(camera, {
      ox: 0,
      oy: 7.2,
      oz: 16.4,
      lookY: 2.75,
      lookZ: -1.6,
      bounds: { minX: -6.5, maxX: 6.5, minZ: -3.2, maxZ: 5.0 }
    });

    show3DPreloader(stageEl, true, 0.08, 'Đang dựng Khu Vườn Giáng Sinh 3D...');
    const assets = await AssetCache.preload(MODEL_URLS, (p) => {
      show3DPreloader(stageEl, true, 0.08 + p * 0.86, `Đang nạp khu vườn 3D (${Math.round(p * 100)}%)...`);
    });
    loadedAssets = assets;
    ensureUtDialog();

    // Phase 5 Heightened Poetic Night Sky: LARGER Full Moon cleanly framed inside upper sky + richer mist + dreamy snow!
    skyWeather = new ChristmasNightSky(scene, {
      moonTemplate: assets.pixelMoon,
      cloudTemplate: assets.pixelCloud
    }, {
      moonOffset: new THREE.Vector3(-5.6, 8.8, -60),
      moonScale: 1.78,
      moonHaloScale: 30,
      cloudCount: 5,
      starCount: 220,
      frostCount: 20,
      sparkleCount: 160,
      bounds: { xMin: -18, xMax: 18, zMin: -12, zMax: 12 },
      zenithHex: '#0a0e26',
      midHex: '#18224a',
      horizonHex: '#2b3362',
      warmHorizonHex: '#573658',
      frostOpacity: 0.28
    });

    fx = new LivingWorldFX(scene, { xMin: -24, xMax: 24, zMin: -18, zMax: 18, height: 15 }, { denseSnow: true });

    // 1. Quiet Snow Courtyard Ground
    const groundMat = new THREE.MeshStandardMaterial({
      map: createPixelGroundTexture('#2b3859', '#384870', '#212d4a', 22),
      roughness: 0.90,
      metalness: 0.0
    });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(110, 90), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // 2. Central Circular Stone Terrace + Cross Stepping-Stone Paths
    const plaza = AssetCache.clone(assets.gardenPlaza);
    plaza.position.set(0, 0, -0.3);
    scene.add(plaza);

    const stepTransforms = [];
    // South entry path (z = +5.2 .. +9.2)
    for (let z = 5.4; z <= 9.2; z += 1.45) {
      stepTransforms.push({ x: -0.7, y: 0, z, ry: 0.06 }, { x: 0.7, y: 0, z: z + 0.35, ry: -0.08 });
    }
    // North path (z = -6.2 .. -8.4)
    for (let z = -6.2; z >= -8.2; z -= 1.4) {
      stepTransforms.push({ x: 0, y: 0, z, ry: 0.05 });
    }
    // West path (CLEAR of the bench! z = 0.0, x = -6.2 .. -14.0)
    for (let x = -6.4; x >= -14.0; x -= 1.65) {
      stepTransforms.push({ x, y: 0, z: 0.1 + (Math.round(x) % 2) * 0.18, ry: 0.1 });
    }
    // East path (z = 0.0, x = +6.4 .. +12.6)
    for (let x = 6.4; x <= 12.6; x += 1.65) {
      stepTransforms.push({ x, y: 0, z: -0.1 + (Math.round(x) % 2) * 0.18, ry: -0.1 });
    }
    scene.add(buildInstancedFromGLB(assets.stepStone, stepTransforms, { castShadow: false, receiveShadow: true }));

    // 3. Hero Central Grand Christmas Tree (lights sequentially Tier_0 -> Tier_3 -> Star_Top!)
    const tree = AssetCache.clone(assets.grandTree, true);
    tree.position.set(0, 0.16, -0.3);
    scene.add(tree);
    grandTreeRoot = tree;
    camRig.registerOccluder(tree);

    treeTierObjects = [];
    ['Tier_0', 'Tier_1', 'Tier_2', 'Tier_3', 'Star_Top'].forEach((name) => {
      const part = tree.getObjectByName(name);
      if (part) {
        const mats = [];
        part.traverse((n) => { if (n.isMesh && n.material) mats.push(n.material); });
        treeTierObjects.push({ name, obj: part, mats });
      }
    });

    treeStarGlow = createGlowSprite('#fff2a6', 5.4, 0.0);
    treeStarGlow.position.set(0, 7.65, -0.3);
    scene.add(treeStarGlow);
    treeBodyGlow = createGlowSprite('#ffd67a', 8.8, 0.0);
    treeBodyGlow.position.set(0, 3.6, 0.45);
    scene.add(treeBodyGlow);
    treePointLight = new THREE.PointLight(0xffd47a, 0.25, 28, 1.45);
    treePointLight.position.set(0, 4.6, 0.8);
    scene.add(treePointLight);

    // 4. Final Christmas Letter Round Table (right of Grand Tree)
    const table = AssetCache.clone(assets.letterTable, true);
    table.position.set(4.05, 0.16, 1.55);
    table.rotation.y = -0.3;
    scene.add(table);
    letterTableGlow = createGlowSprite('#ffe898', 2.8, 0.2);
    letterTableGlow.position.set(4.05, 1.55, 1.55);
    scene.add(letterTableGlow);
    letterPointLight = new THREE.PointLight(0xffe094, 0.8, 10, 1.8);
    letterPointLight.position.set(4.05, 1.8, 1.55);
    scene.add(letterPointLight);

    // 5. Wooden Garden Bench — Moved Safely NORTH of West Path!
    const bench = AssetCache.clone(assets.parkBench);
    bench.position.set(-10.0, 0, -3.1);
    bench.rotation.y = 0.08;
    scene.add(bench);

    // 6. 3 Carved Stone Pedestals + Independent 3D Keepsake Objects!
    keepsakeMeshes = [];
    const shrines = [
      { x: -7.6, z: -4.6, asset: assets.gramophone, glow: '#ffd97d', ry: 0.45 },
      { x: 7.6,  z: -4.6, asset: assets.ornament,   glow: '#ff9ca6', ry: -0.35 },
      { x: 8.2,  z: 5.5,  asset: assets.musicBox,   glow: '#9ee0c0', ry: -0.55 }
    ];
    shrines.forEach((s) => {
      const ped = AssetCache.clone(assets.stonePedestal);
      ped.position.set(s.x, 0, s.z);
      scene.add(ped);

      const obj = AssetCache.clone(s.asset);
      obj.position.set(s.x, 1.22, s.z);
      obj.rotation.y = s.ry;
      scene.add(obj);
      keepsakeMeshes.push({ obj, baseY: 1.22, baseRy: s.ry });

      const sp = createGlowSprite(s.glow, 2.2, 0.46);
      sp.position.set(s.x, 1.85, s.z);
      scene.add(sp);
    });

    // 7. 4 Symmetrical Garden Lamps (2 Left / 2 Right — including SW Keepsake 4 Memory Lantern!)
    lampHandles = [];
    const lampPositions = [
      { x: -5.2, z: -4.4, hasLight: true },
      { x: 5.2,  z: -4.4, hasLight: true },
      { x: 5.2,  z: 4.4,  hasLight: true },
      { x: -8.2, z: 5.5,  hasLight: true } // SW Keepsake 4 Neighborhood Memory Lantern!
    ];
    lampPositions.forEach((lp, i) => {
      const lm = AssetCache.clone(assets.streetLamp, true);
      lm.position.set(lp.x, 0, lp.z);
      scene.add(lm);
      const halo = createGlowSprite('#ffe296', 2.8, 0.72);
      halo.position.set(lp.x, 3.18, lp.z + 0.56);
      scene.add(halo);
      const pt = new THREE.PointLight(0xffcf78, 2.2, 14, 1.8);
      pt.position.set(lp.x, 3.2, lp.z + 0.6);
      scene.add(pt);
      lampHandles.push({ halo, pt, phase: i * 1.4 });
    });

    // 8. Secret Winter Starflower Cluster (East Wall)
    const sf = AssetCache.clone(assets.starflower);
    sf.position.set(12.2, 0, -1.6);
    scene.add(sf);
    starflowerGlow = createGlowSprite('#fff2a6', 2.4, 0.65);
    starflowerGlow.position.set(12.2, 0.9, -1.6);
    scene.add(starflowerGlow);

    // 9. Tier 2 Perimeter: Carved Stone Courtyard Walls + Corner Lantern Pillars + Southern Entry Arch!
    const wallTransforms = [];
    // North wall (z = -10.2)
    for (let x = -15.0; x <= 15.0; x += 3.0) wallTransforms.push({ x, y: 0, z: -10.2, ry: 0 });
    // South wall (split cleanly for Entry Arch at x = 0!)
    for (const x of [-15, -12, -9, -6, -4.1, 4.1, 6, 9, 12, 15]) wallTransforms.push({ x, y: 0, z: 10.6, ry: 0 });
    // West & East walls
    for (let z = -8.4; z <= 8.8; z += 3.0) {
      wallTransforms.push({ x: -16.8, y: 0, z, ry: Math.PI / 2 });
      wallTransforms.push({ x: 16.8, y: 0, z, ry: Math.PI / 2 });
    }
    scene.add(buildInstancedFromGLB(assets.gardenWall, wallTransforms));

    // Corner & Mid Wall Pillars with glowing cap lanterns
    const pillarTransforms = [
      { x: -16.8, z: -10.2 }, { x: 16.8, z: -10.2 },
      { x: -16.8, z: 10.6 }, { x: 16.8, z: 10.6 },
      { x: -16.8, z: 0.2 }, { x: 16.8, z: 0.2 }, { x: 0, z: -10.2 }
    ];
    scene.add(buildInstancedFromGLB(assets.wallPillar, pillarTransforms));
    pillarTransforms.forEach((p) => {
      const g = createGlowSprite('#ffe08c', 1.8, 0.52);
      g.position.set(p.x, 1.85, p.z);
      scene.add(g);
    });

    // Southern Entry Archway (framing arrival from Phase 4 Christmas Gate!)
    const entryArch = AssetCache.clone(assets.entryArch);
    entryArch.position.set(0, 0, 10.6);
    scene.add(entryArch);
    camRig.registerOccluder(entryArch);

    // 10. Tier 3 Distant Misty Pine Forest Ridge OUTSIDE the stone courtyard walls
    // (ZERO small pine trees inside the 4 inner corners, honoring user's preference!)
    const pineAT = [];
    const pineBT = [];
    for (let i = 0; i < 32; i++) {
      const ang = (Math.PI * 2 * i) / 32;
      const rx = 22.5 + (i % 3) * 3.8;
      const rz = 15.0 + ((i + 1) % 3) * 3.2;
      const x = Math.cos(ang) * rx;
      const z = Math.sin(ang) * rz;
      if (Math.abs(x) < 5 && z > 11) continue; // Keep camera south vista unobstructed!
      (i % 2 === 0 ? pineAT : pineBT).push({ x, y: 0, z, ry: i * 1.4, s: 1.15 + (i % 3) * 0.25 });
    }
    scene.add(buildInstancedFromGLB(assets.pineA, pineAT));
    scene.add(buildInstancedFromGLB(assets.pineB, pineBT));

    // 11. Articulated Player Traveler + Người Gửi Thư (`npc_nguoi_gui_thu.glb`)
    const pModel = AssetCache.clone(assets.player, true);
    player.rig = extractRigParts(pModel);
    const hGlow = createGlowSprite('#ff3b52', 1.4, 0.52);
    hGlow.position.set(0, 1.05, 0.35);
    pModel.add(hGlow);
    scene.add(pModel);

    const sModel = AssetCache.clone(assets.npcSender, true);
    sModel.position.set(-3.7, 0.16, -2.2);
    sModel.rotation.y = 0.55;
    scene.add(sModel);
    senderNpc = {
      id: 'npc_sender',
      name: 'Người Gửi Thư',
      style: 'sender',
      x: -3.7,
      z: -2.2,
      baseYaw: 0.55,
      celebrate: Boolean(state.p5.treeLit),
      model: sModel,
      rig: extractRigParts(sModel)
    };

    show3DPreloader(stageEl, false);
  }

  // ==================== OVERLAY, INPUT & LOOP ====================
  function ensureHudOverlay() {
    if (!stageEl) return;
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
    const makeBtn = (label, onClick) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'w3d-tool-btn';
      b.textContent = label;
      b.addEventListener('click', onClick);
      toolsBar.appendChild(b);
      return b;
    };
    makeBtn('🎒 Túi đồ', () => document.getElementById('btn-open-inventory')?.click());
    makeBtn('💡 Gợi ý', () => document.getElementById('btn-open-hint')?.click());
    const soundBtn = makeBtn(state.soundEnabled ? '🔊 Âm thanh' : '🔇 Đã tắt', () => {
      document.getElementById('btn-toggle-sound')?.click();
      soundBtn.textContent = state.soundEnabled ? '🔊 Âm thanh' : '🔇 Đã tắt';
    });
    makeBtn('☰ Menu', () => document.getElementById('btn-open-menu')?.click());
    hudOverlayEl.appendChild(toolsBar);

    promptEl = document.createElement('div');
    promptEl.className = 'w3d-floating-prompt hidden';
    hudOverlayEl.appendChild(promptEl);
  }

  function isModalOpen() {
    return !!document.querySelector('.modal-backdrop:not(.hidden)') || Boolean(utDialog && utDialog.isOpen);
  }

  function bindEventsOnce() {
    if (eventsBound) return;
    eventsBound = true;

    window.addEventListener('keydown', (e) => {
      if (!running || !!document.querySelector('.modal-backdrop:not(.hidden)')) return;
      if (utDialog && utDialog.isOpen) {
        if (utDialog.handleKeyDown(e)) return;
      }
      const code = e.code;
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
        e.preventDefault();
        keys.add(code);
      } else if (code === 'Space' || code === 'KeyE' || code === 'Enter' || code === 'KeyZ') {
        if (nearbyTarget) {
          e.preventDefault();
          nearbyTarget.action();
        }
      }
    });

    window.addEventListener('keyup', (e) => keys.delete(e.code));
    window.addEventListener('blur', () => {
      keys.clear();
      dpadState.up = dpadState.down = dpadState.left = dpadState.right = false;
    });
    window.addEventListener('resize', () => {
      if (running && renderer && camera && stageEl) resizeRendererToStage(renderer, camera, stageEl);
    });

    const cEl = document.getElementById('phase5Canvas');
    if (cEl) {
      const clickRay = new THREE.Raycaster();
      const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      const hitPt = new THREE.Vector3();
      cEl.addEventListener('click', (e) => {
        if (!running || isModalOpen() || !camera) return;
        const rect = cEl.getBoundingClientRect();
        const ndc = new THREE.Vector2(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          -((e.clientY - rect.top) / rect.height) * 2 + 1
        );
        clickRay.setFromCamera(ndc, camera);
        if (!clickRay.ray.intersectPlane(groundPlane, hitPt)) return;
        for (const it of getInteractables()) {
          if (Math.hypot(hitPt.x - it.x, hitPt.z - it.z) <= it.r + 1.2) {
            if (Math.hypot(player.x - it.x, player.z - it.z) <= it.r + 2.2) {
              it.action();
            } else {
              AudioEngine.click();
              showToast(`Hãy đưa nhân vật lại gần "${it.title}"!`);
            }
            return;
          }
        }
      });
    }

    document.querySelectorAll('#p5-dpad [data-dir]').forEach((btn) => {
      const dir = btn.dataset.dir;
      const on = (e) => { e.preventDefault(); dpadState[dir] = true; btn.classList.add('pressed'); };
      const off = (e) => { e.preventDefault(); dpadState[dir] = false; btn.classList.remove('pressed'); };
      btn.addEventListener('pointerdown', on);
      btn.addEventListener('pointerup', off);
      btn.addEventListener('pointerleave', off);
      btn.addEventListener('pointercancel', off);
    });

    const btnAct = document.getElementById('btn-p5-interact');
    if (btnAct) btnAct.addEventListener('click', () => { if (running && !isModalOpen() && nearbyTarget) nearbyTarget.action(); });
  }

  function update(dt) {
    elapsed += dt;
    if (climaxZoomTimer > 0) climaxZoomTimer = Math.max(0, climaxZoomTimer - dt);
    if (utDialog) utDialog.update(dt, elapsed);
    const wind = skyWeather ? skyWeather.wind : { x: 0.25, z: 0.08, gust: 0.25 };

    const targetLight = state.p5.treeLit ? 1 : 0;
    lightProgress += (targetLight - lightProgress) * Math.min(1, 1.35 * dt);

    // Update 5-tier Grand Christmas Tree sequential illumination!
    treeTierObjects.forEach((tier, idx) => {
      const isLit = litTiersCount > idx;
      const tw = isLit ? (0.88 + Math.sin(elapsed * 4.2 + idx * 1.1) * 0.22) : 0.04;
      tier.mats.forEach((m) => {
        if (m.emissiveIntensity !== undefined) m.emissiveIntensity = isLit ? 3.8 * tw : 0.05;
      });
      tier.obj.scale.setScalar(isLit ? 1.04 + Math.sin(elapsed * 3.5 + idx) * 0.06 : 0.88);
    });

    if (treeStarGlow) treeStarGlow.material.opacity = litTiersCount >= 5 ? (0.88 + Math.sin(elapsed * 3.6) * 0.12) : 0.0;
    if (treeBodyGlow) treeBodyGlow.material.opacity = lightProgress * (0.48 + Math.sin(elapsed * 2.4) * 0.06);
    if (treePointLight) treePointLight.intensity = 0.25 + lightProgress * 6.8;
    if (letterTableGlow) letterTableGlow.material.opacity = 0.18 + lightProgress * (0.65 + Math.sin(elapsed * 3.0) * 0.1);
    if (letterPointLight) letterPointLight.intensity = 0.65 + lightProgress * 2.4;
    if (starflowerGlow) {
      starflowerGlow.material.opacity = 0.48 + Math.sin(elapsed * 3.8) * 0.22;
      starflowerGlow.scale.setScalar(2.1 + Math.sin(elapsed * 3.8) * 0.35);
    }

    // Shift sky dome & fog smoothly from cool twilight to warm Christmas gold as tree lights up!
    if (lights && scene.fog) {
      const coolCol = new THREE.Color(0x161d38);
      const warmCol = new THREE.Color(0x2d213d);
      scene.background.lerpColors(coolCol, warmCol, lightProgress * 0.85);
      scene.fog.color.copy(scene.background);
      lights.hemi.intensity = 0.78 + lightProgress * 0.28;
    }
    if (skyWeather) skyWeather.setWarmth(lightProgress);
    if (grandTreeRoot) {
      grandTreeRoot.rotation.z = Math.sin(elapsed * 1.4) * 0.011 * wind.gust + wind.x * 0.005;
    }

    // Gentle keepsake levitation shimmer & lamp warmth flicker
    keepsakeMeshes.forEach((k, i) => {
      k.obj.position.y = k.baseY + Math.sin(elapsed * 1.9 + i * 1.7) * 0.035;
    });
    lampHandles.forEach((lh) => {
      const fl = 0.94 + Math.sin(elapsed * 2.5 + lh.phase) * 0.06;
      lh.pt.intensity = (2.1 + lightProgress * 0.9) * fl;
      lh.halo.material.opacity = (0.68 + lightProgress * 0.18) * fl;
    });

    // Player Movement & Sliding Collision
    let ix = 0, iz = 0;
    if (!isModalOpen()) {
      if (keys.has('KeyA') || keys.has('ArrowLeft') || dpadState.left) ix -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight') || dpadState.right) ix += 1;
      if (keys.has('KeyW') || keys.has('ArrowUp') || dpadState.up) iz -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown') || dpadState.down) iz += 1;
    }
    if (ix !== 0 && iz !== 0) { ix *= 0.7071; iz *= 0.7071; }

    const maxSpeed = 5.8; // peaceful reflective garden walk speed
    player.vx += (ix * maxSpeed - player.vx) * Math.min(1, 14 * dt);
    player.vz += (iz * maxSpeed - player.vz) * Math.min(1, 14 * dt);
    if (Math.abs(player.vx) < 0.05) player.vx = 0;
    if (Math.abs(player.vz) < 0.05) player.vz = 0;

    const speed = Math.hypot(player.vx, player.vz);
    if (speed > 0.22) player.yaw = Math.atan2(player.vx, player.vz);

    const res = resolveAllCollisions(player.x + player.vx * dt, player.z + player.vz * dt, player.r, COLLIDERS, GARDEN_BOUNDS);
    player.x = res.x;
    player.z = res.z;

    if (player.rig) {
      const onPlaza = Math.hypot(player.x, player.z + 0.3) < 5.4;
      player.rig.root.position.set(player.x, onPlaza ? 0.16 : 0.0, player.z);
      animatePlayerRig(player.rig, speed / maxSpeed, elapsed, dt, player.yaw, fx, player, {
        wind,
        listeningToNpc: activeTalkNpc
      });
    }

    if (senderNpc) {
      senderNpc.celebrate = Boolean(state.p5.treeLit);
      const talkInfo = utDialog ? utDialog.getTalkInfo() : { activeNpcId: null, isTyping: false, mouthState: 'closed' };
      animateNpcRig(senderNpc, player, elapsed, dt, { wind, fx, talkInfo });
    }

    // Closest interactable
    let best = null;
    let bestDist = Infinity;
    for (const it of getInteractables()) {
      const d = Math.hypot(player.x - it.x, player.z - it.z);
      if (d <= it.r && d < bestDist) { best = it; bestDist = d; }
    }
    nearbyTarget = best;

    const btnAct = document.getElementById('btn-p5-interact');
    if (btnAct) {
      btnAct.disabled = !nearbyTarget;
      btnAct.textContent = nearbyTarget ? `✦ ${nearbyTarget.badge()}` : 'Dạo bước trong khu vườn';
    }

    // Snow slows peacefully as tree lights up + sky/moon parallax update!
    if (fx) {
      fx.snowSpeedScale = 1.0 - lightProgress * 0.48;
      fx.update(dt, elapsed, wind);
    }
    if (camRig) {
      const targetZoom = climaxZoomTimer > 0 ? 0.86 : 1.0;
      camRig.update(player.x * 0.65, player.z * 0.55, dt, targetZoom, -0.6);
    }
    if (skyWeather && camera) {
      skyWeather.update(dt, elapsed, camera.position);
    }
  }

  function updatePrompt() {
    if (!promptEl || !camera || !stageEl) return;
    if (nearbyTarget && !isModalOpen()) {
      const p = projectWorldToScreen(new THREE.Vector3(nearbyTarget.x, nearbyTarget.y + 0.45, nearbyTarget.z), camera, stageEl);
      promptEl.textContent = `[E / Space] ${nearbyTarget.badge()}`;
      promptEl.style.left = `${Math.max(110, Math.min(stageEl.clientWidth - 110, p.x)).toFixed(1)}px`;
      promptEl.style.top = `${Math.max(46, Math.min(stageEl.clientHeight - 54, p.y)).toFixed(1)}px`;
      promptEl.classList.remove('hidden');
    } else {
      promptEl.classList.add('hidden');
    }
  }

  function loop(ts) {
    if (!running) return;
    const rawDt = (ts - lastTs) / 1000 || 0.016;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));
    lastTs = ts;
    if (rawDt > 0.001) fpsAvg = fpsAvg * 0.92 + (1 / rawDt) * 0.08;

    update(dt);
    if (renderer && scene && camera) {
      renderer.render(scene, camera);
      updatePrompt();
    }
    rafId = requestAnimationFrame(loop);
  }

  async function start() {
    if (loading) return;
    bindEventsOnce();
    canvasEl = document.getElementById('phase5Canvas');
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

    player.x = 0;
    player.z = 7.2;
    player.vx = 0;
    player.vz = 0;
    player.yaw = Math.PI;
    lightProgress = state.p5.treeLit ? 1 : 0;
    litTiersCount = state.p5.treeLit ? 5 : 0;
    if (player.rig) player.rig.root.position.set(player.x, 0, player.z);

    resizeRendererToStage(renderer, camera, stageEl);
    camRig.snapTo(0, 2.0);

    updateP5HUD();
    if (utDialog) utDialog.close();
    showToast('✦ Khu Vườn Giáng Sinh Tĩnh Lặng: Hãy dạo bước chạm vào kỷ vật và thắp sáng Cây Thông Trung Tâm!');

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
    exitDialogueFocus();
    if (utDialog) { utDialog.dispose(); utDialog = null; }
    if (skyWeather) { skyWeather.dispose(); skyWeather = null; }
    if (fx) { fx.dispose(); fx = null; }
    if (scene) { disposeThreeScene(scene, renderer); scene = null; }
    if (hudOverlayEl) hudOverlayEl.innerHTML = '';
  }

  window.Phase5Inspector = {
    is3D: true,
    isReady: () => running && Boolean(senderNpc),
    getFps: () => Math.round(fpsAvg),
    getPlayerPos: () => ({ x: Number(player.x.toFixed(2)), z: Number(player.z.toFixed(2)) }),
    triggerTreeLighting: () => interactCentralTree(),
    forceTreeLit: () => {
      state.p5.treeLit = true;
      lightProgress = 1;
      litTiersCount = 5;
      if (senderNpc) senderNpc.celebrate = true;
      update(0.016);
      if (renderer && scene && camera) renderer.render(scene, camera);
      updateP5HUD();
    },
    interactById: (id) => {
      const it = getInteractables().find((x) => x.id === id);
      if (it) it.action();
    },
    skipTypewriter: () => { if (utDialog) utDialog.advanceOrSkip(); },
    advanceDialog: () => { if (utDialog) utDialog.advanceOrSkip(); },
    selectDialogChoice: (idx) => { if (utDialog) utDialog.selectChoice(idx); },
    moveDialogChoice: (d) => { if (utDialog) utDialog.moveChoice(d); },
    exitDialogue: () => exitDialogueFocus(),
    getDialogDebug: () => (utDialog ? utDialog.getDebugState() : null),
    getDialogueState: () => {
      const ti = utDialog ? utDialog.getTalkInfo() : { activeNpcId: null, isTyping: false, mouthState: 'closed' };
      return {
        activeNpcId: ti.activeNpcId,
        isTyping: ti.isTyping,
        mouthState: ti.mouthState,
        dialogueBlend: camRig ? Number(camRig.dialogueBlend.toFixed(2)) : 0
      };
    },
    getSenderFaceState: () => {
      if (!senderNpc || !senderNpc.rig) return null;
      const r = senderNpc.rig;
      return {
        hasAll5Meshes: Boolean(r.eyesOpen && r.eyesClosed && r.mouthClosed && r.mouthSmall && r.mouthWide),
        eyesOpen: r.eyesOpen ? r.eyesOpen.visible : null,
        eyesClosed: r.eyesClosed ? r.eyesClosed.visible : null,
        mouthClosed: r.mouthClosed ? r.mouthClosed.visible : null,
        mouthSmall: r.mouthSmall ? r.mouthSmall.visible : null,
        mouthWide: r.mouthWide ? r.mouthWide.visible : null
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
    teleport3D: (x, z) => {
      player.x = x;
      player.z = z;
      if (player.rig) player.rig.root.position.set(x, 0, z);
      if (camRig) camRig.snapTo(x * 0.65, z * 0.55);
    },
    getLayoutSummary: () => ({
      is3D: true,
      lampsCount: lampHandles.length,
      pedestalShrinesCount: keepsakeMeshes.length,
      hasSenderNpc: Boolean(senderNpc),
      treeLit: Boolean(state.p5.treeLit)
    }),
    getRenderInfo: () => renderer ? {
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles
    } : null
  };

  return { start, stop };
})();

window.Phase5Garden = Phase5Garden3D;
