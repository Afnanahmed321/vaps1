/* Student Reports workspace: the landing view in front of the report builder. */
(() => {
  const app = window.RegisterApp;
  const form = document.getElementById("register-form");
  const preview = document.getElementById("register-preview");
  if (!app || !form) return;
  const get = (id) => document.getElementById(id);
  const el = (tag, text, className) => {
    const node = app.element(tag, text);
    if (className) node.className = className;
    return node;
  };
  const button = (text, onClick, primary = false) => {
    const node = el("button", text, primary ? "btn btn-primary" : "btn");
    node.type = "button";
    node.addEventListener("click", onClick);
    return node;
  };
  const when = (value) => new Date(value).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const stored = (key, fallback) => {
    try { return app.read(key) ?? fallback; } catch { return fallback; }
  };

  const progress = '<span class="applications-preview-progress"><span></span><span></span><span></span><span></span><span></span></span>';
  const home = el("section", undefined, "applications-home");
  home.innerHTML = `
    <header class="applications-page-banner">
      <span class="applications-page-banner-icon" aria-hidden="true"><i data-lucide="file-text"></i></span>
      <div><h1>Report Builder</h1><p>Create a student report your way. Choose manual setup or let AI guide you.</p></div>
    </header>
    <div class="applications-choices">
      <article class="applications-choice" aria-labelledby="manual-entry-title">
        <div class="applications-choice-heading">
          <span class="applications-number" aria-hidden="true">1</span>
          <div><h2 id="manual-entry-title">Manual Entry</h2><p>Configure your report step by step.</p></div>
        </div>
        <div class="applications-preview applications-preview-manual">
          <video src="../../assets/video/manual.mp4" muted playsinline autoplay loop preload="auto" aria-label="Manual Entry walkthrough"></video>
          <button type="button" class="applications-video-toggle" aria-label="Play video">
            <span aria-hidden="true"></span>
          </button>
        </div>
        <div class="applications-actions">
          <a class="applications-action" href="#register-form">Start Manual Entry <i data-lucide="arrow-right" aria-hidden="true"></i></a>
          <a class="applications-view-button" href="../../assets/video/manual.mp4" target="_blank" rel="noopener">View</a>
        </div>
      </article>
      <span class="applications-or" aria-hidden="true">OR</span>
      <article class="applications-choice" aria-labelledby="ai-entry-title">
        <div class="applications-choice-heading">
          <span class="applications-number" aria-hidden="true">2</span>
          <div><h2 id="ai-entry-title">Using AI</h2><p>Build your report by answering a few questions.</p></div>
        </div>
        <div class="applications-preview applications-preview-ai" aria-hidden="true">
          <video src="../../assets/video/AI.mp4" muted playsinline autoplay loop preload="auto" aria-label="AI report builder walkthrough"></video>
        </div>
        <div class="applications-actions">
          <a class="applications-action" href="#guided-report">Start with AI <i data-lucide="arrow-right" aria-hidden="true"></i></a>
          <a class="applications-view-button" href="../../assets/video/AI.mp4" target="_blank" rel="noopener">View</a>
        </div>
      </article>
    </div>`;
  form.before(home);
  const manualVideo = home.querySelector(".applications-preview-manual video");
  const aiVideo = home.querySelector(".applications-preview-ai video");
  const videoToggle = home.querySelector(".applications-video-toggle");
  aiVideo.defaultPlaybackRate = 1.3;
  aiVideo.playbackRate = 1.3;
  aiVideo.addEventListener("loadedmetadata", () => { aiVideo.playbackRate = 1.3; });
  function playManualVideo() {
    manualVideo.muted = true;
    manualVideo.play().catch(() => {});
  }
  videoToggle.addEventListener("click", () => {
    if (manualVideo.paused || manualVideo.ended) playManualVideo();
    else manualVideo.pause();
  });
  for (const event of ["play", "pause", "ended"]) {
    manualVideo.addEventListener(event, () => {
      const playing = !manualVideo.paused && !manualVideo.ended;
      videoToggle.toggleAttribute("data-playing", playing);
      videoToggle.setAttribute("aria-label", playing ? "Pause video" : "Play video");
    });
  }

  const dialog = el("dialog", undefined, "register-dialog reports-dialog");
  dialog.innerHTML = '<h3></h3><div class="reports-dialog-body"></div><div class="register-dialog-actions"><button type="button" class="btn">Close</button></div>';
  dialog.querySelector(".register-dialog-actions button").onclick = () => dialog.close();
  document.body.append(dialog);
  const openDialog = (title, ...content) => {
    dialog.querySelector("h3").textContent = title;
    dialog.querySelector(".reports-dialog-body").replaceChildren(...content);
    if (!dialog.open) dialog.showModal();
  };

  let view;
  let manual;
  let draftTimer;
  let queuedNavigation = false;

  function saveDraft() {
    clearTimeout(draftTimer);
    if (view !== "manual" || !app.ready()) return;
    manual = app.snapshot();
    try {
      app.write("draft", { name: manual.settings["report-title"], year: app.year(), at: new Date().toISOString(), step: app.step(), data: manual });
    } catch { /* The current configuration is still available in memory. */ }
  }

  function navigate() {
    if (form.inert || preview.getAttribute("aria-busy") === "true") {
      queuedNavigation = true;
      return;
    }
    queuedNavigation = false;
    if (view === "manual" && app.ready()) saveDraft();
    const previous = view;
    if (!preview.hidden) get("edit-config").click();
    const hash = location.hash;
    view = hash === "#register-form" ? "manual" : hash === "#guided-report" ? "guided" : "home";
    home.hidden = view !== "home";
    if (view === "home" && previous !== "home") playManualVideo();
    else if (view !== "home") manualVideo.pause();
    form.hidden = view !== "manual";
    if (view === "manual") {
      if (manual) app.load(manual);
      app.goToStep(1);
      get("academic-year").focus();
    } else if (view === "home") {
      if (previous) home.querySelector(".applications-action")?.focus();
    } else if (app.ready() && !manual) {
      manual = app.snapshot();
    }
    document.dispatchEvent(new CustomEvent("register:view", { detail: view }));
  }

  const back = el("a", "Back to Applications", "btn reports-back");
  back.href = "#applications";
  form.append(back);

  for (const type of ["input", "change", "click"]) form.addEventListener(type, ({ target }) => {
    if (view !== "manual" || target === back) return;
    clearTimeout(draftTimer);
    draftTimer = setTimeout(saveDraft, 500);
  });
  window.addEventListener("pagehide", saveDraft);
  window.addEventListener("hashchange", navigate);
  for (const event of ["register:preview-settled", "register:export-settled"]) {
    document.addEventListener(event, () => { if (queuedNavigation) queueMicrotask(navigate); });
  }
  document.addEventListener("register:ready", () => {
    if (!manual) {
      const defaults = app.snapshot();
      const saved = stored("draft", null)?.data;
      if (saved) {
        try { app.load(saved); } catch { app.load(defaults); }
        if (app.stepIssue(1)) app.load(defaults);
      }
      manual = app.snapshot();
    }
    updateLive();
  });

  /* ---------- Schedules ---------- */
  function nextRun(schedule, now = new Date()) {
    const [hours, minutes] = (schedule.time || "08:00").split(":").map(Number);
    const next = new Date(now);
    next.setHours(hours, minutes, 0, 0);
    if (schedule.frequency === "Weekly") next.setDate(next.getDate() + ((8 - next.getDay()) % 7));
    if (schedule.frequency === "Monthly") next.setDate(1);
    if (next <= now) {
      if (schedule.frequency === "Daily") next.setDate(next.getDate() + 1);
      else if (schedule.frequency === "Weekly") next.setDate(next.getDate() + 7);
      else next.setMonth(next.getMonth() + 1);
    }
    return next;
  }
  const currentSchedule = () => ({ time: get("schedule-time").value, frequency: get("schedule-frequency").value });
  function showNextRun() {
    get("schedule-next").textContent = get("schedule-on").checked
      ? `Next run: ${when(nextRun(currentSchedule()))}${get("schedule-frequency").value === "Weekly" ? " (Mondays)" : get("schedule-frequency").value === "Monthly" ? " (1st of the month)" : ""}`
      : "";
  }
  get("test-delivery").onclick = () => {
    const emails = get("schedule-emails").value.split(/[,;\s]+/).filter(Boolean);
    if (!emails.length || emails.some((email) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
      return app.toast("Enter valid email recipients first.", "error");
    }
    app.toast("Nothing was sent: email delivery isn’t connected yet. The addresses look valid.", "info");
  };

  /* ---------- Favourite templates and last used ---------- */
  const selectedTemplate = () => stored("templates", []).find(({ id }) => id === get("templates").value);
  function showTemplateState() {
    const template = selectedTemplate();
    const favourite = get("favourite-template");
    favourite.disabled = !template;
    favourite.setAttribute("aria-pressed", String(Boolean(template?.favourite)));
    favourite.querySelector("span").textContent = template?.favourite ? "Favourited" : "Favourite";
    get("template-used").textContent = template ? `Last used: ${template.lastUsed ? when(template.lastUsed) : "never"}` : "";
    showNextRun();
  }
  get("favourite-template").onclick = () => {
    const templates = stored("templates", []);
    const template = templates.find(({ id }) => id === get("templates").value);
    if (!template) return;
    template.favourite = !template.favourite;
    app.write("templates", templates);
    const id = template.id;
    app.refreshTemplates();
    get("templates").value = id;
    showTemplateState();
  };
  form.addEventListener("change", showTemplateState);
  get("register-templates").addEventListener("click", () => setTimeout(showTemplateState, 0));

  /* ---------- Preview Columns ---------- */
  get("preview-columns").onclick = () => {
    const rows = app.sample();
    if (!rows.length || !rows[0].length) return app.toast("Pick a class and at least one visible field first.", "error");
    const table = el("table");
    const head = table.createTHead().insertRow();
    rows[0].forEach(({ heading }) => head.append(el("th", heading)));
    const body = table.createTBody();
    rows.forEach((row) => {
      const line = body.insertRow();
      row.forEach(({ value }) => line.insertCell().textContent = value instanceof Blob ? "Photo" : value || "—");
    });
    const wrap = el("div", undefined, "reports-sample");
    wrap.append(table);
    openDialog("Column preview (sample rows)", wrap);
  };

  /* ---------- Live matching count in the builder banner ---------- */
  const banners = [1, 2].map((step) => form.querySelector(`.register-timeline-heading[data-wizard-step="${step}"]`));
  const live = banners.map((banner) => {
    const box = el("div", undefined, "reports-live");
    const count = el("strong");
    count.setAttribute("role", "status");
    const clear = button("Clear Filters", () => get("clear-filters").click());
    box.append(count, clear);
    banner.append(box);
    return { count, clear };
  });
  banners[0].after(get("filter-chips"));
  get("filter-chips").dataset.wizardStep = "1";

  function updateLive() {
    const total = app.count();
    for (const { count, clear } of live) {
      count.textContent = `${total.toLocaleString()} matching ${total === 1 ? "student" : "students"}`;
      clear.hidden = get("clear-filters").disabled;
    }
    get("filter-chips").classList.toggle("is-off-step", app.step() !== 1);
  }
  window.addEventListener("register:step", updateLive);

  document.addEventListener("register:refresh", () => { updateLive(); showTemplateState(); });
  navigate();
  window.lucide?.createIcons();
})();
