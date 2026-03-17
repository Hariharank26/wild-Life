/*
  Wildlife site interactions:
  - Dark/light mode toggle with preference memory
  - Scroll reveal animation
  - Animated statistics counters
  - Image lightbox
  - Subtle parallax effect for hero section
  - Tilt interaction card
*/

const root = document.documentElement;
const themeToggle = document.getElementById("themeToggle");

// Apply saved theme preference on load
const savedTheme = localStorage.getItem("wildguard-theme");
if (savedTheme) {
  root.setAttribute("data-theme", savedTheme);
}
updateThemeIcon();

// Theme switcher
if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const currentTheme = root.getAttribute("data-theme") || "light";
    const nextTheme = currentTheme === "light" ? "dark" : "light";
    root.setAttribute("data-theme", nextTheme);
    localStorage.setItem("wildguard-theme", nextTheme);
    updateThemeIcon();
  });
}

function updateThemeIcon() {
  const isDark = root.getAttribute("data-theme") === "dark";
  if (themeToggle) {
    themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  }
}

// Scroll reveal animations
const revealElements = document.querySelectorAll(".fade-in, .slide-up");
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("show");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.18 }
);

revealElements.forEach((el) => revealObserver.observe(el));

// Animated counters
const counters = document.querySelectorAll(".counter");
let countersStarted = false;

function animateCounter(counter) {
  const target = Number(counter.dataset.target);
  const duration = 1600;
  const startTime = performance.now();

  function tick(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.floor(target * eased);
    counter.textContent = value.toLocaleString();

    if (progress < 1) {
      requestAnimationFrame(tick);
    }
  }

  requestAnimationFrame(tick);
}

const statsSection = document.getElementById("stats");
if (statsSection) {
  const statsObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !countersStarted) {
          counters.forEach(animateCounter);
          countersStarted = true;
        }
      });
    },
    { threshold: 0.3 }
  );

  statsObserver.observe(statsSection);
}

// Gallery lightbox
const galleryItems = document.querySelectorAll(".gallery-item");
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxClose = document.getElementById("lightboxClose");

galleryItems.forEach((item) => {
  item.addEventListener("click", () => {
    if (!lightbox || !lightboxImage) return;
    lightboxImage.src = item.src;
    lightboxImage.alt = item.alt;
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  });
});

function closeLightbox() {
  if (!lightbox) return;
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

lightboxClose?.addEventListener("click", closeLightbox);
lightbox?.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && lightbox?.classList.contains("open")) {
    closeLightbox();
  }
});

// Lightweight parallax effect for desktop
const hero = document.querySelector(".hero");
window.addEventListener("scroll", () => {
  if (window.innerWidth > 768 && hero) {
    const offset = window.scrollY * 0.3;
    hero.style.backgroundPosition = `center calc(50% + ${offset}px)`;
  }
});

// Interactive tilt card
const tiltCard = document.getElementById("tiltCard");
if (tiltCard) {
  tiltCard.addEventListener("mousemove", (e) => {
    tiltCard.classList.add("active");
    const rect = tiltCard.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const rotateY = ((x / rect.width) - 0.5) * 14;
    const rotateX = ((0.5 - y / rect.height)) * 14;

    tiltCard.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  });

  tiltCard.addEventListener("mouseleave", () => {
    tiltCard.classList.remove("active");
    tiltCard.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
  });
}

// Timeline highlight + synced info on hover
const timeline = document.getElementById("timelineInteractive");
const timelineItems = timeline?.querySelectorAll(".timeline-item") ?? [];
const timelineBlock = timeline?.closest(".timeline-block");
const timelineInfo = document.getElementById("timelineInfo");
const timelineInfoTitle = document.getElementById("timelineInfoTitle");
const timelineInfoText = document.getElementById("timelineInfoText");

function setActiveTimelineItem(item) {
  timelineItems.forEach((entry) => entry.classList.remove("active"));
  item.classList.add("active");

  const title = item.querySelector("h4")?.textContent?.trim();
  const text = item.querySelector("p")?.textContent?.trim();

  if (timelineInfoTitle && title) timelineInfoTitle.textContent = title;
  if (timelineInfoText && text) timelineInfoText.textContent = text;
}

function showTimelinePopup(item) {
  if (!timelineInfo || !timelineBlock) return;

  const card = item.querySelector(".timeline-card");
  if (!card) return;

  const blockRect = timelineBlock.getBoundingClientRect();
  const cardRect = card.getBoundingClientRect();
  const popupWidth = timelineInfo.offsetWidth || 420;

  let left = cardRect.left - blockRect.left + 14;
  if (left + popupWidth > blockRect.width - 12) {
    left = blockRect.width - popupWidth - 12;
  }
  left = Math.max(10, left);

  const top = cardRect.top - blockRect.top + cardRect.height + 10;

  timelineInfo.style.left = `${left}px`;
  timelineInfo.style.top = `${top}px`;
  timelineInfo.classList.add("show");
}

function hideTimelinePopup() {
  timelineInfo?.classList.remove("show");
}

if (timelineItems.length > 0) {
  setActiveTimelineItem(timelineItems[0]);

  timelineItems.forEach((item) => {
    item.tabIndex = 0;
    item.addEventListener("mouseenter", () => {
      setActiveTimelineItem(item);
      showTimelinePopup(item);
    });
    item.addEventListener("focus", () => {
      setActiveTimelineItem(item);
      showTimelinePopup(item);
    });
    item.addEventListener("mouseleave", hideTimelinePopup);
    item.addEventListener("blur", hideTimelinePopup);
  });

  hideTimelinePopup();
}

// Footprint trail animation (desktop pointers only)
const canUseCustomCursor =
  window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (canUseCustomCursor) {
  let mouseX = 0;
  let mouseY = 0;
  let lastTrailTime = 0;

  function spawnTrail(x, y) {
    const trail = document.createElement("span");
    trail.className = "paw-trail";
    trail.textContent = "🐾";
    trail.style.left = `${x}px`;
    trail.style.top = `${y}px`;
    document.body.appendChild(trail);

    trail.addEventListener("animationend", () => {
      trail.remove();
    });
  }

  document.addEventListener("mousemove", (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;

    const now = performance.now();
    if (now - lastTrailTime > 95) {
      spawnTrail(mouseX, mouseY);
      lastTrailTime = now;
    }
  });
}
