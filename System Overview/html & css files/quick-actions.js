(() => {
  const folder = document.querySelector(".quick-action-folder");
  if (!folder) return;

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
})();
