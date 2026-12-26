/* ---------- CONFIG & STATE ---------- */
const TILE = 36;
const COLS = 25; // 25 * 36 = 900
const ROWS = 16; // 16 * 36 = 576 -> padded slightly or scaled to 900x600
const SAVE_KEY = "helloWorldStudioSave_v2";

const canvas = document.getElementById("worldCanvas");
const ctx = canvas.getContext("2d");

const SCALE_X = canvas.width / (COLS * TILE);
const SCALE_Y = canvas.height / (ROWS * TILE);

let state = {
  budget: 2500,
  incomePerTick: 0,
  pop: 0,
  happiness: 50,
  timeOfDay: "day",
  unlockedAllPro: false,
  unlockedIds: [],
  grid: Array.from({ length: ROWS }, () => Array(COLS).fill(1)),
  lastIncomeAt: Date.now()
};

let selectedId = 1;
let isBulldoze = false;
let currentCat = "terrain";
let isPointerDown = false;
let hoverTile = { r: -1, c: -1 };

/* ---------- TOASTS ---------- */
function toast(message, isError = false) {
  const wrap = document.getElementById("toast-container");
  const el = document.createElement("div");
  el.className = `toast${isError ? " error" : ""}`;
  el.textContent = message;
  wrap.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateY(8px)";
    setTimeout(() => el.remove(), 220);
  }, 2600);
}

/* ---------- SAVE / LOAD ---------- */
function saveState(notify = false) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    if (notify) toast("Studio layout saved locally.");
  } catch (err) {
    toast("Could not save to browser storage.", true);
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) {
      buildStarterTown(false);
      return;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.grid) && parsed.grid.length === ROWS) {
      state = { ...state, ...parsed };
    }
  } catch {
    buildStarterTown(false);
  }
  recalcTelemetry();
}

/* ---------- ECONOMY & TELEMETRY ---------- */
function hasAdjacentRoad(r, c) {
  const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  return dirs.some(([dr, dc]) => {
    const nr = r + dr;
    const nc = c + dc;
    if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) return false;
    const mat = MATERIALS.find(m => m.id === state.grid[nr][nc]);
    return mat && (mat.kind === "road" || mat.kind === "crosswalk" || mat.kind === "bridge");
  });
}

function recalcTelemetry() {
  let pop = 0;
  let income = 0;
  let happyScore = 50;
  let tilesCount = 0;

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const mat = MATERIALS.find(m => m.id === state.grid[r][c]);
      if (!mat) continue;
      pop += mat.pop || 0;
      let tileInc = mat.inc || 0;
      if (tileInc > 0 && hasAdjacentRoad(r, c)) {
        tileInc = Math.round(tileInc * 1.25);
      }
      income += tileInc;
      happyScore += mat.hap || 0;
      if (mat.id !== 1) tilesCount++;
    }
  }

  state.pop = pop;
  state.incomePerTick = income;
  state.happiness = Math.max(0, Math.min(100, Math.round(happyScore / Math.max(1, 1 + tilesCount * 0.04))));

  document.getElementById("stat-budget").textContent = `$${state.budget.toLocaleString()}`;
  document.getElementById("stat-income").textContent = `+$${state.incomePerTick}/5s`;
  document.getElementById("stat-pop").textContent = state.pop.toLocaleString();
  document.getElementById("stat-happy").textContent = `${state.happiness}%`;
}

setInterval(() => {
  if (state.incomePerTick > 0) {
    state.budget += state.incomePerTick;
    recalcTelemetry();
    saveState(false);
  }
}, 5000);

/* ---------- STARTER TOWN ---------- */
function buildStarterTown(notify = true) {
  state.grid = Array.from({ length: ROWS }, () => Array(COLS).fill(1));

  // River across the right side
  for (let r = 0; r < ROWS; r++) {
    state.grid[r][19] = 2;
    state.grid[r][20] = 2;
  }

  // Main avenue & cross street
  for (let c = 2; c < 23; c++) {
    state.grid[7][c] = (c === 19 || c === 20) ? 27 : 25;
  }
  for (let r = 2; r < 14; r++) {
    state.grid[r][10] = r === 7 ? 26 : 25;
  }

  // Bridge over river
  state.grid[7][19] = 27;
  state.grid[7][20] = 27;

  // Residential & civic blocks
  const blocks = [
    [5, 4, 13], [5, 5, 14], [5, 6, 15], [5, 8, 28],
    [9, 4, 19], [9, 5, 20], [9, 6, 21], [9, 8, 32],
    [5, 12, 29], [5, 13, 30], [5, 14, 31],
    [9, 12, 39], [9, 13, 44], [9, 14, 38],
    [5, 22, 22], [9, 22, 50]
  ];
  blocks.forEach(([r, c, id]) => { state.grid[r][c] = id; });

  recalcTelemetry();
  saveState(false);
  if (notify) toast("Loaded Starter Town preset.");
}

