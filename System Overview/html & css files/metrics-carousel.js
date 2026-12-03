(() => {
  const dashboard = document.querySelector(".system-overview .dashboard");
  const topbar = document.querySelector(".system-overview .topbar");
  const carousel = dashboard?.querySelector(".students-overview-grid");
  if (!carousel || !topbar) return;

  const cards = [...carousel.querySelectorAll(".overview-stat-card")];
  const mobile = matchMedia("(max-width: 760px)");
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const dock = document.createElement("div");
  const shortcuts = document.createElement("nav");
  const dots = document.createElement("div");
  dock.className = "metrics-dock";
  shortcuts.className = "metrics-dock-links";
  shortcuts.setAttribute("aria-label", "Metric shortcuts");
  shortcuts.inert = true;
  dots.className = "metrics-carousel-dots";
  dots.setAttribute("role", "group");
  dots.setAttribute("aria-label", "Show metric card");
  dock.append(shortcuts);
  carousel.before(dock);
  carousel.after(dots);
  carousel.setAttribute("role", "region");
  carousel.setAttribute("aria-label", "Metrics and analytics");

  const controls = cards.map(card => {
    const label = card.querySelector(".metric-content > span").textContent.trim();
    const shortcut = document.createElement("a");
    shortcut.className = "metrics-dock-link";
    shortcut.href = card.href;
    shortcut.setAttribute("aria-label", label);
    shortcut.title = label;
    shortcut.append(card.querySelector(".metric-icon").firstElementChild.cloneNode(true));
    shortcuts.append(shortcut);

    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Show ${label}`);
    dot.setAttribute("aria-pressed", "false");
    dot.addEventListener("click", () => {
      carousel.scrollTo({
        left: card.offsetLeft + (card.offsetWidth - carousel.clientWidth) / 2,
        behavior: motion.matches ? "smooth" : "instant",
      });
    });
    dots.append(dot);
    return { card, shortcut, dot };
  });

  function syncVisibility() {
    const visibleCount = cards.filter(card => !card.hidden).length;
    controls.forEach(({ card, shortcut, dot }) => {
      shortcut.hidden = card.hidden;
      dot.hidden = card.hidden || visibleCount < 2;
    });
    scheduleUpdate();
  }

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  let pendingFrame = 0;

  function update() {
    pendingFrame = 0;
    if (!mobile.matches || !carousel.offsetWidth) {
      dock.removeAttribute("data-visible");
      shortcuts.inert = true;
      return;
    }

    const barBottom = topbar.getBoundingClientRect().bottom;
    const carouselBounds = carousel.getBoundingClientRect();
    const fold = clamp((barBottom + 145 - carouselBounds.bottom) / 100, 0, 1);
    const showDock = fold >= 1;
    dock.style.setProperty("--metrics-dock-top", `${topbar.offsetHeight}px`);
    dock.toggleAttribute("data-visible", showDock);
    shortcuts.inert = !showDock;
    carousel.style.setProperty("--metric-fold", motion.matches ? fold : 0);
    dots.style.setProperty("--metric-fold", motion.matches ? fold : 0);

    const center = carousel.scrollLeft + carousel.clientWidth / 2;
    let closest;
    let nearestDistance = Infinity;
    controls.forEach(control => {
      const { card } = control;
      if (card.hidden) return;
      const distance = (card.offsetLeft + card.offsetWidth / 2 - center) / card.offsetWidth;
      if (Math.abs(distance) < nearestDistance) {
        nearestDistance = Math.abs(distance);
        closest = control;
      }
      if (motion.matches) {
        const turn = clamp(distance, -1, 1);
        card.style.setProperty("--metric-turn", `${turn * -17}deg`);
        card.style.setProperty("--metric-depth", Math.abs(turn) * .1);
      }
    });

    controls.forEach(control => {
      const pressed = String(control === closest);
      if (control.dot.getAttribute("aria-pressed") !== pressed) {
        control.dot.setAttribute("aria-pressed", pressed);
      }
    });
  }

  function scheduleUpdate() {
    if (!pendingFrame) pendingFrame = requestAnimationFrame(update);
  }

  const visibilityObserver = new MutationObserver(syncVisibility);
  cards.forEach(card => visibilityObserver.observe(card, { attributes: true, attributeFilter: ["hidden"] }));
  const resizeObserver = new ResizeObserver(scheduleUpdate);
  resizeObserver.observe(topbar);
  resizeObserver.observe(carousel);
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  carousel.addEventListener("scroll", scheduleUpdate, { passive: true });
  mobile.addEventListener("change", scheduleUpdate);
  motion.addEventListener("change", scheduleUpdate);

  if (!("IntersectionObserver" in window)) {
    dashboard.setAttribute("data-metrics-carousel", "");
    syncVisibility();
    return;
  }

  const desktopEntrance = new IntersectionObserver(([entry]) => {
    if (mobile.matches || !motion.matches || entry.intersectionRatio < .5) return;

    const centerX = carousel.clientWidth / 2;
    const centerY = carousel.clientHeight / 2;
    cards.filter(card => !card.hidden).forEach(card => {
      const startX = centerX - card.offsetLeft - card.offsetWidth / 2;
      const startY = centerY - card.offsetTop - card.offsetHeight / 2;
      card.style.setProperty("--metric-start-x", `${startX}px`);
      card.style.setProperty("--metric-start-y", `${startY}px`);
    });
    carousel.dataset.desktopEntrance = "entered";
    desktopEntrance.disconnect();
  }, { threshold: .5 });

  function syncDesktopEntrance() {
    if (carousel.dataset.desktopEntrance === "entered") return;

    desktopEntrance.disconnect();
    if (mobile.matches || !motion.matches) {
      delete carousel.dataset.desktopEntrance;
      return;
    }

    carousel.dataset.desktopEntrance = "pending";
    desktopEntrance.observe(carousel);
  }

  mobile.addEventListener("change", syncDesktopEntrance);
  motion.addEventListener("change", syncDesktopEntrance);
  dashboard.setAttribute("data-metrics-carousel", "");
  syncVisibility();
  syncDesktopEntrance();
})();
