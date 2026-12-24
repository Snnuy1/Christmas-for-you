/* =========================================================================
   ROOM-SCENE.JS – Straight-On Front-Facing 2D OMORI Room Composition (v6.0)
   - Camera: Strict Straight-On Orthographic Front Elevation (Zero angled side walls)
   - Bare Background: room_shell_front.jpg (horizontal ceiling beam, flat cream wall,
     horizontal walnut baseboard, horizontal honey-oak floorboards)
   - 36 Independent Hand-Drawn 2D OMORI PNG/JPG Assets (including straight-on
     desk_body_front.png, horizontal sliding desk_drawer_front.png, 10 shelf prop
     PNGs, 2 mantel candle PNGs, walnut curtain_rod.png & watercolor fireplace_flame.png)
   - 11 Subtle Independent Hand-Painted Contact Shadow PNGs (soft 2D grounding)
   ========================================================================= */

function buildModularChristmasRoom() {
  const svg = document.getElementById("christmasRoomSvg");
  if (!svg) return;

  svg.innerHTML = `
    <defs>
      <!-- Authentic OMORI Rough Colored-Pencil Outline Filter (for bunting & frost overlays) -->
      <filter id="omoriPencil" x="-8%" y="-8%" width="116%" height="116%">
        <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" seed="7" result="wobble" />
        <feDisplacementMap in="SourceGraphic" in2="wobble" scale="2.0" xChannelSelector="R" yChannelSelector="G" />
      </filter>

      <linearGradient id="brassWash" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f5d98c" />
        <stop offset="60%" stop-color="#d49e48" />
        <stop offset="100%" stop-color="#a6722b" />
      </linearGradient>
      <radialGradient id="fireGlowGrad" cx="50%" cy="62%" r="55%">
        <stop offset="0%" stop-color="#ffca66" stop-opacity="0.64" />
        <stop offset="55%" stop-color="#ff8f3f" stop-opacity="0.24" />
        <stop offset="100%" stop-color="#ff8f3f" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="warmBounceGrad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#ffbe66" stop-opacity="0.2" />
        <stop offset="100%" stop-color="#ffbe66" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="candleGlowGrad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fff0a8" stop-opacity="0.74" />
        <stop offset="60%" stop-color="#ffb84d" stop-opacity="0.18" />
        <stop offset="100%" stop-color="#ffb84d" stop-opacity="0" />
      </radialGradient>
      <linearGradient id="moonShaftGrad" x1="0.8" y1="0" x2="0.2" y2="1">
        <stop offset="0%" stop-color="#cfe4ff" stop-opacity="0.14" />
        <stop offset="100%" stop-color="#cfe4ff" stop-opacity="0" />
      </linearGradient>
      <linearGradient id="chimneySeamGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#2e1a14" stop-opacity="0.34" />
        <stop offset="100%" stop-color="#2e1a14" stop-opacity="0" />
      </linearGradient>

      <!-- Clip Path for Live Exterior Falling Snow BETWEEN exterior sky & transparent window mullions -->
      <clipPath id="windowGlassClip">
        <rect x="914" y="260" width="158" height="222" rx="4" />
      </clipPath>
    </defs>

    <!-- =================================================================
         LEVEL 1: 100% BARE STRAIGHT-ON FRONT-FACING ROOM BACKGROUND
         ================================================================= -->
    <g id="layer-room-arch" data-asset-id="room_shell" data-interactive="false" data-category="environment">
      <image href="assets/room/environment/room_shell_front.jpg" x="0" y="0" width="1600" height="900" preserveAspectRatio="xMidYMid slice" />
    </g>

    <!-- =================================================================
         SOFT WARM AMBIENT FLOOR LIGHTING (INDEPENDENT FROM SHADOWS)
         ================================================================= -->
    <g id="layer-floor-lighting" pointer-events="none">
      <ellipse id="fireplace-floor-glow" cx="620" cy="726" rx="220" ry="58" fill="url(#fireGlowGrad)" opacity="0.44" />
    </g>

    <!-- =================================================================
         INDEPENDENT 2D FLOOR RUG (HORIZONTAL FRONT VIEW, NO HEAVY SHADOW)
         ================================================================= -->
    <g id="obj-rug" data-asset-id="rug_main" data-interactive="false" data-category="furniture">
      <image href="assets/room/objects/rug/rug_main.png" x="348" y="726" width="584" height="154" preserveAspectRatio="none" />
      <ellipse cx="620" cy="792" rx="210" ry="56" fill="url(#warmBounceGrad)" pointer-events="none" />
    </g>

    <!-- =================================================================
         INDEPENDENT 2D MOONLIT WINDOW ZONE (CENTER-RIGHT, STRAIGHT FRONT VIEW)
         ================================================================= -->
    <g id="obj-window">
      <image id="window-shadow" class="obj-shadow" data-shadow-for="window_frame" href="assets/room/shadows/window_shadow.png" x="812" y="230" width="362" height="312" opacity="0.28" preserveAspectRatio="none" pointer-events="none" />

      <g id="obj-window-exterior" data-asset-id="window_exterior" data-interactive="false" data-category="environment">
        <image href="assets/room/objects/window/window_exterior.png" x="796" y="176" width="394" height="394" preserveAspectRatio="xMidYMid meet" />
      </g>

      <g id="window-snow-layer" data-asset-id="window_snow" data-interactive="false" data-category="effects" clip-path="url(#windowGlassClip)" fill="#ffffff" pointer-events="none">
        <circle class="win-snow" cx="926" cy="268" r="2.5" opacity="0.86" />
        <circle class="win-snow s2" cx="958" cy="288" r="2.0" opacity="0.72" />
        <circle class="win-snow s3" cx="993" cy="270" r="2.8" opacity="0.9" />
        <circle class="win-snow s4" cx="1026" cy="294" r="2.0" opacity="0.68" />
        <circle class="win-snow s2" cx="1058" cy="266" r="2.5" opacity="0.82" />
        <circle class="win-snow s3" cx="942" cy="330" r="2.2" opacity="0.76" />
        <circle class="win-snow s4" cx="1040" cy="334" r="2.6" opacity="0.84" />
      </g>

      <g id="obj-window-frame" data-asset-id="window_frame" data-interactive="false" data-category="furniture">
        <image href="assets/room/objects/window/window_frame.png" x="796" y="176" width="394" height="394" preserveAspectRatio="xMidYMid meet" />
        <polygon points="914,260 1072,260 990,716 806,716" fill="url(#moonShaftGrad)" pointer-events="none" />
      </g>

      <g id="curtain-rod" data-asset-id="curtain_rod" data-interactive="false" data-category="decoration">
        <image href="assets/room/objects/window/curtain_rod.png" x="796" y="228" width="394" height="50" preserveAspectRatio="xMidYMid meet" />
      </g>

      <g id="curtain-left" data-asset-id="curtain_left" data-interactive="false" data-category="decoration" pointer-events="none">
        <g id="curtain-l-front">
          <image href="assets/room/objects/window/curtain_left.png" x="810" y="210" width="118" height="336" preserveAspectRatio="xMidYMid meet" />
        </g>
      </g>
      <g id="curtain-right" data-asset-id="curtain_right" data-interactive="false" data-category="decoration" pointer-events="none">
        <g id="curtain-r-front">
          <image href="assets/room/objects/window/curtain_right.png" x="1058" y="210" width="118" height="336" preserveAspectRatio="xMidYMid meet" />
        </g>
      </g>

      <!-- HOTSPOT P2: Independent Frost Sketches on Lower Window Glass (Clue E) -->
      <g id="hotspot-window-p2" class="hotspot" data-asset-id="window_frost" data-interactive="true" data-category="interactive" data-label="Hình vẽ sương tuyết trên cửa sổ" filter="url(#omoriPencil)" transform="translate(18, 10)">
        <rect class="hit-box" x="890" y="366" width="170" height="118" />
        <rect class="sketch-ring" x="894" y="370" width="162" height="110" rx="14" />
        <g id="frost-swirls" stroke="#f0f7ff" stroke-linecap="round" fill="none" opacity="0.86">
          <path d="M902 474 Q918 450 910 426 Q904 410 924 400 M908 468 Q936 460 948 476" stroke-width="2.5" />
          <path d="M1048 474 Q1030 450 1038 424 Q1044 408 1026 400 M1042 468 Q1016 460 1004 476" stroke-width="2.5" />
          <path d="M926 426 L940 426 M933 419 L933 433 M928 421 L938 431 M938 421 L928 431" stroke-width="1.9" />
          <path d="M1006 418 L1022 418 M1014 410 L1014 426 M1009 413 L1019 423 M1019 413 L1009 423" stroke-width="1.9" />
        </g>
      </g>

      <!-- HOTSPOT P3 STAGE 3: Independent OMORI Golden Bell PNG (Pivot: 993, 216) -->
      <g id="hotspot-bell" class="hotspot" data-asset-id="golden_bell" data-interactive="true" data-category="interactive" data-label="Chiếc chuông vàng trên khung cửa sổ">
        <rect class="hit-box" x="940" y="204" width="106" height="116" />
        <circle class="sketch-ring" cx="993" cy="262" r="50" />
        <g id="bell-body">
          <image href="assets/room/objects/window/golden_bell.png" x="943" y="208" width="100" height="108" preserveAspectRatio="xMidYMid meet" />
        </g>
      </g>
    </g>

    <!-- =================================================================
         INDEPENDENT 2D BRICK FIREPLACE & CONTINUOUS CHIMNEY-TO-CEILING ZONE
         ================================================================= -->
    <g id="obj-fireplace">
      <image id="fireplace-shadow" class="obj-shadow" data-shadow-for="fireplace_body" href="assets/room/shadows/fireplace_shadow.png" x="448" y="716" width="344" height="32" opacity="0.56" preserveAspectRatio="none" pointer-events="none" />

      <!-- Continuous Upper Brick Chimney Shaft connecting Fireplace directly into Ceiling/Roof Beam -->
      <g id="chimney-upper" data-asset-id="chimney_upper" data-interactive="false" data-category="architecture">
        <image href="assets/room/objects/fireplace/chimney_upper.png" x="390" y="139" width="460" height="71" preserveAspectRatio="none" />
      </g>

      <g id="fireplace-img" data-asset-id="fireplace_body" data-interactive="false" data-category="furniture">
        <image href="assets/room/objects/fireplace/fireplace_body.png" x="390" y="149" width="460" height="632" preserveAspectRatio="xMidYMid meet" />
      </g>

      <!-- Hand-Drawn Architectural Timber Collar where Chimney Shaft passes into Ceiling/Roof Beam -->
      <g id="chimney-ceiling-collar" data-asset-id="chimney_collar" data-interactive="false" data-category="architecture" pointer-events="none">
        <rect x="527" y="139" width="186" height="8" rx="1" fill="#704e34" stroke="#382527" stroke-width="1.8" filter="url(#omoriPencil)" />
        <rect x="528" y="147" width="184" height="14" fill="url(#chimneySeamGrad)" />
      </g>

      <g id="fireplace-flames" class="hotspot optional-story" data-asset-id="fireplace_flames" data-interactive="true" data-category="lighting" data-label="Ngọn lửa lò sưởi ấm áp (Khám phá thêm)" transform="translate(0, 41)">
        <rect class="hit-box" x="556" y="534" width="128" height="120" />
        <ellipse class="room-fire-glow" cx="620" cy="606" rx="90" ry="68" fill="url(#fireGlowGrad)" pointer-events="none" />
        <g id="fire-flame-outer">
          <image href="assets/room/objects/fireplace/fireplace_flame.png" x="578" y="540" width="84" height="104" preserveAspectRatio="xMidYMid meet" />
        </g>
        <g id="fire-flame-mid" opacity="0.26">
          <ellipse cx="620" cy="624" rx="34" ry="18" fill="#ffe082" />
        </g>
        <circle class="ember-dot" cx="605" cy="604" r="2.8" fill="#ffe28a" />
        <circle class="ember-dot d2" cx="635" cy="608" r="2.3" fill="#ff9e44" />
        <circle class="ember-dot d3" cx="621" cy="614" r="2.5" fill="#fff4c2" />
      </g>

      <g id="mantel-candle-01" data-asset-id="mantel_candle_01" data-interactive="false" data-category="decoration" transform="translate(-4, 33)">
        <circle class="room-candle-glow" cx="509" cy="374" r="24" fill="url(#candleGlowGrad)" pointer-events="none" />
        <g id="mantel-flame-1">
          <image href="assets/room/objects/fireplace/mantel_candle_tall.png" x="480" y="354" width="58" height="84" preserveAspectRatio="xMidYMid meet" />
        </g>
      </g>
      <g id="mantel-candle-02" data-asset-id="mantel_candle_02" data-interactive="false" data-category="decoration" transform="translate(4, 33)">
        <circle class="room-candle-glow" cx="732" cy="382" r="24" fill="url(#candleGlowGrad)" pointer-events="none" />
        <g id="mantel-flame-2">
          <image href="assets/room/objects/fireplace/mantel_candle_short.png" x="703" y="364" width="58" height="74" preserveAspectRatio="xMidYMid meet" />
        </g>
      </g>

      <!-- HOTSPOT P3 STAGE 3: Independent 2D Snowflake Plaque PNG (Pivot: 620, 228) -->
      <g id="hotspot-snowflake" class="hotspot" data-asset-id="snowflake_plaque" data-interactive="true" data-category="interactive" data-label="Khung hình Bông tuyết trên lò sưởi" transform="translate(0, 25)">
        <rect class="hit-box" x="556" y="226" width="128" height="132" />
        <rect class="sketch-ring" x="560" y="230" width="120" height="124" rx="14" />
        <g id="snowflake-plaque-body">
          <image href="assets/room/objects/fireplace/snowflake_plaque.png" x="564" y="234" width="112" height="116" preserveAspectRatio="xMidYMid meet" />
        </g>
      </g>

      <!-- HOTSPOT P2: Independent 2D Knitted Stocking PNG (Pivot: 748, 448) -->
      <g id="hotspot-fireplace-p2" class="hotspot" data-asset-id="christmas_stocking" data-interactive="true" data-category="interactive" data-label="Chiếc tất Giáng sinh cạnh lò sưởi" transform="translate(6, 35)">
        <rect class="hit-box" x="680" y="438" width="110" height="156" />
        <rect class="sketch-ring" x="684" y="442" width="102" height="148" rx="22" />
        <g id="stocking-body">
          <image href="assets/room/objects/fireplace/christmas_stocking.png" x="684" y="442" width="102" height="148" preserveAspectRatio="xMidYMid meet" />
        </g>
      </g>
    </g>

    <!-- =================================================================
         OMORI HORIZONTAL CHRISTMAS BUNTING GARLAND & FAIRY BULBS
         (Draped cleanly in front of wall & upper chimney beneath ceiling beam)
         ================================================================= -->
    <g id="obj-ceiling-lights" data-asset-id="ceiling_fairy_lights" data-interactive="false" data-category="lighting">
      <g id="holiday-bunting" filter="url(#omoriPencil)" pointer-events="none"></g>
      <path id="ceiling-wire" d="M36 138 Q220 176 410 138 Q600 176 800 138 Q1000 176 1190 138 Q1380 176 1564 138" fill="none" stroke="#3a2729" stroke-width="2.2" stroke-opacity="0.74" filter="url(#omoriPencil)" />
      <g id="ceiling-fairy-lights"></g>
    </g>

    <!-- =================================================================
         INDEPENDENT 2D CHRISTMAS TREE & GIFT ZONE (LEFT FOCAL POINT)
         ================================================================= -->
    <g id="obj-tree">
      <g id="tree-grounded" transform="translate(0, 44)">
        <image id="tree-shadow" class="obj-shadow" data-shadow-for="christmas_tree" href="assets/room/shadows/tree_shadow.png" x="108" y="688" width="248" height="44" opacity="0.54" preserveAspectRatio="none" pointer-events="none" />

        <g id="tree-img" data-asset-id="christmas_tree" data-interactive="false" data-category="furniture">
          <image href="assets/room/objects/christmas_tree/tree_body.png" x="16" y="160" width="434" height="590" preserveAspectRatio="xMidYMid meet" />
          <g id="tree-lights-layer"></g>
        </g>

        <!-- HOTSPOT P3 STAGE 3: Independent 2D Star Topper PNG (Pivot: 233, 214) -->
        <g id="hotspot-star" class="hotspot" data-asset-id="tree_star" data-interactive="true" data-category="interactive" data-label="Ngôi sao trên đỉnh cây thông">
          <rect class="hit-box" x="178" y="158" width="110" height="112" />
          <circle class="sketch-ring" cx="233" cy="214" r="48" />
          <g id="star-rays" opacity="0.55"><circle cx="233" cy="214" r="44" fill="url(#candleGlowGrad)" /></g>
          <g id="star-body">
            <image href="assets/room/objects/christmas_tree/star_topper.png" x="185" y="162" width="96" height="104" preserveAspectRatio="xMidYMid meet" />
          </g>
        </g>

        <!-- HOTSPOT P2: Independent 2D Special Red-Gold Bauble Ornament PNG (Pivot: 274, 438) -->
        <g id="hotspot-tree-p2" class="hotspot" data-asset-id="tree_ornament_special" data-interactive="true" data-category="interactive" data-label="Món đồ trang trí đặc biệt trên cây thông">
          <rect class="hit-box" x="234" y="432" width="80" height="92" />
          <circle class="sketch-ring" cx="274" cy="478" r="40" />
          <g id="ornament-body">
            <image href="assets/room/objects/christmas_tree/special_ornament.png" x="238" y="436" width="72" height="84" preserveAspectRatio="xMidYMid meet" />
          </g>
        </g>
      </g>

      <!-- HOTSPOT P3 STAGE 4: Independent 2D Wrapped Gift Box PNG + Tight Floor Contact Shadow -->
      <image id="gift-shadow" class="obj-shadow" data-shadow-for="gift_box" href="assets/room/shadows/gift_box_shadow.png" x="140" y="822" width="182" height="44" opacity="0.58" preserveAspectRatio="none" pointer-events="none" />
      <g id="hotspot-giftbox" class="hotspot" data-asset-id="gift_box" data-interactive="true" data-category="interactive" data-label="Hộp quà Giáng sinh có ổ khóa 4 số">
        <rect class="hit-box" x="148" y="700" width="166" height="162" />
        <rect class="sketch-ring" x="152" y="704" width="158" height="154" rx="18" />
        <g id="gift-lid-group">
          <image href="assets/room/objects/decorations/gift_box.png" x="156" y="706" width="150" height="150" preserveAspectRatio="xMidYMid meet" />
        </g>
      </g>
    </g>

    <!-- =================================================================
         INDEPENDENT 2D READING BOOKCASE ZONE (FAR-RIGHT, FLUSH TO STRAIGHT WALL)
         ================================================================= -->
    <g id="obj-bookshelf" transform="translate(0, 56)">
      <image id="bookshelf-shadow" class="obj-shadow" data-shadow-for="bookshelf_empty" href="assets/room/shadows/bookshelf_shadow.png" x="1234" y="666" width="268" height="24" opacity="0.56" preserveAspectRatio="none" pointer-events="none" />

      <g id="bookshelf-img" data-asset-id="bookshelf_empty" data-interactive="false" data-category="furniture">
        <image href="assets/room/objects/bookshelf/bookshelf_empty.png" x="1182" y="244" width="360" height="488" preserveAspectRatio="xMidYMid meet" />
      </g>

      <g id="bookshelf-shelf-shadows" pointer-events="none">
        <image class="obj-shadow" data-shadow-for="bookshelf_props" href="assets/room/shadows/shelf_contact_shadow.png" x="1250" y="417" width="224" height="14" preserveAspectRatio="none" opacity="0.5" />
        <image class="obj-shadow" data-shadow-for="bookshelf_props" href="assets/room/shadows/shelf_contact_shadow.png" x="1250" y="490" width="224" height="14" preserveAspectRatio="none" opacity="0.5" />
        <image class="obj-shadow" data-shadow-for="bookshelf_props" href="assets/room/shadows/shelf_contact_shadow.png" x="1250" y="563" width="224" height="14" preserveAspectRatio="none" opacity="0.5" />
        <image class="obj-shadow" data-shadow-for="bookshelf_props" href="assets/room/shadows/shelf_contact_shadow.png" x="1250" y="636" width="224" height="14" preserveAspectRatio="none" opacity="0.5" />
      </g>

      <!-- 10 INDEPENDENT HAND-DRAWN 2D OMORI BOOKSHELF PROP PNGs -->
      <g id="bookshelf-individual-props">
        <!-- SHELF 1 -->
        <g id="book_set_sage_rose" data-asset-id="book_set_sage_rose" data-interactive="false" data-category="decoration">
          <image href="assets/room/objects/bookshelf/book_set_sage_rose.png" x="1255" y="360" width="52" height="68" preserveAspectRatio="xMidYMid meet" />
        </g>
        <g id="book_ochre_sketchbook" data-asset-id="book_ochre_sketchbook" data-interactive="false" data-category="decoration">
          <image href="assets/room/objects/bookshelf/book_ochre_sketchbook.png" x="1305" y="366" width="48" height="60" preserveAspectRatio="xMidYMid meet" />
        </g>
        <g id="book_stack_pastel" data-asset-id="book_stack_pastel" data-interactive="false" data-category="decoration">
          <image href="assets/room/objects/bookshelf/book_stack_pastel.png" x="1354" y="388" width="62" height="38" preserveAspectRatio="xMidYMid meet" />
        </g>
        <g id="book_set_lavender_slate" data-asset-id="book_set_lavender_slate" data-interactive="false" data-category="decoration">
          <image href="assets/room/objects/bookshelf/book_set_lavender_slate.png" x="1418" y="358" width="52" height="70" preserveAspectRatio="xMidYMid meet" />
        </g>

        <!-- SHELF 2 -->
        <g id="parchment_scrolls" data-asset-id="parchment_scrolls" data-interactive="false" data-category="decoration">
          <image href="assets/room/objects/bookshelf/parchment_scrolls.png" x="1260" y="436" width="54" height="64" preserveAspectRatio="xMidYMid meet" />
        </g>
        <g id="teacup_on_books" class="hotspot optional-story" data-asset-id="teacup_on_books" data-interactive="true" data-category="decoration" data-label="Tách trà gốm trên kệ (Khám phá thêm)">
          <rect class="hit-box" x="1402" y="436" width="70" height="64" />
          <image href="assets/room/objects/bookshelf/teacup_on_books.png" x="1406" y="440" width="64" height="58" preserveAspectRatio="xMidYMid meet" />
        </g>

        <!-- SHELF 3 -->
        <g id="book_set_terracotta_mint" data-asset-id="book_set_terracotta_mint" data-interactive="false" data-category="decoration">
          <image href="assets/room/objects/bookshelf/book_set_terracotta_mint.png" x="1257" y="506" width="52" height="67" preserveAspectRatio="xMidYMid meet" />
        </g>
        <g id="snow_globe" class="hotspot optional-story" data-asset-id="snow_globe" data-interactive="true" data-category="decoration" data-label="Quả cầu tuyết thủy tinh (Khám phá thêm)">
          <rect class="hit-box" x="1328" y="506" width="60" height="70" />
          <image href="assets/room/objects/bookshelf/snow_globe.png" x="1332" y="510" width="52" height="63" preserveAspectRatio="xMidYMid meet" />
        </g>
        <g id="book_stack_trio" data-asset-id="book_stack_trio" data-interactive="false" data-category="decoration">
          <image href="assets/room/objects/bookshelf/book_stack_trio.png" x="1398" y="522" width="70" height="52" preserveAspectRatio="xMidYMid meet" />
        </g>

        <!-- SHELF 4 -->
        <g id="book_row_winter" data-asset-id="book_row_winter" data-interactive="false" data-category="decoration">
          <image href="assets/room/objects/bookshelf/book_row_winter.png" x="1262" y="584" width="68" height="62" preserveAspectRatio="xMidYMid meet" />
        </g>
      </g>

      <!-- HOTSPOT P3 STAGE 3: Independent 2D Miniature Potted Pine PNG -->
      <image id="minitree-shadow" class="obj-shadow" data-shadow-for="mini_pine" href="assets/room/shadows/mini_pine_shadow.png" x="1280" y="320" width="72" height="22" opacity="0.52" preserveAspectRatio="none" pointer-events="none" />
      <g id="hotspot-minitree" class="hotspot" data-asset-id="mini_pine" data-interactive="true" data-category="interactive" data-label="Cây thông mini trên kệ sách">
        <rect class="hit-box" x="1260" y="190" width="112" height="146" />
        <rect class="sketch-ring" x="1264" y="194" width="104" height="138" rx="20" />
        <g id="minitree-body">
          <image href="assets/room/objects/bookshelf/mini_pine.png" x="1264" y="194" width="104" height="138" preserveAspectRatio="xMidYMid meet" />
        </g>
      </g>

      <!-- HOTSPOT P2: Independent 2D Standout Crimson Book PNG -->
      <g id="hotspot-bookshelf-p2" class="hotspot" data-asset-id="red_book" data-interactive="true" data-category="interactive" data-label="Quyển sách bìa đỏ nổi bật trên kệ">
        <rect class="hit-box" x="1322" y="430" width="88" height="78" />
        <rect class="sketch-ring" x="1326" y="434" width="80" height="70" rx="12" />
        <g id="redbook-assembly">
          <image href="assets/room/objects/bookshelf/red_book.png" x="1326" y="434" width="80" height="70" preserveAspectRatio="xMidYMid meet" />
        </g>
      </g>
    </g>

    <!-- =================================================================
         STRAIGHT-ON FRONT-FACING 2D WRITING DESK ZONE (FOREGROUND HERO)
         ================================================================= -->
    <g id="obj-desk">
      <!-- 1:1 Precision 4-Leg Ground Contact Shadow PNG (exact match to FL/FR/BL/BR leg tips) -->
      <image id="desk-shadow" class="obj-shadow" data-shadow-for="desk_body" href="assets/room/shadows/desk_shadow_front.png" x="756" y="592.2" width="476" height="313.1" opacity="0.72" preserveAspectRatio="none" pointer-events="none" />

      <g id="desk-img" data-asset-id="desk_body" data-interactive="false" data-category="furniture">
        <image href="assets/room/objects/desk/desk_body_front.png" x="756" y="592" width="476" height="300" preserveAspectRatio="xMidYMid meet" />
      </g>

      <!-- STRICTLY HORIZONTAL Sliding Walnut Drawer Front + Interactive Brass Padlock -->
      <g id="hotspot-drawer" class="hotspot" data-asset-id="desk_drawer" data-interactive="true" data-category="interactive" data-label="Ngăn kéo bàn viết thư">
        <rect class="hit-box" x="996" y="660" width="186" height="58" />
        <rect class="sketch-ring" x="1000" y="664" width="178" height="50" rx="10" />
        <rect id="drawer-cavity" x="1006" y="671" width="166" height="34" rx="2" fill="#2c1812" stroke="#382527" stroke-width="2" />
        <g id="drawer-slide-group">
          <image href="assets/room/objects/desk/desk_drawer_front.png" x="1005" y="670" width="168" height="36" preserveAspectRatio="none" />
          <g id="drawer-lock-icon" transform="translate(1118, 667)">
            <g id="drawer-lock-closed">
              <path d="M12 18 V11 C12 4, 28 4, 28 11 V18" fill="none" stroke="#382527" stroke-width="4.4" stroke-linecap="round" />
              <path d="M12 18 V11 C12 5, 28 5, 28 11 V18" fill="none" stroke="#f5d482" stroke-width="2.1" stroke-linecap="round" />
              <rect x="6" y="17" width="28" height="21" rx="6" fill="url(#brassWash)" stroke="#382527" stroke-width="2.1" />
              <circle cx="20" cy="26" r="2.6" fill="#382527" />
              <path d="M20 28 V33" stroke="#382527" stroke-width="2.1" stroke-linecap="round" />
            </g>
            <g id="drawer-lock-open" class="hidden">
              <path d="M22 17 V9 C22 2, 36 2, 36 9 V14" fill="none" stroke="#382527" stroke-width="4.4" stroke-linecap="round" />
              <path d="M22 17 V9 C22 3, 36 3, 36 9 V14" fill="none" stroke="#8de0b5" stroke-width="2.1" stroke-linecap="round" />
              <rect x="6" y="17" width="28" height="21" rx="6" fill="#467a62" stroke="#382527" stroke-width="2.1" />
              <path d="M14 27 L18.5 31.5 L27 22.5" fill="none" stroke="#fffdf8" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
            </g>
          </g>
        </g>
      </g>

      <!-- Independent 2D Brass Candlestick PNG grounded cleanly on Horizontal Desktop -->
      <image id="candlestick-shadow" class="obj-shadow" data-shadow-for="desk_candle" href="assets/room/shadows/candlestick_shadow.png" x="802" y="618" width="82" height="26" opacity="0.48" preserveAspectRatio="none" pointer-events="none" />
      <g id="desk-candle" class="hotspot optional-story" data-asset-id="desk_candle" data-interactive="true" data-category="decoration" data-label="Ngọn nến đồng trên bàn viết (Khám phá thêm)">
        <rect class="hit-box" x="798" y="544" width="90" height="96" />
        <ellipse cx="910" cy="632" rx="115" ry="30" fill="url(#warmBounceGrad)" pointer-events="none" />
        <image href="assets/room/objects/desk/candlestick.png" x="802" y="556" width="82" height="82" preserveAspectRatio="xMidYMid meet" />
        <circle class="room-candle-glow" cx="838" cy="558" r="32" fill="url(#candleGlowGrad)" />
        <path id="desk-candle-flame" d="M838 540 Q846 558 838 568 Q830 558 838 540 Z" fill="#ffe285" stroke="#d97b29" stroke-width="1.5" filter="url(#omoriPencil)" />
      </g>

      <!-- HOTSPOT P2: Independent 2D Torn Letter PNG centered on Horizontal Desktop -->
      <image id="letter-shadow" class="obj-shadow" data-shadow-for="desk_letter" href="assets/room/shadows/torn_letter_shadow.png" x="910" y="592" width="144" height="72" opacity="0.42" preserveAspectRatio="none" pointer-events="none" />
      <g id="hotspot-desk-p2" class="hotspot" data-asset-id="desk_letter" data-interactive="true" data-category="interactive" data-label="Bàn viết thư (Bức thư xé dở & Ghi chú)">
        <rect class="hit-box" x="904" y="580" width="154" height="86" />
        <rect class="sketch-ring" x="908" y="584" width="146" height="78" rx="14" />
        <g id="desk-letter-group">
          <image href="assets/room/objects/desk/torn_letter.png" x="910" y="584" width="140" height="78" preserveAspectRatio="xMidYMid meet" />
        </g>
      </g>

      <!-- HOTSPOT P3 STAGE 2: Independent 2D Vintage Music Box PNG on Right Desktop -->
      <g id="hotspot-musicbox" class="hotspot hidden" data-asset-id="music_box" data-interactive="true" data-category="interactive" data-label="Chiếc hộp nhạc cổ điển (5 nút giai điệu)">
        <rect class="hit-box" x="1050" y="502" width="170" height="142" />
        <rect class="sketch-ring" x="1054" y="506" width="162" height="134" rx="18" />
        <g id="musicbox-root">
          <image id="mb-shadow" class="obj-shadow" data-shadow-for="music_box" href="assets/room/shadows/music_box_shadow.png" x="1056" y="596" width="156" height="54" opacity="0.52" preserveAspectRatio="none" pointer-events="none" />
          <g id="mb-notes" opacity="0.9" pointer-events="none">
            <text id="mb-note-1" x="1108" y="530" font-family="Mali, cursive" font-size="22" font-weight="700" fill="#ffe699" stroke="#382527" stroke-width="0.6">♪</text>
            <text id="mb-note-2" x="1156" y="518" font-family="Mali, cursive" font-size="20" font-weight="700" fill="#ffd97d" stroke="#382527" stroke-width="0.6">♫</text>
          </g>
          <g id="mb-lid">
            <image href="assets/room/objects/desk/music_box.png" x="1058" y="510" width="150" height="126" preserveAspectRatio="xMidYMid meet" />
          </g>
        </g>
      </g>
    </g>

    <!-- WARM AMBIENT DUST MOTES -->
    <g id="room-ambient-fx" pointer-events="none">
      <g fill="#fff1c4">
        <circle class="room-mote" cx="380" cy="250" r="2.8" />
        <circle class="room-mote m2" cx="760" cy="310" r="2.6" />
        <circle class="room-mote m3" cx="1040" cy="450" r="3" />
        <circle class="room-mote m2" cx="290" cy="495" r="2.5" />
        <circle class="room-mote m3" cx="620" cy="480" r="2.4" />
      </g>
    </g>
  `;

  // Populate Horizontal OMORI Pastel Watercolor Bunting Flags & Warm Teardrop Bulbs
  const buntingGroup = svg.querySelector("#holiday-bunting");
  const ceilingGroup = svg.querySelector("#ceiling-fairy-lights");
  const buntingColors = ["#7c9c82", "#c97b84", "#e3c584", "#7c93ad", "#d49a6a"];
  const ceilingCoords = [
    [76, 146, "#ffe58f"], [192, 158, "#f5a3a9"], [310, 152, "#9ee0c0"],
    [432, 142, "#ffe58f"], [560, 156, "#f5a3a9"], [686, 154, "#9ee0c0"],
    [800, 140, "#ffe58f"], [926, 156, "#f5a3a9"], [1052, 154, "#9ee0c0"],
    [1190, 140, "#ffe58f"], [1316, 156, "#f5a3a9"], [1440, 152, "#9ee0c0"],
    [1536, 142, "#ffe58f"]
  ];
  ceilingCoords.forEach(([x, y, col], i) => {
    if (i < ceilingCoords.length - 1) {
      const [nx, ny] = ceilingCoords[i + 1];
      const mx = (x + nx) / 2;
      const my = (y + ny) / 2 + 24;
      const fx1 = x + (nx - x) * 0.24, fy1 = y + (ny - y) * 0.24;
      const fx2 = x + (nx - x) * 0.76, fy2 = y + (ny - y) * 0.76;
      const tri = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
      tri.setAttribute("points", `${fx1.toFixed(1)},${fy1.toFixed(1)} ${fx2.toFixed(1)},${fy2.toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)}`);
      tri.setAttribute("fill", buntingColors[i % buntingColors.length]);
      tri.setAttribute("fill-opacity", "0.74");
      tri.setAttribute("stroke", "#382527");
      tri.setAttribute("stroke-width", "1.6");
      buntingGroup.appendChild(tri);
    }

    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", i % 2 === 0 ? "room-twinkle" : "room-twinkle-delay");
    g.style.animationDelay = `${(i * 0.27) % 2.6}s`;
    g.innerHTML = `<circle cx="${x}" cy="${y + 4}" r="11" fill="${col}" opacity="0.26"/><rect x="${x - 2}" y="${y - 2}" width="4" height="4" rx="1" fill="#5c3d28" stroke="#382527" stroke-width="1"/><path d="M${x} ${y + 2} Q${x + 5} ${y + 7} ${x} ${y + 11} Q${x - 5} ${y + 7} ${x} ${y + 2} Z" fill="${col}" stroke="#382527" stroke-width="1.2"/>`;
    ceilingGroup.appendChild(g);
  });

  const treeGroup = svg.querySelector("#tree-lights-layer");
  const treeCoords = [
    [208, 294, "#ffe58f"], [252, 314, "#f08c94"], [188, 382, "#9ee0c0"],
    [264, 398, "#ffe58f"], [170, 484, "#f08c94"], [218, 526, "#ffe58f"],
    [298, 516, "#9ee0c0"], [160, 616, "#ffe58f"], [230, 642, "#f08c94"],
    [302, 628, "#ffe58f"], [192, 682, "#9ee0c0"], [278, 684, "#f08c94"]
  ];
  treeCoords.forEach(([x, y, col], i) => {
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", i % 2 === 0 ? "room-twinkle" : "room-twinkle-delay");
    g.style.animationDelay = `${(i * 0.34) % 2.8}s`;
    g.innerHTML = `<circle cx="${x}" cy="${y}" r="9" fill="${col}" opacity="0.24"/><circle cx="${x}" cy="${y}" r="4.4" fill="${col}" stroke="#382527" stroke-width="1.3"/>`;
    treeGroup.appendChild(g);
  });
}

