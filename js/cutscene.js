/* =========================================================================
   CUTSCENE.JS – Hệ thống Cutscene phong cách Undertale Pixel Art (Original)
   100% Undertale Pixel Art preserved for all 5 story transitions!
   ========================================================================= */

// ==================== UNDERTALE PIXEL ART CUTSCENE ENGINE ====================
const CUTSCENES = {
  cutscene1: {
    emblem: `<svg viewBox="0 0 16 16" width="96" height="96" shape-rendering="crispEdges"><rect x="1" y="3" width="14" height="10" fill="#fff"/><rect x="2" y="4" width="12" height="8" fill="#000"/><rect x="2" y="4" width="2" height="2" fill="#fff"/><rect x="4" y="6" width="2" height="2" fill="#fff"/><rect x="12" y="4" width="2" height="2" fill="#fff"/><rect x="10" y="6" width="2" height="2" fill="#fff"/><rect x="6" y="7" width="4" height="3" fill="#e03546"/><rect x="7" y="10" width="2" height="1" fill="#e03546"/></svg>`,
    lines: (name) => [
      `Ngoài khung cửa sổ, tuyết đêm nay rơi thật khẽ... như thể mùa đông cũng đang lắng nghe.`,
      `Dưới ánh đèn vàng ấm áp, một phong bì nhỏ nằm yên trên mặt bàn, đề tên ${name}.`,
      `Cậu khẽ mở lá thư ra. Từng nét chữ mềm mại giống như một lời thì thầm:`,
      `"Chào ${name}... Trước khi mở món quà nhỏ tớ dành riêng cho cậu, hãy ngồi lại bên tớ một chút nhé."`,
      `"Những điều khó nói thành lời, tớ thường gửi gắm trọn vẹn vào những bản nhạc hay nghe lúc khuya muộn."`,
      `"Từ bầu không khí dịu êm yêu thích, thế giới nhỏ trong lòng, cho đến giai điệu cuối cùng trước khi khép lại một ngày dài..."`,
      `"Hãy thử lắng nghe và cảm nhận xem, ${name} cậu nghĩ tớ thích thể loại nhạc nào?"`
    ],
    nextPhase: "puzzle1"
  },
  cutscene2: {
    emblem: `<svg viewBox="0 0 16 16" width="96" height="96" shape-rendering="crispEdges"><rect x="5" y="2" width="8" height="2" fill="#fff"/><rect x="5" y="4" width="2" height="7" fill="#fff"/><rect x="11" y="4" width="2" height="6" fill="#fff"/><rect x="2" y="10" width="5" height="4" fill="#e03546"/><rect x="8" y="9" width="5" height="4" fill="#e03546"/><rect x="3" y="11" width="1" height="1" fill="#fff"/><rect x="9" y="10" width="1" height="1" fill="#fff"/></svg>`,
    lines: (name) => [
      `Nốt nhạc cuối cùng khẽ tan vào thinh không tĩnh lặng, để lại một dư âm ngọt ngào.`,
      `Cảm ơn ${name} vì đã thật sự lắng nghe... Giữa biết bao thanh âm ngoài kia, cậu đã ở lại để hiểu tớ.`,
      `Một mảnh ký ức mang tên [Music Memory] khẽ tỏa ánh sáng ấm rồi nằm gọn trong lòng bàn tay bạn.`,
      `Ngay lúc này, ngọn lửa trong lò sưởi bừng lên dịu nhẹ, soi sáng từng góc nhỏ của căn phòng.`,
      `Trên mặt bàn viết cũ, một trang thư bị xé dở vẫn lặng lẽ chờ người đọc nốt phần còn bỏ ngỏ.`,
      `Bốn mảnh ký ức nhỏ đang ẩn mình quanh căn phòng này... Hãy nhẹ nhàng gom nhặt chúng về bên nhau nhé, ${name}.`
    ],
    nextPhase: "puzzle2"
  },
  cutscene3: {
    emblem: `<svg viewBox="0 0 16 16" width="96" height="96" shape-rendering="crispEdges"><rect x="2" y="5" width="6" height="6" fill="#fff"/><rect x="3" y="6" width="4" height="4" fill="#000"/><rect x="4" y="7" width="2" height="2" fill="#e03546"/><rect x="8" y="7" width="6" height="2" fill="#fff"/><rect x="11" y="9" width="1" height="3" fill="#fff"/><rect x="13" y="9" width="1" height="2" fill="#fff"/></svg>`,
    lines: (name) => [
      `"N - O - E - L"... Khi bốn mảnh giấy nhỏ ghép lại tròn vẹn, hơi ấm Giáng sinh như lan tỏa khắp gian phòng.`,
      `Một mẩu thư khác khẽ hiện ra, mang theo nét chữ hơi vội vàng:`,
      `"${name} thật tinh ý... Không phải ai cũng nhận ra những điều lặng lẽ nằm sau vẻ ngoài quen thuộc."`,
      `"Nhưng mùa đông như thể một tấm gương rất kỳ lạ — nó luôn phản chiếu mọi thứ theo chiều ngược lại."`,
      `*Cạch...* Một tiếng động rất khẽ vang lên từ chiếc ngăn kéo nhỏ nơi bàn viết thư.`,
      `Ký ức, chiều thời gian và những con số ẩn giấu đang chờ ${name} mở khóa chiếc hộp quà dưới gốc cây thông.`
    ],
    nextPhase: "puzzle3"
  },
  cutscene4: {
    emblem: `<svg viewBox="0 0 16 16" width="96" height="96" shape-rendering="crispEdges"><rect x="3" y="3" width="4" height="2" fill="#e03546"/><rect x="9" y="3" width="4" height="2" fill="#e03546"/><rect x="2" y="5" width="12" height="3" fill="#e03546"/><rect x="3" y="8" width="10" height="2" fill="#e03546"/><rect x="5" y="10" width="6" height="2" fill="#e03546"/><rect x="7" y="12" width="2" height="2" fill="#e03546"/><rect x="4" y="4" width="2" height="2" fill="#ff9ca4"/></svg>`,
    lines: (name) => [
      `Chiếc hộp quà không chứa bức thư cuối cùng... mà mở ra một cánh cửa dẫn ra thế giới ngoài kia.`,
      `Trong tay ${name} là tấm bản đồ phủ tuyết và một trái tim đỏ rực đang đập khe khẽ — Linh Hồn Quyết Tâm.`,
      `Những ô cửa sổ vàng ấm của khu phố Giáng sinh ngoài kia vẫn còn sáng đèn chờ đợi.`,
      `Hãy bước ra con đường tuyết, ghé thăm những ngôi nhà quanh khu phố để hỏi đường đến Cổng Giáng Sinh.`,
      `Dù đêm đông có rộng lớn đến đâu... trái tim của ${name} vẫn tràn đầy QUYẾT TÂM.`
    ],
    nextPhase: "phase4"
  },
  cutscene5: {
    emblem: `<svg viewBox="0 0 16 16" width="96" height="96" shape-rendering="crispEdges"><rect x="2" y="5" width="2" height="10" fill="#fff"/><rect x="12" y="5" width="2" height="10" fill="#fff"/><rect x="4" y="3" width="8" height="2" fill="#fff"/><rect x="3" y="4" width="2" height="2" fill="#fff"/><rect x="11" y="4" width="2" height="2" fill="#fff"/><rect x="7" y="1" width="2" height="2" fill="#ffd86b"/><rect x="6" y="2" width="4" height="1" fill="#ffd86b"/><rect x="5" y="6" width="1" height="8" fill="#ffd86b"/><rect x="10" y="6" width="1" height="8" fill="#ffd86b"/><rect x="7" y="8" width="2" height="2" fill="#e03546"/><rect x="6" y="9" width="4" height="1" fill="#e03546"/></svg>`,
    lines: (name) => [
      `*Két...* Hai cánh cổng sắt phủ tuyết của Cổng Giáng Sinh từ từ mở ra trước mắt ${name}.`,
      `Ánh đèn lồng vàng ấm chảy tràn xuống lối đi lát đá, xua tan màn sương lạnh của đêm đông.`,
      `Phía sau cánh cổng không còn những con phố ồn ào hay câu đố phải giải nữa...`,
      `Chỉ có một khu vườn Giáng sinh nhỏ thật yên tĩnh, nơi tất cả những ký ức của đêm nay đang hội tụ.`,
      `Hãy bước vào Khu Vườn Giáng Sinh Tĩnh Lặng — nơi bức thư cuối cùng đang chờ đón ${name}.`
    ],
    nextPhase: "phase5"
  }
};

