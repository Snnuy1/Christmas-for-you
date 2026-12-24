/* =========================================================================
   WORLD3D / ENGINE-CORE.JS — Shared 3D Blocky-Pixel WebGL Engine (Three.js r170)
   • Strict NearestFilter + SRGBColorSpace Pixel Texture Enforcement
   • Cached GLTF Loader with Live Preloader Progress Bar
   • InstancedMesh Batch Builder for 60 FPS Repeated Props & Cobblestones
   • Living World FX (2-Layer 3D Snow, Blocky Chimney Smoke, Footstep & Burst Cubes)
   • Articulated Blocky-Pixel Player & Per-NPC Distinct Rig Animators
   • Sliding Circle-AABB Collision & 3/4 Camera Rig with Occlusion Fade + Zoom
   • Clean GPU / Memory Disposal on Scene Exit
   ========================================================================= */

import * as THREE from 'three';
import { GLTFLoader } from '../vendor/GLTFLoader.js';

export { THREE };

// ==================== 1. PIXEL TEXTURE & MATERIAL ENFORCER ====================
export function enforcePixelMaterials(root, opts = {}) {
  const { castShadow = true, receiveShadow = true } = opts;
  root.traverse((node) => {
    if (!node.isMesh) return;
    node.castShadow = castShadow;
    node.receiveShadow = receiveShadow;
    const mats = Array.isArray(node.material) ? node.material : [node.material];
    mats.forEach((mat) => {
      if (!mat) return;
      ['map', 'emissiveMap', 'roughnessMap', 'metalnessMap'].forEach((slot) => {
        const tex = mat[slot];
        if (tex && tex.isTexture) {
          tex.magFilter = THREE.NearestFilter;
          tex.minFilter = THREE.NearestFilter;
          tex.generateMipmaps = false;
          if (slot === 'map' || slot === 'emissiveMap') {
            tex.colorSpace = THREE.SRGBColorSpace;
          }
          tex.needsUpdate = true;
        }
      });
      if (mat.emissive && mat.emissiveIntensity > 0) {
        mat.toneMapped = true;
      }
      mat.needsUpdate = true;
    });
  });
  return root;
}

