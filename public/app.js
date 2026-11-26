import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.118.0/+esm";

const authCard = document.getElementById("auth-card");
const appShell = document.getElementById("app-shell");
const authStatusEl = document.getElementById("auth-status");
const authCopy = document.getElementById("auth-copy");
const authInfoButton = document.getElementById("auth-info-button");
const authInfoModal = document.getElementById("auth-info-modal");
const authInfoClose = document.getElementById("auth-info-close");
const authLayout = document.getElementById("auth-layout");
const signupForm = document.getElementById("signup-form");
const signinForm = document.getElementById("signin-form");
const resetPasswordForm = document.getElementById("reset-password-form");
const forgotPasswordButton = document.getElementById("forgot-password-button");
const accountMenuWrap = document.getElementById("account-menu-wrap");
const menuToggle = document.getElementById("menu-toggle");
const menuPanel = document.getElementById("menu-panel");
const reportButton = document.getElementById("report-button");
const adminButton = document.getElementById("admin-button");
const adjustFiltersButton = document.getElementById("adjust-filters-button");
const logoutButton = document.getElementById("logout-button");

const form = document.getElementById("config-form");
const loginCard = document.querySelector(".login-card");
const statusEl = document.getElementById("status");
const loginEyebrow = document.getElementById("login-eyebrow");
const loginTitle = document.getElementById("login-title");
const loginCopy = document.getElementById("login-copy");
const emailGroup = document.getElementById("email-group");
const tokenGroup = document.getElementById("token-group");
const loadProjectsGroup = document.getElementById("load-projects-group");
const projectPickerGroup = document.getElementById("project-picker-group");
const projectCombobox = document.getElementById("project-combobox");
const projectComboboxToggle = document.getElementById("project-combobox-toggle");
const projectComboboxValue = document.getElementById("project-combobox-value");
const projectComboboxMeta = document.getElementById("project-combobox-meta");
const projectComboboxPanel = document.getElementById("project-combobox-panel");
const projectComboboxSearch = document.getElementById("project-combobox-search");
const projectComboboxOptions = document.getElementById("project-combobox-options");
const filterDisclosure = document.getElementById("filter-disclosure");
const filterToggleButton = document.getElementById("filter-toggle-button");
const filterToggleSummary = document.getElementById("filter-toggle-summary");
const filterToggleIcon = document.getElementById("filter-toggle-icon");
const generateActionGroup = document.getElementById("generate-action-group");
const projectEmptyState = document.getElementById("project-empty-state");
const orphanWarning = document.getElementById("orphan-warning");
const projectSelect = document.getElementById("projectKey");
const partialFilterSection = document.getElementById("partial-filter-section");
const completionStateSelect = document.getElementById("completion-state");
const statusOptions = document.getElementById("status-options");
const labelOptions = document.getElementById("label-options");
const epicOptions = document.getElementById("epic-options");
const epicSelectionCount = document.getElementById("epic-selection-count");
const selectAllEpicsButton = document.getElementById("select-all-epics");
const clearAllEpicsButton = document.getElementById("clear-all-epics");
const reportMetadataSection = document.getElementById("report-metadata-section");
const trendSection = document.getElementById("trend-section");
const trendChart = document.getElementById("trend-chart");
const trendToggleButtons = document.querySelectorAll("[data-trend-view]");
const trendDesignButtons = document.querySelectorAll("[data-trend-design]");
const trendControlsForm = document.getElementById("trend-controls-form");
const loadTrendButton = document.getElementById("load-trend-button");
const adminSection = document.getElementById("admin-section");
const backToReportButton = document.getElementById("back-to-report");
const adminUserForm = document.getElementById("admin-user-form");
const adminRequestsBody = document.getElementById("admin-requests-body");
const adminUsersBody = document.getElementById("admin-users-body");
const adminStatusEl = document.getElementById("admin-status");
const reportMetadataForm = document.getElementById("report-metadata-form");
const reportBody = document.getElementById("report-body");
const reportSection = document.getElementById("report-section");
const summarySection = document.getElementById("summary-section");
const errorSection = document.getElementById("error-section");
const errorMessage = document.getElementById("error-message");
const errorHint = document.getElementById("error-hint");
const errorDetails = document.getElementById("error-details");
const debugOutput = document.getElementById("debug-output");
const dismissErrorButton = document.getElementById("dismiss-error");
const exportActions = document.getElementById("export-actions");
const downloadPdfButton = document.getElementById("download-pdf");
const refreshFromJiraButton = document.getElementById("refresh-from-jira");
const snapshotDateInput = document.getElementById("snapshotDate");
const clearSnapshotButton = document.getElementById("clear-snapshot");
const snapshotLabel = document.getElementById("snapshot-label");
const bufferPercentInput = document.getElementById("bufferPercent");
const bufferSegButtons = document.querySelectorAll(".buffer-seg");
const bufferModeSegmented = document.querySelector(".buffer-mode-segmented");
const whatsNewOverlay = document.getElementById("whats-new-overlay");
const whatsNewCloseButton = document.getElementById("whats-new-close");
const whatsNewDismissButton = document.getElementById("whats-new-dismiss");
const loadProjectsButton = document.getElementById("load-projects");

let latestRows = [];
let sortState = { col: "progress", dir: "desc" };
let loadedProjects = [];
let latestBaseSummary = null;
let latestRenderedSummary = null;
let latestTrendData = null;
let managedAuth = false;
let authEnabled = false;
let approvalGateEnabled = false;
let allowedEmailDomain = "decode.agency";
let supabase = null;
let accessToken = null;
let latestEpicFilters = null;
let selectedEpicKeysState = null;
let activeTrendView = "weekly";
let trendDesign = "classic";
let currentUser = null;
let approvedUsers = [];
let pendingRequests = [];
let passwordRecoveryMode = false;
let posthogEnabled = false;
const defaultAuthCopy = authCopy?.textContent || "";
const INACTIVITY_TIMEOUT_MS = 60 * 60 * 1000;
let inactivityTimeoutId = null;
let inactivityListenersBound = false;
let partialFiltersExpanded = false;
let projectComboboxExpanded = false;
let filteredProjects = [];
let activeProjectOptionIndex = -1;

function isAdminRoute() {
  return window.location.pathname === "/admin";
}

function navigateTo(path) {
  if (window.location.pathname === path) {
    applyRouteVisibility();
    closeMenu();
    return;
  }

  window.history.pushState({}, "", path);
  applyRouteVisibility();
  closeMenu();
}

function getTrendControlPayload() {
  const data = new FormData(trendControlsForm);
  return Object.fromEntries(data.entries());
}

function closeMenu() {
  menuPanel.classList.add("hidden");
  menuToggle.setAttribute("aria-expanded", "false");
}

function openAuthInfoModal() {
  authInfoModal?.classList.remove("hidden");
}

function closeAuthInfoModal() {
  authInfoModal?.classList.add("hidden");
}

function updateFilterMenuState() {
  const onAdminRoute = isAdminRoute();
  adjustFiltersButton.classList.toggle(
    "hidden",
    onAdminRoute || !latestEpicFilters?.epics?.length
  );
  adminButton.classList.toggle(
    "hidden",
    currentUser?.role !== "admin" || onAdminRoute
  );
  reportButton.classList.toggle("hidden", !onAdminRoute);
}

function setPartialFiltersExpanded(isExpanded) {
  partialFiltersExpanded = Boolean(isExpanded);
  partialFilterSection.classList.toggle("hidden", !partialFiltersExpanded);
  filterToggleButton?.setAttribute("aria-expanded", String(partialFiltersExpanded));
  if (filterToggleIcon) {
    filterToggleIcon.textContent = partialFiltersExpanded ? "−" : "+";
  }
}

function updateFilterToggleSummary() {
  if (!filterToggleSummary) {
    return;
  }

  if (!latestEpicFilters?.epics?.length) {
    filterToggleSummary.textContent = "Optional filters are currently off.";
    return;
  }

  const filters = getReportFilters();
  const parts = [];

  if (filters.completionState === "completed") {
    parts.push("Completed only");
  } else if (filters.completionState === "incomplete") {
    parts.push("Incomplete only");
  }

  if (filters.statuses.length > 0) {
    parts.push(`${filters.statuses.length} status filter${filters.statuses.length === 1 ? "" : "s"}`);
  }

  if (filters.labels.length > 0) {
    parts.push(`${filters.labels.length} label filter${filters.labels.length === 1 ? "" : "s"}`);
  }

  const selectedEpics = filters.selectedEpicKeys.length;
  if (selectedEpics > 0 && selectedEpics < latestEpicFilters.epics.length) {
    parts.push(`${selectedEpics} epic${selectedEpics === 1 ? "" : "s"} selected`);
  }

  filterToggleSummary.textContent =
    parts.length > 0 ? parts.join(" • ") : "Optional filters are currently off.";
}

function setStatus(message, isError = false, isLoading = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle("error", isError);
  statusEl.classList.toggle("loading", isLoading);
}

function setAuthStatus(message, isError = false) {
  authStatusEl.textContent = message;
  authStatusEl.classList.toggle("error", isError);
}

function setAdminStatus(message, isError = false) {
  adminStatusEl.textContent = message;
  adminStatusEl.classList.toggle("error", isError);
}

function applyAuthModeUi() {
  if (authLayout) {
    authLayout.classList.toggle("hidden", passwordRecoveryMode);
  }

  if (resetPasswordForm) {
    resetPasswordForm.classList.toggle("hidden", !passwordRecoveryMode);
  }

  if (authCopy) {
    authCopy.textContent = passwordRecoveryMode
      ? "Open the recovery email, follow the link, and set a new password here."
      : defaultAuthCopy;
  }
}

function hasRecoveryHash() {
  const hash = window.location.hash.startsWith("#")
    ? window.location.hash.slice(1)
    : window.location.hash;
  const params = new URLSearchParams(hash);
  return params.get("type") === "recovery";
}

function clearRecoveryHash() {
  const cleanUrl = `${window.location.pathname}${window.location.search}`;
  window.history.replaceState({}, "", cleanUrl);
}

function setPasswordRecoveryMode(isRecovery) {
  passwordRecoveryMode = isRecovery;
  applyAuthModeUi();

  if (!isRecovery) {
    resetPasswordForm?.reset();
    clearRecoveryHash();
  }
}

function setButtonLoading(button, isLoading, loadingLabel) {
  if (!button) {
    return;
  }

  if (!button.dataset.defaultLabel) {
    button.dataset.defaultLabel = button.textContent.trim();
  }

  button.disabled = isLoading;
  button.classList.toggle("button-loading", isLoading);
  button.textContent = isLoading ? loadingLabel : button.dataset.defaultLabel;
}

function initPosthog(config) {
  if (!config?.posthogKey || !window.posthog) {
    posthogEnabled = false;
    return;
  }

  window.posthog.init(config.posthogKey, {
    api_host: config.posthogHost || "https://eu.i.posthog.com",
    person_profiles: "identified_only",
    capture_pageview: true,
    capture_pageleave: false,
    autocapture: true,
    session_recording: {
      enabled: false,
    },
  });

  posthogEnabled = true;
}

function captureEvent(eventName, properties = {}) {
  if (!posthogEnabled || !window.posthog) {
    return;
  }

  window.posthog.capture(eventName, properties);
}

function identifyPosthogUser(user) {
  if (!posthogEnabled || !window.posthog || !user?.email) {
    return;
  }

  window.posthog.identify(user.email, {
    email_domain: user.email.split("@")[1] || "",
    role: user.role || "user",
  });
}

function resetPosthogUser() {
  if (!posthogEnabled || !window.posthog) {
    return;
  }

  window.posthog.reset();
}

function clearInactivityTimeout() {
  if (inactivityTimeoutId) {
    window.clearTimeout(inactivityTimeoutId);
    inactivityTimeoutId = null;
  }
}

async function handleInactivityLogout() {
  await handleLogout("Signed out after 1 hour of inactivity.");
}

function resetInactivityTimer() {
  if (!authEnabled || !accessToken || passwordRecoveryMode) {
    clearInactivityTimeout();
    return;
  }

  clearInactivityTimeout();
  inactivityTimeoutId = window.setTimeout(() => {
    handleInactivityLogout().catch((error) => {
      setAuthStatus(error.message || "Could not sign out inactive session.", true);
    });
  }, INACTIVITY_TIMEOUT_MS);
}

function bindInactivityListeners() {
  if (inactivityListenersBound) {
    return;
  }

  const events = ["pointerdown", "keydown", "mousemove", "scroll", "touchstart"];
  for (const eventName of events) {
    window.addEventListener(eventName, resetInactivityTimer, { passive: true });
  }

  inactivityListenersBound = true;
}

function getFormPayload() {
  const data = new FormData(form);
  return Object.fromEntries(data.entries());
}

function getSnapshotDate() {
  return snapshotDateInput?.value || "";
}

let bufferMode = "included";

function bufferSettingsFrom(percentValue, mode) {
  const percent = Number(percentValue);
  const active = Number.isFinite(percent) && percent > 0;
  return {
    active,
    percent: active ? percent : 0,
    p: active ? percent / 100 : 0,
    mode: mode === "add" ? "add" : "included",
  };
}

function getBufferSettings() {
  return bufferSettingsFrom(bufferPercentInput?.value, bufferMode);
}

// Returns { withBuffer, withoutBuffer, amount } for an estimate value.
// "included" mode: the stored value already contains the buffer.
// "add" mode: the stored value is the base and the buffer is added on top.
function bufferPair(value, buffer) {
  const v = Number(value) || 0;
  if (!buffer.active) {
    return { withBuffer: v, withoutBuffer: v, amount: 0 };
  }
  if (buffer.mode === "add") {
    const withBuffer = v * (1 + buffer.p);
    return { withBuffer, withoutBuffer: v, amount: withBuffer - v };
  }
  const withoutBuffer = v / (1 + buffer.p);
  return { withBuffer: v, withoutBuffer, amount: v - withoutBuffer };
}

function getMetadataPayload() {
  const data = new FormData(reportMetadataForm);
  return {
    ...Object.fromEntries(data.entries()),
    snapshotDate: getSnapshotDate(),
    bufferMode,
  };
}

function resetReportMetadata(projectName = "") {
  const today = new Date().toISOString().slice(0, 10);
  const projectTitleInput = document.getElementById("projectTitle");
  const reportCreationDateInput = document.getElementById("reportCreationDate");
  const projectStartDateInput = document.getElementById("projectStartDate");
  const deadlineInput = document.getElementById("deadline");
  const timeSpentLastWeekInput = document.getElementById("timeSpentLastWeek");
  const trendStartDateInput = document.getElementById("trendStartDate");
  const trendEndDateInput = document.getElementById("trendEndDate");

  if (projectTitleInput) {
    projectTitleInput.value = projectName;
  }

  if (reportCreationDateInput) {
    reportCreationDateInput.value = today;
  }

  if (projectStartDateInput) {
    projectStartDateInput.value = "";
  }

  if (deadlineInput) {
    deadlineInput.value = "";
  }

  if (timeSpentLastWeekInput) {
    timeSpentLastWeekInput.value = "";
  }

  if (trendStartDateInput) {
    trendStartDateInput.value = "";
    delete trendStartDateInput.dataset.userSet;
  }

  if (trendEndDateInput) {
    trendEndDateInput.value = today;
    delete trendEndDateInput.dataset.userSet;
  }

  if (snapshotDateInput) {
    snapshotDateInput.value = "";
  }
  updateSnapshotIndicator("");

  if (bufferPercentInput) {
    bufferPercentInput.value = "";
  }
  bufferMode = "included";
  syncBufferModeControl();
}

