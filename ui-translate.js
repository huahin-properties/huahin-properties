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
    "ติดต่อเรา": ["Contact us", "Связаться с нами", "联系我们", "Kontaktieren Sie uns", "Kontakt oss", "Contactez-nous", "Contattaci"],
    // Owner Submission page (customers who list a property) — all fixed texts of the form
    "← กลับหน้าแรก": ["← Back to home", "← На главную", "← 返回首页", "← Zur Startseite", "← Tilbake til forsiden", "← Retour à l'accueil", "← Torna alla home"],
    "กลับหน้าแรก": ["Back to home", "На главную", "返回首页", "Zur Startseite", "Tilbake til forsiden", "Retour à l'accueil", "Torna alla home"],
    "ฝากขาย / ฝากเช่าทรัพย์กับเรา": ["List your property with us — sale or rent", "Разместите объект у нас — продажа или аренда", "委托我们出售 / 出租您的房产", "Vertrauen Sie uns Ihre Immobilie an — Verkauf oder Vermietung", "La oss selge / leie ut eiendommen din", "Confiez-nous votre bien — vente ou location", "Affidaci il tuo immobile — vendita o affitto"],
    "ให้ทีม huahin.properties ช่วยจับคู่ทรัพย์ของคุณกับผู้ซื้อ/ผู้เช่าที่กำลังค้นหาอยู่จริง": ["Let the huahin.properties team match your property with buyers and renters who are actively searching.", "Команда huahin.properties подберёт покупателей и арендаторов, которые действительно ищут объект.", "让 huahin.properties 团队为您的房产匹配正在寻找的买家和租客。", "Das Team von huahin.properties bringt Ihre Immobilie mit Käufern und Mietern zusammen, die aktiv suchen.", "La huahin.properties-teamet matche eiendommen din med kjøpere og leietakere som faktisk leter.", "L'équipe huahin.properties met votre bien en relation avec des acheteurs et locataires qui cherchent activement.", "Il team di huahin.properties abbina il tuo immobile ad acquirenti e inquilini che cercano attivamente."],
    "ขั้นตอนการฝากทรัพย์ (ใช้เวลาประมาณ 5 นาที)": ["How it works (about 5 minutes)", "Как это работает (около 5 минут)", "流程说明（约需 5 分钟）", "So funktioniert es (ca. 5 Minuten)", "Slik fungerer det (ca. 5 minutter)", "Comment ça marche (environ 5 minutes)", "Come funziona (circa 5 minuti)"],
    "ข้อมูลติดต่อของคุณ": ["Your contact details", "Ваши контактные данные", "您的联系方式", "Ihre Kontaktdaten", "Kontaktinformasjonen din", "Vos coordonnées", "I tuoi dati di contatto"],
    "— ชื่อ เบอร์โทร (อีเมลไม่บังคับ)": ["— name and phone (email optional)", "— имя и телефон (эл. почта по желанию)", "— 姓名、电话（邮箱选填）", "— Name und Telefon (E-Mail optional)", "— navn og telefon (e-post valgfritt)", "— nom et téléphone (e-mail facultatif)", "— nome e telefono (email facoltativa)"],
    "เลือกฝากขายหรือฝากเช่า": ["Choose sale or rent", "Выберите продажу или аренду", "选择出售或出租", "Verkauf oder Vermietung wählen", "Velg salg eller utleie", "Choisissez vente ou location", "Scegli vendita o affitto"],
    "ข้อมูลทรัพย์": ["Property details", "Данные об объекте", "房产信息", "Immobiliendaten", "Eiendomsinformasjon", "Informations sur le bien", "Dati dell'immobile"],
    "ตรวจสอบและส่ง": ["Review and send", "Проверьте и отправьте", "核对并提交", "Prüfen und senden", "Kontroller og send", "Vérifier et envoyer", "Controlla e invia"],
    "หลังส่ง": ["After you send", "После отправки", "提交之后", "Nach dem Absenden", "Etter innsending", "Après l'envoi", "Dopo l'invio"],
    "คุณจะได้": ["you will get", "вы получите", "您将获得", "erhalten Sie", "får du", "vous recevez", "riceverai"],
    "ลิงก์ส่วนตัว": ["a private link", "личную ссылку", "专属私人链接", "einen privaten Link", "en privat lenke", "un lien privé", "un link privato"],
    "สำหรับติดตามสถานะทรัพย์ของคุณได้ทุกเมื่อ (เก็บลิงก์ไว้)": ["to follow the status of your property at any time (keep the link).", "чтобы в любой момент отслеживать статус вашего объекта (сохраните ссылку).", "可随时查看房产的处理状态（请保存此链接）。", "um den Status Ihrer Immobilie jederzeit zu verfolgen (Link aufbewahren).", "for å følge statusen til eiendommen når som helst (ta vare på lenken).", "pour suivre à tout moment l'état de votre bien (conservez le lien).", "per seguire in qualsiasi momento lo stato del tuo immobile (conserva il link)."],
    "👀 ทีมงาน huahin.properties จะเห็นทรัพย์ที่คุณส่งในระบบ เพื่อตรวจสอบและติดต่อคุณตามช่องทางที่ให้ไว้": ["👀 The huahin.properties team will see your submission in the system, to review it and contact you through the details you give.", "👀 Команда huahin.properties увидит ваш объект в системе, проверит его и свяжется с вами по указанным контактам.", "👀 huahin.properties 团队将在系统中看到您提交的房产，进行审核并通过您留下的方式联系您。", "👀 Das Team von huahin.properties sieht Ihre Einreichung im System, prüft sie und kontaktiert Sie über Ihre Angaben.", "👀 Teamet i huahin.properties ser innsendingen i systemet, vurderer den og kontakter deg via oppgitt kontaktinfo.", "👀 L'équipe huahin.properties verra votre dossier dans le système, l'examinera et vous contactera via les coordonnées indiquées.", "👀 Il team di huahin.properties vedrà la tua richiesta nel sistema, la verificherà e ti contatterà tramite i recapiti indicati."],
    "🔒 ทรัพย์": ["🔒 Your property is", "🔒 Ваш объект", "🔒 您的房产", "🔒 Ihre Immobilie", "🔒 Eiendommen din", "🔒 Votre bien", "🔒 Il tuo immobile"],
    "ยังไม่ขึ้นเว็บสาธารณะ": ["not public on the website", "пока не опубликован на сайте", "暂不公开显示在网站上", "noch nicht öffentlich auf der Website", "ikke offentlig på nettstedet", "pas encore public sur le site", "non ancora pubblico sul sito"],
    "จนกว่าทีมงานจะตรวจสอบและอนุมัติ และข้อมูลติดต่อของคุณเห็นได้เฉพาะทีมงาน": ["until the team has reviewed and approved it, and your contact details are visible to the team only.", "пока команда не проверит и не одобрит его; ваши контакты видны только команде.", "直到团队审核批准；您的联系方式仅团队可见。", "bis das Team es geprüft und freigegeben hat; Ihre Kontaktdaten sind nur für das Team sichtbar.", "før teamet har vurdert og godkjent den; kontaktinfoen din er kun synlig for teamet.", "tant que l'équipe ne l'a pas vérifié et approuvé ; vos coordonnées ne sont visibles que de l'équipe.", "finché il team non l'avrà verificato e approvato; i tuoi recapiti sono visibili solo al team."],
    "ขั้นตอนที่ 1 — ข้อมูลติดต่อของคุณ": ["Step 1 — Your contact details", "Шаг 1 — Ваши контактные данные", "第 1 步 — 您的联系方式", "Schritt 1 — Ihre Kontaktdaten", "Trinn 1 — Kontaktinformasjon", "Étape 1 — Vos coordonnées", "Passo 1 — I tuoi dati di contatto"],
    "ชื่อ-นามสกุล": ["Full name", "Имя и фамилия", "姓名", "Vor- und Nachname", "Fullt navn", "Nom et prénom", "Nome e cognome"],
    "เบอร์โทร": ["Phone number", "Номер телефона", "电话号码", "Telefonnummer", "Telefonnummer", "Numéro de téléphone", "Numero di telefono"],
    "อีเมล (ไม่บังคับ)": ["Email (optional)", "Эл. почта (необязательно)", "邮箱（选填）", "E-Mail (optional)", "E-post (valgfritt)", "E-mail (facultatif)", "Email (facoltativa)"],
    "พบข้อมูลติดต่อที่คุณเคยฝากทรัพย์ไว้ก่อนหน้า — ระบบดึงข้อมูลมาเติมให้แล้ว": ["We found contact details from your earlier submission — filled in for you.", "Найдены контакты из вашей прошлой заявки — мы заполнили их за вас.", "找到您之前提交时留下的联系方式 — 已自动填入。", "Wir haben Kontaktdaten aus Ihrer früheren Einreichung gefunden und eingetragen.", "Vi fant kontaktinfo fra din tidligere innsending — fylt ut for deg.", "Nous avons retrouvé vos coordonnées d'un précédent dépôt — elles ont été préremplies.", "Abbiamo trovato i tuoi recapiti da un invio precedente — compilati per te."],
    "ไม่ใช่ฉัน — ล้างข้อมูล": ["Not me — clear", "Это не я — очистить", "不是我 — 清除信息", "Das bin nicht ich — löschen", "Ikke meg — tøm", "Ce n'est pas moi — effacer", "Non sono io — cancella"],
    "ถัดไป →": ["Next →", "Далее →", "下一步 →", "Weiter →", "Neste →", "Suivant →", "Avanti →"],
    "ขั้นตอนที่ 2 — ต้องการฝากขายหรือฝากเช่า?": ["Step 2 — Do you want to sell or rent out?", "Шаг 2 — Продать или сдать в аренду?", "第 2 步 — 您想出售还是出租？", "Schritt 2 — Verkaufen oder vermieten?", "Trinn 2 — Vil du selge eller leie ut?", "Étape 2 — Vendre ou louer ?", "Passo 2 — Vuoi vendere o affittare?"],
    "ฝากขาย": ["For sale", "Продажа", "委托出售", "Zum Verkauf", "Til salgs", "À vendre", "In vendita"],
    "ฝากเช่า": ["For rent", "Аренда", "委托出租", "Zur Vermietung", "Til leie", "À louer", "In affitto"],
    "← ย้อนกลับ": ["← Back", "← Назад", "← 返回", "← Zurück", "← Tilbake", "← Retour", "← Indietro"],
    "ขั้นตอนที่ 3 — ข้อมูลทรัพย์": ["Step 3 — Property details", "Шаг 3 — Данные об объекте", "第 3 步 — 房产信息", "Schritt 3 — Immobiliendaten", "Trinn 3 — Eiendomsinformasjon", "Étape 3 — Informations sur le bien", "Passo 3 — Dati dell'immobile"],
    "ประเภททรัพย์": ["Property type", "Тип объекта", "房产类型", "Immobilienart", "Eiendomstype", "Type de bien", "Tipo di immobile"],
    "พูลวิลล่า": ["Pool villa", "Вилла с бассейном", "泳池别墅", "Pool-Villa", "Poolvilla", "Villa avec piscine", "Villa con piscina"],
    "บ้านเดี่ยว": ["Detached house", "Отдельный дом", "独栋住宅", "Einfamilienhaus", "Enebolig", "Maison individuelle", "Casa indipendente"],
    "คอนโด": ["Condo", "Кондо", "公寓", "Eigentumswohnung", "Leilighet", "Appartement", "Appartamento"],
    "ที่ดิน": ["Land", "Земельный участок", "土地", "Grundstück", "Tomt", "Terrain", "Terreno"],
    "อาคารพาณิชย์": ["Commercial building", "Коммерческая недвижимость", "商业楼宇", "Gewerbeimmobilie", "Næringsbygg", "Local commercial", "Immobile commerciale"],
    "สภาพทรัพย์": ["Condition", "Состояние", "房产状况", "Zustand", "Tilstand", "État", "Condizioni"],
    "ใหม่ (จากโครงการ/ยังไม่เคยอยู่)": ["New (from a project / never lived in)", "Новый (из проекта / не заселён)", "全新（来自项目 / 未入住）", "Neu (aus Projekt / nie bewohnt)", "Ny (fra prosjekt / aldri bodd i)", "Neuf (programme / jamais habité)", "Nuovo (da progetto / mai abitato)"],
    "ใหม่": ["New", "Новый", "全新", "Neu", "Ny", "Neuf", "Nuovo"],
    "มือสอง": ["Resale", "Вторичное жильё", "二手", "Wiederverkauf", "Bruktbolig", "Revente", "Usato"],
    "ราคา (บาท)": ["Price (THB)", "Цена (бат)", "价格（泰铢）", "Preis (THB)", "Pris (THB)", "Prix (THB)", "Prezzo (THB)"],
    "รายละเอียดทรัพย์ (ห้องนอน/ห้องน้ำ/พื้นที่/สิ่งอำนวยความสะดวก ฯลฯ)": ["Property description (bedrooms / bathrooms / area / amenities etc.)", "Описание объекта (спальни / ванные / площадь / удобства и т. д.)", "房产描述（卧室 / 浴室 / 面积 / 配套设施等）", "Beschreibung (Schlafzimmer / Bäder / Fläche / Ausstattung usw.)", "Beskrivelse (soverom / bad / areal / fasiliteter osv.)", "Description (chambres / salles de bain / surface / équipements, etc.)", "Descrizione (camere / bagni / superficie / servizi ecc.)"],
    "พิกัดตำแหน่งจริง (ไม่บังคับ — lat,lng เช่น 12.558940,99.909039)": ["Exact location coordinates (optional — lat,lng e.g. 12.558940,99.909039)", "Точные координаты (необязательно — lat,lng, напр. 12.558940,99.909039)", "精确位置坐标（选填 — 纬度,经度 例如 12.558940,99.909039）", "Genaue Koordinaten (optional — lat,lng z. B. 12.558940,99.909039)", "Nøyaktige koordinater (valgfritt — lat,lng f.eks. 12.558940,99.909039)", "Coordonnées exactes (facultatif — lat,lng ex. 12.558940,99.909039)", "Coordinate esatte (facoltativo — lat,lng es. 12.558940,99.909039)"],
    "เปิด Google Maps → กดค้างที่ตำแหน่งบ้าน → คัดลอกตัวเลขที่ขึ้นมาวางที่นี่": ["Open Google Maps → press and hold on the house location → copy the numbers shown and paste them here", "Откройте Google Maps → удерживайте точку дома → скопируйте появившиеся числа и вставьте сюда", "打开 Google 地图 → 长按房屋位置 → 复制显示的数字并粘贴到此处", "Google Maps öffnen → Standort des Hauses gedrückt halten → angezeigte Zahlen kopieren und hier einfügen", "Åpne Google Maps → trykk og hold på husets plassering → kopier tallene og lim inn her", "Ouvrez Google Maps → appuyez longuement sur l'emplacement du bien → copiez les chiffres affichés et collez-les ici", "Apri Google Maps → tieni premuto sulla posizione della casa → copia i numeri mostrati e incollali qui"],
    "ยังไม่มีพิกัดก็ส่งได้ครับ — ทีมงานจะติดต่อขอตำแหน่งกับคุณภายหลัง (ผ่านหน้าติดตามเรื่องหรือโทรกลับ)": ["No coordinates yet? You can still send — the team will ask you for the location later (via the tracking page or a call).", "Нет координат? Всё равно можно отправить — команда запросит расположение позже (через страницу отслеживания или по телефону).", "暂时没有坐标也可以提交 — 团队稍后会通过跟踪页面或电话向您询问位置。", "Noch keine Koordinaten? Sie können trotzdem senden — das Team fragt den Standort später ab (über die Tracking-Seite oder telefonisch).", "Ingen koordinater ennå? Du kan likevel sende — teamet ber om plasseringen senere (via sporingssiden eller telefon).", "Pas encore de coordonnées ? Vous pouvez envoyer quand même — l'équipe vous demandera l'emplacement plus tard (via la page de suivi ou par téléphone).", "Non hai ancora le coordinate? Puoi inviare comunque — il team chiederà la posizione più tardi (tramite la pagina di tracciamento o per telefono)."],
    "ข้อมูลติดต่อเจ้าของทรัพย์จริง (ถ้าต่างจากผู้กรอก)": ["Actual owner's contact details (if different from yours)", "Контакты фактического владельца (если отличаются от ваших)", "房产实际所有人的联系方式（如与填写人不同）", "Kontaktdaten des tatsächlichen Eigentümers (falls abweichend)", "Kontaktinfo til faktisk eier (hvis annerledes enn din)", "Coordonnées du propriétaire réel (si différent de vous)", "Recapiti del proprietario effettivo (se diverso da te)"],
    "ชื่อ + เบอร์โทรเจ้าของทรัพย์": ["Owner's name + phone", "Имя + телефон владельца", "所有人姓名 + 电话", "Name + Telefon des Eigentümers", "Eierens navn + telefon", "Nom + téléphone du propriétaire", "Nome + telefono del proprietario"],
    "เอกสารยืนยันความเป็นเจ้าของ (ไม่บังคับ — โฉนด/สัญญาเดิม)": ["Proof of ownership (optional — title deed / previous contract)", "Документ о праве собственности (необязательно — титул / прежний договор)", "产权证明文件（选填 — 地契 / 原合同）", "Eigentumsnachweis (optional — Grundbuchauszug / früherer Vertrag)", "Eiendomsdokument (valgfritt — skjøte / tidligere kontrakt)", "Titre de propriété (facultatif — titre foncier / contrat précédent)", "Documento di proprietà (facoltativo — atto / contratto precedente)"],
    "✓ แนบเอกสารแล้ว": ["✓ Document attached", "✓ Документ прикреплён", "✓ 已附上文件", "✓ Dokument angehängt", "✓ Dokument vedlagt", "✓ Document joint", "✓ Documento allegato"],
    "ขั้นตอนที่ 4 — ตรวจสอบข้อมูลก่อนส่ง": ["Step 4 — Review before sending", "Шаг 4 — Проверьте перед отправкой", "第 4 步 — 提交前核对", "Schritt 4 — Vor dem Senden prüfen", "Trinn 4 — Kontroller før innsending", "Étape 4 — Vérifiez avant l'envoi", "Passo 4 — Controlla prima di inviare"],
    "การส่งข้อมูลนี้ ทีมงานจะติดต่อคุณเพื่อกำหนดค่าคอมมิชชั่นและให้คุณยืนยันสัญญาฝากขาย/ฝากเช่าในขั้นตอนถัดไปทางโทรศัพท์/LINE ก่อนทรัพย์ของคุณจะถูกเผยแพร่จริง": ["After you send this, the team will contact you by phone/LINE to agree the commission and to confirm the sale/rental agreement before your property is published.", "После отправки команда свяжется с вами по телефону/LINE, чтобы согласовать комиссию и подтвердить договор продажи/аренды, прежде чем объект будет опубликован.", "提交后，团队将通过电话/LINE 联系您，商定佣金并确认委托出售/出租合同，之后您的房产才会正式发布。", "Nach dem Absenden kontaktiert Sie das Team telefonisch/per LINE, um die Provision zu vereinbaren und den Verkaufs-/Mietvertrag zu bestätigen, bevor Ihre Immobilie veröffentlicht wird.", "Etter innsending kontakter teamet deg på telefon/LINE for å avtale provisjon og bekrefte salgs-/utleieavtalen før eiendommen publiseres.", "Après l'envoi, l'équipe vous contactera par téléphone/LINE pour convenir de la commission et confirmer le contrat de vente/location avant la publication de votre bien.", "Dopo l'invio, il team ti contatterà per telefono/LINE per concordare la commissione e confermare il contratto di vendita/affitto prima della pubblicazione dell'immobile."],
    "ส่งข้อมูลสำเร็จ": ["Sent successfully", "Успешно отправлено", "提交成功", "Erfolgreich gesendet", "Sendt", "Envoyé avec succès", "Inviato con successo"],
    "ทีมงาน huahin.properties จะติดต่อคุณกลับภายใน 1-2 วันทำการ เพื่อยืนยันรายละเอียดและสัญญา": ["The huahin.properties team will contact you within 1–2 working days to confirm the details and agreement.", "Команда huahin.properties свяжется с вами в течение 1–2 рабочих дней для подтверждения деталей и договора.", "huahin.properties 团队将在 1-2 个工作日内联系您，确认详情及合同。", "Das Team von huahin.properties meldet sich innerhalb von 1–2 Werktagen, um Details und Vertrag zu bestätigen.", "Teamet i huahin.properties kontakter deg innen 1–2 virkedager for å bekrefte detaljer og avtale.", "L'équipe huahin.properties vous contactera sous 1 à 2 jours ouvrés pour confirmer les détails et le contrat.", "Il team di huahin.properties ti contatterà entro 1–2 giorni lavorativi per confermare dettagli e contratto."],
    "ติดตามทรัพย์ของคุณ": ["Track your property", "Отслеживание вашего объекта", "跟踪您的房产", "Ihre Immobilie verfolgen", "Følg eiendommen din", "Suivre votre bien", "Segui il tuo immobile"],
    "เก็บลิงก์นี้ไว้เพื่อติดตามสถานะ และตอบกลับทีมงานเมื่อมีการขอข้อมูลเพิ่มเติม": ["Keep this link to follow the status and to reply to the team when they ask for more information.", "Сохраните эту ссылку, чтобы следить за статусом и отвечать команде, когда понадобится дополнительная информация.", "请保存此链接，以便跟踪状态，并在团队需要更多信息时回复。", "Bewahren Sie diesen Link auf, um den Status zu verfolgen und dem Team zu antworten, wenn weitere Angaben benötigt werden.", "Ta vare på denne lenken for å følge statusen og svare teamet når de ber om mer informasjon.", "Conservez ce lien pour suivre l'état et répondre à l'équipe lorsqu'elle demande des informations complémentaires.", "Conserva questo link per seguire lo stato e rispondere al team quando chiede ulteriori informazioni."],
    "ติดตามทรัพย์ของฉัน": ["Track my property", "Отслеживать мой объект", "跟踪我的房产", "Meine Immobilie verfolgen", "Følg eiendommen min", "Suivre mon bien", "Segui il mio immobile"],
    "คัดลอกลิงก์": ["Copy link", "Копировать ссылку", "复制链接", "Link kopieren", "Kopier lenke", "Copier le lien", "Copia link"],
    "✓ คัดลอกแล้ว": ["✓ Copied", "✓ Скопировано", "✓ 已复制", "✓ Kopiert", "✓ Kopiert", "✓ Copié", "✓ Copiato"],
    "ส่งข้อมูล": ["Send", "Отправить", "提交", "Senden", "Send", "Envoyer", "Invia"],
    "กำลังส่ง…": ["Sending…", "Отправка…", "正在提交…", "Wird gesendet…", "Sender…", "Envoi…", "Invio…"],
    "— ประเภท สภาพ ราคา รายละเอียด ตำแหน่งที่ตั้ง รูปถ่าย (อย่างน้อย 5 รูป) และเอกสารความเป็นเจ้าของ (ถ้ามี)": ["— type, condition, price, description, location, photos (at least 5) and proof of ownership (if you have it)", "— тип, состояние, цена, описание, расположение, фото (не менее 5) и документ о праве собственности (если есть)", "— 类型、状况、价格、描述、位置、照片（至少 5 张）及产权文件（如有）", "— Art, Zustand, Preis, Beschreibung, Lage, Fotos (mindestens 5) und Eigentumsnachweis (falls vorhanden)", "— type, stand, pris, beskrivelse, beliggenhet, bilder (minst 5) og eiendomsdokument (hvis du har det)", "— type, état, prix, description, emplacement, photos (au moins 5) et titre de propriété (si disponible)", "— tipo, condizioni, prezzo, descrizione, posizione, foto (almeno 5) e documento di proprietà (se disponibile)"],
    "รูปทรัพย์ (ขั้นต่ำ 5 รูป) — อัปโหลดแล้ว": ["Property photos (at least 5) — uploaded", "Фото объекта (не менее 5) — загружено", "房产照片（至少 5 张）— 已上传", "Immobilienfotos (mindestens 5) — hochgeladen", "Bilder av eiendommen (minst 5) — lastet opp", "Photos du bien (au moins 5) — téléversées", "Foto dell'immobile (almeno 5) — caricate"],
    "รูป": ["photos", "фото", "张", "Fotos", "bilder", "photos", "foto"],
    "รูป:": ["Photos:", "Фото:", "照片：", "Fotos:", "Bilder:", "Photos :", "Foto:"],
    "ผู้ติดต่อ:": ["Contact:", "Контакт:", "联系人：", "Kontakt:", "Kontakt:", "Contact :", "Contatto:"],
    "ธุรกรรม:": ["Type of listing:", "Тип сделки:", "委托类型：", "Art des Angebots:", "Type annonse:", "Type d'annonce :", "Tipo di annuncio:"],
    "ประเภท:": ["Type:", "Тип:", "类型：", "Art:", "Type:", "Type :", "Tipo:"],
    "ราคา:": ["Price:", "Цена:", "价格：", "Preis:", "Pris:", "Prix :", "Prezzo:"],
    "บาท": ["THB", "бат", "泰铢", "THB", "THB", "THB", "THB"],
    // Track Submission page
    "ไม่พบข้อมูลทรัพย์": ["Property not found", "Объект не найден", "未找到房产信息", "Immobilie nicht gefunden", "Eiendommen ble ikke funnet", "Bien introuvable", "Immobile non trovato"],
    "ลิงก์ติดตามไม่ถูกต้องหรือหมดอายุ": ["The tracking link is invalid or has expired", "Ссылка для отслеживания недействительна или устарела", "跟踪链接无效或已过期", "Der Tracking-Link ist ungültig oder abgelaufen", "Sporingslenken er ugyldig eller utløpt", "Le lien de suivi est invalide ou expiré", "Il link di tracciamento non è valido o è scaduto"],
    "กรุณาใช้ลิงก์ที่ได้รับตอนส่งข้อมูล หรือติดต่อทีมงาน": ["Please use the link you received when you submitted, or contact the team.", "Используйте ссылку, полученную при отправке, или свяжитесь с командой.", "请使用提交时收到的链接，或联系团队。", "Bitte verwenden Sie den Link, den Sie beim Absenden erhalten haben, oder kontaktieren Sie das Team.", "Bruk lenken du fikk ved innsending, eller kontakt teamet.", "Veuillez utiliser le lien reçu lors de l'envoi, ou contacter l'équipe.", "Usa il link ricevuto al momento dell'invio oppure contatta il team."],
    "กำลังโหลดข้อมูล…": ["Loading…", "Загрузка…", "正在加载…", "Wird geladen…", "Laster…", "Chargement…", "Caricamento…"],
    "สถานะปัจจุบัน": ["Current status", "Текущий статус", "当前状态", "Aktueller Status", "Nåværende status", "Statut actuel", "Stato attuale"],
    "การติดต่อกับทีมงาน": ["Messages with the team", "Переписка с командой", "与团队的沟通", "Nachrichten mit dem Team", "Meldinger med teamet", "Échanges avec l'équipe", "Messaggi con il team"],
    "มีข้อความใหม่": ["New message", "Новое сообщение", "有新消息", "Neue Nachricht", "Ny melding", "Nouveau message", "Nuovo messaggio"],
    "↓ มีข้อความใหม่": ["↓ New message", "↓ Новое сообщение", "↓ 有新消息", "↓ Neue Nachricht", "↓ Ny melding", "↓ Nouveau message", "↓ Nuovo messaggio"],
    "ขณะนี้ทีมงานยังไม่ได้ส่งข้อความ — พิมพ์ข้อความด้านล่างเพื่อติดต่อทีมงานได้เลย": ["The team hasn't sent a message yet — type below to contact them.", "Команда пока не писала — напишите ниже, чтобы связаться с ней.", "团队暂未发送消息 — 可在下方输入内容联系团队。", "Das Team hat noch keine Nachricht gesendet — schreiben Sie unten, um es zu kontaktieren.", "Teamet har ikke sendt noen melding ennå — skriv nedenfor for å kontakte dem.", "L'équipe n'a pas encore envoyé de message — écrivez ci-dessous pour la contacter.", "Il team non ha ancora inviato messaggi — scrivi qui sotto per contattarlo."],
    "รหัสทรัพย์:": ["Property ID:", "Код объекта:", "房产编号：", "Objekt-ID:", "Eiendoms-ID:", "Référence :", "Codice immobile:"],
    "วันที่ส่งข้อมูล:": ["Submitted on:", "Дата отправки:", "提交日期：", "Eingereicht am:", "Sendt inn:", "Envoyé le :", "Inviato il:"],
    "ประเภททรัพย์:": ["Property type:", "Тип объекта:", "房产类型：", "Immobilienart:", "Eiendomstype:", "Type de bien :", "Tipo di immobile:"],
    "ราคาที่แจ้ง:": ["Price stated:", "Указанная цена:", "申报价格：", "Angegebener Preis:", "Oppgitt pris:", "Prix indiqué :", "Prezzo indicato:"],
    "จำนวนรูปที่ส่ง:": ["Photos sent:", "Отправлено фото:", "已提交照片：", "Gesendete Fotos:", "Bilder sendt:", "Photos envoyées :", "Foto inviate:"],
    "พิมพ์ข้อความหรือข้อมูลที่ต้องการส่ง…": ["Type a message or the information you want to send…", "Введите сообщение или данные, которые хотите отправить…", "输入要发送的消息或信息…", "Nachricht oder Informationen eingeben…", "Skriv en melding eller informasjon du vil sende…", "Saisissez un message ou les informations à envoyer…", "Scrivi un messaggio o le informazioni da inviare…"],
    "ได้รับข้อมูลแล้ว — รอทีมงานตรวจสอบ": ["Received — waiting for the team to review", "Получено — ожидает проверки командой", "已收到 — 等待团队审核", "Eingegangen — wartet auf Prüfung durch das Team", "Mottatt — venter på teamets vurdering", "Reçu — en attente de vérification par l'équipe", "Ricevuto — in attesa della verifica del team"],
    "ทีมงานกำลังตรวจสอบข้อมูล": ["The team is reviewing your information", "Команда проверяет вашу информацию", "团队正在审核您的信息", "Das Team prüft Ihre Angaben", "Teamet vurderer opplysningene dine", "L'équipe examine vos informations", "Il team sta verificando le tue informazioni"],
    "รอข้อมูลเพิ่มเติมจากคุณ": ["Waiting for more information from you", "Ожидается дополнительная информация от вас", "等待您补充信息", "Warten auf weitere Angaben von Ihnen", "Venter på mer informasjon fra deg", "En attente d'informations complémentaires de votre part", "In attesa di ulteriori informazioni da parte tua"],
    "ข้อมูลครบ — กำลังเตรียมประกาศ": ["Information complete — preparing the listing", "Данные полные — готовим объявление", "信息已齐全 — 正在准备发布", "Angaben vollständig — Inserat wird vorbereitet", "Informasjonen er komplett — annonsen klargjøres", "Informations complètes — préparation de l'annonce", "Informazioni complete — preparazione dell'annuncio"],
    "กำลังเตรียมประกาศ": ["Preparing the listing", "Готовим объявление", "正在准备发布", "Inserat wird vorbereitet", "Annonsen klargjøres", "Préparation de l'annonce", "Preparazione dell'annuncio"],
    "ประกาศขึ้นเว็บแล้ว": ["Listing is live on the website", "Объявление опубликовано на сайте", "已在网站上发布", "Inserat ist auf der Website online", "Annonsen er live på nettstedet", "L'annonce est en ligne sur le site", "L'annuncio è online sul sito"],
    "อยู่ระหว่างดำเนินการ": ["In progress", "В процессе", "处理中", "In Bearbeitung", "Under behandling", "En cours", "In corso"],
    "ประวัติการสนทนาของเคสนี้": ["Conversation history for this case", "История переписки по этому обращению", "此案的沟通记录", "Gesprächsverlauf zu diesem Vorgang", "Samtalehistorikk for denne saken", "Historique des échanges pour ce dossier", "Cronologia della conversazione per questa pratica"],
    "ยังไม่มีข้อความ": ["No messages yet", "Сообщений пока нет", "暂无消息", "Noch keine Nachrichten", "Ingen meldinger ennå", "Aucun message pour l'instant", "Ancora nessun messaggio"],
    "คุณ": ["You", "Вы", "您", "Sie", "Du", "Vous", "Tu"],
    "ทีมงาน huahin.properties": ["huahin.properties team", "Команда huahin.properties", "huahin.properties 团队", "huahin.properties-Team", "huahin.properties-teamet", "Équipe huahin.properties", "Team huahin.properties"],
    "วันนี้": ["Today", "Сегодня", "今天", "Heute", "I dag", "Aujourd'hui", "Oggi"],
    "เมื่อวาน": ["Yesterday", "Вчера", "昨天", "Gestern", "I går", "Hier", "Ieri"],
    "🤖 ผู้ช่วยอัตโนมัติ huahin.properties": ["🤖 huahin.properties automatic assistant", "🤖 Автоматический помощник huahin.properties", "🤖 huahin.properties 自动助手", "🤖 Automatischer Assistent von huahin.properties", "🤖 Automatisk assistent fra huahin.properties", "🤖 Assistant automatique huahin.properties", "🤖 Assistente automatico huahin.properties"],
    "⚙️ ข้อความอัตโนมัติ": ["⚙️ Automatic message", "⚙️ Автоматическое сообщение", "⚙️ 自动消息", "⚙️ Automatische Nachricht", "⚙️ Automatisk melding", "⚙️ Message automatique", "⚙️ Messaggio automatico"],
    "ส่งข้อมูลให้ทีมงาน": ["Send to the team", "Отправить команде", "发送给团队", "An das Team senden", "Send til teamet", "Envoyer à l'équipe", "Invia al team"],
    "ส่งไม่สำเร็จ:": ["Could not send:", "Не удалось отправить:", "发送失败：", "Senden fehlgeschlagen:", "Kunne ikke sendes:", "Échec de l'envoi :", "Invio non riuscito:"],
    "| ติดตามทรัพย์ของฉัน": ["| Track my property", "| Отслеживать мой объект", "| 跟踪我的房产", "| Meine Immobilie verfolgen", "| Følg eiendommen min", "| Suivre mon bien", "| Segui il mio immobile"]
  };
  var BY_PREFIX = [];
  Object.keys(T).forEach(function (k) { BY_PREFIX.push(k); });
  BY_PREFIX.sort(function (a, b) { return b.length - a.length; });
  var THAI = /[฀-๿]/;
  function lang() { try { return localStorage.getItem("hh_lang") || "th"; } catch (e) { return "th"; } }
  function tr(orig, lg) {
    var s = orig.trim();
    var lead = orig.slice(0, orig.length - orig.replace(/^\s+/, "").length), trail = orig.slice(orig.replace(/\s+$/, "").length);   // keep the spaces around the text
    var i = L.indexOf(lg);
    if (i < 0) return null;
    var pm = /^(\d+) รูป$/.exec(s);
    if (pm) { var ph = ["photos", "фото", "张照片", "Fotos", "bilder", "photos", "foto"][i]; return lead + pm[1] + " " + ph + trail; }
    var row = T[s];
    if (!row) {                                   // text that starts with a known sentence (e.g. a trailing "(sample form…)" note)
      for (var j = 0; j < BY_PREFIX.length; j++) { if (BY_PREFIX[j].length > 12 && s.indexOf(BY_PREFIX[j]) === 0) { row = T[BY_PREFIX[j]]; break; } }
    }
    return row ? lead + row[i] + trail : null;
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
