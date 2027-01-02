# คำสั่งประจำโปรเจกต์ — Physics Simulations (KP Science)

## 📌 อ่านก่อนเริ่มงานทุกครั้ง

โปรเจกต์นี้เจ้าของทำงานสลับกันระหว่าง **2 เครื่อง** (Mac ที่บ้าน กับ Mac ที่ทำงาน) โดยโฟลเดอร์นี้ sync ผ่าน cloud ทั้ง 2 เครื่องเห็นไฟล์เดียวกัน

### ⚡ ขั้นตอนบังคับเมื่อเริ่ม session ใหม่

1. **อ่านไฟล์ `SESSION_LOG.md`** ก่อนทำอะไรทั้งสิ้น — เพื่อรู้ว่างานทำถึงไหนแล้ว เครื่องไหนทำอะไรไว้ มีอะไรค้างอยู่
2. **สรุปสถานะล่าสุด** ให้ผู้ใช้ฟังแบบสั้นๆ 2-3 บรรทัด ว่าครั้งก่อนทำอะไรเสร็จ และกำลังจะทำอะไรต่อ
3. รอคำสั่งจากผู้ใช้ว่าจะทำต่อส่วนไหน

### ⚡ ขั้นตอนบังคับเมื่อจบงาน (ก่อนผู้ใช้ปิด session)

เขียน entry ใหม่ต่อท้าย `SESSION_LOG.md` ตามรูปแบบนี้:

```markdown
## [YYYY-MM-DD HH:MM] — [ชื่อเครื่อง: บ้าน / ที่ทำงาน]

### ทำอะไรไปบ้าง
- ...
- ...

### ไฟล์ที่แก้
- `path/to/file.html` — อะไรที่เปลี่ยน
- ...

### ค้างไว้ที่ไหน / ต้องทำต่อ
- ...

### หมายเหตุ
- (ถ้ามี bug, idea, หรือข้อควรระวัง)
```

**สำคัญ:** entry ใหม่ให้ต่อท้ายไฟล์ (append) — ห้ามลบของเก่า เพราะอีกเครื่องต้องอ่านประวัติ

---

## 📂 โครงสร้างโปรเจกต์ (โดยย่อ)

- **โดเมนเว็บซิม: `https://lab.kpscience.com/`** (ไฟล์ `CNAME` · DNS อยู่ Cloudflare) · ลิงก์เดิม `kp-science.github.io/physics-simulations/` redirect มาเอง · `www.kpscience.com` = repo kp-home · `course.kpscience.com` = repo kp-course · ตัวกันโดเมน (`allowed = [...]`) ต้องมี `kpscience.com` เสมอ

- `index.html` — หน้าแรก (แบบ PhET: หัวหน้าสั้น · การ์ดวิชา · การ์ดระดับชั้น · แลป/Demo แนะนำพร้อมภาพหน้าจอ · สมัครสมาชิก) — **generate จาก `_admin/home_template.html` ด้วย `python3 _admin/build_home.py`** (build_virtual_lab.py เรียกให้อัตโนมัติ) · ห้ามแก้ index.html ตรง ๆ · แลป/Demo แนะนำแก้ที่ `FEAT`/`DEMOS` ใน build_home.py · ภาพการ์ดอยู่ `assets/thumbs/<ชื่อ>.jpg`
- `virtual-physics-lab-01.html` — หน้ารวม 22 simulations ของ VPL (ใช้ canvas previews)
- `library.html` — หน้ารวมไฟล์ทั้งหมด มี search
- `virtual-lab.html` — **catalog รวม Virtual Lab ทุกชุด (46) จัดตามบทเรียน สสวท.** มี filter กลุ่ม/บทเรียน/ระดับ + search + deep link (`?level=uni`, `?topic=waves`, `#g-mech`) — **ไฟล์นี้ generate จาก `_admin/labs_data.py` ด้วย `python3 _admin/build_virtual_lab.py`** (สคริปต์เขียนหมวด Virtual Lab ใน library.html ใหม่ด้วย และรัน protect ให้เอง) → **เพิ่ม lab ใหม่ = เพิ่ม entry ใน labs_data.py แล้ว build** ห้ามแก้ virtual-lab.html ตรง ๆ · build ยังฝัง `LAB_META`/`TOPIC_META` ลง `_admin/admin.html` (modal สิทธิ์แสดง checkbox ราย lab เป็นชื่อไทย จัดกลุ่มตามบทเรียน — ค่า access string ไม่เปลี่ยน) → **เพิ่ม lab ใหม่ยังต้องเพิ่มใน `VLAB_SERIES` ของ kp-auth.js + admin.html ตามเดิม** แล้วค่อย build
- หน้าแรกเดิมมีเมนูทางลัด QM:START/QM:END — **เลิกใช้แล้ว** (2026-09-15) ตัวเลขจำนวนแลป/Demo บนหน้าแรกนับจาก labs_data.py และไฟล์ใน Demo/ อัตโนมัติ · `Demo/index.html` แก้มือ (49 เรื่อง ณ 2026-11-06) · แถบซ้าย "เลือกหัวข้อ" + ช่องค้นหา + ตัวเลขจำนวน สร้างจากการ์ดในหน้าด้วย JS เอง → เพิ่มการ์ดใน `.sub` ที่มีอยู่ หรือเพิ่ม `.cat`/`.sub` ใหม่ เมนูตามให้อัตโนมัติ
- `mechanics.html` — บทเรียนกลศาสตร์ (ปลดล็อก password แล้ว — free preview)
- `Virtual Physics Lab 01/Mechacnics/` — 22 ไฟล์ simulation (มี frame-busting + back button)
- `Virtual Physics Lab 02/` — Lab 30–46 (คลื่น · แสง · การวัด · จักรวาลวิทยา) · Lab 46 กระจกเว้า = 3D (three.js)
- `_shared/three.min.js` — three.js r128 สำรองแบบ offline (ไฟล์ 3D โหลดจาก cdnjs ก่อน ถ้าไม่ได้ค่อยใช้ไฟล์นี้)
- `Virtual Physics Lab 05/` — **กลศาสตร์ของไหล** (topic `fluid` · Lab 98+ ใช้เลขต่อจากทั้งเว็บ) · access `vlab:vpl05:lab-N` · ต่อสาย kp-auth + admin + protect + labs_data แล้ว · หน้า catalog `virtual-physics-lab-05.html` **generate จาก labs_data ด้วย build_virtual_lab.py** (หัวข้อย่อยกำหนดที่ `SERIES_PAGES` ในสคริปต์ · เพิ่มชุดอื่นได้ด้วย entry เดียว) · guard redirect ไปหน้านี้
- `Virtual Physics Lab 06/` — **ไฟฟ้ากระแสและวงจร** (topic `current` · เริ่ม Lab 108) · access `vlab:vpl06:lab-N` · ต่อสาย kp-auth + admin + protect + labs_data แล้ว · หน้า catalog `virtual-physics-lab-06.html` generate จาก `SERIES_PAGES` เหมือน VPL05 · มิเตอร์เป็น**มัลติมิเตอร์ KP-DMM วางราบบนโต๊ะ 2 ตัว** (สลับหน้าปัดเข็ม/ดิจิทัลด้วยปุ่ม 🔢) · Lab 110 = แซนด์บ็อกซ์เบรดบอร์ด ผู้เรียนวางอุปกรณ์เอง แก้วงจรด้วยวิธีวิเคราะห์โหนดใน `solveCircuit()`
- Lab 149–162 กระจายตามหัวข้อ: 149–152 162 ใน VPL02 (เสียง · แสงสี) · 153 ใน VPL05 (topic `solid`) · 154–156 ใน VPL01/Mechacnics (สมดุลกล) · 157–159 ใน VPL04 (นิวเคลียร์) · 160–161 ใน VPL07 (คลื่นแม่เหล็กไฟฟ้า) · หน้า `virtual-physics-lab-01.html` และ `-02.html` แก้มือ ต้องเพิ่มการ์ดเอง
- Lab 163–168: 163 164 ใน VPL01/Mechacnics · 165 ใน VPL06 · 166–168 ใน VPL04
- `Virtual Physics Lab 08/` — **ความร้อนและแก๊ส** (topic `thermal` · Lab 140–148 · อิงคู่มือ ED219228 การทดลอง 25–29, 43 + ผลการเรียนรู้ สสวท. บทที่ 16) · access `vlab:vpl08:lab-N` · ต่อสาย kp-auth + admin + protect + labs_data แล้ว · หน้า catalog `virtual-physics-lab-08.html` generate จาก `SERIES_PAGES` · ⚠️ Firestore `settings/public.anonymous_access` ต้องติ๊ก VPL08 ในการ์ด 🌐 ก่อน คนไม่ล็อกอินจึงเข้าได้
- `Virtual Physics Lab 03/` — **ปฏิบัติการฟิสิกส์ระดับมหาวิทยาลัย** (อิงคู่มือปฏิบัติการฟิสิกส์ เล่ม 1 ม.ศิลปากร) เริ่ม Lab 1 (การวัดอย่างละเอียด 3D/three.js) · access `vlab:vpl03:lab-N` · protect script + kp-auth + admin รองรับแล้ว · **ยังไม่มีหน้า catalog** (guard redirect ไป index.html)

