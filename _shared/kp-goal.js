/* ═══ KP Goal — แถบเป้าหมายของแลป 🎯 (โหลดจาก kp-labmode.js ทุกแลปจึงได้พร้อมกัน) ═══
   แสดงเหนือภาพทดลอง: คำถามของแลป · ค่าที่ต้องหา (= ? แล้วเติมให้เมื่อผู้เรียนบันทึกผลเอง) · วิธีได้คำตอบ
   แลปที่ไม่มีข้อมูลใน GOALS ไม่มีแถบ · โหมดเต็มจอ (body.kpf) ซ่อน เพราะมีเป้าหมายของตัวเอง · ปิดเพื่อเทียบ: ?goal=0

   เพิ่มแลป: GOALS['<ชุด>-<เลขหน้าชื่อไฟล์ ตัวพิมพ์เล็ก>'] = goal หรือ () => goal (เมื่อเป้าหมายเปลี่ยนตามพาร์ท)
     goal = { q: 'คำถาม', how: 'วัดอะไร → ได้คำตอบอย่างไร',
              get: [['ชื่อค่า', 'หน่วย', () => ค่าจากตาราง หรือ null, ทศนิยม], …] }
     ตัวช่วยใน get: ck('m') = ช่องตรวจคำตอบแบบ CHK.m · an('ans-m') = ช่อง ans-m กับข้อความ ansMMsg · fl(()=>xOK,'id') = ตัวแปรบอกว่าตอบถูก
                    lst(rows, r=>…) = แถวล่าสุด · mean(rows, r=>…) = เฉลี่ย · td('#tbody', คอลัมน์) = อ่านจากตารางบนหน้า · คำตอบเป็นคำ: ไม่ต้องใส่ทศนิยม
   ชื่อตัวแปร/ฟังก์ชันในไฟล์นี้ห้ามซ้ำกับตัวแปรของแลปที่ get อ่าน (เช่น G, place) เพราะจะบังค่าของแลป
   กติกา: ค่าต้องมาจากสิ่งที่ผู้เรียนบันทึก ห้ามใช้ค่าจริงของแบบจำลอง (จะเป็นการเฉลย)
   อ่านตัวแปร let/const ของแลปได้ตรง ๆ (อยู่ใน scope เดียวกัน) · แก้แล้วต้องรัน _admin/bump_auth_version.py */