export function createPixelGroundTexture(baseHex = '#1f2b46', speckA = '#2a395c', speckB = '#182238', repeat = 26) {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 32, 32);
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const r = rand();
      if (r < 0.22) {
        ctx.fillStyle = speckA;
        ctx.fillRect(x, y, 1, 1);
      } else if (r > 0.84) {
        ctx.fillStyle = speckB;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

let cachedGlowTex = null;
export function getGlowSpriteTexture() {
  if (cachedGlowTex) return cachedGlowTex;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.28, 'rgba(255,244,200,0.55)');
  g.addColorStop(0.65, 'rgba(255,220,140,0.16)');
  g.addColorStop(1, 'rgba(255,200,100,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  cachedGlowTex = new THREE.CanvasTexture(c);
  cachedGlowTex.colorSpace = THREE.SRGBColorSpace;
  return cachedGlowTex;
}

export function createGlowSprite(colorHex, scale = 2.6, opacity = 0.72) {
  const mat = new THREE.SpriteMaterial({
    map: getGlowSpriteTexture(),
    color: new THREE.Color(colorHex),
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(scale, scale, 1);
  return sp;
}

// ==================== 2. CACHED GLB ASSET LIBRARY ====================
class GLBAssetCache {
  constructor() {
    this.loader = new GLTFLoader();
    this.cache = new Map();
    this.pending = new Map();
  }

  loadOne(url) {
    if (this.cache.has(url)) return Promise.resolve(this.cache.get(url));
    if (this.pending.has(url)) return this.pending.get(url);
    const p = new Promise((resolve, reject) => {
      this.loader.load(
        url,
        (gltf) => {
          enforcePixelMaterials(gltf.scene);
          this.cache.set(url, gltf.scene);
          this.pending.delete(url);
          resolve(gltf.scene);
        },
        undefined,
        (err) => {
          this.pending.delete(url);
          console.error('[3D GLB Load Error]', url, err);
          reject(err);
        }
      );
    });
    this.pending.set(url, p);
    return p;
  }

  async preload(urlMap, onProgress) {
    const entries = Object.entries(urlMap);
    let done = 0;
    const total = entries.length;
    const result = {};
    await Promise.all(
      entries.map(async ([key, url]) => {
        const scene = await this.loadOne(url);
        result[key] = scene;
        done++;
        if (onProgress) onProgress(done / Math.max(1, total), key);
      })
    );
    return result;
  }

  clone(templateScene, cloneMaterials = false) {
    const cloned = templateScene.clone(true);
    if (cloneMaterials) {
      cloned.traverse((n) => {
        if (n.isMesh && n.material) {
          n.material = Array.isArray(n.material)
            ? n.material.map((m) => m.clone())
            : n.material.clone();
        }
      });
    }
    return cloned;
  }
}

export const AssetCache = new GLBAssetCache();

// ==================== 3. INSTANCED MESH BUILDER (60 FPS BATCHING) ====================
/**
 * Converts a multi-material Blender GLB template into batched THREE.InstancedMesh objects.
 * transforms: Array of { x, y, z, ry=0, sx=1, sy=1, sz=1 }
 */
export function buildInstancedFromGLB(templateScene, transforms, opts = {}) {
  const group = new THREE.Group();
  if (!templateScene || !transforms || transforms.length === 0) return group;

  const { castShadow = true, receiveShadow = true } = opts;
  templateScene.updateMatrixWorld(true);
  const rootInv = new THREE.Matrix4().copy(templateScene.matrixWorld).invert();

  const meshEntries = [];
  templateScene.traverse((n) => {
    if (n.isMesh && n.geometry) {
      const localMat = new THREE.Matrix4().multiplyMatrices(rootInv, n.matrixWorld);
      meshEntries.push({ geometry: n.geometry, material: n.material, localMat });
    }
  });

  const dummy = new THREE.Object3D();
  const finalMat = new THREE.Matrix4();

  for (const entry of meshEntries) {
    const inst = new THREE.InstancedMesh(entry.geometry, entry.material, transforms.length);
    inst.castShadow = castShadow;
    inst.receiveShadow = receiveShadow;
    for (let i = 0; i < transforms.length; i++) {
      const t = transforms[i];
      dummy.position.set(t.x || 0, t.y || 0, t.z || 0);
      dummy.rotation.set(t.rx || 0, t.ry || 0, t.rz || 0);
      const s = t.s !== undefined ? t.s : 1;
      dummy.scale.set(t.sx !== undefined ? t.sx : s, t.sy !== undefined ? t.sy : s, t.sz !== undefined ? t.sz : s);
      dummy.updateMatrix();
      finalMat.multiplyMatrices(dummy.matrix, entry.localMat);
      inst.setMatrixAt(i, finalMat);
    }
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    group.add(inst);
  }
  return group;
}

// ==================== 4. WEBGL RENDERER & CHRISTMAS LIGHTING ====================
export function createGameRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    alpha: false
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  return renderer;
}

export function resizeRendererToStage(renderer, camera, containerEl) {
  if (!renderer || !camera || !containerEl) return;
  const w = Math.max(320, containerEl.clientWidth || 1040);
  const h = Math.max(180, containerEl.clientHeight || 585);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

export function setupChristmasNightLighting(scene, opts = {}) {
  const {
    skyHex = 0x101932,
    fogDensity = 0.014,
    hemiSky = 0x7aa4e8,
    hemiGround = 0x262d48,
    hemiIntensity = 0.82,
    moonIntensity = 1.25,
    shadowBounds = 36
  } = opts;

  scene.background = new THREE.Color(skyHex);
  scene.fog = new THREE.FogExp2(skyHex, fogDensity);

  const hemi = new THREE.HemisphereLight(hemiSky, hemiGround, hemiIntensity);
  hemi.position.set(0, 30, 0);
  scene.add(hemi);

  const moon = new THREE.DirectionalLight(0xaecbff, moonIntensity);
  moon.position.set(22, 34, 24);
  moon.castShadow = true;
  moon.shadow.mapSize.set(2048, 2048);
  moon.shadow.camera.near = 4;
  moon.shadow.camera.far = 110;
  moon.shadow.camera.left = -shadowBounds;
  moon.shadow.camera.right = shadowBounds;
  moon.shadow.camera.top = shadowBounds;
  moon.shadow.camera.bottom = -shadowBounds;
  moon.shadow.bias = -0.0005;
  moon.shadow.normalBias = 0.03;
  scene.add(moon);

  // Gentle warm rim light from the south-west for rich diorama separation
  const warmFill = new THREE.DirectionalLight(0xffcb8c, 0.34);
  warmFill.position.set(-20, 14, 18);
  scene.add(warmFill);

  return { hemi, moon, warmFill };
}

// ==================== 5. LIVING WORLD FX (3-LAYER WIND SNOW, SMOKE, BREATH, BURSTS) ====================
export class LivingWorldFX {
  constructor(scene, bounds = { xMin: -34, xMax: 34, zMin: -26, zMax: 26, height: 18 }, opts = {}) {
    this.scene = scene;
    this.bounds = bounds;
    this.snowSpeedScale = 1.0;
    const dense = opts.denseSnow ? 1.35 : 1.0;

    // 3-Layer 3D Dynamic Snowfall:
    // Layer 0: Far fine winter snow dust | Layer 1: Mid flakes | Layer 2: Near crisp foreground flakes
    this.snowLayers = [
      this._createSnowLayer(Math.round(420 * dense), 0.12, 1.05, 0.54, 0.55),
      this._createSnowLayer(Math.round(340 * dense), 0.20, 1.65, 0.78, 0.90),
      this._createSnowLayer(Math.round(210 * dense), 0.30, 2.25, 0.94, 1.25)
    ];

    // Blocky Pixel Chimney Smoke emitters + Cold Breath Puffs
    this.chimneys = [];
    this.smokePuffs = [];
    this.smokeGeo = new THREE.BoxGeometry(0.32, 0.32, 0.32);

    // Magical Burst & Footstep Snow Cubes
    this.bursts = [];
    this.burstGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
  }

  _createSnowLayer(count, size, fallSpeed, opacity, windFactor = 1.0) {
    const pos = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    const b = this.bounds;
    for (let i = 0; i < count; i++) {
      pos[i * 3] = b.xMin + Math.random() * (b.xMax - b.xMin);
      pos[i * 3 + 1] = Math.random() * b.height;
      pos[i * 3 + 2] = b.zMin + Math.random() * (b.zMax - b.zMin);
      phases[i] = Math.random() * Math.PI * 2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xf2f7ff,
      size,
      transparent: true,
      opacity,
      depthWrite: false
    });
    const points = new THREE.Points(geo, mat);
    this.scene.add(points);
    return { points, geo, mat, phases, count, fallSpeed, windFactor };
  }

  spawnBreathPuff(x, y, z, yaw = 0) {
    const dirX = Math.sin(yaw);
    const dirZ = Math.cos(yaw);
    for (let i = 0; i < 2; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xe6f2ff,
        transparent: true,
        opacity: 0.44,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(this.burstGeo, mat);
      mesh.position.set(x + dirX * (0.28 + i * 0.08), y, z + dirZ * (0.28 + i * 0.08));
      mesh.scale.setScalar(0.55 + i * 0.25);
      this.scene.add(mesh);
      this.smokePuffs.push({
        mesh,
        vx: dirX * (0.42 + i * 0.15) + (Math.random() - 0.5) * 0.12,
        vy: 0.28 + Math.random() * 0.14,
        vz: dirZ * (0.42 + i * 0.15) + (Math.random() - 0.5) * 0.12,
        age: 0,
        maxAge: 0.95 + Math.random() * 0.35,
        isBreath: true
      });
    }
  }

  addChimney(x, y, z) {
    this.chimneys.push({ x, y, z, timer: Math.random() * 0.8 });
  }

  spawnBurst(x, y, z, colorHex = '#ffe484', count = 14, speed = 2.8) {
    const col = new THREE.Color(colorHex);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.95 });
      const mesh = new THREE.Mesh(this.burstGeo, mat);
      mesh.position.set(x, y, z);
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.45;
      const spd = speed * (0.45 + Math.random() * 0.75);
      const s = 0.65 + Math.random() * 0.7;
      mesh.scale.setScalar(s);
      this.scene.add(mesh);
      this.bursts.push({
        mesh,
        vx: Math.cos(ang) * spd,
        vy: 1.4 + Math.random() * 2.4,
        vz: Math.sin(ang) * spd,
        life: 0.55 + Math.random() * 0.45,
        maxLife: 1.0,
        gravity: 4.8
      });
    }
  }

  spawnFootstepSnow(x, z) {
    for (let i = 0; i < 2; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xebf3ff, transparent: true, opacity: 0.75 });
      const mesh = new THREE.Mesh(this.burstGeo, mat);
      mesh.position.set(x + (Math.random() - 0.5) * 0.25, 0.08, z + (Math.random() - 0.5) * 0.25);
      mesh.scale.setScalar(0.5 + Math.random() * 0.4);
      this.scene.add(mesh);
      this.bursts.push({
        mesh,
        vx: (Math.random() - 0.5) * 0.9,
        vy: 0.7 + Math.random() * 0.6,
        vz: (Math.random() - 0.5) * 0.9,
        life: 0.32 + Math.random() * 0.16,
        maxLife: 0.48,
        gravity: 3.6
      });
    }
  }

  update(dt, elapsed, wind = null) {
    const b = this.bounds;
    const wx = wind ? wind.x : 0.22;
    const wz = wind ? wind.z : 0.06;
    // Update 3 snow layers with dynamic diagonal wind gusts & wraparound
    for (const layer of this.snowLayers) {
      const arr = layer.geo.attributes.position.array;
      const fall = layer.fallSpeed * this.snowSpeedScale * dt;
      const wf = layer.windFactor || 1.0;
      for (let i = 0; i < layer.count; i++) {
        const idx = i * 3;
        arr[idx] += (Math.sin(elapsed * 0.9 + layer.phases[i]) * 0.42 + wx * wf) * dt * this.snowSpeedScale;
        arr[idx + 1] -= fall;
        arr[idx + 2] += (Math.cos(elapsed * 0.65 + layer.phases[i]) * 0.24 + wz * wf) * dt * this.snowSpeedScale;
        if (arr[idx] > b.xMax) arr[idx] = b.xMin;
        else if (arr[idx] < b.xMin) arr[idx] = b.xMax;
        if (arr[idx + 2] > b.zMax) arr[idx + 2] = b.zMin;
        else if (arr[idx + 2] < b.zMin) arr[idx + 2] = b.zMax;
        if (arr[idx + 1] < 0.05) {
          arr[idx + 1] = b.height;
          arr[idx] = b.xMin + Math.random() * (b.xMax - b.xMin);
          arr[idx + 2] = b.zMin + Math.random() * (b.zMax - b.zMin);
        }
      }
      layer.geo.attributes.position.needsUpdate = true;
    }

    // Emit & animate blocky chimney smoke puffs & chilly breath puffs
    for (const ch of this.chimneys) {
      ch.timer -= dt;
      if (ch.timer <= 0) {
        ch.timer = 0.65 + Math.random() * 0.55;
        const mat = new THREE.MeshLambertMaterial({ color: 0xc8d4e8, transparent: true, opacity: 0.48, depthWrite: false });
        const mesh = new THREE.Mesh(this.smokeGeo, mat);
        mesh.position.set(ch.x + (Math.random() - 0.5) * 0.18, ch.y, ch.z + (Math.random() - 0.5) * 0.18);
        this.scene.add(mesh);
        this.smokePuffs.push({
          mesh,
          vx: 0.22 + wx * 0.45 + (Math.random() - 0.3) * 0.18,
          vy: 0.72 + Math.random() * 0.25,
          vz: -0.10 + wz * 0.35 + (Math.random() - 0.5) * 0.15,
          age: 0,
          maxAge: 2.8 + Math.random() * 0.8
        });
      }
    }
    for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
      const p = this.smokePuffs[i];
      p.age += dt;
      const u = p.age / p.maxAge;
      if (u >= 1) {
        this.scene.remove(p.mesh);
        p.mesh.material.dispose();
        this.smokePuffs.splice(i, 1);
        continue;
      }
      p.mesh.position.x += (p.vx + (p.isBreath ? wx * 0.2 : 0)) * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.mesh.rotation.y += 0.45 * dt;
      const sc = p.isBreath ? (0.55 + u * 1.1) : (0.75 + u * 1.65);
      p.mesh.scale.setScalar(sc);
      p.mesh.material.opacity = (p.isBreath ? 0.42 : 0.45) * (1 - u);
    }

    // Update burst & footstep cubes
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const p = this.bursts[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        p.mesh.material.dispose();
        this.bursts.splice(i, 1);
        continue;
      }
      p.vy -= p.gravity * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y = Math.max(0.05, p.mesh.position.y + p.vy * dt);
      p.mesh.position.z += p.vz * dt;
      p.mesh.rotation.x += 3.2 * dt;
      p.mesh.rotation.y += 2.6 * dt;
      p.mesh.material.opacity = Math.min(1, p.life / (p.maxLife * 0.6));
    }
  }

  dispose() {
    this.snowLayers.forEach((l) => {
      this.scene.remove(l.points);
      l.geo.dispose();
      l.mat.dispose();
    });
    this.smokePuffs.forEach((p) => { this.scene.remove(p.mesh); p.mesh.material.dispose(); });
    this.bursts.forEach((p) => { this.scene.remove(p.mesh); p.mesh.material.dispose(); });
    this.smokeGeo.dispose();
    this.burstGeo.dispose();
  }
}

