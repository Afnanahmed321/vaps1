(() => {
  const folder = document.querySelector(".quick-action-folder");
  if (folder) {
    const toggle = folder.querySelector("summary");
    const shortcuts = folder.querySelector("nav");
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    const returnAnimations = new Set(["quick-action-return", "quick-action-ring-return"]);

    folder.addEventListener("toggle", () => {
      toggle.setAttribute("aria-label", folder.open ? "Close quick action shortcuts" : "Browse quick action shortcuts");
    });

    async function closeFolder() {
      if (folder.hasAttribute("data-closing")) return;
      if (shortcuts.contains(document.activeElement)) toggle.focus();

      if (!motion.matches || !folder.getAnimations) {
        folder.open = false;
        return;
      }

      folder.setAttribute("data-closing", "");
      shortcuts.inert = true;
      const animations = folder.getAnimations({ subtree: true })
        .filter(({ animationName }) => returnAnimations.has(animationName));
      await Promise.allSettled(animations.map(({ finished }) => finished));

      folder.open = false;
      folder.removeAttribute("data-closing");
      shortcuts.inert = false;
    }

    toggle.addEventListener("click", (event) => {
      if (!folder.open) return;
      event.preventDefault();
      closeFolder();
    });

    folder.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !folder.open) return;
      event.preventDefault();
      closeFolder();
    });

    // Auto-play: open for 5 s, close for 5 s, repeat. Pauses while the user
    // hovers or focuses the folder, and restarts the 5 s count after a click.
    const AUTO_DELAY = 5000;
    let autoTimer = 0;
    let hovering = false;
    let focused = false;
    const scheduleAuto = () => {
      clearTimeout(autoTimer);
      autoTimer = setTimeout(autoToggle, AUTO_DELAY);
    };
    function autoToggle() {
      if (!hovering && !focused && !document.hidden && !folder.hasAttribute("data-closing")) {
        if (folder.open) closeFolder();
        else folder.open = true;
      }
      scheduleAuto();
    }
    folder.addEventListener("pointerenter", () => { hovering = true; });
    folder.addEventListener("pointerleave", () => { hovering = false; scheduleAuto(); });
    folder.addEventListener("focusin", () => { focused = true; });
    folder.addEventListener("focusout", (event) => {
      if (folder.contains(event.relatedTarget)) return;
      focused = false;
      scheduleAuto();
    });
    toggle.addEventListener("click", scheduleAuto);
    scheduleAuto();
  }

  const addButton = document.querySelector("#quick-action-add");
  const dialog = document.querySelector("#quick-action-editor");
  const shortcuts = document.querySelector(".quick-action-shortcuts");
  if (!addButton || !dialog || !shortcuts) return;

  const search = dialog.querySelector("#quick-action-search");
  const options = dialog.querySelector("#quick-action-editor-options");
  const status = dialog.querySelector("#quick-action-editor-status");
  const replacement = dialog.querySelector("#quick-action-replacement");
  const replacementOptions = dialog.querySelector("#quick-action-replacement-options");
  const cancelReplacement = dialog.querySelector("#quick-action-cancel-replacement");
  const storageKey = "vaps-system-overview-quick-actions-v1";
  const catalog = [];
  const byId = new Map();

  function addCatalogItem(item) {
    if (!item || typeof item.id !== "string" || typeof item.title !== "string" || typeof item.href !== "string") {
      console.error("Skipped an invalid quick action catalog entry.", item);
      return;
    }
    if (byId.has(item.id)) return;
    const href = new URL(item.href, document.baseURI).href;
    const entry = { id: item.id, title: item.title, href, icon: item.icon || "layout-grid" };
    byId.set(entry.id, entry);
    catalog.push(entry);
  }

  (window.vapsQuickActionCatalog || []).forEach(addCatalogItem);
  const initialShortcuts = [...shortcuts.querySelectorAll("a")].map((link) => ({
    title: link.textContent.trim(),
    href: link.href,
    icon: link.querySelector("[data-lucide]")?.dataset.lucide || "layout-grid"
  }));
  initialShortcuts.forEach((item, index) => {
    const matchingItem = catalog.find(({ href }) => href === item.href);
    if (matchingItem) {
      matchingItem.title = item.title;
      return;
    }
    addCatalogItem({ ...item, id: `preset:${index}:${item.href}` });
  });

  function shortcutsFromStorage() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (!Array.isArray(saved) || saved.length > 6) return null;
      const selected = saved.map((id) => byId.get(id));
      if (selected.some((item) => !item) || new Set(saved).size !== saved.length) return null;
      return selected;
    } catch {
      return null;
    }
  }

  let selected = shortcutsFromStorage();
  if (!selected) {
    selected = initialShortcuts.map(({ href }) => catalog.find((item) => item.href === href)).filter(Boolean).slice(0, 6);
  }
  let pendingItem = null;

  function persistSelection() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(selected.map(({ id }) => id)));
      return true;
    } catch {
      status.textContent = "Your browser could not save these shortcuts. They will reset when you leave this page.";
      return false;
    }
  }

  const shortcutArtwork = {
    "layout-grid": `
      <rect x="2.5" y="2.5" width="8" height="8" rx="2" fill="#cf8afa" stroke="#8916cf" stroke-width="1.6"/>
      <rect x="13.5" y="2.5" width="8" height="8" rx="2" fill="#bb6ff1" stroke="#8916cf" stroke-width="1.6"/>
      <rect x="2.5" y="13.5" width="8" height="8" rx="2" fill="#bb6ff1" stroke="#6c13b2" stroke-width="1.6"/>
      <rect x="13.5" y="13.5" width="8" height="8" rx="2" fill="#b864ef" stroke="#6c13b2" stroke-width="1.6"/>`,
    "graduation-cap": `
      <path d="M5.5 11v5.2c0 2 3.6 3.9 6.5 3.9s6.5-1.9 6.5-3.9V11" fill="#6d19b7"/>
      <path d="m1.7 9.9 9.5-5.1a1.7 1.7 0 0 1 1.6 0l9.5 5.1a1 1 0 0 1 0 1.8l-9.5 5.1a1.7 1.7 0 0 1-1.6 0l-9.5-5.1a1 1 0 0 1 0-1.8Z" fill="#9829df" stroke="#b967ed"/>
      <path d="m12 10 5.9 1.8c.6.2 1 .8 1 1.4v4" fill="none" stroke="#ffc629" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M18.1 17h1.6l.6 2.7h-2.8z" fill="#ffb500"/>`,
    "chart-no-axes-column-increasing": `
      <rect x="2.5" y="15" width="5.5" height="6" rx="1.4" fill="#ae48ed"/>
      <rect x="9.3" y="12" width="5.5" height="9" rx="1.4" fill="#9533db"/>
      <rect x="16.1" y="9" width="5.5" height="12" rx="1.4" fill="#7516bc"/>
      <path d="M3 11.8c6.2-.7 12-3.5 16.1-8.2" fill="none" stroke="#ffb700" stroke-width="2" stroke-linecap="round"/>
      <path d="m16 3.5 5.1-1.7-.7 5.4Z" fill="#ffc229" stroke="#ffc229" stroke-linejoin="round"/>`,
    "users-round": `
      <circle cx="16.8" cy="8.5" r="3.8" fill="#c779f6"/>
      <path d="M16 12.9c3.9 0 6 2.6 6 5.5 0 1.2-.5 1.7-1.5 1.7h-6.3V13Z" fill="#ae51e6"/>
      <circle cx="8.2" cy="7.7" r="4.3" fill="#9329db" stroke="#b95bf0"/>
      <path d="M2 18.8c0-3 2.8-5.6 6.2-5.6s6.2 2.6 6.2 5.6c0 1.1-.5 1.6-1.6 1.6H3.6C2.5 20.4 2 19.9 2 18.8Z" fill="#811cc8" stroke="#ab47e9"/>`,
    wallet: `
      <rect x="3.2" y="4" width="15.5" height="13" rx="3" fill="#6410ab" stroke="#b154eb"/>
      <rect x="3.2" y="7" width="17" height="13" rx="3" fill="#9327d7" stroke="#b950f3"/>
      <path d="M21.2 12h-5.5a2.3 2.3 0 0 0 0 4.6h5.5Z" fill="#7419bd" stroke="#bc64ef" stroke-linejoin="round"/>
      <circle cx="16.1" cy="14.3" r="1.2" fill="#ffbf1a"/>`,
    "calendar-days": `
      <rect x="3.1" y="5" width="17.8" height="16" rx="3" fill="#8519cd" stroke="#b64cf2"/>
      <rect x="4.6" y="10.3" width="14.8" height="9.1" rx="1.5" fill="#f3e4ff"/>
      <path d="M8.1 3.7v3.9m7.8-3.9v3.9" stroke="#6d17b4" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M8.1 13.2h.1m3.8 0h.1m3.8 0h.1m-7.9 3.3h.1m3.8 0h.1m3.8 0h.1" stroke="#a044e8" stroke-width="1.8" stroke-linecap="round"/>`
  };
  const presetArtworkByHref = new Map(initialShortcuts.map(({ href, icon }) => [href, shortcutArtwork[icon]]));

  function renderShortcuts() {
    shortcuts.replaceChildren(...selected.map((item) => {
      const link = document.createElement("a");
      link.href = item.href;
      const artwork = presetArtworkByHref.get(item.href);
      const icon = artwork ? document.createElementNS("http://www.w3.org/2000/svg", "svg") : document.createElement("i");
      if (artwork) {
        icon.setAttribute("viewBox", "0 0 24 24");
        icon.classList.add("quick-action-artwork");
        icon.innerHTML = artwork;
      } else {
        icon.dataset.lucide = item.icon;
      }
      icon.setAttribute("aria-hidden", "true");
      // Tiles show only the page name; the full path stays on hover and for screen readers.
      const label = document.createElement("span");
      label.textContent = item.title.split(" / ").pop();
      link.title = item.title;
      link.setAttribute("aria-label", item.title);
      link.append(icon, label);
      return link;
    }));
    if (window.lucide) window.lucide.createIcons({ root: shortcuts });
  }

  function createOption(item, isSelected) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "quick-action-editor-option";
    button.disabled = isSelected;
    const icon = document.createElement("i");
    icon.dataset.lucide = item.icon;
    icon.setAttribute("aria-hidden", "true");
    const copy = document.createElement("span");
    // "Pre Configuration / Master Configuration" → small section label + page name
    const slash = item.title.lastIndexOf(" / ");
    const name = document.createElement("strong");
    if (slash > -1) {
      const section = document.createElement("em");
      section.textContent = item.title.slice(0, slash);
      name.textContent = item.title.slice(slash + 3);
      copy.append(section, name);
    } else {
      name.textContent = item.title;
      copy.append(name);
    }
    const iconTile = document.createElement("b");
    iconTile.className = "quick-action-option-icon";
    iconTile.append(icon);
    button.append(iconTile, copy);
    if (isSelected) {
      const added = document.createElement("small");
      added.textContent = "Added";
      button.append(added);
    }
    button.addEventListener("click", () => {
      if (selected.some(({ id }) => id === item.id)) return;
      if (selected.length >= 6) {
        pendingItem = item;
        replacement.hidden = false;
        status.textContent = `Choose one of your ${selected.length} shortcuts to replace with “${item.title}”.`;
        renderReplacementOptions();
        replacement.scrollIntoView({ block: "nearest" });
        replacementOptions.firstElementChild?.focus({ preventScroll: true });
        return;
      }
      selected.push(item);
      const saved = persistSelection();
      renderShortcuts();
      renderOptions();
      status.textContent = saved
        ? `${item.title} added. ${selected.length} of 6 shortcuts in use.`
        : "Your browser could not save these shortcuts. They will reset when you leave this page.";
    });
    return button;
  }

  function renderOptions() {
    const query = search.value.trim().toLocaleLowerCase();
    const matching = catalog.filter((item) => item.title.toLocaleLowerCase().includes(query));
    options.replaceChildren(...matching.map((item) =>
      createOption(item, selected.some(({ id }) => id === item.id))
    ));
    if (window.lucide) window.lucide.createIcons({ root: options });
    if (!matching.length) {
      const empty = document.createElement("p");
      empty.className = "quick-action-editor-empty";
      empty.textContent = "No pages or sections match your search.";
      options.append(empty);
    }
    if (!pendingItem) status.textContent = `${selected.length} of 6 shortcuts in use.`;
  }

  function renderReplacementOptions() {
    replacementOptions.replaceChildren(...selected.map((item, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "quick-action-replacement-option";
      button.textContent = `Replace ${item.title}`;
      button.addEventListener("click", () => {
        if (!pendingItem) return;
        selected[index] = pendingItem;
        const replacedTitle = item.title;
        const addedTitle = pendingItem.title;
        pendingItem = null;
        replacement.hidden = true;
        const saved = persistSelection();
        renderShortcuts();
        renderOptions();
        search.focus();
        status.textContent = saved
          ? `${replacedTitle} was replaced with ${addedTitle}.`
          : "Your browser could not save these shortcuts. They will reset when you leave this page.";
      });
      return button;
    }));
  }

  addButton.addEventListener("click", () => {
    pendingItem = null;
    replacement.hidden = true;
    search.value = "";
    renderOptions();
    dialog.showModal();
    search.focus();
  });
  dialog.querySelector(".quick-action-editor-close").addEventListener("click", () => dialog.close());
  search.addEventListener("input", renderOptions);
  cancelReplacement.addEventListener("click", () => {
    pendingItem = null;
    replacement.hidden = true;
    renderOptions();
    search.focus();
  });

  renderShortcuts();
})();