## 🎨 Design tokens

- Font: **IBM Plex Sans Thai Looped** (ข้อความบนหน้า) + **IBM Plex Sans Thai** (หัวเรื่อง และข้อความที่วาดใน canvas/SVG — กว้างใกล้ Sarabun เดิม) + Share Tech Mono (ตัวเลข) · เปลี่ยนจาก Sarabun ทั้งเว็บด้วย `_admin/switch_font_plex.py` · ไฟล์ใหม่ห้ามใช้ Sarabun
- Dark theme: bg `#06090f`, accent `#38bdf8` (cyan)
- CSS vars: `--accent`, `--accent2` (purple), `--accent3` (green), `--accent4` (orange), `--accent5` (pink)

## 📊 Google Analytics

**Measurement ID:** `G-2YTJBNHP6D`

**กติกาบังคับ:** ไฟล์ HTML ทุกไฟล์ที่สร้างใหม่หรือแก้ไข ต้องมี GA code นี้อยู่ทันทีหลัง `<head>` เสมอ:

```html
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-2YTJBNHP6D"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-2YTJBNHP6D');
</script>
```

ก่อน commit ไฟล์ใหม่ ให้ verify ว่ามี `G-2YTJBNHP6D` อยู่ในไฟล์ด้วยทุกครั้ง

---

## 🔄 เวอร์ชันของสคริปต์ที่แชร์กัน (cache busting)

ทุกหน้าโหลด `kp-auth.js` แบบมีเลขเวอร์ชันท้าย URL:

```html
<script src="../kp-auth.js?v=20260919"></script>
```

`?v=` **ไม่ใช่ไฟล์ใหม่** — เซิร์ฟเวอร์ยังส่ง `kp-auth.js` ตัวเดิม แต่เบราว์เซอร์มองว่าเป็น URL ใหม่ จึงไม่ใช้สำเนาเก่าที่เก็บไว้
(ถ้าไม่มี `?v=` เครื่องที่เคยเข้าเว็บจะใช้ของเก่าอยู่ ~10 นาทีบน GitHub Pages — เคยทำให้เข้าใจผิดว่าแก้สิทธิ์ไม่สำเร็จมาแล้ว)

**ทุกครั้งที่แก้ `kp-auth.js`, `_shared/kp-labmode.js`, `_shared/kp-real3d.js`, `_shared/kp-adjbar.js`, `_shared/kp-full.js`, `_shared/kp-goal.js`, `_shared/kp-start.js`, `_shared/kp-shell.js`, `_shared/kp-wire.js` หรือ `_shared/kp-circuit.js` ต้องรัน** (ติด `?v=` ให้ทั้ง 10 ไฟล์ · `TARGETS` ในสคริปต์):

```bash
python3 _admin/bump_auth_version.py
```

