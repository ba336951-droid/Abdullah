// بيتنا · ቤታችን — مترجم صوتي عربي/أمهري + مهام اليوم
// البيانات في Firestore (تحديث فوري). الترجمة والصوت عبر Gemini بمفتاح يحفظه المشرف.
import { firebaseConfig } from './firebase-config.js?v=14';

const FB = 'https://www.gstatic.com/firebasejs/10.14.1/';
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};

/* ---------- النصوص باللغتين ---------- */
const T = {
  loading: ['جاري التحميل…', 'በመጫን ላይ…'],
  welcome: ['أهلاً بك. اكتبي بريدك ورمز الدخول واختاري من أنتِ. مرة واحدة فقط.', 'እንኳን ደህና መጡ። ኢሜይልዎን እና የመግቢያ ኮዱን ይጻፉ፣ ማን እንደሆኑ ይምረጡ። አንድ ጊዜ ብቻ።'],
  yourEmail: ['بريدك الإلكتروني', 'ኢሜይልዎ'],
  joinCode: ['رمز الدخول', 'የመግቢያ ኮድ'],
  needEmail: ['اكتبي بريدك الإلكتروني صحيحاً', 'ኢሜይልዎን በትክክል ይጻፉ'],
  needCode: ['اكتبي رمز الدخول', 'የመግቢያ ኮዱን ይጻፉ'],
  badCode: ['البريد أو الرمز أو الاختيار غير صحيح', 'ኢሜይሉ፣ ኮዱ ወይም ምርጫው ትክክል አይደለም'],
  yourName: ['اسمك', 'ስምዎ'],
  iAm: ['أنا', 'እኔ'],
  sendRequest: ['إرسال طلب الدخول', 'የመግቢያ ጥያቄ ላክ'],
  needName: ['اكتبي اسمك أولاً', 'መጀመሪያ ስምዎን ይጻፉ'],
  needRole: ['اختاري: الوالدة أو مساعدة البيت', 'ይምረጡ፦ እመቤት ወይም የቤት ረዳት'],
  pending: ['طلبك وصل. بانتظار موافقة المشرف.', 'ጥያቄዎ ደርሷል። የአስተዳዳሪውን ፈቃድ በመጠበቅ ላይ።'],
  rejected: ['لم تتم الموافقة على الطلب.', 'ጥያቄው ተቀባይነት አላገኘም።'],
  revoked: ['تم إلغاء دخول هذا الجهاز.', 'የዚህ መሣሪያ መግቢያ ተሰርዟል።'],
  translator: ['المترجم', 'አስተርጓሚ'],
  micHint: ['اضغطي الزر وتكلمي', 'ቁልፉን ይጫኑ እና ይናገሩ'],
  listening: ['أسمعك… اضغطي مرة ثانية للإيقاف', 'እያዳመጥኩ ነው… ለማቆም እንደገና ይጫኑ'],
  translating: ['جاري الترجمة…', 'በመተርጎም ላይ…'],
  replay: ['إعادة السماع', 'እንደገና አድምጥ'],
  send: ['إرسال', 'ላክ'],
  typeHere: ['أو اكتبي هنا', 'ወይም እዚህ ይጻፉ'],
  todayChat: ['محادثة اليوم', 'የዛሬ ውይይት'],
  todayTasks: ['مهام اليوم', 'የዛሬ ስራዎች'],
  logout: ['تسجيل الخروج', 'ውጣ'],
  logoutAsk: ['هل تريدين تسجيل الخروج؟ ستحتاجين بريدك ورمزك وموافقة المشرف للدخول مرة أخرى.', 'መውጣት ይፈልጋሉ? እንደገና ለመግባት ኢሜይልዎ፣ ኮድዎ እና የአስተዳዳሪው ፈቃድ ያስፈልጋል።'],
  dayNote: ['ملاحظات اليوم', 'የዛሬ ማስታወሻ'],
  noteSaved: ['تم حفظ الملاحظات', 'ማስታወሻው ተቀምጧል'],
  noTasks: ['لا توجد مهام اليوم', 'ዛሬ ምንም ስራ የለም'],
  add: ['إضافة', 'ጨምር'],
  newTask: ['اكتبي مهمة جديدة', 'አዲስ ስራ ይጻፉ'],
  copyY: ['نسخ مهام أمس', 'የትናንት ስራዎችን ቅዳ'],
  wa: ['إرسال مهام اليوم واتساب', 'የዛሬ ስራዎችን በዋትስአፕ ላክ'],
  edit: ['تعديل', 'አስተካክል'],
  note: ['ملاحظة', 'ማስታወሻ'],
  del: ['حذف', 'ሰርዝ'],
  doneAt: ['أُنجزت الساعة', 'የተጠናቀቀበት ሰዓት'],
  noKey: ['الترجمة غير مفعّلة. على المشرف حفظ مفتاح الخدمة.', 'ትርጉም አልነቃም። አስተዳዳሪው ቁልፉን ማስገባት አለበት።'],
  trFail: ['تعذرت الترجمة. حاولي مرة ثانية.', 'መተርጎም አልተቻለም። እንደገና ይሞክሩ።'],
  micBlocked: ['المايكروفون مقفل. اسمحي به من إعدادات المتصفح.', 'ማይክሮፎኑ ተዘግቷል። በአሳሹ ቅንብር ውስጥ ይፍቀዱ።'],
  tapAgain: ['اضغطي الزر مرة ثانية وتكلمي', 'ቁልፉን እንደገና ይጫኑ እና ይናገሩ'],
  noSpeech: ['ما سمعت شيئاً. حاولي مرة ثانية.', 'ምንም አልሰማሁም። እንደገና ይሞክሩ።'],
  noVoice: ['النطق الصوتي غير متاح الآن', 'የድምፅ ንባብ አሁን አይገኝም'],
  copied: ['تم نسخ مهام أمس', 'የትናንት ስራዎች ተቀድተዋል'],
  nothingY: ['لا توجد مهام أمس', 'ትናንት ምንም ስራ አልነበረም'],
  noPhone: ['لم يُحفظ رقم المساعدة. يضيفه المشرف من لوحته.', 'የረዳቷ ስልክ ቁጥር አልተቀመጠም።'],
  saveFail: ['تعذر الحفظ. تأكدي من الإنترنت.', 'ማስቀመጥ አልተቻለም። ኢንተርኔትዎን ያረጋግጡ።'],
  mom: ['الوالدة', 'እመቤት'],
  maid: ['مساعدة البيت', 'የቤት ረዳት'],
  copyY: ['نسخ مهام أمس', 'የትናንት ስራዎችን ቅዳ'],
  sendWa: ['إرسال مهام اليوم واتساب', 'የዛሬ ስራዎችን በዋትስአፕ ላክ'],
  sendMail: ['إرسال مهام اليوم بالبريد', 'የዛሬ ስራዎችን በኢሜይል ላክ'],
  noMail: ['لم يُحفظ بريد المساعدة. يضيفه المشرف من لوحته.', 'የረዳቷ ኢሜይል አልተቀመጠም።'],
};
function bi(key, arOverride, amOverride) {
  const [ar, am] = key ? T[key] : [arOverride, amOverride];
  const w = el('span', 'bi');
  const a = el('span', 'ar', arOverride ?? ar); a.lang = 'ar'; a.dir = 'rtl';
  const m = el('span', 'am', amOverride ?? am); m.lang = 'am'; m.dir = 'ltr';
  w.append(a, m);
  return w;
}
let ui = 'ar'; // لغة الواجهة: ar أو am
let uiLoaded = false;
function applyUi() {
  if (!uiLoaded) { uiLoaded = true; ui = store.get('beit.ui') || ui; }
  document.body.classList.remove('l-ar', 'l-am'); document.body.classList.add('l-' + ui);
  const admin = location.hash === '#admin';
  document.documentElement.dir = ui === 'am' && !admin ? 'ltr' : 'rtl';
  document.documentElement.lang = admin ? 'ar' : ui;
  document.querySelectorAll('#lang-sw button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ui === ui)));
  $('#lang-sw').hidden = admin;
  const i = ui === 'am' ? 1 : 0;
  const say = $('#in-say'); say.placeholder = T.typeHere[i]; say.dir = ui === 'am' ? 'ltr' : 'rtl';
  $('#in-task').placeholder = T.newTask[i];
}
function setUi(l) { ui = l; store.set('beit.ui', l); applyUi(); }
function fillStatic() {
  document.querySelectorAll('[data-t]').forEach(n => n.replaceChildren(bi(n.dataset.t)));
  $('#mic-task').closest('form').querySelector('[type=submit]').replaceChildren(bi('add'));
  $('#btn-copy').replaceChildren(bi('copyY'));
  $('#btn-wa').replaceChildren(bi('wa'));
}

/* ---------- حالة التطبيق ---------- */
let F, db, auth, uid, authM;
let me = null;            // مستند الجهاز
let role = null;          // mom | maid
let day = today();
let tasks = [], chat = [], dayNote = null;
let pub = {}, ai = {};
let subs = [], admSubs = [];
let isAdmin = false;
let busy = null;          // نص حالة مؤقت في صندوق المترجم
let lastSpoken = null;    // {text, lang}

function today(d = new Date()) {
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function yesterday() { const d = new Date(); d.setDate(d.getDate() - 1); return today(d); }
// لغات المترجم: [الرمز, الاسم بالإنجليزية, الاسم بلغته, الاسم بالعربية]
const LANGS = [
  ['am','Amharic','አማርኛ','أمهري'],['en','English','English','إنجليزي'],['ti','Tigrinya','ትግርኛ','تغريني'],['om','Oromo','Afaan Oromoo','أورومو'],['so','Somali','Soomaali','صومالي'],['sw','Swahili','Kiswahili','سواحيلي'],
  ['tl','Filipino (Tagalog)','Filipino','فلبيني'],['id','Indonesian','Bahasa Indonesia','إندونيسي'],['ms','Malay','Bahasa Melayu','ماليزي'],['hi','Hindi','हिन्दी','هندي'],['ur','Urdu','اردو','أوردو'],['bn','Bengali','বাংলা','بنغالي'],
  ['ne','Nepali','नेपाली','نيبالي'],['si','Sinhala','සිංහල','سنهالي'],['ta','Tamil','தமிழ்','تاميلي'],['te','Telugu','తెలుగు','تيلوغو'],['ml','Malayalam','മലയാളം','ماليالام'],['kn','Kannada','ಕನ್ನಡ','كانادا'],['mr','Marathi','मराठी','ماراثي'],['gu','Gujarati','ગુજરાતી','غوجاراتي'],['pa','Punjabi','ਪੰਜਾਬੀ','بنجابي'],
  ['ps','Pashto','پښتو','بشتو'],['fa','Persian','فارسی','فارسي'],['ku','Kurdish','Kurdî','كردي'],['tr','Turkish','Türkçe','تركي'],['az','Azerbaijani','Azərbaycanca','أذري'],['uz','Uzbek','Oʻzbekcha','أوزبكي'],['kk','Kazakh','Қазақша','كازاخي'],['ky','Kyrgyz','Кыргызча','قيرغيزي'],['tg','Tajik','Тоҷикӣ','طاجيكي'],
  ['zh','Chinese (Mandarin, Simplified)','中文','صيني'],['yue','Cantonese','粵語','كانتوني'],['ja','Japanese','日本語','ياباني'],['ko','Korean','한국어','كوري'],['th','Thai','ไทย','تايلندي'],['vi','Vietnamese','Tiếng Việt','فيتنامي'],['my','Burmese','မြန်မာ','بورمي'],['km','Khmer','ខ្មែរ','خميري'],['lo','Lao','ລາວ','لاوي'],['mn','Mongolian','Монгол','منغولي'],
  ['fr','French','Français','فرنسي'],['es','Spanish','Español','إسباني'],['pt','Portuguese','Português','برتغالي'],['de','German','Deutsch','ألماني'],['it','Italian','Italiano','إيطالي'],['nl','Dutch','Nederlands','هولندي'],['ru','Russian','Русский','روسي'],['uk','Ukrainian','Українська','أوكراني'],['pl','Polish','Polski','بولندي'],['ro','Romanian','Română','روماني'],
  ['el','Greek','Ελληνικά','يوناني'],['cs','Czech','Čeština','تشيكي'],['hu','Hungarian','Magyar','مجري'],['sv','Swedish','Svenska','سويدي'],['no','Norwegian','Norsk','نرويجي'],['da','Danish','Dansk','دنماركي'],['fi','Finnish','Suomi','فنلندي'],['bg','Bulgarian','Български','بلغاري'],['sr','Serbian','Српски','صربي'],['hr','Croatian','Hrvatski','كرواتي'],['bs','Bosnian','Bosanski','بوسني'],['sq','Albanian','Shqip','ألباني'],
  ['he','Hebrew','עברית','عبري'],['hy','Armenian','Հայերեն','أرمني'],['ka','Georgian','ქართული','جورجي'],['ha','Hausa','Hausa','هوسا'],['yo','Yoruba','Yorùbá','يوروبا'],['ig','Igbo','Igbo','إيغبو'],['zu','Zulu','isiZulu','زولو'],['af','Afrikaans','Afrikaans','أفريكاني'],['mg','Malagasy','Malagasy','ملغاشي'],['rw','Kinyarwanda','Kinyarwanda','كينيارواندي'],['lg','Luganda','Luganda','لوغندي'],['wo','Wolof','Wolof','ولوف'],
];
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* خاص */ } } };
function loadLang2() {
  return { code: 'am', name: 'Amharic', native: 'አማርኛ', ar: 'أمهري' };
}
let lang2 = loadLang2(); // اللغة الثانية في المترجم (الخانة 'am' داخلياً)
const code2 = lang => (lang === 'ar' ? 'ar' : lang2.code);
const other = l => (l === 'ar' ? 'am' : 'ar');
const hhmm = ts => new Date(ts).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

