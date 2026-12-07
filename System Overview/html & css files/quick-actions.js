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

  function renderShortcuts() {
    shortcuts.replaceChildren(...selected.map((item) => {
      const link = document.createElement("a");
      link.href = item.href;
      const icon = document.createElement("i");
      icon.dataset.lucide = item.icon;
      icon.setAttribute("aria-hidden", "true");
      link.append(icon, document.createTextNode(item.title));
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
