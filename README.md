# เว็บไซต์หอผู้ป่วยโรคหลอดเลือดสมอง โรงพยาบาลบุรีรัมย์ (Stroke Unit BRH)

เว็บไซต์นี้ใช้ **Firebase Hosting** ของโปรเจกต์ `cpr-46b94` (โปรเจกต์เดียวกับแอป Stroke Code Blue)
และดึงข้อมูลแบบเรียลไทม์จาก **Cloud Firestore** เมื่อมีการ push ไฟล์ขึ้น branch `main` บน GitHub
ระบบ GitHub Actions จะอัปโหลดเว็บขึ้น Firebase Hosting ให้อัตโนมัติ (แก้ไขไฟล์จาก iPad ได้เลย)

## โครงสร้างไฟล์

| ไฟล์ | หน้าที่ |
| --- | --- |
| `public/index.html` | โครงสร้างหน้าเว็บ |
| `public/styles.css` | การตกแต่งหน้าเว็บ |
| `public/app.js` | เชื่อมต่อ Firestore และแสดงผลข้อมูล |
| `public/assets/` | ไอคอนและ QR code แอป Stroke Code Blue |
| `firebase.json`, `.firebaserc` | ตั้งค่า Firebase Hosting |
| `.github/workflows/firebase-hosting.yml` | สั่งอัปโหลดเว็บอัตโนมัติเมื่อ push ขึ้น `main` |

## กล่องข้อมูล Firestore 4 กล่อง

ถ้ากล่องใดยังว่าง เว็บจะแสดง **ข้อมูลตัวอย่าง** พร้อมป้าย "ข้อมูลตัวอย่าง — รอเชื่อมข้อมูลจริงจาก Firestore"

### 1. `ward_config` → เอกสาร `main` (ข้อมูลหน้าแรก วิดีโอ และประกาศ)
| ฟิลด์ | ชนิด | ความหมาย |
| --- | --- | --- |
| `youtubeUrl` | string | ลิงก์ YouTube วิดีโอแนะนำ 5 นาที เช่น `https://youtu.be/xxxxxxxxxxx` |
| `announcement` | string | ข้อความประกาศแถบด้านบน (เว้นว่าง = ไม่แสดงแถบ) |
| `vision` | string | ข้อความวิสัยทัศน์ (ถ้าไม่ใส่ ใช้ข้อความมาตรฐาน) |
| `coreValue` | string | ค่านิยม เช่น `SAP nurse P+` |
| `coreValueSub` | string | คำอธิบายค่านิยม เช่น `World Standard Nursing` |

### 2. `ward_kpi` → เอกสาร `current` (แดชบอร์ด SMART STROKE)
| ฟิลด์ | ชนิด | ความหมาย |
| --- | --- | --- |
| `doorToCt` / `doorToCtTarget` | number | Door-to-CT (นาที) / เป้าหมาย (ค่าเริ่มต้น 25) |
| `doorToNeedle` / `doorToNeedleTarget` | number | Door-to-Needle (นาที) / เป้าหมาย (ค่าเริ่มต้น 60) |
| `rtpaRate` / `rtpaTarget` | number | อัตราได้รับ rt-PA (%) / เป้าหมาย |
| `admissions` | number | จำนวนผู้ป่วยรับใหม่ (ราย) |
| `admissionsPeriod` | string | ช่วงเวลาของจำนวนผู้ป่วย เช่น `ปีงบประมาณ 2569` |
| `satisfaction` / `satisfactionTarget` | number | ความพึงพอใจ (%) / เป้าหมาย |
| `fastTrackRate` / `fastTrackTarget` | number | อัตราเข้าถึง Stroke Fast Track (%) / เป้าหมาย |
| `monthly` | array ของ map | แนวโน้มรายเดือน แต่ละรายการมี `month` (เช่น `ธ.ค.`), `admissions`, `doorToNeedle` |

### 3. `ward_staff` (ทำเนียบบุคลากร — 1 เอกสารต่อ 1 คน)
| ฟิลด์ | ชนิด | ความหมาย |
| --- | --- | --- |
| `name` | string | ชื่อ – สกุล |
| `role` | string | `HN`, `RN`, `PN` หรือ `NA` |
| `position` | string | ตำแหน่ง เช่น `พยาบาลวิชาชีพชำนาญการ` |
| `duty` | string | หน้าที่ เช่น `งาน IT & นวัตกรรม — แอป Stroke Code Blue & LINE OA` (ถ้ามีคำว่า "ผู้ประสานงาน"/"Coordinator" หรือ "IT" จะถูกจัดในผังองค์กรให้อัตโนมัติ) |
| `branch` | string | (ไม่บังคับ) `hn`, `coordinator`, `it`, `rn`, `pn`, `na` |
| `order` | number | ลำดับการแสดงผล |
| `active` | boolean | ใส่ `false` เพื่อซ่อนออกจากเว็บ |

### 4. `ward_news` (ข่าวสารและกิจกรรม — 1 เอกสารต่อ 1 ข่าว)
| ฟิลด์ | ชนิด | ความหมาย |
| --- | --- | --- |
| `title` | string | หัวข้อข่าว |
| `summary` | string | เนื้อหาย่อ |
| `category` | string | หมวด เช่น `นวัตกรรม`, `สุขศึกษา` |
| `date` | timestamp หรือ string | วันที่ เช่น `2026-12-15` |
| `imageUrl` | string | ลิงก์รูปภาพ (ถ้าไม่ใส่ เว็บจะใช้ภาพประกอบเริ่มต้น) |
| `linkUrl` | string | ลิงก์อ่านรายละเอียด (ไม่บังคับ) |
| `published` | boolean | ใส่ `false` เพื่อซ่อนข่าว |

## วิธีแก้ไขเนื้อหา
1. เปิด [Firebase Console](https://console.firebase.google.com/project/cpr-46b94/firestore) → **Firestore Database** → แท็บ **Data**
2. เลือกกล่องข้อมูลที่ต้องการ → กดเอกสาร → แก้ไขค่า หรือกด **Add document** เพื่อเพิ่มบุคลากร/ข่าว
3. หน้าเว็บจะอัปเดตเองทันทีโดยไม่ต้องอัปโหลดใหม่

หากต้องการแก้หน้าตาหรือข้อความคงที่ของเว็บ ให้แก้ไฟล์ในโฟลเดอร์ `public/` บน GitHub แล้ว Commit ขึ้น `main`
ไปที่แท็บ **Actions** ของ repository เพื่อดูผลการอัปโหลด

## ข้อควรระวัง
- กฎความปลอดภัย Firestore ปัจจุบันยังเปิดให้เขียนข้อมูลได้ ก่อนเปิดใช้จริงควรปรับให้แก้ไขได้เฉพาะผู้ดูแลที่ล็อกอิน
- ห้ามบันทึกข้อมูลผู้ป่วยที่ระบุตัวตนได้ลงในกล่อง `ward_*` เพราะหน้าเว็บเปิดให้บุคคลทั่วไปเข้าชมได้