const CutsceneEngine = (() => {
  let currentKey = null;
  let lines = [];
  let lineIdx = 0;
  let charIdx = 0;
  let typingTimer = null;
  let isTyping = false;

  const screen = document.getElementById("screen-cutscene");
  const textEl = document.getElementById("cutscene-text");
  const arrowEl = document.getElementById("cutscene-arrow");
  const emblemEl = document.getElementById("cutscene-emblem");
  const progEl = document.getElementById("cutscene-progress");

  function stop() {
    clearInterval(typingTimer);
    typingTimer = null;
    isTyping = false;
    currentKey = null;
    if (arrowEl) arrowEl.classList.remove("ready");
    if (emblemEl) {
      emblemEl.classList.remove("ut-emblem-active");
      emblemEl.style.animation = "";
    }
    if (screen) screen.classList.add("hidden");
  }

  function start(key) {
    const cfg = CUTSCENES[key];
    if (!cfg) return;
    clearInterval(typingTimer);
    typingTimer = null;
    currentKey = key;
    lines = cfg.lines(state.playerName || "bạn");
    lineIdx = 0;
    // Inject original 16x16 Undertale Pixel Art emblem & restart stepped pixelBob cleanly from frame 0
    emblemEl.classList.remove("ut-emblem-active");
    emblemEl.style.animation = "none";
    emblemEl.innerHTML = cfg.emblem;
    screen.classList.remove("hidden");
    void emblemEl.offsetWidth;
    emblemEl.style.animation = "";
    emblemEl.classList.add("ut-emblem-active");
    showLine();
  }

  function showLine() {
    clearInterval(typingTimer);
    const fullText = lines[lineIdx];
    progEl.textContent = `${lineIdx + 1} / ${lines.length}`;
    textEl.textContent = "";
    arrowEl.classList.remove("ready");
    charIdx = 0;
    isTyping = true;

    typingTimer = setInterval(() => {
      charIdx++;
      textEl.textContent = fullText.slice(0, charIdx);
      if (charIdx % 2 === 1 && fullText[charIdx - 1] !== " ") AudioEngine.blip();
      if (charIdx >= fullText.length) finishCurrentLine();
    }, 30);
  }

  function finishCurrentLine() {
    clearInterval(typingTimer);
    typingTimer = null;
    textEl.textContent = lines[lineIdx];
    isTyping = false;
    arrowEl.classList.add("ready");
  }

  function advance() {
    if (!currentKey || screen.classList.contains("hidden")) return;
    if (isTyping) { finishCurrentLine(); return; }
    AudioEngine.click();
    lineIdx++;
    if (lineIdx < lines.length) {
      showLine();
    } else {
      const nextPhase = CUTSCENES[currentKey].nextPhase;
      stop();
      goToPhase(nextPhase);
    }
  }

  screen.addEventListener("click", advance);
  document.addEventListener("keydown", (e) => {
    if (!screen.classList.contains("hidden") && (e.code === "Space" || e.code === "Enter")) {
      e.preventDefault();
      advance();
    }
  });

  return { start, stop };
})();
