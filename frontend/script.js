/* ============================================================
   SA Energy Demand Forecaster — Frontend Behaviour
   Plain JavaScript: browser info, API calls, slideshow,
   form validation, multi-column control, and UI events.
   ============================================================ */

let chartInstance = null;
let currentSlide = 0;
let slideTimer = null;

/* ---------- Browser / Navigator Info ---------- */
function getBrowserInfoHtml() {
  const appName = navigator.appName;
  const appCodeName = navigator.appCodeName;
  const userAgent = navigator.userAgent;
  const platform = navigator.platform;
  const language = navigator.language;
  const onLine = navigator.onLine;
  const cookieEnabled = navigator.cookieEnabled;
  const hardwareConcurrency = navigator.hardwareConcurrency ?? "N/A";
  const maxTouchPoints = navigator.maxTouchPoints ?? "N/A";

  const javaEnabled =
    typeof navigator.javaEnabled === "function"
      ? navigator.javaEnabled()
      : "N/A";

  let vibrateStatus = "unsupported";
  if (typeof navigator.vibrate === "function") {
    navigator.vibrate(10);
    vibrateStatus = "navigator.vibrate(10) called";
  }

  return `
    <p><strong>Browser:</strong> ${appName} (${appCodeName})</p>
    <p><strong>Platform:</strong> ${platform} · <strong>Language:</strong> ${language}</p>
    <p><strong>Online:</strong> ${onLine} · <strong>Cookies:</strong> ${cookieEnabled}</p>
    <p><strong>CPU threads:</strong> ${hardwareConcurrency} · <strong>Touch points:</strong> ${maxTouchPoints}</p>
    <p><strong>javaEnabled():</strong> ${javaEnabled} · <strong>vibrate():</strong> ${vibrateStatus}</p>
    <p><strong>User-Agent:</strong> ${userAgent}</p>
  `;
}

function displayNavigatorInfo() {
  const box = document.getElementById("navigator-info");
  if (!box) return;
  box.innerHTML = getBrowserInfoHtml();
}

function toggleBrowserInfo() {
  const box = document.getElementById("browserInfo");
  const btn = document.getElementById("showBrowserInfo");
  if (!box || !btn) return;

  const isHidden = box.style.display === "none" || !box.style.display;
  if (isHidden) {
    box.innerHTML = getBrowserInfoHtml();
    box.style.display = "block";
    btn.textContent = "Hide Browser Info";
  } else {
    box.style.display = "none";
    btn.textContent = "Show Browser Info";
  }
}

/* ---------- Dashboard API Calls ---------- */
function updateSummary(hours, demand) {
  const maxVal = Math.max(...demand);
  const maxHour = demand.indexOf(maxVal);
  const avgVal = demand.reduce((a, b) => a + b, 0) / demand.length;

  const bigPeak = document.getElementById("big-peak");
  const heroAvg = document.getElementById("hero-avg");
  const peakMeta = document.getElementById("peak-meta");
  const avgMeta = document.getElementById("avg-meta");

  if (bigPeak) bigPeak.innerHTML = maxVal.toLocaleString() + "<span>MW</span>";
  if (heroAvg)
    heroAvg.textContent = Math.round(avgVal).toLocaleString() + " MW";
  if (peakMeta) {
    peakMeta.textContent =
      "24-hour simulated demand curve · Peak at " +
      String(maxHour).padStart(2, "0") +
      ":00";
  }
  if (avgMeta)
    avgMeta.textContent = "Average demand: " + avgVal.toFixed(1) + " MW";
}

function drawForecast(hours, demand) {
  const canvas = document.getElementById("chart");
  if (!canvas || typeof Chart === "undefined") return;

  const ctx = canvas.getContext("2d");
  if (chartInstance) chartInstance.destroy();

  chartInstance = new Chart(ctx, {
    type: "line",
    data: {
      labels: hours.map((h) => String(h).padStart(2, "0") + ":00"),
      datasets: [
        {
          label: "Demand (MW)",
          data: demand,
          borderColor: "#d9534f",
          backgroundColor: "rgba(37, 99, 235, 0.12)",
          fill: true,
          tension: 0.35,
          pointRadius: 4,
          pointBackgroundColor: "#2f4858",
          borderWidth: 3,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => " " + ctx.parsed.y.toLocaleString() + " MW",
          },
        },
      },
      scales: {
        y: {
          title: { display: true, text: "Demand (MW)" },
          suggestedMin: 24000,
          suggestedMax: 34000,
        },
        x: { title: { display: true, text: "Hour of day" } },
      },
    },
  });
}

