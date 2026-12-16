(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Set current year in footer
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------------
     1. Hero Typewriter Effect
     ------------------------------------------------------------------------ */
  function initTypewriter() {
    const target = document.getElementById("typewriter-target");
    if (!target) return;

    const fullText = target.dataset.text || target.textContent.trim();
    if (prefersReducedMotion) {
      target.textContent = fullText;
      return;
    }

    target.textContent = "";
    let index = 0;

    const typeNext = () => {
      if (index < fullText.length) {
        target.textContent += fullText.charAt(index);
        index += 1;
        setTimeout(typeNext, 75);
      }
    };

    setTimeout(typeNext, 180);
  }

  /* ------------------------------------------------------------------------
     2. Scroll-Triggered Reveal & Active Nav Link (IntersectionObserver)
     ------------------------------------------------------------------------ */
  function initScrollObservers() {
    const revealEls = document.querySelectorAll(".reveal");

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
      );

      revealEls.forEach((el) => revealObserver.observe(el));
    }

    // Highlight active section in nav
    const sections = document.querySelectorAll("main section[id]");
    const navLinks = document.querySelectorAll(".nav-link");

    if ("IntersectionObserver" in window && sections.length && navLinks.length) {
      const navObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
              link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
            });
          });
        },
        { rootMargin: "-40% 0px -50% 0px" }
      );

      sections.forEach((sec) => navObserver.observe(sec));
    }
  }

  /* ------------------------------------------------------------------------
     3. Dynamic Projects Loader (projects.json)
     ------------------------------------------------------------------------ */
  async function loadProjects() {
    const grid = document.getElementById("projects-grid");
    if (!grid) return;

    try {
      const response = await fetch("projects.json", { cache: "no-cache" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const projects = await response.json();
      if (!Array.isArray(projects) || projects.length === 0) {
        grid.innerHTML = `<p class="muted-text">No projects published yet.</p>`;
        return;
      }

      // Sort featured projects first while preserving relative order
      const sorted = [...projects].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));

      grid.innerHTML = "";
      sorted.forEach((project) => {
        const card = createProjectCard(project);
        grid.appendChild(card);
        if (!prefersReducedMotion) attachCardTilt(card);
      });
    } catch (error) {
      console.error("Failed to load projects.json:", error);
      grid.innerHTML = `<p class="muted-text">Unable to load projects right now. Check back shortly or view them on <a href="https://github.com/stealth-dev361" target="_blank" rel="noopener noreferrer">GitHub</a>.</p>`;
    }
  }

  function createProjectCard(project) {
    const article = document.createElement("article");
    article.className = `project-card${project.featured ? " project-card--featured" : ""}`;

    // Media wrapper with graceful fallback if image file doesn't exist yet
    const media = document.createElement("div");
    media.className = "project-media";

    if (project.featured) {
      const badge = document.createElement("span");
      badge.className = "featured-badge";
      badge.textContent = "Featured";
      media.appendChild(badge);
    }

    const renderFallback = () => {
      const fallback = document.createElement("div");
      fallback.className = "project-fallback";
      fallback.innerHTML = `
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
          <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
          <polyline points="2 17 12 22 22 17"></polyline>
          <polyline points="2 12 12 17 22 12"></polyline>
        </svg>
        <span>${escapeHTML(project.title || "Project")}</span>
      `;
      media.appendChild(fallback);
    };

    if (project.image) {
      const img = document.createElement("img");
      img.src = project.image;
      img.alt = `${project.title} preview`;
      img.loading = "lazy";
      img.decoding = "async";
      img.onerror = () => {
        img.remove();
        renderFallback();
      };
      media.appendChild(img);
    } else {
      renderFallback();
    }

    // Card Body
    const body = document.createElement("div");
    body.className = "project-body";

    const title = document.createElement("h3");
    title.className = "project-title";
    title.textContent = project.title || "Untitled Project";

    const desc = document.createElement("p");
    desc.className = "project-desc";
    desc.textContent = project.description || "";

    const tagsList = document.createElement("ul");
    tagsList.className = "project-tags";
    tagsList.setAttribute("aria-label", "Technologies used");

    (project.tags || []).forEach((tagText) => {
      const li = document.createElement("li");
      li.className = "tag";
      li.textContent = tagText;
      tagsList.appendChild(li);
    });

    const links = document.createElement("div");
    links.className = "project-links";

    if (project.link) {
      links.appendChild(
        createActionLink(project.link, "Live Demo", true, `<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3" stroke-linecap="round" stroke-linejoin="round"/>`)
      );
    }

    if (project.repo) {
      links.appendChild(
        createActionLink(project.repo, "Source", false, `<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" stroke-linecap="round" stroke-linejoin="round"/>`)
      );
    }

    body.append(title, desc, tagsList);
    if (links.children.length > 0) body.appendChild(links);

    article.append(media, body);
    return article;
  }

  function createActionLink(href, label, isPrimary, svgInner) {
    const a = document.createElement("a");
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.className = `project-link${isPrimary ? " project-link--primary" : ""}`;
    a.innerHTML = `
      <span>${label}</span>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${svgInner}</svg>
    `;
    return a;
  }

  function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  /* ------------------------------------------------------------------------
     4. Smooth 3D Tilt & Cursor Spotlight on Project Cards
     ------------------------------------------------------------------------ */
  function attachCardTilt(card) {
    const maxTilt = 4.5; // degrees

    card.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      card.style.setProperty("--mouse-x", `${x}px`);
      card.style.setProperty("--mouse-y", `${y}px`);

      const rotateY = ((x / rect.width) - 0.5) * (maxTilt * 2);
      const rotateX = (0.5 - (y / rect.height)) * (maxTilt * 2);

      card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
    });

    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  }

  /* ------------------------------------------------------------------------
     5. Ambient Floating Emerald Particles (Lightweight Canvas)
     ------------------------------------------------------------------------ */
  function initParticles() {
    if (prefersReducedMotion) return;

    const canvas = document.getElementById("bg-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const particleCount = Math.min(34, Math.floor((width * height) / 38000));
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.6 + 0.6,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -Math.random() * 0.28 - 0.08,
      alpha: Math.random() * 0.45 + 0.15
    }));

    let rafId;
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.y < -10) p.y = height + 10;
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(110, 231, 183, ${p.alpha})`;
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    render();

    window.addEventListener(
      "resize",
      () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
      },
      { passive: true }
    );

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) cancelAnimationFrame(rafId);
      else render();
    });
  }

  // Boot
  initTypewriter();
  initScrollObservers();
  loadProjects();
  initParticles();
})();
