/* =========================================================================
   FINAL-ADMIN.JS – Bức thư cuối, Lưu lời chúc Online (Firebase / Sheets) & Admin
   ========================================================================= */

// ==================== FINAL LETTER & REPLY SYSTEM ====================
function personalize(str) {
  return String(str || "").replace(/\{\{playerName\}\}/g, state.playerName || "bạn");
}

function renderFinalScreen() {
  const envStage = document.getElementById("final-envelope-stage");
  const letterCard = document.getElementById("final-letter-card");
  const replySection = document.getElementById("final-reply-section");

  document.getElementById("reply-player-name").textContent = state.playerName || "bạn";

  if (state.finalEnvelopeOpened) {
    envStage.classList.add("hidden");
    letterCard.classList.remove("hidden");
    replySection.classList.remove("hidden");
    populateFinalLetter(false);
  } else {
    envStage.classList.remove("hidden");
    letterCard.classList.add("hidden");
    replySection.classList.add("hidden");
    document.getElementById("final-env-box").classList.remove("opening");
  }
}

let letterRevealTimer = null;
function populateFinalLetter(animateText = true) {
  document.getElementById("final-letter-title").textContent = personalize(FINAL_LETTER_CONFIG.title);
  document.getElementById("final-letter-signature").textContent = personalize(FINAL_LETTER_CONFIG.signature);

  const showcase = document.getElementById("final-artifact-showcase");
  const chips = [
    { sprite: "music", text: `Giai Điệu (${state.p1.score}/5)` },
    { sprite: "letter_heart", text: "Mật mã NOEL / LEON" },
    { sprite: "gift", text: "Hộp Quà 5320 & Bản Đồ" },
    { sprite: "star", text: "Cổng Giáng Sinh (Chương IV)" },
    { sprite: "tree", text: "Khu Vườn Tĩnh Lặng (Chương V)" }
  ];
  showcase.innerHTML = chips
    .map((c) => `<span class="artifact-chip">${sketchIcon(c.sprite, 16)}<span>${c.text}</span></span>`)
    .join("");

  const bodyEl = document.getElementById("final-letter-body");
  const fullText = personalize(FINAL_LETTER_CONFIG.body);
  clearInterval(letterRevealTimer);

  const paragraphs = fullText
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (!animateText) {
    bodyEl.innerHTML = paragraphs
      .map((p) => `<p style="margin-bottom:14px;">${escapeHtml(p).replace(/\n/g, "<br>")}</p>`)
      .join("");
    return;
  }

  bodyEl.innerHTML = paragraphs
    .map((p, idx) => `<p class="letter-para" style="--p:${idx};">${escapeHtml(p).replace(/\n/g, "<br>")}</p>`)
    .join("");

  const finalChar = document.getElementById("final-char-img");
  if (finalChar && typeof CharacterAnimator !== "undefined") {
    CharacterAnimator.react(finalChar, "happy", "♥");
  }
}

function triggerEnvelopeOpen() {
  const box = document.getElementById("final-env-box");
  if (box.classList.contains("opening")) return;
  AudioEngine.openLetter();
  box.classList.add("opening");
  setTimeout(() => {
    state.finalEnvelopeOpened = true;
    saveState();
    document.getElementById("final-envelope-stage").classList.add("hidden");
    document.getElementById("final-letter-card").classList.remove("hidden");
    document.getElementById("final-reply-section").classList.remove("hidden");
    populateFinalLetter(true);
  }, 850);
}

document.getElementById("btn-open-final-envelope").addEventListener("click", triggerEnvelopeOpen);
document.getElementById("final-env-box").addEventListener("click", triggerEnvelopeOpen);

document.getElementById("btn-scroll-reply").addEventListener("click", () => {
  AudioEngine.click();
  document.getElementById("final-reply-section").scrollIntoView({ behavior: "smooth" });
  document.getElementById("reply-message-input").focus();
});

const btnBackGarden = document.getElementById("btn-back-garden");
if (btnBackGarden) {
  btnBackGarden.addEventListener("click", () => {
    AudioEngine.click();
    // Legacy save support: if player had old v6.1 save at Final without playing Phase 4 yet, send to Phase 4!
    if (state.p4 && !state.p4.completed && (!state.p5 || !state.p5.treeLit)) {
      goToPhase("phase4");
    } else {
      goToPhase("phase5");
    }
  });
}

