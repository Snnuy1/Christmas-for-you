/* =========================================================================
   WORLD3D / INTERIORS-3D.JS — Complete 3D Walkable Cutaway House Interiors
   for ALL 4 Phase 4 SOUL Houses (100% Blender GLB Assets, Zero Outdoor Snow/Fog!):
     1. Kindness     — Tiệm Bánh Quế
     2. Patience     — Nhà Thợ Đồng Hồ
     3. Bravery      — Xưởng Vẽ Đêm Đông
     4. Perseverance — Thư Viện Nhỏ
   • Verified exact Three.js right-handed front-vector rotations for 100% furniture:
     - 0° = South (+Z into room from North wall)
     - +90° = East (+X into room from West wall / Left chair facing table)
     - -90° = West (-X into room from East wall / Right chair facing table)
     - 180° = North (-Z facing study/library desk)
     - +135° = North-East (SW corner sofa facing fireplace & room center)
   • Undertale multi-page natural dialogue + interactive choices + 3D NPC Portrait
   • Zero parentheses (...) anywhere in dialogue text or speaker labels!
   ========================================================================= */

import {
  THREE,
  AssetCache,
  createGlowSprite,
  extractRigParts,
  animatePlayerRig,
  animateNpcRig,
  resolveAllCollisions,
  CameraRig3D,
  projectWorldToScreen
} from './engine-core.js';

const INTERIOR_URLS = {
  shellKindness: 'assets/models/phase4/interiors/room_shell_kindness.glb',
  shellPatience: 'assets/models/phase4/interiors/room_shell_patience.glb',
  shellBravery: 'assets/models/phase4/interiors/room_shell_bravery.glb',
  shellPerseverance: 'assets/models/phase4/interiors/room_shell_perseverance.glb',

  fireplace: 'assets/models/phase4/interiors/int_fireplace.glb',
  bakeryCounter: 'assets/models/phase4/interiors/int_bakery_counter.glb',
  teaTable: 'assets/models/phase4/interiors/int_tea_table.glb',
  woodChair: 'assets/models/phase4/interiors/int_wood_chair.glb',
  shelfBakery: 'assets/models/phase4/interiors/int_shelf_bakery.glb',
  grandfatherClock: 'assets/models/phase4/interiors/int_grandfather_clock.glb',
  studyDesk: 'assets/models/phase4/interiors/int_study_desk.glb',
  cozyBed: 'assets/models/phase4/interiors/int_cozy_bed.glb',
  readingBench: 'assets/models/phase4/interiors/int_reading_bench.glb',
  studioEasel: 'assets/models/phase4/interiors/int_studio_easel.glb',
  artTable: 'assets/models/phase4/interiors/int_art_table.glb',
  canvasRack: 'assets/models/phase4/interiors/int_canvas_rack.glb',
  cozySofa: 'assets/models/phase4/interiors/int_cozy_sofa.glb',
  grandBookshelf: 'assets/models/phase4/interiors/int_grand_bookshelf.glb',
  libraryDesk: 'assets/models/phase4/interiors/int_library_desk.glb',
  windowCurtain: 'assets/models/phase4/interiors/int_window_curtain.glb',
  miniTree: 'assets/models/phase4/interiors/int_mini_tree.glb',
  floorLamp: 'assets/models/phase4/interiors/int_floor_lamp.glb',
  rugWarm: 'assets/models/phase4/interiors/int_rug_warm.glb',
  rugCool: 'assets/models/phase4/interiors/int_rug_cool.glb',
  rugPlum: 'assets/models/phase4/interiors/int_rug_plum.glb',
  exitMat: 'assets/models/phase4/interiors/int_exit_mat.glb',

  player: 'assets/models/npcs/player_traveler.glb',
  npcBaker: 'assets/models/npcs/npc_ba_cu_may.glb',
  npcArtist: 'assets/models/npcs/npc_cau_hoa_si.glb',
  npcLibrarian: 'assets/models/npcs/npc_ong_lao_thu_vien.glb'
};

const ROOM_BOUNDS = { minX: -3.55, maxX: 3.55, minZ: -2.65, maxZ: 2.85 };
const FLOOR_Y = 0.095;

const HOUSE_META = {
  kindness: { title: '♥ Tiệm Bánh Quế — Nhà Lòng Tốt', bgHex: 0x161114, ambientHex: 0xffe4c4 },
  patience: { title: '❄ Nhà Thợ Đồng Hồ — Sự Kiên Nhẫn', bgHex: 0x101624, ambientHex: 0xcbe4ff },
  bravery: { title: '✦ Xưởng Vẽ Đêm Đông — Lòng Dũng Cảm', bgHex: 0x181214, ambientHex: 0xffdfc2 },
  perseverance: { title: '📖 Thư Viện Nhỏ — Sự Kiên Trì', bgHex: 0x15101d, ambientHex: 0xe6d4f8 }
};

export class Phase4Interiors3D {
  constructor(callbacks) {
    this.cb = callbacks; // { openDialog, closeDialog, onProgressChanged, onRequestExit, getTalkInfo }
    this.assets = null;
    this.activeHouse = null;
    this.scene = null;
    this.camera = null;
    this.camRig = null;

    this.player = { x: 0, z: 2.25, vx: 0, vz: 0, yaw: Math.PI, r: 0.44, rig: null };
    this.leftExitMatOnce = false;
    this.npc = null;
    this.colliders = [];
    this.interactables = [];
    this.placedFurniture = [];
    this.nearbyTarget = null;
    this.fireFlames = [];
    this.fireLights = [];
    this.clockPendulum = null;
    this.clockChimeBoost = 0;
    this.bursts = [];
    this.burstGeo = new THREE.BoxGeometry(0.11, 0.11, 0.11);

    this.localProgress = {
      kindnessTeaWarmed: false,
      patienceObserved: new Set(),
      perseveranceRead: new Set()
    };
  }

  async preload(onProgress) {
    if (this.assets) return this.assets;
    this.assets = await AssetCache.preload(INTERIOR_URLS, onProgress);
    return this.assets;
  }

  isActive() {
    return Boolean(this.activeHouse && this.scene);
  }

  getActiveHouse() {
    return this.activeHouse;
  }

