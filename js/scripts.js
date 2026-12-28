/*!
* Start Bootstrap - Personal v1.0.1 (https://startbootstrap.com/template-overviews/personal)
* Copyright 2013-2023 Start Bootstrap
* Licensed under MIT (https://github.com/StartBootstrap/startbootstrap-personal/blob/master/LICENSE)
*/

document.addEventListener("DOMContentLoaded", () => {
  /* ---------- element refs ---------- */
  const eyeStage             = document.getElementById("kurumi-eye-stage");
  const eyeTrigger           = document.getElementById("eye-trigger");
  const closeClockBtn        = document.getElementById("close-clock-btn");
  const clockRevealContainer = document.getElementById("clock-reveal-container");

  const overlaySvg     = document.getElementById("zafkiel-overlay-svg");
  const hitboxesLayer  = document.getElementById("numerals-hitboxes");
  const hourHand       = document.getElementById("hour-hand");
  const minuteHand     = document.getElementById("minute-hand");
  const summonCenter   = document.getElementById("summon-center");
  const vfxOverlay     = document.getElementById("zafkiel-vfx-overlay");

  const bulletNumberEl = document.getElementById("bullet-number");
  const bulletNameEl   = document.getElementById("bullet-name");
  const bulletDescEl   = document.getElementById("bullet-desc");

  if (!eyeStage || !overlaySvg) return;

  /* ---------- bullet data ---------- */
  const bullets = {
    0:  { roman: "SUMMON", name: "Zafkiel",        desc: "Time Emperor manifested.",                audio: "assets/audio/0-zafkiel.mp3",    vfx: "vfx-dalet" },
    1:  { roman: "I",      name: "Aleph",          desc: "Accelerates time on target.",            audio: "assets/audio/1-aleph.mp3",      vfx: "vfx-aleph" },
    2:  { roman: "II",     name: "Bet",            desc: "Slows down target's time.",              audio: "assets/audio/2-bet.mp3",        vfx: "vfx-bet" },
    3:  { roman: "III",    name: "Gimel (Sealed)", desc: "Accelerates aging (Unused in canon).",   audio: "assets/audio/sealed-chime.mp3", vfx: "vfx-sealed" },
    4:  { roman: "IV",     name: "Dalet",          desc: "Rewinds time & restores state.",         audio: "assets/audio/4-dalet.mp3",      vfx: "vfx-dalet" },
    5:  { roman: "V",      name: "Hei (Sealed)",   desc: "Glimpses future (Unused in canon).",     audio: "assets/audio/sealed-chime.mp3", vfx: "vfx-sealed" },
    6:  { roman: "VI",     name: "Vav",            desc: "Sends consciousness into past self.",    audio: "assets/audio/6-vav.mp3",        vfx: "vfx-dalet" },
    7:  { roman: "VII",    name: "Zayin",          desc: "Freezes time completely.",               audio: "assets/audio/7-zayin.mp3",      vfx: "vfx-zayin" },
    8:  { roman: "VIII",   name: "Het",            desc: "Creates temporal shadow clones.",        audio: "assets/audio/8-het.mp3",        vfx: "vfx-het" },
    9:  { roman: "IX",     name: "Tet",            desc: "Links senses across time.",              audio: "assets/audio/9-tet.mp3",        vfx: "vfx-bet" },
    10: { roman: "X",      name: "Yud",            desc: "Peeks into target's past.",              audio: "assets/audio/10-yud.mp3",       vfx: "vfx-dalet" },
    11: { roman: "XI",     name: "Yud Aleph",      desc: "Sends target to the future.",            audio: "assets/audio/11-yud-aleph.mp3", vfx: "vfx-aleph" },
    12: { roman: "XII",    name: "Yud Bet",        desc: "Sends target into the past.",            audio: "assets/audio/12-yud-bet.mp3",   vfx: "vfx-yudbet" }
  };

  /* ---------- state ---------- */
  let currentAudio = null;
  let activeHour   = null;
  let isDragging   = false;
  let liveMode     = true;
  let returnTimer  = null;

  /* ---------- real-time clock ---------- */
  function setHandsToRealTime() {
    const now = new Date();
    const h = now.getHours() % 12;
    const m = now.getMinutes();
    const s = now.getSeconds();

    const hourDeg   = h * 30 + m * 0.5;   // 30°/hr + 0.5°/min
    const minuteDeg = m * 6  + s * 0.1;   // 6°/min  + 0.1°/sec

    hourHand.style.transform   = `rotate(${hourDeg}deg)`;
    minuteHand.style.transform = `rotate(${minuteDeg}deg)`;
  }

  /* ---------- VFX / audio ---------- */
  function triggerVfx(vfxClass) {
    vfxOverlay.className = "vfx-overlay " + vfxClass;
    setTimeout(() => { vfxOverlay.className = "vfx-overlay"; }, 900);
  }

  function playBulletAudio(src) {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    }
    currentAudio = new Audio(src);
    currentAudio.play().catch(() => { /* MP3 not added yet — ignore */ });
  }

  /* ---------- the ONE selectHour ---------- */
  function selectHour(hour) {
    const data = bullets[hour];
    if (!data) return;

    // pause live ticker while a bullet is displayed
    liveMode = false;
    clearTimeout(returnTimer);

    // snap hands to that hour
    if (hour >= 1 && hour <= 12) {
      hourHand.style.transform = `rotate(${hour * 30}deg)`;
      const minuteSpin = hour === 4 ? -720 : hour * 120;
      minuteHand.style.transform = `rotate(${minuteSpin}deg)`;
    }

    // highlight active hitbox
    document.querySelectorAll(".numeral-hitbox").forEach((el) => {
      el.classList.toggle("active", Number(el.dataset.hour) === hour);
    });

    // readout text
    bulletNumberEl.textContent = data.roman;
    bulletNameEl.textContent   = data.name;
    bulletDescEl.textContent   = data.desc;

    // audio + vfx only when the selection actually changes
    if (activeHour !== hour || hour === 0) {
      playBulletAudio(data.audio);
      triggerVfx(data.vfx);
      activeHour = hour;
    }

    // return to real time after 3.5s
    returnTimer = setTimeout(() => {
      liveMode   = true;
      activeHour = null;
      setHandsToRealTime();

      document.querySelectorAll(".numeral-hitbox").forEach((el) => {
        el.classList.remove("active");
      });
      bulletNumberEl.textContent = "—";
      bulletNameEl.textContent   = "Zafkiel";
      bulletDescEl.textContent   = "Live time";
    }, 3500);
  }

  /* ---------- prevent card swipe while clock is open ---------- */
  ["touchstart", "touchmove", "pointerdown"].forEach((evt) => {
    clockRevealContainer.addEventListener(evt, (e) => {
      if (eyeStage.classList.contains("activated")) e.stopPropagation();
    });
  });

  /* ---------- open / close clock ---------- */
  eyeTrigger.addEventListener("click", (e) => {
    e.stopPropagation();
    eyeStage.classList.add("activated");
    setHandsToRealTime();
    selectHour(0);
  });

  closeClockBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    eyeStage.classList.remove("activated");
  });

  /* ---------- build I–XII tap zones ---------- */
  for (let i = 1; i <= 12; i++) {
    const angleRad = ((i * 30 - 90) * Math.PI) / 180;
    const radius = 91;
    const x = 200 + radius * Math.cos(angleRad);
    const y = 200 + radius * Math.sin(angleRad);

    const hitCircle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    hitCircle.setAttribute("cx", x);
    hitCircle.setAttribute("cy", y);
    hitCircle.setAttribute("r", 17);
    hitCircle.setAttribute("class", "numeral-hitbox");
    hitCircle.setAttribute("data-hour", i);

    hitCircle.addEventListener("click", (e) => {
      e.stopPropagation();
      selectHour(i);
    });
    hitboxesLayer.appendChild(hitCircle);
  }

  /* ---------- drag the hour hand ---------- */
  function getHourFromPointer(clientX, clientY) {
    const rect = overlaySvg.getBoundingClientRect();
    const dx = clientX - (rect.left + rect.width  / 2);
    const dy = clientY - (rect.top  + rect.height / 2);

    let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    if (deg < 0) deg += 360;

    let hour = Math.round(deg / 30);
    if (hour === 0) hour = 12;
    return { deg, hour };
  }

  hourHand.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    isDragging = true;
    liveMode = false;
    clearTimeout(returnTimer);
    hourHand.classList.add("dragging");
    hourHand.setPointerCapture(e.pointerId);
  });

  window.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    const { deg } = getHourFromPointer(e.clientX, e.clientY);
    hourHand.style.transform = `rotate(${deg}deg)`;
  });

  function endDrag(e) {
    if (!isDragging) return;
    isDragging = false;
    hourHand.classList.remove("dragging");
    const { hour } = getHourFromPointer(e.clientX, e.clientY);
    activeHour = null;
    selectHour(hour);
  }
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);

  /* ---------- summon centre ---------- */
  summonCenter.addEventListener("click", (e) => {
    e.stopPropagation();
    selectHour(0);
  });

  /* ---------- start live clock ---------- */
  setHandsToRealTime();
  setInterval(() => {
    if (liveMode) setHandsToRealTime();
  }, 1000);
});