function show(id) {
  document.querySelectorAll('.view').forEach(v => { v.hidden = v.id !== 'v-' + id; });
}
let toastTimer;
function toast(key, arText) {
  const t = $('#toast');
  t.replaceChildren(key ? bi(key) : el('span', null, arText));
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 4200);
}

/* ---------- Gemini: ترجمة، تحويل صوت لنص، نطق ---------- */
const SYS = (src, dst) => `You are the interpreter inside a home, between an Arabic-speaking mother (Saudi/Gulf dialect) and her housekeeper who speaks only ${lang2.name}. Both are women: always use feminine forms when addressing or referring to either of them, where the language has them. Use simple, polite, everyday household language. Translate from ${src} to ${dst}. Write ${lang2.name} only in its own native script, never transliterated into Latin letters (Amharic and Tigrinya in Ethiopic Ge'ez script). Write Arabic in simple, clear Arabic script. Output only the translation: no quotes, no notes, no explanations.`;
const LNAME = { ar: 'Arabic', get am() { return lang2.name; } };

async function gem(path, body) {
  if (!ai.geminiKey) throw new Error('nokey');
  const base = 'https://generativelanguage.googleapis.com/v1beta/' + path;
  const key = ai.geminiKey;
  // المحاولة الأولى بالطريقة المعتادة؛ وإن منعها المتصفح أو الشبكة نعيدها كطلب بسيط بلا ترويسات خاصة
  const tries = [
    () => fetch(base, {
      signal: AbortSignal.timeout ? AbortSignal.timeout(body ? 15000 : 25000) : undefined,
      method: body ? 'POST' : 'GET',
      headers: { 'x-goog-api-key': key, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    }),
    () => fetch(base + (base.includes('?') ? '&' : '?') + 'key=' + encodeURIComponent(key), body
      ? { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(body), signal: AbortSignal.timeout ? AbortSignal.timeout(body ? 15000 : 25000) : undefined }
      : {}),
  ];
  let r, netErr;
  for (const t of tries) {
    try { r = await t(); netErr = null; break; } catch (e) { netErr = e; if (/Abort|Timeout/.test(e.name)) break; }
  }
  if (netErr && /Abort|Timeout/.test(netErr.name)) throw new Error('Gemini 504: لم يرد النموذج في الوقت المحدد');
  if (netErr) throw new Error('تعذر الوصول إلى خدمة Gemini من هذا الجهاز (' + netErr.message + '). جرّب إيقاف مانع الإعلانات أو VPN أو Private Relay، أو شبكة أخرى.');
  if (!r.ok) throw new Error('Gemini ' + r.status + ': ' + (await r.text()).slice(0, 300));
  return r.json();
}
let modelsP = null;
function models() {
  // نختار أحدث نموذج flash للنص وأحدث نموذج tts للنطق من القائمة التي يتيحها المفتاح
  return modelsP ??= (async () => {
    const j = await gem('models?pageSize=1000');
    const ok = (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent'))
      .map(m => m.name.replace('models/', ''));
    const rank = (a, b) => b.localeCompare(a, undefined, { numeric: true });
    const tc = ok.filter(n => /flash/.test(n) && !/tts|image|live|audio|embed|lite|robot|computer/.test(n));
    const text = ai.textModel || tc.find(n => n === 'gemini-flash-latest')
      || tc.filter(n => !/preview|exp/.test(n)).sort(rank)[0] || tc.sort(rank)[0]
      || ok.filter(n => /^gemini/.test(n) && !/tts|image|embed/.test(n)).sort(rank)[0];
    const sc = ok.filter(n => /tts/.test(n));
    const tts = ai.ttsModel || sc.filter(n => /flash/.test(n)).sort(rank)[0] || sc.sort(rank)[0] || null;
    if (!text) throw new Error('no text model');
    // بدائل تُجرَّب إذا كان النموذج الأول مزدحماً
    // الأسماء الصريحة المستقرة (gemini-3.8-flash) أولاً، ثم الخفيفة، ثم الاسم العام latest، ثم الباقي
    const plain = ok.filter(n => /^gemini-\d+(\.\d+)?-flash$/.test(n)).sort(rank);
    const lite = ok.filter(n => /^gemini-\d+(\.\d+)?-flash-lite$/.test(n)).sort(rank);
    const stable = tc.filter(n => !/preview|exp/.test(n)).sort(rank);
    const good = store.get('beit.model');
    const texts = [...new Set([ai.textModel, ok.includes(good) && good, ...plain.slice(0, 2), ...lite.slice(0, 1), text, ...stable].filter(Boolean))].slice(0, 6);
    return { text, texts, tts };
  })().catch(e => { modelsP = null; throw e; });
}
const wait = ms => new Promise(r => setTimeout(r, ms));
/** طلب توليد نص: يعيد المحاولة عند الازدحام ثم ينتقل لنموذج بديل */
let onTry = null; // يُستخدم في اختبار المشرف لإظهار التقدم
async function generate(body) {
  const { texts } = await models();
  let last;
  for (const m of texts) {
    for (let i = 0; i < 2; i++) {
      onTry?.(m);
      try { const j = await gem(`models/${m}:generateContent`, body); store.set('beit.model', m); return j; }
      catch (e) {
        last = e;
        if (/^Gemini (401|403)/.test(e.message) || e.message === 'nokey') throw e;
        break; // جرّب النموذج التالي مباشرة
      }
    }
  }
  throw last;
}
const textOf = j => (j.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('').trim();

async function translate(text, from) {
  const j = await generate({
    systemInstruction: { parts: [{ text: SYS(LNAME[from], LNAME[other(from)]) }] },
    contents: [{ role: 'user', parts: [{ text }] }],
    generationConfig: { temperature: 0.2 },
  });
  const out = textOf(j);
  if (!out) throw new Error('empty translation');
  return out;
}
async function transcribe(wavB64, lang, withTranslation) {
  const ask = withTranslation
    ? `The audio is a woman speaking ${LNAME[lang]} at home. Return JSON {"text": "...", "translation": "..."}: "text" is the exact transcript in ${LNAME[lang]} script, "translation" is its translation to ${LNAME[other(lang)]}. If there is no speech, return empty strings.`
    : `The audio is a woman speaking ${LNAME[lang]} at home. Return JSON {"text": "..."} with the exact transcript in ${LNAME[lang]} script. If there is no speech, return an empty string.`;
  const j = await generate({
    systemInstruction: { parts: [{ text: SYS(LNAME[lang], LNAME[other(lang)]) }] },
    contents: [{ role: 'user', parts: [{ inlineData: { mimeType: 'audio/wav', data: wavB64 } }, { text: ask }] }],
    generationConfig: { temperature: 0.1, responseMimeType: 'application/json' },
  });
  const o = JSON.parse(textOf(j) || '{}');
  return { text: (o.text || '').trim(), translation: (o.translation || '').trim() };
}

/* ---------- النطق ---------- */
let actx = null;
const audioCache = new Map();
function wakeAudio() {
  try {
    actx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
  } catch { /* بدون صوت */ }
}
addEventListener('pointerdown', wakeAudio, true);
function browserVoice(lang) {
  if (!('speechSynthesis' in window)) return null;
  return speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith(code2(lang))) || null;
}
if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => {};
let playing = null;
async function speak(text, lang) {
  if (!text) return;
  lastSpoken = { text, lang };
  try { playing?.stop(); } catch { /* انتهى */ }
  const v = browserVoice(lang);
  if (v) {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = v; u.lang = v.lang; u.rate = 0.92;
    speechSynthesis.speak(u);
    return;
  }
  try {
    const key = lang + '|' + text;
    let buf = audioCache.get(key);
    if (!buf) {
      const m = (await models()).tts;
      if (!m) throw new Error('no tts model');
      const body = voice => ({
        contents: [{ parts: [{ text }] }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          ...(voice ? { speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } } } : {}),
        },
      });
      let j;
      try { j = await gem(`models/${m}:generateContent`, body(true)); }
      catch { j = await gem(`models/${m}:generateContent`, body(false)); }
      const part = (j.candidates?.[0]?.content?.parts || []).find(p => p.inlineData);
      if (!part) throw new Error('no audio');
      const rate = +(/rate=(\d+)/.exec(part.inlineData.mimeType || '') || [])[1] || 24000;
      const bin = atob(part.inlineData.data);
      const n = bin.length >> 1;
      wakeAudio();
      buf = actx.createBuffer(1, n, rate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < n; i++) {
        let s = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8);
        if (s >= 32768) s -= 65536;
        ch[i] = s / 32768;
      }
      audioCache.set(key, buf);
    }
    wakeAudio();
    const src = actx.createBufferSource();
    src.buffer = buf; src.connect(actx.destination); src.start();
    playing = src;
  } catch (e) {
    console.warn('tts', e);
    toast(e.message === 'nokey' ? 'noKey' : 'noVoice');
  }
}