- ไม่ใส่อาร์กิวเมนต์ = ใช้วันที่วันนี้ (ถ้าซ้ำของเดิมจะต่อ `-2`, `-3` ให้เอง) · ใส่เลขเองก็ได้
- `--check` = ดูว่าตอนนี้เวอร์ชันอะไร และมีไฟล์ไหนยังไม่มี `?v=`
- เลขปัจจุบันเก็บที่ `_admin/asset_version.txt` · เพิ่มไฟล์ที่ต้องติดเวอร์ชันได้ที่ `TARGETS` ในสคริปต์
- `protect_new_file.py` เติม `?v=` ให้ไฟล์ใหม่อัตโนมัติ และ `--scan --fix` จะเติมให้ไฟล์ที่ยังขาด (issue `AUTH_VER`)

---

## 🛡️ เมื่อเพิ่มไฟล์ HTML ใหม่

**บังคับ:** ทุกครั้งที่สร้างหรือเพิ่มไฟล์ HTML ใหม่เข้าโปรเจกต์ ต้องรันสคริปต์นี้:

```bash
python3 _admin/protect_new_file.py ชื่อไฟล์.html
```

หรือสแกน + แก้ทั้งโปรเจกต์:

```bash
python3 _admin/protect_new_file.py --scan --fix
```

สคริปต์จะเพิ่มให้อัตโนมัติ:
1. Google Analytics (`G-2YTJBNHP6D`)
2. Frame protection (ป้องกัน iframe)
3. Domain protection (เฉพาะ Demo/)
4. KP Topbar (nav bar + login)
5. Mobile layout fix
6. แก้ escaped comments
7. Watermark overlay (เฉพาะ VPL01 + VPL02)

**ถ้าผู้ใช้สั่ง "protect ไฟล์ใหม่"** → รัน `python3 _admin/protect_new_file.py --scan --fix`

---

## ⚠️ กติกาสำคัญ: ซิงก์ไฟล์ใหม่เข้ากับ Admin Panel

**เมื่อเพิ่ม/แก้ไข/ลบ lab หรือ simulation** ใน VPL01/VPL02 → **ต้องอัปเดต `_admin/admin.html` ด้วยเสมอ**

ใน `_admin/admin.html` + `kp-auth.js` ใช้ **Access Schema v4 (Phase 1)** — ระบบ access string แบบ `category:source:item`

### 📐 Access String Format

```
<category>:<source>:<item>
```

ตัวอย่าง:
- `demo:mechanics` — Demo วิชากลศาสตร์ (subject-level)
- `demo:*` — Demo ทุกวิชา (bundle)
- `vlab:vpl01:lab-16` — Virtual Lab 01 Lab 16 (per-item)
- `vlab:vpl01:*` — Virtual Lab 01 ทั้ง series (bundle)
- `manual:vpl01:*` — คู่มือ VPL01 ทั้งหมด
- `*` — Superuser (admin)

### 📂 Categories (ใน `ACCESS_SCHEMA`)

**Phase 1 (active):**
- `demo` × subjects: `mechanics`, `waves`, `astronomy`, `electricity`, `thermodynamics`
- `vlab` × series: `vpl01` (lab-1..21), `vpl02` (lab-30,31,32,32b,32c,33,33b,34,35,37)
- `manual` × series: `vpl01`, `vpl02` (labs เหมือน vlab)

**Phase 2-3 (placeholder — coming soon):**
- `exam`, `examsim` (Phase 2 — ข้อสอบ + Sim สร้างข้อสอบ)
- `course` (Phase 3 — คอสออนไลน์)

### 🎭 Role Presets

`ROLE_ACCESS_PRESETS` (sync ระหว่าง admin + kp-auth.js):
- `blocked` → `[]`
- `anonymous` (ไม่ login) → `['demo:*', 'vlab:vpl01:*', 'vlab:vpl02:*']` — ดูฟรี ยกเว้นคู่มือ
- `member` (สมัครฟรี) → เท่า anonymous
- `pro` → `['demo:*', 'vlab:vpl01:*', 'vlab:vpl02:*', 'manual:vpl01:*']` — + คู่มือ VPL01
- `premium` → `['demo:*', 'vlab:vpl01:*', 'vlab:vpl02:*', 'manual:vpl01:*', 'manual:vpl02:*', 'exam:*']`
- `ultimate` → `['*']`
- `admin` → `['*']`

**Anonymous default** — ดึงจาก Firestore `settings/public.anonymous_access` (admin แก้ได้ใน admin panel)
- ถ้าโหลดไม่ได้/ไม่มี → fallback เป็น `ANONYMOUS_ACCESS_FALLBACK` ใน `kp-auth.js` (= `['demo:*', 'vlab:vpl01:*', 'vlab:vpl02:*']`)
- Admin UI: หน้าแรกของ admin.html มีการ์ด "🌐 สิทธิ์ผู้เข้าชมทั่วไป" — มี 4 presets + ปุ่ม "⚙️ กำหนดเอง" เปิด modal เดียวกับ user

### 🗂️ Firestore Schema

```js
// สิทธิ์สมาชิก (user per doc)
users/{uid}: {
  email, role, access: [...], access_tier, createdAt, ...
}

// สิทธิ์ anonymous (doc เดียว global)
settings/public: {
  anonymous_access: ['demo:*', 'vlab:vpl01:*', 'vlab:vpl02:*'],
  updated_at: timestamp,
  updated_by: 'admin@email'
}
```

### 🔐 Firestore Rules ที่ต้องมี

```js
match /settings/{docId} {
  allow read: if true;  // ทุกคนอ่านได้ (รวม visitor)
  allow write: if request.auth != null && request.auth.token.email == 'komanepapato@gmail.com';
}
```

### 🗄️ Firestore User Document

```js
users/{uid}: {
  email, role, access_tier, createdAt, ...
  access: ['demo:*', 'vlab:vpl01:*'],   // ⬅️ v4 primary field
  topics: [...], labs: [...]             // ⬅️ legacy back-compat (ยังเซฟไว้)
}
```

### 🔁 สิทธิ์ของสมาชิกที่ล็อกอิน = ค่าที่เก็บไว้ + preset ของ role (เฉพาะขอบเขตที่ยังไม่เคยตัดสินใจ)

