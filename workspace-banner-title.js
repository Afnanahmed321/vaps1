(() => {
  const selectors = [
    ".module-banner :is(h1, h2, h3)",
    ".configuration-view .welcome-hero h1",
    ".module-popup-hero h2"
  ].join(", ");

  function highlightFirstWord(heading) {
    if (heading.querySelector(".module-banner-first-word, .register-title-admission")) return;

    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.parentElement.closest('svg, [aria-hidden="true"]')) continue;
      const match = node.data.match(/^(\s*)(\S+)([\s\S]*)$/);
      if (!match) continue;

      const [, leading, word, rest] = match;
      const label = document.createElement("span");
      const first = document.createElement("span");
      first.className = "module-banner-first-word";
      first.textContent = word;
      label.append(leading, first, rest);
      node.replaceWith(label);
      break;
    }
  }

  for (const heading of document.querySelectorAll(selectors)) {
    highlightFirstWord(heading);
    new MutationObserver(() => highlightFirstWord(heading)).observe(heading, {
      childList: true, characterData: true, subtree: true
    });
  }
})();
