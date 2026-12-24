/* =========================================================================
   CONFIG.JS – KHU VỰC CẤU HÌNH TẬP TRUNG (BGM, THƯ CUỐI, 15 BÀI HÁT, ADMIN)
   ========================================================================= */

/**
 * 1. CẤU HÌNH NHẠC NỀN TOÀN WEB (BGM_CONFIG – HYBRID YOUTUBE + LOCAL MP3)
 * - Mặc định phát bài "Home" – Undertale (Toby Fox) qua YouTube IFrame Player
 *   riêng (#yt-bgm-player), lặp vô hạn và tự động tạm dừng khi vào Puzzle 1.
 * - CHẾ ĐỘ OFFLINE 100% (KHUYÊN DÙNG NẾU MỞ TRỰC TIẾP file://):
 *   Tải file nhạc đặt vào thư mục `assets/home.mp3` rồi điền:
 *   `bgmLocalFile: "assets/home.mp3"` → web sẽ ưu tiên phát trực tiếp bằng
 *   thẻ <audio loop>, không bao giờ lo bị YouTube chặn nhúng hay mất mạng!
 */
const BGM_CONFIG = {
  title: "Home – Undertale (Toby Fox)",
  bgmYoutubeUrl: "https://www.youtube.com/watch?v=0UkRqMFMZic",
  bgmLocalFile: "assets/home.mp3", // <-- Dán "assets/home.mp3" vào đây nếu dùng file MP3 nội bộ
  volume: 38,       // Âm lượng dịu nhẹ (35–45%) để không lấn tiếng blip Cutscene
  useNoCookieEmbed: true // Dùng youtube-nocookie.com cho khung phát Puzzle 1
};

/**
 * 2. CẤU HÌNH BỨC THƯ GIÁNG SINH CUỐI CÙNG (FINAL_LETTER_CONFIG)
 * - Dùng {{playerName}} ở bất cứ đâu trong tiêu đề hoặc nội dung để tự động
 *   thay bằng tên người chơi đã nhập ở màn hình đầu tiên.
 * - Hỗ trợ xuống dòng bình thường bằng dấu Enter bên trong cặp dấu `...`.
 */
const FINAL_LETTER_CONFIG = {
  title: "Gửi {{playerName}}, chúc cậu đêm Giáng Sinh thật ấm áp!",
  body: `Chào {{playerName}},

Sài Gòn những ngày cuối tháng 12 vẫn vậy, chẳng có chút gió lạnh nào để người ta lấy cớ mà co ro hay tìm hơi ấm. Ngoài kia đường phố đã lên đèn, nhạc Giáng Sinh cũng bắt đầu vang lên ở vài góc quen, nhưng thật ra tớ viết mấy dòng này không phải vì bị cuốn theo không khí ngoài kia đâu. Chỉ là tối nay tự dưng thấy mọi thứ lắng lại một chút, ngồi nhìn lại một năm 2026 đi qua quá nhiều chuyện, rồi người đầu tiên hiện lên trong đầu tớ lại là cậu.

Năm nay với tớ đúng nghĩa là một chặng đường dài và không ít lần tưởng chừng hụt hơi. Từ những ngày chật vật vì ốm đau, cảm giác chênh vênh khi quay lại trường học, cho đến quãng thời gian ôn thi đại học nhiều áp lực. Rồi gần đây nhất là từ tháng 10, khi tớ bắt đầu tập tành làm YouTube với đủ thứ bỡ ngỡ và loay hoay. Có những lúc tớ nghĩ mình sẽ phải tự xoay xở hết thảy một mình, vậy mà ngoái lại vẫn luôn thấy cậu ở đó và chỉ đơn giản là luôn sẵn lòng lắng nghe và ủng hộ tớ.

Cảm ơn cậu, thật lòng đấy. Không biết từ bao giờ, mỗi khi vượt qua được một chuyện khó hay chợt nảy ra một ý tưởng nhỏ nào đó, phản xạ đầu tiên của tớ lại là muốn kể cho cậu nghe. Có những khoảng lặng rất ngắn giữa ngày, tớ chợt thấy thiếu thiếu một điều gì đó, rồi mới nhận ra là do mấy hôm nay chưa kịp hỏi xem cậu dạo này thế nào. Sự hiện diện của cậu trong năm nay giống như một điểm tựa rất khẽ, đủ để tớ thấy lòng dịu lại mỗi khi mọi thứ hơi chao đảo. Thỉnh thoảng nghĩ lại, tớ thấy mình may mắn — hoặc có lẽ còn hơn cả may mắn — vì đã có cậu đi qua năm nay cùng tớ.

Giáng Sinh năm nay, tớ chỉ mong cậu luôn bình an và giữ được sự nhẹ nhõm trong lòng. Còn nếu được gửi gắm một mong muốn nhỏ cho thời gian tới, tớ vẫn hy vọng sang năm mới — dù là những ngày bình thường nhất hay những khởi đầu còn nhiều mới mẻ phía trước — tụi mình vẫn có thể tiếp tục đồng hành cùng nhau.

Giáng Sinh an lành nhé.`,
  signature: "Thân mến, Người Gửi Thư ❄"
};

