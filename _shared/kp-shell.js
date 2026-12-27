/* ═══ KP Shell — ภาพทดลองเต็มหน้า ไม่มีแผงด้านข้าง (โหลดผ่าน kp-labmode.js · ไม่แตะฟิสิกส์/ค่าที่วัด) ═══
   ใช้กับแลปที่มีกล่องภาพ + แผงข้าง (.sim-layout > .sim-main + .sim-panel) บนจอกว้างกว่า 900px · จอแคบ/มือถือใช้แผงล่างเดิม (kp-mobile-panel.js)
   · บน = แถบเป้าหมาย 🎯 + ปุ่มเปิดแผง · บรรทัด 🧭 ตอนนี้ต้องทำอะไร (คัดลอกจาก #hint) · กลาง = ภาพ · ล่าง = ปุ่ม/ช่องบันทึกเดิมของแลป
   · แผงข้างเปิดด้วยปุ่ม ⚙️ ตั้งค่า / 📋 ตาราง / 📈 กราฟ / 🎯 ตรวจคำตอบ → ภาพหดหลบให้ ไม่บังการทดลอง · Esc หรือกดปุ่มเดิมซ้ำ = ปิด
   · โหมดสอนทำแลป และแท็บวิธีทดลอง/ทฤษฎี ใช้หน้าแบบเดิม แล้วกลับมาเอง
   แลปที่โครงต่าง: window.KP_SHELL={main:'.sim-left', panel:'.sim-right', view:'#id'} · ไม่ใช้: KP_SHELL=false · ปิดเพื่อเทียบ ?full=0
   แลปหลายฐาน/จัดเอง: KP_SHELL={pane:'.exp-panel' (กล่องของแต่ละฐาน), view:'.canvas-wrap', top:'แถบเลือกฐาน เหนือภาพ', bars:'แถบใต้ภาพเต็มความกว้าง', row:'ของที่เรียงต่อกันในแถวใต้ภาพ', hint:'.hint-box'}
     → ลำดับใต้ภาพตามลำดับใน selector · ของที่ไม่ได้ระบุทั้งหมดอยู่ในลิ้นชัก · สลับฐานแล้วจัดใหม่ให้เอง (ใช้ใน VPL01 1 43 · VPL02 38 42 43)
   แลปที่มี KP_FULL (13 35 60 108) ใช้ kp-full.js แทน · เบราว์เซอร์อัตโนมัติ (สคริปต์ถ่ายภาพ) ได้หน้าเดิม 
   ตัวเลือกหลักที่ยังอยู่แต่ในลิ้นชัก (กลุ่มปุ่มที่มีอันหนึ่ง active) → กล่องเลือก #kpxSel ใต้ภาพ ส่งต่อไปกดปุ่มจริง · ไม่ขึ้นซ้ำถ้ามีปุ่มเดียวกันใต้ภาพแล้ว · ปิดรายแลป KP_SHELL={sel:false}
   */
