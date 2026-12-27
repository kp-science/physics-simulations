/* ═══ KP Easy — ทำให้แลปใช้ง่ายขึ้น (โหลดอัตโนมัติจาก kp-labmode.js · ไม่แตะฟิสิกส์/ค่าที่วัด) ═══
   1) ปุ่ม − + ข้างแถบเลื่อนทุกอัน: ขยับทีละ step · กดค้างได้ (แถบที่แคบเกินไปจะไม่ใส่)
   2) แบบง่าย (ค่าเริ่มต้น): พับแผงเสริม (กราฟ · ค่าจากแบบจำลอง · ผลการทาย · ตรวจคำตอบ) เหลือชื่อ แตะเพื่อเปิด
      · พับเพิ่มเองได้ด้วย data-easy-fold บน element (ลูกตัวแรก = หัวข้อ) · ห้ามพับด้วย data-easy-keep
      · โหมดอัตโนมัติ / โหมดสอน / จอมือถือ → เปิดแผงให้ครบ
   3) กล่อง 🧭 ตอนนี้ต้องทำอะไร ค้างอยู่บนสุดของแผงขวา และปุ่มที่คำแนะนำพูดถึงมีกรอบเหลือง (เมื่อชี้ได้ปุ่มเดียวชัดเจน)
   4) แถบใต้ภาพ (.kpe-dock): แลปที่ค่าหลัก/ปุ่มบันทึกอยู่ห่างจากภาพ → ดึงแถบเลื่อนหลัก ≤ 3 ตัว + ปุ่มขั้นถัดไป + ปุ่มบันทึก มาชิดใต้ภาพ
      · เป็นตัวแทน (ส่ง event ไปที่ของเดิม ซึ่งซ่อนไว้ในแผง) · ค่าอื่นคงอยู่ในแผง · เลือกเอง/ปิด: window.KP_DOCK={sl:['id',…], no:['id ที่ไม่เอา'], names:{id:'ชื่อที่แสดง'}, wide:true (วางใต้ภาพทั้งแถว), norec:true (ปุ่มบันทึกอยู่ข้างภาพแล้ว), skip:true, view:'#id'}
      · "แสดงเครื่องมือทั้งหมด" / โหมดสอน → ของเดิมกลับมาแสดง
   ปิดทั้งหมด (ดีบัก): ?easy=0 · สคริปต์ถ่ายภาพ (webdriver) เห็นแผงครบเสมอ */
