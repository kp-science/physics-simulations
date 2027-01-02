/* kp-calc.js — ปุ่ม 🧮 วิธีคิด + ช่องช่วยคำนวณ ข้างช่องตรวจคำตอบ (ใช้ใน VPL07 Lab 139 160)
   ผู้เรียนใส่ค่าที่วัดได้ → แสดงสูตร การแทนค่า และผลทีละบรรทัด → กดส่งผลไปช่องคำตอบ แล้วกดตรวจเอง
   ห้ามใช้ค่าจริงของแบบจำลองใน pull/calc (จะเป็นการเฉลย) ใช้เฉพาะค่าในตารางที่ผู้เรียนบันทึกหรือค่าที่ตั้งบนปุ่ม

   ประกาศก่อนโหลดไฟล์นี้:
   window.KP_CALC = { 'id ช่องคำตอบ': {
     why:  'HTML บอกว่าเอาค่าไหนมาจากไหน เพราะอะไร',
     f:    [['รหัส', 'ชื่อค่า', 'หน่วย'], …],
     pull: () => ({ v:{รหัส: ค่า}, from:'มาจากแถวไหน' }) หรือ 'ข้อความบอกว่าต้องวัดอะไรเพิ่ม'   (ไม่มีก็ได้ = ผู้เรียนพิมพ์เอง)
     calc: v => ({ steps:['บรรทัด', …], out: ตัวเลข, dg: ทศนิยม }) หรือ 'ข้อความเตือนเมื่อค่าใช้คำนวณไม่ได้' } } */
(function () {
  var CFG = window.KP_CALC; if (!CFG) return;
  var css = document.createElement('style');
  css.textContent = '.kpc-btn{padding:5px 8px;font-size:.76rem;font-family:inherit;border-radius:6px;border:1px solid var(--accent);background:transparent;color:var(--accent);cursor:pointer;white-space:nowrap}.kpc-btn[aria-expanded=true]{background:var(--accent);color:#06090f}' +
    '.kpc{border:1px solid var(--accent);border-radius:8px;padding:10px;margin:2px 0 10px;font-size:.8rem;line-height:1.7;color:var(--text)}.kpc[hidden]{display:none}' +
    '.kpc-f{display:flex;align-items:center;gap:6px;margin:5px 0}.kpc-f label{flex:1;min-width:0}.kpc-f input{width:76px!important;flex-shrink:0}.kpc-f span{min-width:28px;color:var(--muted)}' +
    '.kpc-src{color:var(--muted);font-size:.76rem}.kpc-src.need{color:var(--warn)}.kpc-out{margin:8px 0;padding:8px 10px;border-radius:6px;background:rgba(56,189,248,.08);overflow-wrap:anywhere}.kpc-out b{color:var(--accent3)}.kpc-act{display:flex;flex-wrap:wrap;gap:6px}';
  document.head.appendChild(css);
  var all = [];
  Object.keys(CFG).forEach(function (id) {
    var inp = document.getElementById(id), row = inp && inp.closest('.sl-row'), c = CFG[id]; if (!row) return;
    var btn = document.createElement('button'), box = document.createElement('div'), res = null;
    btn.type = 'button'; btn.className = 'kpc-btn'; btn.textContent = '🧮 วิธีคิด'; btn.id = id + 'Calc'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', id + 'Box');
    box.className = 'kpc'; box.id = id + 'Box'; box.hidden = true;
    box.innerHTML = '<div>' + c.why + '</div>' + c.f.map(function (f) { return '<div class="kpc-f"><label for="' + id + '_' + f[0] + '">' + f[1] + '</label><input class="val-input" type="number" step="any" id="' + id + '_' + f[0] + '"><span>' + f[2] + '</span></div>'; }).join('') +
      '<div class="kpc-src"></div><div class="kpc-out" aria-live="polite"></div><div class="kpc-act">' + (c.pull ? '<button type="button" class="btn btn-outline btn-sm kpc-pull">📋 ดึงค่าจากตาราง</button>' : '') + '<button type="button" class="btn btn-green btn-sm kpc-use" disabled>⤴ ใส่ในช่องคำตอบ</button></div>';
    row.appendChild(btn); row.after(box);
    var q = function (s) { return box.querySelector(s); }, F = c.f.map(function (f) { return document.getElementById(id + '_' + f[0]); }), src = q('.kpc-src'), out = q('.kpc-out'), use = q('.kpc-use');
    function calc() {
      var v = {}, ok = true, r; c.f.forEach(function (f, i) { v[f[0]] = parseFloat(F[i].value); if (isNaN(v[f[0]])) ok = false; });
      r = ok ? c.calc(v) : 'ใส่ตัวเลขให้ครบ แล้วจะเห็นการแทนค่าตรงนี้';
      if (typeof r !== 'string' && !(isFinite(r.out) && r.out > 0)) r = 'ค่าที่ใส่ใช้คำนวณไม่ได้ ตรวจตัวเลขอีกครั้ง';
      res = typeof r === 'string' ? null : r; use.disabled = !res;
      out.innerHTML = res ? r.steps.join('<br>') : r;
    }
    function pull() {
      var r = c.pull(), bad = typeof r === 'string';
      src.className = 'kpc-src' + (bad ? ' need' : ''); src.textContent = r.from || r;
      c.f.forEach(function (f, i) { if (bad) F[i].value = ''; else if (r.v[f[0]] !== undefined) F[i].value = r.v[f[0]]; }); calc();
    }
    F.forEach(function (e) { e.addEventListener('input', function () { if (c.pull) { src.className = 'kpc-src'; src.textContent = 'ใช้ค่าที่พิมพ์เอง'; } calc(); }); });
    if (c.pull) q('.kpc-pull').onclick = pull;
    use.onclick = function () { inp.value = res.out.toFixed(res.dg); inp.dispatchEvent(new Event('input', { bubbles: true })); inp.focus(); };
    var me = { open: function (o) { box.hidden = !o; btn.setAttribute('aria-expanded', o); if (o) { if (c.pull && F.every(function (e) { return e.value === ''; })) pull(); else calc(); } } };
    all.push(me);
    btn.onclick = function () { var o = box.hidden; all.forEach(function (x) { x.open(x === me && o); }); };
  });
})();