/* ---------- الاستماع: تعرّف المتصفح، وإن لم يتوفر فتسجيل يُرسل إلى Gemini ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function micMode(lang) {
  if (!SR || lang2.custom && lang !== 'ar' || store.get('beit.rec.' + code2(lang))) return 'rec';
  return code2(lang) === 'am' && isIOS ? 'rec' : 'sr';
}
let listening = null; // {stop}
async function startListen(lang, onInterim) {
  if (micMode(lang) === 'sr') {
    const r = new SR();
    r.lang = lang === 'ar' ? 'ar-SA' : lang2.code;
    r.interimResults = true; r.continuous = false;
    let fin = '', err = null;
    r.onresult = e => { fin = Array.from(e.results, x => x[0].transcript).join(' '); onInterim?.(fin); };
    r.onerror = e => { err = e.error; };
    const done = new Promise(res => { r.onend = () => res({ text: fin.trim(), err }); });
    r.start();
    return { done, stop: () => { try { r.stop(); } catch { /* توقف */ } } };
  }
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const mr = new MediaRecorder(stream);
  const chunks = [];
  mr.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
  const done = new Promise(res => {
    mr.onstop = () => { stream.getTracks().forEach(t => t.stop()); res({ audio: new Blob(chunks, { type: mr.mimeType }) }); };
  });
  mr.start();
  const cap = setTimeout(() => mr.state !== 'inactive' && mr.stop(), 40000);
  return { done, stop: () => { clearTimeout(cap); if (mr.state !== 'inactive') mr.stop(); } };
}
async function toWavB64(blob) {
  wakeAudio();
  const decoded = await actx.decodeAudioData(await blob.arrayBuffer());
  const rate = 16000, len = Math.max(1, Math.ceil(decoded.duration * rate));
  const off = new OfflineAudioContext(1, len, rate);
  const s = off.createBufferSource(); s.buffer = decoded; s.connect(off.destination); s.start();
  const pcm = (await off.startRendering()).getChannelData(0);
  const dv = new DataView(new ArrayBuffer(44 + pcm.length * 2));
  const w = (o, str) => { for (let i = 0; i < str.length; i++) dv.setUint8(o + i, str.charCodeAt(i)); };
  w(0, 'RIFF'); dv.setUint32(4, 36 + pcm.length * 2, true); w(8, 'WAVEfmt ');
  dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
  dv.setUint32(24, rate, true); dv.setUint32(28, rate * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true);
  w(36, 'data'); dv.setUint32(40, pcm.length * 2, true);
  for (let i = 0; i < pcm.length; i++) dv.setInt16(44 + i * 2, Math.max(-1, Math.min(1, pcm[i])) * 32767, true);
  const bytes = new Uint8Array(dv.buffer);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
/** يستمع ثم يعيد {text, translation?}. يعيد null إن لم يُسمع شيء أو حدث خطأ (مع تنبيه). */
async function hear(lang, btn, onInterim, wantTranslation) {
  if (listening) { listening.stop(); return null; }
  wakeAudio();
  let h;
  try { h = await startListen(lang, onInterim); }
  catch { toast('micBlocked'); return null; }
  listening = h; btn.classList.add('on');
  const res = await h.done;
  listening = null; btn.classList.remove('on');
  if (res.audio) {
    if (res.audio.size < 1500) { toast('noSpeech'); return null; }
    busy = 'translating'; renderLive();
    try {
      const out = await transcribe(await toWavB64(res.audio), lang, wantTranslation);
      if (!out.text) { toast('noSpeech'); return null; }
      return out;
    } catch (e) { console.warn(e); toast(e.message === 'nokey' ? 'noKey' : 'trFail'); return null; }
    finally { busy = null; renderLive(); }
  }
  if (res.text) return { text: res.text };
  if (res.err === 'not-allowed') { toast('micBlocked'); return null; }
  if (res.err && !['no-speech', 'aborted'].includes(res.err)) {
    // تعرّف المتصفح لا يدعم هذه اللغة هنا: ننتقل للتسجيل عبر الخدمة
    store.set('beit.rec.' + code2(lang), '1'); toast('tapAgain'); return null;
  }
  toast('noSpeech');
  return null;
}

/* ---------- المترجم ---------- */
const chatCol = () => F.collection(db, 'days', day, 'chat');
async function sayText(lang, text, translation) {
  busy = 'translating'; renderLive(text, lang);
  try {
    const tr = translation || await translate(text, lang);
    busy = null;
    speak(tr, other(lang));
    await F.addDoc(chatCol(), { from: role, name: me.name, lang, text, tr, ts: Date.now() });
  } catch (e) {
    console.warn(e); busy = null; renderLive();
    toast(e.message === 'nokey' ? 'noKey' : 'trFail');
  }
}
function renderLive(interim, interimLang) {
  const src = $('#live-src'), tr = $('#live-tr'), rp = $('#btn-replay');
  const last = chat[chat.length - 1];
  if (busy || interim) {
    src.textContent = interim || '';
    src.className = 'live-src' + (interimLang === 'am' ? ' am' : '');
    tr.className = 'live-tr';
    tr.replaceChildren(busy ? bi(busy) : '');
    rp.hidden = true;
    return;
  }
  if (!last) { src.textContent = ''; tr.textContent = ''; rp.hidden = true; return; }
  src.textContent = last.text; src.className = 'live-src' + (last.lang === 'am' ? ' am' : '');
  tr.textContent = last.tr; tr.className = 'live-tr' + (last.lang === 'ar' ? ' am' : '');
  rp.hidden = false;
}
function renderChat() {
  const list = $('#chat-list');
  list.replaceChildren(...chat.slice().reverse().map(m => {
    const li = el('li', 'msg');
    li.append(el('div', 'meta', `${hhmm(m.ts)} · ${m.name || ''}`));
    li.append(el('div', 'src' + (m.lang === 'am' ? ' am' : ''), m.text));
    const b = el('button', 'btn soft'); b.type = 'button'; b.setAttribute('aria-label', 'إعادة السماع');
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4Zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4Z"/></svg>';
    b.onclick = () => speak(m.tr, other(m.lang));
    li.append(b);
    li.append(el('div', 'tr' + (m.lang === 'ar' ? ' am' : ''), m.tr));
    return li;
  }));
  renderLive();
}

/* ---------- المهام ---------- */
const taskCol = (d = day) => F.collection(db, 'days', d, 'tasks');
const taskDoc = id => F.doc(db, 'days', day, 'tasks', id);
async function fillAm(id, field, text) {
  // نكتب العربية فوراً ثم نضيف الأمهرية عند وصول الترجمة
  try { await F.updateDoc(taskDoc(id), { [field]: await translate(text, 'ar') }); }
  catch (e) { console.warn(e); toast(e.message === 'nokey' ? 'noKey' : 'trFail'); }
}
async function addTask(ar) {
  ar = ar.trim(); if (!ar) return;
  try {
    const ref = F.doc(taskCol());
    await F.setDoc(ref, { ar, am: '', noteAr: '', noteAm: '', done: false, doneAt: null, createdAt: Date.now() });
    fillAm(ref.id, 'am', ar);
  } catch (e) { console.warn(e); toast('saveFail'); }
}
async function saveDayNote(ar) {
  ar = ar.trim();
  try {
    await F.setDoc(taskDoc('_note'), { ar, am: '', noteAr: '', noteAm: '', done: false, doneAt: null, createdAt: 0 });
    toast('noteSaved');
    if (ar) fillAm('_note', 'am', ar);
  } catch (e) { console.warn(e); toast('saveFail'); }
}
function renderDayNote() {
  const v = $('#dnote-view'), ar = dayNote?.ar || '';
  if (document.activeElement !== $('#in-dnote')) $('#in-dnote').value = ar;
  v.replaceChildren(bi(null, ar, dayNote?.am || ar));
  v.hidden = role !== 'maid' || !ar;
  $('#dnote').hidden = role === 'maid' && !ar;
}
async function toggleDone(t) {
  try { await F.updateDoc(taskDoc(t.id), { done: !t.done, doneAt: t.done ? null : Date.now(), doneBy: t.done ? '' : me.name }); }
  catch (e) { console.warn(e); toast('saveFail'); }
}
async function copyYesterday() {
  try {
    const snap = await F.getDocs(taskCol(yesterday()));
    const have = new Set(tasks.map(t => t.ar));
    const rows = snap.docs.filter(d => d.id !== '_note').map(d => d.data()).filter(t => !have.has(t.ar)).sort((a, b) => a.createdAt - b.createdAt);
    if (!rows.length) { toast('nothingY'); return; }
    let i = 0;
    for (const t of rows) {
      await F.setDoc(F.doc(taskCol()), { ar: t.ar, am: t.am || '', noteAr: t.noteAr || '', noteAm: t.noteAm || '', done: false, doneAt: null, createdAt: Date.now() + i++ });
    }
    toast('copied');
  } catch (e) { console.warn(e); toast('saveFail'); }
}
function openSheet(titleKey, value, onSave) {
  $('#sheet-title').replaceChildren(bi(titleKey));
  const ta = $('#sheet-text'); ta.value = value || '';
  $('#sheet').hidden = false; ta.focus();
  $('#sheet-form').onsubmit = e => { e.preventDefault(); $('#sheet').hidden = true; onSave(ta.value.trim()); };
}
const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
function renderTasks() {
  const list = $('#task-list');
  list.replaceChildren(...tasks.map(t => {
    const li = el('li', 'task' + (t.done ? ' done' : ''));
    const c = el('button', 'check'); c.type = 'button'; c.innerHTML = CHECK;
    c.setAttribute('aria-pressed', String(!!t.done));
    c.setAttribute('aria-label', t.done ? 'تم الإنجاز · ተጠናቋል' : 'علامة الإنجاز · ተጠናቋል በል');
    if (role === 'maid') c.onclick = () => toggleDone(t); else c.disabled = true;
    const body = el('div');
    const txt = bi(null, t.ar, t.am || t.ar); txt.classList.add('txt');
    body.append(txt);
    if (t.noteAr) { const n = bi(null, t.noteAr, t.noteAm || t.noteAr); n.classList.add('note'); body.append(n); }
    if (t.done && t.doneAt) {
      const tm = bi(null, `${T.doneAt[0]} ${hhmm(t.doneAt)}`, `${T.doneAt[1]} ${hhmm(t.doneAt)}`); tm.classList.add('time'); body.append(tm);
    }
    li.append(c, body);
    if (role === 'mom') {
      const tools = el('div', 'tools');
      const mk = (key, cls, fn) => { const b = el('button', 'btn ' + cls); b.type = 'button'; b.append(bi(key)); b.onclick = fn; return b; };
      tools.append(
        mk('edit', 'soft', () => openSheet('edit', t.ar, async v => {
          if (!v || v === t.ar) return;
          try { await F.updateDoc(taskDoc(t.id), { ar: v, am: '' }); fillAm(t.id, 'am', v); } catch { toast('saveFail'); }
        })),
        mk('note', 'soft', () => openSheet('note', t.noteAr, async v => {
          if (v === (t.noteAr || '')) return;
          try { await F.updateDoc(taskDoc(t.id), { noteAr: v, noteAm: '' }); if (v) fillAm(t.id, 'noteAm', v); } catch { toast('saveFail'); }
        })),
        mk('del', 'danger', async () => { try { await F.deleteDoc(taskDoc(t.id)); } catch { toast('saveFail'); } }),
      );
      li.append(tools);
    }
    return li;
  }));
  $('#task-empty').hidden = tasks.length > 0;
  const done = tasks.filter(t => t.done).length;
  $('#prog-fill').style.width = tasks.length ? (100 * done / tasks.length) + '%' : '0';
  $('#prog-count').replaceChildren(bi(null, `أُنجز ${done} من ${tasks.length}`, `ከ${tasks.length} ውስጥ ${done} ተጠናቋል`));
  renderWa(); renderMail();
}
function renderWa() {
  const a = $('#btn-wa');
  const phone = (pub.maidPhone || '').replace(/\D/g, '');
  if (!phone) { a.removeAttribute('href'); return; }
  const lines = tasks.map((t, i) => `${i + 1}. ${t.am || t.ar}${t.noteAm ? `\n   (${t.noteAm})` : ''}`);
  const url = location.origin + location.pathname;
  const msg = `ሰላም 🌷\nየዛሬ ስራዎች (${day})፦\n\n${lines.join('\n')}${dayNote?.ar ? `\n\nማስታወሻ፦ ${dayNote.am || dayNote.ar}` : ''}\n\nመተግበሪያውን ለመክፈት፦\n${url}`;
  a.href = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}
function renderMail() {
  const a = $('#btn-mail'), to = pub.maidEmail || '';
  if (!to) { a.removeAttribute('href'); return; }
  const lines = tasks.map((t, i) => `${i + 1}. ${t.am || t.ar}${t.noteAm ? `\n   (${t.noteAm})` : ''}`);
  const url = location.origin + location.pathname;
  const body = `ሰላም 🌷\nየዛሬ ስራዎች (${day})፦\n\n${lines.join('\n')}${dayNote?.ar ? `\n\nማስታወሻ፦ ${dayNote.am || dayNote.ar}` : ''}\n\nመተግበሪያውን ለመክፈት፦\n${url}`;
  a.href = `mailto:${encodeURIComponent(to).replace('%40', '@')}?subject=${encodeURIComponent('የዛሬ ስራዎች · ' + day)}&body=${encodeURIComponent(body)}`;
}
function renderDate() {
  const d = new Date();
  let am;
  try { am = d.toLocaleDateString('am-ET-u-ca-gregory', { weekday: 'long', day: 'numeric', month: 'long' }); } catch { am = day; }
  $('#date-line').replaceChildren(bi(null, d.toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }), am));
}

