(() => {
  const currency = new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0
  });
  const formatMoney = (value) => currency.format(value);
  const dateLabel = (date) => new Intl.DateTimeFormat("en-IN", {
    day: "numeric", month: "short", timeZone: "UTC"
  }).format(new Date(date));
  const daysBefore = (date, days) => new Date(Date.parse(date) - days * 86400000).toISOString().slice(0, 10);

  function renderBars(container, points, format, maximum = Math.max(1, ...points.map(({ value }) => value))) {
    const bars = points.map(({ label, value }) => {
      const bar = document.createElement("li");
      const track = document.createElement("span");
      track.className = "operations-bar";
      track.style.setProperty("--bar-height", `${100 * value / maximum}%`);
      track.classList.toggle("is-low", maximum === 100 && value < 85);
      track.setAttribute("aria-hidden", "true");
      const caption = document.createElement("span");
      caption.className = "operations-bar-label";
      caption.textContent = label;
      const amount = document.createElement("span");
      amount.className = "operations-bar-value";
      amount.textContent = format(value);
      bar.append(amount, track, caption);
      return bar;
    });
    container.style.setProperty("--bar-count", String(points.length));
    container.replaceChildren(...bars);
  }

  function openMessageDraft(title, message, onOpen = () => {}) {
    const dialog = document.createElement("dialog");
    dialog.className = "operations-dialog";
    dialog.setAttribute("aria-label", title);
    // The template is static. User and record values are assigned as text below.
    dialog.innerHTML = `<form>
      <header class="ops-draft-head">
        <span class="ops-draft-icon" aria-hidden="true"><i data-lucide="message-circle-more"></i></span>
        <div class="ops-draft-heading"><h2></h2><p>Draft a message to send to the parent</p></div>
        <button class="ops-draft-close" type="button" aria-label="Close"><i data-lucide="x" aria-hidden="true"></i></button>
      </header>
      <div class="ops-draft-body">
        <label class="ops-field">
          <span class="ops-label"><i data-lucide="phone" aria-hidden="true"></i>Parent mobile number</span>
          <span class="ops-input"><i data-lucide="smartphone" aria-hidden="true"></i><input name="mobile" type="tel" autocomplete="tel" required placeholder="+91 98765 43210"></span>
        </label>
        <label class="ops-field">
          <span class="ops-label"><i data-lucide="message-square-text" aria-hidden="true"></i>Message <em class="ops-count" aria-live="polite"></em></span>
          <textarea name="message" rows="4" required></textarea>
        </label>
        <p class="ops-note"><i data-lucide="shield-check" aria-hidden="true"></i>Review the recipient and message in your messaging app before sending.</p>
      </div>
      <div class="operations-actions">
        <button class="operations-button ops-whatsapp" type="submit" value="WhatsApp"><i data-lucide="message-circle" aria-hidden="true"></i>Open WhatsApp</button>
        <button class="operations-button ops-sms" type="submit" value="SMS"><i data-lucide="smartphone" aria-hidden="true"></i>Open SMS</button>
        <button class="operations-button secondary" type="button">Cancel</button>
      </div>
    </form>`;
    const form = dialog.querySelector("form");
    dialog.querySelector("h2").textContent = title;
    const mobile = form.elements.namedItem("mobile");
    const draft = form.elements.namedItem("message");
    const count = dialog.querySelector(".ops-count");
    const updateCount = () => {
      const length = draft.value.length;
      count.textContent = `${length} characters · ${Math.max(1, Math.ceil(length / 160))} SMS`;
    };
    draft.value = message;
    updateCount();
    draft.addEventListener("input", updateCount);
    mobile.addEventListener("input", () => mobile.setCustomValidity(""));
    dialog.querySelectorAll(".ops-draft-close, .operations-button.secondary").forEach((button) => button.addEventListener("click", () => dialog.close()));
    dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener("close", () => dialog.remove(), { once: true });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const number = mobile.value.replace(/[\s().-]/g, "");
      if (!/^\+[1-9]\d{7,14}$/.test(number) || !draft.value.trim()) {
        if (!/^\+[1-9]\d{7,14}$/.test(number)) {
          mobile.setCustomValidity("Enter the full number with country code.");
          mobile.reportValidity();
        } else {
          draft.focus();
        }
        return;
      }
      const text = encodeURIComponent(draft.value.trim());
      const channel = event.submitter?.value || "WhatsApp";
      if (channel === "SMS") {
        const separator = /iPhone|iPad|iPod/.test(navigator.userAgent) ? "&" : "?";
        window.location.href = `sms:+${number.replace(/^\+/, "")}${separator}body=${text}`;
      } else {
        window.open(`https://wa.me/${number.replace(/^\+/, "")}?text=${text}`, "_blank", "noopener,noreferrer");
      }
      onOpen(channel);
      dialog.close();
    });
    document.body.append(dialog);
    if (window.lucide) window.lucide.createIcons();
    dialog.showModal();
    mobile.focus();
  }

  window.WorkspaceOperations = { renderBars, formatMoney, dateLabel, daysBefore, openMessageDraft };
})();
