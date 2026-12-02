# ที่เก็บข้อมูลผู้ติดต่อกลาง (Unified Contact Store) — ร่างออกแบบ ขั้นที่ 1

สถานะ: **ร่างเพื่ออนุมัติ — ยังไม่มีการแก้โค้ดเว็บจริง** · วันที่ร่าง 2 ธ.ค. 2569
หลักของเจ้าของ: ทุกข้อความ ผู้ติดต่อ ความต้องการ ข้อมูลติดต่อ ต้องอยู่ฐานข้อมูลเดียวกันก่อน แล้วค่อยแยกมุมมองดึงออกมาดู

## 1. สถานะปัจจุบัน (ตรวจจากโค้ด)

| ที่เก็บ | เก็บอะไร | ใครเขียน | ปัญหา |
|---|---|---|---|
| `conversations` + `messages` | บทสนทนา AI/เจ้าของ ผูกกับ `visitorId` (anonymous uid) และ `ownerId` | Cloud Function เท่านั้น (`create: false` ในกฎ) | ไม่มีชื่อ/เบอร์/LINE |
| `leads` | ชื่อ เบอร์ ข้อความ propertyId | ฟอร์มติดต่อ (`Contact.dc.html`), ฟอร์มในแชท (`ContactRail.dc.html` ~บ.2154) ใครก็ `create` ได้ | ไม่เชื่อมกับบทสนทนา; มี trigger ส่งอีเมล |
| `appointments` | นัดดูทรัพย์ | แอดมิน/ระบบนัด | แยกจากลีด |
| `buyerRegistrations` | ทะเบียนผู้ซื้อของนายหน้า + ช่วงคุ้มครอง 60 วัน (กฎธุรกิจ "ใครลงก่อนชนะ") | ฟังก์ชัน `registerBuyer` | **เป็นคนละเรื่องกับลีดทั่วไป — ไม่ควรรวมตรงๆ** |
| `properties` (source=owner_submission) | ทรัพย์ที่เจ้าของฝาก | ฟอร์มฝากทรัพย์ | คือ "ทรัพย์" ไม่ใช่ "ผู้ติดต่อ" |
| `aiSearchQueries` | คำค้น ไม่มีตัวตน | หน้าแรก | ไม่เกี่ยว (ไม่ใช่ข้อมูลผู้ติดต่อ) |

ข้อกำหนดเดิมใน BLUEPRINT §26.14.4–26.14.5 ที่ต้องเคารพ: ห้ามสร้าง `leads` ให้ทุกบทสนทนา AI · เบอร์/อีเมล/uid ไม่ใช่กุญแจของเคส · ลูกค้ากับเคสแยก identity กัน

## 2. ข้อเสนอ: "Contact Thread" หนึ่งเรื่องต่อหนึ่งความต้องการของหนึ่งลูกค้า

ใช้ `conversations` เป็นฐาน (มี messages, สถานะ, ownerId อยู่แล้ว) เพิ่มฟิลด์แบบ additive (ไม่ลบของเดิม):

```
conversations/{id}
  ... (ฟิลด์เดิมคงไว้)
  contact: { name, phone, email, lineId, preferredChannel }   // เพิ่มใหม่ ว่างได้
  intent:  "BUY" | "RENT" | "SELL" | "RENT_OUT" | "SPECIFIC_PROPERTY" | "GENERAL"
  channel: "welcome_chat" | "chat_panel" | "contact_form" | "property_form" | "owner_submission" | "appointment" | "line" | "phone"
  followUp: { status: "new"|"contacted"|"qualified"|"won"|"lost", nextAction, nextActionAt, assignedTo }
  links:  { propertyIds: [], leadIds: [], appointmentIds: [], submissionPropertyId }
```

กฎสำคัญ:
- ทุกช่องทาง **เขียนเข้า thread** (ผ่าน Cloud Function เพราะกฎห้าม client สร้าง) แล้วค่อยมีมุมมองต่างๆ
- ตัวตนลูกค้า (`contact`) แยกจากเคส ตาม §26.14.5 — เบอร์เดียวกันได้หลาย thread; การรวมคนซ้ำทำภายหลังด้วยการจับคู่ ไม่บังคับตอนเขียน
- ทรัพย์ที่เจ้าของฝาก (`properties`) ยังอยู่ที่เดิม; thread เก็บแค่ลิงก์ไป (ทรัพย์คือ property truth ไม่ใช่ข้อมูลผู้ติดต่อ)
- `buyerRegistrations` **คงไว้เป็นทะเบียนธุรกิจแยก** (กฎคุ้มครอง 60 วัน) แต่ให้ผู้ซื้อที่ลงทะเบียนมี thread ลิงก์ไปด้วย