async function loadHealth() {
  const badge = document.getElementById("api-status");
  const ticker = document.getElementById("ticker-text");
  if (!badge) return;

  try {
    const res = await fetch(API_BASE + "/health");
    const data = await res.json();
    badge.textContent = "Online";
    if (ticker) {
      ticker.textContent =
        "⚡ Live Grid Monitor — Backend Online (" +
        data.project +
        ") · Forecasts stored in MongoDB";
    }
  } catch (err) {
    badge.textContent = "Offline";
    if (ticker) {
      ticker.textContent =
        "⚠️ Backend Offline — start FastAPI to load live forecasts";
    }
  }
}

async function loadForecast() {
  const res = await fetch(API_BASE + "/forecast");
  const data = await res.json();
  updateSummary(data.hours, data.demand_mw);
  drawForecast(data.hours, data.demand_mw);
}

function renderHistory(items) {
  const list = document.getElementById("history-list");
  const count = document.getElementById("saved-count");
  if (!list) return;

  list.innerHTML = "";
  if (count) count.textContent = items.length;

  if (!items.length) {
    list.innerHTML = '<div class="forecast-row">No saved runs yet.</div>';
    return;
  }

  items.forEach((item, idx) => {
    const row = document.createElement("div");
    row.className = "forecast-row";
    const dt = new Date(item.created_at);
    const day = dt.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
    const time = dt.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    row.innerHTML = `
      <div class="row-day">
        <strong>Run ${idx + 1}</strong>
        <span>${day} ${time}</span>
      </div>
      <div class="row-values">
        <span>⛅ ${item.peak_mw.toLocaleString()} MW peak</span>
        <span>Avg ${item.average_mw.toFixed(0)} MW</span>
      </div>
      <span class="row-arrow">›</span>
    `;
    list.appendChild(row);
  });
}

async function loadHistory() {
  const list = document.getElementById("history-list");
  try {
    const res = await fetch(API_BASE + "/history");
    const items = await res.json();
    renderHistory(items);
  } catch (err) {
    if (list)
      list.innerHTML =
        '<div class="forecast-row">Could not load /history</div>';
  }
}

async function generateNewForecast() {
  const btn = document.getElementById("new-forecast-btn");
  if (!btn) return;
  btn.disabled = true;
  btn.textContent = "⏳ Generating...";
  try {
    await loadForecast();
    await loadHistory();
  } finally {
    btn.disabled = false;
    btn.textContent = "⭐ Generate New Forecast";
  }
}

/* ---------- UI Toggles ---------- */
function togglePeaks(event) {
  const pins = document.getElementById("peak-pins");
  if (!pins) return;
  const hidden = pins.style.display === "none";
  pins.style.display = hidden ? "block" : "none";
  event.target.textContent = hidden
    ? "⚠️ Hide Peak Callouts"
    : "⚠️ Show Peak Callouts";
}

function toggleChart(event) {
  const stage = document.getElementById("chart-stage");
  if (!stage) return;
  const hidden = stage.style.visibility === "hidden";
  stage.style.visibility = hidden ? "visible" : "hidden";
  event.target.textContent = hidden ? "⛅ Hide Forecast" : "⛅ Show Forecast";
}

let chartScale = 1;
function zoomChart(delta) {
  const stage = document.getElementById("chart-stage");
  if (!stage) return;
  chartScale = Math.min(1.3, Math.max(0.8, chartScale + delta));
  stage.style.transform = `scale(${chartScale})`;
}

function filterHistory() {
  const input = document.getElementById("town-search");
  if (!input) return;
  const q = input.value.toLowerCase();
  document.querySelectorAll("#history-list .forecast-row").forEach((row) => {
    row.style.display = row.textContent.toLowerCase().includes(q) ? "" : "none";
  });
}

