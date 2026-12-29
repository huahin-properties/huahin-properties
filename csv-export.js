// ดาวน์โหลดตารางเป็นไฟล์ CSV (เปิดใน Excel / Google Sheets ได้ ภาษาไทยไม่เพี้ยน เพราะใส่ BOM แบบ UTF-8)
(function (root) {
  // กัน "สูตรแฝง" ใน Excel: ค่าที่ขึ้นต้นด้วย = + - @ จะถูกใส่ ' นำหน้า (เบอร์โทรขึ้นต้น + ก็ปลอดภัย)
  function cell(v) {
    if (v === undefined || v === null) return "";
    var t = String(v);
    if (/^[=+\-@\t\r]/.test(t) && !/^[+-]?[\d\s().-]+$/.test(t)) t = "'" + t; // เบอร์โทร/ตัวเลขติดลบ (เช่น +66 81 234 5678) ปล่อยผ่าน
    return /[",\n\r]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
  }
  function build(columns, rows) {
    var lines = [columns.map(function (c) { return cell(c.label); }).join(",")];
    rows.forEach(function (r) { lines.push(columns.map(function (c) { return cell(c.get(r)); }).join(",")); });
    return "\ufeff" + lines.join("\r\n");
  }
  function download(filename, text) {
    var blob = new Blob([text], { type: "text/csv;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = filename; a.style.display = "none";
    document.body.appendChild(a); a.click();
    setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 1500);
  }
  var api = { cell: cell, build: build, download: download };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.HH_CSV = api;
})(typeof window !== "undefined" ? window : this);
