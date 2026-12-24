/* =========================================================================
   WORLD3D / UNDERTALE-DIALOG.JS — Undertale Dialogue Box + Live 3D NPC Portrait
   • Pure Black (#000000) + Thick Sharp White Pixel Border (5px, 0 radius)
   • Left Column: REAL 3D Blender NPC Head/Bust Portrait rendered via dedicated
     Three.js portrait camera + bright warm studio light, live-synced to
     typewriter lip-sync (Mouth_Closed / Mouth_Open_Small / Mouth_Open_Wide),
     natural eye blinks (Eyes_Open / Eyes_Closed) & emotional head nods!
   • Auto-hides portrait column for narrator / object inspections
   • Right Column: Multi-page short natural lines + Undertale Red Heart ♥
     interactive choice menu (Keyboard W/S/Arrows + Enter/Space/Z + Mouse!)
   • Guaranteed ZERO parentheses (...) in any rendered dialogue text or label!
   ========================================================================= */

import {
  THREE,
  AssetCache,
  DialogueTypewriter,
  extractRigParts,
  setRigFaceExpression
} from './engine-core.js';

export function stripParens(str) {
  if (!str) return '';
  return String(str)
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/[()]/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export class NpcPortrait3D {
  constructor(canvasEl) {
    this.canvas = canvasEl;
    this.renderer = null;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x070a14);
    this.camera = new THREE.PerspectiveCamera(28, 1, 0.1, 20);

    // Bright, crisp portrait lighting so every NPC face is clear & expressive (NEVER dark!)
    const hemi = new THREE.HemisphereLight(0xfff5e4, 0x3b334c, 1.35);
    hemi.position.set(0, 4, 0);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff2dc, 1.95);
    key.position.set(1.4, 2.2, 2.8);
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0x9ec8ff, 0.9);
    rim.position.set(-1.6, 1.5, -1.6);
    this.scene.add(rim);

    this.holder = new THREE.Group();
    this.scene.add(this.holder);

    this.currentKey = null;
    this.rig = null;
    this.headBaseY = 1.44;
    this.torsoBaseY = 0;
    this.blinkTimer = 2.6;
    this.blinkDur = 0;
  }

  _ensureRenderer() {
    if (this.renderer || !this.canvas) return;
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(132, 132, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
  }

  setNpc(npcKey, assetTemplate) {
    if (!npcKey || !assetTemplate) {
      this.clear();
      return;
    }
    if (this.currentKey === npcKey && this.rig) return;
    this._ensureRenderer();
    this.clear();

    const clone = AssetCache.clone(assetTemplate, true);
    this.holder.add(clone);
    this.rig = extractRigParts(clone);
    this.torsoBaseY = this.rig.torso ? this.rig.torso.position.y : 0;
    this.currentKey = npcKey;

    // Slight heroic Undertale 3/4 portrait turn toward camera (+Z is front of NPC!)
    clone.position.set(0, 0, 0);
    clone.rotation.y = -0.18;
    clone.updateMatrixWorld(true);

    // Auto-frame exact close-up head + upper shoulders from real Head mesh bbox!
    let focusY = 1.42;
    let headSize = 0.56;
    if (this.rig.head) {
      const box = new THREE.Box3().setFromObject(this.rig.head);
      if (!box.isEmpty()) {
        const c = new THREE.Vector3();
        const s = new THREE.Vector3();
        box.getCenter(c);
        box.getSize(s);
        focusY = c.y - s.y * 0.08;
        headSize = Math.max(0.46, Math.max(s.x, s.y));
      }
    }
    this.headBaseY = focusY;
    const dist = headSize * 2.55;
    this.camera.position.set(0.18, focusY + headSize * 0.14, dist);
    this.camera.lookAt(0, focusY - headSize * 0.04, 0);
    this.blinkTimer = 2.4;
    this.blinkDur = 0;

    setRigFaceExpression(this.rig, false, 'closed');
    this.render();
  }

  update(dt, elapsed, isTyping, mouthState) {
    if (!this.rig || !this.renderer) return;

    // Natural eye blinking
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      this.blinkDur = 0.13;
      this.blinkTimer = 2.6 + (Math.sin(elapsed * 1.7) * 0.5 + 0.5) * 2.2;
    }
    if (this.blinkDur > 0) this.blinkDur = Math.max(0, this.blinkDur - dt);
    const blinking = this.blinkDur > 0;

    // Sync lip-sync directly to active typewriter state!
    const mState = isTyping ? (mouthState || 'small') : 'closed';
    setRigFaceExpression(this.rig, blinking, mState);

    // Gentle Undertale emotional head bob & subtle nod while talking
    if (this.rig.head) {
      if (isTyping) {
        this.rig.head.rotation.x = Math.sin(elapsed * 9.5) * 0.055;
        this.rig.head.rotation.z = Math.sin(elapsed * 4.8) * 0.045;
        this.rig.head.rotation.y = Math.sin(elapsed * 3.1) * 0.06;
      } else {
        this.rig.head.rotation.x *= Math.max(0, 1 - 8 * dt);
        this.rig.head.rotation.z *= Math.max(0, 1 - 8 * dt);
        this.rig.head.rotation.y = Math.sin(elapsed * 1.4) * 0.035;
      }
    }
    if (this.rig.torso) {
      this.rig.torso.position.y = this.torsoBaseY + Math.sin(elapsed * (isTyping ? 6.0 : 2.2)) * (isTyping ? 0.012 : 0.006);
    }

    this.render();
  }

  render() {
    if (this.renderer && this.rig) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  getFaceState() {
    if (!this.rig) return null;
    const r = this.rig;
    return {
      npcKey: this.currentKey,
      hasAll5Meshes: Boolean(r.eyesOpen && r.eyesClosed && r.mouthClosed && r.mouthSmall && r.mouthWide),
      mouthClosed: r.mouthClosed ? r.mouthClosed.visible : null,
      mouthSmall: r.mouthSmall ? r.mouthSmall.visible : null,
      mouthWide: r.mouthWide ? r.mouthWide.visible : null
    };
  }

  clear() {
    while (this.holder.children.length > 0) {
      this.holder.remove(this.holder.children[0]);
    }
    this.rig = null;
    this.currentKey = null;
  }

  dispose() {
    this.clear();
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer = null;
    }
  }
}

