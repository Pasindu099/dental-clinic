document.addEventListener("DOMContentLoaded", () => {
  // --------------------------
  // Active nav highlight on scroll
  // --------------------------
  const navLinks = Array.from(document.querySelectorAll(".navlink"));
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  const setActive = () => {
    const y = window.scrollY + 140;
    let activeIndex = 0;

    sections.forEach((sec, i) => {
      if (sec.offsetTop <= y) activeIndex = i;
    });

    navLinks.forEach((a) => a.classList.remove("active"));
    navLinks[activeIndex]?.classList.add("active");
  };

  window.addEventListener("scroll", setActive);
  setActive();

  // --------------------------
  // Ripple effect for buttons
  // --------------------------
  document.querySelectorAll(".js-ripple").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const rect = btn.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;

      const span = document.createElement("span");
      span.className = "ripple";
      span.style.width = span.style.height = `${size}px`;
      span.style.left = `${x}px`;
      span.style.top = `${y}px`;

      btn.appendChild(span);
      setTimeout(() => span.remove(), 600);
    });
  });

  // --------------------------
  // Scroll reveal (sections with reveal-group)
  // --------------------------
  const groups = document.querySelectorAll(".reveal-group");
  if (groups.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("is-visible");
        });
      },
      { threshold: 0.25 }
    );
    groups.forEach((g) => io.observe(g));
  }

  // --------------------------
  // OUR WORK: 3D circular carousel
  // --------------------------
  const carousel = document.getElementById("workCarousel");
  const stage = document.getElementById("workStage");
  const dotsWrap = document.getElementById("workDots");

  if (carousel && stage && dotsWrap) {
    const cards = Array.from(carousel.querySelectorAll(".work__card"));
    const n = cards.length;

    let index = 0;
    let angleStep = 360 / n;
    let radius = 520;

    // dots
    const dots = cards.map((_, i) => {
      const b = document.createElement("button");
      b.className = "work__dot";
      b.type = "button";
      b.setAttribute("aria-label", `Go to slide ${i + 1}`);
      b.addEventListener("click", () => {
        index = i;
        rotateTo(index);
        restartAuto();
      });
      dotsWrap.appendChild(b);
      return b;
    });

    const setActiveDot = () => {
      dots.forEach((d, i) => d.classList.toggle("is-active", i === mod(index, n)));
    };

    function mod(a, m) {
      return ((a % m) + m) % m;
    }

    function computeRadius() {
      const card = cards[0];
      const w = card.getBoundingClientRect().width || 420;
      radius = Math.round(w * 1.25);
    }

    function layoutCards() {
      computeRadius();
      angleStep = 360 / n;

      cards.forEach((card, i) => {
        const angle = i * angleStep;
        card.style.transform = `translate(-50%, -50%) rotateY(${angle}deg) translateZ(${radius}px)`;
      });

      rotateTo(index, true);
    }

    function rotateTo(i, immediate = false) {
      const rot = -mod(i, n) * angleStep;

      if (immediate) {
        carousel.style.transition = "none";
        carousel.style.transform = `rotateY(${rot}deg)`;
        carousel.getBoundingClientRect();
        carousel.style.transition = "transform 700ms cubic-bezier(.2,.8,.2,1)";
      } else {
        carousel.style.transform = `rotateY(${rot}deg)`;
      }

      setActiveDot();
    }

    // Autoplay
    let autoTimer = null;
    const AUTO_MS = 2600;

    function startAuto() {
      stopAuto();
      autoTimer = setInterval(() => {
        index += 1;
        rotateTo(index);
      }, AUTO_MS);
    }

    function stopAuto() {
      if (autoTimer) clearInterval(autoTimer);
      autoTimer = null;
    }

    function restartAuto() {
      startAuto();
    }

    // Pause on hover (desktop)
    stage.addEventListener("mouseenter", stopAuto);
    stage.addEventListener("mouseleave", startAuto);

    // Drag / swipe
    let dragging = false;
    let lastX = 0;

    const pointerDown = (e) => {
      dragging = true;
      lastX = e.clientX;
      stopAuto();
      stage.setPointerCapture?.(e.pointerId);
    };

    const pointerMove = (e) => {
      if (!dragging) return;

      const x = e.clientX;
      const dx = x - lastX;
      lastX = x;

      const current = getCurrentRotationY(carousel);
      carousel.style.transition = "none";
      carousel.style.transform = `rotateY(${current + dx * 0.25}deg)`;
    };

    const pointerUp = () => {
      if (!dragging) return;
      dragging = false;

      carousel.style.transition = "transform 700ms cubic-bezier(.2,.8,.2,1)";

      const current = getCurrentRotationY(carousel);
      const snappedIndex = Math.round((-current) / angleStep);

      index = snappedIndex;
      rotateTo(index);
      startAuto();
    };

    function getCurrentRotationY(el) {
      const st = getComputedStyle(el).transform;
      if (!st || st === "none") return 0;

      const vals = st.includes("matrix3d")
        ? st
            .replace("matrix3d(", "")
            .replace(")", "")
            .split(",")
            .map((v) => parseFloat(v))
        : null;

      if (!vals) return 0;

      const m11 = vals[0];
      const m13 = vals[2];
      return Math.atan2(m13, m11) * (180 / Math.PI);
    }

    stage.addEventListener("pointerdown", pointerDown);
    stage.addEventListener("pointermove", pointerMove);
    stage.addEventListener("pointerup", pointerUp);
    stage.addEventListener("pointercancel", pointerUp);
    stage.addEventListener("pointerleave", pointerUp);

    // init
    layoutCards();
    startAuto();
    window.addEventListener("resize", layoutCards);
    setActiveDot();
  }

  // --------------------------
  // FAQ Accordion Logic
  // --------------------------
  const accordionItems = document.querySelectorAll(".accordion__item");
  if (accordionItems.length) {
    accordionItems.forEach((item) => {
      const header = item.querySelector(".accordion__header");
      const body = item.querySelector(".accordion__body");
      if (!header || !body) return;

      header.addEventListener("click", () => {
        const isActive = item.classList.contains("is-active");

        // close others
        accordionItems.forEach((el) => {
          el.classList.remove("is-active");
          const b = el.querySelector(".accordion__body");
          if (b) b.style.maxHeight = null;
        });

        if (!isActive) {
          item.classList.add("is-active");
          body.style.maxHeight = body.scrollHeight + "px";
        }
      });
    });
  }

  // --------------------------
  // Team Cards: STATIC (no 3D tilt)
  // --------------------------
  // Intentionally no JS here.

  // --------------------------
  // CTA Banner: STATIC (no 3D tilt / parallax)
  // --------------------------
  // Intentionally no JS here.
});
  // --------------------------
  // Appointment Modal (Popup Form)
  // --------------------------
  const modal = document.getElementById("appointmentModal");
  const form = document.getElementById("appointmentForm");
  const successBox = document.getElementById("successBox");
  const submitBtn = document.getElementById("submitBtn");

  // Open modal when clicking any link/button that goes to #appointment
  const appointmentTriggers = document.querySelectorAll('a[href="#appointment"]');

  const openModal = () => {
    if (!modal) return;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden"; // lock background scroll

    // reset UI
    successBox.style.display = "none";
    submitBtn.classList.remove("is-loading");
    form.reset();

    // focus first field
    const first = modal.querySelector("input, select, button");
    first?.focus();
  };

  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = ""; // unlock scroll
  };

  appointmentTriggers.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault(); // stop jumping to empty section
      openModal();
    });
  });

  // Close modal on backdrop or close button
  modal?.addEventListener("click", (e) => {
    const target = e.target;
    if (target?.dataset?.close === "modal") closeModal();
  });

  // Close on ESC
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal?.classList.contains("is-open")) closeModal();
  });

  // Fake submit animation (replace with real backend later)
  form?.addEventListener("submit", (e) => {
    e.preventDefault();

    // loading state
    submitBtn.classList.add("is-loading");
    submitBtn.disabled = true;

    // simulate request
    setTimeout(() => {
      submitBtn.classList.remove("is-loading");
      submitBtn.disabled = false;

      successBox.style.display = "block";

      // auto close after a short delay
      setTimeout(() => {
        closeModal();
      }, 1400);
    }, 1200);
  });
