import "./style.css";
import { ALL_INGREDIENTS, INGREDIENT_INFO, Ingredient } from "./model/Ingredient";
import { Order } from "./model/Order";
import { Oven } from "./model/Oven";
import { BAKE_STATUS_LABEL, Pizza } from "./model/Pizza";
import { ScoreManager } from "./manager/ScoreManager";
import { type LeaderboardEntry, fetchTopScores, submitScore } from "./manager/LeaderboardService";
import { drawChristmasTree, drawGiftBox, drawRoundRect, drawStringLights } from "./ui/drawUtils";
import {
  PIZZA_RADIUS,
  TOPPING_LIMIT_RADIUS,
  drawFullPizza,
  drawOvenSection,
  drawPizzaPan,
  drawSingleTopping,
} from "./ui/pizzaRenderer";
import { drawCat, drawCounterBell, drawCustomer, drawWallPainting } from "./ui/sceneRenderer";

type ScreenState = "MENU" | "GAME" | "RESULT";

const WIDTH = 1340;
const HEIGHT = 685;
const MAX_CUSTOMERS_PER_DAY = 3;
const DAY_DURATION_SECONDS = 120;

const PIZZA_CENTER_X = 633;
const PIZZA_CENTER_Y = 368;
const BELL_X = 113;
const BELL_Y = 294;
const BELL_RADIUS = 24;
const CAT_X = 114;
const CAT_Y = 596;

const app = document.querySelector<HTMLDivElement>("#app")!;
app.innerHTML = `
  <canvas id="game-canvas" width="${WIDTH}" height="${HEIGHT}"></canvas>

  <div id="menu-overlay" class="overlay">
    <div class="menu-title">PIZZA RESTAURANT SIMULATION</div>
    <div class="menu-badge">Holiday Special Edition • Bake fast, serve fresh, spread joy!</div>
    <div style="margin: 10px 0 6px 0; display: flex; flex-direction: column; align-items: center; gap: 6px;">
      <input
        id="menu-username-input"
        type="text"
        maxlength="20"
        placeholder="Enter your username"
        class="interactive"
        style="width: 240px; padding: 10px 14px; border-radius: 10px; border: 2px solid #ffd54f; font-size: 15px; text-align: center; outline: none; background: #fffdf9; color: #261c18;"
      />
      <div id="menu-username-error" style="color: #ff8a80; font-size: 13px; font-weight: bold; min-height: 16px;"></div>
    </div>
    <button id="btn-start" class="menu-btn btn-start interactive">START GAME</button>
    <button id="btn-how" class="menu-btn btn-how interactive">HOW TO PLAY</button>
    <button id="btn-menu-leaderboard" class="menu-btn interactive" style="margin-top: 8px; background: #b9730a; color: #fff;">🏆 LEADERBOARD</button>
  </div>

  <div id="menu-lb-modal" class="overlay hidden" style="background: rgba(0,0,0,0.6);">
    <div class="result-card interactive" style="max-width: 440px; width: 90%;">
      <div style="font-size: 22px; font-weight: bold; margin-bottom: 10px;">🏆 Top 10 Leaderboard</div>
      <div id="menu-leaderboard-list" style="max-height: 260px; overflow-y: auto; background: rgba(0,0,0,0.06); border-radius: 8px; padding: 10px; text-align: left; font-size: 14px; width: 100%;"></div>
      <button id="btn-close-menu-lb" style="margin-top: 14px; padding: 8px 20px; border-radius: 8px; border: none; background: #9b2020; color: #fff; font-weight: bold; cursor: pointer;">Close</button>
    </div>
  </div>

  <div id="game-overlay" class="overlay hidden">
    <div id="hud-bar">
      <span id="hud-player">PLAYER: Chef</span>
      <span id="hud-day">DAY 1 / ${ScoreManager.MAX_DAYS}</span>
      <span id="hud-customer">CUSTOMER 1 / ${MAX_CUSTOMERS_PER_DAY}</span>
      <span id="hud-score">0 pts</span>
      <span id="hud-time">02:00</span>
      <button id="btn-pause" class="interactive" style="margin-left: 10px; padding: 4px 12px; border-radius: 6px; border: none; background: #e68a1e; color: #fff; font-weight: bold; font-size: 13px; cursor: pointer;">PAUSE</button>
    </div>

    <div id="customer-name-tag">Waiting for a customer...</div>
    <div id="patience-wrap">
      <div id="patience-fill"></div>
      <div id="patience-text">0%</div>
    </div>
    <div id="order-text"></div>

    <div id="pizza-actions">
      <button id="btn-undo" class="action-btn interactive">Undo Last Ing</button>
      <button id="btn-feed-cat" class="action-btn interactive">Feed Cat</button>
      <button id="btn-send-oven" class="action-btn interactive">Send to Oven -&gt;</button>
    </div>
    <div id="ingredient-tray" class="interactive"></div>

    <div id="oven-actions">
      <button id="btn-toggle-bake" class="oven-btn interactive" disabled>Start Baking</button>
      <button id="btn-serve" class="oven-btn interactive" disabled>SERVE PIZZA TO CUSTOMER</button>
    </div>
  </div>

  <div id="result-overlay" class="overlay hidden">
    <div class="result-card interactive">
      <div id="result-title">Order Complete!</div>
      <div id="result-rank">★ Kitchen Trainee ★</div>
      <div class="stats-box">
        <div id="result-score">Total Score: 0</div>
        <div id="result-correct" class="stat-correct">Correct Orders: 0</div>
        <div id="result-wrong" class="stat-wrong">Incorrect / Missed Orders: 0</div>
      </div>
      <pre id="result-report" class="hidden"></pre>

      <div id="leaderboard-section" class="hidden" style="margin-top: 12px; width: 100%; max-width: 420px;">
        <div id="save-status" style="font-size: 13px; margin-bottom: 8px; font-weight: bold;"></div>
        <div style="font-weight: bold; margin-bottom: 6px; text-align: left;">🏆 Top 10 Leaderboard</div>
        <div id="leaderboard-list" style="max-height: 160px; overflow-y: auto; background: rgba(0,0,0,0.06); border-radius: 8px; padding: 8px; text-align: left; font-size: 13px;"></div>
      </div>

      <button id="btn-result-next" style="margin-top: 12px;">Next Customer</button>
    </div>
  </div>
`;

