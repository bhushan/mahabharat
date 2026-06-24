// scene-play.js — the playable chapter. Pure Physics + Mechanics drive feel;
// hero stats come from Characters, the layout from Level. Victory rolls the
// chapter outro; death offers a retry.
(function (root) {
  'use strict';
  const MB = root.MB;
  const W = 960, H = 540;
  const GRAVITY = 0.7, MAX_FALL = 14, FRICTION = 0.8;
  const COYOTE = 0.10, BUFFER = 0.12, JUMP_CUT = 0.45;
  const Mx = () => MB.Mechanics;

  // Cached scaled ground tile pattern (built once the texture is decoded).
  let groundPattern = null;
  function getGroundPattern(ctx) {
    if (groundPattern || !MB.Assets.ready('ground')) return groundPattern;
    const tile = document.createElement('canvas');
    tile.width = tile.height = 110;
    tile.getContext('2d').drawImage(MB.Assets.img('ground'), 0, 0, 110, 110);
    groundPattern = ctx.createPattern(tile, 'repeat');
    return groundPattern;
  }

  const rand = Math.random;

  const ScenePlay = {
    enter(data) {
      this.chapter = MB.Story.find(data.chapterId);
      this.hero = Characters.get(this.chapter.pov);
      this.level = Level[this.chapter.level];
      this.phase = 'intro';
      this.phaseT = 0;
      this._reset();
    },

    _reset() {
      const L = this.level, h = this.hero;
      this.player = {
        x: L.spawn.x, y: L.spawn.y, w: 28, h: 44,
        vx: 0, vy: 0, onGround: false, facing: 1,
        hp: h.maxHp, cooldown: 0, invuln: 0, walkPhase: 0,
        coyote: 0, buffer: 0, prevJump: false,
      };
      this.enemies = L.enemies.map((e) => {
        const type = e.type || 'melee';
        const big = type === 'brute';
        return {
          type, x: e.x, y: e.groundY - (big ? 52 : 40),
          w: big ? 40 : 30, h: big ? 52 : 40,
          vx: big ? 0.7 : 1.1, dir: 1, kx: 0,
          patrolMin: e.patrolMin, patrolMax: e.patrolMax,
          hp: big ? 2 : 1, alive: true, walkPhase: (e.x % 7),
          flash: 0, cd: 1.4 + (e.x % 10) / 8,
        };
      });
      this.arrows = [];
      this.foeShots = [];
      this.coins = L.coins.map((c) => ({ x: c.x, y: c.y, r: 9, taken: false, bob: (c.x % 6) }));
      this.particles = [];
      this.embers = Array.from({ length: 46 }, () => this._newEmber(true));
      this.camX = 0; this.shake = 0; this.freeze = 0; this.hurt = 0;
      this.score = 0; this.time = 0;
    },

    _newEmber(anywhere) {
      return {
        x: anywhere ? rand() * W : W + 10,
        y: anywhere ? rand() * H : rand() * H,
        vx: -0.25 - rand() * 0.4, vy: -0.1 - rand() * 0.25,
        r: 0.6 + rand() * 1.9, a: 0.12 + rand() * 0.5,
      };
    },

    // ---------- update ----------
    update(dt) {
      this.phaseT += dt;
      this._embers(dt); // ambience runs in every phase
      if (this.phase === 'intro') {
        if (this.phaseT > 2.4 || MB.Input.pressedOnce('confirm')) { this.phase = 'play'; this.phaseT = 0; }
        return;
      }
      if (this.phase === 'dead') {
        if (MB.Input.pressedOnce('restart')) this.enter({ chapterId: this.chapter.id });
        if (MB.Input.pressedOnce('skip')) MB.Scenes.go('title');
        return;
      }

      this.shake = Mx().decay(this.shake, 0.18);
      this.hurt = Mx().tickTimer(this.hurt, dt);
      if (this.freeze > 0) { this.freeze = Mx().tickTimer(this.freeze, dt); return; } // hit-stop

      this.time += dt;
      this._player(dt);
      this._arrows();
      this._enemies(dt);
      this._foeShots();
      this._coins();
      this._particles();
      this._camera();
      this._winLose();
    },

    _player(dt) {
      const p = this.player, h = this.hero, In = MB.Input;
      if (In.isHeld('left')) { p.vx = -h.moveSpeed; p.facing = -1; }
      else if (In.isHeld('right')) { p.vx = h.moveSpeed; p.facing = 1; }
      else { p.vx *= FRICTION; if (Math.abs(p.vx) < 0.1) p.vx = 0; }

      // Jump with coyote time + input buffering + variable height.
      p.coyote = p.onGround ? COYOTE : Mx().tickTimer(p.coyote, dt);
      p.buffer = In.pressedOnce('jump') ? BUFFER : Mx().tickTimer(p.buffer, dt);
      if (Mx().canJump(p.coyote, p.buffer)) {
        p.vy = -h.jumpForce; p.coyote = 0; p.buffer = 0;
        this._dust(p.x + p.w / 2, p.y + p.h);
      }
      const jumpHeld = In.isHeld('jump');
      p.vy = Mx().jumpCut(p.vy, !jumpHeld && p.prevJump, JUMP_CUT);
      p.prevJump = jumpHeld;

      Physics.applyGravity(p, GRAVITY, MAX_FALL);
      const wasAir = !p.onGround;
      Physics.moveAndCollide(p, this.level.platforms);
      p.x = Physics.clamp(p.x, 0, this.level.width - p.w);
      if (wasAir && p.onGround) this._dust(p.x + p.w / 2, p.y + p.h); // landing puff
      if (Math.abs(p.vx) > 0.2 && p.onGround) p.walkPhase += 0.25;
      if (p.cooldown > 0) p.cooldown--;
      if (p.invuln > 0) p.invuln--;

      if (In.pressedOnce('shoot') && p.cooldown === 0) {
        this.arrows.push({
          x: p.x + (p.facing === 1 ? p.w : -16), y: p.y + 16,
          px: p.x, w: 18, h: 5, vx: h.arrowSpeed * p.facing, life: 90,
        });
        p.cooldown = h.arrowCooldown;
      }
      if (p.y > H + 80) this._hurt(true);
    },

    _arrows() {
      for (const a of this.arrows) {
        a.px = a.x; a.x += a.vx; a.life--;
        for (const en of this.enemies) {
          if (en.alive && Physics.arrowHits(a, en)) {
            this._damage(en, 1, a.vx > 0 ? 3 : -3); a.life = 0;
          }
        }
        for (const s of this.foeShots) {
          if (s.life > 0 && Physics.rectsOverlap(a, s)) { s.life = 0; a.life = 0; this._spark(s.x, s.y, '#caa24a'); }
        }
      }
      this.arrows = this.arrows.filter((a) => a.life > 0);
    },

    _enemies(dt) {
      const p = this.player;
      for (const en of this.enemies) {
        if (!en.alive) continue;
        en.flash = Mx().tickTimer(en.flash, dt);
        en.x += en.kx; en.kx = Mx().decay(en.kx, 0.2);

        if (en.type === 'thrower') {
          en.dir = p.x < en.x ? -1 : 1;
          en.cd -= dt;
          const inRange = Math.abs((p.x + p.w / 2) - (en.x + en.w / 2)) < 540;
          if (en.cd <= 0 && inRange) { this._throwSpear(en); en.cd = 2.0; en.flash = 0.18; }
        } else {
          en.x += en.vx * en.dir;
          if (en.x < en.patrolMin) { en.x = en.patrolMin; en.dir = 1; }
          if (en.x + en.w > en.patrolMax) { en.x = en.patrolMax - en.w; en.dir = -1; }
          en.walkPhase += 0.2;
        }

        if (p.invuln === 0 && Physics.rectsOverlap(p, en)) {
          if (Physics.isStomp(p, en)) {
            this._damage(en, 1, 0);
            p.vy = -this.hero.jumpForce * 0.6;
            this.shake = Math.max(this.shake, 4);
          } else this._hurt(false);
        }
      }
    },

    _throwSpear(en) {
      const sx = en.x + en.w / 2, sy = en.y + 8;
      const p = this.player;
      const dx = (p.x + p.w / 2) - sx, dy = (p.y + p.h / 2) - sy;
      const d = Math.hypot(dx, dy) || 1, sp = 4.6;
      this.foeShots.push({ x: sx, y: sy, w: 16, h: 4, vx: dx / d * sp, vy: dy / d * sp, life: 220 });
    },

    _foeShots() {
      const p = this.player;
      for (const s of this.foeShots) {
        s.x += s.vx; s.y += s.vy; s.vy += 0.05; s.life--;
        if (p.invuln === 0 && Physics.rectsOverlap(p, s)) { s.life = 0; this._hurt(false); }
        if (s.y > H + 60) s.life = 0;
      }
      this.foeShots = this.foeShots.filter((s) => s.life > 0);
    },

    _coins() {
      const p = this.player;
      for (const c of this.coins) {
        if (c.taken) continue;
        c.bob += 0.08;
        const box = { x: c.x - c.r, y: c.y - c.r, w: c.r * 2, h: c.r * 2 };
        if (Physics.rectsOverlap(p, box)) { c.taken = true; this.score += 50; this._spark(c.x, c.y, '#f2c14e'); }
      }
    },

    _particles() {
      for (const pt of this.particles) { pt.x += pt.vx; pt.y += pt.vy; pt.vy += 0.2; pt.life--; }
      this.particles = this.particles.filter((pt) => pt.life > 0);
    },

    _embers(dt) {
      for (const e of this.embers) {
        e.x += e.vx; e.y += e.vy;
        if (e.x < -10 || e.y < -10) Object.assign(e, this._newEmber(false));
      }
    },

    _camera() {
      const p = this.player;
      const target = Physics.clamp(
        p.x + p.w / 2 - W / 2 + Mx().lookAhead(p.facing, 80),
        0, this.level.width - W);
      this.camX += (target - this.camX) * 0.08;
    },

    _winLose() {
      if (Physics.rectsOverlap(this.player, this.level.goal)) {
        MB.Scenes.go('cutscene', { beats: this.chapter.outro, next: { scene: 'title' } });
      }
    },

    _damage(en, amt, kx) {
      en.hp -= amt; en.flash = 0.16; en.kx = kx;
      if (en.hp <= 0) {
        en.alive = false;
        this.score += en.type === 'brute' ? 300 : 150;
        this.freeze = 0.05; this.shake = Math.max(this.shake, 6);
        for (let i = 0; i < 10; i++) this._spark(en.x + en.w / 2, en.y + en.h / 2, '#7a2f2f');
      }
    },

    _hurt(fatal) {
      const p = this.player;
      if (p.invuln > 0 && !fatal) return;
      p.hp -= 1; p.invuln = 90; this.hurt = 0.5; this.shake = Math.max(this.shake, 9);
      if (fatal && p.hp > 0) { p.x = this.level.spawn.x; p.y = this.level.spawn.y; p.vx = 0; p.vy = 0; }
      if (p.hp <= 0) { this.phase = 'dead'; this.phaseT = 0; }
    },
    _dust(x, y) { for (let i = 0; i < 6; i++) this.particles.push({ x, y, vx: (i - 2.5) * 0.7, vy: -rand() * 1.6, life: 22, color: '#d8c7a0', r: 2 + rand() * 2 }); },
    _spark(x, y, color) { for (let i = 0; i < 6; i++) this.particles.push({ x, y, vx: (rand() - 0.5) * 4, vy: (rand() - 0.5) * 4 - 1, life: 24, color, r: 2 + rand() * 2 }); },

    // ---------- render ----------
    render(ctx) {
      this._bg(ctx);
      const sx = (rand() - 0.5) * this.shake, sy = (rand() - 0.5) * this.shake;
      ctx.save();
      ctx.translate(-this.camX + sx, sy);
      this._platforms(ctx);
      this._coinsDraw(ctx);
      this._goal(ctx);
      this._enemiesDraw(ctx);
      this._foeShotsDraw(ctx);
      this._arrowsDraw(ctx);
      this._playerDraw(ctx);
      this._particlesDraw(ctx);
      ctx.restore();

      this._embersDraw(ctx);
      this._grade(ctx);
      this._hud(ctx);
      if (this.phase === 'intro') this._bannerOverlay(ctx);
      if (this.phase === 'dead') this._deadOverlay(ctx);
    },

    _bg(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#f4d9a6'); g.addColorStop(1, '#cf8f5e');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const bg = MB.Assets.img('background');
      if (MB.Assets.ready('background')) {
        const dw = bg.naturalWidth * (H / bg.naturalHeight);
        const x = -this.camX * 0.14;
        ctx.drawImage(bg, x, 0, dw, H);
        if (x + dw < W) ctx.drawImage(bg, x + dw - 1, 0, dw, H);
      }
      this._godRays(ctx);
      const haze = ctx.createLinearGradient(0, H * 0.55, 0, H);
      haze.addColorStop(0, 'rgba(207,143,94,0)');
      haze.addColorStop(1, 'rgba(176,104,54,0.4)');
      ctx.fillStyle = haze; ctx.fillRect(0, H * 0.55, W, H * 0.45);
    },

    _godRays(ctx) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const ox = 720 - this.camX * 0.14; // roughly where the painted sun sits
      for (let i = 0; i < 5; i++) {
        const sweep = Math.sin(this.phaseT * 0.2 + i) * 40;
        const grd = ctx.createLinearGradient(ox, 60, ox - 200 + i * 90 + sweep, H);
        grd.addColorStop(0, 'rgba(255,226,160,0.045)');
        grd.addColorStop(1, 'rgba(255,226,160,0)');
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.moveTo(ox - 12, 60); ctx.lineTo(ox + 12, 60);
        ctx.lineTo(ox - 120 + i * 90 + sweep, H); ctx.lineTo(ox - 200 + i * 90 + sweep, H);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    },

    _platforms(ctx) {
      const pat = getGroundPattern(ctx);
      for (const p of this.level.platforms) {
        const floating = p.h < 60;
        if (floating) { // soft drop shadow
          ctx.fillStyle = 'rgba(0,0,0,0.18)';
          ctx.fillRect(p.x + 4, p.y + p.h, p.w - 8, 8);
        }
        ctx.fillStyle = pat || '#8a5a32';
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.fillStyle = 'rgba(255,226,160,0.4)'; ctx.fillRect(p.x, p.y, p.w, 4);
        ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(p.x, p.y + p.h - 6, p.w, 6);
        ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 1;
        ctx.strokeRect(p.x + 0.5, p.y + 0.5, p.w - 1, p.h - 1);
        // dry scrub tufts along the lit edge
        ctx.strokeStyle = 'rgba(90,70,30,0.5)'; ctx.lineWidth = 1.4;
        for (let x = p.x + 14; x < p.x + p.w - 6; x += 46) {
          ctx.beginPath();
          ctx.moveTo(x, p.y); ctx.lineTo(x - 3, p.y - 6);
          ctx.moveTo(x, p.y); ctx.lineTo(x + 1, p.y - 8);
          ctx.moveTo(x, p.y); ctx.lineTo(x + 4, p.y - 5);
          ctx.stroke();
        }
      }
    },

    _coinsDraw(ctx) {
      for (const c of this.coins) {
        if (c.taken) continue;
        const y = c.y + Math.sin(c.bob) * 3;
        const sx = Math.abs(Math.cos(c.bob)); // fake spin
        ctx.save(); ctx.translate(c.x, y); ctx.scale(0.4 + sx * 0.6, 1);
        ctx.fillStyle = '#f2c14e';
        ctx.beginPath(); ctx.arc(0, 0, c.r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#a8821f'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#fff3c4';
        ctx.beginPath(); ctx.arc(-2, -2, c.r * 0.35, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    },

    _goal(ctx) {
      const g = this.level.goal;
      const wave = Math.sin(this.time * 3) * 4;
      ctx.fillStyle = '#5a3d22'; ctx.fillRect(g.x, g.y, 8, g.h);
      ctx.fillStyle = '#e8821e';
      ctx.beginPath(); ctx.moveTo(g.x + 8, g.y + 8);
      ctx.quadraticCurveTo(g.x + 40, g.y + 14 + wave, g.x + 62, g.y + 22);
      ctx.quadraticCurveTo(g.x + 40, g.y + 30 + wave, g.x + 8, g.y + 38);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(g.x + 30, g.y + g.h - 28, 22, 0, Math.PI * 2); ctx.stroke();
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
        ctx.beginPath(); ctx.moveTo(g.x + 30, g.y + g.h - 28);
        ctx.lineTo(g.x + 30 + Math.cos(a) * 22, g.y + g.h - 28 + Math.sin(a) * 22); ctx.stroke();
      }
    },

    _enemiesDraw(ctx) {
      const img = MB.Assets.img('soldier');
      for (const en of this.enemies) {
        if (!en.alive) continue;
        const cx = en.x + en.w / 2, footY = en.y + en.h;
        MB.UI.shadow(ctx, cx, footY, en.type === 'brute' ? 26 : 22);
        const drawH = en.type === 'brute' ? 78 : 60;
        const bob = en.type === 'thrower' ? 0 : Math.abs(Math.sin(en.walkPhase)) * 1.5;
        MB.UI.drawSprite(ctx, img, cx, footY - bob, drawH, en.dir === 1);
        if (en.flash > 0) { // hit flash
          ctx.save(); ctx.globalAlpha = en.flash * 4; ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = '#fff'; ctx.fillRect(en.x - 4, en.y - 6, en.w + 8, en.h + 8);
          ctx.restore();
        }
      }
    },

    _foeShotsDraw(ctx) {
      for (const s of this.foeShots) {
        const ang = Math.atan2(s.vy, s.vx);
        ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(ang);
        ctx.strokeStyle = '#caa24a'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(8, 0); ctx.stroke();
        ctx.fillStyle = '#d8d8d8';
        ctx.beginPath(); ctx.moveTo(8, -3); ctx.lineTo(14, 0); ctx.lineTo(8, 3); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    },

    _arrowsDraw(ctx) {
      for (const a of this.arrows) {
        ctx.strokeStyle = 'rgba(242,193,78,0.35)'; ctx.lineWidth = 2; // trail
        ctx.beginPath(); ctx.moveTo(a.px, a.y + 1.5); ctx.lineTo(a.x, a.y + 1.5); ctx.stroke();
        ctx.fillStyle = '#6e4a2c'; ctx.fillRect(a.x, a.y, a.w, 3);
        ctx.fillStyle = '#d0d0d0';
        const hx = a.vx > 0 ? a.x + a.w : a.x - 6;
        ctx.beginPath(); ctx.moveTo(hx, a.y - 2); ctx.lineTo(hx + (a.vx > 0 ? 6 : -6), a.y + 1.5); ctx.lineTo(hx, a.y + 5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#f2c14e';
        ctx.fillRect(a.vx > 0 ? a.x : a.x + a.w - 4, a.y - 2, 4, 7);
      }
    },

    _playerDraw(ctx) {
      const p = this.player;
      if (p.invuln > 0 && Math.floor(p.invuln / 5) % 2 === 0) return;
      const cx = p.x + p.w / 2, footY = p.y + p.h;
      const moving = Math.abs(p.vx) > 0.3 && p.onGround;
      const bob = moving ? Math.abs(Math.sin(p.walkPhase)) * 2 : 0;
      if (p.onGround) MB.UI.shadow(ctx, cx, footY, 20);
      MB.UI.drawSprite(ctx, MB.Assets.img('arjuna'), cx, footY - bob, 66, p.facing === 1);
    },

    _particlesDraw(ctx) {
      for (const pt of this.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / 24);
        ctx.fillStyle = pt.color;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    },

    _embersDraw(ctx) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const e of this.embers) {
        ctx.globalAlpha = e.a;
        ctx.fillStyle = '#ffcf7a';
        ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore(); ctx.globalAlpha = 1;
    },

    _grade(ctx) {
      ctx.fillStyle = 'rgba(120,60,10,0.08)'; ctx.fillRect(0, 0, W, H); // warm wash
      MB.UI.vignette(ctx, W, H, 0.42);
      if (this.hurt > 0) { ctx.fillStyle = `rgba(150,10,10,${this.hurt * 0.5})`; ctx.fillRect(0, 0, W, H); }
    },

    _hud(ctx) {
      for (let i = 0; i < this.hero.maxHp; i++) MB.UI.heart(ctx, 24 + i * 26, 26, 9, i < this.player.hp);
      ctx.fillStyle = '#f3ead4'; ctx.font = 'bold 20px Georgia'; ctx.textAlign = 'right';
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 4;
      ctx.fillText('Score ' + this.score, W - 20, 32);
      ctx.restore(); ctx.textAlign = 'left';
    },

    _bannerOverlay(ctx) {
      const t = this.phaseT;
      const a = Math.min(1, t * 2) * (t > 1.9 ? Math.max(0, (2.4 - t) * 2) : 1);
      ctx.save(); ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(8,4,2,0.7)'; ctx.fillRect(0, H / 2 - 70, W, 140);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f2c14e'; ctx.font = 'bold 22px Georgia';
      ctx.fillText(this.chapter.numeral, W / 2, H / 2 - 24);
      ctx.fillStyle = '#f3ead4'; ctx.font = 'italic 32px Georgia';
      ctx.fillText(this.chapter.title, W / 2, H / 2 + 14);
      ctx.fillStyle = 'rgba(243,234,212,0.85)'; ctx.font = '15px Georgia';
      ctx.fillText('Reach Krishna’s chariot at the far end of the field', W / 2, H / 2 + 46);
      ctx.textAlign = 'left'; ctx.restore();
    },

    _deadOverlay(ctx) {
      ctx.fillStyle = 'rgba(12,4,2,0.78)'; ctx.fillRect(0, 0, W, H);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#c0392b'; ctx.font = 'bold 46px Georgia';
      ctx.fillText('Arjuna has fallen', W / 2, H / 2 - 20);
      ctx.fillStyle = '#e6d8bf'; ctx.font = '18px Georgia';
      ctx.fillText('Score ' + this.score, W / 2, H / 2 + 16);
      ctx.fillStyle = '#fff'; ctx.font = '18px Georgia';
      ctx.fillText('Press  R  to take the field again   ·   Esc to the title', W / 2, H / 2 + 54);
      ctx.textAlign = 'left';
    },
  };

  MB.ScenePlay = ScenePlay;
})(window);