`migrateAccess()` ใน `kp-auth.js` เรียก `mergeRolePreset(access, role)` ทุกครั้งที่โหลดข้อมูลผู้ใช้:

- ถ้า `access` ที่เก็บไว้**ไม่มี entry ไหนพูดถึงขอบเขตนั้นเลย** (เช่นไม่มีทั้ง `vlab:vpl04:*` และ `vlab:vpl04:lab-xx`) → ถือว่า admin ยังไม่เคยตัดสินใจ จึงเติมให้ตาม `ROLE_ACCESS_PRESETS[role]`
- ถ้ามี entry ของขอบเขตนั้นอยู่แล้ว (แม้เป็นรายไอเทม) → **เคารพค่าเดิม** ไม่เติมทับ
- `role === 'blocked'` → `[]` เสมอ · `access` ที่มี `'*'` อยู่แล้ว → คงเดิม

**ผลคือ**: เพิ่ม series ใหม่ (เช่น vpl04) แล้วสมาชิกเก่าปลดล็อกให้อัตโนมัติ ไม่ต้องไล่แก้รายคน
**ข้อควรระวัง**: จะ "ไม่ให้สิทธิ์ชุดหนึ่ง" ด้วยการเว้นว่างไม่ได้อีกแล้ว — ต้องติ๊กเฉพาะรายการที่อนุญาตในชุดนั้นอย่างน้อย 1 ข้อ หรือใช้ role `blocked`
**หมายเหตุ**: ปุ่มเปลี่ยน role ในแอดมิน (`setRole`) เขียนแค่ฟิลด์ `role` ไม่แตะ `access` — การแก้ `access` ต้องทำผ่าน modal ⚙️ แก้ไขสิทธิ์ แล้วกดบันทึก
**การ์ด 🌐 สิทธิ์ผู้เข้าชมทั่วไป มีผลกับคนที่ไม่ล็อกอินเท่านั้น** (Firestore `settings/public.anonymous_access`) ไม่เกี่ยวกับสมาชิกที่ล็อกอินอยู่

### ⚠️ กฎสำคัญ

1. **เพิ่ม lab ใหม่ใน VPL01/VPL02** → ต้องเพิ่มใน `VLAB_SERIES` **ของทั้ง** `kp-auth.js` และ `_admin/admin.html` (2 ที่ ต้อง sync)
2. **เพิ่ม category ใหม่** (เช่น `course`, `exam` ที่ยังเป็น coming soon) → เพิ่มใน `ACCESS_SCHEMA` ของทั้ง 2 ไฟล์
3. **อย่าลบ `LEGACY_TOPIC_MAP`** — ไฟล์เก่าที่มี `data-topic="mechanics"` ฯลฯ ยังใช้อยู่ (จะ map เป็น `demo:mechanics` อัตโนมัติ)
4. **ใน HTML หน้าใหม่** ให้ใช้ `data-access="vlab:vpl01:lab-16"` แทน `data-topic="mechanics"` (ชัดเจนกว่า)

### ✅ Checklist เมื่อเพิ่ม lab ใหม่

- [ ] สร้างไฟล์ `.html` ใน VPL01/Mechacnics หรือ VPL02
- [ ] รัน `python3 _admin/protect_new_file.py --scan --fix`
- [ ] **เพิ่ม entry ใหม่ใน `LAB_LIST` ของ `_admin/admin.html`** (format: `{id:'lab-XX',label:'Lab XX (ชื่อ)'}`)
  - จัดเรียงตามเลข lab (lab-33 → lab-33b → lab-34 → lab-35 → lab-37 ฯลฯ)
  - `id` ใช้ตัวพิมพ์เล็กเสมอ (เช่น `lab-33b` ไม่ใช่ `lab-33B`)
- [ ] ทดสอบเปิด admin panel → แก้ไขสิทธิ์สมาชิก → ดูว่า checkbox lab ใหม่ขึ้นถูกต้อง
- [ ] บันทึกใน `SESSION_LOG.md` ว่าได้แก้ `_admin/admin.html` ด้วย

### ❌ ถ้าลืม

- Admin จะ**ติ๊กสิทธิ์ lab ใหม่ไม่ได้** → สมาชิกอาจเข้าถึงหรือถูกบล็อกผิด
- สิทธิ์ default `curLabs = m.labs || LAB_LIST.map(l=>l.id)` จะให้ lab ใหม่แก่ทุกคนโดยอัตโนมัติ (อาจไม่ตรงเจตนา)

---

## 🔒 Watermark System

ไฟล์ simulation ทุกไฟล์ใน VPL01 + VPL02 มีลายน้ำ "KP Science" แสดงบน canvas

**โครงสร้าง:**
- `_shared/watermark.js` — โมดูลลายน้ำ (overlay canvas, ไม่แตะ logic ของ simulation)
- `protect_new_file.py` — inject `<script src="...watermark.js">` อัตโนมัติเมื่อรัน `--scan --fix`

**การปลดล็อก (ซ่อนลายน้ำ):**
```js
// ระบบ login/admin เซ็ตค่านี้เมื่อผู้ใช้มีสิทธิ์
localStorage.setItem('kp_access_tier', 'pro');   // tier: pro, premium, admin
KPWatermark.check();  // ตรวจสิทธิ์แล้วซ่อนอัตโนมัติ

// เมื่อ logout
localStorage.removeItem('kp_access_tier');
KPWatermark.show();   // ลายน้ำกลับมา
```

**API:**
- `KPWatermark.remove()` — ซ่อนลายน้ำทันที
- `KPWatermark.show()` — แสดงลายน้ำ
- `KPWatermark.check()` — ตรวจ localStorage แล้วซ่อน/แสดงอัตโนมัติ

**หมายเหตุ:** ลายน้ำ sync ข้ามแท็บผ่าน `storage` event — login แท็บหนึ่ง ลายน้ำหายทุกแท็บ

---

## 🚫 ข้อห้าม

- อย่าลบ `CLAUDE.md` หรือ `SESSION_LOG.md`
- อย่าเพิ่ม login/password ลงในไฟล์ใดๆ (เจ้าของต้องการเปิด free preview)
- อย่าใส่ iframe ของไฟล์ใน project ให้เว็บอื่น (frame-busting ตั้งไว้แล้ว)

