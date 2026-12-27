/* ═══ KP Adjbar — แถบปรับค่าใต้ภาพ 3D · ป้าย ⇔ จับลากในภาพ · กล่องภาพขยายมีสเกล cm (ใช้ใน Lab 35 36 47 172 · ต้นแบบ Lab 46) ═══
   โหลดใน <head> (ใส่ CSS ให้ก่อนหน้าแสดง) · ไม่แตะฟิสิกส์
   KPAdj.grips({ box, cv, camera, cam, snap, items:{ key:{ n, y(), z?, get(), set(cm), on() } }, move(), end() })
   KPAdj.scale(ctx, { W, H, h, max, mark, dir, sharp, label, col, shape(c,x,y0,yTip,alpha), title })   → วาดภาพขยาย + สเกล + ขีดเหลือง
   KPAdj.frame(cam, camera, left, right, y) · KPAdj.lost(camera, [cm…])   จัดกล้องให้เห็นอุปกรณ์ครบ
   KPAdj.note(el) → { set(html,cls,key), clear(key) }   ข้อความใต้ปุ่ม 📝 ที่ล้างเองเมื่อผู้เรียนเลื่อนอุปกรณ์ */
(function(){
  if (window.KPAdj) return;
  var st = document.createElement('style'); st.id = 'kp-adj-css';
  st.textContent =
    '.adjbar{display:grid;grid-template-columns:1fr 1fr;gap:4px 18px;padding:8px 12px}' +
    '.adjbar .panel-title{grid-column:1/-1;margin:0}.adjbar .panel-title small{font-weight:400;color:var(--muted);margin-left:6px}' +
    '.adjbar .sl-row{margin:0;min-width:0}.adjbar .sl-label{font-size:.92rem;font-weight:700}.adjbar .sl-label[style*=min-width]{min-width:54px!important}' +
    '.adjbar .sl-range{height:36px;touch-action:pan-y}.adjbar .val-input{width:66px;height:34px;font-size:1.05rem}' +
    '.adjbar .kpe-st{width:40px;height:36px;font-size:1.25rem;border-color:var(--accent)}' +
    '.notebar{grid-column:1/-1;display:flex;align-items:center;gap:8px 14px;flex-wrap:wrap;margin-top:4px;padding-top:8px;border-top:1px solid var(--border);font-size:.95rem}' +
    '.adjbar.one .notebar{grid-column:auto;margin:0;padding:0;border:0}' +
    '.notebar .m{white-space:nowrap;display:inline-block;margin-right:12px}.notebar .m b{font:700 1.15rem "Share Tech Mono",monospace;color:var(--accent3)}' +
    '.notebar button{padding:10px 18px;border:0;border-radius:9px;background:#15803d;color:#fff;font:700 1rem/1.2 "IBM Plex Sans Thai",sans-serif;cursor:pointer}' +
    '.notebar button.alt{background:#1d4ed8}.notebar button.first{margin-left:auto}' +
    '.notebar .msg{flex-basis:100%;font-size:.86rem;line-height:1.5;color:var(--muted)}.notebar .msg:empty{display:none}' +
    '.notebar .msg.warn{color:#fbbf24}.notebar .msg.ok{color:#4ade80}' +
    '.objgrip{position:absolute;left:0;top:0;z-index:3;padding:7px 12px;border-radius:18px;border:2px solid #facc15;background:rgba(10,14,26,.88);color:#fde68a;font:700 .86rem/1.1 "IBM Plex Sans Thai",sans-serif;white-space:nowrap;cursor:ew-resize;touch-action:none;user-select:none;-webkit-user-select:none}' +
    '.objgrip:hover,.objgrip.on{background:#facc15;color:#1c1917}' +
    '@media(max-width:700px){.view3d .viewbtns{right:10px;max-width:none;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}.view3d .viewbtns button{flex:none;white-space:nowrap}.adjbar{grid-template-columns:1fr}.adjbar .panel-title small{display:block;margin:2px 0 0}.adjbar .kpe-st{width:44px;height:42px}.notebar button,.notebar button.first{margin-left:0;flex:1 1 40%}}';
  document.head.appendChild(st);

  function grips(o){
    var box = o.box, cv = o.cv, T = THREE, v = new T.Vector3(), ray = new T.Raycaster(), ndc = new T.Vector2(),
        plane = new T.Plane(new T.Vector3(0, 0, 1), 0), snap = o.snap || 0.5, L = Object.keys(o.items).map(function(k){ return o.items[k]; });
    var xAt = function(e){ var r = cv.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
      ray.setFromCamera(ndc, o.camera); return ray.ray.intersectPlane(plane, v) ? v.x : null; };
    L.forEach(function(it){ var el = it.el = document.createElement('div'), x0 = null, c0 = 0; el.className = 'objgrip'; box.appendChild(el);
      el.addEventListener('pointerdown', function(e){ if (e.button) return; e.preventDefault(); x0 = xAt(e); if (x0 === null) return; c0 = it.get(); el.setPointerCapture(e.pointerId); el.classList.add('on'); });
      el.addEventListener('pointermove', function(e){ if (x0 === null) return; var x = xAt(e); if (x === null) return; it.set(+(Math.round((c0 + x - x0) / snap) * snap).toFixed(3)); o.move(); });
      var end = function(){ if (x0 === null) return; x0 = null; el.classList.remove('on'); o.end(); };
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function(k){ el.addEventListener(k, end); }); });
    (function place(){ requestAnimationFrame(place); if (!box.offsetWidth) return;   /* ไม่ใช้ offsetParent: ในหน้าเต็มจอภาพเป็น position:fixed ค่านี้เป็น null เสมอ */
      var W = box.clientWidth, H = box.clientHeight, endOn = Math.abs(Math.cos(o.cam.az)) < 0.25, put = [];   /* มองตามแนวราง → ลากซ้าย-ขวาไม่ได้ ซ่อนป้าย */
      L.forEach(function(it){ var el = it.el, held = el.classList.contains('on'), show = it.on() && (held || !endOn);
        if (show) { v.set(it.get(), it.y(), 0).project(o.camera); show = v.z < 1 && Math.abs(v.x) < 1.05; }
        el.style.display = show ? '' : 'none'; if (!show) return;
        var s = '⇔ ' + it.n + (held ? ' ' + it.get().toFixed(1) + ' cm' : ''); if (el.textContent !== s) el.textContent = s;
        it.w = el.offsetWidth; it.h = el.offsetHeight; it.x = Math.max(4, Math.min(W - it.w - 4, (v.x + 1) / 2 * W - it.w / 2)); it.yy = Math.max(4, Math.min(H - it.h - 44, (1 - v.y) / 2 * H - it.h - 4)); put.push(it); });
      /* ป้ายชนกัน → ยกอันบนขึ้นเหนืออันล่าง */
      put.sort(function(a, b){ return b.yy - a.yy; }).forEach(function(a, i){ for (var k = 0; k < i; k++) { var q = put[k];
          if (a.x < q.x + q.w + 3 && q.x < a.x + a.w + 3 && a.yy + a.h + 3 > q.yy && a.yy < q.yy + q.h + 3) a.yy = Math.max(4, q.yy - a.h - 4); }
        a.el.style.transform = 'translate(' + a.x + 'px,' + a.yy + 'px)'; }); })();
  }

  function arrow(c, x, y0, tip, a, col){ var d = tip > y0 ? 1 : -1, hd = Math.min(12, Math.abs(tip - y0) * 0.4); c.globalAlpha = a; c.strokeStyle = c.fillStyle = col; c.lineWidth = 5;
    c.beginPath(); c.moveTo(x, y0); c.lineTo(x, tip - d * hd); c.stroke(); c.beginPath(); c.moveTo(x, tip); c.lineTo(x - 8, tip - d * hd); c.lineTo(x + 8, tip - d * hd); c.closePath(); c.fill(); }
  /* h = ความสูงภาพ (cm, บวก) · dir = 1 ภาพกลับหัว (วัดลง) / −1 หัวตั้ง (วัดขึ้น) · ไม่แสดงค่าความสูงให้ ผู้เรียนอ่านจากขีดเหลืองเอง */
  function scale(c, o){ var W = o.W, top = 44, bot = o.H - 24, len = bot - top, dir = o.dir, base = dir < 0 ? bot : top, x0 = 46,
      full = [3, 5, 8, 12, 20, 40, 60].filter(function(v){ return v >= Math.max(o.mark, Math.min(o.h, o.max || 40)) * 1.12; })[0] || 60, k = len / full, y = function(v){ return base + dir * v * k; };
    c.strokeStyle = 'rgba(226,232,240,.75)'; c.fillStyle = '#e2e8f0'; c.lineWidth = 1; c.font = '11px "Share Tech Mono"'; c.textAlign = 'right';
    var minor = full <= 5 ? 0.1 : full <= 20 ? 0.5 : 1, per = full <= 5 ? 10 : full <= 12 ? 2 : full <= 20 ? 10 : 5;
    for (var i = 0; i <= Math.round(full / minor); i++) { var v = i * minor, big = i % per === 0, half = i % (per / 2) === 0; c.beginPath(); c.moveTo(x0, y(v)); c.lineTo(x0 + (big ? 14 : half ? 9 : 5), y(v)); c.stroke(); if (big) c.fillText(v.toFixed(0), x0 - 5, y(v) + 4); }
    c.beginPath(); c.moveTo(x0, y(0)); c.lineTo(x0, y(full)); c.stroke();
    c.setLineDash([4, 3]); c.strokeStyle = 'rgba(148,163,184,.7)'; c.beginPath(); c.moveTo(x0, y(0)); c.lineTo(W - 6, y(0)); c.stroke(); c.setLineDash([]);
    c.textAlign = 'center'; c.fillStyle = o.sharp > .85 ? '#34d399' : o.sharp > .5 ? '#facc15' : '#f87171'; c.font = 'bold 12px IBM Plex Sans Thai'; c.fillText(o.label, W / 2, 31);
    var s = o.sharp, cx = (x0 + W) / 2, tip = y(o.h), sp = (1 - s) * 10, f = o.shape || arrow;
    c.save(); c.beginPath(); c.rect(x0, top - 6, W - x0, len + 12); c.clip();
    if (s > 0) { if (sp > .6) [[-sp, 0], [sp, 0], [0, -sp * .6], [0, sp * .6]].forEach(function(p){ f(c, cx + p[0], y(0) + p[1], tip + p[1], .05 + s * .15, o.col); }); f(c, cx, y(0), tip, .12 + .88 * s * s, o.col); }
    c.restore(); c.globalAlpha = 1;
    var m = y(o.mark); c.strokeStyle = c.fillStyle = '#facc15'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0 - 2, m); c.lineTo(W - 8, m); c.stroke(); c.beginPath(); c.moveTo(W - 8, m); c.lineTo(W, m - 6); c.lineTo(W, m + 6); c.closePath(); c.fill();
    c.fillStyle = '#94a3b8'; c.font = '10px IBM Plex Sans Thai'; c.fillText(o.title || 'ความสูงจากแกน (cm)', W / 2, o.H - 7); }

  function note(el){ var key = ''; return { set: function(t, cls, k){ key = t ? k : ''; el.className = 'msg ' + (cls || ''); el.innerHTML = t || ''; }, clear: function(k){ if (key && key !== k) this.set(''); } }; }
  /* วางกล้องให้เห็นอุปกรณ์ครบ · จอแคบถอยกล้องและเลื่อนอุปกรณ์ลงซ้าย หลบกล่องภาพขยายมุมขวาบน */
  function frame(cam, camera, left, right, ty, k){ var a = (camera && camera.aspect) || 1.5, n = Math.max(0, 1.35 - a), span = Math.max(30, right - left + 12);
    cam.target.set((left + right) / 2 + span * n * .45, ty + span * n, 0); cam.dist = span * (k || 1.25) * Math.max(1, 1.5 / a); }
  /* อุปกรณ์ที่ตำแหน่ง xs (cm) หลุดกรอบหรือไปอยู่ใต้กล่องภาพขยายหรือไม่ */
  function lost(camera, xs){ var v = new THREE.Vector3(); return xs.some(function(x){ v.set(x, 0, 0).project(camera); return v.x > .66 || v.x < -.94; }); }
  window.KPAdj = { grips: grips, scale: scale, note: note, frame: frame, lost: lost };
})();
