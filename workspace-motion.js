// Site-wide motion: the System Overview "orange wave" hover on cards, tiles and buttons,
// a cursor glow, click ripples, staggered entrances and a load bar.
// Loaded by workspace-header.js (every module page), System Overview and Login.
(() => {
  if (window.__workspaceMotion) return;
  window.__workspaceMotion = true;

  const script = document.currentScript;
  const siteRoot = new URL("./", script?.src || window.location.href);

  if (!document.querySelector("link[data-workspace-motion]")) {
    const style = document.createElement("link");
    style.rel = "stylesheet";
    style.href = new URL("workspace-motion.css?v=9", siteRoot).href;
    style.dataset.workspaceMotion = "";
    document.head.append(style);
  }

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const root = document.documentElement;
  root.classList.add("wm-on");

  const overviewDropdownMotion = root.hasAttribute("data-overview-dropdown-motion");
  const DROPDOWN = [
    'select:not([multiple], [size]:not([size="1"]), :disabled, .performance-controls select)',
    '.picker-trigger:not(:disabled, [aria-disabled="true"])',
    '[aria-haspopup="listbox"]:not(:disabled, [aria-disabled="true"])',
    '[aria-haspopup="menu"]:not(:disabled, [aria-disabled="true"])',
    '.performance-term-picker > summary'
  ].join(", ");

  /* ---------- What gets the wave ---------- */
  const CARD_TOKEN = /(^|-)(card|tile|item|panel|box|stat|choice|category|option|widget)$/;
  const SKIP_TOKEN = /(^|-)(sort-button|header|heading|body|toolbar|icon|title|label|copy|list|grid|wrap|row)$/;
  const SKIP_CLOSEST = [
    "[data-wm-off]",
    ".module-menu-panel", // has its own hover design
    ".site-assistant",
    "dialog:not([open])",
    // System Overview cards that already carry this wave
    ".configuration-view .module-tool-item",
    ".operation-dialog .module-tool-item",
    ".configuration-view .preadmission-category",
  ].join(",");
  const BLOCKED_TAGS = new Set(["INPUT", "SELECT", "TEXTAREA", "IMG", "SVG", "TR", "TD", "TH", "TABLE", "TBODY", "THEAD", "OPTION", "CANVAS", "VIDEO", "IFRAME", "HR", "BR"]);

  const kinds = new WeakMap(); // element → kind | null

  function classify(el) {
    if (kinds.has(el)) return kinds.get(el);
    let kind = null;
    if (!BLOCKED_TAGS.has(el.tagName) && !(el instanceof SVGElement)) {
      // The wave is kept for clickable cards and tiles only (module pages, choice tiles, tool cards).
      // Plain buttons, the sidebar and information panels stay calm.
      const tokens = [...el.classList];
      const clickable = el.matches('a[href], button, label, [role="button"], [role="link"], [tabindex]:not([tabindex="-1"])');
      if (clickable && tokens.some((t) => CARD_TOKEN.test(t) && !SKIP_TOKEN.test(t))) kind = "card";
      if (kind && el.closest(SKIP_CLOSEST)) kind = null;
      if (kind && el.closest(".sidebar, #app-sidebar, .topbar")) kind = null;
    }
    kinds.set(el, kind);
    return kind;
  }

  function sizeOk(el, kind) {
    const r = el.getBoundingClientRect();
    if (r.width < 28 || r.height < 22) return false;
    if (kind === "card" && (r.width * r.height > 520000 || r.height > window.innerHeight * 0.85)) return false;
    return true;
  }

  // Elements whose absolutely positioned children belong to an outer box: making them
  // position:relative would move those children, so they are left alone.
  function canPosition(el) {
    const cs = getComputedStyle(el);
    if (cs.position !== "static") return true;
    if (cs.display === "contents" || cs.display === "inline") return false;
    const nodes = el.querySelectorAll("*");
    if (nodes.length > 400) return false;
    for (const node of nodes) {
      const p = getComputedStyle(node).position;
      if ((p === "absolute") && node.offsetParent && !el.contains(node.offsetParent)) return false;
    }
    el.style.position = "relative";
    return true;
  }

  function pickLayer(el) {
    if (getComputedStyle(el, "::after").content === "none") return "after";
    if (getComputedStyle(el, "::before").content === "none") return "before";
    return "span";
  }

  const hosts = new WeakSet();
  const failed = new WeakSet();

  function prepare(el, kind) {
    if (hosts.has(el)) return true;
    if (failed.has(el)) return false;
    if (!sizeOk(el, kind) || !canPosition(el)) {
      failed.add(el);
      return false;
    }
    const layer = pickLayer(el);
    el.classList.add("wm-host", `wm-${kind}`);
    el.dataset.wm = layer;
    if (layer === "span") {
      const span = document.createElement("span");
      span.className = "wm-layer";
      span.setAttribute("aria-hidden", "true");
      el.append(span);
    }
    // Dark surfaces get a brighter wave.
    const bg = getComputedStyle(el).backgroundColor.match(/\d+(\.\d+)?/g);
    if (bg && (bg[3] === undefined || Number(bg[3]) > 0.5)) {
      const [r, g, b] = bg.map(Number);
      if (0.299 * r + 0.587 * g + 0.114 * b < 110) el.classList.add("wm-dark");
    } else if (getComputedStyle(el).backgroundImage.includes("gradient") && /#(2|3|4)|rgb\((2|3|4|5|6)\d,/i.test(getComputedStyle(el).backgroundImage)) {
      el.classList.add("wm-dark");
    }
    hosts.add(el);
    return true;
  }

  function findHost(target) {
    let el = target instanceof Element ? target : target?.parentElement;
    for (let depth = 0; el && depth < 7 && el !== document.body; depth += 1, el = el.parentElement) {
      if (el.matches(".main-area, .app-shell, main, .sidebar")) break;
      const kind = classify(el);
      if (kind) return { el, kind };
    }
    return null;
  }

  let current = null;

  function enter(host) {
    if (current === host) return;
    if (current) current.classList.remove("wm-active");
    current = host;
    if (!host) return;
    host.classList.remove("wm-active");
    void host.offsetWidth; // restart the wave every time
    host.classList.add("wm-active");
  }

  document.addEventListener("pointerover", (event) => {
    if (reduced.matches || event.pointerType === "touch") return;
    if (!overviewDropdownMotion && event.target instanceof Element && event.target.closest(DROPDOWN)) return enter(null);
    const found = findHost(event.target);
    if (!found) return enter(null);
    if (!prepare(found.el, found.kind)) return enter(null);
    enter(found.el);
  }, { passive: true });

  document.addEventListener("pointerout", (event) => {
    if (current && !current.contains(event.relatedTarget)) enter(null);
  }, { passive: true });

  document.addEventListener("focusin", (event) => {
    if (reduced.matches || !event.target.matches(":focus-visible")) return;
    const found = findHost(event.target);
    if (found && prepare(found.el, found.kind)) enter(found.el);
  });
  document.addEventListener("focusout", () => { if (current && !current.matches(":hover")) enter(null); });

  // Cursor glow follows the pointer inside the hovered card.
  let frame = 0;
  let lastEvent = null;
  document.addEventListener("pointermove", (event) => {
    if (!current || !finePointer.matches) return;
    lastEvent = event;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!current || !lastEvent) return;
      const r = current.getBoundingClientRect();
      current.style.setProperty("--wm-x", `${lastEvent.clientX - r.left}px`);
      current.style.setProperty("--wm-y", `${lastEvent.clientY - r.top}px`);
    });
  }, { passive: true });

  /* ---------- Dropdowns: let the orange fill sweep back out on leave ---------- */
  if (overviewDropdownMotion) {
    const dropTimers = new WeakMap();
    const clearDropdownExit = (el) => {
      clearTimeout(dropTimers.get(el));
      el.classList.remove("wm-drop-out");
    };
    const leaveDropdown = (el) => {
      if (!el || reduced.matches) return;
      clearDropdownExit(el);
      el.classList.add("wm-drop-out");
      dropTimers.set(el, setTimeout(() => clearDropdownExit(el), 1200));
    };
    document.addEventListener("pointerout", (event) => {
      const el = event.target instanceof Element && event.target.closest(DROPDOWN);
      if (el && !el.matches(":focus-visible") && !el.contains(event.relatedTarget)) leaveDropdown(el);
    }, { passive: true });
    document.addEventListener("focusout", (event) => {
      const el = event.target instanceof Element && event.target.closest(DROPDOWN);
      if (el && !el.matches(":hover")) leaveDropdown(el);
    });
    document.addEventListener("pointerover", (event) => {
      const el = event.target instanceof Element && event.target.closest(DROPDOWN);
      if (el) clearDropdownExit(el);
    }, { passive: true });
    document.addEventListener("focusin", (event) => {
      const el = event.target instanceof Element && event.target.closest(DROPDOWN);
      if (el) clearDropdownExit(el);
    });
  }

  /* ---------- Click ripple ---------- */
  document.addEventListener("pointerdown", (event) => {
    if (reduced.matches || event.button !== 0) return;
    const found = findHost(event.target);
    if (!found || found.kind === "card" && !found.el.matches("a, button, [role=button], [tabindex], label, [class*=choice], [class*=option]")) return;
    if (!prepare(found.el, found.kind)) return;
    const el = found.el;
    const r = el.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 2.2;
    const clip = document.createElement("span");
    clip.className = "wm-ripple";
    clip.setAttribute("aria-hidden", "true");
    const dot = document.createElement("i");
    dot.style.cssText = `width:${size}px;height:${size}px;left:${event.clientX - r.left - size / 2}px;top:${event.clientY - r.top - size / 2}px`;
    clip.append(dot);
    el.append(clip);
    setTimeout(() => clip.remove(), 700);
  }, { passive: true });

  /* ---------- Staggered entrances ---------- */
  const REVEAL_TOKEN = /(^|-)(card|tile|panel|box|stat|banner|section|chart|summary|widget|table-panel)$/;

  function revealCandidates() {
    const scope = document.querySelector(".main-area") || document.querySelector("main") || document.body;
    const all = [...scope.querySelectorAll("[class]")].filter((el) => {
      if (BLOCKED_TAGS.has(el.tagName) || el instanceof SVGElement) return false;
      if (el.closest(".topbar, .sidebar, dialog, [hidden], .module-menu, .site-assistant, [data-wm-off]")) return false;
      return [...el.classList].some((t) => REVEAL_TOKEN.test(t) && !SKIP_TOKEN.test(t));
    });
    const set = new Set(all);
    return all.filter((el) => {
      for (let p = el.parentElement; p && p !== scope; p = p.parentElement) if (set.has(p)) return false;
      return true;
    }).slice(0, 140);
  }

  function setupReveal() {
    if (reduced.matches || !("IntersectionObserver" in window)) return;
    const items = revealCandidates().filter((el) => {
      if (!el.offsetParent && getComputedStyle(el).position !== "fixed") return false;
      const cs = getComputedStyle(el);
      return cs.animationName === "none" && cs.opacity !== "0";
    });
    if (!items.length) return;

    let batch = 0;
    let batchTimer = 0;
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        io.unobserve(el);
        el.style.setProperty("--wm-delay", `${Math.min(batch, 12) * 70}ms`);
        batch += 1;
        el.classList.remove("wm-pending");
        el.classList.add("wm-in");
        el.addEventListener("animationend", function done(e) {
          if (e.target !== el) return;
          el.classList.remove("wm-in");
          el.style.removeProperty("--wm-delay");
          el.removeEventListener("animationend", done);
        });
      }
      clearTimeout(batchTimer);
      batchTimer = setTimeout(() => { batch = 0; }, 120);
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });

    for (const el of items) {
      el.classList.add("wm-pending");
      io.observe(el);
    }
    // Never leave anything hidden: show whatever is still waiting after a while if it is on screen.
    setTimeout(() => {
      for (const el of items) {
        if (!el.classList.contains("wm-pending")) continue;
        const r = el.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) el.classList.remove("wm-pending");
      }
    }, 2500);
  }

  /* ---------- Load bar ---------- */
  function loadBar() {
    if (reduced.matches) return;
    const bar = document.createElement("div");
    bar.className = "wm-loadbar";
    bar.setAttribute("aria-hidden", "true");
    document.body.append(bar);
    bar.addEventListener("animationend", () => bar.remove());
  }

  /* ---------- Floating sparks in page banners ---------- */
  function bannerSparks() {
    if (reduced.matches) return;
    document.querySelectorAll(".module-banner, .page-banner, .welcome-hero, [class$='-banner']").forEach((banner) => {
      if (banner.querySelector(":scope > .wm-sparks") || banner.closest(".topbar, .sidebar")) return;
      const cs = getComputedStyle(banner);
      if (cs.position === "static") return;
      const r = banner.getBoundingClientRect();
      if (r.width < 300 || r.height < 60) return;
      const wrap = document.createElement("span");
      wrap.className = "wm-sparks";
      wrap.setAttribute("aria-hidden", "true");
      for (let i = 0; i < 9; i += 1) {
        const s = document.createElement("i");
        s.style.setProperty("--x", `${8 + ((i * 37) % 86)}%`);
        s.style.setProperty("--d", `${(i * 0.83) % 6}s`);
        s.style.setProperty("--t", `${6 + (i % 4) * 1.4}s`);
        s.style.setProperty("--s", `${3 + (i % 3) * 2}px`);
        wrap.append(s);
      }
      banner.append(wrap);
    });
  }

  function start() {
    loadBar();
    // Let page scripts render their cards first.
    requestAnimationFrame(() => setTimeout(() => {
      setupReveal();
      bannerSparks();
    }, 60));
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
