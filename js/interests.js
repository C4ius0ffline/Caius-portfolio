// Interests page: Zafkiel clock and swipe cards

document.addEventListener("DOMContentLoaded", () => {
  /* ---------- element refs ---------- */
  const eyeStage = document.getElementById("kurumi-eye-stage");
  const eyeTrigger = document.getElementById("eye-trigger");
  const closeClockBtn = document.getElementById("close-clock-btn");
  const clockRevealContainer = document.getElementById("clock-reveal-container");

  const overlaySvg = document.getElementById("zafkiel-overlay-svg");
  const hitboxesLayer = document.getElementById("numerals-hitboxes");
  const hourHand = document.getElementById("hour-hand");
  const minuteHand = document.getElementById("minute-hand");
  const summonCenter = document.getElementById("summon-center");
  const vfxOverlay = document.getElementById("zafkiel-vfx-overlay");

  const bulletNumberEl = document.getElementById("bullet-number");
  const bulletNameEl = document.getElementById("bullet-name");
  const bulletDescEl = document.getElementById("bullet-desc");

  if (!eyeStage || !overlaySvg) return;

  /* ---------- bullet data ---------- */
  const bullets = {
    0: {
      roman: "SUMMON",
      name: "Zafkiel",
      desc: "Time Emperor manifested.",
      vfx: "vfx-dalet",
    },
    1: {
      roman: "I",
      name: "Aleph",
      desc: "Speeds up the target's time.",
      vfx: "vfx-aleph",
    },
    2: {
      roman: "II",
      name: "Bet",
      desc: "Slows down the target's time.",
      vfx: "vfx-bet",
    },
    3: {
      roman: "III",
      name: "Gimel",
      desc: "Ages the target into their future self.",
      vfx: "vfx-sealed",
    },
    4: {
      roman: "IV",
      name: "Dalet",
      desc: "Rewinds the target to an earlier state.",
      vfx: "vfx-dalet",
    },
    5: {
      roman: "V",
      name: "Hei",
      desc: "Sees a few seconds into the future.",
      vfx: "vfx-sealed",
    },
    6: {
      roman: "VI",
      name: "Vav",
      desc: "Sends her mind to her past self.",
      vfx: "vfx-dalet",
    },
    7: {
      roman: "VII",
      name: "Zayin",
      desc: "Stops the target's time.",
      vfx: "vfx-zayin",
    },
    8: {
      roman: "VIII",
      name: "Het",
      desc: "Summons a clone of her past self.",
      vfx: "vfx-het",
    },
    9: {
      roman: "IX",
      name: "Tet",
      desc: "Links her senses with another timeline.",
      vfx: "vfx-bet",
    },
    10: {
      roman: "X",
      name: "Yud",
      desc: "Reads memories of the past.",
      vfx: "vfx-dalet",
    },
    11: {
      roman: "XI",
      name: "Yud Aleph",
      desc: "Sends the target into the future.",
      vfx: "vfx-aleph",
    },
    12: {
      roman: "XII",
      name: "Yud Bet",
      desc: "Sends the target into the past.",
      vfx: "vfx-yudbet",
    },
  };

  /* ---------- state ---------- */
  let activeHour = null;
  let isDragging = false;
  let liveMode = true;
  let returnTimer = null;

  /* ---------- real-time clock ---------- */
  function setHandsToRealTime() {
    const now = new Date();
    const h = now.getHours() % 12;
    const m = now.getMinutes();
    const s = now.getSeconds();

    const hourDeg = h * 30 + m * 0.5; // 30°/hr + 0.5°/min
    const minuteDeg = m * 6 + s * 0.1; // 6°/min  + 0.1°/sec

    hourHand.style.transform = `rotate(${hourDeg}deg)`;
    minuteHand.style.transform = `rotate(${minuteDeg}deg)`;
  }

  /* ---------- VFX ---------- */
  function triggerVfx(vfxClass) {
    vfxOverlay.className = "vfx-overlay " + vfxClass;
    setTimeout(() => {
      vfxOverlay.className = "vfx-overlay";
    }, 900);
  }

  /* ---------- lore: shadow flows from the numeral into the gun ---------- */
  let shotTimer = null;
  function fireShadow(hour, vfxClass) {
    const angle = ((hour * 30 - 90) * Math.PI) / 180;
    const shadow = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    shadow.setAttribute("r", 14);
    shadow.setAttribute("class", "shadow-bullet");
    shadow.style.setProperty("--x", 200 + 96 * Math.cos(angle) + "px");
    shadow.style.setProperty("--y", 200 + 96 * Math.sin(angle) + "px");
    overlaySvg.appendChild(shadow);
    setTimeout(() => shadow.remove(), 900);
    clearTimeout(shotTimer);
    shotTimer = setTimeout(() => triggerVfx(vfxClass), 900); // the shot lands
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
    bulletNameEl.textContent = data.name;
    bulletDescEl.textContent = data.desc;

    // vfx only when the selection actually changes
    if (activeHour !== hour || hour === 0) {
      if (hour === 0) triggerVfx(data.vfx);
      else fireShadow(hour, data.vfx);
      activeHour = hour;
    }

    // return to real time after 3.5s
    returnTimer = setTimeout(() => {
      liveMode = true;
      activeHour = null;
      setHandsToRealTime();

      document.querySelectorAll(".numeral-hitbox").forEach((el) => {
        el.classList.remove("active");
      });
      bulletNumberEl.textContent = "—";
      bulletNameEl.textContent = "Zafkiel";
      bulletDescEl.textContent = "Live time";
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
      card.addEventListener(
        type,
        () => {
          active = card;
        },
        { passive: true },
      );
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