/* ---------- الاشتراكات الفورية ---------- */
function stopMain() { subs.forEach(u => u()); subs = []; }
function startMain() {
  stopMain();
  day = today();
  role = me.role;
  document.body.classList.remove('mom', 'maid'); document.body.classList.add(role);
  if (!store.get('beit.ui')) ui = role === 'maid' ? 'am' : 'ar';
  applyUi();
  $('#who').replaceChildren(el('span', null, me.name));
  renderDate();
  const fail = e => console.warn('snapshot', e.code || e);
  subs.push(F.onSnapshot(F.query(taskCol(), F.orderBy('createdAt')), s => {
    const all = s.docs.map(d => ({ id: d.id, ...d.data() }));
    dayNote = all.find(t => t.id === '_note') || null;
    tasks = all.filter(t => t.id !== '_note'); renderTasks(); renderDayNote(); renderWa(); renderMail();
  }, fail));
  subs.push(F.onSnapshot(F.query(chatCol(), F.orderBy('ts'), F.limitToLast(60)), s => {
    chat = s.docs.map(d => ({ id: d.id, ...d.data() })); renderChat();
  }, fail));
  subs.push(F.onSnapshot(F.doc(db, 'config', 'public'), s => { pub = s.data() || {}; renderWa(); renderMail(); }, fail));
  subs.push(F.onSnapshot(F.doc(db, 'config', 'ai'), s => { ai = s.data() || {}; modelsP = null; }, fail));
}
// عند منتصف الليل نفتح قائمة اليوم الجديد
setInterval(() => { if (me?.status === 'approved' && today() !== day && !$('#v-main').hidden) startMain(); }, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && me?.status === 'approved' && today() !== day) startMain(); });