/* ---------- PALETTE & INSPECTOR ---------- */
const materialsList = document.getElementById("materials-list");
const bulldozeBtn = document.getElementById("btn-bulldoze");

function isUnlocked(mat) {
  return mat.free || state.unlockedAllPro || state.unlockedIds.includes(mat.id);
}

function updateInspector(mat) {
  if (!mat) return;
  document.getElementById("insp-name").textContent = mat.name;
  const layer = mat.cat === "terrain" ? "Terrain" : "Structure";
  const bonus = mat.inc > 0 ? ` • +$${mat.inc}/5s` : "";
  document.getElementById("insp-meta").textContent = `Cost: $${mat.cost} • ${layer}${bonus}`;
  document.getElementById("insp-desc").textContent = mat.desc;
}

function renderMaterials() {
  const items = MATERIALS.filter(m => m.cat === currentCat);
  materialsList.innerHTML = "";

  items.forEach(mat => {
    const unlocked = isUnlocked(mat);
    const btn = document.createElement("button");
    btn.className = `mat-item${!isBulldoze && selectedId === mat.id ? " selected" : ""}${unlocked ? "" : " locked"}`;
    const priceLabel = unlocked ? `$${mat.cost}` : `🔒 $${mat.unlock || 250}`;

    btn.innerHTML = `
      <div class="mat-top">
        <span class="swatch" style="background:${mat.color}"></span>
        <span class="mat-cost">${priceLabel}</span>
      </div>
      <div class="mat-name">${mat.name}</div>
    `;

    btn.addEventListener("click", () => {
      updateInspector(mat);
      if (!unlocked) {
        const fee = mat.unlock || 250;
        if (state.budget >= fee) {
          state.budget -= fee;
          state.unlockedIds.push(mat.id);
          toast(`Unlocked ${mat.name} for $${fee}.`);
        } else {
          toast(`Need $${fee} revenue to unlock ${mat.name}, or enter Pro code.`, true);
          return;
        }
      }
      isBulldoze = false;
      bulldozeBtn.classList.remove("active");
      selectedId = mat.id;
      renderMaterials();
    });

    materialsList.appendChild(btn);
  });
}

document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    currentCat = tab.dataset.cat;
    renderMaterials();
  });
});

bulldozeBtn.addEventListener("click", () => {
  isBulldoze = !isBulldoze;
  bulldozeBtn.classList.toggle("active", isBulldoze);
  renderMaterials();
});