### 2.1 ผลตรวจเพิ่มเติม (ขั้น 2) — ฟิลด์ที่มีอยู่แล้ว ไม่ต้องสร้างซ้ำ
`receptionTurn` เขียนลง `conversations/reception__{uid}` อยู่แล้ว มี `customerName`, `contact` (ข้อความ), `primaryIntent`, `conversationStage` (general/advisory/qualified), `status`, `requirementsSummary`, `propertyBasics`, `linkedCaseIds` ดังนั้นสิ่งที่ **เพิ่มจริง** มีแค่: `contactInfo {name, phone, email, lineId}` (โครงสร้าง), `channel`, `followUp {status, nextAction, nextActionAt, assignedTo}`, `contactNote` — และ `intent` ใช้ `primaryIntent` เดิม
ฟังก์ชันใหม่ `captureContact` (functions/contact-capture.js + index.js) เป็นทางเขียนเดียวของข้อมูลติดต่อ: ต้องล็อกอิน (anonymous ได้) ต้องมี consent ชัดเจน ต้องมีอย่างน้อยหนึ่งช่องทางติดต่อ ตรวจรูปแบบเบอร์/อีเมล/LINE จำกัดความยาว ไม่สร้างเอกสารใน `leads` และกันยิงถี่ (1 ครั้ง/5 วินาที) · **ยังไม่ได้ deploy**

## 3. มุมมอง (ดึงจากที่เก็บเดียว)
- หน้า Leads = กรอง thread ที่ `contact.phone/lineId/email` มีค่า หรือ intent ≠ GENERAL
- ผู้ซื้อ / ผู้ขาย / ให้เช่า / เช่า = กรองตาม `intent`
- งานติดตามผล = กรองตาม `followUp.status` และ `nextActionAt`
- กล่องข้อความแชท = thread เดียวกัน

## 4. ลำดับงาน (แต่ละขั้นต้องได้รับอนุมัติแยก)
| ขั้น | งาน | แตะหลังบ้าน? | อุปกรณ์ |
|---|---|---|---|
| 1 | อนุมัติเอกสารนี้ | ไม่ | มือถือ |
| 2 | Cloud Function ใหม่ `captureContact` เขียน `contact/intent/channel` ลง thread + กฎความปลอดภัยที่จำเป็น (ผ่านการทดสอบ emulator) | ใช่ | ทดสอบ: Claude · deploy TEST: Codespace |
| 3 | การ์ดเก็บชื่อ/เบอร์/LINE ในแชทหน้าแรกและแชทมุมล่าง → เรียก `captureContact` | ไม่ (หน้าเว็บ) | มือถือ |
| 4 | ฟอร์มติดต่อและฟอร์มในหน้าทรัพย์ เขียนเข้า thread แทน `leads` | บางส่วน | มือถือ + Codespace |
| 5 | หน้า Leads อ่านจาก thread (มุมมอง) | ไม่ | มือถือ |
| 6 | ย้ายข้อมูลเก่า `leads` → thread (สำรองก่อนเสมอ ทำใน TEST ก่อน) | ใช่ | Codespace |
| 7 | ปิดทางเขียน `leads` เก่า | ใช่ | Codespace |

## 5. จุดที่ต้องให้เจ้าของตัดสินใจ
1. ใช้ `conversations` เป็นที่เก็บกลาง (ข้อเสนอ) หรือสร้างคอลเลกชันใหม่ชื่อ `contacts` / `threads`
2. อีเมลแจ้งเตือนลีดใหม่เดิม (trigger จาก `leads`) ให้ย้ายมาเกิดจาก thread ที่มีเบอร์/LINE ครบ
3. `buyerRegistrations` คงเป็นทะเบียนแยก + ลิงก์ (ข้อเสนอ) หรือรวมเข้า thread

## 6. ความเสี่ยง / ข้อจำกัด
- ยังไม่ได้พิสูจน์กับฐานข้อมูลจริงว่า receptionTurn บันทึกบทสนทนาจากแชทหน้าแรกจริง (เวอร์ชัน -15) — ควรตรวจก่อนขั้น 2
- ขั้น 2, 4, 6, 7 แตะ Cloud Function / กฎ / ข้อมูลจริง: ห้ามรวมเข้า main หรือ deploy production โดยไม่มีมติเจ้าของ ตาม CLAUDE.md