/**
 * 3. CẤU HÌNH 15 BÀI HÁT CHO PUZZLE 1 (PUZZLE1_SONGS_CONFIG)
 * - Gồm đúng 5 vòng (My Vibe, My World, Late Night Memories, On Repeat, One Last Song),
 *   mỗi vòng có 3 bài hát (A, B, C) kèm link YouTube thật và ảnh thumbnail tự động.
 * - Trường `audioUrl` (tùy chọn): nếu bạn có file .mp3 nội bộ (VD: "assets/song1a.mp3"),
 *   chỉ cần điền vào đây để trình phát ưu tiên dùng <audio> trực tiếp không lo bản quyền VEVO.
 */
const PUZZLE1_SONGS_CONFIG = [
  {
    round: 1,
    topic: "My Vibe",
    question: "Bài hát nào mang đúng bầu không khí ấm áp, dễ chịu mà tôi thích nhất?",
    correctOption: "A",
    songs: [
      {
        option: "A",
        title: "Just The Two Of Us",
        artist: "Grover Washington Jr. ft. Bill Withers",
        mood: "Ấm áp • Dịu êm & hoài cổ",
        coverColor: "#8c1522",
        youtubeUrl: "https://www.youtube.com/watch?v=v8oqbWrP1QY",
        audioUrl: ""
      },
      {
        option: "B",
        title: "Uptown Funk",
        artist: "Mark Ronson ft. Bruno Mars",
        mood: "Sôi động • Nhịp điệu tiệc tùng",
        coverColor: "#9c391c",
        youtubeUrl: "https://www.youtube.com/watch?v=OPf0YbXqDm0",
        audioUrl: ""
      },
      {
        option: "C",
        title: "Wake Me Up",
        artist: "Avicii",
        mood: "Bùng nổ • Tự do & phóng khoáng",
        coverColor: "#1b4d3a",
        youtubeUrl: "https://www.youtube.com/watch?v=IcrbM1l_BoI",
        audioUrl: ""
      }
    ]
  },
  {
    round: 2,
    topic: "My World",
    question: "Giai điệu nào phản ánh đúng nhất tính cách và nhịp sống của tôi?",
    correctOption: "B",
    songs: [
      {
        option: "A",
        title: "CAN'T STOP THE FEELING!",
        artist: "Justin Timberlake",
        mood: "Rộn ràng • Năng lượng cao",
        coverColor: "#b85d19",
        youtubeUrl: "https://www.youtube.com/watch?v=ru0K8uYEZWw",
        audioUrl: ""
      },
      {
        option: "B",
        title: "Poems In The Fog",
        artist: "Pedro Silva (OMORI OST)",
        mood: "Tĩnh lặng • Nội tâm & sâu lắng",
        coverColor: "#213654",
        youtubeUrl: "https://www.youtube.com/watch?v=LhANeyMTs0w",
        audioUrl: ""
      },
      {
        option: "C",
        title: "Believer",
        artist: "Imagine Dragons",
        mood: "Mạnh mẽ • Kịch tính & quyết liệt",
        coverColor: "#5c1b29",
        youtubeUrl: "https://www.youtube.com/watch?v=7wtfhZwyrcc",
        audioUrl: ""
      }
    ]
  },
  {
    round: 3,
    topic: "Late Night Memories",
    question: "Bài hát nào dễ khiến tôi chìm vào những kỷ niệm cũ mỗi khi nghe?",
    correctOption: "C",
    songs: [
      {
        option: "A",
        title: "Đưa Nhau Đi Trốn",
        artist: "Đen ft. Linh Cáo",
        mood: "Phóng khoáng • Chuyến đi tuổi trẻ",
        coverColor: "#1a5c32",
        youtubeUrl: "https://www.youtube.com/watch?v=54szhZbA3XE",
        audioUrl: ""
      },
      {
        option: "B",
        title: "See Tình",
        artist: "Hoàng Thùy Linh",
        mood: "Tươi vui • Bắt tai & rực rỡ",
        coverColor: "#851842",
        youtubeUrl: "https://www.youtube.com/watch?v=gJHSDZfJrRY",
        audioUrl: ""
      },
      {
        option: "C",
        title: "Blue Tequila",
        artist: "Táo",
        mood: "Đêm khuya • Trầm lắng & hoài niệm",
        coverColor: "#1d2642",
        youtubeUrl: "https://www.youtube.com/watch?v=hTGcMk_QXEg",
        audioUrl: ""
      }
    ]
  },
  {
    round: 4,
    topic: "On Repeat",
    question: "Nếu chỉ được nghe đi nghe lại một bài hát trong thời gian dài, tôi sẽ chọn bài nào?",
    correctOption: "A",
    songs: [
      {
        option: "A",
        title: "One More Time, One More Chance",
        artist: "Masayoshi Yamazaki",
        mood: "Mộc mạc • Da diết & khó quên",
        coverColor: "#2d3047",
        youtubeUrl: "https://www.youtube.com/watch?v=BqFftJDXii0",
        audioUrl: ""
      },
      {
        option: "B",
        title: "Blinding Lights",
        artist: "The Weeknd",
        mood: "Synthwave • Tốc độ & hiện đại",
        coverColor: "#8f111c",
        youtubeUrl: "https://www.youtube.com/watch?v=4NRXx6U8ABQ",
        audioUrl: ""
      },
      {
        option: "C",
        title: "Idol (アイドル)",
        artist: "YOASOBI",
        mood: "Chói sáng • Tiết tấu dồn dập",
        coverColor: "#5c1b6e",
        youtubeUrl: "https://www.youtube.com/watch?v=ZRtdQ81jPUQ",
        audioUrl: ""
      }
    ]
  },
  {
    round: 5,
    topic: "One Last Song",
    question: "Trước khi kết thúc một ngày dài, tôi sẽ muốn nghe bài nào nhất?",
    correctOption: "B",
    songs: [
      {
        option: "A",
        title: "Sugar",
        artist: "Maroon 5",
        mood: "Ngọt ngào • Sôi nổi & tươi sáng",
        coverColor: "#9e3326",
        youtubeUrl: "https://www.youtube.com/watch?v=09R8_2nJtjg",
        audioUrl: ""
      },
      {
        option: "B",
        title: "Lỡ Một Mai Tôi Quên Tên Người",
        artist: "Khiem",
        mood: "Dịu dàng • Bình yên cuối ngày",
        coverColor: "#142442",
        youtubeUrl: "https://www.youtube.com/watch?v=TzVcvaDfl7o",
        audioUrl: ""
      },
      {
        option: "C",
        title: "Levitating",
        artist: "Dua Lipa ft. DaBaby",
        mood: "Sành điệu • Nhịp điệu disco",
        coverColor: "#4a1b5c",
        youtubeUrl: "https://www.youtube.com/watch?v=TUVcZfQe-Kw",
        audioUrl: ""
      }
    ]
  }
];

