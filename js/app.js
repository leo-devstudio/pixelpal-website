/**
 * PixelPal — Living Pixel Hardware Controller
 * 1. Interactive Hero LED Pixel-Matrix Canvas (pointer & keypress pixel waves)
 * 2. 3D Mascot Co-Pilot (typewriter pixel speech + chunky pixel confetti bursts)
 * 3. Scroll-Scrubbed Pixel-to-HD De-Pixelation Canvas (36px blocks -> 1px HD)
 * 4. Scroll-Pinned 3-Chapter "Pocket to PC" Interactive Stage
 * 5. Mechanical 3D Keycaps (Tap + 500ms Hold + PTT), Giant Key Lab, 8-Bit Synth EQ
 */
(function () {
  const playSound = (tune, vol) => {
    if (window.PixelPalAudio && typeof window.PixelPalAudio.playClickTune === 'function') {
      window.PixelPalAudio.playClickTune(tune, vol);
    }
  };

  const ACTION_DATA = {
    launch: {
      title: 'LAUNCH APPLICATION',
      desc: 'Start OBS Studio, Discord, Spotify, VS Code, Chrome, or any custom .exe path.',
      payload: 'launch_app -> obs64.exe'
    },
    hotkey: {
      title: 'SHORTCUT RECORDER',
      desc: 'Click the desktop recorder and press any multi-modifier combo—no keycodes to memorize.',
      payload: 'keypress -> Ctrl+Shift+M'
    },
    macro: {
      title: 'MULTI-STEP MACROS',
      desc: 'Chain app launches, shortcuts, text typing, and millisecond delays onto a single button.',
      payload: 'macro -> 4 steps (1.4ms)'
    },
    ptt: {
      title: 'PUSH-TO-TALK HOLD',
      desc: 'Unmutes Windows mic or holds your voice key down on press, releasing cleanly when you lift.',
      payload: 'ptt -> hold_active'
    },
    stream: {
      title: 'STREAM & CALL CONTROLS',
      desc: 'Direct OS microphone mute and camera toggle with presets for Discord, Zoom, and Teams.',
      payload: 'stream -> mic_mute'
    },
    media: {
      title: 'MEDIA PLAYBACK',
      desc: 'Control Play/Pause, Volume Up/Down, and System Mute without leaving a fullscreen game.',
      payload: 'media -> play_pause'
    },
    text: {
      title: 'QUICK CHAT SNIPPETS',
      desc: 'Paste stream greetings, commands, or boilerplate snippets with optional auto-Enter.',
      payload: 'text -> "GG!" + Enter'
    }
  };

  const MASCOT_QUIPS = [
    'BEEP BOOP! ZERO CLOUD, ALL LAN!',
    'TRY HOLDING ANY KEY FOR 500MS!',
    '1.1MS LATENCY OVER WI-FI!',
    'WAVE HELLO! READY FOR MACROS!',
    'NO SUBSCRIPTIONS EVER!'
  ];

  const PIXEL_COLORS = ['#2CE8F5', '#4FD1C5', '#FBBF24', '#FF5A67', '#2EE59D'];

  document.addEventListener('DOMContentLoaded', () => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reducedMotion) {
      document.documentElement.classList.add('js-anim');
    }

    let soundOn = true;
    let activeTune = 'mechanical';
    let quipIndex = 0;
    let speechTimer = null;

    // =========================================================================
    // 1. Quantized Pixel Scroll Progress Bar
    // =========================================================================
    const scrollBar = document.getElementById('pixel-scroll-bar');
    function updateScrollProgress() {
      if (!scrollBar) return;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
      // Quantize to 2% discrete pixel steps
      const stepped = Math.round(pct / 2) * 2;
      scrollBar.style.width = `${stepped}%`;
    }
    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    updateScrollProgress();

    // =========================================================================
    // 2. Theme Toggle (Dark Visor Default + Ceramic Light Mode)
    // =========================================================================
    const themeBtn = document.getElementById('theme-toggle-btn');
    const savedTheme = localStorage.getItem('pixelpal_theme');
    if (savedTheme === 'light' || savedTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', savedTheme);
    }

    function syncThemeIcons() {
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      if (!themeBtn) return;
      themeBtn.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
      const sun = themeBtn.querySelector('.icon-sun');
      const moon = themeBtn.querySelector('.icon-moon');
      if (sun && moon) {
        sun.style.display = isLight ? 'none' : 'block';
        moon.style.display = isLight ? 'block' : 'none';
      }
    }
    syncThemeIcons();

    themeBtn?.addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme') || 'dark';
      const next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('pixelpal_theme', next);
      syncThemeIcons();
    });

    // Mobile Menu
    const mobileToggle = document.getElementById('mobile-menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    mobileToggle?.addEventListener('click', () => {
      const open = mobileMenu.classList.toggle('is-open');
      mobileToggle.setAttribute('aria-expanded', String(open));
    });
    mobileMenu?.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        mobileMenu.classList.remove('is-open');
        mobileToggle?.setAttribute('aria-expanded', 'false');
      });
    });

    // =========================================================================
    // 3. Mascot Typewriter Speech & Pixel Confetti Burst
    // =========================================================================
    const speechEl = document.getElementById('mascot-speech-text');
    const burstLayer = document.getElementById('pixel-burst-layer');
    const mascotBtn = document.getElementById('mascot-avatar-btn');
    const telemetryCmd = document.getElementById('telemetry-cmd');
    const telemetryPing = document.getElementById('telemetry-ping');

    function sayMascot(text) {
      if (!speechEl) return;
      clearInterval(speechTimer);
      if (reducedMotion) {
        speechEl.textContent = text;
        return;
      }
      speechEl.textContent = '';
      let idx = 0;
      speechTimer = setInterval(() => {
        idx += 1;
        speechEl.textContent = text.slice(0, idx);
        if (idx >= text.length) clearInterval(speechTimer);
      }, 18);
    }

    function spawnPixelBurst(clientX, clientY, count = 14) {
      if (reducedMotion || !burstLayer) return;
      const rect = burstLayer.getBoundingClientRect();
      const originX = clientX - rect.left;
      const originY = clientY - rect.top;

      for (let i = 0; i < count; i++) {
        const p = document.createElement('span');
        p.className = 'pixel-particle';
        p.style.left = `${originX}px`;
        p.style.top = `${originY}px`;
        p.style.background = PIXEL_COLORS[i % PIXEL_COLORS.length];
        burstLayer.appendChild(p);

        // Quantized pixel steps trajectory
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const dist = 32 + Math.random() * 64;
        const dx = Math.round((Math.cos(angle) * dist) / 6) * 6;
        const dy = Math.round((Math.sin(angle) * dist - 18) / 6) * 6;

        const anim = p.animate(
          [
            { transform: 'translate(0px, 0px) scale(1)', opacity: 1 },
            { transform: `translate(${dx}px, ${dy}px) scale(0.5)`, opacity: 0 }
          ],
          { duration: 480 + Math.random() * 180, easing: 'steps(6, end)' }
        );
        anim.onfinish = () => p.remove();
      }
    }

    mascotBtn?.addEventListener('click', (e) => {
      if (soundOn) playSound('mascot', 0.42);
      mascotBtn.classList.remove('is-bouncing');
      void mascotBtn.offsetWidth;
      mascotBtn.classList.add('is-bouncing');

      const box = mascotBtn.getBoundingClientRect();
      const cx = e.clientX || box.left + box.width / 2;
      const cy = e.clientY || box.top + box.height / 2;
      spawnPixelBurst(cx, cy, 18);

      sayMascot(MASCOT_QUIPS[quipIndex % MASCOT_QUIPS.length]);
      quipIndex += 1;
    });

    // =========================================================================
    // 4. Interactive Hero LED Pixel-Matrix Canvas (60fps Bounded, Pauses Offscreen)
    // =========================================================================
    const heroCanvas = document.getElementById('hero-pixel-canvas');
    const heroStage = document.getElementById('hero-stage');
    const cellSize = 18;
    let cols = 0;
    let rows = 0;
    let cells = new Float32Array(0);
    let heroVisible = true;
    let matrixDirty = false;
    let rafId = null;

    function resizeHeroMatrix() {
      if (!heroCanvas || !heroStage) return;
      const rect = heroStage.getBoundingClientRect();
      heroCanvas.width = Math.max(1, Math.floor(rect.width));
      heroCanvas.height = Math.max(1, Math.floor(rect.height));
      cols = Math.ceil(heroCanvas.width / cellSize);
      rows = Math.ceil(heroCanvas.height / cellSize);
      cells = new Float32Array(cols * rows);
      drawMatrixStatic();
    }

    function drawMatrixStatic() {
      if (!heroCanvas) return;
      const ctx = heroCanvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, heroCanvas.width, heroCanvas.height);
    }

    function ignitePixelCluster(localX, localY, radius = 2, strength = 0.85) {
      if (reducedMotion || !cols || !rows) return;
      const gx = Math.floor(localX / cellSize);
      const gy = Math.floor(localY / cellSize);
      for (let y = gy - radius; y <= gy + radius; y++) {
        for (let x = gx - radius; x <= gx + radius; x++) {
          if (x >= 0 && x < cols && y >= 0 && y < rows) {
            const dist = Math.abs(x - gx) + Math.abs(y - gy);
            if (dist <= radius) {
              const idx = y * cols + x;
              cells[idx] = Math.min(1, Math.max(cells[idx], strength * (1 - dist / (radius + 1))));
            }
          }
        }
      }
      startMatrixLoop();
    }

    function stepMatrix() {
      if (!heroCanvas || !heroVisible) {
        rafId = null;
        return;
      }
      const ctx = heroCanvas.getContext('2d');
      ctx.clearRect(0, 0, heroCanvas.width, heroCanvas.height);
      matrixDirty = false;

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const idx = y * cols + x;
          const v = cells[idx];
          if (v > 0.02) {
            matrixDirty = true;
            // Quantize alpha to 4 discrete LED brightness levels for authentic pixel feel
            const q = Math.ceil(v * 4) / 4;
            ctx.fillStyle = (x + y) % 3 === 0
              ? `rgba(79, 209, 197, ${(q * 0.28).toFixed(3)})`
              : `rgba(44, 232, 245, ${(q * 0.26).toFixed(3)})`;
            ctx.fillRect(x * cellSize + 2, y * cellSize + 2, cellSize - 4, cellSize - 4);
            cells[idx] = v * 0.91;
          } else {
            cells[idx] = 0;
          }
        }
      }

      if (matrixDirty) {
        rafId = requestAnimationFrame(stepMatrix);
      } else {
        rafId = null;
      }
    }

    function startMatrixLoop() {
      if (!rafId && heroVisible && !reducedMotion) {
        rafId = requestAnimationFrame(stepMatrix);
      }
    }

    if (heroStage && heroCanvas) {
      resizeHeroMatrix();
      window.addEventListener('resize', resizeHeroMatrix, { passive: true });

      heroStage.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        const rect = heroStage.getBoundingClientRect();
        ignitePixelCluster(e.clientX - rect.left, e.clientY - rect.top, 2, 0.7);
      });

      if ('IntersectionObserver' in window) {
        const obs = new IntersectionObserver((entries) => {
          heroVisible = entries[0].isIntersecting;
        });
        obs.observe(heroStage);
      }
    }

    // =========================================================================
    // 5. Hero Stage Tabs, Sound Toggle & Mechanical 3D Keycaps
    // =========================================================================
    const soundBtn = document.getElementById('stage-sound-btn');
    const soundText = document.getElementById('stage-sound-text');

    soundBtn?.addEventListener('click', () => {
      soundOn = !soundOn;
      soundBtn.setAttribute('aria-pressed', String(soundOn));
      if (soundText) soundText.textContent = soundOn ? 'SFX: ON' : 'SFX: MUTED';
      if (soundOn) playSound(activeTune, 0.38);
    });

    const stageTabs = document.querySelectorAll('.stage-tab');
    const stagePanels = document.querySelectorAll('.stage-panel');

    stageTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const mode = tab.dataset.mode;
        stageTabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
        stagePanels.forEach((p) => p.classList.toggle('is-active', p.id === `stage-panel-${mode}`));
        if (soundOn) playSound('mechanical', 0.32);

        if (mode === 'deck') {
          sayMascot('4X2 CONTROL DECK ACTIVE!');
          if (telemetryCmd) telemetryCmd.textContent = 'screen.sync("Stream_Grid")';
        } else if (mode === 'buddy') {
          sayMascot('DESK BUDDY MODE! PICK A MOOD!');
          if (telemetryCmd) telemetryCmd.textContent = 'screen.sync("Companion_Bot")';
        } else if (mode === 'clock') {
          sayMascot('RETRO LED CLOCK + WEATHER!');
          if (telemetryCmd) telemetryCmd.textContent = 'screen.sync("Retro_Clock")';
        }
      });
    });

    // 3D Keycap Interactions
    const keycaps = document.querySelectorAll('.keycap');
    keycaps.forEach((key) => {
      let holdTimer = null;
      let didHold = false;
      const isPtt = key.dataset.ptt === 'true';
      const metaEl = key.querySelector('.keycap-meta');

      const pressDown = (e) => {
        if (e.type === 'pointerdown' && e.button !== 0) return;
        didHold = false;
        key.classList.add('is-pressed');
        if (soundOn) playSound(activeTune, 0.44);

        if (heroStage) {
          const sRect = heroStage.getBoundingClientRect();
          const kRect = key.getBoundingClientRect();
          ignitePixelCluster(
            kRect.left - sRect.left + kRect.width / 2,
            kRect.top - sRect.top + kRect.height / 2,
            4,
            1.0
          );
        }

        if (isPtt) {
          key.classList.add('is-latched-live');
          if (metaEl) metaEl.textContent = 'TX LIVE';
          sayMascot('VOICE LIVE! RELEASE TO MUTE.');
          if (telemetryCmd) telemetryCmd.textContent = 'ptt.keydown("V")';
          if (telemetryPing) telemetryPing.textContent = '0.9 ms';
          return;
        }

        if (key.dataset.hold) {
          key.classList.add('is-holding');
          holdTimer = setTimeout(() => {
            didHold = true;
            key.classList.remove('is-holding');
            if (soundOn) playSound('arcade', 0.46);
            const kRect = key.getBoundingClientRect();
            spawnPixelBurst(kRect.left + kRect.width / 2, kRect.top + 16, 12);
            sayMascot(`HOLD 500MS -> ${key.dataset.holdSpeech || 'SECONDARY!'}`);
            if (telemetryCmd) telemetryCmd.textContent = key.dataset.hold;
            if (telemetryPing) telemetryPing.textContent = '1.3 ms';
          }, 500);
        }
      };

      const releaseUp = () => {
        if (!key.classList.contains('is-pressed')) return;
        clearTimeout(holdTimer);
        key.classList.remove('is-pressed', 'is-holding');

        if (isPtt) {
          key.classList.remove('is-latched-live');
          if (metaEl) metaEl.textContent = 'HOLD PTT';
          sayMascot('PTT RELEASED · MIC SAFE.');
          if (telemetryCmd) telemetryCmd.textContent = 'ptt.keyup("V")';
          return;
        }

        if (!didHold) {
          const kRect = key.getBoundingClientRect();
          spawnPixelBurst(kRect.left + kRect.width / 2, kRect.top + 20, 8);

          if (key.dataset.toggle === 'mic') {
            const muted = key.classList.toggle('is-latched-danger');
            if (metaEl) metaEl.textContent = muted ? 'MUTED' : 'LIVE';
            sayMascot(muted ? 'MIC MUTED ON WINDOWS!' : 'MIC UNMUTED · YOU ARE LIVE!');
            if (telemetryCmd) telemetryCmd.textContent = muted ? 'os.mic_mute(true)' : 'os.mic_mute(false)';
            return;
          }

          if (key.dataset.toggle === 'obs') {
            const alt = key.classList.toggle('is-latched-live');
            if (metaEl) metaEl.textContent = alt ? 'SCREEN' : 'CAM 1';
            sayMascot(alt ? 'OBS SWITCHED -> SCREEN SHARE!' : 'OBS SWITCHED -> MAIN CAM!');
            if (telemetryCmd) telemetryCmd.textContent = alt ? 'obs.scene("Screen")' : 'obs.scene("MainCam")';
            return;
          }

          sayMascot(key.dataset.speech || 'COMMAND EXECUTED!');
          if (telemetryCmd) telemetryCmd.textContent = key.dataset.tap || 'action.exec()';
          if (telemetryPing) telemetryPing.textContent = `${(1.0 + Math.random() * 0.6).toFixed(1)} ms`;
        }
      };

      const cancelKey = () => {
        if (!key.classList.contains('is-pressed')) return;
        clearTimeout(holdTimer);
        key.classList.remove('is-pressed', 'is-holding');
        if (isPtt) {
          key.classList.remove('is-latched-live');
          if (metaEl) metaEl.textContent = 'HOLD PTT';
        }
      };

      key.addEventListener('pointerdown', pressDown);
      key.addEventListener('pointerup', releaseUp);
      key.addEventListener('pointerleave', cancelKey);
      key.addEventListener('pointercancel', cancelKey);

      key.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
          e.preventDefault();
          pressDown(e);
        }
      });
      key.addEventListener('keyup', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          releaseUp();
        }
      });
    });

    // Desk Buddy Mood Switcher inside Phone Tab 2
    const moodChips = document.querySelectorAll('.mood-chip');
    const buddyReadout = document.getElementById('buddy-status-readout');
    const buddyImg = document.getElementById('buddy-panel-img');

    moodChips.forEach((chip) => {
      chip.addEventListener('click', (e) => {
        moodChips.forEach((c) => c.classList.toggle('is-active', c === chip));
        if (buddyReadout) buddyReadout.textContent = chip.dataset.status;
        if (buddyImg) {
          buddyImg.style.transform = chip.dataset.scale || 'scale(1)';
        }
        if (soundOn) playSound('mascot', 0.36);
        const r = chip.getBoundingClientRect();
        spawnPixelBurst(e.clientX || r.left + r.width / 2, e.clientY || r.top, 10);
      });
    });

    // Live Pixel Clock
    const clockDigits = document.getElementById('pixel-clock-digits');
    const clockDate = document.getElementById('pixel-clock-date');
    function tickClock() {
      if (!clockDigits) return;
      const now = new Date();
      clockDigits.textContent = now.toLocaleTimeString([], {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
      if (clockDate) {
        clockDate.textContent = now.toLocaleDateString([], {
          weekday: 'short',
          month: 'short',
          day: 'numeric'
        }).toUpperCase();
      }
    }
    tickClock();
    setInterval(tickClock, 1000);

    // =========================================================================
    // 6. DEALT MOMENT 1: Scroll-Scrubbed Pixel-to-HD De-Pixelation Canvas
    // =========================================================================
    const depixelCanvas = document.getElementById('depixel-canvas');
    const depixelSection = document.getElementById('depixel-section');
    const pixelRange = document.getElementById('pixel-range');
    const pixelHudBadge = document.getElementById('depixel-hud-badge');
    const scrubberVal = document.getElementById('scrubber-val');
    const offscreen = document.createElement('canvas');
    let sceneImgLoaded = false;
    let userOverridePixel = false;

    const sceneImg = new Image();
    sceneImg.src = 'assets/mascot-scene.jpg';

    function renderPixelatedScene(blockSize) {
      if (!depixelCanvas || !sceneImgLoaded) return;
      const ctx = depixelCanvas.getContext('2d');
      const w = depixelCanvas.width;
      const h = depixelCanvas.height;
      const pxSize = Math.max(1, Math.round(blockSize));

      if (pxSize <= 1) {
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(sceneImg, 0, 0, w, h);
      } else {
        const sw = Math.max(8, Math.floor(w / pxSize));
        const sh = Math.max(6, Math.floor(h / pxSize));
        offscreen.width = sw;
        offscreen.height = sh;
        const octx = offscreen.getContext('2d');
        octx.imageSmoothingEnabled = false;
        octx.drawImage(sceneImg, 0, 0, sw, sh);

        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(offscreen, 0, 0, sw, sh, 0, 0, w, h);
      }

      const label = pxSize <= 1 ? '1PX · CRISP HD' : `${pxSize}PX · PIXEL MATRIX`;
      if (pixelHudBadge) pixelHudBadge.textContent = label;
      if (scrubberVal) scrubberVal.textContent = label;
      if (pixelRange && !userOverridePixel) pixelRange.value = String(pxSize);
    }

    sceneImg.onload = () => {
      sceneImgLoaded = true;
      if (depixelCanvas) {
        depixelCanvas.width = sceneImg.naturalWidth || 1024;
        depixelCanvas.height = sceneImg.naturalHeight || 571;
      }
      renderPixelatedScene(reducedMotion ? 1 : 28);
      scrubDepixelOnScroll();
    };

    function scrubDepixelOnScroll() {
      if (reducedMotion || userOverridePixel || !depixelSection || !sceneImgLoaded) return;
      const rect = depixelSection.getBoundingClientRect();
      const vh = window.innerHeight;
      // Animate from chunky 32px retro blocks on entry (vh*0.95) to 1px crisp HD when centered (vh*0.48)
      const raw = (vh * 0.95 - rect.top) / (vh * 0.47);
      const clamped = Math.max(0, Math.min(1, raw));
      const steps = [32, 22, 14, 9, 5, 2, 1];
      const stepIdx = Math.min(steps.length - 1, Math.floor(clamped * steps.length));
      renderPixelatedScene(steps[stepIdx]);
    }

    window.addEventListener('scroll', scrubDepixelOnScroll, { passive: true });

    pixelRange?.addEventListener('input', () => {
      userOverridePixel = true;
      renderPixelatedScene(Number(pixelRange.value));
    });

    // =========================================================================
    // 7. DEALT MOMENT 2: Scroll-Pinned 3-Chapter "Pocket to PC" Stage
    // =========================================================================
    const chapterItems = document.querySelectorAll('.chapter-item');
    const stickyViews = document.querySelectorAll('.sticky-screen-view');
    const stickyStageLabel = document.getElementById('sticky-stage-label');

    function activateChapter(stepNum) {
      chapterItems.forEach((item) => {
        item.classList.toggle('is-current', item.dataset.step === stepNum);
      });
      stickyViews.forEach((view) => {
        view.classList.toggle('is-active', view.id === `sticky-step-${stepNum}`);
      });
      if (stickyStageLabel) {
        const titles = {
          '1': 'STAGE 01 // WINDOWS TRAY HOST READY',
          '2': 'STAGE 02 // QR & 4-DIGIT PIN HANDSHAKE',
          '3': 'STAGE 03 // SUB-2MS WI-FI PACKET STREAM'
        };
        stickyStageLabel.textContent = titles[stepNum] || '';
      }
    }

    chapterItems.forEach((item) => {
      item.addEventListener('click', () => {
        activateChapter(item.dataset.step);
        if (soundOn) playSound('mechanical', 0.3);
      });
    });

    if ('IntersectionObserver' in window) {
      const chapObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              activateChapter(entry.target.dataset.step);
            }
          });
        },
        { rootMargin: '-32% 0px -42% 0px', threshold: 0.1 }
      );
      chapterItems.forEach((item) => chapObserver.observe(item));
    }

    // =========================================================================
    // 8. Capabilities Playground Interactions
    // =========================================================================
    // 8a. 7 Native Action Types
    const actionPills = document.querySelectorAll('.action-pill');
    const termTitle = document.getElementById('terminal-title');
    const termDesc = document.getElementById('terminal-desc');
    const termPayload = document.getElementById('terminal-payload');

    actionPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const spec = ACTION_DATA[pill.dataset.action];
        if (!spec) return;
        actionPills.forEach((p) => p.classList.toggle('is-active', p === pill));
        if (termTitle) termTitle.textContent = spec.title;
        if (termDesc) termDesc.textContent = spec.desc;
        if (termPayload) termPayload.textContent = spec.payload;
        if (soundOn) playSound('mechanical', 0.3);
      });
    });

    // 8b. Giant 3D Mechanical Keycap Lab (Tap vs 500ms Hold)
    const giantKey = document.getElementById('giant-keycap');
    const labStatus = document.getElementById('lab-status');
    let giantTimer = null;
    let giantHeld = false;

    if (giantKey) {
      const gDown = (e) => {
        if (e.type === 'pointerdown' && e.button !== 0) return;
        giantHeld = false;
        giantKey.classList.add('is-down', 'is-charging');
        if (labStatus) labStatus.textContent = 'CHARGING HOLD (500MS)...';
        if (soundOn) playSound('mechanical', 0.45);

        giantTimer = setTimeout(() => {
          giantHeld = true;
          giantKey.classList.remove('is-charging');
          if (labStatus) labStatus.textContent = 'SECONDARY FIRED: DEAFEN DISCORD!';
          if (soundOn) playSound('arcade', 0.5);
        }, 500);
      };

      const gUp = () => {
        if (!giantKey.classList.contains('is-down')) return;
        clearTimeout(giantTimer);
        giantKey.classList.remove('is-down', 'is-charging');
        if (!giantHeld && labStatus) {
          labStatus.textContent = 'PRIMARY TAP FIRED: TOGGLE MIC MUTE!';
        }
      };

      giantKey.addEventListener('pointerdown', gDown);
      giantKey.addEventListener('pointerup', gUp);
      giantKey.addEventListener('pointerleave', gUp);
      giantKey.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
          e.preventDefault();
          gDown(e);
        }
      });
      giantKey.addEventListener('keyup', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          gUp();
        }
      });
    }

    // 8c. 8-Bit & Tactile Sound Synth + Pixel Equalizer
    const synthPads = document.querySelectorAll('.synth-pad');
    const eqBars = document.querySelectorAll('.eq-bar');

    function pulseEqualizer() {
      if (reducedMotion) return;
      eqBars.forEach((bar) => {
        const h = 25 + Math.floor(Math.random() * 75);
        bar.style.height = `${h}%`;
      });
      setTimeout(() => {
        eqBars.forEach((bar, i) => {
          bar.style.height = `${18 + ((i * 7) % 24)}%`;
        });
      }, 240);
    }

    synthPads.forEach((pad) => {
      pad.addEventListener('click', () => {
        const tune = pad.dataset.tune || 'mechanical';
        activeTune = tune;
        playSound(tune, 0.52);
        pulseEqualizer();
        synthPads.forEach((p) => p.classList.remove('is-triggered'));
        pad.classList.add('is-triggered');
        setTimeout(() => pad.classList.remove('is-triggered'), 280);
      });
    });

    // 8d. Battlestation Theme Swatch Switcher
    const swatches = document.querySelectorAll('.swatch-dot');
    const themeLiveCard = document.getElementById('theme-live-card');
    const themeLiveLabel = document.getElementById('theme-live-label');
    const heroDeckScreen = document.getElementById('hero-deck-screen');

    swatches.forEach((sw) => {
      sw.addEventListener('click', () => {
        const bg = sw.dataset.bg;
        const name = sw.dataset.name;
        swatches.forEach((s) => s.setAttribute('aria-pressed', String(s === sw)));
        if (themeLiveCard && bg) themeLiveCard.style.background = bg;
        if (heroDeckScreen && bg) heroDeckScreen.style.background = bg;
        if (themeLiveLabel && name) themeLiveLabel.textContent = name;
        if (soundOn) playSound('bubble', 0.35);
      });
    });

    // =========================================================================
    // 9. Scroll-Triggered Stepped Pixel Reveal
    // =========================================================================
    const revealEls = document.querySelectorAll('.pixel-reveal');
    if (reducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-revealed'));
    } else {
      const revObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
              revObs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.14 }
      );
      revealEls.forEach((el) => revObs.observe(el));
    }

    // =========================================================================
    // 10. Accessible QR Modal
    // =========================================================================
    const qrModal = document.getElementById('qr-modal');
    const openQrBtn = document.getElementById('open-qr-btn');
    const closeQrBtn = document.getElementById('close-qr-btn');
    let prevFocus = null;

    function openModal() {
      if (!qrModal) return;
      prevFocus = document.activeElement;
      qrModal.hidden = false;
      closeQrBtn?.focus();
    }

    function closeModal() {
      if (!qrModal || qrModal.hidden) return;
      qrModal.hidden = true;
      prevFocus?.focus();
    }

    openQrBtn?.addEventListener('click', openModal);
    closeQrBtn?.addEventListener('click', closeModal);
    qrModal?.addEventListener('click', (e) => {
      if (e.target === qrModal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && qrModal && !qrModal.hidden) closeModal();
    });
  });
})();
