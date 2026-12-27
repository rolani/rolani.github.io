// Shared by every page. Loaded in <head> so the saved theme applies before first paint.
(function () {
  const root = document.documentElement;
  const savedTheme = localStorage.getItem("site-theme");
  if (savedTheme) root.setAttribute("data-theme", savedTheme);

  function setUpTheme() {
    const button = document.getElementById("theme-toggle");
    if (!button) return;
    const current = () =>
      root.getAttribute("data-theme") ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const label = () => {
      const next = current() === "dark" ? "Light" : "Dark";
      button.textContent = next;
      button.setAttribute("aria-label", `${next} mode`);
    };
    label();
    button.addEventListener("click", () => {
      const next = current() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("site-theme", next);
      label();
    });
  }

  function setUpMenu() {
    const button = document.getElementById("nav-toggle");
    const nav = document.getElementById("site-nav");
    if (!button || !nav) return;
    const setOpen = (open) => {
      nav.classList.toggle("is-open", open);
      button.setAttribute("aria-expanded", String(open));
      button.textContent = open ? "Close" : "Menu";
    };
    button.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setOpen(false);
        button.focus();
      }
    });
  }

  function highlightCurrentSection() {
    const links = Array.from(document.querySelectorAll('.site-nav a[href^="#"]'));
    if (!links.length || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const link = links.find((a) => a.hash === `#${entry.target.id}`);
          if (!link) return;
          if (entry.isIntersecting) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      },
      { rootMargin: "-30% 0px -69% 0px" }
    );
    document.querySelectorAll("section[id]").forEach((section) => observer.observe(section));
  }

  function revealSections() {
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -6% 0px" }
    );
    document.querySelectorAll("section.section").forEach((section) => {
      section.classList.add("section-reveal");
      observer.observe(section);
    });
  }

  // Counts each figure up to the value already written in the HTML.
  function countUp() {
    document.querySelectorAll("[data-count]").forEach((node) => {
      const finalText = node.textContent;
      const target = parseInt(finalText.replace(/\D/g, ""), 10);
      const start = performance.now();
      const step = (now) => {
        const t = Math.min((now - start) / 900, 1);
        const value = Math.round(target * (1 - Math.pow(1 - t, 3)));
        node.textContent = t < 1 ? finalText.replace(/\d+/, value) : finalText;
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-current-year]").forEach((node) => {
      node.textContent = String(new Date().getFullYear());
    });
    setUpTheme();
    setUpMenu();
    highlightCurrentSection();
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      revealSections();
      countUp();
    }
  });
})();
