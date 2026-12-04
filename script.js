/* mio-sito — script condiviso su tutte le pagine */

document.addEventListener("DOMContentLoaded", () => {
  /* ---------- Menu mobile ---------- */
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("is-open");
      navToggle.classList.toggle("is-open", isOpen);
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("is-open");
        navToggle.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && revealEls.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          // elementi molto alti: basta che ne entrino 150px, altrimenti la soglia
          // del 15% non verrebbe mai raggiunta e resterebbero invisibili
          if (entry.isIntersecting && (entry.intersectionRatio >= 0.15 || entry.intersectionRect.height >= 150)) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: [0, 0.02, 0.05, 0.1, 0.15] }
    );

    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Animazioni: barra scroll, header, stagger, mouse ---------- */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Indice per la cascata di card e gallerie
  document.querySelectorAll(".project-grid > *, .full-gallery > *, .gallery-rows > *").forEach((el, i) => {
    el.style.setProperty("--i", String(Array.prototype.indexOf.call(el.parentNode.children, el)));
  });

  // Barra di avanzamento + header compatto
  const header = document.querySelector(".site-header");
  const progress = document.createElement("div");
  progress.className = "scroll-progress";
  progress.setAttribute("aria-hidden", "true");
  document.body.appendChild(progress);

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
      progress.style.setProperty("--progress", ratio.toFixed(4));
      if (header) header.classList.toggle("is-scrolled", window.scrollY > 24);
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  // Hero: riflettore, inclinazione immagine, parallasse della rete
  const hero = document.querySelector(".hero");
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (hero && canHover && !reduceMotion) {
    const spot = document.createElement("div");
    spot.className = "hero-spot";
    spot.setAttribute("aria-hidden", "true");
    hero.appendChild(spot);

    const bg = hero.querySelector(".hero-bg");
    const network = hero.querySelector(".hero-network");

    hero.addEventListener("mouseenter", () => hero.classList.add("is-hovered"));
    hero.addEventListener("mouseleave", () => {
      hero.classList.remove("is-hovered");
      if (bg) {
        bg.style.setProperty("--bg-x", "0px");
        bg.style.setProperty("--bg-y", "0px");
      }
      if (network) {
        network.style.setProperty("--net-x", "0px");
        network.style.setProperty("--net-y", "0px");
      }
    });

    hero.addEventListener("mousemove", (e) => {
      const r = hero.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;   // -0.5 .. 0.5
      const ny = (e.clientY - r.top) / r.height - 0.5;

      hero.style.setProperty("--mx", `${e.clientX - r.left}px`);
      hero.style.setProperty("--my", `${e.clientY - r.top}px`);

      if (bg) {
        bg.style.setProperty("--bg-x", `${(-nx * 16).toFixed(1)}px`);
        bg.style.setProperty("--bg-y", `${(-ny * 8).toFixed(1)}px`);
      }
      if (network) {
        network.style.setProperty("--net-x", `${(-nx * 24).toFixed(1)}px`);
        network.style.setProperty("--net-y", `${(-ny * 24).toFixed(1)}px`);
      }
    });
  }

  /* ---------- Galleria: chip di navigazione con scroll-spy ---------- */
  const navLinksG = Array.from(document.querySelectorAll(".gallery-nav a"));
  if (navLinksG.length && "IntersectionObserver" in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinksG.forEach((a) => {
            const on = a.dataset.target === entry.target.id;
            a.classList.toggle("is-active", on);
            if (on) {
              const bar = a.parentElement;
              bar.scrollTo({ left: a.offsetLeft - bar.clientWidth / 2 + a.clientWidth / 2, behavior: "smooth" });
            }
          });
        });
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    document.querySelectorAll(".gallery-group").forEach((g) => spy.observe(g));
  }

  /* ---------- Lightbox galleria ---------- */
  const lightbox = document.getElementById("lightbox");
  const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));

  if (lightbox && galleryItems.length) {
    const lightboxImg = lightbox.querySelector(".lightbox-img");
    const lightboxCaption = lightbox.querySelector(".lightbox-caption");
    const lightboxCounter = lightbox.querySelector(".lightbox-counter");
    const btnClose = lightbox.querySelector(".lightbox-close");
    const btnPrev = lightbox.querySelector(".lightbox-prev");
    const btnNext = lightbox.querySelector(".lightbox-next");
    let currentIndex = 0;
    let lastFocused = null;

    function renderSlide(index) {
      const item = galleryItems[index];
      const full = item.dataset.full;
      const category = item.dataset.category || "";
      const caption = item.dataset.caption || "";

      lightboxImg.src = full;
      lightboxImg.alt = caption;
      lightboxCaption.innerHTML =
        (category ? `<span class="cap-tag">${category}</span>` : "") + caption;
      lightboxCounter.textContent = `${index + 1} / ${galleryItems.length}`;
    }

    function openLightbox(index) {
      currentIndex = index;
      lastFocused = document.activeElement;
      renderSlide(currentIndex);
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      btnClose.focus();
    }

    function closeLightbox() {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (lastFocused) lastFocused.focus();
    }

    function showNext() {
      currentIndex = (currentIndex + 1) % galleryItems.length;
      renderSlide(currentIndex);
    }

    function showPrev() {
      currentIndex = (currentIndex - 1 + galleryItems.length) % galleryItems.length;
      renderSlide(currentIndex);
    }

    galleryItems.forEach((item, index) => {
      item.addEventListener("click", () => openLightbox(index));
    });

    btnClose.addEventListener("click", closeLightbox);
    btnNext.addEventListener("click", showNext);
    btnPrev.addEventListener("click", showPrev);

    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") showNext();
      if (e.key === "ArrowLeft") showPrev();
    });
  }
});
