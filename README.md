# ActivityReg — ระบบลงทะเบียนกิจกรรม (Activity Registration System)

เว็บแอปพลิเคชันสำหรับบริหารจัดการและลงทะเบียนเข้าร่วมกิจกรรม พัฒนาในรูปแบบ Mobile-First Responsive Single Page Application (SPA) ด้วย HTML5, CSS3 และ Pure Vanilla JavaScript พร้อมตัวรับและตรวจสอบฟอร์มฝั่งเซิร์ฟเวอร์ด้วย Vanilla PHP (`process-registration.php`) โดยอ้างอิงการออกแบบจากเอกสาร `Requirements.md` (เวอร์ชัน 1.3) และ `Design.md`

---

## ความสามารถหลักของระบบ

ระบบรองรับการใช้งานแบ่งตาม **4 บทบาทผู้ใช้งาน** (สามารถสลับบทบาทเพื่อทดสอบได้จากเมนู Dropdown มุมขวาบนของหน้าจอ):

1. **ผู้เข้าร่วมกิจกรรม (`participant`)**
   - ค้นหาและกรองกิจกรรมตามหมวดหมู่และคำสำคัญ (`#home`, `#activities`)
   - ตรวจสอบรายละเอียดกิจกรรม เงื่อนไข วันเวลา สถานที่ และจำนวนที่นั่งคงเหลือ (`#activity-detail`)
   - ลงทะเบียนเข้าร่วมกิจกรรม หรือเข้าคิวรายชื่อสำรอง (Waiting List) เมื่อกิจกรรมเต็ม (`#register`)
   - ตรวจสอบสถานะการลงทะเบียน ยกเลิกสิทธิ์ และยืนยันสิทธิ์คิวสำรอง (`#my-registrations`)
   - ดูศูนย์แจ้งเตือนสถานะ (`#notifications`) และข้อมูลบัญชีผู้ใช้ (`#profile`)

2. **ผู้จัดกิจกรรม (`organizer`)**
   - ดูแดชบอร์ดภาพรวมกิจกรรม (`#organizer-dashboard`)
   - สร้าง แก้ไข เผยแพร่ หรือบันทึกฉบับร่างกิจกรรม (`#organizer-activities`, `#activity-form`)
   - ตรวจสอบรายชื่อผู้สมัครและพิจารณาอนุมัติ/ปฏิเสธคำขอ (`#organizer-participants`)
   - เช็กอินผู้เข้าร่วมงานด้วยรหัสลงทะเบียนหรือค้นหารายชื่อ (`#checkin`)
   - ดูรายงานสถิติและส่งออกข้อมูลเป็นไฟล์ CSV (`#reports`)

3. **ผู้ดูรายงาน (`reporter`)**
   - ดูภาพรวมและสรุปรายงานสถิติกิจกรรมแยกตามรายการ (`#organizer-dashboard`, `#reports`)
   - คำนวณอัตราการเข้าร่วมจริง (Attendance Rate) และส่งออกไฟล์ CSV

4. **ผู้ดูแลระบบ (`admin`)**
   - ดูรายชื่อผู้ใช้งานและบทบาท (`#admin-users`)
   - ตรวจสอบประวัติการทำรายการสำคัญ (Audit Log) (`#admin-audit`)
   - ตั้งค่าระบบและรีเซ็ตข้อมูลจำลองกลับสู่ค่าเริ่มต้น (`#admin-settings`)

5. **ฟังก์ชันเสริมที่เสนอเพิ่มเติม (Proposed Feature)**
   - หน้าบริการยืมอุปกรณ์สนับสนุนกิจกรรม (`#equipment-loan`) ตามข้อเสนอในเอกสาร `Design.md` หัวข้อที่ 4

---

## เทคโนโลยีที่ใช้ (Tech Stack)

- **Frontend:** HTML5, CSS3 (Mobile-First Responsive, Design Tokens, Inline SVG Icons, ฟอนต์ Sarabun จาก Google Fonts), Pure Vanilla JavaScript (SPA Hash Routing + `AppStore` State Management)
- **Client-side Storage:** `localStorage` สำหรับเก็บข้อมูลจำลองและการเปลี่ยนแปลงระหว่างทดสอบ
- **Client-side Validation:** `FormValidator` (`js/validation.js`) ตรวจสอบข้อมูลแบบ Real-time พร้อมข้อความแจ้งเตือนภาษาไทย
- **Server-side Form Handler:** Vanilla PHP (`process-registration.php`) สำหรับรับข้อมูล `POST` จากฟอร์มลงทะเบียน ตรวจสอบความถูกต้องฝั่งเซิร์ฟเวอร์ และป้องกัน XSS ด้วย `htmlspecialchars()`

