(function () {
  "use strict";

  const config = window.PORTFOLIO_CONFIG;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function isPlaceholder(link) {
    return !link || link === "PASTE_LINK_HERE";
  }

  function applyLink(element, link, label, newTab) {
    if (!element) return;
    if (isPlaceholder(link)) {
      element.setAttribute("aria-disabled", "true");
      element.classList.add("is-placeholder");
      element.dataset.tooltip = `${label}: coming soon`;
      element.title = "Coming soon";
      element.addEventListener("click", (event) => event.preventDefault());
      return;
    }
    element.href = link;
    if (newTab) {
      element.target = "_blank";
      element.rel = "noopener";
    }
  }

  function renderConfigLinks() {
    document.querySelectorAll("[data-link-key]").forEach((card) => {
      const link = config.documents[card.dataset.linkKey];
      const label = card.querySelector("h3")?.textContent || "Document";
      const button = card.querySelector(".view-button");
      applyLink(button, link, label, true);
      card.addEventListener("click", (event) => {
        if (!event.target.closest("a") && !isPlaceholder(link)) window.open(link, "_blank", "noopener");
      });
    });

    document.querySelectorAll("[data-wrn]").forEach((card) => {
      const key = card.dataset.wrn;
      let link;
      let label = card.querySelector("h3")?.textContent || "Assignment";
      if (key === "learningStyle") link = config.documents.learningStyle;
      if (key === "linkedin") link = config.wrn.linkedin;
      if (key === "symplicity") link = config.wrn.symplicity;
      if (key === "careerVideo") link = config.wrn.careerVideo;
      const button = card.querySelector(".view-button");
      applyLink(button, link, label, true);
      card.addEventListener("click", (event) => {
        if (!event.target.closest("a") && !isPlaceholder(link)) window.open(link, "_blank", "noopener");
      });
    });

    document.querySelectorAll("[data-project]").forEach((card) => {
      const key = card.dataset.project;
      const link = config.projects[key];
      const label = card.querySelector("h3")?.textContent || "Project";
      const button = card.querySelector(".view-button");
      applyLink(button, link, label, true);
      card.addEventListener("click", (event) => {
        if (!event.target.closest("a") && !isPlaceholder(link)) window.open(link, "_blank", "noopener");
      });
    });

    applyLink(document.querySelector("#phone-link"), config.phoneHref, "Phone", false);
    applyLink(document.querySelector("#email-link"), `mailto:${config.email}`, "Email", false);
    applyLink(document.querySelector("#linkedin-link"), config.linkedin, "LinkedIn", true);
    applyLink(document.querySelector("#contact-phone"), config.phoneHref, "Phone", false);
    applyLink(document.querySelector("#contact-email"), `mailto:${config.email}`, "Email", false);
    applyLink(document.querySelector("#contact-linkedin"), config.linkedin, "LinkedIn", true);

    document.querySelectorAll("[data-certificate]").forEach((card) => {
      const key = card.dataset.certificate;
      const image = card.querySelector("img");
      if (image) image.src = config.certificates[key];
    });
  }

  function handleBrokenImages() {
    document.querySelectorAll("img").forEach((image) => {
      image.addEventListener("error", () => {
        image.classList.add("is-missing");
        image.style.display = "none";
      });
      if (image.hasAttribute("src") && image.complete && image.naturalWidth === 0) {
        image.dispatchEvent(new Event("error"));
      }
    });
  }

  function setupLoader() {
    const loader = document.querySelector(".loader");
    const finish = () => window.setTimeout(() => loader?.classList.add("is-hidden"), 550);
    if (document.readyState === "complete") finish();
    else window.addEventListener("load", finish, { once: true });
  }

  function setupNav() {
    const toggle = document.querySelector(".nav-toggle");
    const links = document.querySelector(".nav-links");
    toggle?.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      links.classList.toggle("open", !open);
      document.body.classList.toggle("menu-open", !open);
    });
    links?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
      toggle?.setAttribute("aria-expanded", "false");
      links.classList.remove("open");
      document.body.classList.remove("menu-open");
    }));

    const sections = [...document.querySelectorAll("main section[id]")];
    const navLinks = [...document.querySelectorAll(".nav-links a")];
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
      });
    }, { rootMargin: "-35% 0px -55%", threshold: 0 });
    sections.forEach((section) => observer.observe(section));
  }

  function setupTerminal() {
    const target = document.querySelector("#typing-text");
    if (!target) return;
    const lines = [
      "building intelligent solutions...",
      "learning(); adapting(); growing();",
      "turning curiosity into code..."
    ];
    if (reducedMotion) {
      target.textContent = lines[0];
      return;
    }
    let lineIndex = 0;
    let charIndex = 0;
    let deleting = false;
    function type() {
      const line = lines[lineIndex];
      target.textContent = line.slice(0, charIndex);
      if (!deleting && charIndex < line.length) {
        charIndex++;
        window.setTimeout(type, 55);
      } else if (!deleting) {
        deleting = true;
        window.setTimeout(type, 1500);
      } else if (charIndex > 0) {
        charIndex--;
        window.setTimeout(type, 28);
      } else {
        deleting = false;
        lineIndex = (lineIndex + 1) % lines.length;
        window.setTimeout(type, 350);
      }
    }
    type();
  }

  function setupRotatingWord() {
    const target = document.querySelector("#rotating-word");
    if (!target) return;
    const words = ["AI solutions", "Web experiences", "Smart software", "Data insights"];
    if (reducedMotion) return;
    let index = 0;
    window.setInterval(() => {
      index = (index + 1) % words.length;
      if (window.gsap) {
        gsap.to(target, { opacity: 0, y: -8, duration: .18, onComplete: () => {
          target.textContent = words[index];
          gsap.fromTo(target, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .35 });
        }});
      } else target.textContent = words[index];
    }, 2200);
  }

  function setupProgress() {
    const bar = document.querySelector(".scroll-progress");
    window.addEventListener("scroll", () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = `${total > 0 ? (window.scrollY / total) * 100 : 0}%`;
    }, { passive: true });
  }

  function setupTilt() {
    if (reducedMotion || !window.matchMedia("(pointer: fine)").matches) return;
    document.querySelectorAll(".framed-card, .skill-card, .certificate-frame").forEach((card) => {
      card.addEventListener("mousemove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        card.style.transform = `perspective(900px) rotateX(${y * -5}deg) rotateY(${x * 5}deg) translateY(-3px)`;
      });
      card.addEventListener("mouseleave", () => { card.style.transform = ""; });
    });
  }

  function setupMagnetic() {
    if (reducedMotion || !window.matchMedia("(pointer: fine)").matches) return;
    document.querySelectorAll(".magnetic").forEach((button) => {
      button.addEventListener("mousemove", (event) => {
        const rect = button.getBoundingClientRect();
        button.style.transform = `translate(${(event.clientX - rect.left - rect.width / 2) * .12}px, ${(event.clientY - rect.top - rect.height / 2) * .12}px)`;
      });
      button.addEventListener("mouseleave", () => { button.style.transform = ""; });
    });
  }

  function setupCursor() {
    const cursor = document.querySelector(".cursor-glow");
    if (!cursor || !window.matchMedia("(pointer: fine)").matches || reducedMotion) {
      cursor?.remove();
      return;
    }
    window.addEventListener("mousemove", (event) => {
      cursor.style.left = `${event.clientX}px`;
      cursor.style.top = `${event.clientY}px`;
    });
    document.querySelectorAll("a, button, .framed-card, .skill-card").forEach((element) => {
      element.addEventListener("mouseenter", () => cursor.classList.add("is-active"));
      element.addEventListener("mouseleave", () => cursor.classList.remove("is-active"));
    });
  }

  function setupLightbox() {
    const dialog = document.querySelector(".lightbox");
    const image = dialog?.querySelector("img");
    document.querySelectorAll("[data-certificate]").forEach((card) => {
      card.addEventListener("click", () => {
        const source = card.querySelector("img");
        if (!source || source.classList.contains("is-missing")) return;
        image.src = source.src;
        image.alt = source.alt;
        dialog.showModal();
      });
    });
    dialog?.querySelector(".lightbox-close")?.addEventListener("click", () => dialog.close());
    dialog?.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  }

  function setupParticles() {
    if (reducedMotion) return;
    const canvas = document.querySelector("#particle-canvas");
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    let width = 0;
    let height = 0;
    let points = [];
    const mouse = { x: -1000, y: -1000 };
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(55, Math.floor(width / 24));
      points = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - .5) * .25,
        vy: (Math.random() - .5) * .25
      }));
    }
    function draw() {
      context.clearRect(0, 0, width, height);
      points.forEach((point, index) => {
        point.x += point.vx;
        point.y += point.vy;
        if (point.x < 0 || point.x > width) point.vx *= -1;
        if (point.y < 0 || point.y > height) point.vy *= -1;
        const dxMouse = point.x - mouse.x;
        const dyMouse = point.y - mouse.y;
        if (Math.hypot(dxMouse, dyMouse) < 120) {
          point.x += dxMouse * .012;
          point.y += dyMouse * .012;
        }
        context.beginPath();
        context.arc(point.x, point.y, 1.5, 0, Math.PI * 2);
        context.fillStyle = "#838BCC";
        context.fill();
        for (let next = index + 1; next < points.length; next++) {
          const other = points[next];
          const distance = Math.hypot(point.x - other.x, point.y - other.y);
          if (distance < 110) {
            context.beginPath();
            context.moveTo(point.x, point.y);
            context.lineTo(other.x, other.y);
            context.strokeStyle = `rgba(131,139,204,${(1 - distance / 110) * .22})`;
            context.lineWidth = 1;
            context.stroke();
          }
        }
      });
      requestAnimationFrame(draw);
    }
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", (event) => { mouse.x = event.clientX; mouse.y = event.clientY; });
    resize();
    draw();
  }

  function setupAnimations() {
    if (!window.gsap || !window.ScrollTrigger || reducedMotion) return;
    gsap.registerPlugin(ScrollTrigger);
    gsap.from(".hero-copy > *", { y: 28, opacity: 0, duration: .85, stagger: .11, ease: "power3.out", delay: .7 });
    gsap.from(".portrait-column", { x: 35, opacity: 0, duration: 1, ease: "power3.out", delay: .85 });
    gsap.utils.toArray(".reveal").forEach((element) => {
      if (element.parentElement?.classList.contains("hero-copy") || element.classList.contains("portrait-column")) return;
      gsap.from(element, {
        y: 38,
        opacity: 0,
        scale: .98,
        duration: .75,
        ease: "power3.out",
        scrollTrigger: { trigger: element, start: "top 88%", once: true }
      });
    });
    const refresh = () => ScrollTrigger.refresh();
    if (document.readyState === "complete") refresh();
    else window.addEventListener("load", refresh, { once: true });
  }

  function setupYear() {
    const year = document.querySelector("#year");
    if (year) year.textContent = new Date().getFullYear();
  }

  const headshot = document.querySelector("#headshot");
  if (headshot) headshot.src = config.headshot;
  renderConfigLinks();
  handleBrokenImages();
  setupLoader();
  setupNav();
  setupTerminal();
  setupRotatingWord();
  setupProgress();
  setupTilt();
  setupMagnetic();
  setupCursor();
  setupLightbox();
  setupParticles();
  setupAnimations();
  setupYear();
})();
