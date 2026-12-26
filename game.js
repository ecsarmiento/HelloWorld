/* ---------- STATE & CONFIG ---------- */
const TILE_SIZE = 48;
const COLS = 16; // 16 * 48 = 768
const ROWS = 12; // 12 * 48 = 576
const SAVE_KEY = "helloWorldWatercolorSave_v1";

const canvas = document.getElementById("worldCanvas");
const ctx = canvas.getContext("2d");

let state = {
  worldName: "My Watercolor Town",
  coins: 120,
  lastDaily: "",
  unlockedAllPro: false,
  unlockedIds: [], // individual pro items bought with coins
  grid: Array.from({ length: ROWS }, () => Array(COLS).fill(0)),
  builder: {
    name: "Edz",
    hairColor: "#4a3b32",
    skinColor: "#f2cfb6",
    apronColor: "#8ab096",
    hat: "beret",
    x: COLS / 2,
    y: ROWS / 2,
    targetX: COLS / 2,
    targetY: ROWS / 2
  }
};

let selectedMatId = 1;
let isEraser = false;
let currentCat = "nature";
let isPainting = false;
let blooms = []; // watercolor ripple animations
let chatBubble = null; // { text, timer }

const HAIR_COLORS = ["#4a3b32", "#2b2523", "#8c5a3c", "#c98b55", "#e8c47d", "#b85c6b", "#6e7ea8"];
const SKIN_COLORS = ["#f9e3d2", "#f2cfb6", "#e0b191", "#c68e6c", "#9e6a4c", "#734832"];
const APRON_COLORS = ["#8ab096", "#e89b72", "#8eb8d5", "#d9a2b8", "#e5b84b", "#b298cc"];

/* ---------- INITIALIZE & LOAD ---------- */
function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state = { ...state, ...parsed, builder: { ...state.builder, ...(parsed.builder || {}) } };
    }
  } catch (e) {
    console.warn("Could not load save:", e);
  }
  updateTopStats();
}

function saveState(showToast = false) {
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  if (showToast) {
    showSpeechBubble("Saved to sketchbook! 💾");
  }
}

function updateTopStats() {
  document.getElementById("coin-count").textContent = state.coins;
  document.getElementById("current-world-name").textContent = state.worldName;
}

/* ---------- PAPER GRAIN TEXTURE ---------- */
const grainCanvas = document.createElement("canvas");
grainCanvas.width = 160;
grainCanvas.height = 160;
const gCtx = grainCanvas.getContext("2d");
gCtx.fillStyle = "#fbf6ec";
gCtx.fillRect(0, 0, 160, 160);
for (let i = 0; i < 1600; i++) {
  const x = Math.random() * 160;
  const y = Math.random() * 160;
  const alpha = Math.random() * 0.04;
  gCtx.fillStyle = Math.random() > 0.5 ? `rgba(74,59,50,${alpha})` : `rgba(255,255,255,${alpha * 2})`;
  gCtx.fillRect(x, y, 2, 2);
}
const paperPattern = ctx.createPattern(grainCanvas, "repeat");

/* ---------- PALETTE UI ---------- */
const materialsGrid = document.getElementById("materials-grid");
const selectedLabel = document.getElementById("selected-label");
const eraserBtn = document.getElementById("btn-eraser");

function isMaterialUnlocked(mat) {
  return mat.free || state.unlockedAllPro || state.unlockedIds.includes(mat.id);
}