## 🐢 ปุ่มปรับความเร็วการแสดงผล

ทุกแลปมีปุ่ม `🐢 ความเร็ว` (×1 → ×½ → ×¼ → ×⅒) ให้ชะลอภาพเพื่อดูการเคลื่อนที่ให้ทัน — ค่าที่เครื่องมือวัดได้ไม่เปลี่ยน เพราะฟิสิกส์และนาฬิกาในแลปใช้เวลาจำลองชุดเดียวกัน

- **Lab 62–78** มีปุ่มในตัว (`simSpeed` / `setSimSpeed()` / `simDt(dt)` ในไฟล์ · ขณะลากด้วยมือใช้เวลาจริง)
- **แลปอื่นทั้งหมด** ใช้ `_shared/kp-speed.js` — ชะลอ timestamp ของ `requestAnimationFrame` และ `performance.now()` แล้วแทรกปุ่มเองข้างปุ่มมุมมอง (หรือสร้างแถบใต้ canvas)
- `protect_new_file.py` แทรก `kp-speed.js` ให้ไฟล์แลปใหม่อัตโนมัติ (ข้ามไฟล์ที่มี `setSimSpeed` เอง)

## 🪵 ภาพ 3D สมจริง (kp-real3d.js)

ทุกแลป 3D (three.js) โหลด `_shared/kp-real3d.js` **ต่อจากบรรทัด fallback ของ three.js ทันที** — สคริปต์ครอบ `THREE.WebGLRenderer` แล้วตอนเรนเดอร์ครั้งแรกเติมให้เอง: แสงสะท้อนรอบตัว (environment map) · เงานุ่ม · tone mapping ACES (เฉพาะวัสดุที่รับแสง — ลำแสง/จอ/ป้าย สีเดิม) · ห้อง (ผนังเทา + โต๊ะลายไม้ · พื้นเรียบของแลปเปลี่ยนเป็นลายไม้) · ป้าย Sprite ได้กรอบทึบ · ไม่แตะฟิสิกส์/การวัด · ภาพคมทุกจุด

- ใส่ให้ไฟล์ที่ยังไม่มี: `python3 _admin/add_real3d.py` (`--check` ดู · `--remove` เอาออก) · `protect_new_file.py --scan --fix` ใส่ให้แลปใหม่เอง (issue `REAL3D`)
- ตั้งค่ารายแลปที่ `PRESETS` ในสคริปต์: `dark` = ห้องมืด (แลปแสงบนรางแสง 35 36 46 47 50 51 52 53) · `dim` = หรี่ไฟ ไฟแลป 60% ผนังเข้ม (แลปลำแสง/รังสีแสงที่ต้องอ่านกระดาษ/สเกล 32B 33B 49 116 87 88 94 · ถาดคลื่น 31 32 33 41) · `space` = ไม่มีห้อง/เงา (69) · เทียบด้วย `?room=wood|dim|dark|studio`
- shader ที่ trace แสงเอง (48 49 51 52) ใช้ `KPReal3D.shaderBg()` เป็นสีพื้นหลัง → ถ้าเปลี่ยนสีห้อง แก้ที่ฟังก์ชันนี้ด้วย
- หรือใส่ในไฟล์ก่อนโหลด: `<script>window.KP_REAL3D={room:false, shadows:false, env:0.5, exposure:1.25}</script>`
- ดูภาพแบบเดิม (เทียบ/ดีบัก): เติม `?real3d=0` ท้าย URL
- **เครื่องช้า (มือถือรุ่นเก่า)**: kp-real3d วัดเวลาเฟรมเฉลี่ยทุก 90 เฟรม ถ้า < ~22 fps ลดคุณภาพทีละขั้น ① ความละเอียด ×1 ② ปิดเงา ③ ความละเอียด ×0.75 (ไม่แตะฟิสิกส์) · ปิดด้วย `?hq=1` · ดูระดับ `KPReal3D.quality()`
- **ป้ายชื่ออุปกรณ์ (Sprite ตัวหนังสือทรงแถบกว้าง)**: kp-real3d ยกป้ายขึ้นเหนือจุดที่ชี้ + เส้นนำบาง ๆ (เปลี่ยนเฉพาะตอนวาด แล้วคืนค่า → การแตะ/ลากของแลปไม่เปลี่ยน) · ปุ่ม `🏷 ป้าย` ในแถวปุ่มมุมมอง สลับ ห่าง → ซ่อน → ชิด (จำใน localStorage `kpLblMode`) · ป้ายทรงเหลี่ยม/กลม (ปุ่มจับ เช่น A B) และป้ายที่เป็นแผ่น mesh ไม่ถูกแตะ · ไม่ให้ป้ายไหนขยับ: `sprite.userData.kpLabel = false`

## 🧩 แลปแบบง่าย (kp-easy.js)

ทุกแลปได้ `_shared/kp-easy.js` อัตโนมัติผ่าน `kp-labmode.js` (โหลดด้วยเลข `?v=` เดียวกัน → **แก้ไฟล์นี้แล้วต้องรัน `bump_auth_version.py` ด้วย**) · ไม่แตะฟิสิกส์

