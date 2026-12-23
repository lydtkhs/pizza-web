import { drawRoundRect } from "./drawUtils";

export function drawCat(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  happy: boolean,
  tailOffset: number
): void {
  ctx.save();
  ctx.strokeStyle = "rgb(235, 165, 85)";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.ellipse(
    cx + 38,
    cy + 8,
    16,
    18,
    0,
    -Math.PI * 0.3,
    Math.PI * 0.6 + tailOffset * 0.02,
    false
  );
  ctx.stroke();

  ctx.fillStyle = "rgb(240, 175, 95)";
  ctx.beginPath();
  ctx.ellipse(cx, cy + 5, 32, 27, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(cx, cy - 35, 26, 23, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx - 24, cy - 44);
  ctx.lineTo(cx - 18, cy - 72);
  ctx.lineTo(cx - 6, cy - 52);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx + 24, cy - 44);
  ctx.lineTo(cx + 18, cy - 72);
  ctx.lineTo(cx + 6, cy - 52);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgb(255, 185, 195)";
  ctx.beginPath();
  ctx.moveTo(cx - 20, cy - 48);
  ctx.lineTo(cx - 17, cy - 64);
  ctx.lineTo(cx - 10, cy - 53);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx + 20, cy - 48);
  ctx.lineTo(cx + 17, cy - 64);
  ctx.lineTo(cx + 10, cy - 53);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgb(45, 35, 30)";
  ctx.strokeStyle = "rgb(45, 35, 30)";
  if (happy) {
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(cx - 11, cy - 38, 5, 4, 0, Math.PI, 0, false);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx + 11, cy - 38, 5, 4, 0, Math.PI, 0, false);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(cx - 10.5, cy - 38.5, 3.5, 0, Math.PI * 2);
    ctx.arc(cx + 10.5, cy - 38.5, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "rgb(230, 120, 130)";
  ctx.beginPath();
  ctx.ellipse(cx, cy - 30, 4, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = "center";
  if (happy) {
    ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
    drawRoundRect(ctx, cx - 55, cy - 105, 110, 26, 8);
    ctx.fill();
    ctx.fillStyle = "rgb(180, 40, 50)";
    ctx.font = "bold 12px sans-serif";
    ctx.fillText("Meow! Yummy!", cx, cy - 88);
  } else {
    ctx.fillStyle = "rgb(245, 236, 220)";
    ctx.font = "bold 11px sans-serif";
    ctx.fillText("Feed Me!", cx, cy - 82);
  }
  ctx.restore();
}

export function drawCustomer(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  hasActiveCustomer: boolean,
  isVip: boolean,
  patiencePct: number
): void {
  ctx.save();
  if (!hasActiveCustomer) {
    ctx.fillStyle = "rgb(205, 195, 180)";
    ctx.beginPath();
    ctx.arc(cx, cy, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgb(38, 28, 24)";
    ctx.font = "bold 20px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("?", cx, cy + 7);
    ctx.restore();
    return;
  }

  ctx.fillStyle = isVip ? "rgb(205, 38, 52)" : "rgb(38, 122, 74)";
  drawRoundRect(ctx, cx - 34, cy + 16, 68, 56, 14);
  ctx.fill();

  if (isVip) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(cx - 5, cy + 18, 10, 52);
    ctx.fillStyle = "rgb(35, 30, 28)";
    ctx.fillRect(cx - 34, cy + 44, 68, 9);
    ctx.strokeStyle = "rgb(255, 224, 120)";
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 7, cy + 43, 14, 11);
  } else {
    ctx.fillStyle = "rgb(205, 38, 52)";
    drawRoundRect(ctx, cx - 14, cy + 20, 28, 7, 3.5);
    ctx.fill();
  }

  ctx.fillStyle = "rgb(246, 208, 172)";
  ctx.beginPath();
  ctx.arc(cx, cy - 7, 25, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgb(205, 38, 52)";
  ctx.beginPath();
  ctx.moveTo(cx - 25, cy - 28);
  ctx.lineTo(cx + 25, cy - 28);
  ctx.lineTo(cx + 8, cy - 58);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  drawRoundRect(ctx, cx - 27, cy - 32, 54, 8, 4);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + 9, cy - 58, 6, 0, Math.PI * 2);
  ctx.fill();

  if (isVip) {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(cx, cy + 14, 24, 20, 0, 0, Math.PI, false);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx - 8, cy + 1.5, 8, 3.5, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 8, cy + 1.5, 8, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "rgb(38, 28, 24)";
  ctx.beginPath();
  ctx.arc(cx - 7.5, cy - 12.5, 2.5, 0, Math.PI * 2);
  ctx.arc(cx + 8.5, cy - 12.5, 2.5, 0, Math.PI * 2);
  ctx.fill();

  if (!isVip) {
    ctx.strokeStyle = "rgb(38, 28, 24)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    if (patiencePct >= 60) {
      ctx.ellipse(cx, cy, 9, 6, 0, Math.PI * 0.15, Math.PI * 0.85, false);
    } else if (patiencePct >= 30) {
      ctx.moveTo(cx - 8, cy + 3);
      ctx.lineTo(cx + 8, cy + 3);
    } else {
      ctx.ellipse(cx, cy + 8, 9, 6, 0, Math.PI * 1.15, Math.PI * 1.85, false);
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function drawCounterBell(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  ringing: boolean
): void {
  const x = cx + (ringing ? 2 : 0);
  ctx.save();

  if (ringing) {
    ctx.strokeStyle = "rgba(255, 224, 102, 0.55)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x, cy - 5, 32, 17, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgb(185, 52, 42)";
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("DING!", x, cy - 26);
  }

  ctx.fillStyle = "rgb(45, 35, 30)";
  drawRoundRect(ctx, x - 24, cy + 4, 48, 8, 3);
  ctx.fill();

  const grad = ctx.createRadialGradient(x - 6, cy - 10, 2, x, cy, 22);
  grad.addColorStop(0, "rgb(255, 236, 153)");
  grad.addColorStop(0.7, "rgb(218, 165, 32)");
  grad.addColorStop(1, "rgb(153, 101, 21)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(x, cy + 4, 20, 18, 0, Math.PI, 0, false);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgb(245, 210, 95)";
  ctx.beginPath();
  ctx.ellipse(x, cy - 15, 4, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgb(62, 39, 35)";
  ctx.font = "bold 10px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("BELL", x, cy + 23);
  ctx.restore();
}

export function drawWallPainting(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  ctx.save();
  const midX = x + w / 2;
  ctx.strokeStyle = "rgb(95, 70, 50)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(midX, y - 10);
  ctx.lineTo(x + 22, y);
  ctx.moveTo(midX, y - 10);
  ctx.lineTo(x + w - 22, y);
  ctx.stroke();

  ctx.fillStyle = "rgb(70, 55, 45)";
  ctx.beginPath();
  ctx.arc(midX, y - 9, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgb(108, 66, 36)";
  drawRoundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = "rgb(235, 190, 75)";
  ctx.lineWidth = 2;
  drawRoundRect(ctx, x, y, w, h, 8);
  ctx.stroke();

  const innerX = x + 8;
  const innerY = y + 8;
  const innerW = w - 16;
  const innerH = h - 16;
  ctx.fillStyle = "rgb(28, 46, 74)";
  ctx.fillRect(innerX, innerY, innerW, innerH);

  const snowY = innerY + innerH - 22;
  ctx.fillStyle = "rgb(238, 245, 250)";
  ctx.fillRect(innerX, snowY, innerW, 22);

  const treeX = innerX + 42;
  ctx.fillStyle = "rgb(92, 58, 33)";
  ctx.fillRect(treeX - 4, snowY - 9, 8, 9);

  ctx.fillStyle = "rgb(38, 138, 76)";
  ctx.beginPath();
  ctx.moveTo(treeX - 20, snowY - 9);
  ctx.lineTo(treeX + 20, snowY - 9);
  ctx.lineTo(treeX, snowY - 28);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(treeX - 15, snowY - 22);
  ctx.lineTo(treeX + 15, snowY - 22);
  ctx.lineTo(treeX, snowY - 40);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgb(255, 224, 120)";
  ctx.beginPath();
  ctx.arc(treeX, snowY - 42, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgb(255, 232, 165)";
  ctx.font = "bold 8px sans-serif";
  ctx.fillText("2027 PIZZA NIGHT", innerX + 5, innerY + 14);
  ctx.restore();
}