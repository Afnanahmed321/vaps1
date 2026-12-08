(() => {
  const get = (id) => document.getElementById(id);
  const options = window.AdmissionOptions;
  const form = get("register-form");
  const preview = get("register-preview");
  const mainArea = form.closest(".main-area");
  const resetScrollPosition = () => {
    if (mainArea) mainArea.scrollTop = 0;
    window.scrollTo(0, 0);
  };
  resetScrollPosition();
  window.addEventListener("pageshow", resetScrollPosition);
  const status = (record) => {
    const value = String(record.status || "active").trim().toLowerCase();
    return {
      active: "Active", present: "Active", left: "Left (unspecified)",
      withdrawn: "Withdrawn", transferred: "Transferred",
      deactive: "Deactivated", inactive: "Deactivated", deactivated: "Deactivated"
    }[value] || record.status;
  };
  const studentName = (record) => [record.firstName, record.middleName, record.lastName].filter(Boolean).join(" ");
  const classOrder = "Pre Nursery|Lower Nursery|Upper Nursery|I|II|III|IV|V|VI|VII|VIII|IX|X|XI|XII".split("|");
  const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
  const compareClass = (a, b) => (classOrder.indexOf(a) + 1 || Infinity) -
    (classOrder.indexOf(b) + 1 || Infinity) || collator.compare(a, b);
  const defaults = Object.fromEntries([
    ["name", "Student name"], ["admissionNo", "Admission number"], ["registrationNo", "Registration number"],
    ["firstName", "First name"], ["middleName", "Middle name"], ["lastName", "Last name"],
    ["className", "Class"], ["section", "Section"], ["gender", "Gender"], ["status", "Student status"],
    ["admissionDate", "Admission date"], ["leavingDate", "Leaving date"], ["studentCategory", "Student category"],
    ["rollNo", "Roll number"], ["house", "House"], ["transport", "Transport"], ["previousSchool", "Previous school"],
    ["birthDate", "Date of birth"], ["photo", "Student photograph"], ["bloodGroup", "Blood group"],
    ["father", "Father’s name"], ["fatherMobile", "Father’s phone"], ["mother", "Mother’s name"],
    ["motherMobile", "Mother’s phone"], ["motherEmail", "Mother’s email"], ["guardian", "Guardian name"],
    ["guardianMobile", "Guardian phone"], ["mobile", "Contact number"], ["email", "Email"],
    ["emergencyContact", "Emergency contact"], ["residential", "Residential address"],
    ["permanent", "Permanent address"], ["city", "City"], ["state", "State"], ["country", "Country"],
    ["postalCode", "Postal code"],
    ["preferredContact", "Preferred contact"], ["relationship", "Relationship to student"],
    ["previousClass", "Previous class / section"], ["reportAge", "Age as of report date"]
  ]);
  const settings = ["academic-year", "status", "student-query", "gender", "category", "admit-from", "admit-to",
    "leave-from", "leave-to", "logic", "transport-route", "missing-details", "sort", "order", "group", "layout", "school", "report-title",
    "report-date", "signatory", "show-logo", "paper", "repeat-headings", "page-numbers", "subtotals", "fit-columns"];
  const toggleSettings = ["show-logo", "repeat-headings", "page-numbers", "subtotals", "fit-columns"];
  const groups = { classes: new Set(), sections: new Set(), fields: new Set() };
  const config = new Map();
  const custom = new Map();
  const control = (id) => id === "category"
    ? form.querySelector('input[name="category"]:checked')?.value ?? ""
    : get(id).value;
  const setControlValue = (id, value) => {
    if (id !== "category") {
      get(id).value = value;
      return;
    }
    const radios = [...form.querySelectorAll('input[name="category"]')];
    const selected = radios.some((radio) => radio.value === value) ? value : "";
    radios.forEach((radio) => { radio.checked = radio.value === selected; });
  };
  const message = (value, type = "info") => {
    get("form-message").textContent = value;
    if (value) toast(value, type);
  };
  const wizardPanels = [...form.querySelectorAll("[data-wizard-step]")];
  const wizardStepper = get("register-stepper");
  const wizardItems = [...(wizardStepper?.querySelectorAll("li") ?? [])];
  const wizardNames = ["Search and filters", "Classes and sections", "Report fields", "Layout", "Templates"];
  let activeWizardStep = 1;
  const leavingDate = (record) => record.leavingDate || record.withdrawalDate || record.transferDate;
  const ageOn = (record) => {
    const born = new Date(record.birthDate || "");
    const on = new Date(get("report-date").value || Date.now());
    if (Number.isNaN(born.getTime())) return "";
    const before = on.getMonth() < born.getMonth() || (on.getMonth() === born.getMonth() && on.getDate() < born.getDate());
    return on.getFullYear() - born.getFullYear() - (before ? 1 : 0);
  };
  const valueFor = (record, key) => ({
    name: studentName, status, leavingDate, reportAge: ageOn
  }[key]?.(record) ?? record[key] ?? "");
  const yearKey = (year) => String(year ?? "").replace(/[\s–—]/g, (char) => char.trim() ? "-" : "");
  const displayYear = (year) => year.replace("-", " – ");
  const registerSections = ["A", "B", "C"];
  const demoClassNames = "I|II|III|IV|V|VI|VII|VIII|IX|X".split("|");
  const demoGirls = ["Aanya", "Diya", "Saanvi", "Myra", "Ira", "Kiara", "Anika", "Riya", "Navya", "Tara", "Meera", "Zara", "Aditi", "Prisha", "Sara", "Nila", "Ishita", "Fatima"];
  const demoBoys = ["Aarav", "Vihaan", "Kabir", "Arjun", "Reyansh", "Ishaan", "Rohan", "Vivaan", "Aditya", "Dhruv", "Krish", "Ayaan", "Yash", "Karthik", "Rahul", "Imran", "Neil", "Om"];
  const demoSurnames = ["Sharma", "Iyer", "Reddy", "Khan", "Nair", "Patel", "Menon", "Gowda", "Rao", "Shetty", "Das", "Kulkarni", "Joseph", "Hegde", "Verma", "Pillai"];
  const demoFathers = ["Rajesh", "Suresh", "Anil", "Mohammed", "Vikram", "Prakash", "Sanjay", "Manoj", "Ravi", "Deepak", "Arvind", "Kiran"];
  const demoMothers = ["Priya", "Lakshmi", "Anjali", "Ayesha", "Kavya", "Sunita", "Deepa", "Rekha", "Shalini", "Pooja", "Divya", "Meena"];
  const demoAreas = [["12 Lavelle Road", "Bengaluru"], ["44 Indiranagar 2nd Stage", "Bengaluru"], ["7 Jayanagar 4th Block", "Bengaluru"], ["19 Whitefield Main Road", "Bengaluru"], ["3 Koramangala 5th Block", "Bengaluru"], ["88 Malleshwaram 8th Cross", "Bengaluru"], ["21 HSR Layout Sector 2", "Bengaluru"], ["5 Basavanagudi Bull Temple Road", "Bengaluru"]];
  const classStage = (name) => {
    const index = classOrder.indexOf(name);
    if (index < 0) return "other";
    return index < 3 ? "pre" : index < 8 ? "primary" : index < 11 ? "middle" : index < 13 ? "high" : "senior";
  };
  const stageLabels = { pre: "Pre-primary", primary: "Primary", middle: "Middle", high: "High", senior: "Senior", other: "Class" };
  const fieldGroups = [
    ["Student identity", ["name", "admissionNo", "registrationNo", "firstName", "middleName", "lastName", "photo"]],
    ["Academic", ["className", "section", "previousClass", "rollNo", "status", "admissionDate", "leavingDate", "studentCategory", "house", "transport", "previousSchool"]],
    ["Personal", ["gender", "birthDate", "reportAge", "bloodGroup"]],
    ["Parents and guardian", ["father", "fatherMobile", "mother", "motherMobile", "motherEmail", "guardian", "guardianMobile", "relationship", "preferredContact"]],
    ["Contact and address", ["mobile", "email", "emergencyContact", "residential", "permanent", "city", "state", "country", "postalCode"]]
  ];
  const fieldGroupIcons = {
    "Student identity": "id-card",
    "Academic": "graduation-cap",
    "Personal": "user-round",
    "Parents and guardian": "users-round",
    "Contact and address": "map-pin-house",
    "Custom fields": "sliders-horizontal"
  };
  const normalizeSection = (section) => String(section ?? "").trim().toUpperCase();
  const sectionKey = (record) => JSON.stringify([record.className, normalizeSection(record.section)]);
  const fieldLabel = (key) => defaults[key] || custom.get(key)?.label;
  const photoUrls = [];
  let rows = [];
  let records = [];
  let ready = false;
  let demoData = false;
  let choices = {};
  let report;

  /* ---------- Roles and permissions (Screen 10) ---------- */
  const roleKey = "vaps-dashboard-role";
  const roleNames = { admin: "Admin", principal: "Principal", teacher: "Teacher", accountant: "Accountant" };
  const contactFields = ["fatherMobile", "motherMobile", "motherEmail", "guardianMobile", "mobile", "email", "emergencyContact", "residential", "permanent", "postalCode", "preferredContact"];
  const personalFields = ["birthDate", "reportAge", "bloodGroup", "photo", "studentCategory"];
  const allExports = ["xlsx", "csv", "pdf", "print"];
  const policies = {
    admin: { blocked: [], exports: allExports, share: true, schedule: true, deleteTemplates: true, activeOnly: false },
    principal: { blocked: [], exports: allExports, share: true, schedule: true, deleteTemplates: true, activeOnly: false },
    teacher: { blocked: contactFields, exports: ["pdf", "print"], share: false, schedule: false, deleteTemplates: false, activeOnly: true },
    accountant: { blocked: personalFields, exports: allExports, share: false, schedule: false, deleteTemplates: false, activeOnly: false }
  };
  // The "Viewing as" switcher is hidden, so always start as Admin (ignore any role saved earlier).
  let role = "admin";
  const policy = () => policies[role];
  const isBlocked = (key) => policy().blocked.includes(key);

  /* ---------- Feedback: toasts, confirmation, loading (Screens 8 and 10) ---------- */
  function toast(text, type = "info") {
    const box = get("register-toasts");
    if (!box) return;
    const item = element("div");
    item.className = `register-toast is-${type}`;
    item.setAttribute("role", type === "error" ? "alert" : "status");
    const icon = element("i");
    icon.dataset.lucide = { success: "circle-check", error: "circle-alert", info: "info" }[type] || "info";
    item.append(icon, element("span", text));
    box.append(item);
    window.lucide?.createIcons();
    while (box.children.length > 3) box.firstElementChild.remove();
    setTimeout(() => {
      item.classList.add("is-leaving");
      setTimeout(() => item.remove(), 320);
    }, type === "error" ? 5200 : 3600);
  }

  function confirmAction(text, okLabel = "Confirm", { clearClassSelection = false, classRequired = false } = {}) {
    const dialog = get("register-confirm");
    if (!dialog?.showModal) return Promise.resolve(window.confirm(text));
    const cancel = dialog.querySelector('[value="cancel"]');
    const confirm = get("confirm-ok");
    get("confirm-title").textContent = classRequired ? "Select a class" : "Are you sure?";
    get("confirm-text").textContent = text;
    confirm.textContent = okLabel;
    cancel.hidden = classRequired;
    cancel.toggleAttribute("autofocus", !classRequired);
    confirm.toggleAttribute("autofocus", classRequired);
    dialog.classList.toggle("register-dialog-clear-selection", clearClassSelection || classRequired);
    dialog.classList.toggle("register-dialog-class-required", classRequired);
    dialog.returnValue = "";
    dialog.showModal();
    return new Promise((resolve) => dialog.addEventListener("close", () => resolve(dialog.returnValue === "ok"), { once: true }));
  }

  function loading(on, text = "Preparing report…") {
    get("register-loading").hidden = !on;
    get("register-loading-text").textContent = text;
  }

  function createDemoRecords(year) {
    const startYear = Number(year.slice(0, 4)) || 2026;
    let seed = 20260417;
    const random = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    const pick = (list) => list[Math.floor(random() * list.length)];
    const pad = (value, size = 2) => String(value).padStart(size, "0");
    const phone = (serial, offset) => `98${pad((serial * 7919 + offset * 104729) % 100000000, 8)}`;
    const result = [];
    let serial = 0;
    demoClassNames.forEach((className, classIndex) => registerSections.forEach((section, sectionIndex) => {
      const size = 4 + ((classIndex * 3 + sectionIndex * 5) % 4);
      const students = Array.from({ length: size }, () => {
        const female = random() < .5;
        return { female, firstName: pick(female ? demoGirls : demoBoys), lastName: pick(demoSurnames) };
      }).sort((a, b) => collator.compare(a.firstName, b.firstName));
      students.forEach((student, index) => {
        serial += 1;
        const roll = random();
        const status = roll < .8 ? "active" : roll < .88 ? "withdrawn" : roll < .95 ? "transferred" : "deactivated";
        const joinedYear = startYear - Math.floor(random() * Math.min(classIndex + 1, 6));
        const birthYear = startYear - 6 - classIndex;
        const father = `${pick(demoFathers)} ${student.lastName}`;
        const mother = `${pick(demoMothers)} ${student.lastName}`;
        const [street, city] = pick(demoAreas);
        const sameAddress = random() < .75;
        result.push({
          serial,
          year,
          className,
          section,
          firstName: student.firstName,
          middleName: random() < .15 ? pick(demoFathers) : "",
          lastName: student.lastName,
          admissionNo: `TBHS/${joinedYear}/${pad(serial, 4)}`,
          registrationNo: `REG-${startYear}-${pad(serial, 4)}`,
          gender: student.female ? "Female" : "Male",
          status,
          admissionDate: `${joinedYear}-${pad(4 + Math.floor(random() * 3))}-${pad(1 + Math.floor(random() * 27))}`,
          leavingDate: status === "active" ? "" : `${startYear}-${pad(8 + Math.floor(random() * 5))}-${pad(1 + Math.floor(random() * 27))}`,
          studentCategory: pick(["General", "General", "General", "OBC", "OBC", "SC", "ST", "EWS"]),
          rollNo: String(index + 1),
          age: startYear - birthYear,
          house: pick(["Ruby", "Sapphire", "Emerald", "Topaz"]),
          transport: pick(["School bus · Route 1", "School bus · Route 4", "School bus · Route 7", "Parent drop", "Parent drop", "Van"]),
          previousSchool: joinedYear === startYear && classIndex > 0 ? pick(["Greenwood Public School", "St. Mary’s Convent", "Little Flower School", "Kendriya Vidyalaya"]) : "",
          birthDate: `${birthYear}-${pad(1 + Math.floor(random() * 12))}-${pad(1 + Math.floor(random() * 27))}`,
          bloodGroup: pick(["O+", "O+", "A+", "B+", "B+", "AB+", "O-", "A-"]),
          father,
          fatherMobile: phone(serial, 1),
          mother,
          motherMobile: phone(serial, 2),
          motherEmail: `${mother.split(" ")[0].toLowerCase()}.${student.lastName.toLowerCase()}${serial}@example.test`,
          guardian: father,
          guardianMobile: phone(serial, 1),
          mobile: phone(serial, 1),
          email: `${student.firstName.toLowerCase()}.${student.lastName.toLowerCase()}${serial}@example.test`,
          emergencyContact: phone(serial, 3),
          residential: street,
          permanent: sameAddress ? street : `${1 + Math.floor(random() * 90)} Gandhi Nagar`,
          city: sameAddress ? city : pick(["Mysuru", "Mangaluru", "Hubballi", "Chennai", "Hyderabad"]),
          state: "Karnataka",
          country: "India",
          postalCode: `5600${pad(1 + Math.floor(random() * 98))}`,
          relationship: "Father",
          preferredContact: serial % 3 ? "Father’s phone" : "Mother’s phone",
          previousClass: joinedYear < startYear && classIndex > 0 ? `${demoClassNames[classIndex - 1]} – ${section}` : ""
        });
      });
    }));
    result.forEach((record) => {
      if (record.serial % 29 === 0) record.guardianMobile = "";
      if (record.serial % 41 === 0) record.rollNo = "";
    });
    if (result.length > 60) result[57].admissionNo = result[56].admissionNo;
    return result;
  }

  const rendered = { classes: new Set(), sections: new Set(), fields: new Set() };
  let justToggled = "";

  function replay(node, className) {
    if (!node) return;
    node.classList.remove(className);
    void node.offsetWidth;
    node.classList.add(className);
  }

  function renderWizardStep(direction = 0) {
    wizardPanels.forEach((panel) => {
      const visible = panel.dataset.wizardStep.split(" ").map(Number).includes(activeWizardStep);
      const wasHidden = panel.hidden;
      panel.hidden = !visible;
      if (visible && (wasHidden || direction)) {
        panel.dataset.enter = direction < 0 ? "back" : "forward";
        replay(panel, "is-step-entering");
      }
    });
    form.dataset.step = String(activeWizardStep);
    if (direction) window.dispatchEvent(new CustomEvent("register:step", { detail: { step: activeWizardStep, direction } }));
    wizardStepper?.style.setProperty("--progress", (activeWizardStep - 1) / (wizardNames.length - 1));
    form.querySelector(".register-step-controls").style.setProperty("--step-progress", activeWizardStep / wizardNames.length);
    wizardItems.forEach((item, index) => {
      if (index + 1 === activeWizardStep) item.setAttribute("aria-current", "step");
      else item.removeAttribute("aria-current");
      item.dataset.complete = String(index + 1 < activeWizardStep);
      item.tabIndex = index + 1 === activeWizardStep ? -1 : 0;
      item.setAttribute("role", "button");
    });
    get("register-back").disabled = activeWizardStep === 1;
    get("register-next").hidden = activeWizardStep === wizardNames.length;
    form.querySelector(".register-final-actions").hidden = activeWizardStep !== wizardNames.length;
    const currentStepName = wizardNames[activeWizardStep - 1];
    get("register-step-copy").textContent = `Step ${activeWizardStep} of ${wizardNames.length}: ${currentStepName}`;
    get("register-step-error").hidden = true;

  }

  function element(tag, content) {
    const node = document.createElement(tag);
    if (content !== undefined) node.textContent = content;
    return node;
  }

  function populate(id, values, label = (value) => value) {
    if (id === "category") {
      const group = get("category-options");
      const old = control(id);
      const options = [["", "All categories"], ...[...values].map((value) => [value, label(value)])];
      const current = [...group.querySelectorAll('input[name="category"]')];
      const unchanged = current.length === options.length && current.every((radio, index) =>
        radio.value === options[index][0] && radio.nextElementSibling?.textContent === options[index][1]);
      if (unchanged) return;
      const selected = options.some(([value]) => value === old) ? old : "";
      group.replaceChildren(...options.map(([value, text]) => {
        const option = element("label");
        option.className = "category-radio-option";
        const radio = element("input");
        radio.type = "radio";
        radio.name = id;
        radio.value = value;
        radio.checked = value === selected;
        option.append(radio, element("span", text));
        return option;
      }));
      return;
    }
    const select = get(id);
    const old = select.value;
    select.replaceChildren(select.options[0]);
    for (const value of values) select.add(new Option(label(value), value));
    if ([...select.options].some((option) => option.value === old)) select.value = old;
  }

  function within(value, from, through) {
    return Boolean(value && (!from || value >= from) && (!through || value <= through));
  }

  function filterTests() {
    const query = control("student-query").trim().toLocaleLowerCase();
    const tests = [];
    if (query) tests.push({
      label: `Search “${control("student-query").trim()}”`,
      match: (record) => [studentName(record), record.admissionNo, record.registrationNo]
        .some((value) => String(value ?? "").toLocaleLowerCase().includes(query))
    });
    for (const [id, key, label] of [["status", "status", "Status"], ["gender", "gender", "Gender"], ["category", "studentCategory", "Category"]]) {
      const expected = control(id);
      if (expected) tests.push({ label: `${label} ${expected}`, match: (record) => valueFor(record, key) === expected });
    }
    for (const [id, key, label] of [["admit", "admissionDate", "Admission date"], ["leave", "leavingDate", "Leaving date"]]) {
      const from = control(id + "-from");
      const through = control(id + "-to");
      if (from || through) tests.push({
        label: `${label} ${from || "any start"} to ${through || "any end"}`,
        match: (record) => within(valueFor(record, key), from, through)
      });
    }
    const route = control("transport-route");
    if (route) tests.push({ label: `Transport ${route}`, match: (record) => record.transport === route });
    const gap = control("missing-details");
    if (gap) tests.push({ label: `Missing ${missingChecks[gap][0]}`, match: missingChecks[gap][1] });
    return tests;
  }

  const missingChecks = {
    guardian: ["guardian contact", (record) => !record.guardian || !record.guardianMobile],
    roll: ["roll number", (record) => !record.rollNo],
    birth: ["date of birth", (record) => !record.birthDate],
    photo: ["photograph", (record) => !record.photo]
  };

  function choiceItem(group, key, label, count, index, isNew) {
    const item = element("label");
    item.className = `choice-item choice-${group}`;
    item.style.setProperty("--i", Math.min(index, 24));
    if (isNew) item.classList.add("is-new");
    if (justToggled === group + key) item.classList.add("is-toggled");
    const input = element("input");
    input.type = "checkbox";
    input.dataset.choice = group;
    input.value = key;
    input.checked = groups[group].has(key);
    if (group === "fields" && isBlocked(key)) {
      input.disabled = true;
      input.checked = false;
      item.classList.add("is-locked");
      item.title = `Not available for the ${roleNames[role]} role`;
    } else if (group === "fields") {
      item.title = label;
    }
    const tick = element("span");
    tick.className = "choice-tick";
    tick.setAttribute("aria-hidden", "true");
    if (group === "classes") {
      const stage = classStage(key);
      item.dataset.stage = stage;
      const badge = element("span", key.length > 4 ? key.split(" ").map((word) => word[0]).join("") : key);
      badge.className = "choice-badge";
      const copy = element("span");
      copy.className = "choice-copy";
      copy.append(element("strong", `Class ${key}`), element("small", `${count} ${count === 1 ? "student" : "students"}`));
      item.title = `Class ${key} · ${count} ${count === 1 ? "student" : "students"}`;
      item.append(input, badge, copy, tick);
    } else if (group === "sections") {
      item.classList.add("register-section-chip");
      item.title = `Class ${label} · ${count} ${count === 1 ? "student" : "students"}`;
      item.append(input, element("b", key.split("|")[1]), element("small", String(count)));
    } else {
      const copy = element("span", label);
      if (!item.title) item.title = label;
      copy.className = "choice-copy";
      item.append(input, copy, tick);
    }
    return item;
  }

  const reportViewButtons = [...form.querySelectorAll("[data-report-view]")];
  function showReportView(id) {
    for (const button of reportViewButtons) {
      const active = button.dataset.reportView === id;
      button.setAttribute("aria-pressed", String(active));
      get(button.dataset.reportView).hidden = !active;
    }
  }

  for (const button of reportViewButtons) {
    button.addEventListener("click", () => showReportView(button.dataset.reportView));
  }

  const reportPages = {
    columns: { page: 0, size: 1, items: () => [...get("columns-list").children] },
    custom: { page: 0, size: 1, items: () => [...get("custom-list").children] }
  };

  function updateReportPages(name) {
    const state = reportPages[name];
    const items = state.items();
    const count = Math.max(1, Math.ceil(items.length / state.size));
    state.page = Math.min(Math.max(0, state.page), count - 1);
    items.forEach((item, index) => {
      item.hidden = Math.floor(index / state.size) !== state.page;
    });
    const nav = get(name + "-pages");
    nav.hidden = count < 2;
    nav.querySelector("[role=status]").textContent = `${state.page + 1} of ${count}`;
    nav.querySelector('[data-page-offset="-1"]').disabled = state.page === 0;
    nav.querySelector('[data-page-offset="1"]').disabled = state.page === count - 1;
  }

  for (const name of Object.keys(reportPages)) {
    get(name + "-pages").addEventListener("click", ({ target }) => {
      const button = target.closest("[data-page-offset]");
      if (!button) return;
      reportPages[name].page += Number(button.dataset.pageOffset);
      updateReportPages(name);
      if (button.disabled) button.parentElement.querySelector("button:not(:disabled)")?.focus();
    });
  }

  form.addEventListener("invalid", ({ target }) => {
    const row = target.closest(".register-column");
    if (!row || target !== get("columns-list").querySelector(":invalid")) return;
    showReportView("report-column-settings");
    reportPages.columns.page = reportPages.columns.items().indexOf(row);
    updateReportPages("columns");
  }, true);

  function renderChoices(group) {
    const list = get(group + "-list");
    const fragment = document.createDocumentFragment();
    const checked = groups[group];
    const query = control("field-query").trim().toLocaleLowerCase();
    const previous = rendered[group];
    const animateNew = previous.size > 0 || !list.closest("fieldset")?.hidden;
    const next = new Set();
    let visibleCount = 0;
    if (group === "fields") {
      list.classList.toggle("is-filtered", Boolean(query));
      const labels = new Map(choices.fields);
      const known = new Set(fieldGroups.flatMap(([, keys]) => keys));
      const customFields = choices.fields.map(([key]) => key).filter((key) => !known.has(key));
      const sets = [...fieldGroups, ["Custom fields", customFields]];
      for (const [title, keys] of sets) {
        const items = keys.filter((key) => labels.has(key) && labels.get(key).toLocaleLowerCase().includes(query));
        if (!items.length) continue;
        const section = element("section");
        section.className = "field-group";
        section.style.setProperty("--items", Math.ceil(items.length / 3));
        const heading = element("h4");
        const headingIcon = element("i");
        headingIcon.dataset.lucide = fieldGroupIcons[title] || "list-checks";
        headingIcon.setAttribute("aria-hidden", "true");
        heading.append(headingIcon, element("span", title));
        const grid = element("div");
        grid.className = "field-group-grid";
        items.forEach((key) => {
          next.add(key);
          grid.append(choiceItem(group, key, labels.get(key), undefined, visibleCount++, animateNew && !previous.has(key)));
        });
        section.append(heading, grid);
        fragment.append(section);
      }
    } else if (group === "sections") {
      for (const name of [...groups.classes].sort(compareClass)) {
        const row = element("div");
        row.className = "register-class-sections-row";
        row.setAttribute("role", "group");
        row.setAttribute("aria-label", `Sections of Class ${name}`);
        row.append(element("strong", `Class ${name}`));
        for (const [key, label, count] of choices.sections.filter(([key]) => key.split("|")[0] === name)) {
          next.add(key);
          row.append(choiceItem(group, key, label, count, visibleCount++, animateNew && !previous.has(key)));
        }
        fragment.append(row);
      }
      list.classList.toggle("is-dense", groups.classes.size > 5);
    } else {
      for (const [key, label, count] of choices[group]) {
        next.add(key);
        fragment.append(choiceItem(group, key, label, count, visibleCount++, animateNew && !previous.has(key)));
      }
    }
    rendered[group] = next;
    if (!visibleCount) {
      const message = group === "sections"
        ? groups.classes.size ? "No sections are configured or recorded for the selected classes." : "Pick a class on the left and its sections will appear here."
        : group === "fields" && query ? "No fields match your search." : "No choices available.";
      const empty = element("p", message);
      empty.className = "register-choice-empty";
      fragment.append(empty);
    }
    if (group === "sections") {
      form.querySelector('[data-all="sections"]').disabled = !groups.classes.size;
      form.querySelector('[data-clear="sections"]').disabled = !checked.size;
    }
    const scroll = list.scrollTop;
    const focused = document.activeElement;
    list.replaceChildren(fragment);
    list.scrollTop = scroll;
    if (group === "fields") window.lucide?.createIcons();
    if (focused?.dataset.choice === group) {
      [...list.querySelectorAll("input")].find((input) => input.value === focused.value)?.focus({ preventScroll: true });
    }
    const count = get(group === "classes" ? "class-count" : group === "sections" ? "section-count" : "field-count");
    const text = group === "sections" && !checked.size ? "All" : `${checked.size} selected`;
    if (count.textContent !== text) {
      count.textContent = text;
      replay(count, "is-bumped");
    }
  }

  function refresh() {
    const year = control("academic-year");
    const yearRecords = year ? records.filter((record) => yearKey(record.year) === year && (!policy().activeOnly || status(record) === "Active")) : [];
    const classNames = [...new Set([...options.classes(), ...yearRecords.map((record) => record.className)].filter(Boolean))].sort(compareClass);
    for (const name of groups.classes) {
      if (!classNames.includes(name)) groups.classes.delete(name);
    }
    const statuses = ["Active", "Withdrawn", "Transferred", "Deactivated", "Left (unspecified)"];
    populate("status", new Set([...statuses, ...yearRecords.map(status)].filter(Boolean)));
    for (const [id, key] of [["gender", "gender"], ["category", "studentCategory"]]) {
      populate(id, [...new Set(yearRecords.map((record) => record[key]).filter(Boolean))].sort(collator.compare));
    }
    populate("transport-route", [...new Set(yearRecords.map((record) => record.transport).filter(Boolean))].sort(collator.compare));
    const tests = filterTests();
    const classCounts = new Map();
    const sectionCounts = new Map();
    const matching = [];
    const matchAny = control("logic") === "or";
    for (const record of yearRecords) {
      const matches = !tests.length || (matchAny
        ? tests.some(({ match }) => match(record))
        : tests.every(({ match }) => match(record)));
      if (!matches) continue;
      classCounts.set(record.className, (classCounts.get(record.className) || 0) + 1);
      if (groups.classes.has(record.className)) {
        matching.push(record);
        const key = `${record.className}|${normalizeSection(record.section)}`;
        sectionCounts.set(key, (sectionCounts.get(key) || 0) + 1);
      }
    }
    const sectionsFor = (name) => [...new Set([
      ...registerSections,
      ...yearRecords.filter((record) => record.className === name).map((record) => normalizeSection(record.section)).filter(Boolean)
    ])];
    for (const key of groups.sections) {
      const [name, letter] = key.split("|");
      if (!groups.classes.has(name) || !sectionsFor(name).includes(letter)) groups.sections.delete(key);
    }
    const limited = new Set([...groups.sections].map((key) => key.split("|")[0]));
    rows = matching.filter((record) => !limited.has(record.className) ||
      groups.sections.has(`${record.className}|${normalizeSection(record.section)}`));
    if (get("register-sidebar-year")) get("register-sidebar-year").textContent = year ? displayYear(year) : ready ? "Select a year" : "Loading…";
    choices = {
      classes: classNames.map((name) => [name, name, classCounts.get(name) || 0]),
      sections: [...groups.classes].sort(compareClass).flatMap((name) => sectionsFor(name).map((letter) =>
        [`${name}|${letter}`, `${name}–${letter}`, sectionCounts.get(`${name}|${letter}`) || 0])),
      fields: [...Object.keys(defaults), ...custom.keys()].map((key) => [key, fieldLabel(key)])
    };
    for (const key of Object.keys(choices)) renderChoices(key);
    if (get("class-total")) get("class-total").textContent = classNames.length;
    if (get("field-total")) get("field-total").textContent = choices.fields.length;
    const matchText = ready ? `${rows.length.toLocaleString()} matching ${rows.length === 1 ? "student" : "students"}` : "Loading student records…";
    renderSelectionSummary();
    if (get("match-count").textContent !== matchText) {
      get("match-count").textContent = matchText;
      replay(get("match-count"), "is-bumped");
    }
    renderFilterChips();
    renderCustomList();
    document.dispatchEvent(new CustomEvent("register:refresh"));
  }

  /* Plain-language summary under Classes & sections */
  function sectionLabels() {
    return choices.sections.filter(([key]) => groups.sections.has(key)).map(([, label]) => label);
  }

  function renderSelectionSummary() {
    const box = get("cs-summary");
    if (!box) return;
    const classes = [...groups.classes];
    const picked = sectionLabels();
    box.dataset.state = classes.length ? "ready" : "empty";
    if (!classes.length) {
      box.querySelector("span").textContent = "Select at least one class to continue.";
      return;
    }
    const classText = classes.length <= 3 ? classes.map((name) => `Class ${name}`).join(", ") : `${classes.length} classes`;
    const sectionText = !picked.length ? "all sections" : picked.length <= 6 ? picked.join(", ") : `${picked.length} chosen sections`;
    const total = ready ? `${rows.length.toLocaleString()} ${rows.length === 1 ? "student" : "students"}` : "Students";
    box.querySelector("span").textContent = `${total} from ${classText} · ${sectionText}`;
  }

  /* ---------- Search and filter chips (Screen 4) ---------- */
  const filterControls = [["student-query", "Search"], ["status", "Status"], ["gender", "Gender"], ["category", "Category"],
    ["admit-from", "Admitted from"], ["admit-to", "Admitted to"], ["leave-from", "Left from"], ["leave-to", "Left to"],
    ["transport-route", "Transport"], ["missing-details", "Missing"]];

  function renderFilterChips() {
    const active = filterControls.filter(([id]) => control(id).trim());
    const visible = active.filter(([id]) => id !== "category");
    const joiner = control("logic") === "or" ? "OR" : "AND";
    const items = [];
    visible.forEach(([id, label], index) => {
      if (index) {
        const join = element("li", joiner);
        join.className = "filter-chip-join";
        items.push(join);
      }
      const chip = element("li");
      const button = element("button");
      button.type = "button";
      button.dataset.clearFilter = id;
      button.setAttribute("aria-label", `Remove filter ${label}: ${control(id)}`);
      button.append(element("span", `${label}: `), element("strong", id === "student-query" ? `“${control(id).trim()}”` : id === "missing-details" ? missingChecks[control(id)][0] : control(id)), element("b", "×"));
      chip.append(button);
      items.push(chip);
    });
    get("filter-chips").replaceChildren(...items);
    get("filter-chips").hidden = !items.length;
    get("clear-search").hidden = !control("student-query");
    get("clear-filters").disabled = !active.length;
  }

  get("filter-chips").addEventListener("click", ({ target }) => {
    const id = target.closest("[data-clear-filter]")?.dataset.clearFilter;
    if (!id) return;
    setControlValue(id, "");
    refresh();
  });

  get("clear-filters").onclick = () => {
    for (const [id] of filterControls) setControlValue(id, "");
    get("logic").value = "and";
    refresh();
    message("All filters cleared. Academic year and class selection are kept.", "info");
  };

  /* ---------- Custom and calculated fields (Screens 5 and 6) ---------- */
  function renderCustomList() {
    const list = get("custom-list");
    list.replaceChildren(...[...custom].map(([key, field]) => {
      const item = element("li");
      const kind = element("span", field.value.startsWith("=") ? "Formula" : "Fixed value");
      kind.className = "custom-field-kind";
      const value = element("code", field.value);
      const remove = element("button");
      remove.type = "button";
      remove.className = "custom-field-remove";
      remove.dataset.removeCustom = key;
      remove.setAttribute("aria-label", `Remove ${field.label}`);
      remove.textContent = "×";
      item.append(element("strong", field.label), kind, value, remove);
      return item;
    }));
    list.hidden = !custom.size;
    updateReportPages("custom");
  }

  function addCustomField() {
    const label = get("custom-label").value.trim();
    const value = get("custom-value").value.trim();
    if (!label || !value) return message("Enter a field name and a value or formula.", "error");
    const taken = [...Object.values(defaults), ...[...custom.values()].map((field) => field.label)];
    if (taken.some((name) => name.toLocaleLowerCase() === label.toLocaleLowerCase())) return message("A field with this name already exists.", "error");
    let field;
    try { field = createCustom(label, value); } catch (error) { return message(error.message, "error"); }
    const key = "custom-" + Date.now().toString(36);
    custom.set(key, field);
    groups.fields.add(key);
    get("custom-label").value = "";
    get("custom-value").value = "";
    refresh();
    renderColumns();
    message(`“${label}” added to the report.`, "success");
  }

  get("add-custom").onclick = addCustomField;
  for (const id of ["custom-label", "custom-value"]) {
    get(id).addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        addCustomField();
      }
    });
  }
  get("custom-list").addEventListener("click", ({ target }) => {
    const key = target.closest("[data-remove-custom]")?.dataset.removeCustom;
    if (!key) return;
    const label = custom.get(key).label;
    custom.delete(key);
    groups.fields.delete(key);
    config.delete(key);
    refresh();
    renderColumns();
    message(`“${label}” removed.`, "info");
  });

  function column(key) {
    if (!config.has(key)) config.set(key, { heading: fieldLabel(key), width: 140, align: "left", hidden: false });
    return config.get(key);
  }

  function renderColumns(focusKey, action) {
    const list = get("columns-list");
    const keys = [...groups.fields];
    list.replaceChildren();
    keys.forEach((key, index) => {
      const row = element("div");
      row.className = "register-column";
      row.dataset.field = key;
      row.style.setProperty("--i", Math.min(index, 24));
      const title = element("strong");
      const order = element("span", String(index + 1));
      order.className = "register-column-order";
      title.append(order, fieldLabel(key));
      row.append(title);
      const data = column(key);
      for (const [prop, label, type] of [["heading", "Column heading", "text"], ["width", "Width (px)", "number"],
        ["align", "Alignment", "select"], ["hidden", "Hide column", "checkbox"]]) {
        const wrapper = element("label", label);
        const input = element(type === "select" ? "select" : "input");
        if (type === "select") {
          for (const value of ["left", "center", "right"]) input.add(new Option(value, value));
        } else input.type = type;
        if (prop === "width") {
          input.min = 60;
          input.max = 600;
          input.required = true;
        }
        if (prop === "heading") input.maxLength = 100;
        input.dataset.column = prop;
        input.value = data[prop];
        if (type === "checkbox") input.checked = data[prop];
        wrapper.append(input);
        row.append(wrapper);
      }
      for (const [direction, label] of [[-1, "Move up"], [1, "Move down"]]) {
        const button = element("button", label);
        button.type = "button";
        button.className = "btn";
        button.disabled = index + direction < 0 || index + direction >= keys.length;
        button.onclick = () => {
          [keys[index], keys[index + direction]] = [keys[index + direction], keys[index]];
          groups.fields = new Set(keys);
          renderColumns(key, direction);
        };
        if (focusKey === key && direction === action) requestAnimationFrame(() => (button.disabled ? button.parentElement.querySelector("button:not(:disabled)") : button)?.focus());
        row.append(button);
      }
      list.append(row);
    });
    if (focusKey) reportPages.columns.page = keys.indexOf(focusKey);
    get("report-columns-empty").hidden = keys.length > 0;
    updateReportPages("columns");
  }

  function wizardStepIssue(step = activeWizardStep) {
    if (step === 1) {
      if (!ready) return "Student records are still loading. Please wait a moment and try again.";
      if (!control("academic-year")) return "Choose an academic year to continue.";
      if (["admit", "leave"].some((id) => control(id + "-from") && control(id + "-to") && control(id + "-from") > control(id + "-to"))) {
        return "Each date range must end on or after its start date.";
      }
    }
    if (step === 2 && !groups.classes.size) return "Select at least one class to continue.";
    if (step === 3 && ![...groups.fields].some((key) => !column(key).hidden)) {
      return "Select at least one visible report field to continue.";
    }
    return "";
  }

  function advanceWizardStep() {
    const issue = wizardStepIssue();
    if (issue) {
      if (activeWizardStep === 2 && get("register-confirm").showModal) {
        void confirmAction(issue, "OK", { classRequired: true });
        return false;
      }
      const error = get("register-step-error");
      error.textContent = issue;
      error.hidden = false;
      replay(error, "is-shaking");
      error.focus({ preventScroll: true });
      return false;
    }
    if (activeWizardStep < wizardNames.length) {
      activeWizardStep += 1;
      renderWizardStep(1);
    }
    return true;
  }

  get("register-back").addEventListener("click", () => {
    if (activeWizardStep > 1) {
      activeWizardStep -= 1;
      renderWizardStep(-1);
    }
  });

  function goToStep(target) {
    if (target < activeWizardStep) {
      activeWizardStep = target;
      renderWizardStep(-1);
      return;
    }
    while (activeWizardStep < target && advanceWizardStep()) { /* advance one validated step at a time */ }
  }

  wizardItems.forEach((item, index) => {
    item.addEventListener("click", () => goToStep(index + 1));
    item.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        goToStep(index + 1);
      }
    });
  });

  get("register-next").addEventListener("click", () => {
    if (advanceWizardStep() && activeWizardStep === wizardNames.length) get("preview-button").focus();
  });

  renderWizardStep();

  function parseFormula(expression) {
    const tokens = expression.match(/\d+(?:\.\d+)?|[a-zA-Z]+|[()+*/-]/g) || [];
    if (tokens.join("") !== expression.replace(/\s/g, "")) throw Error("Invalid formula.");
    let position = 0;
    function atom() {
      const token = tokens[position++];
      if (token === "(") {
        const evaluate = expressionAt();
        if (tokens[position++] !== ")") throw Error("Close each parenthesis in the formula.");
        return evaluate;
      }
      if (token === "-") {
        const evaluate = atom();
        return (record) => -evaluate(record);
      }
      if (["age", "rollNo"].includes(token)) return (record) => record[token] == null || record[token] === "" ? NaN : Number(record[token]);
      if (token === undefined || !Number.isFinite(Number(token))) throw Error("Use numbers, age or rollNo in formulas.");
      return () => Number(token);
    }
    function product() {
      let left = atom();
      while (["*", "/"].includes(tokens[position])) {
        const operator = tokens[position++];
        const previous = left;
        const right = atom();
        left = (record) => operator === "*" ? previous(record) * right(record) : previous(record) / right(record);
      }
      return left;
    }
    function expressionAt() {
      let left = product();
      while (["+", "-"].includes(tokens[position])) {
        const operator = tokens[position++];
        const previous = left;
        const right = product();
        left = (record) => operator === "+" ? previous(record) + right(record) : previous(record) - right(record);
      }
      return left;
    }
    const evaluate = expressionAt();
    if (position !== tokens.length) throw Error("Check the formula operators and parentheses.");
    return evaluate;
  }

  function createCustom(label, value) {
    const formula = value.startsWith("=") ? parseFormula(value.slice(1)) : null;
    return { label, value, evaluate(record) {
      if (!formula) return record.customFields?.[label] ?? value;
      const result = formula(record);
      return Number.isFinite(result) ? result : "";
    } };
  }

  form.addEventListener("change", ({ target }) => {
    const group = target.dataset.choice;
    justToggled = group && target.checked ? group + target.value : "";
    if (group) {
      if (target.checked) groups[group].add(target.value);
      else groups[group].delete(target.value);
      if (group === "fields") {
        renderChoices(group);
        renderColumns();
        return;
      }
    }
    if (target.dataset.column) {
      const property = target.dataset.column;
      column(target.closest("[data-field]").dataset.field)[property] = property === "hidden" ? target.checked : target.value;
    }
    if (settings.slice(0, 12).includes(target.id) || target.name === "category" || group) refresh();
  });

  let searchTimer;
  get("student-query").addEventListener("input", () => {
    get("clear-search").hidden = !control("student-query");
    clearTimeout(searchTimer);
    searchTimer = setTimeout(refresh, 160);
  });
  get("field-query").addEventListener("input", () => renderChoices("fields"));
  get("clear-search").onclick = () => {
    get("student-query").value = "";
    get("student-query").focus();
    refresh();
  };
  for (const button of form.querySelectorAll("[data-all], [data-clear]")) {
    button.onclick = async () => {
      const group = button.dataset.all || button.dataset.clear;
      const names = { classes: "classes", sections: "sections", fields: "report fields" };
      if (button.dataset.clear) {
        if (!groups[group].size) return;
        const clearClassSelection = group === "classes" || group === "sections";
        if (!await confirmAction(`Clear all ${groups[group].size} selected ${names[group]}?`, "Clear selection", { clearClassSelection })) return;
        groups[group].clear();
      } else {
        for (const [key] of choices[group]) if (!(group === "fields" && isBlocked(key))) groups[group].add(key);
      }
      refresh();
      if (group === "fields") renderColumns();
    };
  }

  for (const id of ["sort", "group"]) {
    const select = get(id);
    if (id === "sort") select.add(new Option("Student name", "name"));
    const keys = id === "sort" ? ["admissionNo", "className", "section", "admissionDate"] : ["className", "section", "gender", "status"];
    keys.forEach((key) => select.add(new Option(defaults[key], key)));
  }

  function snapshot() {
    return {
      settings: Object.fromEntries(settings.map((id) => [id, toggleSettings.includes(id) ? get(id).checked : control(id)])),
      groups: Object.fromEntries(Object.entries(groups).map(([key, set]) => [key, [...set]])),
      columns: [...config],
      custom: [...custom].map(([key, { label, value }]) => [key, { label, value }])
    };
  }

  function load(data) {
    custom.clear();
    config.clear();
    for (const [key, field] of data.custom) custom.set(key, createCustom(field.label, field.value));
    for (const [key, entry] of data.columns) config.set(key, entry);
    for (const key of Object.keys(groups)) groups[key] = new Set(data.groups[key]);
    groups.sections = new Set(data.groups.sections.flatMap((key) => {
      if (String(key).includes("|") && !String(key).startsWith("[")) return [key];
      if (String(key).startsWith("[")) { const [name, letter] = JSON.parse(key); return [`${name}|${normalizeSection(letter)}`]; }
      return data.groups.classes.map((name) => `${name}|${normalizeSection(key)}`);
    }));
    groups.fields = new Set([...groups.fields].filter(fieldLabel));
    get("academic-year").value = data.settings["academic-year"];
    refresh();
    for (const id of settings) {
      if (toggleSettings.includes(id)) get(id).checked = data.settings[id] ?? get(id).defaultChecked;
      else if (data.settings[id] !== undefined) setControlValue(id, data.settings[id]);
    }
    for (const key of [...groups.fields]) if (isBlocked(key)) groups.fields.delete(key);
    refresh();
    renderColumns();
  }

  function read(key) {
    return JSON.parse(localStorage.getItem("vaps.register." + key) || "[]");
  }

  function write(key, value) {
    localStorage.setItem("vaps.register." + key, JSON.stringify(value));
  }

  /* ---------- Templates, sharing, schedules, audit (Screen 9) ---------- */
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const visibleTemplates = (templates) => templates.filter((template) =>
    policy().share || !template.owner || template.owner === role || template.shared?.includes(role));

  function refreshTemplates() {
    const templates = visibleTemplates(read("templates")).sort((a, b) => Boolean(b.favourite) - Boolean(a.favourite));
    populate("templates", templates.map(({ id }) => id), (id) => {
      const template = templates.find((item) => item.id === id);
      const tags = [template.shared?.length ? "shared" : "", template.schedule?.on ? template.schedule.frequency.toLowerCase() : ""].filter(Boolean);
      return (template.favourite ? "★ " : "") + template.name + (tags.length ? ` (${tags.join(", ")})` : "");
    });
  }

  function shareSettings() {
    return [...get("share-options").querySelectorAll("input:checked")].map((input) => input.value);
  }

  function scheduleSettings() {
    return {
      on: get("schedule-on").checked,
      frequency: control("schedule-frequency"),
      time: control("schedule-time"),
      format: control("schedule-format"),
      emails: control("schedule-emails").split(/[,;\s]+/).map((value) => value.trim()).filter(Boolean)
    };
  }

  function showTemplateExtras(template) {
    get("template-name").value = template?.name || "";
    for (const input of get("share-options").querySelectorAll("input")) input.checked = Boolean(template?.shared?.includes(input.value));
    const schedule = template?.schedule || {};
    get("schedule-on").checked = Boolean(schedule.on);
    get("schedule-frequency").value = schedule.frequency || "Weekly";
    get("schedule-time").value = schedule.time || "08:00";
    get("schedule-format").value = schedule.format || "xlsx";
    get("schedule-emails").value = (schedule.emails || []).join(", ");
    syncSchedule();
  }

  function syncSchedule() {
    const allowed = policy().schedule;
    get("schedule-on").disabled = !allowed;
    for (const id of ["schedule-frequency", "schedule-time", "schedule-format", "schedule-emails"]) get(id).disabled = !allowed || !get("schedule-on").checked;
  }
  get("schedule-on").addEventListener("change", syncSchedule);

  get("templates").onchange = () => {
    try {
      showTemplateExtras(read("templates").find(({ id }) => id === control("templates")));
    } catch {
      message("Saved templates are unavailable.", "error");
    }
  };

  for (const action of ["load", "save", "update", "duplicate", "delete"]) {
    get(action + "-template").onclick = async () => {
      try {
        const templates = read("templates");
        const index = templates.findIndex(({ id }) => id === control("templates"));
        const name = control("template-name").trim();
        if (action !== "save" && index === -1) return message("Select a saved template first.", "error");
        if (action === "load") {
          const data = templates[index].data;
          load(data);
          templates[index].lastUsed = new Date().toISOString();
          write("templates", templates);
          history("Template loaded", templates[index].name);
          return message(`Template “${templates[index].name}” loaded.`, "success");
        }
        if (action === "delete") {
          if (!policy().deleteTemplates) return message(`The ${roleNames[role]} role cannot delete templates.`, "error");
          if (!await confirmAction(`Delete the template “${templates[index].name}”? This cannot be undone.`, "Delete template")) return;
          const [removed] = templates.splice(index, 1);
          write("templates", templates);
          refreshTemplates();
          showTemplateExtras();
          history("Template deleted", removed.name);
          return message("Template deleted.", "success");
        }
        if (action === "duplicate") {
          const source = templates[index];
          const copy = { ...structuredClone(source), id: crypto.randomUUID(), name: `${source.name} (copy)`, owner: role, updatedAt: new Date().toISOString() };
          templates.push(copy);
          write("templates", templates);
          refreshTemplates();
          get("templates").value = copy.id;
          showTemplateExtras(copy);
          history("Template duplicated", copy.name);
          return message(`Duplicated as “${copy.name}”.`, "success");
        }
        if (!name) {
          get("template-name").focus();
          return message("Enter a template name.", "error");
        }
        const schedule = scheduleSettings();
        if (policy().schedule && schedule.on) {
          if (!schedule.emails.length) return message("Add at least one email recipient for the scheduled report.", "error");
          const bad = schedule.emails.find((email) => !emailPattern.test(email));
          if (bad) return message(`“${bad}” is not a valid email address.`, "error");
        }
        const previous = templates[index];
        const entry = {
          id: action === "save" ? crypto.randomUUID() : previous.id,
          name,
          data: snapshot(),
          owner: action === "save" ? role : previous.owner || role,
          shared: policy().share ? shareSettings() : previous?.shared || [],
          schedule: policy().schedule ? schedule : previous?.schedule || { on: false },
          updatedAt: new Date().toISOString(),
          favourite: action === "save" ? false : previous.favourite,
          lastUsed: action === "save" ? "" : previous.lastUsed
        };
        if (action === "save") templates.push(entry);
        else templates.splice(index, 1, entry);
        write("templates", templates);
        refreshTemplates();
        get("templates").value = entry.id;
        const extras = [entry.shared.length ? `shared with ${entry.shared.length}` : "", entry.schedule.on ? `${entry.schedule.frequency.toLowerCase()} email` : ""].filter(Boolean).join(", ");
        history(action === "save" ? "Template saved" : previous.name === name ? "Template updated" : "Template renamed", name + (extras ? ` · ${extras}` : ""));
        message(`Template “${name}” ${action === "save" ? "saved" : "updated"}.`, "success");
        return entry;
      } catch {
        message("The template action could not be completed.", "error");
      }
    };
  }

  function history(action, detail) {
    try {
      const entries = read("history");
      if (action) {
        entries.unshift({ action, at: new Date().toISOString(), role, detail: detail ?? (report ? `${displayYear(report.year)} · ${report.count} records` : "") });
        write("history", entries.slice(0, 100));
      }
      const rowsOut = entries.slice(0, 100).map((entry) => {
        const row = element("tr");
        const when = new Date(entry.at);
        row.append(
          element("td", when.toLocaleDateString(undefined, { day: "numeric", month: "short" }) + " " + when.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })),
          element("td", roleNames[entry.role] || "—"),
          element("td", entry.action),
          element("td", entry.detail ?? `${entry.year} · ${entry.count} records`)
        );
        return row;
      });
      if (!rowsOut.length) {
        const empty = element("tr");
        const cell = element("td", "No activity yet. Previews, exports and template changes will be listed here.");
        cell.colSpan = 4;
        empty.append(cell);
        rowsOut.push(empty);
      }
      get("register-history").replaceChildren(...rowsOut);
      return true;
    } catch {
      const row = element("tr");
      const cell = element("td", "Local report history is unavailable.");
      cell.colSpan = 4;
      row.append(cell);
      get("register-history").replaceChildren(row);
      return false;
    }
  }

  /* ---------- Applying the role ---------- */
  function applyRole() {
    get("register-role").value = role;
    for (const key of [...groups.fields]) if (isBlocked(key)) groups.fields.delete(key);
    const blocked = policy().blocked.map(fieldLabel);
    get("fields-note").hidden = !blocked.length;
    get("fields-note").textContent = blocked.length ? `${roleNames[role]} role: ${blocked.length} sensitive fields are locked (${blocked.slice(0, 4).join(", ")}${blocked.length > 4 ? "…" : ""}).` : "";
    get("records-note").hidden = !policy().activeOnly;
    get("records-note").textContent = policy().activeOnly ? `${roleNames[role]} role: only Active students are included.` : "";
    for (const input of get("share-options").querySelectorAll("input")) input.disabled = !policy().share;
    get("share-panel").classList.toggle("is-restricted", !policy().share);
    get("schedule-panel").classList.toggle("is-restricted", !policy().schedule);
    syncSchedule();
    get("delete-template").disabled = !policy().deleteTemplates;
    for (const button of preview.querySelectorAll("[data-export]")) {
      const allowed = policy().exports.includes(button.dataset.export);
      button.hidden = !allowed;
    }
    const missing = allExports.filter((type) => !policy().exports.includes(type));
    get("export-note").hidden = !missing.length;
    get("export-note").textContent = missing.length ? `${roleNames[role]} role: ${missing.map((type) => ({ xlsx: "Excel", csv: "CSV", pdf: "PDF", print: "Print" })[type]).join(" and ")} export is not available.` : "";
    try { refreshTemplates(); } catch { /* templates unavailable */ }
    refresh();
    renderColumns();
  }

  get("register-role").addEventListener("change", () => {
    role = control("register-role");
    try { localStorage.setItem(roleKey, role); } catch { /* storage unavailable */ }
    applyRole();
    history("Role switched", `Now viewing as ${roleNames[role]}`);
    message(`Now viewing as ${roleNames[role]}.`, "info");
  });

  function sortable(a, b, key) {
    const x = valueFor(a, key);
    const y = valueFor(b, key);
    return key === "className" ? compareClass(x, y) : collator.compare(x, y);
  }

  function renderTable(data) {
    const table = element("table");
    const header = table.createTHead().insertRow();
    for (const field of data.fields) {
      const cell = element("th", field.heading);
      cell.scope = "col";
      cell.style.width = `${Math.min(600, Math.max(60, Number(field.width) || 140))}px`;
      cell.style.textAlign = field.align;
      header.append(cell);
    }
    let body = table.createTBody();
    let previousGroup;
    const subtotal = (name) => {
      const total = report.rows.filter((item) => item.group === name).length;
      const cell = element("td", `Subtotal: ${total} ${total === 1 ? "student" : "students"}`);
      cell.colSpan = data.fields.length;
      const row = body.insertRow();
      row.className = "register-subtotal";
      row.append(cell);
    };
    for (const { group, values } of data.rows) {
      if (data.group && group !== previousGroup) {
        if (data.subtotals && previousGroup !== undefined) subtotal(previousGroup);
        if (previousGroup !== undefined) body = table.createTBody();
        const label = element("th", group || "Unspecified");
        label.colSpan = data.fields.length;
        label.scope = "rowgroup";
        body.insertRow().append(label);
        previousGroup = group;
      }
      const row = body.insertRow();
      row.style.setProperty("--i", Math.min(body.rows.length, 30));
      values.forEach((value, index) => {
        const cell = row.insertCell();
        cell.style.textAlign = data.fields[index].align;
        if (value instanceof Blob) {
          const img = element("img");
          const url = URL.createObjectURL(value);
          photoUrls.push(url);
          img.src = url;
          img.alt = "Student photograph";
          img.loading = "lazy";
          cell.append(img);
        } else if (data.fields[index].key === "status" && value) {
          const pill = element("span", value);
          pill.className = "status-pill";
          pill.dataset.status = String(value).toLowerCase().split(" ")[0];
          cell.append(pill);
        } else cell.textContent = value;
      });
    }
    if (data.subtotals && data.group && previousGroup !== undefined && data.last) subtotal(previousGroup);
    table.classList.toggle("is-fitted", data.fit);
    table.classList.toggle("no-repeat", !data.repeat);
    if (data.count) return get("preview-table").replaceChildren(table);
    const empty = element("div");
    empty.className = "register-empty";
    const icon = element("i");
    icon.dataset.lucide = "search-x";
    const tips = element("ul");
    tips.append(element("li", "Remove a filter or switch AND to OR."), element("li", "Select more classes or sections."), element("li", "Check that the academic year is correct."));
    const back = element("button");
    back.type = "button";
    back.className = "btn btn-primary";
    back.textContent = "Change filters";
    back.onclick = () => { get("edit-config").click(); goToStep(1); };
    empty.append(icon, element("h3", "No students match these filters"), tips, back);
    get("preview-table").replaceChildren(empty);
    window.lucide?.createIcons();
  }

  /* ---------- Preview tools: find, records per page, masked contact details ---------- */
  let previewPage = 0;
  const maskedFields = new Set(contactFields.filter((key) => key !== "preferredContact"));

  function mask(key, value) {
    const text = String(value ?? "");
    if (!text || !maskedFields.has(key)) return value;
    if (text.includes("@")) return `${text[0]}•••@${text.split("@")[1]}`;
    return /^\+?[\d\s-]{6,}$/.test(text) ? `${text.slice(0, 2)}••••••${text.slice(-2)}` : "••••••";
  }

  const shownValues = (values) => get("preview-mask").checked
    ? values.map((value, index) => mask(report.fields[index].key, value))
    : values;

  function renderPreview(everything = false) {
    if (!report) return;
    const query = everything ? "" : get("preview-find").value.trim().toLocaleLowerCase();
    let shown = report.rows.map(({ group, values }) => ({ group, values: shownValues(values) }));
    if (query) shown = shown.filter(({ values }) => values.some((value) => String(value).toLocaleLowerCase().includes(query)));
    const size = everything ? 0 : Number(get("preview-size").value);
    const pages = size ? Math.max(1, Math.ceil(shown.length / size)) : 1;
    previewPage = Math.min(Math.max(0, previewPage), pages - 1);
    const slice = size ? shown.slice(previewPage * size, (previewPage + 1) * size) : shown;
    releasePhotos();
    const last = !query && previewPage === pages - 1;
    renderTable({ ...report, rows: slice, count: report.count, last, subtotals: report.subtotals && !query });
    if (query && !slice.length) {
      const empty = element("p", "No records contain that text.");
      empty.className = "register-choice-empty";
      get("preview-table").replaceChildren(empty);
    }
    get("preview-page").textContent = query ? `${shown.length} found · page ${previewPage + 1} of ${pages}` : `Page ${previewPage + 1} of ${pages}`;
    get("preview-prev").disabled = previewPage === 0;
    get("preview-next").disabled = previewPage >= pages - 1;
  }

  get("preview-find").addEventListener("input", () => { previewPage = 0; renderPreview(); });
  get("preview-size").addEventListener("change", () => { previewPage = 0; renderPreview(); });
  get("preview-mask").addEventListener("change", () => renderPreview());
  get("preview-prev").addEventListener("click", () => { previewPage -= 1; renderPreview(); });
  get("preview-next").addEventListener("click", () => { previewPage += 1; renderPreview(); });
  window.addEventListener("beforeprint", () => renderPreview(true));
  window.addEventListener("afterprint", () => renderPreview());

  get("copy-setup").addEventListener("click", async () => {
    const text = [report.title, `${report.school} · ${displayYear(report.year)}`, report.filterSummary,
      `Columns: ${report.fields.map(({ heading }) => heading).join(", ")}`,
      `Layout: ${control("paper")} ${control("layout")}${report.group ? ` · grouped by ${fieldLabel(report.group)}` : ""}`].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      toast("Report setup copied.", "success");
    } catch {
      toast("Your browser blocked copying.", "error");
    }
  });

  const releasePhotos = () => photoUrls.splice(0).forEach((url) => URL.revokeObjectURL(url));
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (form.inert) return;
    if (activeWizardStep < wizardNames.length) {
      advanceWizardStep();
      return;
    }
    if (!ready) return;
    if (["admit", "leave"].some((id) => control(id + "-from") && control(id + "-to") && control(id + "-from") > control(id + "-to"))) {
      return message("The end of each date range must be on or after its start.", "error");
    }
    const fields = [...groups.fields].filter((key) => !column(key).hidden && !isBlocked(key))
      .map((key) => ({ key, ...column(key), heading: column(key).heading.trim() || fieldLabel(key) }));
    if (!groups.classes.size || !fields.length) return message("Select one or more classes and at least one visible report field.", "error");
    form.inert = true;
    form.setAttribute("aria-busy", "true");
    loading(true, `Preparing preview of ${rows.length.toLocaleString()} records…`);
    try {
      await new Promise((resolve) => setTimeout(resolve, 260));
      const group = control("group");
      const sort = control("sort");
      const direction = control("order") === "desc" ? -1 : 1;
      const sorted = [...rows].sort((a, b) => (group ? sortable(a, b, group) || String(valueFor(a, group)).localeCompare(String(valueFor(b, group))) : 0) || sortable(a, b, sort) * direction);
      const year = control("academic-year");
      const filters = filterTests();
      const pickedSections = sectionLabels();
      const filterSummary = [
        `Classes: ${[...groups.classes].sort(compareClass).join(", ")}`,
        `Sections: ${pickedSections.join(", ") || "All"}`,
        filters.length ? filters.map(({ label }) => label).join(control("logic") === "or" ? " OR " : " AND ") : ""
      ].filter(Boolean).join(" · ");
      report = {
        fields, group, year, count: sorted.length, filterSummary, isDemoData: demoData,
        title: control("report-title").trim() || "Admission Register",
        school: control("school").trim(), date: control("report-date"), signatory: control("signatory").trim(),
        rows: sorted.map((record) => ({
          group: group ? valueFor(record, group) : "",
          values: fields.map(({ key }) => custom.has(key) ? custom.get(key).evaluate(record) : valueFor(record, key))
        }))
      };
      Object.assign(report, {
        subtotals: get("subtotals").checked, fit: get("fit-columns").checked, repeat: get("repeat-headings").checked
      });
      previewPage = 0;
      get("preview-find").value = "";
      renderPreview();
      get("report-logo").hidden = !get("show-logo").checked;
      get("preview-title").textContent = report.title;
      get("preview-school").textContent = report.school;
      get("preview-year").textContent = displayYear(year);
      get("preview-meta").textContent = `${report.count.toLocaleString()} ${report.count === 1 ? "record" : "records"}${report.date ? " · " + report.date : ""} · Generated ${new Date().toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}`;
      get("preview-filters").textContent = filterSummary;
      get("preview-signatory").textContent = report.signatory ? "Authorised signatory · " + report.signatory : "";
      const pageNumbers = get("page-numbers").checked ? ' @bottom-right { content: "Page " counter(page) " of " counter(pages); font-size: 9pt; }' : "";
      get("register-print-layout").textContent = `@page { size: ${control("paper")} ${control("layout") === "Portrait" ? "portrait" : "landscape"}; margin: 12mm;${pageNumbers} }`;
      preview.querySelectorAll("[data-export]").forEach((button) => { button.disabled = !report.count; });
      get("export-message").textContent = history("Preview created") ? "" : "Preview created. Local history is unavailable.";
      applyRole();
      form.hidden = true;
      preview.hidden = false;
      replay(preview, "is-revealed");
      get("preview-title").focus();
      document.dispatchEvent(new CustomEvent("register:preview", { detail: { title: report.title, year, count: report.count, data: snapshot() } }));
      toast(report.count ? `Preview ready: ${report.count.toLocaleString()} ${report.count === 1 ? "record" : "records"}.` : "Preview ready, but no records match.", report.count ? "success" : "info");
    } catch {
      releasePhotos();
      message("The preview could not be created. Try again.", "error");
    } finally {
      loading(false);
      form.removeAttribute("aria-busy");
      form.inert = false;
      document.dispatchEvent(new CustomEvent("register:preview-settled", { detail: !preview.hidden }));
    }
  });

  get("edit-config").onclick = () => {
    preview.hidden = true;
    form.hidden = false;
    replay(form, "is-revealed");
    get("preview-table").replaceChildren();
    releasePhotos();
    report = undefined;
    get("preview-button").focus();
    document.dispatchEvent(new Event("register:preview-return"));
  };

  function exportRows() {
    const result = [[report.title], [report.school],
      ...(report.isDemoData ? [["DEMO DATA — sample records, not official student data"]] : []),
      ["Academic Year", displayYear(report.year)],
      [`${report.count} records`, report.date], [report.filterSummary], [],
      [...report.fields.map(({ heading }) => heading)]];
    let previousGroup;
    const subtotal = () => {
      if (report.subtotals && report.group && previousGroup !== undefined) {
        result.push([`Subtotal: ${report.rows.filter((item) => item.group === previousGroup).length}`]);
      }
    };
    for (const { group, values } of report.rows) {
      if (report.group && group !== previousGroup) {
        subtotal();
        result.push([group || "Unspecified"]);
        previousGroup = group;
      }
      result.push(shownValues(values).map((value) => value instanceof Blob ? "Photograph available in preview and print" : value));
    }
    subtotal();
    if (report.signatory) result.push([], ["Authorised signatory", report.signatory]);
    return result;
  }

  function csvCell(value) {
    let text = String(value ?? "");
    if (typeof value === "string" && /^[\s\u0000]*[=+@-]|^[\t\r\n]/.test(text)) text = "'" + text;
    return '"' + text.replaceAll('"', '""') + '"';
  }

  function download(blob, extension) {
    const url = URL.createObjectURL(blob);
    const link = element("a");
    link.href = url;
    link.download = "admission-register-" + report.year.replace(/[^\w-]/g, "-") + "." + extension;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  preview.addEventListener("click", async ({ target }) => {
    const type = target.dataset.export;
    if (!type || !report?.count) return;
    if (!policy().exports.includes(type)) return message(`The ${roleNames[role]} role cannot export this format.`, "error");
    const formatName = { xlsx: "Excel file", csv: "CSV file", pdf: "PDF", print: "print view" }[type];
    const buttons = [...preview.querySelectorAll("[data-export], #edit-config")];
    const output = get("export-message");
    buttons.forEach((button) => { button.disabled = true; });
    preview.setAttribute("aria-busy", "true");
    output.textContent = "Preparing report…";
    loading(true, `Generating ${formatName} for ${report.count.toLocaleString()} records…`);
    try {
      await new Promise((resolve) => setTimeout(resolve, 320));
      if (type === "print" || type === "pdf") {
        const images = [...get("preview-table").querySelectorAll("img")];
        await Promise.allSettled(images.map((img) => {
          img.loading = "eager";
          return img.decode();
        }));
        loading(false);
        window.print();
        output.textContent = type === "pdf" ? "Choose Save as PDF in the print dialog." : "Print dialog opened.";
      } else {
        const values = exportRows();
        const blob = type === "xlsx" ? window.createAcademicYearWorkbook(values, "Admission Register") :
          new Blob(["\uFEFF", values.map((row) => row.map(csvCell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" });
        download(blob, type);
        output.textContent = `${type === "xlsx" ? "Excel" : "CSV"} download started.`;
      }
      toast(type === "pdf" ? "PDF ready – choose “Save as PDF” in the print dialog." : type === "print" ? "Print dialog opened." : `${formatName} downloaded.`, "success");
      if (!history(type === "print" || type === "pdf" ? "Print dialog requested" : type.toUpperCase() + " download requested")) {
        output.textContent += " Local history is unavailable.";
      }
    } catch {
      output.textContent = "The export failed. Try again or choose another format.";
      toast("The export failed. Try again or choose another format.", "error");
    } finally {
      loading(false);
      preview.removeAttribute("aria-busy");
      buttons.forEach((button) => { button.disabled = false; });
      document.dispatchEvent(new Event("register:export-settled"));
    }
  });

  const defaultFields = ["name", "admissionNo", "className", "section", "gender", "status", "admissionDate", "father", "mobile"];

  // Pre-select a class and common report fields so every step can be passed with Next.
  function applyDefaults() {
    const year = control("academic-year");
    const yearClasses = records.filter((record) => yearKey(record.year) === year).map((record) => record.className);
    const firstClass = [...new Set(yearClasses)].filter(Boolean).sort(compareClass)[0] || options.classes()[0];
    if (!groups.classes.size && firstClass) groups.classes.add(firstClass);
    if (!groups.fields.size) defaultFields.filter((key) => !isBlocked(key)).forEach((key) => groups.fields.add(key));
  }

  const initialYear = () => options.years().map(yearKey).find(Boolean) || get("academic-year").options[1]?.value || "";
  get("reset-config").onclick = async () => {
    if (!await confirmAction("Reset every step of this report to the defaults? Unsaved changes will be lost.", "Reset")) return;
    form.reset();
    for (const set of Object.values(groups)) set.clear();
    config.clear();
    custom.clear();
    activeWizardStep = 1;
    get("academic-year").value = initialYear();
    applyDefaults();
    applyRole();
    renderWizardStep(-1);
    history("Configuration reset", "");
    message("Configuration reset to defaults.", "success");
  };

  window.RegisterApp = {
    snapshot, load, goToStep, read, write, toast, element, yearKey, displayYear, studentName, status, mask, fieldLabel, isBlocked,
    defaults: () => ({
      settings: {
        ...Object.fromEntries(settings.map((id) => [id, ""])),
        "academic-year": initialYear(), logic: "and", sort: "name", order: "asc", layout: "Landscape", paper: "A4",
        school: "Tunbridge High School", "report-title": "Admission Register",
        "show-logo": true, "repeat-headings": true, "page-numbers": true, subtotals: false, "fit-columns": true
      },
      groups: { classes: [], sections: [], fields: [] }, columns: [], custom: []
    }),
    confirmAction,
    ready: () => ready,
    stepIssue: wizardStepIssue,
    choices: (group) => choices[group].filter(([key]) => group !== "fields" || !isBlocked(key)),
    yearClasses: () => {
      const year = control("academic-year");
      const sectionsByClass = new Map();
      for (const record of records) {
        if (!record.className || yearKey(record.year) !== year || (policy().activeOnly && status(record) !== "Active")) continue;
        if (!sectionsByClass.has(record.className)) sectionsByClass.set(record.className, new Set());
        const section = normalizeSection(record.section);
        if (section) sectionsByClass.get(record.className).add(section);
      }
      return [...sectionsByClass.keys()].sort(compareClass).map((name) => [name, [...sectionsByClass.get(name)].sort(collator.compare)]);
    },
    standardFields: () => defaultFields.filter((key) => !isBlocked(key)),
    filterLabels: () => filterTests().map(({ label }) => label),
    resetTemplateOptions: () => showTemplateExtras(),
    saveTemplate: () => get("save-template").onclick(),
    records: () => records,
    classes: () => choices.classes.map(([name]) => name),
    year: () => control("academic-year"),
    step: () => activeWizardStep,
    isDemo: () => demoData,
    role: () => ({ name: roleNames[role], ...policy() }),
    count: () => rows.length,
    sample: () => rows.slice(0, 3).map((record) => [...groups.fields].filter((key) => !column(key).hidden)
      .map((key) => ({ heading: column(key).heading, value: custom.has(key) ? custom.get(key).evaluate(record) : valueFor(record, key) }))),
    refresh,
    refreshTemplates
  };

  if (window.lucide) window.lucide.createIcons();
  const sidebarYearLink = get("register-year-link");
  if (sidebarYearLink) sidebarYearLink.onclick = () => {
    if (!preview.hidden) get("edit-config").click();
    get("academic-year").focus();
  };
  applyRole();
  history();
  showTemplateExtras();
  const savedRecords = Promise.race([
    Promise.resolve().then(() => window.AdmissionRecords.readRecords()),
    new Promise((resolve) => setTimeout(() => resolve(null), 3000))
  ]).catch(() => null);
  savedRecords.then((saved) => {
    const optionYears = options.years().map(yearKey).filter(Boolean);
    demoData = !saved?.length;
    records = demoData ? createDemoRecords(optionYears[0] || "2026-2027") : saved;
    const years = [...new Set([...optionYears, ...records.map(({ year }) => yearKey(year))])].filter(Boolean).sort().reverse();
    const yearSelect = get("academic-year");
    yearSelect.options[0].textContent = years.length ? "Select academic year" : "No academic years available";
    populate("academic-year", years, displayYear);
    yearSelect.disabled = !years.length;
    get("academic-year").value = initialYear();
    applyDefaults();
    ready = true;
    get("preview-button").disabled = !years.length;
    applyRole();
    if (!saved) document.dispatchEvent(new Event("register:options-failed"));
    document.dispatchEvent(new CustomEvent("register:ready"));
  }).catch(() => {
    get("academic-year").options[0].textContent = "Academic years unavailable";
    if (get("register-sidebar-year")) get("register-sidebar-year").textContent = "Unavailable";
    get("match-count").textContent = "Student records could not be loaded. Reload the page to try again.";
    document.dispatchEvent(new Event("register:options-failed"));
  });
})();
