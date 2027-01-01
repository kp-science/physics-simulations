/* kp-wire.js — เดินสายไฟในแลป 3D ให้อ่านง่ายเหมือนแผนภาพวงจร
   เส้นตรงหักมุมฉาก (มุมมนเล็กน้อย) แทนสายโค้ง · โหลดต่อจาก three.js / kp-real3d.js
     KPWire.mesh(pts, วัสดุ|สี, รัศมี, รัศมีมุม)  → THREE.Mesh   (pts = [[x,y,z],…] หรือ Vector3)
     KPWire.dot(parent, [x,y,z], สี)              → จุดต่อสาย (●) ตรงที่สายแยก
     KPWire.post(parent, [x,y,z], สี, 'x'|'y'|'z') → ขั้วเสียบสายบนเครื่องมือ
   หลักการวางสายในแลปวงจร
     1. แหล่งจ่าย → แอมมิเตอร์ → อุปกรณ์ → กลับขั้วลบ เป็นวงสี่เหลี่ยมวงเดียว
     2. โวลต์มิเตอร์แยกจากจุดต่อ ● สองข้างของอุปกรณ์ที่วัด
     3. สายไม่ไขว้กัน · สีแดง = ฝั่ง + · ดำ = กลับขั้ว − · เขียว = โวลต์มิเตอร์
   ไฟล์แลปเรียกผ่าน pathWire()/tube() เดิม ถ้าไม่มีไฟล์นี้จะกลับไปใช้สายโค้งแบบเก่า */
(function () {
  'use strict';
  if (typeof THREE === 'undefined' || window.KPWire) return;
  function vec(p) { return p.isVector3 ? p.clone() : new THREE.Vector3(p[0], p[1], p[2]); }
  /* จุดตามแนวสาย: ตัดจุดซ้ำ/จุดที่อยู่บนเส้นตรงเดียวกัน แล้วมนมุม */
  function outline(pts, bend) {
    var V = [], i, k;
    pts.map(vec).forEach(function (p) { if (!V.length || V[V.length - 1].distanceTo(p) > 0.02) V.push(p); });
    for (i = V.length - 2; i > 0; i--) {
      var u = V[i].clone().sub(V[i - 1]).normalize(), w = V[i + 1].clone().sub(V[i]).normalize();
      if (u.dot(w) > 0.9999) V.splice(i, 1);
    }
    if (V.length < 3) return V;
    var out = [V[0]];
    for (i = 1; i < V.length - 1; i++) {
      var a = V[i - 1].clone().sub(V[i]), b = V[i + 1].clone().sub(V[i]), r = Math.min(bend, a.length() * 0.48, b.length() * 0.48);
      var p0 = V[i].clone().add(a.setLength(r)), p2 = V[i].clone().add(b.setLength(r));
      for (k = 0; k <= 6; k++) { var t = k / 6, s = 1 - t;
        out.push(p0.clone().multiplyScalar(s * s).add(V[i].clone().multiplyScalar(2 * s * t)).add(p2.clone().multiplyScalar(t * t))); }
    }
    out.push(V[V.length - 1]);
    return out;
  }
  function mesh(pts, mat, r, bend) {
    r = r || 0.2;
    var P = outline(pts, bend || Math.max(0.7, r * 4)), L = [0], i;
    if (P.length < 2) P.push(P[0].clone().add(new THREE.Vector3(0, 0.01, 0)));
    for (i = 1; i < P.length; i++) L.push(L[i - 1] + P[i].distanceTo(P[i - 1]));
    var tot = L[L.length - 1] || 1, c = new THREE.Curve();
    c.getPoint = c.getPointAt = function (t, o) {
      var d = Math.max(0, Math.min(1, t)) * tot, j = 1; while (j < L.length - 1 && L[j] < d) j++;
      return (o || new THREE.Vector3()).copy(P[j - 1]).lerp(P[j], (d - L[j - 1]) / Math.max(1e-6, L[j] - L[j - 1]));
    };
    c.getTangent = c.getTangentAt = function (t, o) {
      var e = 0.0005, a = c.getPoint(Math.max(0, t - e)), b = c.getPoint(Math.min(1, t + e));
      return (o || new THREE.Vector3()).copy(b).sub(a).normalize();
    };
    if (!mat || !mat.isMaterial) mat = new THREE.MeshPhysicalMaterial({ color: mat == null ? 0xdc2626 : mat, roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.3 });
    return new THREE.Mesh(new THREE.TubeGeometry(c, Math.max(8, Math.min(600, Math.ceil(tot / 0.3))), r, 10, false), mat);
  }
  function dot(parent, p, col, r) {
    var m = new THREE.Mesh(new THREE.SphereGeometry(r || 0.62, 20, 14), new THREE.MeshPhysicalMaterial({ color: col == null ? 0xfacc15 : col, roughness: 0.3, clearcoat: 0.8 }));
    m.position.copy(vec(p)); parent.add(m); return m;
  }
  /* ขั้วเสียบสายบนหน้าเครื่องมือ (ทรงกระบอกหันเข้าหาผู้ใช้ · axis='y' ตั้งขึ้น · 'x' หันข้าง) */
  function post(parent, p, col, axis) {
    var g = new THREE.CylinderGeometry(0.55, 0.55, 0.8, 18); if (axis === 'x') g.rotateZ(Math.PI / 2); else if (axis !== 'y') g.rotateX(Math.PI / 2);
    var m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: col == null ? 0xdc2626 : col, roughness: 0.35, clearcoat: 0.6 }));
    m.position.copy(vec(p)); parent.add(m); return m;
  }
  window.KPWire = { mesh: mesh, dot: dot, post: post };
})();