/* ---------- التوجيه ---------- */
function route() {
  if (location.hash === '#admin') { show('admin'); startAdmin(); return; }
  stopAdmin();
  if (!me) { show('login'); return; }
  if (me.status === 'approved') { show('main'); if (!subs.length) startMain(); return; }
  stopMain();
  $('#wait-icon').textContent = me.status === 'pending' ? '⏳' : '⛔';
  $('#wait-msg').replaceChildren(bi(me.status === 'pending' ? 'pending' : me.status === 'rejected' ? 'rejected' : 'revoked'));
  show('wait');
}

/* ---------- المشرف ---------- */
const EMAIL_RE = /^[^@\s\/]+@[^@\s\/]+\.[^@\s\/]+$/;
async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('beit:' + s));
  return Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join('');
}
function stopAdmin() { admSubs.forEach(u => u()); admSubs = []; }
let unlocked = false; // اللوحة تطلب البيانات في كل مرة تُفتح فيها الصفحة
async function startAdmin() {
  if (admSubs.length) return;
  if (!unlocked) { try { await F.deleteDoc(F.doc(db, 'admins', uid)); } catch { /* غير مسجل */ } }
  try { isAdmin = unlocked && (await F.getDoc(F.doc(db, 'admins', uid))).exists(); } catch { isAdmin = false; }
  $('#adm-gate').hidden = isAdmin; $('#adm-body').hidden = !isAdmin;
  if (!isAdmin) return;
  admSubs.push(F.onSnapshot(F.collection(db, 'devices'), s => renderDevices(s.docs.map(d => ({ id: d.id, ...d.data() })))));
  admSubs.push(F.onSnapshot(F.collection(db, 'invites'), s => {
    $('#inv-list').replaceChildren(...s.docs.map(d => {
      const li = el('li', 'dev'), head = el('div');
      head.append(el('span', 'name', d.id + ' '), el('span', 'pill ok', ROLE_AR[d.data().role] || ''));
      const b = el('button', 'btn danger', 'حذف'); b.type = 'button';
      b.onclick = () => F.deleteDoc(F.doc(db, 'invites', d.id)).catch(() => toast(null, 'تعذر الحذف'));
      const acts = el('div', 'acts'); acts.append(b); li.append(head, acts); return li;
    }));
  }, () => {}));
  admSubs.push(F.onSnapshot(F.doc(db, 'config', 'public'), s => { $('#in-phone').value = s.data()?.maidPhone || ''; $('#in-mail').value = s.data()?.maidEmail || ''; if (s.data()?.joinSet && $('#join-state')) $('#join-state').textContent = 'رمز الدخول محدد ✓. اكتب رمزاً جديداً لتغييره.'; }));
  admSubs.push(F.onSnapshot(F.doc(db, 'config', 'ai'), s => {
    ai = s.data() || {}; modelsP = null;
    $('#key-state').textContent = ai.geminiKey ? 'المفتاح محفوظ ✓ (ينتهي بـ ' + ai.geminiKey.slice(-4) + ')' : 'لم يُحفظ مفتاح بعد. الترجمة والصوت لا يعملان بدونه.';
  }));
}
const ROLE_AR = { mom: 'الوالدة', maid: 'مساعدة البيت' };
const STATUS = { pending: ['بانتظار الموافقة', ''], approved: ['مسموح', 'ok'], rejected: ['مرفوض', 'no'], revoked: ['ملغى', 'no'] };
function renderDevices(devs) {
  devs.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  const setStatus = (d, status) => F.updateDoc(F.doc(db, 'devices', d.id), { status }).then(() => {
    if (status === 'approved' && d.role === 'maid' && d.email) return F.setDoc(F.doc(db, 'config', 'public'), { maidEmail: d.email }, { merge: true });
  }).catch(() => toast(null, 'تعذر التعديل'));
  const row = d => {
    const li = el('li', 'dev');
    const head = el('div');
    head.append(el('span', 'name', d.name + ' '), el('span', 'pill ' + STATUS[d.status][1], STATUS[d.status][0]));
    li.append(head, el('div', 'sub', d.email || ''), el('div', 'sub', `${ROLE_AR[d.role] || d.role} · ${new Date(d.createdAt || 0).toLocaleString('ar-SA-u-ca-gregory-nu-latn')}${d.id === uid ? ' · هذا الجهاز' : ''}`));
    const acts = el('div', 'row');
    const mk = (label, cls, fn) => { const b = el('button', 'btn ' + cls, label); b.type = 'button'; b.onclick = fn; acts.append(b); };
    if (d.status === 'pending') { mk('قبول', 'primary', () => setStatus(d, 'approved')); mk('رفض', 'danger', () => setStatus(d, 'rejected')); }
    else if (d.status === 'approved') mk('إلغاء الدخول', 'danger', () => setStatus(d, 'revoked'));
    else {
      mk('السماح', 'soft', () => setStatus(d, 'approved'));
      mk('حذف', 'danger', () => F.deleteDoc(F.doc(db, 'devices', d.id)).catch(() => toast(null, 'تعذر الحذف')));
    }
    li.append(acts);
    return li;
  };
  const pend = devs.filter(d => d.status === 'pending'), rest = devs.filter(d => d.status !== 'pending');
  $('#adm-pending').replaceChildren(...pend.map(row)); $('#adm-pending-empty').hidden = pend.length > 0;
  $('#adm-devices').replaceChildren(...rest.map(row)); $('#adm-devices-empty').hidden = rest.length > 0;
}
function wireAdmin() {
  let step = 1;
  const STEPS = ['البريد', 'الرمز', 'كلمة المرور'];
  const showStep = n => {
    step = n;
    document.querySelectorAll('#pin-form [data-step]').forEach(d => { d.hidden = Number(d.dataset.step) !== n; });
    $('#pin-step').textContent = `الخطوة ${n} من 3: ${STEPS[n - 1]}`;
    $('#pin-next').textContent = n === 3 ? 'دخول' : 'التالي';
    $('#pin-form [data-step="' + n + '"] input').focus();
  };
  $('#pin-form').onsubmit = async e => {
    e.preventDefault();
    const email = $('#in-aemail').value.trim().toLowerCase(), pin = $('#in-pin').value.trim(), pass = $('#in-apass').value, err = $('#pin-err');
    const bad = t => { err.textContent = t; err.hidden = false; };
    err.hidden = true;
    if (step === 1) { if (!EMAIL_RE.test(email)) return bad('اكتب بريدك صحيحاً'); return showStep(2); }
    if (step === 2) { if (pin.length < 6) return bad('الرمز 6 خانات على الأقل'); return showStep(3); }
    if (pass.length < 8) return bad('كلمة المرور 8 خانات على الأقل');
    const pinHash = await sha(email + '|' + pin + '|' + pass);
    const mine = F.doc(db, 'admins', uid), cfg = F.doc(db, 'config', 'admin');
    const tryIn = h => F.setDoc(mine, { pinHash: h, at: Date.now() }).then(() => true, () => false);
    unlocked = true; // قبل الكتابة حتى لا يُحذف التسجيل عند وصول التحديث
    if (!(await tryIn(pinHash))) {
      if (await tryIn(await sha(email + '|' + pin)) || await tryIn(await sha(pin))) {
        // دخول قديم بلا كلمة مرور: نربطه بالثلاثة من الآن
        try { await F.updateDoc(cfg, { pinHash }); } catch { /* يبقى القديم */ }
      } else {
        // لا يوجد شيء محفوظ بعد: أول من يفتح اللوحة يحدد بياناته
        try { await F.setDoc(cfg, { pinHash }); if (!(await tryIn(pinHash))) throw 0; }
        catch { unlocked = false; $('#in-pin').value = ''; $('#in-apass').value = ''; showStep(1); return bad('البيانات غير صحيحة'); }
      }
    }
    $('#in-pin').value = ''; $('#in-apass').value = ''; showStep(1);
    stopAdmin(); startAdmin();
  };
  $('#inv-form').onsubmit = async e => {
    e.preventDefault();
    const email = $('#in-iemail').value.trim().toLowerCase(), code = $('#in-icode').value.trim(), role = $('#in-irole').value;
    if (!EMAIL_RE.test(email)) { toast(null, 'اكتب البريد صحيحاً'); return; }
    if (code.length < 4) { toast(null, 'الرمز 4 خانات على الأقل'); return; }
    try {
      await F.setDoc(F.doc(db, 'invites', email), { codeHash: await sha(email + '|' + code), role, at: Date.now() });
      $('#in-iemail').value = ''; $('#in-icode').value = ''; toast(null, 'تمت الإضافة');
    } catch { toast(null, 'تعذر الحفظ. هل نشرت القواعد الجديدة؟'); }
  };
  $('#mail-form').onsubmit = async e => {
    e.preventDefault();
    try { await F.setDoc(F.doc(db, 'config', 'public'), { maidEmail: $('#in-mail').value.trim().toLowerCase() }, { merge: true }); toast(null, 'تم حفظ البريد'); }
    catch { toast(null, 'تعذر الحفظ'); }
  };
  $('#phone-form').onsubmit = async e => {
    e.preventDefault();
    let p = $('#in-phone').value.replace(/\D/g, '').replace(/^00/, '');
    if (/^05\d{8}$/.test(p)) p = '966' + p.slice(1);
    try { await F.setDoc(F.doc(db, 'config', 'public'), { maidPhone: p }, { merge: true }); toast(null, 'تم حفظ الرقم'); }
    catch { toast(null, 'تعذر الحفظ'); }
  };
  $('#key-form').onsubmit = async e => {
    e.preventDefault();
    const k = $('#in-key').value.replace(/[^\x21-\x7E]/g, ''); if (!k) return;
    try { await F.setDoc(F.doc(db, 'config', 'ai'), { geminiKey: k }, { merge: true }); $('#in-key').value = ''; toast(null, 'تم حفظ المفتاح'); }
    catch { toast(null, 'تعذر الحفظ'); }
  };
  $('#btn-test').onclick = async () => {
    const out = $('#test-out'); out.hidden = false; out.textContent = 'جاري الاختبار…';
    let step = 'قراءة قائمة النماذج';
    onTry = m => { out.textContent += `\n… جاري المحاولة: ${m}`; };
    try {
      const m = await models();
      out.textContent = `نماذج الترجمة: ${m.texts.join('، ')}\nنموذج النطق: ${m.tts || 'غير متوفر'}\n`;
      step = 'الترجمة إلى الأمهرية';
      const am = await translate('لو سمحتي نظفي المطبخ اليوم', 'ar');
      out.textContent += `\nعربي ← أمهري: ${am}`;
      step = 'الترجمة إلى العربية';
      const ar = await translate(am, 'am');
      out.textContent += `\nأمهري ← عربي: ${ar}\n\nالآن تسمع النطق بالأمهرية…`;
      await speak(am, 'am');
    } catch (e) { out.textContent += `\n\nفشل عند: ${step}\n` + (e.message === 'nokey' ? 'احفظ المفتاح أولاً' : e.message); }
    onTry = null;
  };
  $('#newpin-form').onsubmit = async e => {
    e.preventDefault();
    const pin = $('#in-newpin').value.trim(), email = $('#in-newemail').value.trim().toLowerCase(), pass = $('#in-newpass').value;
    if (!EMAIL_RE.test(email)) { toast(null, 'اكتب البريد صحيحاً'); return; }
    if (pin.length < 6) { toast(null, 'الرمز 6 خانات على الأقل'); return; }
    if (pass.length < 8) { toast(null, 'كلمة المرور 8 خانات على الأقل'); return; }
    try { await F.updateDoc(F.doc(db, 'config', 'admin'), { pinHash: await sha(email + '|' + pin + '|' + pass) }); $('#in-newpin').value = ''; $('#in-newpass').value = ''; toast(null, 'تم التغيير'); }
    catch { toast(null, 'تعذر تغيير الرمز'); }
  };
  $('#btn-adm-out').onclick = async () => {
    try { await F.deleteDoc(F.doc(db, 'admins', uid)); } catch { /* غير مسجل */ }
    stopAdmin(); isAdmin = false; unlocked = false; startAdmin();
  };
}

