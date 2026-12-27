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
       say:function(){ return {cls:'info|ok|warn', html:'…', hot:'id ปุ่มที่ต้องกด'}; } ข้อความนำทางแทน hint (ไม่บังคับ · คืน null = ใช้ hint) · showHelp/enter = หน้าต่างวิธีทำ }
   ── หน้าเต็มจอเป็นหน้าหลัก (main:true · นำร่อง: Lab 13 35 60 108) ──
     เปิดแลปมาเป็นภาพเต็มหน้าทันที (?full=0 = หน้าแบบเดิม · เมนู ☰ "หน้าแบบเดิม" จำใน localStorage kpFull) · โหมดสอนและแท็บวิธีทดลอง/ทฤษฎีใช้หน้าแบบเดิม แล้วกลับมาเต็มจอเอง
     แถบเป้าหมายของ kp-goal.js ย้ายมาอยู่บนสุด (ownGoal:true = แลปมีเป้าหมายใน say() แล้ว)
     bar ใช้ class ชุด .kf: .r แถว · .b ปุ่ม (.go .rec .sw .pm) · .g กลุ่ม · .seg ตัวเลือก · .num ตัวเลข · <i data-mv="#id"></i> = ย้าย element จริงของแลปมาไว้ตรงนี้ (data-up=".sl-row" = ย้ายแถวที่ครอบ) · <div class="steps" data-steps></div>
     steps:()=>[{n:'ชื่อขั้น', v:'ค่าที่ได้', ok:1, now:1, go:fn}] หรือ null
     insets:[{id, name, el:'#canvas เดิม' หรือ ()=>canvas ใหม่, ratio:กว้าง/สูง, on:()=>มีให้ดูหรือไม่, draw:fn ทุก 120 ms}] · insetOpen:()=>id ที่ควรเปิดตอนนี้ ('' = ไม่เปิด)
     panel:'.right-col' (แผงที่ใช้เป็นลิ้นชัก) · add:['#ตารางที่อยู่นอกแผง'] · fit:true (แลปที่ setView ใช้ fitDist → ชดเชยขนาดพื้นที่ว่าง) */