/* ---------- Off-canvas & Ticker ---------- */
function openMenu() {
  const menu = document.getElementById("offcanvas-menu");
  const overlay = document.getElementById("offcanvas-overlay");
  const toggle = document.getElementById("menu-toggle");
  if (menu) menu.classList.add("open");
  if (overlay) overlay.classList.add("show");
  if (toggle) toggle.setAttribute("aria-expanded", "true");
}

function closeMenu() {
  const menu = document.getElementById("offcanvas-menu");
  const overlay = document.getElementById("offcanvas-overlay");
  const toggle = document.getElementById("menu-toggle");
  if (menu) menu.classList.remove("open");
  if (overlay) overlay.classList.remove("show");
  if (toggle) toggle.setAttribute("aria-expanded", "false");
}

function toggleSlideBar() {
  const ticker = document.getElementById("ticker");
  const btn = document.getElementById("slide-toggle");
  if (!ticker || !btn) return;
  ticker.classList.toggle("collapsed");
  btn.textContent = ticker.classList.contains("collapsed")
    ? "Show ▼"
    : "Hide ▲";
}

/* ---------- Slideshow ---------- */
function showSlide(index) {
  const slides = document.querySelectorAll(".slide");
  const dots = document.querySelectorAll(".dot");
  if (!slides.length) return;

  currentSlide = (index + slides.length) % slides.length;
  slides.forEach((s, i) => s.classList.toggle("active", i === currentSlide));
  dots.forEach((d, i) => d.classList.toggle("active", i === currentSlide));
}

function buildDots() {
  const slides = document.querySelectorAll(".slide");
  const dotsContainer = document.getElementById("slide-dots");
  if (!dotsContainer || !slides.length) return;

  dotsContainer.innerHTML = "";
  slides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "dot" + (i === 0 ? " active" : "");
    dot.setAttribute("aria-label", "Go to slide " + (i + 1));
    dot.addEventListener("click", () => showSlide(i));
    dotsContainer.appendChild(dot);
  });
}

/* ---------- Multi-column Control ---------- */
function changeColumns(value) {
  const col = document.querySelector(".multi-column");
  if (col) col.style.columnCount = value;
}

/* ---------- Form Validation ---------- */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function setFormMessage(id, text, ok) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = text;
  el.classList.remove("error", "success");
  el.classList.add(ok ? "success" : "error");
}

function validatePreferences(event) {
  event.preventDefault();
  const baseLoad = Number(document.getElementById("base-load")?.value);
  const province = document.getElementById("province")?.value;
  const period = document.querySelector('input[name="period"]:checked');

  if (!baseLoad || baseLoad < 20000 || baseLoad > 40000) {
    setFormMessage(
      "preferences-message",
      "Base load must be between 20,000 and 40,000 MW.",
      false,
    );
    return;
  }
  if (!province) {
    setFormMessage("preferences-message", "Please select a province.", false);
    return;
  }
  if (!period) {
    setFormMessage(
      "preferences-message",
      "Please choose a time period.",
      false,
    );
    return;
  }
  setFormMessage("preferences-message", "Preferences valid.", true);
}

function validateReview(event) {
  event.preventDefault();
  const name = document.getElementById("review-name")?.value.trim();
  const email = document.getElementById("review-email")?.value.trim();
  const rating = document.querySelector('input[name="rating"]:checked');
  const comment = document.getElementById("review-comment")?.value.trim();

  if (!name || name.length < 2) {
    setFormMessage(
      "review-message",
      "Name must be at least 2 characters.",
      false,
    );
    return;
  }
  if (!isValidEmail(email)) {
    setFormMessage(
      "review-message",
      "Please enter a valid email address.",
      false,
    );
    return;
  }
  if (!rating) {
    setFormMessage("review-message", "Please select a rating.", false);
    return;
  }
  if (!comment || comment.length < 5) {
    setFormMessage(
      "review-message",
      "Comment must be at least 5 characters.",
      false,
    );
    return;
  }
  setFormMessage("review-message", "Review valid.", true);
}

