
(() => {
  "use strict";

  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const root = document.documentElement;


  const storage = {
    get(key, fallback) {
      try {
        const value = localStorage.getItem(key);
        return value === null ? fallback : value;
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try { localStorage.setItem(key, value); } catch { /* ignore */ }
    },
    remove(key) {
      try { localStorage.removeItem(key); } catch { /* ignore */ }
    },
  };


  const pageSections = $$("main section[id]");
  const navLinks = $$('.nav-links a[href^="#"]');
  const NAV_OFFSET = 140; 

  function updateActiveLink() {
    const position = window.scrollY + NAV_OFFSET;
    let currentId = null;

    pageSections.forEach((section) => {
      const top = section.getBoundingClientRect().top + window.scrollY;
      if (position >= top) currentId = section.id;
    });

    const reachedBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (reachedBottom) currentId = pageSections[pageSections.length - 1].id;


    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${currentId}`;
      link.classList.toggle("active", isActive);
      if (isActive) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }


  const themeButton = $("#theme-toggle-button");

  function applyTheme(theme) {
    const isDark = theme === "dark";
    root.classList.toggle("dark", isDark); 
    themeButton.setAttribute("aria-pressed", String(isDark));
    storage.set("theme", theme);
  }

  applyTheme(storage.get("theme", "dark"));

  themeButton.addEventListener("click", () => {
    applyTheme(root.classList.contains("dark") ? "light" : "dark");
  });


  const filterButtons = $$(".portfolio-filter");
  const portfolioItems = $$(".portfolio-item");

  const FILTER_ACTIVE =
    "bg-linear-to-r from-primary to-secondary text-white hover:shadow-lg hover:shadow-primary/50".split(" ");
  const FILTER_INACTIVE =
    "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700".split(" ");

  function setActiveFilter(activeButton) {
    filterButtons.forEach((button) => {
      const isActive = button === activeButton;
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
      button.classList.remove(...(isActive ? FILTER_INACTIVE : FILTER_ACTIVE));
      button.classList.add(...(isActive ? FILTER_ACTIVE : FILTER_INACTIVE));
    });
  }

  function filterProjects(category) {
    portfolioItems.forEach((item) => {
      const match = category === "all" || item.dataset.category === category;
      item.classList.toggle("hidden", !match);

      if (match && item.animate) {
        item.animate(
          [
            { opacity: 0, transform: "scale(0.92)" },
            { opacity: 1, transform: "scale(1)" },
          ],
          { duration: 350, easing: "ease-out" }
        );
      }
    });
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setActiveFilter(button);
      filterProjects(button.dataset.filter);
    });
  });


  const carouselTrack = $("#testimonials-carousel");
  const testimonialCards = $$(".testimonial-card", carouselTrack);
  const indicators = $$(".carousel-indicator");
  const nextButton = $("#next-testimonial");
  const prevButton = $("#prev-testimonial");
  const AUTOPLAY_MS = 5000;

  let currentIndex = 0;
  let autoplayTimer = null;


  const cardsPerView = () => (window.innerWidth >= 1024 ? 3 : window.innerWidth >= 640 ? 2 : 1);
  const maxIndex = () => Math.max(testimonialCards.length - cardsPerView(), 0);

  function renderCarousel() {
    currentIndex = Math.min(Math.max(currentIndex, 0), maxIndex());


    carouselTrack.style.transform = `translateX(${currentIndex * (100 / cardsPerView())}%)`;

    indicators.forEach((dot, i) => {
      const isActive = i === currentIndex;
      dot.classList.toggle("hidden", i > maxIndex()); 
      dot.classList.toggle("bg-accent", isActive);
      dot.classList.toggle("bg-slate-400", !isActive);
      dot.classList.toggle("dark:bg-slate-600", !isActive);
      dot.setAttribute("aria-selected", String(isActive));
    });
  }

  function goTo(index) {
    const last = maxIndex();
    currentIndex = index > last ? 0 : index < 0 ? last : index; 
    renderCarousel();
  }

  function startAutoplay() {
    stopAutoplay();
    if (AUTOPLAY_MS > 0) autoplayTimer = setInterval(() => goTo(currentIndex + 1), AUTOPLAY_MS);
  }
  function stopAutoplay() {
    clearInterval(autoplayTimer);
  }

  nextButton.addEventListener("click", () => { goTo(currentIndex + 1); startAutoplay(); });
  prevButton.addEventListener("click", () => { goTo(currentIndex - 1); startAutoplay(); });
  indicators.forEach((dot) => {
    dot.addEventListener("click", () => { goTo(Number(dot.dataset.index)); startAutoplay(); });
  });

  carouselTrack.addEventListener("mouseenter", stopAutoplay);
  carouselTrack.addEventListener("mouseleave", startAutoplay);
  window.addEventListener("resize", renderCarousel);

  renderCarousel();
  startAutoplay();


  const settingsToggle = $("#settings-toggle");
  const settingsSidebar = $("#settings-sidebar");
  const closeSettings = $("#close-settings");
  const resetSettings = $("#reset-settings");
  const fontOptions = $$(".font-option");
  const colorsGrid = $("#theme-colors-grid");

  const FONTS = ["alexandria", "tajawal", "cairo"];
  const DEFAULT_FONT = "tajawal";

  const COLOR_THEMES = [
    { name: "نيلي",     primary: "#6366f1", secondary: "#8b5cf6", accent: "#ec4899" }, 
    { name: "زمردي",    primary: "#10b981", secondary: "#14b8a6", accent: "#06b6d4" },
    { name: "وردي",     primary: "#f43f5e", secondary: "#ec4899", accent: "#f59e0b" },
    { name: "برتقالي",  primary: "#f59e0b", secondary: "#f97316", accent: "#ef4444" },
    { name: "سماوي",    primary: "#0ea5e9", secondary: "#6366f1", accent: "#8b5cf6" },
    { name: "بنفسجي",   primary: "#8b5cf6", secondary: "#a855f7", accent: "#ec4899" },
    { name: "تركواز",   primary: "#14b8a6", secondary: "#10b981", accent: "#3b82f6" },
    { name: "أحمر",     primary: "#ef4444", secondary: "#f97316", accent: "#eab308" },
  ];

  function openSidebar() {
    settingsSidebar.classList.remove("translate-x-full");
    settingsSidebar.setAttribute("aria-hidden", "false");
    settingsToggle.setAttribute("aria-expanded", "true");
    settingsToggle.style.transform = "translate(-20rem, -50%)"; 
  }
  function closeSidebar() {
    settingsSidebar.classList.add("translate-x-full");
    settingsSidebar.setAttribute("aria-hidden", "true");
    settingsToggle.setAttribute("aria-expanded", "false");
    settingsToggle.style.transform = "translateY(-50%)";
  }
  const isSidebarOpen = () => !settingsSidebar.classList.contains("translate-x-full");

  settingsToggle.addEventListener("click", () => (isSidebarOpen() ? closeSidebar() : openSidebar()));
  closeSettings.addEventListener("click", closeSidebar);

  document.addEventListener("click", (event) => {
    if (!isSidebarOpen()) return;
    if (settingsSidebar.contains(event.target) || settingsToggle.contains(event.target)) return;
    closeSidebar();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isSidebarOpen()) closeSidebar();
  });


  function applyFont(font) {
    if (!FONTS.includes(font)) font = DEFAULT_FONT;

    document.body.classList.remove(...FONTS.map((f) => `font-${f}`));
    document.body.classList.add(`font-${font}`);

    fontOptions.forEach((option) => {
      const isActive = option.dataset.font === font;
      option.classList.toggle("active", isActive);
      option.classList.toggle("border-primary", isActive);
      option.setAttribute("aria-checked", String(isActive));
    });
    storage.set("font", font);
  }
  fontOptions.forEach((option) => {
    option.addEventListener("click", () => applyFont(option.dataset.font));
  });


  function buildColorButtons() {
    colorsGrid.setAttribute("role", "radiogroup");
    colorsGrid.innerHTML = COLOR_THEMES.map(
      (theme, i) => `
        <button type="button" role="radio" aria-checked="false" aria-label="${theme.name}"
          title="${theme.name}" data-color-index="${i}"
          style="height:48px;border-radius:12px;border:2px solid transparent;color:#fff;
                 display:flex;align-items:center;justify-content:center;transition:all .2s;
                 background:linear-gradient(135deg, ${theme.primary}, ${theme.secondary})">
          <i class="fa-solid fa-check" style="opacity:0;transition:opacity .2s" aria-hidden="true"></i>
        </button>`
    ).join("");
  }

  function applyColor(index) {
    const theme = COLOR_THEMES[index] || COLOR_THEMES[0];

    root.style.setProperty("--color-primary", theme.primary);
    root.style.setProperty("--color-secondary", theme.secondary);
    root.style.setProperty("--color-accent", theme.accent);

    const metaTheme = $('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", theme.primary);

    $$("button", colorsGrid).forEach((button) => {
      const isActive = Number(button.dataset.colorIndex) === index;
      button.setAttribute("aria-checked", String(isActive));
      button.style.borderColor = isActive ? "#fff" : "transparent";
      button.style.boxShadow = isActive ? `0 0 0 3px ${theme.primary}` : "none";
      $("i", button).style.opacity = isActive ? "1" : "0";
    });
    storage.set("color", String(index));
  }

  buildColorButtons();
  colorsGrid.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-color-index]");
    if (button) applyColor(Number(button.dataset.colorIndex));
  });


  resetSettings.addEventListener("click", () => {
    ["font", "color", "theme"].forEach((key) => storage.remove(key));
    ["--color-primary", "--color-secondary", "--color-accent"].forEach((v) => root.style.removeProperty(v));
    applyFont(DEFAULT_FONT);
    applyColor(0);
    applyTheme("dark");
    storage.remove("font"); storage.remove("color"); storage.remove("theme");
  });

  
  applyFont(storage.get("font", DEFAULT_FONT));
  applyColor(Number(storage.get("color", "0")));


  const scrollTopButton = $("#scroll-to-top");

  function toggleScrollTop() {
    const show = window.scrollY > 300;
    scrollTopButton.classList.toggle("opacity-0", !show);
    scrollTopButton.classList.toggle("invisible", !show);
    scrollTopButton.classList.toggle("opacity-100", show);
    scrollTopButton.classList.toggle("visible", show);
  }
  scrollTopButton.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));


  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        updateActiveLink();
        toggleScrollTop();
        ticking = false;
      });
    },
    { passive: true }
  );
  updateActiveLink();
  toggleScrollTop();


  const selectWrappers = $$(".custom-select-wrapper");

  function closeSelect(wrapper) {
    const select = $(".custom-select", wrapper);
    $(".custom-options", wrapper).classList.add("hidden");
    select.setAttribute("aria-expanded", "false");
    const arrow = $("i", select);
    if (arrow) arrow.style.transform = "";
  }
  function openSelect(wrapper) {
    selectWrappers.forEach((other) => other !== wrapper && closeSelect(other));
    const select = $(".custom-select", wrapper);
    $(".custom-options", wrapper).classList.remove("hidden");
    select.setAttribute("aria-expanded", "true");
    const arrow = $("i", select);
    if (arrow) arrow.style.transform = "rotate(180deg)";
  }

  selectWrappers.forEach((wrapper) => {
    const select = $(".custom-select", wrapper);
    const options = $$(".custom-option", wrapper);
    const label = $(".selected-text", select);
    const isOpen = () => select.getAttribute("aria-expanded") === "true";

    select.addEventListener("click", () => (isOpen() ? closeSelect(wrapper) : openSelect(wrapper)));
    select.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        isOpen() ? closeSelect(wrapper) : openSelect(wrapper);
      } else if (event.key === "Escape") {
        closeSelect(wrapper);
      }
    });

    options.forEach((option) => {
      option.addEventListener("click", () => {
        label.textContent = option.dataset.value;
        label.classList.remove("text-slate-500", "dark:text-slate-400"); 
        select.dataset.value = option.dataset.value;
        options.forEach((o) => o.setAttribute("aria-selected", String(o === option)));
        closeSelect(wrapper);
      });
    });
  });

  document.addEventListener("click", (event) => {
    selectWrappers.forEach((wrapper) => {
      if (!wrapper.contains(event.target)) closeSelect(wrapper);
    });
  });

  
  const contactForm = $("#contact form");
  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      contactForm.reset();
      selectWrappers.forEach((wrapper) => {
        const label = $(".selected-text", wrapper);
        const select = $(".custom-select", wrapper);
        label.textContent = select.getAttribute("aria-labelledby") === "budget-label" ? "اختر الميزانية" : "اختر نوع المشروع";
        label.classList.add("text-slate-500", "dark:text-slate-400");
        delete select.dataset.value;
      });
    });
  }
})();