/* ---------- keep every character card on the same side ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const characters = document.querySelectorAll(".character");
  let active = null;

  characters.forEach((card) => {
    ["touchstart", "pointerdown", "wheel"].forEach((type) => {
      card.addEventListener(type, () => { active = card; }, { passive: true });
    });
    card.addEventListener("scroll", () => {
      if (card !== active) return;
      const side = Math.round(card.scrollLeft / card.clientWidth);
      characters.forEach((other) => {
        if (other !== card) other.scrollLeft = side * other.clientWidth;
      });
    });
  });
});
    
  // Prevent card swipe gestures while interacting with the open clock
  ["touchstart", "touchmove", "pointerdown"].forEach((evt) => {
    clockRevealContainer.addEventListener(evt, (e) => {
      if (eyeStage.classList.contains("activated")) {
        e.stopPropagation();
      }
    });
  });

  // Eye-zoom activation
  eyeTrigger.addEventListener("click", (e) => {
    e.stopPropagation();
    eyeStage.classList.add("activated");
    selectHour(0);
  });

  closeClockBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    eyeStage.classList.remove("activated");
  });

  // Generate I–XII tap zones aligned with the 3D Zafkiel numerals
  for (let i = 1; i <= 12; i++) {
    const angleRad = ((i * 30 - 90) * Math.PI) / 180;
    const radius = 91;
    const x = 200 + radius * Math.cos(angleRad);
    const y = 200 + radius * Math.sin(angleRad);

    const hitCircle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    hitCircle.setAttribute("cx", x);
    hitCircle.setAttribute("cy", y);
    hitCircle.setAttribute("r", 17);
    hitCircle.setAttribute("class", "numeral-hitbox");
    hitCircle.setAttribute("data-hour", i);

    hitCircle.addEventListener("click", (e) => {
      e.stopPropagation();
      selectHour(i);
    });
    hitboxesLayer.appendChild(hitCircle);
  }

  function triggerVfx(vfxClass) {
    vfxOverlay.className = "vfx-overlay " + vfxClass;
    setTimeout(() => {
      vfxOverlay.className = "vfx-overlay";
    }, 900);
  }

  function playBulletAudio(src) {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    }
    currentAudio = new Audio(src);
    currentAudio.play().catch(() => {
      // Silently skips audio if MP3 file hasn't been added yet
    });
  }

  function selectHour(hour) {
    const data = bullets[hour];
    if (!data) return;

    if (hour >= 1 && hour <= 12) {
      hourHand.style.transform = `rotate(${hour * 30}deg)`;
      const minuteSpin = hour === 4 ? -720 : hour * 120;
      minuteHand.style.transform = `rotate(${minuteSpin}deg)`;
    }

    document.querySelectorAll(".numeral-hitbox").forEach((el) => {
      el.classList.toggle("active", Number(el.dataset.hour) === hour);
    });

    bulletNumberEl.textContent = data.roman;
    bulletNameEl.textContent = data.name;
    bulletDescEl.textContent = data.desc;

    if (activeHour !== hour || hour === 0) {
      playBulletAudio(data.audio);
      triggerVfx(data.vfx);
      activeHour = hour;
    }
  }

  function getHourFromPointer(clientX, clientY) {
    const rect = overlaySvg.getBoundingClientRect();
    const dx = clientX - (rect.left + rect.width / 2);
    const dy = clientY - (rect.top + rect.height / 2);

    let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    if (deg < 0) deg += 360;

    let hour = Math.round(deg / 30);
    if (hour === 0) hour = 12;
    return { deg, hour };
  }

  hourHand.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    isDragging = true;
    hourHand.classList.add("dragging");
    hourHand.setPointerCapture(e.pointerId);
  });

  window.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    const { deg } = getHourFromPointer(e.clientX, e.clientY);
    hourHand.style.transform = `rotate(${deg}deg)`;
  });

  window.addEventListener("pointerup", (e) => {
    if (!isDragging) return;
    isDragging = false;
    hourHand.classList.remove("dragging");
    const { hour } = getHourFromPointer(e.clientX, e.clientY);
    activeHour = null;
    selectHour(hour);
  });

  summonCenter.addEventListener("click", (e) => {
    e.stopPropagation();
    selectHour(0);
    setHandsToRealTime();
    setInterval(() => { if (liveMode) setHandsToRealTime(); }, 1000);
  });

// Keep every character on the same side (text or photo)
document.addEventListener("DOMContentLoaded", () => {
  const characters = document.querySelectorAll(".character");
  let active = null;

  characters.forEach((card) => {
    ["touchstart", "pointerdown", "wheel"].forEach((type) => {
      card.addEventListener(type, () => { active = card; }, { passive: true });
    });
    card.addEventListener("scroll", () => {
      if (card !== active) return;
      const side = Math.round(card.scrollLeft / card.clientWidth);
      characters.forEach((other) => {
        if (other !== card) other.scrollLeft = side * other.clientWidth;
      });
    });
  });
});