function resetConfigInputs() {
  const emailInput = document.getElementById("email");
  const apiTokenInput = document.getElementById("apiToken");

  if (emailInput) {
    emailInput.value = "";
  }

  if (apiTokenInput) {
    apiTokenInput.value = "";
  }
}

function resetAuthInputs() {
  const signupEmailInput = document.getElementById("signup-email");
  const signupPasswordInput = document.getElementById("signup-password");
  const signinEmailInput = document.getElementById("signin-email");
  const signinPasswordInput = document.getElementById("signin-password");

  if (signupEmailInput) {
    signupEmailInput.value = "";
  }

  if (signupPasswordInput) {
    signupPasswordInput.value = "";
  }

  if (signinEmailInput) {
    signinEmailInput.value = "";
  }

  if (signinPasswordInput) {
    signinPasswordInput.value = "";
  }
}

function resetAllEditableInputs() {
  resetAuthInputs();
  resetConfigInputs();
  resetReportMetadata("");
}

function isAllowedEmail(email) {
  return String(email || "").toLowerCase().endsWith(`@${allowedEmailDomain}`);
}

async function postJson(url, payload) {
  return requestJson(url, {
    method: "POST",
    payload,
  });
}

async function requestJson(url, { method = "GET", payload } = {}) {
  const response = await fetch(url, {
    method,
    headers: {
      ...(payload ? { "Content-Type": "application/json" } : {}),
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: payload ? JSON.stringify(payload) : undefined,
  });

  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.error || "Request failed.");
    error.payload = data;
    throw error;
  }

  return data;
}

async function fetchConfig() {
  const response = await fetch("/api/config");
  if (!response.ok) {
    return { managedAuth: false, authEnabled: false };
  }

  return response.json();
}

function formatHours(value) {
  return Number(value).toFixed(2);
}

