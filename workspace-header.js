(() => {
  const currentScript = document.currentScript;
  const systemOverviewUrl = new URL("System Overview/html & css files/index.html", currentScript.src);
  if (!document.querySelector("script[data-workspace-banner-title]")) {
    const bannerTitle = document.createElement("script");
    bannerTitle.src = new URL("workspace-banner-title.js", currentScript.src).href;
    bannerTitle.dataset.workspaceBannerTitle = "";
    document.head.append(bannerTitle);
  }
  if (!document.querySelector("script[data-module-menu]")) {
    const moduleMenu = document.createElement("script");
    moduleMenu.src = new URL("workspace-module-menu.js?v=bright-nav-1", currentScript.src).href;
    moduleMenu.dataset.moduleMenu = "";
    document.head.append(moduleMenu);
  }
  if (!document.querySelector("script[data-workspace-motion]")) {
    const motion = document.createElement("script");
    motion.src = new URL("workspace-motion.js?v=7", currentScript.src).href;
    motion.dataset.workspaceMotion = "";
    document.head.append(motion);
  }
  // Banner fallback font (Gilroy is used when installed).
  if (!document.querySelector("link[data-banner-font]")) {
    const font = document.createElement("link");
    font.rel = "stylesheet";
    font.href = "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap";
    font.dataset.bannerFont = "";
    document.head.append(font);
  }
  const topbar = document.querySelector(".main-area > .topbar");

  if (!topbar) return;

  topbar.innerHTML = `
    <button class="sidebar-toggle" type="button" aria-label="Collapse sidebar" aria-expanded="true" aria-controls="app-sidebar" title="Collapse sidebar">
      <i data-lucide="panel-left-close" aria-hidden="true"></i>
    </button>
    <label class="global-search">
      <i data-lucide="search" aria-hidden="true"></i>
      <span class="global-search-field">
        <input type="search" placeholder="Search pages, modules, actions, queries..." aria-label="Search pages, modules, actions, and queries" autocomplete="off" />
      </span>
      <kbd class="global-search-kbd" aria-hidden="true">/</kbd>
    </label>
    <div class="top-actions">
      <a class="top-pill new-application-link" href="${new URL("../../Applications/html & css files/new-application.html", systemOverviewUrl).href}">
        <i data-lucide="plus" aria-hidden="true"></i><span>New Application</span>
      </a>
      <div class="intelligent-apps-dropdown">
        <button class="top-pill" id="intelligent-apps-trigger" type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="intelligent-apps-menu">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <g transform="translate(0.32 0.17)">
              <path d="M9.64 6.64C9.89 6.02 10.11 6.02 10.36 6.64L11.98 10.6C12.06 10.81 12.19 10.94 12.4 11.02L16.36 12.64C16.98 12.89 16.98 13.11 16.36 13.36L12.4 14.98C12.19 15.06 12.06 15.19 11.98 15.4L10.36 19.36C10.11 19.98 9.89 19.98 9.64 19.36L8.02 15.4C7.94 15.19 7.81 15.06 7.6 14.98L3.64 13.36C3.02 13.11 3.02 12.89 3.64 12.64L7.6 11.02C7.81 10.94 7.94 10.81 8.02 10.6L9.64 6.64Z" fill="none" stroke="#141B34" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke-miterlimit="10"/>
              <path d="M18.23 3.4C18.42 2.94 18.58 2.94 18.77 3.4L19.18 4.4C19.26 4.61 19.39 4.74 19.6 4.82L20.6 5.23C21.05 5.42 21.05 5.58 20.6 5.77L19.6 6.18C19.39 6.26 19.26 6.39 19.18 6.6L18.77 7.6C18.58 8.05 18.42 8.05 18.23 7.6L17.82 6.6C17.74 6.39 17.61 6.26 17.4 6.18L16.4 5.77C15.95 5.58 15.95 5.42 16.4 5.23L17.4 4.82C17.61 4.74 17.74 4.61 17.82 4.4L18.23 3.4Z" fill="#141B34"/>
            </g>
          </svg>
          <span>Intelligent Apps</span><i data-lucide="chevron-down" class="tiny-chevron" aria-hidden="true"></i>
        </button>
        <div class="intelligent-apps-menu" id="intelligent-apps-menu" role="menu" aria-label="Intelligent Apps">
          <div class="intelligent-apps-menu-panel">
            <button type="button" role="menuitem" data-workspace-dialog="ai-edge" aria-haspopup="dialog"><i data-lucide="bot" aria-hidden="true"></i><span>AI Edge</span></button>
            <button type="button" role="menuitem"><i data-lucide="message-circle" aria-hidden="true"></i><span>WhatsApp</span></button>
            <button type="button" role="menuitem"><i data-lucide="messages-square" aria-hidden="true"></i><span>ChatGPT</span></button>
            <button type="button" role="menuitem"><i data-lucide="languages" aria-hidden="true"></i><span>Language Translator</span></button>
            <button type="button" role="menuitem"><i data-lucide="audio-lines" aria-hidden="true"></i><span>Text-to-Speech</span></button>
            <button type="button" role="menuitem"><i data-lucide="file-text" aria-hidden="true"></i><span>PDF Converter</span></button>
            <button type="button" role="menuitem"><i data-lucide="minimize-2" aria-hidden="true"></i><span>Media Compressor</span></button>
            <button type="button" role="menuitem"><i data-lucide="scan" aria-hidden="true"></i><span>360 Degree Tour</span></button>
          </div>
        </div>
      </div>
      <button class="notification" type="button" aria-label="View notifications"><i data-lucide="bell" aria-hidden="true"></i><b hidden></b></button>
      <div class="profile-menu-container">
        <button class="profile profile-trigger" type="button" aria-label="Account profile" aria-haspopup="menu" aria-expanded="false" aria-controls="profile-dropdown">
          <span class="avatar">T</span>
          <span class="profile-trigger-copy"><strong>TBHSADMIN</strong><small>Admin</small></span>
          <i data-lucide="chevron-down" aria-hidden="true"></i>
        </button>
        <div class="profile-dropdown" id="profile-dropdown" role="region" aria-label="Profile and dashboard view">
          <section class="profile-identity"><span>IDENTITY PROFILE</span><strong>TBHSADMIN</strong><p>student@gmail.com</p><b id="dashboard-view-badge">ADMIN</b></section>
          <fieldset class="dashboard-role-switcher">
            <legend>Dashboard view</legend>
            <label><input type="radio" name="dashboard-role" value="admin"><span>Admin</span></label>
            <label><input type="radio" name="dashboard-role" value="principal"><span>Principal</span></label>
            <label><input type="radio" name="dashboard-role" value="teacher"><span>Teacher</span></label>
            <label><input type="radio" name="dashboard-role" value="accountant"><span>Accountant</span></label>
          </fieldset>
          <button class="profile-signout" type="button">Sign out <i data-lucide="log-out" aria-hidden="true"></i></button>
        </div>
      </div>
    </div>`;

  // Same sidebar icon for Applications as System Overview.
  document.querySelector('.app-shell > .sidebar a.nav-item[href$="application.html"] > [data-lucide="file-text"]')
    ?.setAttribute("data-lucide", "layout-grid");

  if (window.lucide) window.lucide.createIcons();

  const searchInput = topbar.querySelector(".global-search input");
  document.addEventListener("keydown", (event) => {
    if (event.key !== "/" || event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
    if (event.target.closest?.('input, textarea, select, [contenteditable], dialog[open]')) return;
    event.preventDefault();
    searchInput.focus();
  });

  const appShell = document.querySelector(".app-shell");
  const sidebar = document.querySelector(".app-shell > .sidebar");
  const sidebarToggle = topbar.querySelector(".sidebar-toggle");
  const sidebarStorageKey = "vaps-sidebar-collapsed";
  // The New Application page always keeps the sidebar closed (and does not overwrite the saved preference).
  const sidebarLocked = document.body.classList.contains("new-application-page");
  const setSidebarCollapsed = (collapsed, persist = true) => {
    appShell?.classList.toggle("sidebar-collapsed", collapsed);
    const modulesToggle = sidebar?.querySelector(".sidebar-modules-toggle");
    const modules = sidebar?.querySelector("#sidebar-modules");
    if (modulesToggle && modules) {
      modulesToggle.setAttribute("aria-expanded", String(!collapsed));
      modules.hidden = collapsed;
    }
    sidebarToggle.setAttribute("aria-expanded", String(!collapsed));
    sidebarToggle.setAttribute("aria-label", collapsed ? "Expand sidebar" : "Collapse sidebar");
    sidebarToggle.title = collapsed ? "Expand sidebar" : "Collapse sidebar";
    sidebarToggle.innerHTML = `<i data-lucide="${collapsed ? "panel-left-open" : "panel-left-close"}" aria-hidden="true"></i>`;
    if (window.lucide) window.lucide.createIcons({ root: sidebarToggle });
    if (persist && !sidebarLocked) { try { localStorage.setItem(sidebarStorageKey, String(collapsed)); } catch {} }
  };
  let savedSidebarState = false;
  try { savedSidebarState = localStorage.getItem(sidebarStorageKey) === "true"; } catch {}
  setSidebarCollapsed(sidebarLocked || savedSidebarState);
  if (sidebarLocked) { sidebarToggle.disabled = true; sidebarToggle.style.opacity = ".45"; sidebarToggle.style.cursor = "not-allowed"; }
  sidebarToggle.addEventListener("click", () => {
    if (sidebarLocked) return;
    setSidebarCollapsed(!appShell?.classList.contains("sidebar-collapsed"));
  });
  sidebar?.setAttribute("id", "app-sidebar");

  const moduleGroups = [
    { key: "pre-configuration", title: "Pre Configuration", icon: "settings-2", path: "/modules/preconfiguration/" },
    { key: "preadmission", title: "Preadmission", icon: "user-round-search", path: "/modules/preadmission/" },
    { key: "admission", title: "Admission", icon: "graduation-cap", path: "/modules/admission/" },
    { key: "fees", title: "Fees", icon: "wallet" },
    { key: "exam", title: "Exam", icon: "book-open-check" },
    { key: "hrms", title: "HRMS", icon: "users-round" },
    { key: "front-office", title: "Front Office", icon: "panels-top-left" },
    { key: "leave-management", title: "Leave Management", icon: "mail" },
    { key: "upload", title: "Upload", icon: "upload" },
    { key: "time-table", title: "Time Table", icon: "calendar-days" },
    { key: "coe", title: "COE", icon: "calendar-clock" },
    { key: "birthday", title: "Birthday", icon: "cake" },
    { key: "sports", title: "Sports", icon: "trophy" },
    { key: "online-exam", title: "Online Exam", icon: "monitor" },
    { key: "library", title: "Library", icon: "book-open" },
    { key: "transport", title: "Transport", icon: "bus" },
    { key: "lms", title: "LMS", icon: "presentation" },
    { key: "ai-edge", title: "AI Edge", icon: "sparkles", path: "/modules/ai%20edge/" }
  ];
  const sidebarNav = sidebar?.querySelector(".side-nav");
  let sidebarModulesToggle;
  let sidebarModules;

  if (sidebarNav && !sidebarNav.querySelector(".sidebar-modules-toggle")) {
    const currentPath = window.location.pathname.toLocaleLowerCase();
    const activeModule = moduleGroups.find((group) => group.path && currentPath.includes(group.path));
    sidebarModulesToggle = document.createElement("button");
    sidebarModulesToggle.className = "nav-item sidebar-modules-toggle";
    sidebarModulesToggle.type = "button";
    const modulesOpen = !appShell?.classList.contains("sidebar-collapsed");
    sidebarModulesToggle.setAttribute("aria-expanded", String(modulesOpen));
    sidebarModulesToggle.setAttribute("aria-controls", "sidebar-modules");
    sidebarModulesToggle.innerHTML = '<i data-lucide="layout-grid" aria-hidden="true"></i><span>Modules</span><i class="chevron" data-lucide="chevron-down" aria-hidden="true"></i>';

    sidebarModules = document.createElement("div");
    sidebarModules.className = "sidebar-modules";
    sidebarModules.id = "sidebar-modules";
    sidebarModules.hidden = !modulesOpen;
    moduleGroups.forEach((group) => {
      const link = document.createElement("a");
      link.className = "sidebar-module-button";
      link.href = new URL(`#${group.key}`, systemOverviewUrl).href;
      link.dataset.workspacePage = group.key;
      link.innerHTML = `<span class="module-nav-icon"><i data-lucide="${group.icon}" aria-hidden="true"></i></span><span class="module-nav-copy"><strong>${group.title}</strong></span>`;
      if (group === activeModule) link.setAttribute("aria-current", "page");
      sidebarModules.append(link);
    });
    sidebarNav.append(sidebarModulesToggle, sidebarModules);

    const setModulesOpen = (open) => {
      sidebarModulesToggle.setAttribute("aria-expanded", String(open));
      sidebarModules.hidden = !open;
    };
    sidebarModulesToggle.addEventListener("click", () => {
      const collapsed = appShell.classList.contains("sidebar-collapsed")
        && !appShell.hasAttribute("data-mobile-menu-open");
      if (collapsed) setSidebarCollapsed(false);
      setModulesOpen(collapsed || sidebarModules.hidden);
    });
    if (activeModule) {
      setSidebarCollapsed(false);
      setModulesOpen(true);
    }
    if (window.lucide) window.lucide.createIcons({ root: sidebarNav });
  }

  sidebar?.querySelectorAll(".nav-item").forEach((item) => {
    if (item.matches("a.active") && !item.hasAttribute("aria-current")) {
      item.setAttribute("aria-current", "page");
    }
    const label = item.querySelector("span")?.textContent.trim();
    if (label) {
      item.setAttribute("aria-label", label);
      item.title = label;
    }
  });

  const goToSystemDialog = (name) => {
    const destination = new URL(systemOverviewUrl);
    destination.searchParams.set("open", name);
    window.location.assign(destination.href);
  };

  topbar.querySelectorAll("[data-workspace-dialog]").forEach((button) => {
    button.addEventListener("click", () => goToSystemDialog(button.dataset.workspaceDialog));
  });
  topbar.querySelector(".notification").addEventListener("click", () => {
    window.location.assign(new URL("#recent-activities", systemOverviewUrl).href);
  });

  const appDropdown = topbar.querySelector(".intelligent-apps-dropdown");
  const appTrigger = appDropdown.querySelector(".top-pill");
  const setAppsOpen = (open) => {
    appDropdown.dataset.open = String(open);
    appTrigger.setAttribute("aria-expanded", String(open));
  };
  appDropdown.addEventListener("pointerenter", () => setAppsOpen(true));
  appDropdown.addEventListener("pointerleave", () => setAppsOpen(false));
  appDropdown.addEventListener("focusin", () => setAppsOpen(true));
  appDropdown.addEventListener("focusout", (event) => {
    if (!appDropdown.contains(event.relatedTarget)) setAppsOpen(false);
  });
  appTrigger.addEventListener("click", () => setAppsOpen(appDropdown.dataset.open !== "true"));
  appDropdown.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setAppsOpen(false);
      appTrigger.focus();
    }
  });
  document.addEventListener("pointerdown", (event) => {
    if (!appDropdown.contains(event.target)) setAppsOpen(false);
  });

  const profileMenu = topbar.querySelector(".profile-menu-container");
  sidebar?.append(profileMenu);
  const profileTrigger = profileMenu.querySelector(".profile-trigger");
  const setProfileOpen = (open) => {
    profileMenu.dataset.open = String(open);
    profileTrigger.setAttribute("aria-expanded", String(open));
  };
  profileTrigger.addEventListener("click", () => setProfileOpen(profileMenu.dataset.open !== "true"));
  profileMenu.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setProfileOpen(false);
      profileTrigger.focus();
    }
  });
  document.addEventListener("pointerdown", (event) => {
    if (!profileMenu.contains(event.target)) setProfileOpen(false);
  });

  const roleSwitcher = profileMenu.querySelector(".dashboard-role-switcher");
  const roleOptions = [...roleSwitcher.querySelectorAll('input[name="dashboard-role"]')];
  const viewLabel = profileTrigger.querySelector(".profile-trigger-copy small");
  const viewBadge = profileMenu.querySelector("#dashboard-view-badge");
  const roleStorageKey = "vaps-dashboard-role";
  const applyRole = (value) => {
    const selected = roleOptions.find((role) => role.value === value) || roleOptions[0];
    selected.checked = true;
    const label = selected.labels[0].textContent.trim();
    viewLabel.textContent = label;
    viewBadge.textContent = label.toUpperCase();
  };
  let savedRole;
  try { savedRole = localStorage.getItem(roleStorageKey); } catch {}
  applyRole(savedRole || "admin");
  roleSwitcher.addEventListener("change", (event) => {
    if (!roleOptions.includes(event.target)) return;
    applyRole(event.target.value);
    try { localStorage.setItem(roleStorageKey, event.target.value); } catch {}
  });
  profileMenu.querySelector(".profile-signout").addEventListener("click", () => {
    try { sessionStorage.removeItem("vaps-dashboard-name"); } catch {}
    const loginUrl = new URL("login-page/D3.html", currentScript.src);
    location.assign(loginUrl.href);
  });

  // "New Application": close the sidebar smoothly, then open the page (header and sidebar stay visible).
  document.addEventListener("click", (event) => {
    const link = event.target.closest?.("a.new-application-link");
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.button) return;
    event.preventDefault();
    if (document.body.classList.contains("new-application-page")) return;
    if (appShell?.classList.contains("sidebar-collapsed")) { location.assign(link.href); return; }
    setSidebarCollapsed(true, false);
    setTimeout(() => location.assign(link.href), 320);
  });
})();
