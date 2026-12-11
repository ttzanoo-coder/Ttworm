(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const backdrop = $("#settings-backdrop");
  const settingsPanel = $("#settings-panel");
  const settingsTitle = $("#settings-title");
  const toastRegion = $("#toast-region");
  const settingsTabs = $$(".settings-tab");
  const tabs = ["General", "Audio", "Visual", "Controls", "Shortcuts", "Performance"];
  const shortcutRows = [
    ["AFK", ["Q"]],
    ["Zoom", ["Scroll", "Numpad +, -"]],
    ["Next Skin", ["F"]],
    ["Next Hat", ["G"]],
    ["Play Again", ["R"]],
    ["Help Team", ["H"]],
    ["Reset Zoom", ["Z"]],
    ["Next Background", ["C"]],
    ["Auto Skin Change", ["J"]],
    ["Toggle Nicknames", ["N"]],
    ["Laser Open/Close", ["L"]],
    ["UI Drag & Drop", ["Shift + Mouse"]]
  ];
  const defaults = {
    name: "TTWorm", sound: true, music: false, effects: true, ambient: false,
    particles: true, glow: true, names: true, showHud: true, background: "Twilight",
    zoom: 100, sensitivity: 65, showFps: false, lowMotion: false, autoQuality: true,
    quality: "High", language: "English", colorblind: "Off", controls: "Mouse",
    performance: "Balanced"
  };
  let settings = { ...defaults, ...readSaved() };
  let currentTab = "General";
  let zoom = Number(settings.zoom) || 100;
  let backgroundIndex = 0;
  const backgrounds = ["Twilight", "Nebula", "Deep Space", "Aurora"];
  const backgroundStyles = [
    "radial-gradient(ellipse at 52% 50%, #281449 0%, #17102b 38%, #100d1c 75%)",
    "radial-gradient(ellipse at 52% 50%, #202052 0%, #16142f 40%, #0d0e1c 76%)",
    "radial-gradient(ellipse at 52% 50%, #153148 0%, #101b2c 40%, #0a0d18 76%)",
    "radial-gradient(ellipse at 52% 50%, #124138 0%, #14252d 40%, #0b1019 76%)"
  ];
  let toastTimer;

  function readSaved() {
    try { return JSON.parse(localStorage.getItem("ttworm-settings") || "{}"); }
    catch (error) { console.warn("TTWorm preferences could not be read.", error); return {}; }
  }
  function save() {
    try {
      localStorage.setItem("ttworm-settings", JSON.stringify(settings));
      $("#settings-save-state").textContent = "Changes are saved automatically";
    } catch (error) {
      $("#settings-save-state").textContent = "Could not save preferences on this device";
      console.warn("TTWorm preferences could not be saved.", error);
    }
  }
  function toast(title, detail = "") {
    clearTimeout(toastTimer);
    toastRegion.replaceChildren();
    const item = document.createElement("div");
    item.className = "toast";
    item.textContent = title;
    if (detail) {
      const extra = document.createElement("span");
      extra.textContent = detail;
      item.append(extra);
    }
    toastRegion.append(item);
    toastTimer = setTimeout(() => item.remove(), 3300);
  }
  function settingRow(title, description, control) {
    return `<div class="setting-row"><div class="setting-copy"><strong>${title}</strong>${description ? `<small>${description}</small>` : ""}</div><div class="setting-control">${control}</div></div>`;
  }
  function toggle(key, label = "Toggle") {
    return `<button class="toggle" type="button" role="switch" aria-label="${label}" aria-checked="${Boolean(settings[key])}" data-setting="${key}"></button>`;
  }
  function select(key, options, label) {
    return `<select class="select-control" aria-label="${label}" data-setting="${key}">${options.map(option => `<option${settings[key] === option ? " selected" : ""}>${option}</option>`).join("")}</select>`;
  }
  function range(key, min, max, label) {
    return `<div class="control-inline"><input class="range-control" type="range" min="${min}" max="${max}" value="${settings[key]}" aria-label="${label}" data-setting="${key}"><span class="value-label" data-value-for="${key}">${settings[key]}%</span></div>`;
  }
  function contentForTab(tab) {
    if (tab === "Shortcuts") {
      return `<div class="setting-group-title">Keyboard shortcuts</div><div class="shortcut-list">${shortcutRows.map(([name, keys]) => `<div class="shortcut-row"><span>${name}</span><span class="shortcut-keys">${keys.map((key, index) => `${index ? '<span class="key-separator">/</span>' : ""}<kbd class="keycap">${key}</kbd>`).join("")}</span></div>`).join("")}</div><div class="hint-box">Shortcuts are reference-only in this static preview. Input bindings are not connected to a live Wormate game.</div>`;
    }
    if (tab === "General") {
      return `<div class="setting-group-title">Player profile</div>${settingRow("Worm name", "Shown above your character in the arena.", `<input class="text-control" maxlength="18" value="${escapeHtml(settings.name)}" aria-label="Worm name" data-setting="name">`)}${settingRow("Language", "Interface language.", select("language", ["English", "Español", "Français", "Deutsch"], "Language"))}<div class="setting-group-title" style="margin-top:17px">Interface</div>${settingRow("Show player names", "Display names above worms.", toggle("names", "Show player names"))}${settingRow("Show game HUD", "Keep score and session details visible.", toggle("showHud", "Show game HUD"))}${settingRow("Colorblind mode", "Adjust interface accents for visibility.", select("colorblind", ["Off", "Deuteranopia", "Protanopia", "Tritanopia"], "Colorblind mode"))}<div class="setting-group-title" style="margin-top:17px">Tim Map userscript</div><div class="tim-map-box"><h3>Install Tim Map</h3><p>When supplied, download the original file unchanged and install it with a compatible userscript manager. iPhone and iPad installation depends on browser and extension support.</p><a class="download-button" id="tim-map-download" href="#" aria-disabled="true">↓ Download userscript</a><p class="missing-file" id="tim-map-status">Original userscript not included yet. Add it as <code>assets/tim-map.user.js</code>.</p></div>`;
    }
    if (tab === "Audio") {
      return `<div class="setting-group-title">Sound</div>${settingRow("Master sound", "Mute or enable all interface audio.", toggle("sound", "Master sound"))}${settingRow("Music", "Background music in the game.", toggle("music", "Music"))}${settingRow("Sound effects", "Collectibles and interface feedback.", toggle("effects", "Sound effects"))}${settingRow("Ambient audio", "Subtle arena atmosphere.", toggle("ambient", "Ambient audio"))}<div class="hint-box">Audio controls are ready for a connected game. This preview does not play game audio.</div>`;
    }
    if (tab === "Visual") {
      return `<div class="setting-group-title">Arena appearance</div>${settingRow("Background", "Choose the preview arena palette.", select("background", backgrounds, "Background"))}${settingRow("Glow effects", "Soft neon light around the worm and treats.", toggle("glow", "Glow effects"))}${settingRow("Particles", "Floating ambient sparkles.", toggle("particles", "Particles"))}${settingRow("Zoom level", "Adjust the arena preview scale.", range("zoom", 70, 140, "Zoom level"))}${settingRow("Motion effects", "Reduce transitions and ambient movement.", toggle("lowMotion", "Reduced motion"))}`;
    }
    if (tab === "Controls") {
      return `<div class="setting-group-title">Input preferences</div>${settingRow("Primary control", "Input style for a connected game.", select("controls", ["Mouse", "Keyboard", "Touch"], "Primary control"))}${settingRow("Pointer sensitivity", "Preview-only preference for pointer input.", range("sensitivity", 10, 100, "Pointer sensitivity"))}${settingRow("Touch guidance", "Show drag and pinch hints on small screens.", toggle("showHud", "Touch guidance"))}<div class="hint-box">Touch-optimized layout is active. Gameplay input requires a compatible connected game service.</div>`;
    }
    return `<div class="setting-group-title">Performance</div>${settingRow("Graphics quality", "Effects and rendering quality.", select("quality", ["Auto", "High", "Medium", "Low"], "Graphics quality"))}${settingRow("Automatic quality", "Adapt visual detail to your device.", toggle("autoQuality", "Automatic quality"))}${settingRow("Show FPS", "Display render performance.", toggle("showFps", "Show FPS"))}${settingRow("Power mode", "Balance visual effects and efficiency.", select("performance", ["Balanced", "Battery saver", "Performance"], "Power mode"))}${settingRow("Reduced motion", "Limit ambient motion and transitions.", toggle("lowMotion", "Reduced motion"))}`;
  }
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
  }
  function renderTab(tab) {
    currentTab = tab;
    settingsTitle.textContent = tab;
    settingsPanel.innerHTML = contentForTab(tab);
    settingsTabs.forEach(button => {
      const active = button.dataset.tab === tab;
      button.classList.toggle("active", active);
      button.setAttribute("aria-current", active ? "page" : "false");
    });
  }
  function openSettings(tab = "General") {
    backdrop.hidden = false;
    document.body.style.overflow = "hidden";
    renderTab(tabs.includes(tab) ? tab : "General");
    $("#close-settings").focus();
  }
  function closeSettings() {
    backdrop.hidden = true;
    document.body.style.overflow = "";
  }
  function setZoom(value) {
    zoom = Math.max(70, Math.min(140, value));
    $("#zoom-level").textContent = `${zoom}%`;
    settings.zoom = zoom;
    save();
  }
  function applyBackground() {
    backgroundIndex = Math.max(0, backgrounds.indexOf(settings.background));
    $("#background-name").textContent = settings.background;
    $("#game-stage").style.background = backgroundStyles[backgroundIndex];
  }
  function applyDisplayPreferences() {
    $(".worm-nameplate").hidden = !settings.names;
    $$(".stage-stats, .stage-bottom").forEach(element => { element.hidden = !settings.showHud; });
  }

  $$(".settings-tab").forEach(button => button.addEventListener("click", () => renderTab(button.dataset.tab)));
  $$("[data-open-settings]").forEach(button => button.addEventListener("click", () => openSettings(button.dataset.tab || "General")));
  $("#close-settings").addEventListener("click", closeSettings);
  $("#done-settings").addEventListener("click", closeSettings);
  backdrop.addEventListener("click", event => { if (event.target === backdrop) closeSettings(); });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !backdrop.hidden) closeSettings();
    if ((event.ctrlKey || event.metaKey) && event.key === ",") { event.preventDefault(); openSettings(); }
  });
  settingsPanel.addEventListener("click", event => {
    const downloadLink = event.target.closest("#tim-map-download");
    if (downloadLink && downloadLink.getAttribute("aria-disabled") === "true") {
      event.preventDefault();
      toast("Tim Map file not included", "Add your original userscript as assets/tim-map.user.js to enable its download.");
      return;
    }
    const button = event.target.closest("[data-setting]");
    if (!button || button.tagName !== "BUTTON") return;
    const key = button.dataset.setting;
    settings[key] = button.getAttribute("aria-checked") !== "true";
    button.setAttribute("aria-checked", String(settings[key]));
    save();
    if (key === "sound") $("#sound-toggle").classList.toggle("muted-ui", !settings.sound);
    if (key === "names" || key === "showHud") applyDisplayPreferences();
  });
  settingsPanel.addEventListener("input", event => {
    const input = event.target.closest("[data-setting]");
    if (!input) return;
    const key = input.dataset.setting;
    settings[key] = input.type === "range" ? Number(input.value) : input.value;
    const value = $(`[data-value-for="${key}"]`, settingsPanel);
    if (value) value.textContent = `${input.value}%`;
    if (key === "name") {
      $("#player-name").value = input.value;
      $("#player-name-display").textContent = input.value || "TTWorm";
    }
    if (key === "background") {
      applyBackground();
    }
    if (key === "names" || key === "showHud") applyDisplayPreferences();
    if (key === "zoom") setZoom(Number(input.value));
    else save();
  });
  $("#player-name").addEventListener("input", event => {
    settings.name = event.target.value;
    $("#player-name-display").textContent = event.target.value || "TTWorm";
    save();
  });
  $("#play-button").addEventListener("click", () => {
    const name = $("#player-name").value.trim().slice(0, 18) || "TTWorm";
    settings.name = name;
    $("#player-name").value = name;
    $("#player-name-display").textContent = name;
    save();
    toast("Preview is ready", "TTWorm is not connected to a live multiplayer game service.");
  });
  $("#sound-toggle").addEventListener("click", () => {
    settings.sound = !settings.sound;
    $("#sound-toggle").classList.toggle("muted-ui", !settings.sound);
    save();
    toast(settings.sound ? "Sound enabled" : "Sound muted", "No game audio is played in this preview.");
  });
  $("#fullscreen-button").addEventListener("click", async () => {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
      else await document.exitFullscreen();
    } catch (error) { toast("Fullscreen unavailable", "Your browser may block fullscreen from this page."); }
  });
  $("#zoom-out").addEventListener("click", () => setZoom(zoom - 10));
  $("#zoom-in").addEventListener("click", () => setZoom(zoom + 10));
  $("#background-button").addEventListener("click", () => {
    backgroundIndex = (backgroundIndex + 1) % backgrounds.length;
    settings.background = backgrounds[backgroundIndex];
    applyBackground();
    save();
  });
  const timMapClick = () => openSettings("General");
  $("#tim-map-button").addEventListener("click", timMapClick);
  $("#tim-map-footer").addEventListener("click", () => {
    openSettings("General");
    toast("Tim Map file not included", "Add your original userscript as assets/tim-map.user.js to enable its download.");
  });

  function syncSavedSettings() {
    $("#player-name").value = settings.name || defaults.name;
    $("#player-name-display").textContent = settings.name || defaults.name;
    applyBackground();
    applyDisplayPreferences();
    $("#zoom-level").textContent = `${zoom}%`;
    $("#sound-toggle").classList.toggle("muted-ui", !settings.sound);
  }
  syncSavedSettings();
  renderTab(currentTab);

  // Decorative canvas scene; it is deliberately not a gameplay client.
  const canvas = $("#arena-canvas");
  const ctx = canvas.getContext("2d", { alpha: true });
  let width = 0, height = 0, frame = 0, lastTime = 0, dpr = 1;
  let reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches || settings.lowMotion;
  let pointer = { x: .52, y: .53, active: false };
  let particles = [];
  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    particles = Array.from({ length: Math.min(54, Math.floor(width * height / 14500)) }, () => ({
      x: Math.random() * width, y: Math.random() * height, r: Math.random() * 1.6 + .4,
      phase: Math.random() * Math.PI * 2, speed: Math.random() * .004 + .002
    }));
  }
  function drawWorm(time) {
    const cx = width * (pointer.active ? pointer.x : .52);
    const cy = height * (pointer.active ? pointer.y : .52);
    const scale = zoom / 100;
    const length = 28;
    const points = [];
    for (let i = 0; i < length; i++) {
      const t = i / length;
      const wave = reducedMotion ? 0 : Math.sin(time * .0014 - i * .17) * 11;
      const x = cx + Math.cos(time * .00035 - t * 1.25) * t * 125 * scale + Math.sin(t * 3.4) * 15 * scale;
      const y = cy + Math.sin(time * .00035 - t * 1.25) * t * 84 * scale + wave * t;
      points.push({ x, y, radius: (15 - t * 7) * scale });
    }
    if (settings.glow) {
      ctx.save();
      ctx.shadowColor = "#b569ff";
      ctx.shadowBlur = 26;
      ctx.beginPath();
      points.forEach((point, index) => index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y));
      ctx.strokeStyle = "#b86aff88";
      ctx.lineWidth = 19 * scale;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke();
      ctx.restore();
    }
    points.forEach((point, index) => {
      const color = index < 3 ? ["#f3c9ff", "#d99aff", "#bf76ff"][index] : index % 2 ? "#994fe0" : "#b566f0";
      ctx.beginPath();
      ctx.fillStyle = color;
      ctx.shadowColor = settings.glow ? "#b567ff" : "transparent";
      ctx.shadowBlur = settings.glow ? 12 : 0;
      ctx.arc(point.x, point.y, point.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.fillStyle = "rgba(255,255,255,.13)";
      ctx.ellipse(point.x - point.radius * .2, point.y - point.radius * .28, point.radius * .48, point.radius * .22, -.45, 0, Math.PI * 2);
      ctx.fill();
    });
    const head = points[0];
    ctx.fillStyle = "#fff4ff";
    ctx.beginPath(); ctx.arc(head.x + 4, head.y - 4, 2.2 * scale, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(head.x + 4, head.y + 4, 2.2 * scale, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#33174e";
    ctx.beginPath(); ctx.arc(head.x + 4.7, head.y - 4, 1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(head.x + 4.7, head.y + 4, 1, 0, Math.PI * 2); ctx.fill();
  }
  function draw(time) {
    if (!ctx || !width || !height) return;
    ctx.clearRect(0, 0, width, height);
    const themeColors = ["#d0a0ff", "#79d7ff", "#ff9f70", "#71e5c4"];
    particles.forEach((particle, i) => {
      const alpha = .12 + (Math.sin(time * particle.speed + particle.phase) + 1) * .14;
      if (!settings.particles && i % 2) return;
      ctx.beginPath();
      ctx.fillStyle = themeColors[i % themeColors.length];
      ctx.globalAlpha = alpha;
      ctx.arc(particle.x, particle.y + (reducedMotion ? 0 : Math.sin(time * .0003 + particle.phase) * 8), particle.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    for (let i = 0; i < 13; i++) {
      const x = (width * (.12 + (i * .173) % .76) + Math.sin(time * .00025 + i) * 14);
      const y = height * (.15 + (i * .271) % .7);
      const r = 2.2 + ((i * 3) % 4) * .55;
      ctx.beginPath(); ctx.fillStyle = ["#f8c56d", "#8cebd2", "#e7a5ff", "#84c9ff"][i % 4];
      ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 10;
      ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
      ctx.beginPath(); ctx.fillStyle = "#ffffff95"; ctx.arc(x - r * .3, y - r * .3, r * .3, 0, Math.PI * 2); ctx.fill();
    }
    drawWorm(time);
    frame = requestAnimationFrame(draw);
    lastTime = time;
  }
  const resizeObserver = new ResizeObserver(resizeCanvas);
  resizeObserver.observe(canvas);
  resizeCanvas();
  frame = requestAnimationFrame(draw);
  canvas.addEventListener("pointermove", event => {
    const rect = canvas.getBoundingClientRect();
    pointer = { x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height, active: true };
  });
  canvas.addEventListener("pointerleave", () => { pointer.active = false; });
  settingsPanel.addEventListener("change", event => {
    const input = event.target.closest("[data-setting]");
    if (!input) return;
    const key = input.dataset.setting;
    settings[key] = input.value;
    if (key === "background") {
      applyBackground();
    }
    save();
  });
  settingsPanel.addEventListener("click", event => {
    if (event.target.closest('[data-setting="lowMotion"]')) {
      setTimeout(() => { reducedMotion = Boolean(settings.lowMotion); }, 0);
    }
  });
  window.addEventListener("pagehide", () => { cancelAnimationFrame(frame); resizeObserver.disconnect(); }, { once: true });
})();