document.getElementById("btn-view-journey").addEventListener("click", () => {
  AudioEngine.click();
  const songsList = state.p1.choices.map((opt, idx) => {
    const r = PUZZLE1_SONGS_CONFIG[idx];
    const s = r.songs.find((x) => x.option === opt);
    return `<li>Vòng ${idx + 1} (${r.topic}): chọn <strong>${opt}</strong> – ${s ? s.title : ""}</li>`;
  }).join("");
  const p4Opt = state.p4 && state.p4.visited && state.p4.visited.librarian ? " (cùng mẩu chuyện & lối tắt từ Ông Lão Đọc Sách)" : "";
  const p5Mem = state.p5 && state.p5.inspected ? Object.values(state.p5.inspected).filter(Boolean).length : 0;
  document.getElementById("journey-content").innerHTML = `
    <p><strong>Người chơi:</strong> ${escapeHtml(state.playerName)}</p>
    <p style="margin-top:8px;"><strong>Chương I – The Melody:</strong> Điểm thấu hiểu <strong>${state.p1.score}/5</strong> — <em>"${getPuzzle1Remark(state.p1.score)}"</em></p>
    <ul style="margin:6px 0 12px 22px;">${songsList}</ul>
    <p><strong>Chương II – The Clues:</strong> Đã khám phá căn phòng, thu thập 4 manh mối (Vật trang trí N, Bông tuyết O, Chuông E, Cây thông L) và giải mã thành công <strong>NOEL</strong>.</p>
    <p style="margin-top:6px;"><strong>Chương III – The Gift:</strong> Đã mở ngăn kéo phản chiếu (<strong>LEON</strong>), tua ngược Hộp Nhạc, giải mã ổ khóa <strong>5320</strong> và nhận <strong>Tấm Bản Đồ Khu Phố Tuyết &amp; Linh Hồn Quyết Tâm</strong>.</p>
    <p style="margin-top:6px;"><strong>Chương IV – The Journey:</strong> Điều khiển Linh Hồn Đỏ qua khu phố tuyết, hỏi đường ở Tiệm Bánh Quế, quan sát Nhà Thợ Đồng Hồ, thắp sáng 3 đèn lồng ở Xưởng Vẽ Nhỏ${p4Opt} và mở <strong>Cổng Giáng Sinh</strong>.</p>
    <p style="margin-top:6px;"><strong>Chương V – Beyond The Gate:</strong> Bước vào <strong>Khu Vườn Giáng Sinh Tĩnh Lặng</strong>, chạm <strong>${p5Mem}/6</strong> ký ức, thắp sáng Cây Thông Trung Tâm và mở <strong>Bức Thư Giáng Sinh</strong> cuối cùng.</p>
  `;
  openModal("modal-journey");
});

document.getElementById("btn-replay-game").addEventListener("click", () => {
  showConfirm(
    "Chơi lại từ đầu?",
    "Hành trình hiện tại sẽ được đặt lại để bạn trải nghiệm lại từ đầu. Các lời chúc đã gửi cho Admin vẫn sẽ được giữ nguyên.",
    () => {
      clearSaveState();
      state = createInitialState();
      goToPhase("landing");
    }
  );
});

// ==================== SERVERLESS REPLIES STORAGE (LOCAL + FIREBASE / APPS SCRIPT) ====================
function getLocalReplies() {
  try { return JSON.parse(localStorage.getItem(REPLIES_KEY) || "[]"); }
  catch (e) { return []; }
}

function setLocalReplies(list) {
  try { localStorage.setItem(REPLIES_KEY, JSON.stringify(list)); } catch (e) {}
}

function getActiveCloudProvider() {
  if (!ADMIN_CLOUD_CONFIG) return { mode: "local", url: "" };
  const mode = (ADMIN_CLOUD_CONFIG.mode || "local").trim();
  if (mode === "firebase") {
    const url = (ADMIN_CLOUD_CONFIG.firebaseDbUrl || "").trim().replace(/\/$/, "");
    return { mode: url ? "firebase" : "local_missing_url", configuredMode: "firebase", url };
  }
  if (mode === "apps_script") {
    const url = (ADMIN_CLOUD_CONFIG.appsScriptUrl || "").trim();
    return { mode: url ? "apps_script" : "local_missing_url", configuredMode: "apps_script", url };
  }
  return { mode: "local", url: "" };
}

