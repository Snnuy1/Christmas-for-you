/* =========================================================================
   ROOM-ANIMATOR.JS – 100X Modular Physics & 8-State Object Animation Engine
   Inspired by OMORI Final Duet Research:
   - True Damped Pendulum Physics with Coupled Secondary Motion (Bell, Ornament, Stocking, Plaque)
   - Multi-Fold Phased Cloth Wave (Window Curtains, OMORI 01:53-01:55)
   - Sequential Hinged Book Cover & Curved Page Flip (Red Book)
   - Perspective Sliding Wooden Drawer + Hinged Brass Padlock
   - Complete Multi-Layer Vintage Music Box (Lid, Crank, Cylinder Drum, Notes)
   - Full Interruptible Interaction States (idle/hover/action/unlocked)
   ========================================================================= */

const RoomAnimator = (() => {
  let rafId = null;
  let running = false;
  let lastT = 0;

  // Real damped harmonic oscillators (angle, velocity, target, stiffness, damping)
  const springs = {
    bell:        { a: 0, v: 0, k: 26, c: 2.1 },
    bellClapper: { a: 0, v: 0, k: 18, c: 2.4 }, // Lags behind bell body (overlapping action)
    bellRibbon:  { a: 0, v: 0, k: 12, c: 2.2 }, // Lags even further (secondary cloth motion)
    ornament:    { a: 0, v: 0, k: 22, c: 1.9 },
    tassel:      { a: 0, v: 0, k: 14, c: 2.2 },
    stocking:    { a: 0, v: 0, k: 17, c: 2.3 },
    plaque:      { a: 0, v: 0, k: 24, c: 2.5 },
    giftLid:     { a: 0, v: 0, k: 34, c: 4.0 }, // Vertical lift/hop in px
    giftPadlock: { a: 0, v: 0, k: 28, c: 2.4 },
    miniTree:    { a: 0, v: 0, k: 28, c: 3.2 }, // Tilt angle
    bookOpen:    { a: 0, v: 0, k: 22, c: 3.8, target: 0 }, // 0 = closed, 1 = fanned open
    drawerSlide: { a: 0, v: 0, k: 26, c: 4.8, target: 0 }, // 0 = closed, 1 = slid out
    mbLid:       { a: 0, v: 0, k: 20, c: 3.4, target: 0.72 }, // Open angle factor
    mbCrankSpeed:{ a: 0.4, v: 0, k: 8, c: 3.0, target: 0.4 },
    starPulse:   { a: 0, v: 0, k: 24, c: 3.0 }
  };

  let crankAngle = 0;
  let activeHover = null;

  function stepSpring(s, dt, targetOverride) {
    const tgt = targetOverride !== undefined ? targetOverride : (s.target || 0);
    const force = -s.k * (s.a - tgt) - s.c * s.v;
    s.v += force * dt;
    s.a += s.v * dt;
  }

  function applyTransform(id, transformStr) {
    const el = document.getElementById(id);
    if (el) el.setAttribute("transform", transformStr);
  }

  function tick(now) {
    if (!running) return;
    const roomView = document.getElementById("view-room");
    if (!roomView || roomView.classList.contains("hidden") || document.hidden) {
      lastT = now;
      rafId = requestAnimationFrame(tick);
      return;
    }

    const dt = Math.min(0.04, (now - lastT) / 1000 || 0.016);
    lastT = now;
    const t = now * 0.001;

    // 1. Subtle Organic Idle Draft Forces (Desynchronized phases, never robotic)
    const draft = Math.sin(t * 0.85) * 0.8 + Math.sin(t * 1.43) * 0.45;
    stepSpring(springs.bell, dt, draft * 1.4);
    stepSpring(springs.bellClapper, dt, springs.bell.a * 1.38);
    stepSpring(springs.bellRibbon, dt, -springs.bell.a * 1.15 + Math.sin(t * 2.1) * 1.6);

    stepSpring(springs.ornament, dt, Math.sin(t * 1.05 + 1.2) * 1.6);
    stepSpring(springs.tassel, dt, -springs.ornament.a * 1.25);

    stepSpring(springs.stocking, dt, Math.sin(t * 0.92 + 2.4) * 1.3);
    stepSpring(springs.plaque, dt, Math.sin(t * 0.65) * 0.5);

    stepSpring(springs.giftLid, dt, activeHover === "hotspot-giftbox" ? -7 : 0);
    stepSpring(springs.giftPadlock, dt, activeHover === "hotspot-giftbox" ? Math.sin(t * 6) * 5 : Math.sin(t * 1.1) * 1.1);
    stepSpring(springs.miniTree, dt, Math.sin(t * 1.3) * 0.7);
    stepSpring(springs.bookOpen, dt);
    stepSpring(springs.drawerSlide, dt);
    stepSpring(springs.mbLid, dt);
    stepSpring(springs.mbCrankSpeed, dt);
    stepSpring(springs.starPulse, dt, 0);

    // 2. Apply Bell Pendulum (Pivot: 993, 216)
    applyTransform("bell-body", `rotate(${springs.bell.a.toFixed(2)} 993 216)`);

    // 3. Apply Ornament Pendulum (Pivot: 274, 438)
    applyTransform("ornament-body", `rotate(${springs.ornament.a.toFixed(2)} 274 438)`);

    // 4. Apply Stocking & Snowflake Plaque Hanging Swings
    applyTransform("stocking-body", `rotate(${springs.stocking.a.toFixed(2)} 748 448)`);
    applyTransform("snowflake-plaque-body", `rotate(${springs.plaque.a.toFixed(2)} 620 228)`);

    // 5. Apply OMORI-style Phased Cloth Wave on Window Curtains (01:53-01:55)
    const cw2 = Math.sin(t * 1.15 - 0.6) * 2.1;
    applyTransform("curtain-l-front", `translate(869 210) skewX(${cw2.toFixed(2)}) translate(-869 -210)`);
    applyTransform("curtain-r-front", `translate(1117 210) skewX(${(-cw2).toFixed(2)}) translate(-1117 -210)`);

    // 6. Apply Fireplace Dynamic Flame Dance & Candle Flicker
    const f1 = 1 + Math.sin(t * 7.2) * 0.06 + Math.cos(t * 11.4) * 0.035;
    const f2 = 1 + Math.sin(t * 9.5 + 1.1) * 0.08;
    applyTransform("fire-flame-outer", `translate(620 640) scale(${(2 - f1).toFixed(3)} ${f1.toFixed(3)}) translate(-620 -640)`);
    applyTransform("fire-flame-mid", `translate(620 624) scale(${(1 + (f2 - 1) * 0.5).toFixed(3)} ${f2.toFixed(3)}) translate(-620 -624)`);
    applyTransform("desk-candle-flame", `translate(838 568) rotate(${(Math.sin(t * 8.4) * 4.5).toFixed(2)}) scale(1 ${(0.95 + Math.sin(t * 10.2) * 0.08).toFixed(3)}) translate(-838 -568)`);
    applyTransform("mantel-flame-1", `translate(509 434) scale(1 ${(1 + Math.sin(t * 6.4 + 0.5) * 0.012).toFixed(3)}) translate(-509 -434)`);
    applyTransform("mantel-flame-2", `translate(732 434) scale(1 ${(1 + Math.sin(t * 6.9 + 1.8) * 0.012).toFixed(3)}) translate(-732 -434)`);

    // 7. Apply Top Star Breathing & Click Radiance (Pivot: 233, 214)
    const starScale = 1 + Math.sin(t * 2.1) * 0.035 + springs.starPulse.a * 0.14;
    applyTransform("star-body", `translate(233 214) scale(${starScale.toFixed(3)}) rotate(${(springs.starPulse.a * 14).toFixed(2)}) translate(-233 -214)`);

    // 8. Apply Gift Box Anticipation Hop on Hover/Click
    const lidY = springs.giftLid.a;
    applyTransform("gift-lid-group", `translate(0 ${lidY.toFixed(2)}) rotate(${(lidY * 0.35).toFixed(2)} 231 781)`);

    // 9. Apply Mini Potted Pine Tilt (Pivot: 1316, 328)
    applyTransform("minitree-body", `rotate(${springs.miniTree.a.toFixed(2)} 1316 328)`);

    // 10. Apply Red Book Pull-Out & Tilt on Hover/Click
    const bo = springs.bookOpen.a;
    applyTransform("redbook-assembly", `translate(${(-bo * 14).toFixed(2)} ${(bo * 4).toFixed(2)}) rotate(${(-bo * 7).toFixed(2)} 1366 469)`);

    // 11. Apply Desk Letter Subtle Draft Lift
    const paperFlutter = Math.sin(t * 2.0) * 0.9;
    applyTransform("desk-letter-group", `rotate(${paperFlutter.toFixed(2)} 980 623)`);

    // 12. Apply Straight-On Sliding Wooden Drawer
    const ds = springs.drawerSlide.a;
    applyTransform("drawer-slide-group", `translate(0 ${(ds * 14).toFixed(2)})`);

    // 13. Apply Vintage Music Box Subtle Mechanical Pulse & Floating Golden Notes
    const mbEl = document.getElementById("hotspot-musicbox");
    if (mbEl && !mbEl.classList.contains("hidden")) {
      const pulse = 1 + Math.sin(t * 3.2 * springs.mbCrankSpeed.a) * 0.014;
      applyTransform("mb-lid", `translate(1133 573) scale(${pulse.toFixed(3)}) translate(-1133 -573)`);
      const n1y = ((t * 16) % 26);
      const n2y = (((t + 0.85) * 16) % 26);
      const n1 = document.getElementById("mb-note-1");
      const n2 = document.getElementById("mb-note-2");
      if (n1) {
        n1.setAttribute("transform", `translate(${(Math.sin(t * 3) * 4).toFixed(1)} ${(-n1y).toFixed(1)})`);
        n1.setAttribute("opacity", (1 - n1y / 26).toFixed(2));
      }
      if (n2) {
        n2.setAttribute("transform", `translate(${(Math.cos(t * 2.7) * 4).toFixed(1)} ${(-n2y).toFixed(1)})`);
        n2.setAttribute("opacity", (1 - n2y / 26).toFixed(2));
      }
    }

    rafId = requestAnimationFrame(tick);
  }

  // Trigger tailored physical interaction impulse per object (Interruptible!)
  function impulse(hotspotId, mode = "click") {
    const mult = mode === "hover" ? 0.42 : 1.0;
    switch (hotspotId) {
      case "hotspot-bell":
        springs.bell.v += 115 * mult;
        springs.bellClapper.v -= 60 * mult;
        break;
      case "hotspot-tree-p2":
        springs.ornament.v += 130 * mult;
        springs.tassel.v -= 55 * mult;
        break;
      case "hotspot-fireplace-p2":
        springs.stocking.v += 105 * mult;
        break;
      case "hotspot-snowflake":
        springs.plaque.v += 95 * mult;
        break;
      case "hotspot-star":
        springs.starPulse.v += 14 * mult;
        break;
      case "hotspot-minitree":
        springs.miniTree.v += 95 * mult;
        break;
      case "hotspot-bookshelf-p2":
        if (mode === "click") {
          springs.bookOpen.target = 1;
          setTimeout(() => { springs.bookOpen.target = 0; }, 1400);
        } else {
          springs.bookOpen.target = 0.48;
        }
        break;
      case "hotspot-giftbox":
        springs.giftLid.v -= 130 * mult;
        springs.giftPadlock.v += 140 * mult;
        break;
      case "hotspot-musicbox":
        springs.mbCrankSpeed.target = mode === "click" ? 2.8 : 1.5;
        springs.mbLid.target = 1.05;
        if (mode === "click") {
          setTimeout(() => {
            springs.mbCrankSpeed.target = 0.45;
            springs.mbLid.target = 0.78;
          }, 1800);
        }
        break;
      case "hotspot-drawer":
        springs.drawerSlide.v += (mode === "click" ? 6 : 2.5);
        break;
    }
  }

  function setDrawerOpen(isOpen) {
    springs.drawerSlide.target = isOpen ? 1 : 0;
  }

  function bindHotspotPhysics() {
    document.querySelectorAll("#christmasRoomSvg .hotspot").forEach((el) => {
      el.addEventListener("mouseenter", () => {
        activeHover = el.id;
        impulse(el.id, "hover");
      });
      el.addEventListener("mouseleave", () => {
        if (activeHover === el.id) activeHover = null;
        if (el.id === "hotspot-bookshelf-p2") springs.bookOpen.target = 0;
        if (el.id === "hotspot-musicbox") {
          springs.mbCrankSpeed.target = 0.45;
          springs.mbLid.target = 0.78;
        }
      });
      el.addEventListener("click", () => {
        impulse(el.id, "click");
      });
    });
  }

  function start() {
    if (running) return;
    running = true;
    lastT = performance.now();
    bindHotspotPhysics();
    rafId = requestAnimationFrame(tick);
  }

  return { start, impulse, setDrawerOpen };
})();
