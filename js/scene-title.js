// scene-title.js — the cinematic title card. Slow Ken-Burns over the key art,
// the saga title, and a prompt that begins the prologue.
(function (root) {
  'use strict';
  const MB = root.MB;
  const W = 960, H = 540;

  const SceneTitle = {
    t: 0,
    enter() { this.t = 0; },

    update(dt) {
      this.t += dt;
      if (MB.Input.pressedOnce('confirm')) {
        const ch = MB.Story.find('arjuna');
        MB.Scenes.go('cutscene', {
          beats: MB.Story.PROLOGUE.concat(ch.intro),
          next: { scene: 'play', data: { chapterId: 'arjuna' } },
        });
      }
    },

    render(ctx) {
      const { drawCover, vignette } = MB.UI;
      // Drifting key art.
      const pan = Math.sin(this.t * 0.12) * 0.5;
      drawCover(ctx, MB.Assets.img('keyart'), 0, 0, W, H, pan, 0.2, 1.08);
      vignette(ctx, W, H, 0.6);

      // Darken the lower third for legibility.
      const g = ctx.createLinearGradient(0, H * 0.45, 0, H);
      g.addColorStop(0, 'rgba(10,5,2,0)');
      g.addColorStop(1, 'rgba(10,5,2,0.85)');
      ctx.fillStyle = g; ctx.fillRect(0, H * 0.45, W, H * 0.55);

      ctx.textAlign = 'center';

      // Title.
      ctx.save();
      ctx.letterSpacing = '10px';
      ctx.font = 'bold 64px Georgia';
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillText('MAHABHARAT', W / 2 + 3, 250 + 3);
      ctx.fillStyle = '#f2c14e';
      ctx.fillText('MAHABHARAT', W / 2, 250);
      ctx.restore();

      ctx.save();
      ctx.letterSpacing = '6px';
      ctx.font = 'italic 22px Georgia';
      ctx.fillStyle = '#e7d8b6';
      ctx.fillText('The Wheel of Fate', W / 2, 292);
      ctx.restore();

      // Blinking start prompt.
      const pulse = 0.55 + 0.45 * Math.sin(this.t * 4);
      ctx.globalAlpha = pulse;
      ctx.fillStyle = '#fff';
      ctx.font = '20px Georgia';
      ctx.fillText('Press  ENTER  to begin the saga', W / 2, 470);
      ctx.globalAlpha = 1;

      ctx.fillStyle = 'rgba(231,216,182,0.5)';
      ctx.font = '13px Georgia';
      ctx.fillText('A morally grey retelling · Multi-POV · Part I', W / 2, 502);
      ctx.textAlign = 'left';
    },
  };

  MB.SceneTitle = SceneTitle;
})(window);