/* =========================================================================
   QA ACCEPTANCE INSPECTOR (window.RoomSceneInspector — Modularity & Shadows)
   ========================================================================= */
window.RoomSceneInspector = {
  listAssets() {
    return Array.from(document.querySelectorAll("#christmasRoomSvg [data-asset-id]")).map((el) => ({
      id: el.dataset.assetId,
      interactive: el.dataset.interactive === "true",
      category: el.dataset.category || "object",
      visible: el.style.display !== "none" && !el.classList.contains("hidden")
    }));
  },
  listShadows() {
    return Array.from(document.querySelectorAll("#christmasRoomSvg .obj-shadow")).map((el) => ({
      id: el.id || el.dataset.shadowFor,
      forAsset: el.dataset.shadowFor,
      href: el.getAttribute("href"),
      visible: el.style.display !== "none",
      opacity: el.style.opacity || el.getAttribute("opacity") || "1"
    }));
  },
  toggleShadow(assetId, visible) {
    const els = document.querySelectorAll(`#christmasRoomSvg .obj-shadow[data-shadow-for="${assetId}"]`);
    els.forEach((el) => { el.style.display = visible ? "" : "none"; });
    return els.length;
  },
  toggleAllShadows(visible) {
    const els = document.querySelectorAll("#christmasRoomSvg .obj-shadow");
    els.forEach((el) => { el.style.display = visible ? "" : "none"; });
    return els.length;
  },
  setShadowOpacity(assetId, opacity) {
    const els = document.querySelectorAll(`#christmasRoomSvg .obj-shadow[data-shadow-for="${assetId}"]`);
    els.forEach((el) => { el.style.opacity = String(opacity); });
    return els.length;
  },
  modeBackgroundOnly() {
    document.querySelectorAll("#christmasRoomSvg [data-asset-id]").forEach((el) => {
      el.style.display = el.dataset.assetId === "room_shell" ? "" : "none";
    });
    document.querySelectorAll("#christmasRoomSvg .obj-shadow").forEach((el) => { el.style.display = "none"; });
    ["layer-floor-lighting", "room-ambient-fx"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.style.display = "none";
    });
    return this.listAssets();
  },
  modeObjectsOnly() {
    document.querySelectorAll("#christmasRoomSvg [data-asset-id]").forEach((el) => {
      el.style.display = el.dataset.assetId === "room_shell" ? "none" : "";
    });
    return this.listAssets();
  },
  testHideInteractive() {
    this.resetAll();
    document.querySelectorAll('#christmasRoomSvg [data-interactive="true"]').forEach((el) => {
      el.style.display = "none";
      this.toggleShadow(el.dataset.assetId, false);
    });
    return this.listAssets();
  },
  testHideNonInteractive() {
    this.resetAll();
    document.querySelectorAll('#christmasRoomSvg [data-interactive="false"]').forEach((el) => {
      el.style.display = "none";
      this.toggleShadow(el.dataset.assetId, false);
    });
    return this.listAssets();
  },
  hideAsset(assetId) {
    const el = document.querySelector(`#christmasRoomSvg [data-asset-id="${assetId}"]`);
    if (el) {
      el.style.display = "none";
      this.toggleShadow(assetId, false);
    }
    return Boolean(el);
  },
  testMoveObject(assetId, dx = 40, dy = -20) {
    const el = document.querySelector(`#christmasRoomSvg [data-asset-id="${assetId}"]`);
    if (el) {
      el.setAttribute("transform", `translate(${dx} ${dy})`);
      document.querySelectorAll(`#christmasRoomSvg .obj-shadow[data-shadow-for="${assetId}"]`).forEach((sh) => {
        if (!el.contains(sh)) sh.setAttribute("transform", `translate(${dx} ${dy})`);
      });
    }
    return Boolean(el);
  },
  testIsolateAsset(assetId) {
    document.querySelectorAll("#christmasRoomSvg [data-asset-id]").forEach((el) => {
      el.style.display = el.dataset.assetId === assetId ? "" : "none";
    });
    document.querySelectorAll("#christmasRoomSvg .obj-shadow").forEach((sh) => {
      sh.style.display = sh.dataset.shadowFor === assetId ? "" : "none";
    });
    return true;
  },
  testToggleComponent(componentId, visible) {
    const el = document.getElementById(componentId);
    if (el) el.style.display = visible ? "" : "none";
    return Boolean(el);
  },
  resetAll() {
    document.querySelectorAll("#christmasRoomSvg [data-asset-id]").forEach((el) => {
      el.style.display = "";
      el.removeAttribute("transform");
    });
    document.querySelectorAll("#christmasRoomSvg .obj-shadow").forEach((sh) => {
      sh.style.display = "";
      sh.style.opacity = "";
      sh.removeAttribute("transform");
    });
    ["layer-floor-lighting", "room-ambient-fx"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.style.display = "";
    });
    return this.listAssets();
  }
};

buildModularChristmasRoom();