const canvas = document.querySelector<HTMLCanvasElement>("#game-canvas")!;
const ctx = canvas.getContext("2d")!;

const menuOverlay = document.querySelector<HTMLDivElement>("#menu-overlay")!;
const menuUsernameInput = document.querySelector<HTMLInputElement>("#menu-username-input")!;
const menuUsernameError = document.querySelector<HTMLDivElement>("#menu-username-error")!;
const menuLbModal = document.querySelector<HTMLDivElement>("#menu-lb-modal")!;
const menuLeaderboardList = document.querySelector<HTMLDivElement>("#menu-leaderboard-list")!;
const gameOverlay = document.querySelector<HTMLDivElement>("#game-overlay")!;
const resultOverlay = document.querySelector<HTMLDivElement>("#result-overlay")!;

const hudPlayer = document.querySelector<HTMLSpanElement>("#hud-player")!;
const hudDay = document.querySelector<HTMLSpanElement>("#hud-day")!;
const hudCustomer = document.querySelector<HTMLSpanElement>("#hud-customer")!;
const hudScore = document.querySelector<HTMLSpanElement>("#hud-score")!;
const hudTime = document.querySelector<HTMLSpanElement>("#hud-time")!;
const btnPause = document.querySelector<HTMLButtonElement>("#btn-pause")!;
const customerNameTag = document.querySelector<HTMLDivElement>("#customer-name-tag")!;
const patienceFill = document.querySelector<HTMLDivElement>("#patience-fill")!;
const patienceText = document.querySelector<HTMLDivElement>("#patience-text")!;
const orderText = document.querySelector<HTMLDivElement>("#order-text")!;
const ingredientTray = document.querySelector<HTMLDivElement>("#ingredient-tray")!;

const btnToggleBake = document.querySelector<HTMLButtonElement>("#btn-toggle-bake")!;
const btnServe = document.querySelector<HTMLButtonElement>("#btn-serve")!;
const resultTitle = document.querySelector<HTMLDivElement>("#result-title")!;
const resultRank = document.querySelector<HTMLDivElement>("#result-rank")!;
const resultScore = document.querySelector<HTMLDivElement>("#result-score")!;
const resultCorrect = document.querySelector<HTMLDivElement>("#result-correct")!;
const resultWrong = document.querySelector<HTMLDivElement>("#result-wrong")!;
const resultReport = document.querySelector<HTMLPreElement>("#result-report")!;
const btnResultNext = document.querySelector<HTMLButtonElement>("#btn-result-next")!;