/**
 * Lưu lời chúc: luôn giữ bản sao an toàn trong LocalStorage,
 * đồng thời đẩy lên Firebase Realtime Database hoặc Google Apps Script nếu đã cấu hình.
 * Trả về { ok, syncedCloud, error }.
 */
async function saveReply(replyObj) {
  // Luôn lưu bản sao vào LocalStorage để không bao giờ mất dữ liệu người chơi
  const local = getLocalReplies();
  const exists = local.some((r) => r.id === replyObj.id);
  if (!exists) {
    local.unshift(replyObj);
    setLocalReplies(local);
  }

  const cloud = getActiveCloudProvider();
  if (cloud.mode === "local" || cloud.mode === "local_missing_url") {
    return { ok: true, syncedCloud: false, error: null };
  }

  try {
    if (cloud.mode === "firebase") {
      const res = await fetch(`${cloud.url}/replies.json`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(replyObj)
      });
      if (!res.ok) {
        throw new Error(`Firebase trả về mã lỗi HTTP ${res.status} (kiểm tra lại Rules quyền ghi)`);
      }
      return { ok: true, syncedCloud: true, error: null };
    }

    if (cloud.mode === "apps_script") {
      // Dùng text/plain;charset=utf-8 để tránh CORS Preflight OPTIONS khi gọi từ GitHub Pages
      const res = await fetch(cloud.url, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "add", reply: replyObj })
      });
      if (!res.ok) {
        throw new Error(`Google Apps Script trả về mã lỗi HTTP ${res.status}`);
      }
      const data = await res.json().catch(() => ({ ok: true }));
      if (data && data.ok === false) {
        throw new Error(data.error || "Apps Script từ chối ghi dữ liệu");
      }
      return { ok: true, syncedCloud: true, error: null };
    }
  } catch (e) {
    console.warn("Đồng bộ Cloud thất bại (đã giữ bản sao LocalStorage):", e);
    return { ok: false, syncedCloud: false, error: e.message || "Lỗi kết nối mạng" };
  }

  return { ok: true, syncedCloud: false, error: null };
}

/**
 * Tải toàn bộ lời chúc cho Admin Panel.
 * Trả về { list, statusText, statusTone } để hiển thị trạng thái kết nối thực tế.
 */
