// ui-translate.js — loaded on every page by version-badge.js.
// Safety net for the few fixed Thai texts that some pages still hard-code (maintenance gate, dialogs, empty/error
// messages). When the visitor's language (localStorage "hh_lang", the same value the flag switcher sets on every
// page) is not Thai, these exact texts are swapped for the translation. It reacts to language changes and
// re-renders. It never touches anything that is not in the table below.
(function () {
  var L = ["en", "ru", "zh", "de", "no", "fr", "it"];
  var T = {
    "กำลังปรับปรุงเว็บไซต์": ["Website under maintenance", "Сайт на обслуживании", "网站维护中", "Website wird gewartet", "Nettstedet er under vedlikehold", "Site en maintenance", "Sito in manutenzione"],
    "เรากำลังปรับปรุงเว็บไซต์อยู่ ขออภัยในความไม่สะดวก จะกลับมาเปิดให้บริการเร็วๆ นี้": ["We are updating our website. Sorry for the inconvenience — we will be back soon.", "Мы обновляем сайт. Приносим извинения за неудобства — скоро вернёмся.", "我们正在更新网站，给您带来不便敬请谅解，很快恢复服务。", "Wir aktualisieren unsere Website. Wir bitten um Entschuldigung — wir sind bald zurück.", "Vi oppdaterer nettstedet. Beklager ulempen — vi er snart tilbake.", "Nous mettons à jour notre site. Désolé pour la gêne — nous revenons bientôt.", "Stiamo aggiornando il sito. Ci scusiamo per il disagio — torneremo presto."],
    "รหัสผ่านแอดมิน": ["Admin password", "Пароль администратора", "管理员密码", "Admin-Passwort", "Admin-passord", "Mot de passe admin", "Password amministratore"],
    "เข้าดูตัวอย่าง": ["Preview the site", "Посмотреть сайт", "预览网站", "Vorschau ansehen", "Se forhåndsvisning", "Voir l'aperçu", "Vedi l'anteprima"],
    "รหัสผ่านไม่ถูกต้อง": ["Incorrect password", "Неверный пароль", "密码不正确", "Falsches Passwort", "Feil passord", "Mot de passe incorrect", "Password errata"],
    "กำลังโหลดรีวิว…": ["Loading reviews…", "Загрузка отзывов…", "正在加载评价…", "Bewertungen werden geladen…", "Laster anmeldelser…", "Chargement des avis…", "Caricamento recensioni…"],
    "ไม่สามารถโหลดรีวิวได้ในขณะนี้": ["Reviews cannot be loaded right now", "Сейчас не удаётся загрузить отзывы", "暂时无法加载评价", "Bewertungen können derzeit nicht geladen werden", "Kan ikke laste anmeldelser akkurat nå", "Impossible de charger les avis pour le moment", "Impossibile caricare le recensioni al momento"],
    "ยืนยันนัดหมาย": ["Confirm appointment", "Подтвердить встречу", "确认预约", "Termin bestätigen", "Bekreft avtale", "Confirmer le rendez-vous", "Conferma appuntamento"],
    "ขอบคุณ! ทีมงานจะติดต่อกลับเพื่อยืนยันนัดหมาย": ["Thank you! Our team will contact you to confirm the appointment.", "Спасибо! Наша команда свяжется с вами для подтверждения встречи.", "谢谢！我们的团队将联系您确认预约。", "Danke! Unser Team meldet sich, um den Termin zu bestätigen.", "Takk! Teamet vårt tar kontakt for å bekrefte avtalen.", "Merci ! Notre équipe vous contactera pour confirmer le rendez-vous.", "Grazie! Il nostro team ti contatterà per confermare l'appuntamento."],
    "ชื่อของคุณ": ["Your name", "Ваше имя", "您的姓名", "Ihr Name", "Ditt navn", "Votre nom", "Il tuo nome"],
    "เบอร์โทร / WhatsApp": ["Phone / WhatsApp", "Телефон / WhatsApp", "电话 / WhatsApp", "Telefon / WhatsApp", "Telefon / WhatsApp", "Téléphone / WhatsApp", "Telefono / WhatsApp"],
    "ปิด": ["Close", "Закрыть", "关闭", "Schließen", "Lukk", "Fermer", "Chiudi"],
    "แชร์ไป Facebook": ["Share on Facebook", "Поделиться в Facebook", "分享到 Facebook", "Auf Facebook teilen", "Del på Facebook", "Partager sur Facebook", "Condividi su Facebook"],
    "แชร์ไป LINE": ["Share on LINE", "Поделиться в LINE", "分享到 LINE", "Auf LINE teilen", "Del på LINE", "Partager sur LINE", "Condividi su LINE"],
    "ส่ง": ["Send", "Отправить", "发送", "Senden", "Send", "Envoyer", "Invia"],
    "กำลังพิมพ์…": ["typing…", "Печатает…", "正在输入…", "schreibt …", "skriver …", "écrit…", "sta scrivendo…"],
    "พิมพ์ข้อความ…": ["Type a message…", "Введите сообщение…", "输入消息…", "Nachricht eingeben…", "Skriv en melding…", "Écrivez un message…", "Scrivi un messaggio…"],
    "เกี่ยวกับฉัน": ["About me", "Обо мне", "关于我", "Über mich", "Om meg", "À propos de moi", "Chi sono"],
    "ไม่พบเว็บไซต์นี้": ["This page was not found", "Страница не найдена", "未找到该页面", "Diese Seite wurde nicht gefunden", "Siden ble ikke funnet", "Cette page est introuvable", "Pagina non trovata"],
    "ไม่พบคอลเลคชั่นนี้ — ลิงก์อาจถูกลบไปแล้ว": ["Collection not found — the link may have been removed.", "Подборка не найдена — возможно, ссылка удалена.", "未找到该合集 — 链接可能已被删除。", "Sammlung nicht gefunden — der Link wurde möglicherweise entfernt.", "Samlingen ble ikke funnet — lenken kan være fjernet.", "Collection introuvable — le lien a peut-être été supprimé.", "Raccolta non trovata — il link potrebbe essere stato rimosso."],
    "คอลเลคชั่นที่คัดสรรมาให้คุณ": ["A collection curated for you", "Подборка специально для вас", "为您精选的合集", "Eine für Sie zusammengestellte Auswahl", "En samling utvalgt for deg", "Une sélection pour vous", "Una selezione per te"],
    "ยังไม่มีทรัพย์ในคอลเลคชั่นนี้": ["There are no properties in this collection yet.", "В этой подборке пока нет объектов.", "该合集暂无房产。", "In dieser Sammlung sind noch keine Immobilien.", "Det er ingen eiendommer i denne samlingen ennå.", "Aucun bien dans cette collection pour l'instant.", "Non ci sono ancora immobili in questa raccolta."],
    "ต้องการสอบถามเพิ่มเติม?": ["Want to know more?", "Хотите узнать больше?", "想了解更多？", "Möchten Sie mehr wissen?", "Vil du vite mer?", "Envie d'en savoir plus ?", "Vuoi saperne di più?"],
    "ติดต่อเรา": ["Contact us", "Связаться с нами", "联系我们", "Kontaktieren Sie uns", "Kontakt oss", "Contactez-nous", "Contattaci"]
  };
  var BY_PREFIX = [];
  Object.keys(T).forEach(function (k) { BY_PREFIX.push(k); });
  BY_PREFIX.sort(function (a, b) { return b.length - a.length; });
  var THAI = /[฀-๿]/;
  function lang() { try { return localStorage.getItem("hh_lang") || "th"; } catch (e) { return "th"; } }
  function tr(orig, lg) {
    var s = orig.trim();
    var i = L.indexOf(lg);
    if (i < 0) return null;
    var row = T[s];
    if (!row) {                                   // text that starts with a known sentence (e.g. a trailing "(sample form…)" note)
      for (var j = 0; j < BY_PREFIX.length; j++) { if (BY_PREFIX[j].length > 12 && s.indexOf(BY_PREFIX[j]) === 0) { row = T[BY_PREFIX[j]]; break; } }
    }
    return row ? row[i] : null;
  }
  var busy = false;
  function apply(root) {
    if (busy) return;
    busy = true;
    try {
      var lg = lang();
      var w = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT, null);
      var n;
      while ((n = w.nextNode())) {
        var v = n.nodeValue;
        if (n.__hhOrig !== undefined && v === n.__hhShown) {   // we translated this node before: redo from the Thai original
          var again = lg === "th" ? n.__hhOrig : (tr(n.__hhOrig, lg) || n.__hhOrig);
          if (again !== v) { n.nodeValue = again; n.__hhShown = again; }
          continue;
        }
        if (lg === "th" || !THAI.test(v)) continue;
        var out = tr(v, lg);
        if (out) { n.__hhOrig = v; n.nodeValue = out; n.__hhShown = out; }
      }
      var els = (root && root.querySelectorAll ? root : document).querySelectorAll("[placeholder],[title]");
      for (var k = 0; k < els.length; k++) {
        ["placeholder", "title"].forEach(function (a) {
          var el = els[k], cur = el.getAttribute(a);
          if (cur == null) return;
          var key = "__hhOrig_" + a;
          if (el[key] !== undefined && cur === el["__hhShown_" + a]) {
            var re = lg === "th" ? el[key] : (tr(el[key], lg) || el[key]);
            if (re !== cur) { el.setAttribute(a, re); el["__hhShown_" + a] = re; }
            return;
          }
          if (lg === "th" || !THAI.test(cur)) return;
          var o = tr(cur, lg);
          if (o) { el[key] = cur; el.setAttribute(a, o); el["__hhShown_" + a] = o; }
        });
      }
    } catch (e) {}
    busy = false;
  }
  var timer = null;
  function schedule() { if (timer) return; timer = setTimeout(function () { timer = null; apply(); }, 120); }
  function start() {
    apply();
    try { new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, characterData: true }); } catch (e) {}
    window.addEventListener("langchange", schedule);
    window.addEventListener("storage", schedule);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