const leaderboardSection = document.querySelector<HTMLDivElement>("#leaderboard-section")!;
const saveStatus = document.querySelector<HTMLDivElement>("#save-status")!;
const leaderboardList = document.querySelector<HTMLDivElement>("#leaderboard-list")!;

const scoreManager = new ScoreManager();
const oven = new Oven();
let currentPizza = new Pizza();
let currentOrder: Order | null = null;
let selectedIngredient: Ingredient = Ingredient.TOMATO_SAUCE;

let currentUsername = localStorage.getItem("pizza_username") ?? "";
menuUsernameInput.value = currentUsername;

let screen: ScreenState = "MENU";
let customerCounter = 0;
let remainingSeconds = DAY_DURATION_SECONDS;
let shiftFinished = false;
let isPaused = false;
let lightsPhase = false;
let catHappy = false;
let catTailOffset = 0;
let catTailRight = true;
let bellRinging = false;
let orderHidden = false;
let patienceTimer: number | null = null;
let hoverPoint: { x: number; y: number } | null = null;

let hideTimer: number | null = null;
let orderChangeTimer: number | null = null;
let bellTimer: number | null = null;
let catHappyTimer: number | null = null;

let activeAudio: HTMLAudioElement | null = null;

function playSound(fileName: string): void {
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
  }
  const audio = new Audio(`/sounds/${fileName}`);
  audio.volume = 0.7;
  activeAudio = audio;
  audio.play().catch((err) => {
    console.warn("Ses çalınamadı:", fileName, err);
  });
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

async function renderLeaderboardInto(targetEl: HTMLDivElement): Promise<void> {
  targetEl.textContent = "Loading...";
  const entries: LeaderboardEntry[] = await fetchTopScores(10);
  if (entries.length === 0) {
    targetEl.textContent = "No scores yet. Be the first!";
    return;
  }
  targetEl.innerHTML = entries
    .map(
      (entry, index) =>
        `<div style="display:flex; justify-content:space-between; padding:4px 0; border-bottom:1px solid rgba(0,0,0,0.08);">
          <span><strong>#${index + 1}</strong> ${escapeHtml(entry.player_name)}</span>
          <span><strong>${entry.score}</strong> pts (${entry.correct_orders}✓ / ${entry.wrong_orders}✗)</span>
        </div>`
    )
    .join("");
}

const snowflakes = Array.from({ length: 65 }, () => ({
  x: Math.random() * WIDTH,
  y: Math.random() * HEIGHT,
  speed: 1 + Math.random() * 2.2,
  size: 2 + Math.random() * 2.5,
}));

const ingredientButtons = new Map<Ingredient, HTMLButtonElement>();
for (const ing of ALL_INGREDIENTS) {
  const info = INGREDIENT_INFO[ing];
  const btn = document.createElement("button");
  btn.className = "ing-btn";
  btn.textContent = info.displayName;
  btn.style.backgroundColor = info.baseColor;
  btn.addEventListener("click", () => {
    selectedIngredient = ing;
    updateSelectedIngredientUI();
  });
  ingredientButtons.set(ing, btn);
  ingredientTray.appendChild(btn);
}
updateSelectedIngredientUI();

function updateSelectedIngredientUI(): void {
  for (const [ing, btn] of ingredientButtons.entries()) {
    btn.classList.toggle("selected", ing === selectedIngredient);
  }
}

function setScreen(next: ScreenState): void {
  screen = next;
  menuOverlay.classList.toggle("hidden", screen !== "MENU");
  gameOverlay.classList.toggle("hidden", screen !== "GAME");
  resultOverlay.classList.toggle("hidden", screen !== "RESULT");
}

function startNewGame(): void {
  const entered = menuUsernameInput.value.trim();
  if (!entered) {
    menuUsernameError.textContent = "Please enter a username first!";
    menuUsernameInput.focus();
    return;
  }
  menuUsernameError.textContent = "";
  currentUsername = entered;
  localStorage.setItem("pizza_username", currentUsername);

  scoreManager.reset();
  customerCounter = 0;
  remainingSeconds = DAY_DURATION_SECONDS;
  shiftFinished = false;
  isPaused = false;
  btnPause.textContent = "PAUSE";
  btnPause.style.backgroundColor = "#e68a1e";
  saveStatus.textContent = "";
  oven.removePizza();
  startNextCustomer();
  setScreen("GAME");
}