async function fetchAllReplies() {
  const local = getLocalReplies();
  const cloud = getActiveCloudProvider();

  if (cloud.mode === "local") {
    return {
      list: local,
      statusText: "🟡 Đang chạy LocalStorage — chỉ thấy thư trên trình duyệt này",
      statusTone: "warn"
    };
  }

  if (cloud.mode === "local_missing_url") {
    return {
      list: local,
      statusText: `🟡 Đã chọn chế độ ${cloud.configuredMode} nhưng chưa dán URL trong js/config.js (đang xem LocalStorage)`,
      statusTone: "warn"
    };
  }

  try {
    if (cloud.mode === "firebase") {
      const res = await fetch(`${cloud.url}/replies.json`, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const list = data && typeof data === "object"
        ? Object.entries(data)
            .filter(([, val]) => val && typeof val === "object")
            .map(([fbKey, val]) => ({ ...val, _fbKey: fbKey }))
            .reverse()
        : [];
      return {
        list,
        statusText: `🟢 Đã kết nối Firebase Online (${list.length} lời chúc)`,
        statusTone: "ok"
      };
    }

    if (cloud.mode === "apps_script") {
      const sep = cloud.url.includes("?") ? "&" : "?";
      const res = await fetch(`${cloud.url}${sep}action=list&_t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const list = Array.isArray(data) ? data : (Array.isArray(data && data.replies) ? data.replies : []);
      return {
        list,
        statusText: `🟢 Đã kết nối Google Sheets Online (${list.length} lời chúc)`,
        statusTone: "ok"
      };
    }
  } catch (e) {
    console.warn("Không thể tải lời chúc từ Cloud, tạm hiển thị LocalStorage:", e);
    return {
      list: local,
      statusText: `🔴 Lỗi kết nối Cloud (${e.message || "Mạng lỗi"}) — tạm hiển thị LocalStorage`,
      statusTone: "error"
    };
  }

  return {
    list: local,
    statusText: "🟡 Đang chạy LocalStorage — chỉ thấy thư trên trình duyệt này",
    statusTone: "warn"
  };
}

async function deleteReplyById(id, fbKey) {
  const local = getLocalReplies().filter((r) => r.id !== id);
  setLocalReplies(local);

  const cloud = getActiveCloudProvider();
  try {
    if (cloud.mode === "firebase" && fbKey) {
      const res = await fetch(`${cloud.url}/replies/${encodeURIComponent(fbKey)}.json`, {
        method: "DELETE"
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return { ok: true };
    }
    if (cloud.mode === "apps_script") {
      const res = await fetch(cloud.url, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "delete", id })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return { ok: true };
    }
  } catch (e) {
    console.warn("Xóa trên Cloud lỗi:", e);
    return { ok: false, error: e.message };
  }
  return { ok: true };
}

// ==================== REPLY FORM SUBMIT ====================
let isSendingReply = false;
document.getElementById("btn-send-reply").addEventListener("click", async () => {
  if (isSendingReply) return;
  const textarea = document.getElementById("reply-message-input");
  const err = document.getElementById("reply-error");
  const sendBtn = document.getElementById("btn-send-reply");
  const msg = textarea.value.trim();

  if (!msg) {
    err.textContent = "Hãy viết vài lời chúc trước khi gửi nhé!";
    AudioEngine.wrong();
    return;
  }

  err.textContent = "";
  isSendingReply = true;
  const prevBtnHtml = sendBtn.innerHTML;
  sendBtn.disabled = true;
  sendBtn.innerHTML = `<span>⏳ Đang gửi lời chúc...</span>`;

  const now = new Date();
  const replyObj = {
    id: "rep_" + Date.now(),
    playerName: state.playerName || "Ẩn danh",
    timestamp: now.toLocaleString("vi-VN"),
    message: msg
  };

  const result = await saveReply(replyObj);
  isSendingReply = false;
  sendBtn.disabled = false;
  sendBtn.innerHTML = prevBtnHtml;

  if (!result.ok) {
    AudioEngine.wrong();
    err.textContent = `Không thể gửi lên máy chủ (${result.error}). Lời chúc đã được lưu tạm trên trình duyệt này — bạn có thể kiểm tra mạng và bấm gửi lại!`;
    showToast("Lỗi kết nối Cloud (đã lưu dự phòng trên máy).", true);
    return;
  }

  AudioEngine.puzzleComplete();
  textarea.value = "";
  document.getElementById("reply-form-wrap").classList.add("hidden");
  document.getElementById("reply-sent-banner").classList.remove("hidden");
  showToast(result.syncedCloud
    ? "Đã gửi lời chúc Giáng sinh lên Cloud thành công!"
    : "Đã lưu lời chúc Giáng sinh thành công!");
});

document.getElementById("btn-send-another").addEventListener("click", () => {
  document.getElementById("reply-sent-banner").classList.add("hidden");
  document.getElementById("reply-form-wrap").classList.remove("hidden");
});

// ==================== ADMIN PANEL ====================
let adminAuthenticated = false;
let cachedAdminReplies = [];

document.getElementById("btn-admin-corner").addEventListener("click", () => {
  AudioEngine.click();
  if (adminAuthenticated) {
    openAdminPanel();
  } else {
    document.getElementById("admin-user-input").value = "";
    document.getElementById("admin-pass-input").value = "";
    document.getElementById("admin-login-error").textContent = "";
    openModal("modal-admin-login");
    setTimeout(() => document.getElementById("admin-user-input").focus(), 60);
  }
});

function attemptAdminLogin() {
  const u = document.getElementById("admin-user-input").value.trim();
  const p = document.getElementById("admin-pass-input").value;
  const err = document.getElementById("admin-login-error");
  if (u === ADMIN_USER && p === ADMIN_PASS) {
    AudioEngine.correct();
    adminAuthenticated = true;
    closeModal("modal-admin-login");
    openAdminPanel();
  } else {
    AudioEngine.wrong();
    err.textContent = "Tài khoản hoặc mật khẩu không chính xác. Vui lòng thử lại.";
  }
}

document.getElementById("btn-admin-login-submit").addEventListener("click", attemptAdminLogin);
document.getElementById("admin-pass-input").addEventListener("keydown", (e) => {
  if (e.key === "Enter") attemptAdminLogin();
});

async function openAdminPanel() {
  openModal("modal-admin-panel");
  await refreshAdminList();
}

async function refreshAdminList() {
  const listEl = document.getElementById("admin-replies-list");
  const statusEl = document.getElementById("admin-storage-status");
  statusEl.style.color = "var(--ink-muted)";
  statusEl.textContent = "⏳ Đang kiểm tra kết nối và tải lời chúc...";
  listEl.innerHTML = `<div style="text-align:center; padding:18px; color:var(--ink-muted);">Đang tải danh sách lời chúc...</div>`;

  const res = await fetchAllReplies();
  cachedAdminReplies = res.list || [];

  statusEl.textContent = res.statusText;
  statusEl.style.color = res.statusTone === "ok"
    ? "var(--pine)"
    : (res.statusTone === "error" ? "var(--crimson)" : "#8c5a10");

  if (!cachedAdminReplies.length) {
    listEl.innerHTML = `<div style="text-align:center; padding:24px; color:var(--ink-muted); background:var(--cream-light); border:2px dashed var(--border-dark);">Chưa có lời chúc hồi đáp nào được gửi.</div>`;
    return;
  }

  listEl.innerHTML = "";
  cachedAdminReplies.forEach((rep) => {
    const card = document.createElement("div");
    card.className = "admin-reply-item";
    card.innerHTML = `
      <div class="admin-reply-meta">
        <div style="display:inline-flex; align-items:center; gap:6px;">${sketchIcon("envelope", 16)}<strong>${escapeHtml(rep.playerName)}</strong> • <span>${escapeHtml(rep.timestamp)}</span></div>
        <button class="btn btn-sm btn-outline" style="padding:4px 10px; font-size:13px;">${sketchIcon("trash", 14)}<span>Xóa</span></button>
      </div>
      <div class="admin-reply-msg">${escapeHtml(rep.message)}</div>
    `;
    card.querySelector("button").onclick = () => {
      showConfirm("Xóa lời chúc này?", `Xóa lời chúc từ "${rep.playerName}"?`, async () => {
        const del = await deleteReplyById(rep.id, rep._fbKey);
        await refreshAdminList();
        showToast(del.ok ? "Đã xóa lời chúc." : "Đã xóa cục bộ (xóa Cloud gặp lỗi).", !del.ok);
      });
    };
    listEl.appendChild(card);
  });
}

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

document.getElementById("btn-admin-refresh").addEventListener("click", () => {
  AudioEngine.click();
  refreshAdminList();
});
document.getElementById("btn-admin-export-txt").addEventListener("click", () => {
  if (!cachedAdminReplies.length) return showToast("Không có dữ liệu để xuất.", true);
  const txt = cachedAdminReplies
    .map((r, i) => `#${i + 1} | ${r.playerName} | ${r.timestamp}\n${r.message}\n${"-".repeat(45)}`)
    .join("\n\n");
  downloadFile("christmas-letter-replies.txt", txt, "text/plain;charset=utf-8");
});
document.getElementById("btn-admin-export-json").addEventListener("click", () => {
  if (!cachedAdminReplies.length) return showToast("Không có dữ liệu để xuất.", true);
  downloadFile("christmas-letter-replies.json", JSON.stringify(cachedAdminReplies, null, 2), "application/json;charset=utf-8");
});

function logoutAdmin() {
  adminAuthenticated = false;
  closeModal("modal-admin-panel");
  showToast("Đã đăng xuất Admin.");
}
document.getElementById("btn-admin-logout").addEventListener("click", logoutAdmin);
document.getElementById("btn-admin-logout-x").addEventListener("click", () => closeModal("modal-admin-panel"));
