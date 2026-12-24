/* =========================================================================
   PUZZLE1.JS – Logic Puzzle 1, Trình phát YouTube trực quan & Thumbnail sạch
   ========================================================================= */

let currentPlayingIdx = -1;
let p1LocalAudioEl = null;

function buildYouTubeEmbedUrl(videoId) {
  const host = (typeof BGM_CONFIG !== "undefined" && BGM_CONFIG.useNoCookieEmbed === false)
    ? "https://www.youtube.com"
    : "https://www.youtube-nocookie.com";
  const params = new URLSearchParams({
    autoplay: "1",
    rel: "0",
    modestbranding: "1",
    playsinline: "1"
  });
  return `${host}/embed/${videoId}?${params.toString()}`;
}

function stopYouTubePlayback(clearFallback = true) {
  // Stop local audio if playing
  if (p1LocalAudioEl) {
    try {
      p1LocalAudioEl.pause();
      p1LocalAudioEl.currentTime = 0;
    } catch (e) {}
    p1LocalAudioEl = null;
  }

  // Destroy embedded YouTube iframe cleanly to stop audio immediately
  const videoBox = document.getElementById("p1-video-box");
  const videoStage = document.getElementById("p1-video-stage");
  const videoFooter = document.getElementById("p1-video-footer");
  if (videoStage) {
    videoStage.innerHTML = "";
    videoStage.classList.remove("audio-mode");
  }
  if (videoFooter) videoFooter.innerHTML = "";
  if (videoBox) videoBox.classList.add("hidden");

  currentPlayingIdx = -1;
  document.getElementById("yt-eq").classList.remove("playing");
  document.getElementById("btn-yt-stop").classList.add("hidden");
  document.getElementById("yt-status-text").innerHTML =
    `Nhấn vào <strong>ảnh bìa</strong> hoặc nút <strong>Nghe thử</strong> để mở trình phát YouTube ngay trên web.`;
  if (clearFallback) document.getElementById("yt-fallback-box").classList.add("hidden");

  document.querySelectorAll(".song-card").forEach((c) => c.classList.remove("playing"));
  if (typeof InteractionFX !== "undefined") InteractionFX.stopMusicNotes();
  document.querySelectorAll(".btn-play-song").forEach((b) => {
    b.classList.remove("is-playing");
    b.innerHTML = `${sketchIcon("play", 14)}<span>Nghe thử</span>`;
  });
}

