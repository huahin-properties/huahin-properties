/* team-roles.js — หน้าที่ทีมงาน (สร้างเพิ่ม/แก้ได้) + ทะเบียนทีมงาน
 *
 * เก็บใน Firestore (ไม่ต้องแก้กฎความปลอดภัย — ใช้เอกสาร siteContent ที่เจ้าของระบบเขียนได้อยู่แล้ว):
 *   siteContent/teamRoles   → { roles: [ { id, label, short, icon, canSubmit, inSplit } ] }
 *   siteContent/teamRoster  → { members: [ { uid, code, name, roles: [roleId], at } ] }
 *
 * หลักการ: 1 คน = 1 รหัส (HP-001) · หน้าที่เป็นรายการที่เจ้าของระบบอนุมัติให้ทีละคน (หลายหน้าที่ได้)
 *   canSubmit = หน้าที่นี้ลงบ้านเข้าระบบได้   inSplit = หน้าที่นี้รับส่วนแบ่ง (ใช้ในตารางแบ่งสัดส่วนรอบถัดไป)
 *   work = นับเป็น "เพื่อนร่วมงาน" (ได้สิทธิ์ไม่จำกัดโควตา) — หน้าที่ที่ work=false (เช่น เจ้าของทรัพย์) มีรหัสและถูกเก็บในทะเบียน
 *   แต่ไม่ได้เป็นทีมงานโดยอัตโนมัติ · เจ้าของทรัพย์ไม่มีส่วนได้เสีย แต่ต้องมีอยู่ในระบบ เผื่อเอเจนต์ออกจากทีมแล้วยังติดต่อเจ้าของได้โดยตรง
 */