/* ---------- ARCHITECTURAL WATERCOLOR RENDERER ---------- */
function drawTile(r, c, mat) {
  const x = c * TILE;
  const y = r * TILE;

  // Base watercolor wash
  ctx.fillStyle = mat.cat === "terrain" ? mat.color : "#93ad88";
  ctx.fillRect(x, y, TILE, TILE);

  // Subtle pigment bleed
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fillRect(x + 2, y + 2, TILE - 4, TILE / 2);

  if (mat.kind === "water") {
    ctx.strokeStyle = "rgba(255,255,255,0.32)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 14);
    ctx.lineTo(x + 20, y + 14);
    ctx.moveTo(x + 15, y + 24);
    ctx.lineTo(x + 30, y + 24);
    ctx.stroke();
    return;
  }

  if (mat.kind === "road" || mat.kind === "crosswalk") {
    ctx.fillStyle = "#4b4f57";
    ctx.fillRect(x, y, TILE, TILE);
    ctx.strokeStyle = "rgba(236, 233, 226, 0.55)";
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y + TILE / 2);
    ctx.lineTo(x + TILE, y + TILE / 2);
    ctx.stroke();
    ctx.setLineDash([]);
    if (mat.kind === "crosswalk") {
      ctx.fillStyle = "rgba(236, 233, 226, 0.7)";
      for (let i = 4; i < TILE - 4; i += 7) {
        ctx.fillRect(x + i, y + 6, 3, TILE - 12);
      }
    }
    return;
  }

  if (mat.kind === "bridge") {
    ctx.fillStyle = "#7aa7bd";
    ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = "#9c8063";
    ctx.fillRect(x, y + 5, TILE, TILE - 10);
    ctx.strokeStyle = "#4a3b32";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x, y + 5, TILE, TILE - 10);
    return;
  }

  if (mat.kind === "tree" || mat.kind === "pine") {
    ctx.fillStyle = "rgba(30, 32, 36, 0.18)";
    ctx.beginPath();
    ctx.ellipse(x + 20, y + 24, 11, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = mat.color;
    ctx.beginPath();
    ctx.arc(x + 18, y + 17, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(40, 35, 30, 0.35)";
    ctx.lineWidth = 1.1;
    ctx.stroke();
    return;
  }

  if (mat.kind === "house" || mat.kind === "villa" || mat.kind === "shop" || mat.kind === "office") {
    // Drop shadow
    ctx.fillStyle = "rgba(20, 22, 26, 0.22)";
    ctx.fillRect(x + 7, y + 8, TILE - 12, TILE - 12);

    // Building body
    ctx.fillStyle = mat.color;
    ctx.fillRect(x + 5, y + 6, TILE - 12, TILE - 13);
    ctx.strokeStyle = "rgba(35, 30, 26, 0.5)";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x + 5, y + 6, TILE - 12, TILE - 13);

    // Roof ridge / glass highlight
    ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
    ctx.fillRect(x + 8, y + 9, TILE - 18, 7);

    // Lit windows at sunset / night
    if (state.timeOfDay !== "day") {
      ctx.fillStyle = "#f5d37a";
      ctx.fillRect(x + 9, y + 20, 4, 4);
      ctx.fillRect(x + 17, y + 20, 4, 4);
    }
    return;
  }

  if (mat.kind === "midrise" || mat.kind === "tower") {
    const pad = mat.kind === "tower" ? 4 : 6;
    ctx.fillStyle = "rgba(15, 17, 20, 0.3)";
    ctx.fillRect(x + pad + 3, y + pad + 3, TILE - pad * 2, TILE - pad * 2);

    ctx.fillStyle = mat.color;
    ctx.fillRect(x + pad, y + pad, TILE - pad * 2, TILE - pad * 2);
    ctx.strokeStyle = "rgba(25, 28, 34, 0.65)";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x + pad, y + pad, TILE - pad * 2, TILE - pad * 2);

    // Window grid
    ctx.fillStyle = state.timeOfDay === "day" ? "rgba(255,255,255,0.35)" : "#f5d37a";
    for (let wy = y + pad + 4; wy < y + TILE - pad - 4; wy += 6) {
      for (let wx = x + pad + 4; wx < x + TILE - pad - 4; wx += 6) {
        ctx.fillRect(wx, wy, 3, 3);
      }
    }
    return;
  }

  if (mat.kind === "fountain" || mat.kind === "solar" || mat.kind === "lamp" || mat.kind === "flowers" || mat.kind === "hedge" || mat.kind === "deck" || mat.kind === "plaza") {
    ctx.fillStyle = mat.color;
    ctx.beginPath();
    ctx.roundRect(x + 6, y + 6, TILE - 12, TILE - 12, 6);
    ctx.fill();
    ctx.strokeStyle = "rgba(40, 35, 30, 0.35)";
    ctx.lineWidth = 1;
    ctx.stroke();

    if (mat.kind === "lamp" && state.timeOfDay !== "day") {
      const glow = ctx.createRadialGradient(x + 18, y + 18, 2, x + 18, y + 18, 24);
      glow.addColorStop(0, "rgba(248, 214, 120, 0.7)");
      glow.addColorStop(1, "rgba(248, 214, 120, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x + 18, y + 18, 24, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function render() {
  ctx.save();
  ctx.scale(SCALE_X, SCALE_Y);

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const mat = MATERIALS.find(m => m.id === state.grid[r][c]) || MATERIALS[0];
      drawTile(r, c, mat);
    }
  }

  // Drafting grid lines
  ctx.strokeStyle = "rgba(30, 32, 36, 0.12)";
  ctx.lineWidth = 0.75;
  for (let r = 0; r <= ROWS; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * TILE);
    ctx.lineTo(COLS * TILE, r * TILE);
    ctx.stroke();
  }
  for (let c = 0; c <= COLS; c++) {
    ctx.beginPath();
    ctx.moveTo(c * TILE, 0);
    ctx.lineTo(c * TILE, ROWS * TILE);
    ctx.stroke();
  }

  // Hover cursor
  if (hoverTile.r >= 0 && hoverTile.c >= 0) {
    ctx.strokeStyle = isBulldoze ? "#d96b6b" : "#c9a66b";
    ctx.lineWidth = 2;
    ctx.strokeRect(hoverTile.c * TILE + 1, hoverTile.r * TILE + 1, TILE - 2, TILE - 2);
  }

  // Time-of-day atmospheric wash
  if (state.timeOfDay === "sunset") {
    ctx.fillStyle = "rgba(214, 126, 86, 0.22)";
    ctx.fillRect(0, 0, COLS * TILE, ROWS * TILE);
  } else if (state.timeOfDay === "night") {
    ctx.fillStyle = "rgba(22, 30, 54, 0.45)";
    ctx.fillRect(0, 0, COLS * TILE, ROWS * TILE);
  }

  ctx.restore();
  requestAnimationFrame(render);
}

