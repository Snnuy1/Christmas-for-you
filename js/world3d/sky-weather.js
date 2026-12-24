/* =========================================================================
   WORLD3D / SKY-WEATHER.JS — Christmas Night Sky Dome, Full Moon, Pixel Clouds,
   Twinkling Pixel Stars, Dynamic Wind Gusts, Low-Lying Frost Mist & Snow Sparkles
   ========================================================================= */

import * as THREE from 'three';
import { getGlowSpriteTexture } from './engine-core.js';

export class ChristmasNightSky {
  /**
   * @param {THREE.Scene} scene
   * @param {{ moonTemplate, cloudTemplate }} templates - Blender-crafted GLB templates
   * @param {object} opts
   */
  constructor(scene, templates = {}, opts = {}) {
    this.scene = scene;
    this.opts = Object.assign({
      moonOffset: new THREE.Vector3(10.5, 11.4, -64),
      moonScale: 1.55,
      moonHaloScale: 24,
      cloudCount: 5,
      starCount: 190,
      frostCount: 16,
      sparkleCount: 140,
      bounds: { xMin: -28, xMax: 28, zMin: -18, zMax: 18 },
      zenithHex: '#070c1f',
      midHex: '#132046',
      horizonHex: '#253562',
      warmHorizonHex: '#463256',
      frostOpacity: 0.22
    }, opts);

    this.warmth = 0; // 0 = cool crisp Christmas night, 1 = Phase 5 warm golden climax
    this.wind = { x: 0.25, z: 0.08, gust: 0.25 };

    this.skyGroup = new THREE.Group();
    this.scene.add(this.skyGroup);

    this._buildSkyDome();
    this._buildStars();
    this._buildFullMoon(templates.moonTemplate);
    this._buildClouds(templates.cloudTemplate);
    this._buildFrostMist();
    this._buildSnowSparkles();
  }