(function(){
  'use strict';
  var C = window.KP_SHELL || {}, D = document, B = D.body, tab = D.getElementById('tab-sim');
  var MULTI = '.exp-panel,.exp-pane,.sub-section';   /* หลายฐานที่มีภาพคนละชุด → ใช้หน้าแบบเดิม */
  function done(){ B.classList.remove('kpx-wait'); }
  if (window.KPShell || window.KP_SHELL === false || window.KP_FULL || !tab || navigator.webdriver || /[?&]full=0/.test(location.search)) return done();
  var main = tab.querySelector(C.main || '.sim-layout .sim-main'), panel = tab.querySelector(C.panel || '.sim-layout .sim-panel');
  var view = main && (C.view ? main.querySelector(C.view) : main.querySelector('#view3d,.view3d,.canvas-wrap'));
  var auto = !main || !panel || !view, parts = [], VQ = C.view || '#view3d,.view3d,.canvas-wrap,.canvas-box,.scene-wrap,#cvWrap';
  if (auto) {   /* แลปรุ่นเก่าที่โครงหน้าต่างกัน: สร้างกล่องภาพ + ลิ้นชักใหม่ แล้วย้ายของจริงเข้าไปตอนเปิดหน้าเต็ม (คืนที่เดิมตอนออก) */
    var fv = function(q){ return [].filter.call(tab.querySelectorAll(q), function(v){ return v.offsetHeight > 120 && v.querySelector('canvas,svg'); })[0]; }; view = !C.view && fv('#view3d,.view3d') || fv(VQ);
    if (!view || !C.pane && tab.querySelector(MULTI)) return done();
    main = D.createElement('div'); main.id = 'kpxMain'; panel = D.createElement('div'); panel.id = 'kpxPanel'; tab.append(main, panel);
  } else while (view.parentElement !== main) view = view.parentElement;
  /* แบ่งของรอบ ๆ ภาพ: แถบเตี้ยกว้าง = ปุ่มใต้ภาพ · ที่เหลือ (แผง ตาราง กราฟ) = ลิ้นชัก */
  var own = !!(C.pane || C.row || C.top), row = null, pane = null;
  function paneNow(){ return C.pane ? [].filter.call(tab.querySelectorAll(C.pane), function(p){ return getComputedStyle(p).display !== 'none'; })[0] || pane : null; }
  function compose(){
    var dk = tab.querySelector('.kpe-dock'); if (dk) dk.remove();
    var bars = [], rest = [], W = tab.offsetWidth, off = [];
    if (own) {
      pane = paneNow(); var S = pane || tab, nv = [].filter.call(S.querySelectorAll(C.view || VQ), function(v){ return v.querySelector('canvas,svg'); })[0];
      if (nv && nv !== view) { view.classList.remove('kpx-view'); if (ro) { ro.unobserve(view); ro.observe(nv); } view = nv; } view.classList.add('kpx-view');
      if (C.hint) { hintEl = S.querySelector(C.hint); hint.textContent = hint._h = hint.className = ''; } if (C.pane) off = [].filter.call(tab.querySelectorAll(C.pane), function(p){ return p !== pane; });
    }
    /* ของที่แลประบุเอง: เรียงตามลำดับใน selector */
    function take(q){ var o = []; (q || '').split(',').forEach(function(x){ x = x.trim(); if (x) [].forEach.call(tab.querySelectorAll(x), function(e){ if (o.indexOf(e) < 0 && !e.contains(view) && !off.some(function(p){ return p.contains(e); })) o.push(e); }); }); return o; }
    var T = own ? take(C.top) : [], R = own ? take(C.row) : []; if (own) bars = take(C.bars); var given = T.concat(R, bars);
    (function walk(e){ [].slice.call(e.children).forEach(function(c){
      if (c === view || c === main || c === panel || /^(SCRIPT|STYLE)$/.test(c.tagName) || c.matches('#kpSheet,.kpgoal,.kplm-tbtn.x') || off.indexOf(c) >= 0 || given.indexOf(c) >= 0) return;
      if (c.contains(view)) return walk(c);
      (!own && c.offsetHeight > 0 && c.offsetHeight < 112 && c.offsetWidth > W * .45 && c.querySelector('button,select,input') && !c.matches('.kp-spd-bar') || !own && C.bars && c.matches(C.bars) ? bars : rest).push(c); }); })(tab);
    function put(c, to){ var m = D.createComment('kpx'); c.before(m); to.appendChild(c); parts.push([m, c]); }
    T.forEach(function(c){ put(c, main); c.classList.add('kpx-pre'); }); put(view, main); bars.forEach(function(c){ put(c, main); });
    if (R.length) { row = row || el('div', 'kpxRow'); main.appendChild(row); R.forEach(function(c){ put(c, row); }); }
    rest.forEach(function(c){ put(c, panel); });
  }
  function decompose(){ var dk = tab.querySelector('.kpe-dock'); if (dk) dk.remove(); parts.reverse().forEach(function(q){ if (q[0].parentNode) q[0].replaceWith(q[1]); q[1].classList.remove('kpx-pre'); }); parts = []; if (row) row.remove(); }
  /* สลับฐานการทดลอง → คืนของฐานเดิม แล้วจัดของฐานใหม่ */
  function swap(){ if (!on || !C.pane) return; var p = paneNow(); if (!p || p === pane) return; putBack(); decompose(); compose(); btnN = -1; n0 = null; tKey = ''; gridKey = ''; if (sec) open(''); paint(); regather(); size(); setTimeout(function(){ if (on) { size(); fixRatio(); } }, 300); }

  var F = '"IBM Plex Sans Thai",sans-serif', PW = 'min(380px,40vw)';
  var st = D.createElement('style'); st.id = 'kpx-css'; st.textContent =
    'body.kpx{overflow:hidden!important}body.kpx .kp-topbar,body.kpx>header,body.kpx>nav,body.kpx>footer{display:none!important}' +
    'body.kpx .kpx-main{position:fixed!important;inset:0 0 0 0!important;z-index:900;box-sizing:border-box;width:auto!important;max-width:none!important;height:auto!important;max-height:none!important;margin:0!important;padding:8px 10px!important;gap:7px!important;background:#06090f;overflow-x:hidden;overflow-y:auto}' +
    'body.kpx .kpx-main:not(.kpx-grid){display:flex!important;flex-direction:column!important}body.kpx .kpx-main:not(.kpx-grid)>*{flex:none;margin-top:0!important;margin-bottom:0!important}' +
    'body.kpx .kpx-tight>.status-line{display:none!important}body.kpx .kpx-main>.readout-grid{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))!important}' +
    'body.kpx .kpx-main>.cap-note{display:none!important}' +
    'body.kpx .kpx-main:not(.kpx-grid)>.kpx-view{flex:1 0 var(--kpxV,300px)!important;height:auto!important;min-height:0!important;max-height:none!important}body.kpx .kpx-main.kpx-grid>.kpx-view{height:auto!important;min-height:300px!important;max-height:none!important}' +
    'body.kpx .kpx-main.kpx-duo{display:grid!important;grid-template-columns:minmax(0,3fr) minmax(0,2fr)!important}body.kpx .kpx-duo>*{grid-column:1/-1;order:3}body.kpx .kpx-duo>.kpe-dock{grid-column:1/-1!important}body.kpx .kpx-main>.obj-box{display:none!important}body.kpx .kpx-duo>#kpxTop,body.kpx .kpx-duo>#kpxHint,body.kpx .kpx-duo>.kpx-pre{order:0}body.kpx .kpx-duo>.kpx-view{grid-column:1;order:1;height:auto!important;min-height:0!important;max-height:none!important}body.kpx .kpx-duo>.kpx-diag{grid-column:2;order:2;margin:0!important;min-height:0;overflow:auto}' +
    'body.kpx-open .kpx-main{right:' + PW + '!important}' +
    'body.kpx .kpx-panel{position:fixed!important;top:0!important;right:0!important;bottom:0!important;left:auto!important;z-index:901;box-sizing:border-box;width:' + PW + '!important;height:auto!important;max-height:none!important;margin:0!important;padding:58px 12px 14px!important;overflow-y:auto!important;background:#0d1424;border:0!important;border-left:2px solid #38bdf8!important;visibility:hidden;transform:translateX(105%)}body.kpx-open .kpx-panel{visibility:visible;transform:none}' +
    '#kpxTop,#kpxHint,#kpxX{display:none}body.kpx #kpxTop{display:flex;align-items:flex-start;gap:8px;grid-column:1/-1}#kpxTop .kpgoal{flex:1 1 0;min-width:0;margin:0!important;padding:6px 12px}#kpxTop .kpgoal .q{flex-basis:220px}' +
    '#kpxTools{display:flex;flex-wrap:wrap;gap:6px;margin-left:auto;flex:none;justify-content:flex-end;max-width:46%}#kpxTools button{min-height:42px;padding:8px 12px;border-radius:10px;border:1px solid #475569;background:#13203a;color:#e2e8f0;font:700 .92rem/1.2 ' + F + ';cursor:pointer;white-space:nowrap}#kpxTools button:hover{border-color:#38bdf8}#kpxTools button.on{background:#38bdf8;border-color:#38bdf8;color:#06090f}#kpxTools .need{outline:3px solid #facc15;outline-offset:1px}#kpxTools b{font-family:"Share Tech Mono",monospace;color:#fde68a}#kpxTools .on b{color:#06090f}' +
    'body.kpx #kpxHint.show{display:block;grid-column:1/-1;padding:7px 13px;border-radius:10px;border:1.5px solid #38bdf8;background:#0a1a2e;color:#e0f2fe;font:600 1rem/1.45 ' + F + '}#kpxHint b,#kpxHint strong{color:#fde047}#kpxHint.warn{border-color:#facc15;color:#fef9c3}#kpxHint.ok{border-color:#34d399;color:#d1fae5}' +
    'body.kpx .kpx-panel .kpe-pin{display:none!important}body.kpx-open #kpxX{display:block;position:fixed;top:8px;right:12px;z-index:903;min-height:42px;padding:8px 14px;border-radius:10px;border:1px solid #ef4444;background:#7f1d1d;color:#fff;font:700 .92rem/1.2 ' + F + ';cursor:pointer}' +
    'body.kpx #predBtns .bar-label::before{content:"🤔 ทายก่อน: "}' +
    '#kpxMenu{position:fixed;right:12px;top:58px;z-index:945;display:none;flex-direction:column;gap:3px;min-width:240px;max-height:calc(100vh - 74px);overflow:auto;padding:8px;border-radius:14px;border:1.5px solid #38bdf8;background:#0d1626}body.kpx.kpx-menu #kpxMenu{display:flex}#kpxMenu button,#kpxMenu a{display:block;padding:11px 13px;border:0;border-radius:9px;background:none;color:#e2e8f0;font:600 .98rem/1.25 ' + F + ';text-align:left;text-decoration:none;cursor:pointer}#kpxMenu button:hover,#kpxMenu a:hover{background:#1e3352}#kpxMenu hr{width:100%;margin:3px 0;border:0;border-top:1px solid #334155}' +
    '#kpxPick{display:flex;flex-wrap:wrap;align-items:center;gap:6px 18px;grid-column:1/-1}#kpxPick .pk{display:flex;align-items:center;gap:8px;min-width:0}#kpxPick .pk[hidden]{display:none}#kpxPick .pk>span{font:600 .88rem/1.2 ' + F + ';color:#b6c2d3;white-space:nowrap}#kpxPick .pk>div:not(.hidden){display:flex!important;flex-wrap:wrap;width:auto!important;margin:0!important;gap:5px}#kpxPick .pk.go button{background:#15803d!important;color:#fff!important;border:0!important;border-radius:9px!important;font-weight:700}#kpxPick .pk button{width:auto!important;flex:none!important;min-height:38px;margin:0!important;padding:6px 13px!important;font-size:.88rem!important}body.kpx .kpx-hollow{display:none!important}' +
    'body.kpx .kpx-main>.rec-form{padding:7px 12px}body.kpx .kpx-main>.rec-form .rf-head{display:none}body.kpx .kpx-main>.rec-form .rf-row{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center}body.kpx .kpx-main>.rec-form .rf-f{display:flex;flex-direction:row;align-items:center;gap:8px;flex:0 1 auto;width:auto;padding:2px 0;border:0;background:none}body.kpx .kpx-main>.rec-form .rf-f small{display:none}body.kpx .kpx-main>.rec-form input[readonly]{min-width:150px}body.kpx .kpx-main>.rec-form .rf-btn{margin-left:auto;width:auto;min-height:42px;height:auto;align-self:center}body.kpx .kpx-main>.rec-form .rf-msg:empty{display:none}body.kpx .kpx-main:has(>.rec-form .rf-btn)>.actbar>#ab-rec{display:none!important}body.kpx .kpx-main>.actbar{padding:7px 9px}body.kpx .kpx-main>.status-line{padding:5px 11px}' +
    'body:not(.kpx) #kpxMain,body:not(.kpx) #kpxPanel{display:none}#kpxMain>.kpx-view{width:100%!important;margin:0!important;position:relative}#kpxMain>*{box-sizing:border-box;width:auto;max-width:none!important}#kpxPanel>*{box-sizing:border-box;width:100%!important;max-width:none!important;min-width:0!important;max-height:none!important;margin:0 0 10px!important}#kpxPanel [class*=grid]{grid-template-columns:repeat(auto-fit,minmax(130px,1fr))!important}#kpxPanel>[class*=grid],#kpxPanel>div>[class*=grid]:has(canvas,table){display:block!important}#kpxPanel canvas{max-width:100%}#kpxPanel table{max-width:100%;font-size:.8rem}' +
    '#kpxRow{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px}#kpxRow>*{flex:0 1 auto;box-sizing:border-box;width:auto!important;margin:0!important}' +
    'body.kpx .kpx-diag>.diag-head{font-size:0!important;flex-shrink:0;padding-top:4px;padding-bottom:4px}body.kpx .kpx-diag>.diag-head>*{font-size:.86rem}body.kpx .kpx-diag>.diag-head>#diagNote{display:none}#kpxPick #kpxSel{display:contents}' +
    '#kpxSel{display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;grid-column:1/-1}body:not(.kpx) #kpxSel{display:none}#kpxSel label{display:flex;align-items:center;gap:8px;min-width:0;font:600 .88rem/1.2 ' + F + ';color:#b6c2d3}#kpxSel span{white-space:nowrap}#kpxSel select{min-height:40px;max-width:260px;padding:6px 10px;border-radius:9px;border:1.5px solid #38bdf8;background:#13203a;color:#e2e8f0;font:700 .92rem/1.2 ' + F + ';cursor:pointer}' +
    'body.kpx .kpx-tight>.actbar{padding-top:5px;padding-bottom:5px}#kpxBack{margin-left:auto}body.kpx-na #kpxBack{display:none}';
  D.head.appendChild(st);

  var on = false, classic = false, hold = 0, sec = '', mark = null, gridKey = '', hintEl = D.getElementById('hint') || D.getElementById('hintBox') || (auto ? [].filter.call(tab.querySelectorAll('#stepHint,.hint-box'), function(h){ return h.offsetHeight > 0; })[0] : panel.querySelector('.hint-box'));
  try { classic = localStorage.getItem('kpFull') === '0'; } catch (e) {}
  function keep(v){ try { localStorage.setItem('kpFull', v); } catch (e) {} }
  function el(t, id, h){ var e = D.createElement(t); e.id = id; if (t === 'button') e.type = 'button'; if (h) e.innerHTML = h; return e; }
  function shownE(e){ return e.offsetWidth > 0 || e.offsetHeight > 0; }

  main.classList.add('kpx-main'); panel.classList.add('kpx-panel'); view.classList.add('kpx-view');
  var top_ = el('div', 'kpxTop', '<div id="kpxTools"></div>'), hint = el('div', 'kpxHint'), x = el('button', 'kpxX', '✕ ปิด'), menu = el('div', 'kpxMenu'), tools = top_.firstChild;
  main.prepend(top_, hint); B.append(x, menu); x.addEventListener('click', function(){ open(''); });

  /* ── ปุ่มเปิดแผง: ชี้ไปที่หัวข้อในแผงเดิมของแลป ── */
  function title(s){ var t = s.querySelector('.panel-title,h2,h3,h4,h5,[class*=title]'); return t ? t.textContent : ''; }
  function secs(){ if (auto) return [].filter.call(panel.querySelectorAll('div,section'), function(s){ return [].some.call(s.children, function(c){ return /^H[2-5]$/.test(c.tagName) || /title|ctrl-label/.test(c.className); }); }).concat(panel.querySelector('h2,h3,h4') ? [] : [panel]); var a = panel.querySelectorAll('.panel-section'); return a.length ? [].slice.call(a) : [].slice.call(panel.children); }
  function find(k){
    var S = secs().filter(function(s){ return !/(^|\s)hidden(\s|$)/.test(s.className) && getComputedStyle(s).display !== 'none'; });
    if (auto && k !== 'ans') { var q = [].filter.call(panel.querySelectorAll(k === 'tbl' ? 'table' : 'canvas'), function(t){ return t.offsetHeight > (k === 'tbl' ? 0 : 90); })[0]; return q && (S.filter(function(s){ return s.contains(q) && s !== panel; }).pop() || q.parentElement); }
    if (k === 'tbl') return S.filter(function(s){ return /ตาราง|ชุดข้อมูลที่บันทึก/.test(title(s)); })[0] || S.filter(function(s){ return s.querySelector('table'); })[0];
    if (k === 'gr') return S.filter(function(s){ return /กราฟ/.test(title(s)) && s.querySelector('canvas,svg'); })[0];
    if (k === 'ans') return S.filter(function(s){ return s.querySelector('input') && [].some.call(s.querySelectorAll('button'), function(b){ return /^\s*(✓|✔|🎯)?\s*ตรวจ/.test(b.textContent); }); })[0];
  }
  var KIND = [['set', '⚙️ ตั้งค่า'], ['tbl', '📋 ตาราง'], ['gr', '📈 กราฟ'], ['ans', '🎯 ตรวจคำตอบ'], ['menu', '☰ เมนู']], tKey = '', n0 = null;   /* n0 = แถวที่มีมาในตารางตั้งแต่แรก ไม่นับเป็นผลที่บันทึก */
  function rows(){ var s = find('tbl'); return s ? [].filter.call(s.querySelectorAll('tr'), function(r){ return r.querySelector('td') && /\d/.test(r.textContent) && !r.querySelector('td[colspan]'); }).length : 0; }
  function blank(){ var s = find('tbl'); return !!s && [].some.call(s.querySelectorAll('td input'), function(i){ return i.value === '' && !i.disabled && !i.readOnly && i.type !== 'checkbox'; }); }   /* มีช่องในตารางรอให้กรอก */
  function paintTools(){
    var n = rows(); if (n0 === null || n < n0) n0 = n; n -= n0; var h = KIND.filter(function(k){ return k[0] === 'set' || k[0] === 'menu' || find(k[0]); }).map(function(k){ return '<button type="button" data-k="' + k[0] + '"' + (sec === k[0] ? ' class="on" aria-expanded="true"' : k[0] === 'tbl' && blank() ? ' class="need"' : '') + '>' + k[1] + (k[0] === 'tbl' && n ? ' <b>' + n + '</b>' : '') + '</button>'; }).join('');
    if (h !== tKey) { tKey = h; tools.innerHTML = h; }
  }
  function open(k){
    sec = k === sec ? '' : k; B.classList.toggle('kpx-open', !!sec); B.classList.remove('kpx-menu'); paintTools(); size();
    setTimeout(function(){ if (on) { size(); fixRatio(); } }, 350); setTimeout(function(){ if (on) fixRatio(); }, 900);
    if (!sec) return; var s = sec === 'set' ? null : find(sec);
    if (s && s.classList.contains('kpe-fold')) { var h = s.querySelector('.kpe-h'); if (h) h.click(); }
    requestAnimationFrame(function(){ panel.scrollTop = s ? s.getBoundingClientRect().top - panel.getBoundingClientRect().top + panel.scrollTop - 58 : 0; window.dispatchEvent(new Event('resize')); });
  }
  tools.addEventListener('click', function(e){ var b = e.target.closest('[data-k]'); if (!b) return; var k = b.getAttribute('data-k'); if (k === 'menu') { fill(); B.classList.toggle('kpx-menu'); } else open(k); });

  /* ── ปุ่มเลือกของการทดลองที่อยู่ในแผง (เลือกสปริง · ชนิดกระจก …) → ย้ายของจริงมาไว้ใต้ภาพ แล้วคืนที่เดิมตอนออก ── */
  var pick = el('div', 'kpxPick'), taken = [], LIM = 16;
  function nrm(t){ return (t || '').replace(/[^\p{L}\p{M}\p{N}]/gu, ''); }
  function same(t, a){ if (!t) return false; var d = /^\d/.test(t) || /^\D?\d+\D?$/.test(a); return d ? t.replace(/\D/g, '') === a.replace(/\D/g, '') && t.replace(/\D/g, '') !== '' : t.length < 2 ? a.indexOf(t) === 0 : a.indexOf(t) >= 0 || a.length > 2 && t.indexOf(a) >= 0; }
  function gather(){
    if (C.pick === false || main.querySelector('#kpCbar')) return;   /* kpCbar = แถบปุ่มใต้ภาพที่แลปวาดเองครบแล้ว */
    var act = [].map.call(main.querySelectorAll('button'), function(b){ return b.closest('.viewbtns,.kpe-dock,#kpxTop,.sim-panel,.rec-form') ? '' : nrm(b.textContent); }).filter(Boolean), bars = !!main.querySelector('.actbar button,.bar3d button'), n = 0, seen = [];
    secs().forEach(function(s){
      if (s.querySelector('table,canvas') || /โหมด|ตาราง|กราฟ|ทาย|เฉลย|ตรวจ|แบบจำลอง|มุมมอง|แสดง/.test(title(s))) return;
      [].forEach.call(s.querySelectorAll('button'), function(b){
        var g = b.parentElement, bs = [].slice.call(g.children); if (seen.indexOf(g) >= 0) return; seen.push(g);
        if (g === s || /^(mode|mt|meter|spd|speed|zoom|log|graph|view|gr|xBtns|pred|mark|tab|rec|fps|show)/i.test(g.id) || !bs.every(function(q){ return q.tagName === 'BUTTON'; }) || bs.length > 7) return;
        var T = bs.map(function(q){ return nrm(q.textContent); }), all = T.join(' '), ch = bs.length > 1 && bs.some(function(q){ return q.classList.contains('active'); });
        if (/CSV|บันทึก|จดค่า|เฉลย|ตรวจ|รีเซ|สุ่ม|ความเร็ว/.test(all)) return;
        if (!ch && (bars || bs.every(function(q){ return /^[^\p{L}\d]*\d/u.test(q.textContent.trim()) || !nrm(q.textContent); }))) return;   /* ปุ่มขยับค่าทีละน้อยคงอยู่ในแผง */
        if (T.filter(function(t){ return act.some(function(a){ return same(t, a); }); }).length) return;   /* มีปุ่มเดียวกันใต้ภาพแล้ว */
        if (n + bs.length > LIM) return; n += bs.length;
        var tt = s.querySelector('.panel-title,h3,h4'), nm = (tt && tt.firstChild ? tt.firstChild.textContent : '').replace(/[(·—:].*$/, '').trim(), w = el('div', ''), l = el('span', ''), m = D.createComment('kpx'); w.removeAttribute('id'); l.removeAttribute('id');
        if (taken.some(function(q){ return q.s === s; })) { var pv = g.previousSibling; while (pv && !pv.textContent.trim()) pv = pv.previousSibling; nm = pv && pv.nodeType !== 8 && !(pv.querySelector && pv.querySelector('button,input')) ? pv.textContent.replace(/[(—:].*$/, '').trim() : ''; if (nm.length > 34) nm = ''; } w.className = 'pk'; l.textContent = nm.slice(0, 26); if (nm) w.appendChild(l); g.before(m); w.appendChild(g); pick.appendChild(w); taken.push({ m: m, g: g, w: w, s: s });
      }); });
    /* ปุ่มเริ่มการทดลองที่อยู่ปนกับของอื่นในแผง */
    if (!bars) [].filter.call(panel.querySelectorAll('button'), function(b){ var t = nrm(b.textContent); return shownE(b) && !b.closest('table,#modeBtns') && !b.matches('.kpe-st,.kpe-tg,.kplm-tbtn') && (/^\s*▶/.test(b.textContent) && t.length > 1 || /^(เริ่ม|ปล่อย|ยิง|เผา|หมุน|ปั่น|เปิด|ทดลอง)/.test(t)) && !/อัตโนมัติ|Auto|ซ้ำ|ใหม่|เฉลย/.test(b.textContent) && !act.some(function(a){ return same(t, a); }); }).slice(0, 3).forEach(function(b){
      var m = D.createComment('kpx'), w = D.createElement('div'); w.className = 'pk go'; b.before(m); w.appendChild(b); pick.appendChild(w); taken.push({ m: m, g: b, w: w, s: b.closest('.panel-section') || m.parentNode }); });
    taken.forEach(function(q){ if (!auto && !q.s.querySelector('button:not(.kpe-st),input,select,.lcd,.readout-grid')) q.s.classList.add('kpx-hollow'); });
    if (taken.length) view.after(pick);
  }
  function outForm(){ var f = !rf && diag && main.classList.contains('kpx-duo') && diag.querySelector('.rec-form'); if (!f) return; rf = { e: f, m: D.createComment('kpx') }; f.before(rf.m); diag.after(f); size(); }
  var rf = null;   /* ช่องบันทึกที่อยู่ในกล่องแผนภาพ → ย้ายมาเป็นแถวเต็มใต้ภาพ */
  function putBack(){ taken.forEach(function(q){ if (q.m.parentNode) q.m.replaceWith(q.g); q.s.classList.remove('kpx-hollow'); }); taken = []; pick.textContent = ''; pick.remove(); if (rf) { rf.m.replaceWith(rf.e); rf = null; } }
  function syncPick(){ taken.forEach(function(q){ var h = /(^|\s)hidden(\s|$)/.test(q.s.className) || q.s.style.display === 'none' || q.s.hidden || getComputedStyle(q.g).display === 'none'; if (q.w.hidden !== h) q.w.hidden = h; }); }

  /* ── ตัวเลือกหลักที่ยังอยู่แต่ในแผง (วัสดุ · เลเซอร์ · รูปแบบวงจร · ตอนการทดลอง …) → กล่องเลือกแถวเดียวใต้ภาพ ส่งต่อไปกดปุ่มจริง ── */
  var selRow = el('div', 'kpxSel'), sels = [], selKey = '';
  function txt(b){ return [].map.call(b.childNodes, function(c){ return c.textContent.trim(); }).filter(Boolean).join(' ').replace(/\s+/g, ' '); }
  function off(e){ for (var q = e; q && q !== panel; q = q.parentElement) if (getComputedStyle(q).display === 'none' && !(q.parentElement && q.parentElement.closest('.kpe-fold'))) return true; return false; }
  function core(t){ return (nrm(t).match(/[\p{L}\p{M}]{3,}/u) || [''])[0].slice(0, 6); }
  function groups(){
    if (C.sel === false || C.pane) return [];
    var act = [].filter.call(main.querySelectorAll('button'), function(b){ return shownE(b) && !b.closest('.viewbtns,#kpxTop,.rec-form,#kpxSel'); }).map(function(b){ return b.textContent; }), out = [], seen = [], bar = window.__kpBar && __kpBar.items ? __kpBar.items().map(function(q){ return q.b; }) : [];   /* bar = ปุ่มที่แลปวาดเองใน #kpCbar */
    [].forEach.call(panel.querySelectorAll('button.active,button.on,button.sel,button.selected'), function(b){
      var g = b.parentElement; if (seen.indexOf(g) >= 0) return; seen.push(g);
      var bs = [].filter.call(g.children, function(q){ return q.tagName === 'BUTTON'; }), s = b.closest('.panel-section') || g.parentElement, all = bs.map(function(q){ return q.textContent; }).join(' ');
      if (bs.length < 2 || bs.length > 14 || b.closest('table,.kpe-pin') || /^(meter|spd|speed|zoom|log|graph|view|gr|xBtns|pred|mark|tab|rec|fps|show|vec)/i.test(g.id) || bs.filter(function(q){ return bar.indexOf(q) >= 0; }).length > 1 || /อัตโนมัติ|Auto|เอง\s*\(|บันทึกเอง|วัดค่าเอง|CSV|เฉลย|×\d/.test(all) || !/^mode/i.test(g.id || g.className) && /โหมด|ตาราง|กราฟ|ทาย|เฉลย|ตรวจ|แบบจำลอง|มุมมอง|แสดง|เครื่องมือวัด/.test(title(s))) return;
      if (bs.filter(function(q){ return q.classList.contains(b.className.match(/\b(active|on|sel|selected)\b/)[0]); }).length > 1 || off(g)) return;   /* เลือกได้หลายอันพร้อมกัน ไม่ใช่ตัวเลือก */
      var hit = bs.filter(function(q){ var t = nrm(q.textContent); return act.some(function(a){ a = nrm(a); return a && same(t, a); }); }).length, c = core(b.textContent), num = (b.textContent.match(/\d[\d.]*/) || [''])[0];
      if (hit >= Math.min(2, bs.length) || act.some(function(a){ return c ? nrm(a).indexOf(c) >= 0 : num && (a.match(/\d[\d.]*/g) || []).indexOf(num) >= 0; })) return;
      var tt = s.querySelector('.panel-title,h3,h4'), pv = g.previousElementSibling, nm = pv && pv !== tt && pv.tagName !== 'BUTTON' && !pv.querySelector('button,input,select,canvas') ? pv.textContent : ''; if (!nm.trim() || nm.trim().length > 40) nm = tt && !out.some(function(o){ return o.s === s; }) ? tt.textContent : '';
      nm = nm.replace(/[(·—:].*$/, '').replace(/[\s+]+$/, '').trim(); if (nm.length > 34) nm = nm.slice(0, 34).replace(/\s\S*$/, ''); out.push({ s: s, g: g, bs: bs, nm: nrm(nm) ? nm : '' });
    });
    return out;
  }
  function cur(o){ for (var i = 0; i < o.bs.length; i++) if (/\b(active|on|sel|selected)\b/.test(o.bs[i].className)) return i; return -1; }
  function syncSel(){
    if (!on) return; var G = groups(), key = G.map(function(o){ return o.nm + '|' + o.bs.map(function(b){ return txt(b) + (b.disabled ? '-' : ''); }).join('|'); }).join('#');
    if (key !== selKey) { selKey = key; selRow.textContent = ''; sels = G.map(function(o){ var l = D.createElement('label'), n = D.createElement('span'), q = D.createElement('select'); n.textContent = o.nm; n.hidden = !o.nm; q.setAttribute('aria-label', o.nm || 'เลือก'); o.bs.forEach(function(b, i){ var p = D.createElement('option'); p.value = i; p.textContent = txt(b); p.disabled = b.disabled; q.appendChild(p); });
        q.addEventListener('change', function(){ var b = o.bs[+q.value]; if (b) b.click(); setTimeout(function(){ syncSel(); size(); }, 80); }); l.append(n, q); selRow.appendChild(l); o.q = q; return o; });
      if (!G.length) selRow.remove(); size(); }
    if (G.length) { var inP = pick.parentNode && pick.offsetWidth > 0; if (inP ? selRow.parentNode !== pick : selRow.parentNode !== main) { if (inP) pick.appendChild(selRow); else if (diag && main.classList.contains('kpx-duo')) (diag.compareDocumentPosition(view) & 4 ? view : diag).after(selRow); else view.after(selRow); size(); } }
    sels.forEach(function(o, i){ o.bs = G[i].bs; });   /* แลปที่วาดปุ่มใหม่ทุกครั้ง → ชี้ไปปุ่มชุดล่าสุด */
    sels.forEach(function(o){ var i = cur(o); if (D.activeElement !== o.q && +o.q.value !== i || o.q.value === '') o.q.value = i; });
  }

  /* ── เมนู ── */
  function tabs(){ return [].filter.call(D.querySelectorAll('nav button[onclick*="showTab("]'), function(b){ return !/showTab\(\s*['"]sim['"]/.test(b.getAttribute('onclick')); }); }
  function fill(){
    var li = false; try { li = typeof showModal === 'function' && !(typeof currentUser !== 'undefined' && currentUser); } catch (e) {}
    menu.innerHTML = tabs().map(function(b, i){ return '<button type="button" data-a="tab' + i + '">' + b.textContent.trim() + '</button>'; }).join('') +
      (D.querySelector('.kplm-tbtn') ? '<button type="button" data-a="tut">🎓 โหมดสอนทำแลป</button>' : '') + '<hr>' + (li ? '<button type="button" data-a="login">🔑 เข้าสู่ระบบ</button>' : '') +
      (D.fullscreenEnabled || D.webkitFullscreenEnabled ? '<button type="button" data-a="fs">⛶ ซ่อนแถบเบราว์เซอร์</button>' : '') + '<button type="button" data-a="old">🗂 ใช้หน้าแบบเดิม</button><a href="https://lab.kpscience.com/virtual-lab.html">🏠 แลปทั้งหมด</a>';
  }
  menu.addEventListener('click', function(e){
    var b = e.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a'); B.classList.remove('kpx-menu');
    if (a === 'login') showModal();
    if (a === 'fs') { var r = D.documentElement, q = r.requestFullscreen || r.webkitRequestFullscreen; if (D.fullscreenElement) D.exitFullscreen(); else try { var p = q.call(r); if (p && p.catch) p.catch(function(){}); } catch (e2) {} }
    if (a === 'old') { classic = true; keep('0'); leave(); }
    if (a === 'tut') { hold = Date.now() + 1500; leave(); D.querySelector('.kplm-tbtn').click(); }
    if (a.slice(0, 3) === 'tab') { var n = tabs()[+a.slice(3)]; leave(); if (n) n.click(); }
  });
  D.addEventListener('pointerdown', function(e){ if (!e.target.closest('#kpxMenu,[data-k="menu"]')) B.classList.remove('kpx-menu'); }, true);
  D.addEventListener('keydown', function(e){ if (on && e.key === 'Escape') { B.classList.remove('kpx-menu'); if (sec) open(''); } });
  var nav = D.querySelector('nav button[onclick*="showTab("]');
  if (nav) { var bk = el('button', 'kpxBack', '⛶ ภาพเต็มหน้า'); bk.addEventListener('click', function(){ var s = D.querySelector('nav button[onclick*="showTab(\'sim\'"]'); if (s) s.click(); classic = false; keep('1'); tick(); }); nav.parentNode.appendChild(bk); }

  /* ── ขนาด ── */
  function kids(){ return [].filter.call(main.children, shownE); }
  /* แผนภาพ/จอเครื่องวัดใต้ภาพ → วางข้างภาพ จะได้เห็นพร้อมกันโดยไม่ต้องเลื่อน */
  var diag = main.querySelector(':scope>.diag-wrap');
  if (!auto) [].some.call(main.children, function(c){ if (c === view) return true; c.classList.add('kpx-pre'); });
  function duo(){ if (!diag) return; var d = shownE(diag) && !diag.classList.contains('kpe-fold'); diag.classList.toggle('kpx-diag', d); if (main.classList.contains('kpx-duo') !== d || main.classList.contains('kpx-grid') !== d) { main.classList.toggle('kpx-duo', d); main.classList.toggle('kpx-grid', d); gridKey = ''; if (!d) main.style.gridTemplateRows = main.style.alignContent = ''; } }
  var isGrid = false;
  function gridRows(){ duo();   /* แลปที่ภาพ 3D คู่กับแผนภาพ (grid 2 คอลัมน์): แถวของภาพยืดเต็มที่ที่เหลือ */
    if (!main.classList.contains('kpx-grid')) return; var k = kids(), key = k.map(function(c){ return (c.id || c.className) + c.offsetWidth; }).join(); if (key === gridKey) return; gridKey = key;
    main.style.gridTemplateRows = ''; main.style.alignContent = 'start'; var t = []; k.forEach(function(c){ var y = Math.round(c.getBoundingClientRect().top); if (!t.some(function(z){ return Math.abs(z - y) < 5; })) t.push(y); }); t.sort(function(a, b){ return a - b; });
    var vy = view.getBoundingClientRect().top; main.style.alignContent = 'stretch'; main.style.gridTemplateRows = t.map(function(y){ return Math.abs(y - vy) < 6 ? 'minmax(300px,1fr)' : 'auto'; }).join(' ');
  }
  function setV(v){ main.style.setProperty('--kpxV', v + 'px'); }
  function size(){ var v = Math.max(280, Math.round(innerHeight * .42)); setV(v); main.classList.remove('kpx-tight'); gridKey = ''; gridRows();
    if (!main.classList.contains('kpx-grid')) { var ov = main.scrollHeight - main.clientHeight; if (ov > 2) setV(Math.max(230, v - ov)); main.classList.toggle('kpx-tight', ov > 2 && main.scrollHeight - main.clientHeight > 2); }   /* ของใต้ภาพเยอะ → ย่อภาพให้ปุ่มทุกปุ่มอยู่ในจอ */
    window.dispatchEvent(new Event('resize')); clearTimeout(fdT); fdT = setTimeout(fitDiag, 220); }
  /* แผนภาพข้างภาพสูงเกินช่อง → ย่อตามสัดส่วนให้เห็นครบโดยไม่ต้องเลื่อน (เฉพาะแผนภาพที่สูงตามความกว้าง) */
  var fdT = 0, fdK = '';
  function fitDiag(){ if (!on || !diag || !main.classList.contains('kpx-duo')) return; var k = diag.offsetWidth + 'x' + diag.clientHeight; if (k === fdK) return; fdK = k;
    function pad(v){ diag.style.paddingLeft = diag.style.paddingRight = v; window.dispatchEvent(new Event('resize')); } pad('');
    setTimeout(function(){ var ov = diag.scrollHeight - diag.clientHeight; if (ov < 6) return; pad(Math.min(diag.offsetWidth * .2, ov * .56 + 8) + 'px');
      setTimeout(function(){ if (ov - (diag.scrollHeight - diag.clientHeight) < ov * .5) pad(''); }, 200); }, 120); }
  /* บางแลปตั้งขนาดภาพเองหลังเราจัดหน้า → ภาพยืด: ขยับกล่องเล็กน้อย ให้ตัวจับขนาดของแลปทำงานใหม่ */
  function fixRatio(){
    var bad = [].some.call(view.querySelectorAll('canvas'), function(c){ return c.offsetHeight > 150 && c.width > 50 && Math.abs(c.width / c.height / (c.offsetWidth / c.offsetHeight) - 1) > .03; });
    window.dispatchEvent(new Event('resize')); if (!bad) return;
    view.style.marginBottom = '14px'; setTimeout(function(){ view.style.marginBottom = ''; window.dispatchEvent(new Event('resize')); }, 120);
  }
  var btnN = -1;
  function regather(){   /* แถบปุ่มใต้ภาพของบางแลปสร้างทีหลัง → เลือกปุ่มใหม่ไม่ให้ซ้ำกัน */
    if (!on) return; var n = [].filter.call(main.querySelectorAll('button'), function(b){ return !b.closest('#kpxPick,#kpxTop,.kpe-dock,.viewbtns'); }).length + (main.querySelector('#kpCbar') ? 1000 : 0); if (n === btnN) return; btnN = n; putBack(); gather(); size(); }


  function enter(){
    if (on) return; on = true; window.scrollTo(0, 0); if (auto) compose(); isGrid = !auto && /grid/.test(getComputedStyle(main).display); main.classList.toggle('kpx-grid', isGrid); B.classList.add('kpx'); gridKey = ''; gather();
    paint(); size(); setTimeout(size, 250); setTimeout(function(){ if (!sec) n0 = null; }, 400); btnN = -1; [500, 1500, 3000].forEach(function(t){ setTimeout(function(){ if (!on) return; regather(); fixRatio(); }, t); });
  }
  function leave(){
    if (!on) return; on = false; sec = ''; putBack(); selKey = ''; sels = []; selRow.remove(); if (auto) setTimeout(function(){ window.dispatchEvent(new Event('resize')); }, 300); ['kpx', 'kpx-open', 'kpx-menu'].forEach(function(c){ B.classList.remove(c); }); main.classList.remove('kpx-duo', 'kpx-grid'); if (diag) { diag.classList.remove('kpx-diag'); diag.style.paddingLeft = diag.style.paddingRight = ''; fdK = ''; } main.style.gridTemplateRows = main.style.alignContent = '';
    if (mark && mark.parentNode) { var g = top_.querySelector('.kpgoal'); if (g) mark.replaceWith(g); else mark.remove(); } mark = null;
    if (auto) decompose(); window.dispatchEvent(new Event('resize'));
  }
  function paint(){
    var g = D.querySelector('.kpgoal'); if (g && g.parentNode !== top_) { if (mark) mark.remove(); mark = D.createComment('kpgoal'); g.before(mark); top_.prepend(g); }
    if (hintEl) { var h = hintEl.innerHTML.replace(/<(\w+)[^>]*>[^<ก-๙]*คำแนะนำ\s*<\/\1>/, '').replace(/<br\s*\/?>/gi, ' · ').replace(/\sid="[^"]*"/g, ''), t = hintEl.textContent.trim(); if (hint._h !== h) { hint._h = h; hint.innerHTML = '🧭 ' + h; }
      if (getComputedStyle(hintEl).display === 'none' || /(^|\s)hidden(\s|$)/.test(hintEl.className) || /^[^ก-๙A-Za-z]*(เคล็ดลับ|คำใบ้|เฉลย|ข้อมูลเฉลย)/.test(t)) t = '';   /* กล่องที่แลปซ่อนไว้ (เช่นเฉลย) หรือไม่ใช่ขั้นตอน → ไม่แสดง */
      if (!t) hint._h = hint.textContent = '';
      var c = (t ? 'show ' : '') + (/\bwarn\b/.test(hintEl.className) ? 'warn' : /\bok\b/.test(hintEl.className) ? 'ok' : ''); if (hint.className !== c) hint.className = c; }
    syncPick(); syncSel(); paintTools(); gridRows(); outForm();
  }
  function fits(){ return !classic && innerWidth > 900 && Date.now() > hold && !B.classList.contains('kp-m-on') && !D.getElementById('kplm-tip') && (!tab.classList.contains('tab-section') || tab.classList.contains('active')); }
  function tick(){ if (D.hidden) return; B.classList.toggle('kpx-na', innerWidth <= 900 || B.classList.contains('kp-m-on')); if (fits()) { if (on) { swap(); paint(); } else enter(); } else leave(); }
  new MutationObserver(function(m){ if (on && D.getElementById('kplm-tip')) leave(); }).observe(B, { childList: true });
  window.addEventListener('resize', function(e){ if (e.isTrusted) setTimeout(function(){ tick(); if (on) size(); }, 0); });
  /* กล่องภาพเปลี่ยนขนาดเมื่อไร (แถบล่างเพิ่ม/หาย) → บอกแลปให้วาดใหม่ให้พอดี */
  var vk = '', ro = null; if (window.ResizeObserver) (ro = new ResizeObserver(function(){ if (!on) return; var k = view.clientWidth + 'x' + view.clientHeight; if (k !== vk) { vk = k; requestAnimationFrame(function(){ window.dispatchEvent(new Event('resize')); }); } })).observe(view);
  if (C.pane) D.addEventListener('click', function(){ setTimeout(swap, 0); });
  window.KPShell = { open: open, enter: function(){ classic = false; tick(); }, leave: function(){ classic = true; leave(); }, on: function(){ return on; } };
  tick(); done(); setInterval(tick, 250); window.addEventListener('load', function(){ if (on) setTimeout(size, 100); });
})();
