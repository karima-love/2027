/* =========================================================================
   إعدادات هدية السنة الجديدة 2027 (تقدر تعدّل أي نص هنا بسهولة)
   ========================================================================= */
const CONFIG = {
  "enableCountdown": true,
  "heroTitle": "كل سنة واحنا سوا يا كريمتي",
  "heroDateText": "01 Jan 2027",
  "targetYearDate": "2027-01-01T00:00:00",
  "startDate": "2023-11-22",
  "startLabel": "مع بعض من 22-11-2023",
  "passcode": "22112023",
  "passcodeHint": "اليوم اللي بدأنا فيه",
  "letterTitle": "رسالتي ليكي",
  "letterGreeting": "يا نور عيني،",
  "letterBody": "وأنا داخل سنة جديدة وانتي في حياتي، أول حاجة بتيجي على بالي هي الحمد لله على وجودك. من يوم 22 نوفمبر 2023 والدنيا في عيني اتغيرت. بقيتي راحتي، وونسي، والضحكة اللي بتهون عليا أي تعب مهما كان اليوم تقيل.\n\nأنا ممتن لكل لحظة عشناها سوا. لكل مرة سمعتيني فيها، ولكل كلمة طمنتيني بيها، وحتى لسكوتنا واحنا مع بعض. وجودك جنبي بيديني أمان ماعرفتوش غير معاكي، وحبي ليكي بيكبر كل يوم عن اللي قبله. انتي حبيبتي وصاحبتي وأقرب حد لقلبي، وأحلى نعمة في عمري.\n\nفي السنة الجديدة دي، نفسي في حاجة واحدة بس وبدعي ربنا بيها من قلبي كل يوم. ربنا يعجل بجوازنا ويجمعنا في بيت واحد على خير، ويجعل أيامنا كلها ستر ورضا وفرحة. ربنا يخليكي ليا يا عمري، وما يحرمنيش منك ولا من ضحكتك أبداً.\n\nكل سنة وانتي معايا وجنبي يا حبيبتي.",
  "signature": "محمد",
  "constellationMessages": [
    "من يوم 22 نوفمبر وحياتي ليها طعم تاني بوجودك يا حبيبتي.",
    "ضحكتك لسه لحد النهاردة أكتر حاجة بتفرح قلبي وتطمني.",
    "معاكي بس بحس إني مرتاح وعلى طبيعتي من غير أي حسابات.",
    "مهما اليوم كان طويل وزحمة، صوتك بيريحني من أول كلمة.",
    "كل تفصيلة صغيرة فيكي بتخليني أحبك أكتر يا عمري.",
    "انتي الأمان اللي بروح له لما الدنيا تضيق بيا.",
    "وجودك في حياتي أكبر نعمة بحمد ربنا عليها كل يوم.",
    "بدعي ربنا يقرّب اليوم اللي يجمعنا فيه بيت واحد على خير.",
    "لو رجع بيا الزمن ألف مرة، هختارك انتي برضه من غير تفكير.",
    "كل سنة وانتي منورة أيامي، وعقبال العمر كله سوا يا نور عيني."
  ],
  "luckyStarNotes": [
    "ابتسامتك لوحدها كفاية تغير مزاج يومي كله",
    "ربنا يجمعنا في بيت واحد قريب أوي يا عمري",
    "بحب هدوئك وطيبة قلبك اللي مفيش زيها",
    "انتي أحلى صدفة وأغلى نعمة في حياتي",
    "كل دعوة حلوة بدعيها لازم يكون فيها اسمك",
    "وجودك مخليني مطمن على بكرة",
    "يا بختي بيكي وبحبك ليا",
    "كل يوم معاكي بيكبر غلاوتك في قلبي"
  ],
  "songTitle": "بيت كبير",
  "songArtist": "تامر عاشور",
  "songCaption": "شغّليها وخلي القمر يلف عشانك",
  "songUrl": "./assets/beit-kebeer.mp3",
  "bgMusicUrl": "./assets/bg-music.mp3",
  "bgMusicVolume": 0.45,
  "ogTitle": "في حاجة مستنياكي بين النجوم",
  "ogDescription": "رسالة السنة الجديدة وصلتلك ✨",
  "ogImage": "./assets/og-preview.jpg"
};

