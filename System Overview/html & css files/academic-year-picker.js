(() => {
  const select = document.getElementById("overview-academic-year");
  const sidebarYear = select.parentElement.querySelector("strong");
  const welcomeYear = document.getElementById("welcome-academic-year");
  const storageKey = "vaps-overview-academic-year";
  const years = new Map(Array.from(select.options, ({ value, text }) => [value, text]));

  for (const year of window.AdmissionOptions?.years() ?? []) {
    const parts = year.match(/^(\d{4})\s*[-–—]\s*(\d{4})$/);
    if (parts) years.set(`${parts[1]}-${parts[2]}`, `${parts[1]} – ${parts[2]}`);
  }
  const defaultYear = select.value;
  select.replaceChildren(...Array.from(years.keys()).sort().reverse().map((year) => new Option(years.get(year), year)));

  let savedYear;
  try {
    savedYear = localStorage.getItem(storageKey);
  } catch {
    // The picker still works when browser storage is unavailable.
  }
  select.value = years.has(savedYear) ? savedYear : defaultYear;

  function updateLabels() {
    sidebarYear.textContent = select.selectedOptions[0].text;
    welcomeYear.textContent = sidebarYear.textContent;
  }

  updateLabels();
  select.addEventListener("change", () => {
    updateLabels();
    try {
      localStorage.setItem(storageKey, select.value);
    } catch {
      // Keep the selection for this visit.
    }
  });
})();