// ==================== 5B. HTML-SAFE DIALOGUE TYPEWRITER (DRIVES NPC LIP-SYNC!) ====================
export class DialogueTypewriter {
  constructor() {
    this.el = null;
    this.fullHtml = '';
    this.tokens = [];
    this.charIndex = 0;
    this.timer = 0;
    this.charsPerSec = 36;
    this.isTyping = false;
    this.activeNpcId = null;
    this.mouthState = 'closed'; // 'closed' | 'small' | 'wide'
    this.syllableTimer = 0;
    this.onFinish = null;
  }

  _tokenizeHtml(html) {
    // Splits HTML into atomic tags (`<strong>`, `<br>`, etc.) vs individual visible characters
    const out = [];
    let i = 0;
    while (i < html.length) {
      if (html[i] === '<') {
        const end = html.indexOf('>', i);
        if (end !== -1) {
          out.push({ tag: true, text: html.slice(i, end + 1) });
          i = end + 1;
          continue;
        }
      }
      if (html[i] === '&') {
        const semi = html.indexOf(';', i);
        if (semi !== -1 && semi - i < 10) {
          out.push({ tag: false, text: html.slice(i, semi + 1) });
          i = semi + 1;
          continue;
        }
      }
      out.push({ tag: false, text: html[i] });
      i++;
    }
    return out;
  }

