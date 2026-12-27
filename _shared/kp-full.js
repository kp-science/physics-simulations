/* ═══ KP Science — โหมดเต็มจอ (ต้นแบบ: Lab 60) ═══
   ภาพ 3D เต็มจอ · คำแนะนำบรรทัดเดียวด้านบน · ปุ่มเฉพาะขั้นที่กำลังทำที่ขอบล่าง · ภาพที่สอง (inset) วางข้างกัน ไม่ทับอุปกรณ์
   · ใช้ element เดิมของแลปทั้งหมด (จัดด้วย CSS) → id/event/ฟิสิกส์ไม่เปลี่ยน · ออกแล้วกลับเป็นหน้าเดิม
   · กล้อง 3D เลื่อนศูนย์กลางมาอยู่ในพื้นที่ว่าง (camera.setViewOffset) อุปกรณ์จึงไม่อยู่ใต้แถบปุ่ม
   · ลิ้นชัก ⚙️/📊 = แผงเดิมของแลป (.sim-panel หรือ #kpSheet บนจอแคบ)
   ใช้: ตั้ง window.KP_FULL ก่อนโหลดสคริปต์
     { view:'#view3d', inset:'.diag-wrap', insetName:'🔬 …', hint:'#hint', table:'#tableA', aspect:1.9,
       pins:[{ id:'ปุ่มในแถบล่างที่ให้ไปอยู่ที่อุปกรณ์จริง', at:function(){ return THREE.Vector3 จุดที่ชี้; }, side:'up'|'down', show:fn, label:function(){ return sprite ป้ายที่ปุ่มแทน; } }],
         (ปุ่มตามอุปกรณ์เมื่อหมุนภาพ · แตะที่ตัวอุปกรณ์ก็ได้ · ขยายภาพที่สองแล้วปุ่มกลับไปอยู่แถบล่าง)
       bar:'<html ของแถบล่าง>', update:function(bar, hintHTML){…ทุก 120 ms…}, leave:function(){…ก่อนออก…}, count:function(){ return จำนวนแถว; },
       say:function(){ return {cls:'info|ok|warn', html:'…'}; } ข้อความนำทางแทน hint (ไม่บังคับ) · showHelp/enter = หน้าต่างวิธีทำ } */
