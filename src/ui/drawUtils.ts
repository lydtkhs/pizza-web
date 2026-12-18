export function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function drawStringLights(
  ctx: CanvasRenderingContext2D,
  width: number,
  phase: boolean
): void {
  ctx.save();
  ctx.strokeStyle = "rgb(25, 35, 28)";
  ctx.lineWidth = 2.5;

  const spacing = 48;
  for (let x = 0; x < width; x += spacing) {
    ctx.beginPath();
    ctx.ellipse(x + spacing / 2, 5, spacing / 2, 17, 0, 0, Math.PI, false);
    ctx.stroke();
  }

  const bulbColors = [
    [235, 50, 50],
    [255, 210, 40],
    [55, 185, 255],
    [70, 215, 95],
  ];

  let index = 0;
  for (let x = spacing / 2; x < width; x += spacing) {
    const [r, g, b] = bulbColors[(index + (phase ? 1 : 0)) % bulbColors.length];
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${85 / 255})`;
    ctx.beginPath();
    ctx.ellipse(x, 26, 11, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    ctx.beginPath();
    ctx.ellipse(x, 26, 6, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    index++;
  }
  ctx.restore();
}

export function drawChristmasTree(
  ctx: CanvasRenderingContext2D,
  baseX: number,
  baseY: number,
  scale: number
): void {
  ctx.save();
  ctx.translate(baseX, baseY);
  ctx.scale(scale, scale);

  ctx.fillStyle = "rgb(92, 56, 32)";
  ctx.fillRect(-14, -36, 28, 36);

  const tiers = [
    [-78, -32, 78, -32, 0, -115],
    [-64, -85, 64, -85, 0, -162],
    [-48, -135, 48, -135, 0, -205],
  ];
  const greens = ["rgb(24, 96, 48)", "rgb(32, 118, 58)", "rgb(42, 138, 68)"];

  for (let i = 0; i < tiers.length; i++) {
    const t = tiers[i];
    ctx.fillStyle = greens[i];
    ctx.beginPath();
    ctx.moveTo(t[0], t[1]);
    ctx.lineTo(t[2], t[3]);
    ctx.lineTo(t[4], t[5]);
    ctx.closePath();
    ctx.fill();
  }

  const ornaments = [
    "rgb(235, 48, 48)",
    "rgb(255, 215, 50)",
    "rgb(65, 175, 255)",
    "rgb(255, 105, 180)",
  ];
  const coords = [
    [-36, -50],
    [28, -48],
    [0, -68],
    [-26, -102],
    [24, -98],
    [-8, -122],
    [-16, -152],
    [15, -148],
    [0, -172],
  ];

  for (let i = 0; i < coords.length; i++) {
    ctx.fillStyle = ornaments[i % ornaments.length];
    ctx.beginPath();
    ctx.arc(coords[i][0], coords[i][1], 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "rgb(255, 215, 40)";
  ctx.beginPath();
  ctx.arc(0, -209, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawGiftBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  boxColor: string,
  ribbonColor: string
): void {
  ctx.save();
  ctx.fillStyle = boxColor;
  drawRoundRect(ctx, x, y + 5, w, h - 5, 5);
  ctx.fill();

  drawRoundRect(ctx, x - 2, y, w + 4, 7, 4);
  ctx.fill();

  ctx.fillStyle = ribbonColor;
  const ribbonW = Math.max(4, Math.floor(w / 6));
  ctx.fillRect(x + (w - ribbonW) / 2, y, ribbonW, h);
  ctx.fillRect(x, y + h / 2 - 1, w, Math.max(3, Math.floor(ribbonW / 2)));

  ctx.strokeStyle = ribbonColor;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(x + w / 2 - 3.5, y - 2.5, 3.5, 2.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x + w / 2 + 3.5, y - 2.5, 3.5, 2.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(60, 40, 30, 0.47)";
  ctx.lineWidth = 1.2;
  drawRoundRect(ctx, x, y + 5, w, h - 5, 5);
  ctx.stroke();
  ctx.restore();
}

export function drawSnowman(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.ellipse(0, 24, 22, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -10, 15, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgb(175, 190, 205)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(0, 24, 22, 20, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, -10, 15, 14, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "rgb(45, 40, 38)";
  ctx.fillRect(-16, -27, 32, 4);
  ctx.fillRect(-10, -41, 20, 14);
  ctx.fillStyle = "rgb(205, 38, 52)";
  ctx.fillRect(-10, -30, 20, 4);

  ctx.fillStyle = "rgb(38, 28, 24)";
  ctx.beginPath();
  ctx.arc(-4.5, -13.5, 1.5, 0, Math.PI * 2);
  ctx.arc(4.5, -13.5, 1.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgb(235, 115, 35)";
  ctx.beginPath();
  ctx.moveTo(0, -11);
  ctx.lineTo(11, -9);
  ctx.lineTo(0, -7);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgb(38, 28, 24)";
  ctx.beginPath();
  ctx.arc(0, 14, 2, 0, Math.PI * 2);
  ctx.arc(0, 24, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawGoldMedal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  stars: number
): void {
  ctx.save();
  ctx.fillStyle = "rgb(195, 38, 48)";
  ctx.beginPath();
  ctx.moveTo(cx - 18, cy - 28);
  ctx.lineTo(cx - 6, cy - 28);
  ctx.lineTo(cx - 2, cy - 6);
  ctx.lineTo(cx - 12, cy - 6);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgb(34, 130, 68)";
  ctx.beginPath();
  ctx.moveTo(cx + 18, cy - 28);
  ctx.lineTo(cx + 6, cy - 28);
  ctx.lineTo(cx + 2, cy - 6);
  ctx.lineTo(cx + 12, cy - 6);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgb(218, 165, 32)";
  ctx.beginPath();
  ctx.arc(cx, cy + 10, 22, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgb(255, 220, 90)";
  ctx.beginPath();
  ctx.arc(cx, cy + 10, 18, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgb(165, 112, 18)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy + 10, 22, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "rgb(175, 42, 38)";
  if (stars >= 3) {
    drawMiniStar(ctx, cx - 9, cy + 11, 5);
    drawMiniStar(ctx, cx, cy + 7, 6);
    drawMiniStar(ctx, cx + 9, cy + 11, 5);
  } else if (stars === 2) {
    drawMiniStar(ctx, cx - 6, cy + 10, 6);
    drawMiniStar(ctx, cx + 6, cy + 10, 6);
  } else {
    drawMiniStar(ctx, cx, cy + 10, 7);
  }
  ctx.restore();
}

function drawMiniStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number
): void {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + i * (Math.PI / 5);
    const radius = i % 2 === 0 ? r : r * 0.45;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    if (i === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }
  ctx.closePath();
  ctx.fill();
}