function togglePause(): void {
  if (screen !== "GAME" || !currentOrder || shiftFinished) return;
  isPaused = !isPaused;

  const ingredientTrayEl = document.querySelector<HTMLDivElement>("#ingredient-tray")!;
  const pizzaActionsEl = document.querySelector<HTMLDivElement>("#pizza-actions")!;
  const ovenActionsEl = document.querySelector<HTMLDivElement>("#oven-actions")!;

  if (isPaused) {
    if (hideTimer !== null) {
      window.clearTimeout(hideTimer);
      hideTimer = null;
    }
    btnPause.textContent = "RESUME";
    btnPause.style.backgroundColor = "#2a9d4e";

    ingredientTrayEl.style.pointerEvents = "none";
    pizzaActionsEl.style.pointerEvents = "none";
    ovenActionsEl.style.pointerEvents = "none";
    ingredientTrayEl.style.opacity = "0.5";
    pizzaActionsEl.style.opacity = "0.5";
    ovenActionsEl.style.opacity = "0.5";
  } else {
    if (currentOrder && !orderHidden) {
      scheduleOrderHide(5000);
    }
    btnPause.textContent = "PAUSE";
    btnPause.style.backgroundColor = "#e68a1e";

    ingredientTrayEl.style.pointerEvents = "auto";
    pizzaActionsEl.style.pointerEvents = "auto";
    ovenActionsEl.style.pointerEvents = "auto";
    ingredientTrayEl.style.opacity = "1";
    pizzaActionsEl.style.opacity = "1";
    ovenActionsEl.style.opacity = "1";
  }
}

btnPause.addEventListener("click", togglePause);

function startNextCustomer(): void {
  customerCounter++;
  currentPizza = new Pizza();
  oven.removePizza();

  currentOrder = Order.createRandomOrder(customerCounter);

  playSound(currentOrder.getCustomer().isVip() ? "santa_ho.wav" : "customer_talk.wav");
  orderHidden = false;
  scheduleOrderHide(5000);
  scheduleChangeOfMind(currentOrder);
  startPatienceTimer();
  updateOvenButtons();
  updateHudAndOrder();
}

function startPatienceTimer(): void {
  stopPatienceTimer();
  patienceTimer = window.setInterval(() => {
    if (screen !== "GAME" || !currentOrder || isPaused) return;
    const customer = currentOrder.getCustomer();
    customer.decreasePatience(1);
    updateHudAndOrder();
    if (customer.isPatienceExpired()) {
      scoreManager.addWrongOrder();
      currentOrder = null;
      finishRound(`${customer.getName()} Left! (-20 pts)`);
    }
  }, 1800);
}

function stopPatienceTimer(): void {
  if (patienceTimer !== null) {
    window.clearInterval(patienceTimer);
    patienceTimer = null;
  }
}

function scheduleChangeOfMind(order: Order): void {
  if (orderChangeTimer !== null) window.clearTimeout(orderChangeTimer);
  if (Math.random() > 0.20) return;

  const pick = <T>(list: T[]): T => list[Math.floor(Math.random() * list.length)];
  orderChangeTimer = window.setTimeout(() => {
    if (currentOrder !== order || order.hasChangedMind()) return;
    const required = order.getRequiredIngredients();
    const toppings = [...required].filter((i) => !INGREDIENT_INFO[i].baseLayer);
    const candidates = ALL_INGREDIENTS.filter((i) => !INGREDIENT_INFO[i].baseLayer && !required.has(i));
    if (toppings.length === 0 || candidates.length === 0) return;
    if (order.replaceIngredient(pick(toppings), pick(candidates))) {
      orderHidden = false;
      scheduleOrderHide(5000);
      updateHudAndOrder();
    }
  }, 2500 + Math.random() * 1500);
}

function scheduleOrderHide(delayMs: number): void {
  if (hideTimer !== null) {
    window.clearTimeout(hideTimer);
  }
  hideTimer = window.setTimeout(() => {
    if (screen === "GAME" && currentOrder) {
      orderHidden = true;
      orderText.textContent = "";
    }
  }, delayMs);
}