function renderPalette() {
  const list = MATERIALS.filter(m => m.cat === currentCat);
  materialsGrid.innerHTML = "";

  list.forEach(mat => {
    const unlocked = isMaterialUnlocked(mat);
    const btn = document.createElement("button");
    btn.className = `mat-pan${selectedMatId === mat.id && !isEraser ? " selected" : ""}${unlocked ? "" : " locked"}`;

    btn.innerHTML = `
      <div class="mat-swatch" style="background:${mat.color}">${mat.icon}</div>
      <div class="mat-name">${mat.name}</div>
      ${!unlocked ? `<div class="mat-price">🔒 ${mat.price}🪙</div>` : ""}
    `;

    btn.addEventListener("click", () => {
      if (!unlocked) {
        buyMaterial(mat);
        return;
      }
      isEraser = false;
      eraserBtn.classList.remove("active");
      selectedMatId = mat.id;
      selectedLabel.innerHTML = `Selected: <strong>${mat.name}</strong>`;
      renderPalette();
    });

    materialsGrid.appendChild(btn);
  });
}

function buyMaterial(mat) {
  if (state.coins >= mat.price) {
    if (confirm(`Unlock "${mat.name}" for ${mat.price} coins?`)) {
      state.coins -= mat.price;
      state.unlockedIds.push(mat.id);
      selectedMatId = mat.id;
      isEraser = false;
      eraserBtn.classList.remove("active");
      selectedLabel.innerHTML = `Selected: <strong>${mat.name}</strong>`;
      updateTopStats();
      saveState();
      renderPalette();
      showSpeechBubble(`Unlocked ${mat.name}! ✨`);
    }
  } else {
    alert(`You need ${mat.price} coins to unlock ${mat.name}. Claim your Daily +50 or enter a Pro code!`);
  }
}

document.querySelectorAll(".cat-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".cat-tab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    currentCat = tab.dataset.cat;
    renderPalette();
  });
});

eraserBtn.addEventListener("click", () => {
  isEraser = !isEraser;
  eraserBtn.classList.toggle("active", isEraser);
  selectedLabel.innerHTML = isEraser ? `Selected: <strong>Eraser 🧽</strong>` : `Selected: <strong>${(MATERIALS.find(m => m.id === selectedMatId) || {}).name || "Grass"}</strong>`;
  renderPalette();
});

/* ---------- CANVAS DRAWING ---------- */
function drawRoundedTile(c, x, y, size, r, color) {
  c.beginPath();
  c.roundRect(x + 2, y + 2, size - 4, size - 4, r);
  c.fillStyle = color;
  c.fill();

  // Soft watercolor wash highlight
  const grad = c.createRadialGradient(x + size * 0.3, y + size * 0.3, 2, x + size * 0.5, y + size * 0.5, size * 0.65);
  grad.addColorStop(0, "rgba(255,255,255,0.28)");
  grad.addColorStop(1, "rgba(74,59,50,0.08)");
  c.fillStyle = grad;
  c.fill();

  // Soft sepia ink outline
  c.strokeStyle = "rgba(74, 59, 50, 0.28)";
  c.lineWidth = 1.4;
  c.stroke();
}

