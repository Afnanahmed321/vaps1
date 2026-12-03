(() => {
  const get = (id) => document.getElementById(id);
  const options = window.AdmissionOptions;
  const form = get("register-form");
  const preview = get("register-preview");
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
    ["postalCode", "Postal code"]
  ]);
  const settings = ["academic-year", "status", "student-query", "gender", "category", "admit-from", "admit-to",
    "leave-from", "leave-to", "logic", "sort", "order", "group", "layout", "school", "report-title",
    "report-date", "signatory", "show-logo"];
  const groups = { classes: new Set(), sections: new Set(), fields: new Set() };
  const config = new Map();
  const custom = new Map();
  const control = (id) => get(id).value;
  const message = (value) => { get("form-message").textContent = value; };
  const wizardPanels = [...form.querySelectorAll("[data-wizard-step]")];
  const wizardItems = [...get("register-stepper").querySelectorAll("li")];
  const wizardNames = ["Students", "Report fields", "Layout", "Templates"];
  let activeWizardStep = 1;
  const leavingDate = (record) => record.leavingDate || record.withdrawalDate || record.transferDate;
  const valueFor = (record, key) => ({
    name: studentName, status, leavingDate
  }[key]?.(record) ?? record[key] ?? "");
  const yearKey = (year) => String(year ?? "").replace(/[\s–—]/g, (char) => char.trim() ? "-" : "");
  const displayYear = (year) => year.replace("-", " – ");
  const registerSections = ["A", "B", "C"];
  const demoClassNames = "I|II|III|IV|V|VI|VII|VIII|IX|X".split("|");
  const demoFirstNames = ["Aarav", "Mira", "Kabir", "Anaya", "Ishaan", "Tara", "Vihaan", "Diya", "Arjun", "Nila"];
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

  function createDemoRecords(year) {
    const startYear = Number(year.slice(0, 4)) || 2026;
    const statuses = ["active", "active", "active", "withdrawn", "transferred"];
    const bloodGroups = ["O+", "A+", "B+", "AB+"];
    return demoClassNames.flatMap((className, classIndex) => registerSections.map((section, sectionIndex) => {
      const serial = classIndex * registerSections.length + sectionIndex + 1;
      const status = statuses[(serial - 1) % statuses.length];
      const month = String(4 + (classIndex % 8)).padStart(2, "0");
      const day = String(3 + sectionIndex * 7).padStart(2, "0");
      const birthYear = startYear - 6 - classIndex;
      const guardian = `Demo Guardian ${String(serial).padStart(2, "0")}`;
      const category = classIndex < 5 ? "Primary School" : classIndex < 8 ? "Middle School" : "High School";
      return {
        serial,
        year,
        className,
        section,
        firstName: demoFirstNames[(serial - 1) % demoFirstNames.length],
        middleName: "",
        lastName: "Sample",
        admissionNo: `DEMO-${startYear}-${String(serial).padStart(3, "0")}`,
        registrationNo: `SAMPLE-${String(serial).padStart(3, "0")}`,
        gender: serial % 2 ? "Female" : "Male",
        status,
        admissionDate: `${startYear}-${month}-${day}`,
        leavingDate: status === "active" ? "" : `${startYear + 1}-01-15`,
        studentCategory: category,
        rollNo: String(sectionIndex + 1),
        house: ["Ruby", "Sapphire", "Emerald"][sectionIndex],
        transport: "School bus",
        previousSchool: "Demo Primary School",
        birthDate: `${birthYear}-06-${String(5 + sectionIndex).padStart(2, "0")}`,
        bloodGroup: bloodGroups[(serial - 1) % bloodGroups.length],
        father: guardian,
        fatherMobile: "0000000000",
        mother: `Demo Parent ${String(serial).padStart(2, "0")}`,
        motherMobile: "0000000000",
        motherEmail: `parent-${serial}@example.test`,
        guardian,
        guardianMobile: "0000000000",
        mobile: "0000000000",
        email: `student-${serial}@example.test`,
        emergencyContact: "0000000000",
        residential: "1 Demo Lane",
        permanent: "1 Demo Lane",
        city: "Demo City",
        state: "Demo State",
        country: "India",
        postalCode: "000000"
      };
    }));
  }

  function renderWizardStep() {
    wizardPanels.forEach((panel) => {
      panel.hidden = Number(panel.dataset.wizardStep) !== activeWizardStep;
    });
    wizardItems.forEach((item, index) => {
      if (index + 1 === activeWizardStep) item.setAttribute("aria-current", "step");
      else item.removeAttribute("aria-current");
      item.dataset.complete = String(index + 1 < activeWizardStep);
    });
    get("register-back").disabled = activeWizardStep === 1;
    get("register-next").hidden = activeWizardStep === wizardNames.length;
    get("register-final-actions").hidden = activeWizardStep !== wizardNames.length;
    get("register-step-copy").textContent = `Step ${activeWizardStep} of ${wizardNames.length}: ${wizardNames[activeWizardStep - 1]}`;
    get("register-step-error").hidden = true;

  }

  function element(tag, content) {
    const node = document.createElement(tag);
    if (content !== undefined) node.textContent = content;
    return node;
  }

  function populate(id, values, label = (value) => value) {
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
    return tests;
  }

  function renderChoices(group) {
    const list = get(group + "-list");
    const fragment = document.createDocumentFragment();
    const checked = groups[group];
    const query = control("field-query").trim().toLocaleLowerCase();
    let visibleCount = 0;
    for (const [key, label, count] of choices[group]) {
      const item = element("label");
      item.className = group === "sections" ? "choice-item register-section-option" : "choice-item";
      item.hidden = group === "fields" && !label.toLocaleLowerCase().includes(query);
      if (!item.hidden) visibleCount++;
      const input = element("input");
      input.type = "checkbox";
      input.dataset.choice = group;
      input.value = key;
      input.checked = checked.has(key);
      if (group === "sections") {
        const copy = element("span", label);
        copy.append(element("small", `${count} ${count === 1 ? "match" : "matches"}`));
        item.append(input, copy);
      } else {
        item.append(input, element("span", group === "classes" || count === undefined ? label : `${label} · ${count}`));
      }
      fragment.append(item);
    }
    if (!visibleCount) {
      const message = group === "sections"
        ? groups.classes.size ? "No sections are configured or recorded for the selected classes." : "Select a class to choose from the available sections."
        : group === "fields" && query ? "No fields match your search." : "No choices available.";
      const empty = element("p", message);
      empty.className = "register-choice-empty";
      fragment.append(empty);

      if (group === "sections" && !groups.classes.size) {
        const catalog = element("ul");
        catalog.className = "register-section-catalog";
        catalog.setAttribute("aria-label", "Available sections");
        catalog.append(...registerSections.map((name) => element("li", `Section ${name}`)));
        fragment.append(catalog);
      }
    }
    if (group === "sections") {
      form.querySelector('[data-all="sections"]').disabled = !choices.sections.length;
      form.querySelector('[data-clear="sections"]').disabled = !checked.size;
    }
    const scroll = list.scrollTop;
    const focused = document.activeElement;
    list.replaceChildren(fragment);
    list.scrollTop = scroll;
    if (focused?.dataset.choice === group) {
      [...list.querySelectorAll("input")].find((input) => input.value === focused.value)?.focus({ preventScroll: true });
    }
    const count = get(group === "classes" ? "class-count" : group === "sections" ? "section-count" : "field-count");
    count.textContent = `${checked.size} selected`;
  }

  function refresh() {
    const year = control("academic-year");
    const yearRecords = year ? records.filter((record) => yearKey(record.year) === year) : [];
    const classNames = [...new Set([...options.classes(), ...yearRecords.map((record) => record.className)].filter(Boolean))].sort(compareClass);
    for (const name of groups.classes) {
      if (!classNames.includes(name)) groups.classes.delete(name);
    }
    const statuses = ["Active", "Withdrawn", "Transferred", "Deactivated", "Left (unspecified)"];
    populate("status", new Set([...statuses, ...yearRecords.map(status)].filter(Boolean)));
    for (const [id, key] of [["gender", "gender"], ["category", "studentCategory"]]) {
      populate(id, [...new Set(yearRecords.map((record) => record[key]).filter(Boolean))].sort(collator.compare));
    }
    const tests = filterTests();
    const classCounts = new Map();
    const sectionCounts = new Map();
    const availableSections = new Map();
    for (const className of groups.classes) {
      for (const section of registerSections) {
        availableSections.set(sectionKey({ className, section }), [className, section]);
      }
    }
    const matching = [];
    const matchAny = control("logic") === "or";
    for (const record of yearRecords) {
      const key = sectionKey(record);
      const matches = !tests.length || (matchAny
        ? tests.some(({ match }) => match(record))
        : tests.every(({ match }) => match(record)));
      if (!matches) continue;
      classCounts.set(record.className, (classCounts.get(record.className) || 0) + 1);
      sectionCounts.set(key, (sectionCounts.get(key) || 0) + 1);
      if (groups.classes.has(record.className)) matching.push(record);
    }
    const sections = [...availableSections].sort(([, a], [, b]) => compareClass(a[0], b[0]) || collator.compare(a[1], b[1]));
    for (const key of groups.sections) {
      if (!availableSections.has(key)) groups.sections.delete(key);
    }
    rows = groups.sections.size ? matching.filter((record) => groups.sections.has(sectionKey(record))) : matching;
    get("register-sidebar-year").textContent = year ? displayYear(year) : ready ? "Select a year" : "Loading…";
    choices = {
      classes: classNames.map((name) => [name, name, classCounts.get(name) || 0]),
      sections: sections.map(([key, [name, section]]) => [
        key, groups.classes.size === 1 ? `Section ${section}` : `Class ${name} · ${section}`, sectionCounts.get(key) || 0
      ]),
      fields: [...Object.keys(defaults), ...custom.keys()].map((key) => [key, fieldLabel(key)])
    };
    for (const key of Object.keys(choices)) renderChoices(key);
    get("class-total").textContent = classNames.length;
    get("field-total").textContent = choices.fields.length;
    get("match-count").textContent = ready ? `${rows.length.toLocaleString()} matching student records` : "Loading student records…";
  }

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
      row.append(element("strong", fieldLabel(key)));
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
  }

  function wizardStepIssue() {
    if (activeWizardStep === 1) {
      if (!ready) return "Student records are still loading. Please wait a moment and try again.";
      if (!control("academic-year")) return "Choose an academic year to continue.";
      if (!groups.classes.size) return "Select at least one class to continue.";
    }
    if (activeWizardStep === 2 && ![...groups.fields].some((key) => !column(key).hidden)) {
      return "Select at least one visible report field to continue.";
    }
    return "";
  }

  function advanceWizardStep() {
    const issue = wizardStepIssue();
    if (issue) {
      const error = get("register-step-error");
      error.textContent = issue;
      error.hidden = false;
      error.focus({ preventScroll: true });
      return false;
    }
    if (activeWizardStep < wizardNames.length) {
      activeWizardStep += 1;
      renderWizardStep();
    }
    return true;
  }

  get("register-back").addEventListener("click", () => {
    if (activeWizardStep > 1) {
      activeWizardStep -= 1;
      renderWizardStep();
    }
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
    if (settings.slice(0, 10).includes(target.id) || group) refresh();
  });

  get("student-query").addEventListener("input", refresh);
  get("field-query").addEventListener("input", () => renderChoices("fields"));
  get("clear-search").onclick = () => {
    get("student-query").value = "";
    get("student-query").focus();
    refresh();
  };
  for (const button of form.querySelectorAll("[data-all], [data-clear]")) {
    button.onclick = () => {
      const group = button.dataset.all || button.dataset.clear;
      if (button.dataset.clear) {
        if (!groups[group].size || !window.confirm("Clear this selection?")) return;
        groups[group].clear();
      } else {
        for (const [key] of choices[group]) groups[group].add(key);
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
      settings: Object.fromEntries(settings.map((id) => [id, id === "show-logo" ? get(id).checked : control(id)])),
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
    groups.sections = new Set(data.groups.sections.map((key) => {
      const [className, section] = JSON.parse(key);
      return sectionKey({ className, section });
    }));
    groups.fields = new Set([...groups.fields].filter(fieldLabel));
    get("academic-year").value = data.settings["academic-year"];
    refresh();
    for (const id of settings) {
      if (id === "show-logo") get(id).checked = data.settings[id];
      else get(id).value = data.settings[id];
    }
    refresh();
    renderColumns();
  }

  function read(key) {
    return JSON.parse(localStorage.getItem("vaps.register." + key) || "[]");
  }

  function write(key, value) {
    localStorage.setItem("vaps.register." + key, JSON.stringify(value));
  }

  function refreshTemplates() {
    const templates = read("templates");
    populate("templates", templates.map(({ id }) => id), (id) => templates.find((item) => item.id === id).name);
  }

  get("templates").onchange = () => {
    try {
      get("template-name").value = read("templates").find(({ id }) => id === control("templates"))?.name || "";
    } catch {
      message("Saved templates are unavailable.");
    }
  };
  for (const action of ["load", "save", "update", "delete"]) {
    get(action + "-template").onclick = () => {
      try {
        const templates = read("templates");
        const index = templates.findIndex(({ id }) => id === control("templates"));
        const name = control("template-name").trim();
        if (action !== "save" && index === -1) return message("Select a saved template.");
        if (action === "load") {
          const data = templates[index].data;
          if (data.groups.sections.some((key) => !registerSections.includes(normalizeSection(JSON.parse(key)[1])))) {
            return message("This template includes sections outside A, B and C. Select the supported sections and update the template.");
          }
          load(data);
          return message("Template loaded.");
        }
        if (action === "delete") {
          if (!window.confirm("Delete this template from this browser?")) return;
          templates.splice(index, 1);
        } else {
          if (!name) return message("Enter a template name.");
          const id = action === "save" ? crypto.randomUUID() : templates[index].id;
          templates.splice(action === "save" ? templates.length : index, Number(action === "update"), { id, name, data: snapshot() });
          write("templates", templates);
          refreshTemplates();
          get("templates").value = id;
          return message("Template saved.");
        }
        write("templates", templates);
        refreshTemplates();
        get("template-name").value = "";
        message("Template deleted.");
      } catch {
        message("The template action could not be completed.");
      }
    };
  }

  function history(action) {
    try {
      const entries = read("history");
      if (action) {
        entries.unshift({ action, at: new Date().toISOString(), year: report.year, count: report.count });
        write("history", entries.slice(0, 50));
      }
      get("register-history").replaceChildren(...entries.slice(0, 50).map(({ action, at, year, count }) =>
        element("li", `${new Date(at).toLocaleString()} · ${action} · ${year} · ${count} records`)));
      return true;
    } catch {
      get("register-history").replaceChildren(element("li", "Local report history is unavailable."));
      return false;
    }
  }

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
    for (const { group, values } of data.rows) {
      if (data.group && group !== previousGroup) {
        if (previousGroup !== undefined) body = table.createTBody();
        const label = element("th", group || "Unspecified");
        label.colSpan = data.fields.length;
        label.scope = "rowgroup";
        body.insertRow().append(label);
        previousGroup = group;
      }
      const row = body.insertRow();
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
        } else cell.textContent = value;
      });
    }
    get("preview-table").replaceChildren(data.count ? table : element("p", "No student records match the selected filters."));
  }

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
      return message("The end of each date range must be on or after its start.");
    }
    const fields = [...groups.fields].filter((key) => !column(key).hidden)
      .map((key) => ({ key, ...column(key), heading: column(key).heading.trim() || fieldLabel(key) }));
    if (!groups.classes.size || !fields.length) return message("Select one or more classes and at least one visible report field.");
    form.inert = true;
    form.setAttribute("aria-busy", "true");
    message("Preparing preview…");
    try {
      await new Promise((resolve) => setTimeout(resolve, 40));
      const group = control("group");
      const sort = control("sort");
      const direction = control("order") === "desc" ? -1 : 1;
      const sorted = [...rows].sort((a, b) => (group ? sortable(a, b, group) || String(valueFor(a, group)).localeCompare(String(valueFor(b, group))) : 0) || sortable(a, b, sort) * direction);
      const year = control("academic-year");
      const filters = filterTests();
      const sectionLabels = choices.sections.filter(([key]) => groups.sections.has(key)).map(([, label]) => label);
      const filterSummary = [
        `Classes: ${[...groups.classes].sort(compareClass).join(", ")}`,
        `Sections: ${sectionLabels.join(", ") || "All"}`,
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
      releasePhotos();
      renderTable(report);
      get("report-logo").hidden = !get("show-logo").checked;
      get("preview-title").textContent = report.title;
      get("preview-school").textContent = report.school;
      get("preview-year").textContent = displayYear(year);
      get("preview-meta").textContent = `${report.count.toLocaleString()} records${report.date ? " · " + report.date : ""}${report.isDemoData ? " · Demo data" : ""}`;
      get("preview-filters").textContent = filterSummary;
      get("preview-signatory").textContent = report.signatory ? "Authorised signatory · " + report.signatory : "";
      get("register-print-layout").textContent = `@page { size: A4 ${control("layout") === "Portrait" ? "portrait" : "landscape"}; margin: 12mm; }`;
      preview.querySelectorAll("[data-export]").forEach((button) => { button.disabled = !report.count; });
      get("export-message").textContent = history("Preview created") ? "" : "Preview created. Local history is unavailable.";
      form.hidden = true;
      preview.hidden = false;
      message("");
      get("preview-title").focus();
    } catch {
      releasePhotos();
      message("The preview could not be created. Try again.");
    } finally {
      form.removeAttribute("aria-busy");
      form.inert = false;
    }
  });

  get("edit-config").onclick = () => {
    preview.hidden = true;
    form.hidden = false;
    get("preview-table").replaceChildren();
    releasePhotos();
    report = undefined;
    get("preview-button").focus();
  };

  function exportRows() {
    const result = [[report.title], [report.school],
      ...(report.isDemoData ? [["DEMO DATA — sample records, not official student data"]] : []),
      ["Academic Year", displayYear(report.year)],
      [`${report.count} records`, report.date], [report.filterSummary], [],
      [...report.fields.map(({ heading }) => heading)]];
    let previousGroup;
    for (const { group, values } of report.rows) {
      if (report.group && group !== previousGroup) {
        result.push([group || "Unspecified"]);
        previousGroup = group;
      }
      result.push(values.map((value) => value instanceof Blob ? "Photograph available in preview and print" : value));
    }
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
    const buttons = [...preview.querySelectorAll("button")];
    const output = get("export-message");
    buttons.forEach((button) => { button.disabled = true; });
    preview.setAttribute("aria-busy", "true");
    output.textContent = "Preparing report…";
    try {
      await new Promise((resolve) => setTimeout(resolve, 40));
      if (type === "print" || type === "pdf") {
        const images = [...get("preview-table").querySelectorAll("img")];
        await Promise.allSettled(images.map((img) => {
          img.loading = "eager";
          return img.decode();
        }));
        window.print();
        output.textContent = type === "pdf" ? "Choose Save as PDF in the print dialog." : "Print dialog opened.";
      } else {
        const values = exportRows();
        const blob = type === "xlsx" ? window.createAcademicYearWorkbook(values, "Admission Register") :
          new Blob(["\uFEFF", values.map((row) => row.map(csvCell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" });
        download(blob, type);
        output.textContent = `${type === "xlsx" ? "Excel" : "CSV"} download started.`;
      }
      if (!history(type === "print" || type === "pdf" ? "Print dialog requested" : type.toUpperCase() + " download requested")) {
        output.textContent += " Local history is unavailable.";
      }
    } catch {
      output.textContent = "The export failed. Try again or choose another format.";
    } finally {
      preview.removeAttribute("aria-busy");
      buttons.forEach((button) => { button.disabled = false; });
    }
  });

  const initialYear = () => options.years().map(yearKey).find(Boolean) || get("academic-year").options[1]?.value || "";
  form.onreset = (event) => {
    if (!window.confirm("Reset the current report configuration?")) return event.preventDefault();
    setTimeout(() => {
      for (const set of Object.values(groups)) set.clear();
      config.clear();
      custom.clear();
      activeWizardStep = 1;
      renderWizardStep();
      get("academic-year").value = initialYear();
      refresh();
      renderColumns();
      message("Configuration reset.");
    }, 0);
  };

  if (window.lucide) window.lucide.createIcons();
  get("register-year-link").onclick = () => {
    if (!preview.hidden) get("edit-config").click();
    get("academic-year").focus();
  };
  refresh();
  history();
  try { refreshTemplates(); } catch { message("Saved templates are unavailable."); }
  window.AdmissionRecords.readRecords().then((saved) => {
    const optionYears = options.years().map(yearKey).filter(Boolean);
    demoData = saved.length === 0;
    records = demoData ? createDemoRecords(optionYears[0] || "2026-2027") : saved;
    if (demoData) {
      groups.classes.add("I");
      ["name", "admissionNo", "className", "section", "gender", "status"].forEach((key) => groups.fields.add(key));
    }
    const years = [...new Set([...optionYears, ...records.map(({ year }) => yearKey(year))])].filter(Boolean).sort().reverse();
    const yearSelect = get("academic-year");
    yearSelect.options[0].textContent = years.length ? "Select academic year" : "No academic years available";
    populate("academic-year", years, displayYear);
    yearSelect.disabled = !years.length;
    get("academic-year").value = initialYear();
    get("demo-data-badge").hidden = !demoData;
    ready = true;
    get("preview-button").disabled = !years.length;
    refresh();
    if (demoData) renderColumns();
  }).catch(() => {
    get("academic-year").options[0].textContent = "Academic years unavailable";
    get("register-sidebar-year").textContent = "Unavailable";
    get("match-count").textContent = "Student records could not be loaded. Reload the page to try again.";
  });
})();