function updateOvenButtons(): void {
  const hasPizza = oven.hasPizza();
  btnToggleBake.disabled = !hasPizza;
  btnServe.disabled = !hasPizza;
  if (!hasPizza) {
    btnToggleBake.textContent = "Start Baking";
  } else if (oven.isBaking()) {
    btnToggleBake.textContent = "Stop Baking";
  } else {
    btnToggleBake.textContent = "Resume Baking";
  }
}

function updateHudAndOrder(): void {
  hudPlayer.textContent = `PLAYER: ${currentUsername || "Chef"}`;
  hudDay.textContent = `DAY ${scoreManager.getCurrentDay()} / ${ScoreManager.MAX_DAYS}`;
  hudCustomer.textContent = `CUSTOMER ${customerCounter} / ${MAX_CUSTOMERS_PER_DAY}`;
  hudScore.textContent = `${scoreManager.getScore()} pts`;
  const mins = Math.floor(remainingSeconds / 60);
  const secs = Math.floor(remainingSeconds % 60);
  hudTime.textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  hudTime.style.color = remainingSeconds <= 20 ? "#ff6961" : "";

  if (!currentOrder) {
    customerNameTag.textContent = "Waiting for a customer...";
    orderText.textContent = "";
    patienceFill.style.width = "0%";
    patienceText.textContent = "0%";
    return;
  }

  const customer = currentOrder.getCustomer();
  const pct = customer.getPatiencePercentage();
  customerNameTag.textContent = customer.getName();
  customerNameTag.style.color = customer.isVip() ? "#b9730a" : "#9b2020";

  patienceFill.style.width = `${pct}%`;
  patienceFill.style.backgroundColor = pct >= 60 ? "#2a9d4e" : pct >= 30 ? "#e07d19" : "#cd2634";
  patienceText.textContent = `Patience: ${pct}%`;

  const [body, note] = currentOrder.getOrderSummary().split("NOTE: ");
  orderText.textContent = orderHidden ? "" : body;
  if (!orderHidden && note) {
    const red = document.createElement("span");
    red.className = "order-note";
    red.textContent = "NOTE: " + note;
    orderText.append(red);
  }
}

async function autoSaveAndLoadLeaderboard(): Promise<void> {
  saveStatus.textContent = `Saving score for ${currentUsername}...`;
  const ok = await submitScore({
    player_name: currentUsername,
    score: scoreManager.getScore(),
    correct_orders: scoreManager.getCorrectCount(),
    wrong_orders: scoreManager.getWrongCount(),
  });
  saveStatus.textContent = ok
    ? `Saved as ${currentUsername}!`
    : "Could not save score.";
  await renderLeaderboardInto(leaderboardList);
}

function finishRound(title: string, timeUp = false): void {
  stopPatienceTimer();
  oven.removePizza();
  currentPizza = new Pizza();
  updateOvenButtons();
  if (hideTimer !== null) {
    window.clearTimeout(hideTimer);
    hideTimer = null;
  }
  if (orderChangeTimer !== null) {
    window.clearTimeout(orderChangeTimer);
    orderChangeTimer = null;
  }
  const score = scoreManager.getScore();
  resultScore.textContent = `Total Score: ${score}`;
  resultCorrect.textContent = `Correct Orders: ${scoreManager.getCorrectCount()}`;
  resultWrong.textContent = `Incorrect / Missed Orders: ${scoreManager.getWrongCount()}`;

  if (score >= 400) {
    resultRank.textContent = "★★★ Master Holiday Chef ★★★";
  } else if (score >= 200) {
    resultRank.textContent = "★★ Rising Pizza Maker ★★";
  } else {
    resultRank.textContent = "★ Kitchen Trainee ★";
  }

  if (timeUp || customerCounter >= MAX_CUSTOMERS_PER_DAY) {
    if (!timeUp && !scoreManager.isAllDaysCompleted()) {
      shiftFinished = false;
      const completedDay = scoreManager.getCurrentDay();
      scoreManager.advanceDay();
      customerCounter = 0;
      remainingSeconds = DAY_DURATION_SECONDS;
      resultTitle.textContent = `Day ${completedDay} Complete!`;
      btnResultNext.textContent = `Start Day ${scoreManager.getCurrentDay()}`;
      resultReport.classList.add("hidden");
      leaderboardSection.classList.add("hidden");
    } else {
      shiftFinished = true;
      resultTitle.textContent = timeUp
        ? "New Year Shift Complete!"
        : `${ScoreManager.MAX_DAYS}-Day Shift Complete!`;
      btnResultNext.textContent = "Play Again";
      resultReport.textContent = scoreManager.getFiveDayReportText();
      resultReport.classList.remove("hidden");
      leaderboardSection.classList.remove("hidden");
      void autoSaveAndLoadLeaderboard();
    }
  } else {
    shiftFinished = false;
    resultTitle.textContent = title;
    btnResultNext.textContent = "Next Customer";
    resultReport.classList.add("hidden");
    leaderboardSection.classList.add("hidden");
  }
  setScreen("RESULT");
}