- ปุ่ม **− +** ข้างแถบเลื่อนทุกอัน (กดค้างได้ · แถวแคบใช้ปุ่มเล็ก → ถ้ายังไม่พอแยกเป็น 2 บรรทัด)
- พับแผงเสริม (กราฟ · ค่าจากแบบจำลอง · ผลการทาย · ตรวจคำตอบ) แตะหัวข้อเพื่อเปิด · พับ element อื่นด้วย `data-easy-fold` · ห้ามพับด้วย `data-easy-keep` · เปิดครบเองในโหมดอัตโนมัติ/โหมดสอน/มือถือ · ปุ่ม "⚙️ แสดงเครื่องมือทั้งหมด" จำใน localStorage `kpEasy`
- กล่อง 🧭 (`#hint`) ค้างบนสุดของแผงขวา · ปุ่มที่ชื่ออยู่ใน `<b>…</b>` ของคำแนะนำมีกรอบเหลือง (เฉพาะเมื่อตรงกับปุ่มเดียว) → **เขียนคำแนะนำให้ `<b>` ตรงกับชื่อปุ่ม**
- **แถบใต้ภาพ (`.kpe-dock`)**: แลปที่แถบเลื่อน/ปุ่มบันทึกอยู่ห่างจากภาพ ได้แถบชิดใต้ภาพอัตโนมัติ — ค่าหลัก ≤ 3 ตัว (4 ถ้าจอกว้างและมี 4 ตัวพอดี) + ปุ่มขั้นถัดไป + ปุ่มบันทึก · เป็นตัวแทนที่ส่ง event ไปยังของเดิม (ของเดิมซ่อนในแผง) · จอคอมติดขอบล่าง มือถือ/แท็บเล็ตตั้งวางนิ่งใต้ภาพ · โหมดสอนและ "แสดงเครื่องมือทั้งหมด" คืนของเดิม · แลปที่มี `.adjbar` ไม่ใช้
  - ปรับรายแลปก่อนโหลด kp-labmode.js: `window.KP_DOCK={sl:['id',…], no:['id',…], names:{id:'ชื่อ'}, norec:true, wide:true, view:'#id', skip:true}` (ใช้แล้วใน 30 44(VPL01) 48 49 51 118)
  - หัวหน้าแลปเตี้ยลง (มือถือซ่อนคำอธิบาย/ป้ายในหัว) ให้ภาพขึ้นมาอยู่ในจอ
- **หน้าเต็มจอเป็นหน้าหลัก `_shared/kp-full.js` (นำร่อง: Lab 13 35 60 108 — รอครูลองก่อนขยาย)**: `window.KP_FULL = { main:true, … }` แล้วโหลด kp-full.js ต่อจาก kp-labmode.js · บน = เป้าหมาย 🎯 + ข้อความบอกสิ่งที่ต้องทำ (`say()` ถ้าไม่มีใช้ `#hint`) · ล่าง = `bar` เฉพาะปุ่มที่ใช้ (`<i data-mv="#id">` ย้ายของจริงมาวางแล้วคืนตอนออก · `data-hold` กดค้าง · `steps()` ช่องความคืบหน้า) · `insets` = กล่องภาพขยาย/กราฟ · ตาราง/ตั้งค่า = ลิ้นชัก · ☰ เมนู มีวิธีทดลอง ทฤษฎี โหมดสอน (สลับไปหน้าเดิมชั่วคราวแล้วกลับเอง) และ "ใช้หน้าแบบเดิม" (จำใน localStorage `kpFull`) · `?full=0` = หน้าเดิม · เบราว์เซอร์อัตโนมัติ (`navigator.webdriver`) ได้หน้าเดิม → สคริปต์แคปภาพไม่เปลี่ยน · รูปแบบอยู่หัวไฟล์ · แก้แล้วต้องรัน `bump_auth_version.py`
- **หน้าเต็มไม่มีแผงข้าง `_shared/kp-shell.js`** (โหลดผ่าน kp-labmode.js · ทุกแลปที่ไม่ใช่ 4 แลปนำร่อง · จอกว้าง > 900 px): ภาพเต็มหน้า · บน = เป้าหมาย + ปุ่ม ⚙️ ตั้งค่า 📋 ตาราง 📈 กราฟ 🎯 ตรวจคำตอบ ☰ เมนู (เปิดเป็นลิ้นชักขวา ภาพย่อหลบ ไม่ทับ) · ใต้ภาพ = ปุ่มเลือก/ปุ่มเริ่มของการทดลองที่ย้ายของจริงมาจากแผง (`gather()` · คืนที่เดิมตอนออก) + แถบเลื่อน + ปุ่มบันทึก · ปุ่มขอบเหลืองที่ 📋 ตาราง = มีช่องรอกรอก
  - โครง `.sim-main`+`.sim-panel` ใช้ตรง ๆ · โครงอื่น (แลปรุ่นเก่า) จัดเองด้วย `compose()`: แถบเตี้ยกว้างอยู่ใต้ภาพ ที่เหลือเข้าลิ้นชัก · **แลปหลายฐาน/จัดเอง** (VPL01 Lab 1 43 · VPL02 Lab 38 42 43): `KP_SHELL={pane:'.exp-panel', view:'.canvas-wrap', top:'แถบเลือกฐาน', bars:'แถบใต้ภาพ', row:'ของที่เรียงในแถวใต้ภาพ', hint:'.hint-box'}` ของที่ไม่ระบุอยู่ในลิ้นชัก สลับฐานแล้วจัดใหม่เอง · CSS เฉพาะแลปเขียนใต้ `body.kpx` / `#kpxRow` ในไฟล์แลป · ครบทุกแลปแล้ว
  - ปรับรายแลปก่อนโหลด kp-labmode.js: `window.KP_SHELL={view:'#id', bars:'selector แถบที่ให้อยู่ใต้ภาพ', pick:false}` หรือ `KP_SHELL=false` · เทียบหน้าเดิม `?full=0` · มือถือและ `navigator.webdriver` ได้หน้าเดิม · โหมดสอนสลับไปหน้าเดิมเองแล้วกลับ
  - **กล่องเลือกใต้ภาพ `#kpxSel`** (ใน kp-shell.js): กลุ่มปุ่มในแผงที่มีอันหนึ่ง `active` (วัสดุ · เลเซอร์ · รูปแบบวงจร · ตอนการทดลอง) และยังไม่มีปุ่มเดียวกันใต้ภาพ จะขึ้นเป็นกล่องเลือกให้เอง · ชื่อกล่องมาจากข้อความหน้ากลุ่มปุ่มหรือหัวข้อแผง · ปิดรายแลป `KP_SHELL={sel:false}` · แผนภาพข้างภาพย่อให้พอดีช่องเอง (`fitDiag`)
  - **เลื่อนหน้าไม่ติดภาพ** (ใน kp-labmode.js): ถ้าหน้ายังเลื่อนได้ ล้อเมาส์บนภาพ = เลื่อนหน้า · Ctrl/⌘ + ล้อ = ซูมภาพ · หน้าเต็มที่พอดีจอ ล้อ = ซูมเหมือนเดิม · จอสัมผัสที่ภาพกินเกือบเต็มจอมีปุ่ม ▲ ▼ ขอบขวา (`#kpScr`)
  - ⚠️ เปิดไฟล์แลปแบบพรีวิวในแอป (ลิงก์ไฟล์ในเครื่อง) สคริปต์ใน `_shared/` ไม่โหลด → เห็นหน้าแบบเดิม · ให้ดูผ่านเซิร์ฟเวอร์ `http://127.0.0.1:…` หรือเว็บจริงเสมอ