function formatPercent(value) {
  return `${(Number(value) * 100).toFixed(2)}%`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderApprovedUsersTable(users) {
  adminUsersBody.innerHTML = users
    .map(
      (user) => `
        <tr>
          <td>${escapeHtml(user.email)}</td>
          <td>${escapeHtml(user.role || "user")}</td>
          <td>${user.active === false ? "No" : "Yes"}</td>
          <td>${escapeHtml(user.approved_by || "Not set")}</td>
          <td>
            <button
              type="button"
              class="secondary-button admin-edit-button"
              data-admin-email="${escapeHtml(user.email)}"
            >
              Edit
            </button>
          </td>
        </tr>
      `
    )
    .join("");
}

function renderPendingRequestsTable(requests) {
  adminRequestsBody.innerHTML = requests
    .map(
      (request) => `
        <tr>
          <td>${escapeHtml(request.email)}</td>
          <td>${escapeHtml(request.status || "pending")}</td>
          <td>${escapeHtml(request.requested_at || "")}</td>
          <td>
            ${
              request.status === "pending"
                ? `<button
                    type="button"
                    class="secondary-button admin-approve-button"
                    data-request-email="${escapeHtml(request.email)}"
                  >
                    Approve
                  </button>`
                : ""
            }
          </td>
        </tr>
      `
    )
    .join("");
}

function populateAdminForm(user) {
  document.getElementById("admin-email").value = user?.email || "";
  document.getElementById("admin-role").value = user?.role || "user";
  document.getElementById("admin-active").checked = user?.active !== false;
}

async function loadCurrentUser() {
  if (!authEnabled || !accessToken) {
    currentUser = null;
    updateFilterMenuState();
    return null;
  }

  const data = await requestJson("/api/me");
  currentUser = data.user || null;
  identifyPosthogUser(currentUser);
  updateFilterMenuState();
  return currentUser;
}

async function loadApprovedUsers() {
  const data = await requestJson("/api/admin/users");
  approvedUsers = data.users || [];
  pendingRequests = data.requests || [];
  renderApprovedUsersTable(approvedUsers);
  renderPendingRequestsTable(pendingRequests);
  return approvedUsers;
}

function openAdminSection() {
  if (currentUser?.role !== "admin") {
    return;
  }

  navigateTo("/admin");
}

function showReportRoute() {
  navigateTo("/");
}

function applyRouteVisibility() {
  const onAdminRoute = isAdminRoute();

  if (onAdminRoute && currentUser?.role && currentUser.role !== "admin") {
    window.history.replaceState({}, "", "/");
    applyRouteVisibility();
    return;
  }

  for (const section of [
    loginCard,
    partialFilterSection,
    reportMetadataSection,
    trendSection,
    summarySection,
    errorSection,
    reportSection,
  ]) {
    section.classList.toggle("route-hidden", onAdminRoute);
  }

  adminSection.classList.remove("hidden");
  adminSection.classList.toggle(
    "route-hidden",
    !onAdminRoute || currentUser?.role !== "admin"
  );
  updateFilterMenuState();
}

function formatDate(value) {
  if (!value) {
    return "Not set";
  }

  return new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function safeRatio(numerator, denominator) {
  if (!denominator) {
    return 0;
  }

  return Number((numerator / denominator).toFixed(4));
}

function parseDateInput(value) {
  if (!value) {
    return null;
  }

  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function daysBetween(firstDate, secondDate) {
  const millisecondsPerDay = 1000 * 60 * 60 * 24;
  return Math.abs((secondDate.getTime() - firstDate.getTime()) / millisecondsPerDay);
}

function signedDaysBetween(firstDate, secondDate) {
  const millisecondsPerDay = 1000 * 60 * 60 * 24;
  return (secondDate.getTime() - firstDate.getTime()) / millisecondsPerDay;
}

function buildSummary(baseSummary, metadata) {
  if (!baseSummary) {
    return null;
  }

  const projectStartDate = parseDateInput(metadata.projectStartDate);
  const deadline = parseDateInput(metadata.deadline);
  const reportCreationDate = parseDateInput(metadata.reportCreationDate);
  const snapshotDate = parseDateInput(metadata.snapshotDate);
  // In a point-in-time snapshot, the snapshot date is the single "as of"
  // reference for every time-relative metric (elapsed time and projection).
  const effectiveToday = snapshotDate || reportCreationDate || new Date();
  const projectionReference = snapshotDate || reportCreationDate;
  const timeSpentLastWeek = Number(metadata.timeSpentLastWeek || 0);

  const projectionNumerator =
    projectionReference && deadline
      ? (signedDaysBetween(projectionReference, deadline) / 7) * timeSpentLastWeek +
        baseSummary.totalTimeSpent
      : null;

  const buffer = buildBufferView(baseSummary, metadata, {
    projectionNumerator,
  });

  return {
    ...baseSummary,
    projectTitle: metadata.projectTitle || "Not set",
    reportCreationDate: metadata.reportCreationDate || "",
    projectStartDate: metadata.projectStartDate || "",
    deadline: metadata.deadline || "",
    snapshotDate: metadata.snapshotDate || "",
    timeSpentLastWeek: Number(timeSpentLastWeek.toFixed(2)),
    timeSpentMetric: safeRatio(baseSummary.totalTimeSpent, baseSummary.totalOriginalEstimate),
    timePassedMetric:
      projectStartDate && deadline
        ? safeRatio(daysBetween(projectStartDate, effectiveToday), daysBetween(projectStartDate, deadline))
        : null,
    overallProgress: safeRatio(
      baseSummary.totalTimeSpent,
      baseSummary.totalTimeSpent + baseSummary.totalRemainingEstimate
    ),
    projectedTimeSpentTillDeadline:
      projectionNumerator === null
        ? null
        : safeRatio(projectionNumerator, baseSummary.totalOriginalEstimate),
    buffer,
  };
}

// Computes the with-buffer / without-buffer variants of every original-estimate
// derived metric, using the exact per-epic rows so filtered slip/gain subsets
// stay correct. Returns { active: false } when the buffer feature is off.
function buildBufferView(baseSummary, metadata, { projectionNumerator }) {
  const buffer = bufferSettingsFrom(metadata.bufferPercent, metadata.bufferMode);
  if (!buffer.active) {
    return { active: false, mode: buffer.mode, percent: 0 };
  }

  const rows = latestRows || [];
  const acc = {
    origWith: 0,
    origWithout: 0,
    amount: 0,
    all: { withBuffer: 0, withoutBuffer: 0 },
    withoutUnestimated: { withBuffer: 0, withoutBuffer: 0 },
    completedOnly: { withBuffer: 0, withoutBuffer: 0 },
  };

  for (const row of rows) {
    const op = bufferPair(row.originalEstimate, buffer);
    const sgWith = op.withBuffer - row.remainingEstimate - row.timeSpent;
    const sgWithout = op.withoutBuffer - row.remainingEstimate - row.timeSpent;
    acc.origWith += op.withBuffer;
    acc.origWithout += op.withoutBuffer;
    acc.amount += op.amount;
    acc.all.withBuffer += sgWith;
    acc.all.withoutBuffer += sgWithout;
    if (row.originalEstimate !== 0) {
      acc.withoutUnestimated.withBuffer += sgWith;
      acc.withoutUnestimated.withoutBuffer += sgWithout;
    }
    if (row.remainingEstimate === 0) {
      acc.completedOnly.withBuffer += sgWith;
      acc.completedOnly.withoutBuffer += sgWithout;
    }
  }

  const round2 = (n) => Number(n.toFixed(2));
  const slipGroup = (group, denomWith, denomWithout) => ({
    withBuffer: round2(group.withBuffer),
    withoutBuffer: round2(group.withoutBuffer),
    withBufferPct: safeRatio(group.withBuffer, denomWith),
    withoutBufferPct: safeRatio(group.withoutBuffer, denomWithout),
  });

  return {
    active: true,
    mode: buffer.mode,
    percent: buffer.percent,
    // p is included so the returned view is a valid buffer-settings object for
    // bufferPair() (the PDF re-derives per-row pairs from summary.buffer).
    p: buffer.p,
    amountHours: round2(acc.amount),
    original: { withBuffer: round2(acc.origWith), withoutBuffer: round2(acc.origWithout) },
    timeSpentMetric: {
      withBuffer: safeRatio(baseSummary.totalTimeSpent, acc.origWith),
      withoutBuffer: safeRatio(baseSummary.totalTimeSpent, acc.origWithout),
    },
    projection:
      projectionNumerator === null
        ? null
        : {
            withBuffer: safeRatio(projectionNumerator, acc.origWith),
            withoutBuffer: safeRatio(projectionNumerator, acc.origWithout),
          },
    slipGain: {
      // All three percentages divide by the total original estimate of the
      // variant (with/without buffer), matching how summarize() computes the
      // non-buffer percentages against the single total original estimate.
      allIncluded: slipGroup(acc.all, acc.origWith, acc.origWithout),
      withoutUnestimated: slipGroup(acc.withoutUnestimated, acc.origWith, acc.origWithout),
      completedOnly: slipGroup(acc.completedOnly, acc.origWith, acc.origWithout),
    },
  };
}

function renderProgressBar(value) {
  const pct = Math.max(0, Math.min(1, Number(value)));
  const color = pct >= 1 ? "#00a86b" : "#0b6cf0";
  return `
    <div class="progress-track">
      <div class="progress-fill" style="width:${pct * 100}%; background:${color};"></div>
    </div>
  `;
}

function renderMetricProgressBar(value) {
  if (value === null || value === undefined) {
    return "";
  }

  const pct = Math.max(0, Math.min(1, Number(value)));
  const color = pct >= 1 ? "#00a86b" : "#0b6cf0";
  return `
    <div class="metric-progress-track">
      <div class="metric-progress-fill" style="width:${pct * 100}%; background:${color};"></div>
    </div>
  `;
}

function getTrendSeries(view = activeTrendView) {
  return latestTrendData?.[view] || [];
}

function pointHasAnyTrendValue(point) {
  return (
    Number(point.cumulativeOriginalEstimate) > 0 ||
    Number(point.cumulativeTimeSpent) > 0 ||
    Number(point.remainingEstimate) > 0 ||
    Number(point.totalWork) > 0
  );
}

function getVisibleTrendSeries(view = activeTrendView) {
  const series = getTrendSeries(view);

  if (!series.length) {
    return [];
  }

  const firstNonZeroIndex = series.findIndex(pointHasAnyTrendValue);
  if (firstNonZeroIndex === -1) {
    return series;
  }

  return series.slice(firstNonZeroIndex);
}

function syncTrendDateDefaults() {
  const metadata = getMetadataPayload();
  const trendControls = getTrendControlPayload();
  const trendStartDateInput = document.getElementById("trendStartDate");
  const trendEndDateInput = document.getElementById("trendEndDate");
  const today = new Date().toISOString().slice(0, 10);

  if (trendStartDateInput && (!trendControls.trendStartDate || !trendStartDateInput.dataset.userSet)) {
    trendStartDateInput.value = metadata.projectStartDate || "";
  }

  if (trendEndDateInput && (!trendControls.trendEndDate || !trendEndDateInput.dataset.userSet)) {
    trendEndDateInput.value = today;
  }
}

function renderTrendEmptyState(message) {
  trendChart.innerHTML = `<p class="filter-empty">${escapeHtml(message)}</p>`;
  trendSection.classList.remove("hidden");
}

function formatTrendTooltipValue(value) {
  return `${formatHours(value)}h`;
}

// Shared line definitions so the Classic and New chart designs plot the exact
// same series, colors, and labels. Only the surrounding look differs.
function getTrendLineDefs(buffer) {
  const lineDefs = [
    { key: "cumulativeOriginalEstimate", label: "Cumulative Original Estimate", color: "#0f7b48", dash: "", marker: "circle" },
    { key: "cumulativeTimeSpent", label: "Cumulative Time Spent", color: "#1a33ff", dash: "", marker: "square" },
    { key: "remainingEstimate", label: "Remaining Estimate", color: "#ff3b30", dash: "", marker: "square" },
    { key: "totalWork", label: "Total Work", color: "#8f1bb3", dash: "8 6", marker: "triangle" },
  ];

  if (buffer.active) {
    lineDefs.push({
      key: "originalBuffer",
      label:
        buffer.mode === "add"
          ? "Original Estimate (with buffer)"
          : "Original Estimate (without buffer)",
      color: "#b8860b",
      dash: "4 4",
      marker: "circle",
    });
  }

  return lineDefs;
}

function buildTrendChartMarkup(view = activeTrendView) {
  const rawSeries = getVisibleTrendSeries(view);

  if (!rawSeries.length) {
    return "";
  }

  const buffer = getBufferSettings();
  const series = buffer.active
    ? rawSeries.map((point) => ({
        ...point,
        originalBuffer:
          buffer.mode === "add"
            ? Number(point.cumulativeOriginalEstimate) * (1 + buffer.p)
            : Number(point.cumulativeOriginalEstimate) / (1 + buffer.p),
      }))
    : rawSeries;

  const width = 1040;
  const height = 420;
  const margin = { top: 28, right: 30, bottom: 70, left: 70 };
  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  const maxValue = Math.max(
    ...series.flatMap((point) => [
      point.cumulativeOriginalEstimate,
      point.cumulativeTimeSpent,
      point.remainingEstimate,
      point.totalWork,
      ...(buffer.active ? [point.originalBuffer] : []),
    ]),
    0
  );
  const yMax = Math.max(10, Math.ceil(maxValue / 25) * 25);
  const yTicks = 5;
  const xAxisY = height - margin.bottom;

  const pointsToPolyline = (key) =>
    series
      .map((point, index) => {
        const x =
          margin.left +
          (series.length === 1 ? plotWidth / 2 : (index / (series.length - 1)) * plotWidth);
        const y =
          margin.top +
          plotHeight -
          (Number(point[key]) / yMax) * plotHeight;
        return `${x},${y}`;
      })
      .join(" ");

  const xPosition = (index) =>
    margin.left +
    (series.length === 1 ? plotWidth / 2 : (index / (series.length - 1)) * plotWidth);

  const yPosition = (value) =>
    margin.top + plotHeight - (Number(value) / yMax) * plotHeight;

  const lineDefs = getTrendLineDefs(buffer);

  const gridLines = Array.from({ length: yTicks + 1 }, (_, index) => {
    const value = (yMax / yTicks) * index;
    const y = yPosition(value);
    return `
      <line x1="${margin.left}" y1="${y}" x2="${width - margin.right}" y2="${y}" class="trend-grid-line" />
      <text x="${margin.left - 12}" y="${y + 5}" text-anchor="end" class="trend-axis-label">${Math.round(value)}</text>
    `;
  }).join("");

  const xLabels = series
    .map(
      (point, index) => `
        <text
          x="${xPosition(index)}"
          y="${xAxisY + 22}"
          text-anchor="start"
          dominant-baseline="hanging"
          transform="rotate(-40 ${xPosition(index)} ${xAxisY + 22})"
          class="trend-axis-label trend-axis-label-x"
        >${escapeHtml(point.label)}</text>
      `
    )
    .join("");

  const pointMarkers = lineDefs
    .map((line) =>
      series
        .map((point, index) => {
          const x = xPosition(index);
          const y = yPosition(point[line.key]);
          const tooltip = `${line.label}: ${formatTrendTooltipValue(point[line.key])}`;

          if (line.marker === "circle") {
            return `<circle cx="${x}" cy="${y}" r="5" fill="${line.color}"><title>${escapeHtml(tooltip)}</title></circle>`;
          }

          if (line.marker === "triangle") {
            const size = 7;
            return `
              <polygon points="${x},${y - size} ${x - size},${y + size} ${x + size},${y + size}" fill="${line.color}">
                <title>${escapeHtml(tooltip)}</title>
              </polygon>
            `;
          }

          return `
            <rect x="${x - 4.5}" y="${y - 4.5}" width="9" height="9" fill="${line.color}">
              <title>${escapeHtml(tooltip)}</title>
            </rect>
          `;
        })
        .join("")
    )
    .join("");

  return `
    <div class="trend-legend">
      ${lineDefs
        .map(
          (line) => `
            <div class="trend-legend-item">
              <span class="trend-legend-swatch" style="--swatch:${line.color}; --dash:${line.dash || "none"};"></span>
              <span>${line.label}</span>
            </div>
          `
        )
        .join("")}
    </div>
    <svg viewBox="0 0 ${width} ${height}" class="trend-svg" aria-label="Historical project workload chart">
      ${gridLines}
      <line x1="${margin.left}" y1="${margin.top}" x2="${margin.left}" y2="${height - margin.bottom}" class="trend-axis-line" />
      <line x1="${margin.left}" y1="${xAxisY}" x2="${width - margin.right}" y2="${xAxisY}" class="trend-axis-line" />
      ${lineDefs
        .map(
          (line) => `
            <polyline
              fill="none"
              stroke="${line.color}"
              stroke-width="3"
              stroke-dasharray="${line.dash}"
              points="${pointsToPolyline(line.key)}"
            />
          `
        )
        .join("")}
      ${pointMarkers}
      ${xLabels}
      <text x="${margin.left - 48}" y="${margin.top - 6}" class="trend-axis-title">Hours</text>
    </svg>
  `;
}

// "New" design: the exact same series, colors, labels, markers, and hover
// tooltips as the classic chart, only the surrounding look changes (cream
// plot panel, a soft area fill under Cumulative Time Spent, hairline
// gridlines, lighter axes). All functionality is preserved.
function buildNewTrendMarkup(view = activeTrendView) {
  const rawSeries = getVisibleTrendSeries(view);
  if (!rawSeries.length) {
    return "";
  }

  const buffer = getBufferSettings();
  const series = buffer.active
    ? rawSeries.map((point) => ({
        ...point,
        originalBuffer:
          buffer.mode === "add"
            ? Number(point.cumulativeOriginalEstimate) * (1 + buffer.p)
            : Number(point.cumulativeOriginalEstimate) / (1 + buffer.p),
      }))
    : rawSeries;

  const width = 1040;
  const height = 420;
  const margin = { top: 28, right: 30, bottom: 70, left: 70 };
  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  const xAxisY = height - margin.bottom;

  const lineDefs = getTrendLineDefs(buffer);
  const maxValue = Math.max(
    ...series.flatMap((point) => lineDefs.map((line) => Number(point[line.key]) || 0)),
    0
  );
  const yMax = Math.max(10, Math.ceil(maxValue / 25) * 25);
  const yTicks = 5;

  const xPosition = (index) =>
    margin.left + (series.length === 1 ? plotWidth / 2 : (index / (series.length - 1)) * plotWidth);
  const yPosition = (value) => margin.top + plotHeight - (Number(value) / yMax) * plotHeight;

  const pointsOf = (key) => series.map((point, index) => ({ x: xPosition(index), y: yPosition(point[key]) }));

  // Catmull-Rom spline -> cubic bezier, for smooth (not jagged) lines.
  const smoothPath = (pts) => {
    if (!pts.length) return "";
    if (pts.length < 3) return `M ${pts.map((p) => `${p.x},${p.y}`).join(" L ")}`;
    let d = `M ${pts[0].x},${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i += 1) {
      const p0 = pts[i - 1] || pts[i];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[i + 2] || p2;
      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;
      d += ` C ${cp1x},${cp1y} ${cp2x},${cp2y} ${p2.x},${p2.y}`;
    }
    return d;
  };
  const smoothArea = (key) => {
    const pts = pointsOf(key);
    if (!pts.length) return "";
    const baseline = yPosition(0);
    return `${smoothPath(pts)} L ${pts[pts.length - 1].x},${baseline} L ${pts[0].x},${baseline} Z`;
  };

  const gridLines = Array.from({ length: yTicks + 1 }, (_, index) => {
    const value = (yMax / yTicks) * index;
    const y = yPosition(value);
    return `
      <line x1="${margin.left}" y1="${y}" x2="${width - margin.right}" y2="${y}" stroke="#edeef1" stroke-width="1" />
      <text x="${margin.left - 14}" y="${y + 5}" text-anchor="end" class="trend-axis-label">${Math.round(value)}</text>
    `;
  }).join("");

  const xLabels = series
    .map(
      (point, index) => `
        <text x="${xPosition(index)}" y="${xAxisY + 22}" text-anchor="start" dominant-baseline="hanging"
          transform="rotate(-40 ${xPosition(index)} ${xAxisY + 22})" class="trend-axis-label trend-axis-label-x">${escapeHtml(point.label)}</text>
      `
    )
    .join("");

  // Small uniform hover dots (value shown on hover via <title>), lighter than
  // the classic mixed shapes so the smooth lines stay the focus.
  const pointMarkers = lineDefs
    .map((line) =>
      series
        .map((point, index) => {
          const x = xPosition(index);
          const y = yPosition(point[line.key]);
          const tooltip = `${line.label}: ${formatTrendTooltipValue(point[line.key])}`;
          return `<circle cx="${x}" cy="${y}" r="6" fill="transparent"><title>${escapeHtml(tooltip)}</title></circle>
            <circle cx="${x}" cy="${y}" r="3" fill="#ffffff" stroke="${line.color}" stroke-width="1.6" pointer-events="none" />`;
        })
        .join("")
    )
    .join("");

  const spentColor = lineDefs.find((line) => line.key === "cumulativeTimeSpent")?.color || "#1a33ff";

  return `
    <div class="trend-legend">
      ${lineDefs
        .map(
          (line) => `
            <div class="trend-legend-item">
              <span class="trend-legend-swatch" style="--swatch:${line.color}; --dash:${line.dash || "none"};"></span>
              <span>${line.label}</span>
            </div>
          `
        )
        .join("")}
    </div>
    <svg viewBox="0 0 ${width} ${height}" class="trend-svg trend-svg-new" aria-label="Historical project workload chart (new design)">
      <defs>
        <linearGradient id="newTrendSpentFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${spentColor}" stop-opacity="0.22" />
          <stop offset="100%" stop-color="${spentColor}" stop-opacity="0" />
        </linearGradient>
      </defs>
      ${gridLines}
      <path d="${smoothArea("cumulativeTimeSpent")}" fill="url(#newTrendSpentFill)" stroke="none" />
      ${lineDefs
        .map(
          (line) => `
            <path
              d="${smoothPath(pointsOf(line.key))}"
              fill="none"
              stroke="${line.color}"
              stroke-width="${line.dash ? 2 : 2.6}"
              stroke-linejoin="round"
              stroke-linecap="round"
              stroke-dasharray="${line.dash}"
            />
          `
        )
        .join("")}
      ${pointMarkers}
      <line x1="${margin.left}" y1="${xAxisY}" x2="${width - margin.right}" y2="${xAxisY}" stroke="#dcdee3" stroke-width="1" />
      ${xLabels}
      <text x="${margin.left - 48}" y="${margin.top - 6}" class="trend-axis-title">Hours</text>
    </svg>
  `;
}

function buildActiveTrendMarkup(view = activeTrendView) {
  return trendDesign === "new"
    ? buildNewTrendMarkup(view)
    : buildTrendChartMarkup(view);
}

function renderTrendChart() {
  const markup = buildActiveTrendMarkup();

  if (!markup) {
    renderTrendEmptyState("No historical trend data is available for this selection.");
    return;
  }

  trendChart.innerHTML = markup;

  trendSection.classList.remove("hidden");
  trendToggleButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.trendView === activeTrendView);
  });
  trendDesignButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.trendDesign === trendDesign);
  });
}

function renderBufferTileLines(lines) {
  return `
    <div class="buffer-pair buffer-pair-tile">
      ${lines
        .map(
          (line) =>
            `<span class="buffer-pair-line"><em>${line.label}</em> <span class="${line.tone || ""}">${line.value}</span></span>`
        )
        .join("")}
    </div>
  `;
}

function renderSummary(summary) {
  latestRenderedSummary = summary;
  const buffer = summary.buffer;
  const bufferOn = Boolean(buffer && buffer.active);
  const modeLabel = buffer?.mode === "add" ? "added on top" : "included";

  const slipGainKeys = {
    "All Included": "allIncluded",
    "Without Unestimated": "withoutUnestimated",
    "Completed Only": "completedOnly",
  };
  const slipGainItems = [
    ["All Included", summary.slipGainAllIncluded, summary.slipGainAllIncludedPct],
    ["Without Unestimated", summary.slipGainWithoutUnestimated, summary.slipGainWithoutUnestimatedPct],
    ["Completed Only", summary.slipGainCompletedOnly, summary.slipGainCompletedOnlyPct],
  ];

  const slipGainMarkup = slipGainItems
    .map(([label, value, pct]) => {
      if (bufferOn) {
        const g = buffer.slipGain[slipGainKeys[label]];
        return `
              <div class="slip-gain-item">
                <span>${label}</span>
                ${renderBufferTileLines([
                  {
                    label: "with buffer",
                    value: `${formatPercent(g.withBufferPct)} (${formatHours(g.withBuffer)}h)`,
                    tone: g.withBuffer < 0 ? "negative" : "positive",
                  },
                  {
                    label: "without",
                    value: `${formatPercent(g.withoutBufferPct)} (${formatHours(g.withoutBuffer)}h)`,
                    tone: g.withoutBuffer < 0 ? "negative" : "positive",
                  },
                ])}
              </div>
            `;
      }
      const tone = Number(value) < 0 ? "negative" : "positive";
      return `
              <div class="slip-gain-item ${tone}">
                <span>${label}</span>
                <strong>${formatPercent(pct)}</strong>
                <small>${formatHours(value)}h</small>
              </div>
            `;
    })
    .join("");

  const originalTileMarkup = bufferOn
    ? `
        <div class="metric-item neutral">
          <span>Original Estimate</span>
          ${renderBufferTileLines([
            { label: "with buffer", value: formatHours(buffer.original.withBuffer) },
            { label: "without", value: formatHours(buffer.original.withoutBuffer) },
          ])}
        </div>
      `
    : `
        <div class="metric-item neutral">
          <span>Original Estimate</span>
          <strong>${formatHours(summary.totalOriginalEstimate)}</strong>
        </div>
      `;

  const bufferAmountTile = bufferOn
    ? `
        <div class="metric-item neutral">
          <span>Buffer (${formatPercent(buffer.percent / 100)}, ${modeLabel})</span>
          <strong>${formatHours(buffer.amountHours)}</strong>
        </div>
      `
    : "";

  const timeSpentTile = bufferOn
    ? `
        <div class="metric-item neutral">
          <span>Time Spent</span>
          ${renderBufferTileLines([
            { label: "with buffer", value: formatPercent(buffer.timeSpentMetric.withBuffer) },
            { label: "without", value: formatPercent(buffer.timeSpentMetric.withoutBuffer) },
          ])}
        </div>
      `
    : `
        <div class="metric-item neutral">
          <span>Time Spent</span>
          <strong>${formatPercent(summary.timeSpentMetric)}</strong>
          ${renderMetricProgressBar(summary.timeSpentMetric)}
        </div>
      `;

  const projectionTile =
    bufferOn && buffer.projection
      ? `
        <div class="metric-item neutral">
          <span>Projection Till Deadline</span>
          ${renderBufferTileLines([
            { label: "with buffer", value: formatPercent(buffer.projection.withBuffer) },
            { label: "without", value: formatPercent(buffer.projection.withoutBuffer) },
          ])}
        </div>
      `
      : `
        <div class="metric-item neutral">
          <span>Projection Till Deadline</span>
          <strong>${
            summary.projectedTimeSpentTillDeadline === null
              ? "Waiting for dates"
              : formatPercent(summary.projectedTimeSpentTillDeadline)
          }</strong>
          ${renderMetricProgressBar(summary.projectedTimeSpentTillDeadline)}
        </div>
      `;

  summarySection.innerHTML = `
    <article class="summary-card slip-gain-group">
      <div class="slip-gain-header">
        <p>Slip/Gain</p>
        <strong>Portfolio View</strong>
      </div>
      <div class="slip-gain-grid">
        ${slipGainMarkup}
      </div>
    </article>

    <article class="summary-card totals-group">
      <div class="slip-gain-header">
        <p>Totals</p>
        <strong>Estimate Snapshot</strong>
      </div>
      <div class="slip-gain-grid">
        ${originalTileMarkup}
        <div class="metric-item neutral">
          <span>Remaining Estimate</span>
          <strong>${formatHours(summary.totalRemainingEstimate)}</strong>
        </div>
        <div class="metric-item neutral">
          <span>Total Time Spent</span>
          <strong>${formatHours(summary.totalTimeSpent)}</strong>
        </div>
        ${bufferAmountTile}
      </div>
    </article>

    <article class="summary-card performance-group">
      <div class="slip-gain-header">
        <p>Progress</p>
        <strong>Workbook Metrics</strong>
      </div>
      <div class="slip-gain-grid">
        ${timeSpentTile}
        <div class="metric-item neutral">
          <span>Time Passed</span>
          <strong>${
            summary.timePassedMetric === null ? "Waiting for dates" : formatPercent(summary.timePassedMetric)
          }</strong>
          ${renderMetricProgressBar(summary.timePassedMetric)}
        </div>
        <div class="metric-item neutral">
          <span>Overall Progress</span>
          <strong>${formatPercent(summary.overallProgress)}</strong>
          ${renderMetricProgressBar(summary.overallProgress)}
        </div>
        ${projectionTile}
        <div class="metric-item neutral">
          <span>Time Spent Last Week</span>
          <strong>${formatHours(summary.timeSpentLastWeek)}</strong>
        </div>
      </div>
    </article>
  `;
  summarySection.classList.remove("hidden");
}

async function loadLastWeekHours(payload) {
  const timeSpentLastWeekInput = document.getElementById("timeSpentLastWeek");

  if (timeSpentLastWeekInput) {
    timeSpentLastWeekInput.value = "";
    timeSpentLastWeekInput.placeholder = "Loading...";
  }

  try {
    const data = await postJson("/api/last-week-hours", {
      ...payload,
      debugParentIssueKey: "BSPK-1270",
    });

    if (timeSpentLastWeekInput) {
      timeSpentLastWeekInput.value = formatHours(
        Number(data.timeSpentLastWeekPrefill || 0)
      );
      timeSpentLastWeekInput.placeholder = "0";
    }
    captureEvent("last_week_hours_loaded", {
      project_key: payload.projectKey,
      hours: Number(data.timeSpentLastWeekPrefill || 0),
    });
    renderSummary(buildSummary(latestBaseSummary, getMetadataPayload()));
  } catch (error) {
    if (timeSpentLastWeekInput) {
      timeSpentLastWeekInput.value = "";
      timeSpentLastWeekInput.placeholder = "0";
    }
    setStatus(
      "Report ready. Last week hours could not be loaded.",
      true
    );
    captureEvent("report_generation_failed", {
      stage: "last_week_hours",
      status_code: error?.payload?.debug?.status || null,
    });
  }
}

function sortedRows(rows) {
  if (!sortState.col) return rows;
  return [...rows].sort((a, b) => {
    let av, bv;
    if (sortState.col === "key") {
      av = parseInt(a.issueKey.split("-")[1], 10) || 0;
      bv = parseInt(b.issueKey.split("-")[1], 10) || 0;
    } else if (sortState.col === "timeSpent") {
      av = a.timeSpent;
      bv = b.timeSpent;
    } else if (sortState.col === "slipGain") {
      av = a.slipGain;
      bv = b.slipGain;
    } else {
      av = a.progress;
      bv = b.progress;
    }
    if (av < bv) return sortState.dir === "asc" ? -1 : 1;
    if (av > bv) return sortState.dir === "asc" ? 1 : -1;
    return 0;
  });
}

function updateSortHeaders() {
  document.querySelectorAll("th[data-sort]").forEach((th) => {
    const indicator = th.querySelector(".sort-indicator");
    if (!indicator) return;
    if (th.dataset.sort === sortState.col) {
      indicator.textContent = sortState.dir === "asc" ? " ↑" : " ↓";
    } else {
      indicator.textContent = " ↕";
    }
  });
}

function renderBufferHoursCell(pair, { tone = false } = {}) {
  const cls = (value) => (tone ? (value < 0 ? "negative" : "positive") : "");
  return `
    <div class="buffer-pair">
      <span class="buffer-pair-line"><em>with buffer</em> <span class="${cls(pair.withBuffer)}">${formatHours(pair.withBuffer)}</span></span>
      <span class="buffer-pair-line"><em>without</em> <span class="${cls(pair.withoutBuffer)}">${formatHours(pair.withoutBuffer)}</span></span>
    </div>
  `;
}

function renderRows(rows) {
  const buffer = getBufferSettings();

  reportBody.innerHTML = sortedRows(rows)
    .map((row) => {
      if (!buffer.active) {
        return `
        <tr>
          <td>${row.issueKey}</td>
          <td>${row.summary}</td>
          <td>${formatHours(row.originalEstimate)}</td>
          <td>${formatHours(row.remainingEstimate)}</td>
          <td>${formatHours(row.timeSpent)}</td>
          <td class="${row.slipGain < 0 ? "negative" : "positive"}">${formatHours(row.slipGain)}</td>
          <td>${formatPercent(row.progress)}</td>
          <td>${renderProgressBar(row.progress)}</td>
        </tr>
      `;
      }

      const origPair = bufferPair(row.originalEstimate, buffer);
      const slipPair = {
        withBuffer: origPair.withBuffer - row.remainingEstimate - row.timeSpent,
        withoutBuffer: origPair.withoutBuffer - row.remainingEstimate - row.timeSpent,
      };
      return `
        <tr>
          <td>${row.issueKey}</td>
          <td>${row.summary}</td>
          <td>${renderBufferHoursCell(origPair)}</td>
          <td>${formatHours(row.remainingEstimate)}</td>
          <td>${formatHours(row.timeSpent)}</td>
          <td>${renderBufferHoursCell(slipPair, { tone: true })}</td>
          <td>${formatPercent(row.progress)}</td>
          <td>${renderProgressBar(row.progress)}</td>
        </tr>
      `;
    })
    .join("");

  reportSection.classList.remove("hidden");
}

function hideError() {
  errorMessage.textContent = "";
  errorHint.textContent = "";
  errorHint.classList.add("hidden");
  errorDetails.open = false;
  debugOutput.textContent = "";
  errorSection.classList.add("hidden");
}

function renderError(payload, fallbackMessage) {
  errorMessage.textContent = payload?.error || fallbackMessage || "Request failed.";

  if (payload?.hint) {
    errorHint.textContent = payload.hint;
    errorHint.classList.remove("hidden");
  } else {
    errorHint.textContent = "";
    errorHint.classList.add("hidden");
  }

  if (payload?.debug) {
    debugOutput.textContent = JSON.stringify(payload.debug, null, 2);
    errorDetails.classList.remove("hidden");
  } else {
    debugOutput.textContent = "";
    errorDetails.classList.add("hidden");
  }

  errorSection.classList.remove("hidden");
}

function renderProjectOptions(projects) {
  projectSelect.innerHTML = '<option value="">Select a project</option>';

  for (const project of projects) {
    const option = document.createElement("option");
    option.value = project.key;
    option.textContent = `${project.name} (${project.key})`;
    projectSelect.appendChild(option);
  }

  projectSelect.value = "";
  syncProjectComboboxSelection();
  renderProjectComboboxOptions("");
}

function applyManagedAuthUi(config) {
  managedAuth = Boolean(config?.managedAuth);
  authEnabled = Boolean(config?.authEnabled);
  approvalGateEnabled = Boolean(config?.approvalGateEnabled);
  allowedEmailDomain = config?.allowedEmailDomain || "decode.agency";

  if (managedAuth) {
    emailGroup.classList.add("hidden");
    tokenGroup.classList.add("hidden");
    loadProjectsGroup.classList.add("hidden");
    document.getElementById("email").required = false;
    document.getElementById("apiToken").required = false;
    loginEyebrow.textContent = "Project";
    loginTitle.textContent = "Project Selection";
    loginCopy.textContent =
      "Jira credentials are managed by the deployment. Choose a project, refine the epic scope if needed, then generate the report.";
    return;
  }

  emailGroup.classList.remove("hidden");
  tokenGroup.classList.remove("hidden");
  loadProjectsGroup.classList.remove("hidden");
  document.getElementById("email").required = true;
  document.getElementById("apiToken").required = true;
  loginEyebrow.textContent = "Connect";
  loginTitle.textContent = "Jira Access";
  loginCopy.textContent =
    "Load available projects first, then choose a project and refine the epic scope before generating the report.";
}

function getSelectedProject() {
  return loadedProjects.find((project) => project.key === projectSelect.value) || null;
}

function getFilteredProjects(query = "") {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    return [...loadedProjects];
  }

  return loadedProjects.filter((project) =>
    `${project.name} ${project.key}`.toLowerCase().includes(normalizedQuery)
  );
}

function getDefaultActiveProjectIndex(projects) {
  if (!projects.length) {
    return -1;
  }

  const selectedIndex = projects.findIndex((project) => project.key === projectSelect.value);
  return selectedIndex >= 0 ? selectedIndex : 0;
}

function syncProjectComboboxSelection() {
  const selectedProject = getSelectedProject();
  const hasSelection = Boolean(selectedProject);

  projectComboboxValue.textContent = hasSelection ? selectedProject.name : "Select a project";
  projectComboboxMeta.textContent = hasSelection
    ? selectedProject.key
    : loadedProjects.length > 0
      ? "Search and choose from loaded projects"
      : "Load projects first";
  projectComboboxToggle.classList.toggle("is-placeholder", !hasSelection);
}

function renderProjectComboboxOptions(query = projectComboboxSearch?.value || "") {
  filteredProjects = getFilteredProjects(query);

  if (!filteredProjects.length) {
    activeProjectOptionIndex = -1;
    projectComboboxOptions.innerHTML =
      '<p class="project-combobox-empty">No projects match your search.</p>';
    return;
  }

  if (activeProjectOptionIndex < 0 || activeProjectOptionIndex >= filteredProjects.length) {
    activeProjectOptionIndex = getDefaultActiveProjectIndex(filteredProjects);
  }

  const selectedKey = projectSelect.value;
  projectComboboxOptions.innerHTML = filteredProjects
    .map((project, index) => {
      const isSelected = project.key === selectedKey;
      const isActive = index === activeProjectOptionIndex;

      return `
        <button
          type="button"
          id="project-combobox-option-${escapeHtml(project.key)}"
          class="project-combobox-option${isSelected ? " is-selected" : ""}${isActive ? " is-active" : ""}"
          role="option"
          aria-selected="${isSelected ? "true" : "false"}"
          data-project-key="${escapeHtml(project.key)}"
        >
          <span class="project-combobox-option-name">${escapeHtml(project.name)}</span>
          <span class="project-combobox-option-key">${escapeHtml(project.key)}</span>
        </button>
      `;
    })
    .join("");

  const activeOption = projectComboboxOptions.querySelector(".project-combobox-option.is-active");
  activeOption?.scrollIntoView({ block: "nearest" });
}

function setProjectComboboxExpanded(isExpanded, { focusSearch = false } = {}) {
  projectComboboxExpanded = Boolean(isExpanded);
  projectComboboxPanel.classList.toggle("hidden", !projectComboboxExpanded);
  projectComboboxToggle.setAttribute("aria-expanded", String(projectComboboxExpanded));
  projectComboboxToggle.classList.toggle("is-open", projectComboboxExpanded);

  if (projectComboboxExpanded) {
    projectComboboxSearch.value = "";
    activeProjectOptionIndex = getDefaultActiveProjectIndex(loadedProjects);
    renderProjectComboboxOptions("");
    if (focusSearch) {
      window.requestAnimationFrame(() => projectComboboxSearch.focus());
    }
    return;
  }

  projectComboboxSearch.value = "";
  activeProjectOptionIndex = -1;
}

function selectProject(projectKey, { triggerChange = true } = {}) {
  projectSelect.value = projectKey;
  syncProjectComboboxSelection();
  setProjectComboboxExpanded(false);
  renderProjectComboboxOptions("");

  if (triggerChange) {
    projectSelect.dispatchEvent(new Event("change", { bubbles: true }));
  }
}

function moveProjectComboboxActiveOption(direction) {
  if (!filteredProjects.length) {
    return;
  }

  if (activeProjectOptionIndex < 0) {
    activeProjectOptionIndex = getDefaultActiveProjectIndex(filteredProjects);
  } else {
    activeProjectOptionIndex = Math.min(
      filteredProjects.length - 1,
      Math.max(0, activeProjectOptionIndex + direction)
    );
  }

  renderProjectComboboxOptions(projectComboboxSearch.value);
}

function renderCheckboxOptions(container, values, kind, checkedValues = null) {
  container.innerHTML = "";

  if (!values || values.length === 0) {
    container.innerHTML = '<p class="filter-empty">No options available for this project.</p>';
    return;
  }

  for (const value of values) {
    const option = document.createElement("label");
    option.className = "filter-option";
    option.innerHTML = `
      <input type="checkbox" data-filter-kind="${kind}" value="${escapeHtml(value)}" />
      <span>${escapeHtml(value)}</span>
    `;

    const input = option.querySelector("input");
    if (!checkedValues || checkedValues.has(value)) {
      input.checked = true;
    }

    container.appendChild(option);
  }
}

function getCheckedValues(kind) {
  return Array.from(document.querySelectorAll(`[data-filter-kind="${kind}"]:checked`)).map(
    (input) => input.value
  );
}

function updateEpicSelectionCount() {
  const total = epicOptions.querySelectorAll('input[type="checkbox"]').length;
  const selected = epicOptions.querySelectorAll('input[type="checkbox"]:checked').length;

  if (total === 0) {
    epicSelectionCount.textContent = "No epics available for this project.";
    return;
  }

  if (selected === total) {
    epicSelectionCount.textContent = `All ${total} loaded epics are currently included.`;
    return;
  }

  epicSelectionCount.textContent = `${selected} of ${total} epics are currently included.`;
}

function matchesCompletionState(epic, completionState) {
  if (completionState === "completed") {
    return epic.completed;
  }

  if (completionState === "incomplete") {
    return !epic.completed;
  }

  return false;
}

function epicMatchesAutoFilters(epic, filters) {
  const statuses = filters.statuses || [];
  const labels = filters.labels || [];
  const completionState = filters.completionState || "all";

  const activeAutoMatches = [];

  if (statuses.length > 0) {
    activeAutoMatches.push(statuses.includes(epic.status));
  }

  if (labels.length > 0) {
    activeAutoMatches.push(labels.some((label) => epic.labels.includes(label)));
  }

  if (completionState !== "all") {
    activeAutoMatches.push(matchesCompletionState(epic, completionState));
  }

  if (activeAutoMatches.length === 0) {
    return true;
  }

  return activeAutoMatches.some(Boolean);
}

function getAutoFilterValues() {
  return {
    completionState: completionStateSelect.value || "all",
    statuses: getCheckedValues("status"),
    labels: getCheckedValues("label"),
  };
}

function hasActiveAutoFilters(filters) {
  return (
    filters.completionState !== "all" ||
    filters.statuses.length > 0 ||
    filters.labels.length > 0
  );
}

function syncSelectedEpicKeysState() {
  selectedEpicKeysState = new Set(
    Array.from(epicOptions.querySelectorAll('input[type="checkbox"]:checked'))
      .map((input) => input.value || "")
      .filter(Boolean)
  );
}

function renderEpicOptions() {
  epicOptions.innerHTML = "";

  if (!latestEpicFilters?.epics?.length) {
    epicOptions.innerHTML = '<p class="filter-empty">No epics available for this project.</p>';
    updateEpicSelectionCount();
    return;
  }

  const autoFilters = getAutoFilterValues();
  const visibleEpics = latestEpicFilters.epics.filter((epic) =>
    epicMatchesAutoFilters(epic, autoFilters)
  );

  if (!hasActiveAutoFilters(autoFilters)) {
    selectedEpicKeysState = null;
  }

  if (visibleEpics.length === 0) {
    epicOptions.innerHTML =
      '<p class="filter-empty">No epics match the current status, label, and completion filters.</p>';
    updateEpicSelectionCount();
    return;
  }

  const visibleEpicKeys = new Set(visibleEpics.map((epic) => epic.key));
  if (selectedEpicKeysState instanceof Set) {
    selectedEpicKeysState = new Set(
      [...selectedEpicKeysState].filter((key) => visibleEpicKeys.has(key))
    );
  }

  for (const epic of visibleEpics) {
    const option = document.createElement("label");
    option.className = "filter-option";
    option.innerHTML = `
      <input type="checkbox" data-filter-kind="epic" value="${escapeHtml(epic.key)}" />
      <span>${escapeHtml(epic.key)} - ${escapeHtml(epic.summary)}</span>
    `;

    const input = option.querySelector("input");
    input.checked =
      !(selectedEpicKeysState instanceof Set) || selectedEpicKeysState.has(epic.key);
    epicOptions.appendChild(option);
  }

  syncSelectedEpicKeysState();
  updateEpicSelectionCount();
  updateFilterToggleSummary();
}

// Compact hours for the orphan warning: 20h, 3.5h, 0h.
function formatLoggedHours(value) {
  return `${Number(Number(value || 0).toFixed(2))}h`;
}

function renderOrphanWarning(issues, jiraBaseUrl) {
  if (!issues?.length) {
    orphanWarning.innerHTML = "";
    orphanWarning.classList.add("hidden");
    return;
  }

  const count = issues.length;
  const totalHours = issues.reduce((sum, issue) => sum + Number(issue.timeSpent || 0), 0);
  const items = issues
    .map((issue) => {
      const key = escapeHtml(issue.key);
      const keyMarkup = jiraBaseUrl
        ? `<a href="${escapeHtml(`${jiraBaseUrl}/browse/${encodeURIComponent(issue.key)}`)}" target="_blank" rel="noopener noreferrer">${key}</a>`
        : key;
      const labels = (issue.labels || [])
        .map((label) => `<span class="orphan-label">${escapeHtml(label)}</span>`)
        .join("");
      return `
        <li>
          <span class="orphan-key">${keyMarkup}</span>
          <span class="orphan-summary">${escapeHtml(issue.summary)}${labels ? `<span class="orphan-labels">${labels}</span>` : ""}</span>
          <span class="orphan-meta">${escapeHtml(issue.issueType)}${issue.status ? ` · ${escapeHtml(issue.status)}` : ""} · ${formatLoggedHours(issue.timeSpent)}</span>
        </li>
      `;
    })
    .join("");

  orphanWarning.innerHTML = `
    <div class="orphan-warning-head">
      <span class="orphan-warning-icon" aria-hidden="true">!</span>
      <div>
        <strong>${count} ${count === 1 ? "task or bug has" : "tasks or bugs have"} no parent epic (${formatLoggedHours(totalHours)} logged)</strong>
        <p>Time logged on ${count === 1 ? "it" : "these"} is not included in the report. Link ${count === 1 ? "it" : "them"} to an epic in Jira to count ${count === 1 ? "it" : "them"}.</p>
      </div>
    </div>
    <ul class="orphan-list">${items}</ul>
  `;
  orphanWarning.classList.remove("hidden");
}

function resetPartialFilters() {
  renderOrphanWarning(null);
  latestEpicFilters = null;
  selectedEpicKeysState = null;
  filterDisclosure.classList.add("hidden");
  setPartialFiltersExpanded(false);
  completionStateSelect.value = "all";
  statusOptions.innerHTML = "";
  labelOptions.innerHTML = "";
  epicOptions.innerHTML = "";
  epicSelectionCount.textContent = "All loaded epics are currently included.";
  updateFilterToggleSummary();
  updateFilterMenuState();
}

function resetTrendData() {
  latestTrendData = null;
  activeTrendView = "weekly";
  trendChart.innerHTML = "";
  trendSection.classList.add("hidden");
  trendToggleButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.trendView === "weekly");
  });
  loadTrendButton.disabled = false;
}

async function loadTrendData({ refresh = false } = {}) {
  const { email, apiToken, projectKey } = getFormPayload();
  const { trendStartDate, trendEndDate } = getTrendControlPayload();

  if (!projectKey) {
    setStatus("Choose a project before loading the graph.", true);
    return;
  }

  setButtonLoading(loadTrendButton, true, "Loading graph...");
  setStatus("Loading historical graph...");

  try {
    const data = await postJson("/api/trends", {
      email,
      apiToken,
      projectKey,
      filters: getReportFilters(),
      trendRange: {
        startDate: trendStartDate || undefined,
        endDate: trendEndDate || undefined,
      },
      ...(refresh ? { refresh: true } : {}),
    });

    hideError();
    latestTrendData = data.trends || null;
    renderTrendChart();
    setStatus("Historical graph loaded.");
    captureEvent("graph_loaded", {
      trend_view: activeTrendView,
      cached: Boolean(data.cached),
      start_date: trendStartDate || "",
      end_date: trendEndDate || "",
    });
  } catch (error) {
    latestTrendData = null;
    renderTrendEmptyState("Could not load the historical graph for this date range.");
    renderError(error.payload, error.message);
    setStatus(error.message, true);
    captureEvent("graph_load_failed", {
      trend_view: activeTrendView,
      status_code: error?.payload?.debug?.status || null,
    });
  } finally {
    setButtonLoading(loadTrendButton, false);
  }
}

function renderPartialFilters(epicPayload) {
  latestEpicFilters = epicPayload;
  selectedEpicKeysState = null;
  completionStateSelect.value = "all";
  renderCheckboxOptions(
    statusOptions,
    epicPayload.filters.statuses,
    "status",
    new Set()
  );
  renderCheckboxOptions(
    labelOptions,
    epicPayload.filters.labels,
    "label",
    new Set()
  );
  renderEpicOptions();
  filterDisclosure.classList.toggle("hidden", epicPayload.epics.length === 0);
  setPartialFiltersExpanded(false);
  updateFilterToggleSummary();
  updateFilterMenuState();
}

function showPartialFilters() {
  if (!latestEpicFilters?.epics?.length) {
    return;
  }

  filterDisclosure.classList.remove("hidden");
  setPartialFiltersExpanded(true);
  closeMenu();
  filterDisclosure.scrollIntoView({ behavior: "smooth", block: "start" });
}

function getSelectedEpicKeys() {
  syncSelectedEpicKeysState();
  return selectedEpicKeysState instanceof Set ? [...selectedEpicKeysState] : [];
}

function getReportFilters() {
  return {
    completionState: completionStateSelect.value || "all",
    selectedEpicKeys: getSelectedEpicKeys(),
    statuses: getCheckedValues("status"),
    labels: getCheckedValues("label"),
  };
}

async function loadEpicFilters() {
  const payload = getFormPayload();
  const { projectKey } = payload;
  const selectedProject = getSelectedProject();

  resetPartialFilters();
  resetReportMetadata(selectedProject?.name || "");
  latestRows = [];
  latestBaseSummary = null;
  latestRenderedSummary = null;
  resetTrendData();
  exportActions.classList.add("hidden");
  reportMetadataSection.classList.add("hidden");
  reportSection.classList.add("hidden");
  summarySection.classList.add("hidden");
  generateActionGroup.classList.add("hidden");

  if (!projectKey) {
    setStatus("Choose a project to load its epics.");
    return;
  }

  setStatus("Loading epic filters...");

  try {
    const data = await postJson("/api/epics", payload);
    hideError();
    renderPartialFilters(data);
    renderOrphanWarning(data.orphanIssues, data.jiraBaseUrl);
    generateActionGroup.classList.toggle("hidden", data.epics.length === 0);
    setStatus(
      data.epics.length > 0
        ? `Loaded ${data.epics.length} epics. Adjust filters, then generate the report.`
        : "No epics were returned for this project."
    );
  } catch (error) {
    renderError(error.payload, error.message);
    setStatus(error.message, true);
  }
}

async function loadProjects() {
  const payload = getFormPayload();
  setStatus("Loading Jira projects...");
  resetPartialFilters();
  latestRows = [];
  latestBaseSummary = null;
  latestRenderedSummary = null;
  resetTrendData();
  exportActions.classList.add("hidden");
  reportMetadataSection.classList.add("hidden");
  reportSection.classList.add("hidden");
  summarySection.classList.add("hidden");

  try {
    const data = await postJson("/api/projects", payload);
    hideError();
    loadedProjects = data.projects;
    renderProjectOptions(loadedProjects);
    const hasProjects = data.projects.length > 0;
    projectPickerGroup.classList.toggle("hidden", !hasProjects);
    filterDisclosure.classList.add("hidden");
    generateActionGroup.classList.add("hidden");
    projectEmptyState.classList.toggle("hidden", hasProjects);
    setStatus(
      hasProjects
        ? `Loaded ${data.projects.length} projects. Choose one to load its epic filters.`
        : "No Jira projects were returned for this account."
    );
    if (hasProjects) {
      captureEvent("projects_loaded", {
        project_count: data.projects.length,
      });
    }
  } catch (error) {
    loadedProjects = [];
    renderProjectOptions([]);
    setProjectComboboxExpanded(false);
    projectPickerGroup.classList.add("hidden");
    generateActionGroup.classList.add("hidden");
    projectEmptyState.classList.add("hidden");
    setStatus(error.message, true);
  }
}

function downloadPdf() {
  if (!latestRenderedSummary || latestRows.length === 0) {
    return;
  }

  const summary = latestRenderedSummary;
  const buffer = summary.buffer;
  const bufferOn = Boolean(buffer && buffer.active);
  const modeWord = buffer?.mode === "add" ? "added" : "included";
  const pdfDual = (withHtml, withoutHtml) =>
    `<span class="buffer-dual"><span><em>with buffer</em> ${withHtml}</span><span><em>without</em> ${withoutHtml}</span></span>`;
  // Summary-card values: a plain string, or { w, wo } shown under the card's
  // "With buffer" / "Without" column headers.
  const dual = (w, wo) => ({ w, wo });
  const renderMetricCard = (title, items) => {
    const hasDual = items.some(([, value]) => typeof value === "object");
    const head = hasDual
      ? `<div class="metric-item dual metric-head"><span></span><em>With buffer</em><em>Without</em></div>`
      : "";
    const rows = items
      .map(([label, value]) => {
        const cells =
          typeof value === "object"
            ? `<strong>${value.w}</strong><strong>${value.wo}</strong>`
            : `<strong class="${hasDual ? "span-both" : ""}">${value}</strong>`;
        return `<div class="metric-item${hasDual ? " dual" : ""}"><span>${escapeHtml(label)}</span>${cells}</div>`;
      })
      .join("");
    return `<div class="card"><h2>${escapeHtml(title)}</h2><div class="metric-grid">${head}${rows}</div></div>`;
  };
  const toneHours = (value) =>
    `<span class="${value < 0 ? "negative" : "positive"}">${formatHours(value)}</span>`;

  const trendMarkup = buildActiveTrendMarkup(activeTrendView);
  const trendViewLabel = activeTrendView === "monthly" ? "Monthly view" : "Weekly view";

  const slipGainDisplay = (baseValue, basePct, key) => {
    if (!bufferOn) {
      return `${formatPercent(basePct)} (${formatHours(baseValue)}h)`;
    }
    const g = buffer.slipGain[key];
    return dual(
      `${formatPercent(g.withBufferPct)}<small>${formatHours(g.withBuffer)}h</small>`,
      `${formatPercent(g.withoutBufferPct)}<small>${formatHours(g.withoutBuffer)}h</small>`
    );
  };

  const originalDisplay = bufferOn
    ? dual(formatHours(buffer.original.withBuffer), formatHours(buffer.original.withoutBuffer))
    : formatHours(summary.totalOriginalEstimate);

  const slipGainItems = [
    ["Slip/gain all included", slipGainDisplay(summary.slipGainAllIncluded, summary.slipGainAllIncludedPct, "allIncluded")],
    ["Slip/gain without unestimated work", slipGainDisplay(summary.slipGainWithoutUnestimated, summary.slipGainWithoutUnestimatedPct, "withoutUnestimated")],
    ["Slip/gain only completed work", slipGainDisplay(summary.slipGainCompletedOnly, summary.slipGainCompletedOnlyPct, "completedOnly")],
  ];

  const estimateItems = [
    ["Original estimate", originalDisplay],
    ["Remaining estimate", formatHours(summary.totalRemainingEstimate)],
    ["Total time spent", formatHours(summary.totalTimeSpent)],
  ];
  if (bufferOn) {
    estimateItems.push([
      `Buffer (${formatPercent(buffer.percent / 100)}, ${modeWord})`,
      formatHours(buffer.amountHours),
    ]);
  }

  const metricRows = [
    [
      "Time spent",
      bufferOn
        ? dual(
            formatPercent(buffer.timeSpentMetric.withBuffer),
            formatPercent(buffer.timeSpentMetric.withoutBuffer)
          )
        : formatPercent(summary.timeSpentMetric),
    ],
    ["Time passed", summary.timePassedMetric === null ? "Waiting for dates" : formatPercent(summary.timePassedMetric)],
    ["Overall progress", formatPercent(summary.overallProgress)],
    ["Last week time spent", formatHours(summary.timeSpentLastWeek)],
    [
      "Projection of time spent till deadline",
      bufferOn && buffer.projection
        ? dual(
            formatPercent(buffer.projection.withBuffer),
            formatPercent(buffer.projection.withoutBuffer)
          )
        : summary.projectedTimeSpentTillDeadline === null
          ? "Waiting for dates"
          : formatPercent(summary.projectedTimeSpentTillDeadline),
    ],
  ];

  const tableRows = sortedRows(latestRows)
    .map((row) => {
      if (!bufferOn) {
        return `
        <tr>
          <td>${escapeHtml(row.issueKey)}</td>
          <td>${escapeHtml(row.summary)}</td>
          <td>${formatHours(row.originalEstimate)}</td>
          <td>${formatHours(row.remainingEstimate)}</td>
          <td>${formatHours(row.timeSpent)}</td>
          <td class="${row.slipGain < 0 ? "negative" : "positive"}">${formatHours(row.slipGain)}</td>
          <td>${formatPercent(row.progress)}</td>
        </tr>
      `;
      }
      const op = bufferPair(row.originalEstimate, buffer);
      const sp = {
        withBuffer: op.withBuffer - row.remainingEstimate - row.timeSpent,
        withoutBuffer: op.withoutBuffer - row.remainingEstimate - row.timeSpent,
      };
      return `
        <tr>
          <td>${escapeHtml(row.issueKey)}</td>
          <td>${escapeHtml(row.summary)}</td>
          <td>${pdfDual(formatHours(op.withBuffer), formatHours(op.withoutBuffer))}</td>
          <td>${formatHours(row.remainingEstimate)}</td>
          <td>${formatHours(row.timeSpent)}</td>
          <td>${pdfDual(toneHours(sp.withBuffer), toneHours(sp.withoutBuffer))}</td>
          <td>${formatPercent(row.progress)}</td>
        </tr>
      `;
    })
    .join("");

  const printHtml = `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <title>${escapeHtml(summary.projectTitle || "Slip Gain Report")}</title>
        <style>
          body { font-family: "Avenir Next", "Segoe UI", sans-serif; margin: 24px; color: #1d232b; }
          h1, h2, p { margin: 0; }
          .page { display: grid; gap: 18px; }
          .topbar { display: flex; justify-content: space-between; align-items: start; gap: 24px; border-bottom: 2px solid #d9e4f6; padding-bottom: 14px; }
          .title-block small, .label { color: #5a6472; font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; }
          .title-block h1 { margin-top: 6px; font-size: 30px; line-height: 1; }
          .summary-grid { display: grid; grid-template-columns: 1.15fr 0.95fr 1.1fr; gap: 12px; align-items: stretch; }
          .summary-grid .card { padding: 12px; border-radius: 12px; }
          .summary-grid .card h2 { font-size: 14px; margin-bottom: 8px; }
          .summary-grid .metric-grid { gap: 7px; }
          .summary-grid .metric-item { font-size: 12px; gap: 8px; }
          .summary-grid .metric-item strong { font-size: 12px; }
          .metric-item.dual { grid-template-columns: minmax(0, 1fr) auto auto; }
          .metric-item.dual strong { min-width: 44px; }
          .metric-item strong small { display: block; font-size: 10px; font-weight: 600; color: #5a6472; }
          .metric-item .span-both { grid-column: 2 / -1; }
          .metric-head em { color: #5a6472; font-style: normal; font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; text-align: right; white-space: nowrap; }
          .card { border: 1px solid #d7dee8; border-radius: 16px; padding: 16px; }
          .card h2 { font-size: 16px; margin-bottom: 12px; }
          .card h2 { break-after: avoid; page-break-after: avoid; }
          .slip-table tr { break-inside: avoid; page-break-inside: avoid; }
          .meta-grid { display: grid; gap: 8px; min-width: 260px; }
          .metric-grid { display: grid; gap: 10px; }
          .meta-item, .metric-item { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: start; gap: 16px; font-size: 14px; }
          .metric-item span, .meta-item span { line-height: 1.35; }
          .metric-item strong, .meta-item strong { font-size: 14px; text-align: right; justify-self: end; white-space: nowrap; }
          .slip-value { text-align: right; justify-self: end; white-space: nowrap; }
          .buffer-dual { display: grid; gap: 2px; text-align: right; }
          .buffer-dual span { white-space: nowrap; }
          .buffer-dual em { color: #5a6472; font-style: normal; font-size: 11px; margin-right: 6px; text-transform: uppercase; letter-spacing: 0.04em; }
          .trend-shell { display: grid; gap: 14px; break-inside: avoid; page-break-inside: avoid; }
          .trend-copy { margin-top: 4px; color: #5a6472; font-size: 13px; }
          .trend-legend { display: flex; flex-wrap: wrap; gap: 12px 16px; margin-bottom: 10px; }
          .trend-legend-item { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 600; }
          .trend-legend-swatch { width: 28px; height: 0; border-top: 3px solid var(--swatch); border-radius: 999px; position: relative; }
          .trend-legend-swatch::after { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--swatch); position: absolute; right: -1px; top: -5px; }
          .trend-svg { width: 100%; height: auto; display: block; }
          .trend-grid-line { stroke: rgba(90, 100, 114, 0.22); stroke-dasharray: 5 5; }
          .trend-axis-line { stroke: rgba(29, 35, 43, 0.24); stroke-width: 1.4; }
          .trend-axis-label { fill: #5a6472; font-size: 13px; font-family: "Avenir Next", "Segoe UI", sans-serif; }
          .trend-axis-title { fill: #5a6472; font-size: 14px; font-weight: 700; font-family: "Avenir Next", "Segoe UI", sans-serif; }
          .slip-table { width: 100%; border-collapse: collapse; font-size: 14px; }
          .slip-table th, .slip-table td { border-bottom: 1px solid #e5e8ee; padding: 8px 10px; text-align: left; vertical-align: top; }
          .slip-table th { color: #5a6472; font-size: 12px; text-transform: uppercase; letter-spacing: 0.06em; }
          .positive { color: #0f7b48; font-weight: 700; }
          .negative { color: #ba2d0b; font-weight: 700; }
          @media print { body { margin: 12mm; } }
        </style>
      </head>
      <body>
        <div class="page">
          <section class="topbar">
            <div class="title-block">
              <small>Jira Slip/Gain</small>
              <h1>${escapeHtml(summary.projectTitle || "Project report")}</h1>
            </div>
            <div class="meta-grid">
              <div class="meta-item"><span class="label">Report date</span><strong>${escapeHtml(formatDate(summary.reportCreationDate))}</strong></div>
              ${summary.snapshotDate ? `<div class="meta-item"><span class="label">Snapshot date</span><strong>${escapeHtml(formatDate(summary.snapshotDate))}</strong></div>` : ""}
              ${bufferOn ? `<div class="meta-item"><span class="label">Buffer</span><strong>${escapeHtml(formatPercent(buffer.percent / 100))} ${escapeHtml(modeWord)}</strong></div>` : ""}
              <div class="meta-item"><span class="label">Project start date</span><strong>${escapeHtml(formatDate(summary.projectStartDate))}</strong></div>
              <div class="meta-item"><span class="label">Deadline</span><strong>${escapeHtml(formatDate(summary.deadline))}</strong></div>
            </div>
          </section>
          <section class="summary-grid">
            ${renderMetricCard("Overview", [["Original estimate", originalDisplay], ...slipGainItems])}
            ${renderMetricCard("Totals / Estimate Snapshot", estimateItems)}
            ${renderMetricCard("Workbook Metrics", metricRows)}
          </section>
          ${
            trendMarkup
              ? `
                <section class="card trend-shell">
                  <div>
                    <h2>Workload Trend</h2>
                    <p class="trend-copy">${escapeHtml(trendViewLabel)}. Cumulative original estimate, logged time, remaining estimate, and total work for the included epics.</p>
                  </div>
                  <div>${trendMarkup}</div>
                </section>
              `
              : ""
          }
          <section class="card">
            <h2>Epic Breakdown</h2>
            <table class="slip-table">
              <thead>
                <tr>
                  <th>Issue Key</th>
                  <th>Summary</th>
                  <th>ORG EST</th>
                  <th>REM EST</th>
                  <th>Time Spent</th>
                  <th>Slip/Gain</th>
                  <th>Progress</th>
                </tr>
              </thead>
              <tbody>${tableRows}</tbody>
            </table>
          </section>
        </div>
        <script>
          window.addEventListener("load", () => {
            setTimeout(() => window.print(), 150);
          });
        </script>
      </body>
    </html>
  `;

  const blob = new Blob([printHtml], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const printWindow = window.open(url, "_blank");

  if (!printWindow) {
    setStatus("The PDF window was blocked by the browser. Allow pop-ups and try again.", true);
    return;
  }

  setStatus("PDF view opened in a new tab.");
  captureEvent("pdf_exported", {
    row_count: latestRows.length,
    project_title: latestRenderedSummary.projectTitle || "",
    trend_view: activeTrendView,
  });
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 60000);
}

async function updateAuthState(session) {
  accessToken = session?.access_token || null;

  if (authEnabled && passwordRecoveryMode) {
    clearInactivityTimeout();
    currentUser = null;
    authCard.classList.remove("hidden");
    appShell.classList.add("hidden");
    accountMenuWrap.classList.add("hidden");
    adminSection.classList.add("hidden");
    updateFilterMenuState();
    closeMenu();
    return;
  }

  if (authEnabled && !session) {
    clearInactivityTimeout();
    currentUser = null;
    authCard.classList.remove("hidden");
    appShell.classList.add("hidden");
    accountMenuWrap.classList.add("hidden");
    adminSection.classList.add("hidden");
    updateFilterMenuState();
    closeMenu();
    resetPosthogUser();
    return;
  }

  if (authEnabled && session) {
    await loadCurrentUser();
  }

  authCard.classList.add("hidden");
  appShell.classList.remove("hidden");
  accountMenuWrap.classList.toggle("hidden", !(authEnabled && session));
  if (isAdminRoute() && currentUser?.role === "admin") {
    await loadApprovedUsers();
    setAdminStatus("Approved users loaded.");
  }
  applyRouteVisibility();
  updateFilterMenuState();
  resetInactivityTimer();
  maybeShowWhatsNew();
}

async function handleLogout(message = "Signed out.") {
  if (!supabase) {
    return;
  }

  const { error } = await supabase.auth.signOut();
  if (error) {
    setAuthStatus(error.message, true);
    return;
  }

  latestRows = [];
  latestBaseSummary = null;
  latestRenderedSummary = null;
  currentUser = null;
  approvedUsers = [];
  resetTrendData();
  loadedProjects = [];
  exportActions.classList.add("hidden");
  reportMetadataSection.classList.add("hidden");
  reportSection.classList.add("hidden");
  summarySection.classList.add("hidden");
  resetReportMetadata("");
  resetPartialFilters();
  adminSection.classList.add("hidden");
  projectPickerGroup.classList.add("hidden");
  generateActionGroup.classList.add("hidden");
  projectEmptyState.classList.add("hidden");
  renderProjectOptions([]);
  closeMenu();
  clearInactivityTimeout();
  setAuthStatus(message);
}

async function handleSignUp(event) {
  event.preventDefault();

  if (!supabase) {
    return;
  }

  const email = document.getElementById("signup-email").value.trim();
  const password = document.getElementById("signup-password").value;

  if (!email) {
    setAuthStatus("Enter your work email.", true);
    return;
  }

  if (!isAllowedEmail(email)) {
    setAuthStatus(`Only @${allowedEmailDomain} email addresses are allowed.`, true);
    return;
  }

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: window.location.origin,
    },
  });

  if (error) {
    setAuthStatus(error.message, true);
    return;
  }

  if (approvalGateEnabled) {
    try {
      await postJson("/api/access-request", { email });
      captureEvent("access_request_created", {
        email_domain: email.split("@")[1] || "",
      });
    } catch (requestError) {
      setAuthStatus(requestError.message, true);
      return;
    }
  }

  setAuthStatus(
    approvalGateEnabled
      ? "Check your inbox and confirm your email. You will also need to be approved before you can access the app."
      : "Check your inbox and confirm your email before logging in."
  );
}

async function handleSignIn(event) {
  event.preventDefault();

  if (!supabase) {
    return;
  }

  const email = document.getElementById("signin-email").value.trim();
  const password = document.getElementById("signin-password").value;

  if (!email) {
    setAuthStatus("Enter your work email.", true);
    return;
  }

  if (!isAllowedEmail(email)) {
    setAuthStatus(`Only @${allowedEmailDomain} email addresses are allowed.`, true);
    return;
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    setAuthStatus(error.message, true);
    return;
  }

  setAuthStatus("Signed in.");
  try {
    await updateAuthState(data.session);
    captureEvent("login_succeeded", {
      role: currentUser?.role || "user",
      managed_auth: managedAuth,
    });
    navigateTo("/");
    if (managedAuth) {
      await loadProjects();
    }
  } catch (authError) {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setAuthStatus(authError.message, true);
  }
}

async function handleForgotPassword() {
  if (!supabase) {
    return;
  }

  const email = document.getElementById("signin-email").value.trim();

  if (!email) {
    setAuthStatus("Enter your work email first, then request a password reset.", true);
    return;
  }

  if (!isAllowedEmail(email)) {
    setAuthStatus(`Only @${allowedEmailDomain} email addresses are allowed.`, true);
    return;
  }

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin,
  });

  if (error) {
    setAuthStatus(error.message, true);
    return;
  }

  captureEvent("password_reset_requested", {
    email_domain: email.split("@")[1] || "",
  });
  setAuthStatus("Password reset email sent. Open the link from your inbox to set a new password.");
}

async function handleResetPassword(event) {
  event.preventDefault();

  if (!supabase) {
    return;
  }

  const password = document.getElementById("reset-password").value;
  const confirmPassword = document.getElementById("reset-password-confirm").value;

  if (!password) {
    setAuthStatus("Enter a new password.", true);
    return;
  }

  if (password !== confirmPassword) {
    setAuthStatus("The password confirmation does not match.", true);
    return;
  }

  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    setAuthStatus(error.message, true);
    return;
  }

  setPasswordRecoveryMode(false);
  await supabase.auth.signOut();
  setAuthStatus("Password updated. Log in with your new password.");
}

loadProjectsButton.addEventListener("click", loadProjects);

async function generateReport({ refresh = false } = {}) {
  const { email, apiToken, projectKey } = getFormPayload();
  const snapshotDate = getSnapshotDate();
  const payload = {
    email,
    apiToken,
    projectKey,
    filters: getReportFilters(),
    ...(refresh ? { refresh: true } : {}),
    ...(snapshotDate ? { snapshotDate } : {}),
  };
  setStatus(
    refresh
      ? "Refreshing report from Jira. This can take a while for large projects..."
      : snapshotDate
        ? `Building snapshot as of ${snapshotDate}. This can take a while for large projects...`
        : "Generating report. This can take a while for large projects...",
    false,
    true
  );

  try {
    const data = await postJson("/api/report", payload);
    hideError();
    latestRows = data.rows;
    latestBaseSummary = data.summary;
    const selectedProject = getSelectedProject();
    const projectTitleInput = document.getElementById("projectTitle");
    const timeSpentLastWeekInput = document.getElementById("timeSpentLastWeek");

    if (projectTitleInput && !projectTitleInput.value) {
      projectTitleInput.value = selectedProject?.name || "";
    }
    if (timeSpentLastWeekInput) {
      timeSpentLastWeekInput.value = "";
      timeSpentLastWeekInput.placeholder = "Loading...";
    }

    reportMetadataSection.classList.remove("hidden");
    syncTrendDateDefaults();
    trendSection.classList.remove("hidden");
    renderTrendEmptyState("Choose a date range and click Load Graph.");
    renderSummary(buildSummary(latestBaseSummary, getMetadataPayload()));
    renderRows(data.rows);
    updateSnapshotIndicator(data.snapshotDate || "");
    syncBufferModeControl();
    partialFilterSection.classList.add("hidden");
    exportActions.classList.toggle("hidden", data.rows.length === 0);
    downloadPdfButton.disabled = data.rows.length === 0;
    setStatus(`Report ready. ${data.rows.length} epics included.`);
    const reportFilters = getReportFilters();
    captureEvent("report_generated", {
      project_key: projectKey,
      epic_count: data.rows.length,
      filtered: Boolean(
        reportFilters.selectedEpicKeys?.length ||
          reportFilters.statuses?.length ||
          reportFilters.labels?.length ||
          (reportFilters.completionState && reportFilters.completionState !== "all")
      ),
    });
    if (
      reportFilters.selectedEpicKeys?.length ||
      reportFilters.statuses?.length ||
      reportFilters.labels?.length ||
      (reportFilters.completionState && reportFilters.completionState !== "all")
    ) {
      captureEvent("partial_report_used", {
        project_key: projectKey,
        selected_epic_count: reportFilters.selectedEpicKeys?.length || 0,
        status_filter_count: reportFilters.statuses?.length || 0,
        label_filter_count: reportFilters.labels?.length || 0,
        completion_state: reportFilters.completionState || "all",
      });
    }
    loadLastWeekHours(payload);
    return true;
  } catch (error) {
    exportActions.classList.add("hidden");
    downloadPdfButton.disabled = true;
    renderError(error.payload, error.message);
    setStatus(error.message, true);
    captureEvent("report_generation_failed", {
      stage: "report",
      status_code: error?.payload?.debug?.status || null,
    });
    return false;
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  generateReport();
});

async function refreshFromJira() {
  const { projectKey } = getFormPayload();
  if (!projectKey) {
    setStatus("Generate a report before refreshing from Jira.", true);
    return;
  }

  setButtonLoading(refreshFromJiraButton, true, "Refreshing...");
  try {
    const reportOk = await generateReport({ refresh: true });
    if (reportOk && latestTrendData) {
      await loadTrendData({ refresh: true });
    }
    captureEvent("refreshed_from_jira", { project_key: projectKey });
  } finally {
    setButtonLoading(refreshFromJiraButton, false);
  }
}

refreshFromJiraButton.addEventListener("click", refreshFromJira);

function updateSnapshotIndicator(snapshotDate) {
  const active = Boolean(snapshotDate);
  if (clearSnapshotButton) {
    clearSnapshotButton.classList.toggle("hidden", !active);
  }
  if (snapshotLabel) {
    snapshotLabel.textContent = active
      ? `Snapshot as of ${formatDate(snapshotDate)}`
      : "Live (current values)";
    snapshotLabel.classList.toggle("is-snapshot", active);
  }
}

snapshotDateInput?.addEventListener("change", () => {
  if (!getFormPayload().projectKey) {
    return;
  }
  generateReport();
});

clearSnapshotButton?.addEventListener("click", () => {
  if (snapshotDateInput) {
    snapshotDateInput.value = "";
  }
  if (!getFormPayload().projectKey) {
    updateSnapshotIndicator("");
    return;
  }
  generateReport();
});

adjustFiltersButton.addEventListener("click", showPartialFilters);
adminButton.addEventListener("click", async () => {
  try {
    setAdminStatus("Loading approved users...");
    await loadApprovedUsers();
    setAdminStatus("Approved users loaded.");
    captureEvent("admin_opened", {
      approved_user_count: approvedUsers.length,
      pending_request_count: pendingRequests.length,
    });
    openAdminSection();
  } catch (error) {
    setAdminStatus(error.message, true);
  }
});
reportButton.addEventListener("click", showReportRoute);
backToReportButton.addEventListener("click", showReportRoute);
downloadPdfButton.addEventListener("click", downloadPdf);
trendToggleButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeTrendView = button.dataset.trendView || "weekly";
    if (latestTrendData) {
      renderTrendChart();
    }
  });
});

try {
  const savedDesign = localStorage.getItem("trendDesign");
  if (savedDesign === "classic" || savedDesign === "new") {
    trendDesign = savedDesign;
  }
} catch (error) {
  // localStorage unavailable; keep the default design.
}

trendDesignButtons.forEach((button) => {
  button.classList.toggle("active", button.dataset.trendDesign === trendDesign);
  button.addEventListener("click", () => {
    trendDesign = button.dataset.trendDesign === "new" ? "new" : "classic";
    try {
      localStorage.setItem("trendDesign", trendDesign);
    } catch (error) {
      // ignore persistence failures
    }
    if (latestTrendData) {
      renderTrendChart();
    } else {
      trendDesignButtons.forEach((b) =>
        b.classList.toggle("active", b.dataset.trendDesign === trendDesign)
      );
    }
  });
});

function syncBufferModeControl() {
  const active = getBufferSettings().active;
  bufferSegButtons.forEach((button) => {
    const isSelected = (button.dataset.mode === "add" ? "add" : "included") === bufferMode;
    button.classList.toggle("active", isSelected);
    button.setAttribute("aria-pressed", isSelected ? "true" : "false");
  });
  if (bufferModeSegmented) {
    // Buffer mode has no effect until a percentage is entered, so dim it.
    bufferModeSegmented.classList.toggle("is-muted", !active);
  }
}

function refreshBufferViews() {
  if (!latestBaseSummary) {
    return;
  }
  renderSummary(buildSummary(latestBaseSummary, getMetadataPayload()));
  if (latestRows.length) {
    renderRows(latestRows);
  }
  if (latestTrendData) {
    renderTrendChart();
  }
}

bufferSegButtons.forEach((button) => {
  button.addEventListener("click", () => {
    bufferMode = button.dataset.mode === "add" ? "add" : "included";
    syncBufferModeControl();
    refreshBufferViews();
  });
});

// Bump this when the What's New content changes; each viewer then sees it once.
const WHATS_NEW_VERSION = "2026-08-06";

function handleWhatsNewKeydown(event) {
  if (event.key === "Escape") {
    closeWhatsNew();
  }
}

function closeWhatsNew() {
  if (whatsNewOverlay) {
    whatsNewOverlay.classList.add("hidden");
  }
  document.removeEventListener("keydown", handleWhatsNewKeydown);
  try {
    localStorage.setItem("whatsNewSeen", WHATS_NEW_VERSION);
  } catch (error) {
    // localStorage unavailable (private mode); modal simply shows next time.
  }
}

function maybeShowWhatsNew() {
  if (!whatsNewOverlay || !whatsNewOverlay.classList.contains("hidden")) {
    return;
  }
  let seen = null;
  try {
    seen = localStorage.getItem("whatsNewSeen");
  } catch (error) {
    seen = null;
  }
  if (seen === WHATS_NEW_VERSION) {
    return;
  }
  whatsNewOverlay.classList.remove("hidden");
  document.addEventListener("keydown", handleWhatsNewKeydown);
}

whatsNewCloseButton?.addEventListener("click", closeWhatsNew);
whatsNewDismissButton?.addEventListener("click", closeWhatsNew);
whatsNewOverlay?.addEventListener("click", (event) => {
  if (event.target === whatsNewOverlay) {
    closeWhatsNew();
  }
});

reportMetadataForm.addEventListener("input", () => {
  renderSummary(buildSummary(latestBaseSummary, getMetadataPayload()));
  syncTrendDateDefaults();
  syncBufferModeControl();
  if (latestRows.length) {
    renderRows(latestRows);
  }
  if (latestTrendData) {
    renderTrendChart();
  }
});
trendControlsForm.addEventListener("input", (event) => {
  if (event.target instanceof HTMLInputElement) {
    event.target.dataset.userSet = "true";
  }
});
loadTrendButton.addEventListener("click", () => loadTrendData());
adminUserForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("admin-email").value.trim();
  const role = document.getElementById("admin-role").value;
  const active = document.getElementById("admin-active").checked;

  try {
    setAdminStatus("Saving user...");
    await postJson("/api/admin/users", { email, role, active });
    await loadApprovedUsers();
    populateAdminForm();
    setAdminStatus("User saved.");
  } catch (error) {
    setAdminStatus(error.message, true);
  }
});
document.querySelectorAll("th[data-sort]").forEach((th) => {
  th.addEventListener("click", () => {
    const col = th.dataset.sort;
    if (sortState.col === col) {
      sortState.dir = sortState.dir === "asc" ? "desc" : "asc";
    } else {
      sortState.col = col;
      sortState.dir = "asc";
    }
    updateSortHeaders();
    if (latestRows.length > 0) renderRows(latestRows);
  });
});

dismissErrorButton.addEventListener("click", hideError);
signupForm.addEventListener("submit", handleSignUp);
signinForm.addEventListener("submit", handleSignIn);
resetPasswordForm.addEventListener("submit", handleResetPassword);
forgotPasswordButton.addEventListener("click", handleForgotPassword);
authInfoButton?.addEventListener("click", openAuthInfoModal);
authInfoClose?.addEventListener("click", closeAuthInfoModal);
projectSelect.addEventListener("change", () => {
  syncProjectComboboxSelection();
  loadEpicFilters();
});
projectComboboxToggle?.addEventListener("click", () => {
  if (!loadedProjects.length) {
    return;
  }

  setProjectComboboxExpanded(!projectComboboxExpanded, { focusSearch: !projectComboboxExpanded });
});
projectComboboxToggle?.addEventListener("keydown", (event) => {
  if (!loadedProjects.length) {
    return;
  }

  if (event.key === "ArrowDown") {
    event.preventDefault();
    setProjectComboboxExpanded(true, { focusSearch: true });
    return;
  }

  if (event.key === "ArrowUp") {
    event.preventDefault();
    setProjectComboboxExpanded(true, { focusSearch: true });
    activeProjectOptionIndex = loadedProjects.length - 1;
    renderProjectComboboxOptions("");
    return;
  }

  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    setProjectComboboxExpanded(!projectComboboxExpanded, { focusSearch: !projectComboboxExpanded });
  }
});
projectComboboxSearch?.addEventListener("input", () => {
  activeProjectOptionIndex = getDefaultActiveProjectIndex(getFilteredProjects(projectComboboxSearch.value));
  renderProjectComboboxOptions(projectComboboxSearch.value);
});
projectComboboxSearch?.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    setProjectComboboxExpanded(false);
    projectComboboxToggle.focus();
    return;
  }

  if (event.key === "ArrowDown") {
    event.preventDefault();
    moveProjectComboboxActiveOption(1);
    return;
  }

  if (event.key === "ArrowUp") {
    event.preventDefault();
    moveProjectComboboxActiveOption(-1);
    return;
  }

  if (event.key === "Enter" && filteredProjects.length) {
    event.preventDefault();
    const activeProject = filteredProjects[Math.max(activeProjectOptionIndex, 0)];
    if (activeProject) {
      selectProject(activeProject.key);
    }
  }
});
projectComboboxOptions?.addEventListener("click", (event) => {
  const button = event.target.closest(".project-combobox-option");
  if (!button) {
    return;
  }

  selectProject(button.dataset.projectKey);
});
projectComboboxOptions?.addEventListener("mouseover", (event) => {
  const button = event.target.closest(".project-combobox-option");
  if (!button) {
    return;
  }

  const hoverIndex = filteredProjects.findIndex((project) => project.key === button.dataset.projectKey);
  if (hoverIndex >= 0 && hoverIndex !== activeProjectOptionIndex) {
    activeProjectOptionIndex = hoverIndex;
    renderProjectComboboxOptions(projectComboboxSearch.value);
  }
});
document.addEventListener("pointerdown", (event) => {
  if (!projectComboboxExpanded || projectCombobox?.contains(event.target)) {
    return;
  }

  setProjectComboboxExpanded(false);
});
filterToggleButton?.addEventListener("click", () => {
  if (!latestEpicFilters?.epics?.length) {
    return;
  }

  setPartialFiltersExpanded(!partialFiltersExpanded);
});
partialFilterSection.addEventListener("change", (event) => {
  if (event.target.closest("#epic-options")) {
    syncSelectedEpicKeysState();
    updateEpicSelectionCount();
    updateFilterToggleSummary();
    return;
  }

  if (event.target.matches('[data-filter-kind="status"], [data-filter-kind="label"], #completion-state')) {
    renderEpicOptions();
    updateFilterToggleSummary();
  }
});
selectAllEpicsButton.addEventListener("click", () => {
  for (const input of epicOptions.querySelectorAll('input[type="checkbox"]')) {
    input.checked = true;
  }
  syncSelectedEpicKeysState();
  updateEpicSelectionCount();
  updateFilterToggleSummary();
});
clearAllEpicsButton.addEventListener("click", () => {
  for (const input of epicOptions.querySelectorAll('input[type="checkbox"]')) {
    input.checked = false;
  }
  syncSelectedEpicKeysState();
  updateEpicSelectionCount();
  updateFilterToggleSummary();
});
adminUsersBody.addEventListener("click", (event) => {
  const button = event.target.closest(".admin-edit-button");
  if (!button) {
    return;
  }

  const user = approvedUsers.find((entry) => entry.email === button.dataset.adminEmail);
  if (user) {
    populateAdminForm(user);
    adminSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }
});
adminRequestsBody.addEventListener("click", async (event) => {
  const button = event.target.closest(".admin-approve-button");
  if (!button) {
    return;
  }

  const email = button.dataset.requestEmail;
  if (!email) {
    return;
  }

  try {
    setAdminStatus("Approving request...");
    await postJson("/api/admin/users", {
      action: "approve-request",
      email,
      role: "user",
      active: true,
    });
    await loadApprovedUsers();
    setAdminStatus("Request approved.");
    captureEvent("approval_granted", {
      approved_email_domain: email.split("@")[1] || "",
      role: "user",
    });
  } catch (error) {
    setAdminStatus(error.message, true);
  }
});
for (const button of document.querySelectorAll("[data-filter-clear]")) {
  button.addEventListener("click", () => {
    const filterKind = button.dataset.filterClear;
    const map = {
      status: "status",
      label: "label",
    };
    const checkboxKind = map[filterKind];
    if (!checkboxKind) {
      return;
    }

    for (const input of document.querySelectorAll(`[data-filter-kind="${checkboxKind}"]`)) {
      input.checked = false;
    }

    renderEpicOptions();
  });
}
menuToggle.addEventListener("click", () => {
  const isOpen = !menuPanel.classList.contains("hidden");
  menuPanel.classList.toggle("hidden", isOpen);
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
});
logoutButton.addEventListener("click", handleLogout);
document.addEventListener("click", (event) => {
  if (!accountMenuWrap.contains(event.target)) {
    closeMenu();
  }

  if (event.target === authInfoModal) {
    closeAuthInfoModal();
  }
});

window.addEventListener("popstate", applyRouteVisibility);
// Custom date picker. Each <input type="date"> becomes a hidden input that
// still holds the ISO value (so FormData, .value and input/change listeners
// keep working) plus a visible text field and a styled calendar popover.
const DATE_PICKER_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const DATE_PICKER_WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const inputValueDescriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
let activeDatePicker = null;

function pad2(value) {
  return String(value).padStart(2, "0");
}

function toIsoDate(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function fromIsoDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
  if (!match) {
    return null;
  }
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return toIsoDate(date) === value ? date : null;
}

function formatDisplayDate(value) {
  const date = fromIsoDate(value);
  return date ? `${pad2(date.getDate())}.${pad2(date.getMonth() + 1)}.${date.getFullYear()}` : "";
}

// Accepts dd.mm.yyyy (also with / or - and an optional trailing dot) or ISO.
function parseTypedDate(text) {
  const trimmed = text.trim().replace(/\.$/, "");
  if (!trimmed) {
    return "";
  }
  if (fromIsoDate(trimmed)) {
    return trimmed;
  }
  const match = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(trimmed);
  if (!match) {
    return null;
  }
  const iso = `${match[3]}-${pad2(match[2])}-${pad2(match[1])}`;
  return fromIsoDate(iso) ? iso : null;
}

function addDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function addMonthsClamped(date, months) {
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  return new Date(target.getFullYear(), target.getMonth(), Math.min(date.getDate(), lastDay));
}

function enhanceDateInputs() {
  document.querySelectorAll('input[type="date"]').forEach(enhanceDateInput);

  document.addEventListener("pointerdown", (event) => {
    if (
      activeDatePicker &&
      !activeDatePicker.popover.contains(event.target) &&
      !activeDatePicker.field.contains(event.target)
    ) {
      closeDatePicker();
    }
  });
  window.addEventListener("resize", () => activeDatePicker && positionDatePicker());
  window.addEventListener("scroll", () => activeDatePicker && positionDatePicker(), true);
}

function enhanceDateInput(input) {
  const field = document.createElement("div");
  field.className = "date-field";

  const display = document.createElement("input");
  display.type = "text";
  display.id = `${input.id}-display`;
  display.className = "date-display";
  display.placeholder = "dd.mm.yyyy";
  display.autocomplete = "off";
  display.inputMode = "numeric";
  display.setAttribute("aria-haspopup", "dialog");
  display.setAttribute("aria-expanded", "false");

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "date-toggle";
  toggle.tabIndex = -1;
  toggle.setAttribute("aria-label", "Open calendar");
  toggle.innerHTML =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';

  input.replaceWith(field);
  input.type = "hidden";
  field.append(display, toggle, input);
  document.querySelectorAll(`label[for="${input.id}"]`).forEach((label) => {
    label.htmlFor = display.id;
  });

  const picker = { input, display, field, toggle };
  input.datePicker = picker;

  // Programmatic writes (resets, defaults) must refresh the visible text.
  Object.defineProperty(input, "value", {
    configurable: true,
    get() {
      return inputValueDescriptor.get.call(this);
    },
    set(value) {
      inputValueDescriptor.set.call(this, value);
      display.value = formatDisplayDate(value);
      display.classList.remove("is-invalid");
      display.removeAttribute("aria-invalid");
    },
  });
  display.value = formatDisplayDate(input.value);

  display.addEventListener("click", () => openDatePicker(picker));
  toggle.addEventListener("click", () => {
    if (activeDatePicker === picker) {
      closeDatePicker();
    } else {
      openDatePicker(picker, { focusGrid: true });
    }
  });
  display.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      commitTypedDate(picker);
      openDatePicker(picker, { focusGrid: true });
    } else if (event.key === "Enter") {
      event.preventDefault();
      commitTypedDate(picker);
      closeDatePicker();
    } else if (event.key === "Escape" && activeDatePicker === picker) {
      event.preventDefault();
      closeDatePicker();
    } else if (event.key === "Tab" && activeDatePicker === picker) {
      closeDatePicker();
    }
  });
  display.addEventListener("change", () => commitTypedDate(picker));
  // Leaving the field with an unparseable date would show text the report is
  // not using, so fall back to the last valid value.
  display.addEventListener("blur", () => {
    if (display.classList.contains("is-invalid")) {
      display.value = formatDisplayDate(input.value);
      setDateInvalid(picker, false);
    }
  });
}

function setPickerValue(picker, iso) {
  if (picker.input.value === iso) {
    return;
  }
  picker.input.value = iso;
  picker.input.dispatchEvent(new Event("input", { bubbles: true }));
  picker.input.dispatchEvent(new Event("change", { bubbles: true }));
}

function setDateInvalid(picker, invalid) {
  picker.display.classList.toggle("is-invalid", invalid);
  if (invalid) {
    picker.display.setAttribute("aria-invalid", "true");
  } else {
    picker.display.removeAttribute("aria-invalid");
  }
}

function commitTypedDate(picker) {
  const iso = parseTypedDate(picker.display.value);
  if (iso === null) {
    setDateInvalid(picker, true);
    return;
  }
  setDateInvalid(picker, false);
  setPickerValue(picker, iso);
  picker.display.value = formatDisplayDate(iso);
  if (activeDatePicker === picker && iso) {
    picker.viewDate = fromIsoDate(iso);
    picker.focusDate = picker.viewDate;
    renderDatePicker();
  }
}

function openDatePicker(picker, { focusGrid = false } = {}) {
  if (activeDatePicker && activeDatePicker !== picker) {
    closeDatePicker();
  }
  if (activeDatePicker !== picker) {
    const selected = fromIsoDate(picker.input.value) || new Date();
    picker.viewDate = new Date(selected.getFullYear(), selected.getMonth(), 1);
    picker.focusDate = selected;
    picker.mode = "days";
    picker.popover = document.createElement("div");
    picker.popover.className = "date-popover";
    picker.popover.setAttribute("role", "dialog");
    picker.popover.setAttribute("aria-label", "Choose date");
    picker.popover.addEventListener("click", handleDatePickerClick);
    picker.popover.addEventListener("keydown", handleDatePickerKeydown);
    document.body.append(picker.popover);
    activeDatePicker = picker;
    picker.field.classList.add("is-open");
    picker.display.setAttribute("aria-expanded", "true");
    renderDatePicker();
    positionDatePicker();
  }
  if (focusGrid) {
    focusActiveDay();
  }
}

function closeDatePicker({ restoreFocus = false } = {}) {
  const picker = activeDatePicker;
  if (!picker) {
    return;
  }
  activeDatePicker = null;
  picker.popover.remove();
  picker.popover = null;
  picker.field.classList.remove("is-open");
  picker.display.setAttribute("aria-expanded", "false");
  if (restoreFocus) {
    picker.display.focus();
  }
}

function positionDatePicker() {
  const { field, popover } = activeDatePicker;
  const rect = field.getBoundingClientRect();
  const width = popover.offsetWidth;
  const height = popover.offsetHeight;
  const gap = 6;
  const margin = 8;
  const fitsBelow = rect.bottom + gap + height <= window.innerHeight - margin;
  const top = fitsBelow || rect.top - gap - height < margin ? rect.bottom + gap : rect.top - gap - height;
  const left = Math.max(margin, Math.min(rect.left, window.innerWidth - width - margin));
  popover.style.top = `${Math.round(top)}px`;
  popover.style.left = `${Math.round(left)}px`;
}

function renderDatePicker() {
  const picker = activeDatePicker;
  const { viewDate } = picker;
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const chevron = (direction) =>
    `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${direction === "prev" ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"}"/></svg>`;
  const isDays = picker.mode === "days";
  const head = `
    <div class="date-popover-head">
      <button type="button" class="date-popover-title" data-action="toggle-mode" aria-label="${isDays ? "Choose month and year" : "Back to days"}">
        ${isDays ? `${DATE_PICKER_MONTHS[month]} <span>${year}</span>` : `<span class="is-strong">${year}</span>`}
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="${isDays ? "m6 9 6 6 6-6" : "m6 15 6-6 6 6"}"/></svg>
      </button>
      <div class="date-popover-nav">
        <button type="button" data-action="prev" aria-label="${isDays ? "Previous month" : "Previous year"}">${chevron("prev")}</button>
        <button type="button" data-action="next" aria-label="${isDays ? "Next month" : "Next year"}">${chevron("next")}</button>
      </div>
    </div>`;

  const selectedIso = picker.input.value;
  const todayIso = toIsoDate(new Date());
  let body;

  if (isDays) {
    const first = new Date(year, month, 1);
    const start = addDays(first, -((first.getDay() + 6) % 7));
    const focusIso = toIsoDate(picker.focusDate);
    const cells = Array.from({ length: 42 }, (_, index) => {
      const date = addDays(start, index);
      const iso = toIsoDate(date);
      const classes = ["date-day"];
      if (date.getMonth() !== month) classes.push("is-outside");
      if (index % 7 >= 5) classes.push("is-weekend");
      if (iso === selectedIso) classes.push("is-selected");
      if (iso === todayIso) classes.push("is-today");
      const label = date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
      return `<button type="button" class="${classes.join(" ")}" data-date="${iso}" tabindex="${iso === focusIso ? 0 : -1}" aria-label="${label}${iso === todayIso ? ", today" : ""}"${iso === selectedIso ? ' aria-pressed="true"' : ""}>${date.getDate()}</button>`;
    }).join("");
    body = `
      <div class="date-weekdays" aria-hidden="true">${DATE_PICKER_WEEKDAYS.map((day) => `<span>${day}</span>`).join("")}</div>
      <div class="date-days">${cells}</div>`;
  } else {
    const selected = fromIsoDate(selectedIso);
    const now = new Date();
    body = `<div class="date-months">${DATE_PICKER_MONTHS.map((name, index) => {
      const classes = ["date-month"];
      if (selected && selected.getFullYear() === year && selected.getMonth() === index) classes.push("is-selected");
      if (now.getFullYear() === year && now.getMonth() === index) classes.push("is-today");
      return `<button type="button" class="${classes.join(" ")}" data-month="${index}" tabindex="${index === month ? 0 : -1}">${name.slice(0, 3)}</button>`;
    }).join("")}</div>`;
  }

  picker.popover.innerHTML = `${head}${body}
    <div class="date-popover-foot">
      <button type="button" class="date-clear" data-action="clear">Clear</button>
      <button type="button" class="date-today" data-action="today">Today</button>
    </div>`;
}

function focusActiveDay() {
  activeDatePicker?.popover.querySelector('.date-days [tabindex="0"], .date-months [tabindex="0"]')?.focus();
}

function selectDate(picker, iso) {
  setPickerValue(picker, iso);
  closeDatePicker({ restoreFocus: true });
}

function moveDatePickerFocus(date) {
  const picker = activeDatePicker;
  picker.focusDate = date;
  picker.viewDate = new Date(date.getFullYear(), date.getMonth(), 1);
  renderDatePicker();
  focusActiveDay();
}

function handleDatePickerClick(event) {
  const picker = activeDatePicker;
  const target = event.target.closest("button");
  if (!picker || !target) {
    return;
  }

  if (target.dataset.date) {
    selectDate(picker, target.dataset.date);
    return;
  }
  if (target.dataset.month) {
    picker.mode = "days";
    picker.viewDate = new Date(picker.viewDate.getFullYear(), Number(target.dataset.month), 1);
    picker.focusDate = picker.viewDate;
    renderDatePicker();
    focusActiveDay();
    return;
  }

  const step = picker.mode === "days" ? 1 : 12;
  switch (target.dataset.action) {
    case "prev":
    case "next":
      picker.viewDate = addMonthsClamped(picker.viewDate, target.dataset.action === "prev" ? -step : step);
      picker.focusDate = picker.viewDate;
      renderDatePicker();
      picker.popover.querySelector(`[data-action="${target.dataset.action}"]`)?.focus();
      break;
    case "toggle-mode":
      picker.mode = picker.mode === "days" ? "months" : "days";
      renderDatePicker();
      picker.popover.querySelector('[data-action="toggle-mode"]')?.focus();
      break;
    case "clear":
      selectDate(picker, "");
      break;
    case "today":
      selectDate(picker, toIsoDate(new Date()));
      break;
    default:
      break;
  }
  positionDatePicker();
}

function handleDatePickerKeydown(event) {
  const picker = activeDatePicker;
  if (!picker) {
    return;
  }
  if (event.key === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    closeDatePicker({ restoreFocus: true });
    return;
  }
  if (event.key === "Tab") {
    // Keep focus inside the popover while it is open.
    const focusable = [...picker.popover.querySelectorAll('button:not([tabindex="-1"])')];
    const index = focusable.indexOf(document.activeElement);
    if (event.shiftKey && index <= 0) {
      event.preventDefault();
      focusable.at(-1)?.focus();
    } else if (!event.shiftKey && index === focusable.length - 1) {
      event.preventDefault();
      focusable[0]?.focus();
    }
    return;
  }

  const target = event.target.closest("button");
  if (picker.mode === "days" && target?.dataset.date) {
    const current = fromIsoDate(target.dataset.date);
    const moves = {
      ArrowLeft: () => addDays(current, -1),
      ArrowRight: () => addDays(current, 1),
      ArrowUp: () => addDays(current, -7),
      ArrowDown: () => addDays(current, 7),
      Home: () => addDays(current, -((current.getDay() + 6) % 7)),
      End: () => addDays(current, 6 - ((current.getDay() + 6) % 7)),
      PageUp: () => addMonthsClamped(current, event.shiftKey ? -12 : -1),
      PageDown: () => addMonthsClamped(current, event.shiftKey ? 12 : 1),
    };
    if (moves[event.key]) {
      event.preventDefault();
      moveDatePickerFocus(moves[event.key]());
    }
  } else if (picker.mode === "months" && target?.dataset.month) {
    const offsets = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 };
    if (offsets[event.key] !== undefined) {
      event.preventDefault();
      const next = Number(target.dataset.month) + offsets[event.key];
      picker.viewDate = new Date(picker.viewDate.getFullYear(), next, 1);
      renderDatePicker();
      focusActiveDay();
    }
  }
}

enhanceDateInputs();

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeAuthInfoModal();
  }
});

document.addEventListener("DOMContentLoaded", async () => {
  const today = new Date().toISOString().slice(0, 10);
  const reportCreationDateInput = document.getElementById("reportCreationDate");

  resetAllEditableInputs();
  updateSortHeaders();

  if (reportCreationDateInput && !reportCreationDateInput.value) {
    reportCreationDateInput.value = today;
  }

  try {
    const config = await fetchConfig();
    applyManagedAuthUi(config);
    initPosthog(config);
    setPasswordRecoveryMode(hasRecoveryHash());
    bindInactivityListeners();

    if (config?.authEnabled && config.supabaseUrl && config.supabaseAnonKey) {
      supabase = createClient(config.supabaseUrl, config.supabaseAnonKey);
      const {
        data: { session },
      } = await supabase.auth.getSession();
      await updateAuthState(session);
      if (passwordRecoveryMode) {
        setAuthStatus("Set a new password to finish resetting your account.");
      }
      supabase.auth.onAuthStateChange(async (event, nextSession) => {
        if (event === "PASSWORD_RECOVERY") {
          setPasswordRecoveryMode(true);
          setAuthStatus("Set a new password to finish resetting your account.");
          await updateAuthState(nextSession);
          return;
        }

        await updateAuthState(nextSession);
      });

      if (session && managedAuth) {
        await loadProjects();
      }
      applyRouteVisibility();
      return;
    }

    await updateAuthState(null);
    if (config?.managedAuth) {
      await loadProjects();
    }
    applyRouteVisibility();
  } catch {
    await updateAuthState(null);
    applyRouteVisibility();
  }
});

window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    resetAllEditableInputs();
  }
});
