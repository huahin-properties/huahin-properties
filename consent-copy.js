// Shared PDPA consent text (8 languages) + the fields every enquiry form stores.
// Used by Contact, ContactRail (quick form), Property Details (viewing) and Project Detail.
export const CONSENT_VERSION = "2026-12-19";
export const PRIVACY_URL = "privacy.html";

const T = {
  th: { agree: "ข้าพเจ้ายินยอมให้ huahin.properties เก็บและใช้ข้อมูลนี้เพื่อติดต่อกลับและดำเนินการตามคำขอ", policy: "นโยบายความเป็นส่วนตัว", marketing: "(ไม่บังคับ) ยินดีรับข่าวสาร โปรโมชัน และบ้านใหม่ที่ตรงกับความสนใจ", need: "กรุณาติ๊กยินยอมก่อนส่ง" },
  en: { agree: "I agree that huahin.properties may store and use these details to contact me and act on my request.", policy: "Privacy Policy", marketing: "(Optional) Send me news, promotions and new listings that match my interests.", need: "Please tick the consent box before sending." },
  ru: { agree: "Я согласен(на), что huahin.properties сохранит и использует эти данные, чтобы связаться со мной и обработать мой запрос.", policy: "Политика конфиденциальности", marketing: "(По желанию) Присылайте мне новости, акции и новые объекты по моим интересам.", need: "Поставьте галочку согласия перед отправкой." },
  zh: { agree: "我同意 huahin.properties 保存并使用这些信息，以便联系我并处理我的请求。", policy: "隐私政策", marketing: "（可选）向我发送与我兴趣相符的资讯、优惠和新房源。", need: "发送前请勾选同意。" },
  de: { agree: "Ich stimme zu, dass huahin.properties diese Angaben speichert und verwendet, um mich zu kontaktieren und meine Anfrage zu bearbeiten.", policy: "Datenschutzerklärung", marketing: "(Optional) Senden Sie mir Neuigkeiten, Angebote und passende neue Objekte.", need: "Bitte setzen Sie vor dem Senden das Häkchen zur Einwilligung." },
  no: { agree: "Jeg samtykker til at huahin.properties lagrer og bruker disse opplysningene for å kontakte meg og behandle forespørselen min.", policy: "Personvernerklæring", marketing: "(Valgfritt) Send meg nyheter, tilbud og nye boliger som passer mine interesser.", need: "Kryss av for samtykke før du sender." },
  fr: { agree: "J'accepte que huahin.properties conserve et utilise ces informations pour me contacter et traiter ma demande.", policy: "Politique de confidentialité", marketing: "(Facultatif) Envoyez-moi actualités, promotions et nouveaux biens correspondant à mes intérêts.", need: "Veuillez cocher la case de consentement avant l'envoi." },
  it: { agree: "Acconsento che huahin.properties conservi e utilizzi questi dati per contattarmi e dare seguito alla mia richiesta.", policy: "Informativa sulla privacy", marketing: "(Facoltativo) Inviatemi novità, promozioni e nuovi immobili in linea con i miei interessi.", need: "Spunta la casella di consenso prima di inviare." },
};

export function consentText(lang) { return { ...T.en, ...(T[lang] || {}), url: PRIVACY_URL }; }

// Fields stored on every lead that passed the consent checkbox.
export function consentFields(marketingOptIn) {
  return { consent: true, consentAt: Date.now(), consentVersion: CONSENT_VERSION, marketingOptIn: !!marketingOptIn };
}