window.addEventListener("load", () => {
  (function runProductionApp(INITIAL_CONFIG) {
      let CONFIG = Object.assign({}, INITIAL_CONFIG);

      function haptic(ms = 12) {
        try {
          if (navigator.vibrate) navigator.vibrate(ms);
        } catch (e) {}
      }

      /* --- WEB AUDIO ENGINE + STARRY AMBIENT + CUSTOM BG MP3 CROSSFADE --- */
      const SoundEngine = (() => {
        let ctx = null;
        let isMuted = false;
        let bgActive = false;
        let bgPausedBySong = false;
        let bgAudioEl = null;
        let bgAudioFailed = false;
        let bgFadeTimer = null;
        let synthMaster = null;
        let pianoTimer = null;
        let pianoStep = 0;

        const PIANO_NOTES = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99];
        const audioBtn = document.getElementById('audio-toggle-btn');

        function updateAudioIcon() {
          if (!audioBtn) return;
          const active = !isMuted && bgActive && !bgPausedBySong;
          audioBtn.classList.toggle('audio-paused', !active);
        }

        function ensureContext() {
          if (!ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) ctx = new AudioCtx();
          }
          if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
          return ctx;
        }

        function playTone(freq, duration = 0.25, type = 'sine', volume = 0.075) {
          if (isMuted) return;
          const c = ensureContext();
          if (!c) return;
          const now = c.currentTime;
          const osc = c.createOscillator();
          const gain = c.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
          osc.connect(gain);
          gain.connect(c.destination);
          osc.start(now);
          osc.stop(now + duration + 0.02);
        }

        function playKeyTap() { playTone(587.33, 0.13, 'sine', 0.055); }
        function playError() {
          playTone(196, 0.25, 'triangle', 0.08);
          setTimeout(() => playTone(164.81, 0.26, 'triangle', 0.07), 90);
        }
        function playUnlockChime() {
          [523.25, 659.25, 783.99, 1046.5].forEach((n, i) =>
            setTimeout(() => playTone(n, 0.8, 'sine', 0.075), i * 100)
          );
        }
        function playStarNote(step) {
          const scale = [392.0, 440.0, 493.88, 587.33, 659.25, 783.99, 880.0, 987.77, 1174.66, 1318.51];
          const f = scale[step % scale.length];
          playTone(f, 0.85, 'sine', 0.08);
          playTone(f * 1.5, 0.5, 'triangle', 0.022);
        }

        function loadBgSource(src) {
          if (bgAudioEl) {
            bgAudioEl.pause();
            bgAudioEl.src = '';
          }
          bgAudioFailed = false;
          if (!src) return;
          const el = new Audio();
          el.loop = true;
          el.preload = 'auto';
          el.setAttribute('playsinline', '');
          el.volume = 0;
          el.addEventListener('error', () => { bgAudioFailed = true; });
          el.src = src;
          bgAudioEl = el;
        }

        function startProcedural(fadeSec = 1.4) {
          const c = ensureContext();
          if (!c) return;
          const targetVol = Math.min(0.18, (CONFIG.bgMusicVolume || 0.45) * 0.22);

          if (!synthMaster) {
            synthMaster = c.createGain();
            synthMaster.gain.setValueAtTime(0.0001, c.currentTime);
            synthMaster.connect(c.destination);

            [146.83, 220.0, 277.18, 369.99].forEach((f, idx) => {
              const osc = c.createOscillator();
              osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
              osc.frequency.setValueAtTime(f, c.currentTime);
              const filter = c.createBiquadFilter();
              filter.type = 'lowpass';
              filter.frequency.setValueAtTime(420, c.currentTime);
              const g = c.createGain();
              g.gain.setValueAtTime(idx === 0 ? 0.34 : 0.2, c.currentTime);
              osc.connect(filter);
              filter.connect(g);
              g.connect(synthMaster);
              osc.start();
            });

            const pat = [0, 2, 4, 5, 3, 2, 4, 7, 5, 3, 1, 2];
            pianoTimer = setInterval(() => {
              if (!synthMaster || isMuted || bgPausedBySong || !bgActive || document.hidden) return;
              const now = c.currentTime;
              const note = PIANO_NOTES[pat[pianoStep % pat.length]];
              pianoStep++;
              const osc = c.createOscillator();
              const ov = c.createOscillator();
              const env = c.createGain();
              const ovG = c.createGain();
              osc.type = 'sine';
              ov.type = 'triangle';
              osc.frequency.setValueAtTime(note, now);
              ov.frequency.setValueAtTime(note * 2, now);
              env.gain.setValueAtTime(0.0001, now);
              env.gain.exponentialRampToValueAtTime(0.24, now + 0.04);
              env.gain.exponentialRampToValueAtTime(0.0001, now + 2.5);
              ovG.gain.setValueAtTime(0.07, now);
              osc.connect(env);
              ov.connect(ovG);
              ovG.connect(env);
              env.connect(synthMaster);
              osc.start(now);
              ov.start(now);
              osc.stop(now + 2.6);
              ov.stop(now + 2.6);
            }, 1500);
          }

          synthMaster.gain.cancelScheduledValues(c.currentTime);
          synthMaster.gain.setValueAtTime(Math.max(0.0001, synthMaster.gain.value), c.currentTime);
          synthMaster.gain.exponentialRampToValueAtTime(Math.max(0.001, targetVol), c.currentTime + fadeSec);
        }

        function stopProcedural(fadeSec = 0.8) {
          if (!synthMaster || !ctx) return;
          const now = ctx.currentTime;
          synthMaster.gain.cancelScheduledValues(now);
          synthMaster.gain.setValueAtTime(Math.max(0.0001, synthMaster.gain.value), now);
          synthMaster.gain.exponentialRampToValueAtTime(0.0001, now + fadeSec);
        }

        function fadeAudioEl(el, target, ms, done) {
          clearInterval(bgFadeTimer);
          const steps = 18;
          const dt = Math.max(20, ms / steps);
          const start = el.volume;
          let n = 0;
          bgFadeTimer = setInterval(() => {
            n++;
            el.volume = Math.max(0, Math.min(1, start + (target - start) * (n / steps)));
            if (n >= steps) {
              clearInterval(bgFadeTimer);
              if (done) done();
            }
          }, dt);
        }

        function startAmbient(fadeSec = 1.4) {
          bgActive = true;
          bgPausedBySong = false;
          if (isMuted) { updateAudioIcon(); return; }
          ensureContext();
          const vol = CONFIG.bgMusicVolume || 0.45;
          if (bgAudioEl && !bgAudioFailed) {
            stopProcedural(0.3);
            const playPromise = bgAudioEl.play();
            if (playPromise && typeof playPromise.then === 'function') {
              playPromise
                .then(() => fadeAudioEl(bgAudioEl, vol, fadeSec * 1000))
                .catch((err) => {
                  if (err && err.name === 'AbortError') return;
                  startProcedural(fadeSec);
                });
            } else {
              fadeAudioEl(bgAudioEl, vol, fadeSec * 1000);
            }
          } else {
            startProcedural(fadeSec);
          }
          updateAudioIcon();
        }

        function fadeOutBg(fadeSec = 0.85, bySong = true) {
          if (bySong) bgPausedBySong = true;
          else bgActive = false;
          if (bgAudioEl && !bgAudioEl.paused) {
            fadeAudioEl(bgAudioEl, 0, fadeSec * 1000, () => bgAudioEl.pause());
          }
          stopProcedural(fadeSec);
          updateAudioIcon();
        }

        function fadeInBg(fadeSec = 1.2) {
          bgPausedBySong = false;
          if (!bgActive || isMuted) { updateAudioIcon(); return; }
          startAmbient(fadeSec);
        }

        function setBgVolume(v) {
          CONFIG.bgMusicVolume = v;
          if (isMuted || bgPausedBySong || !bgActive) return;
          if (bgAudioEl && !bgAudioFailed && !bgAudioEl.paused) bgAudioEl.volume = v;
          if (synthMaster && ctx) {
            synthMaster.gain.setTargetAtTime(Math.min(0.18, v * 0.22), ctx.currentTime, 0.15);
          }
        }

        function toggleMute() {
          isMuted = !isMuted;
          document.getElementById('icon-sound-on').classList.toggle('hidden', isMuted);
          document.getElementById('icon-sound-off').classList.toggle('hidden', !isMuted);
          if (isMuted) {
            fadeOutBg(0.35, false);
          } else {
            ensureContext();
            if (!bgPausedBySong) startAmbient(0.9);
          }
          window.dispatchEvent(new CustomEvent('audioMuteChanged', { detail: { isMuted } }));
          updateAudioIcon();
          return isMuted;
        }

        if (CONFIG.bgMusicUrl) loadBgSource(CONFIG.bgMusicUrl);

        // Safe iOS Safari / Android first-gesture Web Audio unlock
        function unlockOnFirstGesture() {
          ensureContext();
          if (!bgActive && !isMuted && !bgPausedBySong) {
            startAmbient(1.4);
          }
        }
        window.addEventListener('touchstart', unlockOnFirstGesture, { passive: true, once: true });
        window.addEventListener('pointerdown', unlockOnFirstGesture, { passive: true, once: true });

        return {
          ensureContext, playTone, playKeyTap, playError, playUnlockChime,
          playStarNote, startAmbient, fadeOutBg, fadeInBg, loadBgSource, setBgVolume, toggleMute,
          get isMuted() { return isMuted; },
          get isBgPlaying() { return !isMuted && bgActive && !bgPausedBySong; },
          get context() { return ensureContext(); }
        };
      })();

      document.getElementById('audio-toggle-btn').addEventListener('click', () => SoundEngine.toggleMute());

      /* --- MULTI-LAYER DEEP SPACE CANVAS (Dynamic Nebula + Rotating Stardust + Meteors) --- */
      const CosmicSky = (() => {
        const canvas = document.getElementById('cosmic-canvas');
        const ctx = canvas.getContext('2d');
        let w = 0, h = 0, dpr = 1;
        let stars = [], galaxyDust = [], wishStars = [], meteors = [];
        let pointerX = 0, pointerY = 0, targetX = 0, targetY = 0, scrollY = 0, dustAngle = 0;

        function resize() {
          dpr = Math.min(window.devicePixelRatio || 1, 2);
          w = window.innerWidth;
          h = window.innerHeight;
          canvas.width = w * dpr;
          canvas.height = h * dpr;
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

          const count = Math.min(Math.floor((w * h) / 4800), 210);
          const colors = ['#f3d58d', '#ffffff', '#dbe4ff', '#d4af37', '#e8a898'];
          stars = Array.from({ length: count }, () => {
            const layer = Math.floor(Math.random() * 3) + 1;
            return {
              x: Math.random() * w,
              y: Math.random() * h,
              r: (Math.random() * 1.1 + 0.35) * (layer * 0.45 + 0.4),
              layer,
              color: colors[Math.floor(Math.random() * colors.length)],
              alpha: Math.random() * 0.6 + 0.25,
              twinkleSpeed: Math.random() * 0.02 + 0.006,
              phase: Math.random() * Math.PI * 2
            };
          });

          const dustCount = w < 640 ? 60 : 105;
          galaxyDust = Array.from({ length: dustCount }, (_, i) => {
            const arm = i % 3;
            const dist = Math.pow(Math.random(), 0.7) * Math.min(w, h) * 0.34;
            const baseAng = (arm * Math.PI * 2) / 3 + dist * 0.012 + (Math.random() - 0.5) * 0.55;
            return {
              dist,
              baseAng,
              r: Math.random() * 1.4 + 0.4,
              alpha: Math.max(0.08, 0.52 - (dist / (Math.min(w, h) * 0.36)) * 0.42),
              color: Math.random() < 0.7 ? '#f3d58d' : '#e8a898'
            };
          });
        }

        function addWishStar(xNorm, yNorm) {
          wishStars.push({
            x: (xNorm ?? (0.15 + Math.random() * 0.7)) * w,
            y: (yNorm ?? (0.1 + Math.random() * 0.45)) * h,
            phase: Math.random() * Math.PI * 2
          });
        }

        function spawnMeteor() {
          if (document.hidden) return;
          meteors.push({
            x: Math.random() * w * 0.75 + w * 0.25,
            y: Math.random() * h * 0.32,
            vx: -(Math.random() * 7 + 8),
            vy: Math.random() * 3.5 + 3.2,
            len: Math.random() * 85 + 65,
            alpha: 1
          });
        }

        function drawNebulaAndCore(ox, oy) {
          const shift = (scrollY * 0.05) % (h * 0.5);
          const cx = w * 0.5 + ox * 18;
          const cy = h * 0.34 - shift * 0.4 + oy * 18;

          const g1 = ctx.createRadialGradient(cx, cy, 12, cx, cy, Math.max(w, h) * 0.56);
          g1.addColorStop(0, 'rgba(243, 213, 141, 0.16)');
          g1.addColorStop(0.35, 'rgba(92, 58, 138, 0.09)');
          g1.addColorStop(0.7, 'rgba(18, 16, 28, 0.04)');
          g1.addColorStop(1, 'rgba(4, 4, 9, 0)');
          ctx.fillStyle = g1;
          ctx.fillRect(0, 0, w, h);

          // Gentle rotating golden stardust core
          dustAngle += 0.0009;
          for (const d of galaxyDust) {
            const ang = d.baseAng + dustAngle;
            const px = cx + Math.cos(ang) * d.dist;
            const py = cy + Math.sin(ang) * d.dist * 0.62;
            ctx.beginPath();
            ctx.arc(px, py, d.r, 0, Math.PI * 2);
            ctx.fillStyle = d.color;
            ctx.globalAlpha = d.alpha;
            ctx.fill();
          }
          ctx.globalAlpha = 1;

          const g2 = ctx.createRadialGradient(
            w * 0.24 - ox * 14, h * 0.74 + oy * 14, 8,
            w * 0.24 - ox * 14, h * 0.74 + oy * 14, Math.max(w, h) * 0.42
          );
          g2.addColorStop(0, 'rgba(232, 168, 152, 0.08)');
          g2.addColorStop(0.5, 'rgba(44, 34, 86, 0.05)');
          g2.addColorStop(1, 'rgba(4, 4, 9, 0)');
          ctx.fillStyle = g2;
          ctx.fillRect(0, 0, w, h);
        }

        function animate() {
          requestAnimationFrame(animate);
          if (document.hidden) return;

          pointerX += (targetX - pointerX) * 0.045;
          pointerY += (targetY - pointerY) * 0.045;
          ctx.clearRect(0, 0, w, h);
          drawNebulaAndCore(pointerX, pointerY);

          for (const s of stars) {
            s.phase += s.twinkleSpeed;
            const a = s.alpha * (0.55 + 0.45 * Math.sin(s.phase));
            const px = (s.x + pointerX * s.layer * 10 + w) % w;
            const py = (s.y - scrollY * (s.layer * 0.04) + pointerY * s.layer * 10 + h * 10) % h;
            ctx.beginPath();
            ctx.arc(px, py, s.r, 0, Math.PI * 2);
            ctx.fillStyle = s.color;
            ctx.globalAlpha = a;
            ctx.fill();
          }

          for (const ws of wishStars) {
            ws.phase += 0.04;
            ctx.save();
            ctx.globalAlpha = 0.72 + 0.28 * Math.sin(ws.phase);
            const grad = ctx.createRadialGradient(ws.x, ws.y, 0.5, ws.x, ws.y, 12);
            grad.addColorStop(0, '#ffffff');
            grad.addColorStop(0.35, '#f3d58d');
            grad.addColorStop(1, 'rgba(243, 213, 141, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(ws.x, ws.y, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          ctx.globalAlpha = 1;
          for (let i = meteors.length - 1; i >= 0; i--) {
            const m = meteors[i];
            m.x += m.vx;
            m.y += m.vy;
            m.alpha -= 0.018;
            if (m.alpha <= 0) { meteors.splice(i, 1); continue; }
            const tx = m.x - m.vx * (m.len / 12);
            const ty = m.y - m.vy * (m.len / 12);
            const grad = ctx.createLinearGradient(m.x, m.y, tx, ty);
            grad.addColorStop(0, `rgba(255, 248, 225, ${m.alpha})`);
            grad.addColorStop(0.4, `rgba(243, 213, 141, ${m.alpha * 0.5})`);
            grad.addColorStop(1, 'rgba(243, 213, 141, 0)');
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(m.x, m.y);
            ctx.lineTo(tx, ty);
            ctx.stroke();
          }
        }

        window.addEventListener('resize', resize);
        window.addEventListener('scroll', () => { scrollY = window.scrollY; }, { passive: true });
        window.addEventListener('pointermove', (e) => {
          targetX = (e.clientX / Math.max(1, w) - 0.5) * 2;
          targetY = (e.clientY / Math.max(1, h) - 0.5) * 2;
        }, { passive: true });
        setInterval(() => { if (Math.random() < 0.65) spawnMeteor(); }, 4200);
        resize();
        requestAnimationFrame(animate);
        return { addWishStar };
      })();

      /* --- ON-DEMAND PHYSICS FIREWORKS CANVAS (0% Idle Battery Drain) --- */
      const Fireworks = (() => {
        const canvas = document.getElementById('fireworks-canvas');
        const ctx = canvas.getContext('2d');
        let w = 0, h = 0, dpr = 1, rafId = null;
        const rockets = [], particles = [];
        const PALETTE = ['#f3d58d', '#d4af37', '#b8892c', '#e8a898', '#fff7e0'];

        function resize() {
          dpr = Math.min(window.devicePixelRatio || 1, 2);
          w = window.innerWidth;
          h = window.innerHeight;
          canvas.width = w * dpr;
          canvas.height = h * dpr;
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function wake() {
          if (!rafId) rafId = requestAnimationFrame(animate);
        }

        function burst(x, y, count = 52, spread = 1) {
          const base = PALETTE[Math.floor(Math.random() * PALETTE.length)];
          for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.24;
            const speed = (Math.random() * 4.2 + 1.6) * spread;
            particles.push({
              x, y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              alpha: 1,
              decay: Math.random() * 0.015 + 0.011,
              size: Math.random() * 2.1 + 1.1,
              color: Math.random() < 0.65 ? base : PALETTE[Math.floor(Math.random() * PALETTE.length)],
              twinkle: Math.random() < 0.45
            });
          }
          wake();
        }

        function launch(tx, ty) {
          rockets.push({
            x: tx ?? (w * 0.2 + Math.random() * w * 0.6),
            y: h + 10,
            ty: ty ?? (h * 0.16 + Math.random() * h * 0.34),
            vy: -(Math.random() * 4 + 11.5),
            trail: []
          });
          wake();
        }

        function celebrate(waves = 5) {
          for (let i = 0; i < waves; i++) setTimeout(() => launch(), i * 300);
        }

        function animate() {
          ctx.clearRect(0, 0, w, h);
          for (let i = rockets.length - 1; i >= 0; i--) {
            const r = rockets[i];
            r.trail.push({ x: r.x, y: r.y });
            if (r.trail.length > 8) r.trail.shift();
            r.y += r.vy;
            r.vy *= 0.985;
            for (let j = 0; j < r.trail.length; j++) {
              const t = r.trail[j];
              ctx.beginPath();
              ctx.arc(t.x, t.y, 1.4, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(243, 213, 141, ${(j / r.trail.length) * 0.72})`;
              ctx.fill();
            }
            if (r.y <= r.ty || r.vy > -1.8) {
              burst(r.x, r.y, 58, 1.05);
              rockets.splice(i, 1);
            }
          }
          for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vx *= 0.968;
            p.vy = p.vy * 0.968 + 0.055;
            p.alpha -= p.decay;
            if (p.alpha <= 0) { particles.splice(i, 1); continue; }
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = Math.max(0, p.twinkle ? p.alpha * (0.45 + 0.55 * Math.random()) : p.alpha);
            ctx.fill();
          }
          ctx.globalAlpha = 1;

          if (rockets.length > 0 || particles.length > 0) {
            rafId = requestAnimationFrame(animate);
          } else {
            rafId = null;
          }
        }

        window.addEventListener('resize', resize);
        resize();
        return { launch, burst, celebrate };
      })();

      /* --- SCREEN MANAGEMENT --- */
      const countdownScreen = document.getElementById('countdown-screen');
      const passcodeScreen = document.getElementById('passcode-screen');
      const mainContent = document.getElementById('main-content');
      let simTargetMs = null;
      let countdownUnlocked = false;

      function showScreen(name) {
        countdownScreen.classList.add('hidden');
        passcodeScreen.classList.add('hidden');
        passcodeScreen.classList.remove('warp-out');
        mainContent.classList.add('hidden');

        if (name === 'countdown') {
          countdownScreen.classList.remove('hidden');
        } else if (name === 'passcode') {
          passcodeScreen.classList.remove('hidden');
        } else {
          mainContent.classList.remove('hidden');
          initScrollReveals();
        }
      }

      function tickCountdown() {
        const targetMs = simTargetMs !== null ? simTargetMs : new Date(CONFIG.targetYearDate).getTime();
        const diff = targetMs - Date.now();
        if (diff <= 0) {
          document.getElementById('cd-days').textContent = '00';
          document.getElementById('cd-hours').textContent = '00';
          document.getElementById('cd-mins').textContent = '00';
          document.getElementById('cd-secs').textContent = '00';
          if (!countdownScreen.classList.contains('hidden') && !countdownUnlocked) {
            countdownUnlocked = true;
            simTargetMs = null;
            SoundEngine.playUnlockChime();
            Fireworks.celebrate(5);
            setTimeout(() => showScreen('passcode'), 1200);
          }
          return;
        }
        const d = Math.floor(diff / 86400000);
        const h = Math.floor((diff / 3600000) % 24);
        const m = Math.floor((diff / 60000) % 60);
        const s = Math.floor((diff / 1000) % 60);
        document.getElementById('cd-days').textContent = String(d).padStart(2, '0');
        document.getElementById('cd-hours').textContent = String(h).padStart(2, '0');
        document.getElementById('cd-mins').textContent = String(m).padStart(2, '0');
        document.getElementById('cd-secs').textContent = String(s).padStart(2, '0');
      }

      /* --- PASSCODE VAULT --- */
      let entered = '';
      const dots = document.querySelectorAll('.code-dot');
      const vaultCard = document.getElementById('vault-card');
      const vaultFeedback = document.getElementById('vault-feedback');

      function renderDots(isError = false) {
        dots.forEach((d, i) => {
          d.classList.toggle('filled', !isError && i < entered.length);
          d.classList.toggle('error', isError);
        });
      }

      function pushDigit(digit) {
        const expected = String(CONFIG.passcode || '22112023');
        if (entered.length >= 8) return;
        haptic(12);
        SoundEngine.playKeyTap();
        entered += digit;
        vaultFeedback.style.opacity = '0';
        renderDots();

        if (entered.length === expected.length) {
          if (entered === expected) {
            haptic(20);
            SoundEngine.playUnlockChime();
            SoundEngine.startAmbient(1.4);
            passcodeScreen.classList.add('warp-out');
            Fireworks.celebrate(6);
            setTimeout(() => {
              entered = '';
              renderDots();
              showScreen('main');
              window.scrollTo({ top: 0, behavior: 'instant' });
            }, 840);
          } else {
            haptic(28);
            SoundEngine.playError();
            renderDots(true);
            vaultCard.classList.remove('shake-error');
            void vaultCard.offsetWidth;
            vaultCard.classList.add('shake-error');
            vaultFeedback.style.opacity = '1';
            setTimeout(() => { entered = ''; renderDots(false); }, 680);
          }
        }
      }

      document.querySelectorAll('.keypad-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const key = btn.dataset.key;
          const action = btn.dataset.action;
          if (key !== undefined) pushDigit(key);
          else if (action === 'clear') { haptic(10); SoundEngine.playKeyTap(); entered = ''; renderDots(); }
          else if (action === 'back') { haptic(10); SoundEngine.playKeyTap(); entered = entered.slice(0, -1); renderDots(); }
        });
      });

      window.addEventListener('keydown', (e) => {
        if (passcodeScreen.classList.contains('hidden')) return;
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
        if (e.key >= '0' && e.key <= '9') pushDigit(e.key);
        else if (e.key === 'Backspace') { entered = entered.slice(0, -1); renderDots(); }
      });

      /* --- HERO CELEBRATION --- */
      document.getElementById('celebrate-again-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        haptic(12);
        SoundEngine.playKeyTap();
        Fireworks.celebrate(4);
      });
      document.getElementById('hero-section').addEventListener('click', (e) => {
        if (e.target.closest('button') || e.target.closest('a')) return;
        Fireworks.burst(e.clientX, e.clientY, 44, 0.9);
      });

      /* --- ORBITAL LIVE COUNTER --- */
      function formatArabicUnit(n, singular, dual, plural, accusative) {
        if (n === 1) return singular;
        if (n === 2) return dual;
        if (n >= 3 && n <= 10) return `${n} ${plural}`;
        return `${n} ${accusative}`;
      }

      function updateCounter() {
        const start = new Date(CONFIG.startDate + 'T00:00:00');
        if (isNaN(start.getTime())) return;
        const now = new Date();
        const diffMs = Math.max(0, now - start);

        const totalDays = Math.floor(diffMs / 86400000);
        const hours = Math.floor((diffMs / 3600000) % 24);
        const mins = Math.floor((diffMs / 60000) % 60);
        const secs = Math.floor((diffMs / 1000) % 60);

        document.getElementById('rel-total-days').textContent = totalDays;
        document.getElementById('rel-hours').textContent = String(hours).padStart(2, '0');
        document.getElementById('rel-mins').textContent = String(mins).padStart(2, '0');
        document.getElementById('rel-secs').textContent = String(secs).padStart(2, '0');

        let years = now.getFullYear() - start.getFullYear();
        let months = now.getMonth() - start.getMonth();
        let days = now.getDate() - start.getDate();
        if (days < 0) {
          months -= 1;
          days += new Date(now.getFullYear(), now.getMonth(), 0).getDate();
        }
        if (months < 0) { years -= 1; months += 12; }

        const parts = [];
        if (years > 0) parts.push(formatArabicUnit(years, 'سنة', 'سنتين', 'سنوات', 'سنة'));
        if (months > 0) parts.push(formatArabicUnit(months, 'شهر', 'شهرين', 'شهور', 'شهر'));
        if (days > 0 || parts.length === 0) parts.push(formatArabicUnit(days, 'يوم', 'يومين', 'أيام', 'يوم'));
        document.getElementById('rel-breakdown').textContent = parts.join(' و ');
      }

      /* --- WAX-SEALED LETTER --- */
      const waxSealBtn = document.getElementById('wax-seal-btn');
      const letterSealed = document.getElementById('letter-sealed');
      const letterContent = document.getElementById('letter-content');
      let letterOpened = false;

      function renderLetterContent() {
        const container = document.getElementById('letter-body-container');
        container.innerHTML = '';

        const greetP = document.createElement('p');
        greetP.className = 'letter-para font-bold text-amber-200 text-2xl' + (letterOpened ? ' visible' : '');
        greetP.textContent = CONFIG.letterGreeting;
        container.appendChild(greetP);

        const paragraphs = String(CONFIG.letterBody || '').split(/\n\s*\n/).filter(Boolean);
        paragraphs.forEach((txt) => {
          const p = document.createElement('p');
          p.className = 'letter-para' + (letterOpened ? ' visible' : '');
          p.textContent = txt.trim();
          container.appendChild(p);
        });
      }

      waxSealBtn.addEventListener('click', () => {
        letterOpened = true;
        haptic(15);
        const rect = waxSealBtn.getBoundingClientRect();
        Fireworks.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 44, 0.72);
        SoundEngine.playUnlockChime();
        letterSealed.style.opacity = '0';
        letterSealed.style.transform = 'scale(0.94)';
        setTimeout(() => {
          letterSealed.classList.add('hidden');
          letterContent.classList.remove('hidden');
          letterContent.querySelectorAll('.letter-para').forEach((p, idx) => {
            setTimeout(() => p.classList.add('visible'), idx * 220);
          });
        }, 400);
      });

      /* --- 10-STAR HEART CONSTELLATION (Real 5-Pointed Glowing Stars) --- */
      const Constellation = (() => {
        const HEART_POINTS = [
          { x: 180, y: 98 }, { x: 242, y: 52 }, { x: 306, y: 92 }, { x: 302, y: 168 },
          { x: 245, y: 238 }, { x: 180, y: 300 }, { x: 115, y: 238 }, { x: 58, y: 168 },
          { x: 54, y: 92 }, { x: 118, y: 52 }
        ];
        const svgEl = document.getElementById('constellation-svg');
        const linesGroup = document.getElementById('constellation-lines');
        const starsGroup = document.getElementById('constellation-stars');
        const quoteEl = document.getElementById('constellation-quote');
        const counterEl = document.getElementById('constellation-counter');
        const instrEl = document.getElementById('constellation-instruction');
        let step = 0, completed = false, lastShownIdx = -1;

        function svgNode(tag, attrs = {}) {
          const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
          for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
          return el;
        }

        // Crisp 5-pointed star polygon points (outerR, innerR = 0.42 * outerR)
        function buildFivePointStar(cx, cy, outerR) {
          const innerR = outerR * 0.42;
          const pts = [];
          for (let i = 0; i < 10; i++) {
            const r = i % 2 === 0 ? outerR : innerR;
            const angle = (Math.PI / 5) * i - Math.PI / 2;
            pts.push(`${(cx + Math.cos(angle) * r).toFixed(2)},${(cy + Math.sin(angle) * r).toFixed(2)}`);
          }
          return pts.join(' ');
        }

        function renderStars() {
          starsGroup.innerHTML = '';
          HEART_POINTS.forEach((pt, idx) => {
            const g = svgNode('g', { class: 'cursor-pointer' });
            if (!completed && idx === step) {
              g.appendChild(svgNode('circle', {
                cx: pt.x, cy: pt.y, r: 15, fill: 'none', stroke: '#f3d58d',
                'stroke-width': '1.6', class: 'constellation-pulse'
              }));
            }
            g.appendChild(svgNode('circle', { cx: pt.x, cy: pt.y, r: 24, fill: 'transparent' }));
            const isLit = completed || idx < step;
            const isActive = !completed && idx === step;
            const outerR = isActive ? 13.5 : isLit ? 10.5 : 7.8;

            g.appendChild(svgNode('polygon', {
              points: buildFivePointStar(pt.x, pt.y, outerR),
              fill: isActive ? '#fff9e8' : isLit ? '#f3d58d' : 'rgba(243, 213, 141, 0.4)',
              stroke: isActive || isLit ? '#fff4d2' : 'rgba(243, 213, 141, 0.55)',
              'stroke-width': isActive ? '0.9' : '0.6',
              'stroke-linejoin': 'round',
              filter: (isActive || isLit) ? 'url(#starGlow)' : ''
            }));
            g.addEventListener('click', () => handleTap(idx));
            starsGroup.appendChild(g);
          });
        }

        function drawLine(a, b, isFinal = false) {
          const p1 = HEART_POINTS[a], p2 = HEART_POINTS[b];
          const len = Math.hypot(p2.x - p1.x, p2.y - p1.y);
          const line = svgNode('line', {
            x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y,
            stroke: isFinal ? 'url(#roseGoldGrad)' : 'rgba(243, 213, 141, 0.78)',
            'stroke-width': isFinal ? '2.5' : '1.8',
            'stroke-linecap': 'round',
            'stroke-dasharray': len,
            'stroke-dashoffset': len
          });
          linesGroup.appendChild(line);
          requestAnimationFrame(() => {
            line.style.transition = 'stroke-dashoffset 0.55s cubic-bezier(0.22, 1, 0.36, 1)';
            line.setAttribute('stroke-dashoffset', '0');
          });
        }

        function showQuote(text) {
          quoteEl.style.opacity = '0';
          quoteEl.style.transform = 'translateY(6px)';
          setTimeout(() => {
            quoteEl.textContent = text;
            quoteEl.style.opacity = '1';
            quoteEl.style.transform = 'translateY(0)';
          }, 180);
        }

        function handleTap(idx) {
          if (completed) {
            lastShownIdx = idx;
            haptic(12);
            SoundEngine.playStarNote(idx);
            showQuote(CONFIG.constellationMessages[idx] || '');
            return;
          }
          if (idx !== step) return;
          lastShownIdx = idx;
          haptic(12);
          SoundEngine.playStarNote(idx);
          const rect = svgEl.getBoundingClientRect();
          Fireworks.burst(
            rect.left + (HEART_POINTS[idx].x / 360) * rect.width,
            rect.top + (HEART_POINTS[idx].y / 340) * rect.height,
            22, 0.55
          );
          if (idx > 0) drawLine(idx - 1, idx);
          showQuote(CONFIG.constellationMessages[idx] || '');
          step++;
          counterEl.textContent = `${step} / 10`;

          if (step === HEART_POINTS.length) {
            completed = true;
            drawLine(HEART_POINTS.length - 1, 0, true);
            setTimeout(() => {
              linesGroup.querySelectorAll('line').forEach(l => {
                l.setAttribute('stroke', 'url(#roseGoldGrad)');
                l.setAttribute('stroke-width', '2.5');
              });
              Fireworks.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 68, 1.02);
              instrEl.textContent = "المسي أي نجمة عشان تقرئي كلامها تاني ✨";
            }, 400);
          }
          renderStars();
        }

        renderStars();
        return {
          refreshCurrentQuote() {
            if (lastShownIdx >= 0 && CONFIG.constellationMessages[lastShownIdx]) {
              quoteEl.textContent = CONFIG.constellationMessages[lastShownIdx];
            }
          }
        };
      })();

      /* --- LUCKY STAR --- */
      (() => {
        let pool = [], lastIdx = -1, rot = 0;
        const btn = document.getElementById('lucky-star-btn');
        const svg = document.getElementById('lucky-star-svg');
        const textEl = document.getElementById('lucky-star-text');

        function refill() {
          const notes = CONFIG.luckyStarNotes && CONFIG.luckyStarNotes.length ? CONFIG.luckyStarNotes : ['بحبك يا عمري ✨'];
          pool = notes.map((_, i) => i);
          for (let i = pool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [pool[i], pool[j]] = [pool[j], pool[i]];
          }
          if (pool[0] === lastIdx && pool.length > 1) [pool[0], pool[1]] = [pool[1], pool[0]];
        }

        btn.addEventListener('click', () => {
          const notes = CONFIG.luckyStarNotes && CONFIG.luckyStarNotes.length ? CONFIG.luckyStarNotes : ['بحبك يا عمري ✨'];
          if (pool.length === 0 || pool.some(i => i >= notes.length)) refill();
          const idx = pool.shift();
          lastIdx = idx;
          rot += 180;
          haptic(12);
          svg.classList.remove('lucky-star-idle');
          svg.style.transform = `rotate(${rot}deg) scale(1.18)`;
          setTimeout(() => { svg.style.transform = `rotate(${rot}deg) scale(1)`; }, 300);

          SoundEngine.playStarNote(idx % 10);
          const rect = btn.getBoundingClientRect();
          Fireworks.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 20, 0.48);

          textEl.style.opacity = '0';
          setTimeout(() => {
            textEl.textContent = notes[idx] || notes[0];
            textEl.style.opacity = '1';
          }, 180);
        });
      })();

      /* --- 2027 SKY WISH --- */
      (() => {
        const STORAGE_KEY = 'newyear_2027_wishes';
        const form = document.getElementById('wish-form');
        const input = document.getElementById('wish-input');
        const confirmEl = document.getElementById('wish-confirmation');
        const pillsEl = document.getElementById('wish-pills');

        let wishes = [];
        try { wishes = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch (e) {}

        function renderPills() {
          pillsEl.innerHTML = '';
          wishes.forEach(w => {
            const span = document.createElement('span');
            span.className = 'px-3.5 py-1.5 rounded-full liquid-glass-pill text-xs text-amber-100/85';
            span.textContent = `✦ ${w}`;
            pillsEl.appendChild(span);
          });
        }

        wishes.forEach(() => CosmicSky.addWishStar());
        renderPills();

        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const text = input.value.trim();
          if (!text) return;

          haptic(14);
          SoundEngine.playUnlockChime();
          const rect = input.getBoundingClientRect();
          const sx = rect.left + rect.width / 2;
          const sy = rect.top + rect.height / 2;
          const ex = window.innerWidth * (0.2 + Math.random() * 0.6);
          const ey = window.innerHeight * (0.12 + Math.random() * 0.24);

          const orb = document.createElement('div');
          orb.className = 'wish-orb';
          orb.style.left = `${sx}px`;
          orb.style.top = `${sy}px`;
          document.body.appendChild(orb);

          const anim = orb.animate([
            { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
            { transform: `translate(${ex - sx}px, ${ey - sy}px) scale(0.4)`, opacity: 0.9 }
          ], { duration: 1400, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });

          anim.onfinish = () => {
            orb.remove();
            CosmicSky.addWishStar(ex / window.innerWidth, ey / window.innerHeight);
            Fireworks.burst(ex, ey, 26, 0.52);
          };

          wishes.unshift(text);
          if (wishes.length > 6) wishes.pop();
          try { localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes)); } catch (e) {}
          renderPills();
          input.value = '';
          confirmEl.textContent = "أمنيتك وصلت للنجوم.. يا رب تتحقق كلها وإحنا سوا ✨";
          confirmEl.style.opacity = '1';
        });
      })();

      /* --- MOON VINYL AUDIO PLAYER + SMOOTH BACKGROUND CROSSFADE --- */
      const MoonPlayer = (() => {
        const playBtn = document.getElementById('music-play-btn');
        const playIcon = document.getElementById('play-icon');
        const pauseIcon = document.getElementById('pause-icon');
        const moonVinyl = document.getElementById('moon-vinyl');
        const seekEl = document.getElementById('music-seek');
        const curTimeEl = document.getElementById('music-current-time');
        const durTimeEl = document.getElementById('music-duration');
        const progressRing = document.getElementById('music-progress-ring');
        const beadWrap = document.getElementById('music-orbit-bead-wrap');
        const statusNote = document.getElementById('song-status-note');
        const visCanvas = document.getElementById('visualizer-canvas');
        const vCtx = visCanvas.getContext('2d');

        const CIRCUMFERENCE = 2 * Math.PI * 112;
        let isPlaying = false;
        let audioEl = null;
        let currentAudioSrc = '';
        let audioFailed = false;
        let analyser = null;
        let freqData = null;

        let fallbackTimer = null;
        let fallbackElapsed = 0;
        const FALLBACK_DURATION = 32;
        const MELODY = [329.63, 392.0, 493.88, 523.25, 493.88, 392.0, 329.63, 293.66, 329.63, 392.0, 440.0, 493.88, 440.0, 392.0, 329.63, 261.63];
        let melodyIdx = 0, fallbackPulse = 0;

        function formatTime(sec) {
          if (!isFinite(sec)) return '0:00';
          const m = Math.floor(sec / 60);
          const s = Math.floor(sec % 60);
          return `${m}:${String(s).padStart(2, '0')}`;
        }

        function canSafelyUseAnalyser(src) {
          const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
          if (isIOS || window.location.protocol === 'file:') return false;
          if (src.startsWith('blob:')) return true;
          if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
            try {
              const resolved = new URL(src, window.location.href);
              return resolved.origin === window.location.origin;
            } catch (e) {
              return false;
            }
          }
          return false;
        }

        function loadAudioSource(src) {
          if (audioEl) { audioEl.pause(); audioEl.src = ''; }
          currentAudioSrc = src || '';
          audioFailed = false;
          analyser = null;
          freqData = null;
          if (!src) return;

          // Never set crossOrigin='anonymous' on relative/local audio (breaks file:// playback)
          const el = new Audio();
          el.preload = 'auto';
          el.setAttribute('playsinline', '');
          el.addEventListener('loadedmetadata', () => {
            if (isFinite(el.duration)) durTimeEl.textContent = formatTime(el.duration);
            statusNote.classList.add('hidden');
          });
          el.addEventListener('error', () => {
            audioFailed = true;
          });
          el.addEventListener('ended', () => setPlaying(false));
          el.src = src;
          audioEl = el;
        }

        function connectAnalyser() {
          if (!audioEl || analyser || !canSafelyUseAnalyser(currentAudioSrc)) return;
          try {
            const ctx = SoundEngine.context;
            if (ctx) {
              const source = ctx.createMediaElementSource(audioEl);
              analyser = ctx.createAnalyser();
              analyser.fftSize = 128;
              source.connect(analyser);
              analyser.connect(ctx.destination);
              freqData = new Uint8Array(analyser.frequencyBinCount);
            }
          } catch (e) { analyser = null; }
        }

        function startFallbackMelody() {
          if (window.__STUDIO_ACTIVE) {
            statusNote.textContent = "تأكد إن ملف الأغنية موجود باسم assets/beit-kebeer.mp3 أو ارفعه من (تعديل ← الأغنية وواتساب) ✨";
            statusNote.classList.remove('hidden');
          }
          if (fallbackTimer) clearInterval(fallbackTimer);
          fallbackTimer = setInterval(() => {
            if (!isPlaying) return;
            const note = MELODY[melodyIdx % MELODY.length];
            SoundEngine.playTone(note, 0.9, 'sine', 0.055);
            SoundEngine.playTone(note * 0.5, 1.1, 'triangle', 0.024);
            fallbackPulse = 1;
            melodyIdx++;
            fallbackElapsed = (fallbackElapsed + 0.65) % FALLBACK_DURATION;
          }, 650);
        }

        function setPlaying(playing) {
          isPlaying = playing;
          playIcon.classList.toggle('hidden', playing);
          pauseIcon.classList.toggle('hidden', !playing);
          moonVinyl.classList.toggle('playing', playing);

          if (fallbackTimer) { clearInterval(fallbackTimer); fallbackTimer = null; }

          if (playing) {
            haptic(14);
            SoundEngine.ensureContext();
            SoundEngine.fadeOutBg(0.85, true);
            if (audioEl && !audioFailed) {
              connectAnalyser();
              audioEl.muted = SoundEngine.isMuted;
              const playPromise = audioEl.play();
              if (playPromise && typeof playPromise.then === 'function') {
                playPromise
                  .then(() => {
                    statusNote.classList.add('hidden');
                  })
                  .catch((err) => {
                    if (err && err.name === 'AbortError') return;
                    audioFailed = true;
                    if (isPlaying) startFallbackMelody();
                  });
              }
            } else {
              startFallbackMelody();
            }
          } else {
            if (audioEl) audioEl.pause();
            SoundEngine.fadeInBg(1.2);
          }
        }

        window.addEventListener('audioMuteChanged', (e) => {
          if (audioEl) audioEl.muted = e.detail.isMuted;
        });

        playBtn.addEventListener('click', () => setPlaying(!isPlaying));
        seekEl.addEventListener('input', () => {
          const pct = parseFloat(seekEl.value) / 100;
          if (audioEl && !audioFailed && isFinite(audioEl.duration)) {
            audioEl.currentTime = pct * audioEl.duration;
          } else {
            fallbackElapsed = pct * FALLBACK_DURATION;
          }
        });

        function resizeVis() {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          const rect = visCanvas.getBoundingClientRect();
          visCanvas.width = rect.width * dpr;
          visCanvas.height = rect.height * dpr;
          vCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function renderVis() {
          requestAnimationFrame(renderVis);
          if (document.hidden) return;

          const rect = visCanvas.getBoundingClientRect();
          const cw = rect.width, ch = rect.height;
          if (cw > 0 && ch > 0) {
            vCtx.clearRect(0, 0, cw, ch);
            const cx = cw / 2, cy = ch / 2, baseR = cw * 0.39, bars = 48;
            if (analyser && freqData && isPlaying) analyser.getByteFrequencyData(freqData);
            fallbackPulse *= 0.92;

            for (let i = 0; i < bars; i++) {
              const angle = (i / bars) * Math.PI * 2 - Math.PI / 2;
              let amp = 0.07;
              if (isPlaying) {
                if (analyser && freqData) amp = (freqData[i % freqData.length] || 0) / 255;
                else {
                  const t = Date.now() * 0.0045;
                  const wave = (Math.sin(t + i * 0.42) * 0.5 + 0.5) * 0.65 + (Math.cos(t * 1.7 - i * 0.28) * 0.5 + 0.5) * 0.35;
                  amp = 0.16 + wave * 0.44 + fallbackPulse * 0.28;
                }
              }
              const len = 4 + amp * 22;
              vCtx.strokeStyle = `rgba(243, 213, 141, ${0.2 + amp * 0.72})`;
              vCtx.lineWidth = 2;
              vCtx.lineCap = 'round';
              vCtx.beginPath();
              vCtx.moveTo(cx + Math.cos(angle) * baseR, cy + Math.sin(angle) * baseR);
              vCtx.lineTo(cx + Math.cos(angle) * (baseR + len), cy + Math.sin(angle) * (baseR + len));
              vCtx.stroke();
            }
          }

          let pct = 0;
          if (audioEl && !audioFailed && isFinite(audioEl.duration) && audioEl.duration > 0) {
            pct = audioEl.currentTime / audioEl.duration;
            curTimeEl.textContent = formatTime(audioEl.currentTime);
          } else {
            pct = fallbackElapsed / FALLBACK_DURATION;
            curTimeEl.textContent = formatTime(fallbackElapsed);
          }
          seekEl.value = (pct * 100).toFixed(1);
          progressRing.style.strokeDashoffset = CIRCUMFERENCE * (1 - pct);
          beadWrap.style.transform = `rotate(${pct * 360}deg)`;
        }

        window.addEventListener('resize', resizeVis);
        setTimeout(resizeVis, 120);
        requestAnimationFrame(renderVis);
        if (CONFIG.songUrl) loadAudioSource(CONFIG.songUrl);

        return { loadAudioSource, setPlaying };
      })();

      /* --- APPLY CONFIG TO DOM --- */
      function applyConfigToDOM() {
        document.getElementById('cd-date-badge').textContent = CONFIG.heroDateText;
        document.getElementById('hero-date-display').textContent = CONFIG.heroDateText;
        document.getElementById('hero-title-display').textContent = CONFIG.heroTitle;
        document.getElementById('passcode-hint-display').textContent = CONFIG.passcodeHint;
        document.getElementById('start-label-display').textContent = CONFIG.startLabel;
        document.getElementById('letter-title-display').textContent = CONFIG.letterTitle;
        document.getElementById('letter-signature-display').textContent = CONFIG.signature;
        document.getElementById('footer-signature-display').textContent = `معمول بكل حب عشانك • ${CONFIG.signature} • 2027`;
        document.getElementById('song-title-display').textContent = CONFIG.songTitle;
        document.getElementById('song-artist-display').textContent = CONFIG.songArtist;
        document.getElementById('song-caption-display').textContent = CONFIG.songCaption;
        renderLetterContent();
        updateCounter();
        tickCountdown();
        Constellation.refreshCurrentQuote();
      }

      function initScrollReveals() {
        const observer = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) entry.target.classList.add('in-view');
          });
        }, { threshold: 0.12 });
        document.querySelectorAll('.reveal-section').forEach(s => observer.observe(s));
      }

      applyConfigToDOM();
      setInterval(updateCounter, 1000);
      setInterval(tickCountdown, 500);

      // Initial screen selection
      if (window.__STUDIO_ACTIVE) {
        showScreen('main');
      } else {
        const targetMs = new Date(CONFIG.targetYearDate).getTime();
        if (CONFIG.enableCountdown && Date.now() < targetMs) showScreen('countdown');
        else showScreen('passcode');
      }

      // Expose hook for Studio Controller
      window.__APP_API = {
        updateConfig(newCfg) {
          const prevSongUrl = CONFIG.songUrl;
          CONFIG = Object.assign({}, CONFIG, newCfg);
          applyConfigToDOM();
          if (CONFIG.songUrl !== prevSongUrl) {
            MoonPlayer.setPlaying(false);
            MoonPlayer.loadAudioSource(CONFIG.songUrl);
          }
        },
        showScreen,
        simulateCountdown(seconds) {
          countdownUnlocked = false;
          simTargetMs = seconds === null ? null : (Date.now() + seconds * 1000 + 300);
          showScreen('countdown');
          tickCountdown();
        },
        loadAudioBlob(url) {
          MoonPlayer.setPlaying(false);
          MoonPlayer.loadAudioSource(url);
        },
        loadBgBlob(url) {
          SoundEngine.loadBgSource(url);
          if (SoundEngine.isBgPlaying) SoundEngine.startAmbient(0.8);
        },
        setBgVolume(v) {
          SoundEngine.setBgVolume(v);
        },
        toggleBgTest() {
          if (SoundEngine.isBgPlaying) {
            SoundEngine.fadeOutBg(0.4, false);
            return false;
          }
          SoundEngine.startAmbient(0.9);
          return true;
        }
      };
    })(CONFIG);
});