function feedCat(): void {
  if (currentPizza.getIngredients().size === 0) return;
  catHappy = true;
  if (catHappyTimer !== null) {
    window.clearTimeout(catHappyTimer);
  }
  catHappyTimer = window.setTimeout(() => {
    catHappy = false;
  }, 1800);
  currentPizza.clear();
  scoreManager.addFedToCat();
}

function ringBell(): void {
  playSound("bell.wav");
  bellRinging = true;
  if (bellTimer !== null) {
    window.clearTimeout(bellTimer);
  }
  bellTimer = window.setTimeout(() => {
    bellRinging = false;
  }, 550);

  if (!isPaused && currentOrder && orderHidden) {
    orderHidden = false;
    scoreManager.applyPeekPenalty();
    updateHudAndOrder();
    scheduleOrderHide(3000);
  }
}

document.querySelector("#btn-start")!.addEventListener("click", startNewGame);
document.querySelector("#btn-how")!.addEventListener("click", () => {
  window.alert(
    "1. Select sauce, cheese, and toppings from the bottom tray.\n" +
    "2. Left-click on the dough to place ingredients (Right-click to undo).\n" +
    "3. Click 'Send to Oven ->' and bake until the needle hits the green IDEAL zone (5s - 9s).\n" +
    "4. Click 'SERVE PIZZA TO CUSTOMER' before it burns!"
  );
});

document.querySelector("#btn-menu-leaderboard")!.addEventListener("click", () => {
  menuLbModal.classList.remove("hidden");
  void renderLeaderboardInto(menuLeaderboardList);
});

document.querySelector("#btn-close-menu-lb")!.addEventListener("click", () => {
  menuLbModal.classList.add("hidden");
});

document.querySelector("#btn-undo")!.addEventListener("click", () => {
  if (isPaused) return;
  currentPizza.removeLastIngredient();
});

document.querySelector("#btn-feed-cat")!.addEventListener("click", () => {
  if (isPaused) return;
  feedCat();
});

document.querySelector("#btn-send-oven")!.addEventListener("click", () => {
  if (isPaused) return;
  if (oven.insertPizza(currentPizza)) {
    currentPizza = new Pizza();
    updateOvenButtons();
  } else {
    window.alert("Oven is full! Serve the current pizza first.");
  }
});

btnToggleBake.addEventListener("click", () => {
  if (isPaused || !oven.hasPizza()) return;
  oven.setBaking(!oven.isBaking());
  updateOvenButtons();
});

btnServe.addEventListener("click", () => {
  if (isPaused || !oven.hasPizza() || !currentOrder) return;
  const baked = oven.removePizza();
  updateOvenButtons();
  const ok = currentOrder.isOrderCorrect(baked);
  const customer = currentOrder.getCustomer();
  if (ok) {
    scoreManager.addCorrectOrder(customer.getCurrentPatience(), customer.isVip());
  } else {
    scoreManager.addWrongOrder();
  }
  scoreManager.recordOrder(
    currentOrder.getPizzaName(),
    ok,
    customer.getCurrentPatience(),
    customer.isVip()
  );
  currentOrder = null;
  const bake = BAKE_STATUS_LABEL[baked!.getBakeStatus()];
  const vip = ok && customer.isVip() ? " ★ SANTA VIP 2X BONUS! ★" : "";
  finishRound(ok ? `Great Job! Order Matched! (${bake})${vip}` : `Wrong Recipe or Bake! (${bake})`);
});

btnResultNext.addEventListener("click", () => {
  if (shiftFinished) {
    setScreen("MENU");
  } else {
    startNextCustomer();
    setScreen("GAME");
  }
});