- **การ์ด "แลปนี้ทำอะไร" + บรรทัดผลทันที `_shared/kp-start.js`** (โหลดผ่าน kp-labmode.js · Lab 1 โหลดตรง · ครบ 173 แลป): ตอบ 5 ข้อก่อนเริ่ม 🎯 ทำอะไร 👀 ดูอะไร 👆 ทำยังไง 3 ขั้น 📊 ดูผลยังไง 💡 เอาไปใช้ · ขึ้นเองครั้งแรกของแต่ละแลป (localStorage `kpStart`) เปิดซ้ำด้วยปุ่ม **❓ วิธีทำ** ในแถบเป้าหมาย · กดบันทึกแล้วขึ้น "✓ จดแล้ว ครั้งที่ n · …" เหนือภาพ · ช่องที่ยังว่างถามทีละช่องพร้อมบอกว่าอ่านจากไหน
  - **แลปใหม่ต้องเพิ่ม `DATA['vplNN-n'] = ['ดูอะไร','ขั้น1|ขั้น2|ขั้น3','ดูผลยังไง','เอาไปใช้']`** (ข้อละไม่เกิน ~75 ตัวอักษร · ชื่อปุ่มหลังคำว่า "กด " ต้องตรงกับปุ่มจริง ตรวจด้วย `KPStart.check()` ใน console)
  - ค่าที่อยู่บนจอดิจิทัลแล้ว ห้ามให้ผู้เรียนพิมพ์ซ้ำ → เพิ่มใน `FILL` (ช่อง `in-…`) หรือ `CELL` (ช่องในตาราง) · ค่าที่อ่านจากสเกลหรือต้องคำนวณยังพิมพ์เอง → เพิ่มคำบอกใน `HINT` · ปิดเพื่อเทียบ `?start=0` · บังคับเปิดการ์ด `?start=1` · แก้แล้วต้องรัน `bump_auth_version.py`
- **แถบเป้าหมาย `_shared/kp-goal.js`** (โหลดผ่าน kp-labmode.js): เหนือภาพทดลอง แสดงคำถามของแลป · ค่าที่ต้องหา (= ? แล้วเติมจากตารางที่ผู้เรียนบันทึก) · วิธีได้คำตอบ · **มีครบทุกแลปแล้ว (173)** · แลปใหม่ต้องเพิ่มที่ `GOALS['vpl02-35']` (รูปแบบและตัวช่วยอยู่หัวไฟล์) · แลปที่มีช่องตรวจคำตอบ ค่าจะเติมเมื่อผู้เรียนตอบถูก · Lab 1 โหลดไฟล์นี้ตรงเพราะไม่มี kp-labmode · **ห้ามใช้ค่าจริงของแบบจำลอง** (จะเป็นการเฉลย) · แก้แล้วต้องรัน `bump_auth_version.py` · ปิดเพื่อเทียบ `?goal=0`
- ปิดเพื่อเทียบ: `?easy=0`
- **`_shared/kp-calc.js`** = ปุ่ม **🧮 วิธีคิด** ข้างช่องตรวจคำตอบ เปิดช่องช่วยคำนวณ: บอกว่าเอาค่าไหนมาจากไหน → ใส่ตัวเลข/ดึงจากตาราง → เห็นการแทนค่าทีละบรรทัด → ใส่ในช่องคำตอบ · ใช้ใน VPL07 Lab 139 160 · แลปอื่นประกาศ `window.KP_CALC` ก่อนโหลด (รูปแบบอยู่หัวไฟล์) · ห้ามใช้ค่าจริงของแบบจำลอง · แก้แล้วต้องรัน `bump_auth_version.py`
- **`_shared/kp-wire.js`** = สายไฟ 3D เดินตรงหักมุมฉากแบบแผนภาพวงจร (VPL06 108–115 165 · VPL07 124–126 128 129 131–137 139 · VPL02 58 59 61): `KPWire.mesh(จุด, สี/วัสดุ, รัศมี, รัศมีมุมโค้ง)` · `KPWire.dot` (จุดต่อสีเหลือง ●) · `KPWire.post` (ขั้วเสียบ) · **แลปไฟฟ้าใหม่ใช้แบบนี้**: แดง = ฝั่ง + · ดำ = สายกลับ · เขียว = โวลต์มิเตอร์ แยกจากจุด ● สองข้างของอุปกรณ์ · แอมมิเตอร์อยู่ในเส้นทางกระแส · จัดเครื่องมือให้สายไม่ไขว้กัน · มุมรวมมองเฉียงจากด้านบน
- **`_shared/kp-circuit.js`** = ปุ่ม **📐 ภาพวงจร** ในแถบเป้าหมาย เปิดหน้าต่างแผนภาพวงจร (สัญลักษณ์มาตรฐาน · สีสายเดียวกับภาพ 3D · ลากย้าย/ขยายได้ · วาดใหม่เองเมื่อการต่อในแลปเปลี่ยน) · โหลดผ่าน kp-labmode.js · มีใน 27 แลป (VPL02 58 59 61 · VPL06 108–115 165 173 · VPL07 124–126 128 129 131–139) · **แลปไฟฟ้าใหม่ต้องเพิ่ม `C['vplNN-เลข'] = function(d){ … return 'คำอธิบาย'; }`** (วิธีวาดอยู่หัวไฟล์) · ค่าปริศนาเขียน `?` ห้ามเฉลย · 110 115 เป็นวงจรตัวอย่าง ไม่เปลี่ยนตามเบรดบอร์ด · ปิดเพื่อเทียบ `?circuit=0` · แก้แล้วต้องรัน `bump_auth_version.py`
- **`_shared/kp-adjbar.js`** = ชิ้นส่วนร่วมของแลปที่ปรับและจดค่าใต้ภาพ (ใช้ใน 35 36 47 172 · โหลดใน `<head>`): CSS `.adjbar` `.notebar` `.objgrip` + `KPAdj.grips` (ป้าย ⇔ ลากในภาพ) · `KPAdj.scale` (กล่องภาพขยายมีสเกล + ขีดเหลือง) · `KPAdj.note` (ข้อความใต้ปุ่มจดค่า) · `KPAdj.frame`/`lost` (จัดกล้องให้เห็นอุปกรณ์ครบ) · แก้แล้วต้องรัน `bump_auth_version.py`
- **ต้นแบบแลปที่วัดง่าย = Lab 46**: แถบปรับ `.adjbar` ใต้ภาพ 3D · ป้าย `⇔` จับลากในภาพ (`.objgrip`) · กล่องภาพขยายมีสเกล cm + ขีดเหลืองให้เลื่อนวัด · ปุ่ม 📝 จดค่านี้ ลงตารางให้ (ค่ามาจากสิ่งที่ผู้เรียนจัดวาง ไม่ใช่จากสูตร)

