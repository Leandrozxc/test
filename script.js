(() => {
  const cfg = window.BIRTHDAY_CONFIG;
  if (!cfg) return;

  /* ==================== HELPERS ==================== */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const srAnnouncer = $("#sr-announcer");

  function announce(message) {
    if (!srAnnouncer || !message) return;
    srAnnouncer.textContent = "";
    requestAnimationFrame(() => {
      srAnnouncer.textContent = message;
    });
  }

  /* ==================== POPULATE CONTENT ==================== */
  document.title = `Happy Birthday, ${cfg.recipientName}!`;
  $("#birthday-date").textContent = cfg.birthdayDate;
  $("#recipient-name").textContent = `${cfg.recipientName}!`;
  $("#hero-tagline").textContent = cfg.heroTagline;
  $("#footer-name").textContent = cfg.recipientName;
  $("#cake-subheading").textContent = cfg.cake.subheading;

  /* ==================== 10-SECOND MINION PREP & CAKE DELIVERY INTRO ==================== */
  const introLoader = $("#intro-loader");
  const loaderMessage = $("#loader-message");
  const loaderFill = $("#loader-fill");
  const loaderTrack = $("#loader-track");
  const loaderSub = $("#loader-sub");
  const loaderEnterBtn = $("#loader-enter-btn");
  const loaderPrepMinion = $("#loader-prep-minion");
  const deliveryRunner = $("#delivery-runner");
  const cakeWrapperEl = $("#cake-wrapper");
  let onIntroComplete = () => {};

  if (introLoader) {
    document.body.classList.add("is-loading");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const TOTAL_INTRO_MS = reducedMotion ? 1200 : 10000;
    const DELIVERY_START_MS = reducedMotion ? 400 : 7600;

    const PREP_STEPS = [
      { at: 0, text: "Bello! Minions are arranging the birthday party..." },
      { at: 2000, text: "Inflating yellow balloons and hanging streamers..." },
      { at: 4000, text: "Sealing your birthday letter with wax..." },
      { at: 6000, text: "Lighting all five birthday candles..." },
      { at: 7600, text: "Careful! A Minion is delivering your cake!" },
    ];

    const introStart = performance.now();
    let deliveryStarted = false;
    let lastStepIdx = -1;
    let introDismissed = false;

    function dismissIntro() {
      if (introDismissed) return;
      introDismissed = true;
      // Start music directly inside this user click gesture so iOS Safari & Chrome allow audio immediately
      onIntroComplete();

      introLoader.classList.add("is-done");
      document.body.classList.remove("is-loading");
      if (cakeWrapperEl) {
        cakeWrapperEl.classList.add("just-delivered");
        setTimeout(() => cakeWrapperEl.classList.remove("just-delivered"), 650);
      }
      setTimeout(() => {
        introLoader.classList.add("hidden");
      }, 500);
      announce("Your birthday cake has arrived! Use the microphone button to blow out the candles.");
    }

    function showEnterButton() {
      if (loaderMessage) loaderMessage.textContent = "Everything is ready! Your cake has arrived!";
      if (loaderTrack) loaderTrack.classList.add("hidden");
      if (loaderSub) loaderSub.textContent = "Tap below to open your surprise with music";
      if (loaderEnterBtn) {
        loaderEnterBtn.classList.remove("hidden");
        loaderEnterBtn.focus({ preventScroll: true });
      } else {
        dismissIntro();
      }
    }

    if (loaderEnterBtn) {
      loaderEnterBtn.addEventListener("click", dismissIntro);
    }

    function tickIntro(now) {
      const elapsed = now - introStart;
      const pct = Math.min(100, (elapsed / TOTAL_INTRO_MS) * 100);
      if (loaderFill) loaderFill.style.width = `${pct.toFixed(1)}%`;

      if (!reducedMotion) {
        for (let i = PREP_STEPS.length - 1; i >= 0; i--) {
          if (elapsed >= PREP_STEPS[i].at) {
            if (i !== lastStepIdx) {
              lastStepIdx = i;
              if (loaderMessage) loaderMessage.textContent = PREP_STEPS[i].text;
            }
            break;
          }
        }
      } else if (lastStepIdx === -1) {
        lastStepIdx = 0;
        if (loaderMessage) loaderMessage.textContent = "A Minion is delivering your birthday cake!";
      }

      if (!deliveryStarted && elapsed >= DELIVERY_START_MS) {
        deliveryStarted = true;
        if (loaderPrepMinion) loaderPrepMinion.classList.add("hidden");
        if (deliveryRunner) {
          deliveryRunner.classList.remove("hidden");
          void deliveryRunner.offsetWidth;
          deliveryRunner.classList.add("is-delivering");
        }
      }

      if (elapsed < TOTAL_INTRO_MS) {
        requestAnimationFrame(tickIntro);
      } else {
        showEnterButton();
      }
    }

    requestAnimationFrame(tickIntro);
  }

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
  const storyPips = $$(".story-pip");
  const SCREEN_ORDER = ["wish", "letter", "flowers", "notes"];
  let activeScreenName = "wish";
  let isTransitioning = false;
  let onWishLeave = () => { };
  let onFlowersEnter = () => { };
  let onFlowersLeave = () => { };
  let canLeaveFlowersViaNext = () => true;
  let isNavigatingFromFlowers = false;

  function updateStoryProgress(targetName) {
    const activeIdx = SCREEN_ORDER.indexOf(targetName);
    storyPips.forEach((pip, idx) => {
      pip.classList.toggle("is-current", idx === activeIdx);
      pip.classList.toggle("is-done", idx < activeIdx);
    });
  }
  updateStoryProgress(activeScreenName);

  const SCREEN_LABELS = {
    wish: "Make a Wish",
    letter: "Birthday Letter",
    flowers: "Sunflowers For You",
    notes: "Reasons I Appreciate You",
  };

  function activateScreen(targetName) {
    const leavingWish = activeScreenName === "wish" && targetName !== "wish";
    const leavingFlowers = activeScreenName === "flowers" && targetName !== "flowers";
    const enteringFlowers = targetName === "flowers";

    if (leavingWish) {
      onWishLeave();
    }

    if (leavingFlowers) {
      onFlowersLeave();
      document.body.classList.remove("is-flowers-fullscreen");
    }

    let activeSectionEl = null;
    screens.forEach((sec) => {
      const match = sec.dataset.screen === targetName;
      sec.classList.remove("is-exiting");
      sec.hidden = !match;
      sec.classList.toggle("is-active", match);
      if (match) activeSectionEl = sec;
    });

    activeScreenName = targetName;
    updateStoryProgress(targetName);
    announce(`Now viewing: ${SCREEN_LABELS[targetName] || targetName}`);

    if (enteringFlowers) {
      document.body.classList.add("is-flowers-fullscreen");
      isNavigatingFromFlowers = false;
      onFlowersEnter();
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (activeSectionEl) {
      const heading = activeSectionEl.querySelector("h1[tabindex], h2[tabindex]");
      if (heading) {
        heading.focus({ preventScroll: true });
      }
    }
  }

  function showScreen(targetName) {
    if (!targetName || targetName === activeScreenName || isTransitioning) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const currentSec = screens.find((s) => s.dataset.screen === activeScreenName);

    if (reducedMotion || !currentSec || activeScreenName === "flowers") {
      activateScreen(targetName);
      return;
    }

    isTransitioning = true;
    currentSec.classList.add("is-exiting");
    setTimeout(() => {
      activateScreen(targetName);
      isTransitioning = false;
    }, 180);
  }

  $$("[data-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.id === "flowers-next-btn") {
        if (!canLeaveFlowersViaNext() || isNavigatingFromFlowers) return;
        isNavigatingFromFlowers = true;
      }
      showScreen(btn.dataset.target);
    });
  });

  /* ==================== CONFETTI ENGINE ==================== */
  const canvas = $("#confetti-canvas");
  const ctx = canvas.getContext("2d");
  let confettiPieces = [];
  let confettiAnimId = null;

  let confettiResizeTimer = null;
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener("resize", () => {
    clearTimeout(confettiResizeTimer);
    confettiResizeTimer = setTimeout(resizeCanvas, 150);
  });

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
  const letterHint = $("#letter-hint");
  const letterContinueBtn = $("#letter-continue-btn");
  let envelopeOpenedOnce = false;

  function openEnvelope() {
    if (envelope.classList.contains("is-open")) return;
    envelope.classList.add("is-open");
    envelope.setAttribute("aria-expanded", "true");
    letterPaper.setAttribute("aria-hidden", "false");
    closeEnvelopeBtn.classList.remove("hidden");

    if (letterHint) {
      letterHint.textContent = "Take your time reading. Continue when you're ready.";
    }
    if (letterContinueBtn) {
      letterContinueBtn.classList.remove("btn-secondary");
      letterContinueBtn.classList.add("btn-primary");
    }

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

    if (letterHint) {
      letterHint.textContent = "Tap the blue wax seal to unfold your letter.";
    }
    if (letterContinueBtn) {
      letterContinueBtn.classList.remove("btn-primary");
      letterContinueBtn.classList.add("btn-secondary");
    }
  }

  envelope.addEventListener("click", openEnvelope);
  envelope.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openEnvelope();
    }
  });
  closeEnvelopeBtn.addEventListener("click", closeEnvelope);

  /* ==================== FLOWERS FOR YOU (FULL-SCREEN 3D ASCII SUNFLOWERS + MINION POP-UP) ==================== */
  const flowersHeading = $("#flowers-heading");
  const flowersSubheading = $("#flowers-subheading");
  const bloomBtn = $("#bloom-btn");
  const replayFlowersBtn = $("#replay-flowers-btn");
  const flowersNextBtn = $("#flowers-next-btn");
  const flowersCompleteBar = $("#flowers-complete-bar");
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
    replayFlowersBtn.textContent = cfg.flowers.replayButtonText || "Grow Again (New Minion)";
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

    minionPopup.classList.add("hidden");
    void minionPopup.offsetWidth;
    minionPopup.classList.remove("hidden");
  }

  const ASCII_RAMP = " .:-=+*#%@";
  const asciiCtx = asciiCanvas.getContext("2d");

  // Responsive grid & reusable render buffers (no per-frame allocation)
  let gridCols = 84;
  let gridRows = 44;
  let cellW = 7.5;
  let cellH = 13;
  let gridFontPx = 12;
  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let zBuf = new Float32Array(gridCols * gridRows);
  let charBuf = new Array(gridCols * gridRows).fill(" ");
  let colorBuf = new Array(gridCols * gridRows).fill("");

  // Explicit lifecycle state machine: idle -> generating -> settling -> complete
  let flowerState = "idle";
  let flowerAnimId = null;
  let flowerStartTime = 0;
  let settleStartElapsed = 0;
  let lastRenderedElapsed = 0;
  let pausedAt = null;
  let resizeTimer = null;
  let activeArrangement = null;

  const SETTLE_DURATION = 1.2;

  const sparkles = Array.from({ length: 42 }, (_, i) => ({
    xNorm: ((i * 0.237) % 1) * 2 - 1,
    phase: (i * 0.137) % 1,
    speed: 0.14 + (i % 5) * 0.03,
    zOff: ((i % 7) - 3) * 0.12,
  }));

  function buildArrangement(vw, vh) {
    // Choose flower count, positions, and timing intentionally for phone, tablet, or desktop
    if (vw < 600) {
      // Portrait phone: 5 distinct sunflowers arranged vertically/diagonally across the tall viewport
      return {
        dist: 4.8,
        scaleX: 0.42,
        scaleY: 0.25,
        tieY: -1.18,
        hasRibbon: true,
        flowers: [
          { hx: 0.0, hy: 0.58, hz: 0.04, scale: 0.64, tiltZ: 0.0, tiltY: 0.0, stemDelay: 0.0, stemDur: 1.45, headDelay: 1.1, headDur: 1.1, tied: true },
          { hx: -0.78, hy: 0.02, hz: 0.14, scale: 0.56, tiltZ: 0.16, tiltY: -0.16, stemDelay: 0.15, stemDur: 1.45, headDelay: 1.55, headDur: 1.1, tied: true },
          { hx: 0.78, hy: 0.0, hz: 0.12, scale: 0.56, tiltZ: -0.16, tiltY: 0.16, stemDelay: 0.25, stemDur: 1.45, headDelay: 2.0, headDur: 1.1, tied: true },
          { hx: -0.68, hy: 1.24, hz: -0.22, scale: 0.50, tiltZ: 0.12, tiltY: -0.10, stemDelay: 0.35, stemDur: 1.55, headDelay: 2.45, headDur: 1.05, tied: true },
          { hx: 0.70, hy: 1.18, hz: -0.20, scale: 0.50, tiltZ: -0.12, tiltY: 0.10, stemDelay: 0.45, stemDur: 1.55, headDelay: 2.85, headDur: 1.05, tied: true },
        ],
        leaves: [
          { baseX: 0, dirX: -1.05, dirZ: -0.16, height: 1.35, width: 0.20 },
          { baseX: 0, dirX: 1.05, dirZ: -0.16, height: 1.35, width: 0.20 },
          { baseX: 0, dirX: -0.68, dirZ: 0.20, height: 1.02, width: 0.16 },
          { baseX: 0, dirX: 0.68, dirZ: 0.20, height: 1.02, width: 0.16 },
          { baseX: 0, dirX: 0.0, dirZ: -0.30, height: 1.50, width: 0.22 },
        ],
      };
    }

    if (vw < 1024) {
      // Tablet: 7 distinct sunflowers spanning the wider frame
      return {
        dist: 4.8,
        scaleX: 0.31,
        scaleY: 0.27,
        tieY: -1.08,
        hasRibbon: true,
        flowers: [
          { hx: 0.0, hy: 0.78, hz: 0.02, scale: 0.66, tiltZ: 0.0, tiltY: 0.0, stemDelay: 0.0, stemDur: 1.4, headDelay: 1.05, headDur: 1.1, tied: true },
          { hx: -0.92, hy: 0.14, hz: 0.14, scale: 0.58, tiltZ: 0.16, tiltY: -0.18, stemDelay: 0.12, stemDur: 1.4, headDelay: 1.5, headDur: 1.1, tied: true },
          { hx: 0.92, hy: 0.12, hz: 0.12, scale: 0.58, tiltZ: -0.16, tiltY: 0.18, stemDelay: 0.22, stemDur: 1.4, headDelay: 1.9, headDur: 1.1, tied: true },
          { hx: -1.85, hy: 0.92, hz: -0.20, scale: 0.56, tiltZ: 0.18, tiltY: -0.14, stemDelay: 0.32, stemDur: 1.5, headDelay: 2.3, headDur: 1.05, tied: false, rootX: -1.50 },
          { hx: 1.85, hy: 0.90, hz: -0.20, scale: 0.56, tiltZ: -0.18, tiltY: 0.14, stemDelay: 0.42, stemDur: 1.5, headDelay: 2.65, headDur: 1.05, tied: false, rootX: 1.50 },
          { hx: -1.70, hy: -0.28, hz: 0.22, scale: 0.48, tiltZ: 0.20, tiltY: -0.16, stemDelay: 0.50, stemDur: 1.35, headDelay: 2.95, headDur: 1.0, tied: false, rootX: -1.45 },
          { hx: 1.70, hy: -0.26, hz: 0.20, scale: 0.48, tiltZ: -0.20, tiltY: 0.16, stemDelay: 0.58, stemDur: 1.35, headDelay: 3.25, headDur: 1.0, tied: false, rootX: 1.45 },
        ],
        leaves: [
          { baseX: 0, dirX: -1.05, dirZ: -0.18, height: 1.32, width: 0.20 },
          { baseX: 0, dirX: 1.05, dirZ: -0.18, height: 1.32, width: 0.20 },
          { baseX: 0, dirX: 0.0, dirZ: -0.32, height: 1.45, width: 0.22 },
          { baseX: -1.35, dirX: -0.82, dirZ: -0.12, height: 1.10, width: 0.18 },
          { baseX: 1.35, dirX: 0.82, dirZ: -0.12, height: 1.10, width: 0.18 },
        ],
      };
    }

    // Desktop (>1024px): 9 distinct sunflowers with clear breathing room across the full widescreen canvas
    return {
      dist: 4.8,
      scaleX: 0.23,
      scaleY: 0.28,
      tieY: -1.02,
      hasRibbon: true,
      flowers: [
        // Central hero tied bouquet
        { hx: 0.0, hy: 0.88, hz: 0.02, scale: 0.66, tiltZ: 0.0, tiltY: 0.0, stemDelay: 0.0, stemDur: 1.35, headDelay: 1.0, headDur: 1.1, tied: true },
        { hx: -0.95, hy: 0.18, hz: 0.14, scale: 0.58, tiltZ: 0.16, tiltY: -0.18, stemDelay: 0.12, stemDur: 1.35, headDelay: 1.4, headDur: 1.1, tied: true },
        { hx: 0.95, hy: 0.18, hz: 0.12, scale: 0.58, tiltZ: -0.16, tiltY: 0.18, stemDelay: 0.20, stemDur: 1.35, headDelay: 1.8, headDur: 1.1, tied: true },
        // Left flanking meadow cluster
        { hx: -2.05, hy: 0.98, hz: -0.20, scale: 0.60, tiltZ: 0.14, tiltY: -0.12, stemDelay: 0.30, stemDur: 1.45, headDelay: 2.15, headDur: 1.05, tied: false, rootX: -1.85 },
        { hx: -3.05, hy: 0.24, hz: -0.08, scale: 0.54, tiltZ: 0.20, tiltY: -0.18, stemDelay: 0.42, stemDur: 1.45, headDelay: 2.5, headDur: 1.05, tied: false, rootX: -2.60 },
        { hx: -1.85, hy: -0.32, hz: 0.22, scale: 0.48, tiltZ: 0.18, tiltY: -0.14, stemDelay: 0.50, stemDur: 1.3, headDelay: 2.85, headDur: 1.0, tied: false, rootX: -1.75 },
        // Right flanking meadow cluster
        { hx: 2.05, hy: 0.96, hz: -0.20, scale: 0.60, tiltZ: -0.14, tiltY: 0.12, stemDelay: 0.35, stemDur: 1.45, headDelay: 2.3, headDur: 1.05, tied: false, rootX: 1.85 },
        { hx: 3.05, hy: 0.26, hz: -0.08, scale: 0.54, tiltZ: -0.20, tiltY: 0.18, stemDelay: 0.48, stemDur: 1.45, headDelay: 2.7, headDur: 1.05, tied: false, rootX: 2.60 },
        { hx: 1.85, hy: -0.30, hz: 0.20, scale: 0.48, tiltZ: -0.18, tiltY: 0.14, stemDelay: 0.56, stemDur: 1.3, headDelay: 3.05, headDur: 1.0, tied: false, rootX: 1.75 },
      ],
      leaves: [
        { baseX: 0, dirX: -1.10, dirZ: -0.18, height: 1.32, width: 0.20 },
        { baseX: 0, dirX: 1.10, dirZ: -0.18, height: 1.32, width: 0.20 },
        { baseX: 0, dirX: 0.0, dirZ: -0.32, height: 1.42, width: 0.22 },
        { baseX: -1.90, dirX: -0.95, dirZ: -0.14, height: 1.18, width: 0.20 },
        { baseX: -1.90, dirX: 0.72, dirZ: 0.16, height: 0.92, width: 0.16 },
        { baseX: 1.90, dirX: 0.95, dirZ: -0.14, height: 1.18, width: 0.20 },
        { baseX: 1.90, dirX: -0.72, dirZ: 0.16, height: 0.92, width: 0.16 },
      ],
    };
  }

  function setupFlowerGrid() {
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (viewW < 520) {
      gridFontPx = 11;
      cellW = 6.8;
      cellH = 12;
    } else if (viewW < 960) {
      gridFontPx = 12;
      cellW = 7.4;
      cellH = 13;
    } else {
      gridFontPx = 13;
      cellW = 8.0;
      cellH = 14;
    }

    const nextCols = Math.max(42, Math.min(180, Math.floor(viewW / cellW)));
    const nextRows = Math.max(28, Math.min(92, Math.floor(viewH / cellH)));

    asciiCanvas.width = Math.round(viewW * dpr);
    asciiCanvas.height = Math.round(viewH * dpr);
    asciiCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (nextCols !== gridCols || nextRows !== gridRows) {
      gridCols = nextCols;
      gridRows = nextRows;
      const size = gridCols * gridRows;
      zBuf = new Float32Array(size);
      charBuf = new Array(size);
      colorBuf = new Array(size);
    }

    activeArrangement = buildArrangement(viewW, viewH);
  }

  function getBouquetColor(kind, shade) {
    if (kind === "stem") {
      if (shade > 0.65) return "#95d5b2";
      if (shade > 0.42) return "#52b788";
      return "#2d6a4f";
    }
    if (kind === "seed") {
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

  function setNextButtonEnabled(enabled) {
    if (enabled) {
      flowersNextBtn.disabled = false;
      flowersNextBtn.removeAttribute("aria-hidden");
      flowersNextBtn.classList.remove("hidden");
    } else {
      flowersNextBtn.disabled = true;
      flowersNextBtn.setAttribute("aria-hidden", "true");
      flowersNextBtn.classList.add("hidden");
    }
  }

  function hideCompletionUI() {
    flowersCompleteBar.classList.add("hidden");
    minionPopup.classList.add("hidden");
    setNextButtonEnabled(false);
  }

  function revealCompletionUI() {
    const noteText = (cfg.flowers && cfg.flowers.note) || "Sunflowers for you.";
    flowerNoteEl.textContent = noteText;
    flowersCompleteBar.classList.remove("hidden");
    setNextButtonEnabled(true);
    showRandomMinion();
    launchConfetti(70, 0.5);
    announce("Sunflowers finished growing. You can now continue to the next screen.");
  }

  function paintEmptyCanvas() {
    asciiCtx.fillStyle = "#14171d";
    asciiCtx.fillRect(0, 0, viewW, viewH);
  }

  function drawSunflowerScene(elapsed, settleProgress) {
    if (!activeArrangement) setupFlowerGrid();
    const layout = activeArrangement;

    zBuf.fill(-1e9);
    charBuf.fill(" ");
    colorBuf.fill("");

    // Gentle sway during growth, easing smoothly to a calm, balanced rest during settling
    const swayDamp = 1 - easeOutCubic(settleProgress);
    const rotY = Math.sin(elapsed * 0.52) * 0.16 * swayDamp;
    const rotX = 0.12 + Math.sin(elapsed * 0.38) * 0.025 * swayDamp;
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);

    const projX = gridCols * layout.scaleX * layout.dist * 0.72;
    const projY = gridRows * layout.scaleY * layout.dist * 0.78;
    const centerCol = gridCols / 2;
    const centerRow = gridRows / 2 + (viewW < 600 ? 2 : 3);

    function plot3D(x, y, z, shade, kind) {
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;
      const y2 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;

      const invZ = 1 / (layout.dist - z2);
      const px = Math.round(centerCol + x1 * invZ * projX);
      const py = Math.round(centerRow - y2 * invZ * projY);

      if (px < 0 || px >= gridCols || py < 0 || py >= gridRows) return;
      const idx = py * gridCols + px;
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

    const TIE_Y = layout.tieY;
    const leafGrow = easeOutCubic((elapsed - 0.7) / 1.8);
    const ribbonGrow = easeOutCubic((elapsed - 1.2) / 1.0);

    function drawSingleSunflower(f) {
      const stemGrow = easeOutCubic((elapsed - f.stemDelay) / f.stemDur);
      if (stemGrow <= 0) return;

      const endY = TIE_Y - 0.68;
      const rootX = f.tied ? -f.hx * 0.24 : (f.rootX ?? f.hx * 0.85);
      const rootZ = f.tied ? -f.hz * 0.22 : f.hz;
      const maxSteps = Math.floor(32 * stemGrow);

      for (let si = 0; si <= maxSteps; si++) {
        const tFromBottom = si / 32;
        let sx, sy, sz;
        if (f.tied) {
          if (tFromBottom <= 0.30) {
            const u = tFromBottom / 0.30;
            sx = rootX * (1 - u);
            sy = endY + u * (TIE_Y - endY);
            sz = rootZ * (1 - u);
          } else {
            const u = (tFromBottom - 0.30) / 0.70;
            const inv = 1 - u;
            const cx = f.hx * 0.45;
            const cy = (f.hy + TIE_Y) * 0.5;
            const cz = f.hz * 0.45;
            sx = 2 * inv * u * cx + u * u * f.hx;
            sy = inv * inv * TIE_Y + 2 * inv * u * cy + u * u * f.hy;
            sz = 2 * inv * u * cz + u * u * f.hz;
          }
        } else {
          const inv = 1 - tFromBottom;
          const cx = (rootX + f.hx) * 0.5 + (f.hx < 0 ? -0.15 : 0.15);
          const cy = (endY + f.hy) * 0.5;
          sx = inv * inv * rootX + 2 * inv * tFromBottom * cx + tFromBottom * tFromBottom * f.hx;
          sy = inv * inv * endY + 2 * inv * tFromBottom * cy + tFromBottom * tFromBottom * f.hy;
          sz = rootZ + (f.hz - rootZ) * tFromBottom;
        }

        for (let a = 0; a < 5; a++) {
          const ang = (a / 5) * Math.PI * 2;
          const rStem = 0.045;
          plot3D(
            sx + Math.cos(ang) * rStem,
            sy,
            sz + Math.sin(ang) * rStem,
            0.48 + Math.cos(ang) * 0.22,
            "stem"
          );
        }
      }

      const headT = (elapsed - f.headDelay) / f.headDur;
      if (headT <= 0) return;
      const headScale = f.scale * Math.max(0, easeOutBack(headT));
      if (headScale < 0.04) return;

      const cosTZ = Math.cos(f.tiltZ);
      const sinTZ = Math.sin(f.tiltZ);
      const cosTY = Math.cos(f.tiltY);
      const sinTY = Math.sin(f.tiltY);

      const placeFace = (lx, ly, lz, shade, kind) => {
        const sx = lx * headScale;
        const sy = ly * headScale;
        const sz = lz * headScale;
        const x1 = sx * cosTZ - sy * sinTZ;
        const y1 = sx * sinTZ + sy * cosTZ;
        const x2 = x1 * cosTY + sz * sinTY;
        const z2 = -x1 * sinTY + sz * cosTY;
        plot3D(f.hx + x2, f.hy + y1, f.hz + z2, shade, kind);
      };

      // Textured dark-brown seed center disk
      const diskR = 0.37;
      for (let ri = 0; ri <= 9; ri++) {
        const rFrac = ri / 9;
        const r = rFrac * diskR;
        const pts = Math.max(1, Math.round(rFrac * 22));
        for (let ai = 0; ai < pts; ai++) {
          const ang = (ai / pts) * Math.PI * 2 + ri * 0.5;
          const lx = Math.cos(ang) * r;
          const ly = Math.sin(ang) * r;
          const lz = Math.sqrt(Math.max(0, 1 - rFrac * rFrac)) * 0.14;
          const seedPattern = (ai + ri) % 2 === 0 ? 0.12 : -0.06;
          const shade = rFrac > 0.82 ? 0.82 : 0.28 + (1 - rFrac) * 0.28 + seedPattern;
          placeFace(lx, ly, lz, shade, "seed");
        }
      }

      // Two overlapping rings of radiating golden-yellow petals (16 per ring)
      const shimmerBoost = settleProgress > 0 ? Math.sin(settleProgress * Math.PI) * 0.10 : 0;
      for (let layer = 0; layer < 2; layer++) {
        const numPetals = 16;
        const angleOff = layer * (Math.PI / numPetals);
        const zOff = layer === 0 ? 0.02 : -0.05;
        const lenScale = layer === 0 ? 0.50 : 0.56;

        for (let p = 0; p < numPetals; p++) {
          const baseAng = (p / numPetals) * Math.PI * 2 + angleOff;
          const cosA = Math.cos(baseAng);
          const sinA = Math.sin(baseAng);

          for (let ui = 0; ui <= 10; ui++) {
            const u = ui / 10;
            const rDist = diskR * 0.85 + u * lenScale;
            const halfW = Math.sin(u * Math.PI) * 0.115;
            const zCurve = zOff - Math.pow(u, 1.8) * 0.08;

            for (let vi = -3; vi <= 3; vi++) {
              const v = vi / 3;
              const lateral = v * halfW;
              const lx = cosA * rDist - sinA * lateral;
              const ly = sinA * rDist + cosA * lateral;
              const shade = 0.35 + u * 0.52 + (1 - Math.abs(v)) * 0.12 + (layer === 0 ? 0.06 : -0.1) + shimmerBoost;
              placeFace(lx, ly, zCurve, shade, "petal");
            }
          }
        }
      }
    }

    // Broad green leaves framing the stems
    if (leafGrow > 0.01) {
      layout.leaves.forEach((lf) => {
        const steps = Math.floor(20 * leafGrow);
        for (let li = 0; li <= steps; li++) {
          const u = li / 20;
          const reach = Math.pow(u, 0.85);
          const lx = lf.baseX + lf.dirX * reach;
          const ly = TIE_Y + Math.sin(u * Math.PI * 0.62) * lf.height;
          const lz = lf.dirZ * reach - u * 0.12;
          const w = Math.sin(u * Math.PI) * lf.width;
          for (let wi = -3; wi <= 3; wi++) {
            const v = wi / 3;
            plot3D(lx + v * w * 0.55, ly, lz + v * w * 0.75, 0.36 + u * 0.44 - Math.abs(v) * 0.12, "stem");
          }
        }
      });
    }

    // Draw all sunflowers in the responsive arrangement
    layout.flowers.forEach(drawSingleSunflower);

    // Denim-Blue Ribbon & Bow tying the central bouquet
    if (layout.hasRibbon && ribbonGrow > 0.01) {
      const rScale = ribbonGrow;
      for (let ry = -1; ry <= 1; ry++) {
        for (let a = 0; a < 22; a++) {
          const ang = (a / 22) * Math.PI * 2;
          plot3D(Math.cos(ang) * 0.18 * rScale, TIE_Y + ry * 0.055, Math.sin(ang) * 0.16 * rScale, 0.52 + Math.sin(ang) * 0.28, "ribbon");
        }
      }
      for (const side of [-1, 1]) {
        for (let bi = 0; bi <= 16; bi++) {
          const t = (bi / 16) * Math.PI * 2;
          const bx = side * (0.14 + Math.cos(t) * 0.22) * rScale;
          const by = TIE_Y + Math.sin(t) * 0.14 * rScale + 0.02;
          const bz = 0.18 + Math.sin(t) * 0.05;
          plot3D(bx, by, bz, 0.62 + Math.cos(t) * 0.22, "ribbon");
        }
        for (let ti = 0; ti <= 12; ti++) {
          const u = (ti / 12) * rScale;
          const tx = side * (0.06 + u * 0.34);
          const ty = TIE_Y - 0.04 - u * 0.48;
          const tz = 0.18 + Math.sin(u * Math.PI) * 0.06;
          plot3D(tx, ty, tz, 0.58 + (1 - u) * 0.2, "ribbon");
          plot3D(tx + side * 0.04, ty, tz, 0.45 + (1 - u) * 0.2, "ribbon");
        }
      }
    }

    // Soft golden sparkles drifting upward across the arrangement
    if (elapsed > 1.4) {
      const spAlpha = Math.min(1, (elapsed - 1.4) / 1.0);
      const spreadX = viewW < 600 ? 1.15 : viewW < 1024 ? 2.1 : 3.2;
      sparkles.forEach((sp) => {
        const prog = (elapsed * sp.speed + sp.phase) % 1;
        const sx = sp.xNorm * spreadX;
        const sy = -0.3 + prog * 2.1;
        const fade = Math.sin(prog * Math.PI) * spAlpha;
        if (fade > 0.2) {
          plot3D(sx, sy, sp.zOff, fade, "spark");
        }
      });
    }

    // Paint monospace ASCII grid onto the full-viewport canvas
    asciiCtx.fillStyle = "#14171d";
    asciiCtx.fillRect(0, 0, viewW, viewH);
    asciiCtx.font = `600 ${gridFontPx}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`; /* taste-skill-ignore */
    asciiCtx.textBaseline = "top";

    const offsetX = Math.max(0, (viewW - gridCols * cellW) / 2);
    const offsetY = Math.max(0, (viewH - gridRows * cellH) / 2);

    for (let r = 0; r < gridRows; r++) {
      const yPos = offsetY + r * cellH;
      const rowStart = r * gridCols;
      for (let c = 0; c < gridCols; c++) {
        const idx = rowStart + c;
        const ch = charBuf[idx];
        if (ch === " ") continue;
        asciiCtx.fillStyle = colorBuf[idx] || "#ffe14d";
        asciiCtx.fillText(ch, offsetX + c * cellW, yPos);
      }
    }
  }

  function isGenerationFinished(elapsed) {
    if (!activeArrangement) return false;
    const leavesDone = elapsed >= 2.5;
    const ribbonDone = !activeArrangement.hasRibbon || elapsed >= 2.2;
    const flowersDone = activeArrangement.flowers.every(
      (f) => elapsed >= f.stemDelay + f.stemDur && elapsed >= f.headDelay + f.headDur
    );
    return leavesDone && ribbonDone && flowersDone;
  }

  function stopFlowerLoop() {
    if (flowerAnimId) {
      cancelAnimationFrame(flowerAnimId);
      flowerAnimId = null;
    }
  }

  function tickFlowerAnimation(now) {
    if (activeScreenName !== "flowers" || document.hidden) {
      flowerAnimId = null;
      return;
    }

    const elapsed = (now - flowerStartTime) / 1000;
    lastRenderedElapsed = elapsed;

    if (flowerState === "generating") {
      drawSunflowerScene(elapsed, 0);
      if (isGenerationFinished(elapsed)) {
        flowerState = "settling";
        settleStartElapsed = elapsed;
      }
      flowerAnimId = requestAnimationFrame(tickFlowerAnimation);
      return;
    }

    if (flowerState === "settling") {
      const settleProgress = Math.min(1, (elapsed - settleStartElapsed) / SETTLE_DURATION);
      drawSunflowerScene(elapsed, settleProgress);
      if (settleProgress >= 1) {
        flowerState = "complete";
        stopFlowerLoop();
        revealCompletionUI();
        return;
      }
      flowerAnimId = requestAnimationFrame(tickFlowerAnimation);
    }
  }

  function startSunflowerShader() {
    stopFlowerLoop();
    setupFlowerGrid();
    hideCompletionUI();
    isNavigatingFromFlowers = false;
    pausedAt = null;

    asciiPlaceholder.classList.add("is-fading");
    setTimeout(() => {
      if (flowerState !== "idle") {
        asciiPlaceholder.classList.add("hidden");
      }
    }, 380);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const finalElapsed = 6.0;
      lastRenderedElapsed = finalElapsed;
      flowerState = "complete";
      asciiPlaceholder.classList.add("hidden");
      drawSunflowerScene(finalElapsed, 1);
      revealCompletionUI();
      return;
    }

    flowerState = "generating";
    flowerStartTime = performance.now();
    announce("Growing sunflowers across the screen.");
    flowerAnimId = requestAnimationFrame(tickFlowerAnimation);
  }

  canLeaveFlowersViaNext = () => flowerState === "complete";

  onFlowersEnter = () => {
    setupFlowerGrid();
    if (flowerState === "complete") {
      asciiPlaceholder.classList.add("hidden");
      drawSunflowerScene(lastRenderedElapsed, 1);
      flowersCompleteBar.classList.remove("hidden");
      setNextButtonEnabled(true);
    } else if (flowerState === "generating" || flowerState === "settling") {
      hideCompletionUI();
      if (pausedAt !== null) {
        flowerStartTime += performance.now() - pausedAt;
        pausedAt = null;
      }
      if (!flowerAnimId) {
        flowerAnimId = requestAnimationFrame(tickFlowerAnimation);
      }
    } else {
      paintEmptyCanvas();
      asciiPlaceholder.classList.remove("hidden", "is-fading");
      hideCompletionUI();
    }
  };

  onFlowersLeave = () => {
    stopFlowerLoop();
    if (flowerState === "generating" || flowerState === "settling") {
      pausedAt = performance.now();
    }
  };

  document.addEventListener("visibilitychange", () => {
    if (activeScreenName !== "flowers") return;
    if (document.hidden) {
      if (flowerState === "generating" || flowerState === "settling") {
        stopFlowerLoop();
        pausedAt = performance.now();
      }
    } else if ((flowerState === "generating" || flowerState === "settling") && !flowerAnimId) {
      if (pausedAt !== null) {
        flowerStartTime += performance.now() - pausedAt;
        pausedAt = null;
      }
      flowerAnimId = requestAnimationFrame(tickFlowerAnimation);
    }
  });

  window.addEventListener("resize", () => {
    if (activeScreenName !== "flowers") return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      setupFlowerGrid();
      if (flowerState === "complete") {
        drawSunflowerScene(lastRenderedElapsed, 1);
      } else if (flowerState === "idle") {
        paintEmptyCanvas();
      }
    }, 150);
  });

  bloomBtn.addEventListener("click", startSunflowerShader);
  replayFlowersBtn.addEventListener("click", startSunflowerShader);

  /* ==================== FLIP CARDS ==================== */
  const flipGrid = $("#flip-grid");
  const flipProgress = $("#flip-progress");
  const closingNoteEl = $("#closing-note");
  const totalCards = cfg.flipCards.length;
  const openedSet = new Set();
  let flipCompleteCelebrated = false;

  function revealClosingNote() {
    if (closingNoteEl) {
      closingNoteEl.classList.add("is-revealed");
    }
  }

  if (closingNoteEl) {
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      revealClosingNote();
    } else {
      const closingObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              revealClosingNote();
              closingObserver.unobserve(closingNoteEl);
            }
          });
        },
        { threshold: 0.15 }
      );
      closingObserver.observe(closingNoteEl);
    }
  }

  function updateFlipProgress() {
    if (openedSet.size >= totalCards && totalCards > 0) {
      flipProgress.textContent = `All ${totalCards} of ${totalCards} opened!`;
      flipProgress.classList.add("is-complete");
      revealClosingNote();
      if (!flipCompleteCelebrated) {
        flipCompleteCelebrated = true;
        launchConfetti(45, 0.45);
      }
    } else {
      flipProgress.textContent = `${openedSet.size} of ${totalCards} opened`;
      flipProgress.classList.remove("is-complete");
    }
  }
  updateFlipProgress();

  const CARD_MINION_SVGS = [
    // 1. Laughing two-eyed Minion
    `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="12" y="8" width="40" height="48" rx="20" fill="#FFD43B" stroke="#18202C" stroke-width="2.5"/>
      <path d="M12 42 H52 V46 C52 52 44 56 32 56 C20 56 12 52 12 46 Z" fill="#1D5BBF" stroke="#18202C" stroke-width="2.2"/>
      <line x1="12" y1="24" x2="52" y2="24" stroke="#18202C" stroke-width="5"/>
      <circle cx="24" cy="24" r="8.5" fill="#FFF" stroke="#94A3B8" stroke-width="3"/>
      <circle cx="40" cy="24" r="8.5" fill="#FFF" stroke="#94A3B8" stroke-width="3"/>
      <circle cx="24" cy="24" r="3" fill="#18202C"/>
      <circle cx="40" cy="24" r="3" fill="#18202C"/>
      <path d="M23 35 Q32 43 41 35 Z" fill="#18202C"/>
      <ellipse cx="18" cy="35" rx="3.2" ry="2" fill="#FF9EB5"/>
      <ellipse cx="46" cy="35" rx="3.2" ry="2" fill="#FF9EB5"/>
    </svg>`,
    // 2. Cute Banana + Sparkle
    `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M14 44 C22 56 46 50 52 22 C53 16 48 13 45 17 C38 34 24 38 15 36 C11 36 11 40 14 44 Z" fill="#FFD43B" stroke="#18202C" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M47 16 L52 11" stroke="#18202C" stroke-width="3" stroke-linecap="round"/>
      <path d="M20 14 L22 19 L27 21 L22 23 L20 28 L18 23 L13 21 L18 19 Z" fill="#1D5BBF"/>
      <circle cx="34" cy="18" r="2.8" fill="#FFD43B" stroke="#18202C" stroke-width="1.5"/>
    </svg>`,
    // 3. Minion with Yellow Heart Emblem
    `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="12" y="8" width="40" height="48" rx="20" fill="#FFD43B" stroke="#18202C" stroke-width="2.5"/>
      <path d="M12 39 H52 V46 C52 52 44 56 32 56 C20 56 12 52 12 46 Z" fill="#1D5BBF" stroke="#18202C" stroke-width="2.2"/>
      <line x1="12" y1="23" x2="52" y2="23" stroke="#18202C" stroke-width="5"/>
      <circle cx="32" cy="23" r="9.5" fill="#FFF" stroke="#94A3B8" stroke-width="3.2"/>
      <circle cx="32" cy="23" r="3.4" fill="#18202C"/>
      <path d="M27 34 Q32 38 37 34" stroke="#18202C" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M32 51 C32 51 25 46.5 25 43 C25 41 27 39.8 29 41 C30.2 41.7 31.2 42.6 32 43.5 C32.8 42.6 33.8 41.7 35 41 C37 39.8 39 41 39 43 C39 46.5 32 51 32 51 Z" fill="#FFD43B" stroke="#18202C" stroke-width="1.5"/>
    </svg>`,
    // 4. Chill Late-Night Stuart + Moon
    `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="10" y="10" width="38" height="46" rx="19" fill="#FFD43B" stroke="#18202C" stroke-width="2.5"/>
      <path d="M10 42 H48 V46 C48 52 40 56 29 56 C18 56 10 52 10 46 Z" fill="#1D5BBF" stroke="#18202C" stroke-width="2.2"/>
      <line x1="10" y1="25" x2="48" y2="25" stroke="#18202C" stroke-width="5"/>
      <circle cx="29" cy="25" r="9.5" fill="#FFF" stroke="#94A3B8" stroke-width="3.2"/>
      <path d="M20 22 H38" stroke="#FFD43B" stroke-width="4"/>
      <circle cx="29" cy="27" r="3" fill="#18202C"/>
      <path d="M24 37 Q29 40 34 37" stroke="#18202C" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M52 10 C47 11 45 17 49 21 C53 24 58 22 59 18 C55 19 52 16 52 10 Z" fill="#1D5BBF"/>
    </svg>`,
    // 5. Cheeky Winking Minion
    `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="12" y="8" width="40" height="48" rx="20" fill="#FFD43B" stroke="#18202C" stroke-width="2.5"/>
      <path d="M12 42 H52 V46 C52 52 44 56 32 56 C20 56 12 52 12 46 Z" fill="#1D5BBF" stroke="#18202C" stroke-width="2.2"/>
      <line x1="12" y1="24" x2="52" y2="24" stroke="#18202C" stroke-width="5"/>
      <circle cx="24" cy="24" r="8.5" fill="#FFF" stroke="#94A3B8" stroke-width="3"/>
      <circle cx="40" cy="24" r="8.5" fill="#FFF" stroke="#94A3B8" stroke-width="3"/>
      <circle cx="24" cy="24" r="3" fill="#18202C"/>
      <path d="M36 24 Q40 20 44 24" stroke="#18202C" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M26 36 Q33 41 40 34" stroke="#18202C" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`,
    // 6. Party-Hat Minion
    `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M32 3 L21 17 H43 Z" fill="#1D5BBF" stroke="#18202C" stroke-width="2.2" stroke-linejoin="round"/>
      <circle cx="32" cy="4" r="3.2" fill="#FFD43B" stroke="#18202C" stroke-width="1.6"/>
      <rect x="12" y="14" width="40" height="44" rx="20" fill="#FFD43B" stroke="#18202C" stroke-width="2.5"/>
      <path d="M12 44 H52 V48 C52 54 44 58 32 58 C20 58 12 54 12 48 Z" fill="#1D5BBF" stroke="#18202C" stroke-width="2.2"/>
      <line x1="12" y1="29" x2="52" y2="29" stroke="#18202C" stroke-width="5"/>
      <circle cx="24" cy="29" r="8" fill="#FFF" stroke="#94A3B8" stroke-width="3"/>
      <circle cx="40" cy="29" r="8" fill="#FFF" stroke="#94A3B8" stroke-width="3"/>
      <circle cx="24" cy="29" r="2.8" fill="#18202C"/>
      <circle cx="40" cy="29" r="2.8" fill="#18202C"/>
      <path d="M26 40 Q32 44 38 40" stroke="#18202C" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`,
  ];

  cfg.flipCards.forEach((card, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "flip-card";
    btn.setAttribute("aria-pressed", "false");
    btn.innerHTML = `
      <div class="flip-card-inner">
        <div class="flip-face flip-front">
          <div class="flip-front-top">
            <span class="flip-tag"></span>
            <span class="flip-minion-art">${CARD_MINION_SVGS[idx % CARD_MINION_SVGS.length]}</span>
          </div>
          <h3 class="flip-front-title"></h3>
          <span class="flip-tap-hint">Tap to flip</span>
        </div>
        <div class="flip-face flip-back">
          <span class="flip-back-badge" aria-hidden="true"></span>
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

  /* ==================== PASSIVE AUTOPLAY MUSIC (NATIVE <audio> + GENERATED WAV) ==================== */
  const musicBtn = $("#music-toggle");
  const musicIcon = $("#music-icon");
  const musicArtist = $("#music-artist");
  const bgAudio = $("#bg-audio");

  const MELODY = [
    [392.0, 0.35], [392.0, 0.25], [440.0, 0.55], [392.0, 0.55], [523.25, 0.55], [493.88, 1.0],
    [392.0, 0.35], [392.0, 0.25], [440.0, 0.55], [392.0, 0.55], [587.33, 0.55], [523.25, 1.0],
    [392.0, 0.35], [392.0, 0.25], [783.99, 0.55], [659.25, 0.55], [523.25, 0.55], [493.88, 0.55], [440.0, 0.9],
    [698.46, 0.35], [698.46, 0.25], [659.25, 0.55], [523.25, 0.55], [587.33, 0.55], [523.25, 1.2],
  ];

  // Build an in-memory 16-bit WAV of the Happy Birthday melody so it plays via native <audio>
  // (works reliably on iOS Safari & iPhone even when the side Silent switch is ON!)
  function createBirthdayWavUrl() {
    const sampleRate = 22050;
    const gapSec = 0.06;
    const endPadSec = 1.1;
    let totalSec = endPadSec;
    MELODY.forEach(([, dur]) => {
      totalSec += dur + gapSec;
    });

    const numSamples = Math.ceil(totalSec * sampleRate);
    const buffer = new ArrayBuffer(44 + numSamples * 2);
    const view = new DataView(buffer);

    const writeStr = (offset, str) => {
      for (let i = 0; i < str.length; i++) {
        view.setUint8(offset + i, str.charCodeAt(i));
      }
    };

    writeStr(0, "RIFF");
    view.setUint32(4, 36 + numSamples * 2, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, 1, true); // Mono
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, numSamples * 2, true);

    const mix = new Float32Array(numSamples);
    let cursorSec = 0.05;

    for (const [freq, dur] of MELODY) {
      const noteLenSec = dur + 0.32;
      const startSample = Math.floor(cursorSec * sampleRate);
      const lenSamples = Math.floor(noteLenSec * sampleRate);

      for (let i = 0; i < lenSamples; i++) {
        const idx = startSample + i;
        if (idx >= numSamples) break;
        const t = i / sampleRate;
        const attack = Math.min(1, t / 0.018);
        const decay = Math.exp(-t * 3.1);
        const env = attack * decay;
        // Warm music-box chime: fundamental + gentle 2nd harmonic
        const wave =
          Math.sin(2 * Math.PI * freq * t) * 0.72 +
          Math.sin(2 * Math.PI * freq * 2 * t) * 0.20 +
          Math.sin(2 * Math.PI * freq * 3 * t) * 0.06;
        mix[idx] += wave * env * 0.42;
      }
      cursorSec += dur + gapSec;
    }

    for (let i = 0; i < numSamples; i++) {
      const clamped = Math.max(-0.98, Math.min(0.98, mix[i]));
      view.setInt16(44 + i * 2, Math.round(clamped * 32767), true);
    }

    const blob = new Blob([buffer], { type: "audio/wav" });
    return URL.createObjectURL(blob);
  }

  let fallbackWavUrl = null;
  let useExternalAudio = Boolean(cfg.music.audioSrc);
  $("#music-title").textContent = cfg.music.title;

  function loadFallbackWav() {
    useExternalAudio = false;
    if (!fallbackWavUrl) {
      fallbackWavUrl = createBirthdayWavUrl();
    }
    bgAudio.src = fallbackWavUrl;
    bgAudio.load();
  }

  if (useExternalAudio) {
    bgAudio.src = cfg.music.audioSrc;
    bgAudio.addEventListener("error", () => {
      if (useExternalAudio) {
        loadFallbackWav();
        if (isPlaying && !userManuallyPaused) {
          bgAudio.play().catch(() => {});
        }
      }
    });
  } else {
    loadFallbackWav();
  }

  let isPlaying = false;
  let userManuallyPaused = false;

  const ICON_PLAY = '<svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><path d="M2.5 1.75v8.5l7.5-4.25-7.5-4.25z"/></svg>';
  const ICON_PAUSE = '<svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><rect x="2" y="2" width="3" height="8" rx="0.8"/><rect x="7" y="2" width="3" height="8" rx="0.8"/></svg>';

  function setMusicState(playing, waitingForTap = false) {
    isPlaying = playing;
    musicBtn.classList.toggle("is-playing", playing);
    musicBtn.setAttribute("aria-pressed", String(playing));
    musicIcon.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
    if (playing) {
      musicArtist.textContent = useExternalAudio ? cfg.music.artist : "Playing birthday melody";
    } else if (waitingForTap) {
      musicArtist.textContent = "Tap anywhere to start";
    } else {
      musicArtist.textContent = "Paused";
    }
  }

  function startMusic() {
    if (isPlaying || userManuallyPaused) return Promise.resolve(true);

    // Call bgAudio.play() synchronously inside the caller's gesture stack for iOS Safari
    const playPromise = bgAudio.play();
    if (playPromise && typeof playPromise.then === "function") {
      return playPromise
        .then(() => {
          setMusicState(true);
          return true;
        })
        .catch(() => {
          setMusicState(false, true);
          return false;
        });
    }
    setMusicState(true);
    return Promise.resolve(true);
  }

  function pauseMusic() {
    setMusicState(false, false);
    bgAudio.pause();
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

  function beginAutoplayAfterIntro() {
    if (userManuallyPaused || isPlaying) return;

    startMusic().then((started) => {
      if (started) return;
      const startOnGesture = () => {
        if (userManuallyPaused || isPlaying) {
          document.removeEventListener("pointerdown", startOnGesture);
          document.removeEventListener("keydown", startOnGesture);
          return;
        }
        startMusic().then((ok) => {
          if (ok) {
            document.removeEventListener("pointerdown", startOnGesture);
            document.removeEventListener("keydown", startOnGesture);
          }
        });
      };
      document.addEventListener("pointerdown", startOnGesture, { passive: true });
      document.addEventListener("keydown", startOnGesture, { passive: true });
    });
  }

  if (introLoader) {
    onIntroComplete = beginAutoplayAfterIntro;
  } else {
    beginAutoplayAfterIntro();
  }

  /* ==================== BIRTHDAY CAKE & CANDLES ==================== */
  const candles = $$(".candle");
  const micBlowBtn = $("#mic-blow-btn");
  const wishContinueBtn = $("#wish-continue-btn");
  const relightBtn = $("#relight-btn");
  const wishBanner = $("#wish-banner");
  const micHint = $("#mic-hint");

  const MIC_BTN_DEFAULT_HTML = micBlowBtn.innerHTML;

  let micStream = null;
  let micAudioCtx = null;
  let micRaf = null;
  let isRequestingMic = false;
  let celebrationTriggered = false;
  let wishRevealTimer = null;
  let blowAllTimers = [];
  const smokeTimers = new Map();

  function clearCakeTimers() {
    clearTimeout(wishRevealTimer);
    wishRevealTimer = null;
    blowAllTimers.forEach((id) => clearTimeout(id));
    blowAllTimers = [];
    smokeTimers.forEach((id) => clearTimeout(id));
    smokeTimers.clear();
  }

  function stopMic(keepHint = false) {
    if (micRaf) {
      cancelAnimationFrame(micRaf);
      micRaf = null;
    }
    if (micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
    }
    if (micAudioCtx) {
      const ctxToClose = micAudioCtx;
      micAudioCtx = null;
      ctxToClose.close().catch(() => { });
    }
    micBlowBtn.classList.remove("is-listening");
    micBlowBtn.setAttribute("aria-pressed", "false");
    micBlowBtn.innerHTML = MIC_BTN_DEFAULT_HTML;
    if (!keepHint) {
      micHint.classList.add("hidden");
    }
  }

  onWishLeave = () => stopMic();
  window.addEventListener("pagehide", () => stopMic());
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && micStream) {
      stopMic();
    }
  });

  function checkAllBlown() {
    if (celebrationTriggered) return;
    const anyLit = candles.some((c) => c.dataset.lit === "true");
    if (!anyLit) {
      celebrationTriggered = true;
      stopMic();
      micBlowBtn.classList.add("hidden");
      launchConfetti(140, 0.55);

      clearTimeout(wishRevealTimer);
      const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 260;
      wishRevealTimer = setTimeout(() => {
        wishBanner.textContent = cfg.cake.wishMessage;
        wishBanner.classList.remove("hidden");
        wishContinueBtn.classList.remove("hidden");
        relightBtn.classList.remove("hidden");
      }, delay);
    }
  }

  function extinguishCandle(candle, silent = false) {
    if (candle.dataset.lit === "false") return;
    const idx = candles.indexOf(candle) + 1;
    candle.dataset.lit = "false";
    candle.setAttribute("aria-pressed", "true");
    candle.setAttribute("aria-label", `Candle ${idx}, blown out`);
    candle.classList.add("just-blown");
    if (smokeTimers.has(candle)) {
      clearTimeout(smokeTimers.get(candle));
    }
    const tid = setTimeout(() => {
      candle.classList.remove("just-blown");
      smokeTimers.delete(candle);
    }, 950);
    smokeTimers.set(candle, tid);

    const remaining = candles.filter((c) => c.dataset.lit === "true").length;
    if (!silent) {
      announce(
        remaining > 0
          ? `Candle ${idx} blown out. ${remaining} ${remaining === 1 ? "candle" : "candles"} left.`
          : "All candles blown out!"
      );
    }
    checkAllBlown();
  }

  candles.forEach((candle) => {
    candle.addEventListener("click", () => extinguishCandle(candle, false));
  });

  function blowAllCandles() {
    if (celebrationTriggered) return;
    stopMic();
    blowAllTimers.forEach((id) => clearTimeout(id));
    blowAllTimers = [];
    announce("Blowing out all candles.");
    candles.forEach((candle, i) => {
      if (candle.dataset.lit === "false") return;
      const tid = setTimeout(() => extinguishCandle(candle, true), i * 85);
      blowAllTimers.push(tid);
    });
  }

  relightBtn.addEventListener("click", () => {
    clearCakeTimers();
    stopMic();
    celebrationTriggered = false;
    candles.forEach((c, i) => {
      c.dataset.lit = "true";
      c.setAttribute("aria-pressed", "false");
      c.setAttribute("aria-label", `Blow out candle ${i + 1}`);
      c.classList.remove("just-blown");
    });
    wishBanner.classList.add("hidden");
    wishContinueBtn.classList.add("hidden");
    relightBtn.classList.add("hidden");
    micBlowBtn.classList.remove("hidden");
    announce("All five candles relit.");
  });

  micBlowBtn.addEventListener("click", async () => {
    if (isRequestingMic) return;
    if (micStream) {
      stopMic();
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      micHint.textContent = "Microphone isn't supported in this browser. Tap the candles or use the button instead.";
      micHint.classList.remove("hidden");
      return;
    }

    isRequestingMic = true;
    micHint.textContent = "Requesting microphone access...";
    micHint.classList.remove("hidden");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (activeScreenName !== "wish" || celebrationTriggered) {
        stream.getTracks().forEach((t) => t.stop());
        micHint.classList.add("hidden");
        return;
      }

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) {
        stream.getTracks().forEach((t) => t.stop());
        micHint.textContent = "Audio detection isn't supported here. Tap the candles to blow them out.";
        return;
      }

      micStream = stream;
      micAudioCtx = new AudioCtx();
      if (micAudioCtx.state === "suspended") {
        await micAudioCtx.resume().catch(() => { });
      }

      const source = micAudioCtx.createMediaStreamSource(micStream);
      const analyser = micAudioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.5;
      source.connect(analyser);

      micBlowBtn.classList.add("is-listening");
      micBlowBtn.setAttribute("aria-pressed", "true");
      micBlowBtn.textContent = "Stop Listening";
      micHint.textContent = "Listening... blow steadily into your microphone.";

      const data = new Uint8Array(analyser.frequencyBinCount);
      const calibrationStart = performance.now();
      let baselineSum = 0;
      let baselineCount = 0;
      let ambientFloor = 22;
      let sustainedFrames = 0;

      const listen = (now) => {
        if (!micStream || !micAudioCtx) return;
        analyser.getByteFrequencyData(data);
        // Focus on lower/mid-band energy where gentle blowing air lives
        let sum = 0;
        const binLimit = Math.min(48, data.length);
        for (let i = 0; i < binLimit; i++) {
          sum += data[i];
        }
        const level = sum / binLimit;

        if (now - calibrationStart < 350) {
          baselineSum += level;
          baselineCount += 1;
          ambientFloor = baselineSum / baselineCount;
        } else {
          const threshold = Math.max(40, ambientFloor + 22);
          if (level > threshold) {
            sustainedFrames += 1;
            if (sustainedFrames >= 10) {
              blowAllCandles();
              return;
            }
          } else {
            sustainedFrames = Math.max(0, sustainedFrames - 1);
          }
        }

        micRaf = requestAnimationFrame(listen);
      };
      micRaf = requestAnimationFrame(listen);
    } catch (err) {
      stopMic(true);
      if (err && (err.name === "NotFoundError" || err.name === "DevicesNotFoundError")) {
        micHint.textContent = "No microphone was found. Tap the candles or use the button instead.";
      } else {
        micHint.textContent = "Microphone access wasn't granted. Tap the candles or use the button instead.";
      }
      micHint.classList.remove("hidden");
    } finally {
      isRequestingMic = false;
    }
  });
})();