function drawBuilder(c, px, py, scale = 1, b = state.builder) {
  c.save();
  c.translate(px, py);
  c.scale(scale, scale);

  // Soft ground shadow
  c.fillStyle = "rgba(74, 59, 50, 0.16)";
  c.beginPath();
  c.ellipse(0, 18, 12, 5, 0, 0, Math.PI * 2);
  c.fill();

  // Body / Painter Apron
  c.fillStyle = b.apronColor;
  c.strokeStyle = "#4a3b32";
  c.lineWidth = 1.6;
  c.beginPath();
  c.roundRect(-10, 0, 20, 18, 6);
  c.fill();
  c.stroke();

  // Head
  c.fillStyle = b.skinColor;
  c.beginPath();
  c.arc(0, -10, 11, 0, Math.PI * 2);
  c.fill();
  c.stroke();

  // Hair cap
  c.fillStyle = b.hairColor;
  c.beginPath();
  c.arc(0, -13, 11.2, Math.PI, Math.PI * 2);
  c.lineTo(11, -9);
  c.quadraticCurveTo(0, -14, -11, -9);
  c.closePath();
  c.fill();
  c.stroke();

  // Eyes & smile
  c.fillStyle = "#4a3b32";
  c.beginPath();
  c.arc(-3.5, -9, 1.5, 0, Math.PI * 2);
  c.arc(3.5, -9, 1.5, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.arc(0, -6.5, 3, 0.1, Math.PI - 0.1);
  c.stroke();

  // Hat / Accessory
  if (b.hat === "beret") {
    c.fillStyle = "#c85c52";
    c.beginPath();
    c.ellipse(-2, -20, 12, 5, -0.2, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  } else if (b.hat === "sunhat") {
    c.fillStyle = "#edd08a";
    c.beginPath();
    c.ellipse(0, -19, 16, 4.5, 0, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  } else if (b.hat === "sakura") {
    c.font = "12px serif";
    c.textAlign = "center";
    c.fillText("🌸", 9, -15);
  } else if (b.hat === "crown") {
    c.font = "13px serif";
    c.textAlign = "center";
    c.fillText("👑", 0, -21);
  }

  // Tiny paintbrush
  c.strokeStyle = "#8a5a3c";
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(9, 8);
  c.lineTo(18, -2);
  c.stroke();
  c.fillStyle = "#e89b72";
  c.beginPath();
  c.arc(19, -3, 3, 0, Math.PI * 2);
  c.fill();

  c.restore();
}

function renderWorld() {
  // Paper background
  ctx.fillStyle = paperPattern;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle hand-drawn grid lines
  ctx.strokeStyle = "rgba(138, 118, 98, 0.13)";
  ctx.lineWidth = 1;
  for (let r = 0; r <= ROWS; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * TILE_SIZE);
    ctx.lineTo(canvas.width, r * TILE_SIZE);
    ctx.stroke();
  }
  for (let c = 0; c <= COLS; c++) {
    ctx.beginPath();
    ctx.moveTo(c * TILE_SIZE, 0);
    ctx.lineTo(c * TILE_SIZE, canvas.height);
    ctx.stroke();
  }

  // Draw placed materials
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const id = state.grid[r][c];
      if (!id) continue;
      const mat = MATERIALS.find(m => m.id === id);
      if (!mat) continue;
      const x = c * TILE_SIZE;
      const y = r * TILE_SIZE;
      drawRoundedTile(ctx, x, y, TILE_SIZE, 10, mat.color);
      ctx.font = "22px serif";
      ctx.fillText(mat.icon, x + TILE_SIZE / 2, y + TILE_SIZE / 2 + 1);
    }
  }

  // Watercolor bloom ripples
  blooms.forEach(bl => {
    ctx.beginPath();
    ctx.arc(bl.x, bl.y, bl.radius, 0, Math.PI * 2);
    ctx.fillStyle = bl.color;
    ctx.globalAlpha = Math.max(0, bl.alpha);
    ctx.fill();
    ctx.globalAlpha = 1;
    bl.radius += 2.2;
    bl.alpha -= 0.04;
  });
  blooms = blooms.filter(bl => bl.alpha > 0);

  // Smoothly move builder toward painted tile
  state.builder.x += (state.builder.targetX - state.builder.x) * 0.14;
  state.builder.y += (state.builder.targetY - state.builder.y) * 0.14;
  const bx = state.builder.x * TILE_SIZE;
  const by = state.builder.y * TILE_SIZE;
  drawBuilder(ctx, bx, by, 1);

  // Builder name tag
  ctx.font = "bold 11px Quicksand, sans-serif";
  ctx.fillStyle = "rgba(74, 59, 50, 0.85)";
  ctx.fillText(state.builder.name || "Builder", bx, by + 29);

  // Floating chat bubble above builder
  if (chatBubble && chatBubble.timer > 0) {
    chatBubble.timer--;
    ctx.font = "bold 12px Quicksand, sans-serif";
    const textW = ctx.measureText(chatBubble.text).width + 18;
    const bubbleX = Math.min(Math.max(bx - textW / 2, 8), canvas.width - textW - 8);
    const bubbleY = Math.max(by - 58, 8);
    ctx.fillStyle = "rgba(255, 253, 248, 0.96)";
    ctx.strokeStyle = "#4a3b32";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(bubbleX, bubbleY, textW, 26, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#4a3b32";
    ctx.fillText(chatBubble.text, bubbleX + textW / 2, bubbleY + 13);
  }

  requestAnimationFrame(renderWorld);
}

/* ---------- PAINTING INPUT ---------- */
function getTileCoords(e) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const col = Math.floor(((e.clientX - rect.left) * scaleX) / TILE_SIZE);
  const row = Math.floor(((e.clientY - rect.top) * scaleY) / TILE_SIZE);
  return { row, col };
}

