document.addEventListener("DOMContentLoaded", () => {
  const toastEl = document.getElementById("toast");
  let toastTimer;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  // 1. Clean fallbacks for missing profile or project images
  document.querySelectorAll("img[data-fallback]").forEach((img) => {
    const applyFallback = () => {
      const parent = img.parentElement;
      if (!parent || parent.dataset.fallbackApplied) return;
      parent.dataset.fallbackApplied = "true";
      const badge = document.createElement("span");
      badge.className = img.classList.contains("avatar-img")
        ? "avatar-fallback"
        : "thumb-fallback";
      badge.textContent = img.dataset.fallback;
      img.style.display = "none";
      parent.appendChild(badge);
    };

    img.addEventListener("error", applyFallback);
    if (img.complete && img.naturalWidth === 0) {
      applyFallback();
    }
  });

  // 2. Project Filtering
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;

      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      projectCards.forEach((card) => {
        const categories = (card.dataset.category || "").split(" ");
        const match = filter === "all" || categories.includes(filter);
        card.classList.toggle("is-hidden", !match);
      });
    });
  });

  // 3. Expandable Project & Coursework Details
  document.querySelectorAll(".expand-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("aria-controls");
      const panel = document.getElementById(targetId);
      if (!panel) return;

      const isExpanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!isExpanded));
      panel.hidden = isExpanded;
      btn.textContent = isExpanded
        ? targetId === "details-edu"
          ? "Show coursework details"
          : "Show details"
        : "Hide details";
    });
  });

  // 4. Copy-to-Clipboard Email Actions
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied: ${value}`);
      } catch {
        // Fallback for older browsers
        const temp = document.createElement("textarea");
        temp.value = value;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
        showToast(`Copied: ${value}`);
      }
    });
  });

  // 5. Print / Save-as-PDF Resume Mode
  const printBtn = document.getElementById("printBtn");
  if (printBtn) {
    printBtn.addEventListener("click", () => window.print());
  }

  // 6. Image Preview Lightbox
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxClose = document.getElementById("lightboxClose");

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    lightboxImg.src = "";
  }

  document.querySelectorAll(".project-thumb-wrap").forEach((wrap) => {
    wrap.addEventListener("click", () => {
      const img = wrap.querySelector("img");
      if (!img || img.style.display === "none") return;
      lightboxImg.src = wrap.dataset.lightboxSrc || img.src;
      lightboxImg.alt = img.alt;
      lightboxTitle.textContent = wrap.dataset.lightboxTitle || "";
      lightbox.hidden = false;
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

  // 7. Active Section Highlighting in Nav
  const navLinks = document.querySelectorAll(".nav-links a[data-section]");
  const sections = document.querySelectorAll(".section-target");

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle("active", link.dataset.section === id);
            });
          }
        });
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  // 8. Keyboard Navigation (1-5 jump, P print, Esc close)
  const sectionOrder = ["summary", "projects", "skills", "experience", "contact"];
  document.addEventListener("keydown", (e) => {
    const tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea") return;

    if (e.key === "Escape") {
      closeLightbox();
      return;
    }

    if (e.key.toLowerCase() === "p" && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      window.print();
      return;
    }

    const index = parseInt(e.key, 10) - 1;
    if (index >= 0 && index < sectionOrder.length) {
      const target = document.getElementById(sectionOrder[index]);
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
      }
    }
  });
});