function playSongAt(idx) {
  const roundObj = PUZZLE1_SONGS_CONFIG[state.p1.round];
  if (!roundObj) return;
  const song = roundObj.songs[idx];
  if (!song) return;

  // Toggle close/stop if clicking the currently playing song
  if (currentPlayingIdx === idx) {
    AudioEngine.click();
    stopYouTubePlayback();
    return;
  }

  stopYouTubePlayback();
  currentPlayingIdx = idx;
  AudioEngine.click();
  // Ensure background "Home" BGM stays paused during Puzzle 1 playback
  AudioEngine.setYouTubeActive(true);

  const videoBox = document.getElementById("p1-video-box");
  const videoTitle = document.getElementById("p1-video-title");
  const videoStage = document.getElementById("p1-video-stage");
  const videoFooter = document.getElementById("p1-video-footer");

  const directUrl = song.youtubeUrl && song.youtubeUrl.trim()
    ? song.youtubeUrl.trim()
    : `https://www.youtube.com/results?search_query=${encodeURIComponent(song.title + " " + song.artist)}`;
  const videoId = extractYouTubeId(song.youtubeUrl);

  videoTitle.innerHTML = `${sketchIcon("music", 18)}<span>${song.option}. ${escapeHtml(song.title)} – ${escapeHtml(song.artist)}</span>`;

  // Priority 1: Local MP3 audioUrl if provided by creator (never blocked by copyright)
  if (song.audioUrl && song.audioUrl.trim()) {
    videoStage.classList.add("audio-mode");
    videoStage.innerHTML = `<audio id="p1-local-audio" controls autoplay src="${escapeHtml(song.audioUrl.trim())}"></audio>`;
    p1LocalAudioEl = document.getElementById("p1-local-audio");
    videoFooter.innerHTML = `
      <span>Đang phát trực tiếp từ file âm thanh nội bộ.</span>
      <a href="${directUrl}" target="_blank" rel="noopener noreferrer">Xem MV trên YouTube ↗</a>
    `;
  } else if (videoId) {
    // Priority 2: Standard visible YouTube Embed iframe directly inside the game
    videoStage.classList.remove("audio-mode");
    const iframe = document.createElement("iframe");
    iframe.src = buildYouTubeEmbedUrl(videoId);
    iframe.title = `${song.title} – ${song.artist}`;
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.setAttribute("allow", "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share");
    iframe.setAttribute("allowfullscreen", "");
    videoStage.innerHTML = "";
    videoStage.appendChild(iframe);

    const isFileProtocol = window.location.protocol === "file:";
    const noteText = isFileProtocol
      ? "Nếu mở trực tiếp file:// bị YouTube giới hạn nhúng, hãy chạy qua Live Server / localhost hoặc mở link bên cạnh:"
      : "Bạn có thể bấm phát/tua trực tiếp trên khung YouTube. Nếu MV bị bản quyền chặn nhúng:";
    videoFooter.innerHTML = `
      <span>${noteText}</span>
      <a href="${directUrl}" target="_blank" rel="noopener noreferrer">Mở "${escapeHtml(song.title)}" trên YouTube ↗</a>
    `;
  } else {
    videoStage.classList.add("audio-mode");
    videoStage.innerHTML = `<div style="color:var(--cream-main); text-align:center; font-size:13.5px;">Chưa có đường dẫn YouTube hợp lệ cho bài hát này.</div>`;
    videoFooter.innerHTML = `
      <span>Mở tìm kiếm trực tiếp trên YouTube:</span>
      <a href="${directUrl}" target="_blank" rel="noopener noreferrer">Tìm "${escapeHtml(song.title)}" ↗</a>
    `;
  }

  videoBox.classList.remove("hidden");
  document.getElementById("yt-eq").classList.add("playing");
  document.getElementById("btn-yt-stop").classList.remove("hidden");
  document.getElementById("yt-status-text").innerHTML =
    `Đang mở trình phát: <strong>${song.option}. ${escapeHtml(song.title)}</strong> – ${escapeHtml(song.artist)}`;

  const card = document.querySelector(`.song-card[data-idx="${idx}"]`);
  if (card) {
    card.classList.add("playing");
    if (typeof InteractionFX !== "undefined") InteractionFX.startMusicNotes(card);
    const btn = card.querySelector(".btn-play-song");
    if (btn) {
      btn.classList.add("is-playing");
      btn.innerHTML = `${sketchIcon("stop", 14)}<span>Dừng</span>`;
    }
  }
}

// ==================== PUZZLE 1: THE MELODY OF CHRISTMAS ====================
let p1SelectedOption = null;
let p1RoundLocked = false;

function getPuzzle1Remark(score) {
  if (score === 5) return "Bạn thực sự hiểu người viết thư.";
  if (score >= 3) return "Bạn hiểu khá nhiều về người đó.";
  if (score >= 1) return "Vẫn còn nhiều điều cần khám phá.";
  return "Có lẽ chúng ta cần làm quen lại từ đầu.";
}

/**
 * Ảnh bìa sạch 100% chỉ hiển thị Thumbnail YouTube (không render icon/emoji cũ đè lên).
 * Chỉ tạo nền màu + icon dự phòng bên trong sự kiện onerror nếu cả hqdefault & mqdefault đều lỗi.
 */