function validateSignIn(event) {
  event.preventDefault();
  const user = document.getElementById("auth-username")?.value.trim();
  const pass = document.getElementById("auth-password")?.value;

  if (!user || user.length < 3) {
    setFormMessage(
      "signin-message",
      "Username/email must be at least 3 characters.",
      false,
    );
    return;
  }
  if (!isValidEmail(user) && !/^[a-zA-Z0-9_]{3,20}$/.test(user)) {
    setFormMessage(
      "signin-message",
      "Use a valid email or 3–20 char username.",
      false,
    );
    return;
  }
  if (
    !pass ||
    pass.length < 8 ||
    !/[A-Za-z]/.test(pass) ||
    !/[0-9]/.test(pass)
  ) {
    setFormMessage(
      "signin-message",
      "Password must be 8+ chars with at least one letter and one number.",
      false,
    );
    return;
  }
  setFormMessage("signin-message", "Validation passed.", true);
}

/* ---------- Password Show/Hide Toggle ---------- */
function initPasswordToggles() {
  document.querySelectorAll(".password-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-target");
      const input = document.getElementById(targetId);
      if (!input) return;

      const isVisible = input.type === "text";
      input.type = isVisible ? "password" : "text";
      btn.classList.toggle("showing", !isVisible);
      btn.setAttribute(
        "aria-label",
        isVisible ? "Show password" : "Hide password",
      );
      btn.setAttribute("aria-pressed", String(!isVisible));
    });
  });
}

/* ---------- Init & Events ---------- */
function init() {
  displayNavigatorInfo();
  buildDots();
  initPasswordToggles();

  if (document.getElementById("api-status")) loadHealth();
  if (document.getElementById("chart")) loadForecast();
  if (document.getElementById("history-list")) loadHistory();

  document.getElementById("menu-toggle")?.addEventListener("click", openMenu);
  document
    .getElementById("offcanvas-close")
    ?.addEventListener("click", closeMenu);
  document
    .getElementById("offcanvas-overlay")
    ?.addEventListener("click", closeMenu);
  document
    .getElementById("new-forecast-btn")
    ?.addEventListener("click", generateNewForecast);
  document
    .getElementById("toggle-peaks")
    ?.addEventListener("click", togglePeaks);
  document
    .getElementById("toggle-chart")
    ?.addEventListener("click", toggleChart);
  document
    .getElementById("zoom-in")
    ?.addEventListener("click", () => zoomChart(0.1));
  document
    .getElementById("zoom-out")
    ?.addEventListener("click", () => zoomChart(-0.1));

  document.getElementById("chart-stage")?.addEventListener("dblclick", () => {
    chartScale = 1;
    const stage = document.getElementById("chart-stage");
    if (stage) stage.style.transform = "scale(1)";
  });

  document
    .getElementById("town-search")
    ?.addEventListener("input", filterHistory);
  document
    .getElementById("town-search")
    ?.addEventListener("keyup", filterHistory);

  document.getElementById("search-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    filterHistory();
  });

  document
    .getElementById("preferences-form")
    ?.addEventListener("submit", validatePreferences);
  document
    .getElementById("review-form")
    ?.addEventListener("submit", validateReview);
  document
    .getElementById("signin-form")
    ?.addEventListener("submit", validateSignIn);
  document
    .getElementById("slide-toggle")
    ?.addEventListener("click", toggleSlideBar);

  document
    .getElementById("prev-slide")
    ?.addEventListener("click", () => showSlide(currentSlide - 1));
  document
    .getElementById("next-slide")
    ?.addEventListener("click", () => showSlide(currentSlide + 1));

  document
    .getElementById("column-range")
    ?.addEventListener("input", (e) => changeColumns(e.target.value));

  document
    .getElementById("showBrowserInfo")
    ?.addEventListener("click", toggleBrowserInfo);

  document.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("mouseover", () => {
      card.style.boxShadow = "0 4px 14px rgba(37,99,235,0.35)";
    });
    card.addEventListener("mouseout", () => {
      card.style.boxShadow = "";
    });
  });

  window.addEventListener("resize", displayNavigatorInfo);

  slideTimer = setInterval(() => showSlide(currentSlide + 1), 4000);
}

window.addEventListener("DOMContentLoaded", init);
