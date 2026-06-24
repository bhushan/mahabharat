// main.js — boots the game: registers assets and scenes, runs the loop, and
// holds a loading screen until the art is decoded.
(function () {
  'use strict';
  const MB = window.MB;
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const W = 960, H = 540;

  MB.Assets.loadImages({
    // Cinematic / story art
    keyart: 'assets/keyart.jpg',
    story_throne: 'assets/story_throne.jpg',
    story_dice: 'assets/story_dice.jpg',
    story_exile: 'assets/story_exile.jpg',
    portrait_arjuna: 'assets/portrait_arjuna.jpg',
    portrait_krishna: 'assets/portrait_krishna.jpg',
    // Gameplay art
    background: 'assets/background.jpg',
    ground: 'assets/ground.png',
    arjuna: 'assets/arjuna.png',
    soldier: 'assets/soldier.png',
  });

  MB.Scenes.register('title', MB.SceneTitle);
  MB.Scenes.register('cutscene', MB.SceneCutscene);
  MB.Scenes.register('play', MB.ScenePlay);

  let started = false;
  let last = 0;

  function drawLoading(p) {
    ctx.fillStyle = '#0c0703'; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.save();
    ctx.letterSpacing = '8px';
    ctx.fillStyle = '#f2c14e'; ctx.font = 'bold 40px Georgia';
    ctx.fillText('MAHABHARAT', W / 2, H / 2 - 30);
    ctx.restore();
    ctx.fillStyle = '#7a6647'; ctx.font = 'italic 16px Georgia';
    ctx.fillText('Mustering the field of Kurukshetra…', W / 2, H / 2 + 4);
    // progress bar
    const bw = 320, bx = (W - bw) / 2, by = H / 2 + 30;
    ctx.strokeStyle = '#5a4424'; ctx.lineWidth = 2; ctx.strokeRect(bx, by, bw, 8);
    ctx.fillStyle = '#f2c14e'; ctx.fillRect(bx, by, bw * p, 8);
    ctx.textAlign = 'left';
  }

  function loop(ts) {
    const dt = Math.min(0.05, last ? (ts - last) / 1000 : 0);
    last = ts;
    if (!started) {
      drawLoading(MB.Assets.progress());
      if (MB.Assets.allReady()) { started = true; MB.Scenes.start('title'); }
    } else {
      MB.Scenes.update(dt);
      MB.Scenes.render(ctx, W, H);
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
