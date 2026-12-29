// CRM pipelines — ประเภทผู้ติดต่อ + ขั้นตอนงานของแต่ละประเภท (ใช้กับหน้า Leads)
// แก้รายการขั้นตอนได้ที่ไฟล์นี้ที่เดียว (ภายหลังจะย้ายไปแก้ใน Site Content)
// field ที่เก็บในเอกสาร lead: crmType, crmStage, crmNextDate, crmAssignee, crmReason,
//   commissionAmt, commissionPct, depositAmt, depositDate, crmHistory[]
(function (root) {
  var TYPES = [
    { k: "buy", label: "หาซื้อ", icon: "🔎" },
    { k: "rent", label: "หาเช่า", icon: "🔑" },
    { k: "ownerSell", label: "เจ้าของ-ขาย", icon: "🏠" },
    { k: "ownerRent", label: "เจ้าของ-เช่า", icon: "🏡" },
    { k: "tenant", label: "ผู้เช่าปัจจุบัน", icon: "👤" },
    { k: "agent", label: "เอเจนต์", icon: "🤝" },
    { k: "other", label: "อื่น ๆ (ช่าง/ผู้รับเหมา)", icon: "🛠" },
  ];
  // c:true = ขั้นที่ต้องกรอกค่านายหน้า (จำนวนเงิน หรือ %) ก่อนย้ายเข้าขั้นนี้
  var STAGES = {
    buy: [
      { k: "new", label: "ใหม่" }, { k: "first", label: "ติดต่อครั้งแรก" }, { k: "needs", label: "รับความต้องการ" },
      { k: "sent", label: "ส่งบ้านให้ดู" }, { k: "appt", label: "นัดชมบ้าน" }, { k: "viewed", label: "ชมบ้านแล้ว" },
      { k: "nego", label: "ต่อรอง/เสนอราคา" }, { k: "deposit", label: "วางมัดจำ/จอง" }, { k: "docs", label: "ตรวจเอกสารและสินเชื่อ" },
      { k: "transfer", label: "โอนกรรมสิทธิ์" }, { k: "closed", label: "ปิดการขาย", c: true },
    ],
    rent: [
      { k: "new", label: "ใหม่" }, { k: "first", label: "ติดต่อ" }, { k: "needs", label: "รับความต้องการ" },
      { k: "sent", label: "ส่งบ้าน" }, { k: "appt", label: "นัดชม" }, { k: "nego", label: "ชมแล้ว/ต่อรอง" },
      { k: "deposit", label: "จอง" }, { k: "contract", label: "ทำสัญญาเช่า" }, { k: "handover", label: "ส่งมอบบ้าน" },
      { k: "closed", label: "ปิดงาน", c: true },
    ],
    ownerSell: [
      { k: "new", label: "ใหม่" }, { k: "first", label: "ติดต่อ" }, { k: "valuation", label: "ประเมินราคา" },
      { k: "contract", label: "สัญญาฝากขาย" }, { k: "docs", label: "รับเอกสาร" }, { k: "photo", label: "ถ่ายรูป/ลงข้อมูล" },
      { k: "approval", label: "รออนุมัติประกาศ" }, { k: "live", label: "ขึ้นเว็บ" }, { k: "interest", label: "มีผู้สนใจ/ต่อรอง" },
      { k: "sold", label: "ขายแล้ว/โอน", c: true }, { k: "closed", label: "ปิดงาน" },
    ],
    ownerRent: [
      { k: "new", label: "ใหม่" }, { k: "first", label: "ติดต่อ" }, { k: "terms", label: "ตกลงเงื่อนไข" },
      { k: "contract", label: "สัญญาฝากให้เช่า" }, { k: "docs", label: "รับเอกสาร" }, { k: "photo", label: "ถ่ายรูป" },
      { k: "approval", label: "รออนุมัติ" }, { k: "live", label: "ขึ้นเว็บ" }, { k: "finding", label: "หาผู้เช่า/นัดชม" },
      { k: "leased", label: "ทำสัญญาเช่า", c: true }, { k: "occupied", label: "มีผู้เช่าอยู่" },
    ],
    tenant: [
      { k: "contract", label: "ทำสัญญา" }, { k: "paid", label: "รับเงินประกัน/ค่าเช่าล่วงหน้า" }, { k: "handover", label: "ส่งมอบ" },
      { k: "living", label: "อยู่ระหว่างเช่า" }, { k: "expiring", label: "ใกล้หมดสัญญา" }, { k: "renewOrLeave", label: "ต่อสัญญา/ย้ายออก" },
      { k: "inspect", label: "ตรวจบ้านคืนและคืนเงินประกัน" }, { k: "closed", label: "ปิด" },
    ],
    agent: [
      { k: "signup", label: "ลงทะเบียน" }, { k: "verify", label: "ตรวจสอบตัวตน" }, { k: "terms", label: "ตกลงเงื่อนไขนายหน้า" },
      { k: "approved", label: "อนุมัติใช้งาน" }, { k: "clients", label: "มีลูกค้าลงทะเบียน" },
      { k: "paid", label: "ปิดการขายร่วม/จ่ายค่านายหน้า", c: true },
    ],
    other: [
      { k: "new", label: "ใหม่" }, { k: "first", label: "ติดต่อ" }, { k: "active", label: "ใช้งาน" }, { k: "closed", label: "ปิดงาน" },
    ],
  };
  // ทางออกที่เลือกได้ทุกประเภท ทุกขั้น (ต้องใส่เหตุผล)
  var EXITS = [{ k: "paused", label: "⏸ พักไว้" }, { k: "cancelled", label: "✖ ยกเลิก" }];

  function typeInfo(k) { for (var i = 0; i < TYPES.length; i++) if (TYPES[i].k === k) return TYPES[i]; return null; }
  function stagesFor(type) { return STAGES[type] || STAGES.other; }
  // ลีดเดิมที่ยังไม่มี crmType: เอเจนต์ลงทะเบียน = เอเจนต์, ที่เหลือ = หาซื้อ (ลีดเดิมทั้งหมดมาจากลูกค้าที่หาบ้าน)
  function typeOf(lead) {
    if (lead && typeInfo(lead.crmType)) return lead.crmType;
    if (lead && lead.source === "agent") return "agent";
    return "buy";
  }
  function stageOf(lead) {
    var st = lead && lead.crmStage;
    if (st === "paused" || st === "cancelled") return st;
    var list = stagesFor(typeOf(lead));
    for (var i = 0; i < list.length; i++) if (list[i].k === st) return st;
    return list[0].k;
  }
  function stageLabel(type, stage) {
    if (stage === "paused") return "⏸ พักไว้";
    if (stage === "cancelled") return "✖ ยกเลิก";
    var list = stagesFor(type);
    for (var i = 0; i < list.length; i++) if (list[i].k === stage) return list[i].label;
    return list[0].label;
  }
  function needsCommission(type, stage) {
    var list = stagesFor(type);
    for (var i = 0; i < list.length; i++) if (list[i].k === stage) return !!list[i].c;
    return false;
  }
  // ช่วงคุ้มครองลูกค้าที่เอเจนต์ลงทะเบียน (ลีด source = "agent"): ค่าเริ่มต้น 60 วันนับจากวันลงทะเบียน (ตรงกับ BUYER_PROTECTION_DAYS ใน firebase-client.js)
  // แก้รายราย ได้ที่ช่อง "คุ้มครองจนถึง" (field protectUntil เก็บเป็น YYYY-MM-DD)
  var AGENT_PROTECT_DAYS = 60;
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function ymd(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  // คืน null ถ้าไม่ใช่ลีดของเอเจนต์, ไม่งั้นคืน { until: "YYYY-MM-DD", days: จำนวนวันที่เหลือ (ติดลบ = หมดแล้ว) }
  function protectionOf(lead) {
    if (!lead || lead.source !== "agent") return null;
    var until = lead.protectUntil;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(until || "")) {
      var d = new Date((lead.createdAt || Date.now()) + AGENT_PROTECT_DAYS * 86400000);
      until = ymd(d);
    }
    var t0 = new Date(); t0.setHours(0, 0, 0, 0);
    return { until: until, days: Math.round((new Date(until + "T00:00:00") - t0) / 86400000) };
  }
  var api = { AGENT_PROTECT_DAYS: AGENT_PROTECT_DAYS, protectionOf: protectionOf, TYPES: TYPES, STAGES: STAGES, EXITS: EXITS, typeInfo: typeInfo, stagesFor: stagesFor, typeOf: typeOf, stageOf: stageOf, stageLabel: stageLabel, needsCommission: needsCommission };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.HH_CRM = api;
})(typeof window !== "undefined" ? window : this);