export class UndertaleDialogController {
  constructor(dialogBarEl, callbacks = {}) {
    this.barEl = dialogBarEl;
    this.cb = callbacks; // { getNpcAsset(key), onTalkStateChange(npcId), onFinishLine(npcId), onClose() }
    this.typewriter = new DialogueTypewriter();
    this.portrait = null;

    this.isOpen = false;
    this.speaker = '';
    this.npcKey = null;
    this.npcId = null;
    this.pages = [];
    this.pageIdx = 0;
    this.choices = [];
    this.selectedChoice = 0;
    this.choicesVisible = false;
    this.onCloseCb = null;
    this._blipCounter = 0;

    this._mountDom();
  }

  _mountDom() {
    if (!this.barEl) return;
    this.barEl.classList.add('ut-hidden');
    this.barEl.innerHTML = `
      <div class="ut-dialog-shell">
        <div class="ut-portrait-col hidden">
          <div class="ut-portrait-frame">
            <canvas class="ut-portrait-canvas" width="132" height="132"></canvas>
          </div>
        </div>
        <div class="ut-text-col">
          <div class="ut-header-row">
            <span class="ut-speaker-tag"></span>
            <span class="ut-page-tag"></span>
          </div>
          <div class="ut-line-row">
            <span class="ut-asterisk">*</span>
            <div class="ut-message-text"></div>
          </div>
          <div class="ut-choices-list hidden" role="listbox"></div>
          <div class="ut-footer-hint">
            <span class="ut-hint-keys"></span>
            <span class="ut-next-arrow">▼</span>
          </div>
        </div>
      </div>
    `;

    this.portraitColEl = this.barEl.querySelector('.ut-portrait-col');
    this.portraitCanvasEl = this.barEl.querySelector('.ut-portrait-canvas');
    this.speakerEl = this.barEl.querySelector('.ut-speaker-tag');
    this.pageTagEl = this.barEl.querySelector('.ut-page-tag');
    this.messageEl = this.barEl.querySelector('.ut-message-text');
    this.choicesEl = this.barEl.querySelector('.ut-choices-list');
    this.hintKeysEl = this.barEl.querySelector('.ut-hint-keys');
    this.arrowEl = this.barEl.querySelector('.ut-next-arrow');

    this.portrait = new NpcPortrait3D(this.portraitCanvasEl);

    this.barEl.addEventListener('click', (e) => {
      if (!this.isOpen) return;
      if (e.target.closest('.ut-choice-btn')) return;
      this.advanceOrSkip();
    });
  }