(function(){
  if (window.KPEasy) return;
  var tab = document.getElementById('tab-sim');
  if (!tab || /[?&]easy=0/.test(location.search)) return;
  var KEY = 'kpEasy', on = true;
  try { on = localStorage.getItem(KEY) !== '0'; } catch (e) {}
  if (navigator.webdriver) on = false;
  var FOLD = /กราฟ|ค่าจากแบบจำลอง|ผลการทาย|ตรวจคำตอบ/;

  var st = document.createElement('style'); st.id = 'kpe-css';
  st.textContent =
    '.kpe-st{flex:none;width:30px;height:30px;padding:0;margin:0;border-radius:7px;border:1px solid rgba(148,163,184,.5);background:rgba(56,189,248,.12);color:inherit;font:700 1.1rem/1 "IBM Plex Sans Thai",sans-serif;cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none}' +
    '.kpe-st:hover{border-color:#38bdf8}.kpe-st:active{background:#38bdf8;color:#06090f}' +
    '@media(pointer:coarse){.kpe-st{width:36px;height:38px}}' +
    '.kpe-st.sm{width:24px;height:28px}' +
    '.kpe-2{row-gap:2px!important;margin-bottom:8px}' +
    '.kpe-on .kpe-h{cursor:pointer;user-select:none;-webkit-user-select:none}' +
    '.kpe-on .kpe-h::after{content:"▾ พับ";float:right;margin-left:8px;font:500 .72rem/1.6 "IBM Plex Sans Thai",sans-serif;color:#94a3b8}' +
    '.kpe-on .kpe-fold>.kpe-h::after{content:"▸ เปิดดู"}' +
    '.kpe-fold{max-height:40px!important;min-height:0!important;overflow:hidden!important;flex-shrink:0!important}' +
    '.kpe-fold>.kpe-h{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:24px!important}' +
    '.kpe-tg{display:block;width:100%;margin-top:8px;padding:6px 8px;border:0;background:none;color:#94a3b8;font:500 .78rem/1.3 "IBM Plex Sans Thai",sans-serif;text-decoration:underline;cursor:pointer}' +
    '.kpe-next{outline:3px solid #facc15!important;outline-offset:2px;animation:kpeP 1.4s ease-in-out infinite}' +
    '@keyframes kpeP{50%{outline-color:rgba(250,204,21,.35)}}' +
    '@media(prefers-reduced-motion:reduce){.kpe-next{animation:none}}' +
    '@media(min-width:901px){.kpe-on .kpe-pin{position:sticky;top:-12px;z-index:6;box-shadow:0 8px 18px rgba(0,0,0,.35);flex-shrink:0}}';
  st.textContent +=
    '.kpe-dock{position:sticky;bottom:0;z-index:7;box-sizing:border-box;display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;margin:8px 0;padding:8px 12px;border:1px solid rgba(56,189,248,.45);border-radius:10px;background:#0f1a2e;color:#e2e8f0;font:600 .9rem/1.25 "IBM Plex Sans Thai",sans-serif}' +
    '.kpe-dock[hidden]{display:none}.kpe-dr{display:flex;align-items:center;gap:7px;flex:1 1 250px;min-width:0;max-width:460px}' +
    '.kpe-dr .n{flex:0 1 auto;max-width:42%;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}' +
    '.kpe-dr input{flex:1 1 60px;min-width:44px;width:auto;height:30px;margin:0;accent-color:#38bdf8}' +
    '.kpe-dr .v{flex:none;min-width:44px;text-align:right;font:700 1rem "Share Tech Mono","IBM Plex Sans Thai",monospace;color:#34d399;white-space:nowrap}' +
    '.kpe-db{display:flex;gap:8px;margin-left:auto;flex-wrap:wrap;justify-content:flex-end}' +
    '.kpe-db button{padding:9px 14px;border:0;border-radius:9px;background:#1d4ed8;color:#fff;font:700 .95rem/1.2 "IBM Plex Sans Thai",sans-serif;cursor:pointer}' +
    '.kpe-db button.rec{background:#15803d}.kpe-db button:disabled{opacity:.45;cursor:default}' +
    '.kpe-dm{flex-basis:100%;font-size:.84rem;color:#4ade80}.kpe-dm:empty{display:none}' +
    '.kpe-on .kpe-docked{display:none!important}.kpe-on .kpe-empty{height:0!important;min-height:0!important;padding:0!important;margin:0!important;border:0!important;overflow:hidden!important;opacity:0}' +
    '@media(min-width:901px){body.kpe-c header{padding-top:6px!important;padding-bottom:6px!important;flex-wrap:nowrap!important}body.kpe-c header>div{min-width:0}body.kpe-c header .icon{font-size:1.4rem!important}' +
    'body.kpe-c header p{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}body.kpe-c header .badge{flex:none;margin-left:0}body.kpe-c header>div+.badge{margin-left:auto}' +
    'body.kpe-c nav:not(.kp-topbar){padding-top:6px!important;padding-bottom:6px!important}.kpe-on .kpe-tb{width:auto!important;flex:none;display:inline-block;margin:4px 8px!important}}' +
    '@media(max-width:900px){.kpe-dock{position:static}body.kpe-c header{padding:8px 14px!important;gap:8px!important;flex-wrap:nowrap!important}body.kpe-c header p,body.kpe-c header .badge{display:none!important}body.kpe-c header h1{font-size:1rem!important;line-height:1.35!important}body.kpe-c header .icon{font-size:1.2rem!important}}@media(max-width:700px){.kpe-dock{gap:4px 10px;padding:6px 10px}.kpe-dr{flex-basis:100%;max-width:none}.kpe-db{width:100%}.kpe-db button{flex:1}}';
  document.head.appendChild(st);

  /* ── 1) ปุ่ม − + ── */
  function stepBtn(sl, dir){
    var b = document.createElement('button'), tm = 0; b.type = 'button'; b.className = 'kpe-st'; b.textContent = dir < 0 ? '−' : '+';
    b.setAttribute('aria-label', dir < 0 ? 'ลดค่า' : 'เพิ่มค่า');
    function go(){
      if (sl.disabled) return;
      var mn = +sl.min || 0, mx = sl.max === '' ? 100 : +sl.max, s = parseFloat(sl.step); if (!(s > 0)) s = (mx - mn) / 100;
      var n = Math.max(1, Math.round((mx - mn) / s / 400)), o = sl.value;   /* แถบที่ละเอียดมาก: ก้าวใหญ่ขึ้นให้เห็นผล */
      sl.value = +sl.value + dir * s * n; if (sl.value !== o) sl.dispatchEvent(new Event('input', { bubbles: true }));
    }
    function stop(){ if (!tm) return; clearTimeout(tm); tm = 0; sl.dispatchEvent(new Event('change', { bubbles: true })); }
    function rep(){ go(); tm = setTimeout(rep, 90); }
    b.addEventListener('pointerdown', function(e){ if (e.button) return; stop(); go(); tm = setTimeout(rep, 400); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function(k){ b.addEventListener(k, stop); });
    window.addEventListener('blur', stop);
    b.addEventListener('click', function(e){ e.preventDefault(); if (e.detail === 0) { go(); sl.dispatchEvent(new Event('change', { bubbles: true })); } });
    b.addEventListener('contextmenu', function(e){ e.preventDefault(); });
    return b;
  }
  function steps(){
    tab.querySelectorAll('input[type="range"]:not([data-kpe])').forEach(function(sl){
      if (!sl.offsetWidth) return;   /* ยังซ่อนอยู่ → รอให้แสดงก่อนจึงวัดความกว้างได้ */
      sl.setAttribute('data-kpe', '1');
      if (getComputedStyle(sl).writingMode.indexOf('vertical') === 0 || sl.offsetHeight > sl.offsetWidth) return;
      var row = sl.parentElement, cs = getComputedStyle(row), flex = cs.display.indexOf('flex') >= 0 && cs.flexDirection.indexOf('row') === 0,
        h0 = row.offsetHeight, w0 = row.scrollWidth, a = stepBtn(sl, -1), b = stepBtn(sl, 1), w = null, old = sl.style.cssText;
      if (flex) { sl.before(a); sl.after(b); }
      else {   /* แถวแบบ grid / block → ห่อแถบกับปุ่มไว้ในช่องเดิมของแถบ */
        var sc = getComputedStyle(sl), wd = sl.offsetWidth, grid = cs.display.indexOf('grid') >= 0;
        w = document.createElement('div'); w.className = 'kpe-w';
        w.style.cssText = 'display:flex;align-items:center;gap:6px;min-width:0;box-sizing:border-box;' + (grid ? 'grid-column:' + sc.gridColumnStart + '/' + sc.gridColumnEnd + ';' : 'width:' + (wd >= row.clientWidth * 0.9 ? '100%' : wd + 'px') + ';margin:' + sc.marginTop + ' 0 ' + sc.marginBottom + ';' + (sc.display.indexOf('inline') === 0 && wd < row.clientWidth * 0.9 ? 'display:inline-flex;vertical-align:middle;' : ''));
        sl.before(w); w.append(a, sl, b); sl.style.flex = '1 1 0'; sl.style.minWidth = '0'; sl.style.width = 'auto'; sl.style.marginTop = sl.style.marginBottom = '0';
      }
      var tight = function(min){ return sl.offsetWidth < min || row.offsetHeight > h0 + 20 || row.scrollWidth > Math.max(w0, row.clientWidth) + 1; };
      if (tight(56)) { a.classList.add('sm'); b.classList.add('sm'); if (w) w.style.gap = '3px'; }   /* แถวแคบ → ปุ่มเล็กลงก่อน ถ้ายังไม่พอจึงไม่ใส่ */
      if (!w && tight(44)) { sl.style.flex = '1 1 0'; sl.style.minWidth = '0'; }   /* แถบที่ไม่ยอมหด (ความกว้างเดิมของเบราว์เซอร์ 129px) */
      if (tight(44) && row.matches('.sl-row') && row.clientWidth >= 180) {   /* แถวเบียดมาก → ชื่อกับตัวเลขอยู่บรรทัดบน แถบ + ปุ่มอยู่บรรทัดล่าง */
        a.classList.remove('sm'); b.classList.remove('sm'); sl.style.flex = '1 1 0'; sl.style.minWidth = '0'; sl.style.width = 'auto';
        if (!w) { w = document.createElement('div'); w.className = 'kpe-w'; sl.before(w); w.append(a, sl, b); }
        w.style.cssText = 'display:flex;align-items:center;gap:6px;min-width:0;' + (flex ? 'flex:1 0 100%;order:9' : 'grid-column:1/-1;order:9');
        if (flex) row.style.flexWrap = 'wrap'; row.classList.add('kpe-2'); h0 = 1e4;
      }
      if (tight(44)) {
        a.remove(); b.remove(); if (w) w.replaceWith(sl); sl.style.cssText = old; row.classList.remove('kpe-2'); sl.setAttribute('data-kpe', 'tight');
      }
    });
  }

  /* จอเปลี่ยนขนาด → ลองแถบที่เคยแคบเกินไปอีกครั้ง */
  window.addEventListener('resize', function(){ tab.querySelectorAll('[data-kpe="tight"]').forEach(function(s){ s.removeAttribute('data-kpe'); }); });

  /* ── 2) พับแผงเสริม ── */
  var folds = [];
  function setup(){
    tab.querySelectorAll('.panel-section,[data-easy-fold]').forEach(function(s){
      if (s.hasAttribute('data-easy-keep')) return;
      var h = s.hasAttribute('data-easy-fold') ? s.firstElementChild : s.querySelector(':scope>.panel-title');
      if (!h || h !== s.firstElementChild || !(s.hasAttribute('data-easy-fold') || FOLD.test(h.textContent)) || s.querySelector('#hint') || /ตาราง|บันทึก(?!ไว้)/.test(s.hasAttribute('data-easy-fold') ? '' : h.textContent)) return;
      var f = { s: s, h: h, open: false }; folds.push(f);
      h.classList.add('kpe-h');
      h.addEventListener('click', function(e){ if (e.target.closest('button,input,select,a')) return; f.open = s.classList.contains('kpe-fold'); f.user = true; if (!f.open && !on) return; paint(); });
      s.addEventListener('focusin', function(e){ if (e.target !== h && s.classList.contains('kpe-fold')) { f.open = true; paint(); } });
    });
    var hint = document.getElementById('hint') || document.getElementById('hintBox'), hs = hint && hint.closest('.panel-section');
    if (hs) hs.classList.add('kpe-pin');
    var first = tab.querySelector('.sim-panel .panel-section') || tab.querySelector('.panel-section');
    if (first && (folds.length || hs)) {
      tg = document.createElement('button'); tg.type = 'button'; tg.className = 'kpe-tg';
      tg.addEventListener('click', function(){ on = !on; try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {} folds.forEach(function(f){ f.open = false; }); paint(); });
      first.appendChild(tg);
    }
  }
  var tg = null;
  function autoMode(){ try { return typeof mode !== 'undefined' && mode === 'auto'; } catch (e) { return false; } }
  function paint(){
    var all = !on || autoMode() || !!document.getElementById('kplm-tip'), mob = document.body.classList.contains('kp-m-on');
    tab.classList.toggle('kpe-on', on);
    folds.forEach(function(f){
      var want = !all && !f.open && !(mob && f.s.classList.contains('panel-section'));
      if (f.s.classList.contains('kpe-fold') !== want) { f.s.classList.toggle('kpe-fold', want); f.s.scrollTop = 0; }
    });
    if (tg) { var x = on ? '⚙️ แสดงเครื่องมือทั้งหมด' : '🧩 กลับเป็นแบบง่าย'; if (tg.textContent !== x) tg.textContent = x; }
  }

  /* ── 3) ปุ่มที่ต้องกดตอนนี้ ── */
  var cur = null;
  function norm(t){ return (t || '').replace(/[^\p{L}\p{M}\p{N}+−×=↔↕]/gu, ''); }
  function nextBtn(){
    var hint = document.getElementById('hint') || document.getElementById('hintBox'), hit = null;
    if (on && hint && !document.getElementById('kplm-tip') && !document.body.classList.contains('kp-m-on')) {
      var names = Array.prototype.map.call(hint.querySelectorAll('b,strong'), function(b){ return norm(b.textContent); }).filter(function(n){ return n.length >= 3; });
      var hits = names.length ? Array.prototype.filter.call(tab.querySelectorAll('button'), function(b){
        if (b.disabled || !b.offsetParent || b.classList.contains('active') || hint.contains(b) || b.closest('.kpe-dock') || b.matches('.kpe-st,.kpe-tg,.kplm-tbtn') || /เฉลย/.test(b.textContent)) return false;
        var t = norm(b.textContent); return t.length >= 3 && names.some(function(n){ return t === n || (n.length >= 5 && t.indexOf(n) === 0); });
      }) : [];
      if (hits.length === 1) hit = hits[0];
    }
    if (hit !== cur) { if (cur) cur.classList.remove('kpe-next'); cur = hit; if (hit) hit.classList.add('kpe-next'); }
    if (hit) folds.forEach(function(f){ if (!f.open && !f.user && f.s.contains(hit)) f.open = true; });
  }

  /* ── 4) แถบใต้ภาพ ── */
  var had = [], CF = window.KP_DOCK || {}, dock = null, view = null, rows = [], bBox, msg, dockOff = !!CF.skip || !!navigator.webdriver || !!document.querySelector('.adjbar');
  var SPEED = /ตัวคูณ|ความเร็ว(ใน)?(การ)?(แสดง|เล่น|ภาพ|แอนิ|จำลอง|animation)|^[^ก-๙a-z]*ความเร็ว[^ก-๙a-z]*$|speed|slow|สปีด|ช้า|ซูม|zoom|เวลา t\b|⏩|ความสว่าง|ความดัง|ลองค่า|พื้นที่ถึง|ไม่กลม|━/i, UNIT = /^(cm|mm|kg|k?Hz|m\/s²?|rpm|px|ms|k?V|%|วิ|N|g|m|s|A|°C?|\s)*$/;
  function shown(e){ return e.getClientRects().length > 0; }
  function findView(){
    var m = window.KP_MPANEL || {}, q = CF.view || m.view, v = (q && tab.querySelector(q)) || tab.querySelector('#view3d,.view3d');
    if (!v || !v.offsetHeight) { var best = 0; v = null; tab.querySelectorAll('canvas').forEach(function(c){ var a = c.offsetWidth * c.offsetHeight; if (a > best && c.offsetHeight > 180) { best = a; v = c; } }); }
    if (v && v.tagName === 'CANVAS' && v.parentElement !== tab && v.parentElement.offsetHeight < v.offsetHeight + 90) v = v.parentElement;
    return v;
  }
  function place(minW){   /* วางต่อท้ายภาพ โดยไม่ทำให้ขนาดภาพเปลี่ยน — ถ้าที่ตรงนั้นแคบหรือเบียดภาพ ลองชั้นนอกถัดไป */
    var a = view, w0 = view.offsetWidth, h0 = view.offsetHeight;
    for (var i = 0; i < 4 && a && a !== tab; i++, a = a.parentElement) {
      var p = getComputedStyle(a.parentElement), row = p.display.indexOf('flex') >= 0 && p.flexDirection.indexOf('row') === 0;
      if (row || innerWidth > 900 && a.parentElement.clientWidth < minW || getComputedStyle(a).position === 'absolute' || p.overflowY === 'hidden' && p.height !== 'auto' && a.parentElement.offsetHeight < a.offsetHeight + 60) continue;
      if (p.display.indexOf('grid') >= 0) {   /* ตาราง: ต่อเป็นแถวใหม่ในคอลัมน์เดียวกับภาพ */
        var x = a.getBoundingClientRect().left - a.parentElement.getBoundingClientRect().left - parseFloat(p.paddingLeft) + a.parentElement.scrollLeft, c = 1, gap = parseFloat(p.columnGap) || 0, tr = p.gridTemplateColumns.split(' ').map(parseFloat);
        for (var u = 0; c < tr.length && u + tr[c - 1] / 2 < x; c++) u += tr[c - 1] + gap;
        dock.style.gridColumn = String(c); a.parentElement.appendChild(dock);
      } else { dock.style.gridColumn = ''; a.after(dock); }
      var d = dock.getBoundingClientRect(), v = view.getBoundingClientRect();
      if (Math.abs(view.offsetWidth - w0) < 4 && (document.body.classList.contains('kpx') || Math.abs(view.offsetHeight - h0) < Math.max(12, h0 * .09)) && d.width > w0 * .8 && (!CF.wide || innerWidth <= 900 || d.width > w0 * 1.5) && d.left < v.right && d.right > v.left && d.top >= v.top && Math.abs(d.left - v.left) < 40) return true;
    }
    dock.remove(); return false;
  }
  /* แถวของแถบเลื่อน = กล่องเล็กสุดที่มีชื่อ และมีแถบเลื่อนตัวเดียว */
  function txt(e){ var c = e.cloneNode(true); c.querySelectorAll('.kpe-st,button,select,option,input,small').forEach(function(x){ x.remove(); }); c.querySelectorAll('span,b,div,label').forEach(function(x){ x.after(' '); }); return (c.textContent || '').replace(/\s+/g, ' ').trim(); }
  function rowOf(sl){ var e = sl.parentElement, best = null; for (var i = 0; i < 4 && e && e !== tab; i++, e = e.parentElement) { if (e.querySelectorAll('input[type=range]').length > 1 || e.matches('.panel-section,.sim-panel') || e.offsetHeight > 130) break; best = e; if (/[A-Za-zก-๙θλμαβφ]{1}/.test(txt(e).replace(/(cm|mm|kg|Hz|m\/s²?|rpm|px|ms|N|g|m|s|V|A|°)$/,''))) return e; }
    if (best && best.previousElementSibling && best.previousElementSibling.offsetHeight < 60 && !best.previousElementSibling.querySelector('input,button')) return best; return best; }
  function info(o){ var row = o.row, sl = o.sl, lab = sl.id && tab.querySelector('label[for="' + sl.id + '"]'), num = row.querySelector('input[type=number],input.val-input'), t, val = '', unit = '';
    var L = lab || row.querySelector('.sl-label,.lbl,.label,.slider-label,.ctrl-label,label,.name'); t = L ? txt(L) : txt(row); if (L && !/[ก-๙]/.test(t)) { var rt = txt(row); if (/[ก-๙]/.test(rt) && rt.length < 46) t = rt; }
    if (!t && row.previousElementSibling) t = txt(row.previousElementSibling);
    if (num) { val = num.value; var u = num.nextElementSibling; if (u && !u.children.length && (u.textContent || '').trim().length < 6) unit = u.textContent.trim(); }
    else { var V = [].filter.call(row.querySelectorAll('span,b,output,strong,div,td'), function(x){ return !x.children.length && x !== L && !(L && L.contains(x) && x === L.firstElementChild && false) && /^[−+-]?[\d.,]+\s*\S{0,8}$/.test(x.textContent.trim()); })[0]; if (V) { val = V.textContent.trim(); t = t.replace(val, '').trim(); var w = V.nextElementSibling; if (w && !w.children.length && /^\S{1,6}$/.test(w.textContent.trim()) && !/\d/.test(val.replace(/^[−+-]?[\d.,]+/, ''))) unit = w.textContent.trim(); } else val = String(+(+sl.value).toFixed(3)); }
    if (/[ก-๙)]\s*\d+$/.test(t) && !num) { val = val || t.match(/\d+$/)[0]; t = t.replace(/\s*\d+$/, ''); }
    if (UNIT.test(t)) { var ps = row.closest('.panel-section'), h = ps && ps.querySelector('.panel-title'); t = h ? txt(h).replace(/^[^ก-๙A-Za-z]+/, '') : t; }   /* แถวที่มีแต่หน่วย → ใช้หัวข้อแผง */
    if (unit && t.length > unit.length + 1 && t.slice(-unit.length) === unit) t = t.slice(0, -unit.length).trim();
    if (CF.names && CF.names[sl.id]) t = CF.names[sl.id];
    if (unit) t = t.replace('(' + unit + ')', '').trim();
    return { n: t.replace(/[:：=]\s*$/, '').slice(0, 60), v: (val + ' ' + unit).trim() }; }
  function far(e){ if (e.closest('#kpSheet')) return true; var a = e.getBoundingClientRect(), v = view.getBoundingClientRect(); if (!a.width && !a.height) { a = (e.closest('.kpe-empty') || e.parentElement).getBoundingClientRect(); }
    return a.left >= v.right - 8 || a.right <= v.left + 8 || a.top > v.bottom + 260 || a.bottom <= v.top + 4 && !e.matches('button'); }
  function hid(e){ for (; e && e !== tab; e = e.parentElement) if (e.classList.contains('hidden') || e.hidden || e.style.display === 'none') return true; return false; }
  function pick(){
    var out = [], ids = CF.sl;
    (ids ? ids.map(function(i){ return document.getElementById(i); }) : [].slice.call(tab.querySelectorAll('input[type=range]'))).forEach(function(sl){
      if (!sl || sl.disabled || (CF.no || []).indexOf(sl.id) >= 0 || sl.closest('.kpe-dock')) return;
      var c = sl._kpeRow || (sl._kpeRow = rowOf(sl)); if (!c || hid(sl) || !shown(c.parentElement)) return;
      if (!c.classList.contains('kpe-docked')) { if (!shown(sl) || sl.offsetHeight > sl.offsetWidth) return; if (!ids && !far(sl)) return; sl._kpeFar = 1; }
      else if (!sl._kpeFar) return;
      var o = { sl: sl, row: c }, f = info(o); if (!f.n || !ids && SPEED.test(f.n)) return; o.f = f; out.push(o); });
    if (!ids) out = out.filter(function(o){ return out.filter(function(q){ return q.f.n === o.f.n; }).length === 1; });   /* ชื่อซ้ำกันแยกไม่ออก → คงไว้ในแผง */
    return out.slice(0, out.length === 4 && dockW() > 800 ? 4 : 3);
  }
  var REC = /^(บันทึก|จดค่า|จดแรงดัน|คำนวณgและบันทึก)/, NOREC = /เอง|อัตโนมัติ|โหมด|วิธี|CSV|คำตอบ|คำทาย|ทำนาย|ล้าง|รูป|ภาพ|จอบันทึก/;
  function recs(){
    var near = !!CF.norec, out = [];
    [].forEach.call(tab.querySelectorAll('button'), function(b){ if (b.closest('.kpe-dock,nav,#kpMBar') || !shown(b) || hid(b)) return; var t = norm(b.textContent); if (!REC.test(t) || NOREC.test(t)) return; if (far(b)) out.push(b); else near = true; });
    return near ? [] : out.slice(0, 2);
  }
  function dockW(){ return dock && dock.isConnected && !dock.hidden ? dock.offsetWidth : view.offsetWidth; }
  function nRows(){ return [].reduce.call(tab.querySelectorAll('table tr'), function(n, r){ return n + (r.querySelector('td') && /\d/.test(r.textContent) ? 1 : 0); }, 0) + [].filter.call(tab.querySelectorAll('table input'), function(i){ return i.value !== ''; }).length / 1000; }
  function notes(){ return [].filter.call(tab.querySelectorAll('[id*=msg i],[class*=msg i],[id*=note i],[id*=status i],[class*=status i],[id*=toast i],[id*=feedback i],[id*=hint i]'), function(x){ return !x.closest('.kpe-dock') && !x.querySelector('input,button,table'); }); }
  function press(b, rec){
    var sec = b.closest('.panel-section') || b.parentElement, need = rec && [].filter.call(sec.querySelectorAll('input[type=number],input[type=text]'), function(i){ return i.value === '' && shown(i) && !i.disabled && !i.closest('table'); })[0];
    if (need && window.KPStart && KPStart.askForm(b)) return;   /* ถามค่าบนแถบเหนือภาพ */
    if (need && !need.closest('#kpSheet')) { need.scrollIntoView({ block: 'center', behavior: 'smooth' }); need.focus({ preventScroll: true }); say('กรอกค่าที่อ่านได้ในช่องที่เลือกไว้ก่อน แล้วกดบันทึก', '#fbbf24'); return; }
    var n = nRows(), M = rec ? notes() : [], old = M.map(function(x){ return x.textContent; }), al = window.alert, said = '';
    if (rec) window.alert = function(x){ said = String(x); };   /* แลปที่เตือนด้วยหน้าต่าง → แสดงใต้ปุ่มแทน */
    try { b.click(); } finally { if (rec) window.alert = al; }
    if (rec) setTimeout(function(){
      if (nRows() > n) return say('✓ บันทึกลงตารางแล้ว', '#4ade80');
      var c = M.filter(function(x, i){ var s = x.textContent.trim(); return s && s !== old[i].trim() && s.length < 220 && !/^[\d.,\s:–-]+\S{0,4}$/.test(s); })[0];
      say(said || (c ? c.textContent.replace(/\s+/g, ' ').trim() : 'ยังไม่มีค่าใหม่ในตาราง — ทำตามคำแนะนำ 🧭 ให้ครบก่อนบันทึก'), '#fbbf24');
    }, 250);
  }
  var tm = 0; function say(t, c){ msg.textContent = t; msg.style.color = c; clearTimeout(tm); tm = setTimeout(function(){ msg.textContent = ''; }, 5000); }
  function build(){
    dock = document.createElement('div'); dock.className = 'kpe-dock'; dock.hidden = true;
    bBox = document.createElement('div'); bBox.className = 'kpe-db'; msg = document.createElement('div'); msg.className = 'kpe-dm'; msg.setAttribute('role', 'status'); dock.append(bBox, msg);
    ['pointerdown', 'mousedown', 'touchstart', 'wheel'].forEach(function(k){ dock.addEventListener(k, function(e){ e.stopPropagation(); }, { passive: true }); });
  }
  function drow(){
    var d = document.createElement('div'), n = document.createElement('span'), s = document.createElement('input'), v = document.createElement('span'), o = { d: d, n: n, s: s, v: v, to: null };
    d.className = 'kpe-dr'; n.className = 'n'; v.className = 'v'; s.type = 'range'; d.append(n, s, v);
    s.addEventListener('input', function(){ var t = live(o); if (!t) return; t.value = s.value; t.dispatchEvent(new Event('input', { bubbles: true })); sync(); });
    s.addEventListener('change', function(){ var t = live(o); if (t) t.dispatchEvent(new Event('change', { bubbles: true })); });
    dock.insertBefore(d, bBox); setTimeout(steps, 0); return o;
  }
  /* แลปที่สร้างแผงใหม่ทุกครั้งที่ปรับ → หาแถบเลื่อนตัวใหม่จาก id เดิม */
  function live(o){ var t = o.to; if (t && !t.isConnected && t.id) { var n = document.getElementById(t.id); if (n) { n._kpeRow = rowOf(n); n._kpeFar = 1; if (n._kpeRow) n._kpeRow.classList.add('kpe-docked'); had.push(n._kpeRow); o.to = t = n; } } return t; }
  function sync(){ rows.forEach(function(r){ if (!r.to) return; live(r); var t = r.to, f = info({ sl: t, row: t._kpeRow });
    ['min', 'max', 'step'].forEach(function(k){ if (r.s[k] !== t[k]) r.s[k] = t[k]; }); if (r.s.value !== t.value) r.s.value = t.value; if (r.s.disabled !== t.disabled) r.s.disabled = t.disabled;
    if (r.n.textContent !== f.n) { r.n.textContent = f.n; r.n.title = f.n; r.s.setAttribute('aria-label', f.n); } if (r.v.textContent !== f.v) r.v.textContent = f.v; }); }
  new MutationObserver(function(m){ if (m.some(function(x){ return [].some.call(x.addedNodes, isTip) || [].some.call(x.removedNodes, isTip); })) tick(); }).observe(document.body, { childList: true });
  var tries = 0, lastW = innerWidth; addEventListener('resize', function(){ if (dock && dock.isConnected && innerWidth !== lastW) { dock.remove(); setTimeout(tick, 60); } lastW = innerWidth; });
  function isTip(n){ return n.id === 'kplm-tip'; }
  function docking(){
    document.body.classList.toggle('kpe-c', on);
    var tb = document.querySelector('.kplm-tbtn'); if (tb && tb.offsetWidth > 600) tb.classList.add('kpe-tb');
    if (dockOff) return;
    if (!dock) { view = findView(); if (!view) return; build(); }
    var kx = document.querySelector('body.kpx .kpx-view');   /* หน้าเต็ม (kp-shell.js): ภาพอยู่ในกล่องใหม่ */
    if (kx && !kx.contains(view)) { view = kx; dock.remove(); } else if (!kx && view.classList.contains('kpx-view')) view = findView() || view;
    var tip = !on || document.body.classList.contains('kpf') || !!document.getElementById('kplm-tip'), p = tip ? [] : pick(), b = tip ? [] : recs(), nx = !tip && cur && !cur.closest('.kpe-dock') && b.indexOf(cur) < 0 && far(cur) ? cur : null;
    var any = p.length || b.length;
    if (any && !dock.isConnected) { dock.hidden = false; if (!place(p.length + b.length > 3 ? 560 : 300) && !place(0)) { if (++tries > 40) dockOff = true; return; } tries = 0; }
    dock.hidden = !any;
    while (rows.length < p.length) rows.push(drow());
    rows.forEach(function(r, i){ r.to = p[i] ? p[i].sl : null; r.d.style.display = r.to ? '' : 'none'; });
    var now = p.map(function(o){ return o.row; });
    had.forEach(function(e){ if (now.indexOf(e) < 0) e.classList.remove('kpe-docked'); }); now.forEach(function(e){ e.classList.add('kpe-docked'); }); had = now;
    var secs = [].slice.call(tab.querySelectorAll('.panel-section')); now.forEach(function(e){ if (!e.closest('.panel-section') && e.parentElement !== tab && secs.indexOf(e.parentElement) < 0) secs.push(e.parentElement); });
    tab.querySelectorAll('.kpe-empty').forEach(function(s){ if (secs.indexOf(s) < 0) s.classList.remove('kpe-empty'); });
    secs.forEach(function(s){   /* แผงที่เหลือแต่หัวข้อ → ยุบ */
      if (s.querySelector('.kpe-docked') && !s.contains(view) && ![].some.call(s.children, function(c){ return !c.matches('.panel-title,.kpe-docked,.kpe-tg') && !hid(c) && getComputedStyle(c).display !== 'none' && (c.textContent.trim() || c.querySelector('canvas,input,button')) && !(c.querySelector('.kpe-docked') && !txt2(c)); })) s.classList.add('kpe-empty'); else s.classList.remove('kpe-empty'); });
    var want = (nx ? [nx] : []).concat(b), key = want.map(function(x){ return x.textContent.trim() + x.disabled; }).join('|');
    if (bBox._k !== key || want.some(function(x, i){ return bBox._w[i] !== x; })) { bBox._k = key; bBox._w = want; bBox.textContent = '';
      want.forEach(function(x){ var c = document.createElement('button'), rec = b.indexOf(x) >= 0; c.type = 'button'; c.textContent = x.textContent.replace(/\s+/g, ' ').trim(); c.disabled = x.disabled; if (rec) c.className = 'rec'; if (x === cur) c.classList.add('kpe-next'); c.addEventListener('click', function(){ press(x, rec); }); bBox.appendChild(c); }); }
    [].forEach.call(bBox.children, function(c, i){ c.classList.toggle('kpe-next', bBox._w[i] === cur); });
    var g = document.querySelector('#kpg-steps .kpg-head p'); if (g && any && !g._kpe) { g._kpe = 1; var gn = document.createElement('p'); gn.style.color = '#fde68a'; gn.textContent = '💡 บนหน้าแลป แถบเลื่อนหลักและปุ่มบันทึกอยู่ใต้ภาพ ภาพในคู่มือแสดงแผงแบบ "แสดงเครื่องมือทั้งหมด"'; g.after(gn); }
    sync();
  }
  function txt2(c){ var k = c.cloneNode(true); k.querySelectorAll('.kpe-docked').forEach(function(x){ x.remove(); }); return k.textContent.trim() || k.querySelector('input,button,canvas'); }
  document.addEventListener('input', function(e){ if (dock && !dock.hidden && !dock.contains(e.target)) sync(); });

  function tick(){ if (document.hidden || !tab.offsetParent && !tab.offsetHeight) return; steps(); nextBtn(); paint(); try { docking(); } catch (e) { dockOff = true; if (dock) dock.remove(); had.forEach(function(x){ x.classList.remove('kpe-docked'); }); console.warn('kpe-dock', e); } }
  function init(){ setup(); paint(); tick(); setInterval(tick, 400); }
  window.KPEasy = { folds: folds, set: function(v){ on = !!v; paint(); }, on: function(){ return on; } };
  if (document.readyState === 'complete') setTimeout(init, 60); else window.addEventListener('load', function(){ setTimeout(init, 60); });
})();
