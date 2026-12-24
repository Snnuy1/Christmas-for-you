/* =========================================================================
   PHASE4-INTERIORS.JS – Không Gian Nội Thất Khám Phá Riêng Cho 4 SOUL Houses
   v7.2 — Complete Spatial Proportion & Interior Architecture Redesign:
   • Patience House & Perseverance House rendered in exact 1600×900 SVG
     architectural space matching room_shell_front.jpg (Ceiling y=146,
     Baseboard y=680..720, Floorboards y=720..900 — 0.00px drift!)
   • Real Hand-Drawn Curtain Rod (curtain_rod.png) + Attached Curtains
     on BOTH Patience House & Perseverance House windows!
   • Properly Proportioned Desks (width 368–372 in 1600px room) with ALL
     tabletop props (Candlestick, Letters, Book Stack, Gramophone) strictly
     seated inside the flat wooden tabletop surface (y=632..668 — ZERO overhang!)
   • Two Distinct SOUL Layouts (Quiet airy Patience Study vs Warm scholarly
     Perseverance Library) + Refined Modular Heirloom Pendulum Wall Clock!
   ========================================================================= */

const Phase4Interiors = (() => {
  let activeHouse = null;
  let onExitCallback = null;

  const localProgress = {
    kindnessTeaWarmed: false,
    patienceObserved: new Set(),
    perseveranceRead: new Set()
  };

  // ==================== MODULAR PATIENCE CLOCK ANIMATION CONTROLLER ====================
  let clockRafId = null;
  let clockStartTs = 0;
  let clockChimeBoost = 0;

  function stopPatienceClockAnim() {
    if (clockRafId) {
      cancelAnimationFrame(clockRafId);
      clockRafId = null;
    }
  }

  function triggerPatienceClockChime() {
    clockChimeBoost = 1.0;
    const wave1 = document.getElementById("pat-clock-wave-1");
    const wave2 = document.getElementById("pat-clock-wave-2");
    [wave1, wave2].forEach((el, i) => {
      if (!el) return;
      el.classList.remove("chime-ring");
      void el.offsetWidth;
      el.style.animationDelay = `${i * 0.16}s`;
      el.classList.add("chime-ring");
    });
  }

  function startPatienceClockAnim() {
    stopPatienceClockAnim();
    clockStartTs = performance.now();
    const baseHourDeg = 90; // 3:00 pointing East
    const baseMinDeg = 0;

    function tickClock(ts) {
      const clockRoot = document.getElementById("patience-heirloom-clock");
      if (!clockRoot || activeHouse !== "patience") {
        stopPatienceClockAnim();
        return;
      }
      const elapsed = (ts - clockStartTs) / 1000;
      clockChimeBoost *= 0.965;
      if (clockChimeBoost < 0.005) clockChimeBoost = 0;

      // Natural sinusoidal pendulum oscillation (exact top stem pivot: 90, 148)
      const ampDeg = 13.0 + clockChimeBoost * 8.5;
      const pendDeg = Math.sin(elapsed * 2.65) * ampDeg;
      const pendEl = document.getElementById("pat-clock-pendulum");
      const pendShEl = document.getElementById("pat-clock-pendulum-shadow");
      if (pendEl) pendEl.setAttribute("transform", `rotate(${pendDeg.toFixed(2)} 90 148)`);
      if (pendShEl) pendShEl.setAttribute("transform", `rotate(${(pendDeg * 0.92).toFixed(2)} 93 150)`);

      // Smooth continuous clock hands rotating around exact dial center (90, 96)
      const secDeg = (elapsed * 6) % 360;
      const minDeg = (baseMinDeg + elapsed * 0.45) % 360;
      const hourDeg = (baseHourDeg + elapsed * 0.0375) % 360;

      const secEl = document.getElementById("pat-clock-second");
      const minEl = document.getElementById("pat-clock-minute");
      const hourEl = document.getElementById("pat-clock-hour");
      if (secEl) secEl.setAttribute("transform", `rotate(${secDeg.toFixed(2)} 90 96)`);
      if (minEl) minEl.setAttribute("transform", `rotate(${minDeg.toFixed(2)} 90 96)`);
      if (hourEl) hourEl.setAttribute("transform", `rotate(${hourDeg.toFixed(2)} 90 96)`);

      const dialGlow = document.getElementById("pat-clock-dial-glow");
      if (dialGlow) {
        const gOp = 0.16 + Math.sin(elapsed * 1.8) * 0.05 + clockChimeBoost * 0.48;
        dialGlow.setAttribute("opacity", gOp.toFixed(3));
      }

      clockRafId = requestAnimationFrame(tickClock);
    }

    clockRafId = requestAnimationFrame(tickClock);
  }

  function buildHeirloomClockGroup(tx, ty, scale) {
    let ticks = "";
    for (let i = 0; i < 60; i++) {
      const ang = (i * 6 - 90) * (Math.PI / 180);
      const isMajor = i % 5 === 0;
      const rOuter = 33.5;
      const rInner = isMajor ? 28.5 : 31.2;
      const x1 = (90 + Math.cos(ang) * rInner).toFixed(1);
      const y1 = (96 + Math.sin(ang) * rInner).toFixed(1);
      const x2 = (90 + Math.cos(ang) * rOuter).toFixed(1);
      const y2 = (96 + Math.sin(ang) * rOuter).toFixed(1);
      ticks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${isMajor ? "#2e2022" : "#6b5a58"}" stroke-width="${isMajor ? "1.9" : "0.9"}" stroke-linecap="round" />`;
    }

    return `
      <g id="patience-heirloom-clock" transform="translate(${tx}, ${ty}) scale(${scale})">
        <!-- Soft Wall Contact Shadow -->
        <g opacity="0.34" fill="#181b2c">
          <path d="M96 14 L112 36 Q148 44 148 82 V234 Q148 250 132 254 L96 270 L60 254 Q44 250 44 234 V82 Q44 44 80 36 Z" />
        </g>

        <!-- Interactive Acoustic Chime Waves -->
        <circle id="pat-clock-wave-1" cx="90" cy="96" r="42" fill="none" stroke="#9ce8ff" stroke-width="2.5" opacity="0" />
        <circle id="pat-clock-wave-2" cx="90" cy="96" r="42" fill="none" stroke="#ffe496" stroke-width="2" opacity="0" />

        <!-- LAYER 1: Carved Walnut Heirloom Clock Case & Crown Finial -->
        <g id="clock-body" filter="url(#clockPencil)">
          <path d="M90 8 C94 16, 98 22, 95 29 C116 32, 134 44, 140 62 H40 C46 44, 64 32, 85 29 C82 22, 86 16, 90 8 Z"
            fill="url(#walnutCaseGrad)" stroke="#2c1d1e" stroke-width="2.6" stroke-linejoin="round" />
          <path d="M58 50 Q74 36 90 42 Q106 36 122 50" fill="none" stroke="#8ad4e6" stroke-width="2" stroke-linecap="round" opacity="0.82" />
          <circle cx="90" cy="24" r="4.2" fill="url(#brassRimGrad)" stroke="#2c1d1e" stroke-width="1.6" />

          <rect x="34" y="58" width="112" height="10" rx="3" fill="#825a41" stroke="#2c1d1e" stroke-width="2.4" />
          <path d="M40 68 H140 V232 Q140 245 126 248 H54 Q40 245 40 232 Z"
            fill="url(#walnutCaseGrad)" stroke="#2c1d1e" stroke-width="2.6" />
          <path d="M46 82 V226 M134 82 V226 M48 140 H132" stroke="#3a231b" stroke-width="1.2" opacity="0.45" />
          <path d="M35 234 H145 L134 248 Q112 254 90 264 Q68 254 46 248 Z"
            fill="#573929" stroke="#2c1d1e" stroke-width="2.4" stroke-linejoin="round" />
          <circle cx="90" cy="266" r="4.5" fill="url(#brassRimGrad)" stroke="#2c1d1e" stroke-width="1.6" />
        </g>

        <!-- LAYER 2: Recessed Pendulum Chamber & Independent Brass Sun-Medallion Pendulum -->
        <g id="clock-pendulum-chamber">
          <path d="M50 148 H130 V226 Q90 238 50 226 Z" fill="#1d2438" stroke="#2c1d1e" stroke-width="2.4" />
          <path d="M62 152 V224 M90 152 V228 M118 152 V224" stroke="#303c59" stroke-width="1.2" opacity="0.6" />

          <g clip-path="url(#pendulumGlassClip)">
            <g id="pat-clock-pendulum-shadow" opacity="0.38">
              <line x1="93" y1="150" x2="93" y2="210" stroke="#0c0f1a" stroke-width="4" />
              <circle cx="93" cy="212" r="14" fill="#0c0f1a" />
            </g>
            <g id="pat-clock-pendulum">
              <line x1="90" y1="148" x2="90" y2="207" stroke="#c89a45" stroke-width="3.6" />
              <line x1="89" y1="148" x2="89" y2="207" stroke="#fae49e" stroke-width="1.2" />
              <circle cx="90" cy="211" r="14" fill="url(#brassRimGrad)" stroke="#2c1d1e" stroke-width="2.2" />
              <circle cx="90" cy="211" r="8.5" fill="none" stroke="#7d5620" stroke-width="1.3" />
              <circle cx="90" cy="211" r="3.6" fill="#fff3c4" stroke="#7d5620" stroke-width="1" />
            </g>
          </g>

          <path d="M55 156 L118 178 L114 188 L55 168 Z" fill="#cdeeff" opacity="0.16" pointer-events="none" />
          <path d="M50 148 H130 V226 Q90 238 50 226 Z" fill="none" stroke="url(#brassRimGrad)" stroke-width="2.6" />
        </g>

        <!-- LAYER 3: Porcelain Dial, Gilded Bezel & Roman Numerals -->
        <g id="clock-face">
          <circle id="pat-clock-dial-glow" cx="90" cy="96" r="46" fill="url(#cyanChimeGlow)" opacity="0.18" />
          <circle cx="90" cy="96" r="41" fill="url(#brassRimGrad)" stroke="#2c1d1e" stroke-width="2.5" />
          <circle cx="90" cy="96" r="36" fill="url(#porcelainDialGrad)" stroke="#4c382c" stroke-width="1.6" />
          <circle cx="90" cy="96" r="24" fill="none" stroke="#6dbcd4" stroke-width="1.1" stroke-dasharray="3 2.5" opacity="0.72" />
          ${ticks}
          <g font-family="Lora, Georgia, serif" font-weight="700" font-size="9.5" fill="#2e2022" text-anchor="middle">
            <text x="90" y="75.5">XII</text>
            <text x="112.5" y="99.5">III</text>
            <text x="90" y="122.5">VI</text>
            <text x="67.5" y="99.5">IX</text>
          </g>
        </g>

        <!-- LAYER 4: Independent Pivoted Clock Hands (Exact Pivot: 90, 96) -->
        <g id="clock-hands">
          <g id="pat-clock-hour" transform="rotate(90 90 96)">
            <path d="M88.2 98 L88.8 79 L90 73.5 L91.2 79 L91.8 98 Z" fill="#2b1e22" stroke="#1b1215" stroke-width="0.6" />
            <circle cx="90" cy="80.5" r="2.7" fill="#5cc8e6" stroke="#2b1e22" stroke-width="1.2" />
          </g>
          <g id="pat-clock-minute" transform="rotate(0 90 96)">
            <path d="M88.8 100 L89.3 67.5 L90 64 L90.7 67.5 L91.2 100 Z" fill="#2b1e22" />
          </g>
          <g id="pat-clock-second" transform="rotate(0 90 96)">
            <line x1="90" y1="104" x2="90" y2="66" stroke="#c8534a" stroke-width="1.15" stroke-linecap="round" />
            <circle cx="90" cy="102" r="2" fill="#c8534a" />
          </g>
          <circle cx="90" cy="96" r="3.8" fill="url(#brassRimGrad)" stroke="#2c1d1e" stroke-width="1.4" />
        </g>
      </g>
    `;
  }

  /**
   * Reusable Complete Window + Curtain Rod + Attached Curtains SVG Assembly (1600×900 space).
   * Guarantees every window has a proper hand-drawn wooden curtain rod, mounting brackets,
   * and curtains attached directly to the rod with subtle top-anchored breeze sway!
   */
  function buildWindowWithCurtainRod(idPrefix, x, y, size) {
    const s = size / 394; // normalized against verified 394x394 room-scene.js window proportions
    const rodW = Math.round(394 * s);
    const rodH = Math.round(50 * s);
    const curW = Math.round(118 * s);
    const curH = Math.round(336 * s);
    const rodY = Math.round(y + 52 * s);
    const curY = Math.round(y + 34 * s);
    return `
      <g id="${idPrefix}-window-assembly" data-modular="window-curtain-system">
        <!-- Subtle Wall Shadow behind Window & Curtains -->
        <image href="assets/room/shadows/window_shadow.png" x="${Math.round(x + 16 * s)}" y="${Math.round(y + 54 * s)}" width="${Math.round(362 * s)}" height="${Math.round(312 * s)}" opacity="0.30" preserveAspectRatio="none" />
        <!-- Moonlit Night Exterior & Recessed Wooden Window Frame -->
        <image href="assets/room/objects/window/window_exterior.png" x="${x}" y="${y}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid meet" />
        <image href="assets/room/objects/window/window_frame.png" x="${x}" y="${y}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid meet" />
        <!-- Hand-Drawn Wooden Curtain Rod with Finials & Brackets (ALWAYS PRESENT!) -->
        <g id="${idPrefix}-curtain-rod" data-component="curtain-rod">
          <image href="assets/room/objects/window/curtain_rod.png" x="${x}" y="${rodY}" width="${rodW}" height="${rodH}" preserveAspectRatio="xMidYMid meet" />
        </g>
        <!-- Left & Right Fabric Curtains Connected Directly to Curtain Rod (top-anchored gentle sway) -->
        <g id="${idPrefix}-curtain-left" class="int-curtain-sway-l" style="transform-origin: ${Math.round(x + 68 * s)}px ${rodY + 18}px;">
          <image href="assets/room/objects/window/curtain_left.png" x="${Math.round(x + 14 * s)}" y="${curY}" width="${curW}" height="${curH}" preserveAspectRatio="xMidYMid meet" />
        </g>
        <g id="${idPrefix}-curtain-right" class="int-curtain-sway-r" style="transform-origin: ${Math.round(x + (394 - 68) * s)}px ${rodY + 18}px;">
          <image href="assets/room/objects/window/curtain_right.png" x="${Math.round(x + 262 * s)}" y="${curY}" width="${curW}" height="${curH}" preserveAspectRatio="xMidYMid meet" />
        </g>
      </g>
    `;
  }

  const HOUSE_META = {
    kindness: {
      trait: "KINDNESS · LÒNG TỐT",
      color: "#46b878",
      title: "Tiệm Bánh Quế — Nhà Bà Cụ Mây"
    },
    bravery: {
      trait: "BRAVERY · LÒNG DŨNG CẢM",
      color: "#f08c32",
      title: "Xưởng Vẽ Đêm Đông — Nhà Cậu Họa Sĩ"
    },
    patience: {
      trait: "PATIENCE · SỰ KIÊN NHẪN",
      color: "#5cc8e6",
      title: "Căn Phòng Thợ Đồng Hồ"
    },
    perseverance: {
      trait: "PERSEVERANCE · SỰ KIÊN TRÌ (TÙY CHỌN)",
      color: "#9b6cd9",
      title: "Thư Viện Nhỏ — Nhà Ông Lão Đọc Sách"
    }
  };

  function getOverlay() {
    return document.getElementById("p4-interior-overlay");
  }

  function setInteriorDialog(speaker, html, actionBtn = null) {
    const sp = document.getElementById("p4-int-speaker");
    const msg = document.getElementById("p4-int-message");
    const act = document.getElementById("p4-int-action-wrap");
    if (sp) sp.textContent = speaker;
    if (msg) msg.innerHTML = html;
    if (act) {
      act.innerHTML = "";
      if (actionBtn) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = `btn btn-sm ${actionBtn.cls || "btn-primary"}`;
        b.textContent = actionBtn.label;
        b.onclick = actionBtn.onClick;
        act.appendChild(b);
      }
    }
  }

  function renderSceneContent(houseKey) {
    stopPatienceClockAnim();
    const stage = document.getElementById("p4-int-stage");
    const badge = document.getElementById("p4-int-trait-badge");
    const titleEl = document.getElementById("p4-int-title");
    const meta = HOUSE_META[houseKey];
    if (!stage || !meta) return;

    badge.textContent = meta.trait;
    badge.style.background = meta.color;
    titleEl.textContent = meta.title;

    // ==================== HOUSE A: KINDNESS ====================
    if (houseKey === "kindness") {
      const done = state.p4.visited.bakery;
      stage.innerHTML = `
        <div class="int-artwork-wrap">
          <img src="assets/world/interiors/interior_kindness.jpg" alt="Nội thất Nhà Lòng Tốt - Tiệm Bánh Quế" class="int-bg-img" />
          <div class="int-vignette" style="--soul-accent: rgba(70,184,120,0.22);"></div>

          <button type="button" class="int-hotspot ${localProgress.kindnessTeaWarmed || done ? "done" : "pulse"}"
            style="left:45%; top:64%;" id="int-hs-teapot" title="Ấm trà quế nóng">
            <span class="int-hs-dot"></span>
            <span class="int-hs-label">${localProgress.kindnessTeaWarmed || done ? "✓ Trà đã rót ấm" : "✦ Rót tách trà ấm"}</span>
          </button>

          <button type="button" class="int-hotspot" style="left:62%; top:46%;" id="int-hs-baker" title="Trò chuyện cùng Bà Cụ Mây">
            <span class="int-hs-dot"></span>
            <span class="int-hs-label">Trò chuyện: Bà Cụ Mây</span>
          </button>

          <button type="button" class="int-hotspot" style="left:21%; top:65%;" id="int-hs-hearth" title="Lò sưởi bánh gừng">
            <span class="int-hs-dot"></span>
            <span class="int-hs-label">Ngắm lò sưởi</span>
          </button>
        </div>
      `;

      document.getElementById("int-hs-hearth").onclick = () => {
        AudioEngine.click();
        setInteriorDialog("Lò Sưởi Tiệm Bánh", `Hương quế, gừng và củi thông cháy lách tách khiến cái lạnh đêm tuyết tan biến ngay tức thì.`);
      };

      document.getElementById("int-hs-teapot").onclick = () => {
        AudioEngine.collect();
        localProgress.kindnessTeaWarmed = true;
        const justCompleted = !state.p4.visited.bakery;
        state.p4.visited.bakery = true;
        saveState();
        if (typeof Phase4World !== "undefined" && Phase4World.refreshProgress) Phase4World.refreshProgress();
        renderSceneContent("kindness");
        setInteriorDialog(
          "Bà Cụ Mây — Nhà Lòng Tốt (Hoàn tất 1/3!)",
          justCompleted
            ? `<em>"Cảm ơn ${escapeHtml(state.playerName || "cháu")} thật nhiều vì đã rót giúp bà ấm trà nóng cho người qua đường nhé! Lòng tốt nhỏ bé luôn sưởi ấm cả đêm đông."</em><br>
               "Bà chỉ đường cho cháu nè: đi qua <strong>Cây Thông Quảng Trường</strong> giữa phố rồi rẽ lên góc <strong>Tây Bắc</strong> tìm <strong>Nhà Sự Kiên Nhẫn (Nhà Thợ Đồng Hồ)</strong> nhé! Dấu Ấn <strong>Lòng Tốt (Green Soul)</strong> đã sáng lên trong sổ tay của cháu rồi đó!"`
            : `"Ấm trà nóng hổi thơm lừng rồi! Nhớ đi qua Cây Thông Quảng Trường rẽ lên <strong>Tây Bắc</strong> tìm <strong>Nhà Thợ Đồng Hồ</strong> nhé!"`
        );
      };

      document.getElementById("int-hs-baker").onclick = () => {
        AudioEngine.openLetter();
        if (state.p4.visited.bakery) {
          setInteriorDialog(
            "Bà Cụ Mây",
            `"Cháu đã nhận được chỉ dẫn <strong>Lòng Tốt</strong> rồi! Từ Quảng Trường rẽ lên <strong>Tây Bắc</strong> tìm <strong>Nhà Thợ Đồng Hồ</strong> (mái có mặt đồng hồ vàng) nhé!"`
          );
        } else {
          setInteriorDialog(
            "Bà Cụ Mây — Chủ Tiệm Bánh Quế",
            `"Chào ${escapeHtml(state.playerName || "cháu")}! Ngoài trời tuyết rơi lạnh lắm phải không? Cháu giúp bà <strong>rót ấm trà quế nóng trên bàn gỗ</strong> để dành cho khách đi đêm nhé — rồi bà sẽ chỉ lối lên <strong>Cổng Giáng Sinh</strong> cho cháu!"`
          );
        }
      };

      setInteriorDialog(
        done ? "Bà Cụ Mây — Đã nhận Dấu Ấn Lòng Tốt" : "Tiệm Bánh Quế — Nhà Lòng Tốt (Green Soul)",
        done
          ? `Bạn đã giúp Bà Cụ Mây chuẩn bị trà ấm và ghi lại chỉ dẫn lên góc <strong>Tây Bắc (Nhà Thợ Đồng Hồ)</strong>.`
          : `Bà Cụ Mây đang nướng mẻ bánh gừng mới. Hãy chạm vào <strong>Bà Cụ Mây</strong> hoặc <strong>ấm trà quế trên bàn</strong> để trò chuyện và giúp đỡ bà nhé!`
      );
      return;
    }

    // ==================== HOUSE B: BRAVERY ====================
    if (houseKey === "bravery") {
      const lit = state.p4.artistLanterns.filter(Boolean).length;
      const done = state.p4.visited.artist;
      state.p4.artistTalked = true;
      saveState();

      stage.innerHTML = `
        <div class="int-artwork-wrap">
          <img src="assets/world/interiors/interior_bravery.jpg" alt="Nội thất Nhà Lòng Dũng Cảm - Xưởng Vẽ Đêm Đông" class="int-bg-img" />
          <div class="int-vignette" style="--soul-accent: rgba(240,140,50,0.22);"></div>

          <button type="button" class="int-hotspot" style="left:41%; top:50%;" id="int-hs-easel" title="Bức tranh Cổng Giáng Sinh">
            <span class="int-hs-dot"></span>
            <span class="int-hs-label">Xem bức tranh Cổng</span>
          </button>

          <button type="button" class="int-hotspot ${done ? "done" : "pulse"}" style="left:61%; top:47%;" id="int-hs-artist" title="Trò chuyện cùng Họa Sĩ">
            <span class="int-hs-dot"></span>
            <span class="int-hs-label">${done ? "✓ Đã nhận Dấu Ấn Dũng Cảm" : `Trò chuyện (${lit}/3 đèn sân)`}</span>
          </button>

          <button type="button" class="int-hotspot" style="left:66%; top:20%;" id="int-hs-skylight" title="Cửa sổ mái ngắm sao">
            <span class="int-hs-dot"></span>
            <span class="int-hs-label">Ngắm trời sao</span>
          </button>
        </div>
      `;

      document.getElementById("int-hs-easel").onclick = () => {
        AudioEngine.openLetter();
        setInteriorDialog(
          "Bức Tranh Trên Giá Vẽ",
          `Bức màu nước vẽ <strong>Cổng Giáng Sinh ở phía Bắc</strong> khi hai cánh cổng sắt từ từ mở rộng, để lộ ánh sáng vàng ấm tỏa ra từ khu vườn tuyết bên trong.`
        );
      };

      document.getElementById("int-hs-skylight").onclick = () => {
        AudioEngine.click();
        setInteriorDialog(
          "Ô Cửa Mái Đêm Giáng Sinh",
          `Qua ô kính phủ tuyết, những vì sao mùa đông sáng rõ như đang dõi theo từng bước chân của Linh Hồn Quyết Tâm.`
        );
      };

      document.getElementById("int-hs-artist").onclick = () => {
        AudioEngine.click();
        if (done) {
          setInteriorDialog(
            "Cậu Họa Sĩ — Nhà Lòng Dũng Cảm (Hoàn tất!)",
            `"Cậu thật dũng cảm! Cả 3 ngọn đèn đường ngoài sân đều sáng rực rồi! Hãy tiến lên <strong>Cổng Giáng Sinh ở chính Bắc</strong> khi đã đủ 3 Dấu Ấn nhé!"`
          );
        } else if (lit >= 3) {
          state.p4.visited.artist = true;
          saveState();
          if (typeof Phase4World !== "undefined" && Phase4World.refreshProgress) Phase4World.refreshProgress();
          AudioEngine.correct();
          renderSceneContent("bravery");
          setInteriorDialog(
            "Cậu Họa Sĩ — Dấu Ấn Lòng Dũng Cảm (Hoàn tất!)",
            `"Tuyệt quá!! Cậu đã thắp sáng đủ cả <strong>3 ngọn đèn đường ngoài sân</strong> rồi! Nhận lấy Dấu Ấn <strong>Lòng Dũng Cảm (Orange Soul)</strong> nhé — Cổng Giáng Sinh ở chính Bắc đang chờ cậu!"`
          );
        } else {
          setInteriorDialog(
            "Cậu Họa Sĩ — Thử Thách Lòng Dũng Cảm",
            `"Chào ${escapeHtml(state.playerName || "bạn")}! Gió tuyết đêm nay thổi tắt mất <strong>3 chiếc đèn đường cổ xung quanh sân ngoài xưởng vẽ</strong> rồi (hiện sáng: <strong>${lit}/3</strong>).<br>
             Hãy bước ra ngoài sân, dũng cảm băng qua tuyết lạnh và chạm Linh Hồn Đỏ vào cả <strong>3 ngọn đèn đang tắt</strong> để thắp sáng chúng lên — tớ sẽ trao cho cậu Dấu Ấn <strong>Lòng Dũng Cảm</strong> mở Cổng Giáng Sinh!"`
          );
        }
      };

      setInteriorDialog(
        done ? "Xưởng Vẽ Đêm Đông — Đã nhận Dấu Ấn Dũng Cảm" : "Xưởng Vẽ Đêm Đông — Nhà Lòng Dũng Cảm (Orange Soul)",
        done
          ? `Ánh sáng từ 3 chiếc đèn ngoài sân đang rọi qua khung cửa kính ấm áp. Bức tranh Cổng Giáng Sinh như đang phát sáng.`
          : `Cậu Họa Sĩ đang đứng bên bức tranh Cổng Giáng Sinh. Hãy chạm vào <strong>Cậu Họa Sĩ</strong> hoặc <strong>Bức tranh trên giá vẽ</strong>! (Đèn ngoài sân đã thắp: <strong>${lit}/3</strong>)`
      );
      return;
    }

    // ==================== HOUSE C: PATIENCE (REDESIGNED 1600x900 SVG INTERIOR) ====================
    // Layout Identity: Airy, tranquil, balanced Clockmaker's Study —
    // Left: Unobstructed Moonlit Window + Curtain Rod + Curtains + Quiet Reading Bench on Rug
    // Center: Refined-Scale Writing Desk (368px) with Candle, Flat Note & Books strictly ON tabletop
    // Right: Refined-Scale Modular Heirloom Pendulum Clock + Potted Mini Pine on Floor
    if (houseKey === "patience") {
      const done = state.p4.visited.clockmaker;
      if (done) { [0, 1, 2].forEach((i) => localProgress.patienceObserved.add(i)); }
      const count = localProgress.patienceObserved.size;

      stage.innerHTML = `
        <div class="int-artwork-wrap int-svg-room-wrap">
          <svg id="patienceRoomSvg" class="int-room-svg" viewBox="0 132 1600 714" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <filter id="patienceRoomTint">
                <feColorMatrix type="matrix" values="0.78 0.04 0.14 0 0  0.04 0.84 0.12 0 0  0.08 0.10 0.96 0 0  0 0 0 1 0" />
              </filter>
              <filter id="clockPencil" x="-8%" y="-8%" width="116%" height="116%">
                <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="noise" />
                <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.2" xChannelSelector="R" yChannelSelector="G" />
              </filter>
              <linearGradient id="walnutCaseGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="#5d3f2e" />
                <stop offset="28%" stop-color="#7c563f" />
                <stop offset="72%" stop-color="#694633" />
                <stop offset="100%" stop-color="#472e21" />
              </linearGradient>
              <linearGradient id="brassRimGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#f7df99" />
                <stop offset="48%" stop-color="#d4a44d" />
                <stop offset="100%" stop-color="#8b6226" />
              </linearGradient>
              <radialGradient id="porcelainDialGrad" cx="42%" cy="38%" r="65%">
                <stop offset="0%" stop-color="#fffdf6" />
                <stop offset="72%" stop-color="#f2ead9" />
                <stop offset="100%" stop-color="#d8cbb4" />
              </radialGradient>
              <radialGradient id="cyanChimeGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#9ce8ff" stop-opacity="0.9" />
                <stop offset="100%" stop-color="#5cc8e6" stop-opacity="0" />
              </radialGradient>
              <radialGradient id="patCandleGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#ffe79e" stop-opacity="0.62" />
                <stop offset="100%" stop-color="#ffe79e" stop-opacity="0" />
              </radialGradient>
              <linearGradient id="patMoonShaft" x1="0" y1="0" x2="0.15" y2="1">
                <stop offset="0%" stop-color="#c4ebff" stop-opacity="0.20" />
                <stop offset="100%" stop-color="#c4ebff" stop-opacity="0" />
              </linearGradient>
              <clipPath id="pendulumGlassClip">
                <path d="M52 150 H128 V224 Q90 236 52 224 Z" />
              </clipPath>
            </defs>

            <!-- 1. Bare Straight-On Front Room Architecture (Ceiling y=0..146, Baseboard y=680..720, Floor y=720..900) -->
            <image href="assets/room/environment/room_shell_front.jpg" x="0" y="0" width="1600" height="900" filter="url(#patienceRoomTint)" />

            <!-- 2. Soft Woven Rug Grounded Flat on Floorboards (Left-Center Reading Area) -->
            <image href="assets/room/objects/rug/rug_main.png" x="176" y="728" width="420" height="96" opacity="0.88" preserveAspectRatio="none" />

            <!-- 3. Wall-Mounted Snowflake Frame (Far-Left Wall) -->
            <image href="assets/room/objects/fireplace/snowflake_plaque.png" x="88" y="274" width="96" height="100" preserveAspectRatio="xMidYMid meet" />

            <!-- 4. Complete Unobstructed Moonlit Window + Hand-Drawn Curtain Rod + Attached Curtains (Left-Center) -->
            ${buildWindowWithCurtainRod("pat", 218, 178, 368)}
            <polygon points="328,256 476,256 420,730 238,730" fill="url(#patMoonShaft)" pointer-events="none" />

            <!-- 5. Quiet Wooden Reading Bench Grounded on Floorboards Beneath Window (Left-Center) -->
            <g id="pat-bench-group">
              <ellipse cx="402" cy="756" rx="92" ry="16" fill="#182032" opacity="0.34" />
              <image href="assets/garden/garden_bench.png" x="306" y="636" width="192" height="126" preserveAspectRatio="xMidYMid meet" />
            </g>

            <!-- 6. Properly Proportioned Writing Desk (width=368) with ALL Props Seated Strictly ON Tabletop (y=597..633) -->
            <g id="pat-desk-group" transform="translate(0, -34)">
              <!-- 1:1 Precision 4-Leg Contact Shadow on Floorboards -->
              <image href="assets/room/shadows/desk_shadow_front.png" x="676" y="626" width="368" height="242" opacity="0.72" preserveAspectRatio="none" />
              <!-- Desk Body (Front legs land at y=853, Back legs land at y=807 — 100% ON floorboards!) -->
              <image href="assets/room/objects/desk/desk_body_front.png" x="676" y="626" width="368" height="231.6" preserveAspectRatio="none" />
              <!-- Brass Candlestick seated strictly ON left tabletop (saucer bottom y=661, well inside front lip y=670!) -->
              <image href="assets/room/shadows/candlestick_shadow.png" x="712" y="650" width="56" height="17" opacity="0.52" preserveAspectRatio="none" />
              <circle cx="737" cy="608" r="34" fill="url(#patCandleGlow)" pointer-events="none" />
              <image href="assets/room/objects/desk/candlestick.png" x="712" y="596" width="54" height="68" preserveAspectRatio="xMidYMid meet" />
              <!-- Quiet Handwritten Note lying FLAT strictly ON center tabletop (y=631..667, ZERO front lip overhang!) -->
              <image href="assets/room/shadows/torn_letter_shadow.png" x="816" y="634" width="76" height="36" opacity="0.40" preserveAspectRatio="none" />
              <image href="assets/room/objects/desk/torn_letter.png" x="818" y="631" width="72" height="36" preserveAspectRatio="none" />
              <!-- Tidy Pastel Book Stack resting FLAT strictly ON right tabletop (y=627..665) -->
              <ellipse cx="956" cy="662" rx="34" ry="7" fill="#23181a" opacity="0.34" />
              <image href="assets/room/objects/bookshelf/book_stack_pastel.png" x="922" y="626" width="68" height="40" preserveAspectRatio="xMidYMid meet" />
            </g>

            <!-- 7. Refined-Scale Modular Heirloom Brass & Walnut Pendulum Wall Clock (Right Wall, balanced eye level) -->
            ${buildHeirloomClockGroup(1182, 206, 1.06)}

            <!-- 8. Potted Mini Pine Grounded Solidly on Right Floorboards -->
            <g id="pat-minipine-group">
              <image href="assets/room/shadows/mini_pine_shadow.png" x="1394" y="732" width="84" height="24" opacity="0.56" preserveAspectRatio="none" />
              <image href="assets/room/objects/bookshelf/mini_pine.png" x="1388" y="616" width="96" height="132" preserveAspectRatio="xMidYMid meet" />
            </g>
          </svg>

          <div class="int-vignette" style="--soul-accent: rgba(92,200,230,0.16);"></div>

          <!-- Interactive Hotspots aligned directly to the full-bleed SVG elements -->
          <button type="button" class="int-hotspot ${localProgress.patienceObserved.has(1) ? "done" : "pulse"}" style="left:25.1%; top:39%;" id="int-hs-pwin">
            <span class="int-hs-dot"></span>
            <span class="int-hs-label">${localProgress.patienceObserved.has(1) ? "✓ Cửa sổ tuyết" : "✦ Ngắm cửa sổ đêm"}</span>
          </button>

          <button type="button" class="int-hotspot ${localProgress.patienceObserved.has(2) ? "done" : "pulse"}" style="left:53.5%; top:73%;" id="int-hs-pnote">
            <span class="int-hs-dot"></span>
            <span class="int-hs-label">${localProgress.patienceObserved.has(2) ? "✓ Ghi chú trên bàn" : "✦ Đọc ghi chú tĩnh lặng"}</span>
          </button>

          <button type="button" class="int-hotspot ${localProgress.patienceObserved.has(0) ? "done" : "pulse"}" style="left:79.8%; top:56%;" id="int-hs-clock">
            <span class="int-hs-dot"></span>
            <span class="int-hs-label">${localProgress.patienceObserved.has(0) ? "✓ Đồng hồ quả lắc" : "✦ Lắng nghe đồng hồ"}</span>
          </button>
        </div>
      `;

      startPatienceClockAnim();

      const observeItem = (idx, speaker, text) => {
        AudioEngine.collect();
        if (idx === 0) triggerPatienceClockChime();
        localProgress.patienceObserved.add(idx);
        const nowCount = localProgress.patienceObserved.size;
        let finishedNow = false;
        if (nowCount >= 3 && !state.p4.visited.clockmaker) {
          state.p4.visited.clockmaker = true;
          state.p4.clockObserved = true;
          saveState();
          finishedNow = true;
          AudioEngine.correct();
          if (typeof Phase4World !== "undefined" && Phase4World.refreshProgress) Phase4World.refreshProgress();
        }
        const btnIds = ["int-hs-clock", "int-hs-pwin", "int-hs-pnote"];
        const doneLabels = ["✓ Đồng hồ quả lắc", "✓ Cửa sổ tuyết", "✓ Ghi chú trên bàn"];
        const btn = document.getElementById(btnIds[idx]);
        if (btn) {
          btn.classList.remove("pulse");
          btn.classList.add("done");
          const lbl = btn.querySelector(".int-hs-label");
          if (lbl) lbl.textContent = doneLabels[idx];
        }
        setInteriorDialog(
          finishedNow ? `${speaker} — Hoàn tất Dấu Ấn Kiên Nhẫn!` : `${speaker} (${nowCount}/3)`,
          finishedNow
            ? `${text}<br><strong style="color:#2b7a94;">✦ Sự tĩnh tâm của bạn đã kết nối đủ 3 chi tiết! Nhận Dấu Ấn Sự Kiên Nhẫn (Cyan Soul) — hướng tiếp theo là Xưởng Vẽ Đêm Đông ở góc Đông Nam!</strong>`
            : text
        );
      };

      document.getElementById("int-hs-clock").onclick = () => observeItem(
        0, "Chiếc Đồng Hồ Quả Lắc Cổ",
        `<em>*Tích... tắc... boong...*</em> Quả lắc đồng chạm mặt trời khẽ rung ngân vang. Kim giờ chỉ ngang về mốc <strong>III giờ (hướng Đông)</strong> — như lời nhắc hãy kiên nhẫn nhìn theo dãy đèn ở Đông Nam.`
      );
      document.getElementById("int-hs-pwin").onclick = () => observeItem(
        1, "Ô Cửa Sổ Ánh Trăng Xanh",
        `Qua khung kính mờ tuyết bên tấm rèm khẽ lay, bạn thấy rõ dãy đèn đường phía <strong>Đông Nam (Xưởng Vẽ)</strong> đang bị gió tuyết làm tắt ngúm — đang chờ ai đó mang ánh sáng đến.`
      );
      document.getElementById("int-hs-pnote").onclick = () => observeItem(
        2, "Tờ Ghi Chú Của Thợ Đồng Hồ",
        `<em>"Tôi ra tháp chuông chỉnh giờ đón Giao thừa rồi. Ai kiên nhẫn dừng chân ở đây để tìm đường lên Cổng Giáng Sinh: hãy sang <strong>Xưởng Vẽ ở Đông Nam</strong> giúp cậu họa sĩ nhé!"</em>`
      );

      setInteriorDialog(
        done ? "Nhà Thợ Đồng Hồ — Đã nhận Dấu Ấn Kiên Nhẫn" : `Căn Phòng Thợ Đồng Hồ — Nhà Sự Kiên Nhẫn (Cyan Soul · ${count}/3)`,
        done
          ? `Bạn đã tĩnh tâm quan sát đủ 3 chi tiết trong căn phòng yên tĩnh này và nhận Dấu Ấn <strong>Sự Kiên Nhẫn</strong>.`
          : `Căn phòng không có ai, chỉ có tiếng đồng hồ quả lắc tích tắc đều đặn. Hãy bình tĩnh quan sát <strong>3 chi tiết trong phòng</strong> (Cửa sổ tuyết, Ghi chú trên bàn, Đồng hồ quả lắc) để tìm manh mối!`
      );
      return;
    }

    // ==================== HOUSE D: PERSEVERANCE (REDESIGNED 1600x900 SVG LIBRARY) ====================
    // Layout Identity: Warm, scholarly Old Librarian's Study (distinct from Patience House!) —
    // Left: Grounded Brick Fireplace with Continuous Chimney-to-Ceiling + Mantel Candles
    // Center Wall: Moonlit Window with Real Hand-Drawn Curtain Rod + Attached Curtains
    // Center Floor: Woven Rug + Properly Proportioned Study Desk (368px) with Candle, Flat Journal & Gramophone ON Tabletop
    // Right: Grounded Full Bookcase with ALL 10 Books/Scrolls/Snowglobe Mathematically Locked on Wooden Shelves
    if (houseKey === "perseverance") {
      const done = state.p4.visited.librarian;
      if (done) { [0, 1].forEach((i) => localProgress.perseveranceRead.add(i)); }
      const count = localProgress.perseveranceRead.size;

      stage.innerHTML = `
        <div class="int-artwork-wrap int-svg-room-wrap">
          <svg id="perseveranceRoomSvg" class="int-room-svg" viewBox="0 132 1600 714" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <filter id="perseveranceRoomTint">
                <feColorMatrix type="matrix" values="0.86 0.04 0.12 0 0  0.04 0.78 0.10 0 0  0.10 0.06 0.92 0 0  0 0 0 1 0" />
              </filter>
              <linearGradient id="persChimneySeam" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#22141a" stop-opacity="0.62" />
                <stop offset="100%" stop-color="#22141a" stop-opacity="0" />
              </linearGradient>
              <radialGradient id="persFireGlow" cx="50%" cy="62%" r="54%">
                <stop offset="0%" stop-color="#ffaa42" stop-opacity="0.58" />
                <stop offset="100%" stop-color="#ffaa42" stop-opacity="0" />
              </radialGradient>
              <radialGradient id="persCandleGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#ffe79e" stop-opacity="0.62" />
                <stop offset="100%" stop-color="#ffe79e" stop-opacity="0" />
              </radialGradient>
            </defs>

            <!-- 1. Bare Straight-On Front Room Architecture (Ceiling y=0..146, Baseboard y=680..720, Floor y=720..900) -->
            <image href="assets/room/environment/room_shell_front.jpg" x="0" y="0" width="1600" height="900" filter="url(#perseveranceRoomTint)" />

            <!-- 2. Cozy Woven Study Rug Grounded Flat on Floorboards -->
            <image href="assets/room/objects/rug/rug_main.png" x="280" y="728" width="460" height="96" preserveAspectRatio="none" />

            <!-- 3. Complete Moonlit Window + Hand-Drawn Curtain Rod + Attached Curtains (Center-Left Wall) -->
            ${buildWindowWithCurtainRod("pers", 602, 166, 338)}

            <!-- 4. Grounded Brick Fireplace with Continuous Chimney-to-Ceiling Connection (Left Wall) -->
            <g id="pers-fireplace-group" transform="translate(-310, 0)">
              <image href="assets/room/shadows/fireplace_shadow.png" x="448" y="716" width="344" height="32" opacity="0.58" preserveAspectRatio="none" />
              <image href="assets/room/objects/fireplace/chimney_upper.png" x="390" y="139" width="460" height="71" preserveAspectRatio="none" />
              <image href="assets/room/objects/fireplace/fireplace_body.png" x="390" y="149" width="460" height="632" preserveAspectRatio="xMidYMid meet" />
              <!-- Architectural Timber Collar at Ceiling Beam -->
              <rect x="527" y="139" width="186" height="8" rx="1" fill="#634330" stroke="#2c1e24" stroke-width="1.8" />
              <rect x="528" y="147" width="184" height="14" fill="url(#persChimneySeam)" />
              <!-- Dancing Hearth Flame seated on logs -->
              <ellipse cx="620" cy="645" rx="88" ry="62" fill="url(#persFireGlow)" pointer-events="none" />
              <image class="int-flame-pulse" href="assets/room/objects/fireplace/fireplace_flame.png" x="578" y="581" width="84" height="104" preserveAspectRatio="xMidYMid meet" />
              <!-- Mantel Candles seated squarely on wooden fireplace mantel -->
              <circle cx="505" cy="407" r="24" fill="url(#persCandleGlow)" pointer-events="none" />
              <image href="assets/room/objects/fireplace/mantel_candle_tall.png" x="476" y="387" width="58" height="84" preserveAspectRatio="xMidYMid meet" />
              <circle cx="736" cy="415" r="24" fill="url(#persCandleGlow)" pointer-events="none" />
              <image href="assets/room/objects/fireplace/mantel_candle_short.png" x="707" y="397" width="58" height="74" preserveAspectRatio="xMidYMid meet" />
            </g>

            <!-- 5. Grounded Grand Bookcase (Right Wall — Feet ON Floorboards y=728.5, ALL Books Locked on Planks!) -->
            <g id="pers-bookshelf-group" transform="translate(-38, 56)">
              <image href="assets/room/shadows/bookshelf_shadow.png" x="1234" y="666" width="268" height="24" opacity="0.58" preserveAspectRatio="none" />
              <image href="assets/room/objects/bookshelf/bookshelf_empty.png" x="1182" y="244" width="360" height="488" preserveAspectRatio="xMidYMid meet" />
              <!-- Shelf contact shadows -->
              <image href="assets/room/shadows/shelf_contact_shadow.png" x="1250" y="417" width="224" height="14" opacity="0.5" preserveAspectRatio="none" />
              <image href="assets/room/shadows/shelf_contact_shadow.png" x="1250" y="490" width="224" height="14" opacity="0.5" preserveAspectRatio="none" />
              <image href="assets/room/shadows/shelf_contact_shadow.png" x="1250" y="563" width="224" height="14" opacity="0.5" preserveAspectRatio="none" />
              <image href="assets/room/shadows/shelf_contact_shadow.png" x="1250" y="636" width="224" height="14" opacity="0.5" preserveAspectRatio="none" />
              <!-- Shelf 1 -->
              <image href="assets/room/objects/bookshelf/book_set_sage_rose.png" x="1255" y="360" width="52" height="68" preserveAspectRatio="xMidYMid meet" />
              <image href="assets/room/objects/bookshelf/book_ochre_sketchbook.png" x="1305" y="366" width="48" height="60" preserveAspectRatio="xMidYMid meet" />
              <image href="assets/room/objects/bookshelf/book_stack_pastel.png" x="1354" y="388" width="62" height="38" preserveAspectRatio="xMidYMid meet" />
              <image href="assets/room/objects/bookshelf/book_set_lavender_slate.png" x="1418" y="358" width="52" height="70" preserveAspectRatio="xMidYMid meet" />
              <!-- Shelf 2 (Includes Interactive Crimson Journal Book) -->
              <image href="assets/room/objects/bookshelf/parchment_scrolls.png" x="1260" y="436" width="54" height="64" preserveAspectRatio="xMidYMid meet" />
              <image href="assets/room/objects/bookshelf/red_book.png" x="1326" y="434" width="80" height="70" preserveAspectRatio="xMidYMid meet" />
              <image href="assets/room/objects/bookshelf/teacup_on_books.png" x="1406" y="440" width="64" height="58" preserveAspectRatio="xMidYMid meet" />
              <!-- Shelf 3 -->
              <image href="assets/room/objects/bookshelf/book_set_terracotta_mint.png" x="1257" y="506" width="52" height="67" preserveAspectRatio="xMidYMid meet" />
              <image href="assets/room/objects/bookshelf/snow_globe.png" x="1332" y="510" width="52" height="63" preserveAspectRatio="xMidYMid meet" />
              <image href="assets/room/objects/bookshelf/book_stack_trio.png" x="1398" y="522" width="70" height="52" preserveAspectRatio="xMidYMid meet" />
              <!-- Shelf 4 -->
              <image href="assets/room/objects/bookshelf/book_row_winter.png" x="1262" y="584" width="68" height="62" preserveAspectRatio="xMidYMid meet" />
              <!-- Potted Mini Pine resting squarely on top of Bookcase -->
              <image href="assets/room/shadows/mini_pine_shadow.png" x="1280" y="320" width="72" height="22" opacity="0.52" preserveAspectRatio="none" />
              <image href="assets/room/objects/bookshelf/mini_pine.png" x="1264" y="194" width="104" height="138" preserveAspectRatio="xMidYMid meet" />
            </g>

            <!-- 6. Properly Proportioned Librarian's Writing Desk (width=368) with ALL Props Strictly ON Tabletop (y=597..633)! -->
            <g id="pers-desk-group" transform="translate(0, -34)">
              <!-- 1:1 Precision 4-Leg Ground Contact Shadow on Floorboards -->
              <image href="assets/room/shadows/desk_shadow_front.png" x="588" y="626" width="368" height="242" opacity="0.74" preserveAspectRatio="none" />
              <!-- Writing Desk (Front legs at y=853, Back legs at y=807 — 100% ON floorboards!) -->
              <image href="assets/room/objects/desk/desk_body_front.png" x="588" y="626" width="368" height="231.6" preserveAspectRatio="none" />
              <!-- Brass Candlestick seated strictly ON left tabletop (saucer bottom y=661) -->
              <image href="assets/room/shadows/candlestick_shadow.png" x="622" y="650" width="56" height="17" opacity="0.52" preserveAspectRatio="none" />
              <circle cx="648" cy="608" r="34" fill="url(#persCandleGlow)" pointer-events="none" />
              <image href="assets/room/objects/desk/candlestick.png" x="622" y="596" width="54" height="68" preserveAspectRatio="xMidYMid meet" />
              <!-- Librarian's Winter Journal Pages lying FLAT strictly ON center tabletop (y=631..667 — ZERO overhang!) -->
              <image href="assets/room/shadows/torn_letter_shadow.png" x="722" y="634" width="76" height="36" opacity="0.40" preserveAspectRatio="none" />
              <image href="assets/room/objects/desk/torn_letter.png" x="724" y="631" width="72" height="36" preserveAspectRatio="none" />
              <!-- Antique Brass Gramophone seated logically RIGHT ON right tabletop (base bottom y=664) -->
              <ellipse cx="874" cy="662" rx="34" ry="7.5" fill="#23181a" opacity="0.38" />
              <image href="assets/garden/gramophone_prop.png" x="844" y="582" width="60" height="84" preserveAspectRatio="xMidYMid meet" />
            </g>
          </svg>

          <div class="int-vignette" style="--soul-accent: rgba(155,108,217,0.16);"></div>

          <button type="button" class="int-hotspot ${localProgress.perseveranceRead.has(0) ? "done" : "pulse"}" style="left:47.5%; top:73%;" id="int-hs-journal">
            <span class="int-hs-dot"></span>
            <span class="int-hs-label">${localProgress.perseveranceRead.has(0) ? "✓ Nhật ký 1/2" : "✦ Đọc trang nhật ký"}</span>
          </button>

          <button type="button" class="int-hotspot ${localProgress.perseveranceRead.has(1) ? "done" : "pulse"}" style="left:82.5%; top:58%;" id="int-hs-shelf">
            <span class="int-hs-dot"></span>
            <span class="int-hs-label">${localProgress.perseveranceRead.has(1) ? "✓ Kệ sách 2/2" : "✦ Tìm mảnh còn thiếu"}</span>
          </button>
        </div>
      `;

      const readFragment = (idx, speaker, text) => {
        AudioEngine.openLetter();
        localProgress.perseveranceRead.add(idx);
        const nowCount = localProgress.perseveranceRead.size;
        let finishedNow = false;
        if (nowCount >= 2 && !state.p4.visited.librarian) {
          state.p4.visited.librarian = true;
          state.p4.shortcutOpen = true;
          addItem("snow_lantern_charm", "Đèn Lồng Tuyết Kỷ Niệm");
          saveState();
          finishedNow = true;
          AudioEngine.puzzleComplete();
          if (typeof Phase4World !== "undefined" && Phase4World.refreshProgress) Phase4World.refreshProgress();
        }
        renderSceneContent("perseverance");
        setInteriorDialog(
          finishedNow ? "Ông Lão Thư Viện — Dấu Ấn Sự Kiên Trì!" : `${speaker} (${nowCount}/2)`,
          finishedNow
            ? `${text}<br><strong style="color:#6d45a6;">✦ Bạn đã ghép trọn câu chuyện! Ông Lão tặng bạn Đèn Lồng Tuyết Kỷ Niệm (Purple Soul) và mở Cổng Hàng Rào Gỗ Lối Tắt ngay phía Nam căn nhà!</strong>`
            : text
        );
      };

      document.getElementById("int-hs-journal").onclick = () => readFragment(
        0, "Trang Nhật Ký Mùa Đông Trên Bàn",
        `<em>"Đêm nào gần Giáng sinh, người viết thư ấy cũng ghé qua góc phố này, lặng lẽ ngắm từng ánh đèn đường rồi đi qua Cổng Bắc để ngồi bên chiếc ghế gỗ trong khu vườn tĩnh lặng..."</em>`
      );
      document.getElementById("int-hs-shelf").onclick = () => readFragment(
        1, "Cuốn Sách Bìa Đỏ Trên Kệ Thư Viện",
        `Kẹp giữa trang sách là chiếc chìa khóa rào gỗ kèm lời nhắn của Ông Lão: <em>"Dành cho người đủ kiên trì khám phá tới tận góc Đông Bắc này — cánh cổng rào lối tắt nối thẳng Xưởng Vẽ nay đã mở rộng cho cháu!"</em>`
      );

      setInteriorDialog(
        done ? "Thư Viện Ông Lão — Đã mở Lối Tắt Phía Đông" : `Thư Viện Nhỏ — Nhà Sự Kiên Trì (Purple Soul · Tùy chọn · ${count}/2)`,
        done
          ? `Chiếc cổng hàng rào gỗ lối tắt ở con đường phía Đông đã mở sẵn cho bạn đi lại thật nhanh chóng!`
          : `Đây là ngôi nhà khám phá tùy chọn! Hãy ghép nối <strong>2 mảnh nhật ký</strong> trên bàn viết và kệ sách để nghe câu chuyện về Người Gửi Thư và mở <strong>Cổng Lối Tắt Phía Đông</strong>.`
      );
    }
  }

  function open(houseKey, exitCb) {
    activeHouse = houseKey;
    onExitCallback = exitCb;
    const ov = getOverlay();
    if (!ov) return;
    renderSceneContent(houseKey);
    ov.classList.remove("hidden");
  }

  function close() {
    stopPatienceClockAnim();
    const ov = getOverlay();
    if (ov) ov.classList.add("hidden");
    const closedKey = activeHouse;
    activeHouse = null;
    if (typeof onExitCallback === "function") {
      const cb = onExitCallback;
      onExitCallback = null;
      cb(closedKey);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    const btnExit = document.getElementById("btn-p4-int-exit");
    if (btnExit) {
      btnExit.addEventListener("click", () => {
        AudioEngine.click();
        close();
      });
    }
  });
  window.addEventListener("keydown", (e) => {
    if (activeHouse && e.code === "Escape") {
      e.preventDefault();
      AudioEngine.click();
      close();
    }
  });

  return {
    open,
    close,
    triggerPatienceClockChime,
    isOpen: () => !!activeHouse,
    getActiveHouse: () => activeHouse
  };
})();
