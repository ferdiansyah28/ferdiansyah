/* ==========================================================================
   FERDY // INTERACTIVE PORTFOLIO ENGINE
   ========================================================================== */

(() => {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ------------------------------------------------------------------------
     1. PRELOADER
     ------------------------------------------------------------------------ */
  const preloader = $("#preloader");
  const preloaderFill = $("#preloader-fill");
  const preloaderPct = $("#preloader-pct");
  let loadPct = 0;

  const finishPreloader = () => {
    if (!preloader) return;
    preloader.classList.add("is-done");
  };

  if (preloader) {
    const timer = setInterval(() => {
      loadPct += Math.floor(Math.random() * 18) + 14;
      if (loadPct >= 100) {
        loadPct = 100;
        clearInterval(timer);
        setTimeout(finishPreloader, 160);
      }
      if (preloaderFill) preloaderFill.style.width = `${loadPct}%`;
      if (preloaderPct) preloaderPct.textContent = `${loadPct}%`;
    }, 45);
    setTimeout(finishPreloader, 1200);
  }

  /* ------------------------------------------------------------------------
     2. WEB AUDIO SYNTHESIZER (OPTIONAL UI SOUND FX + BUZZER)
     ------------------------------------------------------------------------ */
  let soundEnabled = false;
  let audioCtx = null;

  const ensureAudio = () => {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  };

  const playTone = (freq = 540, duration = 0.055, type = "sine", gainVal = 0.04, force = false) => {
    if (!soundEnabled && !force) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(gainVal, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  };

  const soundBtn = $("#sound-toggle");
  const soundIcon = $("#sound-icon");
  if (soundBtn) {
    soundBtn.addEventListener("click", () => {
      soundEnabled = !soundEnabled;
      soundBtn.setAttribute("aria-pressed", String(soundEnabled));
      if (soundIcon) soundIcon.textContent = soundEnabled ? "🔊" : "🔇";
      if (soundEnabled) {
        playTone(680, 0.08, "triangle", 0.06, true);
        showToast("Efek suara interaktif aktif 🔊");
      } else {
        showToast("Efek suara dimatikan 🔇");
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. TOAST NOTIFICATION & COPY-TO-CLIPBOARD
     ------------------------------------------------------------------------ */
  const toastEl = $("#toast");
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2500);
  }

  $$(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const val = btn.dataset.copy;
      if (!val) return;
      try {
        await navigator.clipboard.writeText(val);
        playTone(760, 0.07, "sine", 0.05);
        showToast(`Disalin: ${val}`);
      } catch {
        showToast(`Info: ${val}`);
      }
    });
  });

  /* ------------------------------------------------------------------------
     4. THEME SWITCHER (FOREST / CYBER / SOLAR)
     ------------------------------------------------------------------------ */
  const themes = [
    { id: "forest", label: "Forest" },
    { id: "cyber", label: "Cyber" },
    { id: "solar", label: "Solar" }
  ];
  let themeIdx = 0;
  const themeBtn = $("#theme-toggle");
  const themeLabel = $("#theme-label");

  const applyTheme = (idx) => {
    themeIdx = idx % themes.length;
    const t = themes[themeIdx];
    document.documentElement.setAttribute("data-theme", t.id);
    if (themeLabel) themeLabel.textContent = t.label;
    playTone(580, 0.06, "triangle", 0.04);
    showToast(`Tema diubah ke ${t.label}`);
  };

  if (themeBtn) {
    themeBtn.addEventListener("click", () => applyTheme(themeIdx + 1));
  }

  /* ------------------------------------------------------------------------
     5. CLICK SPARKLE BURST CANVAS & CUSTOM SPRING CURSOR
     ------------------------------------------------------------------------ */
  const sparkCanvas = $("#spark-canvas");
  const sparkCtx = sparkCanvas ? sparkCanvas.getContext("2d") : null;
  const sparks = [];

  const resizeSparkCanvas = () => {
    if (!sparkCanvas) return;
    sparkCanvas.width = window.innerWidth;
    sparkCanvas.height = window.innerHeight;
  };
  resizeSparkCanvas();
  window.addEventListener("resize", resizeSparkCanvas);

  function spawnSparks(x, y, count = 14) {
    if (!sparkCtx) return;
    const styles = getComputedStyle(document.documentElement);
    const pRgb = styles.getPropertyValue("--accent-particle").trim() || "253, 174, 21";
    const lRgb = styles.getPropertyValue("--accent-line").trim() || "255, 107, 61";

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 1.6 + Math.random() * 4.2;
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.8,
        life: 1,
        decay: 0.024 + Math.random() * 0.02,
        size: 1.8 + Math.random() * 2.5,
        color: i % 2 === 0 ? pRgb : lRgb
      });
    }
  }

  function animateSparks() {
    if (sparkCtx) {
      sparkCtx.clearRect(0, 0, sparkCanvas.width, sparkCanvas.height);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.11;
        s.life -= s.decay;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        sparkCtx.beginPath();
        sparkCtx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        sparkCtx.fillStyle = `rgba(${s.color}, ${s.life})`;
        sparkCtx.fill();
      }
    }
    requestAnimationFrame(animateSparks);
  }
  animateSparks();

  document.addEventListener("pointerdown", (e) => {
    spawnSparks(e.clientX, e.clientY, 12);
    if (e.target.closest("button, a")) {
      playTone(460, 0.04, "sine", 0.03);
    }
  });

  // Custom Cursor & Magnetic Pull (Desktop fine pointer only)
  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const cursorDot = $("#cursor-dot");
  const cursorRing = $("#cursor-ring");

  if (isFinePointer && cursorDot && cursorRing) {
    let mx = -100, my = -100;
    let rx = -100, ry = -100;

    window.addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
      cursorDot.style.opacity = "1";
      cursorRing.style.opacity = "1";
      cursorDot.style.left = `${mx}px`;
      cursorDot.style.top = `${my}px`;
    });

    const loopCursor = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      cursorRing.style.left = `${rx}px`;
      cursorRing.style.top = `${ry}px`;
      requestAnimationFrame(loopCursor);
    };
    loopCursor();

    $$("a, button, input, textarea, .skill-chip, .xp-card").forEach((el) => {
      el.addEventListener("mouseenter", () => cursorRing.classList.add("is-hover"));
      el.addEventListener("mouseleave", () => cursorRing.classList.remove("is-hover"));
    });

    // Magnetic buttons
    $$(".magnetic").forEach((el) => {
      const strength = parseFloat(el.dataset.magnetic || "0.25");
      el.addEventListener("mousemove", (e) => {
        const rect = el.getBoundingClientRect();
        const dx = e.clientX - (rect.left + rect.width / 2);
        const dy = e.clientY - (rect.top + rect.height / 2);
        el.style.transform = `translate(${dx * strength}px, ${dy * strength}px)`;
      });
      el.addEventListener("mouseleave", () => {
        el.style.transform = "";
      });
    });
  }

  // Spotlight radial glow on cards
  $$(".spotlight-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });

  /* ------------------------------------------------------------------------
     6. HERO INTERACTIVE ENERGY GRID CANVAS
     ------------------------------------------------------------------------ */
  const heroSection = $("#home");
  const heroCanvas = $("#hero-canvas");
  const heroCtx = heroCanvas ? heroCanvas.getContext("2d") : null;
  let heroRunning = true;

  if (heroCanvas && heroCtx && heroSection) {
    const nodes = [];
    const pulses = [];
    const mouse = { x: -9999, y: -9999, active: false };

    const initHeroNodes = () => {
      heroCanvas.width = heroSection.clientWidth;
      heroCanvas.height = heroSection.clientHeight;
      nodes.length = 0;
      const count = Math.min(72, Math.max(32, Math.floor((heroCanvas.width * heroCanvas.height) / 18000)));
      for (let i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * heroCanvas.width,
          y: Math.random() * heroCanvas.height,
          vx: (Math.random() - 0.5) * 0.65,
          vy: (Math.random() - 0.5) * 0.65,
          r: 1.8 + Math.random() * 2.2,
          energy: 0
        });
      }
    };

    initHeroNodes();
    window.addEventListener("resize", initHeroNodes);

    heroSection.addEventListener("mousemove", (e) => {
      const rect = heroSection.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    });
    heroSection.addEventListener("mouseleave", () => {
      mouse.active = false;
    });
    heroSection.addEventListener("click", (e) => {
      if (e.target.closest("a, button")) return;
      const rect = heroSection.getBoundingClientRect();
      pulses.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        radius: 6,
        alpha: 0.9
      });
      playTone(320, 0.14, "triangle", 0.05);
    });

    const heroObserver = new IntersectionObserver(
      (entries) => {
        heroRunning = entries[0].isIntersecting;
      },
      { threshold: 0.05 }
    );
    heroObserver.observe(heroSection);

    const drawHero = () => {
      if (heroRunning) {
        const w = heroCanvas.width;
        const h = heroCanvas.height;
        heroCtx.clearRect(0, 0, w, h);

        const styles = getComputedStyle(document.documentElement);
        const pRgb = styles.getPropertyValue("--accent-particle").trim() || "253, 174, 21";
        const lRgb = styles.getPropertyValue("--accent-line").trim() || "255, 107, 61";

        // Update pulses
        for (let i = pulses.length - 1; i >= 0; i--) {
          const p = pulses[i];
          p.radius += 6.5;
          p.alpha -= 0.018;
          if (p.alpha <= 0) {
            pulses.splice(i, 1);
            continue;
          }
          heroCtx.beginPath();
          heroCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          heroCtx.strokeStyle = `rgba(${pRgb}, ${p.alpha})`;
          heroCtx.lineWidth = 2;
          heroCtx.stroke();

          nodes.forEach((n) => {
            const dist = Math.hypot(n.x - p.x, n.y - p.y);
            if (Math.abs(dist - p.radius) < 28) n.energy = 1;
          });
        }

        // Update & draw nodes
        for (let i = 0; i < nodes.length; i++) {
          const a = nodes[i];
          a.x += a.vx;
          a.y += a.vy;
          if (a.x < 0 || a.x > w) a.vx *= -1;
          if (a.y < 0 || a.y > h) a.vy *= -1;
          a.energy = Math.max(0, a.energy - 0.02);

          if (mouse.active) {
            const dx = mouse.x - a.x;
            const dy = mouse.y - a.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 170) {
              const force = (170 - dist) / 170;
              a.x += dx * 0.006 * force;
              a.y += dy * 0.006 * force;
              heroCtx.beginPath();
              heroCtx.moveTo(a.x, a.y);
              heroCtx.lineTo(mouse.x, mouse.y);
              heroCtx.strokeStyle = `rgba(${lRgb}, ${0.35 * force})`;
              heroCtx.lineWidth = 1.1;
              heroCtx.stroke();
            }
          }

          for (let j = i + 1; j < nodes.length; j++) {
            const b = nodes[j];
            const dist = Math.hypot(a.x - b.x, a.y - b.y);
            if (dist < 135) {
              const alpha = ((135 - dist) / 135) * 0.28 + Math.max(a.energy, b.energy) * 0.25;
              heroCtx.beginPath();
              heroCtx.moveTo(a.x, a.y);
              heroCtx.lineTo(b.x, b.y);
              heroCtx.strokeStyle = `rgba(${pRgb}, ${alpha})`;
              heroCtx.lineWidth = 1;
              heroCtx.stroke();
            }
          }

          heroCtx.beginPath();
          heroCtx.arc(a.x, a.y, a.r + a.energy * 2.5, 0, Math.PI * 2);
          heroCtx.fillStyle = a.energy > 0.2 ? `rgba(${lRgb}, 0.95)` : `rgba(${pRgb}, 0.72)`;
          heroCtx.fill();
        }
      }
      requestAnimationFrame(drawHero);
    };
    drawHero();
  }

  // 3D Holographic Portrait Card Tilt & Display Parallax
  const tiltStage = $("#hero-tilt-card");
  const parallaxLines = $$("[data-parallax-x]");

  if (isFinePointer && heroSection) {
    heroSection.addEventListener("mousemove", (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;

      if (tiltStage) {
        tiltStage.style.transform = `perspective(900px) rotateY(${nx * 8}deg) rotateX(${-ny * 8}deg)`;
      }
      parallaxLines.forEach((line) => {
        const speed = parseFloat(line.dataset.parallaxX || "12");
        line.style.transform = `translateX(${nx * speed}px)`;
      });
    });

    heroSection.addEventListener("mouseleave", () => {
      if (tiltStage) tiltStage.style.transform = "";
      parallaxLines.forEach((line) => {
        line.style.transform = "";
      });
    });
  }

  // Typewriter Role Ticker
  const roleEl = $("#typewriter-role");
  const roles = [
    "TEKNIK SISTEM ENERGI",
    "ASISTEN LAB TEKNIK DIGITAL",
    "ENERGI TERBARUKAN & IOT",
    "INSTITUT TEKNOLOGI PLN"
  ];
  if (roleEl) {
    let rIdx = 0;
    let cIdx = roles[0].length;
    let deleting = true;

    const tickRole = () => {
      const target = roles[rIdx];
      if (!deleting) {
        cIdx++;
        roleEl.textContent = target.slice(0, cIdx);
        if (cIdx === target.length) {
          deleting = true;
          setTimeout(tickRole, 2100);
          return;
        }
        setTimeout(tickRole, 60);
      } else {
        cIdx--;
        roleEl.textContent = target.slice(0, cIdx);
        if (cIdx === 0) {
          deleting = false;
          rIdx = (rIdx + 1) % roles.length;
          setTimeout(tickRole, 320);
          return;
        }
        setTimeout(tickRole, 32);
      }
    };
    setTimeout(tickRole, 2200);
  }

  /* ------------------------------------------------------------------------
     7. NAVIGATION PILL INDICATOR, SCROLLSPY & SCROLL POWER METER
     ------------------------------------------------------------------------ */
  const navLinks = $$(".nav__link");
  const indicator = $("#nav-indicator");
  const sections = ["home", "about", "experience", "projects", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const meterBar = $("#scroll-meter-bar");

  function moveIndicator(activeEl) {
    if (!indicator || !activeEl) return;
    if (window.innerWidth <= 860) {
      indicator.style.width = `${activeEl.offsetWidth}px`;
      indicator.style.transform = `translateX(${activeEl.offsetLeft}px)`;
      return;
    }
    indicator.style.width = `${activeEl.offsetWidth}px`;
    indicator.style.transform = `translateX(${activeEl.offsetLeft}px)`;
  }

  function updateNavOnScroll() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (meterBar && docHeight > 0) {
      meterBar.style.width = `${Math.min(100, (scrollTop / docHeight) * 100)}%`;
    }

    const probe = scrollTop + window.innerHeight * 0.35;
    let currentId = sections[0]?.id || "home";
    for (const sec of sections) {
      if (probe >= sec.offsetTop) currentId = sec.id;
    }

    let activeLink = null;
    navLinks.forEach((link) => {
      const match = link.dataset.section === currentId;
      link.classList.toggle("is-active", match);
      if (match) activeLink = link;
    });
    if (activeLink) moveIndicator(activeLink);
  }

  window.addEventListener("scroll", updateNavOnScroll, { passive: true });
  window.addEventListener("resize", () => {
    const active = $(".nav__link.is-active") || navLinks[0];
    moveIndicator(active);
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      const active = $(".nav__link.is-active") || navLinks[0];
      moveIndicator(active);
    });
  }
  updateNavOnScroll();

  /* ------------------------------------------------------------------------
     8. REVEAL OBSERVER, FERDY MARKER & STAT COUNTERS
     ------------------------------------------------------------------------ */
  const revealEls = $$(".reveal");
  const revealObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );
  revealEls.forEach((el) => revealObs.observe(el));

  const ferdyMark = $("#ferdy-mark");
  if (ferdyMark) {
    const markObs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          ferdyMark.classList.add("is-marked");
          markObs.disconnect();
        }
      },
      { threshold: 0.7 }
    );
    markObs.observe(ferdyMark);
  }

  const statNums = $$("[data-count]");
  const statObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseFloat(el.dataset.count || "0");
        const decimals = parseInt(el.dataset.decimals || "0", 10);
        const start = performance.now();
        const dur = 950;
        const step = (now) => {
          const p = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = (target * eased).toFixed(decimals);
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        statObs.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );
  statNums.forEach((el) => statObs.observe(el));

  // Live Tangerang WIB Clock
  const clockEl = $("#wib-clock");
  const updateClock = () => {
    if (!clockEl) return;
    try {
      const now = new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Jakarta",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      }).format(new Date());
      clockEl.textContent = `${now} WIB`;
    } catch {
      clockEl.textContent = "Jakarta WIB";
    }
  };
  updateClock();
  setInterval(updateClock, 1000);

  /* ------------------------------------------------------------------------
     9. INTERACTIVE SKILLS & INTERESTS INSPECTOR
     ------------------------------------------------------------------------ */
  const skillData = {
    "teknik-digital": {
      name: "⚡ Teknik Digital",
      level: 90,
      desc: "Memahami gerbang logika, adder 4-bit (IC 7483), decoder BCD ke seven-segment (IC 7447), serta simulasi rangkaian digital di Proteus dan bimbingan praktikum mahasiswa.",
      tags: ["IC 7483 & 7447", "Proteus", "Asisten Lab ITPLN"]
    },
    "praktikum-lab": {
      name: "🔬 Praktikum Laboratorium",
      level: 88,
      desc: "Berpengalaman mendampingi dosen mempersiapkan modul, mengawasi eksperimen mahasiswa, dan memastikan prosedur keselamatan laboratorium terpenuhi.",
      tags: ["Bimbingan Mahasiswa", "Prosedur K3 Lab", "Elektronika Dasar"]
    },
    "perawatan-alat": {
      name: "🛠 Perawatan Alat Lab",
      level: 85,
      desc: "Menjaga kalibrasi dasar, kelayakan pakai, dan inventaris komponen serta instrumen di Laboratorium Teknik Digital ITPLN.",
      tags: ["Kalibrasi Dasar", "Inventaris Komponen", "Troubleshooting"]
    },
    "kerja-tim": {
      name: "🤝 Kerja Tim",
      level: 92,
      desc: "Terbiasa berkolaborasi lintas divisi dalam kepanitiaan skala kampus (PLN Energy Management, LKMM Pra-TD, Pengabdian Masyarakat) maupun biro organisasi.",
      tags: ["Kolaborasi Lintas Divisi", "BEM & Biro", "Komitmen Bersama"]
    },
    komunikatif: {
      name: "💬 Komunikatif",
      level: 88,
      desc: "Menyampaikan materi praktikum secara jelas kepada praktikan serta menjaga koordinasi eksternal di Biro Kemitraan dan delegasi acara.",
      tags: ["Public Speaking", "Biro Kemitraan", "Asistensi Lab"]
    },
    disiplin: {
      name: "⏱ Disiplin",
      level: 95,
      desc: "Terbentuk melalui latar belakang pesantren, peran Wakil Ketua OSIS penegak tata tertib, dan konsistensi menjaga IPK 3,60 sambil aktif berorganisasi.",
      tags: ["Manajemen Waktu", "Tata Tertib", "IPK 3,60"]
    },
    organisasi: {
      name: "🏛 Pengembangan Organisasi",
      level: 89,
      desc: "Aktif membangun tata kelola biro yang rapi sebagai Kepala Biro Inventaris dan Kesekretarian serta Staff Biro Kemitraan.",
      tags: ["Tata Kelola Biro", "Kesekretariatan", "Kemitraan"]
    },
    kepemimpinan: {
      name: "🧭 Kepemimpinan",
      level: 90,
      desc: "Memimpin panitia Hari Santri Nasional (>60 peserta), Bazaar Santri Nasional, dan menjabat sebagai Wakil Ketua OSIS.",
      tags: ["Ketua Pelaksana", "Wakil Ketua OSIS", "Koordinasi Tim"]
    },
    "teknologi-energi": {
      name: "🌱 Teknologi Energi",
      level: 91,
      desc: "Mendalami sistem tenaga listrik, dekarbonisasi (Green Attributes), Green Hydrogen (Nilai 92,5 IESR), dan Green Jobs bersama WWF-Indonesia.",
      tags: ["Green Hydrogen", "Dekarbonisasi", "Sistem Tenaga"]
    }
  };

  const skillChips = $$(".skill-chip");
  const siName = $("#si-name");
  const siLevel = $("#si-level");
  const siBar = $("#si-bar");
  const siDesc = $("#si-desc");
  const siTags = $("#si-tags");

  skillChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const key = chip.dataset.skill;
      const data = skillData[key];
      if (!data) return;

      skillChips.forEach((c) => c.classList.remove("is-selected"));
      chip.classList.add("is-selected");

      if (siName) siName.textContent = data.name;
      if (siLevel) siLevel.textContent = `${data.level}%`;
      if (siBar) siBar.style.width = `${data.level}%`;
      if (siDesc) siDesc.textContent = data.desc;
      if (siTags) {
        siTags.innerHTML = data.tags.map((t) => `<span>${t}</span>`).join("");
      }
      playTone(620, 0.05, "sine", 0.04);
    });
  });

  /* ------------------------------------------------------------------------
     10. EXPERIENCE SECTION: FILTERING & STICKY SCROLL TRACKER
     ------------------------------------------------------------------------ */
  const xpFilters = $$(".xp-filter");
  const xpCards = $$(".xp-card");
  const xpHeaders = $$(".xp-group-header");
  const xpGroupBadge = $("#xp-group");
  const xpCur = $("#xp-cur");
  const xpTotal = $("#xp-total");
  const xpProgressBar = $("#xp-progress-bar");

  let activeFilter = "all";

  function getVisibleXpCards() {
    return xpCards.filter((c) => !c.classList.contains("is-hidden"));
  }

  function updateXpTracker() {
    const visible = getVisibleXpCards();
    const total = visible.length;
    if (xpTotal) xpTotal.textContent = String(total).padStart(2, "0");
    if (!total) return;

    const mid = window.innerHeight * 0.42;
    let currentIdx = 0;
    let bestDist = Infinity;

    visible.forEach((card, i) => {
      const rect = card.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      const dist = Math.abs(center - mid);
      if (dist < bestDist) {
        bestDist = dist;
        currentIdx = i;
      }
    });

    xpCards.forEach((c) => c.classList.remove("is-current"));
    const curCard = visible[currentIdx];
    if (curCard) {
      curCard.classList.add("is-current");
      if (xpGroupBadge) {
        xpGroupBadge.textContent =
          activeFilter === "all" ? curCard.dataset.catLabel || "EXPERIENCE" : activeFilter.toUpperCase();
      }
    }

    if (xpCur) xpCur.textContent = String(currentIdx + 1).padStart(2, "0");
    if (xpProgressBar) {
      xpProgressBar.style.width = `${((currentIdx + 1) / total) * 100}%`;
    }
  }

  xpFilters.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter || "all";
      xpFilters.forEach((f) => f.classList.remove("is-active"));
      btn.classList.add("is-active");

      xpCards.forEach((card) => {
        const show = activeFilter === "all" || card.dataset.cat === activeFilter;
        card.classList.toggle("is-hidden", !show);
      });

      xpHeaders.forEach((hdr) => {
        const show = activeFilter === "all" || hdr.dataset.groupHeader === activeFilter;
        hdr.classList.toggle("is-hidden", !show);
      });

      playTone(520, 0.05, "triangle", 0.04);
      updateXpTracker();
    });
  });

  window.addEventListener("scroll", updateXpTracker, { passive: true });
  updateXpTracker();

  /* ------------------------------------------------------------------------
     11. PROJECTS: TABS, LIGHTBOX & LIVE HARDWARE SIMULATORS
     ------------------------------------------------------------------------ */
  // Project tabs
  $$(".project-card").forEach((card) => {
    const tabs = $$(".project-tab", card);
    const panels = $$(".project-panel", card);

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const targetId = tab.dataset.ptab;
        tabs.forEach((t) => t.classList.remove("is-active"));
        panels.forEach((p) => p.classList.remove("is-active"));
        tab.classList.add("is-active");
        const targetPanel = document.getElementById(targetId);
        if (targetPanel) targetPanel.classList.add("is-active");
        playTone(660, 0.05, "sine", 0.04);
      });
    });
  });

  // Lightbox Modal
  const lightbox = $("#lightbox");
  const lightboxImg = $("#lightbox-img");
  const lightboxCaption = $("#lightbox-caption");

  $$("[data-lightbox]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!lightbox || !lightboxImg) return;
      lightboxImg.src = btn.dataset.lightbox;
      lightboxImg.alt = btn.dataset.caption || "Project preview";
      if (lightboxCaption) lightboxCaption.textContent = btn.dataset.caption || "";
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
    });
  });

  $$("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", () => {
      if (!lightbox) return;
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
    });
  });

  // Simulator 1: Smart Cane Ultrasonic HC-SR04
  const caneRange = $("#cane-range");
  const caneDistVal = $("#cane-dist-val");
  const caneObstacle = $("#cane-obstacle");
  const caneStatus = $("#cane-status");
  const caneStatusText = $("#cane-status-text");
  const caneAudioBtn = $("#cane-audio-btn");
  let caneAudioOn = false;
  let caneBeepTimer = null;

  function updateCaneSim() {
    if (!caneRange) return;
    const dist = parseInt(caneRange.value, 10);
    if (caneDistVal) caneDistVal.textContent = `${dist} cm`;
    if (caneObstacle) {
      const pct = 36 + ((dist - 8) / (180 - 8)) * 56;
      caneObstacle.style.left = `${pct}%`;
    }

    if (dist <= 30) {
      caneStatus?.setAttribute("data-state", "danger");
      if (caneStatusText) caneStatusText.textContent = "BAHAYA (< 30 cm) — Buzzer berbunyi cepat!";
    } else if (dist <= 65) {
      caneStatus?.setAttribute("data-state", "warn");
      if (caneStatusText) caneStatusText.textContent = "WASPADA (31–65 cm) — Halangan terdeteksi di depan";
    } else {
      caneStatus?.setAttribute("data-state", "safe");
      if (caneStatusText) caneStatusText.textContent = "AMAN — Jalur depan bebas halangan (batas aman 65 cm)";
    }
  }

  function scheduleCaneBeep() {
    clearTimeout(caneBeepTimer);
    if (!caneAudioOn || !caneRange) return;
    const dist = parseInt(caneRange.value, 10);
    if (dist <= 65) {
      playTone(dist <= 30 ? 1150 : 820, 0.06, "square", 0.035, true);
      const interval = Math.max(120, dist * 7);
      caneBeepTimer = setTimeout(scheduleCaneBeep, interval);
    } else {
      caneBeepTimer = setTimeout(scheduleCaneBeep, 400);
    }
  }

  if (caneRange) {
    caneRange.addEventListener("input", updateCaneSim);
    updateCaneSim();
  }

  if (caneAudioBtn) {
    caneAudioBtn.addEventListener("click", () => {
      caneAudioOn = !caneAudioOn;
      caneAudioBtn.classList.toggle("is-on", caneAudioOn);
      caneAudioBtn.setAttribute("aria-pressed", String(caneAudioOn));
      caneAudioBtn.textContent = caneAudioOn ? "🔊 Buzzer Audio: ON" : "🔇 Buzzer Audio: OFF";
      if (caneAudioOn) {
        scheduleCaneBeep();
      } else {
        clearTimeout(caneBeepTimer);
      }
    });
  }

  // Simulator 2: 4-Bit Binary Adder (IC 7483 + IC 7447 + 7-Segment)
  const segMap = {
    0: ["a", "b", "c", "d", "e", "f"],
    1: ["b", "c"],
    2: ["a", "b", "g", "e", "d"],
    3: ["a", "b", "g", "c", "d"],
    4: ["f", "g", "b", "c"],
    5: ["a", "f", "g", "c", "d"],
    6: ["a", "f", "g", "e", "d", "c"],
    7: ["a", "b", "c"],
    8: ["a", "b", "c", "d", "e", "f", "g"],
    9: ["a", "b", "c", "d", "f", "g"],
    10: ["a", "b", "c", "e", "f", "g"], // A
    11: ["f", "e", "g", "c", "d"], // b
    12: ["a", "f", "e", "d"], // C
    13: ["b", "c", "d", "e", "g"], // d
    14: ["a", "f", "g", "e", "d"], // E
    15: ["a", "f", "g", "e"] // F
  };

  const buildSevenSeg = (el) => {
    if (!el) return;
    el.innerHTML = ["a", "b", "c", "d", "e", "f", "g"]
      .map((s) => `<span class="seg seg-${s}" data-seg="${s}"></span>`)
      .join("");
  };

  const renderSevenSeg = (el, val) => {
    if (!el) return;
    const active = segMap[val & 15] || [];
    $$(".seg", el).forEach((seg) => {
      seg.classList.toggle("is-lit", active.includes(seg.dataset.seg));
    });
  };

  const segA = $("#seg-a");
  const segB = $("#seg-b");
  const segSum = $("#seg-sum");
  const carryLed = $("#carry-led");
  const valALabel = $("#val-a");
  const valBLabel = $("#val-b");
  const adderReadout = $("#adder-readout");

  [segA, segB, segSum].forEach(buildSevenSeg);

  let inputA = 5;
  let inputB = 3;

  function syncAdderUI() {
    $$('.bit-switches[data-target="A"] .bit-btn').forEach((btn) => {
      const bit = parseInt(btn.dataset.bit, 10);
      const isOn = Boolean((inputA >> bit) & 1);
      btn.classList.toggle("is-on", isOn);
      btn.textContent = isOn ? "1" : "0";
    });
    $$('.bit-switches[data-target="B"] .bit-btn').forEach((btn) => {
      const bit = parseInt(btn.dataset.bit, 10);
      const isOn = Boolean((inputB >> bit) & 1);
      btn.classList.toggle("is-on", isOn);
      btn.textContent = isOn ? "1" : "0";
    });

    const sum = inputA + inputB;
    const low4 = sum & 15;
    const carry = sum > 15 ? 1 : 0;

    if (valALabel) valALabel.textContent = String(inputA);
    if (valBLabel) valBLabel.textContent = String(inputB);
    renderSevenSeg(segA, inputA);
    renderSevenSeg(segB, inputB);
    renderSevenSeg(segSum, low4);
    if (carryLed) carryLed.classList.toggle("is-lit", carry === 1);

    const binA = inputA.toString(2).padStart(4, "0");
    const binB = inputB.toString(2).padStart(4, "0");
    const binS = sum.toString(2).padStart(carry ? 5 : 4, "0");
    if (adderReadout) {
      adderReadout.textContent = `Biner: ${binA} + ${binB} = ${binS} (Desimal: ${sum}${carry ? " · Carry C4=1" : ""})`;
    }
  }

  $$(".bit-switches").forEach((group) => {
    const target = group.dataset.target;
    $$(".bit-btn", group).forEach((btn) => {
      btn.addEventListener("click", () => {
        const bit = parseInt(btn.dataset.bit, 10);
        if (target === "A") inputA ^= 1 << bit;
        else inputB ^= 1 << bit;
        playTone(720, 0.04, "square", 0.03);
        syncAdderUI();
      });
    });
  });

  $$(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      inputA = parseInt(btn.dataset.a || "0", 10);
      inputB = parseInt(btn.dataset.b || "0", 10);
      playTone(620, 0.05, "triangle", 0.04);
      syncAdderUI();
    });
  });

  syncAdderUI();

  /* ------------------------------------------------------------------------
     12. CONTACT COMPOSER (EMAIL & WHATSAPP)
     ------------------------------------------------------------------------ */
  const topicPills = $$(".topic-pill");
  let selectedTopic = "Kolaborasi Proyek";

  topicPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      topicPills.forEach((p) => p.classList.remove("is-active"));
      pill.classList.add("is-active");
      selectedTopic = pill.dataset.topic || "Diskusi";
      playTone(540, 0.04, "sine", 0.03);
    });
  });

  const contactForm = $("#contact-form");
  const msgName = $("#msg-name");
  const msgBody = $("#msg-body");
  const sendWaBtn = $("#send-wa-btn");

  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = msgName?.value.trim() || "Pengunjung";
      const body = msgBody?.value.trim() || "";
      const subject = encodeURIComponent(`[Portfolio] ${selectedTopic} dari ${name}`);
      const mailBody = encodeURIComponent(`Halo Ferdy,\n\nNama: ${name}\nTopik: ${selectedTopic}\n\n${body}`);
      showToast("Membuka aplikasi email Anda...");
      window.location.href = `mailto:ferdiansyahagustian7@gmail.com?subject=${subject}&body=${mailBody}`;
    });
  }

  if (sendWaBtn) {
    sendWaBtn.addEventListener("click", () => {
      const name = msgName?.value.trim() || "Pengunjung";
      const body = msgBody?.value.trim() || "Halo Ferdy, saya tertarik berdiskusi setelah melihat portofolio Anda.";
      const text = encodeURIComponent(`Halo Ferdy! Saya ${name} (${selectedTopic}).\n\n${body}`);
      showToast("Membuka WhatsApp...");
      window.open(`https://wa.me/6281287412159?text=${text}`, "_blank", "noopener,noreferrer");
    });
  }

  /* ------------------------------------------------------------------------
     13. COMMAND PALETTE (CTRL+K)
     ------------------------------------------------------------------------ */
  const cmdModal = $("#cmd-modal");
  const cmdInput = $("#cmd-input");
  const cmdList = $("#cmd-list");
  const cmdTrigger = $("#cmd-trigger");

  const commands = [
    { label: "🏠 Ke Bagian Home", hint: "#home", action: () => location.assign("#home") },
    { label: "👤 Ke Bagian About & Skills", hint: "#about", action: () => location.assign("#about") },
    { label: "💼 Ke Bagian Experience (15 Item)", hint: "#experience", action: () => location.assign("#experience") },
    { label: "⚡ Buka Simulator Smart Cane", hint: "Projects", action: () => { location.assign("#projects"); $('[data-ptab="sim-1"]')?.click(); } },
    { label: "🔢 Buka Simulator IC 7483 (7-Segment)", hint: "Projects", action: () => { location.assign("#projects"); $('[data-ptab="sim-2"]')?.click(); } },
    { label: "✉ Salin Email Ferdy", hint: "Copy", action: () => $('[data-copy="ferdiansyahagustian7@gmail.com"]')?.click() },
    { label: "🎨 Ganti Tema Warna", hint: "Theme", action: () => applyTheme(themeIdx + 1) },
    { label: "🔊 Toggle Efek Suara", hint: "Audio", action: () => soundBtn?.click() },
    { label: "💬 Ke Bagian Contact", hint: "#contact", action: () => location.assign("#contact") }
  ];

  function renderCmds(query = "") {
    if (!cmdList) return;
    const q = query.trim().toLowerCase();
    const filtered = commands.filter((c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));
    cmdList.innerHTML = "";
    filtered.forEach((cmd) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cmd-item";
      btn.innerHTML = `<span>${cmd.label}</span><span>${cmd.hint}</span>`;
      btn.addEventListener("click", () => {
        closeCmd();
        cmd.action();
      });
      cmdList.appendChild(btn);
    });
  }

  function openCmd() {
    if (!cmdModal) return;
    cmdModal.classList.add("is-open");
    cmdModal.setAttribute("aria-hidden", "false");
    renderCmds("");
    if (cmdInput) {
      cmdInput.value = "";
      setTimeout(() => cmdInput.focus(), 50);
    }
  }

  function closeCmd() {
    if (!cmdModal) return;
    cmdModal.classList.remove("is-open");
    cmdModal.setAttribute("aria-hidden", "true");
  }

  if (cmdTrigger) cmdTrigger.addEventListener("click", openCmd);
  $$("[data-close-cmd]").forEach((el) => el.addEventListener("click", closeCmd));
  if (cmdInput) cmdInput.addEventListener("input", () => renderCmds(cmdInput.value));

  window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdModal?.classList.contains("is-open")) closeCmd();
      else openCmd();
    } else if (e.key === "Escape") {
      closeCmd();
      if (lightbox?.classList.contains("is-open")) {
        lightbox.classList.remove("is-open");
        lightbox.setAttribute("aria-hidden", "true");
      }
    }
  });

  // Footer year
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