function getCanvasCoords(e: PointerEvent): { x: number; y: number } {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * WIDTH,
    y: ((e.clientY - rect.top) / rect.height) * HEIGHT,
  };
}

canvas.addEventListener("contextmenu", (e) => e.preventDefault());
canvas.addEventListener("pointermove", (e) => {
  if (screen !== "GAME" || isPaused) return;
  hoverPoint = getCanvasCoords(e);
});
canvas.addEventListener("pointerleave", () => {
  hoverPoint = null;
});
canvas.addEventListener("pointerdown", (e) => {
  if (screen !== "GAME" || isPaused) return;
  const pt = getCanvasCoords(e);

  if (e.button === 2) {
    currentPizza.removeLastIngredient();
    return;
  }

  if (Math.hypot(pt.x - BELL_X, pt.y - BELL_Y) <= BELL_RADIUS + 12) {
    ringBell();
    return;
  }

  if (Math.hypot(pt.x - CAT_X, pt.y - (CAT_Y - 20)) <= 60) {
    feedCat();
    return;
  }

  const dx = pt.x - PIZZA_CENTER_X;
  const dy = pt.y - PIZZA_CENTER_Y;
  const dist = Math.hypot(dx, dy);
  const info = INGREDIENT_INFO[selectedIngredient];

  if (info.baseLayer && dist <= PIZZA_RADIUS - 15) {
    currentPizza.addIngredient(selectedIngredient, Math.round(dx), Math.round(dy));
  } else if (!info.baseLayer && dist <= TOPPING_LIMIT_RADIUS) {
    currentPizza.addIngredient(selectedIngredient, Math.round(dx), Math.round(dy));
  }
});

window.setInterval(() => {
  lightsPhase = !lightsPhase;
  catTailOffset = catTailRight ? 8 : -8;
  catTailRight = !catTailRight;
}, 500);

window.setInterval(() => {
  if (screen !== "GAME" || !currentOrder || isPaused) return;
  if (remainingSeconds > 0) {
    remainingSeconds--;
    updateHudAndOrder();
    return;
  }
  scoreManager.addWrongOrder();
  currentOrder = null;
  stopPatienceTimer();
  window.alert("Time is up! Let's check your final score.");
  finishRound("", true);
}, 1000);

let lastTime = performance.now();
function loop(now: number): void {
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;

  if (screen === "GAME" && !isPaused && oven.hasPizza() && oven.isBaking()) {
    oven.update(dt);
  }

  for (const s of snowflakes) {
    s.y += s.speed;
    if (s.y > HEIGHT) {
      s.y = -10;
      s.x = Math.random() * WIDTH;
    }
  }

  render();
  requestAnimationFrame(loop);
}