/* ---------- ربط الأزرار ---------- */
function wire() {
  let picked = null;
  document.querySelectorAll('.role').forEach(b => {
    b.onclick = () => { picked = b.dataset.role; document.querySelectorAll('.role').forEach(x => x.setAttribute('aria-pressed', String(x === b))); };
  });
  $('#btn-request').onclick = async () => {
    const email = $('#in-email').value.trim().toLowerCase(), code = $('#in-code').value.trim(), err = $('#login-err');
    const fail = key => { err.replaceChildren(bi(key)); err.hidden = false; };
    err.hidden = true;
    if (!EMAIL_RE.test(email)) return fail('needEmail');
    if (!code) return fail('needCode');
    if (!picked) return fail('needRole');
    // القواعد ترفض الطلب إذا لم يطابق الرمز ما حدده المشرف
    try {
      await F.setDoc(F.doc(db, 'devices', uid), {
        email, name: email.split('@')[0].slice(0, 40), role: picked, status: 'pending', codeHash: await sha(email + '|' + code), createdAt: Date.now(),
      });
    } catch (e) { console.warn(e); fail('badCode'); }
  };
  document.querySelectorAll('#lang-sw button').forEach(b => { b.onclick = () => setUi(b.dataset.ui); });
  applyUi(); addEventListener('hashchange', applyUi);
  const sel = $('#sel-lang') || document.createElement('select');
  const paint = () => {
    $('#mic-am .mic-name').textContent = lang2.native || lang2.name;
    $('#mic-am .mic-sub').textContent = lang2.ar || lang2.name;
  };
  for (const [code, name, native, ar] of LANGS) sel.append(new Option(`${ar} · ${native}`, code));
  sel.append(new Option('لغة أخرى… · Other', '_other'));
  if (lang2.custom) sel.add(new Option(lang2.name, lang2.code), 0);
  sel.value = lang2.code; paint();
  sel.onchange = () => {
    if (sel.value === '_other') {
      const n = (prompt('اكتب اسم اللغة (يفضل بالإنجليزية)، مثل: Sinhala') || '').trim().slice(0, 40);
      if (!n) { sel.value = lang2.code; return; }
      lang2 = { code: 'x-' + n.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name: n, native: n, ar: n, custom: true };
      sel.add(new Option(n, lang2.code), 0);
    } else {
      const [code, name, native, ar] = LANGS.find(l => l[0] === sel.value);
      lang2 = { code, name, native, ar };
    }
    sel.value = lang2.code; store.set('beit.lang2', JSON.stringify(lang2)); audioCache.clear(); paint();
  };
  for (const lang of ['ar', 'am']) {
    const btn = $('#mic-' + lang);
    btn.onclick = async () => {
      const r = await hear(lang, btn, t => renderLive(t, lang), true);
      if (r) sayText(lang, r.text, r.translation);
    };
  }
  $('#btn-replay').onclick = () => {
    const last = chat[chat.length - 1];
    if (last) speak(last.tr, other(last.lang));
  };
  $('#type-form').onsubmit = e => {
    e.preventDefault();
    const inp = $('#in-say'), text = inp.value.trim();
    if (!text) return;
    inp.value = '';
    sayText(role === 'maid' ? 'am' : 'ar', text);
  };
  $('#add-form').onsubmit = e => { e.preventDefault(); const i = $('#in-task'); addTask(i.value); i.value = ''; };
  $('#mic-task').onclick = async () => {
    const i = $('#in-task');
    const r = await hear('ar', $('#mic-task'), t => { i.value = t; }, false);
    if (r) i.value = r.text;
  };
  $('#mic-task-big').onclick = async () => {
    const i = $('#in-task');
    const r = await hear('ar', $('#mic-task-big'), t => { i.value = t; }, false);
    if (r && r.text) { i.value = ''; addTask(r.text); }
  };
  $('#mic-dnote').onclick = async () => {
    const i = $('#in-dnote'), before = i.value.trim();
    const r = await hear('ar', $('#mic-dnote'), t => { i.value = (before ? before + '\n' : '') + t; }, false);
    if (r && r.text) { i.value = (before ? before + '\n' : '') + r.text; saveDayNote(i.value); }
  };
  $('#dnote-form').onsubmit = e => { e.preventDefault(); saveDayNote($('#in-dnote').value); };
  $('#btn-logout').onclick = async () => {
    if (!confirm('هذا الجهاز لن يبقى مسجلاً كوالدة أو مساعدة. متأكد؟')) return;
    try { stopMain(); stopAdmin(); await F.deleteDoc(F.doc(db, 'devices', uid)).catch(() => {}); await authM.signOut(auth); } catch (e) { console.warn(e); }
    location.reload();
  };
  $('#btn-copy').onclick = copyYesterday;
  $('#btn-wa').onclick = e => { if (!$('#btn-wa').hasAttribute('href')) { e.preventDefault(); toast('noPhone'); } };
  $('#sheet-cancel').onclick = () => { $('#sheet').hidden = true; };
  wireAdmin();
  addEventListener('hashchange', route);
}

/* ---------- التشغيل ---------- */
async function boot() {
  fillStatic();
  if (!firebaseConfig) { show('setup'); return; }
  try {
    const [appM, authMod, fsM] = await Promise.all([
      import(FB + 'firebase-app.js'), import(FB + 'firebase-auth.js'), import(FB + 'firebase-firestore.js'),
    ]);
    F = fsM; authM = authMod;
    const app = appM.initializeApp(firebaseConfig);
    db = fsM.getFirestore(app);
    auth = authM.getAuth(app);
    // دخول مجهول: هوية دائمة للجهاز بدون كلمة مرور أو رمز تحقق
    await auth.authStateReady();
    uid = (auth.currentUser || (await authM.signInAnonymously(auth)).user).uid;
    wire();
    F.onSnapshot(F.doc(db, 'devices', uid), s => { me = s.exists() ? s.data() : null; route(); },
      e => { console.warn(e); me = null; route(); });
  } catch (e) {
    console.error(e);
    show('setup');
    $('#v-setup p').textContent = 'تعذر الاتصال بقاعدة البيانات. تأكد من الإنترنت ومن إعداد Firebase ثم حدّث الصفحة.';
  }
}
boot();