(function (root) {
  var DEFAULT_ROLES = [
    { id: "source", label: "ผู้นำทรัพย์เข้าระบบ", short: "ผู้นำทรัพย์", icon: "🏠", canSubmit: true, inSplit: true },
    { id: "client", label: "ผู้นำลูกค้า", short: "ผู้นำลูกค้า", icon: "🧑‍💼", canSubmit: false, inSplit: true },
    { id: "viewing", label: "ผู้พาชม", short: "ผู้พาชม", icon: "🚗", canSubmit: false, inSplit: true },
    { id: "closer", label: "ผู้ปิดการขาย", short: "ผู้ปิดการขาย", icon: "🤝", canSubmit: false, inSplit: true },
    { id: "owner", label: "เจ้าของทรัพย์", short: "เจ้าของทรัพย์", icon: "🔑", canSubmit: false, inSplit: false, work: false },
  ];

  function normRoles(list) {
    if (!Array.isArray(list) || !list.length) return DEFAULT_ROLES.map(function (r) { return Object.assign({}, r); });
    return list.filter(function (r) { return r && r.id && r.label; }).map(function (r) {
      return { id: String(r.id), label: String(r.label), short: String(r.short || r.label), icon: String(r.icon || "🏷"), canSubmit: !!r.canSubmit, inSplit: r.inSplit !== false, work: r.work !== false };
    });
  }
  function normMembers(list) {
    if (!Array.isArray(list)) return [];
    return list.filter(function (m) { return m && m.uid && m.code; }).map(function (m) {
      return { uid: String(m.uid), code: String(m.code), name: String(m.name || ""), roles: Array.isArray(m.roles) ? m.roles.map(String) : [], at: m.at || 0 };
    });
  }
  function memberOf(members, uid) {
    for (var i = 0; i < members.length; i++) if (members[i].uid === uid) return members[i];
    return null;
  }
  // เป็นทีมงานเมื่อมีหน้าที่ที่ยังมีอยู่ในรายการหน้าที่อย่างน้อย 1 อย่าง
  function activeRoles(member, roles) {
    if (!member) return [];
    var ids = {}; roles.forEach(function (r) { ids[r.id] = r; });
    return member.roles.filter(function (id) { return ids[id]; }).map(function (id) { return ids[id]; });
  }
  function isTeam(member, roles) { return activeRoles(member, roles).some(function (r) { return r.work !== false; }); }
  function canSubmit(member, roles) { return activeRoles(member, roles).some(function (r) { return r.canSubmit; }); }
  // รหัสถัดไป AG-001… ไม่ใช้รหัสซ้ำ แม้คนเดิมถูกถอดหน้าที่ (คนยังอยู่ในทะเบียน)
  var CODE_PREFIX = "HP-";
  function nextCode(members) {
    var max = 0;
    members.forEach(function (m) { var x = /^(?:HP|AG)-(\d+)$/.exec(m.code); if (x) max = Math.max(max, parseInt(x[1], 10)); });
    var n = String(max + 1);
    while (n.length < 3) n = "0" + n;
    return CODE_PREFIX + n;
  }
  // เพื่อนร่วมงานที่ไม่ได้สมัครเอง (เช่น ตัวเจ้าของระบบ หรือคนที่ไม่ใช้ระบบ) — uid ขึ้นต้น m-
  function addManual(members, name) {
    var list = members.map(function (m) { return Object.assign({}, m, { roles: m.roles.slice() }); });
    var uid; do { uid = "m-" + Math.random().toString(36).slice(2, 8); } while (memberOf(list, uid));
    list.push({ uid: uid, code: nextCode(list), name: String(name || "").trim(), roles: [], at: Date.now() });
    return list;
  }
  // ตัวเลือกในช่อง "ผู้นำทรัพย์/ผู้พาชม/…": เพื่อนร่วมงานทุกคนที่นับเป็นทีม เรียงตามรหัส → { code, name, label }
  function colleagues(members, roles) {
    return members.filter(function (m) { return isTeam(m, roles); }).sort(function (a, b) { return a.code < b.code ? -1 : a.code > b.code ? 1 : 0; })
      .map(function (m) { return { uid: m.uid, code: m.code, name: m.name, label: m.code + " · " + (m.name || "(ไม่มีชื่อ)") }; });
  }
  function newRoleId(roles) {
    var id; do { id = "r" + Math.random().toString(36).slice(2, 7); } while (roles.some(function (r) { return r.id === id; }));
    return id;
  }
  // เพิ่ม/ถอดหน้าที่ให้คน — คืนทะเบียนใหม่ (ไม่แก้ของเดิม)
  function setRole(members, uid, name, roleId, on) {
    var list = members.map(function (m) { return Object.assign({}, m, { roles: m.roles.slice() }); });
    var m = memberOf(list, uid);
    if (!m) {
      if (!on) return list;
      m = { uid: uid, code: nextCode(list), name: name || "", roles: [], at: Date.now() };
      list.push(m);
    }
    if (name && !m.name) m.name = name;
    var has = m.roles.indexOf(roleId) >= 0;
    if (on && !has) m.roles.push(roleId);
    if (!on && has) m.roles = m.roles.filter(function (x) { return x !== roleId; });
    return list;
  }

  async function load(fb) {
    var roles = DEFAULT_ROLES, members = [], ok = true;
    try { var a = await fb.fetchDocById("siteContent", "teamRoles"); if (a) roles = normRoles(a.roles); else roles = normRoles(null); } catch (e) { ok = false; roles = normRoles(null); }
    try { var b = await fb.fetchDocById("siteContent", "teamRoster"); if (b) members = normMembers(b.members); } catch (e) { ok = false; }
    return { roles: roles, members: members, ok: ok };
  }
  // ต้องใช้ setDoc ที่เป็น merge — array ถูกแทนที่ทั้งก้อน (ตั้งใจ: เจ้าของระบบแก้ทีละคน)
  async function saveRoles(fb, roles) { await fb.setDoc("siteContent", "teamRoles", { roles: roles, updatedAt: Date.now() }); }
  async function saveRoster(fb, members) { await fb.setDoc("siteContent", "teamRoster", { members: members, updatedAt: Date.now() }); }

  var api = { DEFAULT_ROLES: DEFAULT_ROLES, normRoles: normRoles, normMembers: normMembers, memberOf: memberOf, activeRoles: activeRoles, isTeam: isTeam, canSubmit: canSubmit, nextCode: nextCode, addManual: addManual, colleagues: colleagues, newRoleId: newRoleId, setRole: setRole, load: load, saveRoles: saveRoles, saveRoster: saveRoster };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.HH_TEAM = api;
})(typeof window !== "undefined" ? window : this);
