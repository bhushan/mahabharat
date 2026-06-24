// ui.js — pure canvas drawing helpers shared across scenes. No game state here,
// just ways to put marks on a 2D context.
(function (root) {
  'use strict';

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // Draw an image to COVER a rect (like CSS background-size: cover), optionally
  // panned by px,py in [-1..1] for a slow Ken-Burns effect.
  function drawCover(ctx, img, x, y, w, h, px = 0, py = 0, zoom = 1) {
    if (!img || !img.naturalWidth) return;
    const ir = img.naturalWidth / img.naturalHeight;
    const rr = w / h;
    let dw, dh;
    if (ir > rr) { dh = h * zoom; dw = dh * ir; }
    else { dw = w * zoom; dh = dw / ir; }
    const dx = x + (w - dw) / 2 + px * (dw - w) / 2;
    const dy = y + (h - dh) / 2 + py * (dh - h) / 2;
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  // Cinematic black bars. amount 0..1 of how far they've slid in.
  function letterbox(ctx, W, H, amount) {
    const bar = Math.round(H * 0.12 * amount);
    if (bar <= 0) return;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, bar);
    ctx.fillRect(0, H - bar, W, bar);
  }

  function vignette(ctx, W, H, strength = 0.55) {
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.85);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, `rgba(0,0,0,${strength})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  // Split text into lines that fit maxW (ctx.font must be set first).
  function wrapLines(ctx, text, maxW) {
    const out = [];
    for (const para of text.split('\n')) {
      let line = '';
      for (const word of para.split(' ')) {
        const test = line ? line + ' ' + word : word;
        if (ctx.measureText(test).width > maxW && line) { out.push(line); line = word; }
        else line = test;
      }
      out.push(line);
    }
    return out;
  }

  function drawLines(ctx, lines, cx, y, lh, align = 'center') {
    ctx.textAlign = align;
    lines.forEach((l, i) => ctx.fillText(l, cx, y + i * lh));
  }

  // Draw a sprite anchored at its feet (cx, footY), mirrored when facing left.
  function drawSprite(ctx, img, cx, footY, drawH, faceRight) {
    if (!img || !img.naturalWidth) return;
    const drawW = img.naturalWidth * (drawH / img.naturalHeight);
    ctx.save();
    ctx.translate(cx, footY);
    ctx.scale(faceRight ? 1 : -1, 1);
    ctx.drawImage(img, -drawW / 2, -drawH, drawW, drawH);
    ctx.restore();
  }

  function shadow(ctx, cx, y, r) {
    ctx.fillStyle = 'rgba(30,16,6,0.3)';
    ctx.beginPath();
    ctx.ellipse(cx, y, r, r * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function heart(ctx, x, y, s, filled) {
    ctx.fillStyle = filled ? '#c0392b' : 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.3);
    ctx.bezierCurveTo(x, y - s * 0.3, x - s, y - s * 0.3, x - s, y + s * 0.2);
    ctx.bezierCurveTo(x - s, y + s * 0.7, x, y + s, x, y + s * 1.2);
    ctx.bezierCurveTo(x, y + s, x + s, y + s * 0.7, x + s, y + s * 0.2);
    ctx.bezierCurveTo(x + s, y - s * 0.3, x, y - s * 0.3, x, y + s * 0.3);
    ctx.fill();
  }

  root.MB = root.MB || {};
  root.MB.UI = {
    roundRect, drawCover, letterbox, vignette,
    wrapLines, drawLines, drawSprite, shadow, heart,
  };
})(window);