  _buildSkyDome() {
    const geo = new THREE.SphereGeometry(128, 24, 16);
    this.skyUniforms = {
      uZenith: { value: new THREE.Color(this.opts.zenithHex) },
      uMid: { value: new THREE.Color(this.opts.midHex) },
      uHorizon: { value: new THREE.Color(this.opts.horizonHex) },
      uWarmHorizon: { value: new THREE.Color(this.opts.warmHorizonHex) },
      uWarmth: { value: 0.0 }
    };
    const mat = new THREE.ShaderMaterial({
      uniforms: this.skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: `
        varying vec3 vLocalPos;
        void main() {
          vLocalPos = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uZenith;
        uniform vec3 uMid;
        uniform vec3 uHorizon;
        uniform vec3 uWarmHorizon;
        uniform float uWarmth;
        varying vec3 vLocalPos;
        void main() {
          float h = clamp(vLocalPos.y, 0.0, 1.0);
          vec3 hor = mix(uHorizon, uWarmHorizon, uWarmth * 0.85);
          vec3 col = mix(hor, uMid, smoothstep(0.0, 0.28, h));
          col = mix(col, uZenith, smoothstep(0.24, 0.72, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    this.skyDome = new THREE.Mesh(geo, mat);
    this.skyGroup.add(this.skyDome);
  }

  _buildStars() {
    const count = this.opts.starCount;
    const pos = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    this.starMeta = [];

    for (let i = 0; i < count; i++) {
      // Distribute across upper sky hemisphere, extra rich on the visible northern backdrop!
      const theta = (Math.random() - 0.5) * Math.PI * 1.45 - Math.PI * 0.5;
      const phi = 0.04 + Math.random() * 0.62;
      const r = 104 + Math.random() * 8;
      pos[i * 3] = Math.cos(theta) * Math.cos(phi) * r;
      pos[i * 3 + 1] = Math.sin(phi) * r + 2.0;
      pos[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * r;

      const warmTint = Math.random() < 0.35;
      const baseC = warmTint ? new THREE.Color('#fff1c4') : new THREE.Color('#dceaff');
      colors[i * 3] = baseC.r;
      colors[i * 3 + 1] = baseC.g;
      colors[i * 3 + 2] = baseC.b;
      this.starMeta.push({ baseC, phase: Math.random() * Math.PI * 2, speed: 1.4 + Math.random() * 2.8 });
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.95,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      fog: false,
      depthWrite: false
    });
    this.stars = new THREE.Points(geo, mat);
    this.skyGroup.add(this.stars);
  }

  _buildFullMoon(moonTemplate) {
    this.moonPivot = new THREE.Group();
    this.moonPivot.position.copy(this.opts.moonOffset);

    if (moonTemplate) {
      const m = moonTemplate.clone(true);
      m.traverse((n) => {
        if (n.isMesh && n.material) {
          n.castShadow = false;
          n.receiveShadow = false;
          const mats = Array.isArray(n.material) ? n.material.map((x) => x.clone()) : [n.material.clone()];
          mats.forEach((mm) => {
            mm.fog = false;
            if (mm.emissiveIntensity !== undefined) mm.emissiveIntensity = Math.max(mm.emissiveIntensity, 0.95);
          });
          n.material = Array.isArray(n.material) ? mats : mats[0];
        }
      });
      // Center vertically around pivot (moon GLB has minY=0, height~5m -> shift down by 2.5)
      m.position.set(0, -2.5 * this.opts.moonScale, 0);
      m.scale.setScalar(this.opts.moonScale);
      this.moonPivot.add(m);
      this.moonMesh = m;
    }

    // Multi-layer soft glowing moon corona (inner warm silver-gold + outer atmospheric halo!)
    const makeCorona = (hex, scale, opacity) => {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({
        map: getGlowSpriteTexture(),
        color: new THREE.Color(hex),
        transparent: true,
        opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false
      }));
      sp.scale.set(scale, scale, 1);
      sp.position.set(0, 0, -0.4);
      return sp;
    };

    this.moonInnerHalo = makeCorona('#fff6d2', this.opts.moonHaloScale * 0.62, 0.72);
    this.moonOuterHalo = makeCorona('#b8d4ff', this.opts.moonHaloScale * 1.25, 0.42);
    this.moonPivot.add(this.moonOuterHalo);
    this.moonPivot.add(this.moonInnerHalo);
    this.skyGroup.add(this.moonPivot);
  }

  _buildClouds(cloudTemplate) {
    this.clouds = [];
    if (!cloudTemplate) return;
    const count = this.opts.cloudCount;
    for (let i = 0; i < count; i++) {
      const cl = cloudTemplate.clone(true);
      cl.traverse((n) => {
        if (n.isMesh && n.material) {
          n.castShadow = false;
          n.receiveShadow = false;
          const mats = Array.isArray(n.material) ? n.material.map((x) => x.clone()) : [n.material.clone()];
          mats.forEach((mm) => {
            mm.fog = false;
            mm.transparent = true;
            mm.opacity = 0.76;
          });
          n.material = Array.isArray(n.material) ? mats : mats[0];
        }
      });
      const baseX = -38 + i * 19 + (i % 2) * 4;
      const baseY = 9.2 + (i % 3) * 2.8;
      const baseZ = -56 - (i % 2) * 5;
      cl.position.set(baseX, baseY, baseZ);
      const sc = 1.35 + (i % 3) * 0.35;
      cl.scale.set(sc * 1.15, sc * 0.88, sc * 0.85);
      this.skyGroup.add(cl);
      this.clouds.push({
        obj: cl,
        speed: 0.48 + (i % 3) * 0.22,
        minX: -52,
        maxX: 52,
        baseY
      });
    }
  }

  _buildFrostMist() {
    this.frostWisps = [];
    const b = this.opts.bounds;
    const tex = getGlowSpriteTexture();
    for (let i = 0; i < this.opts.frostCount; i++) {
      const mat = new THREE.SpriteMaterial({
        map: tex,
        color: new THREE.Color('#c8deff'),
        transparent: true,
        opacity: this.opts.frostOpacity,
        depthWrite: false
      });
      const sp = new THREE.Sprite(mat);
      const x = b.xMin + Math.random() * (b.xMax - b.xMin);
      const z = b.zMin + Math.random() * (b.zMax - b.zMin);
      sp.position.set(x, 0.42 + Math.random() * 0.35, z);
      const w = 5.5 + Math.random() * 4.5;
      sp.scale.set(w, 1.35 + Math.random() * 0.65, 1);
      this.scene.add(sp);
      this.frostWisps.push({
        sp,
        speed: 0.35 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        baseOpacity: this.opts.frostOpacity * (0.7 + Math.random() * 0.6)
      });
    }
  }

  _buildSnowSparkles() {
    const count = this.opts.sparkleCount;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    this.sparklePhases = new Float32Array(count);
    const b = this.opts.bounds;
    for (let i = 0; i < count; i++) {
      pos[i * 3] = b.xMin + Math.random() * (b.xMax - b.xMin);
      pos[i * 3 + 1] = 0.08 + Math.random() * 0.06;
      pos[i * 3 + 2] = b.zMin + Math.random() * (b.zMax - b.zMin);
      col[i * 3] = 0.9;
      col[i * 3 + 1] = 0.96;
      col[i * 3 + 2] = 1.0;
      this.sparklePhases[i] = Math.random() * Math.PI * 2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.16,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.sparkles = new THREE.Points(geo, mat);
    this.scene.add(this.sparkles);
  }

  setWarmth(w) {
    this.warmth = Math.max(0, Math.min(1, w));
    if (this.skyUniforms) this.skyUniforms.uWarmth.value = this.warmth;
  }

  getMoonWorldPosition(out = new THREE.Vector3()) {
    if (this.moonPivot) this.moonPivot.getWorldPosition(out);
    return out;
  }

  update(dt, elapsed, cameraPos) {
    // 1. Periodic organic winter wind gusts (every ~9-12 seconds!)
    const gustWave = Math.max(0, Math.sin(elapsed * 0.58) * Math.sin(elapsed * 0.23 + 0.7));
    const gust = 0.22 + gustWave * 0.95;
    this.wind.gust = gust;
    this.wind.x = 0.35 + gust * 1.45 + Math.sin(elapsed * 1.4) * 0.18;
    this.wind.z = 0.12 + gust * 0.42 + Math.cos(elapsed * 1.1) * 0.12;

    // 2. Parallax-anchor sky dome, stars, clouds & Full Moon around camera so horizon stays crisp everywhere!
    if (cameraPos) {
      this.skyGroup.position.set(cameraPos.x * 0.86, 0, cameraPos.z * 0.86);
    }

    // 3. Subtle breathing halo on Full Moon
    if (this.moonInnerHalo && this.moonOuterHalo) {
      const pulse = 1.0 + Math.sin(elapsed * 1.3) * 0.05 + this.warmth * 0.14;
      this.moonInnerHalo.scale.setScalar(this.opts.moonHaloScale * 0.62 * pulse);
      this.moonOuterHalo.scale.setScalar(this.opts.moonHaloScale * 1.25 * (1 + Math.sin(elapsed * 0.9) * 0.04));
      this.moonInnerHalo.material.opacity = 0.68 + Math.sin(elapsed * 1.3) * 0.08 + this.warmth * 0.12;
    }

    // 4. Twinkling pixel stars
    if (this.stars) {
      const colAttr = this.stars.geometry.attributes.color;
      const arr = colAttr.array;
      for (let i = 0; i < this.starMeta.length; i++) {
        const sm = this.starMeta[i];
        const tw = 0.52 + 0.48 * Math.sin(elapsed * sm.speed + sm.phase);
        arr[i * 3] = sm.baseC.r * tw;
        arr[i * 3 + 1] = sm.baseC.g * tw;
        arr[i * 3 + 2] = sm.baseC.b * tw;
      }
      colAttr.needsUpdate = true;
    }

    // 5. Drifting pixel winter clouds gently crossing the moonlight
    for (const c of this.clouds) {
      c.obj.position.x += (c.speed + this.wind.x * 0.32) * dt;
      c.obj.position.y = c.baseY + Math.sin(elapsed * 0.45 + c.baseY) * 0.18;
      if (c.obj.position.x > c.maxX) c.obj.position.x = c.minX;
    }

    // 6. Low-lying frost mist gliding near the snow ground
    const b = this.opts.bounds;
    for (const fw of this.frostWisps) {
      fw.sp.position.x += (fw.speed + this.wind.x * 0.55) * dt;
      fw.sp.position.z += this.wind.z * 0.25 * dt;
      fw.sp.material.opacity = fw.baseOpacity * (0.72 + Math.sin(elapsed * 1.1 + fw.phase) * 0.28);
      if (fw.sp.position.x > b.xMax + 4) fw.sp.position.x = b.xMin - 4;
      if (fw.sp.position.z > b.zMax + 3) fw.sp.position.z = b.zMin - 3;
    }

    // 7. Subtle moonlit snow surface sparkles
    if (this.sparkles) {
      const cAttr = this.sparkles.geometry.attributes.color;
      const arr = cAttr.array;
      for (let i = 0; i < this.sparklePhases.length; i++) {
        const v = Math.max(0, Math.sin(elapsed * 3.1 + this.sparklePhases[i]) - 0.58) * 2.4;
        arr[i * 3] = 0.85 * v + this.warmth * 0.15 * v;
        arr[i * 3 + 1] = 0.92 * v;
        arr[i * 3 + 2] = 1.0 * v;
      }
      cAttr.needsUpdate = true;
    }
  }

  dispose() {
    if (this.skyGroup) {
      this.skyGroup.traverse((n) => {
        if (n.geometry) n.geometry.dispose();
        if (n.material) {
          if (Array.isArray(n.material)) n.material.forEach((m) => m.dispose());
          else n.material.dispose();
        }
      });
      this.scene.remove(this.skyGroup);
    }
    this.frostWisps.forEach((f) => {
      this.scene.remove(f.sp);
      f.sp.material.dispose();
    });
    if (this.sparkles) {
      this.scene.remove(this.sparkles);
      this.sparkles.geometry.dispose();
      this.sparkles.material.dispose();
    }
  }
}
