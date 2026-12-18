import { Ingredient } from "../model/Ingredient";
import { Oven } from "../model/Oven";
import { Pizza } from "../model/Pizza";
import { drawRoundRect } from "./drawUtils";

export const PIZZA_RADIUS = 115;
export const TOPPING_LIMIT_RADIUS = 88;
const SAUCE_RADIUS = 98;
const CHEESE_RADIUS = 95;

interface RGB {
  r: number;
  g: number;
  b: number;
}

function blend(c1: RGB, c2: RGB, ratio: number): RGB {
  const t = Math.max(0, Math.min(1, ratio));
  return {
    r: Math.round(c1.r * (1 - t) + c2.r * t),
    g: Math.round(c1.g * (1 - t) + c2.g * t),
    b: Math.round(c1.b * (1 - t) + c2.b * t),
  };
}

function toCss(c: RGB, alpha: number = 1): string {
  return alpha >= 1
    ? `rgb(${c.r}, ${c.g}, ${c.b})`
    : `rgba(${c.r}, ${c.g}, ${c.b}, ${alpha})`;
}

function interpolateBakeColor(raw: RGB, ideal: RGB, burnt: RGB, factor: number): RGB {
  if (factor <= 0.6) {
    return blend(raw, ideal, factor / 0.6);
  }
  return blend(ideal, burnt, (factor - 0.6) / 0.4);
}

function getBakeFactor(pizza: Pizza | null): number {
  if (!pizza) {
    return 0;
  }
  return Math.min(1, pizza.getBakeTimeSeconds() / 11.0);
}