  open(opts) {
    const {
      speaker = '',
      npcKey = null,
      npcId = null,
      pages = [],
      choices = [],
      onClose = null
    } = opts || {};

    this.isOpen = true;
    this.speaker = stripParens(speaker);
    this.npcKey = npcKey;
    this.npcId = npcId;
    this.pages = (Array.isArray(pages) ? pages : [pages]).map((p) => stripParens(p)).filter(Boolean);
    if (!this.pages.length) this.pages = ['...'];
    this.pageIdx = 0;
    this.choices = (choices || []).map((c) => ({ ...c, label: stripParens(c.label) }));
    this.selectedChoice = 0;
    this.choicesVisible = false;
    this.onCloseCb = onClose;

    if (this.speakerEl) this.speakerEl.textContent = this.speaker;
    if (this.barEl) this.barEl.classList.remove('ut-hidden');

    // Configure 3D Portrait column (auto-hide for narrator!)
    const asset = npcKey && this.cb.getNpcAsset ? this.cb.getNpcAsset(npcKey) : null;
    if (npcKey && asset && this.portrait) {
      this.portraitColEl.classList.remove('hidden');
      this.portrait.setNpc(npcKey, asset);
    } else {
      this.portraitColEl.classList.add('hidden');
      if (this.portrait) this.portrait.clear();
    }

    if (this.cb.onTalkStateChange) this.cb.onTalkStateChange(this.npcId);
    this._startPage();
  }

  _startPage() {
    this.choicesVisible = false;
    if (this.choicesEl) {
      this.choicesEl.classList.add('hidden');
      this.choicesEl.innerHTML = '';
    }
    if (this.arrowEl) this.arrowEl.classList.remove('ready');
    if (this.pageTagEl) {
      this.pageTagEl.textContent = this.pages.length > 1 ? `${this.pageIdx + 1} / ${this.pages.length}` : '';
    }
    if (this.hintKeysEl) {
      this.hintKeysEl.textContent = '[ Space / Enter / Nhấp chuột để bỏ qua chữ ]';
    }

    const htmlLine = this.pages[this.pageIdx] || '';
    this._blipCounter = 0;
    const talkId = this.npcId || '__narrator__';

    this.typewriter.start(this.messageEl, htmlLine, {
      npcId: talkId,
      charsPerSec: 40,
      onFinish: () => {
        if (this.cb.onFinishLine) this.cb.onFinishLine(this.npcId);
        this._onPageFinished();
      }
    });
  }

  _onPageFinished() {
    if (this.portrait && this.npcKey) {
      this.portrait.update(0.001, 0, false, 'closed');
    }
    const hasMore = this.pageIdx < this.pages.length - 1;
    if (!hasMore && this.choices.length > 0) {
      this._renderChoices();
      if (this.arrowEl) this.arrowEl.classList.remove('ready');
      if (this.hintKeysEl) {
        this.hintKeysEl.textContent = '[ W/S hoặc ↑/↓ chọn • Enter / Space xác nhận ]';
      }
    } else {
      if (this.arrowEl) this.arrowEl.classList.add('ready');
      if (this.hintKeysEl) {
        this.hintKeysEl.textContent = hasMore
          ? '[ Space / Enter / Nhấp chuột để đọc tiếp ]'
          : '[ Space / Enter / Esc để đóng ]';
      }
    }
  }