function buildSongCoverHtml(song) {
  const videoId = extractYouTubeId(song.youtubeUrl);
  if (!videoId) {
    return `<div class="song-cover-fallback-icon" style="background:${song.coverColor || "#4a2213"}">${sketchIcon("music", 40)}</div>`;
  }
  const hqUrl = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
  const mqUrl = `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
  return `
    <img
      class="song-cover-img"
      src="${hqUrl}"
      alt="${escapeHtml(song.title)}"
      loading="lazy"
      data-mq="${mqUrl}"
      data-color="${escapeHtml(song.coverColor || "#4a2213")}"
    />
  `;
}

function attachCoverErrorHandler(imgEl) {
  if (!imgEl) return;
  imgEl.addEventListener("error", () => {
    if (!imgEl.dataset.triedMq && imgEl.dataset.mq) {
      imgEl.dataset.triedMq = "1";
      imgEl.src = imgEl.dataset.mq;
    } else {
      const parent = imgEl.parentElement;
      const bg = imgEl.dataset.color || "#4a2213";
      imgEl.remove();
      if (parent && !parent.querySelector(".song-cover-fallback-icon")) {
        const fb = document.createElement("div");
        fb.className = "song-cover-fallback-icon";
        fb.style.background = bg;
        fb.innerHTML = sketchIcon("music", 40);
        parent.insertBefore(fb, parent.firstChild);
      }
    }
  });
}

function selectSongCard(card, option) {
  if (p1RoundLocked) return;
  AudioEngine.click();
  p1SelectedOption = option;
  document.querySelectorAll("#p1-song-grid .song-card").forEach((c) => {
    c.classList.remove("selected");
    const sb = c.querySelector(".btn-select-song");
    if (sb) sb.innerHTML = `<span>Chọn ${c.dataset.option}</span>`;
  });
  card.classList.add("selected");
  const selBtn = card.querySelector(".btn-select-song");
  if (selBtn) selBtn.innerHTML = `${sketchIcon("check", 13)}<span>Đang chọn</span>`;
  document.getElementById("btn-p1-confirm").disabled = false;
}

function renderPuzzle1() {
  const playArea = document.getElementById("p1-play-area");
  const summaryArea = document.getElementById("p1-summary-area");

  if (state.p1.completed || state.p1.choices.length >= 5) {
    stopYouTubePlayback();
    playArea.classList.add("hidden");
    summaryArea.classList.remove("hidden");
    const passed = state.p1.score >= 3;

    document.getElementById("p1-final-score").textContent = `${state.p1.score}/5`;
    document.getElementById("p1-final-remark").textContent = `"${getPuzzle1Remark(state.p1.score)}"`;

    const subtextEl = document.getElementById("p1-summary-subtext");
    const rewardBox = document.getElementById("p1-reward-box");
    const failBox = document.getElementById("p1-fail-box");
    const btnFinish = document.getElementById("btn-p1-finish");
    const btnRetry = document.getElementById("btn-p1-retry");

    if (passed) {
      subtextEl.textContent = "Chúc mừng bạn đã vượt qua thử thách âm nhạc! Những giai điệu bạn chọn đã được lưu giữ cẩn thận.";
      rewardBox.classList.remove("hidden");
      failBox.classList.add("hidden");
      btnFinish.classList.remove("hidden");
      btnRetry.classList.add("hidden");
      document.getElementById("p1-choices-recap").textContent =
        `Chuỗi lựa chọn của bạn: ${state.p1.choices.join(" → ")}`;
    } else {
      subtextEl.textContent = "Đừng buồn nhé! Hãy lắng nghe lại từng giai điệu để hiểu thêm về người viết thư.";
      rewardBox.classList.add("hidden");
      failBox.innerHTML = `${sketchIcon("warn", 18)} Bạn mới đúng <strong>${state.p1.score}/5</strong> câu — cần đúng ít nhất <strong>3/5</strong> câu để hiểu đủ về người viết thư và mở cánh cửa căn phòng!`;
      failBox.classList.remove("hidden");
      btnFinish.classList.add("hidden");
      btnRetry.classList.remove("hidden");
    }
    return;
  }

  playArea.classList.remove("hidden");
  summaryArea.classList.add("hidden");
  stopYouTubePlayback();

  const rIdx = state.p1.round;
  const roundData = PUZZLE1_SONGS_CONFIG[rIdx];
  p1SelectedOption = null;
  p1RoundLocked = false;

  document.getElementById("p1-round-pill").innerHTML = `${sketchIcon("music", 16)}<span>Vòng ${rIdx + 1} / 5</span>`;
  document.getElementById("p1-progress-fill").style.width = `${((rIdx + 1) / 5) * 100}%`;
  document.getElementById("p1-score-live").textContent = `Điểm hiện tại: ${state.p1.score}/5 (Cần ≥ 3/5)`;
  document.getElementById("p1-topic-title").textContent = roundData.topic;
  document.getElementById("p1-question").textContent = roundData.question;
  document.getElementById("p1-feedback").textContent = "";

  const btnConfirm = document.getElementById("btn-p1-confirm");
  const btnNext = document.getElementById("btn-p1-next");
  btnConfirm.disabled = true;
  btnConfirm.classList.remove("hidden");
  btnNext.classList.add("hidden");

  const grid = document.getElementById("p1-song-grid");
  grid.innerHTML = "";

  roundData.songs.forEach((song, idx) => {
    const card = document.createElement("div");
    card.className = "song-card";
    card.dataset.idx = idx;
    card.dataset.option = song.option;
    card.innerHTML = `
      <div class="song-cover" title="Nhấp vào ảnh bìa để mở trình phát YouTube">
        ${buildSongCoverHtml(song)}
        <div class="song-option-badge">${escapeHtml(song.option)}</div>
        <div class="song-playing-pill">♪ ĐANG PHÁT</div>
      </div>
      <div class="song-meta">
        <div class="song-title">${escapeHtml(song.title)}</div>
        <div class="song-artist">${escapeHtml(song.artist)}</div>
        <div class="song-mood">${escapeHtml(song.mood)}</div>
      </div>
      <div class="song-controls">
        <button type="button" class="btn-play-song">${sketchIcon("play", 14)}<span>Nghe thử</span></button>
        <button type="button" class="btn-select-song"><span>Chọn ${song.option}</span></button>
      </div>
    `;

    attachCoverErrorHandler(card.querySelector(".song-cover-img"));

    // Click ảnh bìa hoặc nút Nghe thử -> Mở trình phát YouTube trực quan ngay trên web
    card.querySelector(".song-cover").addEventListener("click", (e) => {
      e.stopPropagation();
      playSongAt(idx);
    });
    card.querySelector(".btn-play-song").addEventListener("click", (e) => {
      e.stopPropagation();
      playSongAt(idx);
    });

    // Click nút Chọn hoặc phần thông tin thẻ -> Chọn đáp án
    card.querySelector(".btn-select-song").addEventListener("click", (e) => {
      e.stopPropagation();
      selectSongCard(card, song.option);
    });
    card.addEventListener("click", (e) => {
      if (e.target.closest(".btn-play-song") || e.target.closest(".song-cover")) return;
      selectSongCard(card, song.option);
    });

    grid.appendChild(card);
  });
}

document.getElementById("btn-yt-stop").addEventListener("click", () => {
  AudioEngine.click();
  stopYouTubePlayback();
});

const btnP1VideoClose = document.getElementById("btn-p1-video-close");
if (btnP1VideoClose) {
  btnP1VideoClose.addEventListener("click", () => {
    AudioEngine.click();
    stopYouTubePlayback();
  });
}

const P1_ROUND_WHISPERS = [
  "\"Bầu không khí êm dịu như một buổi chiều mùa đông ngồi bên cửa sổ, nơi chỉ cần có hai người cùng lặng nghe là đủ.\"",
  "\"Có những lúc thế giới của mình hơi trầm lặng một chút — giống như sương mỏng đầu đông, nhưng vẫn luôn dịu dàng.\"",
  "\"Đêm khuya là lúc những ký ức cũ dễ ùa về nhất... có những giai điệu chỉ cần vang lên là thấy cả một quãng trời xưa.\"",
  "\"Có những bài hát nghe đi nghe lại cả trăm lần vẫn chẳng chán, chỉ vì nó giữ hộ mình một cảm xúc rất thật.\"",
  "\"Trước khi khép lại một ngày dài, mình luôn mong có một bản nhạc khẽ vỗ về để giữ lại chút hơi ấm cho ngày mai.\""
];

document.getElementById("btn-p1-confirm").addEventListener("click", () => {
  if (!p1SelectedOption || p1RoundLocked) return;
  p1RoundLocked = true;
  const roundData = PUZZLE1_SONGS_CONFIG[state.p1.round];
  const isCorrect = p1SelectedOption === roundData.correctOption;

  state.p1.choices[state.p1.round] = p1SelectedOption;
  if (isCorrect) {
    state.p1.score += 1;
    AudioEngine.correct();
  } else {
    AudioEngine.wrong();
  }
  saveState();

  document.getElementById("p1-score-live").textContent = `Điểm hiện tại: ${state.p1.score}/5 (Cần ≥ 3/5)`;
  const fb = document.getElementById("p1-feedback");
  const whisper = P1_ROUND_WHISPERS[state.p1.round] || "";
  if (isCorrect) {
    fb.style.color = "var(--pine)";
    fb.innerHTML = `<div>✔ Chính xác! (+1 điểm) Bạn đã chọn đúng giai điệu của vòng này.</div><div style="font-family:var(--font-serif); font-style:italic; font-size:13.5px; color:var(--ink-soft); margin-top:4px;">${whisper}</div>`;
  } else {
    fb.style.color = "var(--crimson)";
    fb.innerHTML = `<div>✦ Đã ghi nhận lựa chọn ${p1SelectedOption} của bạn (Đáp án của người viết là ${roundData.correctOption}).</div><div style="font-family:var(--font-serif); font-style:italic; font-size:13.5px; color:var(--ink-soft); margin-top:4px;">${whisper}</div>`;
  }

  const p1Char = document.getElementById("p1-char-img");
  if (p1Char && typeof CharacterAnimator !== "undefined") {
    CharacterAnimator.react(p1Char, isCorrect ? "happy" : "wrong", isCorrect ? "♪" : "...");
  }

  document.querySelectorAll(".song-card").forEach((card) => {
    card.classList.add("locked");
    const sb = card.querySelector(".btn-select-song");
    if (sb) sb.disabled = true;
    if (card.dataset.option === roundData.correctOption) {
      card.classList.add("result-correct", "correct", "card-celebrate");
    } else if (card.dataset.option === p1SelectedOption && !isCorrect) {
      card.classList.add("result-wrong", "wrong", "card-shake");
    }
  });

  document.getElementById("btn-p1-confirm").classList.add("hidden");
  const btnNext = document.getElementById("btn-p1-next");
  btnNext.textContent = state.p1.round < 4 ? "Vòng tiếp theo →" : "Xem kết quả Puzzle 1 →";
  btnNext.classList.remove("hidden");
});

document.getElementById("btn-p1-next").addEventListener("click", () => {
  AudioEngine.click();
  stopYouTubePlayback();
  if (state.p1.round < 4) {
    state.p1.round += 1;
  } else {
    state.p1.completed = true;
    if (state.p1.score >= 3) AudioEngine.puzzleComplete();
    else AudioEngine.wrong();
  }
  saveState();
  renderPuzzle1();
});

document.getElementById("btn-p1-retry").addEventListener("click", () => {
  AudioEngine.click();
  stopYouTubePlayback();
  state.p1 = { round: 0, choices: [], score: 0, completed: false };
  saveState();
  updateHUD();
  renderPuzzle1();
});

document.getElementById("btn-p1-finish").addEventListener("click", () => {
  if (state.p1.score < 3) return;
  AudioEngine.collect();
  addItem("music_memory", "Music Memory");
  goToPhase("cutscene2");
});
