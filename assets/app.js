/* =========================================================
   助眠老马 · 页面交互
   1) 夜景 canvas（星空 / 月亮 / 山坡 / 亮灯的小屋）
   2) 4-7-8 呼吸练习
   3) 滚动出现动画
   ========================================================= */

(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- 1. Night scene ---------------- */
  const canvas = document.getElementById("night");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    const hero = canvas.parentElement;
    let W = 0, H = 0, dpr = 1;
    let stars = [];
    let motes = [];
    let rafId = 0;
    const t0 = performance.now();

    const rand = (min, max) => min + Math.random() * (max - min);

    function buildScene() {
      const count = Math.max(70, Math.min(230, Math.round((W * H) / 9000)));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * W,
        y: Math.random() * H * 0.68,
        r: rand(0.5, 1.7),
        base: rand(0.25, 0.8),
        speed: rand(0.4, 1.4),
        phase: rand(0, Math.PI * 2),
      }));
      motes = Array.from({ length: W < 760 ? 8 : 14 }, () => ({
        x: rand(0.05, 0.95) * W,
        y: rand(0.58, 0.92) * H,
        r: rand(1, 2.1),
        phase: rand(0, Math.PI * 2),
        speed: rand(0.15, 0.35),
        amp: rand(14, 42),
      }));
    }

    function hillY(x, layer) {
      const base = H * (0.7 + layer * 0.075);
      return (
        base +
        Math.sin(x * 0.0021 + layer * 1.9) * H * 0.028 +
        Math.sin(x * 0.005 + layer * 0.7) * H * 0.012
      );
    }

    function drawHills(layer, fill) {
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 10) ctx.lineTo(x, hillY(x, layer));
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }

    function drawCabin(x, y, s) {
      if (s < 20) return;

      const glow = ctx.createRadialGradient(x, y - s * 0.5, 0, x, y - s * 0.5, s * 3.2);
      glow.addColorStop(0, "rgba(245, 190, 105, 0.2)");
      glow.addColorStop(1, "rgba(245, 190, 105, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y - s * 0.5, s * 3.2, 0, Math.PI * 2);
      ctx.fill();

      const w = s * 1.3, h = s * 0.82;
      ctx.fillStyle = "#050e10";
      ctx.fillRect(x - w / 2, y - h, w, h);

      ctx.beginPath();
      ctx.moveTo(x - w * 0.64, y - h + 2);
      ctx.lineTo(x, y - h - s * 0.62);
      ctx.lineTo(x + w * 0.64, y - h + 2);
      ctx.closePath();
      ctx.fill();

      ctx.fillRect(x + w * 0.24, y - h - s * 0.52, s * 0.16, s * 0.42);

      const ww = s * 0.26, wh = s * 0.24;
      const wx = x - w * 0.1, wy = y - h + s * 0.28;
      ctx.fillStyle = "#f2b866";
      ctx.fillRect(wx, wy, ww, wh);

      const wg = ctx.createRadialGradient(
        wx + ww / 2, wy + wh / 2, 1,
        wx + ww / 2, wy + wh / 2, s * 0.95
      );
      wg.addColorStop(0, "rgba(245, 190, 105, 0.32)");
      wg.addColorStop(1, "rgba(245, 190, 105, 0)");
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.arc(wx + ww / 2, wy + wh / 2, s * 0.95, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(90, 50, 15, 0.55)";
      ctx.lineWidth = Math.max(1, s * 0.024);
      ctx.beginPath();
      ctx.moveTo(wx + ww / 2, wy);
      ctx.lineTo(wx + ww / 2, wy + wh);
      ctx.moveTo(wx, wy + wh / 2);
      ctx.lineTo(wx + ww, wy + wh / 2);
      ctx.stroke();
    }

    function draw(now) {
      const t = (now - t0) / 1000;
      const mobile = W < 760;

      // sky
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#040b0e");
      sky.addColorStop(0.5, "#08171c");
      sky.addColorStop(1, "#102429");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // stars
      for (const s of stars) {
        const twinkle = reduceMotion ? s.base : s.base + Math.sin(t * s.speed + s.phase) * 0.3;
        ctx.globalAlpha = Math.max(0.05, Math.min(1, twinkle));
        ctx.fillStyle = "#e3ede9";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // moon
      const mx = W * 0.78;
      const my = H * (mobile ? 0.17 : 0.3);
      const mr = Math.max(30, Math.min(W, H) * 0.085);

      const halo = ctx.createRadialGradient(mx, my, mr * 0.6, mx, my, mr * 4.6);
      halo.addColorStop(0, "rgba(244, 228, 196, 0.2)");
      halo.addColorStop(0.4, "rgba(244, 228, 196, 0.06)");
      halo.addColorStop(1, "rgba(244, 228, 196, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(mx, my, mr * 4.6, 0, Math.PI * 2);
      ctx.fill();

      const moon = ctx.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, mr * 0.1, mx, my, mr);
      moon.addColorStop(0, "#fbf3df");
      moon.addColorStop(1, "#e7d2a4");
      ctx.fillStyle = moon;
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "rgba(160, 132, 82, 0.14)";
      ctx.beginPath();
      ctx.arc(mx - mr * 0.32, my - mr * 0.18, mr * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(mx + mr * 0.26, my + mr * 0.3, mr * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(mx + mr * 0.34, my - mr * 0.36, mr * 0.09, 0, Math.PI * 2);
      ctx.fill();

      // far & mid hills
      drawHills(0, "#0f272b");
      drawHills(1, "#0b1d21");

      // cabin on the mid hill
      const cx = W * (mobile ? 0.82 : 0.72);
      const cs = Math.max(30, Math.min(70, W * 0.055));
      drawCabin(cx, hillY(cx, 1) + 3, cs);

      // foreground hill
      drawHills(2, "#061013");

      // drifting fireflies
      for (const m of motes) {
        const x = m.x + Math.sin(t * m.speed + m.phase) * m.amp;
        const y = m.y + Math.cos(t * m.speed * 0.8 + m.phase) * 10;
        const a = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 0.9 + m.phase));
        ctx.globalAlpha = a;
        ctx.fillStyle = "#f6c47c";
        ctx.beginPath();
        ctx.arc(x, y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!reduceMotion) rafId = requestAnimationFrame(draw);
    }

    function resize() {
      const rect = hero.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, rect.width);
      H = Math.max(1, rect.height);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildScene();
      cancelAnimationFrame(rafId);
      draw(performance.now());
    }

    resize();
    window.addEventListener("resize", resize);
  }

  /* ---------------- 2. 4-7-8 breathing ---------------- */
  const circle = document.getElementById("breathCircle");
  const phaseEl = document.getElementById("breathPhase");
  const countEl = document.getElementById("breathCount");
  const cyclesEl = document.getElementById("breathCycles");
  const toggleBtn = document.getElementById("breathToggle");
  const resetBtn = document.getElementById("breathReset");

  if (circle && phaseEl && countEl && cyclesEl && toggleBtn && resetBtn) {
    const PHASES = [
      { label: "吸气", sec: 4, to: 1.0, hold: false },
      { label: "屏息", sec: 7, to: 1.0, hold: true },
      { label: "呼气", sec: 8, to: 0.78, hold: false },
    ];
    const TOTAL_CYCLES = 4;

    let running = false;
    let phaseIndex = 0;
    let cycles = 0;
    let phaseEnd = 0;
    let raf = 0;

    function setCircle(scale, seconds) {
      circle.style.transitionDuration = reduceMotion ? "0s" : seconds + "s";
      circle.style.transform = "scale(" + scale + ")";
    }

    function idle() {
      setCircle(0.78, 0.6);
      phaseEl.textContent = "准备好了吗";
      countEl.textContent = "4·7·8";
    }

    function finish() {
      running = false;
      phaseIndex = 0;
      cancelAnimationFrame(raf);
      setCircle(0.78, 0.8);
      phaseEl.textContent = "晚安";
      countEl.textContent = "✓";
      toggleBtn.textContent = "再来一轮";
    }

    function startPhase(i) {
      phaseIndex = i;
      const p = PHASES[i];
      phaseEl.textContent = p.label;
      setCircle(p.to, p.hold ? 0 : p.sec);
      phaseEnd = performance.now() + p.sec * 1000;
      cancelAnimationFrame(raf);

      const tick = (now) => {
        const remain = Math.max(0, phaseEnd - now);
        countEl.textContent = String(Math.ceil(remain / 1000));
        if (remain <= 0) {
          nextPhase();
          return;
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }

    function nextPhase() {
      if (phaseIndex < PHASES.length - 1) {
        startPhase(phaseIndex + 1);
        return;
      }
      cycles += 1;
      cyclesEl.textContent = String(cycles);
      if (cycles >= TOTAL_CYCLES) {
        finish();
      } else {
        startPhase(0);
      }
    }

    function start() {
      if (cycles >= TOTAL_CYCLES) {
        cycles = 0;
        cyclesEl.textContent = "0";
      }
      running = true;
      toggleBtn.textContent = "暂停";
      startPhase(0);
    }

    function pause() {
      running = false;
      cancelAnimationFrame(raf);
      setCircle(0.78, 0.6);
      phaseEl.textContent = "已暂停";
      countEl.textContent = "—";
      toggleBtn.textContent = "继续";
    }

    toggleBtn.addEventListener("click", () => {
      if (running) pause();
      else start();
    });

    resetBtn.addEventListener("click", () => {
      running = false;
      cycles = 0;
      cyclesEl.textContent = "0";
      cancelAnimationFrame(raf);
      toggleBtn.textContent = "开始练习";
      idle();
    });

    idle();
  }

  /* ---------------- 3. Reveal on scroll ---------------- */
  const revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("in"));
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("in");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
      );
      revealEls.forEach((el) => io.observe(el));
    }
  }
})();