  _renderChoices() {
    if (!this.choicesEl) return;
    this.choicesVisible = true;
    this.choicesEl.innerHTML = '';
    this.choices.forEach((ch, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ut-choice-btn' + (idx === this.selectedChoice ? ' selected' : '');
      btn.innerHTML = `<span class="ut-heart">♥</span><span>${idx + 1}. ${ch.label}</span>`;
      btn.addEventListener('mouseenter', () => {
        if (this.selectedChoice !== idx) {
          this.selectedChoice = idx;
          this._syncChoiceHighlight();
        }
      });
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.selectChoice(idx);
      });
      this.choicesEl.appendChild(btn);
    });
    this.choicesEl.classList.remove('hidden');
  }

  _syncChoiceHighlight() {
    if (!this.choicesEl) return;
    const btns = this.choicesEl.querySelectorAll('.ut-choice-btn');
    btns.forEach((b, i) => b.classList.toggle('selected', i === this.selectedChoice));
  }

  moveChoice(delta) {
    if (!this.isOpen || !this.choicesVisible || !this.choices.length) return;
    this.selectedChoice = (this.selectedChoice + delta + this.choices.length) % this.choices.length;
    this._syncChoiceHighlight();
    if (typeof AudioEngine !== 'undefined') AudioEngine.click();
  }

  selectChoice(idx = this.selectedChoice) {
    if (!this.isOpen || !this.choicesVisible || !this.choices[idx]) return;
    const ch = this.choices[idx];
    if (typeof AudioEngine !== 'undefined') AudioEngine.click();
    if (ch.isLeave) {
      this.close();
      if (ch.onSelect) ch.onSelect();
      return;
    }
    if (ch.onSelect) ch.onSelect();
  }

  advanceOrSkip() {
    if (!this.isOpen) return;
    if (this.typewriter.isTyping) {
      this.typewriter.skip();
      return;
    }
    if (this.pageIdx < this.pages.length - 1) {
      if (typeof AudioEngine !== 'undefined') AudioEngine.click();
      this.pageIdx++;
      this._startPage();
      return;
    }
    if (this.choicesVisible && this.choices.length > 0) {
      this.selectChoice(this.selectedChoice);
      return;
    }
    this.close();
  }

  handleKeyDown(e) {
    if (!this.isOpen) return false;
    const code = e.code;
    if (this.choicesVisible && this.choices.length > 0) {
      if (code === 'ArrowUp' || code === 'KeyW' || code === 'ArrowLeft' || code === 'KeyA') {
        e.preventDefault();
        this.moveChoice(-1);
        return true;
      }
      if (code === 'ArrowDown' || code === 'KeyS' || code === 'ArrowRight' || code === 'KeyD') {
        e.preventDefault();
        this.moveChoice(1);
        return true;
      }
    }
    if (code === 'Space' || code === 'Enter' || code === 'KeyZ' || code === 'KeyE') {
      e.preventDefault();
      this.advanceOrSkip();
      return true;
    }
    if (code === 'Escape') {
      e.preventDefault();
      const leaveIdx = this.choices.findIndex((c) => c.isLeave);
      if (this.choicesVisible && leaveIdx >= 0) {
        this.selectChoice(leaveIdx);
      } else {
        this.close();
      }
      return true;
    }
    // Swallow WASD/Arrows while active dialogue box is open so player doesn't walk away mid-sentence!
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
      e.preventDefault();
      return true;
    }
    return false;
  }

  update(dt, elapsed) {
    const prevShown = this.typewriter.shownChars;
    this.typewriter.update(dt);
    // Undertale typewriter blip SFX synced to newly typed characters!
    if (this.isOpen && this.typewriter.isTyping && this.typewriter.shownChars > prevShown) {
      this._blipCounter += (this.typewriter.shownChars - prevShown);
      if (this._blipCounter >= 2) {
        this._blipCounter = 0;
        if (typeof AudioEngine !== 'undefined' && AudioEngine.blip) AudioEngine.blip();
      }
    }
    if (this.isOpen && this.portrait && this.npcKey) {
      this.portrait.update(dt, elapsed, this.typewriter.isTyping, this.typewriter.mouthState);
    }
  }

  getTalkInfo() {
    if (!this.isOpen || !this.npcId) {
      return { activeNpcId: null, isTyping: false, mouthState: 'closed' };
    }
    return {
      activeNpcId: this.npcId,
      isTyping: this.typewriter.isTyping,
      mouthState: this.typewriter.isTyping ? this.typewriter.mouthState : 'closed'
    };
  }

  close() {
    if (!this.isOpen) return;
    const prevNpcId = this.npcId;
    const cbClose = this.onCloseCb;
    this.isOpen = false;
    this.npcId = null;
    this.npcKey = null;
    this.choices = [];
    this.choicesVisible = false;
    this.onCloseCb = null;
    this.typewriter.clearSpeaker();
    if (this.barEl) this.barEl.classList.add('ut-hidden');
    if (this.portrait) this.portrait.clear();
    if (this.cb.onFinishLine && prevNpcId) this.cb.onFinishLine(prevNpcId);
    if (this.cb.onTalkStateChange) this.cb.onTalkStateChange(null);
    if (cbClose) cbClose();
    if (this.cb.onClose) this.cb.onClose();
  }

  getDebugState() {
    return {
      isOpen: this.isOpen,
      speaker: this.speaker,
      npcKey: this.npcKey,
      npcId: this.npcId,
      pageIdx: this.pageIdx,
      pageCount: this.pages.length,
      isTyping: this.typewriter.isTyping,
      mouthState: this.typewriter.mouthState,
      choicesVisible: this.choicesVisible,
      choices: this.choices.map((c) => c.label),
      selectedChoice: this.selectedChoice,
      portraitVisible: Boolean(this.portraitColEl && !this.portraitColEl.classList.contains('hidden')),
      portraitFace: this.portrait ? this.portrait.getFaceState() : null,
      visibleText: this.messageEl ? this.messageEl.textContent : ''
    };
  }

  dispose() {
    this.close();
    if (this.portrait) {
      this.portrait.dispose();
      this.portrait = null;
    }
  }
}
