/* The guided builder proposes changes to the same configuration used by Manual Entry. */
(() => {
  const app = window.RegisterApp;
  const get = (id) => document.getElementById(id);
  const form = get("register-form");
  const preview = get("register-preview");
  if (!app || !form) return;

  const steps = ["Search & filters", "Classes & sections", "Report fields", "Layout", "Templates"];
  const questions = [
    "Which academic year should I use?",
    "Which students should I include?",
    "Which classes and sections should I include?",
    "What information should appear in the report?",
    "How should the report be arranged?",
    "Would you like to save this setup as a template, or preview it now?"
  ];
  const questionSteps = [0, 0, 1, 2, 3, 4];
  const workspace = app.element("section");
  workspace.id = "guided-report";
  workspace.hidden = true;
  workspace.setAttribute("aria-labelledby", "guided-heading");
  workspace.innerHTML = `
    <header class="guided-header">
      <a href="#applications"><i data-lucide="arrow-left" aria-hidden="true"></i> Back to Applications</a>
      <h1 id="guided-heading"><span class="guided-title-mark" aria-hidden="true">✦</span> AI Report Builder</h1>
    </header>
    <div class="guided-grid">
      <details class="guided-progress" open>
        <summary></summary><h2>Report setup</h2><ol></ol>
      </details>
      <section class="guided-conversation" aria-label="Report builder conversation">
        <div class="guided-scroll">
          <div class="guided-messages" role="log" aria-label="Conversation"></div>
        </div>
        <form class="guided-composer">
          <textarea rows="1" maxlength="1000" aria-label="Your answer" placeholder="Type your answer…"></textarea>
          <button type="submit" class="guided-primary">Send <i data-lucide="arrow-up" aria-hidden="true"></i></button>
        </form>
        <div class="guided-replies" role="group" aria-label="Suggested replies"></div>
      </section>
    </div>`;
  form.before(workspace);

  const composer = workspace.querySelector("form");
  const input = composer.querySelector("textarea");
  const send = composer.querySelector("button");
  const log = workspace.querySelector(".guided-messages");
  const scroll = workspace.querySelector(".guided-scroll");
  const replies = workspace.querySelector(".guided-replies");
  const progress = workspace.querySelector(".guided-progress");
  const compact = matchMedia("(max-width: 950px)");
  const matchProgress = () => { progress.open = !compact.matches; };
  compact.addEventListener("change", matchProgress);
  matchProgress();

  let view = "";
  let data;
  let phase = 0;
  let revising = null;
  const completed = new Set();
  let pending = new Map();
  let templateMode = "";
  let template = {};
  let outcome = "";
  let busy = false;
  let previewing = false;
  let schoolOptionsFailed = false;

  const normal = (text) => String(text).toLowerCase().replace(/[’']/g, "").trim().replace(/\s+/g, " ");
  const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const mentions = (text, label) => new RegExp(`(?:^|[^\\w])${escape(normal(label))}(?=$|[^\\w])`, "i").test(normal(text));
  const fail = (message) => { throw new Error(message); };
  const selectOptions = (id) => [...get(id).options].filter(({ value }) => value);
  const btn = (label, action, className = "") => {
    const node = app.element("button", label);
    node.type = "button";
    node.className = className;
    node.addEventListener("click", action);
    return node;
  };

  function say(text, who = "assistant") {
    const message = app.element("p");
    message.className = `guided-message guided-${who}`;
    const speaker = app.element("span", who === "user" ? "You" : "Report assistant");
    speaker.className = "guided-speaker";
    message.append(speaker, document.createTextNode(text));
    log.append(message);
  }

  const yearChoices = () => selectOptions("academic-year").map(({ value }) => value);
  const classChoices = () => app.yearClasses();
  const classSummary = () => data.groups.classes.map((name) => {
    const sections = data.groups.sections.filter((key) => key.startsWith(`${name}|`)).map((key) => key.split("|")[1]);
    return `Class ${name} · ${sections.length ? `Section ${sections.join(", ")}` : "all sections"}`;
  }).join("; ");
  const labels = (id, value) => [...get(id).options].find((option) => option.value === value)?.textContent || "";
  function summaries() {
    const settings = data.settings;
    const filters = app.filterLabels().filter((label) => !/^(Status|Gender|Category) /.test(label));
    const admissionDates = settings["admit-from"] || settings["admit-to"];
    const leavingDates = settings["leave-from"] || settings["leave-to"];
    return [
      [app.displayYear(settings["academic-year"]), settings.status || (app.role().activeOnly ? "Active students only" : "All statuses"),
        settings.gender || "All genders", settings.category || "All categories", ...filters,
        ...(!admissionDates ? ["Any admission date"] : []), ...(!leavingDates ? ["Any leaving date"] : [])].join(" · "),
      `${classSummary()} · ${app.count().toLocaleString()} matching students`,
      data.groups.fields.map(app.fieldLabel).join(", "),
      `${settings["report-title"] || "Admission Register"} · ${settings.layout} · ${settings.paper} · sort by ${labels("sort", settings.sort)}${settings.group ? ` · group by ${labels("group", settings.group)}` : ""}${settings["report-date"] ? ` · ${settings["report-date"]}` : ""} · ${settings["show-logo"] ? "with logo" : "logo hidden"}${settings.signatory ? ` · ${settings.signatory}` : ""}`,
      outcome
    ];
  }

  function renderProgress() {
    const current = questionSteps[Math.min(phase, 5)];
    progress.querySelector("summary").textContent = `Step ${current + 1} of 5 · ${steps[current]}`;
    const summariesByStep = data ? summaries() : [];
    progress.querySelector("ol").replaceChildren(...steps.map((step, index) => {
      const row = app.element("li");
      const done = completed.has(index);
      if (index === current && phase < 6) row.setAttribute("aria-current", "step");
      row.dataset.state = index === current && phase < 6 ? "current" : done ? "complete" : "upcoming";
      const marker = app.element("span", done && index !== current ? "✓" : String(index + 1));
      marker.className = "guided-marker";
      marker.setAttribute("aria-hidden", "true");
      const copy = app.element("span");
      copy.className = "guided-step-copy";
      copy.append(app.element("strong", step));
      if (done) {
        const summary = app.element("small", summariesByStep[index]);
        summary.title = summariesByStep[index];
        copy.append(summary);
      }
      const action = done ? btn("", () => revise(index)) : app.element("div");
      if (done) action.setAttribute("aria-label", `Edit ${step}`);
      action.append(marker, copy);
      row.append(action);
      return row;
    }));
  }

  function showReplies(chips = []) {
    replies.replaceChildren(...chips.map((chip) => typeof chip === "string" ? btn(chip, () => answer(chip)) : chip));
    renderProgress();
    scroll.scrollTop = scroll.scrollHeight;
  }

  function validateAndLoad(candidate, step) {
    app.load(candidate);
    const saved = app.snapshot();
    const issue = app.stepIssue(step + 1);
    if (issue) {
      app.load(data);
      fail(issue);
    }
    data = saved;
  }

  function dateValue(value, year, offset = 0) {
    const iso = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const named = value.trim().match(/^(\d{1,2})\s+([a-z]+)(?:\s+(\d{4}))?$/i);
    const months = "january february march april may june july august september october november december".split(" ");
    const month = iso ? Number(iso[2]) : named ? months.findIndex((name) => [name, name.slice(0, 3)].includes(normal(named[2]))) + 1 : 0;
    const day = iso ? Number(iso[3]) : Number(named?.[1]);
    const startYear = Number(year.slice(0, 4));
    const fullYear = Number(iso?.[1] || named?.[3] || (month < 6 ? Number(year.slice(-4)) || startYear : startYear));
    const date = new Date(Date.UTC(fullYear, month - 1, day));
    if (!month || date.getUTCMonth() + 1 !== month || date.getUTCDate() !== day) fail("Enter a valid date such as 1 June or 2026-06-01.");
    date.setUTCDate(day + offset);
    return date.toISOString().slice(0, 10);
  }

  function pickYear(text) {
    const current = app.defaults().settings["academic-year"];
    const raw = text.match(/\b(\d{4})\s*(?:[-–—/]\s*(\d{4}|\d{2}))?\b/);
    const years = yearChoices();
    const options = raw ? years.filter((year) => year.startsWith(raw[1]) && (!raw[2] || year.endsWith(raw[2]))) : [];
    const year = /\b(current|this year)\b/i.test(text) ? current : options.length === 1 ? options[0] : "";
    if (!years.includes(year)) fail("Choose an available academic year from the suggestions.");
    const previous = data;
    validateAndLoad({ ...data, settings: { ...data.settings, "academic-year": year } }, 0);
    if (previous.settings["academic-year"] && previous.settings["academic-year"] !== year) {
      const unavailableFilters = ["gender", "category", "transport-route"].filter((id) => previous.settings[id] && !data.settings[id]);
      if (unavailableFilters.length) {
        completed.delete(0);
        say(`These filters aren’t available in the new year: ${unavailableFilters.map((id) => previous.settings[id]).join(", ")}. Choose replacement filters or keep the remaining settings.`);
      }
      const currentClasses = new Map(classChoices());
      const invalid = previous.groups.classes.filter((name) => !currentClasses.has(name));
      const invalidSections = previous.groups.sections.filter((key) => {
        const [name, section] = key.split("|");
        return !currentClasses.get(name)?.includes(section);
      });
      if (invalid.length || invalidSections.length) {
        data.groups.classes = data.groups.classes.filter((name) => !invalid.includes(name));
        data.groups.sections = data.groups.sections.filter((key) => !invalidSections.includes(key));
        app.load(data);
        completed.delete(1);
        replaceMissing = true;
        say(`The new year doesn’t have ${[...invalid.map((name) => `Class ${name}`), ...invalidSections.filter((key) => !invalid.includes(key.split("|")[0])).map((key) => key.replace("|", " Section "))].join(", ")}. Your other choices are still selected.`);
      }
    }
  }

  function filters(text, candidate) {
    const settings = candidate.settings;
    const remaining = [];
    if (/^all students[.!]?$/i.test(text)) {
      for (const id of ["status", "gender", "category", "student-query", "admit-from", "admit-to", "leave-from", "leave-to", "transport-route", "missing-details"]) settings[id] = "";
      return;
    }
    for (const part of text.split(/[,;\n]+|\s+and\s+(?=(?:only |admitted |left |admission date|leaving date|gender|category|status))/i)) {
      const clause = part.trim().replace(/^include\s+/i, "");
      if (!clause) continue;
      const lookup = clause.match(/^(?:student name|name|admission (?:number|no\.?))(?:\s*[:#]\s*|\s+)(.+)$/i);
      if (lookup) {
        settings["student-query"] = lookup[1].trim();
        continue;
      }
      let matched = false;
      for (const id of ["status", "gender", "category", "transport-route", "missing-details"]) {
        const choices = id === "category"
          ? [...form.querySelectorAll('[name="category"]')].filter(({ value }) => value).map(({ value }) => ({ value, textContent: value }))
          : selectOptions(id);
        const option = [...choices].sort((a, b) => b.textContent.length - a.textContent.length).find(({ textContent }) => mentions(clause, textContent));
        if (option) {
          settings[id] = option.value;
          matched = true;
        } else if (new RegExp(`^${id}\\s*[:=]?`, "i").test(clause)) {
          fail(`Choose an available ${id}. ${choices.map(({ textContent }) => textContent).join(", ")}.`);
        }
      }
      const range = clause.match(/^(?:students\s+)?(admitted|admission date|left|leaving date)\s+(after|before|on|from|between)\s+(.+)$/i);
      if (range) {
        const key = /^(left|leaving)/i.test(range[1]) ? "leave" : "admit";
        const direction = normal(range[2]);
        const [start, end] = range[3].replace(/[.!]$/, "").split(/\s+(?:to|through|and)\s+/i);
        if (direction === "between" && !end) fail("Enter both dates for the range.");
        settings[key + "-from"] = direction === "before" ? "" : dateValue(start, settings["academic-year"], direction === "after" ? 1 : 0);
        settings[key + "-to"] = direction === "before" ? dateValue(start, settings["academic-year"], -1)
          : direction === "on" ? settings[key + "-from"] : end ? dateValue(end, settings["academic-year"]) : "";
        matched = true;
      }
      if (!matched) remaining.push(clause);
    }
    if (remaining.length) {
      const query = remaining.join(" ").replace(/^(?:student(?: name)?|name|admission (?:number|no\.?))\s*[:#]?\s+/i, "").trim();
      if (/\b(?:students|admitted|leaving|left|gender|category|status)\b/i.test(query) || !query) {
        fail("Tell me a student name, admission number, status, or date filter. Use “All students” to clear filters.");
      }
      settings["student-query"] = query;
    }
  }

  let replaceMissing = false;
  function classes(text, candidate) {
    const available = new Map(classChoices());
    if (!available.size) fail("No classes are available for this academic year. Edit Search & filters to choose a different year.");
    const names = [...available.keys()];
    const next = new Map();
    const additional = /^(?:also|add)\b/i.test(text) || replaceMissing;
    if (additional) {
      for (const name of candidate.groups.classes) next.set(name, candidate.groups.sections.filter((key) => key.startsWith(`${name}|`)).map((key) => key.split("|")[1]));
    }
    if (/^all classes(?:[,\s]+all sections)?[.!]?$/i.test(text)) {
      next.clear();
      names.forEach((name) => next.set(name, []));
    } else {
      const clauses = text.replace(/^(?:also\s+|add\s+|include\s+)/i, "")
        .split(/\s*[;\n]\s*|\s*(?:,\s*|\s+and\s+)(?=class\s)/i);
      for (const clause of clauses) {
        const [classPart, sectionPart] = clause.replace(/[.!]$/, "").split(/[,\s]+(?=(?:all\s+)?sections?\b)/i);
        const requested = classPart.split(/\s*,\s*|\s+and\s+/i).map((name) => name.replace(/^class\s+/i, "").trim()).filter(Boolean);
        for (const label of requested) {
          const name = names.find((value) => normal(value) === normal(label));
          if (!name) fail(`Class “${label}” isn’t available for this year. Choose ${names.map((value) => `Class ${value}`).join(", ")}.`);
          const sections = /^sections?\s+/i.test(sectionPart || "") ? sectionPart.replace(/^sections?\s+/i, "").split(/\s*,\s*|\s+and\s+/i).map((value) => value.replace(/^section\s+/i, "").trim()) : [];
          const valid = available.get(name);
          const selected = sections.map((value) => {
            const found = valid.find((section) => normal(section) === normal(value));
            if (!found) fail(`Section “${value}” isn’t available for Class ${name}. ${valid.length ? `Choose ${valid.join(", ")}, or all sections.` : "Choose the class without a section."}`);
            return found;
          });
          next.set(name, selected);
        }
      }
    }
    candidate.groups.classes = [...next.keys()];
    candidate.groups.sections = [...next].flatMap(([name, sections]) => sections.map((section) => `${name}|${section}`));
  }

  const fieldAliases = {
    name: ["name", "student full name", "student names"], admissionNo: ["admission no", "admission #"],
    mobile: ["phone", "phone number", "mobile", "mobile number", "student contact number"],
    fatherMobile: ["father phone", "fathers contact number", "father mobile"],
    motherMobile: ["mother phone", "mothers contact number", "mother mobile"],
    guardianMobile: ["guardian mobile", "guardian contact number"],
    birthDate: ["dob", "birth date"], admissionDate: ["date admitted"], leavingDate: ["date left"],
    status: ["status", "admission status"], studentCategory: ["category"]
  };

  function fields(text, candidate) {
    if (/^(?:use )?standard fields[.!]?$/i.test(text)) {
      candidate.groups.fields = app.standardFields();
      return;
    }
    const available = app.choices("fields");
    const add = /^(?:also|add)\b/i.test(text);
    const fieldKeys = add ? [...candidate.groups.fields] : [];
    const unresolved = [];
    for (const part of text.replace(/^(?:also\s+|add\s+|include\s+)/i, "").replace(/[.!]$/, "").split(/\s*[,;\n]\s*|\s+and\s+/i)) {
      const term = normal(part);
      if (!term) continue;
      const entry = available.find(([key, label]) => [label, ...(fieldAliases[key] || [])].some((value) => normal(value) === term));
      if (entry) fieldKeys.push(entry[0]);
      else unresolved.push(part);
    }
    if (unresolved.length) {
      const parent = unresolved.some((value) => /parent.*(?:phone|contact|mobile)/i.test(value));
      const followup = parent ? available.filter(([key]) => ["fatherMobile", "motherMobile", "guardianMobile"].includes(key)).map(([, label]) => label) : [];
      fieldFollowup = [...new Set([...(fieldFollowup || []), ...fieldKeys])];
      fieldChips = followup;
      fail(followup.length ? `Which phone field should I use? ${followup.join(", ")}.` : `I couldn’t match “${unresolved.join(", ")}” to an available field. Which field should I use? You can also use standard fields.`);
    }
    candidate.groups.fields = [...new Set([...(fieldFollowup || []), ...fieldKeys])];
  }

  let fieldFollowup = null;
  let fieldChips = [];

  function layout(text, candidate) {
    const settings = candidate.settings;
    const defaults = app.defaults().settings;
    const ids = ["sort", "order", "group", "layout", "school", "report-title", "report-date", "signatory", "show-logo", "paper", "repeat-headings", "page-numbers", "subtotals", "fit-columns"];
    if (/^(?:use )?default layout[.!]?$/i.test(text)) {
      ids.forEach((id) => { settings[id] = defaults[id]; });
      return;
    }
    for (const part of text.split(/\s*[,;\n]\s*|\s+and\s+(?=(?:use|sort|group|title|report|show|hide|signatory|include|omit))/i)) {
      const clause = part.replace(/^(?:and\s+)?(?:use\s+)?/i, "").trim();
      if (!clause) continue;
      const grouping = clause.match(/^(group|sort)\s+by\s+(.+)$/i);
      const heading = clause.match(/^(report title|title|school|signatory|report date)(?:\s+is|\s*:|\s*=)?\s+(.+)$/i);
      const toggle = clause.match(/^(show|include|hide|omit|no)\s+(?:the\s+)?(school logo|logo|page numbers|subtotals|group subtotals|column headings)$/i);
      if (grouping) {
        const id = normal(grouping[1]);
        const value = normal(grouping[2]).replace(/\s+(asc(?:ending)?|desc(?:ending)?)$/, "");
        const option = selectOptions(id).find(({ value: key, textContent }) => [textContent, ...(fieldAliases[key] || [])].some((label) => normal(label) === value));
        if (!option) fail(`What should I ${id} by? Choose ${selectOptions(id).map(({ textContent }) => textContent).join(", ")}.`);
        settings[id] = option.value;
        if (id === "sort" && /\b(?:asc|ascending|desc|descending)$/i.test(clause)) settings.order = /\bdesc/i.test(clause) ? "desc" : "asc";
      } else if (heading) {
        const id = { title: "report-title", "report title": "report-title", "report date": "report-date" }[normal(heading[1])] || normal(heading[1]);
        settings[id] = id === "report-date" ? dateValue(heading[2], settings["academic-year"]) : heading[2].trim();
      } else if (toggle) {
        const id = { "school logo": "show-logo", logo: "show-logo", "page numbers": "page-numbers", subtotals: "subtotals", "group subtotals": "subtotals", "column headings": "repeat-headings" }[normal(toggle[2])];
        settings[id] = /^(show|include)$/i.test(toggle[1]);
      } else if (/^(landscape|portrait)$/i.test(clause)) {
        settings.layout = normal(clause) === "landscape" ? "Landscape" : "Portrait";
      } else if (/^(a4|legal)(?: paper)?$/i.test(clause)) {
        settings.paper = /^a4/i.test(clause) ? "A4" : "legal";
      } else if (/^no grouping$/i.test(clause)) {
        settings.group = "";
      } else {
        fail(`Which layout setting should “${clause}” change? Try “Group by class”, “Use landscape”, or “Report title: Student Register”.`);
      }
    }
  }

  const shareChoices = () => [...get("share-options").querySelectorAll("input")].map((node) => [node.value, node.parentElement.textContent.trim()]);
  const keep = "Keep current settings";

  function chips() {
    if (schoolOptionsFailed) return [btn("Reload options", () => location.reload())];
    if (!app.ready()) return [];
    if (phase === 0) return yearChoices().slice(0, 4).map((year) => year === app.defaults().settings["academic-year"]
      ? `${app.displayYear(year)} (current year)` : app.displayYear(year));
    if (phase === 1) return ["All students", ...selectOptions("status").slice(0, 2).map(({ textContent }) => `Only ${textContent.toLowerCase()} students`), ...(revising === 0 ? [keep] : [])];
    if (phase === 2) return ["All classes", ...classChoices().slice(0, 3).map(([name, sections]) => `Class ${name}${sections.length ? `, Section ${sections[0]}` : ""}`)];
    if (phase === 3) return fieldChips.length ? fieldChips : ["Use standard fields", ...app.choices("fields").slice(0, 3).map(([, label]) => label)];
    if (phase === 4) return ["Use default layout", ...selectOptions("layout").map(({ textContent }) => `Use ${textContent.toLowerCase()}`)];
    if (phase === 6) return [btn("Edit", () => revise(0)), btn("Preview Report", openPreview, "guided-primary")];
    if (templateMode === "recipients") return shareChoices().map(([, label]) => label);
    if (templateMode === "schedule") {
      if (!template.schedule.frequency) return selectOptions("schedule-frequency").map(({ textContent }) => textContent);
      if (!template.schedule.format && template.schedule.time) return selectOptions("schedule-format").map(({ textContent }) => textContent);
      return [];
    }
    if (templateMode === "confirm") return ["Confirm", "Cancel"];
    if (templateMode === "name") return ["Preview now"];
    return ["Preview now", "Save as template"];
  }

  function ask() {
    say(questions[phase]);
    showReplies(chips());
  }

  function complete() {
    completed.add(4);
    phase = 6;
    templateMode = "";
    say(`Your report is ready to preview.\n${summaries().slice(0, 4).join("\n")}${outcome ? `\n${outcome}` : ""}`);
    if (!app.count()) say("No students match these settings. Edit the filters or classes to broaden the report.");
  }

  function revise(step) {
    if (busy || previewing) return;
    revising = step;
    phase = [0, 2, 3, 4, 5][step];
    pending.clear();
    templateMode = "";
    template = {};
    fieldFollowup = null;
    fieldChips = [];
    replaceMissing = false;
    ask();
    input.focus();
  }

  function afterStep(step) {
    completed.add(step);
    if (step < 4) {
      if (step === 2) say(`Selected fields: ${summaries()[2]}.`);
      if (step === 1 && !app.count()) say("No students match these choices. You can edit filters or classes in the step list.");
    }
    if (revising === step) revising = null;
    const next = steps.findIndex((_, index) => !completed.has(index));
    phase = next === -1 ? 6 : [0, 2, 3, 4, 5][next];
  }

  // Only explicit cross-step clues are routed automatically. Unmatched replies belong to the current question.
  function route(text) {
    const correction = /^(?:change|switch|update|edit|set)\b/i.test(text);
    const cleaned = text.replace(/^(?:change|switch|update|edit|set)\s+(?:it\s+to\s+|to\s+)?/i, "");
    if ((templateMode && !correction) || (phase >= 5 && /^(?:schedule|share|save)\b/i.test(cleaned))) return new Map([[5, cleaned]]);
    const parts = cleaned.split(/\s*[,;\n]\s*|\s+and\s+(?=(?:all students|only (?:active|withdrawn|transferred|deactivated)|(?:report )?fields\s*:|(?:group|sort) by)\b)/i);
    const result = new Map();
    let destination = phase === 6 ? -1 : phase;
    for (const part of parts) {
      if (!part) continue;
      const explicitYear = /^(?:(?:academic )?year\s+)?(?:current(?: academic)? year|this year|\d{4}\s*[-–—/]\s*\d{2,4})(?:\s*\(current year\))?$/i.test(part);
      const explicitClass = /^(?:all classes\b|(?:(?:also|add|include)\s+)?class\s+|(?:all\s+)?sections?\b)/i.test(part);
      const explicitLayout = /^(?:(?:use )?(?:default layout|landscape|portrait)\b|(?:group|sort) by\b|report (?:title|date)\b|signatory\b)/i.test(part);
      const explicitFields = /^(?:use standard fields|(?:report )?fields\s*:)/i.test(part);
      const explicitFilters = /^(?:all students\b|(?:only\s+)?(?:active|withdrawn|transferred|deactivated)(?:\s+students)?$|(?:students\s+)?(?:admitted|admission date|left|leaving date)\b|(?:gender|category|status)\b)/i.test(part);
      if (explicitYear) destination = 0;
      else if (explicitClass && (phase <= 2 || correction)) destination = 2;
      else if (explicitLayout && (phase <= 4 || correction)) destination = 4;
      else if (explicitFields) destination = 3;
      else if (explicitFilters && (phase <= 1 || correction)) destination = 1;
      else if (result.size === 0 && destination === -1) fail("Choose Edit to change a step, or say what to change, such as “Change it to Class II, Section B.”");
      const value = part.replace(/^(?:report )?fields\s*:\s*/i, "");
      result.set(destination, [result.get(destination), value].filter(Boolean).join(", "));
    }
    return result;
  }

  async function templateAnswer(text) {
    const reply = normal(text).replace(/[.!]$/, "");
    if (reply === "preview now" || reply === "preview") {
      outcome = "Preview now";
      complete();
      return;
    }
    if (templateMode === "confirm") {
      if (reply === "cancel") {
        templateMode = "";
        template = {};
        return;
      }
      if (reply !== "confirm") fail("Say Confirm to save these settings, or Cancel to change them.");
      return saveTemplate();
    }
    if (templateMode === "name") {
      template.name = text.trim();
      if (template.name.length > get("template-name").maxLength && get("template-name").maxLength > 0) fail("Please enter a shorter template name.");
      if (!template.shared && !template.schedule) return saveTemplate();
      templateMode = "confirm";
      const details = template.shared ? `Share with ${template.shared.map((key) => new Map(shareChoices()).get(key)).join(", ")}.`
        : `${template.schedule.frequency} at ${template.schedule.time} as ${labels("schedule-format", template.schedule.format)} to ${template.schedule.emails.join(", ")}. Email delivery is currently unconnected.`;
      say(`Save “${template.name}”? ${details} Confirm or cancel.`);
      return;
    }
    if (templateMode === "recipients" || /^share\b/.test(reply)) {
      if (!app.role().share) fail("Your current role cannot share templates. You can save privately or preview.");
      const recipients = text.replace(/^share(?:\s+(?:this|report|template))?(?:\s+with)?\s*/i, "").trim();
      if (!recipients) {
        templateMode = "recipients";
        say("Who should have access to the template?");
        return;
      }
      template.shared = [...new Set(recipients.split(/\s*[,;]\s*|\s+and\s+/i).map((name) => {
        const entry = shareChoices().find(([key, label]) => [key, label].some((value) => normal(value) === normal(name)));
        if (!entry) fail(`Choose a sharing recipient: ${shareChoices().map(([, label]) => label).join(", ")}.`);
        return entry[0];
      }))];
    } else if (templateMode === "schedule" || /^schedule\b/.test(reply)) {
      if (!app.role().schedule) fail("Your current role cannot schedule templates. You can save privately or preview.");
      const frequency = selectOptions("schedule-frequency").find(({ textContent }) => mentions(text, textContent))?.value;
      const time = text.match(/\b(?:[01]\d|2[0-3]):[0-5]\d\b/)?.[0];
      const format = selectOptions("schedule-format").find(({ textContent }) => mentions(text, textContent))?.value;
      const emails = text.match(/[^\s,;<>@]+@[^\s,;<>@]+\.[a-z]{2,}\b/gi);
      template.schedule = { ...template.schedule, ...(frequency && { frequency }), ...(time && { time }), ...(format && { format }), ...(emails && { emails: [...new Set(emails)] }) };
      templateMode = "schedule";
      const missing = [["frequency", "How often should it run? Daily, weekly, or monthly?"], ["time", "What time should it run? Enter a 24-hour time such as 08:00."],
        ["format", "Which format should I schedule? Excel, PDF, or CSV?"], ["emails", "Which email addresses should receive the report?"]]
        .find(([key]) => !template.schedule[key]);
      if (missing) {
        say(missing[1]);
        return;
      }
    } else if (!/^save(?: as)? (?:a )?template$/.test(reply)) {
      fail("Choose Preview now or Save as template. You can also ask to share or schedule a template.");
    }
    templateMode = "name";
    say("What should I name the template?");
  }

  async function saveTemplate() {
    app.resetTemplateOptions();
    get("template-name").value = template.name;
    for (const node of get("share-options").querySelectorAll("input")) node.checked = Boolean(template.shared?.includes(node.value));
    if (template.schedule) {
      get("schedule-on").checked = true;
      get("schedule-frequency").value = template.schedule.frequency;
      get("schedule-time").value = template.schedule.time;
      get("schedule-format").value = template.schedule.format;
      get("schedule-emails").value = template.schedule.emails.join(", ");
    }
    const saved = await app.saveTemplate();
    if (!saved) fail(get("form-message").textContent || "The template could not be saved. Please try again.");
    outcome = `Template “${saved.name}” saved.${saved.schedule.on ? " Email delivery is currently unconnected." : ""}`;
    complete();
  }

  async function answer(text) {
    if (busy || previewing || schoolOptionsFailed || !app.ready() || !data || !text.trim()) return;
    busy = true;
    say(text, "user");
    try {
      const routed = route(text.trim());
      for (const [key, value] of routed) pending.set(key, value);
      const start = phase;
      const first = Math.min(...routed.keys());
      if (first < phase) {
        phase = first;
        revising = questionSteps[first];
      }
      for (let turn = 0; turn < questions.length && pending.has(phase); turn += 1) {
        const value = pending.get(phase);
        pending.delete(phase);
        if (phase === 5) {
          await templateAnswer(value);
          break;
        }
        if (phase === 0) {
          pickYear(value);
          if (revising === 0 && completed.has(0) && !pending.has(1)) {
            afterStep(0);
          } else phase = 1;
          continue;
        }
        const step = questionSteps[phase];
        const candidate = structuredClone(data);
        if (phase === 1 && value !== keep) filters(value, candidate);
        if (phase === 2) classes(value, candidate);
        if (phase === 3) fields(value, candidate);
        if (phase === 4) layout(value, candidate);
        validateAndLoad(candidate, step);
        if (phase === 2) replaceMissing = false;
        if (phase === 3) { fieldFollowup = null; fieldChips = []; }
        afterStep(step);
      }
      if (phase === 6) {
        if (start !== 5 && !routed.has(5)) say("Your report setup is updated. You can preview it again.");
      } else if (phase !== 5 || !templateMode) ask();
    } catch (error) {
      say(error.message);
    } finally {
      busy = false;
      showReplies(chips());
      input.focus();
    }
  }

  function openPreview() {
    if (previewing || phase !== 6) return;
    app.load(data);
    const invalid = [1, 2, 3].find((step) => app.stepIssue(step));
    if (invalid) {
      say(app.stepIssue(invalid));
      revise(invalid - 1);
      return;
    }
    app.goToStep(5);
    previewing = true;
    send.disabled = true;
    showReplies([]);
    form.requestSubmit();
  }

  composer.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text || busy || previewing || schoolOptionsFailed) return;
    if (!app.ready()) {
      say("School options are loading. Your answer is ready to send when they’re available.");
      showReplies();
      return;
    }
    input.value = "";
    if (phase === 6 && /^preview(?: now| report)?[.!]?$/i.test(text)) {
      openPreview();
    } else {
      answer(text);
    }
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      composer.requestSubmit();
    }
  });
  function open() {
    workspace.hidden = false;
    if (!log.childElementCount) say(questions[0]);
    if (schoolOptionsFailed && !log.textContent.includes("School options could not be loaded")) say("School options could not be loaded. Reload to try again.");
    if (app.ready() && !schoolOptionsFailed) {
      if (!data) {
        data = app.defaults();
        data.settings["academic-year"] = "";
      }
      app.load(data);
    }
    showReplies(chips());
    input.focus();
  }
  document.addEventListener("register:view", ({ detail }) => {
    view = detail;
    workspace.hidden = view !== "guided";
    if (view === "guided") open();
  });
  document.addEventListener("register:ready", () => { if (view === "guided") open(); });
  document.addEventListener("register:options-failed", () => {
    schoolOptionsFailed = true;
    if (view === "guided") {
      say("School options could not be loaded. Reload to try again.");
      showReplies(chips());
    }
  });
  document.addEventListener("register:preview-settled", ({ detail: success }) => {
    if (!previewing) return;
    previewing = false;
    send.disabled = false;
    if (success) workspace.hidden = true;
    else {
      say("The preview could not be created. Try Preview Report again.");
      showReplies(chips());
    }
  });
  document.addEventListener("register:preview-return", () => {
    if (view !== "guided") return;
    form.hidden = true;
    open();
  });

  if (location.hash === "#guided-report") {
    view = "guided";
    open();
  }
  window.lucide?.createIcons();
})();