function paintTile(e, forceErase = false) {
  const { row, col } = getTileCoords(e);
  if (row < 0 || row >= ROWS || col < 0 || col >= COLS) return;

  state.builder.targetX = col + 0.5;
  state.builder.targetY = row + 0.5;

  if (forceErase || isEraser) {
    state.grid[row][col] = 0;
  } else {
    state.grid[row][col] = selectedMatId;
    const mat = MATERIALS.find(m => m.id === selectedMatId);
    if (mat) {
      blooms.push({
        x: col * TILE_SIZE + TILE_SIZE / 2,
        y: row * TILE_SIZE + TILE_SIZE / 2,
        radius: 8,
        color: mat.color,
        alpha: 0.55
      });
    }
  }
  saveState();
}

canvas.addEventListener("pointerdown", e => {
  isPainting = true;
  paintTile(e, e.button === 2);
});
canvas.addEventListener("pointermove", e => {
  if (isPainting) paintTile(e, e.buttons === 2);
});
window.addEventListener("pointerup", () => { isPainting = false; });
canvas.addEventListener("contextmenu", e => e.preventDefault());

/* ---------- QUICK CHAT & SPEECH BUBBLE ---------- */
function showSpeechBubble(text) {
  chatBubble = { text, timer: 160 };
}

document.querySelectorAll(".emote-btn").forEach(btn => {
  btn.addEventListener("click", () => showSpeechBubble(btn.dataset.msg));
});

/* ---------- BUTTONS & MODALS ---------- */
document.getElementById("btn-save").addEventListener("click", () => saveState(true));

document.getElementById("btn-clear").addEventListener("click", () => {
  if (confirm("Clear your whole watercolor canvas?")) {
    state.grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    saveState();
  }
});

document.getElementById("btn-daily").addEventListener("click", () => {
  const today = new Date().toISOString().slice(0, 10);
  if (state.lastDaily === today) {
    showSpeechBubble("Already claimed today! ☀️");
    return;
  }
  state.lastDaily = today;
  state.coins += 50;
  updateTopStats();
  saveState();
  showSpeechBubble("Daily +50 coins! 🪙");
});

document.getElementById("btn-postcard").addEventListener("click", () => {
  const out = document.createElement("canvas");
  out.width = canvas.width + 48;
  out.height = canvas.height + 92;
  const oCtx = out.getContext("2d");

  // Cream postcard frame
  oCtx.fillStyle = "#fffdf8";
  oCtx.fillRect(0, 0, out.width, out.height);
  oCtx.strokeStyle = "#dfd0bc";
  oCtx.lineWidth = 4;
  oCtx.strokeRect(2, 2, out.width - 4, out.height - 4);

  oCtx.drawImage(canvas, 24, 24);

  oCtx.fillStyle = "#4a3b32";
  oCtx.font = "bold 24px 'Patrick Hand', cursive";
  oCtx.fillText(`${state.worldName} — by ${state.builder.name}`, 28, out.height - 32);
  oCtx.font = "14px Quicksand, sans-serif";
  oCtx.textAlign = "right";
  oCtx.fillStyle = "#7a6558";
  oCtx.fillText("Painted on hello.edscodehub.com", out.width - 28, out.height - 32);

  const link = document.createElement("a");
  link.download = `${state.worldName.replace(/\s+/g, "-").toLowerCase()}-postcard.png`;
  link.href = out.toDataURL("image/png");
  link.click();
});