## 📒 เจอปัญหาในแลป ให้จดไว้ก่อน

เจอแลปที่ใช้ไม่ได้ ผิดพลาด หรือทำให้ดีกว่านี้ได้ ระหว่างทำงานอื่น → จดลง `_admin/lab_bugs.md` หัวข้อ "📒 บันทึกต่อเนื่อง" (รูปแบบอยู่ในไฟล์) แล้วทำงานเดิมต่อ · แก้เมื่อครูสั่ง · แก้แล้วเปลี่ยนเป็น ✅ พร้อมวันที่

## 🎬 คลิปวิธีทำแลป (make_lab_clip.py)

คลิปสั้น 1 แลป 1 คลิป จากหน้าแลปจริง + เสียงครู → `assets/clips/<slug>-voice.mp4` · ฉากและบทพูดอยู่ `_admin/lab_clips/` · **มาตรฐานที่ครูให้ผ่าน + ลำดับทำงานอยู่ `_admin/lab_clips/README.md` (อ่านก่อนทำทุกครั้ง)** · ตรวจด้วย `python3 _admin/lab_clip_tools.py check|cut|verify` · เจนเสียงเฉพาะเมื่อครูสั่ง · ต้นแบบ = Lab 8, 46, 108

## 📸 วิธีการทดลองแบบมีภาพ (lab_guides.py)

แถบ "📋 วิธีการทดลอง" ของแลปที่อยู่ใน `assets/guides/index.json` มีภาพหน้าจอทีละขั้นใต้หัวข้อ "ขั้นตอน" (kp-labmode.js วางให้ · ซ่อนรายการข้อความเดิม) · เนื้อหาเขียนใน `_admin/lab_guides.py` · ถ่ายด้วย `python3 _admin/capture_lab_guide.py <เลข>` · **ขั้นตอนทำงานและหลักที่ครูกำหนด อยู่ใน skill `kp-lab-procedure`** (`.claude/skills/kp-lab-procedure/SKILL.md`) · ต้นแบบ = Lab 60

## 🎓 โหมดสอนทำแลป + 🔒 โหมดอัตโนมัติสำหรับสมาชิก (kp-labmode.js)

ทุกแลปที่มีปุ่มโหมดอัตโนมัติ (109 ไฟล์ · ยกเว้น Demo/) โหลด `_shared/kp-labmode.js` ก่อน `</body>`

- **ล็อกโหมดอัตโนมัติ**: ดักคลิกปุ่มที่ `onclick` เรียก `…Mode…('auto'` (เช่น `setMode('auto')`) + ปุ่มแบบอื่น `data-mode="auto"` (39 40) · `data-rec="auto"` (42) · วิทยุ `#mAuto` (14) · สวิตช์ `#rec-toggle` (30 31) → ยังไม่ล็อกอิน = หน้าต่างชวน "สมัครสมาชิกฟรี / เข้าสู่ระบบ" · ปุ่มมี 🔒 · ล็อกอินเสร็จเข้าโหมดอัตโนมัติให้ต่อ · ออกจากระบบ = กลับเป็นวัดค่าเอง · สมาชิก = `currentUser` มีค่า และ role ไม่ใช่ `blocked`
- **หน้าต่างล็อกอินในหน้าแลป**: `showModal()` ใน kp-auth.js สร้าง `#kp-auth-modal` เอง (`kpEnsureAuthModal`) ถ้าหน้านั้นไม่มี → ปุ่ม 🔑 เข้าสู่ระบบบนแถบบนใช้ได้ทุกแลป
- **โหมดสอน**: แลปที่ประกาศ `<script>window.KP_TUTOR = { title, steps:[…] }</script>` (ก่อนโหลดสคริปต์) จะมีปุ่ม "🎓 โหมดสอนทำแลป" ใต้ปุ่มเลือกโหมด → ไฮไลต์ทีละขั้น กันคลิกนอกเป้าหมาย · step = `{ el, text, done, free, dim, start }` (รายละเอียดหัวไฟล์ kp-labmode.js) · **มีขั้นตอนครบทั้ง 103 แลป** (Lab 60 = ต้นแบบ 7 ขั้น · หลักการเขียน: ≤7 ขั้นที่ต้องกด ประโยคเดียวต่อขั้น ระบบทำเรื่องจุกจิกผ่าน `onStart`/`finish` · ค้างขั้นเดิม 25 s มีปุ่ม "ข้ามขั้นนี้")
- ใส่ให้แลปที่ยังไม่มี: `python3 _admin/add_labmode.py` (`--check` ดู) · `protect_new_file.py --scan --fix` ใส่ให้แลปใหม่เอง (issue `LABMODE`)
- ⚠️ สคริปต์ที่วนทั้ง repo ต้องข้าม `.claude/` (มี worktree ของ session อื่น)