  start(el, html, opts = {}) {
    this.el = el;
    this.fullHtml = html || '';
    this.tokens = this._tokenizeHtml(this.fullHtml);
    this.charIndex = 0;
    this.timer = 0;
    this.syllableTimer = 0;
    this.charsPerSec = opts.charsPerSec || 38;
    this.activeNpcId = opts.npcId || null;
    this.onFinish = opts.onFinish || null;
    this.isTyping = this.tokens.some((t) => !t.tag);
    this.mouthState = this.isTyping ? 'small' : 'closed';
    if (this.el) this.el.innerHTML = '';
    if (!this.isTyping && this.el) {
      this.el.innerHTML = this.fullHtml;
      if (this.onFinish) this.onFinish();
    }
  }

  skip() {
    if (!this.isTyping) return false;
    this.isTyping = false;
    this.mouthState = 'closed';
    if (this.el) this.el.innerHTML = this.fullHtml;
    if (this.onFinish) this.onFinish();
    return true;
  }

  clearSpeaker() {
    this.isTyping = false;
    this.activeNpcId = null;
    this.mouthState = 'closed';
  }

  update(dt) {
    if (!this.isTyping) {
      this.mouthState = 'closed';
      return;
    }
    this.timer += dt * this.charsPerSec;
    let advanced = false;
    let lastChar = '';
    while (this.timer >= 1 && this.charIndex < this.tokens.length) {
      const tok = this.tokens[this.charIndex++];
      if (!tok.tag) {
        this.timer -= 1;
        lastChar = tok.text;
        advanced = true;
      }
    }
    // Consume trailing tags cleanly
    while (this.charIndex < this.tokens.length && this.tokens[this.charIndex].tag) {
      this.charIndex++;
    }

    if (this.el) {
      let rendered = '';
      for (let i = 0; i < this.charIndex; i++) rendered += this.tokens[i].text;
      this.el.innerHTML = rendered;
    }

    // Natural syllable-driven lip-sync rhythm (pauses briefly on punctuation, closes instantly on finish!)
    if (this.charIndex >= this.tokens.length) {
      this.isTyping = false;
      this.mouthState = 'closed';
      if (this.el) this.el.innerHTML = this.fullHtml;
      if (this.onFinish) this.onFinish();
      return;
    }

    if (/[.,!?;:…\s]/.test(lastChar)) {
      this.mouthState = 'closed';
    } else {
      this.syllableTimer += dt;
      if (advanced || this.syllableTimer >= 0.085) {
        this.syllableTimer = 0;
        const phase = Math.floor(performance.now() / 88) % 4;
        this.mouthState = phase === 0 ? 'small' : (phase === 1 ? 'wide' : (phase === 2 ? 'small' : 'closed'));
      }
    }
  }
}

// ==================== 6. ARTICULATED CHARACTER RIG ANIMATORS (EYES + LIP-SYNC + GESTURES) ====================
export function shortestAngleDelta(from, to) {
  let diff = (to - from + Math.PI) % (Math.PI * 2);
  if (diff < 0) diff += Math.PI * 2;
  return diff - Math.PI;
}

function findNodeFuzzy(root, baseName) {
  let exact = root.getObjectByName(baseName);
  if (exact) return exact;
  let found = null;
  root.traverse((n) => {
    if (!found && n.name && (n.name === baseName || n.name.startsWith(baseName + '.') || n.name.startsWith(baseName + '_'))) {
      if (baseName === 'Mouth_Open_Small' || baseName === 'Mouth_Open_Wide' || n.name === baseName || n.name.startsWith(baseName + '.')) {
        found = n;
      }
    }
  });
  return found;
}

export function extractRigParts(model) {
  const parts = {
    root: model,
    torso: model.getObjectByName('Torso'),
    head: model.getObjectByName('Head'),
    armL: model.getObjectByName('Arm_L'),
    armR: model.getObjectByName('Arm_R'),
    legL: model.getObjectByName('Leg_L'),
    legR: model.getObjectByName('Leg_R'),
    scarf: model.getObjectByName('Scarf'),
    held: model.getObjectByName('Held_Item'),
    // Mandatory 5 independent 3D facial expression meshes!
    eyesOpen: findNodeFuzzy(model, 'Eyes_Open'),
    eyesClosed: findNodeFuzzy(model, 'Eyes_Closed'),
    mouthClosed: findNodeFuzzy(model, 'Mouth_Closed'),
    mouthSmall: findNodeFuzzy(model, 'Mouth_Open_Small'),
    mouthWide: findNodeFuzzy(model, 'Mouth_Open_Wide'),
    _blinkTimer: 2.2 + Math.random() * 2.4,
    _blinkLeft: 0,
    _breathTimer: 2.5 + Math.random() * 3.5,
    _talkBlend: 0
  };
  if (parts.torso) parts.torsoBaseY = parts.torso.position.y;
  setRigFaceExpression(parts, false, 'closed');
  return parts;
}

export function setRigFaceExpression(rig, blinking = false, mouthState = 'closed') {
  if (!rig) return;
  if (rig.eyesOpen) rig.eyesOpen.visible = !blinking;
  if (rig.eyesClosed) rig.eyesClosed.visible = blinking;
  if (rig.mouthClosed) rig.mouthClosed.visible = (mouthState === 'closed');
  if (rig.mouthSmall) rig.mouthSmall.visible = (mouthState === 'small');
  if (rig.mouthWide) rig.mouthWide.visible = (mouthState === 'wide');
  rig._currentBlink = blinking;
  rig._currentMouth = mouthState;
}