function drawKitchen(): void {
  ctx.fillStyle = "rgb(245, 236, 220)";
  ctx.fillRect(0, 0, WIDTH, 395);
  ctx.strokeStyle = "rgb(228, 215, 194)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (let x = 0; x < WIDTH; x += 68) { ctx.moveTo(x, 0); ctx.lineTo(x, 395); }
  for (let y = 0; y < 395; y += 68) { ctx.moveTo(0, y); ctx.lineTo(WIDTH, y); }
  ctx.stroke();

  ctx.fillStyle = "rgb(45, 95, 55)";
  ctx.fillRect(18, 13, WIDTH - 36, 2.5);
  const bulbs = ["#dc3545", "#ffc107", "#28a745", "#17a2b8"];
  for (let x = 48; x < WIDTH - 30; x += 68) {
    ctx.fillStyle = bulbs[Math.floor(x / 68) % bulbs.length];
    ctx.beginPath();
    ctx.ellipse(x, 20, 5, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "rgb(110, 68, 36)";
  ctx.fillRect(0, 395, WIDTH, 16);
  ctx.fillStyle = "rgb(142, 92, 52)";
  ctx.fillRect(0, 411, WIDTH, HEIGHT - 411);
  ctx.fillStyle = "rgb(118, 74, 42)";
  for (let y = 451; y < HEIGHT; y += 44) ctx.fillRect(0, y, WIDTH, 2);
}

function drawSelectedBox(): void {
  ctx.fillStyle = "rgba(62, 45, 35, 0.82)";
  drawRoundRect(ctx, 565, 190, 293, 44, 8);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.font = "bold 15px sans-serif";
  ctx.fillText(`Selected: ${INGREDIENT_INFO[selectedIngredient].displayName}`, 579, 209);
  ctx.font = "11px sans-serif";
  ctx.fillText("Left-click to add  |  Right-click to undo", 579, 226);
}

function fitToWindow(): void {
  const scale = Math.min(window.innerWidth / WIDTH, window.innerHeight / HEIGHT);
  app.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
window.addEventListener("resize", fitToWindow);
fitToWindow();

function render(): void {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);

  if (screen === "MENU") {
    const grad = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    grad.addColorStop(0, "rgb(18, 48, 38)");
    grad.addColorStop(1, "rgb(36, 82, 62)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.fillStyle = "rgb(240, 248, 255)";
    ctx.beginPath();
    ctx.ellipse(WIDTH / 2, HEIGHT - 5, WIDTH / 2 + 60, 70, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
    for (const s of snowflakes) {
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    }

    drawStringLights(ctx, WIDTH, lightsPhase);
    drawChristmasTree(ctx, 165, HEIGHT - 42, 1.35);
    drawGiftBox(ctx, WIDTH - 210, HEIGHT - 99, 62, 54, "rgb(198, 40, 40)", "rgb(255, 215, 64)");
    drawGiftBox(ctx, WIDTH - 136, HEIGHT - 85, 48, 40, "rgb(34, 130, 68)", "rgb(235, 65, 65)");
    return;
  }

  drawKitchen();
  drawWallPainting(ctx, 515, 74, 100, 100);
  drawCat(ctx, CAT_X, CAT_Y, catHappy, catTailOffset);

  const hasCustomer = currentOrder !== null;
  const isVip = currentOrder ? currentOrder.getCustomer().isVip() : false;
  const pct = currentOrder ? currentOrder.getCustomer().getPatiencePercentage() : 0;
  drawCustomer(ctx, 113, 154, hasCustomer, isVip, pct);

  ctx.fillStyle = "rgb(255, 253, 249)";
  ctx.strokeStyle = isVip ? "rgb(225, 165, 25)" : "rgb(185, 52, 42)";
  ctx.lineWidth = 3;
  drawRoundRect(ctx, 214, 74, 280, 252, 10);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(215, 127);
  ctx.lineTo(200, 137);
  ctx.lineTo(215, 147);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isVip ? "rgb(175, 110, 10)" : "rgb(185, 38, 42)";
  ctx.font = "bold 13px sans-serif";
  ctx.fillText(
    !hasCustomer ? "NO ACTIVE ORDER" : isVip ? "★ VIP SANTA ORDER (2X PTS) ★" : "CUSTOMER ORDER",
    229,
    99
  );

  if (hasCustomer && orderHidden) {
    ctx.fillStyle = "rgb(245, 236, 222)";
    drawRoundRect(ctx, 232, 120, 244, 190, 12);
    ctx.fill();
    ctx.fillStyle = "rgb(155, 42, 38)";
    ctx.font = "bold 16px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("? ORDER HIDDEN ?", 354, 190);
    ctx.fillStyle = "rgb(38, 28, 24)";
    ctx.font = "12px sans-serif";
    ctx.fillText("Ring BELL to peek for 3s", 354, 218);
    ctx.fillStyle = "rgb(205, 38, 52)";
    ctx.font = "bold 12px sans-serif";
    ctx.fillText("Hint Cost: -5 pts", 354, 240);
    ctx.textAlign = "left";
  }

  drawCounterBell(ctx, BELL_X, BELL_Y, bellRinging);

  drawSelectedBox();
  drawPizzaPan(ctx, PIZZA_CENTER_X, PIZZA_CENTER_Y);
  drawFullPizza(ctx, PIZZA_CENTER_X, PIZZA_CENTER_Y, currentPizza);

  if (screen === "GAME" && hoverPoint && !INGREDIENT_INFO[selectedIngredient].baseLayer) {
    const dist = Math.hypot(hoverPoint.x - PIZZA_CENTER_X, hoverPoint.y - PIZZA_CENTER_Y);
    if (dist <= TOPPING_LIMIT_RADIUS) {
      drawSingleTopping(ctx, selectedIngredient, hoverPoint.x, hoverPoint.y, 0, 0.55);
    }
  }

  drawOvenSection(ctx, 988, 253, 216, 306, oven);
}

requestAnimationFrame(loop);