(function(){
  'use strict';
  var C = window.KP_FULL; if (!C) return;
  var head, M = !!C.main, $ = function(s){ return document.querySelector(s); }, on = false, big = false, view, inset, top_, bar, tab, pinL, pinS, timer = 0, lastKey = '';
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
  'body.kpf:not(.kp-m-on) #kpSheet{display:none!important}body.kpf .sim-panel,body.kpf .kpf-panel,body.kpf #kpSheet{position:fixed!important;left:0!important;right:auto!important;top:0!important;bottom:0!important;width:min(390px,calc(100vw - 54px))!important;height:auto!important;max-height:none!important;box-sizing:border-box;z-index:950!important;border:0!important;border-right:2px solid #38bdf8!important;border-radius:0 16px 16px 0!important;transform:translateX(-105%)!important;visibility:hidden;transition:transform .22s ease;box-shadow:12px 0 32px rgba(0,0,0,.6)}' +
  'body.kpf.kpf-set .sim-panel,body.kpf.kpf-res .sim-panel,body.kpf.kpf-set .kpf-panel,body.kpf.kpf-res .kpf-panel,body.kpf.kpf-set #kpSheet,body.kpf.kpf-res #kpSheet{transform:none!important;visibility:visible}body.kpf #kpSheet .sh{display:none}' +
  '#kpfClose{position:fixed;left:min(390px,calc(100vw - 54px));top:8px;margin-left:5px;z-index:955;display:none;width:44px;height:44px;border-radius:50%;border:1px solid #ef4444;background:#7f1d1d;color:#fff;font:700 1.1rem ' + F + ';cursor:pointer}body.kpf.kpf-set #kpfClose,body.kpf.kpf-res #kpfClose{display:block}' +
  /* ── หน้าเต็มจอเป็นหน้าหลัก ── */
  'body.kpf .kpf-view .viewhint,body.kpf .kpf-view .st3d{display:none!important}body.kpf .kpf-panel{overflow-y:auto;background:#0d1424;padding:12px}' +
  '#kpfHead{flex:0 1 auto;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:6px}body.kpf #kpfHead .kpgoal{display:flex;margin:0;padding:7px 12px;background:rgba(20,26,38,.95);gap:2px 12px}body.kpf #kpfHead .kpgoal .q{flex:0 1 auto}body.kpf #kpfHead .kpgoal .h{font-size:.84rem;line-height:1.35}' +
  '#kpfMenu{position:fixed;right:calc(10px + env(safe-area-inset-right));top:calc(56px + env(safe-area-inset-top));z-index:945;display:none;flex-direction:column;gap:4px;min-width:230px;padding:8px;border-radius:14px;border:1.5px solid #38bdf8;background:#0d1626;box-shadow:0 14px 40px rgba(0,0,0,.6)}body.kpf.kpf-menu #kpfMenu{display:flex}#kpfMenu button,#kpfMenu a{display:block;padding:11px 13px;border:0;border-radius:9px;background:none;color:#e2e8f0;font:600 .98rem/1.25 ' + F + ';text-align:left;text-decoration:none;cursor:pointer}#kpfMenu button:hover,#kpfMenu a:hover{background:#1e3352}#kpfMenu hr{width:100%;margin:3px 0;border:0;border-top:1px solid #334155}' +
  '#kpfIns{display:none}body.kpf #kpfIns.show{display:block}body.kpf .kpf-inset.kpf-ins2>canvas:first-of-type:not(.cur){display:none!important}body.kpf .kpf-inset.kpf-ins2>.cur{display:block!important;position:absolute;left:0;top:48px;width:100%!important;height:calc(100% - 48px)!important;margin:0;border:0;border-radius:0}.kpf-ins2 .kpf-cap{left:6px;right:6px;top:6px;align-items:center;gap:5px;justify-content:flex-start}.kpf-ins2 .kpf-cap button{margin:0;padding:8px 11px}.kpf-ins2 .kpf-cap button.on{background:#0e7490;color:#fff}.kpf-ins2 .kpf-cap .sp{flex:1}.kpf-ins2 .kpf-cap span{padding:0 6px;font-size:.95rem;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
  '#kpfChip{position:fixed;right:10px;z-index:911;display:none;gap:6px}body.kpf:not(.kpf-clean) #kpfChip.show{display:flex}#kpfChip button{padding:10px 14px;border-radius:11px;border:1.5px solid #38bdf8;background:rgba(12,34,54,.95);color:#e0f2fe;font:700 .92rem ' + F + ';cursor:pointer}' +
  '.kf [hidden]{display:none!important}.kf .r{display:flex;align-items:center;gap:8px 14px;flex-wrap:wrap}.kf .r+.r{margin-top:8px}.kf .steps{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:7px;margin-bottom:8px}.kf .steps:empty{display:none}.kf .steps button{min-width:0;padding:5px 11px 6px;border-radius:10px;border:1.5px solid #334155;background:#0f1a2e;color:#a8b5c7;font:600 .86rem/1.25 ' + F + ';text-align:left;cursor:default}.kf .steps button.do{cursor:pointer}.kf .steps span,.kf .steps b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kf .steps b{font:700 1.12rem/1.25 "Share Tech Mono","IBM Plex Sans Thai",monospace;color:#7c8aa0}.kf .steps .ok{border-color:#34d399;color:#a7f3d0}.kf .steps .ok b{color:#6ee7b7}.kf .steps .now{border-color:#facc15;background:#1f2937;color:#fef9c3}' +
  '.kf .g{display:flex;align-items:center;gap:7px;white-space:nowrap}.kf .g>label,.kf .g>small{font:500 .9rem ' + F + ';color:#b6c2d3}.kf .end{margin-left:auto}.kf .gv{flex:1 1 230px;min-width:0;max-width:430px}.kf .gv input[type=range]{flex:1;min-width:40px;height:34px;accent-color:#38bdf8}.kf .num{font:700 1.2rem/1 "Share Tech Mono","IBM Plex Sans Thai",monospace;color:#fcd34d;min-width:62px;text-align:right}' +
  '.kf .b{white-space:nowrap;min-height:46px;padding:8px 16px;border:0;border-radius:11px;background:#334155;color:#fff;font:700 1rem/1.2 ' + F + ';cursor:pointer;touch-action:manipulation}.kf .b.go{background:#1d4ed8}.kf .b.rec{background:#15803d}.kf .b:disabled{opacity:.42;cursor:default}.kf .b.pm{min-width:46px;padding:0 8px;font-size:1.3rem;user-select:none;-webkit-user-select:none}' +
  '.kf .seg{display:flex}.kf .seg button{min-height:42px;padding:6px 12px;border:1px solid #475569;border-left-width:0;background:#16233a;color:#cbd5e1;font:700 .92rem ' + F + ';cursor:pointer;white-space:nowrap}.kf .seg button:first-child{border-left-width:1px;border-radius:10px 0 0 10px}.kf .seg button:last-child{border-radius:0 10px 10px 0}.kf .seg .on{background:#0e7490;border-color:#38bdf8;color:#fff}' +
  '.kf .g input[type=number]{width:104px;max-width:none;flex:none;height:44px;box-sizing:border-box;padding:0 6px;border:1.5px solid #38bdf8;border-radius:9px;background:#06090f;color:#a7f3d0;font:700 1.2rem "Share Tech Mono",monospace;text-align:center}.kf .hot{outline:3px solid #facc15!important;outline-offset:2px;border-radius:11px;animation:kpfHot 1.1s ease-in-out infinite alternate}@keyframes kpfHot{to{outline-offset:5px}}@media(prefers-reduced-motion:reduce){.kf .hot{animation:none}}.kf .msg0{flex-basis:100%;font:500 .92rem/1.4 ' + F + '}.kf .msg0:empty,.kf .msg0>*:empty{display:none}' +
  '@media(max-width:600px){.kf .r{gap:7px 8px}.kf .b{padding:8px 11px;font-size:.92rem}.kf .steps{gap:4px;margin-bottom:6px}.kf .steps button{padding:4px 6px;font-size:.72rem}.kf .steps b{font-size:.92rem}.kf .gv{flex-basis:100%;max-width:none}.kf .end{margin-left:0;flex:1}.kf .end.b,.kf .end .b{flex:1}.kf .seg{flex-wrap:wrap;max-width:100%}.kf .seg button{padding:5px 9px;font-size:.84rem}.kf .g input[type=number]{width:84px}body.kpf #kpfHead{order:2;flex:1 1 100%;align-items:stretch}body.kpf #kpfHead .kpgoal .h{display:none}}' +
  '@media(max-height:480px){.kpf-ins2 .kpf-cap{gap:3px;padding-left:5px;padding-right:5px}.kpf-ins2 .kpf-cap button{padding:6px 6px;font-size:.7rem;min-width:0}.kpf-ins2 .kpf-cap span{font-size:.8rem}.kf .steps{display:none}.kf .r+.r{margin-top:5px}.kf .b{min-height:36px;padding:4px 10px;font-size:.88rem}.kf .seg button{min-height:34px;padding:3px 9px;font-size:.82rem}.kf .g input[type=number]{height:36px;width:80px;font-size:1rem}body.kpf #kpfHead .kpgoal{padding:3px 10px}body.kpf #kpfHead .kpgoal .h{display:none}#kpfHead{gap:3px}#kpfMenu{max-height:calc(100vh - 62px);overflow:auto;top:46px}#kpfMenu button,#kpfMenu a{padding:7px 12px;font-size:.88rem}}' +
  '@media(max-width:1100px){#kpfTools button span{display:none}#kpfTools button{padding:9px 11px}}' +
  '@media(max-width:600px){#kpfTop{flex-wrap:wrap}#kpfHead{order:2;flex:1 1 100%}#kpfHint{font-size:.88rem}#kpfTools{flex:1;justify-content:flex-end}}' +
  '@media(max-height:480px){#kpfTop{font-size:.82rem;padding-top:5px}#kpfHint{padding:5px 10px}#kpfBar{padding-top:5px;padding-bottom:calc(5px + env(safe-area-inset-bottom));font-size:.86rem}#kpfTools button{padding:7px 10px}}';

  function body(c, v){ document.body.classList.toggle(c, v); }
  function rect(e){ return e.getBoundingClientRect(); }

  /* แบ่งพื้นที่: ภาพที่สองขวา (จอนอน) หรือล่าง (จอตั้ง) · ที่เหลือเป็นของภาพ 3D */
  function layout(){
    if (!on) return;
    var W = innerWidth, H = innerHeight, clean = document.body.classList.contains('kpf-clean'), t = clean ? 8 : Math.round(rect(top_).bottom) + 8, b = clean ? H - 8 : Math.round(rect(bar).top) - 8;
    var free = { x: 0, y: t, w: W, h: b - t }, st = inset && inset.style, I = C.insets && insOf(insId);
    if (I) insFit(I, free, W, H, t, b, st);
    document.body.style.setProperty('--kpfTop', t + 'px'); document.body.style.setProperty('--kpfH', b - t + 'px');
    if (inset && !C.insets) {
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
  var curFree = null, expA = 0;
  function zoomFor(a){ var A = C.aspect || 1.6; return C.fit ? Math.max(1, A * innerHeight / innerWidth) / Math.max(1, A / a) * (C.zoom || 1) : Math.min(1, a / A); }   /* fit: ระยะกล้องคิดจากทั้งจอ → ชดเชยให้พอดีพื้นที่ว่าง */

  /* ── ภาพที่สองหลายภาพ (insets) ── */
  var insId = '', insWant = null, insKey = '', moved = [];
  function insOf(id){ return id && C.insets.filter(function(i){ return i.id === id; })[0]; }
  function insFit(I, free, W, H, t, b, st){
    var cap = 48, r = I.ratio || 1, x, y, w, h;
    if (big) { x = 10; y = t; w = W - 20; h = b - t; }
    else if (W > H) { w = Math.min(W * (I.w || .42), (b - t - cap) * r); h = w / r + cap; x = W - w - 10; y = C.insetY === 'bottom' ? b - h : t + (b - t - h) / 2; free.w = x; }
    else { w = W - 16; h = Math.min(w / r + cap, (b - t) * .56); x = 8; y = b - h; free.h = y - t; }
    st.left = x + 'px'; st.top = y + 'px'; st.width = w + 'px'; st.height = h + 'px';
  }
  function insTick(){
    if (!C.insets) return; var av = C.insets.filter(function(i){ return !i.on || i.on(); }), want = C.insetOpen ? C.insetOpen() : '';
    if (want !== insWant) { insWant = want; insId = want; }
    if (insId && !av.some(function(i){ return i.id === insId; })) insId = '';
    var key = insId + '|' + av.map(function(i){ return i.id; }).join();
    if (key !== insKey) { insKey = key; if (!insId) big = false;
      C.insets.forEach(function(i){ i.e.classList.toggle('cur', i.id === insId); }); inset.classList.toggle('show', !!insId);
      var cap = inset.querySelector('.kpf-cap'); cap.innerHTML = (av.length > 1 ? av.map(function(i){ return '<button type="button" data-i="' + i.id + '" class="' + (i.id === insId ? 'on' : '') + '">' + i.name + '</button>'; }).join('') : '<span>' + ((insOf(insId) || {}).name || '') + '</span>') + '<i class="sp"></i><button type="button" data-i="*" aria-label="ขยายหรือย่อ">' + (big ? '⤡' : '⤢') + '</button><button type="button" data-i="" aria-label="ซ่อนภาพนี้">✕</button>';
      chip.innerHTML = insId ? '' : av.map(function(i){ return '<button type="button" data-i="' + i.id + '">' + i.name + '</button>'; }).join(''); chip.classList.toggle('show', !insId && av.length > 0);
      layout(); }
    chip.style.bottom = (innerHeight - rect(bar).top + 8) + 'px'; var c = insOf(insId); if (c && c.draw) c.draw(c.e);
  }
  function insClick(e){ var b = e.target.closest('[data-i]'); if (!b) return; var a = b.getAttribute('data-i'); if (a === '*') { big = !big; b.textContent = big ? '⤡' : '⤢'; layout(); } else { insId = a; insTick(); } }

  /* ── ย้าย element จริงของแลปมาไว้ในหน้าเต็มจอ แล้วคืนที่เดิมตอนออก ── */
  function mv(el, put){ var c = document.createComment('kpf'); el.before(c); put(el); moved.push([c, el]); }
  function takeAll(){
    [].forEach.call(bar.querySelectorAll('[data-mv]'), function(p){ var e = $(p.getAttribute('data-mv')), up = p.getAttribute('data-up'); if (e && up) e = e.closest(up); if (e) mv(e, function(x){ p.after(x); }); p.hidden = true; });
    (C.insets || []).forEach(function(i){ if (typeof i.el === 'string') { i.e = $(i.el); mv(i.e, function(x){ inset.appendChild(x); }); } });
    addAll();
  }
  function addAll(){ var P = $(C.panel || '.sim-panel'); (C.add || []).forEach(function(q){ var e = $(q); if (e && P && !P.contains(e) && !e.closest('#kpSheet')) mv(e, function(x){ P.appendChild(x); }); }); }
  function giveBack(){ moved.reverse().forEach(function(m){ m[1].classList.remove('cur', 'hot'); if (m[0].parentNode) m[0].replaceWith(m[1]); }); moved = []; insKey = ''; insWant = null; insId = ''; }
  function aim(f){ curFree = f || curFree; if (typeof camera === 'undefined' || !camera || !camera.setViewOffset) return;
    if (!on || !curFree) { camera.zoom = 1; camera.clearViewOffset(); camera.aspect = view.clientWidth / Math.max(1, view.clientHeight); camera.updateProjectionMatrix(); redraw(); return; }
    var w = Math.max(60, curFree.w), h = Math.max(60, curFree.h); camera.aspect = w / h; camera.zoom = zoomFor(w / h);
    camera.setViewOffset(w, h, -curFree.x, -curFree.y, innerWidth, innerHeight); camera.updateProjectionMatrix(); expA = camera.aspect; redraw(); }
  function redraw(){ if (C.redraw) try { C.redraw(); } catch (e) {} }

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
    if (same || !kind) return; if (C.add) addAll(); tools();
    var t = kind === 'res' ? $(C.table) : null, box = t ? t.closest('.panel-section') || t : null, sc = $('#kpSheet .sb'); if (!sc || !sc.children.length) sc = $(C.panel || '.sim-panel');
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
    if (a === 'menu') body('kpf-menu', !document.body.classList.contains('kpf-menu')); else body('kpf-menu', false);
    if (a === 'fs') { if (document.fullscreenElement) document.exitFullscreen(); else full(); }
    if (a === 'old') { classic = true; keepPref('0'); leave(); }
    if (a === 'tut') { hold = Date.now() + 1500; leave(); $('.kplm-tbtn').click(); }
    if (a === 'login') showModal();
    if (a.slice(0, 3) === 'tab') { var n = menuTabs()[+a.slice(3)]; leave(); if (n) n.click(); }
    tools();
  }
  /* ── เมนู ☰ ── */
  var classic = false, hold = 0, chip = null, menu = null;
  function keepPref(v){ try { localStorage.setItem('kpFull', v); } catch (e) {} }
  function full(){ var r = document.documentElement, q = r.requestFullscreen || r.webkitRequestFullscreen; try { var p = q && q.call(r); if (p && p.catch) p.catch(function(){}); } catch (e) {} }
  function menuTabs(){ return [].filter.call(document.querySelectorAll('nav button[onclick*="showTab("]'), function(b){ return !/showTab\(\s*['"]sim['"]/.test(b.getAttribute('onclick')); }); }
  function menuFill(){ var h = menuTabs().map(function(b, i){ return '<button type="button" data-a="tab' + i + '">' + b.textContent.trim() + '</button>'; }).join(''), li = false;
    try { li = typeof showModal === 'function' && !(typeof currentUser !== 'undefined' && currentUser); } catch (e) {}
    if ($('.kplm-tbtn')) h += '<button type="button" data-a="tut">🎓 โหมดสอนทำแลป</button>';
    h += '<hr>' + (li ? '<button type="button" data-a="login">🔑 เข้าสู่ระบบ</button>' : '') + '<button type="button" data-a="clean">👁 ซ่อนปุ่มทั้งหมด</button><button type="button" data-a="old">🗂 ใช้หน้าแบบเดิม</button><a href="https://lab.kpscience.com/virtual-lab.html">🏠 แลปทั้งหมด</a>';
    if (menu._h !== h) { menu._h = h; menu.innerHTML = h; } }
  /* กลับเข้าหน้าเต็มจอเอง เมื่อจบโหมดสอนหรือกลับมาที่แท็บทดลอง */
  function auto(){ if (on || classic || Date.now() < hold || document.getElementById('kplm-tip') || !tab.classList.contains('active')) return; enter(true); }

  function setBig(v){ big = v; inset.classList.toggle('kpf-big', v); $('.kpf-cap button').textContent = big ? '⤡ ย่อ' : '⤢ ขยาย'; layout(); }

  function tick(){
    if (!on) return;
    if (document.getElementById('kplm-tip') || !tab.classList.contains('active')) return leave();   /* โหมดสอนใช้หน้าปกติ */
    var h = $(C.hint || '#hint'), o = $('#kpfHint'), s = C.say && C.say(), cls = s ? s.cls : h ? h.className : '', html = s ? s.html : h ? h.innerHTML.replace(/<br\s*\/?>/gi, ' · ') : '';
    if (C.hintFix) html = C.hintFix(html);
    if (o._h !== html) { o._h = html; o.innerHTML = '<div>' + (s ? '' : '🧭 ') + html + '</div>'; o.className = (s ? 'say ' : '') + (/\bwarn\b/.test(cls) ? 'warn' : /\bok\b/.test(cls) ? 'ok' : ''); }
    if (C.count) { var n = C.count(), c = $('#kpfN'); if (c.textContent !== String(n)) c.textContent = n; }
    if (C.update) C.update(bar, html);
    if (M) {
      if (!C.ownGoal) { var kg = $('.kpgoal'); if (kg && kg.parentNode !== head) head.prepend(kg); }
      if (s && 'hot' in s) [].forEach.call(bar.querySelectorAll('[id]'), function(e){ e.classList.toggle('hot', e.id === s.hot); });
      var sb = bar.querySelector('[data-steps]'), L = sb && C.steps && C.steps() || [];
      if (sb) { var k = L.map(function(x){ return '<button type="button" class="' + (x.ok ? 'ok ' : '') + (x.now ? 'now ' : '') + (x.go ? 'do' : '') + '"><span>' + x.n + '</span><b>' + (x.v || '–') + '</b></button>'; }).join(''); if (sb._k !== k) { sb._k = k; sb.innerHTML = k; } sb._l = L; }
      insTick(); menuFill();
      if (typeof camera !== 'undefined' && camera && Math.abs(camera.aspect - expA) > 1e-3) aim();   /* แลปปรับกล้องเองหลังเปลี่ยนขนาดจอ */
    }
    var t = Math.round(rect(top_).bottom) + 8, b = Math.round(rect(bar).top) - 8;
    if (!document.body.classList.contains('kpf-clean') && !o.classList.contains('full') && [innerWidth, innerHeight, t, b, big].join() !== lastKey) layout();
  }
  function enter(quiet){
    if (on) return; on = true; window.scrollTo(0, 0); body('kpf', true); if (M) { classic = false; takeAll(); } if (C.update) C.update(bar, '');
    if (quiet !== true && !M) full();   /* iPhone ไม่มี → เต็มหน้าเว็บแทน */
    tick(); layout(); timer = setInterval(tick, 120); pinFrame(); if (C.enter) C.enter();
  }
  function leave(){
    if (!on) return; on = false; big = false; clearInterval(timer); pins.forEach(function(p){ pinHome(p); var l = p.c.label && p.c.label(); if (l) l.visible = true; }); if (C.leave) C.leave(); ['kpf', 'kpf-set', 'kpf-res', 'kpf-cam', 'kpf-clean', 'kpf-menu'].forEach(function(c){ body(c, false); });
    if (inset && !C.insets) { inset.removeAttribute('style'); inset.classList.remove('kpf-big'); $('.kpf-cap button').textContent = '⤢ ขยาย'; }
    if (M) giveBack();
    if (!M && document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function(){});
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
    view.classList.add('kpf-view'); if (C.panel) $(C.panel).classList.add('kpf-panel'); inset = C.inset ? $(C.inset) : null;
    if (C.insets) { inset = document.createElement('div'); inset.id = 'kpfIns'; inset.className = 'kpf-inset kpf-ins2'; inset.innerHTML = '<div class="kpf-cap"></div>'; C.insets.forEach(function(i){ if (typeof i.el === 'function') inset.appendChild(i.e = i.el()); }); tab.appendChild(inset); inset.addEventListener('click', insClick); }
    else if (inset) { inset.classList.add('kpf-inset'); var cap = document.createElement('div'); cap.className = 'kpf-cap'; cap.innerHTML = '<span>' + (C.insetName || '') + '</span><button type="button">⤢ ขยาย</button>'; inset.appendChild(cap); cap.lastChild.addEventListener('click', function(){ setBig(!big); }); }
    var op = document.createElement('button'); op.id = 'kpfOpen'; op.type = 'button'; op.textContent = '⛶ เต็มจอ'; op.addEventListener('click', function(){ if (M) keepPref('1'); enter(); }); view.appendChild(op);
    ['pointerdown', 'mousedown', 'touchstart'].forEach(function(k){ op.addEventListener(k, function(e){ e.stopPropagation(); }, { passive: true }); });
    top_ = document.createElement('div'); top_.id = 'kpfTop';
    top_.innerHTML = '<div id="kpfHead"><div id="kpfHint" title="แตะเพื่ออ่านทั้งหมด"></div></div><div id="kpfTools">' + (C.showHelp ? '<button type="button" data-a="help" aria-label="วิธีทำแลป">❓<span> วิธีทำ</span></button>' : '') + '<button type="button" data-a="res" aria-label="ตารางและกราฟ">📊 <span>ตาราง </span><b id="kpfN">0</b></button><button type="button" data-a="set" aria-label="ตั้งค่าอื่น">⚙️<span> ตั้งค่า</span></button><button type="button" data-a="cam" aria-label="มุมมอง">🎥<span> มุมมอง</span></button>' + (M ? (document.fullscreenEnabled || document.webkitFullscreenEnabled ? '<button type="button" data-a="fs" aria-label="ซ่อนแถบเบราว์เซอร์" title="ซ่อนแถบเบราว์เซอร์">⛶</button>' : '') + '<button type="button" data-a="menu" aria-label="เมนู">☰<span> เมนู</span></button>' : '<button type="button" data-a="clean" aria-label="ซ่อนปุ่ม">👁<span> ซ่อนปุ่ม</span></button><button type="button" class="x" data-a="x" aria-label="ออกจากเต็มจอ">✕<span> ออก</span></button>') + '</div>';
    bar = document.createElement('div'); bar.id = 'kpfBar'; bar.innerHTML = C.bar;
    var sh = document.createElement('button'); sh.id = 'kpfShow'; sh.type = 'button'; sh.textContent = '👁 แสดงปุ่ม'; sh.addEventListener('click', function(){ body('kpf-clean', false); layout(); });
    var cl = document.createElement('button'); cl.id = 'kpfClose'; cl.type = 'button'; cl.textContent = '✕'; cl.setAttribute('aria-label', 'ปิดแผง'); cl.addEventListener('click', function(){ drawer(''); tools(); });
    document.body.append(top_, sh, cl); (C.insets || C.kit ? tab : document.body).append(bar); head = $('#kpfHead'); holds(); pinSetup();
    chip = document.createElement('div'); chip.id = 'kpfChip'; chip.addEventListener('click', insClick); menu = document.createElement('div'); menu.id = 'kpfMenu'; document.body.append(chip, menu);
    menu.addEventListener('click', function(e){ var b = e.target.closest('[data-a]'); if (b) act(b.getAttribute('data-a')); });
    document.addEventListener('pointerdown', function(e){ if (on && !e.target.closest('#kpfMenu,[data-a="menu"]')) body('kpf-menu', false); }, true);
    bar.addEventListener('click', function(e){ var b = e.target.closest('[data-steps] button'); if (!b) return; var x = b.parentNode._l[[].indexOf.call(b.parentNode.children, b)]; if (x && x.go) { x.go(); tick(); } });
    $('#kpfHint').addEventListener('click', function(){ this.classList.toggle('full'); });
    top_.addEventListener('click', function(e){ var b = e.target.closest('[data-a]'); if (b) act(b.getAttribute('data-a')); });
    document.body.addEventListener('click', function(e){ if (on && e.target.closest('button')) e.target.closest('button').blur(); });   /* Space = นาฬิกา ไม่ใช่กดปุ่มเดิมซ้ำ */
    window.addEventListener('resize', function(){ if (on) aim(); });
    document.addEventListener('fullscreenchange', function(){ if (M) { if (on) layout(); } else if (!document.fullscreenElement && on) leave(); });
    document.addEventListener('keydown', function(e){ if (!on || e.key !== 'Escape') return; if (M) { drawer(''); body('kpf-menu', false); tools(); } else leave(); });
    if (M) { var pr = null; try { pr = localStorage.getItem('kpFull'); } catch (e) {} classic = /[?&]full=0/.test(location.search) || pr === '0' || !!navigator.webdriver; auto(); setInterval(auto, 250); }
    document.body.classList.remove('kpf-wait');
    window.KPFull = { enter: enter, leave: leave, open: drawer, big: setBig };
  }
  if (M && !navigator.webdriver && !/[?&]full=0/.test(location.search)) { var w0 = document.createElement('style'); w0.textContent = 'body.kpf-wait>*{opacity:0;animation:kpfW 0s 3s forwards}@keyframes kpfW{to{opacity:1}}'; document.head.appendChild(w0); document.body.classList.add('kpf-wait'); }   /* ไม่ให้เห็นหน้าแบบเดิมแวบหนึ่ง */
  if (document.readyState === 'complete') setTimeout(init, 0); else window.addEventListener('load', init);
})();
