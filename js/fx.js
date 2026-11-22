// ===== MODULE: FX — hoạt cảnh spritesheet, banner, rung màn, chữ nổi. Phụ thuộc: Assets, I18N =====
// API: FX.play(name,cx,cy,w,h,opts) · FX.sustain(name,on,cx,cy,w,h) · FX.banner(key) · FX.text(str,x,y,color)
//      FX.shake(px,ms) · FX.update(dt) · FX.draw(ctx,layer) · FX.offset() · FX.clear() · FX.reduced
(function (root) {
  // Khớp fx_manifest.json: kích thước frame, thời lượng mỗi frame
  const META = {
    bomb: [384, 384, 85], beam: [192, 768, 60], chrono: [384, 384, 100], wild: [384, 384, 70],
    quad_clear: [768, 288, 60], fever: [384, 384, 100], insurance: [384, 384, 90], garbage_rise: [768, 192, 80],
    hard_drop: [384, 384, 30], line_clear: [768, 96, 45], perk_offer: [576, 288, 325], perk_select: [384, 384, 70],
    magnet_pull: [384, 384, 80], game_over: [384, 384, 130], combo: [384, 384, 70]
  };
  let anims = [], banners = [], texts = [], shakeT = 0, shakeMag = 0, sustained = {};
  const FX = { reduced: false };

  function frameRect(name, f) { const [fw, fh] = META[name]; return [(f % 4) * fw, Math.floor(f / 4) * fh, fw, fh]; }
  function drawFrame(ctx, name, f, cx, cy, w, h, alpha) {
    const im = root.Assets.img('sheet_' + name); if (!im) return;
    const [sx, sy, sw, sh] = frameRect(name, f);
    ctx.globalAlpha = alpha;
    ctx.drawImage(im, sx, sy, sw, sh, cx - w / 2, cy - h / 2, w, h);
    ctx.globalAlpha = 1;
  }

  FX.play = function (name, cx, cy, w, h, opts) {
    if (!META[name]) return;
    opts = opts || {};
    if (FX.reduced && !opts.essential) return;
    anims.push({ name, cx, cy, w, h, t: -(opts.delay || 0), layer: opts.layer || 'over', alpha: opts.alpha || 1 });
  };
  // Chrono/Fever: intro 0–2, loop 3–5 khi còn hiệu lực, outro 6–7
  FX.sustain = function (name, on, cx, cy, w, h) {
    const s = sustained[name];
    if (on && !s) sustained[name] = { name, cx, cy, w, h, t: 0, ending: false, endT: 0 };
    else if (!on && s && !s.ending) { s.ending = true; s.endT = 0; }
  };
  FX.banner = function (key) {
    const im = root.Assets.img('banner_' + root.I18N.lang + '_' + key);
    if (!im) return;
    banners = banners.filter(b => b.key !== key);
    banners.push({ key, im, t: 0, dur: 1300 });
    if (banners.length > 2) banners.shift();
  };
  FX.text = function (str, x, y, color, size) { texts.push({ str, x, y, color: color || '#fff', size: size || 54, t: 0, dur: 900 }); };
  FX.shake = function (px, ms) { if (FX.reduced) return; shakeMag = Math.max(shakeMag, px); shakeT = Math.max(shakeT, ms); };
  FX.offset = function () {
    if (shakeT <= 0) return [0, 0];
    return [(Math.random() * 2 - 1) * shakeMag, (Math.random() * 2 - 1) * shakeMag];
  };
  FX.clear = function () { anims = []; banners = []; texts = []; sustained = {}; shakeT = 0; };

  FX.update = function (dt) {
    anims.forEach(a => a.t += dt);
    anims = anims.filter(a => a.t < META[a.name][2] * 8);
    banners.forEach(b => b.t += dt); banners = banners.filter(b => b.t < b.dur);
    texts.forEach(t => t.t += dt); texts = texts.filter(t => t.t < t.dur);
    if (shakeT > 0) { shakeT -= dt; if (shakeT <= 0) shakeMag = 0; }
    Object.keys(sustained).forEach(k => {
      const s = sustained[k]; s.t += dt;
      if (s.ending) { s.endT += dt; if (s.endT >= META[k][2] * 2) delete sustained[k]; }
    });
  };

  FX.draw = function (ctx, layer) {
    if (layer === 'under') {
      Object.values(sustained).forEach(s => {
        const ms = META[s.name][2];
        let f;
        if (s.ending) f = 6 + Math.min(1, Math.floor(s.endT / ms));
        else if (s.t < ms * 3) f = Math.floor(s.t / ms);
        else f = 3 + Math.floor((s.t - ms * 3) / ms) % 3;
        const scale = (f >= 3 && f <= 5) ? 0.8 : 1;            // loop duy trì nhỏ hơn để nhìn rõ bảng
        drawFrame(ctx, s.name, f, s.cx, s.cy, s.w * scale, s.h * scale, FX.reduced ? 0.25 : 0.55);
      });
    }
    anims.forEach(a => {
      if (a.layer !== layer || a.t < 0) return;
      const f = Math.min(7, Math.floor(a.t / META[a.name][2]));
      drawFrame(ctx, a.name, f, a.cx, a.cy, a.w, a.h, a.alpha);
    });
    if (layer === 'top') {
      banners.forEach((b, i) => {
        const p = b.t / b.dur, s = p < 0.15 ? 0.7 + 2 * p : 1;
        const a = p > 0.75 ? (1 - p) / 0.25 : 1;
        const w = 820 * s, h = w * b.im.height / b.im.width;
        ctx.globalAlpha = a;
        ctx.drawImage(b.im, 540 - w / 2, 640 + i * 170 - h / 2, w, h);
        ctx.globalAlpha = 1;
      });
      texts.forEach(t => {
        const p = t.t / t.dur;
        ctx.globalAlpha = 1 - p * p;
        ctx.font = `800 ${t.size}px "Segoe UI", system-ui, sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(0,0,0,.7)';
        ctx.strokeText(t.str, t.x, t.y - p * 90);
        ctx.fillStyle = t.color; ctx.fillText(t.str, t.x, t.y - p * 90);
        ctx.globalAlpha = 1;
      });
    }
  };
  root.FX = FX;
})(window);
