// Turns every module in the sidebar "Modules" list into a click-to-open dropdown of that module's pages.
// Used by System Overview (its own sidebar) and every page that loads workspace-header.js.
(() => {
  const script = document.currentScript;
  const siteRoot = new URL("./", script?.src || window.location.href);

  if (!document.querySelector("link[data-module-menu]")) {
    const style = document.createElement("link");
    style.rel = "stylesheet";
    style.href = new URL("workspace-module-menu.css?v=tree-3", siteRoot).href;
    style.dataset.moduleMenu = "";
    document.head.append(style);
  }

  /* ---------- Module catalogue (matches System Overview → Modules) ---------- */
  const preconfiguration = [
    ["Master Configuration", "Core master data", "settings", "lavender"],
    ["General Configuration", "System preferences", "sliders-horizontal", "blue"],
    ["Transaction Numbering", "Number formats", "hash", "amber"],
    ["Admission Standard", "Admission policies", "graduation-cap", "mint"],
    ["Fee Standard", "Fee heads and rules", "coins", "gold"],
    ["Exam Standard", "Grading and patterns", "clipboard-check", "rose"],
    ["Payroll Standard", "Salary structure", "wallet-cards", "cobalt"]
  ];

  const catalog = {
    preadmission: [
      ["Interview Schedule", ["Oral Test Schedule", "Written Test Schedule"]],
      ["Marks Entry", ["Oral Test Marks", "Written Test Marks"]],
      ["Preadmission Status", ["Status"]],
      ["Reports", ["Prospectus Report", "Student Count Report", "Schedule Report", "Registrationreport", "Pre Month End Report"]],
      ["Application Form", ["Pre Admission Form", "Preadmission Online Payment", "Bmc Pu Application Form"]],
      ["Document View", ["Document View"]]
    ],
    admission: [
      ["Masters", ["Academic Year", "Master Class", "Master Source", "Master Section", "Master Class Category", "Master Reference",
        "Master Category", "Master Document", "Import", "Active Deactive Students", "Section Allotment", "Class Teacher Mapping",
        "Master Activities", "Caste Category", "Master Caste", "Master Religion"]],
      ["Admission Form", ["Student Admission Form"]],
      ["Attendance Entry", ["Attendance Entry Type", "Attendance Login Privileges"]],
      ["Student TC", ["Student TC", "Student TC Cancel"]],
      ["Reports", ["Student Search", "Student Birthday", "Classwise Daily Attendance", "Admission Register", "Date Of Birth Certificate",
        "Study Certificate", "Student Attendance Report", "Student Yearly Attendance", "100% Attendance Report", "Overall Daily Attendance",
        "Categorywise Attendance", "Class Wise Student Details", "Student TC Report", "Class Teacher Report", "Smart Card Details"]],
      ["Configuration", ["User Password Creation", "General SMS"]]
    ],
    fees: [
      ["Masters", ["Fee Head", "Fee Installments", "Fee Terms", "Fee Class Category", "Custom Fee Group", "Yearly Group Head Map",
        "Fee Amount Entry", "Student Fee Group Map", "Master Fine Slab", "Fee Master Concession", "Payment Details", "Fee User Group Login Privilege"]],
      ["Transaction", ["Fee Transaction", "Fee Refundables", "Cheque Bounce", "Fee Master Concession", "Fee Opening Balance",
        "Fee Preadmission Transaction", "Fee Adjustment", "Fee Waived Off"]],
      ["Reports", ["Fee Student Concession", "Fee Monthend Report", "Fee Refund Report", "Fee Demand Register Report", "Fee Details Report"]]
    ],
    exam: [
      ["Master", ["Exam Master", "Exam Master Category", "Sub Exam Master", "Subject Master", "Master Grade", "Master Subject Group"]],
      ["Exam Mapping", ["Student Mapping", "Category Subject Mapping", "Exam Subject Wizard", "Exam Login Privileges", "Promotion", "Subject Group Mapping"]],
      ["Marks Calculation", ["Calculation", "Promotion Calculation"]],
      ["Reports", ["Exam Cumulative Report", "Cumulative Reports", "Exam Month End Report", "BIS Progress Card Report"]]
    ],
    hrms: [
      ["Master", ["Master Bank", "Master Course", "Marital Status", "Master Gender", "Earning And Deduction", "Professional Tax",
        "Leave Year", "Employee Category", "Master Loan", "Group Department Designation Mapping"]],
      ["Employee Register", ["Employee Register"]],
      ["Transaction", ["Salary Calculation", "Mass Updation", "Salary Advance", "Employee Loan", "Employee Salary Details"]],
      ["Report", ["Salary Statement", "Salary Slip", "Employee Contribution", "Employee Strength", "ESI Report", "Head Wise Report",
        "Bank Cash Report", "Employee Profile", "Employee Service Report", "Salary Certificate", "BGHS Salary Cumulative",
        "EPF Contribution", "PF Challan", "Form 10", "Form 5", "PF Form 6A", "PF Form 3A", "HRMS Monthend Report",
        "Employee Salary Slip", "Employee Offer Letter"]]
    ],
    "front-office": [
      ["Master", ["Master Holiday", "Shift Setting Master", "Employee Shift Mapping"]],
      ["Reports", ["Holiday Report", "Employee Monthly Report", "Employee Log Report", "Employee Late In / Early Out Report",
        "Employee In/Out Report", "Employee Yearly Report", "Employee Absent Report"]]
    ],
    "leave-management": [
      ["Leave Management", ["Master Leave", "Leave Transaction", "Leave Details", "Leave Opening Balance", "Leave Report",
        "Leave Transfer", "Admin Leave Apply", "Leave Authorization"]]
    ],
    upload: [["Notice Board", ["Notice Board"]]],
    "time-table": [
      ["Master", ["Category Class Mapping", "Category Category TT", "Break Time Setting", "Period Allocation", "Staff Abbreviation",
        "Subject Abbreviation", "Period Time Setting", "Building", "Period Distribution", "Masterday"]],
      ["Constraints", ["Consecutive", "Bifurcation Constraints", "Lab", "Subject Restriction", "Fixing Period"]],
      ["Transaction", ["Timetable Generation", "Staff Replacement In Unallocated Period", "Staff Replacement In Their Timetable",
        "Staff Replacement From Existing To New", "Deputation", "Manual Period Insertion", "Staff Period Transform"]],
      ["Report", ["Staffwise Report", "Classwise Report", "Subjectwise Report", "Consolidated Report"]]
    ],
    coe: [["Master", ["COE"]], ["Reports", ["COE Month End Report"]]],
    birthday: [["Birthday Report", ["Birthday Report"]]],
    sports: [["Reports", ["Topper List Report"]]],
    "online-exam": [
      ["Masters", ["Master Questions", "Exam Question Mapping"]],
      ["Transaction", ["Answer Paper Correction", "Online Exam Publish To Student"]],
      ["Report", ["School Online Exam Report"]]
    ],
    library: [
      ["Master", ["Lib Master", "Master Department", "Subject", "Master Accessories", "Master Library", "Rack Details", "Master Author", "Master Time Slab"]],
      ["Transaction", ["Book Register", "Book Transaction", "Circulation Parameter"]],
      ["Report", ["Circulation Report", "Rack Report", "Book Arrival Report", "Available Books Report", "Purchase Donate Report", "Transaction Count Report"]]
    ],
    transport: [
      ["Master", ["Transport Master Area", "Transport Master Driver", "Transport Master Fuel Type", "Transport Master Location",
        "Transport Master Route", "Transport Master Vehicle", "Transport Master Vehicle Type", "Transport Master Session", "Transport Schedule"]],
      ["Transaction", ["Transport Student Route Mapping", "Transport Route Location Mapping", "Transport Approve", "Vehicle Route Mapping", "Vehicle Driver Mapping"]],
      ["Reports", ["Transport Approval Report", "Consolidated Bus Route Report", "Student Route Mapping Report"]]
    ],
    lms: [["Schedule", ["Meeting Schedule", "Staff Meeting Profile"]]],
    "ai-edge": [["AI Tools", ["AI Question Paper Generator", "AI Notemaker", "AI Performance Analysis", "AI Doubt Resolver"]]]
  };

  // Pages that exist, relative to the site root.
  const routes = {
    "pre-configuration": {
      "Master Configuration": "Modules/Preconfiguration/Master/master.html",
      "General Configuration": "Modules/Preconfiguration/General/general.html",
      "Transaction Numbering": "Modules/Preconfiguration/Transaction%20Numbering/TN.html",
      "Admission Standard": "Modules/Preconfiguration/Admission%20Standard/admission.html",
      "Fee Standard": "Modules/Preconfiguration/Fee%20Standard/fee.html",
      "Exam Standard": "Modules/Preconfiguration/Exam%20Standard/exam.html",
      "Payroll Standard": "Modules/Preconfiguration/Payroll/payroll.html"
    },
    preadmission: {
      "Oral Test Schedule": "Modules/Preadmission/Interview%20Schedule/Oral/oral.html",
      "Oral Test Marks": "Modules/Preadmission/Marks%20entry/oral/oral.html",
      "Written Test Marks": "Modules/Preadmission/Marks%20entry/written/written.html",
      "Status": "Modules/Preadmission/Preadmission%20Status/status.html",
      "Student Count Report": "Modules/Preadmission/Student%20Count/studentcount.html",
      "Schedule Report": "Modules/Preadmission/Reports/Schedule%20Reports/SR.html",
      "Registrationreport": "Modules/Preadmission/Reports/Registration%20Report/registrationreport.html",
      "Pre Month End Report": "Modules/Preadmission/Reports/Pre-Month%20end%20report/PMER.html"
    },
    admission: {
      "Academic Year": "Modules/Admission/Masters/academic-year.html",
      "Master Class": "Modules/Admission/Masters/master-class.html",
      "Master Source": "Modules/Admission/Masters/master-source.html",
      "Master Section": "Modules/Admission/Masters/master-section.html",
      "Master Class Category": "Modules/Admission/Masters/master-class-category.html",
      "Master Reference": "Modules/Admission/Masters/master-reference.html",
      "Master Category": "Modules/Admission/Masters/master-category.html",
      "Master Document": "Modules/Admission/Masters/master-document.html",
      "Import": "Modules/Admission/Masters/import.html",
      "Active Deactive Students": "Modules/Admission/Masters/active-deactive-students.html",
      "Section Allotment": "Modules/Admission/Masters/section-allotment.html",
      "Class Teacher Mapping": "Modules/Admission/Masters/class-teacher-mapping.html",
      "Master Activities": "Modules/Admission/Masters/master-activities.html",
      "Caste Category": "Modules/Admission/Masters/caste-category.html",
      "Master Caste": "Modules/Admission/Masters/master-caste.html",
      "Master Religion": "Modules/Admission/Masters/master-religion.html",
      "Student Admission Form": "Modules/Admission/Forms/student-admission.html",
      "Attendance Entry Type": "Modules/Admission/Attendance/attendance-entry-type.html",
      "Attendance Login Privileges": "Modules/Admission/Attendance/attendance-login-privileges.html",
      "Student TC": "Modules/Admission/StudentTC/student-tc.html",
      "Student TC Cancel": "Modules/Admission/StudentTC/student-tc-cancel.html",
      "Student Search": "Modules/Admission/Reports/student-search.html",
      "Student Birthday": "Modules/Admission/Reports/student-birthday.html",
      "Admission Register": "Applications/html%20%26%20css%20files/application.html",
      "Date Of Birth Certificate": "Modules/Admission/Reports/date-of-birth-certificate.html",
      "Study Certificate": "Modules/Admission/Reports/study-certificate.html",
      "Student Attendance Report": "Modules/Admission/Reports/student-attendance-report.html",
      "Student Yearly Attendance": "Modules/Admission/Reports/student-yearly-attendance.html",
      "100% Attendance Report": "Modules/Admission/Reports/percentage-attendance.html",
      "Overall Daily Attendance": "Modules/Admission/Reports/overall-daily-attendance.html",
      "Categorywise Attendance": "Modules/Admission/Reports/categorywise-attendance.html",
      "Class Wise Student Details": "Modules/Admission/Reports/class-wise-student-details.html"
    },
    transport: {
      "Transport Master Area": "Modules/Transport/Master/master-area.html",
      "Transport Master Driver": "Modules/Transport/Master/master-driver.html",
      "Transport Master Fuel Type": "Modules/Transport/Master/master-fuel-type.html",
      "Transport Master Location": "Modules/Transport/Master/master-location.html",
      "Transport Master Route": "Modules/Transport/Master/master-route.html",
      "Transport Master Vehicle": "Modules/Transport/Master/master-vehicle.html",
      "Transport Master Vehicle Type": "Modules/Transport/Master/master-vehicle-type.html",
      "Transport Master Session": "Modules/Transport/Master/master-session.html",
      "Transport Schedule": "Modules/Transport/Master/transport-schedule.html"
    },
    "ai-edge": {
      "AI Question Paper Generator": "Modules/AI%20Edge/Tools/question-paper.html",
      "AI Notemaker": "Modules/AI%20Edge/Tools/notemaker.html",
      "AI Performance Analysis": "Modules/AI%20Edge/Tools/performance-analysis.html",
      "AI Doubt Resolver": "Modules/AI%20Edge/Tools/doubt-resolver.html"
    }
  };

  const tones = ["lavender", "amber", "mint", "blue", "rose", "gold", "cobalt"];
  const categoryIcon = (title) => {
    const name = title.toLocaleLowerCase();
    const match = [
      ["master", "database"], ["transaction", "arrow-left-right"], ["report", "chart-column"], ["form", "file-pen-line"],
      ["schedule", "calendar-clock"], ["marks", "calculator"], ["calculation", "calculator"], ["status", "badge-check"],
      ["attendance", "calendar-check"], ["tc", "file-output"], ["configuration", "settings"], ["mapping", "git-merge"],
      ["constraint", "lock"], ["register", "notebook-pen"], ["document", "file-search"], ["notice", "megaphone"],
      ["birthday", "cake"], ["ai", "sparkles"], ["leave", "calendar-off"]
    ].find(([word]) => name.split(/\s+/).includes(word) || name.startsWith(word));
    return match?.[1] || "layout-grid";
  };

  const currentPath = decodeURIComponent(window.location.pathname).toLocaleLowerCase();
  const menus = new Set();

  function buildItem(moduleKey, title, note, icon, tone, index) {
    // Pre Configuration: only Master Configuration is open for now; the rest show "Soon".
    const open = moduleKey !== "pre-configuration" || title === "Master Configuration";
    const path = open ? routes[moduleKey]?.[title] : undefined;
    const item = document.createElement("li");
    item.style.setProperty("--i", Math.min(index, 14));
    const node = document.createElement(path ? "a" : "span");
    node.className = "module-menu-item";
    node.dataset.tone = tone;
    node.dataset.search = title.toLocaleLowerCase();
    let active = false;
    if (path) {
      const href = new URL(path, siteRoot);
      node.href = href.href;
      active = currentPath.endsWith(decodeURIComponent(href.pathname).toLocaleLowerCase());
      if (active) node.setAttribute("aria-current", "page");
    } else {
      node.classList.add("is-soon");
      node.setAttribute("aria-disabled", "true");
      node.title = `${title} – page coming soon`;
    }
    node.innerHTML = `<span class="module-menu-icon"><i data-lucide="${icon}" aria-hidden="true"></i></span>`
      + `<span class="module-menu-copy"><strong></strong>${note ? "<small></small>" : ""}</span>`
      + (path ? `<i class="module-menu-arrow" data-lucide="arrow-right" aria-hidden="true"></i>` : `<em class="module-menu-soon">Soon</em>`);
    node.querySelector("strong").textContent = title;
    if (note) node.querySelector("small").textContent = note;
    item.append(node);
    return { item, active };
  }

  // On a module page, make sure the sidebar Modules list itself is open so the dropdown is visible.
  function revealModulesList(wrapper) {
    const list = wrapper.closest(".sidebar-modules");
    const toggle = list && document.querySelector(`[aria-controls="${list.id}"]`);
    if (!list || !list.hidden) return;
    const shell = document.querySelector(".app-shell");
    if (shell?.classList.contains("sidebar-collapsed")) return;
    list.hidden = false;
    toggle?.setAttribute("aria-expanded", "true");
    requestAnimationFrame(() => wrapper.scrollIntoView({ block: "nearest" }));
  }

  function markModuleSoon(link) {
    if (link.classList.contains("is-soon")) return;
    if (link.hasAttribute("href")) link.dataset.soonHref = link.getAttribute("href");
    link.removeAttribute("href");
    link.removeAttribute("aria-current");
    link.classList.add("is-soon");
    link.setAttribute("aria-disabled", "true");
    link.setAttribute("tabindex", "-1");
    link.dataset.wmOff = "";
    const label = link.textContent.trim() || "This module";
    link.title = `${label} · Coming soon`;
    const pill = document.createElement("em");
    pill.className = "nav-soon";
    pill.textContent = "Soon";
    link.append(pill);
  }

  function enhance(link) {
    const key = link.dataset.workspacePage;
    if (!key || link.closest(".module-menu")) return;
    // Only Pre Configuration is open for now; every other module is shown as "Soon".
    if (key !== "pre-configuration") {
      markModuleSoon(link);
      return;
    }

    const wrapper = document.createElement("div");
    wrapper.className = "module-menu";
    wrapper.dataset.module = key;
    link.replaceWith(wrapper);
    link.classList.add("module-menu-link");
    link.removeAttribute("aria-current");

    const panelId = `module-menu-${key}`;
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "module-menu-toggle";
    const title = link.textContent.trim();
    toggle.setAttribute("aria-controls", panelId);
    toggle.innerHTML = '<i data-lucide="chevron-down" aria-hidden="true"></i>';
    const row = document.createElement("div");
    row.className = "module-menu-row";
    row.append(link, toggle);

    const panel = document.createElement("div");
    panel.className = "module-menu-panel";
    panel.id = panelId;
    const inner = document.createElement("div");
    inner.className = "module-menu-inner";
    const card = document.createElement("div");
    card.className = "module-menu-card";
    inner.append(card);
    panel.append(inner);

    let onModulePage = false;
    let total = 0;
    let ready = 0;
    if (key === "pre-configuration") {
      const list = document.createElement("ul");
      list.className = "module-menu-list";
      preconfiguration.forEach(([name, note, icon, tone], index) => {
        const { item, active } = buildItem(key, name, note, icon, tone, index);
        onModulePage ||= active;
        list.append(item);
      });
      total = preconfiguration.length;
      ready = list.querySelectorAll("a.module-menu-item").length;
      card.append(list);
    } else {
      let index = 0;
      catalog[key].forEach(([groupTitle, tools], groupIndex) => {
        const group = document.createElement("section");
        group.className = "module-menu-group";
        const heading = document.createElement("h5");
        heading.innerHTML = `<i data-lucide="${categoryIcon(groupTitle)}" aria-hidden="true"></i><span></span><small></small>`;
        heading.querySelector("span").textContent = groupTitle;
        heading.querySelector("small").textContent = String(tools.length);
        const list = document.createElement("ul");
        list.className = "module-menu-list";
        const tone = tones[groupIndex % tones.length];
        tools.forEach((tool) => {
          const { item, active } = buildItem(key, tool, "", categoryIcon(groupTitle), tone, index++);
          onModulePage ||= active;
          if (routes[key]?.[tool]) ready += 1;
          list.append(item);
        });
        total += tools.length;
        group.append(heading, list);
        card.append(group);
      });
    }

    if (total > 10) {
      const search = document.createElement("label");
      search.className = "module-menu-search";
      search.innerHTML = '<i data-lucide="search" aria-hidden="true"></i><input type="search" autocomplete="off">';
      const input = search.querySelector("input");
      input.placeholder = `Find in ${title}…`;
      input.setAttribute("aria-label", `Find a page in ${title}`);
      const empty = document.createElement("p");
      empty.className = "module-menu-empty";
      empty.textContent = "No pages match.";
      empty.hidden = true;
      input.addEventListener("input", () => {
        const query = input.value.trim().toLocaleLowerCase();
        let shown = 0;
        card.querySelectorAll(".module-menu-group").forEach((group) => {
          let groupShown = 0;
          group.querySelectorAll(".module-menu-item").forEach((item) => {
            const match = !query || item.dataset.search.includes(query);
            item.parentElement.hidden = !match;
            groupShown += Number(match);
          });
          group.hidden = !groupShown;
          shown += groupShown;
        });
        empty.hidden = Boolean(shown);
      });
      card.prepend(search);
      card.append(empty);
    }

    const summary = document.createElement("p");
    summary.className = "module-menu-summary";
    summary.textContent = ready === total ? `${total} pages` : `${ready} of ${total} pages ready`;
    card.append(summary);

    wrapper.append(row, panel);

    // The dropdown opens and closes only on click (the module name or the chevron).
    const setOpen = (open) => {
      if (open) menus.forEach((menu) => { if (menu !== api) menu.close(); });
      wrapper.dataset.open = String(open);
      toggle.setAttribute("aria-label", `${open ? "Hide" : "Show"} ${title} pages`);
      toggle.setAttribute("aria-expanded", String(open));
      panel.inert = !open;
    };
    const api = { close: () => setOpen(false) };
    menus.add(api);
    setOpen(false);
    if (onModulePage) {
      wrapper.classList.add("is-current");
      revealModulesList(wrapper);
    }

    const flip = () => setOpen(wrapper.dataset.open !== "true");
    // Capture so the module link's own navigation does not run: the click only toggles.
    row.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1) return; // new-tab clicks still open the module
      event.preventDefault();
      event.stopPropagation();
      flip();
    }, true);
    wrapper.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || wrapper.dataset.open !== "true") return;
      setOpen(false);
      toggle.focus();
    });

    if (window.lucide) window.lucide.createIcons({ root: wrapper });
  }

  /* ---------- Sidebar sections that are not open yet ---------- */
  // Only System Overview, Applications and Modules can be opened; the rest are shown as "Soon".
  const soonSections = /\/(Students|Teachers|Reports|Fees)\//i;
  const disableSoonLinks = () => {
    document.querySelectorAll(".sidebar a.nav-item[href]").forEach((item) => {
      let path = "";
      try { path = decodeURIComponent(new URL(item.getAttribute("href"), window.location.href).pathname); } catch { return; }
      if (!soonSections.test(path)) return;
      item.dataset.soonHref = item.getAttribute("href");
      item.removeAttribute("href");
      item.classList.remove("active");
      item.classList.add("is-soon");
      item.removeAttribute("aria-current");
      item.setAttribute("aria-disabled", "true");
      item.setAttribute("tabindex", "-1");
      item.dataset.wmOff = "";
      item.removeAttribute("title");
      item.querySelectorAll(".nav-soon").forEach((pill) => pill.remove());
    });
  };
  document.addEventListener("click", (event) => {
    const item = event.target.closest?.(".sidebar :is(.nav-item, .sidebar-module-button, [data-workspace-page]).is-soon");
    if (!item) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);

  document.addEventListener("pointerover", (event) => {
    const option = event.target.closest?.(".sidebar :is(.nav-item, .sidebar-module-button, .module-menu-item, .module-menu-toggle, .profile-trigger)");
    if (!option || event.pointerType === "touch" || option.contains(event.relatedTarget)) return;
    const bounds = option.getBoundingClientRect();
    option.style.setProperty("--sidebar-ripple-x", `${event.clientX - bounds.left}px`);
    option.style.setProperty("--sidebar-ripple-y", `${event.clientY - bounds.top}px`);
  });

  const selector = ".sidebar-modules [data-workspace-page]";
  const sidebarDestinations = '.sidebar .side-nav a[href]:not(.active, .is-soon, .module-menu-link, [aria-current="page"], [href*="#"], [download], [target])';

  function prepareSidebarDestinations() {
    if (!/^https?:$/.test(location.protocol) || navigator.connection?.saveData) return;
    if (HTMLScriptElement.supports?.("speculationrules")) {
      const rules = document.createElement("script");
      rules.type = "speculationrules";
      rules.textContent = JSON.stringify({
        prerender: [{
          source: "document",
          where: { selector_matches: sidebarDestinations },
          eagerness: "immediate"
        }]
      });
      document.head.append(rules);
      return;
    }

    const prefetched = new Set();
    const prefetch = (event) => {
      const link = event.target.closest?.(sidebarDestinations);
      if (!link || link.origin !== location.origin || prefetched.has(link.href)) return;
      const hint = document.createElement("link");
      hint.rel = "prefetch";
      hint.href = link.href;
      prefetched.add(link.href);
      document.head.append(hint);
    };
    document.addEventListener("pointerover", prefetch);
    document.addEventListener("focusin", prefetch);
  }

  if (document.prerendering) {
    document.addEventListener("prerenderingchange", prepareSidebarDestinations, { once: true });
  } else {
    prepareSidebarDestinations();
  }

  const scan = () => {
    disableSoonLinks();
    document.querySelectorAll(selector).forEach(enhance);
  };
  scan();
  // The sidebars are built by other scripts; enhance the links as soon as they appear.
  const observer = new MutationObserver(scan);
  observer.observe(document.body, { childList: true, subtree: true });
  window.addEventListener("load", () => {
    scan();
    setTimeout(() => observer.disconnect(), 4000);
  });
})();