/* ---------- INPUT ---------- */
function getTileFromEvent(e) {
  const rect = canvas.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * (COLS * TILE);
  const y = ((e.clientY - rect.top) / rect.height) * (ROWS * TILE);
  return { r: Math.floor(y / TILE), c: Math.floor(x / TILE) };
}

function applyBrush(e, forceErase = false) {
  const { r, c } = getTileFromEvent(e);
  if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return;

  if (forceErase || isBulldoze) {
    if (state.grid[r][c] !== 1) {
      state.grid[r][c] = 1;
      recalcTelemetry();
      saveState(false);
    }
    return;
  }

  const mat = MATERIALS.find(m => m.id === selectedId);
  if (!mat || state.grid[r][c] === mat.id) return;

  if (state.budget < mat.cost) {
    toast(`Insufficient budget ($${mat.cost} required).`, true);
    isPointerDown = false;
    return;
  }

  state.budget -= mat.cost;
  state.grid[r][c] = mat.id;
  recalcTelemetry();
  saveState(false);
}

canvas.addEventListener("pointermove", e => {
  hoverTile = getTileFromEvent(e);
  if (hoverTile.r >= 0 && hoverTile.r < ROWS && hoverTile.c >= 0 && hoverTile.c < COLS) {
    document.getElementById("coord-readout").textContent = `TILE: ${hoverTile.c}, ${hoverTile.r}`;
  }
  if (isPointerDown) applyBrush(e, e.buttons === 2);
});

canvas.addEventListener("pointerdown", e => {
  isPointerDown = true;
  applyBrush(e, e.button === 2);
});

window.addEventListener("pointerup", () => { isPointerDown = false; });
canvas.addEventListener("mouseleave", () => { hoverTile = { r: -1, c: -1 }; });
canvas.addEventListener("contextmenu", e => e.preventDefault());

/* ---------- CONTROLS ---------- */
document.querySelectorAll(".light-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".light-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.timeOfDay = btn.dataset.time;
    saveState(false);
  });
});

document.getElementById("btn-save").addEventListener("click", () => saveState(true));
document.getElementById("btn-starter").addEventListener("click", () => buildStarterTown(true));

document.getElementById("btn-clear").addEventListener("click", () => {
  state.grid = Array.from({ length: ROWS }, () => Array(COLS).fill(1));
  recalcTelemetry();
  saveState(false);
  toast("Canvas cleared to meadow.");
});

document.getElementById("btn-export").addEventListener("click", () => {
  const out = document.createElement("canvas");
  out.width = canvas.width + 48;
  out.height = canvas.height + 84;
  const oCtx = out.getContext("2d");

  oCtx.fillStyle = "#f5efe4";
  oCtx.fillRect(0, 0, out.width, out.height);
  oCtx.drawImage(canvas, 24, 24);

  oCtx.fillStyle = "#272a30";
  oCtx.font = "600 15px Inter, sans-serif";
  oCtx.fillText(`HELLOWORLD! ARCHITECTURAL PRINT  •  POP ${state.pop}  •  $${state.budget.toLocaleString()}`, 24, out.height - 22);

  oCtx.textAlign = "right";
  oCtx.fillStyle = "#6b717e";
  oCtx.fillText("hello.edscodehub.com", out.width - 24, out.height - 22);

  const link = document.createElement("a");
  link.download = "helloworld-drafting-print.png";
  link.href = out.toDataURL("image/png");
  link.click();
  toast("Exported architectural print.");
});

// Pro Modal
const proModal = document.getElementById("modal-pro");
document.getElementById("btn-pro").addEventListener("click", () => proModal.classList.remove("hidden"));
document.getElementById("close-pro").addEventListener("click", () => proModal.classList.add("hidden"));

document.getElementById("btn-unlock-pro").addEventListener("click", () => {
  const code = document.getElementById("pro-code").value.trim().toUpperCase();
  if (code === "STUDIO50") {
    state.unlockedAllPro = true;
    saveState(false);
    renderMaterials();
    proModal.classList.add("hidden");
    toast("Pro Architectural Pack (51–100) unlocked.");
  } else {
    toast("Invalid code. Try STUDIO50 to test.", true);
  }
});

/* ---------- INIT ---------- */
loadState();
renderMaterials();
updateInspector(MATERIALS[0]);
render();