---

## โครงสร้างโปรเจกต์

```text
TJOP1/
├── index.html                        # หน้าหลัก SPA และ Modal Components (Confirm, Ticket/QR)
├── process-registration.php          # ตัวรับและตรวจสอบข้อมูลฟอร์มลงทะเบียนฝั่ง Server (PHP)
├── README.md                         # เอกสารแนะนำการใช้งานโปรเจกต์
├── assets/                           # โฟลเดอร์สำหรับไฟล์สื่อ/ทรัพยากร
├── css/
│   ├── style.css                     # Design System (Color Palette, Typography, Spacing)
│   ├── components.css                # สไตล์คอมโพเนนต์ (Card, Button, Badge, Modal, Toast)
│   └── responsive.css                # กฎการจัดวางแบบ Mobile-First Responsive
├── js/
│   ├── mock-data.js                  # ข้อมูลจำลองเริ่มต้น (Users, Activities, Registrations, Logs, Equipments)
│   ├── store.js                      # จัดการ State และบันทึกลง localStorage พร้อม Event Bus
│   ├── services.js                   # Service Layer (ApiService), Business Rules และ Export CSV
│   ├── validation.js                 # ระบบตรวจสอบความถูกต้องของฟอร์ม (FormValidator)
│   ├── ui.js                         # ตัวจัดการ Toast, Modal, Confirm Dialog และ Bottom Navigation
│   └── app.js                        # ตัวควบคุมหลักของ SPA (Router และ View Handlers)
└── docs/
    ├── Thammarat-Requirements.md.md  # เอกสารความต้องการระบบ (Requirements v1.3)
    └── Thammarat-Design.md           # เอกสารออกแบบระบบและ UI/UX (System Design)
```

---

## วิธีติดตั้งและเรียกใช้งาน

### วิธีที่ 1: ใช้งานผ่าน XAMPP (แนะนำ)

เพื่อให้สามารถประมวลผลไฟล์ `process-registration.php` เมื่อส่งฟอร์มลงทะเบียนได้:

1. คัดลอกหรือวางโฟลเดอร์โปรเจกต์ไว้ใน `htdocs` ของ XAMPP (เช่น `C:\xampp\htdocs\TJOP1`)
2. เปิด **XAMPP Control Panel** และกด Start บริการ **Apache**
3. เปิดเบราว์เซอร์และเข้าไปที่:
   ```text
   http://localhost/TJOP1/
   ```

### วิธีที่ 2: ใช้งานผ่าน PHP Built-in Web Server

หากเครื่องติดตั้ง PHP CLI ไว้แล้ว สามารถรันจากโฟลเดอร์โปรเจกต์ได้ทันที:

```powershell
php -S localhost:8000
```

จากนั้นเปิดเบราว์เซอร์ไปที่ `http://localhost:8000`

---

## การทดสอบและข้อจำกัดของเวอร์ชันปัจจุบัน

- **สลับบทบาททดสอบ:** ใช้เมนูเลือกบทบาท (`#header-role-select`) บนแถบด้านบนเพื่อสลับระหว่าง `ผู้เข้าร่วม`, `ผู้จัดกิจกรรม`, `ผู้ดูรายงาน` และ `ผู้ดูแลระบบ`
- **รีเซ็ตข้อมูลจำลอง:** กดปุ่มไอคอนรีเซ็ตมุมขวาบน (`#btn-reset-data`) เพื่อคืนค่าข้อมูลใน `localStorage` กลับสู่ค่าเริ่มต้นใน `js/mock-data.js`
- **การทำงานของ PHP Handler:** ไฟล์ `process-registration.php` ทำหน้าที่รับค่า `POST` จากแบบฟอร์มลงทะเบียน ตรวจสอบความถูกต้องของข้อมูล และแสดงผลหน้าสรุปเท่านั้น **ยังไม่มีการบันทึกลงฐานข้อมูล MySQL จริง**
- **การเชื่อมต่อ Backend ในอนาคต:** ใน `js/services.js` มีตัวแปร `ApiService.USE_REAL_BACKEND` (ค่าเริ่มต้นคือ `false`) และ `BASE_URL: '/api'` เตรียมไว้สำหรับการเชื่อมต่อ REST API / PHP จริงในอนาคต

---

## เอกสารอ้างอิง

- [เอกสารความต้องการระบบ (Requirements v1.3)](docs/Thammarat-Requirements.md.md)
- [เอกสารออกแบบระบบและ UI/UX (Design)](docs/Thammarat-Design.md)
