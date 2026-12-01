(() => {
  const cfg = window.BIRTHDAY_CONFIG;
  if (!cfg) return;

  /* ==================== HELPERS ==================== */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function createPlaceholder(label) {
    const wrap = document.createElement("div");
    wrap.className = "polaroid-placeholder";
    wrap.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
        <circle cx="12" cy="13" r="4"/>
      </svg>
    `;
    const span = document.createElement("span");
    span.textContent = label || "Add your photo in config.js";
    wrap.appendChild(span);
    return wrap;
  }

  function renderPhotoInto(container, imageSrc, fallbackLabel) {
    container.innerHTML = "";
    if (imageSrc) {
      const img = document.createElement("img");
      img.src = imageSrc;
      img.alt = fallbackLabel || "Birthday memory";
      img.loading = "lazy";
      container.appendChild(img);
    } else {
      container.appendChild(createPlaceholder(fallbackLabel));
    }
  }

  /* ==================== POPULATE CONTENT ==================== */
  document.title = `Happy Birthday, ${cfg.recipientName}!`;
  $("#birthday-date").textContent = cfg.birthdayDate;
  $("#recipient-name").textContent = `${cfg.recipientName}!`;
  $("#hero-tagline").textContent = cfg.heroTagline;
  $("#footer-name").textContent = cfg.recipientName;
  $("#cake-subheading").textContent = cfg.cake.subheading;

  // Letter
  $("#letter-greeting").textContent = cfg.letter.greeting;
  const letterBody = $("#letter-body");
  cfg.letter.paragraphs.forEach((text) => {
    const p = document.createElement("p");
    p.textContent = text;
    letterBody.appendChild(p);
  });
  $("#letter-closing").textContent = cfg.letter.closing;
  $("#letter-signature").textContent = cfg.letter.signature;

  /* ==================== SCREEN NAVIGATION ==================== */
  const screens = $$(".screen");

  function showScreen(targetName) {
    screens.forEach((sec) => {
      const match = sec.dataset.screen === targetName;
      sec.hidden = !match;
      sec.classList.toggle("is-active", match);
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  $$("[data-target]").forEach((btn) => {
    btn.addEventListener("click", () => showScreen(btn.dataset.target));
  });

  /* ==================== CONFETTI ENGINE ==================== */
  const canvas = $("#confetti-canvas");
  const ctx = canvas.getContext("2d");
  let confettiPieces = [];
  let confettiAnimId = null;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  const CONFETTI_COLORS = ["#ffe14d", "#f5c518", "#2b6cb0", "#60a5fa", "#cbd5e1", "#ffffff"];

  function launchConfetti(count = 110, originY = 0.55) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      const speed = 6 + Math.random() * 10;
      confettiPieces.push({
        x: canvas.width * (0.25 + Math.random() * 0.5),
        y: canvas.height * originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        size: 6 + Math.random() * 6,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.2,
        life: 1,
      });
    }
    if (!confettiAnimId) {
      tickConfetti();
    }
  }

  function tickConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    confettiPieces = confettiPieces.filter((p) => p.life > 0.02 && p.y < canvas.height + 30);

    for (const p of confettiPieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.28;
      p.vx *= 0.99;
      p.rot += p.vRot;
      p.life -= 0.006;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.6);
      ctx.restore();
    }

    if (confettiPieces.length > 0) {
      confettiAnimId = requestAnimationFrame(tickConfetti);
    } else {
      confettiAnimId = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  /* ==================== ENVELOPE INTERACTION ==================== */
  const envelope = $("#envelope");
  const letterPaper = $("#letter-paper");
  const closeEnvelopeBtn = $("#close-envelope-btn");
  let envelopeOpenedOnce = false;

  function openEnvelope() {
    if (envelope.classList.contains("is-open")) return;
    envelope.classList.add("is-open");
    envelope.setAttribute("aria-expanded", "true");
    letterPaper.setAttribute("aria-hidden", "false");
    closeEnvelopeBtn.classList.remove("hidden");

    if (!envelopeOpenedOnce) {
      envelopeOpenedOnce = true;
      setTimeout(() => launchConfetti(45, 0.45), 320);
    }
  }

  function closeEnvelope() {
    envelope.classList.remove("is-open");
    envelope.setAttribute("aria-expanded", "false");
    letterPaper.setAttribute("aria-hidden", "true");
    closeEnvelopeBtn.classList.add("hidden");
  }

  envelope.addEventListener("click", openEnvelope);
  envelope.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openEnvelope();
    }
  });
  closeEnvelopeBtn.addEventListener("click", closeEnvelope);

  /* ==================== FLOWERS FOR YOU (3D ASCII SUNFLOWERS + RANDOM MINION POP-UP) ==================== */
  const flowersHeading = $("#flowers-heading");
  const flowersSubheading = $("#flowers-subheading");
  const bloomBtn = $("#bloom-btn");
  const asciiPlaceholder = $("#ascii-placeholder");
  const asciiCanvas = $("#ascii-canvas");
  const flowerNoteEl = $("#flower-note");
  const minionPopup = $("#minion-popup");
  const minionSpeech = $("#minion-speech");
  const popupMinionEl = $("#popup-minion");
  const pmGoggles = $("#pm-goggles");

  if (cfg.flowers) {
    flowersHeading.textContent = cfg.flowers.heading;
    flowersSubheading.textContent = cfg.flowers.subheading;
    bloomBtn.textContent = cfg.flowers.buttonText;
  }

  const MINIONS = [
    {
      name: "Bob",
      cls: "is-bob",
      eyes: [
        { big: false, green: true },
        { big: false, green: false },
      ],
      line: `Bello! Para tu, ${cfg.recipientName}!`,
    },
    {
      name: "Stuart",
      cls: "is-stuart",
      eyes: [{ big: true, green: false }],
      line: "Banana? Nope, sunflowers for you!",
    },
    {
      name: "Kevin",
      cls: "is-kevin",
      eyes: [
        { big: false, green: false },
        { big: false, green: false },
      ],
      line: "Happy Birthday! Tulaliloo ti amo!",
    },
  ];
  let lastMinionIdx = -1;

  function showRandomMinion() {
    let idx = Math.floor(Math.random() * MINIONS.length);
    if (idx === lastMinionIdx) {
      idx = (idx + 1) % MINIONS.length;
    }
    lastMinionIdx = idx;
    const m = MINIONS[idx];

    popupMinionEl.className = `popup-minion ${m.cls}`;
    minionSpeech.textContent = m.line;
    pmGoggles.innerHTML = "";
    m.eyes.forEach((eye) => {
      const eyeEl = document.createElement("div");
      eyeEl.className = `pm-eye${eye.big ? " is-big" : ""}`;
      const pupil = document.createElement("span");
      pupil.className = `pm-pupil${eye.green ? " is-green" : ""}`;
      eyeEl.appendChild(pupil);
      pmGoggles.appendChild(eyeEl);
    });

    // Restart pop-up animation cleanly
    minionPopup.classList.add("hidden");
    void minionPopup.offsetWidth;
    minionPopup.classList.remove("hidden");
  }

  const ASCII_RAMP = " .:-=+*#%@";
  const COLS = 84;
  const ROWS = 44;
  const CELL_W = 6.5;
  const CELL_H = 11.5;
  asciiCanvas.width = Math.round(COLS * CELL_W);
  asciiCanvas.height = Math.round(ROWS * CELL_H);
  const asciiCtx = asciiCanvas.getContext("2d");

  let flowerAnimId = null;
  let flowerStartTime = 0;
  let minionShown = false;

  const sparkles = Array.from({ length: 24 }, (_, i) => ({
    angle: (i / 24) * Math.PI * 2 + (i % 3) * 0.4,
    radius: 0.18 + (i % 5) * 0.18,
    phase: (i * 0.17) % 1,
    speed: 0.14 + (i % 4) * 0.035,
  }));

  function getBouquetColor(kind, shade) {
    if (kind === "stem") {
      if (shade > 0.65) return "#95d5b2";
      if (shade > 0.42) return "#52b788";
      return "#2d6a4f";
    }
    if (kind === "seed") {
      // Rich dark brown sunflower seed disk with golden-brown rim
      if (shade > 0.78) return "#b07d3b";
      if (shade > 0.52) return "#7f4f24";
      if (shade > 0.30) return "#583101";
      return "#3b200a";
    }
    if (kind === "ribbon") {
      if (shade > 0.68) return "#93c5fd";
      if (shade > 0.42) return "#3b82f6";
      return "#1d4ed8";
    }
    if (kind === "spark") {
      return shade > 0.55 ? "#fff9db" : "#ffe066";
    }
    // Bright golden sunflower petals
    if (shade > 0.80) return "#fff6b3";
    if (shade > 0.60) return "#ffe14d";
    if (shade > 0.40) return "#f5b700";
    return "#d98200";
  }

  function easeOutCubic(t) {
    const c = Math.max(0, Math.min(1, t));
    return 1 - Math.pow(1 - c, 3);
  }

  function easeOutBack(t) {
    const c = Math.max(0, Math.min(1, t));
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
  }

  function renderSunflowerFrame(now) {
    const elapsed = (now - flowerStartTime) / 1000;
    // Grow from nowhere over 4.6 seconds
    const totalProgress = Math.min(1, elapsed / 4.6);

    if (totalProgress >= 0.92 && !minionShown) {
      minionShown = true;
      const noteText = (cfg.flowers && cfg.flowers.note) || "Sunflowers for you.";
      flowerNoteEl.textContent = noteText;
      flowerNoteEl.classList.remove("hidden");
      bloomBtn.textContent = (cfg.flowers && cfg.flowers.replayButtonText) || "Grow Again (New Minion)";
      showRandomMinion();
      launchConfetti(65, 0.5);
    }

    const size = COLS * ROWS;
    const zBuf = new Float32Array(size).fill(-1e9);
    const charBuf = new Array(size).fill(" ");
    const colorBuf = new Array(size).fill("");

    // Gentle front-facing 3D sway
    const rotY = Math.sin(elapsed * 0.55) * 0.22;
    const rotX = 0.14 + Math.sin(elapsed * 0.4) * 0.03;
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);

    function plot3D(x, y, z, shade, kind) {
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;
      const y2 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;

      const dist = 4.1;
      const invZ = 1 / (dist - z2);
      // Shift slightly left (-3 cols) to give the popping-up Minion nice breathing room on the right
      const px = Math.round(COLS / 2 - 3 + x1 * invZ * 62);
      const py = Math.round(ROWS / 2 - y2 * invZ * 35 + 2);

      if (px < 0 || px >= COLS || py < 0 || py >= ROWS) return;
      const idx = py * COLS + px;
      if (z2 > zBuf[idx]) {
        zBuf[idx] = z2;
        const clamped = Math.max(0.08, Math.min(0.99, shade));
        if (kind === "spark") {
          charBuf[idx] = shade > 0.6 ? "+" : shade > 0.35 ? "*" : ".";
        } else {
          const ci = Math.floor(clamped * (ASCII_RAMP.length - 1));
          charBuf[idx] = ASCII_RAMP[ci];
        }
        colorBuf[idx] = getBouquetColor(kind, clamped);
      }
    }

    const TIE_Y = -0.80;
    const stemGrow = easeOutCubic(elapsed / 2.2);
    const leafGrow = easeOutCubic((elapsed - 0.9) / 1.8);
    const ribbonGrow = easeOutCubic((elapsed - 1.4) / 1.0);

    // 1. Draw a single 3D Sunflower + Curved Stem growing up from nowhere
    function drawSunflower(hx, hy, hz, maxScale, tiltZ, tiltY, headDelaySec) {
      // Stem grows from bottom (-1.42) up to head position (hx, hy, hz)
      const endX = -hx * 0.25;
      const endY = -1.42;
      const endZ = -hz * 0.22;
      const maxSteps = Math.floor(36 * stemGrow);

      for (let si = 0; si <= maxSteps; si++) {
        // u=0 is bottom end, u=1 is head base
        const tFromBottom = si / 36;
        let sx, sy, sz;
        if (tFromBottom <= 0.32) {
          const u = tFromBottom / 0.32;
          sx = endX * (1 - u);
          sy = endY + u * (TIE_Y - endY);
          sz = endZ * (1 - u);
        } else {
          const u = (tFromBottom - 0.32) / 0.68;
          const inv = 1 - u;
          const cx = hx * 0.45;
          const cy = (hy + TIE_Y) * 0.5;
          const cz = hz * 0.45;
          sx = 2 * inv * u * cx + u * u * hx;
          sy = inv * inv * TIE_Y + 2 * inv * u * cy + u * u * hy;
          sz = 2 * inv * u * cz + u * u * hz;
        }
        for (let a = 0; a < 6; a++) {
          const ang = (a / 6) * Math.PI * 2;
          const rStem = 0.048;
          plot3D(
            sx + Math.cos(ang) * rStem,
            sy,
            sz + Math.sin(ang) * rStem,
            0.48 + Math.cos(ang) * 0.22,
            "stem"
          );
        }
      }

      // Sunflower Head pops/grows from scale 0 -> maxScale!
      const headT = (elapsed - headDelaySec) / 1.45;
      if (headT <= 0) return;
      const headScale = maxScale * Math.max(0, easeOutBack(headT));
      if (headScale < 0.04) return;

      const cosTZ = Math.cos(tiltZ);
      const sinTZ = Math.sin(tiltZ);
      const cosTY = Math.cos(tiltY);
      const sinTY = Math.sin(tiltY);

      const placeFace = (lx, ly, lz, shade, kind) => {
        const sx = lx * headScale;
        const sy = ly * headScale;
        const sz = lz * headScale;
        // Tilt around Z then Y so each sunflower faces slightly outward like a bouquet
        const x1 = sx * cosTZ - sy * sinTZ;
        const y1 = sx * sinTZ + sy * cosTZ;
        const x2 = x1 * cosTY + sz * sinTY;
        const z2 = -x1 * sinTY + sz * cosTY;
        plot3D(hx + x2, hy + y1, hz + z2, shade, kind);
      };

      // A. Textured dark-brown seed center disk (dome facing forward +Z)
      const diskR = 0.38;
      for (let ri = 0; ri <= 10; ri++) {
        const rFrac = ri / 10;
        const r = rFrac * diskR;
        const pts = Math.max(1, Math.round(rFrac * 24));
        for (let ai = 0; ai < pts; ai++) {
          const ang = (ai / pts) * Math.PI * 2 + ri * 0.5;
          const lx = Math.cos(ang) * r;
          const ly = Math.sin(ang) * r;
          const lz = Math.sqrt(Math.max(0, 1 - rFrac * rFrac)) * 0.14;
          // Golden-brown rim around dark textured seeds
          const seedPattern = ((ai + ri) % 2 === 0 ? 0.12 : -0.06);
          const shade = rFrac > 0.82 ? 0.82 : 0.28 + (1 - rFrac) * 0.28 + seedPattern;
          placeFace(lx, ly, lz, shade, "seed");
        }
      }

      // B. Two overlapping rings of radiating golden-yellow sunflower petals (16 per ring)
      for (let layer = 0; layer < 2; layer++) {
        const numPetals = 16;
        const angleOff = layer * (Math.PI / numPetals);
        const zOff = layer === 0 ? 0.02 : -0.05;
        const lenScale = layer === 0 ? 0.52 : 0.58;

        for (let p = 0; p < numPetals; p++) {
          const baseAng = (p / numPetals) * Math.PI * 2 + angleOff;
          const cosA = Math.cos(baseAng);
          const sinA = Math.sin(baseAng);

          for (let ui = 0; ui <= 11; ui++) {
            const u = ui / 11; // 0 = near disk, 1 = pointed tip
            const rDist = diskR * 0.85 + u * lenScale;
            const halfW = Math.sin(u * Math.PI) * 0.115;
            const zCurve = zOff - Math.pow(u, 1.8) * 0.08;

            for (let vi = -3; vi <= 3; vi++) {
              const v = vi / 3;
              const lateral = v * halfW;
              const lx = cosA * rDist - sinA * lateral;
              const ly = sinA * rDist + cosA * lateral;
              const shade = 0.35 + u * 0.52 + (1 - Math.abs(v)) * 0.12 + (layer === 0 ? 0.06 : -0.1);
              placeFace(lx, ly, zCurve, shade, "petal");
            }
          }
        }
      }
    }

    // 2. Broad Green Leaves growing out from the tie knot
    if (leafGrow > 0.01) {
      const leafConfigs = [
        { dirX: -1.12, dirZ: -0.18, height: 1.32, width: 0.20 },
        { dirX: 1.12,  dirZ: -0.18, height: 1.32, width: 0.20 },
        { dirX: -0.72, dirZ: 0.20,  height: 0.98, width: 0.16 },
        { dirX: 0.72,  dirZ: 0.20,  height: 0.98, width: 0.16 },
        { dirX: 0.0,   dirZ: -0.32, height: 1.48, width: 0.22 },
      ];
      leafConfigs.forEach((lf) => {
        const steps = Math.floor(22 * leafGrow);
        for (let li = 0; li <= steps; li++) {
          const u = li / 22;
          const reach = Math.pow(u, 0.85);
          const lx = lf.dirX * reach;
          const ly = TIE_Y + Math.sin(u * Math.PI * 0.62) * lf.height;
          const lz = lf.dirZ * reach - u * 0.12;
          const w = Math.sin(u * Math.PI) * lf.width;
          for (let wi = -4; wi <= 4; wi++) {
            const v = wi / 4;
            plot3D(lx + v * w * 0.55, ly, lz + v * w * 0.75, 0.36 + u * 0.44 - Math.abs(v) * 0.12, "stem");
          }
        }
      });
    }

    // 3. Three Big Sunflowers arranged as a cohesive bouquet
    drawSunflower(0.0,   0.62, -0.05, 0.88,  0.0,   0.0,  1.6);
    drawSunflower(-0.76, 0.18,  0.14, 0.78,  0.18, -0.22, 2.2);
    drawSunflower(0.76,  0.18,  0.12, 0.78, -0.18,  0.22, 2.8);

    // 4. Denim-Blue Ribbon & Bow tying the bouquet together
    if (ribbonGrow > 0.01) {
      const rScale = ribbonGrow;
      for (let ry = -1; ry <= 1; ry++) {
        for (let a = 0; a < 24; a++) {
          const ang = (a / 24) * Math.PI * 2;
          plot3D(Math.cos(ang) * 0.18 * rScale, TIE_Y + ry * 0.055, Math.sin(ang) * 0.16 * rScale, 0.52 + Math.sin(ang) * 0.28, "ribbon");
        }
      }
      for (const side of [-1, 1]) {
        for (let bi = 0; bi <= 18; bi++) {
          const t = (bi / 18) * Math.PI * 2;
          const bx = side * (0.14 + Math.cos(t) * 0.22) * rScale;
          const by = TIE_Y + Math.sin(t) * 0.14 * rScale + 0.02;
          const bz = 0.18 + Math.sin(t) * 0.05;
          plot3D(bx, by, bz, 0.62 + Math.cos(t) * 0.22, "ribbon");
        }
        for (let ti = 0; ti <= 14; ti++) {
          const u = (ti / 14) * rScale;
          const tx = side * (0.06 + u * 0.34);
          const ty = TIE_Y - 0.04 - u * 0.48;
          const tz = 0.18 + Math.sin(u * Math.PI) * 0.06;
          plot3D(tx, ty, tz, 0.58 + (1 - u) * 0.2, "ribbon");
          plot3D(tx + side * 0.04, ty, tz, 0.45 + (1 - u) * 0.2, "ribbon");
        }
      }
    }

    // 5. Soft Golden Sparkles floating upward once sunflowers appear
    if (elapsed > 2.0) {
      const spAlpha = Math.min(1, (elapsed - 2.0) / 1.2);
      sparkles.forEach((sp) => {
        const prog = (elapsed * sp.speed + sp.phase) % 1;
        const sy = 0.35 + prog * 1.45;
        const sr = sp.radius * (0.7 + prog * 0.8);
        const sx = Math.cos(sp.angle + elapsed * 0.25) * sr * 1.5;
        const sz = Math.sin(sp.angle + elapsed * 0.25) * sr;
        const fade = Math.sin(prog * Math.PI) * spAlpha;
        if (fade > 0.18) {
          plot3D(sx, sy, sz, fade, "spark");
        }
      });
    }

    // Paint monospace ASCII grid onto dark terminal canvas
    asciiCtx.fillStyle = "#181a20";
    asciiCtx.fillRect(0, 0, asciiCanvas.width, asciiCanvas.height);
    asciiCtx.font = "600 11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"; /* taste-skill-ignore */
    asciiCtx.textBaseline = "top";

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const idx = r * COLS + c;
        const ch = charBuf[idx];
        if (ch === " ") continue;
        asciiCtx.fillStyle = colorBuf[idx] || "#ffe14d";
        asciiCtx.fillText(ch, c * CELL_W, r * CELL_H);
      }
    }

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      flowerAnimId = requestAnimationFrame(renderSunflowerFrame);
    }
  }

  function startSunflowerShader() {
    if (flowerAnimId) cancelAnimationFrame(flowerAnimId);
    asciiPlaceholder.classList.add("hidden");
    asciiCanvas.classList.remove("hidden");
    flowerNoteEl.classList.add("hidden");
    minionPopup.classList.add("hidden");
    minionShown = false;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      flowerStartTime = performance.now() - 5000;
      renderSunflowerFrame(performance.now());
      return;
    }

    flowerStartTime = performance.now();
    flowerAnimId = requestAnimationFrame(renderSunflowerFrame);
  }

  bloomBtn.addEventListener("click", startSunflowerShader);

  /* ==================== FLIP CARDS ==================== */
  const flipGrid = $("#flip-grid");
  const flipProgress = $("#flip-progress");
  const totalCards = cfg.flipCards.length;
  const openedSet = new Set();

  function updateFlipProgress() {
    flipProgress.textContent = `${openedSet.size} of ${totalCards} opened`;
  }
  updateFlipProgress();

  cfg.flipCards.forEach((card, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "flip-card";
    btn.setAttribute("aria-pressed", "false");
    btn.innerHTML = `
      <div class="flip-card-inner">
        <div class="flip-face flip-front">
          <span class="flip-tag"></span>
          <h3 class="flip-front-title"></h3>
          <span class="flip-tap-hint">Tap to flip</span>
        </div>
        <div class="flip-face flip-back">
          <p></p>
        </div>
      </div>
    `;

    btn.querySelector(".flip-tag").textContent = card.tag || "Note";
    btn.querySelector(".flip-front-title").textContent = card.frontTitle;
    btn.querySelector(".flip-back p").textContent = card.backText;

    btn.addEventListener("click", () => {
      const flipped = btn.classList.toggle("is-flipped");
      btn.setAttribute("aria-pressed", String(flipped));
      openedSet.add(idx);
      updateFlipProgress();
    });

    flipGrid.appendChild(btn);
  });

  /* ==================== PASSIVE AUTOPLAY MUSIC ==================== */
  const musicBtn = $("#music-toggle");
  const musicIcon = $("#music-icon");
  const musicArtist = $("#music-artist");
  const bgAudio = $("#bg-audio");

  $("#music-title").textContent = cfg.music.title;
  if (cfg.music.audioSrc) {
    bgAudio.src = cfg.music.audioSrc;
  }

  let isPlaying = false;
  let audioCtx = null;
  let chimeTimer = null;
  let userManuallyPaused = false;

  const MELODY = [
    [392.0, 0.35], [392.0, 0.25], [440.0, 0.55], [392.0, 0.55], [523.25, 0.55], [493.88, 1.0],
    [392.0, 0.35], [392.0, 0.25], [440.0, 0.55], [392.0, 0.55], [587.33, 0.55], [523.25, 1.0],
    [392.0, 0.35], [392.0, 0.25], [783.99, 0.55], [659.25, 0.55], [523.25, 0.55], [493.88, 0.55], [440.0, 0.9],
    [698.46, 0.35], [698.46, 0.25], [659.25, 0.55], [523.25, 0.55], [587.33, 0.55], [523.25, 1.2],
  ];

  function playMusicBoxNote(freq, duration) {
    if (!audioCtx || audioCtx.state !== "running") return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration + 0.35);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.4);
  }

  function startMusicBoxLoop(index = 0) {
    if (!isPlaying) return;
    const [freq, dur] = MELODY[index];
    playMusicBoxNote(freq, dur);
    const nextIdx = (index + 1) % MELODY.length;
    const delayMs = dur * 1000 + (nextIdx === 0 ? 1200 : 60);
    chimeTimer = setTimeout(() => startMusicBoxLoop(nextIdx), delayMs);
  }

  const ICON_PLAY = '<svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><path d="M2.5 1.75v8.5l7.5-4.25-7.5-4.25z"/></svg>';
  const ICON_PAUSE = '<svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><rect x="2" y="2" width="3" height="8" rx="0.8"/><rect x="7" y="2" width="3" height="8" rx="0.8"/></svg>';

  function setMusicState(playing, waitingForTap = false) {
    isPlaying = playing;
    musicBtn.classList.toggle("is-playing", playing);
    musicBtn.setAttribute("aria-pressed", String(playing));
    musicIcon.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
    if (playing) {
      musicArtist.textContent = cfg.music.audioSrc ? cfg.music.artist : "Playing birthday melody";
    } else if (waitingForTap) {
      musicArtist.textContent = "Tap anywhere to start";
    } else {
      musicArtist.textContent = "Paused";
    }
  }

  async function startMusic() {
    if (isPlaying || userManuallyPaused) return true;

    if (cfg.music.audioSrc) {
      try {
        await bgAudio.play();
        setMusicState(true);
        return true;
      } catch {
        setMusicState(false, true);
        return false;
      }
    }

    // Built-in Web Audio chime
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") {
      try {
        await audioCtx.resume();
      } catch {
        // Browser blocked before gesture
      }
    }
    if (audioCtx.state === "running") {
      setMusicState(true);
      startMusicBoxLoop(0);
      return true;
    }

    setMusicState(false, true);
    return false;
  }

  function pauseMusic() {
    setMusicState(false, false);
    if (cfg.music.audioSrc) {
      bgAudio.pause();
    } else {
      clearTimeout(chimeTimer);
    }
  }

  musicBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (isPlaying) {
      userManuallyPaused = true;
      pauseMusic();
    } else {
      userManuallyPaused = false;
      startMusic();
    }
  });

  // Try passive autoplay immediately on load; if blocked, start on first user tap/key anywhere
  startMusic().then((started) => {
    if (started) return;
    const startOnGesture = async () => {
      if (userManuallyPaused || isPlaying) return;
      const ok = await startMusic();
      if (ok) {
        document.removeEventListener("pointerdown", startOnGesture);
        document.removeEventListener("keydown", startOnGesture);
      }
    };
    document.addEventListener("pointerdown", startOnGesture, { passive: true });
    document.addEventListener("keydown", startOnGesture, { passive: true });
  });

  /* ==================== BIRTHDAY CAKE & CANDLES ==================== */
  const candles = $$(".candle");
  const blowAllBtn = $("#blow-all-btn");
  const micBlowBtn = $("#mic-blow-btn");
  const wishContinueBtn = $("#wish-continue-btn");
  const relightBtn = $("#relight-btn");
  const wishBanner = $("#wish-banner");
  const micHint = $("#mic-hint");

  let micStream = null;
  let micRaf = null;

  function stopMic() {
    if (micRaf) cancelAnimationFrame(micRaf);
    micRaf = null;
    if (micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
    }
    micHint.classList.add("hidden");
  }

  function checkAllBlown() {
    const anyLit = candles.some((c) => c.dataset.lit === "true");
    if (!anyLit) {
      stopMic();
      wishBanner.textContent = cfg.cake.wishMessage;
      wishBanner.classList.remove("hidden");
      blowAllBtn.classList.add("hidden");
      micBlowBtn.classList.add("hidden");
      wishContinueBtn.classList.remove("hidden");
      relightBtn.classList.remove("hidden");
      launchConfetti(140, 0.55);
    }
  }

  function extinguishCandle(candle) {
    if (candle.dataset.lit === "false") return;
    candle.dataset.lit = "false";
    candle.classList.add("just-blown");
    setTimeout(() => candle.classList.remove("just-blown"), 950);
    checkAllBlown();
  }

  candles.forEach((candle) => {
    candle.addEventListener("click", () => extinguishCandle(candle));
  });

  function blowAllCandles() {
    candles.forEach((candle, i) => {
      setTimeout(() => extinguishCandle(candle), i * 85);
    });
  }

  blowAllBtn.addEventListener("click", blowAllCandles);

  relightBtn.addEventListener("click", () => {
    candles.forEach((c) => {
      c.dataset.lit = "true";
      c.classList.remove("just-blown");
    });
    wishBanner.classList.add("hidden");
    wishContinueBtn.classList.add("hidden");
    relightBtn.classList.add("hidden");
    blowAllBtn.classList.remove("hidden");
    micBlowBtn.classList.remove("hidden");
  });

  micBlowBtn.addEventListener("click", async () => {
    if (micStream) {
      stopMic();
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      micHint.textContent = "Microphone isn't supported in this browser — tap the candles or use the button!";
      micHint.classList.remove("hidden");
      return;
    }
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctxMic = new (window.AudioContext || window.webkitAudioContext)();
      const source = ctxMic.createMediaStreamSource(micStream);
      const analyser = ctxMic.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      micHint.textContent = "Listening... blow gently into your microphone.";
      micHint.classList.remove("hidden");

      const listen = () => {
        if (!micStream) return;
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((sum, v) => sum + v, 0) / data.length;
        if (avg > 42) {
          blowAllCandles();
          ctxMic.close();
          return;
        }
        micRaf = requestAnimationFrame(listen);
      };
      listen();
    } catch {
      micHint.textContent = "Microphone access was declined — no worries, tap the candles to blow them out!";
      micHint.classList.remove("hidden");
    }
  });
})();
