// scene-cutscene.js — plays a sequence of story beats with cinematic framing:
// letterbox bars, a slow image drift, typewriter text, and dialogue tags.
// Enter advances (or completes the current line); Escape skips the whole scene.
(function (root) {
  'use strict';
  const MB = root.MB;
  const W = 960, H = 540;
  const CPS = 42; // characters revealed per second

  const SceneCutscene = {
    enter(data) {
      this.beats = data.beats || [];
      this.next = data.next || { scene: 'title', data: {} };
      this.i = 0;
      this.box = 0;       // letterbox ease 0..1
      this._begin();
    },

    _begin() {
      this.beat = this.beats[this.i] || null;
      this.chars = 0;     // typewriter progress
      this.beatT = 0;     // time on this beat (for drift)
      this._full = this.beat ? (this.beat.text || this.beat.subtitle || '') : '';
    },

    _advance() {
      const shown = Math.floor(this.chars);
      if (shown < this._full.length) {
        this.chars = this._full.length; // first press: reveal the whole line
        return;
      }
      this.i++;
      if (this.i >= this.beats.length) { MB.Scenes.go(this.next.scene, this.next.data); return; }
      this._begin();
    },

    update(dt) {
      this.box = Math.min(1, this.box + dt * 2.5);
      this.beatT += dt;
      this.chars += dt * CPS;

      if (MB.Input.pressedOnce('skip')) { MB.Scenes.go(this.next.scene, this.next.data); return; }
      if (MB.Input.pressedOnce('confirm')) this._advance();
    },

    render(ctx) {
      const UI = MB.UI;
      const b = this.beat;
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
      if (!b) return;

      // Backdrop with a slow drift.
      const pan = Math.sin(this.beatT * 0.15) * 0.4;
      UI.drawCover(ctx, MB.Assets.img(b.art), 0, 0, W, H, pan, -0.1, 1.06);
      UI.vignette(ctx, W, H, 0.6);

      if (b.title) { this._renderTitle(ctx, b); }
      else { this._renderText(ctx, b); }

      UI.letterbox(ctx, W, H, this.box);

      // Advance hint once the line is fully shown.
      if (Math.floor(this.chars) >= this._full.length) {
        ctx.globalAlpha = 0.4 + 0.4 * Math.sin(this.beatT * 4);
        ctx.fillStyle = '#f2c14e';
        ctx.textAlign = 'right';
        ctx.font = '15px Georgia';
        ctx.fillText('Enter ▸', W - 26, H - 22);
        ctx.globalAlpha = 1;
      }
      ctx.textAlign = 'left';
      // Persistent skip affordance.
      ctx.fillStyle = 'rgba(231,216,182,0.4)';
      ctx.font = '12px Georgia';
      ctx.fillText('Esc to skip', 26, H - 22);
    },

    _renderTitle(ctx, b) {
      ctx.textAlign = 'center';
      ctx.save();
      ctx.letterSpacing = '8px';
      ctx.fillStyle = '#f2c14e';
      ctx.font = 'bold 40px Georgia';
      ctx.fillText(b.title.toUpperCase(), W / 2, H / 2 - 12);
      ctx.restore();

      const sub = b.subtitle.slice(0, Math.floor(this.chars));
      ctx.fillStyle = '#e7d8b6';
      ctx.font = 'italic 24px Georgia';
      ctx.fillText(sub, W / 2, H / 2 + 28);
      ctx.textAlign = 'left';
    },

    _renderText(ctx, b) {
      const UI = MB.UI;
      const text = this._full.slice(0, Math.floor(this.chars));
      const isDialogue = !!b.speaker;

      // Reading panel across the bottom.
      const panelTop = H - 150;
      const g = ctx.createLinearGradient(0, panelTop - 30, 0, H);
      g.addColorStop(0, 'rgba(8,4,2,0)');
      g.addColorStop(0.4, 'rgba(8,4,2,0.82)');
      g.addColorStop(1, 'rgba(8,4,2,0.92)');
      ctx.fillStyle = g; ctx.fillRect(0, panelTop - 30, W, H - panelTop + 30);

      let y = panelTop + 8;
      if (isDialogue) {
        ctx.fillStyle = '#f2c14e';
        ctx.font = 'bold 20px Georgia';
        ctx.textAlign = 'left';
        ctx.fillText(b.speaker, 70, y);
        y += 30;
      } else { y += 16; }

      ctx.fillStyle = '#f3ead4';
      ctx.font = isDialogue ? '19px Georgia' : 'italic 19px Georgia';
      ctx.textAlign = isDialogue ? 'left' : 'center';
      const maxW = W - 140;
      const lines = UI.wrapLines(ctx, text, maxW);
      const cx = isDialogue ? 70 : W / 2;
      UI.drawLines(ctx, lines, cx, y, 27, isDialogue ? 'left' : 'center');
      ctx.textAlign = 'left';
    },
  };

  MB.SceneCutscene = SceneCutscene;
})(window);
