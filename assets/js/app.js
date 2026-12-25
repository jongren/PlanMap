document.addEventListener("DOMContentLoaded", () => {
  // 1. Mobile Navigation Toggle
  const menuBtn = document.getElementById("mobileMenuBtn");
  const navLinks = document.getElementById("navLinks");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      const expanded = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(expanded));
    });
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Interactive Tutorial Tabs + URL Hash Deep-Linking (#tut-1 .. #tut-5)
  const tabButtons = document.querySelectorAll(".tut-tab-btn");
  const tabPanels = document.querySelectorAll(".tut-panel");

  function activateTutorialTab(targetId, scrollIntoView = false) {
    if (!targetId) return false;
    const matchingBtn = Array.from(tabButtons).find(
      (b) => b.getAttribute("data-tab") === targetId
    );
    const matchingPanel = document.getElementById(targetId);
    if (!matchingBtn || !matchingPanel) return false;

    tabButtons.forEach((b) => {
      const isTarget = b === matchingBtn;
      b.classList.toggle("active", isTarget);
      b.setAttribute("aria-selected", String(isTarget));
    });
    tabPanels.forEach((panel) => {
      panel.classList.toggle("active", panel === matchingPanel);
    });

    if (scrollIntoView) {
      const tutSection = document.getElementById("tutorials") || matchingPanel;
      tutSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    return true;
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-tab");
      if (activateTutorialTab(targetId, false) && history.replaceState) {
        history.replaceState(null, "", `#${targetId}`);
      }
    });
  });

  function syncTutorialTabFromHash(scrollOnMatch) {
    const rawHash = (window.location.hash || "").replace(/^#/, "");
    if (/^tut-[1-5]$/.test(rawHash)) {
      activateTutorialTab(rawHash, scrollOnMatch);
    }
  }

  document.querySelectorAll('a[href^="#tut-"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const targetId = (anchor.getAttribute("href") || "").replace(/^#/, "");
      if (activateTutorialTab(targetId, true)) {
        e.preventDefault();
        if (history.pushState) {
          history.pushState(null, "", `#${targetId}`);
        } else {
          window.location.hash = targetId;
        }
      }
    });
  });

  window.addEventListener("hashchange", () => syncTutorialTabFromHash(true));
  syncTutorialTabFromHash(true);

  // 3. FAQ Accordion
  document.querySelectorAll(".faq-question").forEach((qBtn) => {
    qBtn.addEventListener("click", () => {
      const parent = qBtn.closest(".faq-item");
      if (!parent) return;
      const isOpen = parent.classList.toggle("open");
      qBtn.setAttribute("aria-expanded", String(isOpen));
    });
  });

  // 4. Keyboard-Accessible Screenshot Lightbox Zoom
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");
  let lastFocusedTrigger = null;

  function openLightboxFromCard(card) {
    const img = card.tagName === "IMG" ? card : card.querySelector("img");
    if (!img || !lightbox || !lightboxImg) return;
    lastFocusedTrigger = card;
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt || "";
    if (lightboxCaption) {
      lightboxCaption.textContent = card.getAttribute("data-caption") || img.alt || "";
    }
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
    if (lightboxClose) {
      lightboxClose.focus();
    }
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains("open")) return;
    lightbox.classList.remove("open");
    document.body.style.overflow = "";
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
      lastFocusedTrigger.focus();
    }
    lastFocusedTrigger = null;
  }

  document.querySelectorAll(".zoomable").forEach((card) => {
    if (!card.hasAttribute("tabindex")) {
      card.setAttribute("tabindex", "0");
    }
    if (!card.hasAttribute("role")) {
      card.setAttribute("role", "button");
    }
    const img = card.tagName === "IMG" ? card : card.querySelector("img");
    if (img && img.alt && !card.hasAttribute("aria-label")) {
      card.setAttribute("aria-label", img.alt);
    }
    card.addEventListener("click", () => openLightboxFromCard(card));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightboxFromCard(card);
      }
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });
});