function stepAutoBlink(rig, dt) {
  rig._blinkTimer -= dt;
  if (rig._blinkTimer <= 0) {
    rig._blinkLeft = 0.14;
    rig._blinkTimer = 3.0 + Math.random() * 2.2;
  }
  if (rig._blinkLeft > 0) {
    rig._blinkLeft = Math.max(0, rig._blinkLeft - dt);
    return true;
  }
  return false;
}

export function animatePlayerRig(rig, speedNorm, elapsed, dt, yawTarget, fx, worldPos, opts = {}) {
  const { wind = null, listeningToNpc = null } = opts;

  // If actively listening to a speaking NPC while standing still, turn smoothly toward that NPC!
  let desiredYaw = yawTarget;
  if (speedNorm <= 0.05 && listeningToNpc && worldPos) {
    desiredYaw = Math.atan2(listeningToNpc.x - worldPos.x, listeningToNpc.z - worldPos.z);
  }
  rig.root.rotation.y += shortestAngleDelta(rig.root.rotation.y, desiredYaw) * Math.min(1, 13 * dt);

  if (!rig._walkPhase) rig._walkPhase = 0;
  if (!rig._stepTimer) rig._stepTimer = 0;

  // Natural blinking on Player!
  const blinking = stepAutoBlink(rig, dt);
  setRigFaceExpression(rig, blinking, 'closed');

  // Wind-synced scarf sway!
  if (rig.scarf && wind) {
    rig.scarf.rotation.z = Math.sin(elapsed * 3.1) * 0.03 * wind.gust + wind.x * 0.025;
  }

  if (speedNorm > 0.05) {
    rig._walkPhase += dt * (7.2 + speedNorm * 4.2);
    const s = Math.sin(rig._walkPhase);
    const amp = 0.62 * Math.min(1, speedNorm);
    if (rig.legL) rig.legL.rotation.x = s * amp;
    if (rig.legR) rig.legR.rotation.x = -s * amp;
    if (rig.armL) rig.armL.rotation.x = -s * amp * 0.78;
    if (rig.armR) rig.armR.rotation.x = s * amp * 0.78;
    if (rig.torso) {
      rig.torso.position.y = (rig.torsoBaseY || 0.65) + Math.abs(Math.cos(rig._walkPhase)) * 0.055 * speedNorm;
      rig.torso.rotation.x = 0.07 * speedNorm;
    }
    if (rig.head) {
      rig.head.rotation.y = Math.sin(rig._walkPhase * 0.5) * 0.05;
      rig.head.rotation.x += (0 - rig.head.rotation.x) * Math.min(1, 8 * dt);
    }

    // Snow footstep puffs!
    rig._stepTimer -= dt;
    if (rig._stepTimer <= 0 && fx && worldPos) {
      rig._stepTimer = 0.24;
      fx.spawnFootstepSnow(worldPos.x, worldPos.z);
    }
  } else {
    // Calm idle breathing — or attentive listening nod when talking to an NPC!
    const lerpK = Math.min(1, 10 * dt);
    if (rig.legL) rig.legL.rotation.x += (0 - rig.legL.rotation.x) * lerpK;
    if (rig.legR) rig.legR.rotation.x += (0 - rig.legR.rotation.x) * lerpK;
    if (rig.armL) rig.armL.rotation.x += (Math.sin(elapsed * 1.9) * 0.05 - rig.armL.rotation.x) * lerpK;
    if (rig.armR) rig.armR.rotation.x += (-Math.sin(elapsed * 1.9) * 0.05 - rig.armR.rotation.x) * lerpK;
    if (rig.torso) {
      rig.torso.position.y = (rig.torsoBaseY || 0.65) + Math.sin(elapsed * 2.2) * 0.018;
      rig.torso.rotation.x += ((listeningToNpc ? 0.04 : 0) - rig.torso.rotation.x) * lerpK;
    }
    if (rig.head) {
      const listenNod = listeningToNpc ? Math.max(0, Math.sin(elapsed * 2.4)) * 0.09 : 0;
      rig.head.rotation.x += (listenNod - rig.head.rotation.x) * lerpK;
      rig.head.rotation.y += ((listeningToNpc ? 0 : Math.sin(elapsed * 0.9) * 0.06) - rig.head.rotation.y) * lerpK;
    }
  }

  // Heart beat pulse on Determination Soul Held_Item!
  if (rig.held) {
    const pulse = 1.0 + Math.sin(elapsed * 4.8) * 0.08;
    rig.held.scale.setScalar(pulse);
  }
}

