// ============================================================
//  KP Science — Auth System v2.0
//  Firebase Authentication + Firestore + Topics Access Control
// ============================================================

const firebaseConfig = {
  apiKey: "AIzaSyBTtSjqno1IVku27_J0lFY2dU0y8nq9B5U",
  authDomain: "kp-science-f11ff.firebaseapp.com",
  projectId: "kp-science-f11ff",
  storageBucket: "kp-science-f11ff.firebasestorage.app",
  messagingSenderId: "352992735315",
  appId: "1:352992735315:web:c88b220ffc750862ab16a6",
  measurementId: "G-LZFF138J33"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db   = firebase.firestore();

// ── Config ────────────────────────────────────────────────
const DOWNLOAD_QUOTA = 3; // ดาวน์โหลดสูงสุดต่อเดือน

// ═════════════════════════════════════════════════════════
// ── Access Schema v4 (Phase 1) ───────────────────────────
// Format: "category:source:item" string-based
// Examples:
//   "demo:mechanics"           — Demo วิชากลศาสตร์
//   "demo:*"                   — Demo ทุกวิชา (bundle)
//   "vlab:vpl01:lab-16"        — Virtual Lab 01 Lab 16 (per-item)
//   "vlab:vpl01:*"             — Virtual Lab 01 ทั้ง series (bundle)
//   "manual:vpl01:*"           — คู่มือ VPL01 ทั้งหมด
//   "*"                        — Superuser (admin)
// ═════════════════════════════════════════════════════════

// รายการ lab IDs แต่ละ series (ใช้ render per-item drill-down ใน admin)
const VLAB_SERIES = {
  vpl01: {
    label: 'Virtual Lab 01',
    labs: ['lab-1','lab-2','lab-3','lab-4','lab-5','lab-6.1','lab-6.2','lab-6.3',
           'lab-7','lab-8','lab-9','lab-10','lab-11','lab-12','lab-13','lab-14',
           'lab-15','lab-16','lab-17','lab-18','lab-19','lab-20','lab-21','lab-42','lab-43','lab-44','lab-96','lab-97','lab-154','lab-155','lab-156','lab-163','lab-164']
  },
  vpl02: {
    label: 'Virtual Lab 02',
    labs: ['lab-30','lab-31','lab-32','lab-32b','lab-32c','lab-33','lab-33b',
           'lab-34','lab-35','lab-36','lab-37','lab-38','lab-39','lab-40','lab-41','lab-42','lab-43','lab-44','lab-45','lab-46','lab-47','lab-48','lab-49','lab-50','lab-51','lab-52','lab-53','lab-54','lab-55','lab-56','lab-57','lab-58','lab-59','lab-60','lab-61','lab-62','lab-63','lab-64','lab-65','lab-66','lab-67','lab-68','lab-69','lab-70','lab-71','lab-72','lab-73','lab-74','lab-75','lab-76','lab-77','lab-78','lab-79','lab-80','lab-81','lab-82','lab-83','lab-84','lab-85','lab-86','lab-116','lab-117','lab-118','lab-119','lab-120','lab-121','lab-122','lab-149','lab-150','lab-151','lab-152','lab-162','lab-169','lab-170','lab-171','lab-172']
  },
  vpl03: {
    label: 'Virtual Lab 03 (ปฏิบัติการฟิสิกส์ ม.)',
    labs: ['lab-1']
  },
  vpl04: {
    label: 'Virtual Lab 04 (ฟิสิกส์อะตอมและควอนตัม)',
    labs: ['lab-87','lab-88','lab-89','lab-90','lab-91','lab-92','lab-93','lab-94','lab-95','lab-157','lab-158','lab-159','lab-166','lab-167','lab-168']
  },
  vpl05: {
    label: 'Virtual Lab 05 (กลศาสตร์ของไหล)',
    labs: ['lab-98','lab-99','lab-100','lab-101','lab-102','lab-103','lab-104','lab-105','lab-106','lab-107','lab-153']
  },
  vpl06: {
    label: 'Virtual Lab 06 (ไฟฟ้ากระแสและวงจร)',
    labs: ['lab-108','lab-109','lab-110','lab-111','lab-112','lab-113','lab-114','lab-115','lab-165','lab-173']
  },
  vpl07: {
    label: 'Virtual Lab 07 (แม่เหล็กไฟฟ้า)',
    labs: ['lab-123', 'lab-124', 'lab-125', 'lab-126', 'lab-127', 'lab-128', 'lab-129', 'lab-130', 'lab-131', 'lab-132', 'lab-133', 'lab-134', 'lab-135', 'lab-136', 'lab-137', 'lab-138', 'lab-139','lab-160','lab-161']
  },
  vpl08: {
    label: 'Virtual Lab 08 (ความร้อนและแก๊ส)',
    labs: ['lab-140', 'lab-141', 'lab-142', 'lab-143', 'lab-144', 'lab-145', 'lab-146', 'lab-147', 'lab-148']
  }
};

const ACCESS_SCHEMA = [
  // ── Phase 1 (active) ──
  {
    id: 'demo', label: 'Demo (หลักการวิทยาศาสตร์)', icon: '🎬', phase: 1,
    kind: 'subjects',
    items: [
      { id: 'mechanics', label: 'กลศาสตร์',   icon: '⚙️' },
      { id: 'waves',     label: 'คลื่น',      icon: '🌊' },
      { id: 'astronomy', label: 'ดาราศาสตร์', icon: '🌌' },
      { id: 'optics',    label: 'แสง',        icon: '💡' },
      { id: 'magnetism', label: 'แม่เหล็ก',   icon: '🧲' }
    ]
  },
  {
    id: 'vlab', label: 'Virtual Lab (ฝึกทักษะ)', icon: '🧪', phase: 1,
    kind: 'series',
    items: Object.keys(VLAB_SERIES).map(k => ({ id: k, label: VLAB_SERIES[k].label, labs: VLAB_SERIES[k].labs }))
  },
  {
    id: 'manual', label: 'คู่มือ Lab', icon: '📘', phase: 1,
    kind: 'series',
    items: Object.keys(VLAB_SERIES).map(k => ({ id: k, label: VLAB_SERIES[k].label, labs: VLAB_SERIES[k].labs }))
  },
  // ── Phase 2 (placeholder) ──
  { id: 'exam',    label: 'ข้อสอบ + Simulation',     icon: '📝', phase: 2, comingSoon: true },
  { id: 'examsim', label: 'Simulation สร้างข้อสอบ',   icon: '🎯', phase: 2, comingSoon: true },
  // ── Phase 3 (placeholder) ──
  { id: 'course',  label: 'คอสออนไลน์',              icon: '📚', phase: 3, comingSoon: true }
];

// Role defaults (preset)
const ROLE_ACCESS_PRESETS = {
  blocked:  [],
  member:   ['demo:*', 'vlab:vpl01:*', 'vlab:vpl02:*', 'vlab:vpl03:*', 'vlab:vpl04:*', 'vlab:vpl05:*', 'vlab:vpl06:*', 'vlab:vpl07:*', 'vlab:vpl08:*'],                  // free member = anon + ฟรี
  pro:      ['demo:*', 'vlab:vpl01:*', 'vlab:vpl02:*', 'vlab:vpl03:*', 'vlab:vpl04:*', 'vlab:vpl05:*', 'vlab:vpl06:*', 'vlab:vpl07:*', 'vlab:vpl08:*', 'manual:vpl01:*'],  // + คู่มือ VPL01
  premium:  ['demo:*', 'vlab:vpl01:*', 'vlab:vpl02:*', 'vlab:vpl03:*', 'vlab:vpl04:*', 'vlab:vpl05:*', 'vlab:vpl06:*', 'vlab:vpl07:*', 'vlab:vpl08:*', 'manual:vpl01:*', 'manual:vpl02:*', 'exam:*'],
  ultimate: ['*'],
  admin:    ['*']
};

// 👁️ Anonymous (ยังไม่ login) — fallback default ถ้า Firestore ยังไม่มี settings/public
// admin เปลี่ยนค่านี้ได้ใน admin panel → เขียนไปที่ settings/public.anonymous_access
const ANONYMOUS_ACCESS_FALLBACK = ['demo:*', 'vlab:vpl01:*', 'vlab:vpl02:*', 'vlab:vpl03:*', 'vlab:vpl04:*', 'vlab:vpl05:*', 'vlab:vpl06:*', 'vlab:vpl07:*', 'vlab:vpl08:*'];

// state: ดึงมาจาก Firestore (null = ยังไม่โหลด/ไม่มี → ใช้ fallback)
let publicSettings = null;

function getAnonymousAccess() {
  if (publicSettings && Array.isArray(publicSettings.anonymous_access)) {
    return publicSettings.anonymous_access;
  }
  return ANONYMOUS_ACCESS_FALLBACK;
}

// โหลด settings/public จาก Firestore (ทุกคนอ่านได้ — ต้องตั้ง rules)
async function loadPublicSettings() {
  try {
    const snap = await db.collection('settings').doc('public').get();
    publicSettings = snap.exists ? snap.data() : null;
  } catch(e) {
    console.warn('loadPublicSettings: cannot read settings/public (check Firestore rules)', e);
    publicSettings = null;
  }
  // ถ้า user ยัง anonymous อยู่ + มี element บนหน้า → re-apply
  if (!currentUser) {
    currentUserData = { role: 'anonymous', access: getAnonymousAccess().slice() };
    applyAccessControl();
  }
}

// เรียกทันที (parallel กับ auth state)
loadPublicSettings();

// Legacy topic mapping (v1 + v2 → v4)
// v1: mechanics/waves/... → demo:mechanics/demo:waves + vlab:vpl01:* (for old data-topic)
// v2: sim_demo/sim_vpl01/doc_vpl01 → demo:*/vlab:vpl01:*/manual:vpl01:*
const LEGACY_TOPIC_MAP = {
  // v1 (physics topic based)
  mechanics:      'demo:mechanics',
  waves:          'demo:waves',
  astronomy:      'demo:astronomy',
  optics:         'demo:optics',
  magnetism:      'demo:magnetism',
  electricity:    'demo:magnetism',   // legacy: รวมกับแม่เหล็ก
  thermodynamics: 'demo:mechanics',   // legacy: fallback
  // v2 (simulation/document based)
  sim_demo:       'demo:*',
  sim_vpl01:      'vlab:vpl01:*',
  sim_vpl02:      'vlab:vpl02:*',
  doc_vpl01:      'manual:vpl01:*',
  doc_vpl02:      'manual:vpl02:*'
};

// ── State ─────────────────────────────────────────────────
let currentUser     = null;
let currentUserData = null; // ข้อมูลจาก Firestore

// ── Auth state listener ───────────────────────────────────
auth.onAuthStateChanged(async user => {
  currentUser = user;
  if (user) {
    // โหลดข้อมูล user จาก Firestore
    try {
      const snap = await db.collection('users').doc(user.uid).get();
      currentUserData = snap.exists ? migrateAccess(snap.data()) : null;
    } catch(e) {
      currentUserData = null;
    }
    // ── Sync watermark tier จาก Firestore → localStorage ──
    syncWatermarkTier(currentUserData);
    updateTopbar(user);
    applyAccessControl();
  } else {
    // Anonymous visitor — ดึงสิทธิ์จาก settings/public (admin เปลี่ยนได้) หรือ fallback
    currentUserData = { role: 'anonymous', access: getAnonymousAccess().slice() };
    // ── ลบ tier เมื่อ logout → ลายน้ำกลับมา ──
    try { localStorage.removeItem('kp_access_tier'); } catch(e){}
    if (typeof KPWatermark !== 'undefined') KPWatermark.show();
    updateTopbar(null);
    applyAccessControl();  // apply anonymous access (ล็อกเฉพาะที่ไม่อยู่ใน access list)
  }
});

// ── Watermark Tier Sync ──────────────────────────────────
function syncWatermarkTier(userData) {
  try {
    if (!userData) return;
    const tier = userData.access_tier || '';
    const role = userData.role || 'member';
    // role admin/premium หรือ access_tier ที่ตั้งไว้ → ปลดลายน้ำ
    const unlockTiers = ['pro', 'premium', 'admin'];
    if (unlockTiers.includes(tier) || unlockTiers.includes(role)) {
      localStorage.setItem('kp_access_tier', tier || role);
      if (typeof KPWatermark !== 'undefined') KPWatermark.check();
    } else {
      localStorage.removeItem('kp_access_tier');
      if (typeof KPWatermark !== 'undefined') KPWatermark.show();
    }
  } catch(e) {}
}

// ── UI: Topbar ────────────────────────────────────────────
function updateTopbar(user) {
  const loginBtn  = document.getElementById('kp-login-btn');
  const userMenu  = document.getElementById('kp-user-menu');
  const userEmail = document.getElementById('kp-user-email');

  if (user) {
    if (loginBtn)  loginBtn.style.display  = 'none';
    if (userMenu)  userMenu.style.display  = 'flex';
    if (userEmail) userEmail.textContent   = user.email.split('@')[0];
  } else {
    if (loginBtn)  loginBtn.style.display  = 'flex';
    if (userMenu)  userMenu.style.display  = 'none';
  }
}

// ── Access Control (v4) ───────────────────────────────────

// เติมสิทธิ์ตาม preset ของ role เฉพาะ "ขอบเขตที่ admin ยังไม่เคยตัดสินใจ"
// เช่น สมาชิกที่ถูกตั้งสิทธิ์ไว้ก่อนจะมี vlab:vpl04 → ไม่มี entry ไหนพูดถึง vpl04 เลย
//      จึงถือว่ายังไม่ได้ตัดสินใจ แล้วให้ตาม preset ของ role (ของใหม่ปลดอัตโนมัติ)
// แต่ถ้ามี entry ของขอบเขตนั้นอยู่แล้ว (แม้เป็นรายไอเทม) = admin ตั้งใจจำกัดไว้ → เคารพค่าเดิม
function mergeRolePreset(access, role) {
  if (role === 'blocked') return [];
  const preset = ROLE_ACCESS_PRESETS[role] || [];
  const out = Array.isArray(access) ? access.slice() : [];
  if (out.includes('*')) return out;
  preset.forEach(p => {
    if (p === '*') { out.push('*'); return; }
    const parts = p.split(':');
    const scope = parts.slice(0, parts.length - 1).join(':') + ':';   // 'vlab:vpl04:' · 'demo:'
    const touched = out.some(a => a === p || a.indexOf(scope) === 0);
    if (!touched) out.push(p);
  });
  return out;
}

// Migrate user data → ensure `access` field exists
function migrateAccess(userData) {
  if (!userData) return userData;
  if (Array.isArray(userData.access) && userData.access.length) {
    return { ...userData, access: mergeRolePreset(userData.access, userData.role || 'member') };
  }

  const access = [];
  const role = userData.role || 'member';

  // Admin/premium เสมอเข้าได้ทุกอย่าง
  if (role === 'admin' || role === 'premium') {
    return { ...userData, access: ['*'] };
  }
  if (role === 'blocked') {
    return { ...userData, access: [] };
  }

  // Derive จาก legacy topics field
  (userData.topics || []).forEach(t => {
    const mapped = LEGACY_TOPIC_MAP[t];
    if (mapped && !access.includes(mapped)) access.push(mapped);
  });

  // Derive จาก legacy labs field (granular per-lab access)
  // Note: ถ้ามี vlab:vpl01:* แล้ว ไม่ต้องเพิ่ม per-lab
  const labs = userData.labs || [];
  const hasVpl01Bundle = access.includes('vlab:vpl01:*');
  const hasVpl02Bundle = access.includes('vlab:vpl02:*');
  labs.forEach(labId => {
    const inVpl01 = VLAB_SERIES.vpl01.labs.includes(labId);
    const inVpl02 = VLAB_SERIES.vpl02.labs.includes(labId);
    if (inVpl01 && !hasVpl01Bundle) {
      const k = 'vlab:vpl01:' + labId;
      if (!access.includes(k)) access.push(k);
    } else if (inVpl02 && !hasVpl02Bundle) {
      const k = 'vlab:vpl02:' + labId;
      if (!access.includes(k)) access.push(k);
    } else if (VLAB_SERIES.vpl03.labs.includes(labId) && !access.includes('vlab:vpl03:*')) {
      const k = 'vlab:vpl03:' + labId;
      if (!access.includes(k)) access.push(k);
    } else if (VLAB_SERIES.vpl04.labs.includes(labId) && !access.includes('vlab:vpl04:*')) {
      const k = 'vlab:vpl04:' + labId;
      if (!access.includes(k)) access.push(k);
    } else if (VLAB_SERIES.vpl05.labs.includes(labId) && !access.includes('vlab:vpl05:*')) {
      const k = 'vlab:vpl05:' + labId;
      if (!access.includes(k)) access.push(k);
    } else if (VLAB_SERIES.vpl06.labs.includes(labId) && !access.includes('vlab:vpl06:*')) {
      const k = 'vlab:vpl06:' + labId;
      if (!access.includes(k)) access.push(k);
    } else if (VLAB_SERIES.vpl07.labs.includes(labId) && !access.includes('vlab:vpl07:*')) {
      const k = 'vlab:vpl07:' + labId;
      if (!access.includes(k)) access.push(k);
    } else if (VLAB_SERIES.vpl08.labs.includes(labId) && !access.includes('vlab:vpl08:*')) {
      const k = 'vlab:vpl08:' + labId;
      if (!access.includes(k)) access.push(k);
    }
  });

  // ถ้ายังไม่มีอะไรเลย → default member
  if (!access.length) access.push('demo:*');

  // 🔁 Auto-consolidate: per-item ครบ series → bundle (cleanup สำหรับ user ที่มีข้อมูลผิดพลาดจากบั๊กเก่า)
  ACCESS_SCHEMA.forEach(cat => {
    if (cat.kind !== 'series' || !cat.items) return;
    cat.items.forEach(series => {
      const bundleKey = cat.id + ':' + series.id + ':*';
      if (access.includes(bundleKey)) return;
      const allItemKeys = (series.labs || []).map(l => cat.id + ':' + series.id + ':' + l);
      if (allItemKeys.length > 0 && allItemKeys.every(k => access.includes(k))) {
        for (let i = access.length - 1; i >= 0; i--) {
          if (allItemKeys.includes(access[i])) access.splice(i, 1);
        }
        access.push(bundleKey);
      }
    });
  });

  return { ...userData, access };
}

// Core: เช็คว่า user มีสิทธิ์ access string ที่ต้องการไหม
function hasAccess(required) {
  if (!required) return true;
  if (!currentUserData) return false;
  const userAccess = currentUserData.access || [];

  // Superuser
  if (userAccess.includes('*')) return true;
  // Exact
  if (userAccess.includes(required)) return true;
  // Wildcard parent (e.g. "vlab:vpl01:*" → covers "vlab:vpl01:lab-16")
  const parts = required.split(':');
  for (let i = parts.length - 1; i > 0; i--) {
    if (userAccess.includes(parts.slice(0, i).join(':') + ':*')) return true;
  }
  return false;
}

// คืน flat list ของทุก access ที่ user มี (expand wildcards)
function getUserAccess() {
  return (currentUserData && currentUserData.access) || [];
}

// Back-compat: code เก่าอาจเรียก getUserTopics() อยู่
function getUserTopics() { return getUserAccess(); }

// ใช้สิทธิ์กับทุก element ที่มี data-locked หรือ data-access
function applyAccessControl() {
  document.querySelectorAll('[data-locked="true"], [data-access]').forEach(el => {
    // Prefer data-access (v4), fallback to data-topic (v1/v2)
    let required = el.getAttribute('data-access');
    if (!required) {
      const legacy = el.getAttribute('data-topic') || 'demo:mechanics';
      required = LEGACY_TOPIC_MAP[legacy] || legacy;
    }
    if (hasAccess(required)) unlock(el);
    else lock(el);
  });
  kpRecheckPageAccess();
}

// Back-compat alias
function applyTopicAccess() { applyAccessControl(); }

function lockAll() {
  document.querySelectorAll('[data-locked="true"], [data-access]').forEach(el => lock(el));
}

// ── Page-level access guard ──────────────────────────────
// ใช้ในไฟล์ simulation ทุกไฟล์เพื่อเช็คสิทธิ์ตอนโหลด
// ถ้าไม่มีสิทธิ์ → redirect กลับหน้า listing พร้อม ?locked=<required>
// Usage (ใน HTML):
//   <script>kpPageAccess('vlab:vpl01:lab-16', '../../virtual-physics-lab-01.html')</script>
let kpPageGuard = null;
// สิทธิ์อาจเปลี่ยนหลังตัวกันหน้าผ่านแล้ว (เช่น settings/public โหลดเสร็จทีหลัง) จึงต้องตรวจซ้ำ
// แจ้งเหตุผลเมื่อตัวกันหน้าส่งกลับมาหน้า catalog ด้วย ?locked=
function kpShowLockedNotice() {
  let req = null;
  try { req = new URLSearchParams(location.search).get('locked'); } catch (e) { return; }
  if (!req || document.getElementById('kp-locked-notice')) return;
  const box = document.createElement('div');
  box.id = 'kp-locked-notice';
  box.setAttribute('role', 'status');
  box.style.cssText = 'position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:99999;max-width:min(92vw,520px);background:#0d1424;color:#e2e8f0;border:1px solid #38bdf8;border-radius:10px;padding:12px 14px;font-size:14px;line-height:1.5;display:flex;gap:10px;align-items:center;box-shadow:0 8px 28px rgba(0,0,0,.45)';
  const txt = document.createElement('span');
  txt.textContent = '🔒 บัญชีนี้ยังไม่มีสิทธิ์เปิดแลปที่เลือก เข้าสู่ระบบหรือติดต่อผู้ดูแลเพื่อขอสิทธิ์';
  const close = document.createElement('button');
  close.textContent = '✕';
  close.setAttribute('aria-label', 'ปิดข้อความ');
  close.style.cssText = 'flex:none;min-width:36px;min-height:36px;background:none;border:0;color:#94a3b8;font-size:16px;cursor:pointer';
  close.onclick = () => box.remove();
  box.append(txt, close);
  document.body.appendChild(box);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kpShowLockedNotice);
else kpShowLockedNotice();

function kpRecheckPageAccess() {
  if (!kpPageGuard || !kpPageGuard.checked) return;
  if (currentUser && !currentUserData) return;
  if (!hasAccess(kpPageGuard.required)) kpPageGuard.redirect();
}

function kpPageAccess(required, redirectTo) {
  redirectTo = redirectTo || '/index.html';
  let resolved = false;
  const redirect = () => {
    const sep = redirectTo.indexOf('?') === -1 ? '?' : '&';
    location.replace(redirectTo + sep + 'locked=' + encodeURIComponent(required));
  };
  kpPageGuard = { required, redirect, checked: false };
  const guard = async () => {
    if (resolved) return;
    resolved = true;
    // รอจนกว่า currentUserData จะพร้อม (onAuthStateChanged ตัวหลักจะ populate ก่อน)
    let tries = 0;
    while (currentUser && !currentUserData && tries < 25) {
      await new Promise(r => setTimeout(r, 100));
      tries++;
    }
    // เน็ตช้า: ครบ 3 วินาทีแล้วยังไม่รู้ทั้งสถานะล็อกอินและ settings/public → ใช้สิทธิ์ผู้เข้าชมทั่วไปไปก่อน
    // (เดิมถือว่าไม่มีสิทธิ์ แล้วเด้งออกจากแลปฟรี) · โหลดเสร็จแล้ว kpRecheckPageAccess ตรวจซ้ำให้เอง
    if (!currentUser && !currentUserData) currentUserData = { role: 'anonymous', access: getAnonymousAccess().slice() };
    kpPageGuard.checked = true;
    if (!hasAccess(required)) redirect();
  };
  auth.onAuthStateChanged(user => {
    // resolve หลัง auth state ถูก determine แล้ว
    setTimeout(guard, 50);
  });
  // Safety: ถ้า auth ไม่ fire ภายใน 3 วินาที → assume logged out + guard
  setTimeout(guard, 3000);
}

function lock(el) {
  // <body data-access> คือสิทธิ์ระดับหน้า ให้ตัวกันหน้า (kpPageAccess) จัดการ ไม่ล็อกแบบลิงก์ มิฉะนั้นทุกคลิกจะเด้งหน้าต่างล็อกอินและปิดไม่ได้
  if (el === document.body) return;
  if (el.classList.contains('kp-locked')) return;
  el.classList.add('kp-locked');
  const href = el.getAttribute('href');
  if (href) el.setAttribute('data-original-href', href);
  el.removeAttribute('href');
  el.addEventListener('click', onLockedClick);
}

function unlock(el) {
  el.classList.remove('kp-locked');
  const original = el.getAttribute('data-original-href');
  if (original) el.setAttribute('href', original);
  el.removeEventListener('click', onLockedClick);
}

function onLockedClick(e) {
  e.preventDefault();
  if (!currentUser) {
    showModal('login');
  } else {
    // login แล้วแต่ไม่มีสิทธิ์ topic นี้
    showTopicAlert(e.currentTarget);
  }
}

function showTopicAlert(el) {
  let required = el.getAttribute('data-access');
  if (!required) {
    const legacy = el.getAttribute('data-topic') || 'demo:mechanics';
    required = LEGACY_TOPIC_MAP[legacy] || legacy;
  }
  // หาชื่อจาก ACCESS_SCHEMA
  const [catId, srcId, itemId] = required.split(':');
  let label = required;
  const cat = ACCESS_SCHEMA.find(c => c.id === catId);
  if (cat) {
    label = cat.label;
    if (srcId && srcId !== '*' && cat.items) {
      const src = cat.items.find(i => i.id === srcId);
      if (src) label += ' · ' + src.label;
      if (itemId && itemId !== '*') label += ' · ' + itemId;
    }
  }
  const t = document.getElementById('kp-quota-alert');
  if (t) {
    t.textContent = `🔒 สิทธิ์ "${label}" สำหรับสมาชิกที่ได้รับอนุญาตเท่านั้น`;
    t.style.display = 'flex';
    setTimeout(() => t.style.display = 'none', 3500);
  }
}


// ── หน้าต่างล็อกอิน: สร้างเองถ้าหน้านั้นไม่มี (หน้าแลปส่วนใหญ่ไม่มี markup นี้) ──
const KP_AUTH_MODAL_CSS = `#kp-auth-modal{display:none;position:fixed;inset:0;background:rgba(0,0,0,0.7);z-index:9999;align-items:center;justify-content:center;padding:1rem}
#kp-auth-modal.open{display:flex}
.kp-modal-box{background:#0d1421;border:1px solid rgba(255,255,255,0.12);border-radius:16px;width:100%;max-width:420px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,0.5)}
.kp-modal-head{padding:1.25rem 1.5rem 0;display:flex;justify-content:space-between;align-items:center}
.kp-modal-head h3{font-size:1.05rem;font-weight:700}
.kp-modal-close{background:none;border:none;color:var(--muted,#7c8fa6);font-size:1.2rem;cursor:pointer;padding:4px 8px;border-radius:6px;transition:.2s}
.kp-modal-close:hover{color:var(--text,#e2e8f0);background:rgba(255,255,255,0.07)}
.kp-tabs{display:flex;gap:0;padding:1rem 1.5rem 0;border-bottom:1px solid rgba(255,255,255,0.07)}
.kp-tab{background:none;border:none;color:var(--muted,#7c8fa6);font-size:.9rem;font-weight:600;padding:.5rem 1rem;cursor:pointer;border-bottom:2px solid transparent;margin-bottom:-1px;transition:.2s;font-family:IBM Plex Sans Thai Looped,IBM Plex Sans Thai,sans-serif}
.kp-tab.active{color:var(--accent,#38bdf8);border-bottom-color:var(--accent,#38bdf8)}
.kp-tab-pane{display:none;padding:1.5rem}
.kp-tab-pane.active{display:block}
.kp-field{margin-bottom:1rem}
.kp-field label{display:block;font-size:.8rem;color:var(--muted,#7c8fa6);margin-bottom:.35rem;font-weight:600}
.kp-field input{width:100%;background:#161b27;border:1px solid rgba(255,255,255,0.1);color:var(--text,#e2e8f0);padding:.65rem .9rem;border-radius:8px;font-family:IBM Plex Sans Thai Looped,IBM Plex Sans Thai,sans-serif;font-size:.9rem;outline:none;transition:.2s;box-sizing:border-box}
.kp-field input:focus{border-color:var(--accent,#38bdf8)}
.kp-err{color:#f87171;font-size:.8rem;margin-bottom:.5rem;min-height:1.1em}
.kp-submit{width:100%;padding:.7rem;border:none;border-radius:8px;background:var(--accent,#38bdf8);color:#06090f;font-weight:700;font-size:.95rem;cursor:pointer;font-family:IBM Plex Sans Thai Looped,IBM Plex Sans Thai,sans-serif;transition:.2s}
.kp-submit:hover{background:#7dd3fc}
.kp-google-btn{display:flex;align-items:center;justify-content:center;gap:.6rem;width:100%;padding:.65rem;border:1px solid rgba(255,255,255,0.12);border-radius:8px;background:rgba(255,255,255,0.04);color:var(--text,#e2e8f0);font-size:.9rem;font-weight:600;cursor:pointer;font-family:IBM Plex Sans Thai Looped,IBM Plex Sans Thai,sans-serif;transition:.2s;margin-bottom:.8rem}
.kp-google-btn:hover{background:rgba(255,255,255,0.08)}
.kp-google-btn img{width:20px;height:20px}
.kp-divider{text-align:center;color:var(--muted,#7c8fa6);font-size:.8rem;margin:.8rem 0;position:relative}
.kp-switch{text-align:center;padding:1rem;font-size:.85rem;color:var(--muted,#7c8fa6);border-top:1px solid rgba(255,255,255,0.07)}
.kp-switch button{background:none;border:none;color:var(--accent,#38bdf8);font-weight:600;cursor:pointer;font-family:inherit;font-size:inherit}
.kp-switch a{color:var(--accent,#38bdf8);cursor:pointer;font-weight:600;text-decoration:none}`;
const KP_AUTH_MODAL_HTML = `<div id="kp-auth-modal">
  <div class="kp-modal-box">
    <div class="kp-modal-head">
      <h3>🔑 KP Science — สมาชิก</h3>
      <button class="kp-modal-close" onclick="hideModal()">✕</button>
    </div>
    <div class="kp-tabs">
      <button class="kp-tab active" id="tab-login" onclick="switchTab('login')">เข้าสู่ระบบ</button>
      <button class="kp-tab" id="tab-register" onclick="switchTab('register')">สมัครสมาชิก</button>
    </div>
    <div class="kp-tab-pane active" id="pane-login">
      <button class="kp-google-btn" onclick="kpLoginGoogle()">
        <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
        เข้าสู่ระบบด้วย Google
      </button>
      <div class="kp-divider">หรือ</div>
      <div class="kp-field"><label>อีเมล</label><input type="email" id="kp-login-email" placeholder="your@email.com" /></div>
      <div class="kp-field"><label>รหัสผ่าน</label><input type="password" id="kp-login-pass" placeholder="••••••" onkeydown="if(event.key==='Enter')kpLogin()" /></div>
      <div class="kp-err" id="kp-login-err"></div>
      <button class="kp-submit" onclick="kpLogin()">เข้าสู่ระบบ</button>
      <div class="kp-switch">ยังไม่มีบัญชี? <button onclick="switchTab('register')">สมัครฟรี</button></div>
    </div>
    <div class="kp-tab-pane" id="pane-register">
      <button class="kp-google-btn" onclick="kpLoginGoogle()">
        <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
        สมัครด้วย Google
      </button>
      <div class="kp-divider">หรือสมัครด้วยอีเมล</div>
      <div class="kp-field"><label>อีเมล</label><input type="email" id="kp-reg-email" placeholder="your@email.com" /></div>
      <div class="kp-field"><label>รหัสผ่าน</label><input type="password" id="kp-reg-pass" placeholder="อย่างน้อย 6 ตัวอักษร" /></div>
      <div class="kp-field"><label>ยืนยันรหัสผ่าน</label><input type="password" id="kp-reg-pass2" placeholder="••••••" onkeydown="if(event.key==='Enter')kpRegister()" /></div>
      <div class="kp-err" id="kp-reg-err"></div>
      <button class="kp-submit" onclick="kpRegister()">สมัครสมาชิกฟรี</button>
      <div class="kp-switch">มีบัญชีแล้ว? <button onclick="switchTab('login')">เข้าสู่ระบบ</button></div>
    </div>
  </div>
</div>`;
function kpEnsureAuthModal() {
  if (document.getElementById('kp-auth-modal') || !document.body) return;
  const st = document.createElement('style'); st.id = 'kp-auth-modal-css'; st.textContent = KP_AUTH_MODAL_CSS; document.head.appendChild(st);
  const wrap = document.createElement('div'); wrap.innerHTML = KP_AUTH_MODAL_HTML; document.body.appendChild(wrap.firstElementChild);
}
// ── Modal ─────────────────────────────────────────────────
function showModal(tab = 'login') {
  kpEnsureAuthModal();
  const modal = document.getElementById('kp-auth-modal');
  if (modal) {
    // ถ้าเปิดแท็บ login/register ปกติ → แสดง login+register tabs, ซ่อน profile
    if (tab !== 'profile') {
      const tabLogin   = document.getElementById('tab-login');
      const tabReg     = document.getElementById('tab-register');
      const tabProfile = document.getElementById('tab-profile');
      if (tabLogin)   tabLogin.style.display   = 'block';
      if (tabReg)     tabReg.style.display     = 'block';
      if (tabProfile) tabProfile.style.display = 'none';
    }
    modal.classList.add('open');
    switchTab(tab);
    clearErrors();
  }
}

function hideModal() {
  const modal = document.getElementById('kp-auth-modal');
  if (modal) modal.classList.remove('open');
  clearErrors();
}

function switchTab(tab) {
  document.querySelectorAll('.kp-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.kp-tab-pane').forEach(t => t.classList.remove('active'));
  const tabEl  = document.getElementById('tab-' + tab);
  const paneEl = document.getElementById('pane-' + tab);
  if (tabEl)  tabEl.classList.add('active');
  if (paneEl) paneEl.classList.add('active');
}

// ── Login ─────────────────────────────────────────────────
async function kpLogin() {
  const email = document.getElementById('kp-login-email').value.trim();
  const pass  = document.getElementById('kp-login-pass').value;
  const errEl = document.getElementById('kp-login-err');

  if (!email || !pass) { errEl.textContent = 'กรุณากรอกอีเมลและรหัสผ่าน'; return; }

  try {
    errEl.textContent = 'กำลังเข้าสู่ระบบ...';
    await auth.signInWithEmailAndPassword(email, pass);
    hideModal();
  } catch(e) {
    errEl.textContent = translateError(e.code);
  }
}

// ── Register ──────────────────────────────────────────────
async function kpRegister() {
  const email = document.getElementById('kp-reg-email').value.trim();
  const pass  = document.getElementById('kp-reg-pass').value;
  const pass2 = document.getElementById('kp-reg-pass2').value;
  const errEl = document.getElementById('kp-reg-err');

  if (!email || !pass) { errEl.textContent = 'กรุณากรอกข้อมูลให้ครบ'; return; }
  if (pass !== pass2)  { errEl.textContent = 'รหัสผ่านไม่ตรงกัน'; return; }
  if (pass.length < 6) { errEl.textContent = 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'; return; }

  try {
    errEl.textContent = 'กำลังสร้างบัญชี...';
    const cred = await auth.createUserWithEmailAndPassword(email, pass);

    await db.collection('users').doc(cred.user.uid).set({
      email:              email,
      role:               'member',
      access:             ROLE_ACCESS_PRESETS.member,   // v4: ['demo:*','vlab:vpl01:*','vlab:vpl02:*']
      topics:             ['sim_demo','sim_vpl01','sim_vpl02'], // legacy back-compat
      createdAt:          firebase.firestore.FieldValue.serverTimestamp(),
      downloadsThisMonth: 0,
      downloadMonth:      new Date().getMonth(),
      downloadYear:       new Date().getFullYear()
    });

    hideModal();
  } catch(e) {
    errEl.textContent = translateError(e.code);
  }
}

// ── Google Sign-In ────────────────────────────────────────
async function kpLoginGoogle() {
  const provider = new firebase.auth.GoogleAuthProvider();
  try {
    const result = await auth.signInWithPopup(provider);
    const user   = result.user;

    // ถ้า login ครั้งแรก → สร้าง user doc ใน Firestore
    const userRef = db.collection('users').doc(user.uid);
    const snap    = await userRef.get();
    if (!snap.exists) {
      await userRef.set({
        email:              user.email,
        role:               'member',
        access:             ROLE_ACCESS_PRESETS.member,   // v4: ['demo:*']
        topics:             ['sim_demo'],                  // legacy back-compat
        createdAt:          firebase.firestore.FieldValue.serverTimestamp(),
        downloadsThisMonth: 0,
        downloadMonth:      new Date().getMonth(),
        downloadYear:       new Date().getFullYear()
      });
    }
    hideModal();
  } catch(e) {
    if (e.code === 'auth/popup-closed-by-user') return;
    const errEl = document.getElementById('kp-login-err') || document.getElementById('kp-reg-err');
    if (errEl) errEl.textContent = translateError(e.code);
  }
}

// ── Logout ────────────────────────────────────────────────
async function kpLogout() {
  await auth.signOut();
}

// ── Profile ───────────────────────────────────────────────
const ROLE_LABELS = {
  member:   { text: 'สมาชิก',      cls: 'kp-role-member',  icon: '🆓' },
  pro:      { text: 'โปร',         cls: 'kp-role-premium', icon: '⭐' },
  premium:  { text: 'พรีเมียม',    cls: 'kp-role-premium', icon: '💎' },
  ultimate: { text: 'Ultimate',    cls: 'kp-role-admin',   icon: '🏆' },
  admin:    { text: 'ผู้ดูแล',     cls: 'kp-role-admin',   icon: '👑' },
  blocked:  { text: 'ถูกระงับ',    cls: 'kp-role-blocked', icon: '🚫' }
};

// Render section ในโปรไฟล์ของแต่ละ category ใน ACCESS_SCHEMA
// Toggle collapse/expand ของ category ใน profile
function toggleProfileGroup(btn) {
  const group = btn.closest('.kp-topic-group');
  if (!group) return;
  group.classList.toggle('expanded');
}

function renderProfileCategory(cat) {
  // ── Coming Soon → single collapsible group (รวม Phase 2+3) ──
  if (cat.comingSoon) {
    // อันนี้จะถูกจัดการแยกใน renderComingSoonGroup() — return '' เพื่อข้าม
    return '';
  }

  // นับสิทธิ์ + สร้าง summary + rows
  let rows = '';
  let summaryText = '';
  let allOk = false;

  if (cat.kind === 'subjects') {
    const total = cat.items.length;
    const ok = cat.items.filter(i => hasAccess(cat.id + ':' + i.id)).length;
    allOk = ok === total;
    summaryText = ok === 0 ? 'ล็อกทั้งหมด' : (ok === total ? 'ครบทุกวิชา' : ok + '/' + total + ' วิชา');

    rows = cat.items.map(item => {
      const got = hasAccess(cat.id + ':' + item.id);
      return '<div class="kp-topic-row ' + (got ? 'allowed' : 'locked') + '">' +
             '<span><span class="kp-topic-ico">' + item.icon + '</span> ' + item.label + '</span>' +
             '<span>' + (got ? '✅' : '🔒') + '</span></div>';
    }).join('');
  } else if (cat.kind === 'series') {
    const total = cat.items.length;
    const seriesOk = cat.items.filter(s => {
      if (hasAccess(cat.id + ':' + s.id + ':*')) return true;
      return (s.labs || []).some(l => hasAccess(cat.id + ':' + s.id + ':' + l));
    }).length;
    allOk = seriesOk === total;
    summaryText = seriesOk === 0 ? 'ล็อกทั้งหมด' : (seriesOk === total ? 'ครบทุก series' : seriesOk + '/' + total + ' series');

    rows = cat.items.map(item => {
      const bundle = hasAccess(cat.id + ':' + item.id + ':*');
      const tot = (item.labs || []).length;
      const got = bundle ? tot : (item.labs || []).filter(l => hasAccess(cat.id + ':' + item.id + ':' + l)).length;
      const ok  = got > 0;
      const detail = bundle ? 'ทั้งหมด (' + tot + ')'
                            : (got > 0 ? got + '/' + tot : 'ล็อก');
      return '<div class="kp-topic-row ' + (ok ? 'allowed' : 'locked') + '">' +
             '<span>' + item.label + '</span>' +
             '<span class="kp-topic-detail">' + detail + ' ' + (ok ? '✅' : '🔒') + '</span></div>';
    }).join('');
  }

  const statusIcon = allOk ? '✅' : (summaryText === 'ล็อกทั้งหมด' ? '🔒' : '◐');
  const header = '<button type="button" class="kp-topic-group-head" onclick="toggleProfileGroup(this)">' +
                 '<span class="kp-group-icon">' + cat.icon + '</span>' +
                 '<span class="kp-group-label">' + cat.label + '</span>' +
                 '<span class="kp-group-summary">' + summaryText + ' ' + statusIcon + '</span>' +
                 '<span class="kp-group-chevron">▾</span>' +
                 '</button>';

  return '<div class="kp-topic-group">' + header +
         '<div class="kp-group-body">' + rows + '</div>' +
         '</div>';
}

// Coming Soon group — รวม Phase 2+3 เป็น single collapsible
function renderComingSoonGroup() {
  const items = ACCESS_SCHEMA.filter(c => c.comingSoon);
  if (!items.length) return '';
  const rows = items.map(c =>
    '<div class="kp-topic-row locked">' +
    '<span>' + c.icon + ' ' + c.label + '</span>' +
    '<span class="kp-topic-detail">Phase ' + (c.phase || '?') + ' 🔜</span></div>'
  ).join('');
  const header = '<button type="button" class="kp-topic-group-head" onclick="toggleProfileGroup(this)">' +
                 '<span class="kp-group-icon">🔜</span>' +
                 '<span class="kp-group-label">เร็วๆ นี้</span>' +
                 '<span class="kp-group-summary">' + items.length + ' features</span>' +
                 '<span class="kp-group-chevron">▾</span>' +
                 '</button>';
  return '<div class="kp-topic-group kp-group-coming">' + header +
         '<div class="kp-group-body">' + rows + '</div>' +
         '</div>';
}


async function showProfile() {
  if (!currentUser) { showModal('login'); return; }

  // ถ้าข้อมูลยังไม่โหลด → โหลดใหม่
  if (!currentUserData) {
    try {
      const snap = await db.collection('users').doc(currentUser.uid).get();
      currentUserData = snap.exists ? snap.data() : null;
    } catch(e) { currentUserData = null; }
  }

  renderProfile();

  // เปิด modal + สลับไปแท็บ profile
  const tabProfile = document.getElementById('tab-profile');
  if (tabProfile) tabProfile.style.display = 'block';
  const tabLogin = document.getElementById('tab-login');
  const tabReg   = document.getElementById('tab-register');
  if (tabLogin) tabLogin.style.display = 'none';
  if (tabReg)   tabReg.style.display   = 'none';

  showModal('profile');
}

function renderProfile() {
  if (!currentUser) return;
  const d = currentUserData || {};

  // Avatar
  const avatarEl = document.getElementById('kp-profile-avatar');
  if (avatarEl) {
    const photo = currentUser.photoURL;
    if (photo) {
      avatarEl.innerHTML = '<img src="' + photo + '" alt="avatar" onerror="this.parentNode.textContent=this.parentNode.getAttribute(\'data-initial\')||\'?\'">';
    } else {
      const initial = (currentUser.displayName || currentUser.email || '?').trim().charAt(0).toUpperCase();
      avatarEl.setAttribute('data-initial', initial);
      avatarEl.textContent = initial;
    }
  }

  // Name + Email
  const nameEl  = document.getElementById('kp-profile-name');
  const emailEl = document.getElementById('kp-profile-email');
  if (nameEl)  nameEl.textContent  = currentUser.displayName || (currentUser.email || '').split('@')[0] || 'สมาชิก';
  if (emailEl) emailEl.textContent = currentUser.email || '—';

  // Role badge
  const roleKey = d.role || 'member';
  const role    = ROLE_LABELS[roleKey] || ROLE_LABELS.member;
  const roleEl  = document.getElementById('kp-profile-role');
  if (roleEl) {
    roleEl.className = 'kp-role-badge ' + role.cls;
    roleEl.textContent = role.icon + ' ' + role.text;
  }

  // Topics (render แบบ grouped ตาม ACCESS_CATEGORIES)
  // Access (render แบบ grouped ตาม ACCESS_SCHEMA v4)
  const topicsEl = document.getElementById('kp-profile-topics');
  if (topicsEl) {
    topicsEl.innerHTML = ACCESS_SCHEMA.map(cat => renderProfileCategory(cat)).join('') + renderComingSoonGroup();
  }

  // Watermark status
  const wmEl = document.getElementById('kp-profile-watermark');
  if (wmEl) {
    const unlockTiers = ['pro', 'premium', 'admin'];
    const unlocked = unlockTiers.includes(d.access_tier) || unlockTiers.includes(roleKey);
    wmEl.textContent = unlocked ? 'ซ่อนอยู่' : 'แสดงอยู่';
    wmEl.className = 'kp-stat-value ' + (unlocked ? 'ok' : 'warn');
  }

  // Downloads
  const dlEl = document.getElementById('kp-profile-downloads');
  if (dlEl) {
    const nowMonth = new Date().getMonth();
    const nowYear  = new Date().getFullYear();
    const sameMonth = d.downloadMonth === nowMonth && d.downloadYear === nowYear;
    const used = sameMonth ? (d.downloadsThisMonth || 0) : 0;
    const quota = d.downloadQuota != null ? d.downloadQuota : DOWNLOAD_QUOTA;
    const isUnlimited = quota < 0;
    if (isUnlimited) {
      dlEl.textContent = used + ' / ไม่จำกัด';
      dlEl.className = 'kp-stat-value ok';
    } else {
      dlEl.textContent = used + ' / ' + quota + ' ครั้ง';
      dlEl.className = 'kp-stat-value ' + (used >= quota ? 'warn' : '');
    }
  }

  // Joined date
  const jEl = document.getElementById('kp-profile-joined');
  if (jEl) {
    let dateStr = '—';
    try {
      if (d.createdAt && d.createdAt.toDate) {
        const dt = d.createdAt.toDate();
        dateStr = dt.toLocaleDateString('th-TH', { year:'numeric', month:'short', day:'numeric' });
      } else if (currentUser.metadata && currentUser.metadata.creationTime) {
        const dt = new Date(currentUser.metadata.creationTime);
        dateStr = dt.toLocaleDateString('th-TH', { year:'numeric', month:'short', day:'numeric' });
      }
    } catch(e) {}
    jEl.textContent = dateStr;
  }
}

// ── Download with quota ───────────────────────────────────
async function kpDownload(fileUrl, fileName) {
  if (!currentUser) { showModal('login'); return; }

  const userRef = db.collection('users').doc(currentUser.uid);
  const snap    = await userRef.get();
  if (!snap.exists) { alert('ไม่พบข้อมูลสมาชิก'); return; }

  const data     = snap.data();
  const nowMonth = new Date().getMonth();
  const nowYear  = new Date().getFullYear();
  const sameMonth = data.downloadMonth === nowMonth && data.downloadYear === nowYear;
  const count     = sameMonth ? (data.downloadsThisMonth || 0) : 0;
  const userQuota = data.downloadQuota || DOWNLOAD_QUOTA; // per-user quota from admin
  const isUnlimited = userQuota < 0;

  if (!isUnlimited && count >= userQuota) {
    const t = document.getElementById('kp-quota-alert');
    if (t) {
      t.textContent = `⚠️ คุณใช้สิทธิ์ดาวน์โหลดครบ ${userQuota} ครั้งแล้วในเดือนนี้`;
      t.style.display = 'flex';
      setTimeout(() => t.style.display = 'none', 4000);
    }
    return;
  }

  await userRef.update({
    downloadsThisMonth: firebase.firestore.FieldValue.increment(1),
    downloadMonth:      nowMonth,
    downloadYear:       nowYear,
    ...(sameMonth ? {} : { downloadsThisMonth: 1 })
  });

  const a = document.createElement('a');
  a.href = fileUrl;
  a.download = fileName || 'document';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  // Log download
  logDownload(fileName || fileUrl);
}

// ── Download Log ─────────────────────────────────────────
function logDownload(fileName) {
  if (!currentUser) return;
  try {
    db.collection('download_logs').add({
      userId: currentUser.uid,
      email: currentUser.email,
      fileName: fileName,
      timestamp: firebase.firestore.FieldValue.serverTimestamp()
    });
  } catch(e) { console.error('logDownload error:', e); }
}

// ── Error translation ─────────────────────────────────────
function translateError(code) {
  const map = {
    'auth/user-not-found':         'ไม่พบบัญชีนี้ในระบบ',
    'auth/wrong-password':         'รหัสผ่านไม่ถูกต้อง',
    'auth/invalid-credential':     'อีเมลหรือรหัสผ่านไม่ถูกต้อง',
    'auth/email-already-in-use':   'อีเมลนี้มีบัญชีอยู่แล้ว',
    'auth/invalid-email':          'รูปแบบอีเมลไม่ถูกต้อง',
    'auth/weak-password':          'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร',
    'auth/too-many-requests':      'ลองใหม่ภายหลัง (เข้าสู่ระบบผิดหลายครั้ง)',
    'auth/network-request-failed': 'ไม่มีการเชื่อมต่ออินเทอร์เน็ต',
  };
  return map[code] || 'เกิดข้อผิดพลาด: ' + code;
}

function clearErrors() {
  ['kp-login-err','kp-reg-err'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = '';
  });
  ['kp-login-email','kp-login-pass','kp-reg-email','kp-reg-pass','kp-reg-pass2'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
}

// ── Backdrop & Escape ─────────────────────────────────────
document.addEventListener('click', e => {
  const modal = document.getElementById('kp-auth-modal');
  if (modal && e.target === modal) hideModal();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') hideModal();
});

// ═════════════════════════════════════════════════════════
// ── ตัวนับผู้เข้าชม (KP Stats) ─────────────────────────────
// เก็บใน Firestore: kpstats/{env}  (env = 'site' บนเว็บจริง · 'dev' ตอนเปิดในเครื่อง)
//   kpstats/{env}                 { views, uniques }       รวมทั้งเว็บ
//   kpstats/{env}/days/{วันที่}     { views, uniques }       รายวัน (เวลาไทย)
//   kpstats/{env}/pages/{pageId}  { opens, path, title }   รายหน้า/รายแลป
//   kpstats/{env}/online/{vid}    { t, p }                 ออนไลน์ (heartbeat ทุก 2 นาที)
// · รีเฟรชซ้ำในแท็บเดิมไม่นับเพิ่ม (sessionStorage) · คนไม่ซ้ำ = เครื่อง/เบราว์เซอร์ (localStorage)
// · ไม่นับหน้า _admin/ และบอท/เบราว์เซอร์ headless · ดูตัวเลขได้ที่ _admin/admin.html เท่านั้น
// ═════════════════════════════════════════════════════════
(function kpStats() {
  try {
    if (/bot|crawl|spider|slurp|headless|lighthouse/i.test(navigator.userAgent)) return;
    let path = decodeURIComponent(location.pathname).replace(/^\/+/, '').replace(/^physics-simulations\//, '');
    if (path === '' || path.endsWith('/')) path += 'index.html';
    if (/^_admin\//.test(path)) return;
    const PROD = /(^|\.)kpscience\.com$|^kp-science\.github\.io$/.test(location.hostname);
    const root = db.collection('kpstats').doc(PROD ? 'site' : 'dev');
    const pageId = path.replace(/\//g, '|').slice(0, 300);
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Bangkok' }); // YYYY-MM-DD
    const inc = firebase.firestore.FieldValue.increment(1);
    const ls = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
    const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

    let vid = ls('kp_vid'), newVisitor = false;
    if (!vid) { vid = 'v' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); newVisitor = true; lsSet('kp_vid', vid); }
    const newToday = ls('kp_vday') !== today;
    if (newToday) lsSet('kp_vday', today);

    let counted = false;
    try { counted = sessionStorage.getItem('kp_stat:' + pageId) === '1'; sessionStorage.setItem('kp_stat:' + pageId, '1'); } catch (e) {}

    const online = root.collection('online').doc(vid);
    const beatData = () => ({ t: firebase.firestore.FieldValue.serverTimestamp(), p: path.slice(0, 300) });
    let lastBeat = 0;
    const beat = () => {
      if (document.visibilityState !== 'visible') return;
      lastBeat = Date.now();
      online.set(beatData()).catch(() => {});
    };

    setTimeout(() => {
      if (counted) { beat(); return; }
      const b = db.batch();
      const site = { views: inc }, day = { views: inc };
      if (newVisitor) site.uniques = inc;
      if (newToday) day.uniques = inc;
      b.set(root, site, { merge: true });
      b.set(root.collection('days').doc(today), day, { merge: true });
      b.set(root.collection('pages').doc(pageId), { opens: inc, path: path.slice(0, 300), title: (document.title || '').slice(0, 200) }, { merge: true });
      if (document.visibilityState === 'visible') { b.set(online, beatData()); lastBeat = Date.now(); }
      b.commit().catch(e => console.warn('[kpStats]', e.code || e));
    }, 1200);

    setInterval(beat, 120000);
    document.addEventListener('visibilitychange', () => { if (Date.now() - lastBeat > 60000) beat(); });
  } catch (e) { console.warn('[kpStats]', e); }
})();