/**
 * 4. CẤU HÌNH LƯU TRỮ LỜI CHÚC ONLINE CHO ADMIN (GITHUB PAGES / NETLIFY)
 * - "local": Chỉ lưu trên trình duyệt của người chơi (LocalStorage – dùng để test trên 1 máy).
 * - "firebase" (KHUYÊN DÙNG – Dễ nhất, chạy CORS 100%):
 *     Đặt mode: "firebase" và dán URL Realtime Database vào `firebaseDbUrl`
 *     Ví dụ: "https://christmas-letter-abc12-default-rtdb.asia-southeast1.firebasedatabase.app"
 * - "apps_script" (Google Sheets):
 *     Đặt mode: "apps_script" và dán Web App URL (/exec) vào `appsScriptUrl`
 *     Ví dụ: "https://script.google.com/macros/s/AKfycb.../exec"
 */
const ADMIN_CLOUD_CONFIG = {
  mode: "firebase", // "local" | "firebase" | "apps_script"
  firebaseDbUrl: "https://xmas-c2314-default-rtdb.asia-southeast1.firebasedatabase.app/",
  appsScriptUrl: ""
};

const SAVE_KEY = "christmas_letter_save_v1";
const REPLIES_KEY = "christmas_letter_replies_v1";
const ADMIN_USER = "Admin1";
const ADMIN_PASS = "Admin03122008@";