export function animateNpcRig(npc, playerPos, elapsed, dt, opts = {}) {
  const { wind = null, fx = null, talkInfo = null, indoor = false } = opts;
  const { rig, baseYaw, style, x, z, celebrate } = npc;
  const dx = playerPos.x - x;
  const dz = playerPos.z - z;
  const dist = Math.hypot(dx, dz);
  const isSpeaking = Boolean(talkInfo && talkInfo.activeNpcId === npc.id);
  const isTypingNow = Boolean(isSpeaking && talkInfo.isTyping);
  const near = dist < 4.8 || isSpeaking;

  // Smooth talkBlend (0 = Idle, 1 = Talking) so transitions back to Idle NEVER snap!
  rig._talkBlend += ((isSpeaking ? 1 : 0) - rig._talkBlend) * Math.min(1, 6.5 * dt);
  const tb = rig._talkBlend;

  // Turn body & head warmly toward player when approaching or talking
  const lookYaw = near ? Math.atan2(dx, dz) : baseYaw;
  rig.root.rotation.y += shortestAngleDelta(rig.root.rotation.y, lookYaw) * Math.min(1, (isSpeaking ? 8.5 : 4.5) * dt);

  // 1. Facial Expressions: Natural Blinking + Typewriter-Synced Lip-Sync!
  const blinking = stepAutoBlink(rig, dt);
  const mouthState = isTypingNow ? (talkInfo.mouthState || 'small') : 'closed';
  setRigFaceExpression(rig, blinking, mouthState);

  // 2. Cold Winter Breath Puff (OUTDOOR NPCs ONLY — never inside cozy heated houses!)
  if (!indoor && fx) {
    rig._breathTimer -= dt * (isTypingNow ? 2.4 : 1.0);
    if (rig._breathTimer <= 0) {
      rig._breathTimer = isTypingNow ? (1.5 + Math.random() * 1.1) : (4.8 + Math.random() * 3.8);
      const mouthY = style === 'snowman' ? 1.24 : 1.44;
      fx.spawnBreathPuff(x, mouthY, z, rig.root.rotation.y);
    }
  }

  // 3. Wind-Synced Scarf Sway
  if (rig.scarf && wind) {
    rig.scarf.rotation.z = Math.sin(elapsed * 2.8 + x) * 0.03 * wind.gust + wind.x * 0.025;
  }

  // 4. Base Breathing + Subtle Expressive Bounce When Speaking
  if (rig.torso && rig.torsoBaseY !== undefined) {
    const speakBounce = isTypingNow ? Math.abs(Math.sin(elapsed * 7.2)) * 0.026 : 0;
    rig.torso.position.y = rig.torsoBaseY + Math.sin(elapsed * 2.1 + x) * 0.016 + speakBounce * tb;
    const leanFwd = (style === 'baker' || style === 'sender') ? 0.07 * tb : 0.04 * tb;
    rig.torso.rotation.x += (leanFwd - rig.torso.rotation.x) * Math.min(1, 7 * dt);
  }

  // 5. Per-NPC Distinct Idle + Per-NPC Expressive Talking Body Language!
  const k = Math.min(1, 8.5 * dt);
  const talkWave = isTypingNow ? Math.sin(elapsed * 6.4) : Math.sin(elapsed * 2.2) * 0.35;
  const talkWave2 = isTypingNow ? Math.cos(elapsed * 5.2) : Math.cos(elapsed * 2.0) * 0.35;

  let headRx = 0, headRz = 0;
  let armLRx = 0, armLRz = 0;
  let armRRx = 0, armRRz = 0;

  if (style === 'baker') {
    // Idle: cradling warm cinnamon tea tray | Talking: warm open-left welcoming sweep + gentle nods!
    headRx = Math.sin(elapsed * 1.8) * 0.05 + tb * (0.08 + talkWave * 0.09);
    headRz = tb * talkWave2 * 0.06;
    armLRx = -0.52 + Math.sin(elapsed * 2.0) * 0.04 + tb * (-0.42 + talkWave * 0.24);
    armLRz = tb * (0.36 + talkWave2 * 0.14);
    armRRx = -0.52 + Math.sin(elapsed * 2.0) * 0.04 + tb * (-0.16 + talkWave2 * 0.12);
  } else if (style === 'artist') {
    // Idle: rhythmic sketching | Talking: enthusiastic brush sweeping & pointing to yard lamps!
    if (celebrate && !isSpeaking) {
      armRRx = -2.1 + Math.sin(elapsed * 7.0) * 0.25;
      armRRz = -0.35 + Math.sin(elapsed * 7.0) * 0.2;
      headRz = Math.sin(elapsed * 3.5) * 0.08;
    } else {
      headRx = tb * (talkWave * 0.11);
      headRz = Math.sin(elapsed * 1.4) * 0.06 + tb * (talkWave2 * 0.11);
      armRRx = (-0.65 + Math.sin(elapsed * 3.8) * 0.22) * (1 - tb) + tb * (-1.35 + talkWave * 0.42);
      armRRz = tb * (-0.28 + talkWave2 * 0.22);
      armLRx = (-0.45 + Math.cos(elapsed * 1.8) * 0.05) * (1 - tb) + tb * (-0.75 + talkWave2 * 0.18);
      armLRz = tb * 0.18;
    }
  } else if (style === 'clockmaker') {
    // Idle: calmly checks pocket watch | Talking: raises brass watch purposefully + measured left hand gesture!
    const lift = Math.max(0, Math.sin(elapsed * 0.95));
    headRx = (lift * 0.14) * (1 - tb) + tb * (0.04 + talkWave * 0.07);
    headRz = tb * (talkWave2 * 0.05);
    armRRx = (-0.25 - lift * 0.58) * (1 - tb) + tb * (-0.98 + talkWave2 * 0.12);
    armLRx = tb * (-0.68 + talkWave * 0.24);
    armLRz = tb * (0.22 + talkWave * 0.12);
  } else if (style === 'librarian') {
    // Idle: gentle lantern sway | Talking: raises warm lantern + thoughtful left-hand book tap & wise nods!
    headRx = Math.sin(elapsed * 1.2) * 0.05 + tb * (0.09 + talkWave * 0.08);
    headRz = tb * (talkWave2 * 0.05);
    armRRx = (-0.35 + Math.sin(elapsed * 1.6) * 0.10) * (1 - tb) + tb * (-0.88 + talkWave2 * 0.14);
    armLRx = -0.42 + tb * (-0.28 + talkWave * 0.18);
    armLRz = tb * 0.12;
  } else if (style === 'snowman') {
    // Idle: playful wobble & wave | Talking: cheerful double-twig waving + jolly head tilt!
    if (rig.torso) rig.torso.rotation.z = Math.sin(elapsed * (isSpeaking ? 4.8 : 2.3)) * (isSpeaking ? 0.075 : 0.045);
    const waveSpeed = isSpeaking ? 8.4 : (near ? 6.8 : 2.2);
    const waveAmp = isSpeaking ? 0.52 : (near ? 0.36 : 0.10);
    armLRz = Math.sin(elapsed * waveSpeed) * waveAmp;
    armRRz = -Math.sin(elapsed * waveSpeed + 0.6) * waveAmp;
    headRz = Math.sin(elapsed * (isSpeaking ? 4.4 : 2.3) + 0.4) * (isSpeaking ? 0.12 : 0.06);
    headRx = tb * talkWave * 0.08;
  } else if (style === 'sender') {
    // Idle: sky-gazing / warm wave | Talking: left hand near heart/letter + warm gentle right wave & sincere nods!
    if (isSpeaking) {
      headRx = 0.04 + talkWave * 0.08;
      headRz = talkWave2 * 0.07;
      armLRx = -0.78 + talkWave2 * 0.08; // gently cradling wax-sealed letter near chest
      armLRz = -0.18;
      armRRx = -1.15 + talkWave * 0.34;
      armRRz = -0.25 + talkWave2 * 0.16;
    } else if (celebrate || near) {
      armRRx = -1.95 + Math.sin(elapsed * 4.2) * 0.18;
      armRRz = -0.22 + Math.sin(elapsed * 4.2) * 0.14;
      armLRx = -0.42;
      headRx = Math.sin(elapsed * 1.8) * 0.05;
    } else {
      armRRx = -0.28;
      armLRx = -0.32;
      headRx = -0.16 + Math.sin(elapsed * 1.1) * 0.05;
    }
  }

  if (rig.head) {
    rig.head.rotation.x += (headRx - rig.head.rotation.x) * k;
    rig.head.rotation.z += (headRz - rig.head.rotation.z) * k;
  }
  if (rig.armL) {
    rig.armL.rotation.x += (armLRx - rig.armL.rotation.x) * k;
    rig.armL.rotation.z += (armLRz - rig.armL.rotation.z) * k;
  }
  if (rig.armR) {
    rig.armR.rotation.x += (armRRx - rig.armR.rotation.x) * k;
    rig.armR.rotation.z += (armRRz - rig.armR.rotation.z) * k;
  }
}