document.getElementById("btn-login").addEventListener("click", () => {
  alert("Gmail Sign-In & live room chat will connect via Firebase in the next step! For now, your city auto-saves locally on this device.");
});

// Modals open / close
document.getElementById("btn-builder").addEventListener("click", () => {
  openBuilderModal();
});
document.getElementById("btn-shop").addEventListener("click", () => {
  document.getElementById("modal-shop").classList.remove("hidden");
});
document.querySelectorAll(".close-modal").forEach(btn => {
  btn.addEventListener("click", () => {
    document.getElementById(btn.dataset.close).classList.add("hidden");
  });
});

/* ---------- BUILDER CUSTOMIZATION ---------- */
const previewCanvas = document.getElementById("builderPreview");
const pCtx = previewCanvas.getContext("2d");
let tempBuilder = { ...state.builder };

function renderSwatches(containerId, colors, key) {
  const wrap = document.getElementById(containerId);
  wrap.innerHTML = "";
  colors.forEach(col => {
    const dot = document.createElement("div");
    dot.className = `swatch-dot${tempBuilder[key] === col ? " active" : ""}`;
    dot.style.background = col;
    dot.addEventListener("click", () => {
      tempBuilder[key] = col;
      renderSwatches(containerId, colors, key);
      renderBuilderPreview();
    });
    wrap.appendChild(dot);
  });
}

function renderBuilderPreview() {
  pCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
  drawBuilder(pCtx, 60, 68, 1.9, tempBuilder);
}

function openBuilderModal() {
  tempBuilder = { ...state.builder };
  document.getElementById("builder-name").value = tempBuilder.name;
  document.getElementById("builder-hat").value = tempBuilder.hat;
  renderSwatches("hair-swatches", HAIR_COLORS, "hairColor");
  renderSwatches("skin-swatches", SKIN_COLORS, "skinColor");
  renderSwatches("apron-swatches", APRON_COLORS, "apronColor");
  renderBuilderPreview();
  document.getElementById("modal-builder").classList.remove("hidden");
}

document.getElementById("builder-hat").addEventListener("change", e => {
  const val = e.target.value;
  if ((val === "sakura" || val === "crown") && !state.unlockedAllPro) {
    alert("This accessory is part of the Pro Pack (51–100)!");
    e.target.value = "none";
    tempBuilder.hat = "none";
  } else {
    tempBuilder.hat = val;
  }
  renderBuilderPreview();
});

document.getElementById("btn-apply-builder").addEventListener("click", () => {
  tempBuilder.name = document.getElementById("builder-name").value.trim() || "Builder";
  state.builder = { ...state.builder, ...tempBuilder };
  saveState();
  document.getElementById("modal-builder").classList.add("hidden");
  showSpeechBubble(`Hi, I'm ${state.builder.name}! 🎨`);
});

/* ---------- PRO UNLOCK CODE ---------- */
document.getElementById("btn-unlock-code").addEventListener("click", () => {
  const code = document.getElementById("unlock-code-input").value.trim().toUpperCase();
  const status = document.getElementById("unlock-status");
  if (code === "PAINTPRO") {
    state.unlockedAllPro = true;
    saveState();
    renderPalette();
    status.textContent = "✅ All 51–100 watercolor materials & Pro hats unlocked!";
    status.style.color = "#2e7d32";
    showSpeechBubble("Pro Pack unlocked! ✨");
  } else {
    status.textContent = "❌ Invalid code. Try PAINTPRO to test it!";
    status.style.color = "#b71c1c";
  }
});

/* ---------- START ---------- */
loadState();
renderPalette();
renderWorld();