export function drawPizzaPan(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number
): void {
  const panRadius = PIZZA_RADIUS + 24;

  ctx.save();
  ctx.fillStyle = "rgba(20, 10, 5, 0.43)";
  ctx.beginPath();
  ctx.arc(cx + 6, cy + 10, panRadius, 0, Math.PI * 2);
  ctx.fill();

  const grad = ctx.createRadialGradient(
    cx - 40,
    cy - 40,
    5,
    cx,
    cy,
    panRadius * 1.4
  );
  grad.addColorStop(0, "rgb(210, 215, 220)");
  grad.addColorStop(0.85, "rgb(155, 162, 168)");
  grad.addColorStop(1, "rgb(105, 110, 115)");

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, panRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgb(90, 95, 100)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, panRadius - 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawPizzaDough(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  pizza: Pizza | null
): void {
  const bakeFactor = getBakeFactor(pizza);
  const edge = interpolateBakeColor(
    { r: 235, g: 205, b: 155 },
    { r: 198, g: 132, b: 58 },
    { r: 48, g: 34, b: 26 },
    bakeFactor
  );
  const center = interpolateBakeColor(
    { r: 248, g: 228, b: 185 },
    { r: 228, g: 178, b: 102 },
    { r: 65, g: 48, b: 38 },
    bakeFactor
  );
  const darkEdge = {
    r: Math.round(edge.r * 0.7),
    g: Math.round(edge.g * 0.7),
    b: Math.round(edge.b * 0.7),
  };

  ctx.save();
  ctx.fillStyle = "rgba(40, 20, 10, 0.35)";
  ctx.beginPath();
  ctx.arc(cx + 3, cy + 5, PIZZA_RADIUS, 0, Math.PI * 2);
  ctx.fill();

  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, PIZZA_RADIUS);
  grad.addColorStop(0, toCss(center));
  grad.addColorStop(0.82, toCss(center));
  grad.addColorStop(0.93, toCss(edge));
  grad.addColorStop(1, toCss(darkEdge));

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, PIZZA_RADIUS, 0, Math.PI * 2);
  ctx.fill();

  if (bakeFactor > 0.25) {
    const spotAlpha = Math.min(200, bakeFactor * 180) / 255;
    ctx.fillStyle = `rgba(75, 40, 15, ${spotAlpha})`;
    for (let i = 0; i < 18; i++) {
      const angle = ((Math.PI * 2) / 18) * i + 0.2;
      const dist = PIZZA_RADIUS - 12 + (i % 3) * 3;
      const sx = cx + Math.cos(angle) * dist;
      const sy = cy + Math.sin(angle) * dist;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 5, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawTomatoSauce(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  pizza: Pizza
): void {
  const bakeFactor = getBakeFactor(pizza);
  const color = interpolateBakeColor(
    { r: 205, g: 42, b: 36 },
    { r: 168, g: 30, b: 24 },
    { r: 55, g: 20, b: 18 },
    bakeFactor
  );

  ctx.save();
  ctx.beginPath();
  const points = 48;
  for (let i = 0; i <= points; i++) {
    const angle = (Math.PI * 2 * i) / points;
    const r = SAUCE_RADIUS + Math.sin(angle * 8) * 3.5;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = toCss(color);
  ctx.fill();

  ctx.strokeStyle = "rgba(235, 85, 70, 0.35)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 95, -Math.PI * 0.78, -Math.PI * 0.17);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 60, Math.PI * 0.22, Math.PI * 0.89);
  ctx.stroke();
  ctx.restore();
}

export function drawChocolateSauce(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  pizza: Pizza
): void {
  const bakeFactor = getBakeFactor(pizza);
  const color = interpolateBakeColor(
    { r: 82, g: 44, b: 24 },
    { r: 62, g: 32, b: 16 },
    { r: 28, g: 16, b: 12 },
    bakeFactor
  );

  ctx.save();
  ctx.beginPath();
  const points = 48;
  for (let i = 0; i <= points; i++) {
    const angle = (Math.PI * 2 * i) / points;
    const r = SAUCE_RADIUS + Math.sin(angle * 8) * 3.5;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = toCss(color);
  ctx.fill();

  ctx.strokeStyle = "rgba(125, 75, 45, 0.37)";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 75, -Math.PI * 0.78, -Math.PI * 0.17);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 45, Math.PI * 0.22, Math.PI * 0.89);
  ctx.stroke();
  ctx.restore();
}

export function drawCheeseLayer(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  pizza: Pizza
): void {
  const bakeFactor = getBakeFactor(pizza);
  const color = interpolateBakeColor(
    { r: 255, g: 244, b: 178 },
    { r: 248, g: 206, b: 92 },
    { r: 72, g: 48, b: 28 },
    bakeFactor
  );

  ctx.save();
  ctx.beginPath();
  const points = 60;
  for (let i = 0; i <= points; i++) {
    const angle = (Math.PI * 2 * i) / points;
    const wave = Math.cos(angle * 11) * 4.5 + Math.sin(angle * 5) * 2.5;
    const r = CHEESE_RADIUS + wave;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = toCss(color);
  ctx.fill();

  if (bakeFactor > 0.3) {
    ctx.fillStyle =
      bakeFactor > 0.75
        ? "rgba(35, 22, 15, 0.7)"
        : "rgba(195, 125, 35, 0.51)";
    const offsetsX = [-70, -25, 35, 75, -55, 15, 60, -15, 45, -80];
    const offsetsY = [-45, -75, -60, -20, 35, 65, 45, 10, -5, 5];
    const sizes = [14, 10, 16, 12, 15, 11, 13, 18, 9, 12];
    for (let i = 0; i < offsetsX.length; i++) {
      ctx.beginPath();
      ctx.ellipse(
        cx + offsetsX[i] + sizes[i] / 2,
        cy + offsetsY[i] + (sizes[i] - 3) / 2,
        sizes[i] / 2,
        (sizes[i] - 3) / 2,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawSingleTopping(
  ctx: CanvasRenderingContext2D,
  ing: Ingredient,
  x: number,
  y: number,
  angle: number,
  alpha: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;

  switch (ing) {
    case Ingredient.CANDY_CANE:
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 5.5;
      ctx.strokeStyle = "rgb(255, 250, 250)";
      ctx.beginPath();
      ctx.moveTo(-4, 10);
      ctx.lineTo(-4, -4);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(2, -5, 6, 7, 0, Math.PI, 0, false);
      ctx.stroke();

      ctx.lineWidth = 2.4;
      ctx.strokeStyle = "rgb(220, 35, 50)";
      ctx.beginPath();
      ctx.moveTo(-4, 7);
      ctx.lineTo(-4, 4);
      ctx.moveTo(-4, 0);
      ctx.lineTo(-4, -3);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(2, -5, 6, 7, 0, Math.PI * 1.1, Math.PI * 1.4, false);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(2, -5, 6, 7, 0, Math.PI * 1.6, Math.PI * 1.9, false);
      ctx.stroke();
      break;

    case Ingredient.MARSHMALLOW:
      ctx.fillStyle = "rgb(255, 245, 248)";
      drawRoundRect(ctx, -11, -9, 22, 18, 4.5);
      ctx.fill();
      ctx.fillStyle = "rgb(245, 190, 208)";
      drawRoundRect(ctx, -11, 1, 22, 8, 3.5);
      ctx.fill();
      ctx.strokeStyle = "rgb(210, 165, 180)";
      ctx.lineWidth = 1.4;
      drawRoundRect(ctx, -11, -9, 22, 18, 4.5);
      ctx.stroke();
      ctx.fillStyle = "rgba(255, 255, 255, 0.86)";
      ctx.beginPath();
      ctx.ellipse(-2, -4, 5, 2, 0, 0, Math.PI * 2);
      ctx.fill();
      break;

    case Ingredient.PEPPERONI:
      ctx.fillStyle = "rgb(178, 34, 34)";
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgb(130, 20, 20)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "rgba(245, 195, 185, 0.82)";
      ctx.beginPath();
      ctx.arc(-6, -5, 2, 0, Math.PI * 2);
      ctx.ellipse(6.5, -3, 1.5, 2, 0, 0, Math.PI * 2);
      ctx.ellipse(-0.5, 7.5, 2.5, 1.5, 0, 0, Math.PI * 2);
      ctx.arc(7.5, 6.5, 1.5, 0, Math.PI * 2);
      ctx.fill();
      break;

    case Ingredient.MUSHROOM:
      ctx.fillStyle = "rgb(210, 198, 184)";
      drawRoundRect(ctx, -5, 2, 10, 12, 2);
      ctx.fill();
      ctx.fillStyle = "rgb(188, 172, 156)";
      ctx.beginPath();
      ctx.ellipse(0, -1, 15, 12, 0, Math.PI, 0, false);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgb(125, 108, 92)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = "rgb(110, 92, 78)";
      ctx.fillRect(-11, -1, 22, 3);
      break;

    case Ingredient.OLIVE:
      ctx.fillStyle = "rgb(32, 32, 36)";
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(120, 125, 135, 0.63)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 8, -Math.PI * 0.75, -Math.PI * 0.25);
      ctx.stroke();
      ctx.fillStyle = "rgb(245, 215, 120)";
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
      break;

    case Ingredient.GREEN_PEPPER:
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 5.5;
      ctx.strokeStyle = "rgb(46, 125, 50)";
      ctx.beginPath();
      ctx.ellipse(0, 1, 14, 11, 0, Math.PI * 1.11, Math.PI * 1.89, false);
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgb(129, 199, 132)";
      ctx.beginPath();
      ctx.ellipse(0, 1, 13, 10, 0, Math.PI * 1.17, Math.PI * 1.83, false);
      ctx.stroke();
      break;

    case Ingredient.CORN:
      ctx.fillStyle = "rgb(255, 193, 7)";
      drawRoundRect(ctx, -6, -5, 12, 10, 3);
      ctx.fill();
      ctx.fillStyle = "rgb(255, 245, 157)";
      ctx.beginPath();
      ctx.ellipse(-0.5, -1.5, 2.5, 1.5, 0, 0, Math.PI * 2);
      ctx.fill();
      break;

    default:
      break;
  }

  ctx.restore();
}

export function drawFullPizza(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  pizza: Pizza
): void {
  drawPizzaDough(ctx, cx, cy, pizza);
  if (pizza.hasSauce()) {
    drawTomatoSauce(ctx, cx, cy, pizza);
  }
  if (pizza.hasChocolateSauce()) {
    drawChocolateSauce(ctx, cx, cy, pizza);
  }
  if (pizza.hasCheese()) {
    drawCheeseLayer(ctx, cx, cy, pizza);
  }
  for (const topping of pizza.getToppings()) {
    drawSingleTopping(
      ctx,
      topping.ingredient,
      cx + topping.x,
      cy + topping.y,
      topping.rotationAngle,
      1.0
    );
  }
}

export function drawOvenSection(
  ctx: CanvasRenderingContext2D,
  ovenX: number,
  ovenY: number,
  ovenW: number,
  ovenH: number,
  oven: Oven
): void {
  ctx.save();
  ctx.fillStyle = "rgba(40, 20, 10, 0.33)";
  drawRoundRect(ctx, ovenX + 5, ovenY + 7, ovenW, ovenH, 22);
  ctx.fill();

  const grad = ctx.createLinearGradient(ovenX, ovenY, ovenX, ovenY + ovenH);
  grad.addColorStop(0, "rgb(148, 68, 42)");
  grad.addColorStop(1, "rgb(108, 46, 28)");
  ctx.fillStyle = grad;
  drawRoundRect(ctx, ovenX, ovenY, ovenW, ovenH, 20);
  ctx.fill();

  ctx.strokeStyle = "rgb(78, 32, 18)";
  ctx.lineWidth = 3;
  drawRoundRect(ctx, ovenX, ovenY, ovenW, ovenH, 20);
  ctx.stroke();

  const currentPizza = oven.getCurrentPizza();
  const currentSec = currentPizza ? currentPizza.getBakeTimeSeconds() : 0;
  let statusText = "EMPTY";
  if (oven.hasPizza() && currentSec > 0.1) {
    if (currentSec < Oven.IDEAL_BAKE_START) statusText = "UNDERCOOKED";
    else if (currentSec < Oven.BURN_START) statusText = "IDEAL";
    else statusText = "BURNT";
  }

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 12px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(
    `BAKING TIMER: ${currentSec.toFixed(1)}s (${statusText})`,
    ovenX + ovenW / 2,
    ovenY + 26
  );

  const barX = ovenX + 20;
  const barY = ovenY + 36;
  const barW = ovenW - 40;
  const barH = 22;

  ctx.fillStyle = "rgb(30, 22, 18)";
  drawRoundRect(ctx, barX - 3, barY - 3, barW + 6, barH + 6, 8);
  ctx.fill();

  const underW = barW * (Oven.IDEAL_BAKE_START / Oven.MAX_DISPLAY_TIME);
  const idealW = barW * ((Oven.BURN_START - Oven.IDEAL_BAKE_START) / Oven.MAX_DISPLAY_TIME);
  const burntW = barW - underW - idealW;

  ctx.fillStyle = "rgb(241, 196, 15)";
  ctx.fillRect(barX, barY, underW, barH);
  ctx.fillStyle = "rgb(46, 155, 72)";
  ctx.fillRect(barX + underW, barY, idealW, barH);
  ctx.fillStyle = "rgb(205, 45, 45)";
  ctx.fillRect(barX + underW + idealW, barY, burntW, barH);

  const needleX = barX + barW * oven.getBakeProgressRatio();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(needleX, barY - 5);
  ctx.lineTo(needleX, barY + barH + 5);
  ctx.stroke();

  const mouthW = ovenW - 50;
  const mouthH = ovenH * 0.56;
  const mouthX = ovenX + (ovenW - mouthW) / 2;
  const mouthY = ovenY + ovenH - mouthH - 18;
  const archCenterX = mouthX + mouthW / 2;
  const archBaseY = mouthY + mouthH * 0.85;

  const traceArch = () => {
    ctx.beginPath();
    ctx.ellipse(archCenterX, archBaseY, mouthW / 2, mouthH * 0.72, 0, Math.PI, 0, false);
    ctx.closePath();
  };

  ctx.fillStyle = "rgb(28, 18, 14)";
  traceArch();
  ctx.fill();

  if (oven.isBaking()) {
    ctx.fillStyle = "rgba(255, 140, 0, 0.72)";
    ctx.beginPath();
    ctx.ellipse(mouthX + 38, archBaseY - 4, 26, 17, 0, Math.PI, 0, false);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(mouthX + mouthW - 38, archBaseY - 4, 26, 17, 0, Math.PI, 0, false);
    ctx.fill();
  }

  if (currentPizza) {
    ctx.save();
    traceArch();
    ctx.clip();
    ctx.translate(archCenterX, mouthY + mouthH * 0.62);
    ctx.scale(0.68, 0.34);
    drawFullPizza(ctx, 0, 0, currentPizza);
    ctx.restore();
  }

  ctx.strokeStyle = "rgb(62, 26, 14)";
  ctx.lineWidth = 4;
  traceArch();
  ctx.stroke();
  ctx.restore();
}