// ==================== 7. SLIDING CIRCLE-AABB COLLISION ====================
export function resolveCircleAABB(px, pz, r, box) {
  const nearX = Math.max(box.minX, Math.min(px, box.maxX));
  const nearZ = Math.max(box.minZ, Math.min(pz, box.maxZ));
  const dx = px - nearX;
  const dz = pz - nearZ;
  const dSq = dx * dx + dz * dz;
  if (dSq < r * r) {
    if (dSq < 1e-8) {
      const dl = Math.abs(px - box.minX);
      const dr = Math.abs(box.maxX - px);
      const dt = Math.abs(pz - box.minZ);
      const db = Math.abs(box.maxZ - pz);
      const m = Math.min(dl, dr, dt, db);
      if (m === dl) return { x: box.minX - r, z: pz };
      if (m === dr) return { x: box.maxX + r, z: pz };
      if (m === dt) return { x: px, z: box.minZ - r };
      return { x: px, z: box.maxZ + r };
    }
    const d = Math.sqrt(dSq);
    return { x: px + (dx / d) * (r - d), z: pz + (dz / d) * (r - d) };
  }
  return { x: px, z: pz };
}

export function resolveAllCollisions(px, pz, r, colliders, bounds) {
  let nx = px;
  let nz = pz;
  for (let pass = 0; pass < 3; pass++) {
    for (const c of colliders) {
      const res = resolveCircleAABB(nx, nz, r, c);
      nx = res.x;
      nz = res.z;
    }
  }
  if (bounds) {
    nx = Math.max(bounds.minX, Math.min(bounds.maxX, nx));
    nz = Math.max(bounds.minZ, Math.min(bounds.maxZ, nz));
  }
  return { x: nx, z: nz };
}

// ==================== 8. 3/4 HORIZON CAMERA RIG WITH OCCLUSION FADE & DIALOGUE FOCUS ====================
export class CameraRig3D {
  constructor(camera, opts = {}) {
    this.camera = camera;
    // Balanced 3/4 horizon framing showing BOTH rich diorama ground AND Full Moon + Night Sky at top!
    this.offset = new THREE.Vector3(opts.ox || 0, opts.oy || 7.4, opts.oz || 16.8);
    this.lookOffset = new THREE.Vector3(0, opts.lookY || 2.55, opts.lookZ !== undefined ? opts.lookZ : -2.2);
    this.currentTarget = new THREE.Vector3();
    this.currentLook = new THREE.Vector3();
    this.zoomFactor = 1.0;
    this.dialogueBlend = 0.0;
    this.focusNpc = null;
    this.bounds = opts.bounds || null;

    // Occlusion Fade Raycaster
    this.raycaster = new THREE.Raycaster();
    this.occluders = [];
    this.fadedMaterials = new Map();
    this._rayDir = new THREE.Vector3();
    this._playerCenter = new THREE.Vector3();
  }

  snapTo(x, z) {
    this.currentTarget.set(x, 0, z);
    this.currentLook.set(x + this.lookOffset.x, this.lookOffset.y, z + this.lookOffset.z);
    this.camera.position.set(x + this.offset.x, this.offset.y, z + this.offset.z);
    this.camera.lookAt(this.currentLook);
  }

  setDialogueFocus(npcPos = null) {
    this.focusNpc = npcPos ? { x: npcPos.x, z: npcPos.z } : null;
  }

  registerOccluder(obj3d) {
    obj3d.traverse((n) => {
      if (n.isMesh) this.occluders.push(n);
    });
  }