  spawnInteriorSparkle(x, y, z, colorHex = '#ffe484', count = 14) {
    if (!this.scene) return;
    const col = new THREE.Color(colorHex);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.92 });
      const mesh = new THREE.Mesh(this.burstGeo, mat);
      mesh.position.set(x, y, z);
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 1.2 + Math.random() * 1.4;
      this.scene.add(mesh);
      this.bursts.push({
        mesh,
        vx: Math.cos(ang) * spd,
        vy: 0.9 + Math.random() * 1.5,
        vz: Math.sin(ang) * spd,
        life: 0.65 + Math.random() * 0.35
      });
    }
  }

  _place(key, bx, by, bz = FLOOR_Y, rotDeg = 0, cloneMat = false) {
    // Converts Blender room coords (bx, by, bz) -> Three.js (bx, bz, -by)
    // Local front (0,0,+1) rotated by rotDeg around +Y faces (+sin, 0, +cos):
    //   0° -> South (+Z), +90° -> East (+X), -90° -> West (-X), 180° -> North (-Z)
    const m = AssetCache.clone(this.assets[key], cloneMat);
    m.position.set(bx, bz, -by);
    m.rotation.y = (rotDeg * Math.PI) / 180;
    this.scene.add(m);
    this.placedFurniture.push({ key, x: bx, z: -by, rotDeg });
    return m;
  }

  async open(houseKey, stageEl) {
    await this.preload();
    this.close(false);

    this.activeHouse = houseKey;
    const meta = HOUSE_META[houseKey] || HOUSE_META.kindness;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(meta.bgHex);
    // ZERO outdoor fog inside heated indoor rooms!

    const w = Math.max(320, stageEl.clientWidth || window.innerWidth);
    const h = Math.max(180, stageEl.clientHeight || window.innerHeight);
    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.3, 60);

    this.camRig = new CameraRig3D(this.camera, {
      ox: 0,
      oy: 5.8,
      oz: 8.6,
      lookY: 1.25,
      lookZ: -0.45,
      bounds: { minX: -1.6, maxX: 1.6, minZ: -1.0, maxZ: 1.4 }
    });

    // Dedicated Warm Indoor Lighting System
    const hemi = new THREE.HemisphereLight(meta.ambientHex, 0x3b2a24, 1.05);
    hemi.position.set(0, 6, 0);
    this.scene.add(hemi);

    const ceilLight = new THREE.DirectionalLight(0xffe7c2, 1.15);
    ceilLight.position.set(2.5, 8.5, 5.5);
    ceilLight.castShadow = true;
    ceilLight.shadow.mapSize.set(1024, 1024);
    ceilLight.shadow.camera.near = 1;
    ceilLight.shadow.camera.far = 24;
    ceilLight.shadow.camera.left = -6;
    ceilLight.shadow.camera.right = 6;
    ceilLight.shadow.camera.top = 6;
    ceilLight.shadow.camera.bottom = -6;
    ceilLight.shadow.bias = -0.0005;
    ceilLight.shadow.normalBias = 0.025;
    this.scene.add(ceilLight);

    const lampFill = new THREE.PointLight(0xffd699, 2.2, 12, 1.5);
    lampFill.position.set(2.6, 2.5, 0.6);
    this.scene.add(lampFill);

    this.fireFlames = [];
    this.fireLights = [];
    this.clockPendulum = null;
    this.clockChimeBoost = 0;
    this.npc = null;
    this.colliders = [];
    this.interactables = [];
    this.placedFurniture = [];
    this.nearbyTarget = null;
    this.bursts = [];

    const registerFireplace = (fpObj, fx3, fz3) => {
      const fl = fpObj.getObjectByName('Fire_Flame');
      if (fl) this.fireFlames.push(fl);
      const pt = new THREE.PointLight(0xff9438, 2.9, 11, 1.55);
      pt.position.set(fx3, 0.88, fz3);
      this.scene.add(pt);
      this.fireLights.push({ pt, base: 2.9 });
    };

    const pName = escapeHtml(state.playerName || 'cháu');

    // ==================== 1. KINDNESS — TIỆM BÁNH QUẾ ====================
    if (houseKey === 'kindness') {
      this._place('shellKindness', 0, 0, 0, 0);
      this._place('exitMat', 0, -2.75, FLOOR_Y, 0);
      this._place('rugWarm', -0.7, -0.3, FLOOR_Y, 0);
      // West-wall fireplace: +90° faces EAST (+X) into the bakery!
      const fp = this._place('fireplace', -3.45, 0.6, FLOOR_Y, 90);
      registerFireplace(fp, -2.85, -0.6);
      // North-wall counter, pantry shelf & window: 0° faces SOUTH (+Z) into room!
      this._place('bakeryCounter', 0.0, 2.55, FLOOR_Y, 0);
      this._place('shelfBakery', -2.6, 2.82, FLOOR_Y, 0);
      this._place('windowCurtain', 2.4, 3.04, 1.32, 0);
      // Round tea table + 2 chairs facing DIRECTLY INTO THE TABLE!
      this._place('teaTable', -0.7, -0.3, FLOOR_Y, 0);
      this._place('woodChair', -1.58, -0.3, FLOOR_Y, 90);   // Left chair -> faces East (+X) into table!
      this._place('woodChair', 0.18, -0.3, FLOOR_Y, -90);   // Right chair -> faces West (-X) into table!
      this._place('miniTree', 3.15, 2.25, FLOOR_Y, 0);
      this._place('floorLamp', 3.35, -0.6, FLOOR_Y, 0);

      const nModel = AssetCache.clone(this.assets.npcBaker, true);
      nModel.position.set(1.65, FLOOR_Y, -0.75);
      nModel.rotation.y = -0.35;
      this.scene.add(nModel);
      this.npc = { id: 'int_baker', name: 'Bà Cụ Mây', style: 'baker', x: 1.65, z: -0.75, baseYaw: -0.35, model: nModel, rig: extractRigParts(nModel) };

      this.colliders = [
        { minX: -4.0,  maxX: -2.85, minZ: -1.68, maxZ: 0.48 }, // Fireplace (West wall)
        { minX: -1.4,  maxX: 1.4,   minZ: -3.1,  maxZ: -2.0 }, // Bakery Counter
        { minX: -3.4,  maxX: -1.8,  minZ: -3.1,  maxZ: -2.45 }, // Bakery Shelf
        { minX: -1.85, maxX: 0.48,  minZ: -0.45, maxZ: 0.98 }, // Tea Table + 2 Facing Chairs
        { minX: 2.6,   maxX: 3.7,   minZ: -2.8,  maxZ: -1.7 }, // Mini Tree
        { minX: 3.0,   maxX: 3.7,   minZ: 0.25,  maxZ: 0.95 }, // Floor Lamp
        { minX: 1.25,  maxX: 2.05,  minZ: -1.15, maxZ: -0.35 } // Bà Cụ Mây
      ];

      const pourTeaAction = () => {
        AudioEngine.collect();
        this.localProgress.kindnessTeaWarmed = true;
        const justCompleted = !state.p4.visited.bakery;
        state.p4.visited.bakery = true;
        saveState();
        this.spawnInteriorSparkle(-0.7, 1.15, 0.3, '#6ce6a4', 20);
        if (this.cb.onProgressChanged) this.cb.onProgressChanged();
        this.cb.openDialog({
          speaker: 'Bà Cụ Mây',
          npcKey: 'npcBaker',
          npcId: 'int_baker',
          pages: justCompleted
            ? [
                `Ôi thơm quá! Cảm ơn ${pName} thật nhiều vì đã rót giúp bà ấm trà quế nóng này nhé.`,
                `Đêm đông tuyết rơi lạnh buốt, chỉ một chén trà ấm thôi cũng đủ sưởi lòng khách qua đường rồi.`,
                `Bà trao cho ${pName} <strong>Dấu Ấn Lòng Tốt</strong> nè! Từ Cây Thông Quảng Trường, hãy rẽ lên góc <strong>Tây Bắc</strong> tìm <strong>Nhà Thợ Đồng Hồ</strong> nhé.`
              ]
            : [
                `Ấm trà quế nóng hổi vẫn còn bốc khói thơm lừng khắp tiệm luôn rồi.`,
                `Nhớ đi qua Cây Thông Quảng Trường rồi rẽ lên góc <strong>Tây Bắc</strong> ghé <strong>Nhà Thợ Đồng Hồ</strong> nhé!`
              ],
          choices: [
            { label: 'Rời đi', isLeave: true }
          ]
        });
      };

      const talkBakerIndoor = () => {
        AudioEngine.openLetter();
        const done = Boolean(state.p4.visited.bakery);
        this.cb.openDialog({
          speaker: 'Bà Cụ Mây',
          npcKey: 'npcBaker',
          npcId: 'int_baker',
          pages: done
            ? [
                `Chào ${pName}, ngồi nghỉ bên lò sưởi một lát cho ấm tay đi cháu.`,
                `Hương bánh gừng mới ra lò đêm nay dễ chịu lắm phải không?`
              ]
            : [
                `Hoan nghênh ${pName} bước vào Tiệm Bánh Quế nhỏ của bà!`,
                `Ngoài kia tuyết rơi dày quá, bà đang bận nướng mẻ bánh cuối cùng cho kịp đêm Giáng sinh.`
              ],
          choices: [
            {
              label: done ? 'Hỏi lại hướng đi tiếp theo' : 'Hỏi xem bà có cần giúp gì không',
              onSelect: () => {
                this.cb.openDialog({
                  speaker: 'Bà Cụ Mây',
                  npcKey: 'npcBaker',
                  npcId: 'int_baker',
                  pages: done
                    ? [
                        `Từ ngoài hiên tiệm, cháu đi thẳng ra Cây Thông Quảng Trường rồi rẽ lên góc <strong>Tây Bắc</strong>.`,
                        `Ngôi nhà mái có mặt đồng hồ vàng chính là <strong>Nhà Thợ Đồng Hồ</strong> đó cháu.`
                      ]
                    : [
                        `Cháu tốt bụng quá! Trên bàn gỗ tròn giữa phòng có <strong>ấm trà quế nóng</strong> bà vừa pha sẵn.`,
                        `Cháu lại rót giúp bà một tách để dành cho khách đi đêm nhé, rồi bà sẽ chỉ lối lên <strong>Cổng Giáng Sinh</strong> cho cháu.`
                      ],
                  choices: [
                    ...(done ? [] : [{ label: 'Đến rót ấm trà quế ngay', onSelect: pourTeaAction }]),
                    { label: 'Rời đi', isLeave: true }
                  ]
                });
              }
            },
            { label: 'Hỏi về mẻ bánh Giáng sinh đêm nay', onSelect: () => {
              this.cb.openDialog({
                speaker: 'Bà Cụ Mây',
                npcKey: 'npcBaker',
                npcId: 'int_baker',
                pages: [
                  `Bà nướng bánh quy gừng mật ong và bánh kem tuyết trắng theo công thức cũ từ hồi trẻ.`,
                  `Cứ mỗi mùa Giáng sinh, người viết bức thư cho ${pName} cũng hay ghé qua mua một hộp nhỏ mang vào Khu Vườn phía Bắc đấy.`
                ],
                choices: [{ label: 'Rời đi', isLeave: true }]
              });
            }},
            { label: 'Rời đi', isLeave: true }
          ]
        });
      };

      this.interactables = [
        {
          id: 'int_teapot', x: -0.7, y: 1.35, z: 0.3, r: 1.85, title: 'Ấm Trà Quế Nóng',
          badge: () => (state.p4.visited.bakery || this.localProgress.kindnessTeaWarmed ? '✓ Trà quế đã rót ấm' : '✦ Rót ấm trà quế nóng'),
          action: pourTeaAction
        },
        {
          id: 'int_baker', x: 1.65, y: 2.0, z: -0.75, r: 1.85, title: 'Bà Cụ Mây',
          badge: () => '✦ Trò chuyện cùng Bà Cụ Mây',
          action: talkBakerIndoor
        },
        {
          id: 'int_hearth', x: -2.85, y: 1.4, z: -0.6, r: 1.85, title: 'Lò Sưởi Tiệm Bánh',
          badge: () => 'Ngắm lò sưởi ấm',
          action: () => {
            AudioEngine.click();
            this.spawnInteriorSparkle(-2.85, 0.9, -0.6, '#ffaa44', 10);
            this.cb.openDialog({
              speaker: 'Lò Sưởi Tiệm Bánh',
              pages: [
                `Ngọn lửa củi thông cháy tí tách sau ba chiếc tất Giáng sinh treo ngay ngắn trên thành lò.`,
                `Hương quế ấm nồng lan tỏa khắp căn phòng khiến cái lạnh đêm tuyết tan biến ngay lập tức.`
              ]
            });
          }
        }
      ];

    // ==================== 2. PATIENCE — NHÀ THỢ ĐỒNG HỒ ====================
    } else if (houseKey === 'patience') {
      if (state.p4.visited.clockmaker) [0, 1, 2].forEach((i) => this.localProgress.patienceObserved.add(i));
      this._place('shellPatience', 0, 0, 0, 0);
      this._place('exitMat', 0, -2.75, FLOOR_Y, 0);
      this._place('rugCool', 0.2, 0.2, FLOOR_Y, 0);
      // Bed snug along West wall, headboard North
      this._place('cozyBed', -3.05, -0.4, FLOOR_Y, 0);
      // Window & reading bench against North wall facing South
      this._place('windowCurtain', -1.9, 3.04, 1.32, 0);
      this._place('readingBench', -1.9, 2.60, FLOOR_Y, 0);
      // Study Desk facing South (0°) + Chair tucked straight into its open left leg-well facing North (180°)!
      this._place('studyDesk', 0.3, 1.15, FLOOR_Y, 0);
      this._place('woodChair', 0.02, 0.48, FLOOR_Y, 180);
      // Grandfather clock against NE wall facing South
      const clk = this._place('grandfatherClock', 2.85, 2.65, FLOOR_Y, 0);
      this.clockPendulum = clk.getObjectByName('Clock_Pendulum');
      this._place('miniTree', 3.25, -1.1, FLOOR_Y, 0);
      this._place('floorLamp', 3.35, 0.8, FLOOR_Y, 0);

      this.colliders = [
        { minX: -3.75, maxX: -2.3,  minZ: -0.7,  maxZ: 1.5 },   // Cozy Bed
        { minX: -2.65, maxX: -1.15, minZ: -2.95, maxZ: -2.25 }, // Reading Bench
        { minX: -0.58, maxX: 1.18,  minZ: -1.62, maxZ: -0.15 }, // Study Desk + Tucked Chair
        { minX: 2.35,  maxX: 3.35,  minZ: -3.05, maxZ: -2.25 }, // Grandfather Clock
        { minX: 2.75,  maxX: 3.75,  minZ: 0.6,   maxZ: 1.6 },   // Mini Tree
        { minX: 3.0,   maxX: 3.7,   minZ: -1.15, maxZ: -0.45 }  // Floor Lamp
      ];

      const observePatience = (idx, speaker, pages, sx, sz) => {
        AudioEngine.collect();
        if (idx === 0) this.clockChimeBoost = 1.0;
        this.localProgress.patienceObserved.add(idx);
        const nowCount = this.localProgress.patienceObserved.size;
        let finishedNow = false;
        if (nowCount >= 3 && !state.p4.visited.clockmaker) {
          state.p4.visited.clockmaker = true;
          state.p4.clockObserved = true;
          saveState();
          finishedNow = true;
          AudioEngine.correct();
          if (this.cb.onProgressChanged) this.cb.onProgressChanged();
        }
        this.spawnInteriorSparkle(sx, 1.35, sz, '#7ce0ff', finishedNow ? 24 : 14);
        const finalPages = [...pages];
        if (finishedNow) {
          finalPages.push(`Sự tĩnh tâm của bạn đã kết nối trọn vẹn cả ba chi tiết trong căn phòng yên ắng này.`);
          finalPages.push(`Bạn nhận được <strong>Dấu Ấn Sự Kiên Nhẫn</strong>! Điểm dừng chân tiếp theo là <strong>Xưởng Vẽ Đêm Đông</strong> ở góc <strong>Đông Nam</strong>.`);
        }
        this.cb.openDialog({ speaker, pages: finalPages });
      };

      this.interactables = [
        {
          id: 'int_clock', x: 2.85, y: 2.1, z: -2.4, r: 2.0, title: 'Đồng Hồ Quả Lắc Gia Truyền',
          badge: () => (this.localProgress.patienceObserved.has(0) ? '✓ Đồng hồ quả lắc' : '✦ Lắng nghe đồng hồ'),
          action: () => observePatience(
            0, 'Chiếc Đồng Hồ Quả Lắc Cổ',
            [
              `Tiếng tích tắc đều đặn ngân vang giữa căn phòng yên ắng, quả lắc đồng khẽ đung đưa nhịp nhàng.`,
              `Kim giờ đang dừng ngay mốc <strong>III giờ hướng Đông</strong>, như một lời nhắc nhở hãy dõi theo dãy đèn ở phía Đông Nam.`
            ],
            2.85, -2.5
          )
        },
        {
          id: 'int_pwin', x: -1.9, y: 1.9, z: -2.4, r: 2.0, title: 'Ô Cửa Sổ Ánh Trăng Xanh',
          badge: () => (this.localProgress.patienceObserved.has(1) ? '✓ Cửa sổ tuyết' : '✦ Ngắm cửa sổ đêm'),
          action: () => observePatience(
            1, 'Ô Cửa Sổ Ánh Trăng Xanh',
            [
              `Bên ngoài khung kính mờ sương tuyết, vầng trăng tròn tỏa ánh sáng xanh dịu khắp mái nhà.`,
              `Nhìn xa về góc <strong>Đông Nam</strong>, dãy đèn đường ngoài sân Xưởng Vẽ đều đã bị gió tuyết thổi tắt.`
            ],
            -1.9, -2.6
          )
        },
        {
          id: 'int_pnote', x: 0.3, y: 1.35, z: -1.15, r: 1.95, title: 'Tờ Ghi Chú Trên Bàn',
          badge: () => (this.localProgress.patienceObserved.has(2) ? '✓ Ghi chú trên bàn' : '✦ Đọc ghi chú trên bàn'),
          action: () => observePatience(
            2, 'Tờ Ghi Chú Của Thợ Đồng Hồ',
            [
              `Trên mặt bàn gỗ đặt một mảnh giấy ngay ngắn bên cạnh ngọn nến đang cháy dịu.`,
              `"Tôi ra quảng trường chỉnh giờ đón Giao thừa. Người đủ kiên nhẫn ghé thăm căn phòng này, xin hãy sang <strong>Xưởng Vẽ ở Đông Nam</strong> giúp cậu họa sĩ trẻ nhé."`
            ],
            0.3, -1.15
          )
        }
      ];

    // ==================== 3. BRAVERY — XƯỞNG VẼ ĐÊM ĐÔNG ====================
    } else if (houseKey === 'bravery') {
      state.p4.artistTalked = true;
      saveState();
      this._place('shellBravery', 0, 0, 0, 0);
      this._place('exitMat', 0, -2.75, FLOOR_Y, 0);
      this._place('rugWarm', -0.2, 0.0, FLOOR_Y, 0);
      // West-wall sofa: +90° faces EAST (+X) into the studio!
      this._place('cozySofa', -3.05, -0.2, FLOOR_Y, 90);
      // North-wall window, fireplace, easel & canvas rack: 0° / +14° face SOUTH into studio!
      this._place('windowCurtain', 0.1, 3.04, 1.40, 0);
      this._place('studioEasel', -0.9, 1.25, FLOOR_Y, 14);
      // East-wall art table: -90° faces WEST (-X) into the studio!
      this._place('artTable', 3.15, 0.5, FLOOR_Y, -90);
      this._place('canvasRack', 2.55, 2.65, FLOOR_Y, 0);
      const fp = this._place('fireplace', -2.65, 2.55, FLOOR_Y, 0);
      registerFireplace(fp, -2.65, -2.0);
      this._place('floorLamp', 3.30, -1.2, FLOOR_Y, 0);

      const nModel = AssetCache.clone(this.assets.npcArtist, true);
      nModel.position.set(1.2, FLOOR_Y, -0.9);
      nModel.rotation.y = -0.32;
      this.scene.add(nModel);
      this.npc = {
        id: 'int_artist', name: 'Cậu Họa Sĩ', style: 'artist',
        x: 1.2, z: -0.9, baseYaw: -0.32,
        celebrate: Boolean(state.p4.visited.artist),
        model: nModel, rig: extractRigParts(nModel)
      };

      this.colliders = [
        { minX: -3.62, maxX: -2.42, minZ: -0.82, maxZ: 1.22 }, // Cozy Sofa (West wall)
        { minX: -3.75, maxX: -1.55, minZ: -3.1,  maxZ: -2.0 }, // Fireplace (North wall)
        { minX: -1.55, maxX: -0.25, minZ: -1.8,  maxZ: -0.7 }, // Studio Easel
        { minX: 2.65,  maxX: 3.68,  minZ: -1.32, maxZ: 0.35 }, // Art Table (East wall)
        { minX: 1.85,  maxX: 3.25,  minZ: -3.05, maxZ: -2.25 }, // Canvas Rack
        { minX: 2.95,  maxX: 3.65,  minZ: 0.85,  maxZ: 1.55 }, // Floor Lamp
        { minX: 0.8,   maxX: 1.6,   minZ: -1.3,  maxZ: -0.5 }  // Cậu Họa Sĩ
      ];

      const talkArtistIndoor = () => {
        AudioEngine.click();
        const lit = state.p4.artistLanterns.filter(Boolean).length;
        if (!state.p4.visited.artist && lit >= 3) {
          state.p4.visited.artist = true;
          saveState();
          if (this.npc) this.npc.celebrate = true;
          AudioEngine.correct();
          this.spawnInteriorSparkle(1.2, 1.4, -0.9, '#ffab52', 24);
          if (this.cb.onProgressChanged) this.cb.onProgressChanged();
          this.cb.openDialog({
            speaker: 'Cậu Họa Sĩ',
            npcKey: 'npcArtist',
            npcId: 'int_artist',
            pages: [
              `Tuyệt vời quá!! Cậu đã thắp sáng đủ cả ba ngọn đèn đường ngoài sân rồi!`,
              `Ánh sáng vàng từ ngoài hiên hắt vào bức tranh đẹp hơn mọi thứ tớ từng vẽ.`,
              `Tớ trao cho cậu <strong>Dấu Ấn Lòng Dũng Cảm</strong> nhé! Cổng Giáng Sinh ở chính Bắc đang chờ cậu đó.`
            ],
            choices: [{ label: 'Rời đi', isLeave: true }]
          });
          return;
        }
        const done = Boolean(state.p4.visited.artist);
        this.cb.openDialog({
          speaker: 'Cậu Họa Sĩ',
          npcKey: 'npcArtist',
          npcId: 'int_artist',
          pages: done
            ? [
                `Chào ${escapeHtml(state.playerName || 'bạn')}! Cảm ơn cậu đã giúp tớ thắp lại ánh đèn cho cả góc phố Đông Nam.`,
                `Nhờ có ánh sáng ấm áp ngoài sân, bức tranh đêm nay cuối cùng cũng hoàn thiện rồi.`
              ]
            : [
                `Chào ${escapeHtml(state.playerName || 'bạn')}! Chào mừng ghé thăm Xưởng Vẽ Đêm Đông của tớ.`,
                `Tớ đang cố vẽ lại khoảnh khắc Cổng Giáng Sinh mở ra, nhưng ngoài sân giờ tối quá.`
              ],
          choices: [
            {
              label: done ? 'Hỏi về Cổng Giáng Sinh phía Bắc' : 'Hỏi về ba ngọn đèn đường ngoài sân',
              onSelect: () => {
                this.cb.openDialog({
                  speaker: 'Cậu Họa Sĩ',
                  npcKey: 'npcArtist',
                  npcId: 'int_artist',
                  pages: done
                    ? [
                        `Khi đã cầm đủ ba Dấu Ấn chính trong tay, cậu cứ bước thẳng lên chính Bắc nhé.`,
                        `Cánh cổng sắt phủ tuyết sẽ tự mở ra con đường dẫn vào Khu Vườn tĩnh lặng.`
                      ]
                    : [
                        `Gió tuyết vừa thổi tắt mất <strong>ba chiếc đèn đường cổ</strong> quanh sân ngoài xưởng vẽ, hiện mới sáng ${lit} trên 3 ngọn.`,
                        `Cậu hãy bước ra sân chạm vào những ngọn đèn đang tắt để thắp chúng lên nhé, tớ sẽ tặng cậu <strong>Dấu Ấn Lòng Dũng Cảm</strong>!`
                      ],
                  choices: [{ label: 'Rời đi', isLeave: true }]
                });
              }
            },
            {
              label: 'Hỏi về bức tranh trên giá vẽ',
              onSelect: () => {
                this.cb.openDialog({
                  speaker: 'Cậu Họa Sĩ',
                  npcKey: 'npcArtist',
                  npcId: 'int_artist',
                  pages: [
                    `Đó là bức tranh tớ vẽ <strong>Cổng Giáng Sinh</strong> dưới ánh trăng tròn giữa đêm tuyết.`,
                    `Tớ tin lòng dũng cảm không phải là không sợ bóng tối, mà là dám tự tay thắp lên ngọn lửa nhỏ đầu tiên.`
                  ],
                  choices: [{ label: 'Rời đi', isLeave: true }]
                });
              }
            },
            { label: 'Rời đi', isLeave: true }
          ]
        });
      };

      this.interactables = [
        {
          id: 'int_artist', x: 1.2, y: 2.05, z: -0.9, r: 1.9, title: 'Cậu Họa Sĩ',
          badge: () => {
            const lit = state.p4.artistLanterns.filter(Boolean).length;
            return state.p4.visited.artist ? '✓ Trò chuyện cùng Cậu Họa Sĩ' : `✦ Trò chuyện cùng Cậu Họa Sĩ · ${lit}/3 đèn`;
          },
          action: talkArtistIndoor
        },
        {
          id: 'int_easel', x: -0.9, y: 1.7, z: -1.25, r: 1.85, title: 'Bức Tranh Cổng Giáng Sinh',
          badge: () => 'Xem bức tranh Cổng Giáng Sinh',
          action: () => {
            AudioEngine.openLetter();
            this.spawnInteriorSparkle(-0.9, 1.45, -1.25, '#ffe484', 12);
            this.cb.openDialog({
              speaker: 'Bức Tranh Trên Giá Vẽ',
              pages: [
                `Bức tranh vẽ hai trụ đá phủ tuyết của <strong>Cổng Giáng Sinh</strong> dưới vầng trăng tròn sáng tỏ.`,
                `Phía sau cánh cổng là một luồng ánh sáng vàng ấm đang lặng lẽ vẫy gọi người bước tới.`
              ]
            });
          }
        },
        {
          id: 'int_skylight', x: 0.1, y: 2.0, z: -2.6, r: 1.9, title: 'Ô Cửa Trời Sao',
          badge: () => 'Ngắm trời sao qua cửa sổ',
          action: () => {
            AudioEngine.click();
            this.cb.openDialog({
              speaker: 'Ô Cửa Sổ Xưởng Vẽ',
              pages: [
                `Những vì sao mùa đông sáng rõ sau lớp kính phủ tuyết mịn, soi dịu lên bảng màu trên bàn vẽ.`
              ]
            });
          }
        }
      ];

    // ==================== 4. PERSEVERANCE — THƯ VIỆN NHỎ ====================
    } else if (houseKey === 'perseverance') {
      if (state.p4.visited.librarian) [0, 1].forEach((i) => this.localProgress.perseveranceRead.add(i));
      this._place('shellPerseverance', 0, 0, 0, 0);
      this._place('exitMat', 0, -2.75, FLOOR_Y, 0);
      this._place('rugPlum', -0.3, 0.2, FLOOR_Y, 0);
      // West-wall fireplace: +90° faces EAST (+X) into the library!
      const fp = this._place('fireplace', -3.45, 0.7, FLOOR_Y, 90);
      registerFireplace(fp, -2.85, -0.7);
      // SW corner reading sofa: +135° faces NORTH-EAST toward fireplace & room center!
      this._place('cozySofa', -2.50, -1.55, FLOOR_Y, 135);
      // North-wall window & library desk facing South + Chair tucked straight into desk leg-well facing North (180°)!
      this._place('windowCurtain', -0.5, 3.04, 1.32, 0);
      this._place('libraryDesk', -0.3, 0.95, FLOOR_Y, 0);
      this._place('woodChair', -0.3, 0.25, FLOOR_Y, 180);
      // East-wall grand bookshelf: -90° faces WEST (-X) into the library!
      this._place('grandBookshelf', 3.40, 0.85, FLOOR_Y, -90);
      // North-wall grand bookshelf: 0° faces SOUTH (+Z) into the library!
      this._place('grandBookshelf', 2.15, 2.80, FLOOR_Y, 0);
      this._place('miniTree', -2.25, 2.55, FLOOR_Y, 0);
      this._place('floorLamp', 3.35, -1.2, FLOOR_Y, 0);

      const nModel = AssetCache.clone(this.assets.npcLibrarian, true);
      nModel.position.set(1.55, FLOOR_Y, 0.55);
      nModel.rotation.y = -0.35;
      this.scene.add(nModel);
      this.npc = {
        id: 'int_librarian', name: 'Ông Lão Thư Viện', style: 'librarian',
        x: 1.55, z: 0.55, baseYaw: -0.35,
        model: nModel, rig: extractRigParts(nModel)
      };

      this.colliders = [
        { minX: -4.0,  maxX: -2.85, minZ: -1.78, maxZ: 0.38 },  // Fireplace (West wall)
        { minX: -3.45, maxX: -1.65, minZ: 0.75,  maxZ: 2.30 },  // SW Reading Sofa
        { minX: -1.25, maxX: 0.65,  minZ: -1.45, maxZ: 0.10 },  // Library Desk + Tucked Chair
        { minX: 2.95,  maxX: 3.78,  minZ: -1.8,  maxZ: 0.12 },  // East Bookshelf
        { minX: 1.2,   maxX: 3.1,   minZ: -3.15, maxZ: -2.45 }, // North Bookshelf
        { minX: -2.75, maxX: -1.75, minZ: -3.05, maxZ: -2.05 }, // Mini Tree
        { minX: 3.0,   maxX: 3.7,   minZ: 0.85,  maxZ: 1.55 },  // Floor Lamp
        { minX: 1.15,  maxX: 1.95,  minZ: 0.15,  maxZ: 0.95 }   // Ông Lão Thư Viện
      ];

      const readFragment = (idx, speaker, pages, sx, sz) => {
        AudioEngine.openLetter();
        this.localProgress.perseveranceRead.add(idx);
        const nowCount = this.localProgress.perseveranceRead.size;
        let finishedNow = false;
        if (nowCount >= 2 && !state.p4.visited.librarian) {
          state.p4.visited.librarian = true;
          state.p4.shortcutOpen = true;
          addItem('snow_lantern_charm', 'Đèn Lồng Tuyết Kỷ Niệm');
          saveState();
          finishedNow = true;
          AudioEngine.puzzleComplete();
          if (this.cb.onProgressChanged) this.cb.onProgressChanged();
        }
        this.spawnInteriorSparkle(sx, 1.35, sz, '#caa0ff', finishedNow ? 26 : 14);
        const outPages = [...pages];
        if (finishedNow) {
          outPages.push(`Cháu đã ghép trọn vẹn cả hai mảnh câu chuyện rồi! Ta tặng cháu <strong>Đèn Lồng Tuyết Kỷ Niệm</strong> nhé.`);
          outPages.push(`Cánh <strong>Cổng Hàng Rào Gỗ Lối Tắt</strong> phía Nam thư viện cũng đã được mở rộng cho cháu đi lại thuận tiện hơn.`);
        }
        this.cb.openDialog({
          speaker: finishedNow ? 'Ông Lão Thư Viện' : speaker,
          npcKey: finishedNow ? 'npcLibrarian' : null,
          npcId: finishedNow ? 'int_librarian' : null,
          pages: outPages,
          choices: finishedNow ? [{ label: 'Rời đi', isLeave: true }] : []
        });
      };

      const talkLibrarianIndoor = () => {
        AudioEngine.openLetter();
        const done = Boolean(state.p4.visited.librarian);
        this.cb.openDialog({
          speaker: 'Ông Lão Thư Viện',
          npcKey: 'npcLibrarian',
          npcId: 'int_librarian',
          pages: done
            ? [
                `Chào ${pName}, ngọn lửa trong lò sưởi hôm nay cháy thật êm ả.`,
                `Cánh cổng hàng rào gỗ lối tắt phía Nam đã mở sẵn, cháu cứ thoải mái đi lại giữa hai con đường nhé.`
              ]
            : [
                `Mời ${pName} bước vào thư viện nhỏ ấm áp của ta!`,
                `Hiếm có vị khách nào đủ kiên trì lần theo dấu tuyết lên tận góc Đông Bắc yên tĩnh này lắm.`
              ],
          choices: [
            {
              label: done ? 'Hỏi về Người Gửi Thư' : 'Hỏi về hai mảnh nhật ký trong thư viện',
              onSelect: () => {
                this.cb.openDialog({
                  speaker: 'Ông Lão Thư Viện',
                  npcKey: 'npcLibrarian',
                  npcId: 'int_librarian',
                  pages: done
                    ? [
                        `Người gửi bức thư cho ${pName} từng ngồi hàng giờ ngay chiếc bàn kia để chọn từng lời chúc thật chân thành.`,
                        `Hãy bước qua Cổng Giáng Sinh phía Bắc khi cháu sẵn sàng nhé, họ đang chờ cháu trong khu vườn đó.`
                      ]
                    : [
                        `Ta có lưu giữ <strong>Trang Nhật Ký Mùa Đông</strong> mở sẵn trên bàn viết và <strong>Cuốn Sách Bìa Đỏ</strong> trên kệ sách phía Đông.`,
                        `Cháu cứ tự nhiên lại đọc cả hai mảnh ấy, rồi ta sẽ mở <strong>Cổng Lối Tắt Phía Đông</strong> tặng cháu!`
                      ],
                  choices: [{ label: 'Rời đi', isLeave: true }]
                });
              }
            },
            { label: 'Rời đi', isLeave: true }
          ]
        });
      };

      this.interactables = [
        {
          id: 'int_journal', x: -0.3, y: 1.35, z: -0.95, r: 1.95, title: 'Trang Nhật Ký Mùa Đông',
          badge: () => (this.localProgress.perseveranceRead.has(0) ? '✓ Nhật ký 1/2' : '✦ Đọc trang nhật ký'),
          action: () => readFragment(
            0, 'Trang Nhật Ký Mùa Đông',
            [
              `Trang giấy mở sẵn bên ngọn nến ghi bằng nét mực tím gọn gàng.`,
              `"Đêm nào gần Giáng sinh, người viết thư ấy cũng ghé qua góc phố này, lặng lẽ ngắm từng ánh đèn đường rồi bước qua Cổng Bắc ngồi trong khu vườn tĩnh lặng."`
            ],
            -0.3, -0.95
          )
        },
        {
          id: 'int_shelf', x: 2.85, y: 1.7, z: -0.85, r: 2.0, title: 'Cuốn Sách Bìa Đỏ Trên Kệ',
          badge: () => (this.localProgress.perseveranceRead.has(1) ? '✓ Kệ sách 2/2' : '✦ Tìm sách bìa đỏ'),
          action: () => readFragment(
            1, 'Cuốn Sách Bìa Đỏ Trên Kệ',
            [
              `Kẹp giữa những trang sách bìa đỏ là chiếc chìa khóa rào gỗ buộc dải ruy-băng tím.`,
              `"Dành cho người đủ kiên trì khám phá tới tận góc Đông Bắc này — chúc hành trình đêm nay của cháu thật nhiều ấm áp."`
            ],
            3.0, -0.85
          )
        },
        {
          id: 'int_librarian', x: 1.55, y: 2.0, z: 0.55, r: 1.85, title: 'Ông Lão Thư Viện',
          badge: () => '✦ Trò chuyện cùng Ông Lão Thư Viện',
          action: talkLibrarianIndoor
        }
      ];
    }

    // South threshold Exit Doormat interactable
    this.interactables.push({
      id: 'int_exit', x: 0, y: 0.9, z: 2.65, r: 1.45, title: 'Cửa Ra Ngoài Hiên',
      badge: () => '← Bước ra ngoài hiên',
      action: () => { if (this.cb.onRequestExit) this.cb.onRequestExit(); }
    });

    // Spawn Player on South welcome mat facing inward (North, yaw = PI)
    const pModel = AssetCache.clone(this.assets.player, true);
    this.player.rig = extractRigParts(pModel);
    const hGlow = createGlowSprite('#ff3b52', 1.2, 0.45);
    hGlow.position.set(0, 1.05, 0.35);
    pModel.add(hGlow);
    this.scene.add(pModel);

    this.player.x = 0;
    this.player.z = 2.15;
    this.player.vx = 0;
    this.player.vz = 0;
    this.player.yaw = Math.PI;
    this.leftExitMatOnce = false;
    pModel.position.set(this.player.x, FLOOR_Y, this.player.z);

    this.camRig.snapTo(0, 0.4);
    if (typeof showToast === 'function') showToast(meta.title);
  }

  resize(w, h) {
    if (!this.camera) return;
    this.camera.aspect = Math.max(1, w) / Math.max(1, h);
    this.camera.updateProjectionMatrix();
  }

  setDialogueFocus(npcId = null) {
    if (!this.camRig) return;
    if (npcId && this.npc && this.npc.id === npcId) {
      this.camRig.setDialogueFocus({ x: this.npc.x, z: this.npc.z });
    } else {
      this.camRig.setDialogueFocus(null);
    }
  }

  handleClick(ndc) {
    if (!this.isActive() || !this.camera) return;
    const ray = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -FLOOR_Y);
    const hit = new THREE.Vector3();
    ray.setFromCamera(ndc, this.camera);
    if (!ray.ray.intersectPlane(plane, hit)) return;
    for (const it of this.interactables) {
      if (Math.hypot(hit.x - it.x, hit.z - it.z) <= it.r + 0.65) {
        if (Math.hypot(this.player.x - it.x, this.player.z - it.z) <= it.r + 1.4) {
          it.action();
        } else {
          AudioEngine.click();
          showToast(`Hãy đưa nhân vật lại gần "${it.title}"!`);
        }
        return;
      }
    }
  }

  update(dt, elapsed, ix, iz, canMove) {
    if (!this.isActive()) return;

    this.fireFlames.forEach((fl, i) => {
      const sy = 0.88 + Math.sin(elapsed * 11.5 + i * 2) * 0.14 + Math.cos(elapsed * 17.2) * 0.06;
      const sx = 0.94 + Math.sin(elapsed * 8.4 + i) * 0.08;
      fl.scale.set(sx, sy, sx);
    });
    this.fireLights.forEach((fl, i) => {
      fl.pt.intensity = fl.base * (0.90 + Math.sin(elapsed * 9.5 + i) * 0.12 + Math.cos(elapsed * 15.1) * 0.05);
    });
    if (this.clockPendulum) {
      this.clockChimeBoost = Math.max(0, this.clockChimeBoost - dt * 0.38);
      const amp = 0.24 + this.clockChimeBoost * 0.18;
      this.clockPendulum.rotation.z = Math.sin(elapsed * 2.7) * amp;
    }

    const maxSpeed = 4.6;
    const mx = canMove ? ix : 0;
    const mz = canMove ? iz : 0;
    this.player.vx += (mx * maxSpeed - this.player.vx) * Math.min(1, 15 * dt);
    this.player.vz += (mz * maxSpeed - this.player.vz) * Math.min(1, 15 * dt);
    if (Math.abs(this.player.vx) < 0.04) this.player.vx = 0;
    if (Math.abs(this.player.vz) < 0.04) this.player.vz = 0;

    const speed = Math.hypot(this.player.vx, this.player.vz);
    if (speed > 0.2) this.player.yaw = Math.atan2(this.player.vx, this.player.vz);

    const res = resolveAllCollisions(
      this.player.x + this.player.vx * dt,
      this.player.z + this.player.vz * dt,
      this.player.r,
      this.colliders,
      ROOM_BOUNDS
    );
    this.player.x = res.x;
    this.player.z = res.z;

    const talkInfo = this.cb.getTalkInfo ? this.cb.getTalkInfo() : null;
    const activeNpc = (this.npc && talkInfo && talkInfo.activeNpcId === this.npc.id) ? this.npc : null;

    if (this.player.rig) {
      this.player.rig.root.position.set(this.player.x, FLOOR_Y, this.player.z);
      animatePlayerRig(this.player.rig, speed / maxSpeed, elapsed, dt, this.player.yaw, null, this.player, {
        listeningToNpc: activeNpc
      });
    }

    if (this.npc) {
      animateNpcRig(this.npc, this.player, elapsed, dt, { talkInfo, indoor: true });
    }

    if (this.player.z < 1.65) this.leftExitMatOnce = true;
    if (this.leftExitMatOnce && canMove && Math.abs(this.player.x) < 0.85 && this.player.z > 2.72) {
      this.leftExitMatOnce = false;
      if (this.cb.onRequestExit) this.cb.onRequestExit();
      return;
    }

    let best = null;
    let bestD = Infinity;
    if (canMove) {
      for (const it of this.interactables) {
        const d = Math.hypot(this.player.x - it.x, this.player.z - it.z);
        if (d <= it.r && d < bestD) { best = it; bestD = d; }
      }
    }
    this.nearbyTarget = best;

    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.life -= dt;
      if (b.life <= 0) {
        this.scene.remove(b.mesh);
        b.mesh.material.dispose();
        this.bursts.splice(i, 1);
        continue;
      }
      b.vy -= 3.6 * dt;
      b.mesh.position.x += b.vx * dt;
      b.mesh.position.y = Math.max(FLOOR_Y + 0.05, b.mesh.position.y + b.vy * dt);
      b.mesh.position.z += b.vz * dt;
      b.mesh.rotation.y += 3.0 * dt;
      b.mesh.material.opacity = Math.min(1, b.life * 1.6);
    }

    if (this.camRig) {
      this.camRig.update(this.player.x * 0.35, this.player.z * 0.25, dt, 1.0, 0);
    }
  }

  render(renderer, promptEl, stageEl, isBlocked) {
    if (!this.isActive() || !renderer) return;
    renderer.render(this.scene, this.camera);
    if (promptEl && stageEl) {
      if (this.nearbyTarget && !isBlocked) {
        const p = projectWorldToScreen(new THREE.Vector3(this.nearbyTarget.x, this.nearbyTarget.y + 0.35, this.nearbyTarget.z), this.camera, stageEl);
        promptEl.textContent = `[E / Space] ${this.nearbyTarget.badge()}`;
        promptEl.style.left = `${Math.max(120, Math.min(stageEl.clientWidth - 120, p.x)).toFixed(1)}px`;
        promptEl.style.top = `${Math.max(58, Math.min(stageEl.clientHeight - 120, p.y)).toFixed(1)}px`;
        promptEl.classList.remove('hidden');
      } else {
        promptEl.classList.add('hidden');
      }
    }
  }

  getHouseTitle() {
    const m = HOUSE_META[this.activeHouse];
    return m ? m.title : 'Bên Trong Ngôi Nhà';
  }

  getFurnitureRotations() {
    return this.placedFurniture.map((f) => ({ ...f }));
  }

  getNpcFaceState() {
    if (!this.npc || !this.npc.rig) return null;
    const r = this.npc.rig;
    return {
      id: this.npc.id,
      hasAll5Meshes: Boolean(r.eyesOpen && r.eyesClosed && r.mouthClosed && r.mouthSmall && r.mouthWide),
      mouthClosed: r.mouthClosed ? r.mouthClosed.visible : null,
      mouthSmall: r.mouthSmall ? r.mouthSmall.visible : null,
      mouthWide: r.mouthWide ? r.mouthWide.visible : null
    };
  }

  close(clearKey = true) {
    if (this.scene) {
      this.bursts.forEach((b) => { this.scene.remove(b.mesh); b.mesh.material.dispose(); });
      this.bursts = [];
      this.scene.clear();
      this.scene = null;
    }
    this.camera = null;
    this.camRig = null;
    this.npc = null;
    this.nearbyTarget = null;
    this.placedFurniture = [];
    this.fireFlames = [];
    this.fireLights = [];
    this.clockPendulum = null;
    if (clearKey) this.activeHouse = null;
  }
}
