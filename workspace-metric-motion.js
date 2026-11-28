(() => {
  if (!("IntersectionObserver" in window)) return;

  const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
  const charts = new WeakSet();
  const activeCounts = new WeakMap();

  function countUp(element) {
    const finalText = element.textContent;
    const match = finalText.match(/^(\s*[+−-]?\s*\p{Sc}?\s*)(\d[\d,]*)(?:\.(\d+))?([^\d]*)$/u);
    if (!match) return;

    const [, prefix, integer, fraction = "", suffix] = match;
    const target = Number(integer.replaceAll(",", "") + "." + fraction);
    if (!Number.isFinite(target) || target === 0) return;

    const formatter = new Intl.NumberFormat("en-IN", {
      minimumFractionDigits: fraction.length,
      maximumFractionDigits: fraction.length
    });
    const start = performance.now();
    let displayed = prefix + formatter.format(0) + suffix;
    element.textContent = displayed;

    function finish() {
      if (element.textContent === displayed) element.textContent = finalText;
      activeCounts.delete(element);
    }
    activeCounts.set(element, finish);

    function frame(now) {
      // A filter can replace this value while it is counting.
      if (activeCounts.get(element) !== finish) return;
      if (!element.isConnected || element.textContent !== displayed) {
        finish();
        return;
      }
      const progress = Math.min(1, (now - start) / 1200);
      if (progress === 1 || !motion.matches) {
        finish();
        return;
      }
      displayed = prefix + formatter.format(target * (1 - (1 - progress) ** 3)) + suffix;
      element.textContent = displayed;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      const shouldAnimate = isIntersecting && motion.matches;
      if (charts.has(target)) {
        target.classList.toggle("workspace-chart-entered", shouldAnimate);
      } else if (shouldAnimate) {
        countUp(target);
      } else {
        activeCounts.get(target)?.();
      }
    }
  });

  window.observeWorkspaceMetrics = (container, valueSelector, chartSelector) => {
    const values = container.querySelectorAll(valueSelector);
    const graphElements = chartSelector ? container.querySelectorAll(chartSelector) : [];
    graphElements.forEach((element) => charts.add(element));
    const elements = [...values, ...graphElements];
    elements.forEach((element) => observer.observe(element));

    return () => {
      elements.forEach((element) => {
        observer.unobserve(element);
        activeCounts.get(element)?.();
        if (charts.delete(element)) element.classList.remove("workspace-chart-entered");
      });
    };
  };
})();