  update(targetX, targetZ, dt, targetZoom = 1.0, extraNorthZ = 0) {
    this.zoomFactor += (targetZoom - this.zoomFactor) * Math.min(1, 5.0 * dt);
    this.dialogueBlend += ((this.focusNpc ? 1 : 0) - this.dialogueBlend) * Math.min(1, 5.2 * dt);

    const tx = this.bounds ? Math.max(this.bounds.minX, Math.min(this.bounds.maxX, targetX)) : targetX;
    const tz = this.bounds ? Math.max(this.bounds.minZ, Math.min(this.bounds.maxZ, targetZ + extraNorthZ)) : targetZ + extraNorthZ;

    this.currentTarget.x += (tx - this.currentTarget.x) * Math.min(1, 6.5 * dt);
    this.currentTarget.z += (tz - this.currentTarget.z) * Math.min(1, 6.5 * dt);

    // Exploration camera goal
    const expX = this.currentTarget.x + this.offset.x * this.zoomFactor;
    const expY = this.offset.y * this.zoomFactor;
    const expZ = this.currentTarget.z + this.offset.z * this.zoomFactor;
    const expLookX = this.currentTarget.x + this.lookOffset.x;
    const expLookY = this.lookOffset.y;
    const expLookZ = this.currentTarget.z + this.lookOffset.z;

    let desiredX = expX;
    let desiredY = expY;
    let desiredZ = expZ;
    let lookX = expLookX;
    let lookY = expLookY;
    let lookZ = expLookZ;

    // Dialogue Focus Camera: smoothly moves to a cozy unobstructed portrait distance (4.4m)
    // and dips slightly lower to showcase the NPC's 3D face, blinking eyes, lip-sync mouth,
    // hand gestures AND the moonlit starry sky behind them!
    if (this.dialogueBlend > 0.005 && this.focusNpc) {
      const midX = this.focusNpc.x * 0.72 + targetX * 0.28;
      const midZ = this.focusNpc.z * 0.72 + targetZ * 0.28;
      const sideSign = this.focusNpc.x < 0 ? -0.35 : 0.35;
      const dX = midX + sideSign;
      const dY = 2.65;
      const dZ = midZ + 4.45;
      const dLookX = this.focusNpc.x * 0.82 + targetX * 0.18;
      const dLookY = 1.52;
      const dLookZ = this.focusNpc.z * 0.82 + targetZ * 0.18;

      const b = this.dialogueBlend;
      desiredX = expX + (dX - expX) * b;
      desiredY = expY + (dY - expY) * b;
      desiredZ = expZ + (dZ - expZ) * b;
      lookX = expLookX + (dLookX - expLookX) * b;
      lookY = expLookY + (dLookY - expLookY) * b;
      lookZ = expLookZ + (dLookZ - expLookZ) * b;
    }

    this.camera.position.x += (desiredX - this.camera.position.x) * Math.min(1, 6.5 * dt);
    this.camera.position.y += (desiredY - this.camera.position.y) * Math.min(1, 6.5 * dt);
    this.camera.position.z += (desiredZ - this.camera.position.z) * Math.min(1, 6.5 * dt);

    this.currentLook.x += (lookX - this.currentLook.x) * Math.min(1, 7.5 * dt);
    this.currentLook.y += (lookY - this.currentLook.y) * Math.min(1, 7.5 * dt);
    this.currentLook.z += (lookZ - this.currentLook.z) * Math.min(1, 7.5 * dt);
    this.camera.lookAt(this.currentLook);

    // Smooth Occlusion Fade check (never lets foreground tree/roof hide player!)
    this._updateOcclusion(targetX, targetZ, dt);
  }

  _updateOcclusion(px, pz, dt) {
    if (!this.occluders.length) return;
    this._playerCenter.set(px, 1.1, pz);
    this._rayDir.subVectors(this._playerCenter, this.camera.position);
    const distToPlayer = this._rayDir.length();
    if (distToPlayer < 0.5) return;
    this._rayDir.normalize();

    this.raycaster.set(this.camera.position, this._rayDir);
    this.raycaster.far = distToPlayer - 0.6;
    const hits = this.raycaster.intersectObjects(this.occluders, false);
    const hitMats = new Set();
    for (const h of hits) {
      const m = h.object.material;
      if (m && !Array.isArray(m)) hitMats.add(m);
    }

    // Fade hit materials down to 0.35 opacity; restore previously faded ones to 1.0
    hitMats.forEach((m) => {
      if (!this.fadedMaterials.has(m)) {
        this.fadedMaterials.set(m, { origTransparent: m.transparent, origOpacity: m.opacity });
        m.transparent = true;
      }
      m.opacity += (0.34 - m.opacity) * Math.min(1, 10 * dt);
    });

    for (const [m, orig] of this.fadedMaterials.entries()) {
      if (!hitMats.has(m)) {
        m.opacity += (orig.origOpacity - m.opacity) * Math.min(1, 10 * dt);
        if (Math.abs(m.opacity - orig.origOpacity) < 0.02) {
          m.opacity = orig.origOpacity;
          m.transparent = orig.origTransparent;
          this.fadedMaterials.delete(m);
        }
      }
    }
  }
}

// ==================== 9. 3D->2D SCREEN PROJECTION & PRELOADER ====================
const _projVec = new THREE.Vector3();
export function projectWorldToScreen(worldPos, camera, stageEl) {
  _projVec.copy(worldPos).project(camera);
  const visible = _projVec.z > -1 && _projVec.z < 1;
  const x = (_projVec.x * 0.5 + 0.5) * stageEl.clientWidth;
  const y = (-_projVec.y * 0.5 + 0.5) * stageEl.clientHeight;
  return { x, y, visible };
}

export function show3DPreloader(containerEl, show, progress = 0, label = 'Đang dựng khu phố tuyết 3D...') {
  let el = containerEl.querySelector('.world3d-loader');
  if (!el && show) {
    el = document.createElement('div');
    el.className = 'world3d-loader';
    el.innerHTML = `
      <div class="w3d-loader-card">
        <div class="w3d-loader-title">❄ Đang tải thế giới 3D...</div>
        <div class="w3d-loader-bar"><div class="w3d-loader-fill"></div></div>
        <div class="w3d-loader-sub"></div>
      </div>
    `;
    containerEl.appendChild(el);
  }
  if (!el) return;
  el.classList.toggle('hidden', !show);
  const fill = el.querySelector('.w3d-loader-fill');
  const sub = el.querySelector('.w3d-loader-sub');
  if (fill) fill.style.width = `${Math.round(Math.max(5, Math.min(100, progress * 100)))}%`;
  if (sub) sub.textContent = label;
}

// ==================== 10. CLEAN GPU / SCENE DISPOSAL ====================
export function disposeThreeScene(scene, renderer) {
  if (scene) {
    scene.traverse((obj) => {
      if (obj.isMesh && obj.isInstancedMesh) {
        // InstancedMesh shares geometry/material from AssetCache — only dispose instanceMatrix!
        if (obj.instanceMatrix) obj.instanceMatrix.needsUpdate = false;
      }
    });
    scene.clear();
  }
  if (renderer) {
    renderer.renderLists.dispose();
  }
}