(function(){
  if (window.KPGoal || /[?&]goal=0/.test(location.search)) return;
  var avg = function(a){ a = a.filter(function(x){ return x !== '' && x != null && isFinite(x); }).map(Number); return a.length ? a.reduce(function(s, x){ return s + x; }, 0) / a.length : null; };
  var cells = function(ids){ return avg(ids.map(function(i){ var e = document.getElementById(i); return e ? parseFloat(e.value != null ? e.value : e.textContent) : NaN; })); };

  /* ── ตัวช่วยอ่านค่า (คืน null = ยังไม่มีผล แถบแสดง ?) ── */
  var $id = function(i){ return document.getElementById(i); };
  /* คำตอบในช่อง "ตรวจคำตอบ": แสดงเลขที่ผู้เรียนพิมพ์ เมื่อแลปตรวจแล้วว่าถูก (จำค่าตอนที่ถูก ไม่เปลี่ยนตามการพิมพ์ต่อ) */
  function keep(ok, id){ var v = null; return function(){ if (!ok()) return v = null;
    if (v === null) { var e = $id(id); v = !e ? null : e.tagName === 'SELECT' ? e.options[e.selectedIndex].text : e.value; } return v; }; }
  function ck(k){ return function(){ return CHK[k].ok ? ckv(k) : (ckm[k] = null); }; }            /* แลปที่ใช้ CHK[k].ok */
  var ckm = {}; function ckv(k){ return ckm[k] != null ? ckm[k] : (ckm[k] = $id(CHK[k].id).value); }
  function an(id, msg){ msg = msg || 'ans' + id.charAt(4).toUpperCase() + id.slice(5) + 'Msg';       /* 'ans-m' → ansMMsg */
    return keep(function(){ var t = $id(msg).textContent; return /[✓✅✔]/.test(t) && !/[✗❌]/.test(t); }, id); }
  function fl(f, id){ return keep(f, id); }                                                         /* แลปที่ใช้ตัวแปร xOK */
  function lst(a, f){ var r = a[a.length - 1]; return r ? f(r) : null; }                            /* แถวล่าสุด */
  function mean(a, f){ return avg(a.map(f)); }
  function td(sel, col, how){ var a = [].map.call(document.querySelectorAll(sel + ' tr'), function(r){ var c = r.cells[col], i = c && c.querySelector('input'); return c ? parseFloat((i ? i.value : c.textContent).replace('−', '-')) : NaN; }).filter(isFinite);
    return how === 'avg' ? avg(a) : a.length ? a[a.length - 1] : null; }                            /* อ่านจากตารางบนหน้า */
  function fit(p){ var n = p.length; if (n < 2) return null; var x = avg(p.map(function(q){ return q[0]; })), y = avg(p.map(function(q){ return q[1]; })), a = 0, b = 0;
    p.forEach(function(q){ a += (q[0] - x) * (q[1] - y); b += (q[0] - x) * (q[0] - x); }); return b > 1e-12 ? { m: a / b, c: y - a / b * x } : null; }
  var no = function(){ return null; };
  function lampP173(k){ return function(){ var r = findRow(k); return r && okP(r) ? r.P : null; }; }   /* Lab 173: P ที่ผู้เรียนคำนวณถูกแล้วในแถวนั้น */
  /* กล่องผลรวมที่ข้อความถูกเขียนทับ → จำคำตอบที่ถูกไว้ */
  function sticky(re, id, k){ var v = null, o; return function(){ var n = k(); if (n !== o) { o = n; v = null; } if (n !== null && re.test($id('mysResult').textContent)) v = $id(id).value; return v; }; }
  var kpExp = 0;

  var GOALS = {
    'vpl01-13': { q: 'วัตถุที่ตกอิสระมีความเร่ง g เท่าไร?',
      how: 'วัดระยะตก s กับเวลา t แล้วคำนวณ g = 2s/t²',
      get: [['g เฉลี่ย', 'm/s²', function(){ return avg(trials.map(function(r){ return r.g; })); }, 2]] },

    'vpl02-30': function(){
      if (expMode === 'standing') return { q: 'คลื่นนิ่งบนสปริงมีอัตราเร็ว v เท่าไร?',
        how: 'วัดระยะระหว่างบัพที่ติดกัน ได้ครึ่งหนึ่งของ λ แล้วคำนวณ v = fλ',
        get: [['λ ล่าสุด', 'm', function(){ return last(['l1','l2','l3']); }, 2], ['v เฉลี่ย', 'm/s', function(){ return cells(['sv1','sv2','sv3']); }, 2]] };
      if (expMode === 'twospring') return { q: 'คลื่นเคลื่อนที่บนสปริงสองเส้นเร็วต่างกันเท่าไร?',
        how: 'จับเวลาพัลส์บนแต่ละเส้น แล้วคำนวณ v = ระยะทาง ÷ เวลา',
        get: [['v₁', 'm/s', function(){ return cells(['rd2-v-a']); }, 2], ['v₂', 'm/s', function(){ return cells(['rd2-v-b']); }, 2]] };
      if (expMode === 'superpos') return { q: 'เมื่อพัลส์สองลูกมาพบกัน รูปร่างเป็นอย่างไร?',
        how: 'ส่งพัลส์จากสองด้าน แล้วดูตอนซ้อนกันและหลังผ่านกันไป', get: [] };
      return { q: 'พัลส์บนสปริงเคลื่อนที่เร็วเท่าไร?',
        how: 'วัดระยะทาง x₁ ถึง x₂ กับเวลา แล้วคำนวณ v = ระยะทาง ÷ เวลา',
        get: [['v เฉลี่ย', 'm/s', function(){ return cells([1,2,3,4,5,6,7,8].map(function(i){ return 'v' + i; })); }, 2]] }; },

    'vpl02-35': function(){
      if (mode === 'auto' || part === 'B') return { q: 'ระยะวัตถุ s เปลี่ยน ภาพเปลี่ยนอย่างไร?',
        how: mode === 'auto' ? 'ปรับ f และ s แล้วดูระยะภาพ s′ กับกำลังขยาย M' : 'หาตำแหน่งและความสูงของภาพ แล้วคำนวณ 1/f = 1/s + 1/s′ และ M = y′/y',
        get: mode === 'auto' ? [] : [['f ที่คำนวณได้', 'cm', function(){ var r = tableB[tableB.length - 1]; return r ? r.f_calc : null; }, 1], ['M', '', function(){ var r = tableB[tableB.length - 1]; return r ? r.M_meas : null; }, 2]] };
      return { q: 'เลนส์นี้มีความยาวโฟกัส f เท่าไร?',
        how: 'เลื่อนจอจนวงแสงเล็กที่สุด ระยะจากเลนส์ถึงจอคือ f',
        get: [['f', 'cm', function(){ var r = tableA.filter(function(r){ return r.fMeas !== '' && r.lens === lensId; }).pop(); return r ? +r.fMeas : null; }, 1]] }; },

    'vpl06-108': { q: 'ตัวต้านทานปริศนา X มีความต้านทานเท่าไร?',
      how: 'วัด V กับ I หลายค่า แล้วเขียนกราฟ ความชันของกราฟ V–I คือ R',
      get: ['A', 'B', 'X'].map(function(n, k){ var i = [0, 1, 3][k]; return ['R ของ ' + n, 'Ω', function(){ var F = fitR(i); return F && F.n > 1 ? F.R : null; }, 1]; }) },

    /* ═══ VPL01 กลศาสตร์ ═══ */
    'vpl01-1': { q: 'วัตถุยาวเท่าไร และไม้บรรทัดที่ละเอียดกว่าให้ค่าที่ดีกว่าอย่างไร?', how: 'วัดวัตถุเดิมซ้ำด้วยไม้บรรทัด 4 แบบ แล้วเทียบจำนวนทศนิยมที่อ่านได้',
      get: [['ค่าเฉลี่ยของไม้บรรทัดนี้', 'cm', function(){ var a = tableData.map(function(r){ return r[rulerIdx]; }).filter(function(v){ return v !== null; }); return a.length ? avg(a) : null; }, 3]] },

    'vpl01-2': function(){
      if (mode === 'addition') return { q: 'แรงสองแรงรวมกัน ได้แรงลัพธ์ R เท่าไร?', how: 'ปรับ F₁ F₂ และมุม แล้วดูลูกศรที่ต่อหัวต่อหาง ลูกศรปิดรูปคือ R', get: [] };
      if (mode === 'component') return { q: 'แรงเอียง 1 แรง แยกเป็นแนวนอนกับแนวตั้งได้เท่าไร?', how: 'ปรับขนาดและมุมของแรง แล้วดูองค์ประกอบสองแกน', get: [] };
      var c = function(i){ return function(){ var r = [].filter.call(document.querySelectorAll('#tbl-body tr'), function(t){ return t.id !== 'live-row'; }).pop(); return r ? parseFloat(r.cells[i].textContent) : null; }; };
      return { q: 'แรง 3 แรงทำให้ห่วงอยู่นิ่ง แรงลัพธ์ของ F₁ กับ F₂ เทียบกับ F₃ เป็นอย่างไร?', how: 'ปรับจนห่วงอยู่นิ่ง แล้วบันทึก เทียบขนาดของ R กับ F₃', get: [['R', 'N', c(6), 2], ['F₃', 'N', c(1), 2]] }; },

    'vpl01-3': function(){ return currentMode === 'B' ? { q: 'วัตถุที่ไม่รู้ค่ามีมวลเท่าไร?', how: 'เลื่อนวัตถุจนไม้สมดุล แล้วใช้ W₁ × ระยะ₁ = W₂ × ระยะ₂',
        get: [['m', 'g', function(){ return /✅/.test($id('bal-ind').textContent) ? parseFloat($id('wu-mass').textContent) : null; }, 0]] }
      : { q: 'วางมวลสองข้างอย่างไร ไม้จึงจะสมดุล?', how: 'ปรับมวลและตำแหน่งจนไม้อยู่ระดับ แล้วเทียบ มวล × ระยะ ของสองข้าง', get: [] }; },

    'vpl01-4': { q: 'แรงเอียงแต่ละแรง แยกเป็นแนวนอนกับแนวตั้งได้เท่าไร?', how: 'ปรับขนาดและมุมของแรง แล้วดู Fx = F cos θ และ Fy = F sin θ', get: [] },

    'vpl01-5': { q: 'ต้องดึงด้วยแรงเท่าไร รถจึงจะอยู่นิ่งบนพื้นเอียง?', how: 'อ่านตาชั่งสปริงสองอัน แล้วเทียบกับ W sin θ และ W cos θ',
      get: [['แรงขนานพื้น', 'N', function(){ return lst(trials, function(r){ return r.FP; }); }, 2], ['แรงตั้งฉาก', 'N', function(){ return lst(trials, function(r){ return r.FN; }); }, 2]] },

    'vpl01-6.1': { q: 'ลูกตุ้มแกว่งครบ 1 รอบใช้เวลาเท่าไร และได้ g เท่าไร?', how: 'จับเวลาหลายรอบ แล้วหารด้วยจำนวนรอบได้คาบ T จากนั้น g = 4π²L/T²',
      get: [['T ล่าสุด', 's', function(){ return lst(trials, function(r){ return r.Tm; }); }, 3], ['g เฉลี่ย', 'm/s²', function(){ return mean(trials, function(r){ return r.g_exp; }); }, 2]] },

    'vpl01-6.2': { q: 'น้ำไหลออกจากนาฬิกาน้ำวินาทีละกี่มิลลิลิตร?', how: 'รองน้ำพร้อมจับเวลา แล้วคำนวณ อัตราการไหล = ปริมาตร ÷ เวลา',
      get: [['อัตราการไหลเฉลี่ย', 'mL/s', function(){ return mean(trials, function(r){ return r.r; }); }, 1]] },

    'vpl01-6.3': { q: 'แถบกระดาษเคลื่อนที่เร็วเท่าไร?', how: 'วัดระยะและเวลาจากจุดบนแถบกระดาษ แล้วคำนวณ v = ระยะทาง ÷ เวลา',
      get: [['v เฉลี่ย', 'cm/s', function(){ return mean(trials, function(r){ return r.vel; }); }, 1]] },

    'vpl01-7': { q: 'วัตถุในภาพสโตรบมีความเร่งเท่าไร?', how: 'วัดตำแหน่งในแต่ละภาพ หา v จาก Δx ÷ Δt แล้วหา a จาก Δv ÷ Δt',
      get: [['a เฉลี่ย', 'm/s²', function(){ return mean(S.mode === 'manual' ? S.measurements : S.autoRows, function(r){ return r.a; }); }, 2]] },

    'vpl01-8': { q: 'รถวิ่งด้วยความเร็วเท่าไร?', how: 'บันทึกตำแหน่งของรถทุกช่วงเวลา แล้วคำนวณ v = ระยะทาง ÷ เวลา',
      get: [['v เฉลี่ย', 'cm/s', function(){ return cells(['vavOut']); }, 1]] },

    'vpl01-9': { q: 'ลูกกลมกลิ้งลงรางด้วยความเร่งคงตัวหรือไม่?', how: 'วัดระยะ s หลายค่ากับเวลา t (อ่านจากปริมาณน้ำ) ถ้า s/t² เท่าเดิม ความเร่งคงตัว',
      get: [['s/t² เฉลี่ย', '×10⁻³ cm/mL²', function(){ return mean(trials.filter(function(r){ return r.th === theta && r.q === flowQ; }), function(r){ return r.s / r.t / r.t * 1000; }); }, 2]] },

    'vpl01-10': { q: 'จานกลิ้งลงรางเอียงด้วยความเร่งเท่าไร?', how: 'จับเวลาที่ระยะต่าง ๆ แล้วคำนวณ a = 2s/t²', get: [['a เฉลี่ย', 'cm/s²', function(){ return cells(['avgAccel']); }, 1]] },

    'vpl01-11': { q: 'รถบนรางลมเอียงมีความเร่งเท่าไร?', how: 'จับเวลาที่ระยะ 30 ถึง 150 cm แล้วคำนวณ a = 2s/t²',
      get: [['a เฉลี่ย', 'cm/s²', function(){ return mean(tableData, function(r){ var t = avg(r.trials); return t ? 2 * r.s / t / t : null; }); }, 1]] },

    'vpl01-12': { q: 'ใช้จานหมุนจับเวลาลูกบอลตก จะได้ g เท่าไร?', how: 'วัดความสูง s กับมุมที่จานหมุนไป เปลี่ยนมุมเป็นเวลา แล้วคำนวณ g = 2s/t²',
      get: [['g เฉลี่ย', 'm/s²', function(){ return mean(dataRows, function(r){ return r.g; }); }, 2]] },

    'vpl01-14': { q: 'วัตถุที่ไม่รู้ค่ามีมวลและน้ำหนักเท่าไร?', how: 'วัดคาบการสั่นของมวลที่รู้ค่า เขียนกราฟ แล้วอ่านมวลของวัตถุจากคาบของมัน',
      get: [['มวล', 'ตัวหนีบ', function(){ return cells(['calcMassClamps']); }, 2], ['น้ำหนัก', 'N', function(){ return cells(['calcWcalc']); }, 2]] },

    'vpl01-15': function(){ return exp === 'mass' ? { q: 'แรงเท่าเดิม แต่มวลมากขึ้น ความเร่งเปลี่ยนอย่างไร?', how: 'เปลี่ยนมวล วัด a = 2s/t² แล้วดูว่า มวล × a เท่าเดิมหรือไม่',
        get: [['มวล × a เฉลี่ย', 'N', function(){ return mean(trialsMass, function(r){ return r.M * r.a / 1e5; }); }, 2]] }
      : { q: 'มวลเท่าเดิม แต่แรงมากขึ้น ความเร่งเปลี่ยนอย่างไร?', how: 'เปลี่ยนแรง F วัด a = 2s/t² แล้วดูว่า F/a เท่าเดิมหรือไม่ ค่านี้คือมวล',
        get: [['F/a เฉลี่ย', 'kg', function(){ return mean(trialsForce, function(r){ return r.F / r.a * 100; }); }, 2]] }; },

    'vpl01-16': { q: 'ลูกเหล็กพุ่งออกจากโต๊ะด้วยความเร็วแนวนอนเท่าไร?', how: 'วัดระยะตก หาเวลา t = √(2S/g) แล้วคำนวณ v = ระยะแนวนอน ÷ t',
      get: [['v เฉลี่ย', 'm/s', function(){ return avg(Object.keys(rowData).map(function(k){ return rowData[k].v; })); }, 2]] },

    'vpl01-17': { q: 'วัตถุที่หมุนเป็นวงกลมต้องใช้แรงสู่ศูนย์กลางเท่าไร?', how: 'จับเวลาการหมุน หา v = 2πrn/t แล้วเทียบ mv²/r กับแรง F ที่ดึง',
      get: [['mv²/r', 'N', function(){ return lst(state.data[state.exp], function(r){ return r.m * r.v * r.v / r.r; }); }, 2], ['F', 'N', function(){ return lst(state.data[state.exp], function(r){ return r.F; }); }, 2]] },

    'vpl01-18': { q: 'รถสองคันดีดตัวออกจากกัน คันไหนไปได้ไกลกว่า และไกลกว่ากี่เท่า?', how: 'วัดระยะ d₁ d₂ ในเวลาเท่ากัน แล้วเทียบ d₂/d₁ กับ m₁/m₂',
      get: [['m₁/m₂', '', function(){ return lst(trials.filter(function(r){ return r.dr && r.mr; }), function(r){ return r.mr; }); }, 2], ['d₂/d₁', '', function(){ return lst(trials.filter(function(r){ return r.dr && r.mr; }), function(r){ return r.dr; }); }, 2]] },

    'vpl01-19': { q: 'ลูกตุ้มแกว่งเร็วที่สุดเท่าไร และเร็วที่สุดที่ตำแหน่งใด?', how: 'วัดระยะระหว่างจุดบนแถบกระดาษ หา v แล้วเทียบ ½mv² กับ mgh ที่ลดลง',
      get: [['v มากที่สุด', 'm/s', function(){ var a = tapeData.map(function(r){ return r.v; }).filter(function(v){ return v != null; }); return a.length ? Math.max.apply(null, a) : null; }, 2]] },

    'vpl01-20': { q: 'ยางที่ยืดออกสะสมพลังงานไว้เท่าไร?', how: 'แขวนมวลหลายค่า วัดระยะยืด เขียนกราฟแรงกับระยะยืด พื้นที่ใต้กราฟคือพลังงาน',
      get: [['พื้นที่ใต้กราฟ', 'mJ', function(){ var p = tableData.filter(function(r){ return r.stretch !== null; }).map(function(r){ return [r.stretch, r.weight]; }).sort(function(a, b){ return a[0] - b[0]; }); if (p.length < 2) return null; var s = 0, o = [0, 0]; p.forEach(function(q){ s += (q[0] - o[0]) * (q[1] + o[1]) / 2; o = q; }); return s * 1000; }, 2]] },

    'vpl01-21': function(){ var x = { A: 'ระยะที่ดึง', B: 'มวล', C: 'แรงตึงของสปริง', D: 'ค่าคงตัวสปริง' }[S.exp];
      return { q: 'เปลี่ยน' + x + ' แล้วคาบการสั่นเปลี่ยนหรือไม่?', how: 'จับเวลาหลายรอบ หาคาบ T แล้วเทียบ T เมื่อเปลี่ยน' + x,
        get: [['T ล่าสุด', 's', function(){ return lst(S.trials, function(r){ return r.period; }); }, 3]] }; },

    'vpl01-42': { q: 'สปริงที่ต่อกันมีค่าคงตัว k รวมเท่าไร?', how: 'จับเวลาการสั่น หาคาบ T แล้วคำนวณ k = 4π²m/T²',
      get: [['k ล่าสุด', 'N/m', function(){ return lst(manualData, function(r){ return r.kMeas; }); }, 1]] },

    'vpl01-43': function(){ var b = document.querySelector('.subnav button.active'), t = b ? b.textContent.charAt(0) : 'A';
      if (t === 'C') return { q: 'วัตถุนี้สั่นด้วยคาบ T เท่าไร?', how: 'วัดเวลาจากยอดถึงยอดที่ติดกันบนกราฟ แล้วกรอก T', get: [['T', 's', fl(function(){ return C_state.Tknown; }, 'cTinput')]] };
      if (t === 'B') return { q: 'ตอนใดวัตถุเร็วที่สุด และตอนใดความเร่งมากที่สุด?', how: 'แตะจุดบนกราฟ แล้วเทียบ y v และ a ที่เวลาเดียวกัน', get: [] };
      return { q: 'การหมุนเป็นวงกลมเกี่ยวกับการสั่นอย่างไร?', how: 'ดูลูกศรที่หมุน กับเงาของมันที่เคลื่อนขึ้นลงเป็นกราฟ', get: [] }; },

    'vpl01-44': function(){
      if (currentBase === 'B') return { q: 'ต้องขับด้วยความถี่เท่าไร จึงจะสั่นแรงที่สุด?', how: 'เปลี่ยนความถี่ บันทึกแอมพลิจูด แล้วหาความถี่ที่แอมพลิจูดมากที่สุด',
        get: [['f เรโซแนนซ์', 'Hz', function(){ return resonance_peak_identified ? resonance_peak_identified.f_measured : null; }, 2]] };
      if (currentBase === 'C') return { q: 'สิ่งของในชีวิตจริงเกิดเรโซแนนซ์ที่ความถี่เท่าไร?', how: 'เลือกกรณี แล้วปรับความถี่จนสั่นแรงที่สุด',
        get: [['f ล่าสุด', 'Hz', function(){ return lst(preset_cases_explored.filter(function(r){ return r.f_measured; }), function(r){ return r.f_measured; }); }, 2]] };
      return { q: 'แรงหน่วงทำให้คาบและแอมพลิจูดเปลี่ยนอย่างไร?', how: 'เพิ่มแรงหน่วง b แล้ววัดคาบ T จากกราฟ',
        get: [['T ล่าสุด', 's', function(){ return lst(damping_log, function(r){ return r.T_avg != null ? r.T_avg : r.T_meas; }); }, 3]] }; },

    'vpl01-96': { q: 'คานหมุนมีโมเมนต์ความเฉื่อย I₀ เท่าไร และตุ้มปริศนา X หนักเท่าไร?', how: 'จับเวลาตุ้มตก หา I ที่ระยะ d ต่าง ๆ ความชันของกราฟ I กับ d² คือ 2M', get: [['I₀', '×10⁻³ kg·m²', an('ans-i')], ['มวล X', 'g', an('ans-m')]] },
    'vpl01-97': { q: 'วงแหวนปริศนา X มีมวลเท่าไร?', how: 'วัดคาบก่อนและหลังวางวงแหวนบนจานหมุน แล้วใช้ Iω ก่อน = Iω หลัง', get: [['มวล X', 'kg', an('ans-m')]] },
    'vpl01-154': { q: 'ศูนย์ถ่วงของแผ่นปริศนาอยู่ตรงไหน?', how: 'แขวนแผ่นจากหลายรู ขีดเส้นดิ่ง จุดที่เส้นตัดกันคือศูนย์ถ่วง', get: [['x', 'cm', ck('x')], ['y', 'cm', ck('y')]] },
    'vpl01-155': { q: 'เอียงพื้นเท่าไร กล่องจึงล้ม?', how: 'เอียงพื้นช้า ๆ จนกล่องล้ม แล้วใช้ tan θ = (w/2)/h', get: [['θ กล่อง 10×20', '°', ck('p')], ['h กล่องปริศนา', 'cm', ck('m')]] },
    'vpl01-156': { q: 'เชือกตึงเท่าไร และตุ้มปริศนามีมวลเท่าไร?', how: 'วัดมุมของเชือก แล้วให้แรงแนวนอนและแนวตั้งรวมกันเป็นศูนย์', get: [['T₁', 'N', ck('t')], ['m ปริศนา', 'kg', ck('m')]] },
    'vpl01-163': { q: 'g บนโลกและบนดาวปริศนามีค่าเท่าไร?', how: 'วัดคาบ T ที่ความยาว L หลายค่า ความชันของกราฟ T² กับ L คือ 4π²/g', get: [['g โลก', 'm/s²', ck('g')], ['g ดาวปริศนา', 'm/s²', ck('m')]] },
    'vpl01-164': { q: 'ค่าคงตัวความโน้มถ่วง G มีค่าเท่าไร และโลกมีมวลเท่าไร?', how: 'วัดระยะที่จุดแสงเลื่อนเมื่อย้ายลูกใหญ่ คำนวณ G แล้วใช้ M = gR²/G', get: [['G', '×10⁻¹¹ N·m²/kg²', ck('g')], ['มวลโลก', '×10²⁴ kg', ck('e')], ['M ปริศนา', 'kg', ck('m')]] },

    /* ═══ VPL02 คลื่น เสียง แสง ═══ */
    'vpl02-31': function(){
      if (expMode === 'depth') return { q: 'คลื่นในน้ำลึกกับน้ำตื้น อันไหนเร็วกว่า?', how: 'วัด λ ในน้ำลึกและน้ำตื้นที่ความถี่เดียวกัน แล้วคำนวณ v = fλ', get: [['v น้ำลึก', 'cm/s', function(){ return cells(['tbl-vd']); }, 1], ['v น้ำตื้น', 'cm/s', function(){ return cells(['tbl-vs']); }, 1]] };
      if (expMode === 'lambda') return { q: 'ความถี่เปลี่ยน ความยาวคลื่นและอัตราเร็วเปลี่ยนอย่างไร?', how: 'เปลี่ยน f แล้ววัด λ จากนั้นคำนวณ v = fλ', get: [['v เฉลี่ย', 'cm/s', function(){ return cells([1,2,3,4,5,6].map(function(i){ return 'tbl-v-' + i; })); }, 1]] };
      return { q: 'คลื่นน้ำมีความยาวคลื่นเท่าไร?', how: 'ปรับสโตรโบสโคปจนเห็นคลื่นหยุดนิ่ง แล้ววัดระยะระหว่างสันคลื่น', get: [['λ ล่าสุด', 'cm', function(){ return last([1,2,3,4,5,6,7].map(function(i){ return 'tbl-l-' + i; })); }, 1]] }; },

    'vpl02-32': { q: 'คลื่นน้ำชนแผ่นกั้น สะท้อนออกด้วยมุมเท่าไร?', how: 'วัดมุมตกกระทบและมุมสะท้อนจากเส้นแนวฉาก แล้วเทียบกัน',
      get: [['มุมตกกระทบ', '°', function(){ return lst(measurements, function(r){ return r.ti === '' ? null : r.ti; }); }, 1], ['มุมสะท้อน', '°', function(){ return lst(measurements, function(r){ return r.tr === '' ? null : r.tr; }); }, 1]] },

    'vpl02-32b': { q: 'แสงตกกระทบกระจก สะท้อนออกด้วยมุมเท่าไร?', how: 'วัดมุมตกกระทบและมุมสะท้อนจากเส้นแนวฉาก แล้วเทียบกัน',
      get: [['มุมตกกระทบ', '°', function(){ return lst(tableRows.filter(function(r){ return r.saved; }), function(r){ return r.ti; }); }, 1], ['มุมสะท้อน', '°', function(){ return lst(tableRows.filter(function(r){ return r.saved; }), function(r){ return r.tr; }); }, 1]] },

    'vpl02-32c': { q: 'ไมโครเวฟสะท้อนจากแผ่นโลหะด้วยมุมเท่าไร?', how: 'หมุนตัวรับหาตำแหน่งที่สัญญาณแรงที่สุด แล้วอ่านมุม', get: [['θ ที่วัดได้', '°', function(){ return lst(S.mData, function(r){ return r.th_meas; }); }, 1]] },

    'vpl02-33': function(){ var g = function(c){ return function(){ return td('#tbody' + currentExp, c, 'avg'); }; }, n = 'λ น้ำตื้น/λ น้ำลึก';
      return { 1: { q: 'คลื่นเข้าสู่น้ำตื้น ความยาวคลื่นเปลี่ยนเป็นกี่เท่า?', how: 'วัด λ ในน้ำลึกและน้ำตื้น แล้วหารกัน', get: [[n, '', g(4), 2]] },
        2: { q: 'คลื่นเข้าสู่น้ำตื้น อัตราเร็วเปลี่ยนเป็นกี่เท่า?', how: 'หาความถี่แฟลชที่ทำให้คลื่นหยุดนิ่ง แล้วคำนวณ v = fλ ของสองบริเวณ', get: [['v น้ำตื้น/v น้ำลึก', '', g(5), 2]] },
        3: { q: 'คลื่นเข้าสู่น้ำตื้น เบนไปเท่าไร?', how: 'วัดมุมตกกระทบและมุมหักเห แล้วหาอัตราส่วน sin', get: [['sin θr/sin θi', '', g(3), 2]] },
        4: { q: 'อัตราส่วนของ sin กับของ λ เท่ากันหรือไม่?', how: 'วัดทั้งมุมและ λ ในรูปเดียวกัน แล้วเทียบสองอัตราส่วน', get: [['sin θr/sin θi', '', g(5), 2], [n, '', g(6), 2]] } }[currentExp]; },

    'vpl02-33b': { q: 'แท่งตัวกลางนี้มีดรรชนีหักเห n เท่าไร?', how: 'วัดมุมในอากาศและมุมในตัวกลาง แล้วคำนวณ n = sin θ₁ / sin θ₂', get: [['n ล่าสุด', '', function(){ return lst(tableRows.filter(function(r){ return r.saved; }), function(r){ return r.n; }); }, 2]] },

    'vpl02-34': function(){
      if (curExp === 'A') return { q: 'แสงผ่านขอบมีดแล้ว เงาเป็นขอบคมหรือไม่?', how: 'ลากหัววัดบนฉาก แล้วดูความเข้มแสงใกล้ขอบเงา', get: [] };
      var a = curExp === 'B' ? manualB : curExp === 'D' ? manualD : manualC, w = curExp === 'B' ? 'ช่องเดี่ยว: วัดระยะแถบมืดจากกลางฉาก แล้วใช้ λ = a·y/(nL)' : curExp === 'D' ? 'สลิตคู่: วัดระยะแถบสว่างจากกลางฉาก แล้วใช้ λ = d·y/(nL)' : 'เกรตติง: วัดระยะแถบสว่าง หามุม แล้วใช้ λ = d sin θ / n';
      return { q: 'แสงเลเซอร์นี้มีความยาวคลื่นเท่าไร?', how: w, get: [['λ ล่าสุด', 'nm', function(){ return lst(a, function(r){ return r.lambdaCalc; }); }, 0]] }; },

    'vpl02-36': function(){
      if (part === 'C') return { q: 'ระยะวัตถุเปลี่ยน ภาพจากเลนส์เว้าเปลี่ยนอย่างไร?', how: 'เลื่อนวัตถุ แล้วดูตำแหน่ง ขนาด และทิศของภาพ', get: [] };
      if (part === 'B') return { q: 'กล้องกาลิเลโอขยายภาพกี่เท่า?', how: 'เลื่อนเลนส์ตาจนเห็นภาพชัด หา F₂ แล้วใช้ M = −F₁/F₂', get: [['M', 'เท่า', function(){ return mode === 'auto' ? null : lst(tableB, function(r){ return r.M_meas; }); }, 1]] };
      return { q: 'เลนส์เว้านี้มีความยาวโฟกัส f เท่าไร?', how: 'วัดเส้นผ่านศูนย์กลางวงแสง D ที่ระยะ X หลายค่า ต่อเส้นกราฟไปที่ D = 0', get: [['f', 'cm', function(){ var F = linearFit(tableA); return F && F.a > 0 ? -F.b / F.a : null; }, 1]] }; },

    'vpl02-37': { q: 'คลื่นนิ่งบนเชือกมีความยาวคลื่นและอัตราเร็วเท่าไร?', how: 'วัดระยะระหว่างบัพที่ติดกัน คูณ 2 ได้ λ แล้วคำนวณ v = fλ',
      get: [['λ ล่าสุด', 'm', function(){ return lst(manualData, function(r){ return r.lamMeas; }); }, 2], ['v ล่าสุด', 'm/s', function(){ return lst(manualData, function(r){ return r.vMeas; }); }, 1]] },

    'vpl02-38': function(){ var n = [1,2,3,4].filter(function(i){ var e = $id('e' + i + 'Tbody'); return e && e.closest('table').offsetParent; })[0] || kpExp || 1; kpExp = n;
      return { 1: { q: 'คลื่นบนเชือกเคลื่อนที่เร็วเท่าไร?', how: 'วัดระยะ Δx ที่คลื่นไปได้ในเวลา Δt แล้วคำนวณ v = Δx/Δt', get: [['v ล่าสุด', 'm/s', function(){ return td('#e1Tbody', 3); }, 2]] },
        2: { q: 'คลื่นบนเชือกเคลื่อนที่เร็วเท่าไร?', how: 'วัดความยาวคลื่น λ แล้วคำนวณ v = fλ', get: [['v ล่าสุด', 'm/s', function(){ return td('#e2Tbody', 4); }, 2]] },
        3: { q: 'จุดบนเชือกสั่นครบ 1 รอบใช้เวลาเท่าไร?', how: 'จับเวลาหลายรอบ แล้วคำนวณ T = เวลา ÷ จำนวนรอบ', get: [['T ล่าสุด', 's', function(){ return td('#e3Tbody', 3); }, 3]] },
        4: { q: 'คลื่นนี้มีความถี่เท่าไร?', how: 'นับลูกคลื่นที่ผ่านเส้นอ้างอิง แล้วคำนวณ f = จำนวนลูก ÷ เวลา', get: [['f ล่าสุด', 'Hz', function(){ return td('#e4Tbody', 3); }, 2]] } }[n]; },

    'vpl02-39': function(){
      if (state.exp === 'B') return { q: 'จุดสองจุดบนคลื่นมีเฟสต่างกันเท่าไร?', how: 'เลือกระยะห่าง Δx แล้วเทียบตำแหน่งบนวงกลม ระยะ 1λ เท่ากับ 360°', get: [] };
      if (state.exp === 'C') return { q: 'คลื่นสองขบวนที่เฟสต่างกัน รวมกันแล้วสูงเท่าไร?', how: 'เปลี่ยนผลต่างเฟส แล้วดูแอมพลิจูดรวม', get: [] };
      return { q: 'คลื่นดลกับคลื่นต่อเนื่องเคลื่อนที่เร็วเท่ากันหรือไม่?', how: 'คลื่นดลใช้ v = d/t คลื่นต่อเนื่องใช้ v = fλ แล้วเทียบกัน', get: [['v คลื่นดล', 'm/s', function(){ return mean(state.pulseRows, function(r){ return r.v; }); }, 2], ['v คลื่นต่อเนื่อง', 'm/s', function(){ return mean(state.contRows, function(r){ return r.v; }); }, 2]] }; },

    'vpl02-40': { q: 'พัลส์สองลูกซ้อนกัน การกระจัดรวมเป็นเท่าไร?', how: 'อ่าน y₁ และ y₂ ที่จุดเดียวกัน แล้ววัด y รวม เทียบกับ y₁ + y₂', get: [['y รวมที่วัดได้', 'cm', function(){ return lst(records.filter(function(r){ return r.measured !== null && r.measured !== ''; }), function(r){ return r.measured; }); }, 2]] },

    'vpl02-41': function(){ var a = S.expTab === 2 ? S.records2 : S.records1;
      return { q: 'คลื่นที่แทรกสอดกันมีความยาวคลื่นเท่าไร?', how: S.expTab === 2 ? 'วัดมุม θ ของแนวที่คลื่นเสริมหรือหักล้าง แล้วใช้ d sin θ = nλ' : 'วัดระยะจากแหล่งกำเนิดทั้งสองถึงจุดเดียวกัน ผลต่างระยะบอก λ', get: [['λ เฉลี่ย', 'cm', function(){ return mean(a, function(r){ return r.lamExp * 100; }); }, 2]] }; },

    'vpl02-42': { q: 'วัตถุชิ้นนี้มีขนาดเท่าไร อ่านได้ละเอียดกว่าไม้บรรทัด?', how: 'อ่านสเกลหลัก แล้วบวกค่าจากขีดเวอร์เนียร์ที่ตรงกัน', get: [['ค่าที่วัดได้', 'mm', function(){ return lst(state.records, function(r){ return r.total; }); }, 2]] },

    'vpl02-43': function(){ return { 1: { q: 'หลังบิกแบง เอกภพร้อนเท่าไรในแต่ละช่วงเวลา?', how: 'เลื่อนเวลา แล้วบันทึกอุณหภูมิและอนุภาคที่มีในแต่ละยุค', get: [] },
      2: { q: 'เอกภพขยายตัวเร็วเท่าไร และมีอายุเท่าไร?', how: 'บันทึกระยะและความเร็วของกาแล็กซี ความชันของกราฟคือ H₀ อายุหาจาก 1/H₀', get: [['H₀', 'km/s/Mpc', function(){ return cells(['o2-h0']); }, 1], ['อายุเอกภพ', 'พันล้านปี', function(){ return cells(['o2-age']); }, 1]] },
      3: { q: 'เอกภพยุคแรกสร้างฮีเลียมได้กี่เปอร์เซ็นต์?', how: 'ปรับอุณหภูมิที่อัตราส่วนนิวตรอนต่อโปรตอนหยุดเปลี่ยน แล้วบันทึก', get: [['ฮีเลียม ล่าสุด', '%', function(){ return td('#tbl3', 3); }, 1]] },
      4: { q: 'รังสีพื้นหลังของเอกภพมีอุณหภูมิเท่าไร?', how: 'ปรับ T จนเส้นโค้งทับจุดข้อมูล ค่า SSE ต่ำสุดคือค่าที่ดีที่สุด', get: [['T ที่ SSE ต่ำสุด', 'K', function(){ var b = null; [].forEach.call(document.querySelectorAll('#tbl4 tr'), function(r){ if (r.cells.length < 5) return; var t = parseFloat(r.cells[1].textContent), s = parseFloat(r.cells[4].textContent); if (isFinite(s) && (!b || s < b[1])) b = [t, s]; }); return b ? b[0] : null; }, 2]] } }[CURRENT_EXP]; },

    'vpl02-44': { q: 'เสียงในอากาศเดินทางเร็วเท่าไร?', how: 'หาความยาวหลอดที่เสียงดังที่สุด 2 ตำแหน่งที่ติดกัน ห่างกันครึ่ง λ แล้วคำนวณ v = fλ', get: [['λ ล่าสุด', 'm', function(){ return lst(state.rows, function(r){ return r.lam; }); }, 3], ['v เฉลี่ย', 'm/s', function(){ return mean(state.rows, function(r){ return r.v; }); }, 0]] },
    'vpl02-45': { q: 'กาแล็กซีที่อยู่ไกลกว่า ถอยห่างเร็วกว่าหรือไม่?', how: 'เป่าลูกโป่ง 2 ครั้ง วัดระยะที่เพิ่มขึ้น หา v แล้วดูความชันของกราฟ v กับระยะ', get: [['ความชัน v/d', 'ต่อวินาที', function(){ return cells(['g-slope']); }, 3]] },

    'vpl02-46': function(){
      if (mode === 'auto' || part === 'B') return { q: 'ระยะวัตถุ s เปลี่ยน ภาพจากกระจกเว้าเปลี่ยนอย่างไร?', how: mode === 'auto' ? 'ปรับ f และ s แล้วดูระยะภาพ s′ กับกำลังขยาย M' : 'หาตำแหน่งและความสูงของภาพ แล้วคำนวณ 1/f = 1/s + 1/s′ และ M = y′/y',
        get: mode === 'auto' ? [] : [['f ที่คำนวณได้', 'cm', function(){ return lst(tableB, function(r){ return r.f_calc; }); }, 1], ['M', '', function(){ return lst(tableB, function(r){ return r.M_meas; }); }, 2]] };
      return { q: 'กระจกเว้านี้มีความยาวโฟกัส f เท่าไร?', how: 'เลื่อนฉากจนจุดแสงเล็กที่สุด ระยะจากกระจกถึงฉากคือ f', get: [['f', 'cm', function(){ return lst(tableA.filter(function(r){ return r.fMeas !== '' && r.mk === mirLabel(); }), function(r){ return r.fMeas; }); }, 1]] }; },

    'vpl02-47': function(){ var a = rows.filter(function(r){ return r.key === rowKey(); });
      if (mtype === 'plane') return { q: 'ภาพในกระจกราบอยู่ห่างจากกระจกเท่าไร?', how: 'เลื่อนเข็มจนซ้อนกับภาพทุกมุมมอง แล้วเทียบระยะภาพกับระยะวัตถุ', get: [['ระยะวัตถุ s', 'cm', function(){ return lst(a, function(r){ return r.u; }); }, 1], ['ระยะภาพ', 'cm', function(){ return lst(a, function(r){ return Math.abs(r.v); }); }, 1]] };
      return { q: 'กระจกบานนี้มีความยาวโฟกัส f เท่าไร?', how: 'เลื่อนเข็มจนซ้อนกับภาพทุกมุมมอง ได้ s′ แล้วคำนวณ 1/f = 1/s + 1/s′', get: [['f เฉลี่ย', 'cm', function(){ return mean(a, function(r){ return r.fc; }); }, 1]] }; },

    'vpl02-48': { q: 'ของเหลวนี้มีดรรชนีหักเห n เท่าไร?', how: 'หาความลึกที่ตาเห็น แล้วคำนวณ n = ความลึกจริง ÷ ความลึกปรากฏ', get: [['n เฉลี่ย', '', function(){ return mean(rows.filter(function(r){ return r.key === liqKey(); }), function(r){ return r.nc; }); }, 2]] },
    'vpl02-49': { q: 'แสงเริ่มสะท้อนกลับหมดที่มุมเท่าไร?', how: 'เพิ่มมุมจนแสงหักเหเลียดผิว มุมนั้นคือมุมวิกฤต θc แล้วคำนวณ n = 1/sin θc',
      get: [['θc เฉลี่ย', '°', function(){ return mean(rowsB.filter(function(r){ return r.key === matKey(); }), function(r){ return r.c; }); }, 1], ['n', '', function(){ return mean(rowsB.filter(function(r){ return r.key === matKey(); }), function(r){ return r.nc; }); }, 2]] },
    'vpl02-50': function(){ if (p2Type === 'myst') return { q: 'แกนผ่านแสงของแผ่นปริศนาอยู่ที่มุมเท่าไร?', how: 'หมุนแผ่นหามุมที่แสงสว่างที่สุดหรือมืดที่สุด', get: [['φ', '°', function(){ return lst(rowsQ.filter(function(r){ return r.m === mysteryId; }), function(r){ return r.phi; }); }, 0]] };
      return { q: 'หมุนแผ่นโพลารอยด์ไปมุม θ แสงผ่านได้กี่ส่วน?', how: 'วัดความเข้มแสงที่มุมต่าง ๆ แล้วเทียบ I/I₀ กับ cos² θ', get: [['I/I₀ ล่าสุด', '', function(){ var a = rowsA.filter(function(r){ return !r.m; }), z = ref0(); return a.length > 1 && z ? a[a.length - 1].I / z.I0 : null; }, 2]] }; },
    'vpl02-51': { q: 'ปริซึมเบนแสงน้อยที่สุดเท่าไร และมีดรรชนีหักเห n เท่าไร?', how: 'หมุนปริซึมหามุมเบี่ยงเบนที่น้อยที่สุด δmin แล้วคำนวณ n = sin((A+δmin)/2) / sin(A/2)',
      get: [['δmin', '°', function(){ return lst(rowsB.filter(function(r){ return r.key === matKey(); }), function(r){ return r.dm; }); }, 1], ['n', '', function(){ return lst(rowsB.filter(function(r){ return r.key === matKey(); }), function(r){ return r.nc; }); }, 3]] },
    'vpl02-52': function(){ if (part === 'B') return { q: 'รุ้งแต่ละสีอยู่ที่มุมเท่าไร?', how: 'วัดมุมของแถบสีบนฉาก แล้วเทียบสีแดงกับสีม่วง', get: [['θ ล่าสุด', '°', function(){ return lst(rowsB, function(r){ return r.t; }); }, 1]] };
      var a = rowsA.filter(function(r){ return r.lam === lam && r.liq === liqKey() && r.ord === ord; }).map(function(r){ return r.t; }), p = ord === 1;
      return { q: p ? 'รุ้งปฐมภูมิเกิดที่มุมมากที่สุดเท่าไร?' : 'รุ้งทุติยภูมิเกิดที่มุมน้อยที่สุดเท่าไร?', how: 'เลื่อนลำแสงให้ห่างแนวกลาง (b) ทีละค่า วัดมุม θ แล้วหาจุดที่ θ เปลี่ยนทิศ', get: [[p ? 'θ มากที่สุดที่วัดได้' : 'θ น้อยที่สุดที่วัดได้', '°', function(){ return a.length > 1 ? Math[p ? 'max' : 'min'].apply(null, a) : null; }, 1]] }; },
    'vpl02-53': { q: 'แสงเลเซอร์นี้มีความยาวคลื่นเท่าไร?', how: 'วัดระยะจากแถบกลางถึงแถบที่ n แล้วคำนวณ λ จากระยะห่างของช่องและระยะถึงฉาก', get: [['λ เฉลี่ย', 'nm', function(){ return mean(rows.filter(function(r){ return r.key === setupKey(); }), function(r){ return r.lc; }); }, 0]] },

    'vpl02-116': { q: 'แสงผ่านของเหลวหลายชั้น มีค่าใดที่ไม่เปลี่ยน?', how: 'วัดมุม θ ในแต่ละชั้น แล้วเทียบ n sin θ ของทุกชั้น', get: [['n sin θ ชั้นบน', '', function(){ return lst(hist, function(r){ return r.per[0].k === 'mystery' ? null : r.per[0].ns; }); }, 2], ['n sin θ ชั้นล่าง', '', function(){ return lst(hist, function(r){ var p = r.per[r.per.length - 1]; return p.k === 'mystery' ? null : p.ns; }); }, 2]] },
    'vpl02-117': { q: 'ยิงแสงเอียงได้มากที่สุดเท่าไร แสงจึงยังไปถึงปลายใยแสง?', how: 'เพิ่มมุม θ ทีละน้อย บันทึกผล จนแสงรั่วออกข้างเส้นใย', get: [['θ มากสุดที่ไม่รั่ว', '°', function(){ var a = rows.filter(function(r){ return r.ok && r.n1 === st.n1 && r.n2 === n2Now(); }).map(function(r){ return Math.abs(r.th); }); return a.length ? Math.max.apply(null, a) : null; }, 1]] },
    'vpl02-118': { q: 'หลอดไฟใต้น้ำทำให้เห็นวงสว่างบนผิวน้ำ รัศมีเท่าไร?', how: 'เปลี่ยนความลึก d แล้วบันทึกรัศมี r ดูว่า r/d เท่าเดิมหรือไม่', get: [['r ล่าสุด', 'm', function(){ return lst(rows, function(r){ return r.r; }); }, 2], ['r/d', '', function(){ return lst(rows, function(r){ return r.r / r.d; }); }, 2]] },
    'vpl02-119': { q: 'กระจกราบ 2 บานทำมุมกัน เห็นภาพกี่ภาพ?', how: 'ปรับมุม θ ทายจำนวนภาพ แล้วนับจริง หาความเกี่ยวข้องกับ 360°/θ', get: [['ภาพที่เห็นล่าสุด', 'ภาพ', function(){ return lst(rec, function(r){ return r.seen; }); }, 0]] },
    'vpl02-120': { q: 'แสงสะท้อนกระจกสองบาน เบนไปจากเดิมเท่าไร?', how: 'เล็งให้แสงสะท้อน 2 ครั้ง เปลี่ยนแนวแสง แล้วดูว่ามุมเบน δ เปลี่ยนหรือไม่', get: [['δ ล่าสุด', '°', function(){ return lst(hist.filter(function(r){ return r.N === 2; }), function(r){ return r.d; }); }, 1]] },
    'vpl02-121': { q: 'ทำไมกระจกเห็นภาพ แต่กระดาษไม่เห็นภาพ?', how: 'เลื่อนความขรุขระของผิว แล้วดูทิศของแสงสะท้อนแต่ละเส้น', get: [] },
    'vpl02-122': function(){ var a = rows.filter(function(r){ return r.surf === surfKey(); });
      return part === 'A' ? { q: 'บล็อกบนแผ่นไม้คู่นี้มีสัมประสิทธิ์ความเสียดทาน µ เท่าไร?', how: 'เติมกรวดในถังจนบล็อกไหลด้วยความเร็วคงตัว แล้วคำนวณ µ = น้ำหนักถัง ÷ น้ำหนักบล็อก', get: [['µ เฉลี่ย', '', function(){ return mean(a, function(r){ return r.c; }); }, 2]] }
        : { q: 'เอียงแผ่นไม้กี่องศา บล็อกจึงไหลลงด้วยความเร็วคงตัว?', how: 'เอียงทีละน้อยจนบล็อกไหลสม่ำเสมอ แล้วคำนวณ µ = ความสูง ÷ ฐาน', get: [['µ เฉลี่ย', '', function(){ return mean(a, function(r){ return r.ct; }); }, 2]] }; },

    'vpl02-149': { q: 'เสียงในอากาศเดินทางเร็วเท่าไร?', how: 'จับเวลาที่เสียงไปถึงไมค์สองตัว แล้วใช้ v = ระยะ ÷ เวลา ลองหลายอุณหภูมิ', get: [['v ที่ห้องนี้', 'm/s', ck('v')], ['T ห้องปริศนา', '°C', ck('m')]] },
    'vpl02-150': { q: 'ต้องอยู่ห่างลำโพงเท่าไร จึงปลอดภัยต่อหู?', how: 'วัดความเข้มเสียง I ที่ระยะต่าง ๆ แล้วหาระยะที่ระดับเสียงเหลือ 85 dB', get: [['ระยะปลอดภัย', 'm', ck('d')], ['P ลำโพงปริศนา', 'mW', ck('m')]] },
    'vpl02-151': { q: 'เสียงปริศนามีความถี่เท่าไร?', how: 'วัดคาบ T จากรูปคลื่นบนสโคป แล้วคำนวณ f = 1/T', get: [['f บีตส์', 'Hz', ck('b')], ['f ปริศนา', 'Hz', ck('m')]] },
    'vpl02-152': { q: 'รถปริศนาวิ่งเร็วเท่าไร ฟังจากเสียงได้หรือไม่?', how: 'วัดความถี่ที่ได้ยินตอนรถเข้าหาและออกห่าง แล้วคำนวณอัตราเร็ว', get: [['f′ ขาเข้า', 'Hz', ck('p')], ['v รถปริศนา', 'm/s', ck('m')]] },
    'vpl02-162': { q: 'แผ่นกรองสีปริศนายอมให้แสงแต่ละสีผ่านกี่เปอร์เซ็นต์?', how: 'เปิดแสงทีละสี วัดค่าก่อนและหลังใส่แผ่นกรอง แล้วหารกัน', get: [['แดง', '%', ck('r')], ['เขียว', '%', ck('g')], ['น้ำเงิน', '%', ck('b')]] },
    'vpl02-169': { q: 'เครื่องกลชนิดใดผ่อนแรงได้มากที่สุด?', how: 'วัดแรงที่ใช้ F กับน้ำหนักที่ยก W แล้วเทียบ W/F ของเครื่องกล 6 ชนิด', get: [['ผ่อนแรงมากที่สุด', '', an('ans-best')], ['มวลก้อนปริศนา', 'kg', an('ans-mm', 'ansMysMsg')]] },
    'vpl02-170': { q: 'ส้อมเสียงปริศนามีความถี่เท่าไร?', how: 'ฟังคู่กับเสียงที่รู้ความถี่ นับบีตต่อวินาที บีตคือผลต่างของความถี่', get: [['f ปริศนา', 'Hz', ck('m')]] },
    'vpl02-171': { q: 'ดาวเคราะห์ปริศนามีแกนเอียงเท่าไร และดวงจันทร์โคจรเอียงเท่าไร?', how: 'กด 🕵 ดาวเคราะห์ปริศนา แล้วอ่านค่าสูงสุดของกราฟ δ☉ และ β☾',
      get: [['แกนเอียง ε', '°', sticky(/✅[^]*ความเอียงแกน/, 'mEps', function(){ return mys ? mysE : null; })], ['วงโคจรเอียง i', '°', sticky(/✅[^]*มุมเอียงวงโคจร/, 'mInc', function(){ return mys ? mysI : null; })]] },
    'vpl02-172': function(){
      if (part === 'B') return { q: 'เลนส์สองชิ้นที่วางห่างกัน ให้ภาพใหญ่กี่เท่า?', how: 'ภาพจากชิ้นแรกเป็นวัตถุของชิ้นที่สอง วัดขนาดภาพสุดท้าย แล้วเทียบกับ M₁ × M₂', get: [['M ที่วัดได้', '', function(){ return lst(tblB, function(r){ return r.M_m; }); }, 2]] };
      if (part === 'C') return { q: 'กล้องที่ประกอบเองขยายภาพได้กี่เท่า?', how: 'เลื่อนเลนส์ตาจนเห็นภาพชัด แล้ววัดกำลังขยาย', get: [['M ที่วัดได้', 'เท่า', function(){ return lst(tblC, function(r){ return r.M_m; }); }, 1]] };
      return { q: 'เลนส์ปริศนามีความยาวโฟกัสเท่าไร?', how: 'ประกบกับเลนส์ที่รู้ค่า หา f รวม แล้วคำนวณ 1/f = 1/f₁ + 1/f₂', get: [['f₂ ล่าสุด', 'cm', function(){ return lst(tblA, function(r){ return r.f2m; }); }, 1]] }; },

    /* ═══ VPL02 ไฟฟ้าสถิต ═══ */
    'vpl02-54': { q: 'แท่งปริศนามีประจุบวก ลบ หรือไม่มีประจุ?', how: 'ทำให้อิเล็กโทรสโคปมีประจุที่รู้ชนิด นำแท่งเข้าใกล้ แล้วดูว่าแผ่นทองกางออกหรือหุบ', get: [] },
    'vpl02-55': function(){ var a = rowsA.concat(rowsB).filter(function(w){ return w.r >= 10 && w.tared && !w.hid && w.qa; });
      if (S.B.mys) return { q: 'ทรงกลมปริศนามีประจุเท่าไร?', how: 'วัดแรงที่ระยะ r หลายค่า แล้วใช้ F = kq₁q₂/r² หา q', get: [['q ปริศนา เฉลี่ย', 'nC', function(){ return mean(a.filter(function(w){ return w.mys && w.mysId === MYS.id; }), function(w){ return rowF(w) * w.r * w.r / 1e4 / (KC * w.qa) * Math.pow(2, w.nB) * 1e9; }); }, 1]] };
      return { q: 'ประจุสองลูกผลักกันแรงเท่าไร และค่าคงตัว k เท่าไร?', how: 'วัดแรง F ที่ระยะ r หลายค่า แล้วคำนวณ k = Fr²/(q₁q₂)', get: [['k เฉลี่ย', '×10⁹ N·m²/C²', function(){ return mean(a.filter(function(w){ return !w.mys && w.qb; }), function(w){ return rowF(w) * w.r * w.r / 1e4 / (w.qa * w.qb) / 1e9; }); }, 2]] }; },
    'vpl02-56': function(){ return part === 'B' ? { q: 'ลูกบอลระหว่างแผ่นขนานมีประจุเท่าไร?', how: 'วัดระยะที่ลูกบอลเบน x ที่ความต่างศักย์ต่าง ๆ แล้วใช้ tan θ = qE/(mg)',
        get: [['q เฉลี่ย', 'nC', function(){ return mean(rowsB.filter(function(r){ return r.tag === tagKey() && r.V; }), function(r){ return tanOf(r.x) * M_BALL * G / (r.V * 1e5 / r.d) * 1e9; }); }, 2]] }
      : { q: 'เส้นสนามไฟฟ้ารอบขั้วแต่ละแบบเป็นรูปอะไร?', how: 'ทายรูปก่อน แล้วเปิดไฟดูการเรียงตัวของผงในน้ำมัน', get: [] }; },
    'vpl02-57': function(){ return cfg === 'bars' ? { q: 'สนามไฟฟ้าระหว่างแท่งขนานมีขนาดเท่าไร?', how: 'วัดศักย์ V ที่ตำแหน่ง x ต่าง ๆ ความชันของกราฟ V กับ x คือขนาดของ E',
        get: [['E', 'V/m', function(){ var F = fit(rows.filter(function(r){ return r.cfg === cfg && Math.abs(r.x) <= 5 && r.mys === (rows[rows.length - 1] || {}).mys; }).map(function(r){ return [r.x, r.v]; })); return F ? Math.abs(F.m) * 100 : null; }, 0]] }
      : { q: 'จุดใดบ้างที่มีศักย์ไฟฟ้าเท่ากัน?', how: 'ลากหัววัดหาจุดที่ได้ค่าเท่าเดิม ปักจุด แล้วเชื่อมเป็นเส้นศักย์เท่ากัน', get: [] }; },
    'vpl02-58': { q: 'ตัวเก็บประจุแผ่นขนานมีความจุเท่าไร และขึ้นกับอะไร?', how: 'วัดประจุ Q กับความต่างศักย์ V คำนวณ C = Q/V แล้วลองเปลี่ยนระยะห่าง d',
      get: [['C ล่าสุด', 'pF', function(){ return lst(rowsA, function(r){ return r.Q / r.V * 1000; }); }, 1], ['ε₀', '×10⁻¹² F/m', function(){ var a = rowsA.filter(function(r){ return r.diel === 'air' && r.V > 0 && r.R === R_cm; }), F = fit(a.map(function(r){ return [1000 / r.d, r.Q / r.V * 1000]; })); return F ? F.m / (Math.PI * Math.pow(R_cm / 100, 2)) : null; }, 1]] },
    'vpl02-59': { q: 'ตัวเก็บประจุนี้มีความจุ C เท่าไร?', how: 'จดความต่างศักย์ขณะคายประจุ ความชันของกราฟ ln V กับ t คือ −1/RC', get: [['C', 'µF', an('in-C', 'ansBox')]] },
    'vpl02-60': { q: 'อิเล็กตรอน 1 ตัวมีประจุเท่าไร?', how: 'วัดประจุของหยดน้ำมันหลายหยด แล้วหาค่าที่หารประจุทุกหยดได้ลงตัว',
      get: [['q ล่าสุด', '×10⁻¹⁹ C', function(){ return lst(rows, function(r){ return calcRow(r).q * 1e19; }); }, 2], ['e', '×10⁻¹⁹ C', function(){ var a = rows.filter(inAnalysis).map(function(r){ return calcRow(r).q * 1e19; }), e = +$id('sl-e').value, n = a.map(function(q){ return Math.max(1, Math.round(q / e)); }), t = 0, u = 0;
        if (a.length < 3) return null; a.forEach(function(q, i){ t += Math.pow(q / e - n[i], 2); u += n[i]; }); var b = avg(a) * a.length / u; return Math.sqrt(t / a.length) < .16 && b >= 1.4 ? b : null; }, 2]] },
    'vpl02-61': function(){ var r = rec[topo] || null;
      if (guidePart === 'D') return { q: 'ตัวเก็บประจุปริศนา Cx มีความจุเท่าไร?', how: 'ต่ออนุกรมกับ C₁ ที่รู้ค่า วัดความจุรวม แล้วคำนวณ 1/Cx = 1/C รวม − 1/C₁', get: [['Cx', 'µF', function(){ var x = topo === 'ser2' && r ? r.slots.indexOf('X') : -1, c = x < 0 ? null : r.C[1 - x]; return r.Cab && c > r.Cab ? c * r.Cab / (c - r.Cab) : null; }, 1]] };
      if (guidePart === 'C') return { q: 'ตัวเก็บประจุที่มีประจุต่อกับตัวเปล่า ความต่างศักย์เหลือเท่าไร?', how: 'วัดความต่างศักย์ก่อนต่อและหลังต่อ แล้วใช้ประจุรวมเท่าเดิม', get: [['V ก่อนต่อ', 'V', function(){ return rec.share.before; }, 2], ['V หลังต่อ', 'V', function(){ return avg(rec.share.after.filter(function(x){ return x != null; })); }, 2]] };
      if (guidePart === 'B') return { q: 'ตัวเก็บประจุแต่ละตัวได้ความต่างศักย์เท่าไร?', how: 'อัดประจุ วัด V ของแต่ละตัว แล้วเทียบผลรวมกับ V ทั้งวงจร', get: [['V₁', 'V', function(){ return r.V['0']; }, 2], ['V₂', 'V', function(){ return r.V['1']; }, 2], ['V รวม', 'V', function(){ return r.V.AB; }, 2]] };
      return { q: 'ต่อตัวเก็บประจุหลายตัว ความจุรวมเป็นเท่าไร?', how: 'วัดความจุแต่ละตัวและความจุรวม เทียบแบบอนุกรมกับแบบขนาน', get: [['C รวม วงจรนี้', 'µF', function(){ return r && r.Cab; }, 2]] }; },

    /* ═══ VPL02 วงกลม งาน พลังงาน โมเมนตัม ═══ */
    'vpl02-62': { q: 'จุกยางที่แกว่งอยู่มีมวลเท่าไร?', how: 'จับเวลาการหมุน หาคาบ T แล้วคำนวณ m = FT²/(4π²L)', get: [['มวลเฉลี่ย', 'g', function(){ return mean(rows.filter(function(r){ return r.s === st; }), function(r){ return r.mc; }); }, 1]] },
    'vpl02-63': { q: 'ลูกตุ้มที่แกว่งเป็นวงบอกค่า g ได้เท่าไร?', how: 'วัดความสูง h จากจุดแขวนถึงระนาบวง จับคาบ T แล้วคำนวณ g = 4π²h/T²', get: [['g เฉลี่ย', 'm/s²', function(){ return mean(rows.filter(function(r){ return r.pl === place; }), function(r){ return r.g; }); }, 2]] },
    'vpl02-64': function(){ return part === 'B' ? { q: 'ผิวถนนนี้มีสัมประสิทธิ์ความเสียดทาน µ เท่าไร?', how: 'เพิ่มความเร็วจนรถเริ่มไถล แล้วคำนวณ µ จากความเร็วนั้น', get: [['µ เฉลี่ย', '', function(){ return mean(rowsB.filter(function(r){ return r.surf === surf; }), function(r){ return r.mu; }); }, 2]] }
      : { q: 'รถเข้าโค้งเอียงด้วยความเร็วเท่าไร จึงไม่ต้องใช้แรงเสียดทาน?', how: 'ปรับความเร็วจนแรงเสียดทานเป็นศูนย์ แล้วเทียบ v²/(Rg) กับ tan θ', get: [['v ล่าสุด', 'm/s', function(){ return lst(rowsA, function(r){ return r.v; }); }, 1], ['v²/(Rg)', '', function(){ return lst(rowsA, function(r){ return r.q; }); }, 3], ['tan θ', '', function(){ return lst(rowsA, function(r){ return r.tan; }); }, 3]] }; },
    'vpl02-65': { q: 'ต้องปล่อยจากสูงอย่างน้อยเท่าไร จึงจะวิ่งผ่านจุดบนสุดของวงรอบ?', how: 'ลดความสูงที่ปล่อยทีละน้อย บันทึกว่าผ่านหรือหลุด แล้วเทียบ h กับรัศมี R',
      get: [['h/R ต่ำสุดที่ผ่าน', '', function(){ var l = rows[rows.length - 1], a = l ? rows.filter(function(r){ return r.obj === l.obj && r.R === l.R && r.res === 'ผ่านวงรอบ'; }).map(function(r){ return r.h / r.R; }) : []; return a.length ? Math.min.apply(null, a) : null; }, 2]] },
    'vpl02-66': { q: 'วัตถุบนแผ่นหมุนมีสัมประสิทธิ์ความเสียดทานสถิต µₛ เท่าไร?', how: 'เพิ่มรอบหมุนจนวัตถุเริ่มไถล แล้วคำนวณ µₛ = ω²r/g', get: [['µₛ เฉลี่ย', '', function(){ var l = rows[rows.length - 1]; return l ? mean(rows.filter(function(r){ return r.t === l.t; }), function(r){ return r.mu; }) : null; }, 2]] },
    'vpl02-67': { q: 'ล้อที่ต่อกัน ขอบล้อเร็วเท่ากันหรือหมุนเร็วเท่ากัน?', how: 'จับคาบ T และวัดอัตราเร็วที่ขอบ v ของแต่ละล้อ แล้วเทียบ ω กับ v', get: [['v ล้อแรก', 'm/s', function(){ var l = rows[rows.length - 1]; return l ? rows.filter(function(r){ return r.id === l.id; })[0].v : null; }, 2], ['v ล้อท้าย', 'm/s', function(){ return lst(rows, function(r){ return r.v; }); }, 2]] },
    'vpl02-68': { q: 'วัตถุหมุนเป็นวงกลมด้วยความเร็วคงที่ มีความเร่งเท่าไร และชี้ไปทางไหน?', how: 'ลบเวกเตอร์ v₂ − v₁ จากภาพแฟลช หารด้วย Δt แล้วเทียบกับ v²/r', get: [['a จากภาพ', 'm/s²', function(){ return lst(rows, function(r){ return r.a; }); }, 2], ['v²/r', 'm/s²', function(){ return lst(rows, function(r){ return r.v2r; }); }, 2]] },
    'vpl02-69': { q: 'ดาวที่ดาวเทียมโคจรอยู่มีมวลเท่าไร?', how: 'ปล่อยดาวเทียมให้โคจรเป็นวงกลม วัดรัศมี r กับคาบ T แล้วคำนวณ M = 4π²r³/(GT²)', get: [['มวลเฉลี่ย', '×10²⁴ kg', function(){ return mean(rows.filter(function(r){ return r.pl === pl && r.circ; }), function(r){ return r.GMT * 1e9 / 6.674e-11 / 1e24; }); }, 2]] },
    'vpl02-70': { q: 'ลากกล่องทำงานเท่าไร และพื้นมีสัมประสิทธิ์ความเสียดทาน µk เท่าไร?', how: 'อ่านแรง F ขณะลากด้วยความเร็วคงตัว งาน = F cos θ × ระยะทาง แล้วหา µk', get: [['µk', '', an('in-mu', 'mystMsg')]] },
    'vpl02-71': { q: 'สปริง A มีค่าคงตัว k เท่าไร และก้อนปริศนามีมวลเท่าไร?', how: 'แขวนตุ้ม วัดระยะยืด x ความชันของกราฟ F กับ x คือ k แล้วใช้ m = kx/g', get: [['k ของ A', 'N/m', an('ans-k')], ['มวลปริศนา', 'g', an('ans-m')]] },
    'vpl02-72': { q: 'งานที่ทำกับรถเท่ากับพลังงานจลน์ที่เพิ่มหรือไม่ และรถมีมวลเท่าไร?', how: 'วัดความเร็วที่โฟโตเกตสองตัว แล้วเทียบ งาน = แรง × ระยะ กับ ½mv² ที่เพิ่มขึ้น', get: [['มวลรถ', 'g', an('ans-m')], ['แรงเสียดทาน', 'N', an('ans-f')]] },
    'vpl02-73': { q: 'ดาวปริศนามี g เท่าไร?', how: 'ปล่อยแผ่นเลื่อนจากความสูง h หลายค่า วัด v ที่ปลายราง ความชันของกราฟ v² กับ h คือ 2g', get: [['g ดาวปริศนา', 'm/s²', an('ans-g')]] },
    'vpl02-74': { q: 'สปริงมีค่าคงตัว k เท่าไร และลูกจะตกที่ไหน?', how: 'ยิงหลายระยะอัด x หา v จากระยะตก แล้วใช้ ½kx² = ½mv²', get: [['k ของ A', 'N/m', an('ans-kA', 'ansAMsg')], ['k ของ B', 'N/m', an('ans-kB', 'ansBMsg')], ['R ที่ทำนาย', 'cm', an('ans-R')]] },
    'vpl02-75': { q: 'ผิวปริศนามีสัมประสิทธิ์ความเสียดทาน µk เท่าไร?', how: 'ปล่อยบล็อกไถลจนหยุด วัดระยะ s กับความเร็วต้น v ความชันของกราฟ v² กับ s คือ 2µkg', get: [['µk', '', an('ans-mu')]] },
    'vpl02-76': { q: 'มอเตอร์ยกของหนักเท่าไร จึงใช้ไฟคุ้มที่สุด?', how: 'หากำลังที่ได้ mgh/t เทียบกับกำลังไฟฟ้า VI ที่โหลดต่าง ๆ แล้วหาประสิทธิภาพสูงสุด', get: [['โหลดที่คุ้มที่สุด', 'g', an('ans-opt')], ['I₀ ไม่มีโหลด', 'A', an('ans-i0', 'ansI0Msg')]] },
    'vpl02-77': { q: 'พื้นเอียงและรอกผ่อนแรงได้เท่าไร และก้อนปริศนาหนักเท่าไร?', how: 'วัดแรงดึง F ระยะดึง d ความสูง h แล้วหาประสิทธิภาพ นำไปหามวลปริศนา', get: [['µk พื้นเอียง', '', an('ans-mu')], ['มวลปริศนา', 'kg', an('ans-mm', 'ansMysMsg')]] },
    'vpl02-78': { q: 'วัสดุในถาดปริศนาต้านหมุดด้วยแรงเท่าไร?', how: 'ปล่อยตุ้มจากความสูง h วัดระยะที่หมุดจม d แล้วใช้ mgh = F₀d', get: [['F₀', 'N', an('ans-f')], ['d ที่ทำนาย', 'mm', an('ans-d', 'ansPMsg')]] },
    'vpl02-79': { q: 'รถปริศนา X มีมวลเท่าไร?', how: 'หาพื้นที่ใต้กราฟแรงกับเวลา ได้การดล J แล้วใช้ J = m × Δv', get: [['มวล X', 'g', an('ans-m')]] },
    'vpl02-80': { q: 'รถชนแล้วติดกัน โมเมนตัมรวมเปลี่ยนหรือไม่ และรถ X มีมวลเท่าไร?', how: 'วัดความเร็วก่อนและหลังชน แล้วให้ mv ก่อนชน = mv หลังชน', get: [['มวล X', 'g', an('ans-m')], ['Ek ที่เหลือ', '%', an('ans-k')]] },
    'vpl02-81': { q: 'รถชนแล้วแยกกัน โมเมนตัมรวมเปลี่ยนหรือไม่ และรถ X มีมวลเท่าไร?', how: 'วัดความเร็วรถทั้งสองก่อนและหลังชน แล้วเทียบโมเมนตัมรวม', get: [['e ของยาง Y', '', an('ans-e')], ['มวล X', 'g', an('ans-m')]] },
    'vpl02-82': { q: 'รถสองคันดีดออกจากกัน รถ X มีมวลเท่าไร?', how: 'วัดความเร็วของรถทั้งสอง โมเมนตัมต้องเท่ากันและทิศตรงข้าม', get: [['มวล X', 'g', an('ans-m')], ['Ek ของรถ A', '%', an('ans-k')]] },
    'vpl02-83': { q: 'ลูกยางชนกันเฉียง ลูกปริศนา X มีมวลเท่าไร?', how: 'วัดระยะและมุมจากภาพแฟลช แล้วให้โมเมนตัมแกน x และแกน y เท่าเดิม', get: [['มวล X', 'g', an('ans-m')], ['มุมหลังชน', '°', an('ans-k')]] },
    'vpl02-84': { q: 'ลูกบอลพุ่งเร็วเท่าไร และลูกปริศนา X มีมวลเท่าไร?', how: 'วัดมุมที่ลูกตุ้มแกว่งขึ้น หาความเร็วหลังชน แล้วใช้โมเมนตัมหาความเร็วก่อนชน', get: [['มวล X', 'g', an('ans-m')], ['Ek ที่หายไป', '%', an('ans-k')]] },
    'vpl02-85': { q: 'ลูกบอล X กระดอนได้ดีแค่ไหน (ค่า e)?', how: 'วัดความสูงก่อนและหลังกระดอน แล้วคำนวณ e = √(h หลัง/h ก่อน)', get: [['e ของ X', '', an('ans-e')], ['h กระดอนครั้งที่ 2', 'cm', an('ans-k')]] },
    'vpl02-86': { q: 'ปล่อยลูกเหล็ก n ลูก ทำไมออกไป n ลูก และลูกปริศนา X มีมวลเท่าไร?', how: 'วัดความเร็วเข้าและออก แล้วเทียบโมเมนตัมกับพลังงานจลน์', get: [['มวล X', 'g', an('ans-m')], ['Ek ถ้าออกลูกเดียว', '%', an('ans-k')]] },

    /* ═══ VPL03–04 การวัด ฟิสิกส์ยุคใหม่ ═══ */
    'vpl03-1': { q: 'ทรงกระบอกกลวงมีขนาดภายนอก ภายใน และลึกเท่าไร?', how: 'วัดซ้ำหลายตำแหน่งด้วยเวอร์เนียร์และไมโครมิเตอร์ แล้วหาค่าเฉลี่ย',
      get: [['D', 'outer', 2], ['d', 'inner', 2], ['h', 'depth', 2], ['t', 'thick', 3]].map(function(x){ return [x[0] + ' เฉลี่ย', 'mm', function(){ var m = mean(state.records[x[1]], function(r){ return typeof r === 'number' ? r : r.val; }); return m != null && x[1] === 'thick' && state.zeroRead ? m - state.zeroRead.val : m; }, x[2]]; }) },
    'vpl04-87': { q: 'ไฮโดรเจนเปล่งแสงสีใดบ้าง และค่าคงตัวริดเบิร์ก R เท่าไร?', how: 'วัดมุมของแต่ละเส้นสี หา λ ความชันของกราฟ 1/λ กับ (¼ − 1/n²) คือ R', get: [['R', '×10⁷ m⁻¹', an('ans-R')], ['แก๊ส X', '', an('ans-gas', 'ansGMsg')]] },
    'vpl04-88': { q: 'ค่าคงตัวของพลังค์ h มีค่าเท่าไร และแคโทดทำจากโลหะอะไร?', how: 'วัดศักย์หยุดยั้ง Vs ของแสงหลายสี ความชันของกราฟ Vs กับ f คือ h/e', get: [['h', '×10⁻³⁴ J·s', an('ans-h')], ['W', 'eV', an('ans-w')], ['โลหะ', '', an('ans-m')]] },
    'vpl04-89': { q: 'อะตอมในหลอด X รับพลังงานครั้งละเท่าไร และเป็นธาตุอะไร?', how: 'เพิ่มความต่างศักย์ ดูกระแสที่ตกเป็นช่วง ๆ ระยะห่างของจุดต่ำสุดคือพลังงานนั้น', get: [['พลังงานกระตุ้น', 'eV', an('ans-e')], ['ธาตุ X', '', an('ans-x')]] },
    'vpl04-90': { q: 'อิเล็กตรอนมีประจุต่อมวล e/m เท่าไร?', how: 'วัดรัศมีวงของลำอิเล็กตรอนในสนามแม่เหล็ก แล้วคำนวณ e/m = 2V/(B²r²)', get: [['e/m', '×10¹¹ C/kg', an('ans-em', 'ansEMMsg')]] },
    'vpl04-91': { q: 'อิเล็กตรอนเป็นคลื่นได้หรือไม่ และได้ค่า h เท่าไร?', how: 'วัดวงแหวนเลี้ยวเบนที่ความต่างศักย์ต่าง ๆ ใช้ความชันของกราฟ D กับ 1/√V หา h', get: [['h', '×10⁻³⁴ J·s', an('ans-h')], ['d ผลึก X', 'nm', an('ans-d')]] },
    'vpl04-92': { q: 'เป้าปริศนา X เป็นธาตุเลขอะตอมเท่าไร?', how: 'วัดความยาวคลื่นรังสีเอกซ์ของแต่ละเป้า แล้วเทียบกราฟ √f กับเลขอะตอม Z', get: [['h', '×10⁻³⁴ J·s', an('ans-h')], ['Z ของ X', '', an('ans-z')]] },
    'vpl04-93': { q: 'แผ่นปริศนา X มีเลขอะตอมเท่าไร?', how: 'นับอนุภาคแอลฟาที่กระเจิงมุมต่าง ๆ แล้วเทียบจำนวนกับแผ่นทอง', get: [['เลขชี้กำลัง', '', an('ans-n')], ['Z ของ X', '', an('ans-z')]] },
    'vpl04-94': { q: 'แหล่งปริศนาร้อนเท่าไร ดูจากแสงได้หรือไม่?', how: 'หาความยาวคลื่นที่สว่างที่สุดของแต่ละอุณหภูมิ ได้ค่า b แล้วใช้ T = b/λ', get: [['b', '×10⁻³ m·K', an('ans-b')], ['T แหล่งปริศนา', 'K', an('ans-t')]] },
    'vpl04-95': { q: 'ตัวอย่าง X มีครึ่งชีวิตเท่าไร?', how: 'นับรังสีทุกช่วงเวลา ลบรังสีพื้นหลัง ความชันของกราฟ ln N กับ t ให้ครึ่งชีวิต', get: [['T½ ของ X', 's', an('ans-t')], ['ความหนาครึ่งค่า', 'mm', an('ans-h')], ['รังสีของ Y', '', an('ans-y')]] },
    'vpl04-157': { q: 'แหล่งปริศนาปล่อยรังสีชนิดใด?', how: 'เปิดสนามแม่เหล็ก ดูว่ารังสีเบนไปทางไหน แล้วใส่แผ่นกั้นทดสอบ', get: [['มุมเบนของบีตา', '°', ck('p')]] },
    'vpl04-158': { q: 'นิวเคลียสปริศนายึดกันด้วยพลังงานเท่าไรต่อนิวคลีออน?', how: 'หามวลที่หายไป คูณ 931.5 ได้พลังงาน แล้วหารด้วยเลขมวล A', get: [['Q ฟิชชัน', 'MeV', ck('fs')], ['Q ฟิวชัน', 'MeV', ck('fu')], ['ปริศนา', 'MeV', ck('m')]] },
    'vpl04-159': { q: 'ต้องใส่แท่งควบคุมลึกเท่าไร ปฏิกิริยาจึงคงที่?', how: 'เลือกเตาปริศนา ปรับแท่งจนจำนวนนิวตรอนไม่เพิ่มไม่ลด (k = 1)', get: [['ความลึกแท่ง', '%', ck('r')]] },
    'vpl04-166': { q: 'U-238 ต้องสลายกี่ครั้งจึงกลายเป็นตะกั่ว?', how: 'แอลฟาทำให้ A ลด 4 และ Z ลด 2 บีตาทำให้ Z เพิ่ม 1 แล้วนับจากต้นถึงปลาย', get: [['แอลฟา', 'ครั้ง', ck('a')], ['บีตา', 'ครั้ง', ck('b')], ['แอลฟาของ Th-232', 'ครั้ง', ck('m')]] },
    'vpl04-167': { q: 'ตัวอย่างโบราณมีอายุกี่ปี และต้องกั้นรังสีหนาเท่าไร?', how: 'วัดความหนาที่รังสีลดครึ่งหนึ่ง และเทียบคาร์บอน-14 ที่เหลือกับครึ่งชีวิต 5,730 ปี', get: [['ความหนาครึ่งค่า', 'cm', ck('h')], ['รังสีธรรมชาติ', 'mSv/ปี', ck('d')], ['อายุ', 'ปี', ck('m')]] },
    'vpl04-168': { q: 'อนุภาคปริศนาประกอบด้วยควาร์กอะไรบ้าง?', how: 'ใส่ควาร์กทีละตัว รวมประจุและเลขแบริออนให้ตรงกับอนุภาคปริศนา', get: [] },

    /* ═══ VPL05 ของไหล ═══ */
    'vpl05-98': { q: 'ของเหลว X มีความหนาแน่นเท่าไร?', how: 'วัดความดันที่ความลึกต่าง ๆ ความชันของกราฟ P กับ h คือ ρg', get: [['ρ ของ X', 'kg/m³', an('ans-r')], ['P₀', 'kPa', an('ans-p')]] },
    'vpl05-99': { q: 'แก๊สในถัง X มีความดันเท่าไร และอากาศที่นี่มีความดันเท่าไร?', how: 'วัดผลต่างระดับของเหลว h แล้วคำนวณ P = ρgh', get: [['ถังแก๊ส X', 'kPa', an('ans-g')], ['บรรยากาศ X', 'kPa', an('ans-b')]] },
    'vpl05-100': { q: 'เครื่องอัดไฮดรอลิกขยายแรงได้กี่เท่า และลูกสูบ X ใหญ่เท่าไร?', how: 'วัดแรงกดกับน้ำหนักที่ยกได้ ความชันของกราฟ F₁ กับ F₂ คือ A₁/A₂', get: [['เส้นผ่านศูนย์กลาง X', 'cm', an('ans-d')]] },
    'vpl05-101': { q: 'วัตถุ X มีความหนาแน่นเท่าไร?', how: 'ชั่งในอากาศและในน้ำ ผลต่างคือแรงลอยตัว ปริมาตรคือน้ำที่ล้น แล้วใช้ ρ = m/V', get: [['ρ วัตถุ X', 'kg/m³', an('ans-x')], ['ρ ของเหลว Y', 'kg/m³', an('ans-y')]] },
    'vpl05-102': { q: 'ของเหลว Z มีความหนาแน่นเท่าไร ดูจากหลอดที่ลอยได้หรือไม่?', how: 'วัดความลึกที่หลอดจม แล้วใช้ น้ำหนักหลอด = ρg × ปริมาตรที่จม', get: [['ρ ของ Z', 'kg/m³', an('ans-z')], ['ความลึกที่ทำนาย', 'cm', an('ans-p')]] },
    'vpl05-103': { q: 'ของเหลว X มีความตึงผิวเท่าไร?', how: 'ดึงห่วงลวดขึ้นช้า ๆ อ่านแรงสูงสุดก่อนฟิล์มขาด แล้วคำนวณ γ = (F − W)/(4πr)', get: [['γ ของ X', 'mN/m', an('ans-g')]] },
    'vpl05-104': { q: 'น้ำมัน X มีความหนืดเท่าไร?', how: 'จับเวลาลูกเหล็กตกช่วงความเร็วคงตัว แล้วคำนวณ η จาก v และขนาดลูก', get: [['η ของ X', 'Pa·s', an('ans-e')]] },
    'vpl05-105': { q: 'ท่อช่วง X มีเส้นผ่านศูนย์กลางเท่าไร?', how: 'วัดอัตราการไหล Q และความเร็วน้ำ v ในช่วง X แล้วใช้ Q = Av', get: [['D ของ X', 'cm', an('ans-d')]] },
    'vpl05-106': { q: 'วาล์วระดับ X ปล่อยน้ำไหลเท่าไร?', how: 'วัดผลต่างระดับน้ำ Δh เขียนกราฟ Q กับ √Δh แล้วอ่านค่าของ X', get: [['Q ของ X', 'mL/s', an('ans-q')]] },
    'vpl05-107': { q: 'น้ำในถัง X สูงเท่าไร?', how: 'วัดระยะที่น้ำพุ่งไกลจากรูข้างถัง แล้วคำนวณความลึกของรูใต้ผิวน้ำ', get: [['ความสูงน้ำ X', 'cm', an('ans-y')]] },
    'vpl05-153': { q: 'ลวดทนการยืดได้แค่ไหน (มอดุลัสของยัง E)?', how: 'เพิ่มน้ำหนัก วัดระยะยืด ความชันช่วงตรงของกราฟความเค้นกับความเครียดคือ E', get: [['E ทองแดง', 'GPa', ck('e')], ['E ลวดปริศนา', 'GPa', ck('m')]] },

    /* ═══ VPL06 ไฟฟ้ากระแส ═══ */
    'vpl06-109': { q: 'ต่อตัวต้านทานหลายตัว ความต้านทานรวมเป็นเท่าไร?', how: 'วัด V กับ I ของวงจร คำนวณ R = V/I แล้วเทียบแบบอนุกรมกับแบบขนาน', get: [['R ของ X', 'Ω', an('ans-r')], ['R ขนาน 3 ตัว', 'Ω', an('ans-p')]] },
    'vpl06-110': { q: 'ตัวต้านทานปริศนา X มีความต้านทานเท่าไร?', how: 'ต่อวงจรเอง วัด V คร่อม X กับ I ที่ผ่าน X แล้วคำนวณ R = V/I', get: [['R ของ X', 'Ω', an('ans-r')]] },
    'vpl06-111': { q: 'เซลล์ไฟฟ้ามีแรงเคลื่อนไฟฟ้า ε และความต้านทานภายใน r เท่าไร?', how: 'วัด V กับ I หลายค่า จุดตัดแกน V ของกราฟคือ ε และความชันคือ −r', get: [['ε', 'V', an('ans-e')], ['r', 'Ω', an('ans-r')]] },
    'vpl06-112': { q: 'ลวด X ทำจากโลหะอะไร?', how: 'วัด R ที่ความยาว L ต่าง ๆ ความชันของกราฟ R กับ L คูณพื้นที่หน้าตัดได้สภาพต้านทาน ρ', get: [['ρ', '×10⁻⁷ Ω·m', an('ans-rho')], ['ลวด X', '', an('ans-mat')]] },
    'vpl06-113': { q: 'กระแสในแต่ละกิ่งเท่าไร และในกล่อง X มีอะไรอยู่?', how: 'วัดกระแส 3 กิ่ง กระแสเข้าจุดแยกต้องเท่ากับกระแสออก แล้วใช้กราฟหาค่าของ X', get: [['I₃', 'A', an('ans-p')], ['ε ของ X', 'V', an('ans-e')], ['R ของ X', 'Ω', an('ans-r')]] },
    'vpl06-114': { q: 'ของเหลว X คืออะไร?', how: 'ให้ความร้อนด้วยไฟฟ้า P = VI วัดอุณหภูมิที่เพิ่ม แล้วหาความร้อนจำเพาะ c', get: [['R ฮีตเตอร์', 'Ω', an('ans-r')], ['c ของ X', 'J/(kg·K)', an('ans-c')], ['ของเหลว X', '', an('ans-mat')]] },
    'vpl06-115': { q: 'ตัวต้านทานปริศนา X มีความต้านทานเท่าไร?', how: 'ปรับบริดจ์จนแกลแวนอมิเตอร์ชี้ศูนย์ แล้วใช้อัตราส่วนของความต้านทาน', get: [['R ของ X', 'Ω', an('ans-r')]] },
    'vpl06-165': { q: 'ต่อแบตเตอรี่ 2 ก้อนอนุกรมกัน ได้ ε และ r เท่าไร?', how: 'วัด V กับ I หลายค่า จุดตัดแกนของกราฟคือ ε และความชันคือ −r', get: [['ε รวม', 'V', ck('e')], ['r รวม', 'Ω', ck('r')]] },
    'vpl06-173': { q: 'หลอด 10 Ω กับ 20 Ω ต่อด้วยกัน หลอดไหนสว่างกว่า?', how: 'วัด ΔV กับ I ของแต่ละหลอด คำนวณ P = IΔV แล้วเทียบกับความสว่างที่เห็น', get: [['อนุกรม P ของ A', 'W', lampP173('s|20|A'), 2], ['อนุกรม P ของ B', 'W', lampP173('s|20|B'), 2], ['ขนาน P ของ A', 'W', lampP173('p|20|A'), 2], ['ขนาน P ของ B', 'W', lampP173('p|20|B'), 2]] },

    /* ═══ VPL07 แม่เหล็กไฟฟ้า ═══ */
    'vpl07-123': { q: 'รอบแม่เหล็ก มีจุดที่สนามหักล้างกันจนเป็นศูนย์หรือไม่?', how: 'เลื่อนเข็มทิศดูทิศของสนาม แล้วหาจุดที่เข็มไม่ชี้ทิศแน่นอน', get: [['สนามที่จุดล่าสุด', 'µT', function(){ return lst(rows, function(r){ return r.b; }); }, 1]] },
    'vpl07-124': function(){ return { q: setup === 'wire' ? 'กระแสในลวดสร้างสนามแม่เหล็กแรงเท่าไร?' : 'กระแสในขดลวดสร้างสนามแม่เหล็กแรงเท่าไร?', how: 'อ่านมุมที่เข็มทิศเบน θ แล้วคำนวณ B = B โลก × tan θ', get: [['B ล่าสุด', 'µT', function(){ return lst(rows.filter(function(r){ return r.setup === setup && r.theta !== null; }), bMeas); }, 1]] }; },
    'vpl07-125': { q: 'แม่เหล็กชุดนี้มีสนาม B เท่าไร?', how: 'วัดแรงบนลวดที่กระแสต่าง ๆ แล้วคำนวณ B = F/(IL sin θ)', get: [['B', 'T', an('bInput', 'bResult')]] },
    'vpl07-126': { q: 'ลวดขนานสองเส้นดึงหรือผลักกันแรงเท่าไร และ µ₀ เท่าไร?', how: 'วัดแรง F ที่กระแสต่าง ๆ แล้วหา µ₀ จากความชันของกราฟ', get: [['µ₀', '×10⁻⁶ T·m/A', an('muInput', 'muResult')]] },
    'vpl07-127': { q: 'อิเล็กตรอนมีประจุต่อมวล e/m เท่าไร?', how: 'วัดรัศมีวงของลำอิเล็กตรอน แล้วคำนวณ e/m = 2V/(B²r²)', get: [['e/m', '×10¹¹ C/kg', an('emInput', 'emResult')]] },
    'vpl07-128': { q: 'มอเตอร์หมุนได้ต่อเนื่องเพราะอะไร และขดลวดมีความต้านทานเท่าไร?', how: 'ดูตัวสับเปลี่ยนกลับทิศกระแส แล้วจับให้หยุด อ่านกระแส ใช้ R = V/I', get: [['R ขดลวด', 'Ω', fl(function(){ return rOK; }, 'rInput')]] },
    'vpl07-129': { q: 'แม่เหล็กส่งฟลักซ์ผ่านขดลวดเท่าไร?', how: 'ปล่อยแม่เหล็กผ่านขดลวด พื้นที่ใต้กราฟอีเอ็มเอฟกับเวลา หารด้วยจำนวนรอบ คือ Φ', get: [['Φ', 'µWb', fl(function(){ return fOK; }, 'fInput')]] },
    'vpl07-130': { q: 'ทำไมแม่เหล็กตกในท่อโลหะช้า และแรงหน่วงมากแค่ไหน?', how: 'จับเวลาหาความเร็วคงตัว v แล้วใช้ น้ำหนัก = kv', get: [['k', 'N·s/m', fl(function(){ return kOK; }, 'kInput')]] },
    'vpl07-131': { q: 'เครื่องกำเนิดไฟฟ้านี้มีสนามแม่เหล็ก B เท่าไร?', how: 'วัดอีเอ็มเอฟสูงสุดที่ความเร็วหมุนต่าง ๆ ความชันของกราฟคือ NAB', get: [['B', 'T', fl(function(){ return bOK; }, 'bInput')]] },
    'vpl07-132': { q: 'หม้อแปลงส่งกำลังไฟฟ้าออกได้กี่เปอร์เซ็นต์?', how: 'วัด V และ I ทั้งสองด้าน แล้วคำนวณ η = กำลังออก ÷ กำลังเข้า', get: [['η', '%', fl(function(){ return etaOK; }, 'etaInput')]] },
    'vpl07-133': { q: 'ตัวเก็บประจุ C และตัวเหนี่ยวนำ L มีค่าเท่าไร?', how: 'วัด V กับ I ที่ความถี่ต่าง ๆ หารีแอกแตนซ์ แล้วใช้ความชันของกราฟหา C และ L', get: [['C', 'µF', fl(function(){ return cOK; }, 'cInput')], ['L', 'H', fl(function(){ return lOK; }, 'lInput')]] },
    'vpl07-134': { q: 'วงจร RLC มีกระแสมากที่สุดที่ความถี่เท่าไร?', how: 'กวาดความถี่ วัดกระแส แล้วหายอดของกราฟ ความกว้างของยอดบอก Q', get: [['f₀', 'Hz', fl(function(){ return f0OK; }, 'f0Input')], ['Q', '', fl(function(){ return qOK; }, 'qInput')], ['L', 'H', fl(function(){ return lOK; }, 'lInput')]] },
    'vpl07-135': { q: 'ดัดแปลงแกลแวนอมิเตอร์เป็นมิเตอร์วัดไฟ ต้องต่อความต้านทานเท่าไร?', how: 'หากระแสที่ทำให้เข็มเต็มสเกล แล้วคำนวณ Rs ต่อขนาน และ Rm ต่ออนุกรม', get: [['k สปริง', '×10⁻⁵ N·m/rad', fl(function(){ return kOK; }, 'kInput')], ['Rs', 'Ω', fl(function(){ return sOK; }, 'rsInput')], ['Rm', 'Ω', fl(function(){ return mOK; }, 'rmInput')]] },
    'vpl07-136': { q: 'ไฟฟ้ากระแสสลับมีค่าอาร์เอ็มเอสเท่าไร?', how: 'ปรับไฟตรงจนหลอดไฟสว่างเท่ากับไฟสลับ แล้วเทียบกับค่าสูงสุด Vm', get: [['Vrms', 'V', fl(function(){ return vOK; }, 'vrInput')], ['Irms', 'A', fl(function(){ return iOK; }, 'irInput')], ['Vm ไฟบ้าน', 'V', fl(function(){ return hOK; }, 'vhInput')]] },
    'vpl07-137': { q: 'ไฟ 3 เฟส ความต่างศักย์สายเป็นกี่เท่าของความต่างศักย์เฟส?', how: 'วัดความต่างศักย์เฟส Vp และความต่างศักย์สาย VL แล้วหารกัน', get: [['VL', 'V', fl(function(){ return lOK; }, 'vlInput')], ['I เฟส A', 'A', fl(function(){ return iOK; }, 'iInput')]] },
    'vpl07-138': { q: 'ทำไมส่งไฟฟ้าทางไกลต้องใช้ความต่างศักย์สูง?', how: 'หากระแสในสาย I = P/V แล้วคำนวณกำลังที่เสียไป I²R เทียบเมื่อเปลี่ยน V', get: [['I', 'A', fl(function(){ return iOK; }, 'iInput')], ['กำลังที่เสีย', 'MW', fl(function(){ return pOK; }, 'pInput')], ['Ns/Np', '', fl(function(){ return rOK; }, 'rInput')]] },
    'vpl07-139': { q: 'หม้อแปลงเสียกำลังไปที่แกนและที่ลวดเท่าไร?', how: 'ทดสอบแบบไม่มีโหลดได้กำลังที่เสียในแกน ทดสอบแบบลัดวงจรได้ของลวด', get: [['P แกน', 'W', fl(function(){ return cOK; }, 'pcInput')], ['R รวม', 'Ω', fl(function(){ return rOK; }, 'reqInput')], ['η', '%', fl(function(){ return eOK; }, 'etaInput')]] },
    'vpl07-160': { q: 'คลื่นแม่เหล็กไฟฟ้าเดินทางเร็วเท่าไร?', how: 'ปรับความยาวเสารับจนสัญญาณแรงที่สุด λ = 2 × ความยาวเสา แล้วคำนวณ c = fλ', get: [['λ', 'm', ck('l')], ['c', '×10⁸ m/s', ck('c')], ['f ปริศนา', 'MHz', ck('m')]] },
    'vpl07-161': { q: 'สถานีวิทยุปริศนาส่งที่ความถี่เท่าไร?', how: 'หมุนหาคลื่นในแต่ละแถบ ฟังสถานีที่รู้จักแล้ว หาคลื่นที่เหลือ', get: [['m จากสโคป', '', ck('m')], ['สถานีปริศนา', '', ck('s')]] },

    /* ═══ VPL08 ความร้อนและแก๊ส ═══ */
    'vpl08-140': { q: 'เทอร์โมมิเตอร์ที่ไม่มีขีด วัดน้ำปริศนาได้กี่องศา?', how: 'ทำขีดที่น้ำแข็ง 0 °C และน้ำเดือด 100 °C แล้วเทียบความยาวของเหลว', get: [['น้ำปริศนา', '°C', ck('c')], ['หน่วยเคลวิน', 'K', ck('k')], ['หน่วยฟาเรนไฮต์', '°F', ck('f')]] },
    'vpl08-141': { q: 'ท่อปริศนาขยายตัวเท่าไรต่อ 1 °C ?', how: 'วัดมุมเข็มที่หมุนเมื่อท่อร้อน เปลี่ยนเป็นความยาวที่เพิ่ม แล้วคำนวณ α', get: [['ระยะต่อ 1° เข็ม', 'cm', ck('q')], ['T ห้อง', '°C', ck('r')], ['α', '×10⁻⁵/°C', ck('a')]] },
    'vpl08-142': { q: 'โลหะปริศนามีความร้อนจำเพาะ c เท่าไร?', how: 'ใส่โลหะร้อนลงในน้ำเย็น วัดอุณหภูมิสุดท้าย แล้วให้ความร้อนที่ให้ = ความร้อนที่รับ', get: [['T ที่ทำนาย', '°C', ck('p')], ['c ปริศนา', 'J/(kg·K)', ck('m')]] },
    'vpl08-143': { q: 'น้ำแข็งละลายและน้ำกลายเป็นไอ ใช้พลังงานเท่าไรต่อกิโลกรัม?', how: 'ใส่น้ำแข็งหรือไอน้ำลงในน้ำ วัดอุณหภูมิและมวลที่เปลี่ยน แล้วคำนวณ L', get: [['L หลอมเหลว', 'kJ/kg', ck('f')], ['L กลายเป็นไอ', 'kJ/kg', ck('v')]] },
    'vpl08-144': { q: 'ทำไมให้ความร้อนอยู่ แต่อุณหภูมิไม่เพิ่ม?', how: 'ดูกราฟอุณหภูมิกับเวลา ช่วงราบให้ความร้อนแฝง L ช่วงเอียงให้ความร้อนจำเพาะ c', get: [['L หลอมเหลว', 'kJ/kg', ck('f')], ['c น้ำ', 'J/(kg·K)', ck('c')], ['c ปริศนา', 'J/(kg·K)', ck('m')]] },
    'vpl08-145': { q: 'กดแก๊สให้เล็กลง ความดันเปลี่ยนอย่างไร?', how: 'วัดความดัน P กับปริมาตร V หลายค่า แล้วดูว่า P × V เท่าเดิมหรือไม่', get: [['PV', 'J', ck('k')], ['V ที่ 2×10⁵ Pa', 'mL', ck('v')], ['ความดันยอดเขา', '×10⁵ Pa', ck('pa')]] },
    'vpl08-146': { q: 'อุณหภูมิต่ำที่สุดที่เป็นไปได้คือเท่าไร?', how: 'วัดปริมาตรแก๊สที่อุณหภูมิต่าง ๆ ต่อเส้นกราฟไปถึง V = 0', get: [['ศูนย์สัมบูรณ์', '°C', ck('z')], ['n ปริศนา', 'mol', ck('n')], ['N', '×10²⁰', ck('N')]] },
    'vpl08-147': { q: 'โมเลกุลแก๊สวิ่งเร็วเท่าไร และแก๊สปริศนาคืออะไร?', how: 'วัดอัตราเร็ว v ที่อุณหภูมิต่าง ๆ แล้วใช้ ½mv² = 3/2 kT', get: [['v ของ N₂', 'm/s', ck('v')], ['Ek เฉลี่ย', '×10⁻²¹ J', ck('e')], ['M ปริศนา', 'g/mol', ck('m')]] },
    'vpl08-148': { q: 'ความร้อนที่ให้แก๊ส กลายเป็นอะไรบ้าง?', how: 'วัดงานที่แก๊สทำ W = PΔV และพลังงานภายในที่เพิ่ม แล้วรวมเทียบกับ Q', get: [['W ช่วงล่าสุด', 'J', ck('w')], ['n ปริศนา', 'mol', ck('n')]] }
  };
  function last(ids){ for (var i = ids.length - 1; i >= 0; i--) { var x = cells([ids[i]]); if (x != null) return x; } return null; }

  function key(){ var p = decodeURIComponent(location.pathname), m = p.match(/Virtual Physics Lab (\d+)\/(?:.*\/)?(\d+(?:\.\d+)?(?:[a-z](?![a-z]))?)[^\/]*$/i); return m ? 'vpl' + m[1] + '-' + m[2].toLowerCase() : ''; }
  var kpG = window.KP_GOAL || GOALS[key()], bar = null, inner = null, old = '';
  window.KPGoal = { goals: GOALS, key: key };
  if (!kpG) return;

  var CSS = '.kpgoal{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;margin:0 0 8px;padding:8px 12px;border:1px solid rgba(250,204,21,.45);border-radius:10px;background:#141a26;color:#e2e8f0;font:400 .88rem/1.5 "IBM Plex Sans Thai Looped","IBM Plex Sans Thai",sans-serif}' +
    '.kpgoal .q{font:700 1.02rem/1.4 "IBM Plex Sans Thai",sans-serif;color:#fde68a;flex:1 1 300px;min-width:0}' +
    '.kpgoal .vs{display:flex;flex-wrap:wrap;gap:6px}' +
    '.kpgoal .v{padding:3px 10px;border-radius:8px;border:1px dashed #64748b;white-space:nowrap;font-family:"IBM Plex Sans Thai",sans-serif}' +
    '.kpgoal .v b{color:#fde68a}' +
    '.kpgoal .v.ok{border:1px solid #34d399;background:rgba(52,211,153,.14)}.kpgoal .v.ok b{color:#6ee7b7}' +
    '.kpgoal .h{flex:1 0 100%;color:#cbd5e1}' +
    'body.kpf .kpgoal{display:none}' +
    '@media(max-width:640px),(max-height:480px){.kpgoal{padding:6px 10px;gap:3px 8px;margin-bottom:6px;font-size:.8rem}.kpgoal .q{font-size:.94rem;flex-basis:100%}}';

  /* ภาพทดลองที่มองเห็นอยู่ (แลปที่มีหลายฐานมีหลายภาพ สลับด้วยแท็บ) */
  function view(){
    var a = document.querySelectorAll('.view3d,#view3d,#canvas-wrap,.canvas-wrap,.scene-wrap'); if (!a.length) a = document.querySelectorAll('.sim-main canvas,#tab-sim canvas');
    return [].filter.call(a, function(x){ return x.offsetParent && x.offsetHeight > 60; })[0] || null;
  }
  /* วางแถบเหนือภาพ · ถ้ากล่องแม่เรียงของเป็นแถว/ตาราง (flex แถว · grid) แถบจะไปแย่งช่อง → ขยับขึ้นไปวางเหนือกล่องแม่ */
  function seat(){
    var v = view(), n = 0; if (!v) return;
    for (; n < 5 && v.parentElement && v.parentElement !== document.body; n++) { var c = getComputedStyle(v.parentElement);
      if (/grid/.test(c.display) || /flex/.test(c.display) && /^row/.test(c.flexDirection)) v = v.parentElement; else break; }
    v.parentNode.insertBefore(bar, v);
    /* กล่อง "สิ่งที่ต้องวัด" เดิมเหนือภาพพูดเรื่องเดียวกัน → ซ่อน ไม่ให้ซ้ำ */
    var o = v.parentNode.querySelector(':scope>.obj-box'); if (o && /สิ่งที่ต้องวัด/.test(o.textContent)) o.style.display = 'none';
    window.dispatchEvent(new Event('resize'));
  }
  function build(){
    var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
    bar = document.createElement('div'); bar.className = 'kpgoal'; bar.setAttribute('role', 'note'); bar.setAttribute('aria-label', 'เป้าหมายของแลป');
    inner = document.createElement('div'); inner.style.display = 'contents'; bar.appendChild(inner);   /* kp-start.js ต่อปุ่ม ❓ และบรรทัดผลไว้ท้ายแถบ */
    seat();
  }
  function paint(){
    if (document.hidden) return;
    if (!bar.offsetParent && !document.body.classList.contains('kpf')) seat();   /* สลับฐาน/แท็บ → ตามไปที่ภาพที่เห็นอยู่ */
    var g; try { g = typeof kpG === 'function' ? kpG() : kpG; } catch (e) { return; }
    var h = '<span class="q">🎯 ' + g.q + '</span>' + (g.get.length ? '<span class="vs">' + g.get.map(function(x){
      var n = null; try { n = x[2](); } catch (e) {}
      var s = typeof n === 'string' && n !== '' && x[3] == null, ok = s || n != null && n !== '' && isFinite(n);
      return '<span class="v' + (ok ? ' ok' : '') + '">' + (x[0] ? x[0] + ' = ' : '') + '<b>' + (ok ? (s ? n.trim() : (+n).toFixed(x[3])).replace('-', '−') + (x[1] ? ' ' + x[1] : '') : '?') + '</b></span>'; }).join('') + '</span>' : '') +
      '<span class="h">' + g.how + '</span>';
    if (h !== old) { old = h; inner.innerHTML = h; }
  }
  function init(){ build(); paint(); setInterval(paint, 500); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