(function(){
  'use strict';
  var C = window.KP_FULL; if (!C) return;
  var $ = function(s){ return document.querySelector(s); }, on = false, big = false, view, inset, top_, bar, tab, pinL, pinS, timer = 0, lastKey = '';
  var F = '"IBM Plex Sans Thai",sans-serif';
  var CSS = '' +
  '#kpfOpen{position:absolute;right:10px;top:10px;z-index:21;padding:9px 14px;border-radius:10px;border:1.5px solid rgba(255,255,255,.4);background:rgba(14,116,144,.95);color:#fff;font:700 .92rem ' + F + ';cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.4)}' +
  'body.kpf{overflow:hidden!important}body.kpf #kpfOpen,body.kpf .kp-topbar,body.kpf header,body.kpf nav,body.kpf footer,body.kpf #kpMBar,body.kpf .kpe-dock,body.kpf .kpf-view .hud{display:none!important}' +
  'body.kpf .kpf-view{position:fixed!important;inset:0!important;width:auto!important;height:auto!important;max-height:none!important;border:0;border-radius:0;z-index:900}' +
  'body.kpf .kpf-inset{position:fixed;z-index:910;margin:0;padding:0;border:2px solid #38bdf8;border-radius:14px;background:#05070c;overflow:hidden;box-shadow:0 8px 28px rgba(0,0,0,.5)}' +
  'body.kpf .kpf-inset>*{display:none!important}body.kpf .kpf-inset>canvas:first-of-type{display:block!important;width:100%!important;height:100%!important;border-radius:0}body.kpf .kpf-inset>.kpf-cap{display:flex!important}' +
  '.kpf-cap{display:none;position:absolute;left:8px;right:8px;top:8px;justify-content:space-between;align-items:flex-start;gap:8px;pointer-events:none;font:700 .85rem/1.3 ' + F + ';color:#bae6fd}' +
  '.kpf-cap button{pointer-events:auto;margin-left:auto;padding:7px 11px;border-radius:9px;border:1px solid #38bdf8;background:rgba(12,34,54,.92);color:#e0f2fe;font:inherit;white-space:nowrap;cursor:pointer}.kpf-big .kpf-cap{justify-content:flex-start}.kpf-big .kpf-cap button{margin-left:0}body.kpf-clean .kpf-cap button{display:none}' +
  'body.kpf .kpf-view .viewbtns{left:10px!important;right:auto!important;top:var(--kpfTop,60px)!important;bottom:auto!important;display:none;max-width:min(560px,calc(100vw - 20px))!important;padding:7px;border-radius:11px;background:rgba(8,15,28,.94);z-index:5}body.kpf.kpf-cam .kpf-view .viewbtns{display:flex!important;flex-wrap:wrap}body.kpf .kpf-view .viewbtns button{padding:8px 12px;font-size:.88rem}' +
  '#kpfTop{position:fixed;left:0;right:0;top:0;z-index:940;display:flex;align-items:flex-start;gap:8px;padding:calc(8px + env(safe-area-inset-top)) calc(10px + env(safe-area-inset-right)) 0 calc(10px + env(safe-area-inset-left));pointer-events:none;font:600 .95rem/1.4 ' + F + '}' +
  '#kpfTop>*{pointer-events:auto}#kpfHint{flex:0 1 auto;min-width:0;padding:8px 13px;border-radius:11px;border:1.5px solid #38bdf8;background:rgba(8,20,36,.94);color:#e0f2fe;cursor:pointer}#kpfHint>div{max-height:2.8em;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}#kpfHint.say>div{display:block;max-height:none;font-size:1.12rem;line-height:1.35}#kpfHint.say small{font-size:.84rem;font-weight:500;color:#cbd5e1}@media(max-width:600px),(max-height:480px){#kpfHint.say>div{font-size:.95rem}#kpfHint.say small{font-size:.76rem}}#kpfTools .hot{outline:3px solid #facc15;outline-offset:1px}' +
  '#kpfHint.full>div{display:block;max-height:none}#kpfHint.warn{border-color:#facc15;color:#fef9c3}#kpfHint.ok{border-color:#34d399;color:#d1fae5}#kpfHint b{color:#fde047}' +
  '#kpfTools{display:flex;gap:6px;margin-left:auto;flex:none}#kpfTools button,#kpfShow{padding:9px 12px;border-radius:10px;border:1px solid #475569;background:rgba(15,26,46,.95);color:#e2e8f0;font:700 .9rem/1.2 ' + F + ';cursor:pointer;white-space:nowrap}#kpfTools button.on{background:#38bdf8;border-color:#38bdf8;color:#06090f}#kpfTools .x{background:#7f1d1d;border-color:#ef4444}' +
  '#kpfBar{position:fixed;left:0;right:0;bottom:0;z-index:940;box-sizing:border-box;padding:8px calc(12px + env(safe-area-inset-right)) calc(9px + env(safe-area-inset-bottom)) calc(12px + env(safe-area-inset-left));background:rgba(8,15,28,.97);border-top:1px solid #38bdf8;color:#e2e8f0;font:600 .95rem/1.3 ' + F + '}' +
  '#kpfPins{position:fixed;inset:0;z-index:905;pointer-events:none}#kpfPins svg{position:absolute;inset:0;width:100%;height:100%}#kpfPins>button{position:absolute;pointer-events:auto;box-shadow:0 4px 14px rgba(0,0,0,.45),0 0 0 1.5px rgba(255,255,255,.55)}body:not(.kpf) #kpfPins{display:none}' +
  '#kpfShow{position:fixed;right:10px;top:calc(8px + env(safe-area-inset-top));z-index:941;display:none}' +
  'body:not(.kpf) #kpfTop,body:not(.kpf) #kpfBar,body:not(.kpf) #kpfShow,body.kpf-clean #kpfTop,body.kpf-clean #kpfBar{display:none!important}body.kpf.kpf-clean #kpfShow{display:block}' +
  /* ลิ้นชักซ้าย (ไม่ทับภาพที่สองซึ่งอยู่ขวา) */
  'body.kpf:not(.kp-m-on) #kpSheet{display:none!important}body.kpf .sim-panel,body.kpf #kpSheet{position:fixed!important;left:0!important;right:auto!important;top:0!important;bottom:0!important;width:min(390px,calc(100vw - 54px))!important;height:auto!important;max-height:none!important;box-sizing:border-box;z-index:950!important;border:0!important;border-right:2px solid #38bdf8!important;border-radius:0 16px 16px 0!important;transform:translateX(-105%)!important;visibility:hidden;transition:transform .22s ease;box-shadow:12px 0 32px rgba(0,0,0,.6)}' +
  'body.kpf.kpf-set .sim-panel,body.kpf.kpf-res .sim-panel,body.kpf.kpf-set #kpSheet,body.kpf.kpf-res #kpSheet{transform:none!important;visibility:visible}body.kpf #kpSheet .sh{display:none}' +
  '#kpfClose{position:fixed;left:min(390px,calc(100vw - 54px));top:8px;margin-left:5px;z-index:955;display:none;width:44px;height:44px;border-radius:50%;border:1px solid #ef4444;background:#7f1d1d;color:#fff;font:700 1.1rem ' + F + ';cursor:pointer}body.kpf.kpf-set #kpfClose,body.kpf.kpf-res #kpfClose{display:block}' +
  '@media(max-width:1100px){#kpfTools button span{display:none}#kpfTools button{padding:9px 11px}}' +
  '@media(max-width:600px){#kpfTop{flex-wrap:wrap}#kpfHint{order:2;flex:1 1 100%;font-size:.88rem}#kpfTools{flex:1;justify-content:flex-end}}' +
  '@media(max-height:480px){#kpfTop{font-size:.82rem;padding-top:5px}#kpfHint{padding:5px 10px}#kpfBar{padding-top:5px;padding-bottom:calc(5px + env(safe-area-inset-bottom));font-size:.86rem}#kpfTools button{padding:7px 10px}}';

  function body(c, v){ document.body.classList.toggle(c, v); }
  function rect(e){ return e.getBoundingClientRect(); }

  /* แบ่งพื้นที่: ภาพที่สองขวา (จอนอน) หรือล่าง (จอตั้ง) · ที่เหลือเป็นของภาพ 3D */
  function layout(){
    if (!on) return;
    var W = innerWidth, H = innerHeight, clean = document.body.classList.contains('kpf-clean'), t = clean ? 8 : Math.round(rect(top_).bottom) + 8, b = clean ? H - 8 : Math.round(rect(bar).top) - 8;
    var free = { x: 0, y: t, w: W, h: b - t }, st = inset && inset.style;
    document.body.style.setProperty('--kpfTop', t + 'px');
    if (inset) {
      var x, y, w, h;
      if (big) { x = 10; y = t; w = W - 20; h = b - t; }
      else if (W > H) { w = h = Math.min(b - t, W * .46); x = W - w - 10; y = t + (b - t - h) / 2; free.w = x; }
      else { w = W - 16; h = Math.min(w, (b - t) * .6); x = 8; y = b - h; free.h = y - t; }
      st.left = x + 'px'; st.top = y + 'px'; st.width = w + 'px'; st.height = h + 'px';
    }
    lastKey = [W, H, t, b, big].join();
    window.dispatchEvent(new Event('resize'));
    aim(free);
  }
  var curFree = null;
  function aim(f){ curFree = f || curFree; if (typeof camera === 'undefined' || !camera || !camera.setViewOffset) return;
    if (!on || !curFree) { camera.zoom = 1; camera.clearViewOffset(); camera.aspect = view.clientWidth / Math.max(1, view.clientHeight); camera.updateProjectionMatrix(); return; }
    var w = Math.max(60, curFree.w), h = Math.max(60, curFree.h); camera.aspect = w / h; camera.zoom = Math.min(1, w / h / (C.aspect || 1.6));
    camera.setViewOffset(w, h, -curFree.x, -curFree.y, innerWidth, innerHeight); camera.updateProjectionMatrix(); }

  /* ── ปุ่มที่ติดกับอุปกรณ์ในภาพ 3D ── */
  var pins = [];
  function pinSetup(){
    pinL = document.createElement('div'); pinL.id = 'kpfPins'; pinL.className = bar.firstElementChild ? bar.firstElementChild.className : ''; pinL.innerHTML = '<svg></svg>'; pinS = pinL.firstChild; document.body.appendChild(pinL);
    pins = (C.pins || []).map(function(p){ var b = document.getElementById(p.id), slot = document.createComment('pin'), l = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      l.innerHTML = '<line stroke="#fff" stroke-width="2.5"/><circle r="4.5" fill="#facc15" stroke="#111" stroke-width="1.5"/>'; pinS.appendChild(l); b.before(slot); return { c: p, b: b, slot: slot, l: l, x: 0, y: 0 }; });
    /* แตะ (ไม่ลาก) ที่ตัวอุปกรณ์ = กดปุ่มของอุปกรณ์นั้น */
    var d = null; view.addEventListener('pointerdown', function(e){ d = on && e.isPrimary && e.target.tagName === 'CANVAS' ? [e.clientX, e.clientY] : null; }, true);
    window.addEventListener('pointerup', function(e){ if (!d || !e.isPrimary || Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 6) return; d = null;
      var best = null, bd = 26; pins.forEach(function(p){ var k = Math.hypot(p.hx - e.clientX, p.hy - e.clientY); if (p.b.parentNode === pinL && !p.b.hidden && k < bd) { bd = k; best = p; } }); if (best) best.b.click(); }, true);
  }
  function pinHome(p){ if (p.b.parentNode === pinL) { p.slot.after(p.b); p.b.style.left = p.b.style.top = ''; } p.l.style.display = 'none'; }
  function pinFrame(){
    if (!on || !pins.length) return; requestAnimationFrame(pinFrame);
    var clean = document.body.classList.contains('kpf-clean'), f = curFree, put = [];
    pins.forEach(function(p){ var lab = p.c.label && p.c.label(); var sh = !big && !clean && (!p.c.show || !!p.c.show()); if (lab) lab.visible = !sh;
      if (big || !f || typeof camera === 'undefined' || !camera) return pinHome(p);
      if (p.b.parentNode !== pinL) pinL.appendChild(p.b);
      p.b.hidden = !sh; p.l.style.display = sh ? '' : 'none'; if (!sh) return;
      var v = p.c.at().clone().project(camera), hv = (p.c.hit || p.c.at)().clone().project(camera), w = p.b.offsetWidth, h = p.b.offsetHeight, ax = (v.x + 1) / 2 * innerWidth, ay = (1 - v.y) / 2 * innerHeight, gap = Math.min(20, f.h * .035), up = p.c.side !== 'down';
      p.hx = (hv.x + 1) / 2 * innerWidth; p.hy = (1 - hv.y) / 2 * innerHeight;
      var x = Math.max(f.x + 6, Math.min(f.x + f.w - w - 6, ax - w / 2)), lo = f.y + 4, hi = f.y + f.h - h - 6, y = Math.max(lo, Math.min(hi, up ? ay - gap - h : ay + gap));
      for (var k = 0; k < 4; k++) put.forEach(function(o){ if (x < o.x + o.w + 6 && o.x < x + w + 6 && y < o.y + o.h + 6 && o.y < y + h + 6) y = (up && o.y - h - 7 >= lo) || o.y + o.h + 7 > hi ? o.y - h - 7 : o.y + o.h + 7; });
      put.push({ x: x, y: y, w: w, h: h }); p.b.style.left = x + 'px'; p.b.style.top = y + 'px';
      var ln = p.l.firstChild, c = p.l.lastChild, inside = ax >= f.x && ax <= f.x + f.w && ay >= f.y && ay <= f.y + f.h; p.l.style.display = inside ? '' : 'none';
      ln.setAttribute('x1', ax); ln.setAttribute('y1', ay); ln.setAttribute('x2', Math.max(x + 8, Math.min(x + w - 8, ax))); ln.setAttribute('y2', y > ay ? y : y + h); c.setAttribute('cx', ax); c.setAttribute('cy', ay); });
  }

  function drawer(kind){
    var same = document.body.classList.contains('kpf-' + kind); body('kpf-set', !same && kind === 'set'); body('kpf-res', !same && kind === 'res');
    if (same || !kind) return; tools();
    var t = kind === 'res' ? $(C.table) : null, box = t ? t.closest('.panel-section') || t : null, sc = $('#kpSheet .sb'); if (!sc || !sc.children.length) sc = $('.sim-panel');
    window.dispatchEvent(new Event('resize')); aim();
    if (sc) sc.scrollTop = box ? rect(box).top - rect(sc).top + sc.scrollTop - 8 : 0;
  }
  function tools(){ [].forEach.call(document.querySelectorAll('#kpfTools [data-a]'), function(b){ var a = b.getAttribute('data-a'); b.classList.toggle('on', document.body.classList.contains('kpf-' + a)); }); }
  function act(a){
    if (a === 'set' || a === 'res') drawer(a);
    if (a === 'cam') body('kpf-cam', !document.body.classList.contains('kpf-cam'));
    if (a === 'clean') { body('kpf-cam', false); drawer(''); body('kpf-clean', true); layout(); }
    if (a === 'help') C.showHelp();
    if (a === 'x') leave();
    tools();
  }
  function setBig(v){ big = v; inset.classList.toggle('kpf-big', v); $('.kpf-cap button').textContent = big ? '⤡ ย่อ' : '⤢ ขยาย'; layout(); }

  function tick(){
    if (!on) return;
    if (document.getElementById('kplm-tip') || !tab.classList.contains('active')) return leave();   /* โหมดสอนใช้หน้าปกติ */
    var h = $(C.hint), o = $('#kpfHint'), s = C.say && C.say(), cls = s ? s.cls : h ? h.className : '', html = s ? s.html : h ? h.innerHTML.replace(/<br\s*\/?>/gi, ' · ') : '';
    if (C.hintFix) html = C.hintFix(html);
    if (o._h !== html) { o._h = html; o.innerHTML = '<div>' + (s ? '' : '🧭 ') + html + '</div>'; o.className = (s ? 'say ' : '') + (/\bwarn\b/.test(cls) ? 'warn' : /\bok\b/.test(cls) ? 'ok' : ''); }
    if (C.count) { var n = C.count(), c = $('#kpfN'); if (c.textContent !== String(n)) c.textContent = n; }
    C.update(bar, html);
    var t = Math.round(rect(top_).bottom) + 8, b = Math.round(rect(bar).top) - 8;
    if (!document.body.classList.contains('kpf-clean') && !o.classList.contains('full') && [innerWidth, innerHeight, t, b, big].join() !== lastKey) layout();
  }
  function enter(){
    if (on) return; on = true; window.scrollTo(0, 0); body('kpf', true); C.update(bar, '');
    var r = document.documentElement, q = r.requestFullscreen || r.webkitRequestFullscreen; try { var p = q && q.call(r); if (p && p.catch) p.catch(function(){}); } catch (e) {}   /* iPhone ไม่มี → เต็มหน้าเว็บแทน */
    tick(); layout(); timer = setInterval(tick, 120); pinFrame(); if (C.enter) C.enter();
  }
  function leave(){
    if (!on) return; on = false; big = false; clearInterval(timer); pins.forEach(function(p){ pinHome(p); var l = p.c.label && p.c.label(); if (l) l.visible = true; }); if (C.leave) C.leave(); ['kpf', 'kpf-set', 'kpf-res', 'kpf-cam', 'kpf-clean'].forEach(function(c){ body(c, false); });
    if (inset) { inset.removeAttribute('style'); inset.classList.remove('kpf-big'); } $('.kpf-cap button').textContent = '⤢ ขยาย';
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function(){});
    aim(); window.dispatchEvent(new Event('resize')); tools();
  }

  /* ปุ่ม − + กดค้าง: ช้าก่อนแล้วเร็วขึ้น — ใช้ในแถบล่างด้วย data-hold="ชื่อฟังก์ชัน,ค่า" */
  function holds(){
    var t = 0, stop = function(){ clearTimeout(t); t = 0; };
    [].forEach.call(bar.querySelectorAll('[data-hold]'), function(b){
      var a = b.getAttribute('data-hold').split(','), go = function(k){ window[a[0]](+a[1] * (k > 25 ? 10 : 1)); t = setTimeout(function(){ go(k + 1); }, k ? 90 : 380); };
      b.addEventListener('pointerdown', function(e){ e.preventDefault(); stop(); go(0); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(function(k){ b.addEventListener(k, stop); });
      b.addEventListener('keydown', function(e){ if (e.key === 'Enter') window[a[0]](+a[1]); });
      b.addEventListener('contextmenu', function(e){ e.preventDefault(); });
    });
  }

  function init(){
    view = $(C.view || '#view3d'); tab = document.getElementById('tab-sim'); if (!view || !tab) return;
    var st = document.createElement('style'); st.textContent = CSS + (C.css || ''); document.head.appendChild(st);
    view.classList.add('kpf-view'); inset = C.inset ? $(C.inset) : null;
    if (inset) { inset.classList.add('kpf-inset'); var cap = document.createElement('div'); cap.className = 'kpf-cap'; cap.innerHTML = '<span>' + (C.insetName || '') + '</span><button type="button">⤢ ขยาย</button>'; inset.appendChild(cap); cap.lastChild.addEventListener('click', function(){ setBig(!big); }); }
    var op = document.createElement('button'); op.id = 'kpfOpen'; op.type = 'button'; op.textContent = '⛶ เต็มจอ'; op.addEventListener('click', enter); view.appendChild(op);
    ['pointerdown', 'mousedown', 'touchstart'].forEach(function(k){ op.addEventListener(k, function(e){ e.stopPropagation(); }, { passive: true }); });
    top_ = document.createElement('div'); top_.id = 'kpfTop';
    top_.innerHTML = '<div id="kpfHint" title="แตะเพื่ออ่านทั้งหมด"></div><div id="kpfTools">' + (C.showHelp ? '<button type="button" data-a="help" aria-label="วิธีทำแลป">❓<span> วิธีทำ</span></button>' : '') + '<button type="button" data-a="res" aria-label="ตารางและกราฟ">📊 <span>ตาราง </span><b id="kpfN">0</b></button><button type="button" data-a="set" aria-label="ตั้งค่าอื่น">⚙️<span> ตั้งค่าอื่น</span></button><button type="button" data-a="cam" aria-label="มุมมอง">🎥<span> มุมมอง</span></button><button type="button" data-a="clean" aria-label="ซ่อนปุ่ม">👁<span> ซ่อนปุ่ม</span></button><button type="button" class="x" data-a="x" aria-label="ออกจากเต็มจอ">✕<span> ออก</span></button></div>';
    bar = document.createElement('div'); bar.id = 'kpfBar'; bar.innerHTML = C.bar;
    var sh = document.createElement('button'); sh.id = 'kpfShow'; sh.type = 'button'; sh.textContent = '👁 แสดงปุ่ม'; sh.addEventListener('click', function(){ body('kpf-clean', false); layout(); });
    var cl = document.createElement('button'); cl.id = 'kpfClose'; cl.type = 'button'; cl.textContent = '✕'; cl.setAttribute('aria-label', 'ปิดแผง'); cl.addEventListener('click', function(){ drawer(''); tools(); });
    document.body.append(top_, bar, sh, cl); holds(); pinSetup();
    $('#kpfHint').addEventListener('click', function(){ this.classList.toggle('full'); });
    top_.addEventListener('click', function(e){ var b = e.target.closest('[data-a]'); if (b) act(b.getAttribute('data-a')); });
    document.body.addEventListener('click', function(e){ if (on && e.target.closest('button')) e.target.closest('button').blur(); });   /* Space = นาฬิกา ไม่ใช่กดปุ่มเดิมซ้ำ */
    window.addEventListener('resize', function(){ if (on) aim(); });
    document.addEventListener('fullscreenchange', function(){ if (!document.fullscreenElement && on) leave(); });
    document.addEventListener('keydown', function(e){ if (on && e.key === 'Escape') leave(); });
    window.KPFull = { enter: enter, leave: leave, open: drawer, big: setBig };
  }
  if (document.readyState === 'complete') setTimeout(init, 0); else window.addEventListener('load', init);
})();
