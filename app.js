(() => {
  "use strict";

  const STORAGE_KEY = "med_exam_cluster1_progress_v1";
  const THEME_KEY = "med_exam_theme_v1";
  const TOPBAR_HIDDEN_KEY = "med_exam_topbar_hidden_v1";
  const SIM_HIDE_TIMER_KEY = "med_exam_sim_hide_timer_v1";
  const SIM_CONTINUOUS_VIEW_KEY = "med_exam_sim_continuous_v1";
  const PRACTICE_CONTINUOUS_VIEW_KEY = "med_exam_practice_continuous_v1";
  const PRACTICE_CONTINUOUS_PAGE_SIZE = 20;
  const IDENTITY_KEY = "med_exam_user_identity_v1";
  const DEVICE_ID_KEY = "med_exam_device_id_v1";
  const ONBOARDING_SEEN_KEY = "med_exam_onboarding_v1_seen";
  const SYNC_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const SYNC_CODE_REGEX = /^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{12}$/;
  const COMMUNITY_NOTES_CACHE_KEY = "med_exam_community_notes_cache_v1";
  const COMMUNITY_NOTE_REPLIES_CACHE_KEY = "med_exam_community_note_replies_cache_v1";
  const COMMUNITY_PROBLEMS_CACHE_KEY = "med_exam_community_problems_cache_v1";
  const COMMUNITY_PROBLEM_FLAGS_CACHE_KEY = "med_exam_community_problem_flags_cache_v1";
  const QUESTION_OVERRIDES_CACHE_KEY = "med_exam_question_overrides_cache_v1";
  const TAKEN_NAMES_CACHE_KEY = "med_exam_taken_names_cache_v1";
  const CUSTOM_IDENTITIES_CACHE_KEY = "med_exam_custom_identities_cache_v1";
  const ADMIN_TOKEN_LOCAL_KEY = "med_exam_admin_token_v1";
  const ADMIN_TOKEN_SESSION_KEY = "med_exam_admin_token_session_v1";
  const SITE_ANNOUNCEMENT_DISMISSED_KEY = "med_exam_dismissed_announcement_v1";
  const WISDOM_PREFS_KEY = "med_exam_wisdom_prefs_v1";
  const WISDOM_RENDER_CHUNK = 40;
  const CLOUD_API_OVERRIDE_KEY = "med_exam_cloud_api_override_v1";
  const DEFAULT_CLOUD_API_BASE = "https://mikbatz1-api.mikbatz1-tal.workers.dev";
  const CLOUD_API_BASE = resolveCloudApiBase();
  const HEBREW_LETTERS = ["א", "ב", "ג", "ד", "ה", "ו"];

  // PayBox donation config:
  // To publish, paste your PayBox group URL into payboxUrl and change enabled to true.
  // Preview anytime before publishing by appending ?support=preview to the page URL.
  const PAYBOX_DONATION_CONFIG = {
    enabled: true,
    payboxUrl: "https://links.payboxapp.com/CntSdEQfn8b",
    subtitle:
      "האתר חינמי ויישאר פתוח לכולם. אם התרגול עזר לך ומתחשק לך להשתתף סמלית בהוצאות התחזוקה והפיתוח — תודה מכל הלב!",
    note: "התרומה היא וולונטרית לחלוטין ומתבצעת ישירות דרך PayBox ללא שמירת פרטי תשלום באתר.",
  };

  function resolveCloudApiBase() {
    try {
      const params = new URLSearchParams(window.location.search);
      const apiParam = params.get("api");
      if (apiParam) {
        const clean = apiParam.replace(/\/+$/, "");
        sessionStorage.setItem(CLOUD_API_OVERRIDE_KEY, clean);
        params.delete("api");
        const qs = params.toString();
        const nextUrl = window.location.pathname + (qs ? `?${qs}` : "") + window.location.hash;
        history.replaceState(null, "", nextUrl);
        return clean;
      }
      const savedOverride = sessionStorage.getItem(CLOUD_API_OVERRIDE_KEY);
      if (savedOverride) return savedOverride.replace(/\/+$/, "");
    } catch {}
    if (typeof window.CLOUD_API_BASE === "string" && window.CLOUD_API_BASE.trim()) {
      return window.CLOUD_API_BASE.trim().replace(/\/+$/, "");
    }
    return DEFAULT_CLOUD_API_BASE.replace(/\/+$/, "");
  }

  function isCloudApiConfigured() {
    return Boolean(CLOUD_API_BASE && !CLOUD_API_BASE.includes("REPLACE_WITH_SUBDOMAIN"));
  }

  const PROBLEM_TYPES = {
    question_issue: {
      id: "question_issue",
      label: "בעיה בשאלה",
      emoji: "❓",
      detailLabel: "מה בדיוק הבעיה בשאלה?",
      placeholder: "פרט מה לא תקין בניסוח השאלה, בנתונים או בתמונה...",
      requireDetail: true,
    },
    distractor_issue: {
      id: "distractor_issue",
      label: "בעיה במסיחים",
      emoji: "🔀",
      detailLabel: "איזה מסיח ולמה?",
      placeholder: "ציין איזה מסיח בעייתי (למשל מסיח ב׳ / ג׳) ומדוע...",
      requireDetail: true,
    },
    out_of_material: {
      id: "out_of_material",
      label: "שאלה שלא בחומר",
      emoji: "📚",
      detailLabel: "פירוט נוסף (רשות):",
      placeholder: "למשל: ירד מהמיקוד / לא נלמד השנה (לא חובה למלא)...",
      requireDetail: false,
    },
  };

  // 200 unique identities across 8 categories (4 x 30 + 4 x 20)
  const IDENTITY_CATALOG = [
    // פירות (1-30)
    { name: "תפוח", emoji: "🍎", category: "פירות" },
    { name: "מנגו", emoji: "🥭", category: "פירות" },
    { name: "תות", emoji: "🍓", category: "פירות" },
    { name: "אננס", emoji: "🍍", category: "פירות" },
    { name: "אבטיח", emoji: "🍉", category: "פירות" },
    { name: "אפרסק", emoji: "🍑", category: "פירות" },
    { name: "דובדבן", emoji: "🍒", category: "פירות" },
    { name: "קיווי", emoji: "🥝", category: "פירות" },
    { name: "בננה", emoji: "🍌", category: "פירות" },
    { name: "ענבים", emoji: "🍇", category: "פירות" },
    { name: "אגס", emoji: "🍐", category: "פירות" },
    { name: "תפוז", emoji: "🍊", category: "פירות" },
    { name: "לימון", emoji: "🍋", category: "פירות" },
    { name: "אוכמניות", emoji: "🫐", category: "פירות" },
    { name: "קוקוס", emoji: "🥥", category: "פירות" },
    { name: "מלון", emoji: "🍈", category: "פירות" },
    { name: "רימון", emoji: "🍎", category: "פירות" },
    { name: "ליצ'י", emoji: "🍒", category: "פירות" },
    { name: "פסיפלורה", emoji: "🥭", category: "פירות" },
    { name: "שזיף", emoji: "🍑", category: "פירות" },
    { name: "קלמנטינה", emoji: "🍊", category: "פירות" },
    { name: "גויאבה", emoji: "🍈", category: "פירות" },
    { name: "סברס", emoji: "🌵", category: "פירות" },
    { name: "תמר", emoji: "🌴", category: "פירות" },
    { name: "משמש", emoji: "🍑", category: "פירות" },
    { name: "אשכולית", emoji: "🍊", category: "פירות" },
    { name: "נקטרינה", emoji: "🍑", category: "פירות" },
    { name: "פומלה", emoji: "🍈", category: "פירות" },
    { name: "פטל", emoji: "🍓", category: "פירות" },
    { name: "פפאיה", emoji: "🥭", category: "פירות" },
    // ירקות (31-60)
    { name: "עגבנייה", emoji: "🍅", category: "ירקות" },
    { name: "מלפפון", emoji: "🥒", category: "ירקות" },
    { name: "גזר", emoji: "🥕", category: "ירקות" },
    { name: "אבוקדו", emoji: "🥑", category: "ירקות" },
    { name: "ברוקולי", emoji: "🥦", category: "ירקות" },
    { name: "חציל", emoji: "🍆", category: "ירקות" },
    { name: "תירס", emoji: "🌽", category: "ירקות" },
    { name: "פלפל חריף", emoji: "🌶️", category: "ירקות" },
    { name: "גמבה", emoji: "🫑", category: "ירקות" },
    { name: "שום", emoji: "🧄", category: "ירקות" },
    { name: "בצל", emoji: "🧅", category: "ירקות" },
    { name: "תפוח אדמה", emoji: "🥔", category: "ירקות" },
    { name: "בטטה", emoji: "🍠", category: "ירקות" },
    { name: "חסה", emoji: "🥬", category: "ירקות" },
    { name: "פטרייה", emoji: "🍄", category: "ירקות" },
    { name: "דלעת", emoji: "🎃", category: "ירקות" },
    { name: "קישוא", emoji: "🥒", category: "ירקות" },
    { name: "כרובית", emoji: "🥦", category: "ירקות" },
    { name: "תרד", emoji: "🥬", category: "ירקות" },
    { name: "ג'ינג'ר", emoji: "🫚", category: "ירקות" },
    { name: "אפונה", emoji: "🫛", category: "ירקות" },
    { name: "קולורבי", emoji: "🥗", category: "ירקות" },
    { name: "סלרי", emoji: "🌿", category: "ירקות" },
    { name: "זית", emoji: "🫒", category: "ירקות" },
    { name: "צנונית", emoji: "🥕", category: "ירקות" },
    { name: "כרוב", emoji: "🥬", category: "ירקות" },
    { name: "סלק", emoji: "🍠", category: "ירקות" },
    { name: "אספרגוס", emoji: "🌿", category: "ירקות" },
    { name: "ארטישוק", emoji: "🥗", category: "ירקות" },
    { name: "שומר", emoji: "🌿", category: "ירקות" },
    // כלי מטבח (61-90)
    { name: "מצקת", emoji: "🥄", category: "כלי מטבח" },
    { name: "מחבת", emoji: "🍳", category: "כלי מטבח" },
    { name: "סיר", emoji: "🍲", category: "כלי מטבח" },
    { name: "קערה", emoji: "🥣", category: "כלי מטבח" },
    { name: "מזלג", emoji: "🍴", category: "כלי מטבח" },
    { name: "כף", emoji: "🥄", category: "כלי מטבח" },
    { name: "סכין שף", emoji: "🔪", category: "כלי מטבח" },
    { name: "צ'ופסטיקס", emoji: "🥢", category: "כלי מטבח" },
    { name: "פינג'אן", emoji: "☕", category: "כלי מטבח" },
    { name: "קומקום", emoji: "🫖", category: "כלי מטבח" },
    { name: "תבנית אפייה", emoji: "🧁", category: "כלי מטבח" },
    { name: "מערוך", emoji: "🥖", category: "כלי מטבח" },
    { name: "פומפייה", emoji: "🧀", category: "כלי מטבח" },
    { name: "מסננת", emoji: "🥗", category: "כלי מטבח" },
    { name: "מרית", emoji: "🥞", category: "כלי מטבח" },
    { name: "מטרפה", emoji: "🥚", category: "כלי מטבח" },
    { name: "כותש שום", emoji: "🧄", category: "כלי מטבח" },
    { name: "קולפן", emoji: "🥔", category: "כלי מטבח" },
    { name: "קרש חיתוך", emoji: "🪵", category: "כלי מטבח" },
    { name: "פותחן", emoji: "🥫", category: "כלי מטבח" },
    { name: "משקל מטבח", emoji: "⚖️", category: "כלי מטבח" },
    { name: "צנצנת", emoji: "🫙", category: "כלי מטבח" },
    { name: "צלחת", emoji: "🍽️", category: "כלי מטבח" },
    { name: "כוס מדידה", emoji: "🥛", category: "כלי מטבח" },
    { name: "מבער", emoji: "🔥", category: "כלי מטבח" },
    { name: "טוסטר", emoji: "🍞", category: "כלי מטבח" },
    { name: "בלנדר", emoji: "🥤", category: "כלי מטבח" },
    { name: "מלקחיים", emoji: "🥢", category: "כלי מטבח" },
    { name: "כף עץ", emoji: "🥄", category: "כלי מטבח" },
    { name: "מיקסר", emoji: "🧁", category: "כלי מטבח" },
    // תנ"ך (91-120)
    { name: "משה", emoji: "📜", category: "תנ\"ך" },
    { name: "דוד", emoji: "👑", category: "תנ\"ך" },
    { name: "שלמה", emoji: "🦁", category: "תנ\"ך" },
    { name: "דבורה", emoji: "⚖️", category: "תנ\"ך" },
    { name: "אסתר", emoji: "👑", category: "תנ\"ך" },
    { name: "רות", emoji: "🌾", category: "תנ\"ך" },
    { name: "יהושע", emoji: "🎺", category: "תנ\"ך" },
    { name: "אליהו", emoji: "🔥", category: "תנ\"ך" },
    { name: "יונה", emoji: "🕊️", category: "תנ\"ך" },
    { name: "שמשון", emoji: "💪", category: "תנ\"ך" },
    { name: "שמואל", emoji: "🏺", category: "תנ\"ך" },
    { name: "מרים", emoji: "🌿", category: "תנ\"ך" },
    { name: "אברהם", emoji: "⛺", category: "תנ\"ך" },
    { name: "שרה", emoji: "🌟", category: "תנ\"ך" },
    { name: "יעקב", emoji: "🐑", category: "תנ\"ך" },
    { name: "רחל", emoji: "🌸", category: "תנ\"ך" },
    { name: "רבקה", emoji: "💧", category: "תנ\"ך" },
    { name: "לאה", emoji: "🌾", category: "תנ\"ך" },
    { name: "יוסף", emoji: "🧥", category: "תנ\"ך" },
    { name: "יהונתן", emoji: "🏹", category: "תנ\"ך" },
    { name: "דניאל", emoji: "🦁", category: "תנ\"ך" },
    { name: "גדעון", emoji: "📯", category: "תנ\"ך" },
    { name: "חזקיהו", emoji: "👑", category: "תנ\"ך" },
    { name: "אביגיל", emoji: "🎶", category: "תנ\"ך" },
    { name: "יעל", emoji: "🛡️", category: "תנ\"ך" },
    { name: "יצחק", emoji: "⛰️", category: "תנ\"ך" },
    { name: "אהרן", emoji: "🕯️", category: "תנ\"ך" },
    { name: "נח", emoji: "🌈", category: "תנ\"ך" },
    { name: "שאול", emoji: "👑", category: "תנ\"ך" },
    { name: "ישעיהו", emoji: "📜", category: "תנ\"ך" },
    // קטניות (121-140)
    { name: "חומוס", emoji: "🧆", category: "קטניות" },
    { name: "עדשים אדומות", emoji: "🫘", category: "קטניות" },
    { name: "עדשים ירוקות", emoji: "🫘", category: "קטניות" },
    { name: "עדשים שחורות", emoji: "🫘", category: "קטניות" },
    { name: "עדשים חומות", emoji: "🫘", category: "קטניות" },
    { name: "שעועית לבנה", emoji: "🫘", category: "קטניות" },
    { name: "שעועית אדומה", emoji: "🫘", category: "קטניות" },
    { name: "שעועית שחורה", emoji: "🫘", category: "קטניות" },
    { name: "שעועית ירוקה", emoji: "🫛", category: "קטניות" },
    { name: "שעועית צהובה", emoji: "🫛", category: "קטניות" },
    { name: "שעועית מנומרת", emoji: "🫘", category: "קטניות" },
    { name: "שעועית לימה", emoji: "🫘", category: "קטניות" },
    { name: "פול", emoji: "🫘", category: "קטניות" },
    { name: "פולי סויה", emoji: "🫛", category: "קטניות" },
    { name: "אדממה", emoji: "🫛", category: "קטניות" },
    { name: "תורמוס", emoji: "🫘", category: "קטניות" },
    { name: "מש", emoji: "🫛", category: "קטניות" },
    { name: "לוביה", emoji: "🫘", category: "קטניות" },
    { name: "אזוקי", emoji: "🫘", category: "קטניות" },
    { name: "בוטן", emoji: "🥜", category: "קטניות" },
    // דגנים (141-160)
    { name: "חיטה", emoji: "🌾", category: "דגנים" },
    { name: "שעורה", emoji: "🌾", category: "דגנים" },
    { name: "שיבולת שועל", emoji: "🥣", category: "דגנים" },
    { name: "שיפון", emoji: "🍞", category: "דגנים" },
    { name: "כוסמין", emoji: "🌾", category: "דגנים" },
    { name: "אורז", emoji: "🍚", category: "דגנים" },
    { name: "אורז מלא", emoji: "🍚", category: "דגנים" },
    { name: "אורז בר", emoji: "🌾", category: "דגנים" },
    { name: "קינואה", emoji: "🥣", category: "דגנים" },
    { name: "כוסמת", emoji: "🌾", category: "דגנים" },
    { name: "דוחן", emoji: "🌾", category: "דגנים" },
    { name: "סורגום", emoji: "🌾", category: "דגנים" },
    { name: "אמרנט", emoji: "🌾", category: "דגנים" },
    { name: "טף", emoji: "🌾", category: "דגנים" },
    { name: "קמוט", emoji: "🌾", category: "דגנים" },
    { name: "בורגול", emoji: "🥣", category: "דגנים" },
    { name: "פריקה", emoji: "🌾", category: "דגנים" },
    { name: "גריסים", emoji: "🥣", category: "דגנים" },
    { name: "סולת", emoji: "🥣", category: "דגנים" },
    { name: "קוסקוס", emoji: "🍲", category: "דגנים" },
    // כלי אחסון (161-180)
    { name: "קופסה", emoji: "📦", category: "כלי אחסון" },
    { name: "קופסת אוכל", emoji: "🍱", category: "כלי אחסון" },
    { name: "קופסת פח", emoji: "🥫", category: "כלי אחסון" },
    { name: "טאפרוור", emoji: "🥡", category: "כלי אחסון" },
    { name: "ארגז", emoji: "📦", category: "כלי אחסון" },
    { name: "ארגונית", emoji: "🗂️", category: "כלי אחסון" },
    { name: "סלסילה", emoji: "🧺", category: "כלי אחסון" },
    { name: "מגירה", emoji: "🗄️", category: "כלי אחסון" },
    { name: "ארון", emoji: "🗄️", category: "כלי אחסון" },
    { name: "תיבה", emoji: "🧰", category: "כלי אחסון" },
    { name: "צידנית", emoji: "🧊", category: "כלי אחסון" },
    { name: "תרמוס", emoji: "🫖", category: "כלי אחסון" },
    { name: "בקבוק", emoji: "🍾", category: "כלי אחסון" },
    { name: "מימייה", emoji: "🍶", category: "כלי אחסון" },
    { name: "כד", emoji: "🏺", category: "כלי אחסון" },
    { name: "דלי", emoji: "🪣", category: "כלי אחסון" },
    { name: "חבית", emoji: "🛢️", category: "כלי אחסון" },
    { name: "שק", emoji: "🛍️", category: "כלי אחסון" },
    { name: "שקית ואקום", emoji: "🛍️", category: "כלי אחסון" },
    { name: "מזוודה", emoji: "🧳", category: "כלי אחסון" },
    // בדים (181-200)
    { name: "כותנה", emoji: "☁️", category: "בדים" },
    { name: "פשתן", emoji: "🧵", category: "בדים" },
    { name: "משי", emoji: "🎀", category: "בדים" },
    { name: "צמר", emoji: "🐑", category: "בדים" },
    { name: "קשמיר", emoji: "🧶", category: "בדים" },
    { name: "קטיפה", emoji: "🧣", category: "בדים" },
    { name: "סאטן", emoji: "✨", category: "בדים" },
    { name: "תחרה", emoji: "🕸️", category: "בדים" },
    { name: "ג'ינס", emoji: "👖", category: "בדים" },
    { name: "קורדרוי", emoji: "👖", category: "בדים" },
    { name: "פליז", emoji: "🧥", category: "בדים" },
    { name: "פלנל", emoji: "🧣", category: "בדים" },
    { name: "טוויד", emoji: "🧥", category: "בדים" },
    { name: "טריקו", emoji: "👕", category: "בדים" },
    { name: "ליקרה", emoji: "🩳", category: "בדים" },
    { name: "זמש", emoji: "🥾", category: "בדים" },
    { name: "לבד", emoji: "🧶", category: "בדים" },
    { name: "טול", emoji: "🩰", category: "בדים" },
    { name: "אורגנזה", emoji: "🎀", category: "בדים" },
    { name: "קנבס", emoji: "🖼️", category: "בדים" },
  ];

  const DATA = window.EXAM_DATA;
  if (!DATA || !Array.isArray(DATA.questions)) {
    document.body.innerHTML = "<h2 style='padding:40px;text-align:center'>שגיאה בטעינת questions_data.js</h2>";
    return;
  }

  const RAW_QUESTIONS = DATA.questions;
  const RAW_Q_MAP = new Map(RAW_QUESTIONS.map((q) => [q.id, q]));
  const EXAMS = (DATA.exams || []).map((ex) => ({ ...ex }));
  let QUESTIONS = [];
  let Q_MAP = new Map();

  // State
  let serverOnline = false;
  let currentMode = "practice"; // practice | exam | drill | flashcard | analytics | leaderboard | wisdom
  let communityNotes = loadCommunityNotesCache(); // { qId: { userId: { author, emoji, category, text, updatedAt } } }
  let communityNoteReplies = loadCommunityNoteRepliesCache(); // { qId: { noteUserId: [ { replyId, parentReplyId, replyToAuthor, userId, author, emoji, category, text, createdAt, updatedAt } ] } }
  let communityProblems = loadCommunityProblemsCache(); // { qId: { userId: { type, text, author, emoji, category, updatedAt } } }
  let communityProblemFlags = loadCommunityProblemFlagsCache(); // { qId: { problemUserId: { flaggerUserId: { author, emoji, category, createdAt } } } }
  let questionOverrides = loadQuestionOverridesCache(); // { qId: { hidden, stem, options, correct, allAccepted, appealNote, subject, updatedAt } }
  let takenNamesMap = loadTakenNamesCache(); // { name: userId }
  let customIdentitiesList = loadCustomIdentitiesCache(); // [ { name, emoji, category, custom: true } ]
  let userBlockedInfo = { blocked: false, reason: "" };
  let identityNeedsCloudCheck = false;
  let deviceId = loadOrInitDeviceId();
  let userIdentity = loadOrInitIdentity();
  let progress = loadProgress();
  const CLOUD_POLL_INTERVAL_MS = 90000; // 90 seconds while active (was 60s)
  const CLOUD_IDLE_POLL_INTERVAL_MS = 300000; // 5 minutes passive read-only check while idle (was 2m)
  const USER_IDLE_TIMEOUT_MS = 180000;
  const VISIBILITY_POLL_COOLDOWN_MS = 30000; // 30 seconds on tab return / focus (was 10s)
  const CLOUD_PROGRESS_DEBOUNCE_MS = 30000; // 30 seconds debounce (was 8s)
  const CLOUD_PROGRESS_MAX_WAIT_MS = 120000; // Guarantee cloud flush within 2m during continuous activity
  const KEEPALIVE_SAFE_BODY_BYTES = 60 * 1024; // Safety cap below browser 64 KB fetch keepalive limit
  let cloudProgressSyncState = isCloudApiConfigured() ? "synced" : "offline";
  let cloudProgressDirty = false;
  let cloudProgressPushTimer = null;
  let cloudProgressSyncPromise = null;
  let cloudProgressFirstDirtyAt = 0;
  let lastKeepaliveFlushSnapshot = "";
  let lastKeepaliveFlushAt = 0;
  let lastVisibilityPullAt = Date.now();
  let lastCommunityVersion = 0;
  let lastSyncedProgressVersion = 0;
  let lastUserActivityAt = Date.now();
  let lastActivityThrottleAt = 0;
  let lastCloudPollAt = 0;
  let cloudPollInFlight = null;
  let pendingSyncPreview = null;
  let onlineUsersList = [];
  let onlineUsersLoaded = false;
  let onlineUsersLoading = false;
  let onlineUsersServerTimeOffset = 0;
  let leaderboardEntries = [];
  let leaderboardLoaded = false;
  let leaderboardLoading = false;
  let leaderboardError = false;
  let leaderboardSort = "answers"; // "answers" | "notes"
  let leaderboardLastFetchedAt = 0;
  let cloudCommunityLoaded = false;
  let lastNoteMutationAt = 0;
  let identityRegisteredInCloud = false;
  const LAZY_CLOUD_REGISTER_DWELL_MS = 15000;
  let lazyRegisterTimer = null;
  let lazyRegisterPromise = null;
  let hasHumanInteractionSignal = false;
  let filteredList = [];
  let currentIndex = 0;
  let optionPermutations = new Map(); // qId -> array of original indices
  let shuffleOptionsEnabled = false;
  let shuffledQuestionOrder = null; // null or array of qIds
  let drillShuffledOrder = null;    // null or array of qIds for drill mode
  let drillSessionAttempts = new Map(); // qId -> attempt answered during current Drill visit
  let drillSessionStruck = new Map();   // qId -> Set of original option indices struck during current Drill visit

  function clearDrillSessionState(qId = null) {
    if (qId) {
      drillSessionAttempts.delete(qId);
      drillSessionStruck.delete(qId);
    } else {
      drillSessionAttempts.clear();
      drillSessionStruck.clear();
    }
  }
  let lastQIdByMode = {};           // mode -> last viewed qId
  let lastIndexByMode = {};         // mode -> fallback index
  let isRestoringSession = false;
  let hasUserInteractedWithNav = false;
  let flashcardRevealed = false;
  let sessionAnswered = 0;
  let sessionCorrect = 0;
  let notesExpanded = false; // Always closed by default (strict manual spoiler toggle)
  let lastRenderedQId = null;
  let markerMode = false;
  let pendingMarkerSelection = null; // { qId, stemEl, start, end }
  let markerSelectionTimer = null;
  let noteSyncState = "synced";
  let problemSyncState = "synced";
  let activeProblemModalQId = null;
  const MAX_NOTE_IMAGES = 3;
  const MAX_NOTE_IMAGE_BYTES = 350 * 1024;
  let noteImagesBaseUrl = "";
  let r2QuotaBlocked = false;
  let r2QuotaReason = "";
  const noteDrafts = {}; // qId -> unsent draft text
  const noteImageDrafts = {}; // qId -> Array<{ kind: "remote"|"local", ... }>
  const editingNoteQIds = new Set();
  let activeReplyComposer = null; // { qId, noteUserId, parentReplyId, replyToAuthor, editReplyId, draft }
  const pendingDirtyQIds = new Set();
  const pendingReplyDirtyOps = new Map(); // replyId -> { action: "create"|"update"|"delete", qId, noteUserId, reply }
  const pendingProblemDirtyQIds = new Set();
  const pendingProblemFlagDirtyKeys = new Set(); // `${qId}\0${problemUserId}`
  let cloudWriteQueue = Promise.resolve();
  let replyWriteQueue = Promise.resolve();
  let problemWriteQueue = Promise.resolve();
  let problemFlagWriteQueue = Promise.resolve();
  let adminState = {
    authenticated: false,
    token: null,
    rememberDevice: false,
    expiresAt: 0,
    sessionId: null,
  };
  let adminUsersCache = [];
  let adminSessionsCache = [];
  let currentAdminSessionId = null;
  let adminCustomIdentitiesCache = [];
  let adminUsersFilter = "all"; // "all" | "active" | "admins" | "supervisors" | "blocked"
  let adminFeedbackCache = [];
  let adminMetricsCache = null;
  let adminMetricsLoading = false;
  let adminBroadcastCache = null;
  let adminBroadcastLoading = false;
  let activeSiteAnnouncement = null;
  let lastKnownAnnouncementId = "";
  let pendingSiteAnnouncement = null;
  let siteAnnouncementPreviewMode = false;
  let lastPassivePollAt = 0;
  let activeRenameUserId = null;
  let activeBlockUserId = null;
  let adminActiveTab = "users";
  let feedbackAudioEl = null;
  let adminOverridesFilter = "all";
  let adminModerationFilter = "all";
  let activeAdminEditQId = null;
  let adminDraftOptions = [];

  // Filter state
  const filters = {
    exams: new Set(), // empty = all
    subjects: new Set(), // empty = all
    statuses: new Set(), // empty = all
    search: "",
    mergePathology: true,
  };

  // Separate filter state for Drill ("תיקון טעויות") so practice filters don't leak into mistakes
  const drillFilters = {
    exams: new Set(), // empty = all
    subjects: new Set(), // empty = all
    search: "",
  };

  function getActiveFilters() {
    return currentMode === "drill" ? drillFilters : filters;
  }

  function getActiveShuffledOrder() {
    return currentMode === "drill" ? drillShuffledOrder : shuffledQuestionOrder;
  }

  function setActiveShuffledOrder(order) {
    if (currentMode === "drill") {
      drillShuffledOrder = order;
    } else {
      shuffledQuestionOrder = order;
    }
  }

  // Exam simulation state
  let simState = {
    active: false,
    questions: [],
    answers: new Map(), // qId -> selected original option idx
    flagged: new Set(),
    struck: new Map(), // qId -> Set of original option idx
    currentIndex: 0,
    secondsLeft: 0,
    initialSeconds: 0,
    elapsedSeconds: 0,
    hasTimer: false,
    timerHidden: false,
    label: "",
    simType: "full",
    examName: "",
    timerId: null,
    shuffleOpts: false,
  };

  let examHistoryFilter = "all"; // all | full | custom

  let simReviewState = {
    active: false,
    entry: null,
    filters: new Set(), // empty = all; non-empty = union of: wrong | skipped | wrong_skipped | correct | unsure | flagged
    subjectFilter: "all",
    items: [],
    currentIndex: 0,
    returnTo: "results", // results | history
    notesExpanded: false,
  };

  // Lightbox state
  let lbScale = 1;
  let lbX = 0;
  let lbY = 0;
  const imagePointers = new Map();
  let lbCurrentSrc = "";
  let lbCurrentCaption = "";

  // Onboarding tour state
  let tourState = {
    active: false,
    stepIndex: 0,
    steps: [],
    returnMode: null,
    pendingAfterSyncModal: false,
    manual: false,
  };
  let tourScrollTimer = null;

  // DOM refs
  const el = (id) => document.getElementById(id);

  function defaultProgress() {
    return {
      identity: userIdentity
        ? { userId: userIdentity.userId, name: userIdentity.name, emoji: userIdentity.emoji, category: userIdentity.category }
        : null,
      attempts: {}, // qId -> { selected: number, isCorrect: boolean, ts: number }
      clearedAttempts: {}, // qId -> ts
      flags: {},    // qId -> { star?: bool, unsure?: bool, problem?: bool }
      flagUpdatedAt: {}, // qId -> { star?: ts, unsure?: ts, problem?: ts }
      notes: {},    // qId -> string
      noteUpdatedAt: {}, // qId -> ts
      struck: {},   // qId -> number[]
      struckUpdatedAt: {}, // qId -> ts
      highlights: {}, // qId -> [start, end][]
      highlightUpdatedAt: {}, // qId -> ts
      drillStreak: {}, // qId -> number (0..2)
      drillStreakUpdatedAt: {}, // qId -> ts
      dailyStats: {},  // YYYY-MM-DD -> { answered: number, correct: number }
      dailyStatsByDevice: {}, // deviceId -> { YYYY-MM-DD -> { answered, correct } }
      dailyStatsUpdatedAt: 0,
      studySession: null,
      studySessionUpdatedAt: 0,
      activeSim: null,
      activeSimUpdatedAt: 0,
      simHistory: [],
      simHistoryDeleted: {},
      resetAt: 0,
    };
  }

  function loadOrInitDeviceId() {
    try {
      const existing = localStorage.getItem(DEVICE_ID_KEY);
      if (existing && typeof existing === "string" && existing.length >= 6) return existing;
      const created = "d_" + generateRandomHex(8);
      localStorage.setItem(DEVICE_ID_KEY, created);
      return created;
    } catch {
      return "d_" + Math.random().toString(36).slice(2, 10);
    }
  }

  function generateRandomHex(byteLen = 16) {
    try {
      if (window.crypto && window.crypto.getRandomValues) {
        const bytes = new Uint8Array(byteLen);
        window.crypto.getRandomValues(bytes);
        return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
      }
    } catch {}
    let out = "";
    while (out.length < byteLen * 2) {
      out += Math.random().toString(16).slice(2);
    }
    return out.slice(0, byteLen * 2);
  }

  function normalizeSyncCode(raw) {
    if (typeof raw !== "string") return null;
    let str = raw.trim();
    const hashMatch = str.match(/#sync=([^&\s]+)/i);
    if (hashMatch) str = hashMatch[1];
    const clean = str.toUpperCase().replace(/[^A-Z0-9]/g, "");
    return SYNC_CODE_REGEX.test(clean) ? clean : null;
  }

  function formatSyncCode(raw) {
    const clean = normalizeSyncCode(raw);
    if (!clean) return "";
    return `${clean.slice(0, 4)}-${clean.slice(4, 8)}-${clean.slice(8, 12)}`;
  }

  function generateSyncCode() {
    let chars = "";
    try {
      if (window.crypto && window.crypto.getRandomValues) {
        const bytes = new Uint8Array(12);
        window.crypto.getRandomValues(bytes);
        for (let i = 0; i < 12; i++) {
          chars += SYNC_ALPHABET[bytes[i] % SYNC_ALPHABET.length];
        }
        return formatSyncCode(chars);
      }
    } catch {}
    for (let i = 0; i < 12; i++) {
      chars += SYNC_ALPHABET[Math.floor(Math.random() * SYNC_ALPHABET.length)];
    }
    return formatSyncCode(chars);
  }

  const VALID_STUDY_MODES = new Set(["practice", "flashcard", "drill"]);
  const MAX_SESSION_ARRAY_LEN = 2000;
  const MAX_SIM_HISTORY_LEN = 100;

  function sanitizeStudySession(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    const mode = VALID_STUDY_MODES.has(raw.mode) ? raw.mode : "practice";
    const rawFilters = raw.filters && typeof raw.filters === "object" && !Array.isArray(raw.filters) ? raw.filters : {};
    const rawDrillFilters = raw.drillFilters && typeof raw.drillFilters === "object" && !Array.isArray(raw.drillFilters) ? raw.drillFilters : {};
    const toStrArray = (val) =>
      Array.isArray(val)
        ? val.filter((x) => typeof x === "string" && x.length > 0 && x.length <= 120).slice(0, MAX_SESSION_ARRAY_LEN)
        : [];

    const lastQIdByMode = {};
    if (raw.lastQIdByMode && typeof raw.lastQIdByMode === "object" && !Array.isArray(raw.lastQIdByMode)) {
      for (const m of VALID_STUDY_MODES) {
        const qid = raw.lastQIdByMode[m];
        if (typeof qid === "string" && qid.length > 0 && qid.length <= 120) {
          lastQIdByMode[m] = qid;
        }
      }
    }

    const lastIndexByMode = {};
    if (raw.lastIndexByMode && typeof raw.lastIndexByMode === "object" && !Array.isArray(raw.lastIndexByMode)) {
      for (const m of VALID_STUDY_MODES) {
        const n = Number(raw.lastIndexByMode[m]);
        if (Number.isFinite(n) && n >= 0) {
          lastIndexByMode[m] = Math.floor(n);
        }
      }
    }

    return {
      mode,
      filters: {
        exams: toStrArray(rawFilters.exams),
        subjects: toStrArray(rawFilters.subjects),
        statuses: toStrArray(rawFilters.statuses),
        search: typeof rawFilters.search === "string" ? rawFilters.search.slice(0, 500) : "",
        mergePathology: rawFilters.mergePathology !== undefined ? Boolean(rawFilters.mergePathology) : true,
      },
      filterCollapsed: Boolean(raw.filterCollapsed),
      drillFilters: {
        exams: toStrArray(rawDrillFilters.exams),
        subjects: toStrArray(rawDrillFilters.subjects),
        search: typeof rawDrillFilters.search === "string" ? rawDrillFilters.search.slice(0, 500) : "",
      },
      lastQIdByMode,
      lastIndexByMode,
      deviceId: typeof raw.deviceId === "string" ? raw.deviceId.slice(0, 80) : "",
    };
  }

  function sanitizeActiveSim(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    const questionIds = Array.isArray(raw.questionIds)
      ? raw.questionIds.filter((x) => typeof x === "string" && x.length > 0 && x.length <= 120).slice(0, MAX_SESSION_ARRAY_LEN)
      : [];
    if (questionIds.length === 0) return null;

    const answers = {};
    if (raw.answers && typeof raw.answers === "object" && !Array.isArray(raw.answers)) {
      for (const [qId, val] of Object.entries(raw.answers).slice(0, MAX_SESSION_ARRAY_LEN)) {
        const idx = Number(val);
        if (typeof qId === "string" && qId.length > 0 && qId.length <= 120 && Number.isInteger(idx) && idx >= 0 && idx < 10) {
          answers[qId] = idx;
        }
      }
    }

    const flagged = Array.isArray(raw.flagged)
      ? Array.from(
          new Set(raw.flagged.filter((x) => typeof x === "string" && x.length > 0 && x.length <= 120))
        ).slice(0, MAX_SESSION_ARRAY_LEN)
      : [];

    const struck = {};
    if (raw.struck && typeof raw.struck === "object" && !Array.isArray(raw.struck)) {
      for (const [qId, arr] of Object.entries(raw.struck).slice(0, MAX_SESSION_ARRAY_LEN)) {
        if (typeof qId !== "string" || qId.length === 0 || qId.length > 120 || !Array.isArray(arr)) continue;
        const cleanArr = Array.from(
          new Set(arr.map((x) => Number(x)).filter((x) => Number.isInteger(x) && x >= 0 && x < 10))
        );
        if (cleanArr.length > 0) struck[qId] = cleanArr;
      }
    }

    const rawIdx = Number(raw.currentIndex);
    const currentIndex = Number.isFinite(rawIdx)
      ? Math.max(0, Math.min(questionIds.length - 1, Math.floor(rawIdx)))
      : 0;
    const hasTimer = Boolean(raw.hasTimer);
    const rawSec = Number(raw.secondsLeft);
    const secondsLeft = hasTimer && Number.isFinite(rawSec) ? Math.max(0, Math.floor(rawSec)) : 0;
    const rawInitSec = Number(raw.initialSeconds);
    const initialSeconds = hasTimer && Number.isFinite(rawInitSec) ? Math.max(0, Math.floor(rawInitSec)) : 0;
    const rawElapsedSec = Number(raw.elapsedSeconds);
    const elapsedSeconds = Number.isFinite(rawElapsedSec) ? Math.max(0, Math.floor(rawElapsedSec)) : 0;

    return {
      label: typeof raw.label === "string" ? raw.label.slice(0, 160) : "",
      simType: raw.simType === "custom" ? "custom" : "full",
      examName: typeof raw.examName === "string" ? raw.examName.slice(0, 80) : "",
      questionIds,
      answers,
      flagged,
      struck,
      currentIndex,
      secondsLeft,
      initialSeconds,
      elapsedSeconds,
      hasTimer,
      deadline: Number.isSafeInteger(raw.deadline) ? raw.deadline : 0,
      timerHidden: Boolean(raw.timerHidden),
      shuffleOpts: false,
      deviceId: typeof raw.deviceId === "string" ? raw.deviceId.slice(0, 80) : "",
    };
  }

  function sanitizeSimHistoryEntry(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    const id = typeof raw.id === "string" ? raw.id.trim().slice(0, 80) : "";
    if (!id) return null;

    const questionIds = Array.isArray(raw.questionIds)
      ? raw.questionIds.filter((x) => typeof x === "string" && x.length > 0 && x.length <= 120).slice(0, MAX_SESSION_ARRAY_LEN)
      : [];
    if (questionIds.length === 0) return null;
    const qIdSet = new Set(questionIds);

    const answers = {};
    if (raw.answers && typeof raw.answers === "object" && !Array.isArray(raw.answers)) {
      for (const [qId, val] of Object.entries(raw.answers)) {
        const idx = Number(val);
        if (qIdSet.has(qId) && Number.isInteger(idx) && idx >= 0 && idx < 10) {
          answers[qId] = idx;
        }
      }
    }

    const cleanIdArray = (arr) =>
      Array.isArray(arr)
        ? Array.from(new Set(arr.filter((x) => typeof x === "string" && qIdSet.has(x)))).slice(0, MAX_SESSION_ARRAY_LEN)
        : [];

    const completedAt = Number(raw.completedAt);
    if (!Number.isFinite(completedAt) || completedAt <= 0) return null;

    const totalCount = questionIds.length;
    const rawCorrect = Number(raw.correctCount);
    const correctCount = Number.isFinite(rawCorrect)
      ? Math.max(0, Math.min(totalCount, Math.floor(rawCorrect)))
      : 0;
    const answeredCount = Object.keys(answers).length;
    const rawWrong = Number(raw.wrongCount);
    const wrongCount = Number.isFinite(rawWrong)
      ? Math.max(0, Math.min(totalCount, Math.floor(rawWrong)))
      : Math.max(0, answeredCount - correctCount);
    const rawSkipped = Number(raw.skippedCount);
    const skippedCount = Number.isFinite(rawSkipped)
      ? Math.max(0, Math.min(totalCount, Math.floor(rawSkipped)))
      : Math.max(0, totalCount - answeredCount);

    const hasTimer = Boolean(raw.hasTimer);
    const initialSeconds = hasTimer && Number.isFinite(Number(raw.initialSeconds))
      ? Math.max(0, Math.floor(Number(raw.initialSeconds)))
      : 0;
    const elapsedSeconds = Number.isFinite(Number(raw.elapsedSeconds))
      ? Math.max(0, Math.floor(Number(raw.elapsedSeconds)))
      : 0;

    return {
      id,
      label: typeof raw.label === "string" ? raw.label.slice(0, 160) : "",
      simType: raw.simType === "custom" ? "custom" : "full",
      examName: typeof raw.examName === "string" ? raw.examName.slice(0, 80) : "",
      completedAt: Math.floor(completedAt),
      hasTimer,
      initialSeconds,
      elapsedSeconds,
      shuffleOpts: Boolean(raw.shuffleOpts),
      questionIds,
      answers,
      flagged: cleanIdArray(raw.flagged),
      unsure: cleanIdArray(raw.unsure),
      correctCount,
      wrongCount,
      skippedCount,
      totalCount,
      scorePct: Math.round((correctCount / totalCount) * 100),
    };
  }

  function mergeProgressPayloads(base, incoming) {
    const b = base && typeof base === "object" ? base : {};
    const i = incoming && typeof incoming === "object" ? incoming : {};
    const resetAt = Math.max(Number(b.resetAt) || 0, Number(i.resetAt) || 0);

    const merged = {
      identity: i.identity || b.identity || null,
      attempts: {},
      clearedAttempts: {},
      flags: {},
      flagUpdatedAt: {},
      notes: {},
      noteUpdatedAt: {},
      struck: {},
      struckUpdatedAt: {},
      highlights: {},
      highlightUpdatedAt: {},
      drillStreak: {},
      drillStreakUpdatedAt: {},
      dailyStats: {},
      dailyStatsByDevice: {},
      dailyStatsUpdatedAt: 0,
      studySession: null,
      studySessionUpdatedAt: 0,
      activeSim: null,
      activeSimUpdatedAt: 0,
      simHistory: [],
      simHistoryDeleted: {},
      resetAt,
    };

    const attemptIds = new Set([
      ...Object.keys(b.attempts || {}),
      ...Object.keys(i.attempts || {}),
      ...Object.keys(b.clearedAttempts || {}),
      ...Object.keys(i.clearedAttempts || {}),
    ]);
    for (const qId of attemptIds) {
      const bAtt = b.attempts?.[qId];
      const iAtt = i.attempts?.[qId];
      const bAttTs = bAtt && typeof bAtt === "object" && bAtt.selected !== undefined ? Number(bAtt.ts) || 1 : 0;
      const iAttTs = iAtt && typeof iAtt === "object" && iAtt.selected !== undefined ? Number(iAtt.ts) || 1 : 0;
      const bestAtt = iAttTs >= bAttTs ? (iAttTs > 0 ? { ...iAtt, ts: iAttTs } : null) : { ...bAtt, ts: bAttTs };
      const bestAttTs = bestAtt ? bestAtt.ts : 0;

      const bClr = Number(b.clearedAttempts?.[qId]) || 0;
      const iClr = Number(i.clearedAttempts?.[qId]) || 0;
      const maxItemClr = Math.max(bClr, iClr);
      const effectiveClr = Math.max(resetAt, maxItemClr);

      if (bestAtt && bestAttTs > effectiveClr) {
        merged.attempts[qId] = bestAtt;
      } else if (maxItemClr > resetAt) {
        merged.clearedAttempts[qId] = maxItemClr;
      }
    }

    const flagKeys = ["star", "unsure", "problem"];
    const flagQIds = new Set([
      ...Object.keys(b.flags || {}),
      ...Object.keys(i.flags || {}),
      ...Object.keys(b.flagUpdatedAt || {}),
      ...Object.keys(i.flagUpdatedAt || {}),
    ]);
    for (const qId of flagQIds) {
      const outFlags = {};
      const outTs = {};
      for (const fk of flagKeys) {
        const bVal = Boolean(b.flags?.[qId]?.[fk]);
        const bRawTs = Number(b.flagUpdatedAt?.[qId]?.[fk]) || 0;
        const bTs = bRawTs > 0 ? bRawTs : bVal ? 1 : 0;

        const iVal = Boolean(i.flags?.[qId]?.[fk]);
        const iRawTs = Number(i.flagUpdatedAt?.[qId]?.[fk]) || 0;
        const iTs = iRawTs > 0 ? iRawTs : iVal ? 1 : 0;

        const winTs = Math.max(bTs, iTs);
        if (winTs <= resetAt) continue;
        const winVal = iTs >= bTs ? iVal : bVal;
        if (winVal) outFlags[fk] = true;
        outTs[fk] = winTs;
      }
      if (Object.keys(outFlags).length > 0) merged.flags[qId] = outFlags;
      if (Object.keys(outTs).length > 0) merged.flagUpdatedAt[qId] = outTs;
    }

    const struckQIds = new Set([
      ...Object.keys(b.struck || {}),
      ...Object.keys(i.struck || {}),
      ...Object.keys(b.struckUpdatedAt || {}),
      ...Object.keys(i.struckUpdatedAt || {}),
    ]);
    for (const qId of struckQIds) {
      const bArr = Array.isArray(b.struck?.[qId]) ? b.struck[qId] : null;
      const bRawTs = Number(b.struckUpdatedAt?.[qId]) || 0;
      const bTs = bRawTs > 0 ? bRawTs : bArr && bArr.length > 0 ? 1 : 0;

      const iArr = Array.isArray(i.struck?.[qId]) ? i.struck[qId] : null;
      const iRawTs = Number(i.struckUpdatedAt?.[qId]) || 0;
      const iTs = iRawTs > 0 ? iRawTs : iArr && iArr.length > 0 ? 1 : 0;

      const winTs = Math.max(bTs, iTs);
      if (winTs <= resetAt) continue;
      const winArr = iTs >= bTs ? iArr : bArr;
      if (winArr && winArr.length > 0) {
        merged.struck[qId] = Array.from(new Set(winArr));
      }
      merged.struckUpdatedAt[qId] = winTs;
    }

    const highlightQIds = new Set([
      ...Object.keys(b.highlights || {}),
      ...Object.keys(i.highlights || {}),
      ...Object.keys(b.highlightUpdatedAt || {}),
      ...Object.keys(i.highlightUpdatedAt || {}),
    ]);
    for (const qId of highlightQIds) {
      const bArr = Array.isArray(b.highlights?.[qId]) ? b.highlights[qId] : null;
      const bRawTs = Number(b.highlightUpdatedAt?.[qId]) || 0;
      const bTs = bRawTs > 0 ? bRawTs : bArr && bArr.length > 0 ? 1 : 0;

      const iArr = Array.isArray(i.highlights?.[qId]) ? i.highlights[qId] : null;
      const iRawTs = Number(i.highlightUpdatedAt?.[qId]) || 0;
      const iTs = iRawTs > 0 ? iRawTs : iArr && iArr.length > 0 ? 1 : 0;

      const winTs = Math.max(bTs, iTs);
      if (winTs <= resetAt) continue;
      const winArr = iTs >= bTs ? iArr : bArr;
      const cleanRanges = normalizeHighlightRanges(winArr);
      if (cleanRanges.length > 0) {
        merged.highlights[qId] = cleanRanges;
      }
      merged.highlightUpdatedAt[qId] = winTs;
    }

    const streakQIds = new Set([
      ...Object.keys(b.drillStreak || {}),
      ...Object.keys(i.drillStreak || {}),
      ...Object.keys(b.drillStreakUpdatedAt || {}),
      ...Object.keys(i.drillStreakUpdatedAt || {}),
    ]);
    for (const qId of streakQIds) {
      const bVal = Number(b.drillStreak?.[qId]) || 0;
      const bRawTs = Number(b.drillStreakUpdatedAt?.[qId]) || 0;
      const bTs = bRawTs > 0 ? bRawTs : bVal > 0 ? 1 : 0;

      const iVal = Number(i.drillStreak?.[qId]) || 0;
      const iRawTs = Number(i.drillStreakUpdatedAt?.[qId]) || 0;
      const iTs = iRawTs > 0 ? iRawTs : iVal > 0 ? 1 : 0;

      const winTs = Math.max(bTs, iTs);
      if (winTs <= resetAt) continue;
      const winVal = iTs >= bTs ? iVal : bVal;
      if (winVal > 0) merged.drillStreak[qId] = winVal;
      merged.drillStreakUpdatedAt[qId] = winTs;
    }

    const noteQIds = new Set([
      ...Object.keys(b.notes || {}),
      ...Object.keys(i.notes || {}),
      ...Object.keys(b.noteUpdatedAt || {}),
      ...Object.keys(i.noteUpdatedAt || {}),
    ]);
    for (const qId of noteQIds) {
      const bVal = typeof b.notes?.[qId] === "string" ? b.notes[qId] : "";
      const bRawTs = Number(b.noteUpdatedAt?.[qId]) || 0;
      const bTs = bRawTs > 0 ? bRawTs : bVal.trim() ? 1 : 0;

      const iVal = typeof i.notes?.[qId] === "string" ? i.notes[qId] : "";
      const iRawTs = Number(i.noteUpdatedAt?.[qId]) || 0;
      const iTs = iRawTs > 0 ? iRawTs : iVal.trim() ? 1 : 0;

      const winTs = Math.max(bTs, iTs);
      if (winTs <= resetAt) continue;
      const winVal = iTs >= bTs ? iVal : bVal;
      if (winVal.trim()) merged.notes[qId] = winVal;
      merged.noteUpdatedAt[qId] = winTs;
    }

    const getSideDailyByDevice = (side) => {
      const rawByDev = side.dailyStatsByDevice && typeof side.dailyStatsByDevice === "object"
        ? side.dailyStatsByDevice
        : {};
      const hasByDev = Object.keys(rawByDev).length > 0;
      const rawDaily = side.dailyStats && typeof side.dailyStats === "object" ? side.dailyStats : {};
      const hasDaily = Object.keys(rawDaily).length > 0;
      const sideTs = Number(side.dailyStatsUpdatedAt) || (hasByDev || hasDaily ? 1 : 0);
      if (sideTs <= resetAt) return { byDev: {}, ts: 0 };
      if (hasByDev) return { byDev: rawByDev, ts: sideTs };
      if (hasDaily) return { byDev: { _legacy: rawDaily }, ts: sideTs };
      return { byDev: {}, ts: sideTs };
    };

    const bDaily = getSideDailyByDevice(b);
    const iDaily = getSideDailyByDevice(i);
    merged.dailyStatsUpdatedAt = Math.max(bDaily.ts, iDaily.ts);

    for (const devMap of [bDaily.byDev, iDaily.byDev]) {
      for (const [devId, byDate] of Object.entries(devMap)) {
        if (!byDate || typeof byDate !== "object") continue;
        if (!merged.dailyStatsByDevice[devId]) merged.dailyStatsByDevice[devId] = {};
        for (const [dateKey, entry] of Object.entries(byDate)) {
          if (!entry || typeof entry !== "object") continue;
          const ans = Math.max(0, Number(entry.answered) || 0);
          const cor = Math.max(0, Math.min(ans, Number(entry.correct) || 0));
          const cur = merged.dailyStatsByDevice[devId][dateKey] || { answered: 0, correct: 0 };
          merged.dailyStatsByDevice[devId][dateKey] = {
            answered: Math.max(cur.answered, ans),
            correct: Math.max(cur.correct, cor),
          };
        }
      }
    }

    for (const byDate of Object.values(merged.dailyStatsByDevice)) {
      for (const [dateKey, entry] of Object.entries(byDate)) {
        if (!merged.dailyStats[dateKey]) {
          merged.dailyStats[dateKey] = { answered: 0, correct: 0 };
        }
        merged.dailyStats[dateKey].answered += entry.answered;
        merged.dailyStats[dateKey].correct += entry.correct;
      }
    }

    const bSess = sanitizeStudySession(b.studySession);
    const bSessRawTs = Number(b.studySessionUpdatedAt) || 0;
    const bSessTs = bSessRawTs > 0 ? bSessRawTs : bSess ? 1 : 0;

    const iSess = sanitizeStudySession(i.studySession);
    const iSessRawTs = Number(i.studySessionUpdatedAt) || 0;
    const iSessTs = iSessRawTs > 0 ? iSessRawTs : iSess ? 1 : 0;

    const winSessTs = Math.max(bSessTs, iSessTs);
    if (winSessTs > resetAt) {
      merged.studySession =
        iSessTs > bSessTs ? iSess : bSessTs > iSessTs ? bSess : iSess ?? bSess;
      merged.studySessionUpdatedAt = winSessTs;
    }

    const bSim = sanitizeActiveSim(b.activeSim);
    const bSimRawTs = Number(b.activeSimUpdatedAt) || 0;
    const bSimTs = bSimRawTs > 0 ? bSimRawTs : bSim ? 1 : 0;

    const iSim = sanitizeActiveSim(i.activeSim);
    const iSimRawTs = Number(i.activeSimUpdatedAt) || 0;
    const iSimTs = iSimRawTs > 0 ? iSimRawTs : iSim ? 1 : 0;

    const winSimTs = Math.max(bSimTs, iSimTs);
    if (winSimTs > resetAt) {
      let winSim;
      if (iSimTs > bSimTs) winSim = iSim;
      else if (bSimTs > iSimTs) winSim = bSim;
      else winSim = iSim === null || bSim === null ? null : iSim ?? bSim;
      merged.activeSim = winSim;
      merged.activeSimUpdatedAt = winSimTs;
    }

    const simDelIds = new Set([
      ...Object.keys(b.simHistoryDeleted || {}),
      ...Object.keys(i.simHistoryDeleted || {}),
    ]);
    for (const simId of simDelIds) {
      if (typeof simId !== "string" || !simId || simId.length > 80) continue;
      const delTs = Math.max(
        Number(b.simHistoryDeleted?.[simId]) || 0,
        Number(i.simHistoryDeleted?.[simId]) || 0
      );
      if (delTs > resetAt) {
        merged.simHistoryDeleted[simId] = delTs;
      }
    }

    const simById = new Map();
    for (const list of [b.simHistory, i.simHistory]) {
      if (!Array.isArray(list)) continue;
      for (const rawItem of list) {
        const clean = sanitizeSimHistoryEntry(rawItem);
        if (!clean) continue;
        if (clean.completedAt <= resetAt) continue;
        const delTs = merged.simHistoryDeleted[clean.id] || 0;
        if (delTs > 0 && clean.completedAt <= delTs) continue;
        const existing = simById.get(clean.id);
        if (!existing || clean.completedAt >= existing.completedAt) {
          simById.set(clean.id, clean);
        }
      }
    }
    merged.simHistory = Array.from(simById.values())
      .sort((a, b2) => b2.completedAt - a.completedAt)
      .slice(0, MAX_SIM_HISTORY_LEN);

    return merged;
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultProgress();
      const parsed = JSON.parse(raw);
      const loaded = mergeProgressPayloads({}, parsed);
      if (
        Object.keys(loaded.dailyStatsByDevice).length === 0 &&
        Object.keys(loaded.dailyStats).length > 0
      ) {
        loaded.dailyStatsByDevice[deviceId] = { ...loaded.dailyStats };
        loaded.dailyStatsUpdatedAt = loaded.dailyStatsUpdatedAt || Date.now();
      } else if (loaded.dailyStatsByDevice._legacy) {
        // Attribute migrated pre-sync daily stats on this device to this deviceId
        loaded.dailyStatsByDevice[deviceId] = { ...loaded.dailyStatsByDevice._legacy };
        delete loaded.dailyStatsByDevice._legacy;
      }
      return { ...defaultProgress(), ...loaded };
    } catch {
      return defaultProgress();
    }
  }

  let saveTimeout = null;
  function saveProgress({ syncCloud = true, immediateCloud = false } = {}) {
    progress.identity = {
      userId: userIdentity.userId,
      name: userIdentity.name,
      emoji: userIdentity.emoji,
      category: userIdentity.category,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    updateDrillBadge();
    if (serverOnline) {
      clearTimeout(saveTimeout);
      saveTimeout = setTimeout(() => {
        fetch("/api/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(progress),
        }).catch(() => {});
      }, 400);
    }
    if (syncCloud && isCloudApiConfigured()) {
      scheduleCloudProgressPush({ immediate: immediateCloud });
    }
  }

  function todayKey() {
    return new Date().toISOString().slice(0, 10);
  }

  function recordDaily(isCorrect) {
    const k = todayKey();
    if (!progress.dailyStatsByDevice || typeof progress.dailyStatsByDevice !== "object") {
      progress.dailyStatsByDevice = {};
    }
    if (!progress.dailyStatsByDevice[deviceId]) {
      progress.dailyStatsByDevice[deviceId] = {};
    }
    if (!progress.dailyStatsByDevice[deviceId][k]) {
      progress.dailyStatsByDevice[deviceId][k] = { answered: 0, correct: 0 };
    }
    progress.dailyStatsByDevice[deviceId][k].answered += 1;
    if (isCorrect) progress.dailyStatsByDevice[deviceId][k].correct += 1;

    let totalAnswered = 0;
    let totalCorrect = 0;
    for (const byDate of Object.values(progress.dailyStatsByDevice)) {
      const entry = byDate?.[k];
      if (entry) {
        totalAnswered += Number(entry.answered) || 0;
        totalCorrect += Number(entry.correct) || 0;
      }
    }
    if (!progress.dailyStats) progress.dailyStats = {};
    progress.dailyStats[k] = { answered: totalAnswered, correct: totalCorrect };
    progress.dailyStatsUpdatedAt = Date.now();
  }

  function showToast(msg, options = {}) {
    const { actionLabel = "", onAction = null, duration = 3200 } = options || {};
    const container = el("toastContainer");
    if (!container) return;
    const t = document.createElement("div");
    t.className = "toast";

    const textSpan = document.createElement("span");
    textSpan.className = "toast-msg";
    textSpan.textContent = msg;
    t.appendChild(textSpan);

    let timerId = null;
    if (actionLabel && typeof onAction === "function") {
      t.classList.add("has-action");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "toast-action-btn";
      btn.textContent = actionLabel;
      btn.onclick = () => {
        if (timerId) clearTimeout(timerId);
        t.remove();
        onAction();
      };
      t.appendChild(btn);
    }

    container.appendChild(t);
    timerId = setTimeout(() => t.remove(), duration);
  }

  // Identity & Community Notes helpers
  function loadCommunityNotesCache() {
    try {
      const raw = localStorage.getItem(COMMUNITY_NOTES_CACHE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveCommunityNotesCache() {
    try {
      localStorage.setItem(COMMUNITY_NOTES_CACHE_KEY, JSON.stringify(communityNotes));
    } catch {}
  }

  function loadCommunityNoteRepliesCache() {
    try {
      const raw = localStorage.getItem(COMMUNITY_NOTE_REPLIES_CACHE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveCommunityNoteRepliesCache() {
    try {
      localStorage.setItem(COMMUNITY_NOTE_REPLIES_CACHE_KEY, JSON.stringify(communityNoteReplies));
    } catch {}
  }

  function loadCommunityProblemFlagsCache() {
    try {
      const raw = localStorage.getItem(COMMUNITY_PROBLEM_FLAGS_CACHE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveCommunityProblemFlagsCache() {
    try {
      localStorage.setItem(COMMUNITY_PROBLEM_FLAGS_CACHE_KEY, JSON.stringify(communityProblemFlags));
    } catch {}
  }

  function loadCommunityProblemsCache() {
    try {
      const raw = localStorage.getItem(COMMUNITY_PROBLEMS_CACHE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveCommunityProblemsCache() {
    try {
      localStorage.setItem(COMMUNITY_PROBLEMS_CACHE_KEY, JSON.stringify(communityProblems));
    } catch {}
  }

  function loadQuestionOverridesCache() {
    try {
      const raw = localStorage.getItem(QUESTION_OVERRIDES_CACHE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveQuestionOverridesCache() {
    try {
      localStorage.setItem(QUESTION_OVERRIDES_CACHE_KEY, JSON.stringify(questionOverrides));
    } catch {}
  }

  function loadTakenNamesCache() {
    try {
      const raw = localStorage.getItem(TAKEN_NAMES_CACHE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveTakenNamesCache() {
    try {
      localStorage.setItem(TAKEN_NAMES_CACHE_KEY, JSON.stringify(takenNamesMap));
    } catch {}
  }

  function loadCustomIdentitiesCache() {
    try {
      const raw = localStorage.getItem(CUSTOM_IDENTITIES_CACHE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((item) => item && typeof item.name === "string" && item.name.trim())
        : [];
    } catch {
      return [];
    }
  }

  function saveCustomIdentitiesCache() {
    try {
      localStorage.setItem(CUSTOM_IDENTITIES_CACHE_KEY, JSON.stringify(customIdentitiesList));
    } catch {}
  }

  function getFullIdentityCatalog() {
    const merged = [...IDENTITY_CATALOG];
    const seen = new Set(IDENTITY_CATALOG.map((item) => item.name));
    (customIdentitiesList || []).forEach((item) => {
      const name = String(item?.name || "").trim();
      if (!name || seen.has(name)) return;
      seen.add(name);
      merged.push({
        name,
        emoji: String(item.emoji || "✨").trim(),
        category: String(item.category || "מותאם אישית").trim(),
        custom: true,
      });
    });
    return merged;
  }

  function normalizeBaseSubjectName(subject) {
    if (subject === "פתולוגיית ריאות") return "ריאות";
    if (subject === "פתולוגיית קרדיולוגיה") return "קרדיולוגיה";
    return subject;
  }

  function applyOverrideToQuestion(rawQ, ov) {
    if (!ov || typeof ov !== "object") return rawQ;
    const subject = typeof ov.subject === "string" && ov.subject.trim() ? ov.subject.trim() : rawQ.subject;
    const baseSubject = normalizeBaseSubjectName(subject);
    const options = Array.isArray(ov.options) && ov.options.length >= 2
      ? ov.options.map((opt, idx) => ({
          letter: HEBREW_LETTERS[idx] || String(opt?.letter || ""),
          text: String(opt?.text ?? opt ?? ""),
        }))
      : rawQ.options;
    const rawCorrect = Array.isArray(ov.correct) && ov.correct.length > 0 ? ov.correct : rawQ.correct;
    const correct = rawCorrect.filter((idx) => Number.isInteger(idx) && idx >= 0 && idx < options.length);
    return {
      ...rawQ,
      stem: typeof ov.stem === "string" ? ov.stem : rawQ.stem,
      options,
      correct: correct.length > 0 ? correct : [0],
      allAccepted: ov.allAccepted !== undefined ? Boolean(ov.allAccepted) : rawQ.allAccepted,
      appealNote: typeof ov.appealNote === "string" ? ov.appealNote : rawQ.appealNote,
      subject,
      baseSubject,
      isOverridden: true,
    };
  }

  function rebuildEffectiveQuestions({ render = true } = {}) {
    const nextQuestions = [];
    for (const rawQ of RAW_QUESTIONS) {
      const ov = questionOverrides[rawQ.id];
      if (ov && ov.hidden) continue;
      nextQuestions.push(applyOverrideToQuestion(rawQ, ov));
    }
    QUESTIONS = nextQuestions;
    Q_MAP = new Map(QUESTIONS.map((q) => [q.id, q]));

    const countsByExam = new Map();
    for (const q of QUESTIONS) {
      countsByExam.set(q.exam, (countsByExam.get(q.exam) || 0) + 1);
    }
    EXAMS.forEach((ex) => {
      ex.expectedCount = countsByExam.get(ex.name) || 0;
    });

    optionPermutations.clear();

    const statsBadge = el("totalStatsBadge");
    if (statsBadge) {
      statsBadge.textContent = `${QUESTIONS.length} שאלות · ${EXAMS.length} מבחנים`;
    }

    if (render) {
      renderFilterChips();
      if (!simState.active) initExamSetup();
      updateDrillBadge();
      renderCurrentView();
    }
  }

  rebuildEffectiveQuestions({ render: false });
  filteredList = [...QUESTIONS];

  function getTakenAuthorNames() {
    const taken = new Set();
    if (takenNamesMap && typeof takenNamesMap === "object") {
      Object.entries(takenNamesMap).forEach(([name, uid]) => {
        if (userIdentity && uid === userIdentity.userId) return;
        if (name) taken.add(name);
      });
    }
    [communityNotes, communityProblems].forEach((store) => {
      Object.values(store).forEach((byUser) => {
        if (!byUser || typeof byUser !== "object") return;
        Object.entries(byUser).forEach(([uid, entry]) => {
          if (userIdentity && uid === userIdentity.userId) return;
          if (!entry || typeof entry !== "object") return;
          const hasText = typeof entry.text === "string" && entry.text.trim();
          const hasType = typeof entry.type === "string" && Boolean(PROBLEM_TYPES[entry.type]);
          if ((hasText || hasType) && entry.author) {
            taken.add(entry.author);
          }
        });
      });
    });
    return taken;
  }

  function generateClientSecret() {
    try {
      if (window.crypto && window.crypto.getRandomValues) {
        const bytes = new Uint8Array(16);
        window.crypto.getRandomValues(bytes);
        return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
      }
    } catch {}
    return "cs_" + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2) + Date.now().toString(36);
  }

  function resolveIdentityCatalogMatch(rawName) {
    const trimmed = typeof rawName === "string" ? rawName.trim() : "";
    if (!trimmed) return null;
    const fullCatalog = getFullIdentityCatalog();
    const exact = fullCatalog.find((item) => item.name === trimmed);
    if (exact) return { name: exact.name, emoji: exact.emoji, category: exact.category };
    const suffixed = trimmed.match(/^(.+?)\s+(\d+)$/);
    if (!suffixed) return null;
    const suffixNum = Number(suffixed[2]);
    if (!Number.isInteger(suffixNum) || suffixNum < 2) return null;
    const baseName = suffixed[1].trim();
    const baseItem = fullCatalog.find((item) => item.name === baseName);
    if (!baseItem) return null;
    return {
      name: `${baseItem.name} ${suffixNum}`,
      emoji: baseItem.emoji,
      category: baseItem.category,
    };
  }

  function pickRandomIdentity(excludeCurrent = true) {
    const taken = getTakenAuthorNames();
    const isUnavailable = (name) =>
      taken.has(name) || Boolean(excludeCurrent && userIdentity && name === userIdentity.name);
    const fullCatalog = getFullIdentityCatalog();
    const pool = fullCatalog.filter((item) => !isUnavailable(item.name));
    if (pool.length > 0) {
      return pool[Math.floor(Math.random() * pool.length)];
    }
    const base = fullCatalog[Math.floor(Math.random() * fullCatalog.length)];
    let suffix = 2;
    let candidate = `${base.name} ${suffix}`;
    while (isUnavailable(candidate)) {
      suffix += 1;
      candidate = `${base.name} ${suffix}`;
    }
    return {
      name: candidate,
      emoji: base.emoji,
      category: base.category,
    };
  }

  function loadOrInitIdentity() {
    try {
      const raw = localStorage.getItem(IDENTITY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const match = resolveIdentityCatalogMatch(parsed?.name);
        const isAdminAssigned = Boolean(
          parsed?.adminAssigned &&
          typeof parsed?.name === "string" &&
          parsed.name.trim() &&
          typeof parsed?.emoji === "string" &&
          parsed.emoji.trim()
        );
        if (parsed?.userId && (match || isAdminAssigned)) {
          identityNeedsCloudCheck = false;
          const clientSecret =
            typeof parsed.clientSecret === "string" && parsed.clientSecret.length >= 8
              ? parsed.clientSecret
              : generateClientSecret();
          const validSyncCode = formatSyncCode(parsed.syncCode);
          const syncCode = validSyncCode || generateSyncCode();
          const syncCodeRegistered = Boolean(validSyncCode && parsed.syncCodeRegistered);
          const cloudRegistered = Boolean(parsed.cloudRegistered || syncCodeRegistered);
          const loaded = {
            userId: String(parsed.userId),
            name: match ? match.name : parsed.name.trim(),
            emoji: match ? match.emoji : parsed.emoji.trim(),
            category: match ? match.category : String(parsed.category || "").trim(),
            adminAssigned: isAdminAssigned,
            role: parsed.role === "supervisor" ? "supervisor" : "user",
            clientSecret,
            syncCode,
            syncCodeRegistered,
            cloudRegistered,
            locked: true,
          };
          if (!parsed.clientSecret || !validSyncCode) {
            try {
              localStorage.setItem(IDENTITY_KEY, JSON.stringify(loaded));
            } catch {}
          }
          return loaded;
        }
      }
    } catch {}
    const picked = pickRandomIdentity(false);
    const created = {
      userId: "u_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36),
      name: picked.name,
      emoji: picked.emoji,
      category: picked.category,
      clientSecret: generateClientSecret(),
      syncCode: generateSyncCode(),
      syncCodeRegistered: false,
      cloudRegistered: false,
      locked: true,
    };
    identityNeedsCloudCheck = true;
    try {
      localStorage.setItem(IDENTITY_KEY, JSON.stringify(created));
    } catch {}
    return created;
  }

  function isSimReviewNotesActive() {
    return currentMode === "exam" && simReviewState.active;
  }

  function getActiveSimReviewQuestion() {
    return simReviewState.items[simReviewState.currentIndex]?.q || null;
  }

  function getActiveNotesDrawerEl() {
    if (currentMode === "wisdom") return el("wisdomSectionsMount");
    return isSimReviewNotesActive() ? el("simReviewNotesDrawer") : el("qNotesDrawer");
  }

  function getActiveNoteInputEl() {
    if (currentMode === "wisdom") return el("wisdomSectionsMount")?.querySelector(".wisdom-note-textarea") || null;
    return isSimReviewNotesActive() ? el("simReviewNoteInput") : el("qNoteInput");
  }

  function refreshActiveNotesUI(qId = null, preserveFocus = true) {
    if (isSimReviewNotesActive()) {
      const q = getActiveSimReviewQuestion();
      if (q && (!qId || q.id === qId)) {
        renderSimReviewNotesSection(preserveFocus);
      }
    } else if (currentMode === "wisdom") {
      refreshWisdomNotesUI(qId, preserveFocus);
    } else if (isStudyMode(currentMode)) {
      const q = filteredList[currentIndex];
      if (q && (!qId || q.id === qId)) {
        renderNotesSection(q, preserveFocus);
      }
    }
  }

  function updateIdentityUI() {
    const label = `${userIdentity.emoji} ${userIdentity.name}`;
    const badge = el("userIdentityBadge");
    if (badge) badge.textContent = label;
    const setMyLabelText = (labelEl, curQId) => {
      if (!labelEl) return;
      const isEditing = curQId && editingNoteQIds.has(curQId);
      labelEl.textContent = isEditing
        ? `✏️ עריכת ההערה שלי בתור ${label}:`
        : `📝 ההערה שלי בתור ${label}:`;
    };
    setMyLabelText(el("myNoteLabel"), filteredList?.[currentIndex]?.id);
    setMyLabelText(el("simReviewMyNoteLabel"), getActiveSimReviewQuestion()?.id);
  }

  function saveUserIdentity() {
    try {
      localStorage.setItem(IDENTITY_KEY, JSON.stringify(userIdentity));
    } catch {}
    if (progress) {
      progress.identity = {
        userId: userIdentity.userId,
        name: userIdentity.name,
        emoji: userIdentity.emoji,
        category: userIdentity.category,
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
      } catch {}
    }
    updateIdentityUI();
  }

  function getMyNoteText(qId) {
    const cloudMine = communityNotes[qId]?.[userIdentity.userId]?.text;
    if (typeof cloudMine === "string") return cloudMine;
    if (cloudCommunityLoaded && !pendingDirtyQIds.has(qId)) return "";
    return progress.notes[qId] || "";
  }

  function hasNoteContent(noteObj) {
    if (!noteObj || typeof noteObj !== "object") return false;
    const hasText = typeof noteObj.text === "string" && noteObj.text.trim().length > 0;
    const hasImages = Array.isArray(noteObj.images) && noteObj.images.length > 0;
    return hasText || hasImages;
  }

  function getNoteImageUrl(img) {
    if (!img) return "";
    const id = typeof img === "string" ? img : String(img.id || "").trim();
    if (!id) return "";
    const ext = img.ext && img.ext !== "webp" ? String(img.ext) : "webp";
    if (noteImagesBaseUrl) {
      return `${noteImagesBaseUrl}/notes/${encodeURIComponent(id)}.${ext}`;
    }
    if (isCloudApiConfigured()) {
      return `${CLOUD_API_BASE}/api/note-images/${encodeURIComponent(id)}`;
    }
    return "";
  }

  function formatNoteImageBytes(bytes) {
    const kb = Math.max(1, Math.round((Number(bytes) || 0) / 1024));
    return `${kb} KB`;
  }

  function revokeNoteImageDraftUrls(items) {
    if (!Array.isArray(items)) return;
    items.forEach((item) => {
      if (item && item.kind === "local" && item.previewUrl) {
        try {
          URL.revokeObjectURL(item.previewUrl);
        } catch {}
      }
    });
  }

  async function loadImageSourceForCanvas(file) {
    if (typeof createImageBitmap === "function") {
      try {
        const bmp = await createImageBitmap(file);
        return {
          source: bmp,
          width: bmp.width,
          height: bmp.height,
          cleanup: () => {
            try { bmp.close(); } catch {}
          },
        };
      } catch {
        // Fallback to HTMLImageElement below
      }
    }
    const objUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise((resolve, reject) => {
        const elImg = new Image();
        elImg.onload = () => resolve(elImg);
        elImg.onerror = () => reject(new Error("לא ניתן לקרוא את קובץ התמונה"));
        elImg.src = objUrl;
      });
      return {
        source: img,
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
        cleanup: () => {
          try { URL.revokeObjectURL(objUrl); } catch {}
        },
      };
    } catch (err) {
      try { URL.revokeObjectURL(objUrl); } catch {}
      throw err;
    }
  }

  function canvasToBlobAsync(canvas, mime, quality) {
    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), mime, quality);
    });
  }

  async function compressNoteImageFile(file) {
    const loaded = await loadImageSourceForCanvas(file);
    try {
      const passes = [
        { maxDim: 1400, quality: 0.8 },
        { maxDim: 1100, quality: 0.68 },
        { maxDim: 900, quality: 0.56 },
      ];
      let bestBlob = null;
      let bestW = loaded.width;
      let bestH = loaded.height;

      for (const pass of passes) {
        const scale = Math.min(1, pass.maxDim / Math.max(loaded.width, loaded.height, 1));
        const w = Math.max(1, Math.round(loaded.width * scale));
        const h = Math.max(1, Math.round(loaded.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(loaded.source, 0, 0, w, h);

        let blob = await canvasToBlobAsync(canvas, "image/webp", pass.quality);
        if (!blob || blob.type !== "image/webp") {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(loaded.source, 0, 0, w, h);
          blob = await canvasToBlobAsync(canvas, "image/jpeg", Math.min(0.85, pass.quality + 0.06));
        }
        if (!blob) continue;

        bestBlob = blob;
        bestW = w;
        bestH = h;
        if (blob.size <= 300 * 1024) break;
      }

      if (!bestBlob) {
        throw new Error("דחיסת התמונה נכשלה");
      }
      if (bestBlob.size > MAX_NOTE_IMAGE_BYTES) {
        throw new Error("התמונה גדולה מדי גם לאחר דחיסה (מקסימום 350 KB)");
      }
      return {
        blob: bestBlob,
        width: bestW,
        height: bestH,
        bytes: bestBlob.size,
        previewUrl: URL.createObjectURL(bestBlob),
        mime: bestBlob.type || "image/webp",
      };
    } finally {
      loaded.cleanup();
    }
  }

  async function addFilesToNoteDraft(qId, fileList, onUpdated) {
    if (!qId || !fileList || fileList.length === 0) return;
    if (r2QuotaBlocked) {
      showToast(`🚫 ${r2QuotaReason || "העלאת תמונות חסומה זמנית — האתר הגיע למכסת ה-R2 החינמית."}`);
      return;
    }
    const files = Array.from(fileList).filter(
      (f) => f && (String(f.type || "").startsWith("image/") || /\.(png|jpe?g|webp|gif|bmp)$/i.test(f.name || ""))
    );
    if (files.length === 0) return;

    if (!Array.isArray(noteImageDrafts[qId])) {
      noteImageDrafts[qId] = [];
    }
    const existingCount = noteImageDrafts[qId].length;
    const slotsLeft = MAX_NOTE_IMAGES - existingCount;
    if (slotsLeft <= 0) {
      showToast(`🖼️ ניתן לצרף עד ${MAX_NOTE_IMAGES} תמונות להערה.`);
      return;
    }

    const toProcess = files.slice(0, slotsLeft);
    if (files.length > slotsLeft) {
      showToast(`🖼️ נוספו ${slotsLeft} תמונות (מקסימום ${MAX_NOTE_IMAGES} להערה).`);
    }

    for (const file of toProcess) {
      try {
        const compressed = await compressNoteImageFile(file);
        if (!Array.isArray(noteImageDrafts[qId])) noteImageDrafts[qId] = [];
        if (noteImageDrafts[qId].length >= MAX_NOTE_IMAGES) {
          URL.revokeObjectURL(compressed.previewUrl);
          break;
        }
        noteImageDrafts[qId].push({
          kind: "local",
          tempId: `tmp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
          blob: compressed.blob,
          previewUrl: compressed.previewUrl,
          w: compressed.width,
          h: compressed.height,
          bytes: compressed.bytes,
          mime: compressed.mime,
        });
      } catch (err) {
        showToast(`⚠️ ${err?.message || "שגיאה בעיבוד התמונה"}`);
      }
    }

    if (typeof onUpdated === "function") {
      onUpdated();
    } else {
      refreshActiveNotesUI(qId, true);
    }
  }

  function renderNoteDraftImagesStrip(stripEl, qId, onChanged) {
    if (!stripEl) return;
    const items = Array.isArray(noteImageDrafts[qId]) ? noteImageDrafts[qId] : [];
    stripEl.innerHTML = "";
    stripEl.classList.toggle("hidden", items.length === 0);
    if (items.length === 0) return;

    items.forEach((item, idx) => {
      const thumb = document.createElement("div");
      thumb.className = "note-draft-img-item";

      const img = document.createElement("img");
      img.className = "note-draft-img-thumb";
      img.src = item.kind === "local" ? item.previewUrl : getNoteImageUrl(item);
      img.alt = `תמונה מצורפת ${idx + 1}`;
      img.onclick = () => openLightbox(img.src, `תצוגה מקדימה (${formatNoteImageBytes(item.bytes)})`);

      const sizeBadge = document.createElement("span");
      sizeBadge.className = "note-draft-img-size";
      sizeBadge.textContent = formatNoteImageBytes(item.bytes);

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "note-draft-img-remove";
      removeBtn.title = "הסר תמונה";
      removeBtn.setAttribute("aria-label", "הסר תמונה");
      removeBtn.textContent = "✕";
      removeBtn.onclick = () => {
        const list = noteImageDrafts[qId];
        if (!Array.isArray(list)) return;
        const removed = list.splice(idx, 1);
        revokeNoteImageDraftUrls(removed);
        if (list.length === 0) delete noteImageDrafts[qId];
        if (typeof onChanged === "function") onChanged();
        else refreshActiveNotesUI(qId, true);
      };

      thumb.append(img, sizeBadge, removeBtn);
      stripEl.appendChild(thumb);
    });
  }

  function createNoteImagesGridEl(images, captionPrefix = "תמונה מהערה") {
    if (!Array.isArray(images) || images.length === 0) return null;
    const grid = document.createElement("div");
    grid.className = "community-note-images";
    images.forEach((imgObj, idx) => {
      const url = getNoteImageUrl(imgObj);
      if (!url) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "community-note-img-btn";
      btn.title = "לחץ להגדלה";
      btn.setAttribute("aria-label", `${captionPrefix} ${idx + 1}`);

      const img = document.createElement("img");
      img.className = "community-note-img-thumb";
      img.loading = "lazy";
      img.decoding = "async";
      img.src = url;
      img.alt = `${captionPrefix} ${idx + 1}`;

      const zoomHint = document.createElement("span");
      zoomHint.className = "community-note-img-zoom";
      zoomHint.setAttribute("aria-hidden", "true");
      zoomHint.textContent = "🔍";

      btn.onclick = () => openLightbox(url, `${captionPrefix}${images.length > 1 ? ` (${idx + 1}/${images.length})` : ""}`);
      btn.append(img, zoomHint);
      grid.appendChild(btn);
    });
    return grid.children.length > 0 ? grid : null;
  }

  async function uploadNoteImageBlob(qId, item) {
    if (!isCloudApiConfigured()) {
      throw new Error("שרת הענן אינו מוגדר להעלאת תמונות");
    }
    const res = await fetch(`${CLOUD_API_BASE}/api/note-images?qId=${encodeURIComponent(qId)}`, {
      method: "POST",
      headers: {
        "Content-Type": item.mime || "image/webp",
        "X-User-Id": userIdentity.userId,
        "X-Client-Secret": userIdentity.clientSecret,
        "X-Image-Width": String(item.w || 0),
        "X-Image-Height": String(item.h || 0),
      },
      body: item.blob,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.ok || !data?.image?.id) {
      if (data?.quotaExceeded) {
        r2QuotaBlocked = true;
        r2QuotaReason = data.error || "";
      }
      throw new Error(data?.error || `שגיאה בהעלאת תמונה (${res.status})`);
    }
    return data.image;
  }

  function getQuestionCommunityNotesList(qId) {
    const byUser = communityNotes[qId];
    const list = [];
    if (byUser && typeof byUser === "object") {
      Object.entries(byUser).forEach(([uid, noteObj]) => {
        if (!hasNoteContent(noteObj)) return;
        list.push({
          userId: uid,
          author: noteObj.author || "אנונימי",
          emoji: noteObj.emoji || "💬",
          category: noteObj.category || "",
          text: typeof noteObj.text === "string" ? noteObj.text : "",
          images: Array.isArray(noteObj.images) ? noteObj.images : [],
          updatedAt: Number(noteObj.updatedAt) || 0,
          isMine: uid === userIdentity.userId,
        });
      });
    }
    // Put current user's note first, then newest first
    list.sort((a, b) => {
      if (a.isMine !== b.isMine) return a.isMine ? -1 : 1;
      return b.updatedAt - a.updatedAt;
    });
    return list;
  }

  function getNoteRepliesList(qId, noteUserId) {
    const raw = communityNoteReplies[qId]?.[noteUserId];
    if (!Array.isArray(raw)) return [];
    return raw.filter((r) => r && r.replyId && typeof r.text === "string" && r.text.trim());
  }

  function getNoteRepliesTree(qId, noteUserId) {
    const items = getNoteRepliesList(qId, noteUserId).slice().sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
    if (items.length === 0) return [];
    const byId = new Map(items.map((r) => [r.replyId, r]));
    const childrenByParent = new Map();
    const roots = [];
    for (const r of items) {
      const pid = r.parentReplyId && byId.has(r.parentReplyId) ? r.parentReplyId : null;
      if (!pid) {
        roots.push(r);
      } else {
        if (!childrenByParent.has(pid)) childrenByParent.set(pid, []);
        childrenByParent.get(pid).push(r);
      }
    }
    const ordered = [];
    function walk(node, depth) {
      const parent = node.parentReplyId ? byId.get(node.parentReplyId) : null;
      const effectiveReplyToAuthor = parent
        ? `${parent.emoji || "💬"} ${parent.author || "אנונימי"}`.trim()
        : (node.replyToAuthor || "");
      ordered.push({
        ...node,
        depth,
        effectiveReplyToAuthor,
        isMine: node.userId === userIdentity.userId,
      });
      const kids = childrenByParent.get(node.replyId) || [];
      for (const k of kids) walk(k, depth + 1);
    }
    for (const root of roots) walk(root, 0);
    return ordered;
  }

  function getQuestionRepliesCount(qId) {
    const byNote = communityNoteReplies[qId];
    if (!byNote || typeof byNote !== "object") return 0;
    let total = 0;
    Object.entries(byNote).forEach(([noteUid, list]) => {
      if (!communityNotes[qId]?.[noteUid]?.text?.trim()) return;
      if (Array.isArray(list)) {
        total += list.filter((r) => r && r.replyId && typeof r.text === "string" && r.text.trim()).length;
      }
    });
    return total;
  }

  function openReplyComposer(qId, noteUserId, parentReplyId = null, replyToAuthor = "") {
    if (!qId || !noteUserId) return;
    if (isSimReviewNotesActive()) simReviewState.notesExpanded = true;
    else if (isStudyMode(currentMode)) notesExpanded = true;
    activeReplyComposer = {
      qId,
      noteUserId,
      parentReplyId: parentReplyId || null,
      replyToAuthor: replyToAuthor || "",
      editReplyId: null,
      draft: "",
    };
    refreshActiveNotesUI(qId, true);
    setTimeout(() => (getActiveNotesDrawerEl() || document).querySelector(".note-reply-textarea")?.focus(), 15);
  }

  function openEditReplyComposer(qId, noteUserId, replyObj) {
    if (!qId || !noteUserId || !replyObj) return;
    if (isSimReviewNotesActive()) simReviewState.notesExpanded = true;
    else if (isStudyMode(currentMode)) notesExpanded = true;
    activeReplyComposer = {
      qId,
      noteUserId,
      parentReplyId: replyObj.parentReplyId || null,
      replyToAuthor: replyObj.replyToAuthor || "",
      editReplyId: replyObj.replyId,
      draft: replyObj.text || "",
    };
    refreshActiveNotesUI(qId, true);
    const ta = (getActiveNotesDrawerEl() || document).querySelector(".note-reply-textarea");
    if (ta) {
      ta.focus();
      ta.setSelectionRange(ta.value.length, ta.value.length);
    }
  }

  function cancelReplyComposer() {
    const qId = activeReplyComposer?.qId;
    activeReplyComposer = null;
    if (qId) {
      refreshActiveNotesUI(qId, true);
    }
  }

  function removeReplyLocallyWithDescendants(qId, noteUserId, rootReplyId) {
    const list = communityNoteReplies[qId]?.[noteUserId];
    if (!Array.isArray(list) || list.length === 0) return [rootReplyId];
    const childrenByParent = new Map();
    for (const r of list) {
      const pid = r.parentReplyId || "";
      if (!childrenByParent.has(pid)) childrenByParent.set(pid, []);
      childrenByParent.get(pid).push(r.replyId);
    }
    const toRemove = new Set();
    const stack = [rootReplyId];
    while (stack.length > 0) {
      const cur = stack.pop();
      if (!cur || toRemove.has(cur)) continue;
      toRemove.add(cur);
      const kids = childrenByParent.get(cur) || [];
      for (const k of kids) stack.push(k);
    }
    const remaining = list.filter((r) => !toRemove.has(r.replyId));
    if (remaining.length > 0) {
      communityNoteReplies[qId][noteUserId] = remaining;
    } else {
      delete communityNoteReplies[qId][noteUserId];
      if (Object.keys(communityNoteReplies[qId]).length === 0) {
        delete communityNoteReplies[qId];
      }
    }
    return Array.from(toRemove);
  }

  async function submitNoteReply() {
    if (!activeReplyComposer) return;
    const { qId, noteUserId, parentReplyId, replyToAuthor, editReplyId, draft } = activeReplyComposer;
    const ta = (getActiveNotesDrawerEl() || document).querySelector(".note-reply-textarea");
    const rawText = ta ? ta.value : draft;
    const trimmed = String(rawText || "").trim();
    if (!trimmed) {
      showToast("✏️ כתוב תגובה לפני השליחה.");
      ta?.focus();
      return;
    }

    identityNeedsCloudCheck = false;
    const now = Date.now();
    if (!communityNoteReplies[qId] || typeof communityNoteReplies[qId] !== "object") {
      communityNoteReplies[qId] = {};
    }
    if (!Array.isArray(communityNoteReplies[qId][noteUserId])) {
      communityNoteReplies[qId][noteUserId] = [];
    }

    let targetReply;
    if (editReplyId) {
      const idx = communityNoteReplies[qId][noteUserId].findIndex((r) => r.replyId === editReplyId);
      if (idx < 0) return;
      targetReply = {
        ...communityNoteReplies[qId][noteUserId][idx],
        author: userIdentity.name,
        emoji: userIdentity.emoji,
        category: userIdentity.category,
        text: trimmed,
        updatedAt: now,
      };
      communityNoteReplies[qId][noteUserId][idx] = targetReply;
      const existingOp = pendingReplyDirtyOps.get(editReplyId);
      pendingReplyDirtyOps.set(editReplyId, {
        action: existingOp?.action === "create" ? "create" : "update",
        qId,
        noteUserId,
        reply: { ...targetReply },
      });
    } else {
      const replyId = `r_${now.toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
      targetReply = {
        replyId,
        parentReplyId: parentReplyId || null,
        replyToAuthor: replyToAuthor || "",
        userId: userIdentity.userId,
        author: userIdentity.name,
        emoji: userIdentity.emoji,
        category: userIdentity.category,
        text: trimmed,
        createdAt: now,
        updatedAt: now,
      };
      communityNoteReplies[qId][noteUserId].push(targetReply);
      pendingReplyDirtyOps.set(replyId, {
        action: "create",
        qId,
        noteUserId,
        reply: { ...targetReply },
      });
    }

    activeReplyComposer = null;
    lastNoteMutationAt = now;
    saveCommunityNoteRepliesCache();
    refreshActiveNotesUI(qId, true);

    const syncOk = await enqueueNoteReplyCloudSync();
    if (editReplyId) {
      showToast(syncOk ? "✏️ התגובה עודכנה בענן!" : "✏️ התגובה עודכנה מקומית.");
    } else {
      showToast(syncOk ? "💬 התגובה נוספה ונשמרה בענן!" : "💬 התגובה נוספה מקומית.");
    }
  }

  async function deleteMyNoteReply(qId, noteUserId, replyId) {
    if (!qId || !noteUserId || !replyId) return;
    if (activeReplyComposer?.editReplyId === replyId || activeReplyComposer?.parentReplyId === replyId) {
      activeReplyComposer = null;
    }
    const existingOp = pendingReplyDirtyOps.get(replyId);
    const removedIds = removeReplyLocallyWithDescendants(qId, noteUserId, replyId);
    removedIds.forEach((id) => {
      if (id !== replyId) pendingReplyDirtyOps.delete(id);
    });
    if (existingOp?.action === "create") {
      pendingReplyDirtyOps.delete(replyId);
    } else {
      pendingReplyDirtyOps.set(replyId, { action: "delete", qId, noteUserId, reply: null });
    }
    saveCommunityNoteRepliesCache();
    refreshActiveNotesUI(qId, true);
    const syncOk = await enqueueNoteReplyCloudSync();
    showToast(syncOk ? "🗑️ התגובה נמחקה." : "🗑️ התגובה נמחקה מקומית.");
  }

  function formatNoteTime(ts) {
    if (!ts) return "";
    try {
      return new Date(ts).toLocaleString("he-IL", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "";
    }
  }

  function updateNoteSyncBadgeFor(statusEl, curQId) {
    if (!statusEl) return;
    const hasImageDraft = Boolean(curQId && Array.isArray(noteImageDrafts[curQId]) && noteImageDrafts[curQId].length > 0);
    const hasDraft = Boolean(curQId && ((noteDrafts[curQId] || "").trim().length > 0 || hasImageDraft || editingNoteQIds.has(curQId)));
    if (noteSyncState === "saving") statusEl.textContent = "שומר לענן... ⏳";
    else if (hasDraft) statusEl.textContent = "טיוטה · לחץ Enter לשליחה";
    else if (noteSyncState === "offline") statusEl.textContent = "שמור מקומית (אופליין) 💾";
    else if (noteSyncState === "error") statusEl.textContent = "ממתין לסנכרון ⚠️";
    else statusEl.textContent = "מסונכרן ☁️";
  }

  function updateNoteSyncBadge() {
    updateNoteSyncBadgeFor(el("noteSyncStatus"), filteredList?.[currentIndex]?.id);
    updateNoteSyncBadgeFor(el("simReviewNoteSyncStatus"), getActiveSimReviewQuestion()?.id);
  }

  function startEditMyNote(qId) {
    const existingNote = communityNotes[qId]?.[userIdentity.userId];
    const existing = existingNote?.text || "";
    noteDrafts[qId] = existing;
    revokeNoteImageDraftUrls(noteImageDrafts[qId]);
    const existingImgs = Array.isArray(existingNote?.images) ? existingNote.images : [];
    if (existingImgs.length > 0) {
      noteImageDrafts[qId] = existingImgs.map((img) => ({ kind: "remote", ...img }));
    } else {
      delete noteImageDrafts[qId];
    }
    editingNoteQIds.add(qId);
    if (isSimReviewNotesActive()) simReviewState.notesExpanded = true;
    else if (isStudyMode(currentMode)) notesExpanded = true;
    refreshActiveNotesUI(qId, false);
    const inputEl = getActiveNoteInputEl();
    if (inputEl) {
      inputEl.focus();
      inputEl.setSelectionRange(inputEl.value.length, inputEl.value.length);
    }
  }

  function cancelEditMyNote(qId) {
    editingNoteQIds.delete(qId);
    delete noteDrafts[qId];
    revokeNoteImageDraftUrls(noteImageDrafts[qId]);
    delete noteImageDrafts[qId];
    refreshActiveNotesUI(qId, false);
  }

  async function deleteMyNote(qId) {
    editingNoteQIds.delete(qId);
    delete noteDrafts[qId];
    revokeNoteImageDraftUrls(noteImageDrafts[qId]);
    delete noteImageDrafts[qId];
    delete progress.notes[qId];
    if (!progress.noteUpdatedAt) progress.noteUpdatedAt = {};
    progress.noteUpdatedAt[qId] = Date.now();
    saveProgress();

    if (communityNotes[qId]) {
      delete communityNotes[qId][userIdentity.userId];
      if (Object.keys(communityNotes[qId]).length === 0) {
        delete communityNotes[qId];
      }
    }
    if (communityNoteReplies[qId]?.[userIdentity.userId]) {
      delete communityNoteReplies[qId][userIdentity.userId];
      if (Object.keys(communityNoteReplies[qId]).length === 0) {
        delete communityNoteReplies[qId];
      }
      saveCommunityNoteRepliesCache();
    }

    pendingDirtyQIds.add(qId);
    lastNoteMutationAt = Date.now();
    leaderboardLastFetchedAt = 0;
    saveCommunityNotesCache();
    noteSyncState = "saving";
    refreshActiveNotesUI(qId, false);
    await enqueueCloudSync();
    if (noteSyncState === "synced") {
      showToast("🗑️ ההערה שלך נמחקה.");
    }
  }

  async function submitNoteFor(q, inputEl) {
    if (!q || !inputEl) return;
    const rawText = inputEl.value;
    const trimmed = rawText.trim();
    const draftImgs = Array.isArray(noteImageDrafts[q.id]) ? noteImageDrafts[q.id] : [];
    const isEditing = editingNoteQIds.has(q.id);

    if (!trimmed && draftImgs.length === 0) {
      if (isEditing) {
        await deleteMyNote(q.id);
      } else {
        showToast("✏️ כתוב הערה או צרף תמונה לפני השליחה.");
        inputEl.focus();
      }
      return;
    }

    const localImgs = draftImgs.filter((item) => item.kind === "local");
    let finalImages = [];
    if (localImgs.length > 0) {
      noteSyncState = "saving";
      updateNoteSyncBadge();
      try {
        const uploadedMap = new Map();
        await Promise.all(
          localImgs.map(async (item) => {
            const uploaded = await uploadNoteImageBlob(q.id, item);
            uploadedMap.set(item.tempId, uploaded);
          })
        );
        finalImages = draftImgs.map((item) => {
          if (item.kind === "local") {
            return uploadedMap.get(item.tempId);
          }
          const out = { id: item.id, w: item.w || 0, h: item.h || 0, bytes: item.bytes || 0 };
          if (item.ext && item.ext !== "webp") out.ext = item.ext;
          return out;
        });
      } catch (err) {
        noteSyncState = "error";
        updateNoteSyncBadge();
        showToast(`⚠️ ${err?.message || "העלאת התמונה נכשלה"}`);
        return;
      }
    } else {
      finalImages = draftImgs.map((item) => {
        const out = { id: item.id, w: item.w || 0, h: item.h || 0, bytes: item.bytes || 0 };
        if (item.ext && item.ext !== "webp") out.ext = item.ext;
        return out;
      });
    }

    identityNeedsCloudCheck = false;
    if (trimmed) {
      progress.notes[q.id] = rawText;
    } else {
      delete progress.notes[q.id];
    }
    if (!progress.noteUpdatedAt) progress.noteUpdatedAt = {};
    progress.noteUpdatedAt[q.id] = Date.now();
    saveProgress();

    if (!communityNotes[q.id] || typeof communityNotes[q.id] !== "object") {
      communityNotes[q.id] = {};
    }
    communityNotes[q.id][userIdentity.userId] = {
      author: userIdentity.name,
      emoji: userIdentity.emoji,
      category: userIdentity.category,
      text: rawText,
      images: finalImages,
      updatedAt: Date.now(),
    };

    delete noteDrafts[q.id];
    revokeNoteImageDraftUrls(noteImageDrafts[q.id]);
    delete noteImageDrafts[q.id];
    editingNoteQIds.delete(q.id);
    inputEl.value = "";

    pendingDirtyQIds.add(q.id);
    lastNoteMutationAt = Date.now();
    leaderboardLastFetchedAt = 0;
    saveCommunityNotesCache();
    noteSyncState = "saving";
    refreshActiveNotesUI(q.id, false);

    await enqueueCloudSync();
    if (noteSyncState === "synced") {
      showToast(isEditing ? "✏️ ההערה עודכנה בענן!" : "💬 ההערה נשלחה ונשמרה בענן!");
    }
  }

  function bindNoteEditorEvents({
    toggleBtn,
    refreshBtn,
    cancelBtn,
    inputEl,
    sendBtn,
    attachBtn,
    fileInputEl,
    editorWrapEl,
    getQuestion,
    onToggle,
    onImagesUpdated,
  }) {
    if (toggleBtn && onToggle) {
      toggleBtn.onclick = onToggle;
    }
    if (refreshBtn) {
      refreshBtn.onclick = () => {
        bootstrapCloudState(true);
      };
    }
    if (cancelBtn) {
      cancelBtn.onclick = () => {
        const q = getQuestion();
        if (q) cancelEditMyNote(q.id);
      };
    }
    if (attachBtn && fileInputEl) {
      attachBtn.onclick = () => {
        fileInputEl.value = "";
        fileInputEl.click();
      };
      fileInputEl.onchange = () => {
        const q = getQuestion();
        if (q && fileInputEl.files?.length) {
          addFilesToNoteDraft(q.id, fileInputEl.files, onImagesUpdated);
        }
        fileInputEl.value = "";
      };
    }
    const dropHost = editorWrapEl || inputEl?.closest(".my-note-editor");
    if (dropHost) {
      dropHost.ondragover = (e) => {
        if (e.dataTransfer?.types && Array.from(e.dataTransfer.types).includes("Files")) {
          e.preventDefault();
          dropHost.classList.add("is-drag-over");
        }
      };
      dropHost.ondragleave = (e) => {
        if (!dropHost.contains(e.relatedTarget)) {
          dropHost.classList.remove("is-drag-over");
        }
      };
      dropHost.ondrop = (e) => {
        dropHost.classList.remove("is-drag-over");
        const files = e.dataTransfer?.files;
        if (!files || files.length === 0) return;
        const hasImg = Array.from(files).some((f) => String(f.type || "").startsWith("image/"));
        if (!hasImg) return;
        e.preventDefault();
        const q = getQuestion();
        if (q) addFilesToNoteDraft(q.id, files, onImagesUpdated);
      };
    }
    if (!inputEl) return;

    inputEl.oninput = (e) => {
      const q = getQuestion();
      if (!q) return;
      noteDrafts[q.id] = e.target.value;
      updateNoteSyncBadge();
    };

    inputEl.onpaste = (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const imageFiles = [];
      for (const item of items) {
        if (item.kind === "file" && String(item.type || "").startsWith("image/")) {
          const f = item.getAsFile();
          if (f) imageFiles.push(f);
        }
      }
      if (imageFiles.length > 0) {
        e.preventDefault();
        const q = getQuestion();
        if (q) addFilesToNoteDraft(q.id, imageFiles, onImagesUpdated);
      }
    };

    let lastNoteShiftDown = false;
    let lastNoteEnterSubmitAt = 0;

    function triggerEnterSubmit() {
      const now = Date.now();
      if (now - lastNoteEnterSubmitAt < 100) return;
      lastNoteEnterSubmitAt = now;
      const q = getQuestion();
      if (q) submitNoteFor(q, inputEl);
    }

    inputEl.onkeydown = (e) => {
      lastNoteShiftDown = e.shiftKey;
      const isEnter = e.key === "Enter" || e.code === "Enter" || e.code === "NumpadEnter" || e.keyCode === 13;
      if (isEnter && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        triggerEnterSubmit();
      }
    };

    inputEl.onkeyup = (e) => {
      lastNoteShiftDown = e.shiftKey;
    };

    inputEl.onbeforeinput = (e) => {
      if ((e.inputType === "insertLineBreak" || (e.inputType === "insertText" && e.data === "\n")) && !lastNoteShiftDown) {
        e.preventDefault();
        triggerEnterSubmit();
      }
    };

    if (sendBtn) {
      sendBtn.onclick = () => {
        const q = getQuestion();
        if (q) submitNoteFor(q, inputEl);
      };
    }
  }

  function createInlineReplyEditorEl(composer) {
    const editor = document.createElement("div");
    editor.className = "note-reply-editor" + (composer.parentReplyId ? " is-nested" : "");

    const editorHead = document.createElement("div");
    editorHead.className = "note-reply-editor-head";

    const labelSpan = document.createElement("span");
    if (composer.editReplyId) {
      labelSpan.textContent = `✏️ עריכת תגובה בתור ${userIdentity.emoji} ${userIdentity.name}`;
    } else if (composer.replyToAuthor) {
      labelSpan.textContent = `↩️ תגובה ל-${composer.replyToAuthor} בתור ${userIdentity.emoji} ${userIdentity.name}`;
    } else {
      labelSpan.textContent = `💬 תגובה בתור ${userIdentity.emoji} ${userIdentity.name}`;
    }

    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.className = "link-btn";
    cancelBtn.textContent = "ביטול";
    cancelBtn.onclick = cancelReplyComposer;

    editorHead.append(labelSpan, cancelBtn);

    const row = document.createElement("div");
    row.className = "note-reply-input-row";

    const ta = document.createElement("textarea");
    ta.className = "note-reply-textarea";
    ta.rows = 2;
    ta.placeholder = "כתוב תגובה... (Enter לשליחה, Shift+Enter לשורה חדשה)";
    ta.value = composer.draft || "";
    ta.addEventListener("input", () => {
      if (activeReplyComposer) activeReplyComposer.draft = ta.value;
    });
    ta.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        cancelReplyComposer();
        return;
      }
      if ((e.key === "Enter" || e.code === "Enter" || e.code === "NumpadEnter") && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        submitNoteReply();
      }
    });

    const sendBtn = document.createElement("button");
    sendBtn.type = "button";
    sendBtn.className = "btn-primary note-send-btn";
    sendBtn.title = composer.editReplyId ? "שמור תגובה" : "שלח תגובה (Enter)";
    sendBtn.textContent = composer.editReplyId ? "💾" : "שלח";
    sendBtn.onclick = submitNoteReply;

    row.append(ta, sendBtn);
    editor.append(editorHead, row);
    return editor;
  }

  function renderNotesInto(q, refs, { expanded = false, preserveFocus = false, titlePrefix = "הערות לשאלה זו", emptyTitle = "אין הערות עדיין לשאלה זו" } = {}) {
    if (!q || !refs?.toggleBtn || !refs?.drawerEl || !refs?.listEl || !refs?.inputEl) return;
    updateIdentityUI();
    const notesList = getQuestionCommunityNotesList(q.id);
    const totalReplies = getQuestionRepliesCount(q.id);

    refs.toggleBtn.setAttribute("aria-expanded", expanded ? "true" : "false");
    refs.toggleBtn.classList.toggle("open", expanded);
    refs.toggleBtn.classList.toggle("has-notes", notesList.length > 0);

    if (refs.titleEl) {
      refs.titleEl.textContent = notesList.length > 0
        ? (totalReplies > 0
          ? `${titlePrefix} (${notesList.length} · ${totalReplies} תגובות)`
          : `${titlePrefix} (${notesList.length})`)
        : emptyTitle;
    }

    if (refs.previewEl) {
      refs.previewEl.innerHTML = "";
      const maxPreview = 5;
      notesList.slice(0, maxPreview).forEach((n) => {
        const chip = document.createElement("span");
        chip.className = "author-chip-mini" + (n.isMine ? " is-mine" : "");
        chip.textContent = `${n.emoji} ${n.author}`;
        refs.previewEl.appendChild(chip);
      });
      if (notesList.length > maxPreview) {
        const more = document.createElement("span");
        more.className = "author-chip-mini";
        more.textContent = `+${notesList.length - maxPreview}`;
        refs.previewEl.appendChild(more);
      }
    }

    if (refs.arrowEl) {
      refs.arrowEl.textContent = expanded
        ? "הסתר הערות 🔼"
        : notesList.length > 0
        ? "הצג הערות 🔽"
        : "הוסף הערה 🔽";
    }

    refs.drawerEl.classList.toggle("hidden", !expanded);

    const listEl = refs.listEl;
    listEl.innerHTML = "";
    if (notesList.length === 0) {
      const emptyMsg = document.createElement("div");
      emptyMsg.className = "community-notes-empty";
      emptyMsg.textContent = "אין עדיין הערות משותפות לשאלה זו. כתוב הערה למטה והיא תשותף עם כולם!";
      listEl.appendChild(emptyMsg);
    } else {
      notesList.forEach((n) => {
        const repliesTree = getNoteRepliesTree(q.id, n.userId);
        const card = document.createElement("div");
        card.className = "community-note-card" + (n.isMine ? " is-mine" : "");

        const head = document.createElement("div");
        head.className = "community-note-head";

        const authorSpan = document.createElement("span");
        authorSpan.className = "community-note-author";
        authorSpan.textContent = `${n.emoji} ${n.author}`;
        if (n.isMine) {
          const mineBadge = document.createElement("span");
          mineBadge.className = "community-note-mine-badge";
          mineBadge.textContent = "שלי";
          authorSpan.appendChild(mineBadge);
        }

        const headActions = document.createElement("div");
        headActions.className = "community-note-head-actions";

        const timeSpan = document.createElement("span");
        timeSpan.className = "community-note-time";
        timeSpan.textContent = formatNoteTime(n.updatedAt);
        headActions.appendChild(timeSpan);

        const replyBtn = document.createElement("button");
        replyBtn.type = "button";
        replyBtn.className = "note-card-action-btn";
        replyBtn.title = "הגב להערה זו";
        replyBtn.textContent = "💬 הגב";
        replyBtn.onclick = () => openReplyComposer(q.id, n.userId, null, `${n.emoji} ${n.author}`);
        headActions.appendChild(replyBtn);

        if (n.isMine) {
          const editBtn = document.createElement("button");
          editBtn.type = "button";
          editBtn.className = "note-card-action-btn";
          editBtn.title = "ערוך את ההערה שלי";
          editBtn.textContent = "✏️ ערוך";
          editBtn.onclick = () => startEditMyNote(q.id);

          const delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.className = "note-card-action-btn danger";
          delBtn.title = "מחק את ההערה שלי";
          delBtn.textContent = "🗑️ מחק";
          delBtn.onclick = () => deleteMyNote(q.id);

          headActions.append(editBtn, delBtn);
        } else if (canModerate()) {
          const adminDelBtn = document.createElement("button");
          adminDelBtn.type = "button";
          adminDelBtn.className = "note-card-action-btn danger admin-del";
          adminDelBtn.title = isFullAdmin() ? "מחק הערה כמנהל" : "מחק הערה כמפקח";
          adminDelBtn.textContent = "🗑️ הסר";
          adminDelBtn.onclick = () => adminDeleteNote(q.id, n.userId);
          headActions.appendChild(adminDelBtn);
        }

        head.append(authorSpan, headActions);

        const textDiv = document.createElement("div");
        textDiv.className = "community-note-text";
        textDiv.textContent = n.text;

        card.append(head);
        if (n.text && n.text.trim()) {
          card.appendChild(textDiv);
        }
        const imagesGrid = createNoteImagesGridEl(n.images, `תמונה בהערה של ${n.author}`);
        if (imagesGrid) {
          card.appendChild(imagesGrid);
        }

        const isReplyingDirectlyToNote =
          activeReplyComposer &&
          activeReplyComposer.qId === q.id &&
          activeReplyComposer.noteUserId === n.userId &&
          !activeReplyComposer.parentReplyId &&
          !activeReplyComposer.editReplyId;

        if (repliesTree.length > 0 || isReplyingDirectlyToNote) {
          const repliesWrap = document.createElement("div");
          repliesWrap.className = "note-replies-list";

          repliesTree.forEach((r) => {
            const isEditingThisReply =
              activeReplyComposer &&
              activeReplyComposer.qId === q.id &&
              activeReplyComposer.noteUserId === n.userId &&
              activeReplyComposer.editReplyId === r.replyId;

            if (isEditingThisReply) {
              repliesWrap.appendChild(createInlineReplyEditorEl(activeReplyComposer));
              return;
            }

            const rCard = document.createElement("div");
            rCard.className =
              "note-reply-card" +
              (r.depth > 0 ? " is-nested" : "") +
              (r.isMine ? " is-mine" : "");

            const rHead = document.createElement("div");
            rHead.className = "note-reply-head";

            const rAuthor = document.createElement("span");
            rAuthor.className = "note-reply-author";
            rAuthor.textContent = `${r.emoji} ${r.author}`;
            if (r.isMine) {
              const rMineBadge = document.createElement("span");
              rMineBadge.className = "community-note-mine-badge";
              rMineBadge.textContent = "שלי";
              rAuthor.appendChild(rMineBadge);
            }
            if (r.parentReplyId && r.effectiveReplyToAuthor) {
              const ctxSpan = document.createElement("span");
              ctxSpan.className = "note-reply-context";
              ctxSpan.textContent = `↩️ בתגובה ל-${r.effectiveReplyToAuthor}`;
              rAuthor.appendChild(ctxSpan);
            }

            const rActions = document.createElement("div");
            rActions.className = "community-note-head-actions";

            const rTime = document.createElement("span");
            rTime.className = "community-note-time";
            rTime.textContent = formatNoteTime(r.updatedAt || r.createdAt);
            rActions.appendChild(rTime);

            const rReplyBtn = document.createElement("button");
            rReplyBtn.type = "button";
            rReplyBtn.className = "note-card-action-btn";
            rReplyBtn.title = "הגב לתגובה זו";
            rReplyBtn.textContent = "💬 הגב";
            rReplyBtn.onclick = () => openReplyComposer(q.id, n.userId, r.replyId, `${r.emoji} ${r.author}`);
            rActions.appendChild(rReplyBtn);

            if (r.isMine) {
              const rEditBtn = document.createElement("button");
              rEditBtn.type = "button";
              rEditBtn.className = "note-card-action-btn";
              rEditBtn.title = "ערוך תגובה";
              rEditBtn.textContent = "✏️ ערוך";
              rEditBtn.onclick = () => openEditReplyComposer(q.id, n.userId, r);

              const rDelBtn = document.createElement("button");
              rDelBtn.type = "button";
              rDelBtn.className = "note-card-action-btn danger";
              rDelBtn.title = "מחק תגובה";
              rDelBtn.textContent = "🗑️ מחק";
              rDelBtn.onclick = () => deleteMyNoteReply(q.id, n.userId, r.replyId);

              rActions.append(rEditBtn, rDelBtn);
            } else if (canModerate()) {
              const rAdminDel = document.createElement("button");
              rAdminDel.type = "button";
              rAdminDel.className = "note-card-action-btn danger admin-del";
              rAdminDel.title = isFullAdmin() ? "מחק תגובה כמנהל" : "מחק תגובה כמפקח";
              rAdminDel.textContent = "🗑️ הסר";
              rAdminDel.onclick = () => adminDeleteNoteReply(q.id, n.userId, r.replyId);
              rActions.appendChild(rAdminDel);
            }

            rHead.append(rAuthor, rActions);

            const rText = document.createElement("div");
            rText.className = "note-reply-text";
            rText.textContent = r.text;

            rCard.append(rHead, rText);
            repliesWrap.appendChild(rCard);

            const isReplyingToThisReply =
              activeReplyComposer &&
              activeReplyComposer.qId === q.id &&
              activeReplyComposer.noteUserId === n.userId &&
              activeReplyComposer.parentReplyId === r.replyId &&
              !activeReplyComposer.editReplyId;
            if (isReplyingToThisReply) {
              repliesWrap.appendChild(createInlineReplyEditorEl(activeReplyComposer));
            }
          });

          if (isReplyingDirectlyToNote) {
            repliesWrap.appendChild(createInlineReplyEditorEl(activeReplyComposer));
          }
          card.appendChild(repliesWrap);
        }

        listEl.appendChild(card);
      });
    }

    if (refs.cancelEditBtn) {
      refs.cancelEditBtn.classList.toggle("hidden", !editingNoteQIds.has(q.id));
    }

    if (!(preserveFocus && document.activeElement === refs.inputEl)) {
      refs.inputEl.value = noteDrafts[q.id] ?? "";
    }
    renderNoteDraftImagesStrip(refs.draftImagesEl, q.id);
    updateNoteSyncBadgeFor(refs.syncStatusEl, q.id);
  }

  function renderNotesSection(q, preserveFocus = false) {
    renderNotesInto(
      q,
      {
        toggleBtn: el("btnToggleNotes"),
        titleEl: el("notesToggleTitle"),
        previewEl: el("notesAuthorsPreview"),
        arrowEl: el("notesToggleArrow"),
        drawerEl: el("qNotesDrawer"),
        listEl: el("communityNotesList"),
        cancelEditBtn: el("btnCancelEditNote"),
        syncStatusEl: el("noteSyncStatus"),
        inputEl: el("qNoteInput"),
        draftImagesEl: el("qNoteDraftImages"),
      },
      {
        expanded: notesExpanded,
        preserveFocus,
        titlePrefix: "הערות לשאלה זו",
        emptyTitle: "אין הערות עדיין לשאלה זו",
      }
    );
  }

  function renderSimReviewNotesSection(preserveFocus = false) {
    const q = getActiveSimReviewQuestion();
    if (!q) return;
    renderNotesInto(
      q,
      {
        toggleBtn: el("btnToggleSimReviewNotes"),
        titleEl: el("simReviewNotesToggleTitle"),
        previewEl: el("simReviewNotesAuthorsPreview"),
        arrowEl: el("simReviewNotesToggleArrow"),
        drawerEl: el("simReviewNotesDrawer"),
        listEl: el("simReviewCommunityNotesList"),
        cancelEditBtn: el("btnSimReviewCancelEditNote"),
        syncStatusEl: el("simReviewNoteSyncStatus"),
        inputEl: el("simReviewNoteInput"),
        draftImagesEl: el("simReviewNoteDraftImages"),
      },
      {
        expanded: simReviewState.notesExpanded,
        preserveFocus,
        titlePrefix: "הערות ופנינים לשאלה זו",
        emptyTitle: "הערות ופנינים לשאלה זו (אין עדיין)",
      }
    );
  }

  function toggleNotesDrawer(forceState = null) {
    if (filteredList.length === 0) return;
    notesExpanded = forceState !== null ? Boolean(forceState) : !notesExpanded;
    renderNotesSection(filteredList[currentIndex], true);
  }

  function normalizeCloudPayload(raw) {
    if (raw && typeof raw === "object" && raw.notes && typeof raw.notes === "object") {
      return { version: 1, notes: raw.notes };
    }
    return { version: 1, notes: {} };
  }

  function mergeCloudIntoLocal(cloudPayload) {
    const normalized = normalizeCloudPayload(cloudPayload);
    const merged = {};

    // Start from cloud notes
    Object.entries(normalized.notes).forEach(([qId, byUser]) => {
      if (!byUser || typeof byUser !== "object") return;
      merged[qId] = {};
      Object.entries(byUser).forEach(([uid, noteObj]) => {
        if (hasNoteContent(noteObj)) {
          merged[qId][uid] = { ...noteObj };
        }
      });
      if (Object.keys(merged[qId]).length === 0) delete merged[qId];
    });

    // Preserve any local unsynced edits for current user
    pendingDirtyQIds.forEach((qId) => {
      const localMine = communityNotes[qId]?.[userIdentity.userId];
      if (!merged[qId]) merged[qId] = {};
      if (hasNoteContent(localMine)) {
        merged[qId][userIdentity.userId] = { ...localMine };
      } else {
        delete merged[qId][userIdentity.userId];
        if (Object.keys(merged[qId]).length === 0) delete merged[qId];
      }
    });

    communityNotes = merged;
    saveCommunityNotesCache();
  }

  function normalizeCloudNoteRepliesPayload(raw) {
    if (raw && typeof raw === "object" && raw.noteReplies && typeof raw.noteReplies === "object") {
      return { version: 1, noteReplies: raw.noteReplies };
    }
    return { version: 1, noteReplies: {} };
  }

  function mergeCloudNoteRepliesIntoLocal(cloudPayload) {
    const normalized = normalizeCloudNoteRepliesPayload(cloudPayload);
    const merged = {};

    Object.entries(normalized.noteReplies).forEach(([qId, byNoteUser]) => {
      if (!byNoteUser || typeof byNoteUser !== "object") return;
      merged[qId] = {};
      Object.entries(byNoteUser).forEach(([noteUserId, list]) => {
        if (!Array.isArray(list)) return;
        if (!communityNotes[qId]?.[noteUserId]?.text?.trim()) return;
        const clean = list.filter((r) => r && r.replyId && typeof r.text === "string" && r.text.trim()).map((r) => ({ ...r }));
        if (clean.length > 0) merged[qId][noteUserId] = clean;
      });
      if (Object.keys(merged[qId]).length === 0) delete merged[qId];
    });

    pendingReplyDirtyOps.forEach((op, replyId) => {
      const { action, qId, noteUserId, reply } = op;
      if (!communityNotes[qId]?.[noteUserId]?.text?.trim()) return;
      if (!merged[qId]) merged[qId] = {};
      if (!Array.isArray(merged[qId][noteUserId])) merged[qId][noteUserId] = [];
      const arr = merged[qId][noteUserId];
      const idx = arr.findIndex((r) => r.replyId === replyId);
      if (action === "delete") {
        if (idx >= 0) arr.splice(idx, 1);
      } else if (reply) {
        if (idx >= 0) arr[idx] = { ...reply };
        else arr.push({ ...reply });
      }
      if (arr.length === 0) delete merged[qId][noteUserId];
      if (Object.keys(merged[qId]).length === 0) delete merged[qId];
    });

    communityNoteReplies = merged;
    saveCommunityNoteRepliesCache();
  }

  function normalizeCloudProblemFlagsPayload(raw) {
    if (raw && typeof raw === "object" && raw.problemFlags && typeof raw.problemFlags === "object") {
      return { version: 1, problemFlags: raw.problemFlags };
    }
    return { version: 1, problemFlags: {} };
  }

  function mergeCloudProblemFlagsIntoLocal(cloudPayload) {
    const normalized = normalizeCloudProblemFlagsPayload(cloudPayload);
    const merged = {};

    Object.entries(normalized.problemFlags).forEach(([qId, byProbUser]) => {
      if (!byProbUser || typeof byProbUser !== "object") return;
      merged[qId] = {};
      Object.entries(byProbUser).forEach(([probUserId, byFlagger]) => {
        if (!byFlagger || typeof byFlagger !== "object") return;
        if (!isValidProblemEntry(communityProblems[qId]?.[probUserId])) return;
        merged[qId][probUserId] = {};
        Object.entries(byFlagger).forEach(([flaggerUserId, flagObj]) => {
          if (!flagObj || typeof flagObj !== "object") return;
          merged[qId][probUserId][flaggerUserId] = { ...flagObj };
        });
        if (Object.keys(merged[qId][probUserId]).length === 0) {
          delete merged[qId][probUserId];
        }
      });
      if (Object.keys(merged[qId]).length === 0) delete merged[qId];
    });

    pendingProblemFlagDirtyKeys.forEach((dirtyKey) => {
      const sepIdx = dirtyKey.indexOf("\0");
      if (sepIdx <= 0) return;
      const qId = dirtyKey.slice(0, sepIdx);
      const problemUserId = dirtyKey.slice(sepIdx + 1);
      const localMine = communityProblemFlags[qId]?.[problemUserId]?.[userIdentity.userId];
      if (!merged[qId]) merged[qId] = {};
      if (!merged[qId][problemUserId]) merged[qId][problemUserId] = {};
      if (localMine && isValidProblemEntry(communityProblems[qId]?.[problemUserId])) {
        merged[qId][problemUserId][userIdentity.userId] = { ...localMine };
      } else {
        delete merged[qId][problemUserId][userIdentity.userId];
        if (Object.keys(merged[qId][problemUserId]).length === 0) delete merged[qId][problemUserId];
        if (Object.keys(merged[qId]).length === 0) delete merged[qId];
      }
    });

    communityProblemFlags = merged;
    saveCommunityProblemFlagsCache();
  }

  function handleUserBlockedState(blocked, reason = "", { showNotice = true } = {}) {
    const wasBlocked = userBlockedInfo.blocked;
    const cleanReason = String(reason || "").trim();
    userBlockedInfo = { blocked: Boolean(blocked), reason: cleanReason };
    if (Boolean(blocked) !== wasBlocked) {
      updateAdminUI();
    }
    if (blocked) {
      cloudProgressSyncState = "error";
      updateSyncStatusUI();
      if (showNotice && !wasBlocked) {
        const msg = cleanReason
          ? `🚫 חשבונך נחסם על ידי המנהל: ${cleanReason}`
          : "🚫 חשבונך נחסם על ידי המנהל.";
        showToast(msg);
      }
    }
  }

  function applyServerIdentityUpdate(serverIdentity) {
    if (!serverIdentity || typeof serverIdentity !== "object") return false;
    if (serverIdentity.userId && serverIdentity.userId !== userIdentity.userId) return false;
    const nextName = String(serverIdentity.name || "").trim();
    const nextEmoji = String(serverIdentity.emoji || "").trim() || userIdentity.emoji;
    const nextCategory = String(serverIdentity.category ?? userIdentity.category ?? "").trim();
    if (!nextName) return false;

    const changed =
      nextName !== userIdentity.name ||
      nextEmoji !== userIdentity.emoji ||
      nextCategory !== String(userIdentity.category || "");

    const isAdminRenamed = Boolean(Number(serverIdentity.adminRenamedAt) > 0);
    const prevRole = userIdentity.role === "supervisor" ? "supervisor" : "user";
    const nextRole = serverIdentity.role === "supervisor" ? "supervisor" : "user";
    const roleChanged = serverIdentity.role !== undefined && nextRole !== prevRole;
    if (!changed && !roleChanged && (!isAdminRenamed || userIdentity.adminAssigned)) return false;

    const oldName = userIdentity.name;
    userIdentity = {
      ...userIdentity,
      name: nextName,
      emoji: nextEmoji,
      category: nextCategory,
      adminAssigned: isAdminRenamed || userIdentity.adminAssigned,
      role: serverIdentity.role !== undefined ? nextRole : prevRole,
    };
    if (oldName && oldName !== nextName && takenNamesMap[oldName] === userIdentity.userId) {
      delete takenNamesMap[oldName];
    }
    takenNamesMap[nextName] = userIdentity.userId;
    saveTakenNamesCache();
    saveUserIdentity();
    if (!el("syncModal")?.classList.contains("hidden")) {
      renderSyncModal();
    }
    if (roleChanged) {
      updateAdminUI();
      if (nextRole !== "supervisor" && !isFullAdmin()) {
        closeAdminQuestionModal();
        closeAdminDashboardModal();
      }
      showToast(
        nextRole === "supervisor"
          ? "🎓 הוגדרת כמפקח! כעת פתוח בפניך דאשבורד למפקח (עריכת שאלות ומודרציה)."
          : "ℹ️ הרשאת המפקח שלך הוסרה."
      );
    }
    if (changed) {
      showToast(`✏️ שם המשתמש שלך עודכן ל־${nextEmoji} ${nextName}`);
    }
    return changed || roleChanged;
  }

  function isAutomatedBrowserClient() {
    try {
      return Boolean(navigator.webdriver);
    } catch {
      return false;
    }
  }

  function hasCloudRegistrationEligibility() {
    return Boolean(
      identityRegisteredInCloud ||
      userIdentity?.cloudRegistered ||
      userIdentity?.syncCodeRegistered ||
      userIdentity?.adminAssigned ||
      adminState?.authenticated ||
      hasSubstantialLocalProgress(progress)
    );
  }

  function clearLazyRegistrationTimer() {
    if (lazyRegisterTimer) {
      clearTimeout(lazyRegisterTimer);
      lazyRegisterTimer = null;
    }
  }

  function markCloudIdentityRegistered() {
    identityRegisteredInCloud = true;
    clearLazyRegistrationTimer();
    if (userIdentity && !userIdentity.cloudRegistered) {
      userIdentity = { ...userIdentity, cloudRegistered: true };
      saveUserIdentity();
    }
  }

  async function ensureIdentityRegisteredInCloud() {
    if (!isCloudApiConfigured()) return false;
    clearLazyRegistrationTimer();
    if (identityRegisteredInCloud) return true;
    if (lazyRegisterPromise) return lazyRegisterPromise;
    lazyRegisterPromise = (async () => {
      const ok = await registerIdentityPing(false);
      if (ok && !userIdentity.syncCodeRegistered) {
        await ensureSyncCodeRegistered();
      }
      return ok;
    })().finally(() => {
      lazyRegisterPromise = null;
    });
    return lazyRegisterPromise;
  }

  function scheduleLazyCloudRegistration() {
    if (!isCloudApiConfigured()) return;
    if (identityRegisteredInCloud || hasCloudRegistrationEligibility()) {
      clearLazyRegistrationTimer();
      return;
    }
    if (isAutomatedBrowserClient() || !hasHumanInteractionSignal) return;
    if (document.visibilityState === "hidden" || lazyRegisterTimer) return;
    lazyRegisterTimer = setTimeout(() => {
      lazyRegisterTimer = null;
      if (
        document.visibilityState !== "hidden" &&
        !identityRegisteredInCloud &&
        hasHumanInteractionSignal &&
        !isAutomatedBrowserClient()
      ) {
        ensureIdentityRegisteredInCloud();
      }
    }, LAZY_CLOUD_REGISTER_DWELL_MS);
  }

  async function registerIdentityPing(retried = false) {
    if (!isCloudApiConfigured()) return false;
    try {
      const res = await fetch(`${CLOUD_API_BASE}/api/identities/ping`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: userIdentity.userId,
          name: userIdentity.name,
          emoji: userIdentity.emoji,
          category: userIdentity.category,
          clientSecret: userIdentity.clientSecret,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 403 && data.blocked) {
        handleUserBlockedState(true, data.blockedReason || data.error || "");
        return false;
      }
      if ((res.status === 409 || data.conflict) && !retried) {
        if (data.takenNames && typeof data.takenNames === "object") {
          takenNamesMap = data.takenNames;
          saveTakenNamesCache();
        }
        const fresh = pickRandomIdentity(true);
        userIdentity = {
          ...userIdentity,
          name: fresh.name,
          emoji: fresh.emoji,
          category: fresh.category,
          locked: true,
        };
        saveUserIdentity();
        return registerIdentityPing(true);
      }
      if (res.ok) {
        handleUserBlockedState(false);
        markCloudIdentityRegistered();
        if (data.identity) {
          applyServerIdentityUpdate(data.identity);
        }
        takenNamesMap[userIdentity.name] = userIdentity.userId;
        saveTakenNamesCache();
        if (Array.isArray(data.onlineUsers)) {
          updateOnlineUsersState(data.onlineUsers, {
            loaded: true,
            serverTime: Number(data.serverTime) || 0,
          });
        }
        return true;
      }
    } catch {}
    return false;
  }

  function updateOnlineUsersState(users, { loaded = true, serverTime = 0 } = {}) {
    if (serverTime > 0) {
      onlineUsersServerTimeOffset = serverTime - Date.now();
    }
    if (Array.isArray(users)) {
      const deduped = new Map();
      users.forEach((u) => {
        if (!u || typeof u !== "object") return;
        const userId = String(u.userId || "").trim();
        const name = String(u.name || "").trim();
        if (!userId || !name) return;
        const prev = deduped.get(userId);
        const lastSeenAt = Number(u.lastSeenAt) || 0;
        if (!prev || lastSeenAt > prev.lastSeenAt) {
          deduped.set(userId, {
            userId,
            name,
            emoji: String(u.emoji || "👤").trim(),
            category: String(u.category || "").trim(),
            lastSeenAt,
          });
        }
      });
      onlineUsersList = Array.from(deduped.values());
    }
    onlineUsersLoaded = loaded;
    renderOnlineUsersUI();
  }

  function formatOnlineRelativeTime(lastSeenAt) {
    if (!lastSeenAt) return "מחובר";
    const approxServerNow = Date.now() + onlineUsersServerTimeOffset;
    const diffSec = Math.max(0, Math.floor((approxServerNow - lastSeenAt) / 1000));
    if (diffSec < 50) return "פעיל עכשיו";
    const mins = Math.max(1, Math.round(diffSec / 60));
    return mins === 1 ? "לפני דקה" : `לפני ${mins} דק׳`;
  }

  function renderOnlineUsersUI() {
    const countEl = el("onlineUsersCount");
    const btnEl = el("btnOnlineUsers");
    const popoverEl = el("onlineUsersPopover");
    const titleEl = el("onlinePopoverTitle");
    const subEl = el("onlinePopoverSub");
    const listEl = el("onlineUsersList");
    const refreshBtn = el("btnRefreshOnlineUsers");

    const count = onlineUsersList.length;
    const isLive = onlineUsersLoaded && isCloudApiConfigured();

    if (countEl) {
      countEl.textContent = onlineUsersLoaded ? String(count) : "—";
    }
    if (btnEl) {
      btnEl.classList.toggle("is-live", isLive);
      const label = onlineUsersLoaded
        ? `מחוברים עכשיו: ${count} — לחץ לצפייה בשמות`
        : "מחוברים עכשיו — לחץ לצפייה";
      btnEl.title = label;
      btnEl.setAttribute("aria-label", label);
    }
    if (popoverEl) {
      popoverEl.classList.toggle("is-live", isLive);
    }
    if (refreshBtn) {
      refreshBtn.classList.toggle("is-spinning", onlineUsersLoading);
      refreshBtn.disabled = onlineUsersLoading;
    }

    if (!popoverEl || popoverEl.classList.contains("hidden")) return;

    if (titleEl) {
      titleEl.textContent = onlineUsersLoaded ? `מחוברים עכשיו (${count})` : "מחוברים עכשיו";
    }
    if (subEl) {
      if (!isCloudApiConfigured()) {
        subEl.textContent = "מצב לא מקוון — סנכרון ענן אינו פעיל";
      } else if (onlineUsersLoading && !onlineUsersLoaded) {
        subEl.textContent = "טוען רשימת מחוברים...";
      } else {
        subEl.textContent = "פעילים ב-5 הדקות האחרונות";
      }
    }
    if (!listEl) return;

    if (!isCloudApiConfigured()) {
      listEl.innerHTML = `<li class="online-users-empty">חיבור הענן כבוי כרגע.</li>`;
      return;
    }

    if (!onlineUsersLoaded) {
      listEl.innerHTML = onlineUsersLoading
        ? `<li class="online-users-empty">בודק מי מחובר...</li>`
        : `<li class="online-users-empty">לא ניתן לטעון כרגע את רשימת המחוברים.</li>`;
      return;
    }

    if (onlineUsersList.length === 0) {
      listEl.innerHTML = `<li class="online-users-empty">אין משתמשים פעילים ב-5 הדקות האחרונות.</li>`;
      return;
    }

    const sorted = [...onlineUsersList].sort((a, b) => {
      const aMe = a.userId === userIdentity.userId;
      const bMe = b.userId === userIdentity.userId;
      if (aMe !== bMe) return aMe ? -1 : 1;
      return b.lastSeenAt - a.lastSeenAt;
    });

    listEl.innerHTML = sorted
      .map((u) => {
        const isMe = u.userId === userIdentity.userId;
        return `<li class="online-user-item${isMe ? " is-me" : ""}">
          <span class="online-user-main">
            <span class="online-user-emoji" aria-hidden="true">${escapeHtml(u.emoji)}</span>
            <span class="online-user-name">${escapeHtml(u.name)}</span>
            ${isMe ? `<span class="online-user-me-badge">את/ה</span>` : ""}
          </span>
          <span class="online-user-meta">
            <span class="online-user-dot" aria-hidden="true"></span>
            <span>${escapeHtml(formatOnlineRelativeTime(u.lastSeenAt))}</span>
          </span>
        </li>`;
      })
      .join("");
  }

  async function refreshOnlineUsers({ pingMe = false } = {}) {
    if (!isCloudApiConfigured()) {
      renderOnlineUsersUI();
      return false;
    }
    if (onlineUsersLoading) return false;
    onlineUsersLoading = true;
    renderOnlineUsersUI();
    try {
      const shouldPingSelf =
        ((pingMe && !isAutomatedBrowserClient()) || (hasCloudRegistrationEligibility() && !identityRegisteredInCloud)) &&
        !identityNeedsCloudCheck;
      if (shouldPingSelf) {
        const pinged = await registerIdentityPing(false);
        if (pinged && onlineUsersLoaded) {
          return true;
        }
      }
      const res = await fetch(`${CLOUD_API_BASE}/api/online`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        updateOnlineUsersState(Array.isArray(data?.onlineUsers) ? data.onlineUsers : [], {
          loaded: true,
          serverTime: Number(data?.serverTime) || 0,
        });
        return true;
      }
    } catch {}
    finally {
      onlineUsersLoading = false;
      renderOnlineUsersUI();
    }
    return false;
  }

  function openOnlineUsersPopover() {
    const popoverEl = el("onlineUsersPopover");
    const btnEl = el("btnOnlineUsers");
    if (!popoverEl) return;
    popoverEl.classList.remove("hidden");
    if (btnEl) btnEl.setAttribute("aria-expanded", "true");
    renderOnlineUsersUI();
    refreshOnlineUsers({ pingMe: true });
  }

  function closeOnlineUsersPopover() {
    const popoverEl = el("onlineUsersPopover");
    const btnEl = el("btnOnlineUsers");
    if (!popoverEl || popoverEl.classList.contains("hidden")) return;
    popoverEl.classList.add("hidden");
    if (btnEl) btnEl.setAttribute("aria-expanded", "false");
  }

  function toggleOnlineUsersPopover() {
    const popoverEl = el("onlineUsersPopover");
    if (!popoverEl) return;
    if (popoverEl.classList.contains("hidden")) {
      openOnlineUsersPopover();
    } else {
      closeOnlineUsersPopover();
    }
  }

  async function fetchBootstrapPayload() {
    if (isCloudApiConfigured()) {
      try {
        const res = await fetch(`${CLOUD_API_BASE}/api/bootstrap`, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (typeof data?.noteImagesBaseUrl === "string") {
            noteImagesBaseUrl = data.noteImagesBaseUrl.trim().replace(/\/+$/, "");
          }
          if (typeof data?.r2QuotaBlocked === "boolean") {
            r2QuotaBlocked = data.r2QuotaBlocked;
            r2QuotaReason = typeof data?.r2QuotaReason === "string" ? data.r2QuotaReason : "";
          }
          return {
            source: "cloud",
            communityVersion: Number(data?.communityVersion) || 0,
            notes: data?.notes && typeof data.notes === "object" ? data.notes : {},
            noteReplies: data?.noteReplies && typeof data.noteReplies === "object" ? data.noteReplies : {},
            problems: data?.problems && typeof data.problems === "object" ? data.problems : {},
            problemFlags: data?.problemFlags && typeof data.problemFlags === "object" ? data.problemFlags : {},
            overrides: data?.overrides && typeof data.overrides === "object" ? data.overrides : {},
            takenNames: data?.takenNames && typeof data.takenNames === "object" ? data.takenNames : {},
            customIdentities: Array.isArray(data?.customIdentities) ? data.customIdentities : null,
            onlineUsers: Array.isArray(data?.onlineUsers) ? data.onlineUsers : null,
            announcement: data?.announcement && typeof data.announcement === "object" ? data.announcement : null,
            serverTime: Number(data?.serverTime) || 0,
          };
        }
      } catch {}
    }
    if (serverOnline) {
      const [nRes, nrRes, pRes, pfRes, oRes] = await Promise.all([
        fetch("/api/community-notes", { cache: "no-store" }).catch(() => null),
        fetch("/api/community-note-replies", { cache: "no-store" }).catch(() => null),
        fetch("/api/community-problems", { cache: "no-store" }).catch(() => null),
        fetch("/api/community-problem-flags", { cache: "no-store" }).catch(() => null),
        fetch("/api/question-overrides", { cache: "no-store" }).catch(() => null),
      ]);
      const notes = nRes && nRes.ok ? normalizeCloudPayload(await nRes.json()).notes : communityNotes;
      const noteReplies = nrRes && nrRes.ok ? normalizeCloudNoteRepliesPayload(await nrRes.json()).noteReplies : communityNoteReplies;
      const problems = pRes && pRes.ok ? normalizeCloudProblemsPayload(await pRes.json()).problems : communityProblems;
      const problemFlags = pfRes && pfRes.ok ? normalizeCloudProblemFlagsPayload(await pfRes.json()).problemFlags : communityProblemFlags;
      const overridesRaw = oRes && oRes.ok ? await oRes.json() : null;
      const overrides = overridesRaw?.overrides && typeof overridesRaw.overrides === "object"
        ? overridesRaw.overrides
        : questionOverrides;
      return { source: "local", communityVersion: 0, notes, noteReplies, problems, problemFlags, overrides, takenNames: takenNamesMap };
    }
    throw new Error("Cloud API unreachable");
  }

  function applyCloudCommunityPayload(
    {
      notes = null,
      noteReplies = null,
      problems = null,
      problemFlags = null,
      overrides = null,
      takenNames = null,
      customIdentities = null,
      onlineUsers = null,
      serverTime = 0,
      communityVersion = 0,
      mirrorToLocalServer = false,
      runIdentityCheck = false,
      fromCloud = false,
    } = {}
  ) {
    if (communityVersion > 0) {
      lastCommunityVersion = communityVersion;
    }

    if (Array.isArray(onlineUsers)) {
      updateOnlineUsersState(onlineUsers, {
        loaded: true,
        serverTime: Number(serverTime) || 0,
      });
    }

    const hasCommunityData = Boolean(notes || noteReplies || problems || problemFlags || overrides || takenNames);
    if (!hasCommunityData) return;

    const prevOverridesJson = JSON.stringify(questionOverrides);

    if (notes && typeof notes === "object") {
      mergeCloudIntoLocal({ version: 1, notes });
    }
    if (noteReplies && typeof noteReplies === "object") {
      mergeCloudNoteRepliesIntoLocal({ version: 1, noteReplies });
    }
    if (problems && typeof problems === "object") {
      mergeCloudProblemsIntoLocal({ version: 1, problems });
    }
    if (problemFlags && typeof problemFlags === "object") {
      mergeCloudProblemFlagsIntoLocal({ version: 1, problemFlags });
    }
    if (fromCloud) {
      cloudCommunityLoaded = true;
      let progressReconciled = false;
      if (notes && typeof notes === "object" && progress.notes && typeof progress.notes === "object") {
        Object.keys(progress.notes).forEach((qId) => {
          if (pendingDirtyQIds.has(qId)) return;
          const cloudMine = communityNotes[qId]?.[userIdentity.userId];
          if (!hasNoteContent(cloudMine)) {
            delete progress.notes[qId];
            progressReconciled = true;
          }
        });
      }
      if (problems && typeof problems === "object" && progress.flags && typeof progress.flags === "object") {
        Object.keys(progress.flags).forEach((qId) => {
          if (pendingProblemDirtyQIds.has(qId)) return;
          if (progress.flags[qId]?.problem && !isValidProblemEntry(communityProblems[qId]?.[userIdentity.userId])) {
            delete progress.flags[qId].problem;
            if (Object.keys(progress.flags[qId]).length === 0) {
              delete progress.flags[qId];
            }
            progressReconciled = true;
          }
        });
      }
      if (progressReconciled) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
        } catch {}
      }
    }
    if (takenNames && typeof takenNames === "object") {
      takenNamesMap = takenNames;
      saveTakenNamesCache();
    }
    if (Array.isArray(customIdentities)) {
      customIdentitiesList = customIdentities;
      saveCustomIdentitiesCache();
    }
    if (overrides && typeof overrides === "object") {
      questionOverrides = overrides;
      saveQuestionOverridesCache();
    }

    if (runIdentityCheck && identityNeedsCloudCheck) {
      identityNeedsCloudCheck = false;
      const hasMyContent =
        pendingDirtyQIds.size > 0 ||
        pendingProblemDirtyQIds.size > 0 ||
        Object.values(communityNotes).some((byUser) => byUser && byUser[userIdentity.userId]) ||
        Object.values(communityProblems).some((byUser) => byUser && byUser[userIdentity.userId]);
      if (!hasMyContent && getTakenAuthorNames().has(userIdentity.name)) {
        const fresh = pickRandomIdentity(true);
        userIdentity = {
          ...userIdentity,
          name: fresh.name,
          emoji: fresh.emoji,
          category: fresh.category,
          locked: true,
        };
        saveUserIdentity();
      }
    }

    if (pendingDirtyQIds.size === 0) noteSyncState = "synced";
    if (pendingProblemDirtyQIds.size === 0) problemSyncState = "synced";

    if (mirrorToLocalServer && serverOnline) {
      fetch("/api/community-notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ version: 1, notes: communityNotes }),
      }).catch(() => {});
      fetch("/api/community-note-replies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ version: 1, noteReplies: communityNoteReplies }),
      }).catch(() => {});
      fetch("/api/community-problems", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ version: 1, problems: communityProblems }),
      }).catch(() => {});
      fetch("/api/community-problem-flags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ version: 1, problemFlags: communityProblemFlags }),
      }).catch(() => {});
      fetch("/api/question-overrides", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ version: 1, overrides: questionOverrides }),
      }).catch(() => {});
    }

    const nextOverridesJson = JSON.stringify(questionOverrides);
    if (prevOverridesJson !== nextOverridesJson) {
      rebuildEffectiveQuestions({ render: true });
    } else {
      refreshActiveNotesUI(null, true);
      refreshActiveQuestionProblemViews();
      updateProblemSyncBadge();
    }
    if (!el("adminDashboardModal")?.classList.contains("hidden")) {
      if (adminActiveTab === "overrides" && canEditQuestions()) {
        renderAdminOverridesTab();
      } else if (adminActiveTab === "moderation" && canModerate()) {
        renderAdminModerationTab();
      }
    }
  }

  async function bootstrapCloudState(showFeedback = false) {
    try {
      const data = await fetchBootstrapPayload();
      applyCloudCommunityPayload({
        notes: data.notes,
        noteReplies: data.noteReplies,
        problems: data.problems,
        problemFlags: data.problemFlags,
        overrides: data.overrides,
        takenNames: data.takenNames,
        customIdentities: data.customIdentities,
        onlineUsers: data.onlineUsers,
        serverTime: data.serverTime,
        communityVersion: Number(data.communityVersion) || 0,
        mirrorToLocalServer: data.source === "cloud",
        runIdentityCheck: true,
        fromCloud: data.source === "cloud",
      });

      if (data.source === "cloud") {
        applyServerAnnouncementUpdate(data.announcement || null);
      }
      if (showFeedback) showToast("🔄 הנתונים המשותפים רועננו מהענן!");
      return true;
    } catch {
      if (pendingDirtyQIds.size > 0) noteSyncState = "offline";
      if (pendingProblemDirtyQIds.size > 0) problemSyncState = "offline";
      updateNoteSyncBadge();
      updateProblemSyncBadge();
      if (showFeedback) showToast("⚠️ לא ניתן להתחבר לענן כרגע — מציג מטמון מקומי.");
      return false;
    }
  }

  async function pullCloudNotes(showFeedback = false) {
    return bootstrapCloudState(showFeedback);
  }

  // Community Problem Reports ("בעיות בשאלה")
  function isValidProblemEntry(entry) {
    if (!entry || typeof entry !== "object") return false;
    const typeInfo = PROBLEM_TYPES[entry.type];
    if (!typeInfo) return false;
    const text = typeof entry.text === "string" ? entry.text.trim() : "";
    if (typeInfo.requireDetail && !text) return false;
    return true;
  }

  function getQuestionProblemsList(qId) {
    const byUser = communityProblems[qId];
    const list = [];
    if (byUser && typeof byUser === "object") {
      Object.entries(byUser).forEach(([uid, entry]) => {
        if (!isValidProblemEntry(entry)) return;
        list.push({
          userId: uid,
          type: entry.type,
          text: (entry.text || "").trim(),
          author: entry.author || "אנונימי",
          emoji: entry.emoji || "⚠️",
          category: entry.category || "",
          updatedAt: Number(entry.updatedAt) || 0,
          isMine: uid === userIdentity.userId,
        });
      });
    }
    list.sort((a, b) => {
      if (a.isMine !== b.isMine) return a.isMine ? -1 : 1;
      return b.updatedAt - a.updatedAt;
    });
    return list;
  }

  function updateProblemSyncBadge() {
    const statusEl = el("problemSyncStatus");
    if (!statusEl) return;
    if (problemSyncState === "saving") statusEl.textContent = "שומר לענן... ⏳";
    else if (problemSyncState === "offline") statusEl.textContent = "שמור מקומית (אופליין) 💾";
    else if (problemSyncState === "error") statusEl.textContent = "ממתין לסנכרון ⚠️";
    else statusEl.textContent = "מסונכרן ☁️";
  }

  function updateProblemFlagButton(btnEl, countEl, q) {
    if (!btnEl || !q) return;
    const problems = getQuestionProblemsList(q.id);
    const fl = progress.flags[q.id] || {};
    const hasMine = problems.some((p) => p.isMine);
    const hasLegacyFlag = !cloudCommunityLoaded && !!fl.problem;
    btnEl.classList.toggle("active", hasMine || hasLegacyFlag);
    btnEl.classList.toggle("has-problems", problems.length > 0);
    if (countEl) {
      if (problems.length > 0) {
        countEl.textContent = String(problems.length);
        countEl.classList.remove("hidden");
      } else {
        countEl.textContent = "";
        countEl.classList.add("hidden");
      }
    }
  }

  function getProblemFlagsList(qId, problemUserId) {
    const byFlagger = communityProblemFlags[qId]?.[problemUserId];
    const list = [];
    if (byFlagger && typeof byFlagger === "object") {
      Object.entries(byFlagger).forEach(([flaggerUserId, flagObj]) => {
        if (!flagObj || typeof flagObj !== "object") return;
        list.push({
          flaggerUserId,
          author: flagObj.author || "אנונימי",
          emoji: flagObj.emoji || "⚠️",
          category: flagObj.category || "",
          createdAt: Number(flagObj.createdAt) || 0,
          isMine: flaggerUserId === userIdentity.userId,
        });
      });
    }
    list.sort((a, b) => {
      if (a.isMine !== b.isMine) return a.isMine ? -1 : 1;
      return b.createdAt - a.createdAt;
    });
    return list;
  }

  async function toggleProblemFlag(qId, problemUserId) {
    if (!qId || !problemUserId || problemUserId === userIdentity.userId) return;
    if (!isValidProblemEntry(communityProblems[qId]?.[problemUserId])) return;

    identityNeedsCloudCheck = false;
    const currentlyFlagged = Boolean(communityProblemFlags[qId]?.[problemUserId]?.[userIdentity.userId]);
    if (currentlyFlagged) {
      delete communityProblemFlags[qId][problemUserId][userIdentity.userId];
      if (Object.keys(communityProblemFlags[qId][problemUserId]).length === 0) {
        delete communityProblemFlags[qId][problemUserId];
      }
      if (Object.keys(communityProblemFlags[qId]).length === 0) {
        delete communityProblemFlags[qId];
      }
    } else {
      if (!communityProblemFlags[qId] || typeof communityProblemFlags[qId] !== "object") {
        communityProblemFlags[qId] = {};
      }
      if (!communityProblemFlags[qId][problemUserId] || typeof communityProblemFlags[qId][problemUserId] !== "object") {
        communityProblemFlags[qId][problemUserId] = {};
      }
      communityProblemFlags[qId][problemUserId][userIdentity.userId] = {
        author: userIdentity.name,
        emoji: userIdentity.emoji,
        category: userIdentity.category,
        createdAt: Date.now(),
      };
    }

    pendingProblemFlagDirtyKeys.add(`${qId}\0${problemUserId}`);
    saveCommunityProblemFlagsCache();
    refreshActiveQuestionProblemViews();

    const syncOk = await enqueueProblemFlagCloudSync();
    if (currentlyFlagged) {
      showToast(syncOk ? "הסימון הוסר מדיווח הבעיה." : "הסימון הוסר מקומית.");
    } else {
      showToast(syncOk ? "⚠️ דיווח הבעיה סומן כלא מדויק." : "⚠️ הדיווח סומן מקומית (יסונכרן בענן).");
    }
  }

  function renderProblemBanner(bannerEl, q) {
    if (!bannerEl || !q) return;
    const problems = getQuestionProblemsList(q.id);
    if (problems.length === 0) {
      bannerEl.classList.add("hidden");
      bannerEl.innerHTML = "";
      return;
    }

    bannerEl.classList.remove("hidden");
    bannerEl.innerHTML = "";

    const head = document.createElement("div");
    head.className = "problem-banner-head";

    const title = document.createElement("div");
    title.className = "problem-banner-title";
    title.textContent = problems.length === 1
      ? "⚠️ שים לב – דווחה בעיה בשאלה זו"
      : `⚠️ שים לב – דווחו ${problems.length} בעיות בשאלה זו`;

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "problem-banner-add-btn";
    const mine = problems.find((p) => p.isMine);
    addBtn.textContent = mine ? "✏️ ערוך דיווח שלי" : "+ הוסף דיווח";
    addBtn.onclick = () => openProblemModal(q.id);

    head.append(title, addBtn);

    const listWrap = document.createElement("div");
    listWrap.className = "problem-banner-list";

    problems.forEach((p) => {
      const info = PROBLEM_TYPES[p.type] || PROBLEM_TYPES.question_issue;
      const flagsList = getProblemFlagsList(q.id, p.userId);
      const hasMyFlag = flagsList.some((f) => f.isMine);

      const item = document.createElement("div");
      item.className =
        "problem-banner-item" +
        (p.isMine ? " is-mine" : "") +
        (flagsList.length > 0 ? " is-flagged" : "");

      const top = document.createElement("div");
      top.className = "problem-item-top";

      const pill = document.createElement("span");
      pill.className = `problem-type-pill ${info.id}`;
      pill.textContent = `${info.emoji} ${info.label}`;

      const meta = document.createElement("div");
      meta.className = "problem-item-meta";

      const authorSpan = document.createElement("span");
      authorSpan.className = "problem-item-author";
      authorSpan.textContent = `${p.emoji} ${p.author}`;
      meta.appendChild(authorSpan);

      const timeStr = formatNoteTime(p.updatedAt);
      if (timeStr) {
        const timeSpan = document.createElement("span");
        timeSpan.className = "tabular-text";
        timeSpan.textContent = `· ${timeStr}`;
        meta.appendChild(timeSpan);
      }

      if (p.isMine) {
        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "note-card-action-btn";
        editBtn.title = "ערוך דיווח";
        editBtn.textContent = "✏️ ערוך";
        editBtn.onclick = () => openProblemModal(q.id);

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "note-card-action-btn danger";
        delBtn.title = "הסר דיווח";
        delBtn.textContent = "🗑️ הסר";
        delBtn.onclick = () => deleteMyProblemReport(q.id);

        meta.append(editBtn, delBtn);
      } else {
        const flagBtn = document.createElement("button");
        flagBtn.type = "button";
        flagBtn.className = "note-card-action-btn problem-flag-btn" + (hasMyFlag ? " active" : "");
        flagBtn.title = hasMyFlag ? "בטל סימון אי-דיוק" : "סמן דיווח זה כלא מדויק";
        flagBtn.setAttribute("aria-pressed", hasMyFlag ? "true" : "false");
        flagBtn.textContent = hasMyFlag ? "⚠️ סומן כלא מדויק" : "⚠️ לא מדויק";
        flagBtn.onclick = () => toggleProblemFlag(q.id, p.userId);
        meta.appendChild(flagBtn);

        if (canModerate()) {
          if (flagsList.length > 0) {
            const clearFlagsBtn = document.createElement("button");
            clearFlagsBtn.type = "button";
            clearFlagsBtn.className = "note-card-action-btn";
            clearFlagsBtn.title = isFullAdmin() ? "נקה סימוני אי-דיוק מדיווח זה כמנהל" : "נקה סימוני אי-דיוק מדיווח זה כמפקח";
            clearFlagsBtn.textContent = "✓ נקה סימונים";
            clearFlagsBtn.onclick = () => adminClearProblemFlags(q.id, p.userId);
            meta.appendChild(clearFlagsBtn);
          }
          const adminDelBtn = document.createElement("button");
          adminDelBtn.type = "button";
          adminDelBtn.className = "note-card-action-btn danger admin-del";
          adminDelBtn.title = isFullAdmin() ? "הסר דיווח כמנהל" : "הסר דיווח כמפקח";
          adminDelBtn.textContent = "🗑️ הסר";
          adminDelBtn.onclick = () => adminDeleteProblem(q.id, p.userId);
          meta.appendChild(adminDelBtn);
        }
      }

      top.append(pill, meta);
      item.appendChild(top);

      if (flagsList.length > 0) {
        const flagBanner = document.createElement("div");
        flagBanner.className = "problem-inaccuracy-banner";
        const maxNames = 3;
        const namesText = flagsList.slice(0, maxNames).map((f) => `${f.emoji} ${f.author}`).join(", ");
        const extra = flagsList.length > maxNames ? ` +${flagsList.length - maxNames}` : "";
        flagBanner.textContent = `⚠️ סומן כלא מדויק (${flagsList.length}) · ${namesText}${extra}`;
        item.appendChild(flagBanner);
      }

      if (p.text) {
        const textDiv = document.createElement("div");
        textDiv.className = "problem-item-text";
        textDiv.textContent = p.text;
        item.appendChild(textDiv);
      }

      listWrap.appendChild(item);
    });

    bannerEl.append(head, listWrap);
  }

  function updateProblemModalFields() {
    const selectedRadio = document.querySelector('input[name="problemType"]:checked');
    const typeKey = selectedRadio ? selectedRadio.value : "question_issue";
    const info = PROBLEM_TYPES[typeKey] || PROBLEM_TYPES.question_issue;
    const labelEl = el("problemDetailLabel");
    const inputEl = el("problemDetailInput");
    if (labelEl) labelEl.textContent = info.detailLabel;
    if (inputEl) inputEl.placeholder = info.placeholder;
  }

  function openProblemModal(qId) {
    const q = Q_MAP.get(qId);
    if (!q) return;
    activeProblemModalQId = qId;

    const modal = el("problemReportModal");
    el("problemModalQLabel").textContent = `${q.exam} · שאלה ${q.num} · ${formatSubject(getSubject(q))}`;
    el("problemAuthorLabel").textContent = `מדווח בתור ${userIdentity.emoji} ${userIdentity.name}`;

    const mine = communityProblems[qId]?.[userIdentity.userId];
    const hasValidMine = isValidProblemEntry(mine);
    const hasProblemFlag = Boolean(progress.flags[qId]?.problem);
    const chosenType = hasValidMine && PROBLEM_TYPES[mine.type] ? mine.type : "question_issue";

    document.querySelectorAll('input[name="problemType"]').forEach((r) => {
      r.checked = r.value === chosenType;
    });
    el("problemDetailInput").value = hasValidMine ? (mine.text || "") : "";
    el("btnSubmitProblem").textContent = hasValidMine ? "💾 עדכן אזהרה" : "⚠️ פרסם אזהרה לכולם";
    const delBtn = el("btnDeleteMyProblem");
    delBtn.textContent = hasValidMine ? "🗑️ הסר דיווח שלי" : "🗑️ הסר סימון בעיה";
    delBtn.classList.toggle("hidden", !(hasValidMine || hasProblemFlag));

    updateProblemModalFields();
    updateProblemSyncBadge();
    modal.classList.remove("hidden");
    setTimeout(() => el("problemDetailInput")?.focus(), 20);
  }

  function closeProblemModal() {
    activeProblemModalQId = null;
    el("problemReportModal").classList.add("hidden");
  }

  function refreshActiveQuestionProblemViews() {
    if (currentMode === "exam" && simState.active) {
      const simQ = simState.questions[simState.currentIndex];
      if (simQ) {
        renderProblemBanner(el("simProblemBanner"), simQ);
        updateProblemFlagButton(el("simProblemBtn"), el("simProblemCount"), simQ);
      }
      return;
    }
    if (currentMode === "exam" && simReviewState.active) {
      const revItem = simReviewState.items[simReviewState.currentIndex];
      if (revItem?.q) {
        renderProblemBanner(el("simReviewProblemBanner"), revItem.q);
        updateProblemFlagButton(el("simReviewProblemBtn"), el("simReviewProblemCount"), revItem.q);
      }
      return;
    }
    if (isStudyMode(currentMode) && filteredList.length > 0) {
      const q = filteredList[currentIndex];
      if (q) {
        renderProblemBanner(el("qProblemBanner"), q);
        updateProblemFlagButton(el("btnFlagProblem"), el("btnFlagProblemCount"), q);
      }
    }
  }

  async function submitProblemReport() {
    const qId = activeProblemModalQId;
    if (!qId) return;
    const selectedRadio = document.querySelector('input[name="problemType"]:checked');
    const typeKey = selectedRadio ? selectedRadio.value : "question_issue";
    const info = PROBLEM_TYPES[typeKey] || PROBLEM_TYPES.question_issue;
    const rawText = el("problemDetailInput").value;
    const trimmed = rawText.trim();

    if (info.requireDetail && !trimmed) {
      showToast(`✏️ נא לפרט: ${info.detailLabel}`);
      el("problemDetailInput").focus();
      return;
    }

    identityNeedsCloudCheck = false;
    if (!progress.flags[qId]) progress.flags[qId] = {};
    if (!progress.flagUpdatedAt) progress.flagUpdatedAt = {};
    if (!progress.flagUpdatedAt[qId]) progress.flagUpdatedAt[qId] = {};
    progress.flags[qId].problem = true;
    progress.flagUpdatedAt[qId].problem = Date.now();
    saveProgress();

    if (!communityProblems[qId] || typeof communityProblems[qId] !== "object") {
      communityProblems[qId] = {};
    }
    communityProblems[qId][userIdentity.userId] = {
      type: info.id,
      text: trimmed,
      author: userIdentity.name,
      emoji: userIdentity.emoji,
      category: userIdentity.category,
      updatedAt: Date.now(),
    };

    pendingProblemDirtyQIds.add(qId);
    saveCommunityProblemsCache();
    problemSyncState = "saving";
    closeProblemModal();
    refreshActiveQuestionProblemViews();

    await enqueueProblemCloudSync();
    if (problemSyncState === "synced") {
      showToast("⚠️ הדיווח פורסם ומוצג מעל השאלה לכולם!");
    } else {
      showToast("⚠️ הדיווח נשמר מקומית ויוצג מעל השאלה.");
    }
  }

  async function deleteMyProblemReport(qId) {
    if (!qId) return;
    const hadCommunityProblem = Boolean(communityProblems[qId]?.[userIdentity.userId]);
    if (progress.flags[qId]?.problem) {
      delete progress.flags[qId].problem;
      if (Object.keys(progress.flags[qId]).length === 0) {
        delete progress.flags[qId];
      }
      if (!progress.flagUpdatedAt) progress.flagUpdatedAt = {};
      if (!progress.flagUpdatedAt[qId]) progress.flagUpdatedAt[qId] = {};
      progress.flagUpdatedAt[qId].problem = Date.now();
      saveProgress();
    }
    if (hadCommunityProblem) {
      delete communityProblems[qId][userIdentity.userId];
      if (Object.keys(communityProblems[qId]).length === 0) {
        delete communityProblems[qId];
      }
      if (communityProblemFlags[qId]?.[userIdentity.userId]) {
        delete communityProblemFlags[qId][userIdentity.userId];
        if (Object.keys(communityProblemFlags[qId]).length === 0) {
          delete communityProblemFlags[qId];
        }
        saveCommunityProblemFlagsCache();
      }
      pendingProblemDirtyQIds.add(qId);
      saveCommunityProblemsCache();
      problemSyncState = "saving";
      if (activeProblemModalQId === qId) closeProblemModal();
      refreshActiveQuestionProblemViews();

      await enqueueProblemCloudSync();
      if (problemSyncState === "synced") {
        showToast("🗑️ הדיווח שלך הוסר.");
      }
    } else {
      if (activeProblemModalQId === qId) closeProblemModal();
      refreshActiveQuestionProblemViews();
      showToast("🗑️ סימון הבעיה הוסר.");
    }
  }

  function normalizeCloudProblemsPayload(raw) {
    if (raw && typeof raw === "object" && raw.problems && typeof raw.problems === "object") {
      return { version: 1, problems: raw.problems };
    }
    return { version: 1, problems: {} };
  }

  function mergeCloudProblemsIntoLocal(cloudPayload) {
    const normalized = normalizeCloudProblemsPayload(cloudPayload);
    const merged = {};

    Object.entries(normalized.problems).forEach(([qId, byUser]) => {
      if (!byUser || typeof byUser !== "object") return;
      merged[qId] = {};
      Object.entries(byUser).forEach(([uid, entry]) => {
        if (isValidProblemEntry(entry)) {
          merged[qId][uid] = { ...entry };
        }
      });
      if (Object.keys(merged[qId]).length === 0) delete merged[qId];
    });

    pendingProblemDirtyQIds.forEach((qId) => {
      const localMine = communityProblems[qId]?.[userIdentity.userId];
      if (!merged[qId]) merged[qId] = {};
      if (isValidProblemEntry(localMine)) {
        merged[qId][userIdentity.userId] = { ...localMine };
      } else {
        delete merged[qId][userIdentity.userId];
        if (Object.keys(merged[qId]).length === 0) delete merged[qId];
      }
    });

    communityProblems = merged;
    saveCommunityProblemsCache();
  }

  async function pullCloudProblems(showFeedback = false) {
    return bootstrapCloudState(showFeedback);
  }

  function enqueueProblemCloudSync() {
    problemWriteQueue = problemWriteQueue
      .then(async () => {
        if (pendingProblemDirtyQIds.size === 0) return;
        problemSyncState = "saving";
        updateProblemSyncBadge();

        const syncSnapshot = new Map();
        pendingProblemDirtyQIds.forEach((qId) => {
          const entry = communityProblems[qId]?.[userIdentity.userId];
          syncSnapshot.set(qId, isValidProblemEntry(entry) ? { ...entry } : null);
        });

        let anySaved = false;
        let allSaved = true;

        if (isCloudApiConfigured()) {
          for (const [qId, entry] of syncSnapshot.entries()) {
            try {
              const url = `${CLOUD_API_BASE}/api/problems/${encodeURIComponent(qId)}`;
              let res;
              if (isValidProblemEntry(entry)) {
                res = await fetch(url, {
                  method: "PUT",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    userId: userIdentity.userId,
                    clientSecret: userIdentity.clientSecret,
                    type: entry.type,
                    text: entry.text,
                    author: userIdentity.name,
                    emoji: userIdentity.emoji,
                    category: userIdentity.category,
                  }),
                });
                if (res.status === 409) {
                  await registerIdentityPing(false);
                  if (communityProblems[qId]?.[userIdentity.userId]) {
                    communityProblems[qId][userIdentity.userId].author = userIdentity.name;
                    communityProblems[qId][userIdentity.userId].emoji = userIdentity.emoji;
                    communityProblems[qId][userIdentity.userId].category = userIdentity.category;
                  }
                  res = await fetch(url, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      userId: userIdentity.userId,
                      clientSecret: userIdentity.clientSecret,
                      type: entry.type,
                      text: entry.text,
                      author: userIdentity.name,
                      emoji: userIdentity.emoji,
                      category: userIdentity.category,
                    }),
                  });
                }
              } else {
                res = await fetch(url, {
                  method: "DELETE",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    userId: userIdentity.userId,
                    clientSecret: userIdentity.clientSecret,
                  }),
                });
              }

              if (res.ok) {
                anySaved = true;
                const resData = await res.json().catch(() => ({}));
                if (resData?.problem && communityProblems[qId]?.[userIdentity.userId]) {
                  communityProblems[qId][userIdentity.userId] = resData.problem;
                }
                const currentEntry = communityProblems[qId]?.[userIdentity.userId] || null;
                const sameType = (entry?.type || "") === (currentEntry?.type || "");
                const sameText = (entry?.text || "") === (currentEntry?.text || "");
                if (sameType && sameText) {
                  pendingProblemDirtyQIds.delete(qId);
                }
              } else {
                allSaved = false;
              }
            } catch {
              allSaved = false;
            }
          }
          saveCommunityProblemsCache();
        } else {
          allSaved = false;
        }

        if (serverOnline) {
          fetch("/api/community-problems", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ version: 1, problems: communityProblems }),
          }).catch(() => {});
        }

        if (allSaved && anySaved) {
          problemSyncState = pendingProblemDirtyQIds.size > 0 ? "saving" : "synced";
        } else if (!isCloudApiConfigured() && serverOnline) {
          pendingProblemDirtyQIds.clear();
          problemSyncState = "synced";
        } else {
          problemSyncState = "offline";
        }

        refreshActiveQuestionProblemViews();
        updateProblemSyncBadge();
      })
      .catch(() => {
        problemSyncState = "error";
        updateProblemSyncBadge();
      });
    return problemWriteQueue;
  }

  function enqueueNoteReplyCloudSync() {
    let lastSyncOk = false;
    replyWriteQueue = replyWriteQueue
      .then(async () => {
        if (pendingReplyDirtyOps.size === 0) {
          lastSyncOk = true;
          return;
        }

        const snapshot = Array.from(pendingReplyDirtyOps.entries()).map(([replyId, op]) => [
          replyId,
          { ...op, reply: op.reply ? { ...op.reply } : null },
        ]);

        let anySaved = false;
        let allSaved = true;

        if (isCloudApiConfigured()) {
          for (const [replyId, op] of snapshot) {
            try {
              let res;
              if (op.action === "create" && op.reply) {
                const url = `${CLOUD_API_BASE}/api/note-replies/${encodeURIComponent(op.qId)}/${encodeURIComponent(op.noteUserId)}`;
                const postPayload = () => JSON.stringify({
                  replyId,
                  parentReplyId: op.reply.parentReplyId || null,
                  userId: userIdentity.userId,
                  clientSecret: userIdentity.clientSecret,
                  author: userIdentity.name,
                  emoji: userIdentity.emoji,
                  category: userIdentity.category,
                  text: op.reply.text,
                });
                res = await fetch(url, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: postPayload(),
                });
                if (res.status === 409) {
                  await registerIdentityPing(false);
                  res = await fetch(url, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: postPayload(),
                  });
                }
              } else if (op.action === "update" && op.reply) {
                const url = `${CLOUD_API_BASE}/api/note-replies/${encodeURIComponent(replyId)}`;
                res = await fetch(url, {
                  method: "PUT",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    userId: userIdentity.userId,
                    clientSecret: userIdentity.clientSecret,
                    author: userIdentity.name,
                    emoji: userIdentity.emoji,
                    category: userIdentity.category,
                    text: op.reply.text,
                  }),
                });
              } else {
                const url = `${CLOUD_API_BASE}/api/note-replies/${encodeURIComponent(replyId)}`;
                res = await fetch(url, {
                  method: "DELETE",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    userId: userIdentity.userId,
                    clientSecret: userIdentity.clientSecret,
                  }),
                });
              }

              if (res.ok) {
                anySaved = true;
                const resData = await res.json().catch(() => ({}));
                if (resData?.reply && communityNoteReplies[op.qId]?.[op.noteUserId]) {
                  const arr = communityNoteReplies[op.qId][op.noteUserId];
                  const idx = arr.findIndex((r) => r.replyId === replyId);
                  if (idx >= 0) arr[idx] = resData.reply;
                }
                const curOp = pendingReplyDirtyOps.get(replyId);
                if (curOp && curOp.action === op.action && (curOp.reply?.text || "") === (op.reply?.text || "")) {
                  pendingReplyDirtyOps.delete(replyId);
                }
              } else {
                allSaved = false;
              }
            } catch {
              allSaved = false;
            }
          }
          saveCommunityNoteRepliesCache();
        } else {
          allSaved = false;
        }

        if (serverOnline) {
          fetch("/api/community-note-replies", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ version: 1, noteReplies: communityNoteReplies }),
          }).catch(() => {});
        }

        lastSyncOk = (allSaved && anySaved) || (!isCloudApiConfigured() && serverOnline);
        if (!isCloudApiConfigured() && serverOnline) {
          pendingReplyDirtyOps.clear();
        }
      })
      .catch(() => {
        lastSyncOk = false;
      });
    return replyWriteQueue.then(() => lastSyncOk);
  }

  function enqueueProblemFlagCloudSync() {
    let lastSyncOk = false;
    problemFlagWriteQueue = problemFlagWriteQueue
      .then(async () => {
        if (pendingProblemFlagDirtyKeys.size === 0) {
          lastSyncOk = true;
          return;
        }

        const syncSnapshot = new Map();
        pendingProblemFlagDirtyKeys.forEach((dirtyKey) => {
          const sepIdx = dirtyKey.indexOf("\0");
          if (sepIdx <= 0) return;
          const qId = dirtyKey.slice(0, sepIdx);
          const problemUserId = dirtyKey.slice(sepIdx + 1);
          const entry = communityProblemFlags[qId]?.[problemUserId]?.[userIdentity.userId];
          syncSnapshot.set(dirtyKey, { qId, problemUserId, entry: entry ? { ...entry } : null });
        });

        let anySaved = false;
        let allSaved = true;

        if (isCloudApiConfigured()) {
          for (const [dirtyKey, item] of syncSnapshot.entries()) {
            try {
              const url = `${CLOUD_API_BASE}/api/problem-flags/${encodeURIComponent(item.qId)}/${encodeURIComponent(item.problemUserId)}`;
              let res;
              if (item.entry) {
                const putPayload = () => JSON.stringify({
                  userId: userIdentity.userId,
                  clientSecret: userIdentity.clientSecret,
                  author: userIdentity.name,
                  emoji: userIdentity.emoji,
                  category: userIdentity.category,
                });
                res = await fetch(url, {
                  method: "PUT",
                  headers: { "Content-Type": "application/json" },
                  body: putPayload(),
                });
                if (res.status === 409) {
                  await registerIdentityPing(false);
                  if (communityProblemFlags[item.qId]?.[item.problemUserId]?.[userIdentity.userId]) {
                    communityProblemFlags[item.qId][item.problemUserId][userIdentity.userId].author = userIdentity.name;
                    communityProblemFlags[item.qId][item.problemUserId][userIdentity.userId].emoji = userIdentity.emoji;
                    communityProblemFlags[item.qId][item.problemUserId][userIdentity.userId].category = userIdentity.category;
                  }
                  res = await fetch(url, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: putPayload(),
                  });
                }
              } else {
                res = await fetch(url, {
                  method: "DELETE",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    userId: userIdentity.userId,
                    clientSecret: userIdentity.clientSecret,
                  }),
                });
              }

              if (res.ok) {
                anySaved = true;
                const resData = await res.json().catch(() => ({}));
                if (resData?.flag && communityProblemFlags[item.qId]?.[item.problemUserId]?.[userIdentity.userId]) {
                  communityProblemFlags[item.qId][item.problemUserId][userIdentity.userId] = resData.flag;
                }
                const currentEntry = communityProblemFlags[item.qId]?.[item.problemUserId]?.[userIdentity.userId] || null;
                if (Boolean(item.entry) === Boolean(currentEntry)) {
                  pendingProblemFlagDirtyKeys.delete(dirtyKey);
                }
              } else {
                allSaved = false;
              }
            } catch {
              allSaved = false;
            }
          }
          saveCommunityProblemFlagsCache();
        } else {
          allSaved = false;
        }

        if (serverOnline) {
          fetch("/api/community-problem-flags", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ version: 1, problemFlags: communityProblemFlags }),
          }).catch(() => {});
        }

        lastSyncOk = (allSaved && anySaved) || (!isCloudApiConfigured() && serverOnline);
        if (!isCloudApiConfigured() && serverOnline) {
          pendingProblemFlagDirtyKeys.clear();
        }
      })
      .catch(() => {
        lastSyncOk = false;
      });
    return problemFlagWriteQueue.then(() => lastSyncOk);
  }

  function enqueueCloudSync() {
    cloudWriteQueue = cloudWriteQueue
      .then(async () => {
        if (pendingDirtyQIds.size === 0) return;
        noteSyncState = "saving";
        updateNoteSyncBadge();

        const syncSnapshot = new Map();
        pendingDirtyQIds.forEach((qId) => {
          const entry = communityNotes[qId]?.[userIdentity.userId];
          syncSnapshot.set(qId, entry ? { ...entry } : null);
        });

        let anySaved = false;
        let allSaved = true;

        if (isCloudApiConfigured()) {
          for (const [qId, entry] of syncSnapshot.entries()) {
            try {
              const url = `${CLOUD_API_BASE}/api/notes/${encodeURIComponent(qId)}`;
              let res;
              if (hasNoteContent(entry)) {
                const payloadBody = {
                  userId: userIdentity.userId,
                  clientSecret: userIdentity.clientSecret,
                  author: userIdentity.name,
                  emoji: userIdentity.emoji,
                  category: userIdentity.category,
                  text: typeof entry.text === "string" ? entry.text : "",
                  images: Array.isArray(entry.images) ? entry.images : [],
                };
                res = await fetch(url, {
                  method: "PUT",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(payloadBody),
                });
                if (res.status === 409) {
                  await registerIdentityPing(false);
                  if (communityNotes[qId]?.[userIdentity.userId]) {
                    communityNotes[qId][userIdentity.userId].author = userIdentity.name;
                    communityNotes[qId][userIdentity.userId].emoji = userIdentity.emoji;
                    communityNotes[qId][userIdentity.userId].category = userIdentity.category;
                  }
                  payloadBody.author = userIdentity.name;
                  payloadBody.emoji = userIdentity.emoji;
                  payloadBody.category = userIdentity.category;
                  res = await fetch(url, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payloadBody),
                  });
                }
              } else {
                res = await fetch(url, {
                  method: "DELETE",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    userId: userIdentity.userId,
                    clientSecret: userIdentity.clientSecret,
                  }),
                });
              }

              if (res.ok) {
                anySaved = true;
                const resData = await res.json().catch(() => ({}));
                if (resData?.note && communityNotes[qId]?.[userIdentity.userId]) {
                  communityNotes[qId][userIdentity.userId] = resData.note;
                }
                const currentEntry = communityNotes[qId]?.[userIdentity.userId] || null;
                const sameText = (entry?.text || "") === (currentEntry?.text || "");
                const sameAuthor = (entry?.author || "") === (currentEntry?.author || "");
                if (sameText && sameAuthor) {
                  pendingDirtyQIds.delete(qId);
                }
              } else {
                allSaved = false;
              }
            } catch {
              allSaved = false;
            }
          }
          saveCommunityNotesCache();
        } else {
          allSaved = false;
        }

        if (serverOnline) {
          fetch("/api/community-notes", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ version: 1, notes: communityNotes }),
          }).catch(() => {});
        }

        if (allSaved && anySaved) {
          noteSyncState = pendingDirtyQIds.size > 0 ? "saving" : "synced";
        } else if (!isCloudApiConfigured() && serverOnline) {
          pendingDirtyQIds.clear();
          noteSyncState = "synced";
        } else {
          noteSyncState = "offline";
        }

        refreshActiveNotesUI(null, true);
        updateNoteSyncBadge();
      })
      .catch(() => {
        noteSyncState = "error";
        updateNoteSyncBadge();
      });
    return cloudWriteQueue;
  }

  // Theme
  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY) || "light";
    document.documentElement.setAttribute("data-theme", saved);
    el("btnTheme").title = saved === "dark" ? "עבור למצב בהיר" : "עבור למצב כהה";
  }

  function toggleTheme() {
    const cur = document.documentElement.getAttribute("data-theme");
    const next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(THEME_KEY, next);
    el("btnTheme").title = next === "dark" ? "עבור למצב בהיר" : "עבור למצב כהה";
  }

  // Topbar Hide / Show
  function setTopbarHidden(hidden, { persist = true, manageFocus = false } = {}) {
    const isHidden = Boolean(hidden);
    if (isHidden && typeof closeOnlineUsersPopover === "function") {
      closeOnlineUsersPopover();
    }
    document.body.classList.toggle("topbar-hidden", isHidden);
    const toggleBtn = el("btnToggleTopbar");
    const restoreBtn = el("btnRestoreTopbar");
    if (toggleBtn) {
      toggleBtn.setAttribute("aria-expanded", isHidden ? "false" : "true");
    }
    if (restoreBtn) {
      restoreBtn.classList.toggle("hidden", !isHidden);
      restoreBtn.setAttribute("aria-expanded", isHidden ? "false" : "true");
    }
    if (persist) {
      try {
        localStorage.setItem(TOPBAR_HIDDEN_KEY, isHidden ? "1" : "0");
      } catch {}
    }
    window.MikbatzDrawBoard?.refreshLayout?.();
    if (manageFocus) {
      requestAnimationFrame(() => {
        if (isHidden) restoreBtn?.focus({ preventScroll: true });
        else toggleBtn?.focus({ preventScroll: true });
      });
    }
  }

  function initTopbarVisibility() {
    let savedHidden = false;
    try {
      savedHidden = localStorage.getItem(TOPBAR_HIDDEN_KEY) === "1";
    } catch {}
    setTopbarHidden(savedHidden, { persist: false, manageFocus: false });
  }

  function toggleTopbarHidden({ manageFocus = false } = {}) {
    const nextHidden = !document.body.classList.contains("topbar-hidden");
    setTopbarHidden(nextHidden, { persist: true, manageFocus });
  }

  // Server check (only probe local Python server when running on localhost / 127.0.0.1)
  async function checkServer() {
    const isLocalHost = location.hostname === "127.0.0.1" || location.hostname === "localhost";
    if (location.protocol === "file:" || !isLocalHost) return;
    try {
      const res = await fetch("/api/health");
      if (res.ok) {
        serverOnline = true;
        updateSyncStatusUI();
        // Load server progress if newer/non-empty
        const pRes = await fetch("/api/progress");
        if (pRes.ok) {
          const srvProg = await pRes.json();
          const srvAttempts = Object.keys(srvProg?.attempts || {}).length;
          const curAttempts = Object.keys(progress.attempts || {}).length;
          const srvStudyTs = Number(srvProg?.studySessionUpdatedAt) || 0;
          const curStudyTs = Number(progress.studySessionUpdatedAt) || 0;
          const srvSimTs = Number(srvProg?.activeSimUpdatedAt) || 0;
          const curSimTs = Number(progress.activeSimUpdatedAt) || 0;
          const srvHistLen = Array.isArray(srvProg?.simHistory) ? srvProg.simHistory.length : 0;
          const curHistLen = getSimHistoryList().length;
          if (srvProg && (srvAttempts > curAttempts || srvStudyTs > curStudyTs || srvSimTs > curSimTs || srvHistLen > curHistLen)) {
            progress = { ...defaultProgress(), ...mergeProgressPayloads(progress, srvProg) };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
            const nextStudyTs = Number(progress.studySessionUpdatedAt) || 0;
            if (!hasUserInteractedWithNav && !simState.active && progress.studySession && nextStudyTs > curStudyTs) {
              applyStudySessionState(progress.studySession, { showToastInfo: false });
            } else {
              renderCurrentView();
            }
          }
        }
      }
    } catch {
      serverOnline = false;
      updateSyncStatusUI();
    }
  }

  const PRACTICE_EXAM_NAME = "תרגוליישן";

  const SUBJECT_EMOJIS = {
    "אונקולוגיה": "🎗️",
    "מבואות": "📚",
    "נוירולוגיה": "🧠",
    "פתולוגיה": "🔬",
    "קרדיולוגיה": "🫀",
    "ריאות": "🫁",
    "פתולוגיית קרדיולוגיה": "🫀🔬",
    "פתולוגיית ריאות": "🫁🔬",
  };

  function formatSubject(subj) {
    const emo = SUBJECT_EMOJIS[subj];
    return emo ? `${emo} ${subj}` : subj;
  }

  function getSubject(q) {
    return filters.mergePathology ? q.baseSubject : q.subject;
  }

  function getUniqueSubjects() {
    const set = new Set(QUESTIONS.map((q) => getSubject(q)));
    return Array.from(set).sort((a, b) => a.localeCompare(b, "he"));
  }

  function getStatusKeys() {
    return Array.from(el("statusChips").querySelectorAll(".chip[data-status]"))
      .map((c) => c.dataset.status)
      .filter(Boolean);
  }

  // Build filter chips
  function renderFilterChips() {
    const activeFilters = getActiveFilters();
    const isDrill = currentMode === "drill";
    let drillExamCounts = null;
    let drillSubjCounts = null;
    if (isDrill) {
      drillExamCounts = new Map();
      drillSubjCounts = new Map();
      for (const q of getDrillQuestions()) {
        drillExamCounts.set(q.exam, (drillExamCounts.get(q.exam) || 0) + 1);
        const s = getSubject(q);
        drillSubjCounts.set(s, (drillSubjCounts.get(s) || 0) + 1);
      }
    }

    const examWrap = el("examChips");
    examWrap.innerHTML = "";
    EXAMS.forEach((ex) => {
      const count = isDrill ? (drillExamCounts.get(ex.name) || 0) : ex.expectedCount;
      const isSelected = activeFilters.exams.has(ex.name);
      const isPractice = ex.name === PRACTICE_EXAM_NAME;
      const btn = document.createElement("button");
      btn.className = "chip" + (isPractice ? " chip-practice" : "") + (isSelected ? " active" : "") + (isDrill && count === 0 && !isSelected ? " chip-empty" : "");
      btn.textContent = `${ex.name} (${count})`;
      btn.onclick = () => {
        hasUserInteractedWithNav = true;
        if (activeFilters.exams.has(ex.name)) activeFilters.exams.delete(ex.name);
        else activeFilters.exams.add(ex.name);
        renderFilterChips();
        applyFilters();
        persistStudySession();
      };
      examWrap.appendChild(btn);
    });

    const subjWrap = el("subjectChips");
    subjWrap.innerHTML = "";
    getUniqueSubjects().forEach((subj) => {
      const count = isDrill ? (drillSubjCounts.get(subj) || 0) : null;
      const isSelected = activeFilters.subjects.has(subj);
      const btn = document.createElement("button");
      btn.className = "chip" + (isSelected ? " active" : "") + (isDrill && count === 0 && !isSelected ? " chip-empty" : "");
      btn.textContent = isDrill ? `${formatSubject(subj)} (${count})` : formatSubject(subj);
      btn.onclick = () => {
        hasUserInteractedWithNav = true;
        if (activeFilters.subjects.has(subj)) activeFilters.subjects.delete(subj);
        else activeFilters.subjects.add(subj);
        renderFilterChips();
        applyFilters();
        persistStudySession();
      };
      subjWrap.appendChild(btn);
    });

    el("statusChips").querySelectorAll(".chip[data-status]").forEach((c) => {
      c.classList.toggle("active", filters.statuses.has(c.dataset.status));
    });
  }

  function matchesQuestionStatus(statusKey, q, att, fl, myNote, qCommNotes, qProblems) {
    switch (statusKey) {
      case "unsolved": return !att;
      case "wrong": return !!att && !att.isCorrect;
      case "starred": return !!fl.star;
      case "unsure": return !!fl.unsure;
      case "problematic": return qProblems.length > 0 || (!cloudCommunityLoaded && !!fl.problem);
      case "with_image": return q.images.length > 0;
      case "with_note": return !!myNote;
      case "with_any_note": return qCommNotes.length > 0 || !!myNote;
      default: return false;
    }
  }

  function getDrillQuestions() {
    return QUESTIONS.filter((q) => {
      const att = progress.attempts[q.id];
      const fl = progress.flags[q.id] || {};
      const streak = progress.drillStreak[q.id] || 0;
      const needsDrill = (att && (!att.isCorrect || streak === 1)) || fl.unsure;
      return needsDrill && streak < 2;
    });
  }

  function updateDrillBadge() {
    if (simState.active) return;
    const count = getDrillQuestions().length;
    el("drillCountBadge").textContent = count;
  }

  function updateExamFocusModeUI() {
    const simActive = Boolean(simState.active);
    const examFocus = simActive && currentMode === "exam";
    document.body.classList.toggle("exam-sim-active", simActive);
    document.body.classList.toggle("exam-focus-mode", examFocus);
    if (!simActive) {
      updateDrillBadge();
    }
    syncDrawBoardAvailability();
    window.MikbatzDrawBoard?.refreshLayout?.();
  }

  function isStudyMode(mode = currentMode) {
    return VALID_STUDY_MODES.has(mode);
  }

  function setFilterPanelCollapsed(collapsed) {
    const body = el("filterBody");
    const btn = el("btnToggleFilters");
    const label = el("filterToggleLabel");
    if (body) body.classList.toggle("hidden", Boolean(collapsed));
    if (btn) btn.setAttribute("aria-expanded", collapsed ? "false" : "true");
    if (label) label.textContent = collapsed ? "סינון" : "צמצם";
  }

  function setShuffleOptionsEnabled(enabled) {
    shuffleOptionsEnabled = Boolean(enabled);
    optionPermutations.clear();
    ["btnShuffleOptions", "btnShuffleOptionsMobile"].forEach((id) => {
      const b = el(id);
      if (!b) return;
      b.classList.toggle("btn-primary", shuffleOptionsEnabled);
      b.classList.toggle("btn-secondary", !shuffleOptionsEnabled);
    });
  }

  function recordCurrentModePosition() {
    if (!isStudyMode(currentMode)) return;
    const curQ = filteredList[currentIndex];
    if (curQ?.id) {
      lastQIdByMode[currentMode] = curQ.id;
    }
    lastIndexByMode[currentMode] = Math.max(0, currentIndex);
  }

  function persistStudySession({ syncCloud = true } = {}) {
    if (isRestoringSession) return;
    recordCurrentModePosition();
    const prevMode = progress.studySession?.mode;
    const activeStudyMode = isStudyMode(currentMode)
      ? currentMode
      : isStudyMode(prevMode)
      ? prevMode
      : "practice";
    progress.studySession = {
      mode: activeStudyMode,
      filters: {
        exams: Array.from(filters.exams),
        subjects: Array.from(filters.subjects),
        statuses: Array.from(filters.statuses),
        search: filters.search,
        mergePathology: Boolean(filters.mergePathology),
      },
      filterCollapsed: Boolean(el("filterBody")?.classList.contains("hidden")),
      drillFilters: {
        exams: Array.from(drillFilters.exams),
        subjects: Array.from(drillFilters.subjects),
        search: drillFilters.search,
      },
      lastQIdByMode: { ...lastQIdByMode },
      lastIndexByMode: { ...lastIndexByMode },
      deviceId,
    };
    progress.studySessionUpdatedAt = Date.now();
    saveProgress({ syncCloud });
  }

  function recomputeFilteredList({ preserveShuffle = false, pinnedQId = null } = {}) {
    const isDrill = currentMode === "drill";
    const activeFilters = getActiveFilters();

    if (!preserveShuffle) {
      setActiveShuffledOrder(null);
    }

    let basePool = isDrill ? getDrillQuestions() : QUESTIONS;
    if (isDrill && pinnedQId && !basePool.some((q) => q.id === pinnedQId)) {
      const pinnedQ = Q_MAP.get(pinnedQId);
      if (pinnedQ) basePool = [...basePool, pinnedQ];
    }
    const term = activeFilters.search.trim().toLowerCase();

    filteredList = basePool.filter((q) => {
      if (activeFilters.exams.size > 0 && !activeFilters.exams.has(q.exam)) return false;
      const s = getSubject(q);
      if (activeFilters.subjects.size > 0 && !activeFilters.subjects.has(s)) return false;

      const att = progress.attempts[q.id];
      const fl = progress.flags[q.id] || {};
      const myNote = getMyNoteText(q.id).trim();
      const qCommNotes = getQuestionCommunityNotesList(q.id);
      const qProblems = getQuestionProblemsList(q.id);
      const isPinnedCurrent = Boolean(pinnedQId && q.id === pinnedQId);

      if (!isDrill && !isPinnedCurrent && filters.statuses.size > 0) {
        let anyStatusMatch = false;
        for (const st of filters.statuses) {
          if (matchesQuestionStatus(st, q, att, fl, myNote, qCommNotes, qProblems)) {
            anyStatusMatch = true;
            break;
          }
        }
        if (!anyStatusMatch) return false;
      }

      if (term) {
        const commText = qCommNotes
          .map((n) => {
            const reps = getNoteRepliesList(q.id, n.userId)
              .map((r) => `${r.emoji} ${r.author} ${r.text}`)
              .join(" ");
            return `${n.emoji} ${n.author} ${n.text} ${reps}`;
          })
          .join(" ");
        const probText = qProblems.map((p) => {
          const info = PROBLEM_TYPES[p.type];
          return `${info ? info.label : ""} ${p.author} ${p.text}`;
        }).join(" ");
        const hay = (
          q.stem + " " +
          q.options.map((o) => o.text).join(" ") + " " +
          myNote + " " +
          commText + " " +
          probText + " " +
          q.exam + " " +
          q.subject + " " +
          (q.topic || "")
        ).toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });

    const activeOrder = getActiveShuffledOrder();
    if (preserveShuffle && Array.isArray(activeOrder) && activeOrder.length > 0) {
      const orderMap = new Map(activeOrder.map((id, idx) => [id, idx]));
      filteredList.sort((a, b) => {
        const ia = orderMap.has(a.id) ? orderMap.get(a.id) : Number.MAX_SAFE_INTEGER;
        const ib = orderMap.has(b.id) ? orderMap.get(b.id) : Number.MAX_SAFE_INTEGER;
        return ia - ib;
      });
    }

    updateFilterCountsUI(basePool.length);
  }

  function updateFilterCountsUI(totalPoolCount = null) {
    const isDrill = currentMode === "drill";
    const activeFilters = getActiveFilters();
    const poolCount = totalPoolCount !== null
      ? totalPoolCount
      : (isDrill ? getDrillQuestions().length : QUESTIONS.length);

    el("filteredCountText").textContent = isDrill
      ? (poolCount === 0
        ? "אין שאלות שממתינות לתיקון"
        : `מציג ${filteredList.length} מתוך ${poolCount} שאלות לתיקון`)
      : `מציג ${filteredList.length} מתוך ${poolCount} שאלות`;
    el("jumpInput").max = Math.max(1, filteredList.length);

    const totalExams = EXAMS.length;
    const totalSubjs = getUniqueSubjects().length;
    const hasExamFilter = activeFilters.exams.size > 0 && activeFilters.exams.size < totalExams;
    const hasSubjectFilter = activeFilters.subjects.size > 0 && activeFilters.subjects.size < totalSubjs;
    const hasStatusFilter = !isDrill && filters.statuses.size > 0;
    const hasCustomFilter = hasExamFilter || hasSubjectFilter || hasStatusFilter || !!activeFilters.search.trim();

    const summaryParts = [];
    if (hasExamFilter) summaryParts.push(`${activeFilters.exams.size} מועדים`);
    if (hasSubjectFilter) summaryParts.push(`${activeFilters.subjects.size} מקצועות`);
    if (hasStatusFilter) summaryParts.push(filters.statuses.size === 1 ? "מסונן" : `${filters.statuses.size} סטטוסים`);
    const prefix = summaryParts.length > 0 ? summaryParts.join(" · ") : "הכל";
    el("filterSummaryBadge").textContent = `${prefix} · ${filteredList.length}/${poolCount}`;
    el("filterActiveDot").classList.toggle("hidden", !hasCustomFilter);
  }

  function applyFilters(keepCurrentId = null, { preserveShuffle = false, fallbackIndex = null, pinnedQId = null } = {}) {
    recomputeFilteredList({ preserveShuffle, pinnedQId });

    if (keepCurrentId) {
      const idx = filteredList.findIndex((q) => q.id === keepCurrentId);
      if (idx >= 0) {
        currentIndex = idx;
      } else if (Number.isInteger(fallbackIndex) && filteredList.length > 0) {
        currentIndex = Math.max(0, Math.min(filteredList.length - 1, fallbackIndex));
      } else {
        currentIndex = 0;
      }
    } else if (Number.isInteger(fallbackIndex) && filteredList.length > 0) {
      currentIndex = Math.max(0, Math.min(filteredList.length - 1, fallbackIndex));
    } else {
      currentIndex = 0;
    }

    renderQuestion();
  }

  function getOptionOrder(q, forceShuffle = false) {
    if (!forceShuffle && !shuffleOptionsEnabled) {
      return q.options.map((_, i) => i);
    }
    if (!optionPermutations.has(q.id)) {
      const arr = q.options.map((_, i) => i);
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      optionPermutations.set(q.id, arr);
    }
    return optionPermutations.get(q.id);
  }

  function normalizeHighlightRanges(ranges, maxLen = Infinity) {
    if (!Array.isArray(ranges)) return [];
    const cap = Number.isFinite(maxLen) ? Math.max(0, Math.floor(maxLen)) : Infinity;
    if (cap === 0) return [];
    const valid = [];
    for (const r of ranges) {
      if (!Array.isArray(r) || r.length < 2) continue;
      const s = Math.max(0, Math.min(cap, Math.floor(Number(r[0]))));
      const e = Math.max(0, Math.min(cap, Math.floor(Number(r[1]))));
      if (Number.isFinite(s) && Number.isFinite(e) && e > s) {
        valid.push([s, e]);
      }
    }
    if (valid.length === 0) return [];
    valid.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const merged = [valid[0]];
    for (let idx = 1; idx < valid.length; idx++) {
      const last = merged[merged.length - 1];
      const cur = valid[idx];
      if (cur[0] <= last[1]) {
        last[1] = Math.max(last[1], cur[1]);
      } else {
        merged.push(cur);
      }
    }
    return merged;
  }

  function renderHighlightedStem(stemEl, stemText, qId) {
    if (!stemEl) return;
    const text = typeof stemText === "string" ? stemText : "";
    const ranges = normalizeHighlightRanges(progress.highlights?.[qId], text.length);
    stemEl.textContent = "";
    if (ranges.length === 0) {
      stemEl.textContent = text;
      return;
    }
    let cursor = 0;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < ranges.length; i++) {
      const [s, e] = ranges[i];
      if (s > cursor) {
        frag.appendChild(document.createTextNode(text.slice(cursor, s)));
      }
      const mark = document.createElement("mark");
      mark.className = "q-mark";
      mark.dataset.rangeIdx = String(i);
      mark.title = "לחץ להסרת המרקור (במצב מרקר) או לחיצה ימנית";
      mark.textContent = text.slice(s, e);
      frag.appendChild(mark);
      cursor = e;
    }
    if (cursor < text.length) {
      frag.appendChild(document.createTextNode(text.slice(cursor)));
    }
    stemEl.appendChild(frag);
  }

  function getActiveStemContext() {
    if (currentMode === "exam") {
      if (simState.active && simState.questions.length > 0) {
        const q = simState.questions[simState.currentIndex];
        const stemEl = el("simStem");
        if (!q || !stemEl || !stemEl.isConnected) return null;
        return { q, stemEl };
      }
      if (simReviewState.active && simReviewState.items.length > 0) {
        const q = simReviewState.items[simReviewState.currentIndex]?.q;
        const stemEl = el("simReviewStem");
        if (!q || !stemEl || !stemEl.isConnected) return null;
        return { q, stemEl };
      }
      return null;
    }
    if (!isStudyMode(currentMode) || filteredList.length === 0) return null;
    const q = filteredList[currentIndex];
    const stemEl = el("qStem");
    if (!q || !stemEl || !stemEl.isConnected) return null;
    return { q, stemEl };
  }

  function updateMarkerControlsUI(qId = null) {
    const ctx = getActiveStemContext();
    const targetQId = qId || ctx?.q?.id || null;
    const hasHighlights = Boolean(targetQId && progress.highlights?.[targetQId]?.length > 0);

    ["btnFlagMarker", "simMarkerBtn", "simReviewMarkerBtn"].forEach((id) => {
      const btn = el(id);
      if (btn) {
        btn.classList.toggle("active", markerMode);
        btn.setAttribute("aria-pressed", markerMode ? "true" : "false");
      }
    });

    el("btnClearMarkers")?.classList.toggle("hidden", !hasHighlights);
    el("simClearMarkersBtn")?.classList.toggle("hidden", !hasHighlights);
    el("simReviewClearMarkersBtn")?.classList.toggle("hidden", !hasHighlights);

    el("qStem")?.classList.toggle("marker-active", markerMode);
    el("simStem")?.classList.toggle("marker-active", markerMode);
    el("simReviewStem")?.classList.toggle("marker-active", markerMode);
  }

  function hideMarkerFloatingPill() {
    pendingMarkerSelection = null;
    el("markerFloatingPill")?.classList.add("hidden");
  }

  function showMarkerFloatingPill(ctx, offsets) {
    const pill = el("markerFloatingPill");
    if (!pill || !ctx || !offsets) return;
    pendingMarkerSelection = {
      qId: ctx.q.id,
      stemEl: ctx.stemEl,
      start: offsets.start,
      end: offsets.end,
    };
    const { rect } = offsets;
    const centerX = Math.max(72, Math.min(window.innerWidth - 72, rect.left + rect.width / 2));
    const topY = Math.max(46, rect.top - 8);
    pill.style.left = `${centerX}px`;
    pill.style.top = `${topY}px`;
    pill.classList.remove("hidden");
  }

  function getStemSelectionOffsets(stemEl) {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return null;
    if (!stemEl || !stemEl.isConnected) return null;
    const rawRange = sel.getRangeAt(0);
    if (!rawRange.intersectsNode(stemEl)) return null;

    const stemRange = document.createRange();
    stemRange.selectNodeContents(stemEl);
    const clipped = rawRange.cloneRange();
    if (clipped.compareBoundaryPoints(Range.START_TO_START, stemRange) < 0) {
      clipped.setStart(stemRange.startContainer, stemRange.startOffset);
    }
    if (clipped.compareBoundaryPoints(Range.END_TO_END, stemRange) > 0) {
      clipped.setEnd(stemRange.endContainer, stemRange.endOffset);
    }

    const selectedText = clipped.toString();
    if (!selectedText.trim()) return null;

    const preRange = document.createRange();
    preRange.selectNodeContents(stemEl);
    preRange.setEnd(clipped.startContainer, clipped.startOffset);
    const start = preRange.toString().length;
    const end = start + selectedText.length;
    if (end <= start) return null;

    const rect = clipped.getBoundingClientRect();
    if (!rect || (rect.width === 0 && rect.height === 0)) return null;
    return { start, end, rect };
  }

  function addStemHighlight(qId, start, end) {
    const q = Q_MAP.get(qId);
    if (!q) return;
    if (!progress.highlights) progress.highlights = {};
    if (!progress.highlightUpdatedAt) progress.highlightUpdatedAt = {};

    const existing = Array.isArray(progress.highlights[qId]) ? progress.highlights[qId] : [];
    const next = normalizeHighlightRanges([...existing, [start, end]], q.stem.length);
    if (next.length > 0) {
      progress.highlights[qId] = next;
    } else {
      delete progress.highlights[qId];
    }
    progress.highlightUpdatedAt[qId] = Date.now();
    saveProgress();

    try {
      window.getSelection()?.removeAllRanges();
    } catch {}
    hideMarkerFloatingPill();

    const ctx = getActiveStemContext();
    if (ctx && ctx.q.id === qId) {
      renderHighlightedStem(ctx.stemEl, ctx.q.stem, qId);
      updateMarkerControlsUI(qId);
    }
  }

  function removeStemHighlightAt(qId, rangeIdx) {
    const q = Q_MAP.get(qId);
    if (!q || !progress.highlights?.[qId]) return;
    const current = normalizeHighlightRanges(progress.highlights[qId], q.stem.length);
    if (rangeIdx < 0 || rangeIdx >= current.length) return;
    current.splice(rangeIdx, 1);
    if (!progress.highlightUpdatedAt) progress.highlightUpdatedAt = {};
    if (current.length > 0) {
      progress.highlights[qId] = current;
    } else {
      delete progress.highlights[qId];
    }
    progress.highlightUpdatedAt[qId] = Date.now();
    saveProgress();
    hideMarkerFloatingPill();

    const ctx = getActiveStemContext();
    if (ctx && ctx.q.id === qId) {
      renderHighlightedStem(ctx.stemEl, ctx.q.stem, qId);
      updateMarkerControlsUI(qId);
    }
  }

  function clearQuestionHighlights(qId) {
    if (!qId) return;
    if (!progress.highlights) progress.highlights = {};
    if (!progress.highlightUpdatedAt) progress.highlightUpdatedAt = {};
    delete progress.highlights[qId];
    progress.highlightUpdatedAt[qId] = Date.now();
    saveProgress();
    hideMarkerFloatingPill();

    const ctx = getActiveStemContext();
    if (ctx && ctx.q.id === qId) {
      renderHighlightedStem(ctx.stemEl, ctx.q.stem, qId);
      updateMarkerControlsUI(qId);
    }
  }

  function toggleMarkerMode(forceState = null) {
    markerMode = forceState === null ? !markerMode : Boolean(forceState);
    if (markerMode) {
      const ctx = getActiveStemContext();
      if (ctx) {
        const offsets = getStemSelectionOffsets(ctx.stemEl);
        if (offsets) {
          addStemHighlight(ctx.q.id, offsets.start, offsets.end);
        }
      }
    }
    hideMarkerFloatingPill();
    updateMarkerControlsUI();
  }

  // Personal Drawing Board Bridge (100% Local IndexedDB via drawboard.js)
  function getActiveDrawBoardQuestion() {
    if (currentMode === "exam") {
      if (simState.active && simState.questions.length > 0) {
        return simState.questions[simState.currentIndex] || null;
      }
      if (simReviewState.active && simReviewState.items.length > 0) {
        return simReviewState.items[simReviewState.currentIndex]?.q || null;
      }
      return null;
    }
    if (!isStudyMode(currentMode) || filteredList.length === 0) return null;
    return filteredList[currentIndex] || null;
  }

  function isDrawBoardModeAvailable() {
    return isStudyMode(currentMode) || (currentMode === "exam" && (Boolean(simState.active) || Boolean(simReviewState.active)));
  }

  function updateDrawBoardTriggerUI(qId = null) {
    const dbApi = window.MikbatzDrawBoard;
    const isOpen = Boolean(dbApi?.isOpen());
    const targetQId = qId !== null ? qId : (getActiveDrawBoardQuestion()?.id || null);
    const hasSaved = Boolean(targetQId && dbApi?.hasSavedBoard(targetQId));

    const studyBtn = el("btnFlagDrawBoard");
    if (studyBtn) {
      studyBtn.classList.toggle("active", isOpen);
      studyBtn.setAttribute("aria-pressed", isOpen ? "true" : "false");
    }
    el("btnFlagDrawBoardDot")?.classList.toggle("hidden", !hasSaved);

    const simBtn = el("simDrawBoardBtn");
    if (simBtn) {
      simBtn.classList.toggle("active", isOpen);
      simBtn.setAttribute("aria-pressed", isOpen ? "true" : "false");
    }
    el("simDrawBoardDot")?.classList.toggle("hidden", !hasSaved);

    const revBtn = el("simReviewDrawBoardBtn");
    if (revBtn) {
      revBtn.classList.toggle("active", isOpen);
      revBtn.setAttribute("aria-pressed", isOpen ? "true" : "false");
    }
    el("simReviewDrawBoardDot")?.classList.toggle("hidden", !hasSaved);
  }

  function syncDrawBoardAvailability() {
    const dbApi = window.MikbatzDrawBoard;
    if (!dbApi) return;
    const available = isDrawBoardModeAvailable();
    dbApi.setAvailable(available);
    const activeQ = available ? getActiveDrawBoardQuestion() : null;
    dbApi.setActiveQuestion(activeQ);
    updateDrawBoardTriggerUI(activeQ?.id || null);
  }

  function initDrawBoardBridge() {
    window.MikbatzDrawBoard?.init({
      onStateChange: () => updateDrawBoardTriggerUI(),
      getActiveQuestion: getActiveDrawBoardQuestion,
      showToast,
    });
  }

  function createImageToBoardButton(src, caption) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "q-image-to-board-btn";
    btn.title = "העבר תמונה זו ללוח הציור לסימון ישיר";
    btn.setAttribute("aria-label", "העבר תמונה ללוח הציור");
    btn.innerHTML = `<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/></svg><span>ללוח</span>`;
    btn.onclick = (e) => {
      e.stopPropagation();
      window.MikbatzDrawBoard?.importQuestionImage(src, caption);
    };
    return btn;
  }

  let practiceContinuousView = loadPracticeContinuousPref();
  let practiceContinuousLimit = PRACTICE_CONTINUOUS_PAGE_SIZE;

  function isPracticeContinuousActive() {
    return practiceContinuousView && (currentMode === "practice" || currentMode === "drill");
  }

  function updatePracticeContinuousBtnUI() {
    const btn = el("btnTogglePracticeContinuous");
    if (!btn) return;
    const allowed = currentMode === "practice" || currentMode === "drill";
    btn.classList.toggle("hidden", !allowed);
    btn.classList.toggle("active", practiceContinuousView && allowed);
    btn.setAttribute("aria-pressed", practiceContinuousView && allowed ? "true" : "false");
    const labelEl = btn.querySelector(".btn-label-desktop");
    if (labelEl) {
      labelEl.textContent = practiceContinuousView ? "שאלה אחת" : "ברצף";
    }
    btn.title = practiceContinuousView
      ? "עבור לתצוגת שאלה אחת בכל פעם"
      : "הצג שאלות ברצף (גלילה) במקום אחת אחת";
  }

  function buildPracticeContinuousCard(q, idx) {
    const att = currentMode === "drill"
      ? (drillSessionAttempts.get(q.id) || null)
      : pendingRetry.has(q.id) ? null : progress.attempts[q.id];
    const fl = progress.flags[q.id] || {};
    const struckSet = currentMode === "drill"
      ? (drillSessionStruck.get(q.id) || new Set())
      : new Set(progress.struck[q.id] || []);
    const order = getOptionOrder(q, shuffleOptions);
    const hasAppeal = q.correct.length > 1 || q.allAccepted;

    const card = document.createElement("article");
    card.className = "question-card card practice-continuous-card";
    card.id = `practiceQCard_${idx}`;
    card.dataset.practiceIdx = String(idx);

    const pdfHref = q.pdf ? (q.pdfPage ? `${encodeURI(q.pdf)}#page=${q.pdfPage}` : encodeURI(q.pdf)) : "";
    const pdfLabel = q.pdfPage ? `📖 עמ׳ ${q.pdfPage} במבחן` : "📖 קובץ המבחן";
    const drillBadgeHtml = currentMode === "drill"
      ? `<span class="drill-streak">🔥 רצף תיקון: ${progress.drillStreak[q.id] || 0}/2</span>`
      : "";

    card.innerHTML = `
      <div class="q-header">
        <div class="q-meta">
          <span class="q-badge exam-badge">${idx + 1}. ${escapeHtml(q.exam)} · שאלה ${q.num}</span>
          <span class="q-badge subject-badge${q.exam === PRACTICE_EXAM_NAME ? " practice-badge" : ""}">${escapeHtml(formatSubject(getSubject(q)))}</span>
          ${hasAppeal ? `<span class="q-badge appeal-badge">⚖️ שאלת ערעור</span>` : ""}
          ${pdfHref ? `<a class="pdf-link" href="${pdfHref}" target="_blank" rel="noopener">${pdfLabel}</a>` : ""}
        </div>
        ${drillBadgeHtml}
        <div class="q-flags">
          <button type="button" class="flag-btn ${fl.star ? "active" : ""}" data-act="star" title="מועדפים / לחזרה" aria-label="סמן כמועדף">⭐</button>
          <button type="button" class="flag-btn ${fl.unsure ? "active" : ""}" data-act="unsure" title="ניחשתי / לא בטוח" aria-label="סמן התלבטות">🤔</button>
          <button type="button" class="flag-btn" data-act="problem" title="בעיות בשאלה – דווח או צפה בדיווחים" aria-label="בעיות בשאלה">
            <span aria-hidden="true">⚠️</span>
            <span class="flag-count hidden" data-role="problemCount"></span>
          </button>
        </div>
      </div>
      <div class="q-problem-banner hidden" data-role="problemBanner" role="alert"></div>
      <div class="q-content-grid${q.images.length > 0 ? " has-images" : ""}">
        <div class="q-stem" data-role="stem"></div>
        <div class="q-images" data-role="images"></div>
      </div>
      <div class="q-options" data-role="options"></div>
      <div class="q-feedback hidden" data-role="feedback"></div>
      <div class="practice-continuous-actions">
        ${att ? `<button type="button" class="btn-ghost btn-sm" data-act="retry">🔄 פתור שוב</button>` : ""}
        <button type="button" class="btn-ghost btn-sm" data-act="openSingle">💬 פתח בתצוגה מלאה (הערות / לוח)</button>
      </div>
    `;

    card.querySelector('[data-act="star"]').onclick = () => {
      toggleQuestionFlag(q.id, "star");
      refreshPracticeContinuousCard(idx);
    };
    card.querySelector('[data-act="unsure"]').onclick = () => {
      toggleQuestionFlag(q.id, "unsure");
      refreshPracticeContinuousCard(idx);
    };
    const problemBtn = card.querySelector('[data-act="problem"]');
    const problemCount = card.querySelector('[data-role="problemCount"]');
    problemBtn.onclick = () => openProblemModal(q.id);
    updateProblemFlagButton(problemBtn, problemCount, q);
    renderProblemBanner(card.querySelector('[data-role="problemBanner"]'), q);
    renderHighlightedStem(card.querySelector('[data-role="stem"]'), q.stem, q.id);

    const imgWrap = card.querySelector('[data-role="images"]');
    q.images.forEach((src) => {
      const box = document.createElement("div");
      box.className = "q-image-wrap";
      const img = document.createElement("img");
      img.src = src;
      img.alt = `תמונה לשאלה ${q.num}`;
      img.loading = "lazy";
      const hint = document.createElement("button");
      hint.type = "button";
      hint.className = "q-image-hint";
      hint.textContent = "🔍 לחץ לזום";
      const label = `${q.exam} · שאלה ${q.num}`;
      const toBoardBtn = createImageToBoardButton(src, label);
      box.append(img, toBoardBtn, hint);
      box.onclick = () => { hint.focus({ preventScroll: true }); openLightbox(src, label); };
      imgWrap.appendChild(box);
    });

    const optWrap = card.querySelector('[data-role="options"]');
    order.forEach((origIdx, dispIdx) => {
      const opt = q.options[origIdx];
      const row = document.createElement("div");
      row.className = "option-row" + (struckSet.has(origIdx) ? " struck" : "");

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-btn";
      btn.innerHTML = `<span class="option-letter">${HEBREW_LETTERS[dispIdx]}.</span><span>${escapeHtml(opt.text)}</span>`;

      if (att) {
        const isCorrectOpt = q.correct.includes(origIdx);
        const isSelected = att.selected === origIdx;
        if (isCorrectOpt) btn.classList.add("correct");
        else if (isSelected) btn.classList.add("wrong");
      }

      btn.onclick = () => handleAnswer(q, origIdx);
      btn.oncontextmenu = (e) => {
        e.preventDefault();
        toggleStrike(q.id, origIdx);
      };

      const strikeBtn = document.createElement("button");
      strikeBtn.type = "button";
      strikeBtn.className = "strike-btn";
      strikeBtn.setAttribute("aria-label", "פסול מסיח");
      strikeBtn.textContent = "✂️";
      strikeBtn.onclick = () => toggleStrike(q.id, origIdx);

      row.append(btn, strikeBtn);
      optWrap.appendChild(row);
    });

    if (att) {
      const fb = card.querySelector('[data-role="feedback"]');
      fb.classList.remove("hidden");
      const isOk = att.isCorrect;
      fb.className = "q-feedback " + (isOk ? "correct" : "wrong");
      const correctLetters = q.correct
        .map((cIdx) => {
          const dispPos = order.indexOf(cIdx);
          return dispPos >= 0 ? HEBREW_LETTERS[dispPos] : HEBREW_LETTERS[cIdx];
        })
        .join(" / ");
      let html = isOk
        ? `<strong>✅ תשובה נכונה!</strong>`
        : `<strong>❌ לא מדויק.</strong> התשובה הנכונה: <strong>${correctLetters}</strong>`;
      if (q.allAccepted) {
        html += `<div class="muted" style="margin-top:4px;">⚖️ כל התשובות התקבלו בערעור.</div>`;
      } else if (q.correct.length > 1) {
        html += `<div class="muted" style="margin-top:4px;">⚖️ שאלת ערעור – מספר תשובות התקבלו (${correctLetters}).</div>`;
      }
      fb.innerHTML = html;
    }

    const retryBtn = card.querySelector('[data-act="retry"]');
    if (retryBtn) {
      retryBtn.onclick = () => {
        if (currentMode === "drill") {
          drillSessionAttempts.delete(q.id);
        } else {
          pendingRetry.add(q.id);
        }
        refreshPracticeContinuousCard(idx);
      };
    }

    card.querySelector('[data-act="openSingle"]').onclick = () => {
      practiceContinuousView = false;
      savePracticeContinuousPref(false);
      currentIndex = idx;
      renderQuestion();
      persistStudySession();
      window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return card;
  }

  function refreshPracticeContinuousCard(idx) {
    const existing = document.getElementById(`practiceQCard_${idx}`);
    const q = filteredList[idx];
    if (!existing || !q) return;
    existing.replaceWith(buildPracticeContinuousCard(q, idx));
  }

  function renderPracticeContinuousList() {
    const listEl = el("practiceContinuousList");
    if (!listEl) return;
    listEl.innerHTML = "";
    const count = Math.min(filteredList.length, practiceContinuousLimit);
    for (let i = 0; i < count; i++) {
      listEl.appendChild(buildPracticeContinuousCard(filteredList[i], i));
    }
    const remaining = filteredList.length - count;
    const footer = document.createElement("div");
    footer.className = "continuous-footer card";
    footer.innerHTML = `
      <span class="tabular-text">מציג ${count} מתוך ${filteredList.length} שאלות</span>
      <div class="continuous-footer-actions">
        ${remaining > 0 ? `<button type="button" class="btn-primary btn-sm" id="btnLoadMorePractice">טען עוד ${Math.min(PRACTICE_CONTINUOUS_PAGE_SIZE, remaining)} שאלות</button>` : ""}
        ${remaining > 0 && remaining <= 100 ? `<button type="button" class="btn-secondary btn-sm" id="btnLoadAllPractice">הצג הכל (${filteredList.length})</button>` : ""}
      </div>
    `;
    footer.querySelector("#btnLoadMorePractice")?.addEventListener("click", () => {
      practiceContinuousLimit += PRACTICE_CONTINUOUS_PAGE_SIZE;
      renderPracticeContinuousList();
    });
    footer.querySelector("#btnLoadAllPractice")?.addEventListener("click", () => {
      practiceContinuousLimit = filteredList.length;
      renderPracticeContinuousList();
    });
    listEl.appendChild(footer);
  }

  function renderQuestion() {
    if (currentMode === "exam" || currentMode === "analytics" || currentMode === "leaderboard" || currentMode === "wisdom") return;

    updatePracticeContinuousBtnUI();
    const card = el("questionCard");
    const continuousList = el("practiceContinuousList");
    const empty = el("emptyState");
    if (filteredList.length === 0) {
      card.classList.add("hidden");
      continuousList?.classList.add("hidden");
      empty.classList.remove("hidden");
      const titleEl = el("emptyStateTitle");
      const descEl = el("emptyStateDesc");
      const resetBtn = el("btnResetFiltersEmpty");
      if (currentMode === "drill") {
        const totalDrill = getDrillQuestions().length;
        if (totalDrill === 0) {
          if (titleEl) titleEl.textContent = "🎉 כל הטעויות תוקנו!";
          if (descEl) descEl.textContent = "אין כרגע שאלות שממתינות בתיקון טעויות.";
          resetBtn?.classList.add("hidden");
        } else {
          if (titleEl) titleEl.textContent = "לא נמצאו שאלות לתיקון התואמות לסינון";
          if (descEl) descEl.textContent = "נסה לנקות חלק מהמסננים או לבחור שנה או מקצוע אחרים.";
          resetBtn?.classList.remove("hidden");
        }
      } else {
        if (titleEl) titleEl.textContent = "לא נמצאו שאלות התואמות לסינון";
        if (descEl) descEl.textContent = "נסה לנקות חלק מהמסננים או לשנות את מילת החיפוש.";
        resetBtn?.classList.remove("hidden");
      }
      window.MikbatzDrawBoard?.setActiveQuestion(null);
      updateDrawBoardTriggerUI(null);
      return;
    }
    empty.classList.add("hidden");

    if (isPracticeContinuousActive()) {
      card.classList.add("hidden");
      continuousList?.classList.remove("hidden");
      if (practiceContinuousLimit < PRACTICE_CONTINUOUS_PAGE_SIZE) {
        practiceContinuousLimit = PRACTICE_CONTINUOUS_PAGE_SIZE;
      }
      renderPracticeContinuousList();
      return;
    }

    continuousList?.classList.add("hidden");
    card.classList.remove("hidden");

    if (currentIndex >= filteredList.length) currentIndex = filteredList.length - 1;
    if (currentIndex < 0) currentIndex = 0;

    const q = filteredList[currentIndex];
    if (q.id !== lastRenderedQId) {
      notesExpanded = false;
      activeReplyComposer = null;
      lastRenderedQId = q.id;
    }
    const att = currentMode === "drill"
      ? (drillSessionAttempts.get(q.id) || null)
      : pendingRetry.has(q.id) ? null : progress.attempts[q.id];
    const fl = progress.flags[q.id] || {};
    const struckSet = currentMode === "drill"
      ? (drillSessionStruck.get(q.id) || new Set())
      : new Set(progress.struck[q.id] || []);
    flashcardRevealed = false;

    const examBadge = el("qExamBadge");
    examBadge.textContent = `${q.exam} · שאלה ${q.num}`;
    examBadge.classList.toggle("practice-badge", q.exam === PRACTICE_EXAM_NAME);
    el("qSubjectBadge").textContent = formatSubject(getSubject(q));
    el("qAppealBadge").classList.toggle("hidden", !(q.correct.length > 1 || q.allAccepted));

    const pdfLink = el("qPdfLink");
    if (q.pdf) {
      pdfLink.classList.remove("hidden");
      const encodedPdf = encodeURI(q.pdf);
      pdfLink.href = q.pdfPage ? `${encodedPdf}#page=${q.pdfPage}` : encodedPdf;
      pdfLink.textContent = q.pdfPage ? `📖 עמ׳ ${q.pdfPage} במבחן` : "📖 קובץ המבחן";
    } else {
      pdfLink.classList.add("hidden");
    }

    el("btnFlagStar").classList.toggle("active", !!fl.star);
    el("btnFlagUnsure").classList.toggle("active", !!fl.unsure);
    updateProblemFlagButton(el("btnFlagProblem"), el("btnFlagProblemCount"), q);
    el("adminQuestionActions")?.classList.toggle("hidden", !canEditQuestions());

    el("qPositionText").textContent = `שאלה ${currentIndex + 1} מתוך ${filteredList.length}`;
    el("jumpInput").value = currentIndex + 1;

    const drillStreakEl = el("qDrillStreakText");
    if (currentMode === "drill") {
      const st = progress.drillStreak[q.id] || 0;
      drillStreakEl.classList.remove("hidden");
      drillStreakEl.textContent = `🔥 רצף תיקון: ${st}/2`;
    } else {
      drillStreakEl.classList.add("hidden");
    }

    el("qSessionStatsText").textContent = sessionAnswered > 0
      ? `בסשן: ${sessionCorrect}/${sessionAnswered} (${Math.round((sessionCorrect / sessionAnswered) * 100)}%)`
      : "";

    renderProblemBanner(el("qProblemBanner"), q);

    renderHighlightedStem(el("qStem"), q.stem, q.id);
    updateMarkerControlsUI(q.id);
    hideMarkerFloatingPill();
    el("qContentGrid").classList.toggle("has-images", q.images.length > 0);

    // Images
    const imgWrap = el("qImages");
    imgWrap.innerHTML = "";
    q.images.forEach((src, idx) => {
      const box = document.createElement("div");
      box.className = "q-image-wrap";
      const img = document.createElement("img");
      img.src = src;
      img.alt = `תמונה ${idx + 1} לשאלה ${q.num}`;
      const hint = document.createElement("button");
      hint.type = "button";
      hint.className = "q-image-hint";
      hint.textContent = "🔍 לחץ לזום";
      const imgLabel = `${q.exam} · שאלה ${q.num}`;
      const toBoardBtn = createImageToBoardButton(src, imgLabel);
      box.append(img, toBoardBtn, hint);
      box.onclick = () => { hint.focus({ preventScroll: true }); openLightbox(src, imgLabel); };
      imgWrap.appendChild(box);
    });

    window.MikbatzDrawBoard?.setActiveQuestion(q);
    updateDrawBoardTriggerUI(q.id);

    // Options
    const optWrap = el("qOptions");
    optWrap.innerHTML = "";
    const order = getOptionOrder(q);
    const isFlashcard = currentMode === "flashcard";

    order.forEach((origIdx, displayIdx) => {
      const opt = q.options[origIdx];
      const row = document.createElement("div");
      row.className = "option-row" + (struckSet.has(origIdx) ? " struck" : "");

      const btn = document.createElement("button");
      btn.className = "option-btn";

      if (!isFlashcard && att) {
        if (q.correct.includes(origIdx)) btn.classList.add("correct");
        else if (att.selected === origIdx) btn.classList.add("wrong");
      }

      const letterSpan = document.createElement("span");
      letterSpan.className = "option-letter";
      letterSpan.textContent = `${HEBREW_LETTERS[displayIdx]}.`;

      const textSpan = document.createElement("span");
      textSpan.textContent = opt.text;

      btn.append(letterSpan, textSpan);
      btn.onclick = () => {
        if (isFlashcard) return;
        handleAnswer(q, origIdx);
      };
      btn.oncontextmenu = (e) => {
        e.preventDefault();
        toggleStrike(q.id, origIdx);
      };

      const strikeBtn = document.createElement("button");
      strikeBtn.type = "button";
      strikeBtn.className = "strike-btn";
      strikeBtn.title = "פסול מסיח (לחיצה ימנית)";
      strikeBtn.setAttribute("aria-label", "פסול מסיח");
      strikeBtn.textContent = "✂️";
      strikeBtn.onclick = () => toggleStrike(q.id, origIdx);

      row.append(btn, strikeBtn);
      optWrap.appendChild(row);
    });

    // Feedback
    const fb = el("qFeedback");
    if (!isFlashcard && att) {
      showFeedbackBox(q, att.isCorrect);
    } else {
      fb.classList.add("hidden");
    }

    // Flashcard controls
    const fcCtrl = el("flashcardControls");
    if (isFlashcard) {
      fcCtrl.classList.remove("hidden");
      el("btnRevealCard").classList.remove("hidden");
      el("flashcardRate").classList.add("hidden");
    } else {
      fcCtrl.classList.add("hidden");
    }

    // Notes (always closed by default on new question; preserves state when answering same question)
    renderNotesSection(q, true);
  }

  function getAiAnswerNoticeHtml(q) {
    if (!q?.aiAnswers) return "";
    return ' <span class="ai-answer-note">(תשובות מבחן זה נקבעו על ידי AI)</span>';
  }

  function showFeedbackBox(q, isCorrect) {
    const fb = el("qFeedback");
    fb.classList.remove("hidden", "correct", "wrong", "info");
    if (isCorrect === true) fb.classList.add("correct");
    else if (isCorrect === false) fb.classList.add("wrong");
    else fb.classList.add("info");

    const order = getOptionOrder(q);
    const correctLabels = q.correct
      .map((origIdx) => {
        const dispIdx = order.indexOf(origIdx);
        return `<strong>${HEBREW_LETTERS[dispIdx >= 0 ? dispIdx : origIdx]}.</strong> ${escapeHtml(q.options[origIdx].text)}`;
      })
      .join("<br/>");

    const aiNoticeHtml = getAiAnswerNoticeHtml(q);
    let html = isCorrect === true
      ? `✅ <strong>תשובה נכונה!</strong>${aiNoticeHtml}`
      : isCorrect === false
      ? `❌ <strong>טעות.</strong> התשובה הנכונה${aiNoticeHtml}:<br/>${correctLabels}`
      : `💡 <strong>התשובה הנכונה</strong>${aiNoticeHtml}:<br/>${correctLabels}`;

    if (q.allAccepted) {
      html += `<div class="appeal-note">⚖️ הערת ערעור: כל התשובות התקבלו בשאלה זו.</div>`;
    } else if (q.appealNote) {
      html += `<div class="appeal-note">⚖️ הערת ערעור: ${escapeHtml(q.appealNote)}</div>`;
    }

    if (q.explanation || q.topic) {
      const topicHtml = q.topic ? `<span class="q-topic-tag">📌 ${escapeHtml(q.topic)}</span>` : "";
      const expHtml = q.explanation ? `<div class="q-explanation-text">${escapeHtml(q.explanation)}</div>` : "";
      html += `<div class="q-explanation">${topicHtml}${expHtml}</div>`;
    }

    fb.innerHTML = html;
  }

  function handleAnswer(q, origIdx) {
    pendingRetry.delete(q.id);
    hasUserInteractedWithNav = true;
    const now = Date.now();
    const isCorrect = q.correct.includes(origIdx);
    const firstTime = !progress.attempts[q.id];

    const attempt = {
      selected: origIdx,
      isCorrect,
      ts: now,
    };
    progress.attempts[q.id] = attempt;
    if (progress.clearedAttempts) delete progress.clearedAttempts[q.id];

    if (currentMode === "drill") {
      drillSessionAttempts.set(q.id, attempt);
      if (!progress.drillStreakUpdatedAt) progress.drillStreakUpdatedAt = {};
      if (isCorrect) {
        progress.drillStreak[q.id] = (progress.drillStreak[q.id] || 0) + 1;
        if (progress.drillStreak[q.id] >= 2) {
          showToast("🎉 ענית נכון פעמיים! השאלה הושלמה בתיקון טעויות.");
        }
      } else {
        progress.drillStreak[q.id] = 0;
      }
      progress.drillStreakUpdatedAt[q.id] = now;
    }

    if (firstTime || currentMode === "drill") {
      sessionAnswered += 1;
      if (isCorrect) sessionCorrect += 1;
      recordDaily(isCorrect);
    }

    persistStudySession();
    if (currentMode === "drill") {
      renderFilterChips();
      updateFilterCountsUI();
    }
    if (isPracticeContinuousActive()) {
      const idx = filteredList.findIndex((item) => item.id === q.id);
      if (idx >= 0) refreshPracticeContinuousCard(idx);
    } else {
      renderQuestion();
    }
  }

  function toggleStrike(qId, origIdx) {
    if (currentMode === "drill") {
      const set = new Set(drillSessionStruck.get(qId) || []);
      if (set.has(origIdx)) set.delete(origIdx);
      else set.add(origIdx);
      if (set.size > 0) drillSessionStruck.set(qId, set);
      else drillSessionStruck.delete(qId);
      if (isPracticeContinuousActive()) {
        const idx = filteredList.findIndex((item) => item.id === qId);
        if (idx >= 0) refreshPracticeContinuousCard(idx);
      } else {
        renderQuestion();
      }
      return;
    }
    const arr = new Set(progress.struck[qId] || []);
    if (arr.has(origIdx)) arr.delete(origIdx);
    else arr.add(origIdx);
    progress.struck[qId] = Array.from(arr);
    if (!progress.struckUpdatedAt) progress.struckUpdatedAt = {};
    progress.struckUpdatedAt[qId] = Date.now();
    saveProgress();
    if (isPracticeContinuousActive()) {
      const idx = filteredList.findIndex((item) => item.id === qId);
      if (idx >= 0) refreshPracticeContinuousCard(idx);
    } else {
      renderQuestion();
    }
  }

  /**
   * Toggle a persistent per-question flag ('star' | 'unsure' | 'problem') and sync progress.
   */
  function toggleQuestionFlag(qId, flagName) {
    if (!qId) return;
    const now = Date.now();
    if (!progress.flags[qId]) progress.flags[qId] = {};
    if (!progress.flagUpdatedAt) progress.flagUpdatedAt = {};
    if (!progress.flagUpdatedAt[qId]) progress.flagUpdatedAt[qId] = {};
    progress.flags[qId][flagName] = !progress.flags[qId][flagName];
    progress.flagUpdatedAt[qId][flagName] = now;
    saveProgress();
  }

  function toggleFlag(flagName) {
    if (filteredList.length === 0) return;
    const q = filteredList[currentIndex];
    toggleQuestionFlag(q.id, flagName);
    if (currentMode === "drill") {
      renderFilterChips();
      updateFilterCountsUI();
    }
    renderQuestion();
  }

  // Flashcard actions
  function revealFlashcard() {
    if (currentMode !== "flashcard" || filteredList.length === 0) return;
    flashcardRevealed = true;
    const q = filteredList[currentIndex];
    const order = getOptionOrder(q);
    const btns = el("qOptions").querySelectorAll(".option-btn");
    order.forEach((origIdx, dispIdx) => {
      if (q.correct.includes(origIdx) && btns[dispIdx]) {
        btns[dispIdx].classList.add("correct");
      }
    });
    showFeedbackBox(q, null);
    el("btnRevealCard").classList.add("hidden");
    el("flashcardRate").classList.remove("hidden");
  }

  function rateFlashcard(knew) {
    if (filteredList.length === 0) return;
    hasUserInteractedWithNav = true;
    const q = filteredList[currentIndex];
    const now = Date.now();
    progress.attempts[q.id] = {
      selected: knew ? q.correct[0] : -1,
      isCorrect: knew,
      ts: now,
    };
    if (progress.clearedAttempts) delete progress.clearedAttempts[q.id];
    sessionAnswered += 1;
    if (knew) sessionCorrect += 1;
    recordDaily(knew);
    saveProgress({ syncCloud: false });
    nextQuestion();
  }

  function prevQuestion() {
    hasUserInteractedWithNav = true;
    if (currentMode !== "drill" && filters.statuses.size > 0) {
      const prevId = filteredList[currentIndex]?.id;
      const prevIdx = currentIndex;
      recomputeFilteredList({ preserveShuffle: true });
      if (filteredList.length === 0) {
        currentIndex = 0;
        renderQuestion();
        persistStudySession();
        return;
      }
      const idxOfPrev = prevId ? filteredList.findIndex((q) => q.id === prevId) : -1;
      if (idxOfPrev > 0) {
        currentIndex = idxOfPrev - 1;
      } else if (idxOfPrev === 0) {
        currentIndex = 0;
      } else {
        currentIndex = prevIdx > 0 ? Math.min(filteredList.length - 1, prevIdx - 1) : 0;
      }
      renderQuestion();
      persistStudySession();
      return;
    }
    if (currentIndex > 0) {
      currentIndex--;
      renderQuestion();
      persistStudySession();
    }
  }

  function nextQuestion() {
    hasUserInteractedWithNav = true;
    if (currentMode === "drill") {
      const prevId = filteredList[currentIndex]?.id;
      const prevIdx = currentIndex;
      recomputeFilteredList({ preserveShuffle: true });
      if (filteredList.length === 0) {
        renderQuestion();
        persistStudySession();
        return;
      }
      const idxOfPrev = prevId ? filteredList.findIndex((q) => q.id === prevId) : -1;
      if (idxOfPrev >= 0) {
        currentIndex = (idxOfPrev + 1) % filteredList.length;
        if (currentIndex <= idxOfPrev) {
          clearDrillSessionState();
        }
      } else {
        const wrapped = prevIdx >= filteredList.length;
        currentIndex = prevIdx % filteredList.length;
        if (wrapped) {
          clearDrillSessionState();
        }
      }
      renderQuestion();
      persistStudySession();
      return;
    }
    if (filters.statuses.size > 0) {
      const prevId = filteredList[currentIndex]?.id;
      const prevIdx = currentIndex;
      recomputeFilteredList({ preserveShuffle: true });
      if (filteredList.length === 0) {
        currentIndex = 0;
        renderQuestion();
        persistStudySession();
        return;
      }
      const idxOfPrev = prevId ? filteredList.findIndex((q) => q.id === prevId) : -1;
      if (idxOfPrev >= 0) {
        if (idxOfPrev < filteredList.length - 1) {
          currentIndex = idxOfPrev + 1;
          renderQuestion();
          persistStudySession();
        } else {
          currentIndex = idxOfPrev;
          renderQuestion();
          persistStudySession();
          showToast("הגעת לסוף הרשימה!");
        }
      } else {
        currentIndex = prevIdx < filteredList.length ? prevIdx : filteredList.length - 1;
        renderQuestion();
        persistStudySession();
      }
      return;
    }
    if (currentIndex < filteredList.length - 1) {
      currentIndex++;
      renderQuestion();
      persistStudySession();
    } else {
      persistStudySession();
      showToast("הגעת לסוף הרשימה!");
    }
  }

  // Shuffle
  function shuffleFilteredQuestions() {
    if (filteredList.length === 0) {
      showToast("אין שאלות לערבוב.");
      return;
    }
    hasUserInteractedWithNav = true;
    for (let i = filteredList.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [filteredList[i], filteredList[j]] = [filteredList[j], filteredList[i]];
    }
    setActiveShuffledOrder(filteredList.map((q) => q.id));
    currentIndex = 0;
    renderQuestion();
    showToast("🔀 סדר השאלות עורבב!");
  }

  function toggleShuffleOptions() {
    hasUserInteractedWithNav = true;
    setShuffleOptionsEnabled(!shuffleOptionsEnabled);
    renderQuestion();
    showToast(shuffleOptionsEnabled ? "🎲 ערבוב מסיחים הופעל" : "סדר מסיחים מקורי");
  }

  function resetStudySessionToStart() {
    hasUserInteractedWithNav = true;
    filters.exams.clear();
    filters.subjects.clear();
    filters.statuses.clear();
    filters.search = "";
    filters.mergePathology = true;
    drillFilters.exams.clear();
    drillFilters.subjects.clear();
    drillFilters.search = "";
    if (el("mergePathologyToggle")) el("mergePathologyToggle").checked = true;
    if (el("searchInput")) el("searchInput").value = "";
    el("clearSearchBtn")?.classList.add("hidden");
    setShuffleOptionsEnabled(false);
    shuffledQuestionOrder = null;
    drillShuffledOrder = null;
    if (el("simShuffleOpts")) el("simShuffleOpts").checked = false;
    clearDrillSessionState();
    lastQIdByMode = {};
    lastIndexByMode = {};
    renderFilterChips();
    initExamSetup();
    switchMode("practice", { persist: false });
    persistStudySession({ syncCloud: true });
    showToast("🔄 התחלת מהתחלה (שאלה 1)");
  }

  function applyStudySessionState(session, { showToastInfo = false, fromOtherDevice = false } = {}) {
    if (!session || typeof session !== "object") return false;
    const clean = sanitizeStudySession(session);
    if (!clean) return false;

    isRestoringSession = true;
    try {
      const f = clean.filters || {};
      filters.mergePathology = f.mergePathology !== undefined ? Boolean(f.mergePathology) : true;
      if (el("mergePathologyToggle")) {
        el("mergePathologyToggle").checked = filters.mergePathology;
      }

      const validExamNames = new Set(EXAMS.map((ex) => ex.name));
      filters.exams = new Set((f.exams || []).filter((x) => validExamNames.has(x)));

      const validSubjects = new Set(getUniqueSubjects());
      filters.subjects = new Set((f.subjects || []).filter((x) => validSubjects.has(x)));

      const validStatuses = new Set(getStatusKeys());
      filters.statuses = new Set((f.statuses || []).filter((x) => validStatuses.has(x)));

      filters.search = typeof f.search === "string" ? f.search : "";

      const df = clean.drillFilters || {};
      drillFilters.exams = new Set((df.exams || []).filter((x) => validExamNames.has(x)));
      drillFilters.subjects = new Set((df.subjects || []).filter((x) => validSubjects.has(x)));
      drillFilters.search = typeof df.search === "string" ? df.search : "";

      const activeSearch = clean.mode === "drill" ? drillFilters.search : filters.search;
      if (el("searchInput")) el("searchInput").value = activeSearch;
      el("clearSearchBtn")?.classList.toggle("hidden", !activeSearch);

      setFilterPanelCollapsed(Boolean(clean.filterCollapsed));
      setShuffleOptionsEnabled(false);
      shuffledQuestionOrder = null;
      drillShuffledOrder = null;
      if (el("simShuffleOpts")) el("simShuffleOpts").checked = false;
      lastQIdByMode = { ...(clean.lastQIdByMode || {}) };
      lastIndexByMode = { ...(clean.lastIndexByMode || {}) };

      renderFilterChips();
      initExamSetup();
      switchMode(clean.mode, { persist: false });
    } finally {
      isRestoringSession = false;
    }

    if (showToastInfo) {
      const curQ = filteredList[currentIndex];
      const loc = curQ ? `${curQ.exam} שאלה ${curQ.num}` : "";
      if (fromOtherDevice) {
        showToast(loc ? `☁️ המשכת מהמכשיר האחר · ${loc}` : "☁️ המשכת מהמכשיר האחר", {
          actionLabel: "התחל מהתחלה",
          onAction: resetStudySessionToStart,
          duration: 6000,
        });
      } else {
        showToast(loc ? `📌 חזרת אל ${loc}` : "📌 חזרת למקום בו עצרת", {
          actionLabel: "התחל מהתחלה",
          onAction: resetStudySessionToStart,
          duration: 5000,
        });
      }
    }
    return true;
  }

  // Lightbox Pan & Zoom
  function openLightbox(src, caption) {
    lbScale = 1;
    lbX = 0;
    lbY = 0;
    lbCurrentSrc = src || "";
    lbCurrentCaption = caption || "";
    const stage = el("lightboxStage");
    stage.innerHTML = "";
    const img = document.createElement("img");
    img.id = "lightboxImg";
    img.alt = "תמונה קלינית מוגדלת";
    img.draggable = false;
    img.src = src;
    stage.appendChild(img);
    el("lightboxCaption").textContent = caption;
    el("btnLightboxToBoard")?.classList.toggle("hidden", !isDrawBoardModeAvailable() || !lbCurrentSrc);
    updateLightboxTransform();
    el("lightboxModal").classList.remove("hidden");
  }

  function closeLightbox() {
    imagePointers.clear();
    el("lightboxModal").classList.add("hidden");
    el("lightboxStage").innerHTML = "";
    lbCurrentSrc = "";
    lbCurrentCaption = "";
  }

  function updateLightboxTransform() {
    const img = el("lightboxImg");
    if (img) img.style.transform = `translate(${lbX}px, ${lbY}px) scale(${lbScale})`;
  }

  function initLightbox() {
    const stage = el("lightboxStage");
    stage.addEventListener("wheel", (e) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.2 : -0.2;
      lbScale = Math.min(5, Math.max(0.5, lbScale + delta));
      updateLightboxTransform();
    });
    function gesture() {
      const [first, second = first] = imagePointers.values();
      const rect = stage.getBoundingClientRect();
      return {
        x: (first.x + second.x - rect.left - rect.right) / 2,
        y: (first.y + second.y - rect.top - rect.bottom) / 2,
        distance: Math.hypot(first.x - second.x, first.y - second.y),
      };
    }
    stage.addEventListener("pointerdown", event => {
      if (event.button !== 0 || imagePointers.size >= 2) return;
      stage.setPointerCapture(event.pointerId);
      imagePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    });
    stage.addEventListener("pointermove", event => {
      if (!imagePointers.has(event.pointerId)) return;
      const before = gesture();
      imagePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      const after = gesture();
      const scale = before.distance ? Math.min(5, Math.max(0.5, lbScale * after.distance / before.distance)) : lbScale;
      if (event.pointerType === "mouse" || imagePointers.size === 2 || lbScale > 1) {
        lbX = after.x - (before.x - lbX) * scale / lbScale;
        lbY = after.y - (before.y - lbY) * scale / lbScale;
      }
      lbScale = scale;
      updateLightboxTransform();
    });
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
      stage.addEventListener(type, event => imagePointers.delete(event.pointerId));
    }

    el("btnZoomIn").onclick = () => { lbScale = Math.min(5, lbScale + 0.35); updateLightboxTransform(); };
    el("btnZoomOut").onclick = () => { lbScale = Math.max(0.5, lbScale - 0.35); updateLightboxTransform(); };
    el("btnZoomReset").onclick = () => { lbScale = 1; lbX = 0; lbY = 0; updateLightboxTransform(); };
    el("btnCloseLightbox").onclick = closeLightbox;
    const toBoardBtn = el("btnLightboxToBoard");
    if (toBoardBtn) {
      toBoardBtn.onclick = () => {
        const src = lbCurrentSrc;
        const caption = lbCurrentCaption;
        closeLightbox();
        if (src) window.MikbatzDrawBoard?.importQuestionImage(src, caption);
      };
    }
  }

  const CUSTOM_SIM_SUBJECT_WEIGHTS = {
    "פתולוגיה": 0,
    "פתולוגיית ריאות": 0,
    "פתולוגיית קרדיולוגיה": 0,
    "מבואות": 8,
    "אונקולוגיה": 12,
    "נוירולוגיה": 13,
    "ריאות": 30,
    "קרדיולוגיה": 37,
  };

  function loadSimHideTimerPref() {
    try {
      return localStorage.getItem(SIM_HIDE_TIMER_KEY) === "1";
    } catch {
      return false;
    }
  }

  function saveSimHideTimerPref(hidden) {
    try {
      localStorage.setItem(SIM_HIDE_TIMER_KEY, hidden ? "1" : "0");
    } catch {}
  }

  function loadSimContinuousPref() {
    try {
      return localStorage.getItem(SIM_CONTINUOUS_VIEW_KEY) === "1";
    } catch {
      return false;
    }
  }

  function saveSimContinuousPref(enabled) {
    try {
      localStorage.setItem(SIM_CONTINUOUS_VIEW_KEY, enabled ? "1" : "0");
    } catch {}
  }

  function loadPracticeContinuousPref() {
    try {
      return localStorage.getItem(PRACTICE_CONTINUOUS_VIEW_KEY) === "1";
    } catch {
      return false;
    }
  }

  function savePracticeContinuousPref(enabled) {
    try {
      localStorage.setItem(PRACTICE_CONTINUOUS_VIEW_KEY, enabled ? "1" : "0");
    } catch {}
  }

  function updateSimContinuousBtnUI() {
    const btn = el("btnToggleSimContinuous");
    if (!btn) return;
    const isCont = Boolean(simState.continuousView);
    btn.classList.toggle("active", isCont);
    btn.setAttribute("aria-pressed", isCont ? "true" : "false");
    btn.textContent = isCont ? "📄 שאלה אחת" : "📜 ברצף";
    btn.title = isCont
      ? "עבור לתצוגת שאלה אחת בכל פעם"
      : "הצג את כל השאלות ברצף (גלילה)";
  }

  function shuffleArrayInPlace(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function getCustomSimSubjectWeight(subj) {
    return Object.prototype.hasOwnProperty.call(CUSTOM_SIM_SUBJECT_WEIGHTS, subj)
      ? CUSTOM_SIM_SUBJECT_WEIGHTS[subj]
      : 1;
  }

  function computeWeightedSubjectPlan(subjects, availableCounts, requestedCount, { deterministic = false } = {}) {
    const alloc = new Map(subjects.map((s) => [s, 0]));
    const eligible = subjects.filter((s) => (availableCounts.get(s) || 0) > 0);
    if (eligible.length === 0 || requestedCount <= 0) return alloc;

    const positive = eligible.filter((s) => getCustomSimSubjectWeight(s) > 0);
    const active = positive.length > 0 ? positive : eligible;
    const weightOf = (s) => (positive.length > 0 ? getCustomSimSubjectWeight(s) : 1);

    const totalCap = active.reduce((sum, s) => sum + (availableCounts.get(s) || 0), 0);
    let remaining = Math.min(requestedCount, totalCap);
    let unsaturated = [...active];

    while (remaining > 0 && unsaturated.length > 0) {
      const totalW = unsaturated.reduce((sum, s) => sum + weightOf(s), 0);
      if (totalW <= 0) break;

      let saturatedAny = false;
      const floors = new Map();
      for (const s of unsaturated) {
        const room = (availableCounts.get(s) || 0) - (alloc.get(s) || 0);
        const exact = (remaining * weightOf(s)) / totalW;
        const fl = Math.floor(exact);
        if (fl >= room && room > 0) {
          alloc.set(s, (alloc.get(s) || 0) + room);
          remaining -= room;
          saturatedAny = true;
        } else {
          floors.set(s, { fl, rem: exact - fl });
        }
      }

      if (saturatedAny) {
        unsaturated = unsaturated.filter((s) => (alloc.get(s) || 0) < (availableCounts.get(s) || 0));
        continue;
      }

      for (const [s, info] of floors.entries()) {
        if (info.fl > 0) {
          alloc.set(s, (alloc.get(s) || 0) + info.fl);
          remaining -= info.fl;
        }
      }

      if (remaining > 0) {
        const candidates = unsaturated.filter((s) => (alloc.get(s) || 0) < (availableCounts.get(s) || 0));
        if (!deterministic) shuffleArrayInPlace(candidates);
        candidates.sort((a, b) => (floors.get(b)?.rem || 0) - (floors.get(a)?.rem || 0));
        for (const s of candidates) {
          if (remaining <= 0) break;
          alloc.set(s, (alloc.get(s) || 0) + 1);
          remaining--;
        }
      }
      break;
    }

    return alloc;
  }

  function isRecentExamName(name) {
    const m = String(name).match(/^(\d{4})/);
    if (!m) return false;
    const yr = Number(m[1]);
    return yr >= 2017 && yr <= 2026;
  }

  function getSelectedSimExams() {
    const wrap = el("simExamChips");
    if (!wrap) return new Set();
    return new Set(
      Array.from(wrap.querySelectorAll(".chip.active"))
        .map((b) => b.dataset.exam)
        .filter(Boolean)
    );
  }

  function getSelectedSimSubjects() {
    const wrap = el("simSubjectChips");
    if (!wrap) return new Set();
    return new Set(
      Array.from(wrap.querySelectorAll(".chip.active"))
        .map((b) => b.dataset.subj)
        .filter(Boolean)
    );
  }

  function selectSimTypeRadio(typeValue) {
    const radio = document.querySelector(`input[name="simType"][value="${typeValue}"]`);
    if (radio && !radio.checked) radio.checked = true;
  }

  function setSimExamChipsFilter(predicate) {
    const wrap = el("simExamChips");
    if (!wrap) return;
    wrap.querySelectorAll(".chip[data-exam]").forEach((btn) => {
      btn.classList.toggle("active", Boolean(predicate(btn.dataset.exam)));
    });
    selectSimTypeRadio("custom");
    updateCustomSimRatioHint();
  }

  function setSimSubjectChipsActive(active) {
    const wrap = el("simSubjectChips");
    if (!wrap) return;
    wrap.querySelectorAll(".chip[data-subj]").forEach((btn) => {
      btn.classList.toggle("active", Boolean(active));
    });
    selectSimTypeRadio("custom");
    updateCustomSimRatioHint();
  }

  function buildWeightedCustomSimPool(chosenSubjs, count, chosenExams = null) {
    const subjsSet = chosenSubjs instanceof Set ? chosenSubjs : new Set(chosenSubjs || []);
    const examsSet = chosenExams instanceof Set ? chosenExams : new Set(chosenExams || []);
    const effectiveSubjs = subjsSet.size > 0 ? Array.from(subjsSet) : getUniqueSubjects();
    const filterByExam = examsSet.size > 0;
    const buckets = new Map();
    const availableCounts = new Map();
    for (const s of effectiveSubjs) {
      buckets.set(s, []);
    }
    for (const q of QUESTIONS) {
      if (filterByExam && !examsSet.has(q.exam)) continue;
      const s = getSubject(q);
      if (buckets.has(s)) {
        buckets.get(s).push(q);
      }
    }
    for (const [s, arr] of buckets.entries()) {
      shuffleArrayInPlace(arr);
      availableCounts.set(s, arr.length);
    }
    const activeSubjects = effectiveSubjs.filter((s) => (availableCounts.get(s) || 0) > 0);
    const alloc = computeWeightedSubjectPlan(activeSubjects, availableCounts, count);
    const pool = [];
    for (const s of activeSubjects) {
      const n = alloc.get(s) || 0;
      if (n > 0) {
        pool.push(...buckets.get(s).slice(0, n));
      }
    }
    return shuffleArrayInPlace(pool);
  }

  function updateCustomSimRatioHint() {
    const hintEl = el("simRatioHint");
    const simSubjWrap = el("simSubjectChips");
    if (!hintEl || !simSubjWrap) return;

    const chosenSubjs = getSelectedSimSubjects();
    const chosenExams = getSelectedSimExams();
    const effectiveSubjs = chosenSubjs.size > 0 ? Array.from(chosenSubjs) : getUniqueSubjects();
    const filterByExam = chosenExams.size > 0;
    const availableCounts = new Map();
    for (const s of effectiveSubjs) availableCounts.set(s, 0);
    for (const q of QUESTIONS) {
      if (filterByExam && !chosenExams.has(q.exam)) continue;
      const s = getSubject(q);
      if (availableCounts.has(s)) {
        availableCounts.set(s, availableCounts.get(s) + 1);
      }
    }

    const activeSubjects = effectiveSubjs.filter((s) => (availableCounts.get(s) || 0) > 0);
    const count = Math.max(5, Math.min(200, parseInt(el("simCustomCount")?.value, 10) || 30));
    const alloc = computeWeightedSubjectPlan(activeSubjects, availableCounts, count, { deterministic: true });

    let totalPlanned = 0;
    alloc.forEach((n) => {
      totalPlanned += n;
    });

    if (totalPlanned === 0) {
      hintEl.textContent = "אין שאלות זמינות למקצועות ולשנים שנבחרו.";
      return;
    }

    const selectedExamNames = EXAMS.map((ex) => ex.name).filter((name) => chosenExams.has(name));
    let yearsLabel = "כל השנים";
    if (selectedExamNames.length > 0 && selectedExamNames.length < EXAMS.length) {
      yearsLabel = selectedExamNames.length <= 3
        ? selectedExamNames.join(", ")
        : `${selectedExamNames.length} שנים/מועדים`;
    }

    const parts = activeSubjects
      .map((s) => ({ subj: s, n: alloc.get(s) || 0 }))
      .sort((a, b) => b.n - a.n || a.subj.localeCompare(b.subj, "he"))
      .map(({ subj, n }) => {
        if (n === 0) return `${subj} 0`;
        const pct = Math.round((n / totalPlanned) * 100);
        return `${subj} ${n} (${pct}%)`;
      });

    hintEl.textContent = `חלוקה לפי יחס (${totalPlanned} שאלות · ${yearsLabel}): ${parts.join(" · ")}`;
  }

  // Exam Simulation
  function initExamSetup() {
    const sel = el("simExamSelect");
    const prevSelectedExam = sel.value;
    sel.innerHTML = "";
    EXAMS.forEach((ex) => {
      const opt = document.createElement("option");
      opt.value = ex.name;
      opt.textContent = `${ex.name} (${ex.expectedCount} שאלות)`;
      sel.appendChild(opt);
    });
    if (prevSelectedExam && EXAMS.some((ex) => ex.name === prevSelectedExam)) {
      sel.value = prevSelectedExam;
    }

    const simExamWrap = el("simExamChips");
    if (simExamWrap) {
      const hadInitializedExams = simExamWrap.dataset.initialized === "1";
      const prevExams = hadInitializedExams ? getSelectedSimExams() : null;
      simExamWrap.innerHTML = "";
      EXAMS.forEach((ex) => {
        const btn = document.createElement("button");
        btn.type = "button";
        const isPractice = ex.name === PRACTICE_EXAM_NAME;
        const isActive = hadInitializedExams ? prevExams.has(ex.name) : true;
        btn.className = "chip" + (isPractice ? " chip-practice" : "") + (isActive ? " active" : "");
        btn.dataset.exam = ex.name;
        btn.textContent = ex.name;
        btn.title = `${ex.name} (${ex.expectedCount} שאלות)`;
        btn.onclick = () => {
          btn.classList.toggle("active");
          selectSimTypeRadio("custom");
          updateCustomSimRatioHint();
        };
        simExamWrap.appendChild(btn);
      });
      simExamWrap.dataset.initialized = "1";
    }

    const simSubjWrap = el("simSubjectChips");
    const hadInitializedSubjs = simSubjWrap.dataset.initialized === "1";
    const prevSubjs = hadInitializedSubjs ? getSelectedSimSubjects() : null;
    simSubjWrap.innerHTML = "";
    getUniqueSubjects().forEach((s) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const isActive = hadInitializedSubjs ? prevSubjs.has(s) : true;
      btn.className = "chip" + (isActive ? " active" : "");
      btn.dataset.subj = s;
      btn.textContent = formatSubject(s);
      btn.onclick = () => {
        btn.classList.toggle("active");
        selectSimTypeRadio("custom");
        updateCustomSimRatioHint();
      };
      simSubjWrap.appendChild(btn);
    });
    simSubjWrap.dataset.initialized = "1";

    if (el("simHideTimer")) {
      el("simHideTimer").checked = loadSimHideTimerPref();
    }
    if (el("simContinuousView")) {
      el("simContinuousView").checked = loadSimContinuousPref();
    }
    const simShuffleEl = el("simShuffleOpts");
    if (simShuffleEl && simShuffleEl.dataset.initialized !== "1") {
      simShuffleEl.checked = false;
      simShuffleEl.dataset.initialized = "1";
    }

    updateCustomSimRatioHint();
    renderExamHistory();
  }

  function formatMmSs(totalSec) {
    const sec = Math.max(0, Math.floor(Number(totalSec) || 0));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function formatDurationClock(totalSec) {
    const sec = Math.max(0, Math.floor(Number(totalSec) || 0));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0) {
      return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function formatSimDate(ts) {
    const d = new Date(Number(ts) || 0);
    if (Number.isNaN(d.getTime())) return "";
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, "0");
    const min = String(d.getMinutes()).padStart(2, "0");
    return `${dd}.${mm}.${yyyy} · ${hh}:${min}`;
  }

  function getScoreTierClass(pct) {
    if (pct >= 75) return "score-good";
    if (pct >= 50) return "score-mid";
    return "score-low";
  }

  function getSimHistoryList() {
    return Array.isArray(progress.simHistory) ? progress.simHistory : [];
  }

  function getSimHistoryEntryById(simId) {
    if (!simId) return null;
    return getSimHistoryList().find((item) => item && item.id === simId) || null;
  }

  function showExamSetupHome() {
    simReviewState.active = false;
    simReviewState.entry = null;
    simReviewState.items = [];
    el("examActive")?.classList.add("hidden");
    el("examResults")?.classList.add("hidden");
    el("examReview")?.classList.add("hidden");
    el("examSetup")?.classList.remove("hidden");
    el("examHistorySection")?.classList.remove("hidden");
    updateExamFocusModeUI();
    renderExamHistory();
  }

  function persistActiveSimulation({ syncCloud = true } = {}) {
    if (!simState.active || !Array.isArray(simState.questions) || simState.questions.length === 0) return;
    const answersObj = {};
    simState.answers.forEach((val, qId) => {
      if (Number.isInteger(val)) answersObj[qId] = val;
    });
    const struckObj = {};
    simState.struck.forEach((setVal, qId) => {
      if (setVal && setVal.size > 0) struckObj[qId] = Array.from(setVal);
    });
    progress.activeSim = {
      label: simState.label || `סימולציה (${simState.questions.length} שאלות)`,
      simType: simState.simType === "custom" ? "custom" : "full",
      examName: simState.examName || "",
      questionIds: simState.questions.map((q) => q.id),
      answers: answersObj,
      flagged: Array.from(simState.flagged),
      struck: struckObj,
      currentIndex: simState.currentIndex,
      deadline: simState.deadline || 0,
      secondsLeft: simState.hasTimer ? Math.max(0, simState.secondsLeft) : 0,
      initialSeconds: simState.hasTimer ? Math.max(0, simState.initialSeconds || 0) : 0,
      elapsedSeconds: Math.max(0, Math.floor(Number(simState.elapsedSeconds) || 0)),
      hasTimer: Boolean(simState.hasTimer),
      timerHidden: Boolean(simState.timerHidden),
      shuffleOpts: false,
      deviceId,
    };
    progress.activeSimUpdatedAt = Date.now();
    saveProgress({ syncCloud });
    renderResumeSimBanner();
  }

  function clearActiveSimulation({ syncCloud = true, immediateCloud = false } = {}) {
    progress.activeSim = null;
    progress.activeSimUpdatedAt = Date.now();
    saveProgress({ syncCloud, immediateCloud });
    renderResumeSimBanner();
  }

  function renderResumeSimBanner() {
    const banner = el("resumeSimBanner");
    const textEl = el("resumeSimText");
    if (!banner || !textEl) return;

    const saved = progress.activeSim;
    if (!saved || simState.active || !Array.isArray(saved.questionIds) || saved.questionIds.length === 0) {
      banner.classList.add("hidden");
      return;
    }

    const validSet = new Set(saved.questionIds.filter((id) => Q_MAP.has(id)));
    if (validSet.size === 0) {
      banner.classList.add("hidden");
      return;
    }

    const answeredCount = saved.answers && typeof saved.answers === "object"
      ? Object.keys(saved.answers).filter((id) => validSet.has(id)).length
      : 0;
    const totalCount = validSet.size;
    const timerPart = saved.hasTimer
      ? saved.timerHidden
        ? " · טיימר מוסתר"
        : ` · נותרו ${formatMmSs(saved.deadline ? Math.max(0, Math.ceil((saved.deadline - Date.now()) / 1000)) : saved.secondsLeft)}`
      : " · ללא טיימר";
    const labelPart = saved.label ? ` · ${saved.label}` : "";
    textEl.textContent = `יש לך סימולציה שלא הושלמה${labelPart} (${answeredCount}/${totalCount} שאלות${timerPart})`;
    banner.classList.remove("hidden");
  }

  function updateSimClock(now = Date.now()) {
    if (!simState.active) return;
    if (simState.hasTimer) {
      simState.secondsLeft = Math.max(0, Math.ceil((simState.deadline - now) / 1000));
      simState.elapsedSeconds = simState.initialSeconds - simState.secondsLeft;
    } else {
      simState.elapsedSeconds = Math.max(0, Math.floor((now - simState.startedAt) / 1000));
    }
    updateSimTimerDisplay();
  }

  function tickSimClock() {
    if (!simState.active) return;
    updateSimClock();
    if (simState.hasTimer && !simState.secondsLeft) {
      submitSimulation();
    } else if (Date.now() - simState.lastClockSave >= 5000) {
      simState.lastClockSave = Date.now();
      persistActiveSimulation({ syncCloud: false });
    }
  }

  function startSimTimer() {
    clearInterval(simState.timerId);
    const now = Date.now();
    simState.startedAt = now - simState.elapsedSeconds * 1000;
    if (simState.hasTimer && !simState.deadline) simState.deadline = now + simState.secondsLeft * 1000;
    simState.lastClockSave = now;
    simState.timerId = setInterval(tickSimClock, 1000);
    tickSimClock();
  }

  function resumeSavedSimulation() {
    const saved = progress.activeSim;
    if (!saved || !Array.isArray(saved.questionIds)) return;

    let questions = saved.questionIds.map((id) => Q_MAP.get(id)).filter(Boolean);
    if (questions.length === 0) {
      clearActiveSimulation({ syncCloud: true, immediateCloud: true });
      showToast("לא נמצאו שאלות לשחזור הסימולציה.");
      return;
    }

    let safeIdx = Math.max(0, Math.min(questions.length - 1, Number(saved.currentIndex) || 0));
    if (saved.simType !== "custom") {
      const curQId = questions[safeIdx]?.id || null;
      const catalogIdx = new Map(QUESTIONS.map((q, idx) => [q.id, idx]));
      questions = [...questions].sort(
        (a, b) => (catalogIdx.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (catalogIdx.get(b.id) ?? Number.MAX_SAFE_INTEGER)
      );
      if (curQId) {
        const mappedIdx = questions.findIndex((q) => q.id === curQId);
        if (mappedIdx >= 0) safeIdx = mappedIdx;
      }
    }

    hasUserInteractedWithNav = true;
    const qIdSet = new Set(questions.map((q) => q.id));
    const answers = new Map();
    if (saved.answers && typeof saved.answers === "object") {
      Object.entries(saved.answers).forEach(([qId, idx]) => {
        if (qIdSet.has(qId) && Number.isInteger(idx) && idx >= 0) {
          answers.set(qId, idx);
        }
      });
    }
    const flagged = new Set(
      Array.isArray(saved.flagged) ? saved.flagged.filter((id) => qIdSet.has(id)) : []
    );
    const struck = new Map();
    if (saved.struck && typeof saved.struck === "object") {
      Object.entries(saved.struck).forEach(([qId, arr]) => {
        if (qIdSet.has(qId) && Array.isArray(arr) && arr.length > 0) {
          struck.set(qId, new Set(arr.filter((i) => Number.isInteger(i) && i >= 0)));
        }
      });
    }

    const hasTimer = Boolean(saved.hasTimer);
    const secondsLeft = hasTimer ? Math.max(0, Number(saved.secondsLeft) || 0) : 0;

    clearInterval(simState.timerId);
    simReviewState.active = false;
    simState = {
      active: true,
      questions,
      answers,
      flagged,
      struck,
      currentIndex: safeIdx,
      deadline: saved.deadline || 0,
      secondsLeft,
      initialSeconds: hasTimer ? Math.max(secondsLeft, Number(saved.initialSeconds) || 0) : 0,
      elapsedSeconds: Math.max(0, Number(saved.elapsedSeconds) || 0),
      hasTimer,
      timerHidden: saved.timerHidden !== undefined ? Boolean(saved.timerHidden) : loadSimHideTimerPref(),
      continuousView: loadSimContinuousPref(),
      label: saved.label || `סימולציה (${questions.length} שאלות)`,
      simType: saved.simType === "custom" ? "custom" : "full",
      examName: saved.examName || "",
      timerId: null,
      shuffleOpts: false,
    };

    optionPermutations.clear();
    switchMode("exam", { persist: false });
    el("examSetup").classList.add("hidden");
    el("examHistorySection")?.classList.add("hidden");
    el("examResults").classList.add("hidden");
    el("examReview")?.classList.add("hidden");
    el("examActive").classList.remove("hidden");

    updateExamFocusModeUI();
    renderResumeSimBanner();
    startSimTimer();
    if (!simState.active) return;
    renderSimQuestion();
    showToast("⏱️ הסימולציה שוחזרה מהמקום שבו עצרת!");
  }

  function startSimulation({
    customPool = null,
    customLabel = null,
    customSimType = null,
    customExamName = "",
    customMins = null,
    customShuffleOpts = null,
    customTimerHidden = null,
  } = {}) {
    hasUserInteractedWithNav = true;
    const selectedRadioType = document.querySelector('input[name="simType"]:checked')?.value || "full";
    const simType = customSimType || selectedRadioType;
    let pool = [];
    let label = "";
    let examName = customExamName || "";

    if (Array.isArray(customPool) && customPool.length > 0) {
      pool = customPool;
      label = customLabel || `סימולציה (${pool.length} שאלות)`;
    } else if (simType === "full") {
      examName = el("simExamSelect").value;
      pool = QUESTIONS.filter((q) => q.exam === examName);
      label = `${examName} (${pool.length} שאלות)`;
    } else {
      const chosenSubjs = getSelectedSimSubjects();
      const chosenExams = getSelectedSimExams();
      const count = Math.max(5, Math.min(200, parseInt(el("simCustomCount").value, 10) || 30));
      pool = buildWeightedCustomSimPool(chosenSubjs, count, chosenExams);
      const selectedExamsList = EXAMS.map((ex) => ex.name).filter((name) => chosenExams.has(name));
      const yearsSuffix =
        selectedExamsList.length > 0 && selectedExamsList.length < EXAMS.length
          ? selectedExamsList.length <= 2
            ? ` · ${selectedExamsList.join(", ")}`
            : ` · ${selectedExamsList.length} שנים`
          : "";
      label = `סימולציה מותאמת${yearsSuffix} (${pool.length} שאלות)`;
    }

    if (pool.length === 0) {
      showToast("אין שאלות זמינות לבחירה זו");
      return;
    }

    const mins = customMins !== null
      ? Math.max(0, Math.floor(Number(customMins) || 0))
      : Math.max(0, parseInt(el("simMinutes").value, 10) || 0);
    const shuffleOpts = customShuffleOpts !== null
      ? Boolean(customShuffleOpts)
      : Boolean(el("simShuffleOpts")?.checked);
    const timerHidden = customTimerHidden !== null
      ? Boolean(customTimerHidden)
      : Boolean(el("simHideTimer")?.checked ?? loadSimHideTimerPref());

    clearInterval(simState.timerId);
    simReviewState.active = false;
    simState = {
      active: true,
      questions: pool,
      answers: new Map(),
      flagged: new Set(),
      struck: new Map(),
      currentIndex: 0,
      secondsLeft: mins * 60,
      initialSeconds: mins * 60,
      elapsedSeconds: 0,
      hasTimer: mins > 0,
      timerHidden,
      continuousView: Boolean(el("simContinuousView")?.checked ?? loadSimContinuousPref()),
      label,
      simType: simType === "custom" ? "custom" : "full",
      examName,
      timerId: null,
      shuffleOpts,
    };

    optionPermutations.clear();
    el("examSetup").classList.add("hidden");
    el("examHistorySection")?.classList.add("hidden");
    el("examResults").classList.add("hidden");
    el("examReview")?.classList.add("hidden");
    el("examActive").classList.remove("hidden");

    updateExamFocusModeUI();
    startSimTimer();
    persistActiveSimulation({ syncCloud: true });
    renderSimQuestion();
  }

  function pauseSimulation() {
    tickSimClock();
    if (!simState.active) return;
    simState.deadline = 0;
    clearInterval(simState.timerId);
    simState.timerId = null;
    persistActiveSimulation({ syncCloud: true });
    simState.active = false;
    showExamSetupHome();
    renderResumeSimBanner();
    showToast("⏸️ הסימולציה הושהתה ונשמרה — ניתן להמשיך בכל עת.");
  }

  function updateSimTimerDisplay() {
    const displayEl = el("simTimerDisplay");
    const toggleBtn = el("btnToggleSimTimer");
    if (!displayEl) return;

    if (!simState.hasTimer) {
      displayEl.textContent = "ללא הגבלה";
      displayEl.classList.remove("is-hidden");
      if (toggleBtn) toggleBtn.classList.add("hidden");
      return;
    }

    if (toggleBtn) {
      toggleBtn.classList.remove("hidden");
      toggleBtn.setAttribute("aria-pressed", simState.timerHidden ? "true" : "false");
      toggleBtn.textContent = simState.timerHidden ? "👁️ הצג" : "הסתר";
      toggleBtn.title = simState.timerHidden ? "הצג את הטיימר" : "הסתר את הטיימר";
      toggleBtn.setAttribute("aria-label", simState.timerHidden ? "הצג טיימר" : "הסתר טיימר");
    }

    if (simState.timerHidden) {
      displayEl.textContent = "מוסתר";
      displayEl.classList.add("is-hidden");
      return;
    }

    displayEl.classList.remove("is-hidden");
    displayEl.textContent = formatMmSs(simState.secondsLeft);
  }

  function renderSimGrid() {
    const grid = el("simGrid");
    grid.innerHTML = "";
    simState.questions.forEach((q, idx) => {
      const cell = document.createElement("button");
      cell.className = "sim-cell";
      const isAnswered = simState.answers.has(q.id);
      const isFlagged = simState.flagged.has(q.id);
      const isUnsure = Boolean(progress.flags[q.id]?.unsure);
      if (isAnswered) cell.classList.add("answered");
      if (isFlagged) cell.classList.add("flagged");
      if (isUnsure) cell.classList.add("unsure");
      if (idx === simState.currentIndex) cell.classList.add("current");
      cell.textContent = idx + 1;
      const tags = [];
      if (isFlagged) tags.push("סומנה לבדיקה");
      if (isUnsure) tags.push("התלבטתי");
      if (tags.length > 0) cell.title = `שאלה ${idx + 1} (${tags.join(" · ")})`;
      cell.onclick = () => {
        simState.currentIndex = idx;
        persistActiveSimulation({ syncCloud: true });
        if (simState.continuousView) {
          renderSimGrid();
          const cardEl = document.getElementById(`simQCard_${idx}`);
          if (cardEl) {
            cardEl.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        } else {
          renderSimQuestion();
        }
      };
      grid.appendChild(cell);
    });
    el("simAnsweredDisplay").textContent = `${simState.answers.size} / ${simState.questions.length}`;
  }

  function selectSimOption(q, origIdx) {
    if (!simState.active || !q) return;
    tickSimClock();
    if (!simState.active) return;
    simState.answers.set(q.id, origIdx);
    persistActiveSimulation({ syncCloud: true });
    if (simState.continuousView) {
      const idx = simState.questions.findIndex((item) => item.id === q.id);
      if (idx >= 0) {
        simState.currentIndex = idx;
        refreshSimContinuousCard(idx);
      }
      renderSimGrid();
      updateSimContinuousFooter();
    } else {
      renderSimQuestion();
    }
  }

  function toggleSimStrike(q, origIdx) {
    if (!simState.active || !q) return;
    if (!simState.struck.has(q.id)) simState.struck.set(q.id, new Set());
    const st = simState.struck.get(q.id);
    if (st.has(origIdx)) st.delete(origIdx);
    else st.add(origIdx);
    persistActiveSimulation({ syncCloud: true });
    if (simState.continuousView) {
      const idx = simState.questions.findIndex((item) => item.id === q.id);
      if (idx >= 0) refreshSimContinuousCard(idx);
    } else {
      renderSimQuestion();
    }
  }

  function toggleSimFlag(q) {
    if (!simState.active || !q) return;
    if (simState.flagged.has(q.id)) simState.flagged.delete(q.id);
    else simState.flagged.add(q.id);
    persistActiveSimulation({ syncCloud: true });
    if (simState.continuousView) {
      const idx = simState.questions.findIndex((item) => item.id === q.id);
      if (idx >= 0) refreshSimContinuousCard(idx);
      renderSimGrid();
    } else {
      renderSimQuestion();
    }
  }

  function prevSimQuestion() {
    if (!simState.active || simState.currentIndex <= 0) return;
    simState.currentIndex--;
    persistActiveSimulation({ syncCloud: true });
    renderSimQuestion();
  }

  function nextSimQuestion() {
    if (!simState.active || simState.currentIndex >= simState.questions.length - 1) return;
    simState.currentIndex++;
    persistActiveSimulation({ syncCloud: true });
    renderSimQuestion();
  }

  function buildSimContinuousCard(q, idx) {
    const order = getOptionOrder(q, simState.shuffleOpts);
    const selectedOrig = simState.answers.get(q.id);
    const struckSet = simState.struck.get(q.id) || new Set();
    const isFlagged = simState.flagged.has(q.id);
    const isUnsure = Boolean(progress.flags[q.id]?.unsure);

    const card = document.createElement("article");
    card.className = "question-card card sim-continuous-card" + (selectedOrig !== undefined ? " is-answered" : "");
    card.id = `simQCard_${idx}`;
    card.dataset.simIdx = String(idx);

    card.innerHTML = `
      <div class="q-header">
        <div class="q-meta">
          <span class="q-badge exam-badge">שאלה ${idx + 1} מתוך ${simState.questions.length}</span>
          <span class="q-badge subject-badge${q.exam === PRACTICE_EXAM_NAME ? " practice-badge" : ""}">${escapeHtml(formatSubject(getSubject(q)))} · ${escapeHtml(q.exam)}</span>
        </div>
        <div class="q-flags">
          <button type="button" class="flag-btn ${isUnsure ? "active" : ""}" data-act="unsure" title="ניחשתי / התלבטתי — לחזור אחר כך" aria-label="סמן התלבטות" aria-pressed="${isUnsure ? "true" : "false"}">🤔 התלבטתי</button>
          <button type="button" class="flag-btn ${isFlagged ? "active" : ""}" data-act="flag" title="סמן לבדיקה" aria-pressed="${isFlagged ? "true" : "false"}">🚩 סמן לבדיקה</button>
          <button type="button" class="flag-btn" data-act="problem" title="בעיות בשאלה – דווח או צפה בדיווחים" aria-label="בעיות בשאלה">
            <span aria-hidden="true">⚠️</span>
            <span class="flag-count hidden" data-role="problemCount"></span>
          </button>
        </div>
      </div>
      <div class="q-problem-banner hidden" data-role="problemBanner" role="alert"></div>
      <div class="q-content-grid${q.images.length > 0 ? " has-images" : ""}">
        <div class="q-stem" data-role="stem"></div>
        <div class="q-images" data-role="images"></div>
      </div>
      <div class="q-options" data-role="options"></div>
    `;

    card.querySelector('[data-act="unsure"]').onclick = () => {
      toggleQuestionFlag(q.id, "unsure");
      refreshSimContinuousCard(idx);
      renderSimGrid();
    };
    card.querySelector('[data-act="flag"]').onclick = () => toggleSimFlag(q);
    const problemBtn = card.querySelector('[data-act="problem"]');
    const problemCount = card.querySelector('[data-role="problemCount"]');
    problemBtn.onclick = () => openProblemModal(q.id);
    updateProblemFlagButton(problemBtn, problemCount, q);
    renderProblemBanner(card.querySelector('[data-role="problemBanner"]'), q);
    renderHighlightedStem(card.querySelector('[data-role="stem"]'), q.stem, q.id);

    const imgWrap = card.querySelector('[data-role="images"]');
    q.images.forEach((src) => {
      const box = document.createElement("div");
      box.className = "q-image-wrap";
      const img = document.createElement("img");
      img.src = src;
      img.alt = "תמונה";
      img.loading = "lazy";
      const hint = document.createElement("button");
      hint.type = "button";
      hint.className = "q-image-hint";
      hint.textContent = "🔍 לחץ לזום";
      const simLabel = `סימולציה · שאלה ${idx + 1}`;
      const toBoardBtn = createImageToBoardButton(src, simLabel);
      box.append(img, toBoardBtn, hint);
      box.onclick = () => { hint.focus({ preventScroll: true }); openLightbox(src, simLabel); };
      imgWrap.appendChild(box);
    });

    const optWrap = card.querySelector('[data-role="options"]');
    order.forEach((origIdx, dispIdx) => {
      const opt = q.options[origIdx];
      const row = document.createElement("div");
      row.className = "option-row" + (struckSet.has(origIdx) ? " struck" : "");

      const btn = document.createElement("button");
      btn.className = "option-btn" + (selectedOrig === origIdx ? " selected" : "");
      btn.innerHTML = `<span class="option-letter">${HEBREW_LETTERS[dispIdx]}.</span><span>${escapeHtml(opt.text)}</span>`;
      btn.onclick = () => selectSimOption(q, origIdx);
      btn.oncontextmenu = (e) => {
        e.preventDefault();
        toggleSimStrike(q, origIdx);
      };

      const strikeBtn = document.createElement("button");
      strikeBtn.type = "button";
      strikeBtn.className = "strike-btn";
      strikeBtn.setAttribute("aria-label", "פסול מסיח");
      strikeBtn.textContent = "✂️";
      strikeBtn.onclick = () => toggleSimStrike(q, origIdx);

      row.append(btn, strikeBtn);
      optWrap.appendChild(row);
    });

    return card;
  }

  function refreshSimContinuousCard(idx) {
    const existing = document.getElementById(`simQCard_${idx}`);
    const q = simState.questions[idx];
    if (!existing || !q) return;
    const replacement = buildSimContinuousCard(q, idx);
    existing.replaceWith(replacement);
  }

  function updateSimContinuousFooter() {
    const summaryEl = el("simContinuousFooterSummary");
    if (summaryEl) {
      summaryEl.textContent = `נענו ${simState.answers.size} מתוך ${simState.questions.length} שאלות`;
    }
  }

  function renderSimContinuousList() {
    const mount = el("simQuestionMount");
    if (!mount) return;
    mount.innerHTML = "";
    const list = document.createElement("div");
    list.className = "continuous-questions-list sim-continuous-list";
    simState.questions.forEach((q, idx) => {
      list.appendChild(buildSimContinuousCard(q, idx));
    });
    const footer = document.createElement("div");
    footer.className = "continuous-footer card";
    footer.innerHTML = `
      <span id="simContinuousFooterSummary" class="tabular-text">נענו ${simState.answers.size} מתוך ${simState.questions.length} שאלות</span>
      <button type="button" class="btn-danger" id="btnSubmitSimBottom">🏁 הגש מבחן</button>
    `;
    footer.querySelector("#btnSubmitSimBottom").onclick = () => el("btnSubmitSim")?.click();
    list.appendChild(footer);
    mount.appendChild(list);
    hideMarkerFloatingPill();
  }

  function renderSimQuestion() {
    updateSimContinuousBtnUI();
    renderSimGrid();
    if (simState.continuousView) {
      renderSimContinuousList();
      return;
    }
    const q = simState.questions[simState.currentIndex];
    const mount = el("simQuestionMount");
    const order = getOptionOrder(q, simState.shuffleOpts);
    const selectedOrig = simState.answers.get(q.id);
    const struckSet = simState.struck.get(q.id) || new Set();
    const isFlagged = simState.flagged.has(q.id);
    const isUnsure = Boolean(progress.flags[q.id]?.unsure);

    mount.innerHTML = `
      <article class="question-card card">
        <div class="q-header">
          <div class="q-meta">
            <span class="q-badge exam-badge">שאלה ${simState.currentIndex + 1} מתוך ${simState.questions.length}</span>
            <span class="q-badge subject-badge${q.exam === PRACTICE_EXAM_NAME ? " practice-badge" : ""}">${escapeHtml(formatSubject(getSubject(q)))} · ${escapeHtml(q.exam)}</span>
          </div>
          <div class="q-flags">
            <button type="button" class="flag-btn drawboard-toggle-btn" id="simDrawBoardBtn" title="לוח ציור אישי לצד השאלה (D)" aria-label="פתח או סגור לוח ציור אישי" aria-pressed="false">
              <svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 19l7-7 3 3-7 7-3-3z" />
                <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
                <path d="M2 2l7.586 7.586" />
                <circle cx="11" cy="11" r="2" />
              </svg>
              <span class="drawboard-btn-label">לוח</span>
              <span class="drawboard-saved-dot hidden" id="simDrawBoardDot" aria-hidden="true"></span>
            </button>
            <button type="button" class="flag-btn marker-toggle-btn" id="simMarkerBtn" title="מרקר צהוב — סמן מילות מפתח בשאלה (M)" aria-label="מצב מרקר צהוב" aria-pressed="false">🖍️</button>
            <button type="button" class="flag-btn marker-clear-btn hidden" id="simClearMarkersBtn" title="נקה את כל המרקור בשאלה זו" aria-label="נקה מרקור בשאלה">🧹</button>
            <button type="button" class="flag-btn ${isUnsure ? "active" : ""}" id="simUnsureBtn" title="ניחשתי / התלבטתי — לחזור אחר כך" aria-label="סמן התלבטות" aria-pressed="${isUnsure ? "true" : "false"}">🤔 התלבטתי</button>
            <button type="button" class="flag-btn ${isFlagged ? "active" : ""}" id="simFlagBtn" title="סמן לבדיקה" aria-pressed="${isFlagged ? "true" : "false"}">🚩 סמן לבדיקה</button>
            <button type="button" class="flag-btn" id="simProblemBtn" title="בעיות בשאלה – דווח או צפה בדיווחים" aria-label="בעיות בשאלה">
              <span aria-hidden="true">⚠️</span>
              <span class="flag-count hidden" id="simProblemCount"></span>
            </button>
          </div>
        </div>
        <div class="q-problem-banner hidden" id="simProblemBanner" role="alert"></div>
        <div class="q-content-grid${q.images.length > 0 ? " has-images" : ""}">
          <div class="q-stem" id="simStem"></div>
          <div class="q-images" id="simImages"></div>
        </div>
        <div class="q-options" id="simOptions"></div>
        <div class="q-nav-footer">
          <button type="button" class="btn-secondary nav-prev-btn" id="simPrevBtn">
            <svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
            <span>הקודמת</span>
          </button>
          <button type="button" class="btn-primary nav-next-btn" id="simNextBtn">
            <span>הבאה</span>
            <svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
        </div>
      </article>
    `;

    el("simDrawBoardBtn").onclick = () => window.MikbatzDrawBoard?.toggle();
    el("simMarkerBtn").onclick = () => toggleMarkerMode();
    el("simClearMarkersBtn").onclick = () => clearQuestionHighlights(q.id);
    el("simUnsureBtn").onclick = () => {
      toggleQuestionFlag(q.id, "unsure");
      renderSimQuestion();
    };
    el("simFlagBtn").onclick = () => toggleSimFlag(q);
    el("simProblemBtn").onclick = () => openProblemModal(q.id);
    updateProblemFlagButton(el("simProblemBtn"), el("simProblemCount"), q);
    renderProblemBanner(el("simProblemBanner"), q);
    renderHighlightedStem(el("simStem"), q.stem, q.id);
    updateMarkerControlsUI(q.id);
    hideMarkerFloatingPill();

    const imgWrap = el("simImages");
    q.images.forEach((src) => {
      const box = document.createElement("div");
      box.className = "q-image-wrap";
      const img = document.createElement("img");
      img.src = src;
      img.alt = "תמונה";
      const hint = document.createElement("button");
      hint.type = "button";
      hint.className = "q-image-hint";
      hint.textContent = "🔍 לחץ לזום";
      const simLabel = `סימולציה · שאלה ${simState.currentIndex + 1}`;
      const toBoardBtn = createImageToBoardButton(src, simLabel);
      box.append(img, toBoardBtn, hint);
      box.onclick = () => { hint.focus({ preventScroll: true }); openLightbox(src, simLabel); };
      imgWrap.appendChild(box);
    });

    window.MikbatzDrawBoard?.setActiveQuestion(q);
    updateDrawBoardTriggerUI(q.id);

    const optWrap = el("simOptions");
    order.forEach((origIdx, dispIdx) => {
      const opt = q.options[origIdx];
      const row = document.createElement("div");
      row.className = "option-row" + (struckSet.has(origIdx) ? " struck" : "");

      const btn = document.createElement("button");
      btn.className = "option-btn" + (selectedOrig === origIdx ? " selected" : "");
      btn.innerHTML = `<span class="option-letter">${HEBREW_LETTERS[dispIdx]}.</span><span>${escapeHtml(opt.text)}</span>`;
      btn.onclick = () => selectSimOption(q, origIdx);
      btn.oncontextmenu = (e) => {
        e.preventDefault();
        toggleSimStrike(q, origIdx);
      };

      const strikeBtn = document.createElement("button");
      strikeBtn.type = "button";
      strikeBtn.className = "strike-btn";
      strikeBtn.setAttribute("aria-label", "פסול מסיח");
      strikeBtn.textContent = "✂️";
      strikeBtn.onclick = () => toggleSimStrike(q, origIdx);

      row.append(btn, strikeBtn);
      optWrap.appendChild(row);
    });

    el("simPrevBtn").disabled = simState.currentIndex === 0;
    el("simNextBtn").disabled = simState.currentIndex === simState.questions.length - 1;
    el("simPrevBtn").onclick = prevSimQuestion;
    el("simNextBtn").onclick = nextSimQuestion;
  }

  /**
   * Open Practice mode focused on a specific list of simulation question IDs.
   */
  const pendingRetry = new Set();

  function reviewSimQuestions(ids, labelText) {
    if (!ids || ids.length === 0) return;
    switchMode("practice");
    ids.forEach(id => pendingRetry.add(id));
    filteredList = ids.map((id) => Q_MAP.get(id)).filter(Boolean);
    currentIndex = 0;
    el("filteredCountText").textContent = labelText;
    renderQuestion();
  }

  function submitSimulation() {
    if (!simState.active) return;
    updateSimClock();
    el("submissionDialog").close();
    clearInterval(simState.timerId);
    simState.timerId = null;
    simState.active = false;
    updateExamFocusModeUI();

    const now = Date.now();
    const answersObj = {};
    const unsureIds = [];
    let correctCount = 0;
    let wrongCount = 0;
    let skippedCount = 0;

    simState.questions.forEach((q) => {
      const chosen = simState.answers.get(q.id);
      const isOk = chosen !== undefined && q.correct.includes(chosen);
      const isUnsure = Boolean(progress.flags[q.id]?.unsure);

      if (chosen !== undefined) {
        answersObj[q.id] = chosen;
        progress.attempts[q.id] = { selected: chosen, isCorrect: isOk, ts: now };
        if (progress.clearedAttempts) delete progress.clearedAttempts[q.id];
        recordDaily(isOk);
        if (isOk) correctCount++;
        else wrongCount++;
      } else {
        skippedCount++;
      }

      if (isUnsure) {
        unsureIds.push(q.id);
      }
    });

    const elapsedSeconds = simState.hasTimer && simState.initialSeconds > 0
      ? Math.max(simState.elapsedSeconds || 0, simState.initialSeconds - Math.max(0, simState.secondsLeft))
      : Math.max(0, Math.floor(Number(simState.elapsedSeconds) || 0));

    const historyEntry = sanitizeSimHistoryEntry({
      id: `sim_${now}_${generateRandomHex(4)}`,
      label: simState.label || `סימולציה (${simState.questions.length} שאלות)`,
      simType: simState.simType || "full",
      examName: simState.examName || "",
      completedAt: now,
      hasTimer: Boolean(simState.hasTimer),
      initialSeconds: simState.hasTimer ? Math.max(0, simState.initialSeconds || 0) : 0,
      elapsedSeconds,
      shuffleOpts: Boolean(simState.shuffleOpts),
      questionIds: simState.questions.map((q) => q.id),
      answers: answersObj,
      flagged: Array.from(simState.flagged),
      unsure: unsureIds,
      correctCount,
      wrongCount,
      skippedCount,
      totalCount: simState.questions.length,
    });

    if (historyEntry) {
      const existing = Array.isArray(progress.simHistory) ? progress.simHistory : [];
      progress.simHistory = [historyEntry, ...existing].slice(0, MAX_SIM_HISTORY_LEN);
    }

    clearActiveSimulation({ syncCloud: true, immediateCloud: true });
    if (historyEntry) {
      renderSimResults(historyEntry, { fromHistory: false });
    } else {
      showExamSetupHome();
    }
  }

  /**
   * Compute dynamic per-question and per-subject analysis for a completed simulation entry.
   */
  function computeSimEntryAnalysis(entry) {
    const qIds = Array.isArray(entry?.questionIds) ? entry.questionIds : [];
    const answers = entry?.answers && typeof entry.answers === "object" ? entry.answers : {};
    const flaggedSet = new Set(Array.isArray(entry?.flagged) ? entry.flagged : []);
    const unsureSet = new Set(Array.isArray(entry?.unsure) ? entry.unsure : []);

    const items = [];
    const bySubjMap = new Map();
    let correctCount = 0;
    let wrongCount = 0;
    let skippedCount = 0;
    let unsureCount = 0;
    let flaggedCount = 0;

    qIds.forEach((qId, idx) => {
      const q = Q_MAP.get(qId);
      if (!q) return;
      const subj = getSubject(q);
      const chosen = Object.prototype.hasOwnProperty.call(answers, qId) ? answers[qId] : undefined;
      const isSkipped = chosen === undefined;
      const isCorrect = !isSkipped && q.correct.includes(chosen);
      const isWrong = !isSkipped && !isCorrect;
      const isUnsure = unsureSet.has(qId);
      const isFlagged = flaggedSet.has(qId);

      if (isCorrect) correctCount++;
      else if (isWrong) wrongCount++;
      else skippedCount++;

      if (isUnsure) unsureCount++;
      if (isFlagged) flaggedCount++;

      if (!bySubjMap.has(subj)) {
        bySubjMap.set(subj, { subject: subj, total: 0, correct: 0, wrong: 0, skipped: 0, mistakes: 0 });
      }
      const st = bySubjMap.get(subj);
      st.total++;
      if (isCorrect) st.correct++;
      else if (isWrong) {
        st.wrong++;
        st.mistakes++;
      } else {
        st.skipped++;
        st.mistakes++;
      }

      items.push({
        simNum: idx + 1,
        qId,
        q,
        subject: subj,
        chosen,
        isCorrect,
        isWrong,
        isSkipped,
        isUnsure,
        isFlagged,
      });
    });

    const totalCount = items.length || entry?.totalCount || 0;
    const scorePct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : (entry?.scorePct || 0);
    const bySubject = Array.from(bySubjMap.values()).sort(
      (a, b) => b.mistakes - a.mistakes || b.total - a.total || a.subject.localeCompare(b.subject, "he")
    );

    return {
      items,
      bySubject,
      correctCount,
      wrongCount,
      skippedCount,
      mistakesCount: wrongCount + skippedCount,
      unsureCount,
      flaggedCount,
      totalCount,
      scorePct,
    };
  }

  function renderExamHistory() {
    const section = el("examHistorySection");
    const kpisEl = el("examHistoryKpis");
    const weakStripEl = el("examHistoryWeakStrip");
    const listEl = el("examHistoryList");
    if (!section || !kpisEl || !weakStripEl || !listEl) return;

    const allHistory = getSimHistoryList();
    el("examHistoryFilterChips")?.querySelectorAll(".chip").forEach((chip) => {
      chip.classList.toggle("active", (chip.dataset.simHistFilter || "all") === examHistoryFilter);
    });

    if (allHistory.length === 0) {
      kpisEl.classList.add("hidden");
      weakStripEl.classList.add("hidden");
      listEl.innerHTML = `
        <div class="exam-history-empty">
          <div class="exam-history-empty-ico" aria-hidden="true">📝</div>
          <div>
            <strong>עדיין לא הוגשו סימולציות</strong>
            <p class="muted">השלם והגש סימולציה כדי לעקוב כאן אחרי הציונים שלך, לזהות במה טעית ולעבור שוב על כל השאלות והטעויות.</p>
          </div>
        </div>
      `;
      return;
    }

    // Aggregate KPIs and weak subjects across all completed simulations
    let totalScoreSum = 0;
    let bestScore = 0;
    let totalWrongAndSkipped = 0;
    let fullCount = 0;
    let customCount = 0;
    const aggSubjErrors = new Map();

    const analyzedEntries = allHistory.map((entry) => {
      const analysis = computeSimEntryAnalysis(entry);
      totalScoreSum += analysis.scorePct;
      if (analysis.scorePct > bestScore) bestScore = analysis.scorePct;
      totalWrongAndSkipped += analysis.mistakesCount;
      if (entry.simType === "custom") customCount++;
      else fullCount++;

      analysis.bySubject.forEach((st) => {
        if (!aggSubjErrors.has(st.subject)) {
          aggSubjErrors.set(st.subject, { subject: st.subject, mistakes: 0, wrong: 0, skipped: 0, total: 0 });
        }
        const agg = aggSubjErrors.get(st.subject);
        agg.mistakes += st.mistakes;
        agg.wrong += st.wrong;
        agg.skipped += st.skipped;
        agg.total += st.total;
      });

      return { entry, analysis };
    });

    const avgScore = Math.round(totalScoreSum / allHistory.length);
    const latestScore = analyzedEntries[0].analysis.scorePct;
    const prevScore = analyzedEntries.length > 1 ? analyzedEntries[1].analysis.scorePct : null;
    const trendDiff = prevScore !== null ? latestScore - prevScore : null;
    const trendLabel = trendDiff === null
      ? `אחרון: ${latestScore}%`
      : trendDiff > 0
      ? `אחרון: ${latestScore}% (+${trendDiff}%)`
      : trendDiff < 0
      ? `אחרון: ${latestScore}% (${trendDiff}%)`
      : `אחרון: ${latestScore}% (=)`;

    kpisEl.classList.remove("hidden");
    kpisEl.innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">🧪 סימולציות שבוצעו</div>
        <div class="kpi-value">${allHistory.length}</div>
        <div class="kpi-sub">${fullCount} מלאים · ${customCount} מותאמות</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">📈 ציון ממוצע</div>
        <div class="kpi-value">${avgScore}%</div>
        <div class="kpi-sub">${escapeHtml(trendLabel)}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">🏆 הציון הגבוה ביותר</div>
        <div class="kpi-value">${bestScore}%</div>
        <div class="kpi-sub">מתוך ${allHistory.length} סימולציות</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">❌ סה״כ טעויות ודילוגים</div>
        <div class="kpi-value">${totalWrongAndSkipped}</div>
        <div class="kpi-sub">בכל הסימולציות יחד</div>
      </div>
    `;

    const weakSubjects = Array.from(aggSubjErrors.values())
      .filter((s) => s.mistakes > 0)
      .sort((a, b) => b.mistakes - a.mistakes || b.total - a.total);

    if (weakSubjects.length > 0) {
      weakStripEl.classList.remove("hidden");
      const pillsHtml = weakSubjects
        .slice(0, 6)
        .map((st) => {
          const errPct = st.total > 0 ? Math.round((st.mistakes / st.total) * 100) : 0;
          return `<span class="exam-weak-pill"><span>${escapeHtml(formatSubject(st.subject))}</span><strong>${st.mistakes} טעויות</strong><span class="muted">(${errPct}%)</span></span>`;
        })
        .join("");
      weakStripEl.innerHTML = `
        <span class="exam-weak-title">🎯 במה טעית הכי הרבה בסימולציות:</span>
        <div class="exam-weak-pills">${pillsHtml}</div>
      `;
    } else {
      weakStripEl.classList.add("hidden");
      weakStripEl.innerHTML = "";
    }

    const filtered = analyzedEntries.filter(({ entry }) => {
      if (examHistoryFilter === "full") return entry.simType !== "custom";
      if (examHistoryFilter === "custom") return entry.simType === "custom";
      return true;
    });

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div class="exam-history-empty">
          <div>
            <strong>אין סימולציות התואמות לסינון זה</strong>
            <p class="muted">בחר "הכל" כדי לראות את כל הסימולציות שלך.</p>
          </div>
        </div>
      `;
      return;
    }

    listEl.innerHTML = "";
    filtered.forEach(({ entry, analysis }) => {
      const card = document.createElement("article");
      card.className = "exam-history-card";
      const tierCls = getScoreTierClass(analysis.scorePct);
      const typeLabel = entry.simType === "custom" ? "מותאמת אישית" : "מבחן מלא";
      const timeText = entry.elapsedSeconds > 0
        ? `⏱️ ${formatDurationClock(entry.elapsedSeconds)}`
        : entry.hasTimer
        ? "⏱️ טיימר"
        : "ללא טיימר";

      const mistakeSubjects = analysis.bySubject.filter((st) => st.mistakes > 0);
      const subjPillsHtml = mistakeSubjects.length > 0
        ? mistakeSubjects
            .map(
              (st) =>
                `<button type="button" class="exam-subj-mistake-pill" data-sim-id="${escapeHtml(entry.id)}" data-subj="${escapeHtml(st.subject)}" title="לחץ כדי לעבור על הטעויות במקצוע זה"><span>${escapeHtml(formatSubject(st.subject))}</span><strong>${st.mistakes}/${st.total}</strong></button>`
            )
            .join("")
        : `<span class="exam-perfect-pill">🎉 100% הצלחה — ללא טעויות!</span>`;

      const primaryReviewLabel = analysis.mistakesCount > 0
        ? `❌ הסתכל על הטעויות (${analysis.mistakesCount})`
        : `📋 עבור על השאלות (${analysis.totalCount})`;

      card.innerHTML = `
        <div class="exam-history-card-main">
          <div class="exam-history-score ${tierCls}">
            <span class="exam-history-score-num tabular-text">${analysis.scorePct}%</span>
            <span class="exam-history-score-frac tabular-text">${analysis.correctCount}/${analysis.totalCount}</span>
          </div>

          <div class="exam-history-body">
            <div class="exam-history-title-row">
              <strong class="exam-history-title">${escapeHtml(entry.label || "סימולציה")}</strong>
              <span class="exam-history-type-badge">${typeLabel}</span>
            </div>
            <div class="exam-history-meta tabular-text">
              <span>📅 ${escapeHtml(formatSimDate(entry.completedAt))}</span>
              <span>${escapeHtml(timeText)}</span>
              ${entry.shuffleOpts ? `<span>🎲 מסיחים מעורבבים</span>` : ""}
            </div>
            <div class="exam-history-counts tabular-text">
              <span class="hist-stat ok">✅ ${analysis.correctCount} נכונות</span>
              <span class="hist-stat wrong">❌ ${analysis.wrongCount} טעויות</span>
              ${analysis.skippedCount > 0 ? `<span class="hist-stat skip">⏭️ ${analysis.skippedCount} דילוגים</span>` : ""}
              ${analysis.unsureCount > 0 ? `<span class="hist-stat unsure">🤔 ${analysis.unsureCount} התלבטויות</span>` : ""}
              ${analysis.flaggedCount > 0 ? `<span class="hist-stat flag">🚩 ${analysis.flaggedCount} לבדיקה</span>` : ""}
            </div>
            <div class="exam-history-mistakes-row">
              <span class="exam-history-mistakes-label">במה טעית:</span>
              <div class="exam-history-mistakes-pills">${subjPillsHtml}</div>
            </div>
          </div>
        </div>

        <div class="exam-history-actions">
          <button type="button" class="btn-primary btn-sm" data-action="review-primary">${primaryReviewLabel}</button>
          <button type="button" class="btn-secondary btn-sm" data-action="results">👁️ פירוט מלא</button>
          <button type="button" class="btn-secondary btn-sm" data-action="retake">🔄 בצע שוב</button>
          <button type="button" class="btn-ghost btn-sm exam-history-del-btn" data-action="delete" title="מחק סימולציה מההיסטוריה" aria-label="מחק סימולציה">🗑️</button>
        </div>
      `;

      card.querySelector('[data-action="review-primary"]').onclick = () => {
        openSimReview(entry, {
          filter: analysis.mistakesCount > 0 ? "wrong_skipped" : "all",
          returnTo: "history",
        });
      };
      card.querySelector('[data-action="results"]').onclick = () => {
        renderSimResults(entry, { fromHistory: true });
      };
      card.querySelector('[data-action="retake"]').onclick = () => retakeSimulation(entry);
      card.querySelector('[data-action="delete"]').onclick = () => deleteSimHistoryEntry(entry.id);

      card.querySelectorAll(".exam-subj-mistake-pill").forEach((pillBtn) => {
        pillBtn.onclick = () => {
          openSimReview(entry, {
            filter: "wrong_skipped",
            subjectFilter: pillBtn.dataset.subj || "all",
            returnTo: "history",
          });
        };
      });

      listEl.appendChild(card);
    });
  }

  function deleteSimHistoryEntry(simId) {
    if (!simId) return;
    if (!confirm("למחוק את הסימולציה הזו מההיסטוריה? הפעולה תסונכרן בין המכשירים.")) return;
    const now = Date.now();
    progress.simHistory = getSimHistoryList().filter((item) => item && item.id !== simId);
    if (!progress.simHistoryDeleted) progress.simHistoryDeleted = {};
    progress.simHistoryDeleted[simId] = now;
    saveProgress({ syncCloud: true });

    if (simReviewState.active && simReviewState.entry?.id === simId) {
      showExamSetupHome();
    } else if (!el("examResults")?.classList.contains("hidden") && el("examResults")?.dataset.simId === simId) {
      showExamSetupHome();
    } else {
      renderExamHistory();
    }
    showToast("🗑️ הסימולציה נמחקה מההיסטוריה.");
  }

  function retakeSimulation(entry) {
    if (!entry) return;
    const pool = (entry.questionIds || []).map((id) => Q_MAP.get(id)).filter(Boolean);
    if (pool.length === 0) {
      showToast("לא נמצאו שאלות להפעלת הסימולציה.");
      return;
    }
    const mins = entry.hasTimer && entry.initialSeconds > 0
      ? Math.max(1, Math.round(entry.initialSeconds / 60))
      : 0;
    startSimulation({
      customPool: pool,
      customLabel: entry.label || `${entry.examName || "סימולציה"} (${pool.length} שאלות)`,
      customSimType: entry.simType === "custom" ? "custom" : "full",
      customExamName: entry.examName || "",
      customMins: mins,
      customShuffleOpts: Boolean(entry.shuffleOpts),
    });
  }

  function renderSimResults(entry, { fromHistory = false } = {}) {
    if (!entry) return;
    const analysis = computeSimEntryAnalysis(entry);
    const resEl = el("examResults");
    simReviewState.active = false;
    el("examActive")?.classList.add("hidden");
    el("examSetup")?.classList.add("hidden");
    el("examHistorySection")?.classList.add("hidden");
    el("examReview")?.classList.add("hidden");
    resEl.classList.remove("hidden");
    resEl.dataset.simId = entry.id || "";
    updateExamFocusModeUI();

    const wrongAndSkippedIds = analysis.items
      .filter((it) => it.isWrong || it.isSkipped)
      .map((it) => it.qId);
    const unsureIds = analysis.items.filter((it) => it.isUnsure).map((it) => it.qId);
    const wrongOrUnsureIds = analysis.items
      .filter((it) => it.isWrong || it.isSkipped || it.isUnsure)
      .map((it) => it.qId);

    const subjRows = analysis.bySubject
      .map((st) => {
        const sp = st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0;
        const barCls = sp >= 75 ? "good" : sp >= 50 ? "mid" : "low";
        const mistakeParts = [];
        if (st.wrong > 0) mistakeParts.push(`${st.wrong} טעויות`);
        if (st.skipped > 0) mistakeParts.push(`${st.skipped} דילוגים`);
        const mistakeText = mistakeParts.length > 0 ? mistakeParts.join(" · ") : "ללא טעויות";
        return `
          <div class="prog-item sim-res-subj-item">
            <div class="prog-item-head">
              <span>${escapeHtml(formatSubject(st.subject))}</span>
              <span class="sim-res-subj-stats">
                <strong class="tabular-text">${st.correct}/${st.total} (${sp}%)</strong>
                <span class="sim-res-subj-err ${st.mistakes > 0 ? "has-err" : "no-err"}">${escapeHtml(mistakeText)}</span>
                ${st.mistakes > 0 ? `<button type="button" class="link-btn sim-subj-review-link" data-subj="${escapeHtml(st.subject)}">סקור טעויות ↗</button>` : ""}
              </span>
            </div>
            <div class="prog-bar-bg"><div class="prog-bar-fill ${barCls}" style="width:${sp}%"></div></div>
          </div>`;
      })
      .join("");

    const tierCls = getScoreTierClass(analysis.scorePct);
    const timeText = entry.elapsedSeconds > 0
      ? `⏱️ זמן ביצוע: ${formatDurationClock(entry.elapsedSeconds)}`
      : entry.hasTimer
      ? "⏱️ מבחן מתוזמן"
      : "ללא טיימר";

    const showCombinedBtn = wrongOrUnsureIds.length > wrongAndSkippedIds.length && wrongOrUnsureIds.length > unsureIds.length;

    resEl.innerHTML = `
      <div class="sim-results-top">
        <button type="button" class="btn-secondary btn-sm" id="btnBackToExamHome">→ חזרה למבחנים ולהיסטוריה</button>
        <div class="sim-results-meta muted tabular-text">
          <span>📅 ${escapeHtml(formatSimDate(entry.completedAt))}</span>
          <span>${escapeHtml(timeText)}</span>
        </div>
      </div>

      <div class="sim-results-title-row">
        <h2>${fromHistory ? "📊 סיכום מבחן שמור" : "🏁 תוצאות הסימולציה"} · ${escapeHtml(entry.label || "")}</h2>
      </div>

      <div class="kpi-grid" style="margin-top:14px;">
        <div class="kpi-card"><div class="kpi-label">ציון סופי</div><div class="kpi-value ${tierCls}">${analysis.scorePct}%</div></div>
        <div class="kpi-card"><div class="kpi-label">תשובות נכונות</div><div class="kpi-value">${analysis.correctCount} / ${analysis.totalCount}</div></div>
        <div class="kpi-card"><div class="kpi-label">טעויות / דילוגים</div><div class="kpi-value">${analysis.mistakesCount}</div><div class="kpi-sub">${analysis.wrongCount} טעויות · ${analysis.skippedCount} דילוגים</div></div>
        <div class="kpi-card"><div class="kpi-label">🤔 התלבטתי</div><div class="kpi-value">${analysis.unsureCount}</div></div>
      </div>

      <div class="sim-results-actions">
        <button type="button" class="btn-primary" id="btnOpenSimReviewMistakes" ${analysis.mistakesCount === 0 ? "hidden" : ""}>❌ עבור על הטעויות והדילוגים (${analysis.mistakesCount})</button>
        <button type="button" class="${analysis.mistakesCount === 0 && analysis.unsureCount === 0 ? "btn-primary" : "btn-secondary"}" id="btnOpenSimReviewAll">📋 עבור על כל השאלות במבחן (${analysis.totalCount})</button>
        ${analysis.unsureCount > 0 ? `<button type="button" class="${analysis.mistakesCount ? "btn-secondary" : "btn-primary"}" id="btnOpenSimReviewUnsure">🤔 עבור על התלבטויות (${analysis.unsureCount})</button>` : ""}
        <button type="button" class="btn-secondary" id="btnReviewSimWrongPractice" ${wrongAndSkippedIds.length === 0 ? "hidden" : ""}>נסה לפתור אותן שוב (${wrongAndSkippedIds.length})</button>
        ${showCombinedBtn ? `<button type="button" class="btn-secondary" id="btnReviewSimWrongAndUnsure">🎯 תרגל טעויות והתלבטויות (${wrongOrUnsureIds.length})</button>` : ""}
        <button type="button" class="btn-secondary" id="btnRetakeSimFromResults">🔄 בצע סימולציה זו שוב</button>
        <button type="button" class="btn-ghost btn-sm" id="btnNewSim">🆕 סימולציה חדשה</button>
      </div>
      <h3 style="margin-top:18px;">פילוח לפי מקצוע (במה טעית וכמה)</h3>
      <div class="subject-progress-list">${subjRows}</div>
    `;

    el("btnBackToExamHome").onclick = showExamSetupHome;
    el("btnNewSim").onclick = showExamSetupHome;
    el("btnRetakeSimFromResults").onclick = () => retakeSimulation(entry);
    el("btnOpenSimReviewAll").onclick = () => openSimReview(entry, { filter: "all", returnTo: "results" });
    el("btnOpenSimReviewMistakes").onclick = () => openSimReview(entry, { filter: "wrong_skipped", returnTo: "results" });
    el("btnOpenSimReviewUnsure")?.addEventListener("click", () => openSimReview(entry, { filter: "unsure", returnTo: "results" }));
    el("btnReviewSimWrongPractice").onclick = () => {
      reviewSimQuestions(wrongAndSkippedIds, `מתחקר ${wrongAndSkippedIds.length} טעויות מהסימולציה`);
    };
    el("btnReviewSimWrongAndUnsure")?.addEventListener("click", () => {
      reviewSimQuestions(wrongOrUnsureIds, `מתחקר ${wrongOrUnsureIds.length} טעויות והתלבטויות מהסימולציה`);
    });
    resEl.querySelectorAll(".sim-subj-review-link").forEach((btn) => {
      btn.onclick = () => {
        openSimReview(entry, {
          filter: "wrong_skipped",
          subjectFilter: btn.dataset.subj || "all",
          returnTo: "results",
        });
      };
    });
  }

  const SIM_REVIEW_FILTER_KEYS = new Set(["wrong", "skipped", "wrong_skipped", "correct", "unsure", "flagged"]);

  function normalizeSimReviewFilters(filterInput) {
    if (!filterInput || filterInput === "all") return new Set();
    const raw = filterInput instanceof Set
      ? Array.from(filterInput)
      : Array.isArray(filterInput)
      ? filterInput
      : [filterInput];
    const next = new Set();
    for (const key of raw) {
      if (SIM_REVIEW_FILTER_KEYS.has(key)) next.add(key);
    }
    return next;
  }

  function matchesSimReviewFilterKey(it, key) {
    switch (key) {
      case "wrong": return it.isWrong;
      case "skipped": return it.isSkipped;
      case "wrong_skipped": return it.isWrong || it.isSkipped;
      case "correct": return it.isCorrect;
      case "unsure": return it.isUnsure;
      case "flagged": return it.isFlagged;
      default: return false;
    }
  }

  function filterSimReviewItems(analysis, filterOrFilters, subjectFilter) {
    const activeFilters = normalizeSimReviewFilters(filterOrFilters);
    return analysis.items.filter((it) => {
      if (subjectFilter && subjectFilter !== "all" && it.subject !== subjectFilter) return false;
      if (activeFilters.size === 0) return true;
      for (const key of activeFilters) {
        if (matchesSimReviewFilterKey(it, key)) return true;
      }
      return false;
    });
  }

  function openSimReview(entry, { filter = "all", filters = null, subjectFilter = "all", index = 0, returnTo = "results", notesExpanded: nextNotesExpanded = false } = {}) {
    if (!entry) return;
    const analysis = computeSimEntryAnalysis(entry);
    if (analysis.items.length === 0) {
      showToast("לא נמצאו שאלות להצגה בסימולציה זו.");
      return;
    }

    activeReplyComposer = null;
    const activeFilters = normalizeSimReviewFilters(filters !== null ? filters : filter);
    const items = filterSimReviewItems(analysis, activeFilters, subjectFilter);
    simReviewState = {
      active: true,
      entry,
      filters: activeFilters,
      subjectFilter,
      items,
      currentIndex: Math.max(0, Math.min(Math.max(0, items.length - 1), index)),
      returnTo,
      notesExpanded: Boolean(nextNotesExpanded),
    };

    el("examSetup")?.classList.add("hidden");
    el("examHistorySection")?.classList.add("hidden");
    el("examActive")?.classList.add("hidden");
    el("examResults")?.classList.add("hidden");
    el("examReview")?.classList.remove("hidden");

    updateExamFocusModeUI();
    renderSimReviewToolbar(analysis);
    renderSimReviewGrid(analysis);
    renderSimReviewQuestion();
  }

  function renderSimReviewToolbar(analysis) {
    const toolbar = el("examReviewToolbar");
    if (!toolbar || !simReviewState.entry) return;
    const entry = simReviewState.entry;

    const filterDefs = [
      { key: "all", label: `הכל (${analysis.totalCount})` },
      { key: "wrong_skipped", label: `❌ טעויות ודילוגים (${analysis.mistakesCount})` },
      { key: "wrong", label: `טעויות בלבד (${analysis.wrongCount})` },
      { key: "skipped", label: `דילוגים (${analysis.skippedCount})` },
      { key: "correct", label: `✅ נכונות (${analysis.correctCount})` },
      { key: "unsure", label: `🤔 התלבטויות (${analysis.unsureCount})` },
      { key: "flagged", label: `🚩 לבדיקה (${analysis.flaggedCount})` },
    ];

    const activeFilters = simReviewState.filters instanceof Set ? simReviewState.filters : new Set();
    const isAllActive = activeFilters.size === 0;

    const filterButtonsHtml = filterDefs
      .map((f) => {
        const isActive = f.key === "all" ? isAllActive : activeFilters.has(f.key);
        return `<button type="button" class="chip${isActive ? " active" : ""}" data-rev-filter="${f.key}" aria-pressed="${isActive ? "true" : "false"}">${f.label}</button>`;
      })
      .join("");

    const filterHintText = activeFilters.size > 1
      ? `משולבים ${activeFilters.size} מסננים · מוצגות ${simReviewState.items.length} שאלות (לחיצה נוספת מבטלת)`
      : "ניתן לבחור כמה אפשרויות סינון במקביל (למשל טעויות + התלבטויות)";

    const subjOptionsHtml = [
      `<option value="all">כל המקצועות (${analysis.totalCount})</option>`,
      ...analysis.bySubject.map((st) => {
        const selected = simReviewState.subjectFilter === st.subject ? " selected" : "";
        const errTag = st.mistakes > 0 ? ` · ${st.mistakes} טעויות` : " · 100%";
        return `<option value="${escapeHtml(st.subject)}"${selected}>${escapeHtml(formatSubject(st.subject))} (${st.total}${errTag})</option>`;
      }),
    ].join("");

    const gridOpen = !el("simReviewGridPanel")?.classList.contains("hidden");

    toolbar.innerHTML = `
      <div class="sim-review-head">
        <div class="sim-review-title-group">
          <button type="button" class="btn-secondary btn-sm" id="btnExitSimReview">→ ${simReviewState.returnTo === "history" ? "חזרה להיסטוריה" : "חזרה לסיכום המבחן"}</button>
          <div>
            <strong>${escapeHtml(entry.label || "סקירת סימולציה")}</strong>
            <span class="muted tabular-text"> · ציון ${analysis.scorePct}% (${analysis.correctCount}/${analysis.totalCount}) · ${escapeHtml(formatSimDate(entry.completedAt))}</span>
          </div>
        </div>
        <div class="sim-review-head-actions">
          <button type="button" class="btn-secondary btn-sm" id="btnToggleSimReviewGrid" aria-expanded="${gridOpen ? "true" : "false"}">🗺️ מפת שאלות</button>
          <button type="button" class="btn-ghost btn-sm" id="btnOpenSimResultsFromReview">📊 סיכום וגרף</button>
        </div>
      </div>
      <div class="sim-review-filters-row">
        <div class="sim-review-filters-group">
          <div class="chips-wrap" id="simReviewFilterChips" role="group" aria-label="סינון שאלות (ניתן לבחור כמה אפשרויות)">${filterButtonsHtml}</div>
          <div class="sim-review-filter-hint muted">${filterHintText}</div>
        </div>
        <select id="simReviewSubjectSelect" class="form-select sim-review-subj-select" aria-label="סנן לפי מקצוע">${subjOptionsHtml}</select>
      </div>
    `;

    el("btnExitSimReview").onclick = () => {
      if (simReviewState.returnTo === "history") {
        showExamSetupHome();
      } else {
        renderSimResults(simReviewState.entry, { fromHistory: true });
      }
    };
    el("btnOpenSimResultsFromReview").onclick = () => {
      renderSimResults(simReviewState.entry, { fromHistory: true });
    };
    el("btnToggleSimReviewGrid").onclick = () => {
      const panel = el("simReviewGridPanel");
      if (!panel) return;
      const willOpen = panel.classList.contains("hidden");
      panel.classList.toggle("hidden", !willOpen);
      el("btnToggleSimReviewGrid")?.setAttribute("aria-expanded", willOpen ? "true" : "false");
    };
    el("simReviewFilterChips")?.querySelectorAll(".chip").forEach((chip) => {
      chip.onclick = () => {
        const key = chip.dataset.revFilter || "all";
        const nextFilters = new Set(simReviewState.filters);
        if (key === "all") {
          nextFilters.clear();
        } else if (nextFilters.has(key)) {
          nextFilters.delete(key);
        } else {
          nextFilters.add(key);
        }
        openSimReview(simReviewState.entry, {
          filters: nextFilters,
          subjectFilter: simReviewState.subjectFilter,
          index: 0,
          returnTo: simReviewState.returnTo,
        });
      };
    });
    el("simReviewSubjectSelect").onchange = (e) => {
      openSimReview(simReviewState.entry, {
        filters: simReviewState.filters,
        subjectFilter: e.target.value || "all",
        index: 0,
        returnTo: simReviewState.returnTo,
      });
    };
  }

  function renderSimReviewGrid(analysis) {
    const grid = el("simReviewGrid");
    if (!grid) return;
    grid.innerHTML = "";
    const curItem = simReviewState.items[simReviewState.currentIndex] || null;
    const filteredSet = new Set(simReviewState.items.map((it) => it.qId));

    analysis.items.forEach((it) => {
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "sim-cell";
      if (it.isCorrect) cell.classList.add("review-correct");
      else if (it.isWrong) cell.classList.add("review-wrong");
      else cell.classList.add("review-skipped");

      if (it.isFlagged) cell.classList.add("flagged");
      if (it.isUnsure) cell.classList.add("unsure");
      if (!filteredSet.has(it.qId)) cell.classList.add("dimmed");
      if (curItem && curItem.qId === it.qId) cell.classList.add("current");

      cell.textContent = it.simNum;
      const statusText = it.isCorrect ? "נכונה" : it.isWrong ? "טעות" : "דילוג";
      cell.title = `שאלה ${it.simNum} · ${statusText}${it.isFlagged ? " · סומנה לבדיקה" : ""}${it.isUnsure ? " · התלבטתי" : ""}`;
      cell.onclick = () => {
        const idxInFiltered = simReviewState.items.findIndex((x) => x.qId === it.qId);
        if (idxInFiltered >= 0) {
          simReviewState.currentIndex = idxInFiltered;
          simReviewState.notesExpanded = false;
          renderSimReviewGrid(analysis);
          renderSimReviewQuestion();
        } else {
          // Jump to that question across the full exam if outside current filter
          const fullIdx = analysis.items.findIndex((x) => x.qId === it.qId);
          openSimReview(simReviewState.entry, {
            filter: "all",
            subjectFilter: "all",
            index: Math.max(0, fullIdx),
            returnTo: simReviewState.returnTo,
          });
        }
      };
      grid.appendChild(cell);
    });
  }

  function buildSimReviewNotesHtml() {
    return `
      <div class="q-notes-container sim-review-notes-wrap" id="simReviewNotesContainer">
        <button type="button" class="notes-toggle-btn" id="btnToggleSimReviewNotes" aria-expanded="false">
          <div class="notes-toggle-right">
            <span class="notes-toggle-icon" aria-hidden="true">💬</span>
            <span id="simReviewNotesToggleTitle">הערות ופנינים לשאלה זו</span>
            <div class="notes-authors-preview" id="simReviewNotesAuthorsPreview"></div>
          </div>
          <span class="notes-toggle-arrow" id="simReviewNotesToggleArrow">הצג הערות 🔽</span>
        </button>

        <div class="notes-drawer hidden" id="simReviewNotesDrawer">
          <div class="community-notes-list" id="simReviewCommunityNotesList"></div>
          <div class="my-note-editor">
            <div class="my-note-header">
              <label for="simReviewNoteInput" id="simReviewMyNoteLabel">📝 ההערה שלי:</label>
              <div class="my-note-actions">
                <button type="button" class="link-btn hidden" id="btnSimReviewCancelEditNote">ביטול עריכה</button>
                <span class="note-sync-status" id="simReviewNoteSyncStatus">☁️ מסונכרן</span>
                <button type="button" class="link-btn" id="btnSimReviewRefreshNotes" title="רענן הערות מהענן">🔄 רענן</button>
              </div>
            </div>
            <div class="note-draft-images-strip hidden" id="simReviewNoteDraftImages"></div>
            <div class="my-note-input-row">
              <textarea id="simReviewNoteInput" rows="2" placeholder="כתוב הסבר, אבחנה מבדלת או הדבק תמונה (Ctrl+V)... (Enter לשליחה, Shift+Enter לשורה חדשה)"></textarea>
              <input type="file" id="simReviewNoteImageInput" accept="image/*" multiple hidden />
              <button type="button" class="btn-ghost note-attach-btn" id="btnSimReviewAttachNoteImage" title="צרף תמונה (או הדבק Ctrl+V / גרור לכאן)" aria-label="צרף תמונה להערה">📷</button>
              <button type="button" class="btn-primary note-send-btn" id="btnSimReviewSendNote" title="שלח ושמור בענן (Enter)" aria-label="שלח הערה">
                <svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function openQuestionInPractice(qId) {
    if (!qId) return;
    const q = Q_MAP.get(qId);
    if (!q) return;
    simReviewState.active = false;
    switchMode("practice");
    const idx = filteredList.findIndex((item) => item.id === qId);
    if (idx >= 0) {
      currentIndex = idx;
    } else {
      filteredList = [q];
      currentIndex = 0;
      el("filteredCountText").textContent = `שאלה נבחרת מתוך סקירת סימולציה`;
    }
    renderQuestion();
  }

  function renderSimReviewQuestion() {
    const mount = el("simReviewQuestionMount");
    if (!mount || !simReviewState.active) return;

    if (simReviewState.items.length === 0) {
      mount.innerHTML = `
        <div class="empty-state card">
          <h2>אין שאלות התואמות לסינון הנוכחי</h2>
          <p class="muted">נסה לבחור סינון אחר או להציג את כל השאלות במבחן.</p>
          <button type="button" class="btn-primary" id="btnResetSimReviewFilter">הצג את כל השאלות במבחן</button>
        </div>
      `;
      el("btnResetSimReviewFilter").onclick = () => {
        openSimReview(simReviewState.entry, { filter: "all", subjectFilter: "all", returnTo: simReviewState.returnTo });
      };
      window.MikbatzDrawBoard?.setActiveQuestion(null);
      updateDrawBoardTriggerUI(null);
      return;
    }

    if (simReviewState.currentIndex >= simReviewState.items.length) {
      simReviewState.currentIndex = simReviewState.items.length - 1;
    }
    if (simReviewState.currentIndex < 0) simReviewState.currentIndex = 0;

    const item = simReviewState.items[simReviewState.currentIndex];
    const q = item.q;
    if (activeReplyComposer && activeReplyComposer.qId !== q.id) {
      activeReplyComposer = null;
    }
    const fl = progress.flags[q.id] || {};
    const totalInExam = simReviewState.entry?.questionIds?.length || simReviewState.items.length;

    const outcomeBadge = item.isCorrect
      ? `<span class="sim-outcome-badge correct">✅ ענית נכון</span>`
      : item.isWrong
      ? `<span class="sim-outcome-badge wrong">❌ טעית</span>`
      : `<span class="sim-outcome-badge skipped">⏭️ דילגת</span>`;

    const pdfHtml = q.pdf
      ? `<a class="pdf-link" href="${encodeURI(q.pdf)}${q.pdfPage ? `#page=${q.pdfPage}` : ""}" target="_blank" rel="noopener">${q.pdfPage ? `📖 עמ׳ ${q.pdfPage} במבחן` : "📖 קובץ המבחן"}</a>`
      : "";

    const appealBadgeHtml = (q.correct.length > 1 || q.allAccepted)
      ? `<span class="q-badge appeal-badge">⚖️ שאלת ערעור</span>`
      : "";

    const correctLabels = q.correct
      .map((origIdx) => `<strong>${HEBREW_LETTERS[origIdx] || origIdx + 1}.</strong> ${escapeHtml(q.options[origIdx]?.text || "")}`)
      .join("<br/>");

    const aiNoticeHtml = getAiAnswerNoticeHtml(q);
    let feedbackCls = "correct";
    let feedbackLead = `✅ <strong>ענית נכון בסימולציה!</strong>${aiNoticeHtml}`;
    if (item.isWrong) {
      feedbackCls = "wrong";
      const chosenLetter = HEBREW_LETTERS[item.chosen] || item.chosen + 1;
      feedbackLead = `❌ <strong>טעית בסימולציה</strong> (בחרת <strong>${chosenLetter}.</strong>) — התשובה הנכונה${aiNoticeHtml}:<br/>${correctLabels}`;
    } else if (item.isSkipped) {
      feedbackCls = "info";
      feedbackLead = `⏭️ <strong>דילגת על שאלה זו בסימולציה</strong> — התשובה הנכונה${aiNoticeHtml}:<br/>${correctLabels}`;
    }

    let appealHtml = "";
    if (q.allAccepted) {
      appealHtml = `<div class="appeal-note">⚖️ הערת ערעור: כל התשובות התקבלו בשאלה זו.</div>`;
    } else if (q.appealNote) {
      appealHtml = `<div class="appeal-note">⚖️ הערת ערעור: ${escapeHtml(q.appealNote)}</div>`;
    }

    let explanationHtml = "";
    if (q.explanation || q.topic) {
      const topicHtml = q.topic ? `<span class="q-topic-tag">📌 ${escapeHtml(q.topic)}</span>` : "";
      const expHtml = q.explanation ? `<div class="q-explanation-text">${escapeHtml(q.explanation)}</div>` : "";
      explanationHtml = `<div class="q-explanation">${topicHtml}${expHtml}</div>`;
    }

    mount.innerHTML = `
      <article class="question-card card">
        <div class="q-header">
          <div class="q-meta">
            <span class="q-badge exam-badge">שאלה ${item.simNum} מתוך ${totalInExam} במבחן</span>
            <span class="q-badge subject-badge${q.exam === PRACTICE_EXAM_NAME ? " practice-badge" : ""}">${escapeHtml(formatSubject(item.subject))} · ${escapeHtml(q.exam)} · #${q.num}</span>
            ${outcomeBadge}
            ${appealBadgeHtml}
            ${pdfHtml}
          </div>
          <div class="q-flags">
            <button type="button" class="flag-btn drawboard-toggle-btn" id="simReviewDrawBoardBtn" title="לוח ציור אישי לצד השאלה (D)" aria-label="פתח או סגור לוח ציור אישי" aria-pressed="false">
              <svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 19l7-7 3 3-7 7-3-3z" />
                <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
                <path d="M2 2l7.586 7.586" />
                <circle cx="11" cy="11" r="2" />
              </svg>
              <span class="drawboard-btn-label">לוח</span>
              <span class="drawboard-saved-dot hidden" id="simReviewDrawBoardDot" aria-hidden="true"></span>
            </button>
            <button type="button" class="flag-btn marker-toggle-btn" id="simReviewMarkerBtn" title="מרקר צהוב — סמן מילות מפתח בשאלה (M)" aria-label="מצב מרקר צהוב" aria-pressed="false">🖍️</button>
            <button type="button" class="flag-btn marker-clear-btn hidden" id="simReviewClearMarkersBtn" title="נקה את כל המרקור בשאלה זו" aria-label="נקה מרקור בשאלה">🧹</button>
            <button type="button" class="flag-btn ${fl.star ? "active" : ""}" id="simReviewStarBtn" title="מועדפים / לחזרה" aria-label="סמן כמועדף">⭐</button>
            <button type="button" class="flag-btn ${fl.unsure ? "active" : ""}" id="simReviewUnsureBtn" title="התלבטתי" aria-label="סמן התלבטות">🤔</button>
            <button type="button" class="flag-btn" id="simReviewProblemBtn" title="בעיות בשאלה – דווח או צפה בדיווחים" aria-label="בעיות בשאלה">
              <span aria-hidden="true">⚠️</span>
              <span class="flag-count hidden" id="simReviewProblemCount"></span>
            </button>
          </div>
        </div>

        <div class="q-progress-strip">
          <span class="tabular-text">מציג ${simReviewState.currentIndex + 1} מתוך ${simReviewState.items.length} בסינון הנוכחי</span>
          ${item.isFlagged ? `<span class="sim-review-flagged-note">🚩 סומנה לבדיקה בזמן המבחן</span>` : ""}
        </div>

        <div class="q-problem-banner hidden" id="simReviewProblemBanner" role="alert"></div>

        <div class="q-content-grid${q.images.length > 0 ? " has-images" : ""}">
          <div class="q-stem" id="simReviewStem"></div>
          <div class="q-images" id="simReviewImages"></div>
        </div>

        <div class="q-options" id="simReviewOptions"></div>

        <div class="q-feedback ${feedbackCls}">${feedbackLead}${appealHtml}${explanationHtml}</div>

        ${buildSimReviewNotesHtml()}

        <div class="q-nav-footer">
          <button type="button" class="btn-secondary nav-prev-btn" id="simReviewPrevBtn" ${simReviewState.currentIndex === 0 ? "disabled" : ""}>
            <svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
            <span>הקודמת</span>
          </button>
          <div class="q-nav-center">
            <button type="button" class="btn-ghost btn-sm" id="btnSimReviewOpenInPractice">📝 פתח בתרגול חופשי</button>
          </div>
          <button type="button" class="btn-primary nav-next-btn" id="simReviewNextBtn" ${simReviewState.currentIndex >= simReviewState.items.length - 1 ? "disabled" : ""}>
            <span>הבאה</span>
            <svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
        </div>
      </article>
    `;

    el("simReviewDrawBoardBtn").onclick = () => window.MikbatzDrawBoard?.toggle();
    el("simReviewMarkerBtn").onclick = () => toggleMarkerMode();
    el("simReviewClearMarkersBtn").onclick = () => clearQuestionHighlights(q.id);
    el("simReviewStarBtn").onclick = () => {
      toggleQuestionFlag(q.id, "star");
      renderSimReviewQuestion();
    };
    el("simReviewUnsureBtn").onclick = () => {
      toggleQuestionFlag(q.id, "unsure");
      renderSimReviewQuestion();
    };
    el("simReviewProblemBtn").onclick = () => openProblemModal(q.id);
    updateProblemFlagButton(el("simReviewProblemBtn"), el("simReviewProblemCount"), q);
    renderProblemBanner(el("simReviewProblemBanner"), q);
    renderHighlightedStem(el("simReviewStem"), q.stem, q.id);
    updateMarkerControlsUI(q.id);
    hideMarkerFloatingPill();

    const imgWrap = el("simReviewImages");
    q.images.forEach((src) => {
      const box = document.createElement("div");
      box.className = "q-image-wrap";
      const img = document.createElement("img");
      img.src = src;
      img.alt = "תמונה";
      const hint = document.createElement("button");
      hint.type = "button";
      hint.className = "q-image-hint";
      hint.textContent = "🔍 לחץ לזום";
      const label = `סקירת סימולציה · שאלה ${item.simNum}`;
      const toBoardBtn = createImageToBoardButton(src, label);
      box.append(img, toBoardBtn, hint);
      box.onclick = () => { hint.focus({ preventScroll: true }); openLightbox(src, label); };
      imgWrap.appendChild(box);
    });

    window.MikbatzDrawBoard?.setActiveQuestion(q);
    updateDrawBoardTriggerUI(q.id);

    const optWrap = el("simReviewOptions");
    q.options.forEach((opt, origIdx) => {
      const row = document.createElement("div");
      row.className = "option-row";
      const btn = document.createElement("div");
      btn.className = "option-btn sim-review-option";

      const isRightOpt = q.correct.includes(origIdx);
      const isUserChoice = item.chosen === origIdx;
      if (isRightOpt) btn.classList.add("correct");
      else if (isUserChoice) btn.classList.add("wrong");

      const letterSpan = document.createElement("span");
      letterSpan.className = "option-letter";
      letterSpan.textContent = `${HEBREW_LETTERS[origIdx] || origIdx + 1}.`;

      const textSpan = document.createElement("span");
      textSpan.style.flex = "1";
      textSpan.textContent = opt.text;

      btn.append(letterSpan, textSpan);

      if (isUserChoice && isRightOpt) {
        const tag = document.createElement("span");
        tag.className = "sim-opt-tag ok";
        tag.textContent = "✓ הבחירה שלך";
        btn.appendChild(tag);
      } else if (isUserChoice && !isRightOpt) {
        const tag = document.createElement("span");
        tag.className = "sim-opt-tag wrong";
        tag.textContent = "✗ הבחירה שלך";
        btn.appendChild(tag);
      } else if (isRightOpt) {
        const tag = document.createElement("span");
        tag.className = "sim-opt-tag ok";
        tag.textContent = "✓ תשובה נכונה";
        btn.appendChild(tag);
      }

      row.appendChild(btn);
      optWrap.appendChild(row);
    });

    bindNoteEditorEvents({
      toggleBtn: el("btnToggleSimReviewNotes"),
      refreshBtn: el("btnSimReviewRefreshNotes"),
      cancelBtn: el("btnSimReviewCancelEditNote"),
      inputEl: el("simReviewNoteInput"),
      sendBtn: el("btnSimReviewSendNote"),
      attachBtn: el("btnSimReviewAttachNoteImage"),
      fileInputEl: el("simReviewNoteImageInput"),
      getQuestion: getActiveSimReviewQuestion,
      onToggle: () => {
        simReviewState.notesExpanded = !simReviewState.notesExpanded;
        renderSimReviewNotesSection(true);
      },
    });
    renderSimReviewNotesSection(false);
    el("btnSimReviewOpenInPractice").onclick = () => openQuestionInPractice(q.id);

    el("simReviewPrevBtn").onclick = () => {
      if (simReviewState.currentIndex > 0) {
        simReviewState.currentIndex--;
        simReviewState.notesExpanded = false;
        renderSimReviewGrid(computeSimEntryAnalysis(simReviewState.entry));
        renderSimReviewQuestion();
      }
    };
    el("simReviewNextBtn").onclick = () => {
      if (simReviewState.currentIndex < simReviewState.items.length - 1) {
        simReviewState.currentIndex++;
        simReviewState.notesExpanded = false;
        renderSimReviewGrid(computeSimEntryAnalysis(simReviewState.entry));
        renderSimReviewQuestion();
      }
    };
  }

  // Analytics Dashboard
  function renderAnalytics() {
    const solvedIds = Object.keys(progress.attempts);
    const totalSolved = solvedIds.length;
    const totalCorrect = solvedIds.filter((id) => progress.attempts[id].isCorrect).length;
    const acc = totalSolved > 0 ? Math.round((totalCorrect / totalSolved) * 100) : 0;
    const today = progress.dailyStats[todayKey()] || { answered: 0, correct: 0 };
    const starredCount = Object.values(progress.flags).filter((f) => f.star).length;

    el("analyticsKpis").innerHTML = `
      <div class="kpi-card"><div class="kpi-label">📈 התקדמות כוללת</div><div class="kpi-value">${totalSolved} / ${QUESTIONS.length}</div></div>
      <div class="kpi-card"><div class="kpi-label">🎯 דיוק מצטבר</div><div class="kpi-value">${acc}%</div></div>
      <div class="kpi-card"><div class="kpi-label">📅 נפתרו היום</div><div class="kpi-value">${today.answered}</div></div>
      <div class="kpi-card"><div class="kpi-label">⭐ מועדפים לחזרה</div><div class="kpi-value">${starredCount}</div></div>
    `;

    // By subject
    const subjs = getUniqueSubjects();
    const subjHtml = subjs.map((s) => {
      const qs = QUESTIONS.filter((q) => getSubject(q) === s);
      const solved = qs.filter((q) => progress.attempts[q.id]);
      const ok = solved.filter((q) => progress.attempts[q.id].isCorrect);
      const compPct = Math.round((solved.length / qs.length) * 100);
      const accPct = solved.length > 0 ? Math.round((ok.length / solved.length) * 100) : 0;
      return `
        <div class="prog-item">
          <div class="prog-item-head">
            <strong>${escapeHtml(formatSubject(s))} (${qs.length})</strong>
            <span>השלמה: ${compPct}% · דיוק: ${solved.length ? accPct + "%" : "—"}</span>
          </div>
          <div class="prog-bar-bg"><div class="prog-bar-fill" style="width:${compPct}%"></div></div>
        </div>`;
    }).join("");
    el("subjectProgressList").innerHTML = subjHtml;

    // Summary recommendations
    const weakSubjs = subjs
      .map((s) => {
        const qs = QUESTIONS.filter((q) => getSubject(q) === s);
        const solved = qs.filter((q) => progress.attempts[q.id]);
        const ok = solved.filter((q) => progress.attempts[q.id].isCorrect);
        return { s, solved: solved.length, acc: solved.length ? ok.length / solved.length : null };
      })
      .filter((x) => x.acc !== null)
      .sort((a, b) => a.acc - b.acc);

    el("analyticsSummaryBox").innerHTML = `
      <p class="muted" style="margin-top:8px;">
        ${weakSubjs.length > 0
          ? `המקצוע שדורש הכי הרבה חיזוק כרגע: <strong>${escapeHtml(formatSubject(weakSubjs[0].s))}</strong> (${Math.round(weakSubjs[0].acc * 100)}% דיוק).`
          : "פתור כמה שאלות כדי לראות המלצות מותאמות אישית!"}
      </p>
      <p style="margin-top:10px;">יש לך <strong>${getDrillQuestions().length}</strong> שאלות שממתינות בתיקון טעויות 🔥.</p>
    `;

    // Readiness Matrix (Exam x Subject)
    const table = el("readinessMatrix");
    let head = `<tr><th>שנה / מקצוע</th>${subjs.map((s) => `<th>${escapeHtml(formatSubject(s))}</th>`).join("")}</tr>`;
    let rows = EXAMS.map((ex) => {
      const cells = subjs.map((s) => {
        const qs = QUESTIONS.filter((q) => q.exam === ex.name && getSubject(q) === s);
        if (qs.length === 0) return `<td style="color:var(--text-muted)">—</td>`;
        const solved = qs.filter((q) => progress.attempts[q.id]);
        const ok = solved.filter((q) => progress.attempts[q.id].isCorrect);
        let bg = "transparent";
        if (solved.length > 0) {
          const ratio = ok.length / solved.length;
          bg = ratio >= 0.75 ? "var(--success-soft)" : ratio >= 0.5 ? "var(--warning-soft)" : "var(--danger-soft)";
        }
        return `<td style="background:${bg}"><button class="matrix-cell-btn" data-exam="${escapeHtml(ex.name)}" data-subj="${escapeHtml(s)}">${solved.length}/${qs.length}</button></td>`;
      }).join("");
      const rowCls = ex.name === PRACTICE_EXAM_NAME ? ' class="practice-row-head"' : "";
      return `<tr><th${rowCls}>${escapeHtml(ex.name)}</th>${cells}</tr>`;
    }).join("");

    table.innerHTML = `<thead>${head}</thead><tbody>${rows}</tbody>`;
    table.querySelectorAll(".matrix-cell-btn").forEach((btn) => {
      btn.onclick = () => {
        filters.exams = new Set([btn.dataset.exam]);
        filters.subjects = new Set([btn.dataset.subj]);
        filters.statuses.clear();
        renderFilterChips();
        switchMode("practice");
      };
    });
  }

  // Leaderboard
  function getMyLocalNotesCount() {
    let count = 0;
    Object.values(communityNotes || {}).forEach((byUser) => {
      const entry = byUser?.[userIdentity.userId];
      if (entry && typeof entry.text === "string" && entry.text.trim()) {
        count += 1;
      }
    });
    return count;
  }

  function getMergedLeaderboardEntries() {
    const onlineSet = new Set((onlineUsersList || []).map((u) => u.userId));
    const localSolved = Object.keys(progress.attempts || {}).length;
    const localNotes = getMyLocalNotesCount();
    const useLocalNotes = pendingDirtyQIds.size > 0 || lastNoteMutationAt > leaderboardLastFetchedAt;
    const byId = new Map();

    (leaderboardEntries || []).forEach((item) => {
      if (!item || !item.userId || !item.name) return;
      const isMe = item.userId === userIdentity.userId;
      const solvedCount = isMe
        ? (cloudProgressDirty ? localSolved : Math.max(Number(item.solvedCount) || 0, localSolved))
        : (Number(item.solvedCount) || 0);
      const notesCount = isMe
        ? (useLocalNotes ? localNotes : (Number(item.notesCount) || 0))
        : (Number(item.notesCount) || 0);
      byId.set(item.userId, {
        userId: item.userId,
        name: isMe ? userIdentity.name : item.name,
        emoji: isMe ? userIdentity.emoji : (item.emoji || "👤"),
        category: isMe ? userIdentity.category : (item.category || ""),
        solvedCount,
        notesCount,
        lastSeenAt: Number(item.lastSeenAt) || 0,
        isOnline: isMe || Boolean(item.isOnline) || onlineSet.has(item.userId),
      });
    });

    if (!byId.has(userIdentity.userId) && (localSolved > 0 || localNotes > 0)) {
      byId.set(userIdentity.userId, {
        userId: userIdentity.userId,
        name: userIdentity.name,
        emoji: userIdentity.emoji,
        category: userIdentity.category,
        solvedCount: localSolved,
        notesCount: localNotes,
        lastSeenAt: Date.now(),
        isOnline: true,
      });
    }

    return Array.from(byId.values());
  }

  function getMedalForRank(rank) {
    if (rank === 1) return { emoji: "🥇", label: "מקום 1", cls: "rank-gold" };
    if (rank === 2) return { emoji: "🥈", label: "מקום 2", cls: "rank-silver" };
    if (rank === 3) return { emoji: "🥉", label: "מקום 3", cls: "rank-bronze" };
    return null;
  }

  async function fetchLeaderboard({ force = false, showFeedback = false } = {}) {
    if (!isCloudApiConfigured()) {
      leaderboardError = true;
      renderLeaderboard();
      return false;
    }
    if (leaderboardLoading) return false;
    if (!force && leaderboardLoaded && Date.now() - leaderboardLastFetchedAt < 15000) {
      renderLeaderboard();
      return true;
    }

    leaderboardLoading = true;
    leaderboardError = false;
    renderLeaderboard();

    try {
      if (cloudProgressDirty) {
        await pushCloudProgress().catch(() => {});
      }
      if (hasCloudRegistrationEligibility() && !identityRegisteredInCloud && !identityNeedsCloudCheck) {
        await registerIdentityPing(false).catch(() => {});
      }
      const res = await fetch(`${CLOUD_API_BASE}/api/leaderboard`, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!data?.ok || !Array.isArray(data.entries)) {
        throw new Error("Invalid leaderboard payload");
      }
      leaderboardEntries = data.entries;
      leaderboardLoaded = true;
      leaderboardError = false;
      leaderboardLastFetchedAt = Date.now();
      if (showFeedback) showToast("🏆 הדירוג עודכן מהענן!");
      return true;
    } catch {
      leaderboardError = true;
      if (showFeedback) showToast("⚠️ לא ניתן לרענן את הלידרבורד כרגע.");
      return false;
    } finally {
      leaderboardLoading = false;
      if (currentMode === "leaderboard") {
        renderLeaderboard();
      }
    }
  }

  function openLeaderboardView() {
    renderLeaderboard();
    fetchLeaderboard({ force: !leaderboardLoaded || lastNoteMutationAt > leaderboardLastFetchedAt });
  }

  function setLeaderboardSort(sortBy) {
    const next = sortBy === "notes" ? "notes" : "answers";
    if (leaderboardSort === next) return;
    leaderboardSort = next;
    renderLeaderboard();
  }

  function renderLeaderboard() {
    const viewEl = el("leaderboardView");
    if (!viewEl) return;

    const sortAnswersBtn = el("btnLbSortAnswers");
    const sortNotesBtn = el("btnLbSortNotes");
    const refreshBtn = el("btnRefreshLeaderboard");
    const jumpMeBtn = el("btnLbJumpToMe");
    const myStripEl = el("leaderboardMySummary");
    const podiumEl = el("leaderboardPodium");
    const listTitleEl = el("leaderboardListTitle");
    const totalMetaEl = el("leaderboardTotalMeta");
    const listMountEl = el("leaderboardListMount");

    const isNotesSort = leaderboardSort === "notes";
    if (sortAnswersBtn) {
      sortAnswersBtn.classList.toggle("active", !isNotesSort);
      sortAnswersBtn.setAttribute("aria-selected", isNotesSort ? "false" : "true");
    }
    if (sortNotesBtn) {
      sortNotesBtn.classList.toggle("active", isNotesSort);
      sortNotesBtn.setAttribute("aria-selected", isNotesSort ? "true" : "false");
    }
    if (refreshBtn) {
      refreshBtn.classList.toggle("is-spinning", leaderboardLoading);
      refreshBtn.disabled = leaderboardLoading;
    }

    const localSolved = Object.keys(progress.attempts || {}).length;
    const localNotes = getMyLocalNotesCount();
    const totalQuestions = Math.max(1, QUESTIONS.length);

    if (leaderboardLoading && !leaderboardLoaded) {
      if (myStripEl) {
        myStripEl.innerHTML = `
          <div class="lb-my-identity">
            <span class="lb-my-emoji" aria-hidden="true">${escapeHtml(userIdentity.emoji)}</span>
            <div>
              <strong>${escapeHtml(userIdentity.name)}</strong>
              <span class="lb-my-rank-pill">טוען מיקום...</span>
            </div>
          </div>
          <div class="lb-my-metrics tabular-text">
            <span><strong>${localSolved}</strong> תשובות</span>
            <span class="lb-my-sep" aria-hidden="true">·</span>
            <span><strong>${localNotes}</strong> הערות</span>
          </div>
        `;
      }
      if (jumpMeBtn) jumpMeBtn.classList.add("hidden");
      if (podiumEl) {
        podiumEl.classList.remove("hidden");
        podiumEl.innerHTML = [1, 2, 3]
          .map(
            (n) => `
          <div class="podium-card podium-slot-${n} lb-skeleton-card" aria-hidden="true">
            <div class="lb-skel lb-skel-pill"></div>
            <div class="lb-skel lb-skel-title"></div>
            <div class="lb-skel lb-skel-stat"></div>
            <div class="lb-skel lb-skel-bar"></div>
          </div>`
          )
          .join("");
      }
      if (totalMetaEl) totalMetaEl.textContent = "טוען נתונים...";
      if (listMountEl) {
        listMountEl.innerHTML = `<div class="lb-skeleton-list" aria-hidden="true">${Array.from({ length: 6 }, () => `<div class="lb-skel lb-skel-row"></div>`).join("")}</div>`;
      }
      return;
    }

    if (leaderboardError && !leaderboardLoaded) {
      if (myStripEl) {
        myStripEl.innerHTML = `
          <div class="lb-my-identity">
            <span class="lb-my-emoji" aria-hidden="true">${escapeHtml(userIdentity.emoji)}</span>
            <div>
              <strong>${escapeHtml(userIdentity.name)}</strong>
              <span class="lb-my-rank-pill">מצב לא מקוון</span>
            </div>
          </div>
          <div class="lb-my-metrics tabular-text">
            <span><strong>${localSolved}</strong> תשובות</span>
            <span class="lb-my-sep" aria-hidden="true">·</span>
            <span><strong>${localNotes}</strong> הערות</span>
          </div>
        `;
      }
      if (jumpMeBtn) jumpMeBtn.classList.add("hidden");
      if (podiumEl) {
        podiumEl.classList.add("hidden");
        podiumEl.innerHTML = "";
      }
      if (totalMetaEl) totalMetaEl.textContent = "";
      if (listMountEl) {
        listMountEl.innerHTML = `
          <div class="lb-empty-state">
            <p class="muted">לא ניתן לטעון כרגע את נתוני הלידרבורד מהענן.</p>
            <button type="button" class="btn-primary btn-sm" id="btnLbRetryLoad">🔄 נסה שוב</button>
          </div>
        `;
        el("btnLbRetryLoad")?.addEventListener("click", () => fetchLeaderboard({ force: true, showFeedback: true }));
      }
      return;
    }

    const merged = getMergedLeaderboardEntries();
    const ranked = merged
      .filter((entry) => (isNotesSort ? entry.notesCount > 0 : entry.solvedCount > 0))
      .sort((a, b) => {
        if (isNotesSort) {
          return (
            b.notesCount - a.notesCount ||
            b.solvedCount - a.solvedCount ||
            b.lastSeenAt - a.lastSeenAt ||
            a.name.localeCompare(b.name, "he")
          );
        }
        return (
          b.solvedCount - a.solvedCount ||
          b.notesCount - a.notesCount ||
          b.lastSeenAt - a.lastSeenAt ||
          a.name.localeCompare(b.name, "he")
        );
      });

    const myIndex = ranked.findIndex((e) => e.userId === userIdentity.userId);
    const myRank = myIndex >= 0 ? myIndex + 1 : null;
    const myMedal = myRank ? getMedalForRank(myRank) : null;
    const myEntry = myIndex >= 0 ? ranked[myIndex] : null;
    const mySolvedDisplay = myEntry ? myEntry.solvedCount : localSolved;
    const myNotesDisplay = myEntry ? myEntry.notesCount : localNotes;

    if (myStripEl) {
      let rankBadgeText = "";
      if (myMedal) {
        rankBadgeText = `${myMedal.emoji} ${myMedal.label} מתוך ${ranked.length}`;
      } else if (myRank) {
        rankBadgeText = `מקום #${myRank} מתוך ${ranked.length}`;
      } else {
        rankBadgeText = isNotesSort
          ? "כתוב הערה ראשונה כדי להיכנס לדירוג"
          : "פתור שאלה ראשונה כדי להיכנס לדירוג";
      }
      myStripEl.innerHTML = `
        <div class="lb-my-identity">
          <span class="lb-my-emoji" aria-hidden="true">${escapeHtml(userIdentity.emoji)}</span>
          <div class="lb-my-text">
            <div class="lb-my-name-row">
              <strong>${escapeHtml(userIdentity.name)}</strong>
              <span class="lb-me-badge">את/ה</span>
            </div>
            <span class="lb-my-rank-pill tabular-text${myMedal ? ` ${myMedal.cls}` : ""}">${escapeHtml(rankBadgeText)}</span>
          </div>
        </div>
        <div class="lb-my-metrics tabular-text">
          <div class="lb-my-metric${!isNotesSort ? " is-primary" : ""}">
            <span class="lb-my-metric-val">${mySolvedDisplay}</span>
            <span class="lb-my-metric-lbl">תשובות</span>
          </div>
          <div class="lb-my-metric-divider" aria-hidden="true"></div>
          <div class="lb-my-metric${isNotesSort ? " is-primary" : ""}">
            <span class="lb-my-metric-val">${myNotesDisplay}</span>
            <span class="lb-my-metric-lbl">הערות</span>
          </div>
        </div>
      `;
    }

    if (jumpMeBtn) {
      jumpMeBtn.classList.toggle("hidden", !myRank || ranked.length <= 5);
    }

    // Top 3 Podium
    const topThree = ranked.slice(0, 3);
    if (podiumEl) {
      if (topThree.length === 0) {
        podiumEl.classList.add("hidden");
        podiumEl.innerHTML = "";
      } else {
        podiumEl.classList.remove("hidden");
        podiumEl.innerHTML = topThree
          .map((entry, idx) => {
            const rank = idx + 1;
            const medal = getMedalForRank(rank);
            const isMe = entry.userId === userIdentity.userId;
            const primaryValue = isNotesSort ? entry.notesCount : entry.solvedCount;
            const primaryUnit = isNotesSort ? (primaryValue === 1 ? "הערה" : "הערות") : (primaryValue === 1 ? "תשובה" : "תשובות");
            const secondaryText = isNotesSort
              ? `${entry.solvedCount} תשובות`
              : `${entry.notesCount} הערות · ${Math.round((entry.solvedCount / totalQuestions) * 100)}% מהבנק`;
            const pct = Math.min(100, Math.round((entry.solvedCount / totalQuestions) * 100));

            return `
              <article class="podium-card podium-slot-${rank} ${medal.cls}${isMe ? " is-me" : ""}">
                <div class="podium-top">
                  <span class="podium-medal-badge ${medal.cls}">
                    <span class="podium-medal-emoji" aria-hidden="true">${medal.emoji}</span>
                    <span>${medal.label}</span>
                  </span>
                  ${entry.isOnline ? `<span class="lb-online-tag" title="פעיל/ה עכשיו"><span class="online-user-dot" aria-hidden="true"></span>מחובר/ת</span>` : ""}
                </div>
                <div class="podium-user">
                  <span class="podium-user-emoji" aria-hidden="true">${escapeHtml(entry.emoji)}</span>
                  <div class="podium-user-names">
                    <div class="podium-user-name-line">
                      <strong>${escapeHtml(entry.name)}</strong>
                      ${isMe ? `<span class="lb-me-badge">את/ה</span>` : ""}
                    </div>
                  </div>
                </div>
                <div class="podium-score-block tabular-text">
                  <div class="podium-score-main">
                    <span class="podium-score-num">${primaryValue}</span>
                    <span class="podium-score-unit">${primaryUnit}</span>
                  </div>
                  <div class="podium-score-sub">${escapeHtml(secondaryText)}</div>
                  ${!isNotesSort ? `<div class="lb-mini-bar-bg" aria-hidden="true"><div class="lb-mini-bar-fill" style="width:${pct}%"></div></div>` : ""}
                </div>
              </article>
            `;
          })
          .join("");
      }
    }

    if (listTitleEl) {
      listTitleEl.textContent = isNotesSort ? "דירוג לפי תרומת הערות" : "דירוג לפי שאלות שנפתרו";
    }
    if (totalMetaEl) {
      totalMetaEl.textContent = ranked.length > 0 ? `${ranked.length} משתתפים בדירוג` : "";
    }

    if (!listMountEl) return;

    if (ranked.length === 0) {
      listMountEl.innerHTML = `
        <div class="lb-empty-state">
          <p class="muted">${isNotesSort ? "עדיין לא פורסמו הערות בדירוג." : "עדיין אין שאלות פתורות בדירוג."}</p>
          <button type="button" class="btn-primary btn-sm" id="btnLbGoPractice">📖 עבור לתרגול</button>
        </div>
      `;
      el("btnLbGoPractice")?.addEventListener("click", () => switchMode("practice"));
      return;
    }

    const rowsHtml = ranked
      .map((entry, idx) => {
        const rank = idx + 1;
        const medal = getMedalForRank(rank);
        const isMe = entry.userId === userIdentity.userId;
        const pct = Math.min(100, Math.round((entry.solvedCount / totalQuestions) * 100));
        const rankCell = medal
          ? `<span class="lb-rank-medal" title="${medal.label}" aria-label="${medal.label}">${medal.emoji}</span>`
          : `<span class="lb-rank-num tabular-text">${rank}</span>`;

        return `
          <tr class="lb-row${isMe ? " is-me" : ""}${medal ? ` ${medal.cls}` : ""}"${isMe ? ' id="lbMyRow"' : ""}>
            <td class="lb-col-rank">${rankCell}</td>
            <td class="lb-col-user">
              <div class="lb-user-cell">
                <span class="lb-user-emoji" aria-hidden="true">${escapeHtml(entry.emoji)}</span>
                <div class="lb-user-info">
                  <span class="lb-user-name">${escapeHtml(entry.name)}</span>
                  ${isMe ? `<span class="lb-me-badge">את/ה</span>` : ""}
                  ${entry.isOnline ? `<span class="online-user-dot" title="פעיל/ה עכשיו" aria-label="מחובר/ת עכשיו"></span>` : ""}
                </div>
              </div>
            </td>
            <td class="lb-col-metric tabular-text${!isNotesSort ? " is-sorted-col" : ""}">
              <div class="lb-metric-cell">
                <strong>${entry.solvedCount}</strong>
                <span class="lb-metric-sub">${pct}%</span>
              </div>
            </td>
            <td class="lb-col-metric tabular-text${isNotesSort ? " is-sorted-col" : ""}">
              <strong>${entry.notesCount}</strong>
            </td>
          </tr>
        `;
      })
      .join("");

    listMountEl.innerHTML = `
      <div class="lb-table-scroll">
        <table class="lb-table">
          <thead>
            <tr>
              <th class="lb-col-rank">דירוג</th>
              <th class="lb-col-user">משתתף</th>
              <th class="lb-col-metric${!isNotesSort ? " is-sorted-col" : ""}">📝 תשובות</th>
              <th class="lb-col-metric${isNotesSort ? " is-sorted-col" : ""}">💬 הערות</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;
  }

  // Crowd Wisdom ("חכמת ההמונים")
  function loadWisdomPrefs() {
    try {
      const raw = localStorage.getItem(WISDOM_PREFS_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  const savedWisdomPrefs = loadWisdomPrefs();
  const wisdomState = {
    exams: new Set(), // empty = all exams
    subjects: new Set(), // empty = all subjects
    search: "",
    groupOrder: savedWisdomPrefs.groupOrder === "subject_year" ? "subject_year" : "year_subject",
    correctOnly: Boolean(savedWisdomPrefs.correctOnly),
    mergePathology: Boolean(savedWisdomPrefs.mergePathology),
    renderLimit: WISDOM_RENDER_CHUNK,
    refreshing: false,
  };

  function saveWisdomPrefs() {
    try {
      localStorage.setItem(
        WISDOM_PREFS_KEY,
        JSON.stringify({
          groupOrder: wisdomState.groupOrder,
          correctOnly: Boolean(wisdomState.correctOnly),
          mergePathology: Boolean(wisdomState.mergePathology),
        })
      );
    } catch {}
  }

  function getWisdomSubject(q, mergePathology = wisdomState.mergePathology) {
    if (!q) return "";
    return mergePathology ? (q.baseSubject || q.subject || "") : (q.subject || "");
  }

  function getWisdomNotedQuestionsPool() {
    return QUESTIONS.filter((q) => getQuestionCommunityNotesList(q.id).length > 0);
  }

  function getWisdomMatchingQuestions(pool = null) {
    const base = Array.isArray(pool) ? pool : getWisdomNotedQuestionsPool();
    const term = String(wisdomState.search || "").trim().toLowerCase();
    return base.filter((q) => {
      if (wisdomState.exams.size > 0 && !wisdomState.exams.has(q.exam)) return false;
      const subj = getWisdomSubject(q, wisdomState.mergePathology);
      if (wisdomState.subjects.size > 0 && !wisdomState.subjects.has(subj)) return false;

      if (term) {
        const notesList = getQuestionCommunityNotesList(q.id);
        const commText = notesList
          .map((n) => {
            const reps = getNoteRepliesList(q.id, n.userId)
              .map((r) => `${r.emoji} ${r.author} ${r.text}`)
              .join(" ");
            return `${n.emoji} ${n.author} ${n.text} ${reps}`;
          })
          .join(" ");
        const hay = (
          (q.stem || "") + " " +
          (q.options || []).map((o) => o.text || "").join(" ") + " " +
          (q.appealNote || "") + " " +
          (q.explanation || "") + " " +
          (q.topic || "") + " " +
          (q.exam || "") + " " +
          (q.subject || "") + " " +
          (q.baseSubject || "") + " " +
          commText
        ).toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
  }

  function groupWisdomQuestions(
    questions,
    groupOrder = wisdomState.groupOrder,
    mergePathology = wisdomState.mergePathology
  ) {
    const examOrderMap = new Map(EXAMS.map((ex, idx) => [ex.name, idx]));
    const compareExams = (a, b) => {
      const ia = examOrderMap.has(a) ? examOrderMap.get(a) : Number.MAX_SAFE_INTEGER;
      const ib = examOrderMap.has(b) ? examOrderMap.get(b) : Number.MAX_SAFE_INTEGER;
      if (ia !== ib) return ia - ib;
      return String(a).localeCompare(String(b), "he");
    };
    const compareSubjects = (a, b) => String(a).localeCompare(String(b), "he");
    const compareQNum = (a, b) => (Number(a.num) || 0) - (Number(b.num) || 0);

    const byOuter = new Map();
    for (const q of questions || []) {
      const examKey = q.exam || "";
      const subjKey = getWisdomSubject(q, mergePathology);
      const outerKey = groupOrder === "subject_year" ? subjKey : examKey;
      const innerKey = groupOrder === "subject_year" ? examKey : subjKey;
      if (!byOuter.has(outerKey)) byOuter.set(outerKey, new Map());
      const byInner = byOuter.get(outerKey);
      if (!byInner.has(innerKey)) byInner.set(innerKey, []);
      byInner.get(innerKey).push(q);
    }

    const outerKeys = Array.from(byOuter.keys()).sort(
      groupOrder === "subject_year" ? compareSubjects : compareExams
    );

    return outerKeys.map((outerKey) => {
      const byInner = byOuter.get(outerKey);
      const innerKeys = Array.from(byInner.keys()).sort(
        groupOrder === "subject_year" ? compareExams : compareSubjects
      );
      let totalQuestions = 0;
      let totalNotes = 0;
      let totalReplies = 0;

      const subgroups = innerKeys.map((innerKey) => {
        const list = byInner.get(innerKey).slice().sort(compareQNum);
        let subNotes = 0;
        let subReplies = 0;
        for (const q of list) {
          subNotes += getQuestionCommunityNotesList(q.id).length;
          subReplies += getQuestionRepliesCount(q.id);
        }
        totalQuestions += list.length;
        totalNotes += subNotes;
        totalReplies += subReplies;
        return {
          key: innerKey,
          kind: groupOrder === "subject_year" ? "exam" : "subject",
          label: groupOrder === "subject_year" ? innerKey : formatSubject(innerKey),
          questions: list,
          totalNotes: subNotes,
          totalReplies: subReplies,
        };
      });

      return {
        key: outerKey,
        kind: groupOrder === "subject_year" ? "subject" : "exam",
        label: groupOrder === "subject_year" ? formatSubject(outerKey) : outerKey,
        totalQuestions,
        totalNotes,
        totalReplies,
        subgroups,
      };
    });
  }

  function appendHighlightedText(parentEl, rawText, rawTerm) {
    if (!parentEl) return;
    const text = typeof rawText === "string" ? rawText : String(rawText || "");
    const term = String(rawTerm || "").trim();
    parentEl.textContent = "";
    if (!term || !text) {
      parentEl.textContent = text;
      return;
    }
    const lowerText = text.toLowerCase();
    const lowerTerm = term.toLowerCase();
    const termLen = lowerTerm.length;
    let cursor = 0;
    let hit = lowerText.indexOf(lowerTerm, cursor);
    if (hit < 0) {
      parentEl.textContent = text;
      return;
    }
    const frag = document.createDocumentFragment();
    while (hit >= 0) {
      if (hit > cursor) {
        frag.appendChild(document.createTextNode(text.slice(cursor, hit)));
      }
      const mark = document.createElement("mark");
      mark.className = "wisdom-search-hit";
      mark.textContent = text.slice(hit, hit + termLen);
      frag.appendChild(mark);
      cursor = hit + termLen;
      hit = lowerText.indexOf(lowerTerm, cursor);
    }
    if (cursor < text.length) {
      frag.appendChild(document.createTextNode(text.slice(cursor)));
    }
    parentEl.appendChild(frag);
  }

  function jumpToQuestionInPractice(qId) {
    const q = Q_MAP.get(qId);
    if (!q) return;
    lastQIdByMode.practice = qId;
    switchMode("practice", { persist: true, fromUser: true });
    if (!filteredList.some((item) => item.id === qId)) {
      filters.exams.clear();
      filters.subjects.clear();
      filters.statuses.clear();
      filters.search = "";
      if (el("searchInput")) el("searchInput").value = "";
      el("clearSearchBtn")?.classList.add("hidden");
      renderFilterChips();
      applyFilters(qId);
      persistStudySession();
    } else {
      applyFilters(qId, { preserveShuffle: true });
      persistStudySession();
    }
    requestAnimationFrame(() => {
      el("questionCard")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function createWisdomNoteCardEl(q, n) {
    const repliesTree = getNoteRepliesTree(q.id, n.userId);
    const card = document.createElement("div");
    card.className = "community-note-card" + (n.isMine ? " is-mine" : "");

    const head = document.createElement("div");
    head.className = "community-note-head";

    const authorSpan = document.createElement("span");
    authorSpan.className = "community-note-author";
    authorSpan.textContent = `${n.emoji} ${n.author}`;
    if (n.isMine) {
      const mineBadge = document.createElement("span");
      mineBadge.className = "community-note-mine-badge";
      mineBadge.textContent = "שלי";
      authorSpan.appendChild(mineBadge);
    }

    const headActions = document.createElement("div");
    headActions.className = "community-note-head-actions";

    const timeSpan = document.createElement("span");
    timeSpan.className = "community-note-time";
    timeSpan.textContent = formatNoteTime(n.updatedAt);
    headActions.appendChild(timeSpan);

    const replyBtn = document.createElement("button");
    replyBtn.type = "button";
    replyBtn.className = "note-card-action-btn";
    replyBtn.title = "הגב להערה זו";
    replyBtn.textContent = "💬 הגב";
    replyBtn.onclick = () => openReplyComposer(q.id, n.userId, null, `${n.emoji} ${n.author}`);
    headActions.appendChild(replyBtn);

    if (n.isMine) {
      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "note-card-action-btn";
      editBtn.title = "ערוך את ההערה שלי";
      editBtn.textContent = "✏️ ערוך";
      editBtn.onclick = () => startEditMyNote(q.id);

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "note-card-action-btn danger";
      delBtn.title = "מחק את ההערה שלי";
      delBtn.textContent = "🗑️ מחק";
      delBtn.onclick = () => deleteMyNote(q.id);

      headActions.append(editBtn, delBtn);
    } else if (canModerate()) {
      const adminDelBtn = document.createElement("button");
      adminDelBtn.type = "button";
      adminDelBtn.className = "note-card-action-btn danger admin-del";
      adminDelBtn.title = isFullAdmin() ? "מחק הערה כמנהל" : "מחק הערה כמפקח";
      adminDelBtn.textContent = "🗑️ הסר";
      adminDelBtn.onclick = () => adminDeleteNote(q.id, n.userId);
      headActions.appendChild(adminDelBtn);
    }

    head.append(authorSpan, headActions);

    const textDiv = document.createElement("div");
    textDiv.className = "community-note-text";
    textDiv.dir = "auto";
    appendHighlightedText(textDiv, n.text, wisdomState.search);

    card.append(head);
    if (n.text && n.text.trim()) {
      card.appendChild(textDiv);
    }
    const wisdomImgsGrid = createNoteImagesGridEl(n.images, `תמונה בהערה של ${n.author}`);
    if (wisdomImgsGrid) {
      card.appendChild(wisdomImgsGrid);
    }

    const isReplyingDirectlyToNote =
      activeReplyComposer &&
      activeReplyComposer.qId === q.id &&
      activeReplyComposer.noteUserId === n.userId &&
      !activeReplyComposer.parentReplyId &&
      !activeReplyComposer.editReplyId;

    if (repliesTree.length > 0 || isReplyingDirectlyToNote) {
      const repliesWrap = document.createElement("div");
      repliesWrap.className = "note-replies-list";

      repliesTree.forEach((r) => {
        const isEditingThisReply =
          activeReplyComposer &&
          activeReplyComposer.qId === q.id &&
          activeReplyComposer.noteUserId === n.userId &&
          activeReplyComposer.editReplyId === r.replyId;

        if (isEditingThisReply) {
          repliesWrap.appendChild(createInlineReplyEditorEl(activeReplyComposer));
          return;
        }

        const rCard = document.createElement("div");
        rCard.className =
          "note-reply-card" +
          (r.depth > 0 ? " is-nested" : "") +
          (r.isMine ? " is-mine" : "");

        const rHead = document.createElement("div");
        rHead.className = "note-reply-head";

        const rAuthor = document.createElement("span");
        rAuthor.className = "note-reply-author";
        rAuthor.textContent = `${r.emoji} ${r.author}`;
        if (r.isMine) {
          const rMineBadge = document.createElement("span");
          rMineBadge.className = "community-note-mine-badge";
          rMineBadge.textContent = "שלי";
          rAuthor.appendChild(rMineBadge);
        }
        if (r.parentReplyId && r.effectiveReplyToAuthor) {
          const ctxSpan = document.createElement("span");
          ctxSpan.className = "note-reply-context";
          ctxSpan.textContent = `↩️ בתגובה ל-${r.effectiveReplyToAuthor}`;
          rAuthor.appendChild(ctxSpan);
        }

        const rActions = document.createElement("div");
        rActions.className = "community-note-head-actions";

        const rTime = document.createElement("span");
        rTime.className = "community-note-time";
        rTime.textContent = formatNoteTime(r.updatedAt || r.createdAt);
        rActions.appendChild(rTime);

        const rReplyBtn = document.createElement("button");
        rReplyBtn.type = "button";
        rReplyBtn.className = "note-card-action-btn";
        rReplyBtn.title = "הגב לתגובה זו";
        rReplyBtn.textContent = "💬 הגב";
        rReplyBtn.onclick = () => openReplyComposer(q.id, n.userId, r.replyId, `${r.emoji} ${r.author}`);
        rActions.appendChild(rReplyBtn);

        if (r.isMine) {
          const rEditBtn = document.createElement("button");
          rEditBtn.type = "button";
          rEditBtn.className = "note-card-action-btn";
          rEditBtn.title = "ערוך תגובה";
          rEditBtn.textContent = "✏️ ערוך";
          rEditBtn.onclick = () => openEditReplyComposer(q.id, n.userId, r);

          const rDelBtn = document.createElement("button");
          rDelBtn.type = "button";
          rDelBtn.className = "note-card-action-btn danger";
          rDelBtn.title = "מחק תגובה";
          rDelBtn.textContent = "🗑️ מחק";
          rDelBtn.onclick = () => deleteMyNoteReply(q.id, n.userId, r.replyId);

          rActions.append(rEditBtn, rDelBtn);
        } else if (canModerate()) {
          const rAdminDel = document.createElement("button");
          rAdminDel.type = "button";
          rAdminDel.className = "note-card-action-btn danger admin-del";
          rAdminDel.title = isFullAdmin() ? "מחק תגובה כמנהל" : "מחק תגובה כמפקח";
          rAdminDel.textContent = "🗑️ הסר";
          rAdminDel.onclick = () => adminDeleteNoteReply(q.id, n.userId, r.replyId);
          rActions.appendChild(rAdminDel);
        }

        rHead.append(rAuthor, rActions);

        const rText = document.createElement("div");
        rText.className = "note-reply-text";
        rText.dir = "auto";
        appendHighlightedText(rText, r.text, wisdomState.search);

        rCard.append(rHead, rText);
        repliesWrap.appendChild(rCard);

        const isReplyingToThisReply =
          activeReplyComposer &&
          activeReplyComposer.qId === q.id &&
          activeReplyComposer.noteUserId === n.userId &&
          activeReplyComposer.parentReplyId === r.replyId &&
          !activeReplyComposer.editReplyId;
        if (isReplyingToThisReply) {
          repliesWrap.appendChild(createInlineReplyEditorEl(activeReplyComposer));
        }
      });

      if (isReplyingDirectlyToNote) {
        repliesWrap.appendChild(createInlineReplyEditorEl(activeReplyComposer));
      }
      card.appendChild(repliesWrap);
    }

    return card;
  }

  function renderWisdomNotesCellInto(notesCell, q) {
    if (!notesCell || !q) return;
    notesCell.innerHTML = "";
    const notesList = getQuestionCommunityNotesList(q.id);

    const listWrap = document.createElement("div");
    listWrap.className = "wisdom-notes-list";
    notesList.forEach((n) => {
      listWrap.appendChild(createWisdomNoteCardEl(q, n));
    });
    notesCell.appendChild(listWrap);

    const isEditingMine = editingNoteQIds.has(q.id);
    if (isEditingMine) {
      const editor = document.createElement("div");
      editor.className = "wisdom-my-note-editor";

      const edHead = document.createElement("div");
      edHead.className = "note-reply-editor-head";
      const edTitle = document.createElement("span");
      edTitle.textContent = communityNotes[q.id]?.[userIdentity.userId]?.text
        ? `✏️ עריכת ההערה שלי בתור ${userIdentity.emoji} ${userIdentity.name}`
        : `📝 הוספת הערה משלי בתור ${userIdentity.emoji} ${userIdentity.name}`;
      const cancelBtn = document.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "link-btn";
      cancelBtn.textContent = "ביטול";
      cancelBtn.onclick = () => cancelEditMyNote(q.id);
      edHead.append(edTitle, cancelBtn);

      const ta = document.createElement("textarea");
      ta.className = "wisdom-note-textarea";
      ta.rows = 3;
      ta.placeholder = "כתוב הערה משלך או הדבק תמונה (Ctrl+V)... (Enter לשליחה, Shift+Enter לשורה חדשה)";
      ta.value = noteDrafts[q.id] ?? (communityNotes[q.id]?.[userIdentity.userId]?.text || "");
      ta.addEventListener("input", () => {
        noteDrafts[q.id] = ta.value;
      });
      ta.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          cancelEditMyNote(q.id);
          return;
        }
        if ((e.key === "Enter" || e.code === "Enter" || e.code === "NumpadEnter") && !e.shiftKey && !e.isComposing) {
          e.preventDefault();
          submitNoteFor(q, ta);
        }
      });

      const draftStrip = document.createElement("div");
      draftStrip.className = "note-draft-images-strip hidden";
      const refreshWisdomStrip = () => renderNoteDraftImagesStrip(draftStrip, q.id, refreshWisdomStrip);
      refreshWisdomStrip();

      ta.addEventListener("paste", (e) => {
        const items = e.clipboardData?.items;
        if (!items) return;
        const imageFiles = [];
        for (const item of items) {
          if (item.kind === "file" && String(item.type || "").startsWith("image/")) {
            const f = item.getAsFile();
            if (f) imageFiles.push(f);
          }
        }
        if (imageFiles.length > 0) {
          e.preventDefault();
          addFilesToNoteDraft(q.id, imageFiles, refreshWisdomStrip);
        }
      });

      editor.addEventListener("dragover", (e) => {
        if (e.dataTransfer?.types && Array.from(e.dataTransfer.types).includes("Files")) {
          e.preventDefault();
          editor.classList.add("is-drag-over");
        }
      });
      editor.addEventListener("dragleave", (e) => {
        if (!editor.contains(e.relatedTarget)) {
          editor.classList.remove("is-drag-over");
        }
      });
      editor.addEventListener("drop", (e) => {
        editor.classList.remove("is-drag-over");
        const files = e.dataTransfer?.files;
        if (!files || files.length === 0) return;
        const hasImg = Array.from(files).some((f) => String(f.type || "").startsWith("image/"));
        if (!hasImg) return;
        e.preventDefault();
        addFilesToNoteDraft(q.id, files, refreshWisdomStrip);
      });

      const fileInput = document.createElement("input");
      fileInput.type = "file";
      fileInput.accept = "image/*";
      fileInput.multiple = true;
      fileInput.hidden = true;
      fileInput.onchange = () => {
        if (fileInput.files?.length) {
          addFilesToNoteDraft(q.id, fileInput.files, refreshWisdomStrip);
        }
        fileInput.value = "";
      };

      const attachBtn = document.createElement("button");
      attachBtn.type = "button";
      attachBtn.className = "btn-ghost btn-sm note-attach-btn";
      attachBtn.title = "צרף תמונה (או הדבק Ctrl+V / גרור לכאן)";
      attachBtn.setAttribute("aria-label", "צרף תמונה להערה");
      attachBtn.textContent = "📷 צרף תמונה";
      attachBtn.onclick = () => {
        fileInput.value = "";
        fileInput.click();
      };

      const actionsRow = document.createElement("div");
      actionsRow.style.display = "flex";
      actionsRow.style.justifyContent = "space-between";
      actionsRow.style.alignItems = "center";
      actionsRow.style.gap = "6px";
      const saveBtn = document.createElement("button");
      saveBtn.type = "button";
      saveBtn.className = "btn-primary btn-sm";
      saveBtn.textContent = "💾 שמור הערה";
      saveBtn.onclick = () => submitNoteFor(q, ta);
      actionsRow.append(attachBtn, fileInput, saveBtn);

      editor.append(edHead, draftStrip, ta, actionsRow);
      notesCell.appendChild(editor);
    }

    const footerActions = document.createElement("div");
    footerActions.className = "wisdom-notes-footer-actions";

    const hasMyNote = notesList.some((n) => n.isMine);
    if (!hasMyNote && !isEditingMine) {
      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "note-card-action-btn";
      addBtn.textContent = "➕ הוסף הערה משלי";
      addBtn.onclick = () => {
        noteDrafts[q.id] = "";
        editingNoteQIds.add(q.id);
        renderWisdomNotesCellInto(notesCell, q);
        notesCell.querySelector(".wisdom-note-textarea")?.focus();
      };
      footerActions.appendChild(addBtn);
    }

    const openPracticeBtn = document.createElement("button");
    openPracticeBtn.type = "button";
    openPracticeBtn.className = "note-card-action-btn";
    openPracticeBtn.textContent = "↗️ פתח בתרגול";
    openPracticeBtn.title = "פתח שאלה זו במצב תרגול";
    openPracticeBtn.onclick = () => jumpToQuestionInPractice(q.id);
    footerActions.appendChild(openPracticeBtn);

    notesCell.appendChild(footerActions);
  }

  function createWisdomRowElement(q) {
    const row = document.createElement("article");
    row.className = "wisdom-row";
    row.dataset.wisdomQid = q.id;

    // Right column (Question + Answer)
    const qCell = document.createElement("div");
    qCell.className = "wisdom-cell-question";

    const metaRow = document.createElement("div");
    metaRow.className = "wisdom-q-meta";

    const examBtn = document.createElement("button");
    examBtn.type = "button";
    examBtn.className = "q-badge exam-badge wisdom-jump-q-btn" + (q.exam === PRACTICE_EXAM_NAME ? " practice-badge" : "");
    examBtn.textContent = `${q.exam} · שאלה ${q.num}`;
    examBtn.title = "פתח שאלה זו במצב תרגול";
    examBtn.onclick = () => jumpToQuestionInPractice(q.id);
    metaRow.appendChild(examBtn);

    const subjBadge = document.createElement("span");
    subjBadge.className = "q-badge subject-badge";
    subjBadge.textContent = formatSubject(getWisdomSubject(q));
    metaRow.appendChild(subjBadge);

    if ((Array.isArray(q.correct) && q.correct.length > 1) || q.allAccepted) {
      const appealBadge = document.createElement("span");
      appealBadge.className = "q-badge appeal-badge";
      appealBadge.textContent = "⚖️ שאלת ערעור";
      metaRow.appendChild(appealBadge);
    }

    if (q.pdf) {
      const pdfLink = document.createElement("a");
      pdfLink.className = "pdf-link";
      const encodedPdf = encodeURI(q.pdf);
      pdfLink.href = q.pdfPage ? `${encodedPdf}#page=${q.pdfPage}` : encodedPdf;
      pdfLink.target = "_blank";
      pdfLink.rel = "noopener noreferrer";
      pdfLink.textContent = q.pdfPage ? `📖 עמ׳ ${q.pdfPage} במבחן` : "📖 קובץ המבחן";
      metaRow.appendChild(pdfLink);
    }

    qCell.appendChild(metaRow);

    const stemEl = document.createElement("div");
    stemEl.className = "wisdom-q-stem";
    stemEl.dir = "auto";
    appendHighlightedText(stemEl, q.stem, wisdomState.search);
    qCell.appendChild(stemEl);

    if (Array.isArray(q.images) && q.images.length > 0) {
      const imgsWrap = document.createElement("div");
      imgsWrap.className = "wisdom-q-images";
      q.images.forEach((src, idx) => {
        const box = document.createElement("div");
        box.className = "q-image-wrap";
        const img = document.createElement("img");
        img.src = src;
        img.loading = "lazy";
        img.decoding = "async";
        img.alt = `תמונה ${idx + 1} לשאלה ${q.num}`;
        const hint = document.createElement("button");
        hint.type = "button";
        hint.className = "q-image-hint";
        hint.textContent = "🔍 לחץ לזום";
        const imgLabel = `${q.exam} · שאלה ${q.num}`;
        box.append(img, hint);
        box.onclick = () => {
          hint.focus({ preventScroll: true });
          openLightbox(src, imgLabel);
        };
        imgsWrap.appendChild(box);
      });
      qCell.appendChild(imgsWrap);
    }

    const optionsWrap = document.createElement("div");
    optionsWrap.className = "wisdom-q-options";
    const opts = Array.isArray(q.options) ? q.options : [];
    const hasDefinedCorrect = Boolean(q.allAccepted || (Array.isArray(q.correct) && q.correct.length > 0));
    opts.forEach((opt, idx) => {
      const isCorrect = Boolean(q.allAccepted || (Array.isArray(q.correct) && q.correct.includes(idx)));
      if (wisdomState.correctOnly && hasDefinedCorrect && !isCorrect) return;

      const optEl = document.createElement("div");
      optEl.className = "wisdom-option" + (isCorrect ? " is-correct" : "");

      const letterSpan = document.createElement("span");
      letterSpan.className = "wisdom-option-letter";
      letterSpan.textContent = `${HEBREW_LETTERS[idx] || String(idx + 1)}.`;

      const textSpan = document.createElement("span");
      textSpan.className = "wisdom-option-text";
      textSpan.dir = "auto";
      appendHighlightedText(textSpan, opt?.text || "", wisdomState.search);

      optEl.append(letterSpan, textSpan);

      if (isCorrect) {
        const pill = document.createElement("span");
        pill.className = "wisdom-correct-pill";
        pill.textContent = q.aiAnswers ? "✓ נכונה (נקבעה ע״י AI)" : "✓ נכונה";
        optEl.appendChild(pill);
      }

      optionsWrap.appendChild(optEl);
    });
    qCell.appendChild(optionsWrap);

    if (q.allAccepted) {
      const appealBox = document.createElement("div");
      appealBox.className = "appeal-note";
      appealBox.textContent = "⚖️ הערת ערעור: כל התשובות התקבלו בשאלה זו.";
      qCell.appendChild(appealBox);
    } else if (q.appealNote) {
      const appealBox = document.createElement("div");
      appealBox.className = "appeal-note";
      appendHighlightedText(appealBox, `⚖️ הערת ערעור: ${q.appealNote}`, wisdomState.search);
      qCell.appendChild(appealBox);
    }

    // Left column (Community Notes + Replies)
    const notesCell = document.createElement("div");
    notesCell.className = "wisdom-cell-notes";
    renderWisdomNotesCellInto(notesCell, q);

    row.append(qCell, notesCell);
    return row;
  }

  function updateWisdomStatsText(matching) {
    const metaEl = el("wisdomStatsMeta");
    if (!metaEl) return;
    let totalNotes = 0;
    let totalReplies = 0;
    for (const q of matching) {
      totalNotes += getQuestionCommunityNotesList(q.id).length;
      totalReplies += getQuestionRepliesCount(q.id);
    }
    metaEl.textContent = totalReplies > 0
      ? `מציג ${matching.length} שאלות · ${totalNotes} הערות · ${totalReplies} תגובות`
      : `מציג ${matching.length} שאלות · ${totalNotes} הערות`;
  }

  function renderWisdomFilterChips(notedPool) {
    const examCounts = new Map();
    const subjCounts = new Map();
    for (const q of notedPool) {
      examCounts.set(q.exam, (examCounts.get(q.exam) || 0) + 1);
      const s = getWisdomSubject(q, wisdomState.mergePathology);
      subjCounts.set(s, (subjCounts.get(s) || 0) + 1);
    }

    const examWrap = el("wisdomExamChips");
    if (examWrap) {
      examWrap.innerHTML = "";
      EXAMS.forEach((ex) => {
        const count = examCounts.get(ex.name) || 0;
        const isSelected = wisdomState.exams.has(ex.name);
        if (count === 0 && !isSelected) return;
        const isPractice = ex.name === PRACTICE_EXAM_NAME;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className =
          "chip" +
          (isPractice ? " chip-practice" : "") +
          (isSelected ? " active" : "") +
          (count === 0 ? " chip-empty" : "");
        btn.textContent = `${ex.name} (${count})`;
        btn.onclick = () => {
          if (wisdomState.exams.has(ex.name)) wisdomState.exams.delete(ex.name);
          else wisdomState.exams.add(ex.name);
          wisdomState.renderLimit = WISDOM_RENDER_CHUNK;
          renderWisdomView();
        };
        examWrap.appendChild(btn);
      });
    }

    const subjWrap = el("wisdomSubjectChips");
    if (subjWrap) {
      subjWrap.innerHTML = "";
      const subjKeys = new Set([...subjCounts.keys(), ...wisdomState.subjects]);
      const sortedSubjs = Array.from(subjKeys).sort((a, b) => String(a).localeCompare(String(b), "he"));
      sortedSubjs.forEach((subj) => {
        const count = subjCounts.get(subj) || 0;
        const isSelected = wisdomState.subjects.has(subj);
        if (count === 0 && !isSelected) return;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chip" + (isSelected ? " active" : "") + (count === 0 ? " chip-empty" : "");
        btn.textContent = `${formatSubject(subj)} (${count})`;
        btn.onclick = () => {
          if (wisdomState.subjects.has(subj)) wisdomState.subjects.delete(subj);
          else wisdomState.subjects.add(subj);
          wisdomState.renderLimit = WISDOM_RENDER_CHUNK;
          renderWisdomView();
        };
        subjWrap.appendChild(btn);
      });
    }

    const hasAnyFilter =
      wisdomState.exams.size > 0 ||
      wisdomState.subjects.size > 0 ||
      Boolean(wisdomState.search.trim());
    el("btnWisdomResetFilters")?.classList.toggle("hidden", !hasAnyFilter);
  }

  function refreshWisdomNotesUI(qId = null, preserveFocus = true) {
    if (currentMode !== "wisdom") return;
    const mountEl = el("wisdomSectionsMount");
    if (!mountEl) return;

    if (qId) {
      const notesList = getQuestionCommunityNotesList(qId);
      const row = Array.from(mountEl.querySelectorAll(".wisdom-row")).find(
        (r) => r.dataset.wisdomQid === qId
      );
      const q = Q_MAP.get(qId);
      if (row && q && notesList.length > 0) {
        const notesCell = row.querySelector(".wisdom-cell-notes");
        if (notesCell) {
          renderWisdomNotesCellInto(notesCell, q);
          updateWisdomStatsText(getWisdomMatchingQuestions());
          return;
        }
      }
      renderWisdomView({ preserveScroll: true });
      return;
    }

    const active = document.activeElement;
    if (
      preserveFocus &&
      active &&
      el("wisdomView")?.contains(active) &&
      (active.classList.contains("note-reply-textarea") || active.classList.contains("wisdom-note-textarea"))
    ) {
      return;
    }
    renderWisdomView({ preserveScroll: true });
  }

  function renderWisdomView({ preserveScroll = false } = {}) {
    const viewEl = el("wisdomView");
    if (!viewEl) return;

    const prevScrollY = preserveScroll ? window.scrollY : null;

    const searchEl = el("wisdomSearchInput");
    if (searchEl && searchEl.value !== wisdomState.search) {
      searchEl.value = wisdomState.search;
    }
    el("btnClearWisdomSearch")?.classList.toggle("hidden", !wisdomState.search);

    const isSubjectFirst = wisdomState.groupOrder === "subject_year";
    const btnYS = el("btnWisdomOrderYearSubject");
    const btnSY = el("btnWisdomOrderSubjectYear");
    if (btnYS) {
      btnYS.classList.toggle("active", !isSubjectFirst);
      btnYS.setAttribute("aria-selected", isSubjectFirst ? "false" : "true");
    }
    if (btnSY) {
      btnSY.classList.toggle("active", isSubjectFirst);
      btnSY.setAttribute("aria-selected", isSubjectFirst ? "true" : "false");
    }

    const correctToggle = el("wisdomCorrectOnlyToggle");
    if (correctToggle) correctToggle.checked = Boolean(wisdomState.correctOnly);

    const mergeToggle = el("wisdomMergePathologyToggle");
    if (mergeToggle) mergeToggle.checked = Boolean(wisdomState.mergePathology);

    const refreshBtn = el("btnRefreshWisdom");
    if (refreshBtn) {
      refreshBtn.classList.toggle("is-spinning", Boolean(wisdomState.refreshing));
      refreshBtn.disabled = Boolean(wisdomState.refreshing);
    }

    const notedPool = getWisdomNotedQuestionsPool();
    renderWisdomFilterChips(notedPool);

    const matching = getWisdomMatchingQuestions(notedPool);
    updateWisdomStatsText(matching);

    const groups = groupWisdomQuestions(matching, wisdomState.groupOrder, wisdomState.mergePathology);
    const jumpNav = el("wisdomJumpNav");
    const mountEl = el("wisdomSectionsMount");
    if (!mountEl) return;

    if (jumpNav) {
      jumpNav.innerHTML = "";
      if (groups.length > 1) {
        jumpNav.classList.remove("hidden");
        const lbl = document.createElement("span");
        lbl.className = "wisdom-jump-label";
        lbl.textContent = isSubjectFirst ? "קפיצה לנושא:" : "קפיצה לשנה:";
        jumpNav.appendChild(lbl);

        let cumulativeEnd = 0;
        groups.forEach((grp, idx) => {
          cumulativeEnd += grp.totalQuestions;
          const targetLimit = cumulativeEnd;
          const chip = document.createElement("button");
          chip.type = "button";
          chip.className =
            "chip wisdom-jump-chip" +
            (grp.kind === "exam" && grp.key === PRACTICE_EXAM_NAME ? " chip-practice" : "");
          chip.textContent = `${grp.label} (${grp.totalQuestions})`;
          chip.onclick = () => {
            if (wisdomState.renderLimit < targetLimit) {
              wisdomState.renderLimit = targetLimit;
              renderWisdomView({ preserveScroll: false });
            }
            const targetEl = document.getElementById(`wisdom-group-${idx}`);
            targetEl?.scrollIntoView({ behavior: "smooth", block: "start" });
          };
          jumpNav.appendChild(chip);
        });
      } else {
        jumpNav.classList.add("hidden");
      }
    }

    mountEl.innerHTML = "";

    if (matching.length === 0) {
      const emptyCard = document.createElement("div");
      emptyCard.className = "card wisdom-empty-card";
      const h3 = document.createElement("h3");
      const p = document.createElement("p");
      p.className = "muted";

      if (notedPool.length === 0) {
        h3.textContent = "עדיין אין שאלות עם הערות קהילה";
        p.textContent = "ברגע שסטודנטים ישתפו הערות בשאלות, הן יופיעו כאן בצורה מרוכזת.";
        emptyCard.append(h3, p);
      } else {
        h3.textContent = "לא נמצאו שאלות עם הערות התואמות לסינון";
        p.textContent = "נסה לנקות חלק מהמסננים או לשנות את מילת החיפוש.";
        const resetBtn = document.createElement("button");
        resetBtn.type = "button";
        resetBtn.className = "btn-primary btn-sm";
        resetBtn.textContent = "🔄 הצג את כל השאלות עם הערות";
        resetBtn.onclick = () => {
          wisdomState.exams.clear();
          wisdomState.subjects.clear();
          wisdomState.search = "";
          wisdomState.renderLimit = WISDOM_RENDER_CHUNK;
          renderWisdomView();
        };
        emptyCard.append(h3, p, resetBtn);
      }
      mountEl.appendChild(emptyCard);
      return;
    }

    const limit = Math.max(WISDOM_RENDER_CHUNK, Number(wisdomState.renderLimit) || WISDOM_RENDER_CHUNK);
    let renderedCount = 0;

    for (let gIdx = 0; gIdx < groups.length; gIdx++) {
      if (renderedCount >= limit) break;
      const grp = groups[gIdx];

      const groupSection = document.createElement("section");
      groupSection.className = "wisdom-group";
      groupSection.id = `wisdom-group-${gIdx}`;

      const groupHeader = document.createElement("div");
      groupHeader.className = "wisdom-group-header";

      const groupTitle = document.createElement("h3");
      groupTitle.className =
        "wisdom-group-title" +
        (grp.kind === "exam" && grp.key === PRACTICE_EXAM_NAME ? " is-practice" : "");
      groupTitle.textContent = grp.label;

      const groupMeta = document.createElement("span");
      groupMeta.className = "wisdom-group-meta tabular-text";
      groupMeta.textContent = `${grp.totalQuestions} שאלות · ${grp.totalNotes} הערות`;

      groupHeader.append(groupTitle, groupMeta);
      groupSection.appendChild(groupHeader);

      for (const sub of grp.subgroups) {
        if (renderedCount >= limit) break;
        const remaining = limit - renderedCount;
        const slice = sub.questions.slice(0, remaining);
        if (slice.length === 0) continue;

        const subCard = document.createElement("div");
        subCard.className = "card wisdom-subgroup";

        const subHead = document.createElement("div");
        subHead.className = "wisdom-subgroup-header";

        const subTitle = document.createElement("h4");
        subTitle.className = "wisdom-subgroup-title";
        subTitle.textContent = sub.label;

        const subMeta = document.createElement("span");
        subMeta.className = "wisdom-subgroup-meta tabular-text";
        subMeta.textContent =
          slice.length < sub.questions.length
            ? `מוצגות ${slice.length} מתוך ${sub.questions.length} שאלות`
            : `${sub.questions.length} שאלות · ${sub.totalNotes} הערות`;

        subHead.append(subTitle, subMeta);

        const tableEl = document.createElement("div");
        tableEl.className = "wisdom-table";

        const tableHead = document.createElement("div");
        tableHead.className = "wisdom-table-head";
        const thQ = document.createElement("div");
        thQ.className = "wisdom-th wisdom-th-question";
        thQ.textContent = "השאלה והתשובה";
        const thN = document.createElement("div");
        thN.className = "wisdom-th wisdom-th-notes";
        thN.textContent = "הערות הקהילה ותגובות";
        tableHead.append(thQ, thN);
        tableEl.appendChild(tableHead);

        for (const q of slice) {
          tableEl.appendChild(createWisdomRowElement(q));
          renderedCount++;
        }

        subCard.append(subHead, tableEl);
        groupSection.appendChild(subCard);
      }

      mountEl.appendChild(groupSection);
    }

    if (renderedCount < matching.length) {
      const remainingTotal = matching.length - renderedCount;
      const loadMoreBar = document.createElement("div");
      loadMoreBar.className = "card wisdom-load-more-bar";

      const infoSpan = document.createElement("span");
      infoSpan.className = "muted tabular-text";
      infoSpan.textContent = `מוצגות ${renderedCount} מתוך ${matching.length} שאלות`;

      const btnsWrap = document.createElement("div");
      btnsWrap.className = "wisdom-load-more-actions";

      const nextStep = Math.min(WISDOM_RENDER_CHUNK, remainingTotal);
      const btnMore = document.createElement("button");
      btnMore.type = "button";
      btnMore.className = "btn-primary btn-sm";
      btnMore.textContent = `הצג עוד ${nextStep} שאלות`;
      btnMore.onclick = () => {
        wisdomState.renderLimit = renderedCount + WISDOM_RENDER_CHUNK;
        renderWisdomView({ preserveScroll: true });
      };

      const btnAll = document.createElement("button");
      btnAll.type = "button";
      btnAll.className = "btn-secondary btn-sm";
      btnAll.textContent = `הצג הכל (${matching.length})`;
      btnAll.onclick = () => {
        wisdomState.renderLimit = matching.length;
        renderWisdomView({ preserveScroll: true });
      };

      btnsWrap.append(btnMore, btnAll);
      loadMoreBar.append(infoSpan, btnsWrap);
      mountEl.appendChild(loadMoreBar);
    }

    if (prevScrollY !== null) {
      window.scrollTo(0, prevScrollY);
    }
  }

  function openWisdomView() {
    wisdomState.renderLimit = WISDOM_RENDER_CHUNK;
    renderWisdomView();
  }

  // Export Questions & Notes Modal
  const exportState = {
    initialized: false,
    attempts: new Set(), // empty = all; "wrong" | "correct" | "unsolved"
    exams: new Set(), // empty = all
    subjects: new Set(), // empty = all
    extraFilters: new Set(),
    extraMatchMode: "or", // "or" | "and"
    search: "",
    mergePathology: true,
    notesScope: "all", // "all" | "mine" | "none"
    detailLevel: "full", // "full" | "compact" | "notes_only"
    groupBy: "subject", // "none" | "subject" | "year" | "subject_year" | "year_subject" | "correctness"
    format: "md", // "md" | "zip" | "csv" | "json"
    activePreset: null,
  };

  function getExportCtx() {
    return {
      progress,
      userIdentity,
      cloudCommunityLoaded,
      problemTypes: PROBLEM_TYPES,
      getMyNoteText,
      getQuestionCommunityNotesList,
      getNoteRepliesTree,
      getQuestionProblemsList,
    };
  }

  function getExportUniqueSubjects() {
    const set = new Set(
      QUESTIONS.map((q) => (exportState.mergePathology ? (q.baseSubject || q.subject) : q.subject))
    );
    return Array.from(set).sort((a, b) => a.localeCompare(b, "he"));
  }

  function getExportMatchedItems() {
    const exporter = window.MikbatzExport;
    if (!exporter) return [];
    return exporter.filterQuestions(QUESTIONS, exportState, getExportCtx());
  }

  function triggerBlobDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  function buildExportFilenameBase() {
    const dateStr = todayKey();
    if (exportState.detailLevel === "notes_only") {
      return exportState.notesScope === "mine"
        ? `ההערות_שלי_מקבץ_1_${dateStr}`
        : `כל_ההערות_מקבץ_1_${dateStr}`;
    }
    if (exportState.attempts.size === 1 && exportState.attempts.has("wrong")) {
      return `שאלות_שטעיתי_מקבץ_1_${dateStr}`;
    }
    if (exportState.attempts.size === 1 && exportState.attempts.has("correct")) {
      return `שאלות_שצדקתי_מקבץ_1_${dateStr}`;
    }
    return `ייצוא_שאלות_מקבץ_1_${dateStr}`;
  }

  function applyExportPreset(presetId) {
    exportState.activePreset = presetId;
    exportState.exams.clear();
    exportState.subjects.clear();
    exportState.search = "";

    if (presetId === "mistakes_classic") {
      exportState.attempts.clear();
      exportState.extraFilters = new Set(["drill", "starred", "problematic", "with_any_note"]);
      exportState.extraMatchMode = "or";
      exportState.notesScope = "all";
      exportState.detailLevel = "full";
      exportState.groupBy = "subject";
    } else if (presetId === "wrong") {
      exportState.attempts = new Set(["wrong"]);
      exportState.extraFilters.clear();
      exportState.notesScope = "all";
      exportState.detailLevel = "full";
      exportState.groupBy = "subject";
    } else if (presetId === "correct") {
      exportState.attempts = new Set(["correct"]);
      exportState.extraFilters.clear();
      exportState.notesScope = "all";
      exportState.detailLevel = "full";
      exportState.groupBy = "subject";
    } else if (presetId === "my_notes") {
      exportState.attempts.clear();
      exportState.extraFilters = new Set(["with_note"]);
      exportState.extraMatchMode = "or";
      exportState.notesScope = "mine";
      exportState.detailLevel = "notes_only";
      exportState.groupBy = "subject";
    } else if (presetId === "all_notes") {
      exportState.attempts.clear();
      exportState.extraFilters = new Set(["with_any_note"]);
      exportState.extraMatchMode = "or";
      exportState.notesScope = "all";
      exportState.detailLevel = "notes_only";
      exportState.groupBy = "subject";
    } else if (presetId === "from_active") {
      const af = getActiveFilters();
      exportState.exams = new Set(af.exams);
      exportState.mergePathology = Boolean(filters.mergePathology);
      exportState.subjects = new Set(af.subjects);
      exportState.search = af.search || "";
      exportState.attempts.clear();
      exportState.extraFilters.clear();
      exportState.extraMatchMode = "or";
      if (currentMode === "drill") {
        exportState.extraFilters.add("drill");
      } else {
        for (const st of filters.statuses) {
          if (st === "wrong" || st === "unsolved") {
            exportState.attempts.add(st);
          } else {
            exportState.extraFilters.add(st);
          }
        }
      }
    }
    renderExportModalUI();
  }

  function resetExportFilters() {
    exportState.activePreset = null;
    exportState.attempts.clear();
    exportState.exams.clear();
    exportState.subjects.clear();
    exportState.extraFilters.clear();
    exportState.extraMatchMode = "or";
    exportState.search = "";
    exportState.mergePathology = Boolean(filters.mergePathology);
    exportState.notesScope = "all";
    exportState.detailLevel = "full";
    exportState.groupBy = "subject";
    exportState.format = "md";
    renderExportModalUI();
  }

  function renderExportModalUI() {
    if (!el("exportModal")) return;

    if (exportState.detailLevel === "notes_only" && exportState.notesScope === "none") {
      exportState.notesScope = "mine";
    }
    if (exportState.format === "zip" && exportState.groupBy === "none") {
      exportState.groupBy = "subject";
    }

    el("exportPresetChips")?.querySelectorAll(".chip[data-export-preset]").forEach((c) => {
      c.classList.toggle("active", exportState.activePreset === c.dataset.exportPreset);
    });

    el("exportAttemptChips")?.querySelectorAll(".chip[data-export-attempt]").forEach((c) => {
      c.classList.toggle("active", exportState.attempts.has(c.dataset.exportAttempt));
    });

    const mergeToggle = el("exportMergePathologyToggle");
    if (mergeToggle) mergeToggle.checked = exportState.mergePathology;

    // Subject chips with counts
    const subjCounts = new Map();
    for (const q of QUESTIONS) {
      const s = exportState.mergePathology ? (q.baseSubject || q.subject) : q.subject;
      subjCounts.set(s, (subjCounts.get(s) || 0) + 1);
    }
    const subjWrap = el("exportSubjectChips");
    if (subjWrap) {
      subjWrap.innerHTML = "";
      getExportUniqueSubjects().forEach((subj) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chip" + (exportState.subjects.has(subj) ? " active" : "");
        btn.textContent = `${formatSubject(subj)} (${subjCounts.get(subj) || 0})`;
        btn.onclick = () => {
          exportState.activePreset = null;
          if (exportState.subjects.has(subj)) exportState.subjects.delete(subj);
          else exportState.subjects.add(subj);
          renderExportModalUI();
        };
        subjWrap.appendChild(btn);
      });
    }

    // Exam/Year chips with counts
    const examWrap = el("exportExamChips");
    if (examWrap) {
      examWrap.innerHTML = "";
      EXAMS.forEach((ex) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className =
          "chip" +
          (ex.name === PRACTICE_EXAM_NAME ? " chip-practice" : "") +
          (exportState.exams.has(ex.name) ? " active" : "");
        btn.textContent = `${ex.name} (${ex.expectedCount})`;
        btn.onclick = () => {
          exportState.activePreset = null;
          if (exportState.exams.has(ex.name)) exportState.exams.delete(ex.name);
          else exportState.exams.add(ex.name);
          renderExportModalUI();
        };
        examWrap.appendChild(btn);
      });
    }

    el("exportExtraChips")?.querySelectorAll(".chip[data-export-extra]").forEach((c) => {
      c.classList.toggle("active", exportState.extraFilters.has(c.dataset.exportExtra));
    });

    el("exportExtraMatchWrap")?.querySelectorAll(".chip[data-export-match]").forEach((c) => {
      c.classList.toggle("active", exportState.extraMatchMode === c.dataset.exportMatch);
    });

    const searchInput = el("exportSearchInput");
    if (searchInput && searchInput.value !== exportState.search) {
      searchInput.value = exportState.search;
    }
    el("btnClearExportSearch")?.classList.toggle("hidden", !exportState.search);

    el("exportNotesScopeChips")?.querySelectorAll(".chip[data-export-notes]").forEach((c) => {
      const val = c.dataset.exportNotes;
      c.classList.toggle("active", exportState.notesScope === val);
      c.disabled = exportState.detailLevel === "notes_only" && val === "none";
    });

    el("exportDetailChips")?.querySelectorAll(".chip[data-export-detail]").forEach((c) => {
      c.classList.toggle("active", exportState.detailLevel === c.dataset.exportDetail);
    });

    el("exportGroupByChips")?.querySelectorAll(".chip[data-export-group]").forEach((c) => {
      const val = c.dataset.exportGroup;
      c.classList.toggle("active", exportState.groupBy === val);
      c.disabled = exportState.format === "zip" && val === "none";
    });

    el("exportFormatChips")?.querySelectorAll(".chip[data-export-format]").forEach((c) => {
      c.classList.toggle("active", exportState.format === c.dataset.exportFormat);
    });

    // Live match summary
    const matched = getExportMatchedItems();
    const summaryEl = el("exportMatchSummary");
    const metaEl = el("exportMatchMeta");
    const runBtn = el("btnRunExport");
    const obsBtn = el("btnExportToObsidianLocal");

    if (obsBtn) {
      obsBtn.classList.toggle("hidden", !serverOnline);
      obsBtn.disabled = matched.length === 0;
    }
    if (runBtn) {
      runBtn.disabled = matched.length === 0;
      runBtn.textContent = `הורד ${exportState.format.toUpperCase()} (${matched.length})`;
    }

    if (matched.length === 0) {
      if (summaryEl) summaryEl.textContent = "לא נמצאו שאלות התואמות לסינון שנבחר";
      if (metaEl) metaEl.textContent = "נסה להרחיב את השנים, הנושאים או הפילטרים.";
    } else {
      let wrongN = 0;
      let correctN = 0;
      let notesQ = 0;
      let totalNotes = 0;
      for (const item of matched) {
        if (item.attemptStatus === "wrong") wrongN++;
        else if (item.attemptStatus === "correct") correctN++;
        if (item.exportedNotes.length > 0) {
          notesQ++;
          totalNotes += item.exportedNotes.length;
        }
      }
      if (summaryEl) summaryEl.textContent = `נמצאו ${matched.length} שאלות לייצוא`;
      if (metaEl) {
        metaEl.textContent = `${wrongN} טעיתי · ${correctN} צדקתי · ${notesQ} שאלות עם הערות (${totalNotes} הערות)`;
      }
    }
  }

  function openExportModal() {
    if (simState.active) {
      showToast("⏱️ לא ניתן לייצא בזמן סימולציית מבחן פעילה.");
      return;
    }
    if (!exportState.initialized) {
      exportState.mergePathology = Boolean(filters.mergePathology);
      exportState.initialized = true;
    }
    renderExportModalUI();
    el("exportModal")?.classList.remove("hidden");
  }

  function closeExportModal() {
    el("exportModal")?.classList.add("hidden");
  }

  function runExportDownload() {
    const exporter = window.MikbatzExport;
    if (!exporter) return;
    const items = getExportMatchedItems();
    if (items.length === 0) {
      showToast("אין שאלות תואמות לייצוא.");
      return;
    }
    const ctx = getExportCtx();
    const baseName = buildExportFilenameBase();

    if (exportState.format === "zip") {
      const files = exporter.buildSeparatedMarkdownFiles(items, exportState, ctx);
      const zipBytes = exporter.buildZipArchive(files);
      const blob = new Blob([zipBytes], { type: "application/zip" });
      triggerBlobDownload(blob, `${baseName}.zip`);
      showToast(`🗂️ הורד ארכיון ZIP עם ${files.length - 1} קבצים (${items.length} שאלות)!`);
      return;
    }

    if (exportState.format === "csv") {
      const csv = exporter.buildCsvOutput(items, exportState, ctx);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      triggerBlobDownload(blob, `${baseName}.csv`);
      showToast(`📊 הורד קובץ CSV עם ${items.length} שאלות!`);
      return;
    }

    if (exportState.format === "json") {
      const jsonStr = exporter.buildJsonOutput(items, exportState, ctx);
      const blob = new Blob([jsonStr], { type: "application/json;charset=utf-8" });
      triggerBlobDownload(blob, `${baseName}.json`);
      showToast(`🧾 הורד קובץ JSON עם ${items.length} שאלות!`);
      return;
    }

    // Default: single Markdown (.md)
    const md = exporter.buildMarkdownDocument(items, exportState, ctx);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    triggerBlobDownload(blob, `${baseName}.md`);
    showToast(`📥 הורד קובץ Markdown עם ${items.length} שאלות!`);
  }

  async function runExportToObsidianLocal() {
    const exporter = window.MikbatzExport;
    if (!exporter || !serverOnline) return;
    const items = getExportMatchedItems();
    if (items.length === 0) {
      showToast("אין שאלות תואמות לייצוא.");
      return;
    }
    const ctx = getExportCtx();
    const isSeparated = exportState.format === "zip";
    const payload = {
      count: items.length,
      groupBy: exportState.groupBy,
      progress,
      communityNotes,
      communityProblems,
      questionOverrides,
    };
    if (isSeparated) {
      payload.files = exporter.buildSeparatedMarkdownFiles(items, exportState, ctx);
    } else {
      payload.markdown = exporter.buildMarkdownDocument(items, exportState, ctx);
    }
    try {
      const res = await fetch("/api/export-obsidian", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok) {
        showToast(
          isSeparated
            ? `📓 יוצאו ${data.filesCount || payload.files.length} קבצים (${items.length} שאלות) ל-Obsidian!`
            : `📓 יוצאו ${data.count} שאלות למחברת ב-Obsidian!`
        );
        return;
      }
    } catch {}
    showToast("❌ השמירה ל-Obsidian נכשלה, ניתן להוריד ישירות כקובץ.");
  }

  // Mode switching
  function switchMode(mode, { persist = true, fromUser = false } = {}) {
    if (fromUser) hasUserInteractedWithNav = true;
    pendingRetry.clear();
    const prevMode = currentMode;
    if (isStudyMode(currentMode) && currentMode !== mode && !isRestoringSession) {
      recordCurrentModePosition();
    }
    if (mode === "drill" && (prevMode !== "drill" || fromUser)) {
      clearDrillSessionState();
    }

    currentMode = mode;
    notesExpanded = false;
    lastRenderedQId = null;
    hideMarkerFloatingPill();
    document.querySelectorAll("#modeTabs .tab-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.mode === mode);
    });

    const isStudy = isStudyMode(mode);
    el("filterPanel").classList.toggle("hidden", !isStudy);
    el("statusFilterRow")?.classList.toggle("hidden", mode === "drill");
    el("studyView").classList.toggle("hidden", !isStudy);
    el("examView").classList.toggle("hidden", mode !== "exam");
    el("analyticsView").classList.toggle("hidden", mode !== "analytics");
    el("leaderboardView")?.classList.toggle("hidden", mode !== "leaderboard");
    el("wisdomView")?.classList.toggle("hidden", mode !== "wisdom");

    if (isStudy) {
      const activeFilters = getActiveFilters();
      if (el("searchInput")) el("searchInput").value = activeFilters.search;
      el("clearSearchBtn")?.classList.toggle("hidden", !activeFilters.search);
      renderFilterChips();
      const savedQId = lastQIdByMode[mode] || null;
      const savedIdx = Number.isInteger(lastIndexByMode[mode]) ? lastIndexByMode[mode] : null;
      applyFilters(savedQId, { preserveShuffle: true, fallbackIndex: savedIdx });
    } else if (mode === "exam") {
      if (!simState.active) {
        if (fromUser && prevMode === "exam") {
          showExamSetupHome();
        } else if (!simReviewState.active && el("examResults")?.classList.contains("hidden")) {
          showExamSetupHome();
        }
      }
    } else if (mode === "analytics") {
      renderAnalytics();
    } else if (mode === "leaderboard") {
      openLeaderboardView();
    } else if (mode === "wisdom") {
      openWisdomView();
    }

    if (persist && !isRestoringSession) {
      persistStudySession();
    }
    updateExamFocusModeUI();
  }

  function renderCurrentView() {
    if (currentMode === "analytics") renderAnalytics();
    else if (currentMode === "leaderboard") renderLeaderboard();
    else if (currentMode === "wisdom") renderWisdomView({ preserveScroll: true });
    else if (currentMode === "exam") {
      if (!simState.active) {
        if (simReviewState.active && simReviewState.entry) {
          const updated = getSimHistoryEntryById(simReviewState.entry.id);
          if (updated) {
            openSimReview(updated, {
              filters: simReviewState.filters,
              subjectFilter: simReviewState.subjectFilter,
              index: simReviewState.currentIndex,
              returnTo: simReviewState.returnTo,
              notesExpanded: simReviewState.notesExpanded,
            });
          } else {
            showExamSetupHome();
          }
        } else if (!el("examResults")?.classList.contains("hidden")) {
          const openId = el("examResults")?.dataset.simId;
          const updated = openId ? getSimHistoryEntryById(openId) : null;
          if (updated) renderSimResults(updated, { fromHistory: true });
          else showExamSetupHome();
        } else {
          renderExamHistory();
        }
      }
    } else {
      const curId = filteredList[currentIndex]?.id || null;
      applyFilters(curId, { preserveShuffle: true, fallbackIndex: currentIndex, pinnedQId: curId });
    }
    renderResumeSimBanner();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Event bindings
  function bindEvents() {
    document.querySelectorAll("#modeTabs .tab-btn").forEach((btn) => {
      btn.onclick = () => switchMode(btn.dataset.mode, { fromUser: true });
    });

    el("btnResumeSim")?.addEventListener("click", () => resumeSavedSimulation());
    el("btnDiscardSim")?.addEventListener("click", () => {
      if (confirm("למחוק את הסימולציה השמורה? פעולה זו תמחק אותה בכל המכשירים המחוברים.")) {
        clearActiveSimulation({ syncCloud: true, immediateCloud: true });
        showToast("🗑️ הסימולציה השמורה נמחקה.");
      }
    });

    el("btnLbSortAnswers")?.addEventListener("click", () => setLeaderboardSort("answers"));
    el("btnLbSortNotes")?.addEventListener("click", () => setLeaderboardSort("notes"));
    el("btnRefreshLeaderboard")?.addEventListener("click", () => fetchLeaderboard({ force: true, showFeedback: true }));
    el("btnLbJumpToMe")?.addEventListener("click", () => {
      const myRow = el("lbMyRow");
      if (!myRow) return;
      myRow.scrollIntoView({ behavior: "smooth", block: "center" });
      myRow.classList.remove("lb-row-flash");
      void myRow.offsetWidth;
      myRow.classList.add("lb-row-flash");
    });

    // Crowd Wisdom bindings
    el("wisdomSearchInput")?.addEventListener("input", (e) => {
      wisdomState.search = e.target.value;
      wisdomState.renderLimit = WISDOM_RENDER_CHUNK;
      renderWisdomView();
    });
    el("btnClearWisdomSearch")?.addEventListener("click", () => {
      wisdomState.search = "";
      wisdomState.renderLimit = WISDOM_RENDER_CHUNK;
      renderWisdomView();
      el("wisdomSearchInput")?.focus();
    });
    el("btnWisdomOrderYearSubject")?.addEventListener("click", () => {
      if (wisdomState.groupOrder === "year_subject") return;
      wisdomState.groupOrder = "year_subject";
      wisdomState.renderLimit = WISDOM_RENDER_CHUNK;
      saveWisdomPrefs();
      renderWisdomView();
    });
    el("btnWisdomOrderSubjectYear")?.addEventListener("click", () => {
      if (wisdomState.groupOrder === "subject_year") return;
      wisdomState.groupOrder = "subject_year";
      wisdomState.renderLimit = WISDOM_RENDER_CHUNK;
      saveWisdomPrefs();
      renderWisdomView();
    });
    el("wisdomCorrectOnlyToggle")?.addEventListener("change", (e) => {
      wisdomState.correctOnly = Boolean(e.target.checked);
      saveWisdomPrefs();
      renderWisdomView({ preserveScroll: true });
    });
    el("wisdomMergePathologyToggle")?.addEventListener("change", (e) => {
      wisdomState.mergePathology = Boolean(e.target.checked);
      wisdomState.subjects.clear();
      wisdomState.renderLimit = WISDOM_RENDER_CHUNK;
      saveWisdomPrefs();
      renderWisdomView();
    });
    el("btnWisdomAllYears")?.addEventListener("click", () => {
      const notedPool = getWisdomNotedQuestionsPool();
      wisdomState.exams = new Set(notedPool.map((q) => q.exam));
      wisdomState.renderLimit = WISDOM_RENDER_CHUNK;
      renderWisdomView();
    });
    el("btnWisdomClearYears")?.addEventListener("click", () => {
      wisdomState.exams.clear();
      wisdomState.renderLimit = WISDOM_RENDER_CHUNK;
      renderWisdomView();
    });
    el("btnWisdomAllSubjects")?.addEventListener("click", () => {
      const notedPool = getWisdomNotedQuestionsPool();
      wisdomState.subjects = new Set(notedPool.map((q) => getWisdomSubject(q, wisdomState.mergePathology)));
      wisdomState.renderLimit = WISDOM_RENDER_CHUNK;
      renderWisdomView();
    });
    el("btnWisdomClearSubjects")?.addEventListener("click", () => {
      wisdomState.subjects.clear();
      wisdomState.renderLimit = WISDOM_RENDER_CHUNK;
      renderWisdomView();
    });
    el("btnWisdomResetFilters")?.addEventListener("click", () => {
      wisdomState.exams.clear();
      wisdomState.subjects.clear();
      wisdomState.search = "";
      wisdomState.renderLimit = WISDOM_RENDER_CHUNK;
      renderWisdomView();
    });
    el("btnRefreshWisdom")?.addEventListener("click", async () => {
      if (wisdomState.refreshing) return;
      wisdomState.refreshing = true;
      renderWisdomView({ preserveScroll: true });
      try {
        await bootstrapCloudState(true);
      } finally {
        wisdomState.refreshing = false;
        if (currentMode === "wisdom") renderWisdomView({ preserveScroll: true });
      }
    });

    el("btnTheme").onclick = toggleTheme;
    el("btnToggleTopbar")?.addEventListener("click", () => toggleTopbarHidden({ manageFocus: true }));
    el("btnRestoreTopbar")?.addEventListener("click", () => setTopbarHidden(false, { persist: true, manageFocus: true }));
    el("btnExportObsidian").onclick = openExportModal;

    // Export Modal bindings
    el("btnCloseExportModal")?.addEventListener("click", closeExportModal);
    el("btnCancelExportModal")?.addEventListener("click", closeExportModal);
    el("exportModal")?.addEventListener("click", (e) => {
      if (e.target === el("exportModal")) closeExportModal();
    });
    el("btnRunExport")?.addEventListener("click", runExportDownload);
    el("btnExportToObsidianLocal")?.addEventListener("click", runExportToObsidianLocal);
    el("btnResetExportFilters")?.addEventListener("click", resetExportFilters);

    el("exportPresetChips")?.querySelectorAll(".chip[data-export-preset]").forEach((c) => {
      c.addEventListener("click", () => applyExportPreset(c.dataset.exportPreset));
    });

    el("exportAttemptChips")?.querySelectorAll(".chip[data-export-attempt]").forEach((c) => {
      c.addEventListener("click", () => {
        exportState.activePreset = null;
        const k = c.dataset.exportAttempt;
        if (exportState.attempts.has(k)) exportState.attempts.delete(k);
        else exportState.attempts.add(k);
        renderExportModalUI();
      });
    });
    el("btnExportAttemptAll")?.addEventListener("click", () => {
      exportState.activePreset = null;
      exportState.attempts.clear();
      renderExportModalUI();
    });
    el("btnExportAttemptWrong")?.addEventListener("click", () => {
      exportState.activePreset = null;
      exportState.attempts = new Set(["wrong"]);
      renderExportModalUI();
    });
    el("btnExportAttemptCorrect")?.addEventListener("click", () => {
      exportState.activePreset = null;
      exportState.attempts = new Set(["correct"]);
      renderExportModalUI();
    });
    el("btnExportAttemptNotWrong")?.addEventListener("click", () => {
      exportState.activePreset = null;
      exportState.attempts = new Set(["correct", "unsolved"]);
      renderExportModalUI();
    });

    el("exportMergePathologyToggle")?.addEventListener("change", (e) => {
      exportState.activePreset = null;
      exportState.mergePathology = Boolean(e.target.checked);
      exportState.subjects.clear();
      renderExportModalUI();
    });
    el("btnExportSubjectsAll")?.addEventListener("click", () => {
      exportState.activePreset = null;
      exportState.subjects = new Set(getExportUniqueSubjects());
      renderExportModalUI();
    });
    el("btnExportSubjectsClear")?.addEventListener("click", () => {
      exportState.activePreset = null;
      exportState.subjects.clear();
      renderExportModalUI();
    });

    el("btnExportYearsRecent")?.addEventListener("click", () => {
      exportState.activePreset = null;
      exportState.exams = new Set(
        EXAMS.map((ex) => ex.name).filter((name) => {
          const m = String(name).match(/^(\d{4})/);
          if (!m) return false;
          const yr = Number(m[1]);
          return yr >= 2017 && yr <= 2026;
        })
      );
      renderExportModalUI();
    });
    el("btnExportYearsPastOnly")?.addEventListener("click", () => {
      exportState.activePreset = null;
      exportState.exams = new Set(EXAMS.map((ex) => ex.name).filter((n) => n !== PRACTICE_EXAM_NAME));
      renderExportModalUI();
    });
    el("btnExportYearsAll")?.addEventListener("click", () => {
      exportState.activePreset = null;
      exportState.exams = new Set(EXAMS.map((ex) => ex.name));
      renderExportModalUI();
    });
    el("btnExportYearsClear")?.addEventListener("click", () => {
      exportState.activePreset = null;
      exportState.exams.clear();
      renderExportModalUI();
    });

    el("exportExtraChips")?.querySelectorAll(".chip[data-export-extra]").forEach((c) => {
      c.addEventListener("click", () => {
        exportState.activePreset = null;
        const k = c.dataset.exportExtra;
        if (exportState.extraFilters.has(k)) exportState.extraFilters.delete(k);
        else exportState.extraFilters.add(k);
        renderExportModalUI();
      });
    });
    el("btnExportExtraClear")?.addEventListener("click", () => {
      exportState.activePreset = null;
      exportState.extraFilters.clear();
      renderExportModalUI();
    });
    el("exportExtraMatchWrap")?.querySelectorAll(".chip[data-export-match]").forEach((c) => {
      c.addEventListener("click", () => {
        exportState.activePreset = null;
        exportState.extraMatchMode = c.dataset.exportMatch === "and" ? "and" : "or";
        renderExportModalUI();
      });
    });
    el("exportSearchInput")?.addEventListener("input", (e) => {
      exportState.activePreset = null;
      exportState.search = e.target.value;
      renderExportModalUI();
    });
    el("btnClearExportSearch")?.addEventListener("click", () => {
      exportState.activePreset = null;
      exportState.search = "";
      renderExportModalUI();
    });

    el("exportNotesScopeChips")?.querySelectorAll(".chip[data-export-notes]").forEach((c) => {
      c.addEventListener("click", () => {
        exportState.activePreset = null;
        exportState.notesScope = c.dataset.exportNotes;
        renderExportModalUI();
      });
    });
    el("exportDetailChips")?.querySelectorAll(".chip[data-export-detail]").forEach((c) => {
      c.addEventListener("click", () => {
        exportState.activePreset = null;
        exportState.detailLevel = c.dataset.exportDetail;
        renderExportModalUI();
      });
    });
    el("exportGroupByChips")?.querySelectorAll(".chip[data-export-group]").forEach((c) => {
      c.addEventListener("click", () => {
        exportState.activePreset = null;
        exportState.groupBy = c.dataset.exportGroup;
        renderExportModalUI();
      });
    });
    el("exportFormatChips")?.querySelectorAll(".chip[data-export-format]").forEach((c) => {
      c.addEventListener("click", () => {
        exportState.activePreset = null;
        exportState.format = c.dataset.exportFormat;
        renderExportModalUI();
      });
    });

    // Search
    el("searchInput").addEventListener("input", (e) => {
      hasUserInteractedWithNav = true;
      const activeFilters = getActiveFilters();
      activeFilters.search = e.target.value;
      el("clearSearchBtn").classList.toggle("hidden", !activeFilters.search);
      applyFilters();
      persistStudySession();
    });
    el("clearSearchBtn").onclick = () => {
      hasUserInteractedWithNav = true;
      const activeFilters = getActiveFilters();
      activeFilters.search = "";
      el("searchInput").value = "";
      el("clearSearchBtn").classList.add("hidden");
      applyFilters();
      persistStudySession();
    };

    // Merge pathology toggle
    el("mergePathologyToggle").onchange = (e) => {
      hasUserInteractedWithNav = true;
      filters.mergePathology = e.target.checked;
      filters.subjects.clear();
      drillFilters.subjects.clear();
      renderFilterChips();
      initExamSetup();
      applyFilters();
      persistStudySession();
    };

    el("btnToggleFilters").onclick = () => {
      const hidden = !el("filterBody")?.classList.contains("hidden");
      setFilterPanelCollapsed(hidden);
      persistStudySession();
    };

    if (el("btnShuffleOptionsMobile")) {
      el("btnShuffleOptionsMobile").onclick = toggleShuffleOptions;
    }

    // Year quick buttons
    el("btnRecentYears").onclick = () => {
      hasUserInteractedWithNav = true;
      getActiveFilters().exams = new Set(
        EXAMS.map((ex) => ex.name).filter(isRecentExamName)
      );
      renderFilterChips();
      applyFilters();
      persistStudySession();
    };
    el("btnAllYears").onclick = () => {
      hasUserInteractedWithNav = true;
      getActiveFilters().exams = new Set(EXAMS.map((ex) => ex.name));
      renderFilterChips();
      applyFilters();
      persistStudySession();
    };
    el("btnClearYears").onclick = () => {
      hasUserInteractedWithNav = true;
      getActiveFilters().exams.clear();
      renderFilterChips();
      applyFilters();
      persistStudySession();
    };
    el("btnAllSubjects").onclick = () => {
      hasUserInteractedWithNav = true;
      getActiveFilters().subjects = new Set(getUniqueSubjects());
      renderFilterChips();
      applyFilters();
      persistStudySession();
    };
    el("btnClearSubjects").onclick = () => {
      hasUserInteractedWithNav = true;
      getActiveFilters().subjects.clear();
      renderFilterChips();
      applyFilters();
      persistStudySession();
    };
    el("btnAllStatuses").onclick = () => {
      hasUserInteractedWithNav = true;
      filters.statuses = new Set(getStatusKeys());
      renderFilterChips();
      applyFilters();
      persistStudySession();
    };
    el("btnClearStatuses").onclick = () => {
      hasUserInteractedWithNav = true;
      filters.statuses.clear();
      renderFilterChips();
      applyFilters();
      persistStudySession();
    };

    // Status chips (multi-select toggle)
    el("statusChips").querySelectorAll(".chip[data-status]").forEach((c) => {
      c.onclick = () => {
        hasUserInteractedWithNav = true;
        const st = c.dataset.status;
        if (filters.statuses.has(st)) filters.statuses.delete(st);
        else filters.statuses.add(st);
        renderFilterChips();
        applyFilters();
        persistStudySession();
      };
    });

    el("btnResetFiltersEmpty").onclick = () => {
      hasUserInteractedWithNav = true;
      const activeFilters = getActiveFilters();
      activeFilters.exams.clear();
      activeFilters.subjects.clear();
      if (currentMode !== "drill") filters.statuses.clear();
      activeFilters.search = "";
      el("searchInput").value = "";
      el("clearSearchBtn").classList.add("hidden");
      renderFilterChips();
      applyFilters();
      persistStudySession();
    };

    el("btnShuffleQuestions").onclick = shuffleFilteredQuestions;
    el("btnShuffleOptions").onclick = toggleShuffleOptions;
    el("btnTogglePracticeContinuous")?.addEventListener("click", () => {
      practiceContinuousView = !practiceContinuousView;
      savePracticeContinuousPref(practiceContinuousView);
      if (practiceContinuousView) {
        practiceContinuousLimit = Math.max(PRACTICE_CONTINUOUS_PAGE_SIZE, currentIndex + 10);
      }
      renderQuestion();
      if (practiceContinuousView) {
        requestAnimationFrame(() => {
          document.getElementById(`practiceQCard_${currentIndex}`)?.scrollIntoView({ behavior: "auto", block: "start" });
        });
      }
    });

    el("btnJump").onclick = () => {
      const v = parseInt(el("jumpInput").value, 10);
      if (v >= 1 && v <= filteredList.length) {
        hasUserInteractedWithNav = true;
        currentIndex = v - 1;
        if (isPracticeContinuousActive()) {
          if (practiceContinuousLimit < v) {
            practiceContinuousLimit = v + 10;
            renderPracticeContinuousList();
          }
          requestAnimationFrame(() => {
            document.getElementById(`practiceQCard_${currentIndex}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
          });
        } else {
          renderQuestion();
        }
        persistStudySession();
      }
    };

    // Question controls
    el("btnPrevQ").onclick = prevQuestion;
    el("btnNextQ").onclick = nextQuestion;
    el("btnFlagDrawBoard")?.addEventListener("click", () => window.MikbatzDrawBoard?.toggle());
    el("btnFlagMarker").onclick = () => toggleMarkerMode();
    el("btnClearMarkers").onclick = () => {
      if (filteredList.length > 0) clearQuestionHighlights(filteredList[currentIndex].id);
    };
    el("btnFlagStar").onclick = () => toggleFlag("star");
    el("btnFlagUnsure").onclick = () => toggleFlag("unsure");
    el("btnFlagProblem").onclick = () => {
      if (filteredList.length === 0) return;
      openProblemModal(filteredList[currentIndex].id);
    };

    // Stem highlighter interactions (Practice, Drill, Flashcard & Exam Simulation)
    const handleStemMarkClick = (e) => {
      const markEl = e.target?.closest?.(".q-mark");
      if (!markEl) return;
      const sel = window.getSelection();
      if (sel && !sel.isCollapsed) return;
      if (!markerMode) return;
      const ctx = getActiveStemContext();
      if (!ctx || !ctx.stemEl.contains(markEl)) return;
      const idx = parseInt(markEl.dataset.rangeIdx || "-1", 10);
      if (idx >= 0) removeStemHighlightAt(ctx.q.id, idx);
    };
    const handleStemMarkContext = (e) => {
      const markEl = e.target?.closest?.(".q-mark");
      if (!markEl) return;
      const ctx = getActiveStemContext();
      if (!ctx || !ctx.stemEl.contains(markEl)) return;
      e.preventDefault();
      const idx = parseInt(markEl.dataset.rangeIdx || "-1", 10);
      if (idx >= 0) removeStemHighlightAt(ctx.q.id, idx);
    };
    el("qStem")?.addEventListener("click", handleStemMarkClick);
    el("qStem")?.addEventListener("contextmenu", handleStemMarkContext);
    el("simQuestionMount")?.addEventListener("click", handleStemMarkClick);
    el("simQuestionMount")?.addEventListener("contextmenu", handleStemMarkContext);

    const floatingPill = el("markerFloatingPill");
    floatingPill?.addEventListener("mousedown", (e) => e.preventDefault());
    floatingPill?.addEventListener("click", (e) => {
      e.stopPropagation();
      if (pendingMarkerSelection) {
        addStemHighlight(pendingMarkerSelection.qId, pendingMarkerSelection.start, pendingMarkerSelection.end);
      } else {
        hideMarkerFloatingPill();
      }
    });

    document.addEventListener("mouseup", (e) => {
      if (e.target === floatingPill) return;
      const ctx = getActiveStemContext();
      if (!ctx) {
        hideMarkerFloatingPill();
        return;
      }
      const offsets = getStemSelectionOffsets(ctx.stemEl);
      if (!offsets) {
        hideMarkerFloatingPill();
        return;
      }
      if (markerMode) {
        addStemHighlight(ctx.q.id, offsets.start, offsets.end);
      } else {
        showMarkerFloatingPill(ctx, offsets);
      }
    });

    document.addEventListener("selectionchange", () => {
      clearTimeout(markerSelectionTimer);
      markerSelectionTimer = setTimeout(() => {
        const ctx = getActiveStemContext();
        if (!ctx) {
          hideMarkerFloatingPill();
          return;
        }
        const offsets = getStemSelectionOffsets(ctx.stemEl);
        if (!offsets) {
          hideMarkerFloatingPill();
          return;
        }
        if (!markerMode || window.matchMedia?.("(pointer: coarse)")?.matches) {
          showMarkerFloatingPill(ctx, offsets);
        }
      }, 140);
    });

    window.addEventListener("scroll", () => {
      if (pendingMarkerSelection) hideMarkerFloatingPill();
    }, { passive: true });

    // Problem Report Modal
    document.querySelectorAll('input[name="problemType"]').forEach((radio) => {
      radio.addEventListener("change", updateProblemModalFields);
    });
    el("btnCloseProblemModal").onclick = closeProblemModal;
    el("btnCancelProblemModal").onclick = closeProblemModal;
    el("btnSubmitProblem").onclick = submitProblemReport;
    el("btnDeleteMyProblem").onclick = () => {
      if (activeProblemModalQId) deleteMyProblemReport(activeProblemModalQId);
    };
    el("problemReportModal").addEventListener("click", (e) => {
      if (e.target === el("problemReportModal")) closeProblemModal();
    });

    el("btnClearAttempt").onclick = () => {
      if (filteredList.length === 0) return;
      const q = filteredList[currentIndex];
      if (currentMode === "drill") {
        clearDrillSessionState(q.id);
        renderQuestion();
        return;
      }
      delete progress.attempts[q.id];
      if (!progress.clearedAttempts) progress.clearedAttempts = {};
      progress.clearedAttempts[q.id] = Date.now();
      saveProgress();
      renderQuestion();
    };

    bindNoteEditorEvents({
      toggleBtn: el("btnToggleNotes"),
      refreshBtn: el("btnRefreshNotes"),
      cancelBtn: el("btnCancelEditNote"),
      inputEl: el("qNoteInput"),
      sendBtn: el("btnSendNote"),
      attachBtn: el("btnAttachNoteImage"),
      fileInputEl: el("qNoteImageInput"),
      getQuestion: () => (filteredList.length > 0 ? filteredList[currentIndex] : null),
      onToggle: () => toggleNotesDrawer(),
    });

    // Discrete admin entry: 5 consecutive clicks within 2s OR 1.2s long-press on identity pill
    let pillClickTimestamps = [];
    let pillLongPressTimer = null;
    let pillLongPressTriggered = false;
    const identityPillEl = el("userIdentityPill");
    if (identityPillEl) {
      identityPillEl.addEventListener("pointerdown", () => {
        pillLongPressTriggered = false;
        clearTimeout(pillLongPressTimer);
        pillLongPressTimer = setTimeout(() => {
          pillLongPressTriggered = true;
          pillClickTimestamps = [];
          openAdminEntry();
        }, 1200);
      });
      ["pointerup", "pointercancel", "pointerleave"].forEach((evt) => {
        identityPillEl.addEventListener(evt, () => {
          clearTimeout(pillLongPressTimer);
        });
      });
      identityPillEl.onclick = () => {
        if (pillLongPressTriggered) {
          pillLongPressTriggered = false;
          return;
        }
        const now = Date.now();
        pillClickTimestamps = pillClickTimestamps.filter((ts) => now - ts < 2000);
        pillClickTimestamps.push(now);
        if (pillClickTimestamps.length >= 5) {
          pillClickTimestamps = [];
          openAdminEntry();
          return;
        }
        showToast(`🔒 הכינוי שלך: ${userIdentity.emoji} ${userIdentity.name} · לחץ על כפתור הסנכרון למעבר בין מכשירים`);
      };
    }

    // Flashcard
    el("btnRevealCard").onclick = revealFlashcard;
    el("btnCardKnew").onclick = () => rateFlashcard(true);
    el("btnCardForgot").onclick = () => rateFlashcard(false);

    // Exam Simulation
    el("simExamSelect")?.addEventListener("change", () => selectSimTypeRadio("full"));
    el("simCustomCount")?.addEventListener("input", () => {
      selectSimTypeRadio("custom");
      updateCustomSimRatioHint();
    });
    el("btnSimRecentYears")?.addEventListener("click", () => setSimExamChipsFilter(isRecentExamName));
    el("btnSimAllYears")?.addEventListener("click", () => setSimExamChipsFilter(() => true));
    el("btnSimClearYears")?.addEventListener("click", () => setSimExamChipsFilter(() => false));
    el("btnSimAllSubjects")?.addEventListener("click", () => setSimSubjectChipsActive(true));
    el("btnSimClearSubjects")?.addEventListener("click", () => setSimSubjectChipsActive(false));
    el("simHideTimer")?.addEventListener("change", (e) => {
      saveSimHideTimerPref(e.target.checked);
    });
    el("simContinuousView")?.addEventListener("change", (e) => {
      saveSimContinuousPref(e.target.checked);
    });
    el("btnToggleSimContinuous")?.addEventListener("click", () => {
      if (!simState.active) return;
      simState.continuousView = !simState.continuousView;
      saveSimContinuousPref(simState.continuousView);
      if (el("simContinuousView")) el("simContinuousView").checked = simState.continuousView;
      renderSimQuestion();
      if (simState.continuousView) {
        requestAnimationFrame(() => {
          document.getElementById(`simQCard_${simState.currentIndex}`)?.scrollIntoView({ behavior: "auto", block: "start" });
        });
      }
    });
    el("btnToggleSimTimer")?.addEventListener("click", () => {
      if (!simState.active || !simState.hasTimer) return;
      simState.timerHidden = !simState.timerHidden;
      saveSimHideTimerPref(simState.timerHidden);
      if (el("simHideTimer")) el("simHideTimer").checked = simState.timerHidden;
      updateSimTimerDisplay();
      persistActiveSimulation({ syncCloud: true });
    });
    el("btnStartSim").onclick = () => startSimulation();
    el("btnPauseSim")?.addEventListener("click", pauseSimulation);
    el("btnToggleSimGrid").onclick = () => el("simGridPanel").classList.toggle("hidden");
    el("finishSubmission").onclick = submitSimulation;
    el("cancelSubmission").onclick = () => el("submissionDialog").close();
    el("returnUnanswered").onclick = () => {
      const index = simState.questions.findIndex(q => !simState.answers.has(q.id));
      el("submissionDialog").close();
      if (index < 0) return;
      simState.currentIndex = index;
      persistActiveSimulation();
      renderSimQuestion();
      el("simOptions").querySelector("button")?.focus();
    };
    el("btnSubmitSim").onclick = () => {
      tickSimClock();
      if (!simState.active) return;
      const total = simState.questions.length;
      const answered = simState.answers.size;
      el("submissionCount").textContent = `ענית על ${answered} מתוך ${total} שאלות.`;
      el("submissionMissing").textContent = total === answered ? "כל השאלות נענו." : `נותרו ${total - answered} שאלות ללא תשובה.`;
      el("returnUnanswered").hidden = total === answered;
      el("submissionDialog").showModal();
    };
    el("examHistoryFilterChips")?.querySelectorAll(".chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        examHistoryFilter = chip.dataset.simHistFilter || "all";
        renderExamHistory();
      });
    });

    // Online users indicator & popover
    el("btnOnlineUsers")?.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleOnlineUsersPopover();
    });
    el("btnCloseOnlineUsers")?.addEventListener("click", () => closeOnlineUsersPopover());
    el("btnRefreshOnlineUsers")?.addEventListener("click", () => refreshOnlineUsers({ pingMe: true }));
    document.addEventListener("click", (e) => {
      const wrap = el("onlineUsersWrap");
      if (wrap && !wrap.contains(e.target)) {
        closeOnlineUsersPopover();
      }
    });

    // Modals
    el("btnBackupMenu").onclick = () => el("backupModal").classList.remove("hidden");
    el("btnCloseBackup").onclick = () => el("backupModal").classList.add("hidden");
    el("btnOpenSyncFromBackup")?.addEventListener("click", () => {
      el("backupModal").classList.add("hidden");
      openSyncModal();
    });
    el("btnSyncModal")?.addEventListener("click", () => openSyncModal());
    el("btnCloseSyncModal")?.addEventListener("click", () => closeSyncModal());
    el("syncModal")?.addEventListener("click", (e) => {
      if (e.target === el("syncModal")) closeSyncModal();
    });
    el("btnCopySyncCode")?.addEventListener("click", () => {
      if (!userIdentity.syncCode) return;
      copyTextToClipboard(userIdentity.syncCode, "📋 קוד הסנכרון הועתק!");
    });
    el("btnCopyMagicLink")?.addEventListener("click", () => {
      if (!userIdentity.syncCode) return;
      copyTextToClipboard(buildMagicLink(userIdentity.syncCode), "🔗 קישור הקסם הועתק!");
    });
    el("btnToggleQr")?.addEventListener("click", () => {
      const wrap = el("syncQrWrap");
      if (!wrap) return;
      const willShow = wrap.classList.contains("hidden");
      wrap.classList.toggle("hidden", !willShow);
      el("btnToggleQr").textContent = willShow ? "📱 הסתר QR" : "📱 הצג QR לסריקה";
      if (willShow) renderSyncQrCode();
    });
    el("btnSyncNow")?.addEventListener("click", async () => {
      await syncNowManual();
    });
    el("btnRotateSyncCode")?.addEventListener("click", async () => {
      await rotateSyncCodeFlow();
    });
    el("btnRevokeOtherDevices")?.addEventListener("click", async () => {
      await revokeOtherDevicesFlow();
    });
    el("btnPreviewSyncLink")?.addEventListener("click", async () => {
      await previewConnectSyncCode();
    });
    el("syncConnectInput")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        previewConnectSyncCode();
      }
    });
    el("btnConfirmSyncMerge")?.addEventListener("click", async () => {
      if (pendingSyncPreview?.syncCode) {
        await completeSyncLink(pendingSyncPreview.syncCode, "merge");
      }
    });
    el("btnConfirmSyncReplace")?.addEventListener("click", async () => {
      if (pendingSyncPreview?.syncCode) {
        await completeSyncLink(pendingSyncPreview.syncCode, "replace");
      }
    });
    el("btnCancelSyncPreview")?.addEventListener("click", () => {
      pendingSyncPreview = null;
      el("syncPreviewCard")?.classList.add("hidden");
    });

    el("btnShortcuts").onclick = () => el("shortcutsModal").classList.remove("hidden");
    el("btnCloseShortcuts").onclick = () => el("shortcutsModal").classList.add("hidden");

    // Feedback (Suggestions / Complaints) Modal
    el("btnFeedback")?.addEventListener("click", openFeedbackModal);
    el("btnCloseFeedbackModal")?.addEventListener("click", closeFeedbackModal);
    el("btnCancelFeedbackModal")?.addEventListener("click", closeFeedbackModal);
    el("btnCloseFeedbackThanks")?.addEventListener("click", closeFeedbackModal);
    el("feedbackModal")?.addEventListener("click", (e) => {
      if (e.target === el("feedbackModal")) closeFeedbackModal();
    });
    el("feedbackInput")?.addEventListener("input", updateFeedbackCharCount);
    el("feedbackFormWrap")?.addEventListener("submit", submitFeedbackForm);

    // Support / PayBox Donation Modal
    el("btnSupport")?.addEventListener("click", openSupportModal);
    el("btnCloseSupportModal")?.addEventListener("click", closeSupportModal);
    el("supportModal")?.addEventListener("click", (e) => {
      if (e.target === el("supportModal")) closeSupportModal();
    });
    el("btnCopyPayboxLink")?.addEventListener("click", () => {
      const safeUrl = normalizePayboxUrl(PAYBOX_DONATION_CONFIG.payboxUrl);
      if (safeUrl) {
        copyTextToClipboard(safeUrl, "📋 קישור ה-PayBox הועתק!");
      }
    });

    // Site-Wide Admin Broadcast Popup Modal
    el("btnCloseSiteAnnouncement")?.addEventListener("click", closeSiteAnnouncementModal);
    el("btnAckSiteAnnouncement")?.addEventListener("click", closeSiteAnnouncementModal);
    el("siteAnnouncementModal")?.addEventListener("click", (e) => {
      if (e.target === el("siteAnnouncementModal")) closeSiteAnnouncementModal();
    });
    document.querySelectorAll('.modal-overlay[role="dialog"]').forEach((modalEl) => {
      if (modalEl.id === "siteAnnouncementModal") return;
      new MutationObserver(() => {
        if (modalEl.classList.contains("hidden")) {
          maybeShowPendingSiteAnnouncement();
        }
      }).observe(modalEl, { attributes: true, attributeFilter: ["class"] });
    });

    // Onboarding Spotlight Tour
    el("btnHelpTour")?.addEventListener("click", () => startOnboardingTour({ manual: true }));
    el("btnTourNext")?.addEventListener("click", nextTourStep);
    el("btnTourPrev")?.addEventListener("click", prevTourStep);
    el("btnTourSkip")?.addEventListener("click", () => closeOnboardingTour({ markSeen: true }));
    el("btnTourClose")?.addEventListener("click", () => closeOnboardingTour({ markSeen: true }));
    el("tourBackdrop")?.addEventListener("click", (e) => e.stopPropagation());

    const handleTourViewportChange = () => {
      if (!tourState.active) return;
      requestAnimationFrame(() => {
        if (tourState.active) positionTourSpotlightAndPopover();
      });
    };
    window.addEventListener("resize", handleTourViewportChange);
    window.addEventListener("scroll", handleTourViewportChange, { passive: true });

    el("btnDownloadBackup").onclick = () => {
      const blob = new Blob([JSON.stringify(progress, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `med_exam_progress_${todayKey()}.json`;
      a.click();
    };

    el("importBackupInput").onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          const normalized = mergeProgressPayloads({}, parsed);
          if (
            Object.keys(normalized.dailyStatsByDevice).length === 0 &&
            Object.keys(normalized.dailyStats).length > 0
          ) {
            normalized.dailyStatsByDevice[deviceId] = { ...normalized.dailyStats };
            normalized.dailyStatsUpdatedAt = normalized.dailyStatsUpdatedAt || Date.now();
          } else if (normalized.dailyStatsByDevice._legacy) {
            normalized.dailyStatsByDevice[deviceId] = { ...normalized.dailyStatsByDevice._legacy };
            delete normalized.dailyStatsByDevice._legacy;
          }
          progress = { ...defaultProgress(), ...normalized };
          saveProgress({ syncCloud: true, immediateCloud: true });
          if (progress.studySession && !simState.active) {
            applyStudySessionState(progress.studySession, { showToastInfo: false });
          } else {
            renderCurrentView();
          }
          renderResumeSimBanner();
          el("backupModal").classList.add("hidden");
          showToast("✅ הגיבוי שוחזר ויסתנכרן עם הענן!");
        } catch {
          showToast("❌ קובץ גיבוי לא תקין");
        }
      };
      reader.readAsText(file);
    };

    el("btnResetProgress").onclick = () => {
      if (confirm("בטוח שברצונך למחוק את כל ההתקדמות, הסימונים וההערות?")) {
        progress = defaultProgress();
        progress.resetAt = Date.now();
        shuffledQuestionOrder = null;
        drillShuffledOrder = null;
        clearDrillSessionState();
        lastQIdByMode = {};
        lastIndexByMode = {};
        setShuffleOptionsEnabled(false);
        filters.exams.clear();
        filters.subjects.clear();
        filters.statuses.clear();
        filters.search = "";
        drillFilters.exams.clear();
        drillFilters.subjects.clear();
        drillFilters.search = "";
        if (el("searchInput")) el("searchInput").value = "";
        el("clearSearchBtn")?.classList.add("hidden");
        renderFilterChips();
        saveProgress({ syncCloud: true, immediateCloud: true });
        renderResumeSimBanner();
        if (currentMode === "analytics") renderAnalytics();
        else if (currentMode === "leaderboard") renderLeaderboard();
        else if (currentMode === "wisdom") renderWisdomView();
        else if (currentMode === "exam") showExamSetupHome();
        else applyFilters();
        el("backupModal").classList.add("hidden");
        showToast("ההתקדמות אופסה.");
      }
    };

    // Admin bindings
    el("btnAdminPanel")?.addEventListener("click", () => openAdminDashboardModal());
    el("btnAdminEditQ")?.addEventListener("click", () => {
      if (filteredList.length > 0) openAdminQuestionModal(filteredList[currentIndex].id);
    });
    el("btnAdminHideQ")?.addEventListener("click", () => {
      if (filteredList.length > 0) adminToggleHideQuestion(filteredList[currentIndex].id, true);
    });
    el("btnCloseAdminLogin")?.addEventListener("click", closeAdminLoginModal);
    el("btnCancelAdminLogin")?.addEventListener("click", closeAdminLoginModal);
    el("adminLoginModal")?.addEventListener("click", (e) => {
      if (e.target === el("adminLoginModal")) closeAdminLoginModal();
    });
    el("adminLoginForm")?.addEventListener("submit", handleAdminLoginSubmit);

    el("btnCloseAdminQuestion")?.addEventListener("click", closeAdminQuestionModal);
    el("btnCancelAdminQuestion")?.addEventListener("click", closeAdminQuestionModal);
    el("adminQuestionModal")?.addEventListener("click", (e) => {
      if (e.target === el("adminQuestionModal")) closeAdminQuestionModal();
    });
    el("btnAdminAddOption")?.addEventListener("click", addAdminDraftOption);
    el("btnAdminSaveQuestion")?.addEventListener("click", saveAdminQuestionOverride);
    el("btnAdminResetQuestion")?.addEventListener("click", () => {
      if (activeAdminEditQId) resetAdminQuestionOverride(activeAdminEditQId);
    });
    el("btnAdminToggleHideQuestion")?.addEventListener("click", () => {
      if (!activeAdminEditQId) return;
      const isHidden = Boolean(questionOverrides[activeAdminEditQId]?.hidden);
      adminToggleHideQuestion(activeAdminEditQId, !isHidden);
    });

    el("btnCloseAdminDashboard")?.addEventListener("click", closeAdminDashboardModal);
    el("adminDashboardModal")?.addEventListener("click", (e) => {
      if (e.target === el("adminDashboardModal")) closeAdminDashboardModal();
    });
    el("btnAdminLogout")?.addEventListener("click", adminLogout);
    el("btnAdminRefreshUsers")?.addEventListener("click", () => loadAdminUsers(true));
    el("btnAdminCleanupUnused")?.addEventListener("click", adminCleanupUnusedUsers);
    el("btnAdminRefreshFeedback")?.addEventListener("click", () => loadAdminFeedback(true));
    el("btnAdminRefreshTraffic")?.addEventListener("click", () => loadAdminMetrics(true, true));
    el("adminBroadcastMessageInput")?.addEventListener("input", updateAdminBroadcastCharCount);
    el("adminBroadcastForm")?.addEventListener("submit", handleAdminBroadcastSubmit);
    el("btnAdminPreviewBroadcast")?.addEventListener("click", previewAdminBroadcastPopup);
    el("btnAdminOpenAddName")?.addEventListener("click", openAdminAddNameModal);
    el("adminUsersSearch")?.addEventListener("input", renderAdminUsersTab);
    el("adminOverridesSearch")?.addEventListener("input", renderAdminOverridesTab);
    el("adminModerationSearch")?.addEventListener("input", renderAdminModerationTab);
    el("adminFeedbackSearch")?.addEventListener("input", renderAdminFeedbackTab);

    el("adminUsersFilterChips")?.querySelectorAll(".chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        el("adminUsersFilterChips").querySelectorAll(".chip").forEach((x) => x.classList.remove("active"));
        chip.classList.add("active");
        adminUsersFilter = chip.dataset.userFilter || "all";
        renderAdminUsersTab();
      });
    });

    el("adminRenameQuickPick")?.addEventListener("change", (e) => {
      const val = e.target.value;
      if (!val) return;
      try {
        const picked = JSON.parse(val);
        if (picked?.name) el("adminRenameNameInput").value = picked.name;
        if (picked?.emoji) el("adminRenameEmojiInput").value = picked.emoji;
        if (picked?.category) el("adminRenameCategoryInput").value = picked.category;
      } catch {}
    });
    el("adminRenameUserForm")?.addEventListener("submit", handleAdminRenameUserSubmit);
    el("btnCloseAdminRename")?.addEventListener("click", closeAdminRenameUserModal);
    el("btnAdminCancelRename")?.addEventListener("click", closeAdminRenameUserModal);
    el("adminRenameUserModal")?.addEventListener("click", (e) => {
      if (e.target === el("adminRenameUserModal")) closeAdminRenameUserModal();
    });

    el("adminAddNameForm")?.addEventListener("submit", handleAdminAddPoolNameSubmit);
    el("btnCloseAdminAddName")?.addEventListener("click", closeAdminAddNameModal);
    el("btnAdminCancelAddName")?.addEventListener("click", closeAdminAddNameModal);
    el("adminAddNameModal")?.addEventListener("click", (e) => {
      if (e.target === el("adminAddNameModal")) closeAdminAddNameModal();
    });

    el("adminBlockUserForm")?.addEventListener("submit", handleAdminBlockUserSubmit);
    el("btnCloseAdminBlock")?.addEventListener("click", closeAdminBlockUserModal);
    el("btnAdminCancelBlock")?.addEventListener("click", closeAdminBlockUserModal);
    el("adminBlockUserModal")?.addEventListener("click", (e) => {
      if (e.target === el("adminBlockUserModal")) closeAdminBlockUserModal();
    });

    document.querySelectorAll(".admin-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchAdminTab(btn.dataset.adminTab));
    });
    el("adminOverridesFilterChips")?.querySelectorAll(".chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        el("adminOverridesFilterChips").querySelectorAll(".chip").forEach((x) => x.classList.remove("active"));
        chip.classList.add("active");
        adminOverridesFilter = chip.dataset.ovFilter || "all";
        renderAdminOverridesTab();
      });
    });
    el("adminModerationFilterChips")?.querySelectorAll(".chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        el("adminModerationFilterChips").querySelectorAll(".chip").forEach((x) => x.classList.remove("active"));
        chip.classList.add("active");
        adminModerationFilter = chip.dataset.modFilter || "all";
        renderAdminModerationTab();
      });
    });

    function getOptionShortcutIndex(e) {
      if (e.key >= "1" && e.key <= "6") {
        return parseInt(e.key, 10) - 1;
      }
      if (e.shiftKey && typeof e.code === "string") {
        const match = /^(?:Digit|Numpad)([1-6])$/.exec(e.code);
        if (match) return parseInt(match[1], 10) - 1;
      }
      if (!e.shiftKey && HEBREW_LETTERS.includes(e.key)) {
        return HEBREW_LETTERS.indexOf(e.key);
      }
      return -1;
    }

    function hasBlockingShortcutModal() {
      return (
        !el("lightboxModal")?.classList.contains("hidden") ||
        !el("feedbackModal")?.classList.contains("hidden") ||
        !el("supportModal")?.classList.contains("hidden") ||
        !el("siteAnnouncementModal")?.classList.contains("hidden") ||
        !el("problemReportModal")?.classList.contains("hidden") ||
        !el("syncModal")?.classList.contains("hidden") ||
        !el("adminLoginModal")?.classList.contains("hidden") ||
        !el("adminQuestionModal")?.classList.contains("hidden") ||
        !el("adminDashboardModal")?.classList.contains("hidden") ||
        !el("adminRenameUserModal")?.classList.contains("hidden") ||
        !el("adminAddNameModal")?.classList.contains("hidden") ||
        !el("adminBlockUserModal")?.classList.contains("hidden") ||
        !el("exportModal")?.classList.contains("hidden") ||
        !el("backupModal")?.classList.contains("hidden") ||
        !el("shortcutsModal")?.classList.contains("hidden")
      );
    }

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      if (el("submissionDialog").open) return;
      if (tourState.active) {
        if (e.key === "Escape") {
          e.preventDefault();
          closeOnboardingTour({ markSeen: true });
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          nextTourStep();
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          prevTourStep();
        } else if (e.key === "Enter") {
          const activeEl = document.activeElement;
          const popoverEl = el("tourPopover");
          if (!activeEl || !popoverEl?.contains(activeEl) || activeEl === popoverEl) {
            e.preventDefault();
            nextTourStep();
          }
        }
        return;
      }
      if (e.key === "Escape") {
        const hasOpenModal =
          hasBlockingShortcutModal() ||
          !el("onlineUsersPopover")?.classList.contains("hidden");
        if (!hasOpenModal && window.MikbatzDrawBoard?.handleEscape()) {
          e.preventDefault();
          return;
        }
        closeLightbox();
        closeOnlineUsersPopover();
        closeFeedbackModal();
        closeSupportModal();
        closeSiteAnnouncementModal();
        closeProblemModal();
        closeSyncModal();
        closeAdminLoginModal();
        closeAdminQuestionModal();
        closeAdminRenameUserModal();
        closeAdminAddNameModal();
        closeAdminBlockUserModal();
        closeAdminDashboardModal();
        closeExportModal();
        el("backupModal").classList.add("hidden");
        el("shortcutsModal").classList.add("hidden");
        return;
      }
      if (hasBlockingShortcutModal()) return;
      const activeEl = document.activeElement;
      const tag = activeEl?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || activeEl?.isContentEditable) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const lowerKey = e.key.toLowerCase();
      if (lowerKey === "d") {
        if (isDrawBoardModeAvailable()) {
          e.preventDefault();
          window.MikbatzDrawBoard?.toggle();
        }
        return;
      }
      if (lowerKey === "h") {
        e.preventDefault();
        toggleTopbarHidden();
        return;
      }
      if (lowerKey === "m") {
        if (getActiveStemContext()) {
          e.preventDefault();
          toggleMarkerMode();
        }
        return;
      }
      if (currentMode === "exam") {
        if (simState.active && simState.questions.length > 0) {
          const q = simState.questions[simState.currentIndex];
          if (!q) return;
          const order = getOptionOrder(q, simState.shuffleOpts);
          const optIdx = getOptionShortcutIndex(e);

          if (optIdx >= 0 && optIdx < order.length) {
            e.preventDefault();
            if (e.shiftKey) toggleSimStrike(q, order[optIdx]);
            else selectSimOption(q, order[optIdx]);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            nextSimQuestion();
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            prevSimQuestion();
          } else if (e.key === " " || e.key === "Enter") {
            if (activeEl?.closest(".exam-hud, .exam-grid-panel, .q-flags, #simPrevBtn")) return;
            e.preventDefault();
            nextSimQuestion();
          } else if (lowerKey === "s" || lowerKey === "f") {
            e.preventDefault();
            toggleSimFlag(q);
          }
          return;
        }
        if (simReviewState.active && simReviewState.items.length > 0) {
          if (e.key === "ArrowLeft" && simReviewState.currentIndex < simReviewState.items.length - 1) {
            e.preventDefault();
            simReviewState.currentIndex++;
            simReviewState.notesExpanded = false;
            renderSimReviewGrid(computeSimEntryAnalysis(simReviewState.entry));
            renderSimReviewQuestion();
          } else if (e.key === "ArrowRight" && simReviewState.currentIndex > 0) {
            e.preventDefault();
            simReviewState.currentIndex--;
            simReviewState.notesExpanded = false;
            renderSimReviewGrid(computeSimEntryAnalysis(simReviewState.entry));
            renderSimReviewQuestion();
          } else if (lowerKey === "s" || lowerKey === "f") {
            const curQ = simReviewState.items[simReviewState.currentIndex]?.q;
            if (curQ) {
              e.preventDefault();
              toggleQuestionFlag(curQ.id, "star");
              renderSimReviewQuestion();
            }
          } else if (lowerKey === "n") {
            e.preventDefault();
            simReviewState.notesExpanded = !simReviewState.notesExpanded;
            renderSimReviewNotesSection(true);
          }
        }
        return;
      }
      if (currentMode === "analytics" || currentMode === "leaderboard" || currentMode === "wisdom") return;
      if (filteredList.length === 0) return;

      const q = filteredList[currentIndex];
      const order = getOptionOrder(q);
      const optIdx = getOptionShortcutIndex(e);

      if (optIdx >= 0 && optIdx < order.length) {
        if (e.shiftKey) {
          e.preventDefault();
          toggleStrike(q.id, order[optIdx]);
        } else if (currentMode !== "flashcard") {
          handleAnswer(q, order[optIdx]);
        }
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        nextQuestion();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        prevQuestion();
      } else if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (currentMode === "flashcard" && !flashcardRevealed) revealFlashcard();
        else nextQuestion();
      } else if (lowerKey === "s" || lowerKey === "f") {
        toggleFlag("star");
      } else if (lowerKey === "n") {
        e.preventDefault();
        toggleNotesDrawer();
      } else if (lowerKey === "r") {
        shuffleFilteredQuestions();
      }
    });
  }

  // ============================================================
  // Admin Auth, Question Overrides & Moderation Dashboard
  // ============================================================

  function isFullAdmin() {
    return Boolean(adminState.authenticated);
  }

  function isSupervisor() {
    return Boolean(userIdentity?.role === "supervisor" && !userBlockedInfo.blocked);
  }

  function canEditQuestions() {
    return isFullAdmin() || isSupervisor();
  }

  function canModerate() {
    return isFullAdmin() || isSupervisor();
  }

  function saveAdminToken(token, expiresAt, rememberDevice, sessionId = null) {
    clearAdminTokens();
    adminState = {
      authenticated: true,
      token,
      rememberDevice: Boolean(rememberDevice),
      expiresAt: Number(expiresAt) || 0,
      sessionId: sessionId || null,
    };
    try {
      const payload = JSON.stringify({
        token,
        expiresAt: adminState.expiresAt,
        sessionId: adminState.sessionId,
      });
      if (rememberDevice) localStorage.setItem(ADMIN_TOKEN_LOCAL_KEY, payload);
      else sessionStorage.setItem(ADMIN_TOKEN_SESSION_KEY, payload);
    } catch {}
  }

  function clearAdminTokens() {
    adminState = { authenticated: false, token: null, rememberDevice: false, expiresAt: 0, sessionId: null };
    adminBroadcastCache = null;
    try {
      localStorage.removeItem(ADMIN_TOKEN_LOCAL_KEY);
      sessionStorage.removeItem(ADMIN_TOKEN_SESSION_KEY);
    } catch {}
  }

  function loadStoredAdminToken() {
    try {
      const sessRaw = sessionStorage.getItem(ADMIN_TOKEN_SESSION_KEY);
      if (sessRaw) {
        const parsed = JSON.parse(sessRaw);
        if (parsed?.token) return { token: parsed.token, rememberDevice: false, sessionId: parsed.sessionId || null };
      }
      const localRaw = localStorage.getItem(ADMIN_TOKEN_LOCAL_KEY);
      if (localRaw) {
        const parsed = JSON.parse(localRaw);
        if (parsed?.token) return { token: parsed.token, rememberDevice: true, sessionId: parsed.sessionId || null };
      }
    } catch {}
    return null;
  }

  function updateAdminUI() {
    const panelBtn = el("btnAdminPanel");
    const panelIcon = el("btnAdminPanelIcon");
    const panelLabel = el("btnAdminPanelLabel");
    const hasPanel = canEditQuestions();
    const full = isFullAdmin();
    const supOnly = !full && isSupervisor();

    if (panelBtn) {
      panelBtn.classList.toggle("hidden", !hasPanel);
      panelBtn.classList.toggle("is-supervisor", supOnly);
      const title = supOnly ? "דאשבורד למפקח (שאלות ששונו/הוסרו ומודרציה)" : "לוח בקרה למנהל";
      panelBtn.title = title;
      panelBtn.setAttribute("aria-label", supOnly ? "דאשבורד למפקח" : "לוח בקרה למנהל");
    }
    if (panelIcon) panelIcon.textContent = supOnly ? "🎓" : "🛡️";
    if (panelLabel) panelLabel.textContent = supOnly ? "דאשבורד למפקח" : "מנהל";

    el("adminQuestionActions")?.classList.toggle("hidden", !hasPanel);
    if (isStudyMode(currentMode) && filteredList.length > 0) {
      const q = filteredList[currentIndex];
      if (q) {
        renderProblemBanner(el("qProblemBanner"), q);
        renderNotesSection(q, true);
      }
    } else if (currentMode === "exam" && simState.active) {
      const simQ = simState.questions[simState.currentIndex];
      if (simQ) renderProblemBanner(el("simProblemBanner"), simQ);
    } else if (currentMode === "exam" && simReviewState.active) {
      const revItem = simReviewState.items[simReviewState.currentIndex];
      if (revItem?.q) {
        renderProblemBanner(el("simReviewProblemBanner"), revItem.q);
        renderSimReviewNotesSection(true);
      }
    } else if (currentMode === "wisdom") {
      renderWisdomView({ preserveScroll: true });
    }
  }

  async function moderatorFetch(path, options = {}) {
    if (isFullAdmin()) {
      return adminFetch(path, options);
    }
    if (!isSupervisor()) {
      throw new Error("נדרשת הרשאת מפקח או מנהל.");
    }
    if (!isCloudApiConfigured()) {
      throw new Error("כתובת ה-Worker טרם הוגדרה ב-app.js (CLOUD_API_BASE).");
    }
    const headers = {
      ...(options.headers || {}),
      "X-User-Id": userIdentity.userId,
      "X-Client-Secret": userIdentity.clientSecret,
    };
    if (options.body && !headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }
    const res = await fetch(`${CLOUD_API_BASE}${path}`, {
      ...options,
      headers,
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 || res.status === 403) {
      userIdentity = { ...userIdentity, role: "user" };
      saveUserIdentity();
      updateAdminUI();
      closeAdminQuestionModal();
      closeAdminDashboardModal();
      throw new Error(data.error || "אין לך יותר הרשאת מפקח.");
    }
    if (!res.ok) {
      throw new Error(data.error || `HTTP ${res.status}`);
    }
    return data;
  }

  function questionOverrideFetch(path, options = {}) {
    return moderatorFetch(path, options);
  }

  async function adminFetch(path, options = {}) {
    if (!isCloudApiConfigured()) {
      throw new Error("כתובת ה-Worker טרם הוגדרה ב-app.js (CLOUD_API_BASE).");
    }
    const headers = {
      ...(options.headers || {}),
    };
    if (options.body && !headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }
    if (adminState.token) {
      headers.Authorization = `Bearer ${adminState.token}`;
    }
    if (userIdentity?.userId && userIdentity?.clientSecret) {
      if (!headers["X-User-Id"]) headers["X-User-Id"] = userIdentity.userId;
      if (!headers["X-Client-Secret"]) headers["X-Client-Secret"] = userIdentity.clientSecret;
    }
    const res = await fetch(`${CLOUD_API_BASE}${path}`, {
      ...options,
      headers,
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) {
      clearAdminTokens();
      updateAdminUI();
      closeAdminDashboardModal();
      closeAdminQuestionModal();
      showToast("🔒 פג תוקף חיבור המנהל — יש להתחבר מחדש.");
      openAdminLoginModal();
      throw new Error(data.error || "Unauthorized");
    }
    if (!res.ok) {
      throw new Error(data.error || `HTTP ${res.status}`);
    }
    return data;
  }

  async function initAdminAuth() {
    let shouldOpenAdmin = false;
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("admin") === "1") {
        shouldOpenAdmin = true;
        params.delete("admin");
        const qs = params.toString();
        const cleanUrl = window.location.pathname + (qs ? `?${qs}` : "") + window.location.hash;
        history.replaceState(null, "", cleanUrl);
      }
    } catch {}

    const stored = loadStoredAdminToken();
    if (stored && isCloudApiConfigured()) {
      try {
        const verifyHeaders = { Authorization: `Bearer ${stored.token}` };
        if (userIdentity?.userId && userIdentity?.clientSecret) {
          verifyHeaders["X-User-Id"] = userIdentity.userId;
          verifyHeaders["X-Client-Secret"] = userIdentity.clientSecret;
        }
        const res = await fetch(`${CLOUD_API_BASE}/api/admin/verify`, {
          headers: verifyHeaders,
          cache: "no-store",
        });
        if (res.ok) {
          const data = await res.json().catch(() => ({}));
          if (data.upgradedToken) {
            saveAdminToken(data.upgradedToken, data.expiresAt, stored.rememberDevice, data.sessionId || null);
          } else {
            adminState = {
              authenticated: true,
              token: stored.token,
              rememberDevice: stored.rememberDevice,
              expiresAt: Number(data.expiresAt) || 0,
              sessionId: data.sessionId || stored.sessionId || null,
            };
          }
          updateAdminUI();
        } else {
          clearAdminTokens();
          updateAdminUI();
        }
      } catch {
        // Network issue: keep token for retry when online, don't unlock admin UI silently
        updateAdminUI();
      }
    } else if (stored && !isCloudApiConfigured()) {
      clearAdminTokens();
      updateAdminUI();
    } else {
      updateAdminUI();
    }

    if (shouldOpenAdmin) {
      openAdminEntry();
    }
  }

  function openAdminEntry() {
    if (canEditQuestions()) openAdminDashboardModal();
    else openAdminLoginModal();
  }

  function openAdminLoginModal() {
    const errEl = el("adminLoginError");
    if (errEl) {
      errEl.classList.add("hidden");
      errEl.textContent = "";
    }
    const pwdEl = el("adminPasswordInput");
    if (pwdEl) pwdEl.value = "";
    el("adminLoginModal").classList.remove("hidden");
    setTimeout(() => pwdEl?.focus(), 30);
  }

  function closeAdminLoginModal() {
    el("adminLoginModal")?.classList.add("hidden");
  }

  async function handleAdminLoginSubmit(e) {
    e.preventDefault();
    const errEl = el("adminLoginError");
    const submitBtn = el("btnSubmitAdminLogin");
    const password = el("adminPasswordInput").value;
    const rememberDevice = el("adminRememberDevice").checked;

    errEl.classList.add("hidden");
    if (!isCloudApiConfigured()) {
      errEl.textContent = "יש להגדיר את כתובת ה-Worker ב-CLOUD_API_BASE בתוך app.js לאחר הפריסה.";
      errEl.classList.remove("hidden");
      return;
    }

    submitBtn.disabled = true;
    const origText = submitBtn.textContent;
    submitBtn.textContent = "מאמת...";

    try {
      const res = await fetch(`${CLOUD_API_BASE}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password,
          userId: userIdentity?.userId || "",
          clientSecret: userIdentity?.clientSecret || "",
          name: userIdentity?.name || "",
          emoji: userIdentity?.emoji || "",
          category: userIdentity?.category || "",
          deviceLabel: getDeviceLabel(),
          rememberDevice,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.token) {
        throw new Error(data.error || "התחברות נכשלה");
      }
      saveAdminToken(data.token, data.expiresAt, rememberDevice, data.sessionId || null);
      markCloudIdentityRegistered();
      closeAdminLoginModal();
      updateAdminUI();
      showToast("🛡️ התחברת בהצלחה כמנהל!");
    } catch (err) {
      errEl.textContent = err?.message || "שגיאה בהתחברות";
      errEl.classList.remove("hidden");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = origText;
    }
  }

  function adminLogout() {
    const tokenToRevoke = adminState.token;
    if (tokenToRevoke && isCloudApiConfigured()) {
      try {
        fetch(`${CLOUD_API_BASE}/api/admin/logout`, {
          method: "POST",
          headers: { Authorization: `Bearer ${tokenToRevoke}` },
          keepalive: true,
        }).catch(() => {});
      } catch {}
    }
    clearAdminTokens();
    closeAdminDashboardModal();
    closeAdminQuestionModal();
    updateAdminUI();
    showToast("🚪 התנתקת ממצב מנהל.");
  }

  // Admin Question Editor
  function getAllKnownSubjects() {
    const set = new Set(Object.keys(SUBJECT_EMOJIS));
    RAW_QUESTIONS.forEach((q) => {
      if (q.subject) set.add(q.subject);
    });
    Object.values(questionOverrides).forEach((ov) => {
      if (ov?.subject) set.add(ov.subject);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, "he"));
  }

  function renderAdminDraftOptions() {
    const listEl = el("adminEditOptionsList");
    listEl.innerHTML = "";
    adminDraftOptions.forEach((opt, idx) => {
      const row = document.createElement("div");
      row.className = "admin-option-row" + (opt.isCorrect ? " is-correct" : "");

      const letter = document.createElement("span");
      letter.className = "admin-opt-letter";
      letter.textContent = `${HEBREW_LETTERS[idx] || idx + 1}.`;

      const textarea = document.createElement("textarea");
      textarea.className = "admin-opt-input";
      textarea.rows = 2;
      textarea.value = opt.text;
      textarea.placeholder = `נוסח מסיח ${HEBREW_LETTERS[idx] || idx + 1}...`;
      textarea.addEventListener("input", (e) => {
        adminDraftOptions[idx].text = e.target.value;
      });

      const correctLabel = document.createElement("label");
      correctLabel.className = "admin-opt-correct-label";
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = Boolean(opt.isCorrect);
      cb.addEventListener("change", (e) => {
        adminDraftOptions[idx].isCorrect = e.target.checked;
        row.classList.toggle("is-correct", e.target.checked);
      });
      const cbSpan = document.createElement("span");
      cbSpan.textContent = "נכונה";
      correctLabel.append(cb, cbSpan);

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "note-card-action-btn danger admin-opt-del-btn";
      delBtn.textContent = "🗑️";
      delBtn.title = "הסר מסיח";
      delBtn.disabled = adminDraftOptions.length <= 2;
      delBtn.onclick = () => {
        if (adminDraftOptions.length <= 2) return;
        adminDraftOptions.splice(idx, 1);
        renderAdminDraftOptions();
      };

      row.append(letter, textarea, correctLabel, delBtn);
      listEl.appendChild(row);
    });

    const addBtn = el("btnAdminAddOption");
    if (addBtn) addBtn.disabled = adminDraftOptions.length >= 6;
  }

  function addAdminDraftOption() {
    if (adminDraftOptions.length >= 6) return;
    adminDraftOptions.push({ text: "", isCorrect: false });
    renderAdminDraftOptions();
  }

  function openAdminQuestionModal(qId) {
    if (!canEditQuestions()) {
      openAdminLoginModal();
      return;
    }
    const rawQ = RAW_Q_MAP.get(qId);
    if (!rawQ) return;
    activeAdminEditQId = qId;

    const ov = questionOverrides[qId];
    const effective = applyOverrideToQuestion(rawQ, ov);

    const actorSuffix = ov?.updatedByName
      ? ` · ${ov.hidden ? "הוסרה" : "שונתה"} ע״י ${ov.updatedByEmoji || (ov.updatedByRole === "supervisor" ? "🎓" : "🛡️")} ${ov.updatedByName}`
      : "";
    el("adminEditQLabel").textContent = `${rawQ.exam} · שאלה ${rawQ.num} · ${rawQ.id}${actorSuffix}`;

    const subjSelect = el("adminEditSubject");
    subjSelect.innerHTML = "";
    getAllKnownSubjects().forEach((subj) => {
      const opt = document.createElement("option");
      opt.value = subj;
      opt.textContent = formatSubject(subj);
      subjSelect.appendChild(opt);
    });
    subjSelect.value = effective.subject;

    el("adminEditStem").value = effective.stem;
    el("adminEditAllAccepted").checked = Boolean(effective.allAccepted);
    el("adminEditAppealNote").value = effective.appealNote || "";

    const correctSet = new Set(effective.correct || []);
    adminDraftOptions = (effective.options || []).map((opt, idx) => ({
      text: opt.text || "",
      isCorrect: correctSet.has(idx),
    }));
    renderAdminDraftOptions();

    const isHidden = Boolean(ov?.hidden);
    const hideBtn = el("btnAdminToggleHideQuestion");
    hideBtn.textContent = isHidden ? "♻️ שחזר שאלה לבנק" : "🗑️ הסר שאלה מהבנק";
    hideBtn.classList.toggle("btn-danger", !isHidden);
    hideBtn.classList.toggle("btn-success", isHidden);

    el("btnAdminResetQuestion").classList.toggle("hidden", !ov);
    el("adminQuestionModal").classList.remove("hidden");
  }

  function closeAdminQuestionModal() {
    activeAdminEditQId = null;
    el("adminQuestionModal")?.classList.add("hidden");
  }

  async function saveAdminQuestionOverride() {
    const qId = activeAdminEditQId;
    if (!qId) return;

    const stem = el("adminEditStem").value.trim();
    const subject = el("adminEditSubject").value;
    const allAccepted = el("adminEditAllAccepted").checked;
    const appealNote = el("adminEditAppealNote").value.trim();

    if (!stem) {
      showToast("❌ נוסח השאלה לא יכול להיות ריק.");
      return;
    }
    const cleanOptions = adminDraftOptions.map((opt, idx) => ({
      letter: HEBREW_LETTERS[idx],
      text: opt.text.trim(),
    }));
    if (cleanOptions.length < 2 || cleanOptions.some((o) => !o.text)) {
      showToast("❌ יש למלא נוסח תקין בכל המסיחים (מינימום 2).");
      return;
    }
    const correct = [];
    adminDraftOptions.forEach((opt, idx) => {
      if (opt.isCorrect) correct.push(idx);
    });
    if (correct.length === 0) {
      showToast("❌ יש לסמן לפחות תשובה נכונה אחת.");
      return;
    }

    const saveBtn = el("btnAdminSaveQuestion");
    saveBtn.disabled = true;
    try {
      const existingHidden = Boolean(questionOverrides[qId]?.hidden);
      const data = await questionOverrideFetch(`/api/admin/overrides/${encodeURIComponent(qId)}`, {
        method: "PUT",
        body: JSON.stringify({
          hidden: existingHidden,
          stem,
          options: cleanOptions,
          correct,
          allAccepted,
          appealNote,
          subject,
        }),
      });
      if (data.override) {
        questionOverrides[qId] = data.override;
        saveQuestionOverridesCache();
        rebuildEffectiveQuestions({ render: true });
        if (!el("adminDashboardModal").classList.contains("hidden")) {
          renderAdminOverridesTab();
        }
      }
      closeAdminQuestionModal();
      showToast("💾 השאלה עודכנה ונשמרה בענן לכולם!");
    } catch (err) {
      showToast(`❌ שגיאה בשמירה: ${err.message}`);
    } finally {
      saveBtn.disabled = false;
    }
  }

  async function adminToggleHideQuestion(qId, shouldHide) {
    const rawQ = RAW_Q_MAP.get(qId);
    if (!rawQ) return;
    if (shouldHide && !confirm(`להסיר את שאלה ${rawQ.num} (${rawQ.exam}) מהבנק עבור כל המשתמשים? ניתן לשחזר מלוח הבקרה.`)) {
      return;
    }
    try {
      const data = await questionOverrideFetch(`/api/admin/overrides/${encodeURIComponent(qId)}`, {
        method: "PUT",
        body: JSON.stringify({ hidden: Boolean(shouldHide) }),
      });
      if (data.override) {
        questionOverrides[qId] = data.override;
        saveQuestionOverridesCache();
        rebuildEffectiveQuestions({ render: true });
      }
      if (activeAdminEditQId === qId) closeAdminQuestionModal();
      if (!el("adminDashboardModal").classList.contains("hidden")) {
        renderAdminOverridesTab();
      }
      showToast(shouldHide ? "🗑️ השאלה הוסרה מהבנק לכולם." : "♻️ השאלה שוחזרה לבנק!");
    } catch (err) {
      showToast(`❌ שגיאה בעדכון שאלה: ${err.message}`);
    }
  }

  async function resetAdminQuestionOverride(qId) {
    if (!confirm("לאפס שאלה זו חזרה לנוסח המקורי מ-questions_data.js?")) return;
    try {
      await questionOverrideFetch(`/api/admin/overrides/${encodeURIComponent(qId)}`, {
        method: "DELETE",
      });
      delete questionOverrides[qId];
      saveQuestionOverridesCache();
      rebuildEffectiveQuestions({ render: true });
      if (activeAdminEditQId === qId) closeAdminQuestionModal();
      if (!el("adminDashboardModal").classList.contains("hidden")) {
        renderAdminOverridesTab();
      }
      showToast("↩️ השאלה אופסה למקור בהצלחה.");
    } catch (err) {
      showToast(`❌ שגיאה באיפוס שאלה: ${err.message}`);
    }
  }

  async function adminDeleteNote(qId, targetUserId) {
    if (!confirm("למחוק את הערת הקהילה של משתמש זה לצמיתות?")) return;
    try {
      await moderatorFetch(`/api/admin/notes/${encodeURIComponent(qId)}/${encodeURIComponent(targetUserId)}`, {
        method: "DELETE",
      });
      if (communityNotes[qId]) {
        delete communityNotes[qId][targetUserId];
        if (Object.keys(communityNotes[qId]).length === 0) delete communityNotes[qId];
      }
      if (communityNoteReplies[qId]?.[targetUserId]) {
        delete communityNoteReplies[qId][targetUserId];
        if (Object.keys(communityNoteReplies[qId]).length === 0) delete communityNoteReplies[qId];
        saveCommunityNoteRepliesCache();
      }
      if (targetUserId === userIdentity.userId && progress.notes && Object.prototype.hasOwnProperty.call(progress.notes, qId)) {
        delete progress.notes[qId];
        if (!progress.noteUpdatedAt) progress.noteUpdatedAt = {};
        progress.noteUpdatedAt[qId] = Date.now();
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
        } catch {}
      }
      lastNoteMutationAt = Date.now();
      leaderboardLastFetchedAt = 0;
      saveCommunityNotesCache();
      refreshActiveNotesUI(qId, true);
      if (!el("adminDashboardModal").classList.contains("hidden")) {
        renderAdminModerationTab();
      }
      showToast("🗑️ ההערה הוסרה בהצלחה.");
    } catch (err) {
      showToast(`❌ שגיאה במחיקת הערה: ${err.message}`);
    }
  }

  async function adminDeleteNoteReply(qId, noteUserId, replyId) {
    if (!confirm(isFullAdmin() ? "למחוק תגובה זו (ותגובות המשנה שלה) כמנהל?" : "למחוק תגובה זו (ותגובות המשנה שלה) כמפקח?")) return;
    try {
      await moderatorFetch(`/api/admin/note-replies/${encodeURIComponent(replyId)}`, {
        method: "DELETE",
      });
      removeReplyLocallyWithDescendants(qId, noteUserId, replyId);
      saveCommunityNoteRepliesCache();
      refreshActiveNotesUI(qId, true);
      if (!el("adminDashboardModal").classList.contains("hidden")) {
        renderAdminModerationTab();
      }
      showToast("🗑️ התגובה הוסרה בהצלחה.");
    } catch (err) {
      showToast(`❌ שגיאה במחיקת תגובה: ${err.message}`);
    }
  }

  async function adminClearProblemFlags(qId, problemUserId) {
    if (!confirm("לנקות את כל סימוני האי-דיוק מדיווח בעיה זה?")) return;
    try {
      await moderatorFetch(`/api/admin/problem-flags/${encodeURIComponent(qId)}/${encodeURIComponent(problemUserId)}`, {
        method: "DELETE",
      });
      if (communityProblemFlags[qId]?.[problemUserId]) {
        delete communityProblemFlags[qId][problemUserId];
        if (Object.keys(communityProblemFlags[qId]).length === 0) delete communityProblemFlags[qId];
        saveCommunityProblemFlagsCache();
      }
      refreshActiveQuestionProblemViews();
      if (!el("adminDashboardModal").classList.contains("hidden")) {
        renderAdminModerationTab();
      }
      showToast("✓ סימוני האי-דיוק נוקו בהצלחה.");
    } catch (err) {
      showToast(`❌ שגיאה בניקוי סימונים: ${err.message}`);
    }
  }

  async function adminDeleteProblem(qId, targetUserId) {
    if (!confirm("להסיר את דיווח הבעיה של משתמש זה לצמיתות?")) return;
    try {
      await moderatorFetch(`/api/admin/problems/${encodeURIComponent(qId)}/${encodeURIComponent(targetUserId)}`, {
        method: "DELETE",
      });
      if (communityProblems[qId]) {
        delete communityProblems[qId][targetUserId];
        if (Object.keys(communityProblems[qId]).length === 0) delete communityProblems[qId];
      }
      if (communityProblemFlags[qId]?.[targetUserId]) {
        delete communityProblemFlags[qId][targetUserId];
        if (Object.keys(communityProblemFlags[qId]).length === 0) delete communityProblemFlags[qId];
        saveCommunityProblemFlagsCache();
      }
      if (targetUserId === userIdentity.userId && progress.flags?.[qId]?.problem) {
        delete progress.flags[qId].problem;
        if (Object.keys(progress.flags[qId]).length === 0) delete progress.flags[qId];
        if (!progress.flagUpdatedAt) progress.flagUpdatedAt = {};
        if (!progress.flagUpdatedAt[qId]) progress.flagUpdatedAt[qId] = {};
        progress.flagUpdatedAt[qId].problem = Date.now();
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
        } catch {}
      }
      saveCommunityProblemsCache();
      refreshActiveQuestionProblemViews();
      if (!el("adminDashboardModal").classList.contains("hidden")) {
        renderAdminModerationTab();
      }
      showToast("🗑️ הדיווח הוסר בהצלחה.");
    } catch (err) {
      showToast(`❌ שגיאה במחיקת דיווח: ${err.message}`);
    }
  }

  // Admin / Supervisor Dashboard Modal
  function openAdminDashboardModal() {
    if (!canEditQuestions()) {
      openAdminLoginModal();
      return;
    }
    const full = isFullAdmin();
    const titleEl = el("adminDashboardTitle");
    if (titleEl) {
      titleEl.textContent = full ? "🛡️ לוח בקרה למנהל" : "🎓 דאשבורד למפקח";
    }
    el("btnAdminLogout")?.classList.toggle("hidden", !full);
    document.querySelectorAll(".admin-tab-btn").forEach((btn) => {
      const tabKey = btn.dataset.adminTab;
      const allowedForSup = tabKey === "overrides" || tabKey === "moderation";
      btn.classList.toggle("hidden", !full && !allowedForSup);
    });

    if (!full && adminActiveTab !== "overrides" && adminActiveTab !== "moderation") {
      adminActiveTab = "overrides";
    }
    el("adminDashboardModal").classList.remove("hidden");
    switchAdminTab(adminActiveTab);
    if (full) {
      loadAdminUsers(false);
      loadAdminFeedback(false);
    }
  }

  function closeAdminDashboardModal() {
    el("adminDashboardModal")?.classList.add("hidden");
    maybeShowPendingSiteAnnouncement();
  }

  function switchAdminTab(tab) {
    const full = isFullAdmin();
    const canMod = canModerate();
    if (full) {
      adminActiveTab = tab || "users";
    } else if (canMod) {
      adminActiveTab = tab === "moderation" ? "moderation" : "overrides";
    } else {
      adminActiveTab = "overrides";
    }
    document.querySelectorAll(".admin-tab-btn").forEach((btn) => {
      const active = btn.dataset.adminTab === adminActiveTab;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    el("adminTabUsers").classList.toggle("hidden", !full || adminActiveTab !== "users");
    el("adminTabOverrides").classList.toggle("hidden", !canMod || adminActiveTab !== "overrides");
    el("adminTabModeration").classList.toggle("hidden", !canMod || adminActiveTab !== "moderation");
    el("adminTabFeedback")?.classList.toggle("hidden", !full || adminActiveTab !== "feedback");
    el("adminTabBroadcast")?.classList.toggle("hidden", !full || adminActiveTab !== "broadcast");
    el("adminTabTraffic")?.classList.toggle("hidden", !full || adminActiveTab !== "traffic");

    if (adminActiveTab === "users" && full) renderAdminUsersTab();
    else if (adminActiveTab === "overrides" && canMod) renderAdminOverridesTab();
    else if (adminActiveTab === "moderation" && canMod) renderAdminModerationTab();
    else if (adminActiveTab === "feedback" && full) renderAdminFeedbackTab();
    else if (adminActiveTab === "broadcast" && full) {
      renderAdminBroadcastTab();
      if (!adminBroadcastCache && !adminBroadcastLoading) loadAdminBroadcast(false);
    }
    else if (adminActiveTab === "traffic" && full) {
      renderAdminTrafficTab();
      if (!adminMetricsCache && !adminMetricsLoading) loadAdminMetrics(false, false);
    }
  }

  async function loadAdminUsers(showFeedback = false) {
    if (!adminState.authenticated) return;
    try {
      const data = await adminFetch("/api/admin/users");
      adminUsersCache = Array.isArray(data.users) ? data.users : [];
      adminSessionsCache = Array.isArray(data.adminSessions) ? data.adminSessions : [];
      currentAdminSessionId = data.currentAdminSessionId || adminState.sessionId || null;
      if (Array.isArray(data.customIdentities)) {
        adminCustomIdentitiesCache = data.customIdentities;
        customIdentitiesList = data.customIdentities;
        saveCustomIdentitiesCache();
      }
      takenNamesMap = {};
      adminUsersCache.forEach((u) => {
        if (u.name && u.userId && !u.orphanBlocked) takenNamesMap[u.name] = u.userId;
      });
      saveTakenNamesCache();
      renderAdminUsersTab();
      if (showFeedback) showToast("🔄 רשימת המשתמשים רועננה.");
    } catch (err) {
      if (showFeedback) showToast(`❌ שגיאה בטעינת משתמשים: ${err.message}`);
    }
  }

  async function adminSetUserRole(userId, name, nextRole) {
    const isPromoting = nextRole === "supervisor";
    const confirmMsg = isPromoting
      ? `למנות את "${name}" (${userId}) למפקח? למפקח יש גישה לדאשבורד למפקח: עריכה והסרה של שאלות ומודרציית תגובות ודיווחים.`
      : `להסיר את הרשאת המפקח מ-"${name}" (${userId})?`;
    if (!confirm(confirmMsg)) return;
    try {
      await adminFetch(`/api/admin/users/${encodeURIComponent(userId)}/role`, {
        method: "POST",
        body: JSON.stringify({ role: nextRole }),
      });
      const target = adminUsersCache.find((u) => u.userId === userId);
      if (target) target.role = nextRole;
      if (userId === userIdentity.userId) {
        userIdentity = { ...userIdentity, role: nextRole };
        saveUserIdentity();
        updateAdminUI();
      }
      renderAdminUsersTab();
      showToast(isPromoting ? `🎓 "${name}" מונה למפקח!` : `ℹ️ הרשאת המפקח הוסרה מ-"${name}".`);
    } catch (err) {
      showToast(`❌ שגיאה בעדכון תפקיד: ${err.message}`);
    }
  }

  async function adminRevokeSession(sessionId, label) {
    const isSelf = Boolean(currentAdminSessionId && sessionId === currentAdminSessionId);
    const confirmMsg = isSelf
      ? "לנתק את סשן המנהל הנוכחי שלך?"
      : `לנתק את חיבור המנהל של ${label || sessionId}?`;
    if (!confirm(confirmMsg)) return;
    try {
      await adminFetch(`/api/admin/sessions/${encodeURIComponent(sessionId)}/revoke`, {
        method: "POST",
      });
      if (isSelf) {
        clearAdminTokens();
        closeAdminDashboardModal();
        closeAdminQuestionModal();
        updateAdminUI();
        showToast("🚪 הסשן הנוכחי נותק.");
        return;
      }
      await loadAdminUsers(false);
      showToast(`🚪 חיבור המנהל של ${label || sessionId} נותק.`);
    } catch (err) {
      showToast(`❌ שגיאה בניתוק סשן: ${err.message}`);
    }
  }

  async function adminReleaseNickname(userId, name) {
    if (!confirm(`לשחרר את הכינוי "${name}" (${userId}) כך שיהיה פנוי למשתמש חדש?`)) return;
    try {
      await adminFetch(`/api/admin/users/${encodeURIComponent(userId)}`, {
        method: "DELETE",
      });
      adminUsersCache = adminUsersCache.filter((u) => u.userId !== userId);
      if (takenNamesMap[name] === userId) {
        delete takenNamesMap[name];
        saveTakenNamesCache();
      }
      renderAdminUsersTab();
      showToast(`🔓 הכינוי "${name}" שוחרר.`);
    } catch (err) {
      showToast(`❌ שגיאה בשחרור כינוי: ${err.message}`);
    }
  }

  async function adminCleanupUnusedUsers() {
    if (!adminState.authenticated) return;
    const btn = el("btnAdminCleanupUnused");
    if (btn) btn.disabled = true;
    try {
      const preview = await adminFetch("/api/admin/users/cleanup-unused", {
        method: "POST",
        body: JSON.stringify({ dryRun: true }),
      });
      const count = Number(preview.count) || 0;
      if (count === 0) {
        showToast("✨ אין כרגע כינויים ריקים ולא פעילים לשחרור.");
        return;
      }
      const parts = [];
      if (preview.phantomCount > 0) parts.push(`${preview.phantomCount} ביקורים קצרצרים (< 15 שנ׳)`);
      if (preview.staleCount > 0) parts.push(`${preview.staleCount} ריקים מעל 24 ש׳`);
      const sample = Array.isArray(preview.sampleNames) && preview.sampleNames.length > 0
        ? `\nדוגמאות: ${preview.sampleNames.join(", ")}${count > preview.sampleNames.length ? "..." : ""}`
        : "";
      const confirmMsg =
        `נמצאו ${count} כינויים ריקים ולא פעילים לשחרור` +
        (parts.length ? ` (${parts.join(" · ")})` : "") +
        `.\nלא יימחק אף משתמש עם התקדמות, הערות, דיווחים, מכשירים מקושרים, הרשאה או חסימה.${sample}\n\nלשחרר את כולם כעת?`;
      if (!confirm(confirmMsg)) return;

      const res = await adminFetch("/api/admin/users/cleanup-unused", {
        method: "POST",
        body: JSON.stringify({ dryRun: false }),
      });
      const released = Number(res.releasedCount) || 0;
      await loadAdminUsers(false);
      showToast(`🧹 שוחררו ${released} כינויים ריקים ולא פעילים.`);
    } catch (err) {
      showToast(`❌ שגיאה בניקוי כינויים: ${err.message}`);
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  function openAdminRenameUserModal(userId) {
    const user = adminUsersCache.find((u) => u.userId === userId);
    if (!user) return;
    activeRenameUserId = userId;
    el("adminRenameUserMeta").textContent = `${user.emoji || "👤"} ${user.name} · ${user.userId}`;
    el("adminRenameNameInput").value = user.name || "";
    el("adminRenameEmojiInput").value = user.emoji || "";
    el("adminRenameCategoryInput").value = user.category || "";

    const quickPick = el("adminRenameQuickPick");
    if (quickPick) {
      const takenSet = new Set(
        adminUsersCache.filter((u) => u.userId !== userId && u.name).map((u) => u.name)
      );
      const pool = getFullIdentityCatalog().filter((item) => !takenSet.has(item.name));
      quickPick.innerHTML = `<option value="">— בחר מהמאגר הפנוי או הקלד ידנית למטה —</option>`;
      pool.forEach((item) => {
        const opt = document.createElement("option");
        opt.value = JSON.stringify({ name: item.name, emoji: item.emoji, category: item.category });
        opt.textContent = `${item.emoji} ${item.name} (${item.category})${item.custom ? " · מותאם" : ""}`;
        quickPick.appendChild(opt);
      });
    }

    const errEl = el("adminRenameError");
    if (errEl) {
      errEl.textContent = "";
      errEl.classList.add("hidden");
    }
    el("adminRenameUserModal")?.classList.remove("hidden");
    setTimeout(() => el("adminRenameNameInput")?.focus(), 30);
  }

  function closeAdminRenameUserModal() {
    activeRenameUserId = null;
    el("adminRenameUserModal")?.classList.add("hidden");
  }

  async function handleAdminRenameUserSubmit(e) {
    e.preventDefault();
    if (!activeRenameUserId) return;
    const errEl = el("adminRenameError");
    const submitBtn = el("btnAdminSaveRename");
    const name = (el("adminRenameNameInput")?.value || "").trim();
    const emoji = (el("adminRenameEmojiInput")?.value || "").trim();
    const category = (el("adminRenameCategoryInput")?.value || "").trim();

    if (errEl) {
      errEl.textContent = "";
      errEl.classList.add("hidden");
    }
    if (!name) {
      if (errEl) {
        errEl.textContent = "יש להזין כינוי חדש.";
        errEl.classList.remove("hidden");
      }
      return;
    }

    submitBtn.disabled = true;
    const origText = submitBtn.textContent;
    submitBtn.textContent = "שומר...";
    try {
      const data = await adminFetch(`/api/admin/users/${encodeURIComponent(activeRenameUserId)}`, {
        method: "PUT",
        body: JSON.stringify({ name, emoji, category }),
      });
      const updated = data.user || { userId: activeRenameUserId, name, emoji, category };
      if (updated.userId === userIdentity.userId) {
        applyServerIdentityUpdate({ ...updated, adminRenamedAt: updated.adminRenamedAt || Date.now() });
      }
      closeAdminRenameUserModal();
      await loadAdminUsers(false);
      await bootstrapCloudState(false);
      showToast(`✏️ שם המשתמש עודכן ל־${updated.emoji || ""} ${updated.name}`);
    } catch (err) {
      if (errEl) {
        errEl.textContent = err?.message || "שגיאה בעדכון שם המשתמש";
        errEl.classList.remove("hidden");
      }
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = origText;
    }
  }

  function openAdminAddNameModal() {
    el("adminAddPoolNameInput").value = "";
    el("adminAddPoolEmojiInput").value = "🩺";
    el("adminAddPoolCategoryInput").value = "מותאם אישית";
    const errEl = el("adminAddNameError");
    if (errEl) {
      errEl.textContent = "";
      errEl.classList.add("hidden");
    }
    el("adminAddNameModal")?.classList.remove("hidden");
    setTimeout(() => el("adminAddPoolNameInput")?.focus(), 30);
  }

  function closeAdminAddNameModal() {
    el("adminAddNameModal")?.classList.add("hidden");
  }

  async function handleAdminAddPoolNameSubmit(e) {
    e.preventDefault();
    const errEl = el("adminAddNameError");
    const submitBtn = el("btnAdminSaveAddName");
    const name = (el("adminAddPoolNameInput")?.value || "").trim();
    const emoji = (el("adminAddPoolEmojiInput")?.value || "").trim() || "✨";
    const category = (el("adminAddPoolCategoryInput")?.value || "").trim() || "מותאם אישית";

    if (errEl) {
      errEl.textContent = "";
      errEl.classList.add("hidden");
    }
    if (!name) {
      if (errEl) {
        errEl.textContent = "יש להזין שם להוספה למאגר.";
        errEl.classList.remove("hidden");
      }
      return;
    }
    if (IDENTITY_CATALOG.some((item) => item.name === name)) {
      if (errEl) {
        errEl.textContent = `הכינוי "${name}" כבר קיים ברשימת הבסיס.`;
        errEl.classList.remove("hidden");
      }
      return;
    }

    submitBtn.disabled = true;
    const origText = submitBtn.textContent;
    submitBtn.textContent = "מוסיף...";
    try {
      await adminFetch("/api/admin/identities/pool", {
        method: "POST",
        body: JSON.stringify({ name, emoji, category }),
      });
      closeAdminAddNameModal();
      await loadAdminUsers(false);
      showToast(`➕ הכינוי "${emoji} ${name}" נוסף למאגר!`);
    } catch (err) {
      if (errEl) {
        errEl.textContent = err?.message || "שגיאה בהוספת שם";
        errEl.classList.remove("hidden");
      }
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = origText;
    }
  }

  async function adminDeletePoolName(name) {
    if (!confirm(`להסיר את "${name}" ממאגר השמות המותאמים? (משתמש שכבר קיבל שם זה ישמור עליו)`)) return;
    try {
      await adminFetch(`/api/admin/identities/pool/${encodeURIComponent(name)}`, {
        method: "DELETE",
      });
      await loadAdminUsers(false);
      showToast(`🗑️ "${name}" הוסר ממאגר השמות.`);
    } catch (err) {
      showToast(`❌ שגיאה בהסרת שם: ${err.message}`);
    }
  }

  function openAdminBlockUserModal(userId) {
    const user = adminUsersCache.find((u) => u.userId === userId);
    if (!user) return;
    activeBlockUserId = userId;
    el("adminBlockUserMeta").textContent = `${user.emoji || "👤"} ${user.name} · ${user.userId}`;
    el("adminBlockReasonInput").value = "";
    el("adminBlockPurgeCheck").checked = false;
    const errEl = el("adminBlockError");
    if (errEl) {
      errEl.textContent = "";
      errEl.classList.add("hidden");
    }
    el("adminBlockUserModal")?.classList.remove("hidden");
    setTimeout(() => el("adminBlockReasonInput")?.focus(), 30);
  }

  function closeAdminBlockUserModal() {
    activeBlockUserId = null;
    el("adminBlockUserModal")?.classList.add("hidden");
  }

  async function handleAdminBlockUserSubmit(e) {
    e.preventDefault();
    if (!activeBlockUserId) return;
    const errEl = el("adminBlockError");
    const submitBtn = el("btnAdminConfirmBlock");
    const reason = (el("adminBlockReasonInput")?.value || "").trim();
    const purgeContent = Boolean(el("adminBlockPurgeCheck")?.checked);

    if (errEl) {
      errEl.textContent = "";
      errEl.classList.add("hidden");
    }
    submitBtn.disabled = true;
    const origText = submitBtn.textContent;
    submitBtn.textContent = "חוסם...";
    try {
      await adminFetch(`/api/admin/users/${encodeURIComponent(activeBlockUserId)}/block`, {
        method: "POST",
        body: JSON.stringify({ reason, purgeContent }),
      });
      closeAdminBlockUserModal();
      await loadAdminUsers(false);
      if (purgeContent) {
        await bootstrapCloudState(false);
        await loadAdminFeedback(false);
      }
      showToast("🚫 המשתמש נחסם בהצלחה.");
    } catch (err) {
      if (errEl) {
        errEl.textContent = err?.message || "שגיאה בחסימת משתמש";
        errEl.classList.remove("hidden");
      }
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = origText;
    }
  }

  async function adminUnblockUser(userId, name) {
    if (!confirm(`לבטל את החסימה עבור "${name}" (${userId})?`)) return;
    try {
      await adminFetch(`/api/admin/users/${encodeURIComponent(userId)}/unblock`, {
        method: "POST",
      });
      await loadAdminUsers(false);
      showToast(`✅ החסימה עבור "${name}" בוטלה.`);
    } catch (err) {
      showToast(`❌ שגיאה בביטול חסימה: ${err.message}`);
    }
  }

  function renderAdminSessionsSection() {
    const listEl = el("adminSessionsList");
    const pillEl = el("adminSessionsSummaryPill");
    if (!listEl) return;

    const onlineCount = adminSessionsCache.filter((s) => s.isOnline).length;
    const totalCount = adminSessionsCache.length;
    if (pillEl) {
      pillEl.textContent = `${onlineCount} מחוברים עכשיו · ${totalCount} סשנים פעילים`;
      pillEl.classList.toggle("ok", onlineCount > 0);
    }

    if (totalCount === 0) {
      listEl.innerHTML = `<div class="muted" style="font-size:0.83rem;">אין כרגע סשנים פעילים של מנהלים (סשנים נוצרים בעת התחברות או אימות מנהל).</div>`;
      return;
    }

    listEl.innerHTML = "";
    adminSessionsCache.forEach((s) => {
      const row = document.createElement("div");
      row.className = "admin-session-row" + (s.isOnline ? " is-online" : "");

      const main = document.createElement("div");
      main.className = "admin-session-main";

      const statusBadge = document.createElement("span");
      statusBadge.className = "admin-session-status" + (s.isOnline ? " is-online" : "");
      statusBadge.textContent = s.isOnline ? "🟢 מחובר עכשיו" : "⚪ לא פעיל כעת";

      const identityLabel = s.name
        ? `${s.emoji || "🛡️"} ${s.name}`
        : "🔑 כניסת מנהל ללא פרופיל";
      const nameStrong = document.createElement("strong");
      nameStrong.textContent = identityLabel;

      main.append(statusBadge, nameStrong);

      if (s.userId) {
        const idSpan = document.createElement("span");
        idSpan.className = "muted tabular-text";
        idSpan.style.fontSize = "0.75rem";
        idSpan.textContent = s.userId;
        main.appendChild(idSpan);
      }

      if (s.isCurrent || (currentAdminSessionId && s.sessionId === currentAdminSessionId)) {
        const selfBadge = document.createElement("span");
        selfBadge.className = "admin-user-badge admin-role";
        selfBadge.textContent = "הסשן שלך";
        main.appendChild(selfBadge);
      }

      const meta = document.createElement("div");
      meta.className = "admin-session-meta";

      const details = [];
      if (s.deviceLabel) details.push(`💻 ${s.deviceLabel}`);
      details.push(s.rememberDevice ? "שמור במכשיר" : "סשן זמני");
      details.push(`פעילות: ${formatOnlineRelativeTime(s.lastSeenAt)} (${formatNoteTime(s.lastSeenAt)})`);
      details.push(`התחברות: ${formatNoteTime(s.createdAt)}`);
      const detailsSpan = document.createElement("span");
      detailsSpan.textContent = details.join(" · ");
      meta.appendChild(detailsSpan);

      const revokeBtn = document.createElement("button");
      revokeBtn.type = "button";
      revokeBtn.className = "note-card-action-btn danger";
      revokeBtn.textContent = "🚪 נתק";
      revokeBtn.title = "נתק סשן מנהל זה";
      revokeBtn.onclick = () => adminRevokeSession(s.sessionId, s.name || s.userId || s.sessionId);
      meta.appendChild(revokeBtn);

      row.append(main, meta);
      listEl.appendChild(row);
    });
  }

  function renderAdminUsersTab() {
    const now = Date.now();
    const active24h = adminUsersCache.filter((u) => !u.blocked && now - (Number(u.lastSeenAt) || 0) <= 24 * 60 * 60 * 1000).length;
    const blockedCount = adminUsersCache.filter((u) => u.blocked).length;
    const supervisorsList = adminUsersCache.filter((u) => !u.blocked && u.role === "supervisor");
    const supervisorsOnlineCount = supervisorsList.filter((u) => u.isOnline).length;
    const adminsOnlineCount = adminSessionsCache.filter((s) => s.isOnline).length;
    const takenNamesSet = new Set(adminUsersCache.filter((u) => !u.orphanBlocked).map((u) => u.name));
    const fullCatalog = getFullIdentityCatalog();
    const fullNamesSet = new Set(fullCatalog.map((item) => item.name));
    const takenBaseCount = IDENTITY_CATALOG.filter((item) => takenNamesSet.has(item.name)).length;
    const customPoolList = adminCustomIdentitiesCache.length > 0 ? adminCustomIdentitiesCache : customIdentitiesList;
    const extraUsers = adminUsersCache
      .filter((u) => u && u.name && !u.orphanBlocked && !fullNamesSet.has(u.name))
      .sort((a, b) => String(a.name).localeCompare(String(b.name), "he"));

    el("adminUsersKpis").innerHTML = `
      <div class="kpi-card"><div class="kpi-label">👥 סה״כ משתמשים</div><div class="kpi-value tabular-text">${adminUsersCache.length}</div></div>
      <div class="kpi-card">
        <div class="kpi-label">🏷️ כינויים תפוסים</div>
        <div class="kpi-value tabular-text">${takenNamesSet.size}</div>
        <div class="muted tabular-text" style="font-size:0.75rem;margin-top:2px;">${takenBaseCount}/${IDENTITY_CATALOG.length} בסיס · ${customPoolList.length} מותאמים${extraUsers.length ? ` · +${extraUsers.length} מיוחדים/ממוספרים` : ""}</div>
      </div>
      <div class="kpi-card"><div class="kpi-label">🟢 פעילים ב-24 ש׳</div><div class="kpi-value tabular-text">${active24h}</div></div>
      <div class="kpi-card">
        <div class="kpi-label">🛡️ מחוברים כמנהל</div>
        <div class="kpi-value tabular-text">${adminsOnlineCount}</div>
        <div class="muted tabular-text" style="font-size:0.75rem;margin-top:2px;">${adminSessionsCache.length} סשנים פעילים</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">🎓 מפקחים</div>
        <div class="kpi-value tabular-text">${supervisorsList.length}</div>
        <div class="muted tabular-text" style="font-size:0.75rem;margin-top:2px;">${supervisorsOnlineCount} מחוברים עכשיו</div>
      </div>
      <div class="kpi-card"><div class="kpi-label">🚫 חסומים</div><div class="kpi-value tabular-text">${blockedCount}</div></div>
    `;

    renderAdminSessionsSection();

    const summaryEl = el("adminNamesSummary");
    if (summaryEl) {
      summaryEl.textContent = `🏷️ מפת הכינויים (${IDENTITY_CATALOG.length} בסיס + ${customPoolList.length} מותאמים)`;
    }

    const namesGrid = el("adminNamesGrid");
    namesGrid.innerHTML = "";
    customPoolList.forEach((item) => {
      const chip = document.createElement("span");
      const userObj = adminUsersCache.find((u) => u.name === item.name);
      chip.className = "admin-name-chip custom" + (userObj ? " taken" : "");
      chip.title = userObj
        ? `מותאם אישית · תפוס · פעילות אחרונה: ${formatNoteTime(userObj.lastSeenAt)}`
        : `מותאם אישית · פנוי (${item.category})`;
      const labelSpan = document.createElement("span");
      labelSpan.textContent = `${item.emoji} ${item.name}`;
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "admin-name-chip-del";
      delBtn.textContent = "×";
      delBtn.title = `הסר את "${item.name}" מהמאגר`;
      delBtn.onclick = (ev) => {
        ev.stopPropagation();
        adminDeletePoolName(item.name);
      };
      chip.append(labelSpan, delBtn);
      namesGrid.appendChild(chip);
    });
    IDENTITY_CATALOG.forEach((item) => {
      const chip = document.createElement("span");
      const userObj = adminUsersCache.find((u) => u.name === item.name);
      chip.className = "admin-name-chip" + (userObj ? " taken" : "");
      chip.textContent = `${item.emoji} ${item.name}`;
      chip.title = userObj
        ? `תפוס · פעילות אחרונה: ${formatNoteTime(userObj.lastSeenAt)}`
        : `פנוי (${item.category})`;
      namesGrid.appendChild(chip);
    });
    extraUsers.forEach((u) => {
      const chip = document.createElement("span");
      chip.className = "admin-name-chip taken";
      chip.textContent = `${u.emoji || "👤"} ${u.name}`;
      chip.title = `תפוס (מיוחד/ממוספר) · פעילות אחרונה: ${formatNoteTime(u.lastSeenAt)}`;
      namesGrid.appendChild(chip);
    });

    const term = (el("adminUsersSearch")?.value || "").trim().toLowerCase();
    const filteredUsers = adminUsersCache.filter((u) => {
      if (adminUsersFilter === "active" && u.blocked) return false;
      if (adminUsersFilter === "admins" && !u.adminConnected) return false;
      if (adminUsersFilter === "supervisors" && (u.blocked || u.role !== "supervisor")) return false;
      if (adminUsersFilter === "blocked" && !u.blocked) return false;
      if (!term) return true;
      return (
        String(u.name || "").toLowerCase().includes(term) ||
        String(u.category || "").toLowerCase().includes(term) ||
        String(u.userId || "").toLowerCase().includes(term) ||
        String(u.blockedReason || "").toLowerCase().includes(term)
      );
    });

    const listWrap = el("adminUsersList");
    if (filteredUsers.length === 0) {
      listWrap.innerHTML = `<div class="community-notes-empty" style="padding:16px;">לא נמצאו משתמשים תואמים.</div>`;
      return;
    }

    const table = document.createElement("table");
    table.className = "admin-users-table";
    table.innerHTML = `
      <thead>
        <tr>
          <th>כינוי</th>
          <th>קטגוריה</th>
          <th>כניסה ראשונה</th>
          <th>פעילות אחרונה</th>
          <th>הערות / דיווחים</th>
          <th>פעולות</th>
        </tr>
      </thead>
      <tbody></tbody>
    `;
    const tbody = table.querySelector("tbody");
    filteredUsers.forEach((u) => {
      const tr = document.createElement("tr");
      if (u.blocked) tr.className = "is-blocked-user";
      const syncTag = u.hasSyncCode ? " · ☁️ מסונכרן" : "";
      const onlineBadge = u.isOnline
        ? `<span class="admin-user-badge online" title="פעיל ב-5 הדקות האחרונות">🟢 מחובר</span>`
        : "";
      const adminBadge = u.adminConnected
        ? `<span class="admin-user-badge admin-role" title="${u.adminOnline ? "מחובר כמנהל עכשיו" : "בעל סשן מנהל פעיל"}">🛡️ ${u.adminOnline ? "מנהל מחובר" : "סשן מנהל"}</span>`
        : "";
      const supervisorBadge = !u.blocked && u.role === "supervisor"
        ? `<span class="admin-user-badge supervisor" title="מפקח — גישה לדאשבורד למפקח (שאלות ומודרציה)">🎓 מפקח</span>`
        : "";
      const blockedBadge = u.blocked
        ? `<span class="admin-user-badge blocked" title="${escapeHtml(u.blockedReason || "חסום")}">🚫 חסום</span>`
        : "";
      const renamedBadge = u.adminRenamedAt
        ? `<span class="admin-user-badge renamed" title="שם עודכן ע״י מנהל">✏️ עודכן</span>`
        : "";
      const reasonLine = u.blocked && u.blockedReason
        ? `<br/><span class="muted" style="font-size:0.72rem;color:var(--danger-ink);">סיבה: ${escapeHtml(u.blockedReason)}</span>`
        : "";
      tr.innerHTML = `
        <td><strong>${escapeHtml(u.emoji)} ${escapeHtml(u.name)}</strong>${onlineBadge}${adminBadge}${supervisorBadge}${blockedBadge}${renamedBadge}<br/><span class="muted" style="font-size:0.72rem;">${escapeHtml(u.userId)}${syncTag}</span>${reasonLine}</td>
        <td>${escapeHtml(u.category || "—")}</td>
        <td>${escapeHtml(formatNoteTime(u.firstSeenAt) || "—")}</td>
        <td>${escapeHtml(formatNoteTime(u.lastSeenAt) || "—")}</td>
        <td>📝 ${Number(u.solvedCount) || 0} פתורות · 💬 ${Number(u.notesCount) || 0} · ⚠️ ${Number(u.problemsCount) || 0}</td>
        <td></td>
      `;
      const actionTd = tr.lastElementChild;
      const actionWrap = document.createElement("div");
      actionWrap.className = "admin-user-actions-cell";

      if (!u.orphanBlocked && !u.blocked) {
        const isSup = u.role === "supervisor";
        const supBtn = document.createElement("button");
        supBtn.type = "button";
        supBtn.className = "note-card-action-btn" + (isSup ? " is-supervisor-active" : "");
        supBtn.textContent = isSup ? "🎓 הסר מפקח" : "🎓 הפוך למפקח";
        supBtn.title = isSup
          ? "הסר הרשאת מפקח"
          : "מנה כמפקח — גישה לדאשבורד למפקח (שאלות ומודרציית תגובות ודיווחים)";
        supBtn.onclick = () => adminSetUserRole(u.userId, u.name, isSup ? "user" : "supervisor");
        actionWrap.appendChild(supBtn);
      }

      if (!u.orphanBlocked) {
        const renameBtn = document.createElement("button");
        renameBtn.type = "button";
        renameBtn.className = "note-card-action-btn";
        renameBtn.textContent = "✏️ שנה שם";
        renameBtn.onclick = () => openAdminRenameUserModal(u.userId);
        actionWrap.appendChild(renameBtn);
      }

      const blockBtn = document.createElement("button");
      blockBtn.type = "button";
      blockBtn.className = u.blocked ? "note-card-action-btn" : "note-card-action-btn danger";
      blockBtn.textContent = u.blocked ? "✅ בטל חסימה" : "🚫 חסום";
      blockBtn.onclick = () => {
        if (u.blocked) adminUnblockUser(u.userId, u.name);
        else openAdminBlockUserModal(u.userId);
      };
      actionWrap.appendChild(blockBtn);

      if (!u.orphanBlocked) {
        const relBtn = document.createElement("button");
        relBtn.type = "button";
        relBtn.className = "note-card-action-btn danger";
        relBtn.textContent = "🔓 שחרר";
        relBtn.title = "מחק משתמש ושחרר את הכינוי";
        relBtn.onclick = () => adminReleaseNickname(u.userId, u.name);
        actionWrap.appendChild(relBtn);
      }

      actionTd.appendChild(actionWrap);
      tbody.appendChild(tr);
    });

    listWrap.innerHTML = "";
    listWrap.appendChild(table);
  }

  function jumpToQuestionFromAdmin(qId) {
    const q = Q_MAP.get(qId);
    if (!q) {
      showToast("⚠️ השאלה מוסתרת כרגע — שחזר אותה כדי לצפות בה בתרגול.");
      return;
    }
    closeAdminDashboardModal();
    filters.exams.clear();
    filters.subjects.clear();
    filters.statuses.clear();
    filters.search = "";
    el("searchInput").value = "";
    el("clearSearchBtn").classList.add("hidden");
    renderFilterChips();
    switchMode("practice");
    applyFilters(qId);
  }

  function renderAdminOverridesTab() {
    const term = (el("adminOverridesSearch")?.value || "").trim().toLowerCase();
    const listWrap = el("adminOverridesList");
    listWrap.innerHTML = "";

    const entries = Object.entries(questionOverrides)
      .map(([qId, ov]) => ({ qId, ov, rawQ: RAW_Q_MAP.get(qId) }))
      .filter(({ qId, ov, rawQ }) => {
        if (!ov) return false;
        if (adminOverridesFilter === "hidden" && !ov.hidden) return false;
        if (adminOverridesFilter === "edited" && ov.hidden) return false;
        if (!term) return true;
        const stem = ov.stem || rawQ?.stem || "";
        const hay = `${qId} ${rawQ?.exam || ""} ${rawQ?.num || ""} ${ov.subject || rawQ?.subject || ""} ${stem} ${ov.updatedByName || ""}`.toLowerCase();
        return hay.includes(term);
      })
      .sort((a, b) => (b.ov.updatedAt || 0) - (a.ov.updatedAt || 0));

    if (entries.length === 0) {
      listWrap.innerHTML = `<div class="community-notes-empty" style="padding:16px;">אין שאלות ערוכות או מוסתרות התואמות לסינון.</div>`;
      return;
    }

    entries.forEach(({ qId, ov, rawQ }) => {
      const card = document.createElement("div");
      card.className = "admin-feed-card" + (ov.hidden ? " is-hidden-q" : "");

      const head = document.createElement("div");
      head.className = "admin-feed-head";

      const badges = document.createElement("div");
      badges.className = "admin-feed-badges";

      const badge = document.createElement("span");
      badge.className = "admin-status-badge" + (ov.hidden ? " hidden-badge" : "");
      badge.textContent = ov.hidden ? "🗑️ מוסתרת" : "✏️ ערוכה";

      const refSpan = document.createElement("strong");
      refSpan.textContent = rawQ ? `${rawQ.exam} · שאלה ${rawQ.num}` : qId;

      const actorName = String(ov.updatedByName || "").trim();
      const actorRole = ov.updatedByRole === "supervisor" ? "supervisor" : "admin";
      const actorEmoji = String(ov.updatedByEmoji || (actorRole === "supervisor" ? "🎓" : "🛡️")).trim();
      const actorVerb = ov.hidden ? "הוסרה ע״י" : "שונתה ע״י";
      const actorSpan = document.createElement("span");
      if (actorName) {
        actorSpan.className = `admin-user-badge ${actorRole === "supervisor" ? "supervisor" : "admin-role"}`;
        if (actorName === "מנהל" && actorRole === "admin") {
          actorSpan.textContent = `${actorVerb}: ${actorEmoji} מנהל`;
        } else {
          const roleLabel = actorRole === "supervisor" ? "מפקח" : "מנהל";
          actorSpan.textContent = `${actorVerb}: ${actorEmoji} ${actorName} (${roleLabel})`;
        }
      } else {
        actorSpan.className = "muted";
        actorSpan.textContent = "· מבצע: לא תועד";
      }

      const timeSpan = document.createElement("span");
      timeSpan.className = "muted";
      timeSpan.textContent = formatNoteTime(ov.updatedAt);

      badges.append(badge, refSpan, actorSpan, timeSpan);

      const actions = document.createElement("div");
      actions.className = "admin-feed-actions";

      if (!ov.hidden) {
        const jumpBtn = document.createElement("button");
        jumpBtn.type = "button";
        jumpBtn.className = "note-card-action-btn";
        jumpBtn.textContent = "🔍 קפוץ לשאלה";
        jumpBtn.onclick = () => jumpToQuestionFromAdmin(qId);
        actions.appendChild(jumpBtn);
      }

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "note-card-action-btn";
      editBtn.textContent = "✏️ ערוך";
      editBtn.onclick = () => openAdminQuestionModal(qId);
      actions.appendChild(editBtn);

      if (ov.hidden) {
        const restoreBtn = document.createElement("button");
        restoreBtn.type = "button";
        restoreBtn.className = "note-card-action-btn";
        restoreBtn.textContent = "♻️ שחזר";
        restoreBtn.onclick = () => adminToggleHideQuestion(qId, false);
        actions.appendChild(restoreBtn);
      }

      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "note-card-action-btn danger";
      resetBtn.textContent = "↩️ אפס למקור";
      resetBtn.onclick = () => resetAdminQuestionOverride(qId);
      actions.appendChild(resetBtn);

      head.append(badges, actions);

      const preview = document.createElement("div");
      preview.className = "admin-feed-text";
      const stemText = (ov.stem || rawQ?.stem || "").slice(0, 180);
      preview.textContent = stemText + ((ov.stem || rawQ?.stem || "").length > 180 ? "…" : "");

      card.append(head, preview);
      listWrap.appendChild(card);
    });
  }

  function renderAdminModerationTab() {
    const term = (el("adminModerationSearch")?.value || "").trim().toLowerCase();
    const listWrap = el("adminModerationList");
    listWrap.innerHTML = "";

    const feed = [];
    if (adminModerationFilter === "all" || adminModerationFilter === "notes") {
      Object.entries(communityNotes).forEach(([qId, byUser]) => {
        if (!byUser || typeof byUser !== "object") return;
        Object.entries(byUser).forEach(([userId, entry]) => {
          if (!entry || typeof entry.text !== "string" || !entry.text.trim()) return;
          feed.push({
            kind: "note",
            qId,
            userId,
            author: entry.author || "אנונימי",
            emoji: entry.emoji || "💬",
            text: entry.text.trim(),
            updatedAt: Number(entry.updatedAt) || 0,
          });
        });
      });

      Object.entries(communityNoteReplies).forEach(([qId, byNoteUser]) => {
        if (!byNoteUser || typeof byNoteUser !== "object") return;
        Object.entries(byNoteUser).forEach(([noteUserId, list]) => {
          if (!Array.isArray(list)) return;
          list.forEach((r) => {
            if (!r || !r.replyId || typeof r.text !== "string" || !r.text.trim()) return;
            feed.push({
              kind: "reply",
              qId,
              noteUserId,
              replyId: r.replyId,
              replyToAuthor: r.replyToAuthor || "",
              userId: r.userId,
              author: r.author || "אנונימי",
              emoji: r.emoji || "💬",
              text: r.text.trim(),
              updatedAt: Number(r.updatedAt || r.createdAt) || 0,
            });
          });
        });
      });
    }

    if (adminModerationFilter === "all" || adminModerationFilter === "problems" || adminModerationFilter === "flagged_problems") {
      Object.entries(communityProblems).forEach(([qId, byUser]) => {
        if (!byUser || typeof byUser !== "object") return;
        Object.entries(byUser).forEach(([userId, entry]) => {
          if (!isValidProblemEntry(entry)) return;
          const info = PROBLEM_TYPES[entry.type] || PROBLEM_TYPES.question_issue;
          const flagsList = getProblemFlagsList(qId, userId);
          if (adminModerationFilter === "flagged_problems" && flagsList.length === 0) return;
          feed.push({
            kind: "problem",
            problemType: info,
            qId,
            userId,
            author: entry.author || "אנונימי",
            emoji: entry.emoji || "⚠️",
            text: (entry.text || "").trim(),
            updatedAt: Number(entry.updatedAt) || 0,
            flagsCount: flagsList.length,
          });
        });
      });
    }

    const filteredFeed = feed
      .filter((item) => {
        if (!term) return true;
        const rawQ = RAW_Q_MAP.get(item.qId);
        const hay = `${item.author} ${item.text} ${item.qId} ${rawQ?.exam || ""} ${rawQ?.num || ""}`.toLowerCase();
        return hay.includes(term);
      })
      .sort((a, b) => b.updatedAt - a.updatedAt);

    if (filteredFeed.length === 0) {
      listWrap.innerHTML = `<div class="community-notes-empty" style="padding:16px;">לא נמצאו תגובות או דיווחים תואמים.</div>`;
      return;
    }

    filteredFeed.forEach((item) => {
      const rawQ = RAW_Q_MAP.get(item.qId);
      const card = document.createElement("div");
      card.className = "admin-feed-card";

      const head = document.createElement("div");
      head.className = "admin-feed-head";

      const badges = document.createElement("div");
      badges.className = "admin-feed-badges";

      const kindBadge = document.createElement("span");
      if (item.kind === "note") {
        kindBadge.className = "admin-status-badge";
        kindBadge.textContent = "💬 הערת קהילה";
      } else if (item.kind === "reply") {
        kindBadge.className = "admin-status-badge";
        kindBadge.textContent = item.replyToAuthor ? `↩️ תגובה ל-${item.replyToAuthor}` : "↩️ תגובה להערה";
      } else {
        kindBadge.className = `problem-type-pill ${item.problemType.id}`;
        kindBadge.textContent = `${item.problemType.emoji} ${item.problemType.label}`;
      }

      const authorStrong = document.createElement("strong");
      authorStrong.textContent = `${item.emoji} ${item.author}`;

      const qRef = document.createElement("span");
      qRef.className = "muted";
      qRef.textContent = rawQ ? `· ${rawQ.exam} · שאלה ${rawQ.num}` : `· ${item.qId}`;

      const timeSpan = document.createElement("span");
      timeSpan.className = "muted";
      timeSpan.textContent = formatNoteTime(item.updatedAt);

      badges.append(kindBadge, authorStrong, qRef, timeSpan);
      if (item.kind === "problem" && item.flagsCount > 0) {
        const flagBadge = document.createElement("span");
        flagBadge.className = "problem-type-pill distractor_issue";
        flagBadge.textContent = `⚠️ סומן כלא מדויק (${item.flagsCount})`;
        badges.appendChild(flagBadge);
      }

      const actions = document.createElement("div");
      actions.className = "admin-feed-actions";

      const jumpBtn = document.createElement("button");
      jumpBtn.type = "button";
      jumpBtn.className = "note-card-action-btn";
      jumpBtn.textContent = "🔍 קפוץ לשאלה";
      jumpBtn.onclick = () => jumpToQuestionFromAdmin(item.qId);

      if (item.kind === "problem" && item.flagsCount > 0) {
        const clearFlagsBtn = document.createElement("button");
        clearFlagsBtn.type = "button";
        clearFlagsBtn.className = "note-card-action-btn";
        clearFlagsBtn.textContent = "✓ נקה סימונים";
        clearFlagsBtn.onclick = () => adminClearProblemFlags(item.qId, item.userId);
        actions.appendChild(clearFlagsBtn);
      }

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "note-card-action-btn danger admin-del";
      delBtn.textContent = "🗑️ הסר";
      delBtn.onclick = () => {
        if (item.kind === "note") adminDeleteNote(item.qId, item.userId);
        else if (item.kind === "reply") adminDeleteNoteReply(item.qId, item.noteUserId, item.replyId);
        else adminDeleteProblem(item.qId, item.userId);
      };

      actions.append(jumpBtn, delBtn);
      head.append(badges, actions);

      const textDiv = document.createElement("div");
      textDiv.className = "admin-feed-text";
      textDiv.textContent = item.text || "(ללא פירוט טקסטואלי)";

      card.append(head, textDiv);
      listWrap.appendChild(card);
    });
  }

  function updateAdminFeedbackBadge() {
    const badge = el("adminFeedbackCountBadge");
    if (!badge) return;
    const count = adminFeedbackCache.length;
    badge.textContent = String(count);
    badge.classList.toggle("hidden", count === 0);
  }

  async function loadAdminFeedback(showFeedback = false) {
    if (!adminState.authenticated) return;
    try {
      const data = await adminFetch("/api/admin/feedback");
      adminFeedbackCache = Array.isArray(data.feedback) ? data.feedback : [];
      updateAdminFeedbackBadge();
      renderAdminFeedbackTab();
      if (showFeedback) showToast("🔄 רשימת ההצעות והתלונות רועננה.");
    } catch (err) {
      if (showFeedback) showToast(`❌ שגיאה בטעינת הודעות: ${err.message}`);
    }
  }

  async function adminDeleteFeedback(feedbackId) {
    if (!confirm("למחוק הודעה זו לצמיתות?")) return;
    try {
      await adminFetch(`/api/admin/feedback/${encodeURIComponent(feedbackId)}`, {
        method: "DELETE",
      });
      adminFeedbackCache = adminFeedbackCache.filter((item) => item.feedbackId !== feedbackId);
      updateAdminFeedbackBadge();
      renderAdminFeedbackTab();
      showToast("🗑️ ההודעה נמחקה.");
    } catch (err) {
      showToast(`❌ שגיאה במחיקת הודעה: ${err.message}`);
    }
  }

  function renderAdminFeedbackTab() {
    const listWrap = el("adminFeedbackList");
    if (!listWrap) return;
    const term = (el("adminFeedbackSearch")?.value || "").trim().toLowerCase();
    listWrap.innerHTML = "";

    const filtered = adminFeedbackCache.filter((item) => {
      if (!term) return true;
      const hay = `${item.author || ""} ${item.category || ""} ${item.userId || ""} ${item.text || ""}`.toLowerCase();
      return hay.includes(term);
    });

    if (filtered.length === 0) {
      listWrap.innerHTML = `<div class="community-notes-empty" style="padding:16px;">${
        adminFeedbackCache.length === 0 ? "אין עדיין הצעות או תלונות." : "לא נמצאו הודעות תואמות לחיפוש."
      }</div>`;
      return;
    }

    filtered.forEach((item) => {
      const card = document.createElement("div");
      card.className = "admin-feed-card";

      const head = document.createElement("div");
      head.className = "admin-feed-head";

      const badges = document.createElement("div");
      badges.className = "admin-feed-badges";

      const authorStrong = document.createElement("strong");
      authorStrong.textContent = `${item.emoji || "💬"} ${item.author || "אנונימי"}`;

      const timeSpan = document.createElement("span");
      timeSpan.className = "muted";
      timeSpan.textContent = formatNoteTime(item.createdAt);

      badges.append(authorStrong, timeSpan);

      const actions = document.createElement("div");
      actions.className = "admin-feed-actions";

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "note-card-action-btn danger admin-del";
      delBtn.textContent = "🗑️ מחק";
      delBtn.onclick = () => adminDeleteFeedback(item.feedbackId);

      actions.appendChild(delBtn);
      head.append(badges, actions);

      const textDiv = document.createElement("div");
      textDiv.className = "admin-feed-text";
      textDiv.textContent = item.text || "";

      card.append(head, textDiv);
      listWrap.appendChild(card);
    });
  }

  // ============================================================
  // Admin Traffic & Quotas Tab (Cloudflare & GitHub)
  // ============================================================

  function formatCompactBytes(bytes) {
    const n = Number(bytes) || 0;
    if (n >= 1024 * 1024 * 1024) return `${(n / (1024 * 1024 * 1024)).toFixed(2)} GB`;
    if (n >= 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(2)} MB`;
    if (n >= 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${n} B`;
  }

  function renderQuotaCardHtml({ label, used, limit, usedLabel, limitLabel }) {
    const safeLimit = Math.max(1, Number(limit) || 1);
    const safeUsed = Math.max(0, Number(used) || 0);
    const rawPct = (safeUsed / safeLimit) * 100;
    const pct = Math.min(100, rawPct);
    const pctText = rawPct >= 10 ? `${rawPct.toFixed(1)}%` : `${rawPct.toFixed(2)}%`;
    const levelClass = rawPct >= 85 ? "is-crit" : rawPct >= 60 ? "is-warn" : "is-ok";
    return `
      <div class="admin-quota-card">
        <div class="admin-quota-top">
          <span class="admin-quota-label">${escapeHtml(label)}</span>
          <span class="admin-quota-pct tabular-text">${escapeHtml(pctText)}</span>
        </div>
        <div class="admin-quota-values tabular-text">${escapeHtml(usedLabel)} <span class="muted" style="font-weight:500;font-size:0.78rem;">/ ${escapeHtml(limitLabel)}</span></div>
        <div class="admin-quota-bar-track">
          <div class="admin-quota-bar-fill ${levelClass}" style="width:${pct.toFixed(1)}%"></div>
        </div>
      </div>
    `;
  }

  async function loadAdminMetrics(forceRefresh = false, showFeedback = false) {
    if (!adminState.authenticated) return;
    adminMetricsLoading = true;
    renderAdminTrafficTab();
    try {
      const qs = forceRefresh ? "?refresh=1" : "";
      const data = await adminFetch(`/api/admin/metrics${qs}`);
      adminMetricsCache = data;
      if (showFeedback) showToast("🔄 נתוני הטראפיק והמכסות רועננו.");
    } catch (err) {
      if (showFeedback) showToast(`❌ שגיאה בטעינת טראפיק ומכסות: ${err.message}`);
    } finally {
      adminMetricsLoading = false;
      renderAdminTrafficTab();
    }
  }

  function renderAdminTrafficTab() {
    const contentEl = el("adminTrafficContent");
    const metaEl = el("adminTrafficMeta");
    if (!contentEl) return;

    if (adminMetricsLoading && !adminMetricsCache) {
      if (metaEl) metaEl.textContent = "טוען נתוני טראפיק ומכסות...";
      contentEl.innerHTML = `<div class="community-notes-empty" style="padding:24px;">⏳ אוסף נתוני Cloudflare ו-GitHub...</div>`;
      return;
    }

    if (!adminMetricsCache) {
      if (metaEl) metaEl.textContent = "לא נטענו נתונים עדיין.";
      contentEl.innerHTML = `<div class="community-notes-empty" style="padding:24px;">לחץ על "רענן טראפיק ומכסות" כדי לטעון נתונים.</div>`;
      return;
    }

    const cf = adminMetricsCache.cloudflare || {};
    const gh = adminMetricsCache.github || {};
    const quotas = cf.quotas || {};
    const telemetryToday = cf.telemetryToday || {};
    const official = cf.official || {};
    const offData = official.available && official.data ? official.data : null;
    const storage = cf.storage || {};
    const dailyHistory = Array.isArray(cf.dailyHistory) ? cf.dailyHistory : [];

    const reqToday = offData ? offData.workerRequestsToday : Number(telemetryToday.requestsTotal) || 0;
    const d1ReadsToday = offData ? offData.d1RowsReadToday : Number(telemetryToday.d1RowsRead) || 0;
    const d1WritesToday = offData ? offData.d1RowsWrittenToday : Number(telemetryToday.d1RowsWritten) || 0;
    const d1StorageBytes = offData && offData.d1StorageBytes ? offData.d1StorageBytes : Number(storage.dbSizeBytes) || 0;

    const reqLimit = Number(quotas.workerRequestsPerDay) || 100000;
    const readLimit = Number(quotas.d1RowsReadPerDay) || 5000000;
    const writeLimit = Number(quotas.d1RowsWrittenPerDay) || 100000;
    const storageLimit = Number(quotas.d1StorageBytes) || 500 * 1024 * 1024;

    if (metaEl) {
      const updatedLabel = formatNoteTime(adminMetricsCache.serverTime);
      metaEl.textContent = `עודכן לאחרונה: ${updatedLabel} · יום UTC: ${adminMetricsCache.todayUtc || "—"}`;
    }

    const cfSourcePill = offData
      ? `<span class="admin-source-pill ok">✓ Cloudflare GraphQL API + טלמטריה</span>`
      : `<span class="admin-source-pill">⚡ טלמטריית Worker + D1 חיה</span>`;

    const endpointEntries = Object.entries(telemetryToday.endpoints || {}).sort((a, b) => (Number(b[1]) || 0) - (Number(a[1]) || 0));
    const maxEndpointHits = endpointEntries.length > 0 ? Math.max(1, Number(endpointEntries[0][1]) || 1) : 1;

    const endpointsHtml = endpointEntries.length > 0
      ? `<div class="admin-endpoints-list">${endpointEntries
          .map(([ep, hits]) => {
            const pct = Math.round(((Number(hits) || 0) / maxEndpointHits) * 100);
            return `<div class="admin-endpoint-row">
              <span class="admin-endpoint-name" dir="ltr">${escapeHtml(ep)}</span>
              <div class="admin-endpoint-bar-wrap"><div class="admin-endpoint-bar-fill" style="width:${pct}%"></div></div>
              <strong class="tabular-text">${Number(hits).toLocaleString()}</strong>
            </div>`;
          })
          .join("")}</div>`
      : `<div class="muted" style="font-size:0.82rem;">טרם נרשמו בקשות בדף הטלמטריה של היום.</div>`;

    const dailyTableHtml = dailyHistory.length > 0
      ? `<div class="admin-table-wrap"><table class="admin-users-table">
          <thead>
            <tr>
              <th>תאריך (UTC)</th>
              <th>בקשות Worker</th>
              <th>שגיאות 4xx / 5xx</th>
              <th>קריאות D1 (שורות)</th>
              <th>כתיבות D1 (שורות)</th>
            </tr>
          </thead>
          <tbody>
            ${dailyHistory
              .map(
                (d) => `<tr>
                  <td dir="ltr" class="tabular-text">${escapeHtml(d.dayUtc)}</td>
                  <td class="tabular-text"><strong>${Number(d.requestsTotal).toLocaleString()}</strong></td>
                  <td class="tabular-text">${Number(d.errors4xx).toLocaleString()} / ${Number(d.errors5xx).toLocaleString()}</td>
                  <td class="tabular-text">${Number(d.d1RowsRead).toLocaleString()}</td>
                  <td class="tabular-text">${Number(d.d1RowsWritten).toLocaleString()}</td>
                </tr>`
              )
              .join("")}
          </tbody>
        </table></div>`
      : `<div class="muted" style="font-size:0.82rem;">אין עדיין היסטוריה יומית ב-D1.</div>`;

    const tableCountsHtml = Object.entries(storage.tableCounts || {})
      .map(
        ([tbl, cnt]) => `<div class="admin-table-stat">
          <code dir="ltr">${escapeHtml(tbl)}</code>
          <strong class="tabular-text">${Number(cnt).toLocaleString()}</strong>
        </div>`
      )
      .join("");

    // GitHub section
    const ghRepo = gh.repo;
    const ghQuotas = gh.quotas || { pagesSiteSizeKb: 1048576, pagesBandwidthGbPerMonth: 100, pagesBuildsPerHour: 10 };
    const ghRate = gh.rateLimit || {};
    const ghSourcePill = gh.ok
      ? gh.tokenConfigured
        ? `<span class="admin-source-pill ok">✓ GitHub API (מאומת)</span>`
        : `<span class="admin-source-pill ok">✓ GitHub API ציבורי</span>`
      : `<span class="admin-source-pill warn">⚠️ GitHub API לא זמין כרגע</span>`;

    const ghSizeKb = ghRepo ? Number(ghRepo.sizeKb) || 0 : 0;
    const ghSizeLimitKb = Number(ghQuotas.pagesSiteSizeKb) || 1048576;
    const ghLatestDep = Array.isArray(gh.deployments) && gh.deployments.length > 0 ? gh.deployments[0] : null;
    const ghViews = gh.traffic?.views14d;
    const ghClones = gh.traffic?.clones14d;

    const ghQuotasHtml = ghRepo
      ? `<div class="admin-quota-grid">
          ${renderQuotaCardHtml({
            label: "📦 גודל ריפו / אתר GitHub Pages",
            used: ghSizeKb,
            limit: ghSizeLimitKb,
            usedLabel: `${(ghSizeKb / 1024).toFixed(1)} MB`,
            limitLabel: "1,024 MB (1 GB)",
          })}
          ${renderQuotaCardHtml({
            label: "🔌 מכסת קריאות GitHub API (לשעה)",
            used: Math.max(0, (Number(ghRate.limit) || 60) - (Number(ghRate.remaining) ?? (Number(ghRate.limit) || 60))),
            limit: Number(ghRate.limit) || 60,
            usedLabel: `${ghRate.remaining ?? "—"} נותרו`,
            limitLabel: `${Number(ghRate.limit) || 60} לשעה`,
          })}
          <div class="admin-quota-card">
            <div class="admin-quota-top">
              <span class="admin-quota-label">🌐 תקרת GitHub Pages (חינמי)</span>
              <span class="admin-quota-pct">Soft Limit</span>
            </div>
            <div class="admin-quota-values tabular-text">100 GB / חודש · 10 בנייות / שעה</div>
            <div class="muted" style="font-size:0.76rem;">
              ${ghLatestDep ? `פריסה אחרונה: <code dir="ltr">${escapeHtml(ghLatestDep.shortSha)}</code> (${escapeHtml(formatNoteTime(new Date(ghLatestDep.createdAt).getTime()))})` : "אין מידע פריסות זמין"}
            </div>
          </div>
        </div>`
      : `<div class="muted" style="font-size:0.84rem;">לא ניתן למשוך נתונים מ-GitHub כרגע${gh.error ? `: ${escapeHtml(gh.error)}` : ""}.</div>`;

    const ghTrafficExtraHtml = ghViews || ghClones
      ? `<div class="kpi-grid admin-kpis">
          ${ghViews ? `<div class="kpi-card"><div class="kpi-label">👁️ צפיות בריפו (14 יום)</div><div class="kpi-value tabular-text">${Number(ghViews.count || 0).toLocaleString()}</div><div class="muted" style="font-size:0.74rem;">${Number(ghViews.uniques || 0).toLocaleString()} ייחודיים</div></div>` : ""}
          ${ghClones ? `<div class="kpi-card"><div class="kpi-label">⬇️ שיבוטים (14 יום)</div><div class="kpi-value tabular-text">${Number(ghClones.count || 0).toLocaleString()}</div><div class="muted" style="font-size:0.74rem;">${Number(ghClones.uniques || 0).toLocaleString()} ייחודיים</div></div>` : ""}
        </div>`
      : `<div class="muted" style="font-size:0.78rem;">💡 נתוני צפיות/תעבורה פרטיים של GitHub (Views/Clones) זמינים אם מגדירים <code dir="ltr">GITHUB_TOKEN</code> ב-Worker.</div>`;

    const cfHintHtml = !official.configured
      ? `<div class="muted" style="font-size:0.78rem;">💡 לחיבור אנליטיקה רשמית מלוח הבקרה של Cloudflare, ניתן להגדיר סוד <code dir="ltr">CF_API_TOKEN</code> ב-Worker (<code dir="ltr">npx wrangler secret put CF_API_TOKEN</code>). כרגע מוצגים מדדי הטלמטריה החיים של ה-Worker + D1.</div>`
      : !official.available
      ? `<div class="muted" style="font-size:0.78rem;color:var(--warning-ink);">⚠️ שגיאה בשליפת Cloudflare GraphQL (${escapeHtml(official.error || "שגיאה")}) — מוצגים נתוני טלמטריה פנימיים.</div>`
      : "";

    const r2 = cf.r2 || {};
    const r2StorageUsed = Number(r2.storageBytes ?? storage.noteImagesBytes) || 0;
    const r2StorageLimit = Number(r2.storageLimit) || 10 * 1024 * 1024 * 1024;
    const r2StorageHardCap = Number(r2.storageHardCap) || Math.floor(9.5 * 1024 * 1024 * 1024);
    const r2ClassAUsed = Number(r2.classAOps) || 0;
    const r2ClassALimit = Number(r2.classALimit) || 1000000;
    const r2ClassAHardCap = Number(r2.classAHardCap) || 950000;
    const r2ClassBUsed = Number(r2.classBOps) || 0;
    const r2ClassBLimit = Number(r2.classBLimit) || 10000000;
    const r2ClassBHardCap = Number(r2.classBHardCap) || 9500000;
    const r2Blocked = Boolean(r2.blocked);
    const r2StatusPill = r2Blocked
      ? `<span class="admin-source-pill warn">🚫 חסום אוטומטית (הגיע למכסה)</span>`
      : `<span class="admin-source-pill ok">✓ פעיל · הגנה אוטומטית ב-95%</span>`;

    contentEl.innerHTML = `
      <section class="admin-section-card">
        <div class="admin-section-head">
          <h3>☁️ Cloudflare Worker & D1 — מכסות יומיות ואחסון</h3>
          ${cfSourcePill}
        </div>
        <div class="admin-quota-grid">
          ${renderQuotaCardHtml({
            label: "⚡ בקשות Worker היום",
            used: reqToday,
            limit: reqLimit,
            usedLabel: Number(reqToday).toLocaleString(),
            limitLabel: Number(reqLimit).toLocaleString(),
          })}
          ${renderQuotaCardHtml({
            label: "📖 קריאות D1 היום (שורות)",
            used: d1ReadsToday,
            limit: readLimit,
            usedLabel: Number(d1ReadsToday).toLocaleString(),
            limitLabel: Number(readLimit).toLocaleString(),
          })}
          ${renderQuotaCardHtml({
            label: "✍️ כתיבות D1 היום (שורות)",
            used: d1WritesToday,
            limit: writeLimit,
            usedLabel: Number(d1WritesToday).toLocaleString(),
            limitLabel: Number(writeLimit).toLocaleString(),
          })}
          ${renderQuotaCardHtml({
            label: "🗄️ נפח מסד הנתונים D1",
            used: d1StorageBytes,
            limit: storageLimit,
            usedLabel: formatCompactBytes(d1StorageBytes),
            limitLabel: formatCompactBytes(storageLimit),
          })}
        </div>
        ${cfHintHtml}
        <details class="admin-names-details" open>
          <summary>📡 פילוח בקשות היום לפי נקודת קצה (Endpoints)</summary>
          <div style="margin-top:8px;">${endpointsHtml}</div>
        </details>
        <details class="admin-names-details">
          <summary>📅 היסטוריית טראפיק יומית (14 ימים אחרונים)</summary>
          <div style="margin-top:8px;">${dailyTableHtml}</div>
        </details>
        <details class="admin-names-details">
          <summary>🧱 כמות רשומות לפי טבלה ב-D1 (נפח התקדמות משתמשים: ${escapeHtml(formatCompactBytes(storage.progressBytes || 0))})</summary>
          <div class="admin-tables-grid" style="margin-top:8px;">${tableCountsHtml}</div>
        </details>
      </section>

      <section class="admin-section-card">
        <div class="admin-section-head">
          <h3>🪣 Cloudflare R2 — מכסות אחסון ופעולות חודשיות (${escapeHtml(r2.monthUtc || "חודש נוכחי")})</h3>
          ${r2StatusPill}
        </div>
        <div class="admin-quota-grid">
          ${renderQuotaCardHtml({
            label: `🖼️ נפח תמונות R2 (${Number(r2.imagesCount ?? storage.noteImagesCount ?? 0).toLocaleString()} תמונות)`,
            used: r2StorageUsed,
            limit: r2StorageLimit,
            usedLabel: formatCompactBytes(r2StorageUsed),
            limitLabel: `${formatCompactBytes(r2StorageLimit)} (חסימה: ${formatCompactBytes(r2StorageHardCap)})`,
          })}
          ${renderQuotaCardHtml({
            label: "📤 פעולות כתיבה החודש (Class A)",
            used: r2ClassAUsed,
            limit: r2ClassALimit,
            usedLabel: Number(r2ClassAUsed).toLocaleString(),
            limitLabel: `${Number(r2ClassALimit).toLocaleString()} (חסימה: ${Number(r2ClassAHardCap).toLocaleString()})`,
          })}
          ${renderQuotaCardHtml({
            label: "📥 פעולות קריאה החודש דרך Worker (Class B)",
            used: r2ClassBUsed,
            limit: r2ClassBLimit,
            usedLabel: Number(r2ClassBUsed).toLocaleString(),
            limitLabel: `${Number(r2ClassBLimit).toLocaleString()} (חסימה: ${Number(r2ClassBHardCap).toLocaleString()})`,
          })}
        </div>
        <div class="muted" style="font-size:0.78rem;margin-top:6px;">
          🛡️ האתר חוסם אוטומטית העלאת תמונות חדשות בהגעה ל-95% מהמכסה החינמית (9.5 GB אחסון, 950K כתיבות או 9.5M קריאות בחודש) כדי למנוע חיוב בכרטיס האשראי.
          ${r2Blocked && r2.blockedReason ? `<div style="color:var(--danger-ink,#dc2626);margin-top:4px;font-weight:600;">${escapeHtml(r2.blockedReason)}</div>` : ""}
        </div>
      </section>

      <section class="admin-section-card">
        <div class="admin-section-head">
          <h3>🐙 GitHub & GitHub Pages — מכסות ומצב ריפו</h3>
          ${ghSourcePill}
        </div>
        ${ghQuotasHtml}
        ${ghRepo ? `<div class="muted" style="font-size:0.8rem;">ריפו: <a href="${escapeHtml(ghRepo.htmlUrl)}" target="_blank" rel="noopener" dir="ltr">${escapeHtml(ghRepo.fullName)}</a> · ענף ראשי: <code dir="ltr">${escapeHtml(ghRepo.defaultBranch)}</code> · דחיפה אחרונה: ${escapeHtml(ghRepo.pushedAt ? formatNoteTime(new Date(ghRepo.pushedAt).getTime()) : "—")}</div>` : ""}
        ${ghTrafficExtraHtml}
      </section>
    `;
  }

  // ============================================================
  // Site-Wide Admin Broadcast Popup & Admin Broadcast Tab
  // ============================================================

  function getDismissedAnnouncementId() {
    try {
      return localStorage.getItem(SITE_ANNOUNCEMENT_DISMISSED_KEY) || "";
    } catch {
      return "";
    }
  }

  function setDismissedAnnouncementId(id) {
    try {
      if (id) localStorage.setItem(SITE_ANNOUNCEMENT_DISMISSED_KEY, String(id));
      else localStorage.removeItem(SITE_ANNOUNCEMENT_DISMISSED_KEY);
    } catch {}
  }

  function openSiteAnnouncementModal(announcement, { preview = false } = {}) {
    if (!announcement || !announcement.message) return;
    const modal = el("siteAnnouncementModal");
    if (!modal) return;
    siteAnnouncementPreviewMode = Boolean(preview);
    const titleEl = el("siteAnnouncementTitle");
    const bodyEl = el("siteAnnouncementBody");
    const metaEl = el("siteAnnouncementMeta");
    const ackBtn = el("btnAckSiteAnnouncement");
    if (titleEl) {
      titleEl.textContent = announcement.title ? announcement.title : "הודעה מהמנהל";
    }
    if (bodyEl) {
      bodyEl.textContent = announcement.message;
    }
    if (metaEl) {
      const parts = [];
      if (preview) {
        parts.push("תצוגה מקדימה (לא פורסם עדיין)");
      } else {
        if (announcement.createdAt) parts.push(`נשלח: ${formatNoteTime(announcement.createdAt)}`);
        if (announcement.expiresAt > 0) parts.push(`בתוקף עד: ${formatNoteTime(announcement.expiresAt)}`);
      }
      metaEl.textContent = parts.join(" · ");
      metaEl.classList.toggle("hidden", parts.length === 0);
    }
    if (ackBtn) {
      ackBtn.textContent = preview ? "סגור תצוגה מקדימה" : "הבנתי, סגור";
    }
    modal.classList.remove("hidden");
    setTimeout(() => ackBtn?.focus(), 30);
  }

  function closeSiteAnnouncementModal() {
    const modal = el("siteAnnouncementModal");
    if (!modal || modal.classList.contains("hidden")) return;
    modal.classList.add("hidden");
    if (!siteAnnouncementPreviewMode && activeSiteAnnouncement?.id) {
      setDismissedAnnouncementId(activeSiteAnnouncement.id);
    }
    siteAnnouncementPreviewMode = false;
  }

  function maybeShowPendingSiteAnnouncement() {
    if (!pendingSiteAnnouncement) return;
    if (tourState.active || isAnyBlockingModalOpen()) return;
    const next = pendingSiteAnnouncement;
    pendingSiteAnnouncement = null;
    if (next.id && next.id !== getDismissedAnnouncementId()) {
      openSiteAnnouncementModal(next, { preview: false });
    }
  }

  function applyServerAnnouncementUpdate(announcement) {
    const valid =
      announcement &&
      typeof announcement === "object" &&
      typeof announcement.id === "string" &&
      announcement.id.trim() &&
      typeof announcement.message === "string" &&
      announcement.message.trim()
        ? announcement
        : null;

    activeSiteAnnouncement = valid;
    lastKnownAnnouncementId = valid ? valid.id : "";

    if (!valid) {
      pendingSiteAnnouncement = null;
      if (!siteAnnouncementPreviewMode) {
        el("siteAnnouncementModal")?.classList.add("hidden");
      }
      return;
    }

    if (valid.id === getDismissedAnnouncementId()) {
      return;
    }

    if (tourState.active || isAnyBlockingModalOpen()) {
      pendingSiteAnnouncement = valid;
    } else {
      pendingSiteAnnouncement = null;
      openSiteAnnouncementModal(valid, { preview: false });
    }
  }

  function updateAdminBroadcastCharCount() {
    const input = el("adminBroadcastMessageInput");
    const counter = el("adminBroadcastCharCount");
    if (!input || !counter) return;
    if (input.value.length > 1000) {
      input.value = input.value.slice(0, 1000);
    }
    const len = input.value.length;
    counter.textContent = `${len} / 1000`;
    counter.classList.toggle("is-limit", len >= 1000);
  }

  async function loadAdminBroadcast(showFeedback = false) {
    if (!adminState.authenticated) return;
    adminBroadcastLoading = true;
    renderAdminBroadcastTab();
    try {
      const data = await adminFetch("/api/admin/announcement");
      adminBroadcastCache = data.announcement || null;
      if (showFeedback) showToast("🔄 מצב ההודעה רוענן.");
    } catch (err) {
      if (showFeedback) showToast(`❌ שגיאה בטעינת הודעה פעילה: ${err.message}`);
    } finally {
      adminBroadcastLoading = false;
      renderAdminBroadcastTab();
    }
  }

  function renderAdminBroadcastTab() {
    const statusPill = el("adminBroadcastStatusPill");
    const currentWrap = el("adminBroadcastCurrentWrap");
    if (!statusPill || !currentWrap) return;
    updateAdminBroadcastCharCount();

    if (adminBroadcastLoading && adminBroadcastCache === null) {
      statusPill.textContent = "טוען...";
      statusPill.className = "admin-source-pill";
      currentWrap.innerHTML = `<div class="muted" style="font-size:0.84rem;">⏳ בודק אם קיימת הודעה פעילה...</div>`;
      return;
    }

    const ann = adminBroadcastCache;
    if (!ann || !ann.id) {
      statusPill.textContent = "⚪ אין הודעה פעילה";
      statusPill.className = "admin-source-pill";
      currentWrap.innerHTML = `<div class="muted" style="font-size:0.84rem;">אין כרגע פופאפ פעיל באתר. אפשר לפרסם הודעה חדשה בטופס למטה.</div>`;
      return;
    }

    const isExpired = Boolean(ann.isExpired || (ann.expiresAt > 0 && Date.now() >= ann.expiresAt));
    statusPill.textContent = isExpired ? "⌛ פג תוקף" : "🟢 פעילה כעת באתר";
    statusPill.className = isExpired ? "admin-source-pill warn" : "admin-source-pill ok";

    currentWrap.innerHTML = "";
    const activeWrap = document.createElement("div");
    activeWrap.className = "admin-broadcast-active-row";

    const head = document.createElement("div");
    head.className = "admin-feed-head";

    const badges = document.createElement("div");
    badges.className = "admin-feed-badges";

    const titleStrong = document.createElement("strong");
    titleStrong.textContent = ann.title ? `📢 ${ann.title}` : "📢 הודעה מהמנהל";

    const timeSpan = document.createElement("span");
    timeSpan.className = "muted";
    const metaParts = [];
    if (ann.createdAt) metaParts.push(`פורסמה: ${formatNoteTime(ann.createdAt)}`);
    metaParts.push(ann.expiresAt > 0 ? `תפוגה: ${formatNoteTime(ann.expiresAt)}` : "ללא תפוגה");
    timeSpan.textContent = metaParts.join(" · ");

    badges.append(titleStrong, timeSpan);

    const actions = document.createElement("div");
    actions.className = "admin-feed-actions";

    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "note-card-action-btn danger admin-del";
    clearBtn.textContent = "🗑️ הסר מהאתר";
    clearBtn.onclick = handleAdminClearBroadcast;

    actions.appendChild(clearBtn);
    head.append(badges, actions);

    const msgDiv = document.createElement("div");
    msgDiv.className = "admin-broadcast-preview-msg";
    msgDiv.textContent = ann.message || "";

    activeWrap.append(head, msgDiv);
    currentWrap.appendChild(activeWrap);
  }

  async function handleAdminBroadcastSubmit(e) {
    e.preventDefault();
    const titleInput = el("adminBroadcastTitleInput");
    const msgInput = el("adminBroadcastMessageInput");
    const ttlSelect = el("adminBroadcastTtlSelect");
    const errEl = el("adminBroadcastError");
    const submitBtn = el("btnAdminSendBroadcast");

    const title = (titleInput?.value || "").trim();
    const message = (msgInput?.value || "").trim();
    const ttlMinutes = Number(ttlSelect?.value || 0) || 0;

    if (errEl) {
      errEl.textContent = "";
      errEl.classList.add("hidden");
    }

    if (!message) {
      if (errEl) {
        errEl.textContent = "יש להזין תוכן להודעה לפני הפרסום.";
        errEl.classList.remove("hidden");
      }
      msgInput?.focus();
      return;
    }

    const origText = submitBtn ? submitBtn.textContent : "";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "⏳ מפרסם...";
    }

    try {
      const data = await adminFetch("/api/admin/announcement", {
        method: "PUT",
        body: JSON.stringify({ title, message, ttlMinutes }),
      });
      const ann = data.announcement || null;
      adminBroadcastCache = ann;
      activeSiteAnnouncement = ann;
      lastKnownAnnouncementId = ann?.id || "";
      pendingSiteAnnouncement = null;
      if (titleInput) titleInput.value = "";
      if (msgInput) msgInput.value = "";
      updateAdminBroadcastCharCount();
      renderAdminBroadcastTab();
      showToast("📢 הפופאפ פורסם ויוצג לכל המחוברים באתר!");
    } catch (err) {
      if (errEl) {
        errEl.textContent = err.message || "שגיאה בפרסום ההודעה";
        errEl.classList.remove("hidden");
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = origText;
      }
    }
  }

  async function handleAdminClearBroadcast() {
    if (!confirm("להסיר את ההודעה הפעילה מהאתר?")) return;
    try {
      await adminFetch("/api/admin/announcement", { method: "DELETE" });
      adminBroadcastCache = null;
      applyServerAnnouncementUpdate(null);
      renderAdminBroadcastTab();
      showToast("🗑️ ההודעה הוסרה מהאתר.");
    } catch (err) {
      showToast(`❌ שגיאה בהסרת הודעה: ${err.message}`);
    }
  }

  function previewAdminBroadcastPopup() {
    const title = (el("adminBroadcastTitleInput")?.value || "").trim();
    const message = (el("adminBroadcastMessageInput")?.value || "").trim();
    if (!message) {
      showToast("✏️ כתוב תוכן הודעה כדי לראות תצוגה מקדימה.");
      el("adminBroadcastMessageInput")?.focus();
      return;
    }
    openSiteAnnouncementModal({ id: "preview", title, message, createdAt: Date.now(), expiresAt: 0 }, { preview: true });
  }

  // ============================================================
  // User Feedback (Suggestions / Complaints) Modal
  // ============================================================

  function stopFeedbackMedia() {
    if (feedbackAudioEl) {
      try {
        feedbackAudioEl.pause();
        feedbackAudioEl.currentTime = 0;
      } catch {}
      feedbackAudioEl = null;
    }
    const mediaWrap = el("feedbackThanksMedia");
    if (mediaWrap) mediaWrap.innerHTML = "";
  }

  function updateFeedbackCharCount() {
    const input = el("feedbackInput");
    const counter = el("feedbackCharCount");
    if (!input || !counter) return;
    if (input.value.length > 500) {
      input.value = input.value.slice(0, 500);
    }
    const len = input.value.length;
    counter.textContent = `${len} / 500`;
    counter.classList.toggle("is-limit", len >= 500);
  }

  function openFeedbackModal() {
    stopFeedbackMedia();
    const formWrap = el("feedbackFormWrap");
    const thanksWrap = el("feedbackThanksWrap");
    const input = el("feedbackInput");
    const errEl = el("feedbackError");
    const authorEl = el("feedbackAuthorLabel");
    if (formWrap) formWrap.classList.remove("hidden");
    if (thanksWrap) thanksWrap.classList.add("hidden");
    if (input) input.value = "";
    if (errEl) {
      errEl.textContent = "";
      errEl.classList.add("hidden");
    }
    if (authorEl) {
      authorEl.textContent = `נשלח בשם: ${userIdentity.emoji} ${userIdentity.name}`;
    }
    updateFeedbackCharCount();
    el("feedbackModal")?.classList.remove("hidden");
    setTimeout(() => input?.focus(), 30);
  }

  function closeFeedbackModal() {
    stopFeedbackMedia();
    el("feedbackModal")?.classList.add("hidden");
  }

  /** Validates that a donation URL uses HTTPS and returns its normalized href, or "". */
  function normalizePayboxUrl(rawUrl) {
    if (typeof rawUrl !== "string") return "";
    const trimmed = rawUrl.trim();
    if (!trimmed) return "";
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== "https:") return "";
      return parsed.href;
    } catch {
      return "";
    }
  }

  function isSupportPreviewRequested() {
    try {
      return new URLSearchParams(window.location.search).get("support") === "preview";
    } catch {
      return false;
    }
  }

  function isSupportDonationActive() {
    return Boolean(PAYBOX_DONATION_CONFIG.enabled && normalizePayboxUrl(PAYBOX_DONATION_CONFIG.payboxUrl));
  }

  function initSupportDonation() {
    const btn = el("btnSupport");
    if (!btn) return;
    const active = isSupportDonationActive();
    const preview = isSupportPreviewRequested();
    btn.classList.toggle("hidden", !(active || preview));
    if (preview && !active) {
      btn.title = "תמיכה באתר (תצוגה מקדימה)";
    }
  }

  function openSupportModal() {
    const subtitleEl = el("supportModalSubtitle");
    const noteEl = el("supportModalNote");
    if (subtitleEl && PAYBOX_DONATION_CONFIG.subtitle) {
      subtitleEl.textContent = PAYBOX_DONATION_CONFIG.subtitle;
    }
    if (noteEl && PAYBOX_DONATION_CONFIG.note) {
      noteEl.textContent = PAYBOX_DONATION_CONFIG.note;
    }

    const safeUrl = normalizePayboxUrl(PAYBOX_DONATION_CONFIG.payboxUrl);
    const activeWrap = el("supportActiveWrap");
    const unconfiguredWrap = el("supportUnconfiguredWrap");
    const linkEl = el("supportPayboxLink");
    const qrContainer = el("supportQrContainer");
    const urlPreviewEl = el("supportUrlPreview");

    if (safeUrl) {
      activeWrap?.classList.remove("hidden");
      unconfiguredWrap?.classList.add("hidden");
      if (linkEl) linkEl.href = safeUrl;
      if (urlPreviewEl) urlPreviewEl.textContent = safeUrl;
      if (qrContainer) {
        if (window.QrSvg && typeof window.QrSvg.renderSvg === "function") {
          try {
            qrContainer.innerHTML = window.QrSvg.renderSvg(safeUrl, { size: 184 });
          } catch {
            qrContainer.textContent = "לא ניתן ליצור QR עבור כתובת זו";
          }
        } else {
          qrContainer.textContent = "מחולל ה-QR אינו זמין";
        }
      }
    } else {
      activeWrap?.classList.add("hidden");
      unconfiguredWrap?.classList.remove("hidden");
      if (linkEl) linkEl.href = "#";
      if (urlPreviewEl) urlPreviewEl.textContent = "";
      if (qrContainer) qrContainer.innerHTML = "";
    }

    el("supportModal")?.classList.remove("hidden");
    setTimeout(() => {
      if (safeUrl) linkEl?.focus();
      else el("btnCloseSupportModal")?.focus();
    }, 30);
  }

  function closeSupportModal() {
    el("supportModal")?.classList.add("hidden");
  }

  function showFeedbackThanks() {
    stopFeedbackMedia();
    el("feedbackFormWrap")?.classList.add("hidden");
    el("feedbackThanksWrap")?.classList.remove("hidden");

    const mediaWrap = el("feedbackThanksMedia");
    if (!mediaWrap) return;

    const img = document.createElement("img");
    img.className = "feedback-thanks-img";
    img.src = "assets/feedback/thanks.webp";
    img.alt = "תודה :)";

    const audio = document.createElement("audio");
    audio.className = "feedback-thanks-audio";
    audio.controls = false;
    audio.hidden = true;
    audio.preload = "none";

    const srcWebm = document.createElement("source");
    srcWebm.src = "assets/feedback/thanks.webm";
    srcWebm.type = "audio/webm; codecs=opus";

    const srcMp3 = document.createElement("source");
    srcMp3.src = "assets/feedback/thanks.mp3";
    srcMp3.type = "audio/mpeg";

    audio.append(srcWebm, srcMp3);
    mediaWrap.append(img, audio);

    feedbackAudioEl = audio;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {});
    }
  }

  async function submitFeedbackForm(e, retried = false) {
    if (e && typeof e.preventDefault === "function") e.preventDefault();
    const input = el("feedbackInput");
    const errEl = el("feedbackError");
    const submitBtn = el("btnSubmitFeedback");
    const text = (input?.value || "").trim();

    if (errEl) {
      errEl.textContent = "";
      errEl.classList.add("hidden");
    }

    if (!text) {
      if (errEl) {
        errEl.textContent = "נא לכתוב הודעה לפני השליחה.";
        errEl.classList.remove("hidden");
      }
      input?.focus();
      return;
    }

    if (text.length > 500) {
      if (errEl) {
        errEl.textContent = "ניתן לכתוב עד 500 תווים בלבד.";
        errEl.classList.remove("hidden");
      }
      return;
    }

    if (!isCloudApiConfigured()) {
      if (errEl) {
        errEl.textContent = "שירות הענן אינו מוגדר כרגע.";
        errEl.classList.remove("hidden");
      }
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "שולח...";
    }

    try {
      const res = await fetch(`${CLOUD_API_BASE}/api/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: userIdentity.userId,
          clientSecret: userIdentity.clientSecret,
          author: userIdentity.name,
          emoji: userIdentity.emoji,
          category: userIdentity.category,
          text,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if ((res.status === 409 || data.conflict) && !retried) {
        if (data.takenNames && typeof data.takenNames === "object") {
          takenNamesMap = data.takenNames;
          saveTakenNamesCache();
        }
        const fresh = pickRandomIdentity(true);
        userIdentity = {
          ...userIdentity,
          name: fresh.name,
          emoji: fresh.emoji,
          category: fresh.category,
          locked: true,
        };
        saveUserIdentity();
        return await submitFeedbackForm(null, true);
      }
      if (!res.ok || !data.ok) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      showFeedbackThanks();
    } catch (err) {
      if (errEl) {
        errEl.textContent = `שגיאה בשליחה: ${err?.message || "נסה שוב"}`;
        errEl.classList.remove("hidden");
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "שלח";
      }
    }
  }

  // ============================================================
  // Cross-Device Progress & Identity Cloud Sync
  // ============================================================

  function getDeviceLabel() {
    const ua = navigator.userAgent || "";
    if (/iPad|Macintosh.*Mobile/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) {
      return "iPad";
    }
    if (/iPhone/i.test(ua)) return "iPhone";
    if (/Android/i.test(ua)) return "Android";
    if (/Windows/i.test(ua)) return "Windows";
    if (/Mac/i.test(ua)) return "Mac";
    return "Browser";
  }

  function buildMagicLink(syncCode) {
    const formatted = formatSyncCode(syncCode) || syncCode;
    return `${window.location.origin}${window.location.pathname}${window.location.search}#sync=${formatted}`;
  }

  function countSolvedQuestions(prog = progress) {
    return prog?.attempts && typeof prog.attempts === "object" ? Object.keys(prog.attempts).length : 0;
  }

  function hasSubstantialLocalProgress(prog = progress) {
    if (countSolvedQuestions(prog) > 0) return true;
    if (Object.values(prog?.flags || {}).some((f) => f && (f.star || f.unsure || f.problem))) return true;
    if (Object.values(prog?.notes || {}).some((t) => typeof t === "string" && t.trim())) return true;
    if (Object.values(prog?.struck || {}).some((a) => Array.isArray(a) && a.length > 0)) return true;
    if (Object.values(prog?.drillStreak || {}).some((n) => Number(n) > 0)) return true;
    if (prog?.activeSim && Array.isArray(prog.activeSim.questionIds) && prog.activeSim.questionIds.length > 0) return true;
    if (Object.values(communityNotes || {}).some((byU) => byU && byU[userIdentity.userId])) return true;
    if (Object.values(communityProblems || {}).some((byU) => byU && byU[userIdentity.userId])) return true;
    return false;
  }

  function updateSyncStatusUI() {
    const pill = el("btnSyncModal");
    const textEl = el("syncText");
    const modalStatus = el("syncProfileStatus");
    let cls = "offline";
    let label = "שמירה בדפדפן";

    if (isCloudApiConfigured()) {
      if (cloudProgressSyncState === "error") {
        cls = "error";
        label = "ממתין לסנכרון";
      } else if (cloudProgressSyncState === "offline") {
        cls = "offline";
        label = "שמירה בדפדפן";
      } else {
        cls = "online";
        label = "מסונכרן בענן";
      }
    } else if (serverOnline) {
      cls = "online";
      label = "מחובר לשרת (סנכרון חי)";
    }

    if (pill) {
      pill.classList.remove("offline", "online", "syncing", "error");
      pill.classList.add(cls);
    }
    if (textEl) textEl.textContent = label;
    if (modalStatus) {
      modalStatus.classList.remove("online", "error");
      if (cls === "online") modalStatus.classList.add("online");
      else if (cls === "error") modalStatus.classList.add("error");
      modalStatus.textContent = label;
    }
  }

  function renderSyncQrCode() {
    const container = el("syncQrContainer");
    if (!container || !userIdentity.syncCode) return;
    if (window.QrSvg && typeof window.QrSvg.renderSvg === "function") {
      try {
        container.innerHTML = window.QrSvg.renderSvg(buildMagicLink(userIdentity.syncCode), { size: 196 });
      } catch {
        container.textContent = "לא ניתן ליצור QR עבור כתובת זו";
      }
    }
  }

  function renderSyncModal() {
    const identEl = el("syncProfileIdentity");
    if (identEl) {
      identEl.textContent = `${userIdentity.emoji} ${userIdentity.name}${userIdentity.category ? ` · ${userIdentity.category}` : ""}`;
    }
    const statsEl = el("syncProfileStats");
    if (statsEl) {
      const solved = countSolvedQuestions(progress);
      const myNotesCount = getMyLocalNotesCount();
      statsEl.textContent = `${solved} שאלות פתורות · ${myNotesCount} הערות קהילה`;
    }
    const codeEl = el("syncCodeDisplay");
    if (codeEl) {
      codeEl.textContent = userIdentity.syncCode || "---- ---- ----";
    }
    const qrWrap = el("syncQrWrap");
    if (qrWrap && !qrWrap.classList.contains("hidden")) {
      renderSyncQrCode();
    }
    const previewCard = el("syncPreviewCard");
    if (previewCard) {
      if (pendingSyncPreview) {
        el("syncPreviewTarget").textContent = `${pendingSyncPreview.identity.emoji} ${pendingSyncPreview.identity.name}${pendingSyncPreview.identity.category ? ` · ${pendingSyncPreview.identity.category}` : ""}`;
        const localSolved = countSolvedQuestions(progress);
        const cloudSolved = Number(pendingSyncPreview.summary?.solvedCount) || 0;
        el("syncPreviewCompare").textContent = `בענן: ${cloudSolved} שאלות · במכשיר זה: ${localSolved} שאלות`;
        el("syncPreviewHint").textContent = "במכשיר זה קיימת התקדמות קודמת. מומלץ למזג כדי לא לאבד שאלות שפתרת.";
        previewCard.classList.remove("hidden");
      } else {
        previewCard.classList.add("hidden");
      }
    }
    updateSyncStatusUI();
  }

  function openSyncModal() {
    const errEl = el("syncConnectError");
    if (errEl) {
      errEl.classList.add("hidden");
      errEl.textContent = "";
    }
    renderSyncModal();
    el("syncModal")?.classList.remove("hidden");
    if (isCloudApiConfigured()) {
      ensureSyncCodeRegistered();
    }
  }

  function closeSyncModal() {
    el("syncModal")?.classList.add("hidden");
    if (tourState.pendingAfterSyncModal && !hasSeenOnboarding()) {
      tourState.pendingAfterSyncModal = false;
      setTimeout(() => {
        if (!tourState.active && !simState.active && !isAnyBlockingModalOpen()) {
          startOnboardingTour({ manual: false });
        }
      }, 120);
    }
  }

  async function copyTextToClipboard(text, successMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        showToast(successMsg);
        return;
      }
    } catch {}
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast(successMsg);
    } catch {
      showToast("⚠️ לא ניתן להעתיק אוטומטית — סמן והעתק ידנית.");
    }
  }

  async function ensureSyncCodeRegistered(retried = false) {
    if (!isCloudApiConfigured()) return false;
    if (!userIdentity.syncCode) {
      userIdentity.syncCode = generateSyncCode();
      userIdentity.syncCodeRegistered = false;
      saveUserIdentity();
    }
    if (userIdentity.syncCodeRegistered) return true;
    try {
      const res = await fetch(`${CLOUD_API_BASE}/api/sync/register-code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: userIdentity.userId,
          clientSecret: userIdentity.clientSecret,
          syncCode: userIdentity.syncCode,
          name: userIdentity.name,
          emoji: userIdentity.emoji,
          category: userIdentity.category,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 409 && !retried) {
        if (data.conflict) {
          if (data.takenNames && typeof data.takenNames === "object") {
            takenNamesMap = data.takenNames;
            saveTakenNamesCache();
          }
          const fresh = pickRandomIdentity(true);
          userIdentity = { ...userIdentity, name: fresh.name, emoji: fresh.emoji, category: fresh.category };
          saveUserIdentity();
          return ensureSyncCodeRegistered(true);
        }
        if (data.codeConflict) {
          userIdentity.syncCode = generateSyncCode();
          userIdentity.syncCodeRegistered = false;
          saveUserIdentity();
          return ensureSyncCodeRegistered(true);
        }
        if (data.alreadyRegistered) {
          return false;
        }
      }
      if (res.ok) {
        userIdentity.syncCodeRegistered = true;
        markCloudIdentityRegistered();
        takenNamesMap[userIdentity.name] = userIdentity.userId;
        saveTakenNamesCache();
        return true;
      }
    } catch {}
    return false;
  }

  function applyMergedCloudProgress(serverProgress, { rerender = true } = {}) {
    if (!serverProgress || typeof serverProgress !== "object") return false;
    const prevStudyTs = Number(progress.studySessionUpdatedAt) || 0;
    const prevActiveSimJson = JSON.stringify(progress.activeSim || null);
    const prevActiveSimTs = Number(progress.activeSimUpdatedAt) || 0;

    const beforeJson = JSON.stringify(progress);
    const merged = mergeProgressPayloads(progress, serverProgress);
    merged.identity = {
      userId: userIdentity.userId,
      name: userIdentity.name,
      emoji: userIdentity.emoji,
      category: userIdentity.category,
    };
    const afterJson = JSON.stringify(merged);
    if (beforeJson === afterJson) return false;
    progress = merged;
    try {
      localStorage.setItem(STORAGE_KEY, afterJson);
    } catch {}
    updateDrillBadge();

    const nextActiveSimJson = JSON.stringify(progress.activeSim || null);
    const nextActiveSimTs = Number(progress.activeSimUpdatedAt) || 0;
    if (nextActiveSimJson !== prevActiveSimJson || nextActiveSimTs !== prevActiveSimTs) {
      renderResumeSimBanner();
    }

    const nextStudyTs = Number(progress.studySessionUpdatedAt) || 0;
    const nextSess = progress.studySession;
    const arrivedFromOtherDevice = Boolean(
      nextSess &&
      nextStudyTs > prevStudyTs &&
      nextSess.deviceId &&
      nextSess.deviceId !== deviceId
    );
    const arrivedNewSessionOnStartup = Boolean(
      nextSess &&
      prevStudyTs === 0 &&
      nextStudyTs > 0 &&
      !hasUserInteractedWithNav
    );

    let handledSessionSwitch = false;
    if (arrivedFromOtherDevice && rerender && !simState.active && !tourState.active) {
      const targetMode = nextSess.mode || "practice";
      const targetQId = nextSess.lastQIdByMode?.[targetMode];
      const targetQ = targetQId ? Q_MAP.get(targetQId) : null;
      const locLabel = targetQ ? `${targetQ.exam} שאלה ${targetQ.num}` : "";

      if (!hasUserInteractedWithNav) {
        applyStudySessionState(nextSess, { showToastInfo: true, fromOtherDevice: true });
        handledSessionSwitch = true;
      } else {
        const msg = locLabel
          ? `☁️ התקדמות חדשה ממכשיר אחר (${locLabel})`
          : "☁️ התקדמות חדשה ממכשיר אחר";
        showToast(msg, {
          actionLabel: "עבור לשם",
          onAction: () => {
            if (simState.active) {
              showToast("⏱️ לא ניתן לעבור בזמן סימולציה פעילה");
              return;
            }
            if (progress.studySession) {
              applyStudySessionState(progress.studySession, { showToastInfo: false });
            }
          },
          duration: 7000,
        });
      }
    } else if (arrivedNewSessionOnStartup && rerender && !simState.active && !tourState.active) {
      applyStudySessionState(nextSess, { showToastInfo: false, fromOtherDevice: false });
      handledSessionSwitch = true;
    }

    if (!handledSessionSwitch && rerender && !simState.active) {
      const activeTag = document.activeElement?.id;
      const isTypingNoteOrReply =
        activeTag === "qNoteInput" ||
        activeTag === "simReviewNoteInput" ||
        Boolean(document.activeElement?.classList?.contains("note-reply-textarea")) ||
        Boolean(document.activeElement?.classList?.contains("wisdom-note-textarea"));
      if (currentMode === "analytics") {
        renderAnalytics();
      } else if (currentMode === "leaderboard") {
        renderLeaderboard();
      } else if (currentMode === "wisdom") {
        if (!isTypingNoteOrReply) {
          renderWisdomView({ preserveScroll: true });
        }
      } else if (currentMode === "exam") {
        if (!isTypingNoteOrReply) {
          renderCurrentView();
        }
      } else {
        if (isTypingNoteOrReply) {
          // Avoid interrupting an active note/reply draft; refresh on next navigation
          updateDrillBadge();
        } else {
          const curId = filteredList[currentIndex]?.id || null;
          applyFilters(curId, { preserveShuffle: true, fallbackIndex: currentIndex, pinnedQId: curId });
        }
      }
    }
    if (!el("syncModal")?.classList.contains("hidden")) {
      renderSyncModal();
    }
    return true;
  }

  function scheduleCloudProgressPush({ immediate = false, keepalive = false } = {}) {
    const now = Date.now();
    if (!cloudProgressDirty || !cloudProgressFirstDirtyAt) {
      cloudProgressFirstDirtyAt = now;
    }
    cloudProgressDirty = true;
    if (!isCloudApiConfigured()) return;
    if (!identityRegisteredInCloud && !keepalive) {
      ensureIdentityRegisteredInCloud();
    }
    if (cloudProgressPushTimer) {
      clearTimeout(cloudProgressPushTimer);
      cloudProgressPushTimer = null;
    }
    if (immediate) {
      cloudProgressFirstDirtyAt = 0;
      pushCloudProgress({ keepalive });
      return;
    }
    const elapsed = now - cloudProgressFirstDirtyAt;
    const delay = Math.max(0, Math.min(CLOUD_PROGRESS_DEBOUNCE_MS, CLOUD_PROGRESS_MAX_WAIT_MS - elapsed));
    cloudProgressPushTimer = setTimeout(() => {
      cloudProgressPushTimer = null;
      cloudProgressFirstDirtyAt = 0;
      pushCloudProgress();
    }, delay);
  }

  function getUtf8ByteLength(str) {
    try {
      if (typeof TextEncoder !== "undefined") {
        return new TextEncoder().encode(str).length;
      }
    } catch {}
    return str.length * 2;
  }

  async function pushCloudProgress({ keepalive = false, replace = false, retried = false } = {}) {
    if (!isCloudApiConfigured()) return false;
    if (cloudProgressSyncPromise && !keepalive) {
      await cloudProgressSyncPromise.catch(() => {});
      if (!cloudProgressDirty) return true;
    }

    cloudProgressFirstDirtyAt = 0;
    const snapshotJson = JSON.stringify(progress);
    const requestBody = JSON.stringify({
      userId: userIdentity.userId,
      clientSecret: userIdentity.clientSecret,
      identity: {
        name: userIdentity.name,
        emoji: userIdentity.emoji,
        category: userIdentity.category,
      },
      progress,
      replace,
    });
    const useKeepalive = Boolean(keepalive) && getUtf8ByteLength(requestBody) <= KEEPALIVE_SAFE_BODY_BYTES;

    const sendProgressRequest = (keepaliveFlag) =>
      fetch(`${CLOUD_API_BASE}/api/progress`, {
        method: "PUT",
        keepalive: Boolean(keepaliveFlag),
        headers: { "Content-Type": "application/json" },
        body: requestBody,
      });

    const runPush = async () => {
      try {
        let res;
        try {
          res = await sendProgressRequest(useKeepalive);
        } catch (err) {
          if (useKeepalive) {
            res = await sendProgressRequest(false);
          } else {
            throw err;
          }
        }
        const data = await res.json().catch(() => ({}));
        if (res.status === 403 && data.blocked) {
          handleUserBlockedState(true, data.blockedReason || data.error || "");
          return false;
        }
        if (res.status === 409 && data.conflict && !retried) {
          await registerIdentityPing(false);
          return await pushCloudProgress({ keepalive: useKeepalive, replace, retried: true });
        }
        if (!res.ok) {
          cloudProgressSyncState = "error";
          updateSyncStatusUI();
          return false;
        }
        if (Number(data.version) > 0) {
          lastSyncedProgressVersion = Number(data.version);
        }
        if (data.progress) {
          const changedLocallyDuringFlight = JSON.stringify(progress) !== snapshotJson;
          applyMergedCloudProgress(data.progress, { rerender: true });
          if (!changedLocallyDuringFlight) {
            cloudProgressDirty = false;
          } else {
            scheduleCloudProgressPush({ immediate: false });
          }
        } else {
          cloudProgressDirty = false;
        }
        cloudProgressSyncState = "synced";
        updateSyncStatusUI();
        markCloudIdentityRegistered();
        if (!useKeepalive && !userIdentity.syncCodeRegistered) {
          ensureSyncCodeRegistered();
        }
        return true;
      } catch {
        cloudProgressSyncState = "error";
        updateSyncStatusUI();
        return false;
      }
    };

    if (useKeepalive) {
      return runPush();
    }
    if (keepalive) {
      // Exit flush downgraded from keepalive (>60 KB): dispatch immediately while page is still alive
      const p = runPush();
      if (!cloudProgressSyncPromise) {
        cloudProgressSyncPromise = p.finally(() => {
          cloudProgressSyncPromise = null;
        });
      }
      return p;
    }
    cloudProgressSyncPromise = runPush().finally(() => {
      cloudProgressSyncPromise = null;
    });
    return cloudProgressSyncPromise;
  }

  async function pullCloudProgress({ silent = true } = {}) {
    if (!isCloudApiConfigured()) return false;
    if (cloudProgressDirty) {
      return pushCloudProgress();
    }
    try {
      const res = await fetch(`${CLOUD_API_BASE}/api/progress`, {
        method: "GET",
        headers: {
          "X-User-Id": userIdentity.userId,
          "X-Client-Secret": userIdentity.clientSecret,
        },
        cache: "no-store",
      });
      if (res.status === 403) {
        const errData = await res.json().catch(() => ({}));
        if (errData.blocked) {
          handleUserBlockedState(true, errData.blockedReason || errData.error || "");
          return false;
        }
        cloudProgressSyncState = "error";
        updateSyncStatusUI();
        if (!silent) showToast("⚠️ חיבור המכשיר בוטל ממכשיר אחר.");
        return false;
      }
      if (!res.ok) {
        cloudProgressSyncState = "error";
        updateSyncStatusUI();
        return false;
      }
      const data = await res.json().catch(() => ({}));
      if (data.progress) {
        if (Number(data.version) > 0) {
          lastSyncedProgressVersion = Number(data.version);
        }
        applyMergedCloudProgress(data.progress, { rerender: true });
        cloudProgressSyncState = "synced";
        updateSyncStatusUI();
      } else if (hasSubstantialLocalProgress(progress)) {
        await pushCloudProgress();
      } else {
        cloudProgressSyncState = "synced";
        updateSyncStatusUI();
      }
      return true;
    } catch {
      cloudProgressSyncState = "offline";
      updateSyncStatusUI();
      return false;
    }
  }

  async function pollCloudState({ touchPresence = true, silent = true } = {}) {
    if (!isCloudApiConfigured()) return false;
    if (cloudPollInFlight) return cloudPollInFlight;

    const runPoll = async () => {
      try {
        const canAuthIdentity = hasCloudRegistrationEligibility() || cloudProgressDirty;
        if (canAuthIdentity && !identityRegisteredInCloud) {
          await ensureIdentityRegisteredInCloud();
        }
        if (cloudProgressDirty) {
          await pushCloudProgress();
        }

        const params = new URLSearchParams({
          communityVersion: String(lastCommunityVersion || 0),
          progressVersion: String(lastSyncedProgressVersion || 0),
          announcementId: lastKnownAnnouncementId || "",
          touchPresence: canAuthIdentity && touchPresence ? "1" : "0",
        });
        const pollHeaders = {};
        if (canAuthIdentity) {
          pollHeaders["X-User-Id"] = userIdentity.userId;
          pollHeaders["X-Client-Secret"] = userIdentity.clientSecret;
        }
        if (adminState.authenticated && adminState.token) {
          pollHeaders.Authorization = `Bearer ${adminState.token}`;
        }
        const res = await fetch(`${CLOUD_API_BASE}/api/poll?${params.toString()}`, {
          method: "GET",
          headers: pollHeaders,
          cache: "no-store",
        });

        if (res.status === 404) {
          const okProg = await pullCloudProgress({ silent });
          const okBoot = await bootstrapCloudState(false);
          lastCloudPollAt = Date.now();
          return okProg && okBoot;
        }

        if (!res.ok) {
          cloudProgressSyncState = "error";
          updateSyncStatusUI();
          return false;
        }

        const data = await res.json().catch(() => ({}));
        lastCloudPollAt = Date.now();

        if (adminState.authenticated && data.adminSessionValid === false) {
          clearAdminTokens();
          updateAdminUI();
          closeAdminDashboardModal();
          closeAdminQuestionModal();
          showToast("🔒 חיבור המנהל פג או נותק מרחוק.");
        }

        if (Array.isArray(data.onlineUsers)) {
          updateOnlineUsersState(data.onlineUsers, {
            loaded: true,
            serverTime: Number(data.serverTime) || 0,
          });
        }

        if (data.progressStatus === 403) {
          if (data.blocked) {
            handleUserBlockedState(true, data.blockedReason || data.progressError || "");
          } else {
            cloudProgressSyncState = "error";
            updateSyncStatusUI();
            if (!silent) showToast("⚠️ חיבור המכשיר בוטל ממכשיר אחר.");
          }
        } else if (data.progressStatus === 200) {
          handleUserBlockedState(false);
          if (data.identity) {
            applyServerIdentityUpdate(data.identity);
          }
          if (data.progressChanged && data.progress) {
            applyMergedCloudProgress(data.progress, { rerender: true });
            if (Number(data.progressVersion) > 0) {
              lastSyncedProgressVersion = Number(data.progressVersion);
            }
            cloudProgressSyncState = "synced";
            updateSyncStatusUI();
          } else if (!data.hasServerProgress && hasSubstantialLocalProgress(progress)) {
            await pushCloudProgress();
          } else {
            if (Number(data.progressVersion) > 0) {
              lastSyncedProgressVersion = Number(data.progressVersion);
            }
            if (!cloudProgressDirty) {
              cloudProgressSyncState = "synced";
              updateSyncStatusUI();
            }
          }
        }

        if (data.communityChanged) {
          applyCloudCommunityPayload({
            notes: data.notes && typeof data.notes === "object" ? data.notes : {},
            noteReplies: data.noteReplies && typeof data.noteReplies === "object" ? data.noteReplies : {},
            problems: data.problems && typeof data.problems === "object" ? data.problems : {},
            problemFlags: data.problemFlags && typeof data.problemFlags === "object" ? data.problemFlags : {},
            overrides: data.overrides && typeof data.overrides === "object" ? data.overrides : {},
            communityVersion: Number(data.communityVersion) || 0,
            mirrorToLocalServer: true,
            fromCloud: true,
          });
        } else if (Number(data.communityVersion) > 0) {
          lastCommunityVersion = Number(data.communityVersion);
        }

        if (data.announcementChanged) {
          applyServerAnnouncementUpdate(data.announcement || null);
        }

        return true;
      } catch {
        cloudProgressSyncState = "offline";
        updateSyncStatusUI();
        return false;
      }
    };

    cloudPollInFlight = runPoll().finally(() => {
      cloudPollInFlight = null;
    });
    return cloudPollInFlight;
  }

  async function syncNowManual() {
    if (!isCloudApiConfigured()) {
      showToast("⚠️ סנכרון הענן אינו זמין כרגע.");
      return;
    }
    await registerIdentityPing(false);
    await ensureSyncCodeRegistered();
    const okProg = cloudProgressDirty ? await pushCloudProgress() : await pullCloudProgress({ silent: false });
    const okBoot = await bootstrapCloudState(false);
    lastCloudPollAt = Date.now();
    renderSyncModal();
    if (okProg && okBoot) {
      showToast("☁️ ההתקדמות וההערות סונכרנו בהצלחה!");
    } else {
      showToast("⚠️ הסנכרון לא הושלם — בדוק חיבור לאינטרנט.");
    }
  }

  async function rotateSyncCodeFlow() {
    if (!isCloudApiConfigured()) {
      showToast("⚠️ סנכרון הענן אינו זמין כרגע.");
      return;
    }
    if (!confirm("להפיק קוד סנכרון חדש? הקוד וקישורי הקסם הקודמים יפסיקו לעבוד (מכשירים שכבר מחוברים ימשיכו לפעול).")) {
      return;
    }
    await registerIdentityPing(false);
    await ensureSyncCodeRegistered();
    const nextCode = generateSyncCode();
    try {
      const res = await fetch(`${CLOUD_API_BASE}/api/sync/rotate-code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: userIdentity.userId,
          clientSecret: userIdentity.clientSecret,
          newSyncCode: nextCode,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "הפקת קוד חדש נכשלה");
      }
      userIdentity.syncCode = nextCode;
      userIdentity.syncCodeRegistered = true;
      saveUserIdentity();
      renderSyncModal();
      showToast("🔑 הופק קוד סנכרון חדש!");
    } catch (err) {
      showToast(`❌ ${err.message}`);
    }
  }

  async function revokeOtherDevicesFlow() {
    if (!isCloudApiConfigured()) {
      showToast("⚠️ סנכרון הענן אינו זמין כרגע.");
      return;
    }
    if (!confirm("לנתק את כל שאר המכשירים המחוברים לפרופיל זה? מכשיר זה יישאר מחובר.")) {
      return;
    }
    try {
      const res = await fetch(`${CLOUD_API_BASE}/api/sync/revoke-other-devices`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: userIdentity.userId,
          clientSecret: userIdentity.clientSecret,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "ניתוק מכשירים נכשל");
      }
      showToast("🧹 כל שאר המכשירים נותקו מפרופיל זה.");
    } catch (err) {
      showToast(`❌ ${err.message}`);
    }
  }

  async function fetchSyncPreview(syncCode) {
    const res = await fetch(`${CLOUD_API_BASE}/api/sync/preview`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ syncCode }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.identity) {
      throw new Error(data.error || "לא ניתן לאמת את קוד הסנכרון");
    }
    return { syncCode: formatSyncCode(syncCode), ...data };
  }

  async function previewConnectSyncCode() {
    const errEl = el("syncConnectError");
    const btn = el("btnPreviewSyncLink");
    if (errEl) {
      errEl.classList.add("hidden");
      errEl.textContent = "";
    }

    if (!isCloudApiConfigured()) {
      if (errEl) {
        errEl.textContent = "שירות הסנכרון בענן אינו מוגדר.";
        errEl.classList.remove("hidden");
      }
      return;
    }

    const rawInput = el("syncConnectInput")?.value || "";
    const normalized = normalizeSyncCode(rawInput);
    if (!normalized) {
      if (errEl) {
        errEl.textContent = "פורמט קוד לא תקין. יש להזין קוד בן 12 תווים (לדוגמה ABCD-EFGH-JKLM) או קישור קסם.";
        errEl.classList.remove("hidden");
      }
      return;
    }

    if (normalizeSyncCode(userIdentity.syncCode || "") === normalized) {
      if (errEl) {
        errEl.textContent = "מכשיר זה כבר מחובר לפרופיל של הקוד הזה.";
        errEl.classList.remove("hidden");
      }
      return;
    }

    if (btn) btn.disabled = true;
    try {
      const preview = await fetchSyncPreview(normalized);
      if (preview.identity.userId === userIdentity.userId) {
        showToast("מכשיר זה כבר מחובר לפרופיל זה.");
        return;
      }
      if (!hasSubstantialLocalProgress(progress)) {
        await completeSyncLink(preview.syncCode, "replace");
        return;
      }
      pendingSyncPreview = preview;
      renderSyncModal();
    } catch (err) {
      if (errEl) {
        errEl.textContent = err?.message || "שגיאה בבדיקת הקוד";
        errEl.classList.remove("hidden");
      }
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  async function completeSyncLink(syncCode, mode) {
    const errEl = el("syncConnectError");
    if (errEl) {
      errEl.classList.add("hidden");
      errEl.textContent = "";
    }
    const mergeBtn = el("btnConfirmSyncMerge");
    const replaceBtn = el("btnConfirmSyncReplace");
    if (mergeBtn) mergeBtn.disabled = true;
    if (replaceBtn) replaceBtn.disabled = true;

    const newClientSecret = generateClientSecret();
    const guestUserId = userIdentity.userId;
    const guestClientSecret = userIdentity.clientSecret;

    try {
      const res = await fetch(`${CLOUD_API_BASE}/api/sync/link`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          syncCode,
          newClientSecret,
          deviceLabel: getDeviceLabel(),
          mode,
          localProgress: mode === "merge" ? progress : undefined,
          guestUserId,
          guestClientSecret,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.identity) {
        throw new Error(data.error || "החיבור נכשל");
      }

      userIdentity = {
        userId: data.identity.userId,
        name: data.identity.name,
        emoji: data.identity.emoji,
        category: data.identity.category,
        role: data.identity.role === "supervisor" ? "supervisor" : "user",
        clientSecret: newClientSecret,
        syncCode: formatSyncCode(syncCode),
        syncCodeRegistered: true,
        cloudRegistered: true,
        locked: true,
      };
      identityNeedsCloudCheck = false;
      clearLazyRegistrationTimer();
      identityRegisteredInCloud = true;
      saveUserIdentity();
      updateAdminUI();

      const nextProgress = mergeProgressPayloads({}, data.progress || {});
      nextProgress.identity = {
        userId: userIdentity.userId,
        name: userIdentity.name,
        emoji: userIdentity.emoji,
        category: userIdentity.category,
      };
      progress = { ...defaultProgress(), ...nextProgress };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
      } catch {}

      pendingSyncPreview = null;
      cloudProgressDirty = false;
      cloudProgressSyncState = "synced";
      if (Number(data.version) > 0) {
        lastSyncedProgressVersion = Number(data.version);
      }
      const inputEl = el("syncConnectInput");
      if (inputEl) inputEl.value = "";

      updateIdentityUI();
      updateDrillBadge();
      updateSyncStatusUI();
      await bootstrapCloudState(false);
      lastCloudPollAt = Date.now();
      if (progress.studySession && !simState.active && !hasUserInteractedWithNav) {
        const fromOther = Boolean(progress.studySession.deviceId && progress.studySession.deviceId !== deviceId);
        applyStudySessionState(progress.studySession, { showToastInfo: fromOther, fromOtherDevice: fromOther });
      } else {
        renderCurrentView();
      }
      renderResumeSimBanner();
      renderSyncModal();
      showToast(`✅ התחברת לפרופיל ${userIdentity.emoji} ${userIdentity.name}!`);
    } catch (err) {
      if (errEl) {
        errEl.textContent = err?.message || "שגיאה בחיבור הפרופיל";
        errEl.classList.remove("hidden");
      } else {
        showToast(`❌ ${err?.message || "שגיאה בחיבור הפרופיל"}`);
      }
    } finally {
      if (mergeBtn) mergeBtn.disabled = false;
      if (replaceBtn) replaceBtn.disabled = false;
    }
  }

  function extractMagicSyncCodeFromHash() {
    try {
      const hash = window.location.hash || "";
      const match = hash.match(/sync=([^&]+)/i);
      if (!match) return null;
      const normalized = normalizeSyncCode(decodeURIComponent(match[1]));
      const cleanUrl = window.location.pathname + window.location.search;
      history.replaceState(null, "", cleanUrl);
      return normalized;
    } catch {
      return null;
    }
  }

  async function handleMagicSyncOnStartup(magicCode) {
    if (!magicCode || !isCloudApiConfigured()) return false;
    if (normalizeSyncCode(userIdentity.syncCode || "") === magicCode) {
      showToast(`☁️ מכשיר זה כבר מחובר לפרופיל ${userIdentity.emoji} ${userIdentity.name}`);
      return false;
    }
    try {
      const preview = await fetchSyncPreview(magicCode);
      if (preview.identity.userId === userIdentity.userId) {
        showToast(`☁️ מכשיר זה כבר מחובר לפרופיל ${userIdentity.emoji} ${userIdentity.name}`);
        return false;
      }
      if (!hasSubstantialLocalProgress(progress)) {
        await completeSyncLink(preview.syncCode, "replace");
        return true;
      }
      pendingSyncPreview = preview;
      openSyncModal();
      return true;
    } catch (err) {
      showToast(`❌ קישור הסנכרון לא תקין: ${err?.message || "שגיאה"}`);
      return false;
    }
  }

  // ============================================================
  // Onboarding Spotlight Tour
  // ============================================================

  function hasSeenOnboarding() {
    try {
      return localStorage.getItem(ONBOARDING_SEEN_KEY) === "1";
    } catch {
      return false;
    }
  }

  function markOnboardingSeen() {
    try {
      localStorage.setItem(ONBOARDING_SEEN_KEY, "1");
    } catch {}
  }

  function isAnyBlockingModalOpen() {
    const modalIds = [
      "syncModal",
      "exportModal",
      "backupModal",
      "shortcutsModal",
      "feedbackModal",
      "supportModal",
      "siteAnnouncementModal",
      "problemReportModal",
      "adminLoginModal",
      "adminQuestionModal",
      "adminDashboardModal",
      "adminRenameUserModal",
      "adminAddNameModal",
      "adminBlockUserModal",
      "lightboxModal",
    ];
    return modalIds.some((id) => {
      const node = el(id);
      return node && !node.classList.contains("hidden");
    });
  }

  function getTourSteps() {
    const identityLabel = escapeHtml(`${userIdentity?.emoji || "🩺"} ${userIdentity?.name || "אנונימי"}`);
    return [
      {
        target: null,
        title: "🩺 ברוכים הבאים למבחני עבר – מקבץ 1",
        html: `
          <p class="tour-lead">הכינוי האנונימי שלך במכשיר זה הוא <span class="tour-tag">${identityLabel}</span>.</p>
          <ul class="tour-points">
            <li><strong>שמירה אוטומטית מלאה:</strong> ההתקדמות, הסימונים, המרקורים, ציורי הלוח וההערות שלך נשמרים אוטומטית בדפדפן ובענן — ללא צורך בהרשמה.</li>
            <li>סיור קצר בן 7 צעדים יראה לך את כל הכלים והפיצ'רים באתר.</li>
          </ul>
        `,
      },
      {
        target: "#modeTabs",
        title: "🧭 7 מצבי לימוד",
        html: `
          <ul class="tour-points">
            <li><strong>תרגול:</strong> פתרון חופשי עם משוב מיידי, הערות ותצוגה אחת אחת או <strong>ברצף</strong> (<span class="tour-tag">📜</span>).</li>
            <li><strong>סימולציית מבחן:</strong> מבחן עבר מלא או מותאם אישית עם טיימר (ניתן להסתרה והשהייה), מפת שאלות, תצוגה <strong>ברצף</strong> והיסטוריית מבחנים לתחקור טעויות.</li>
            <li><strong>תיקון טעויות:</strong> חזרה ממוקדת עד <strong>2 הצלחות ברצף</strong> לכל שאלה.</li>
            <li><strong>כרטיסיות, אנליטיקה ולידרבורד:</strong> שינון מהיר, מעקב מוכנות לפי מקצוע ודירוג משתתפים.</li>
            <li><strong>חכמת ההמונים:</strong> עיון מרוכז בכל השאלות עם הערות ופנינים של הקהילה, מסודר לפי מקצוע ושנה.</li>
          </ul>
        `,
      },
      {
        target: "#btnSyncModal",
        title: "☁️ סנכרון ושמירה בין מכשירים",
        html: `
          <ul class="tour-points">
            <li>מציג את מצב הסנכרון בענן בזמן אמת.</li>
            <li>לחיצה פותחת <strong>קוד סנכרון בן 12 תווים, קישור קסם ו-QR</strong> כדי להעביר או למזג את ההתקדמות, הסימונים וסימולציות פעילות בין המחשב, האייפד והטלפון.</li>
          </ul>
        `,
      },
      {
        target: ".topbar-utils",
        title: "🛠️ כלים שימושיים בסרגל העליון",
        html: `
          <ul class="tour-points">
            <li>הכינוי שלך (<span class="tour-tag">${identityLabel}</span>) וכפתור <strong>מחוברים עכשיו</strong> לראות מי מתרגל כרגע.</li>
            <li><strong>ייצוא</strong> שאלות והערות לפי נושא, שנה וסטטוס (Markdown/ZIP/CSV/JSON) ו<strong>גיבוי ושחזור</strong> מלא לקובץ JSON.</li>
            <li><strong>הצעות ותלונות</strong>, החלפת <strong>מצב כהה/בהיר</strong>, <strong>קיצורי מקלדת</strong>, וכפתור <strong>הסתרת סרגל עליון</strong> (<span class="tour-tag">H</span>).</li>
          </ul>
        `,
      },
      {
        target: "#filterPanel",
        compactTarget: "#filterPanel .filter-header",
        title: "🔍 חיפוש, סינון, ערבוב ותצוגה ברצף",
        html: `
          <ul class="tour-points">
            <li>חיפוש חופשי בכל השאלות, המסיחים וההערות.</li>
            <li>ערבוב שאלות/מסיחים (<span class="tour-tag">🔀</span> / <span class="tour-tag">🎲</span>) וכפתור <span class="tour-tag">📜 ברצף</span> להצגת שאלות בגלילה רציפה במקום אחת אחת.</li>
            <li>פתיחת <strong>סינון</strong> לפילוח לפי שנה, מקצוע (כולל איחוד תתי-פתולוגיה) וסטטוס (לא נפתרו, טעיתי, מועדפים, התלבטתי, בעייתיות, עם תמונה/הערות) או קפיצה ישירה לשאלה.</li>
          </ul>
        `,
      },
      {
        target: "#questionCard .q-header",
        title: "🎨 לוח ציור, מרקר, סימונים ופסילה",
        html: `
          <ul class="tour-points">
            <li><strong>לוח ציור אישי</strong> (<span class="tour-tag">לוח</span> / <span class="tour-tag">D</span>): כתיבה ושרטוט לצד השאלה, כולל שליחת תמונות מהשאלה ישירות ללוח.</li>
            <li><strong>מרקר צהוב</strong> (<span class="tour-tag">🖍️</span> / <span class="tour-tag">M</span>): סימון מילות מפתח בגוף השאלה (נשמר אוטומטית) וניקוי (<span class="tour-tag">🧹</span>).</li>
            <li><span class="tour-tag">⭐</span> מועדפים (<span class="tour-tag">S</span>), <span class="tour-tag">🤔</span> התלבטתי, <span class="tour-tag">⚠️</span> דיווח בעיה לכולם, וקישור <span class="tour-tag">📖</span> לעמוד במבחן המקורי.</li>
            <li><strong>בשאלה עצמה:</strong> <span class="tour-tag">✂️</span> (או קליק ימני / <span class="tour-tag">Shift+1–5</span>) לפסילת מסיח, ולחיצה על תמונה פותחת זום.</li>
          </ul>
        `,
      },
      {
        target: "#qNotesContainer",
        title: "💬 הערות ופנינים משותפות",
        html: `
          <ul class="tour-points">
            <li>המגירה סגורה כברירת מחדל כדי למנוע ספוילרים (לחיצה או <span class="tour-tag">N</span> לפתיחה).</li>
            <li>אפשר לקרוא פנינים ותגובות של כולם, לצרף או להדביק <strong>תמונות</strong> (<span class="tour-tag">Ctrl+V</span>), ולפרסם, לערוך או למחוק הערה משלך בענן.</li>
            <li>ניתן לפתוח את המדריך שוב בכל רגע דרך כפתור <span class="tour-tag">?</span> בסרגל העליון.</li>
          </ul>
        `,
      },
    ];
  }

  function getTourTargetElement(step) {
    if (!step || !step.target) return null;
    const isVisibleNode = (node) => {
      if (!node) return false;
      if (node.closest(".hidden")) return false;
      const style = window.getComputedStyle(node);
      if (style.display === "none" || style.visibility === "hidden") return false;
      const rect = node.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    };
    const node = document.querySelector(step.target);
    if (!isVisibleNode(node)) return null;
    if (step.compactTarget) {
      const topbarEl = document.querySelector(".topbar");
      const topbarH = topbarEl ? topbarEl.getBoundingClientRect().height : 0;
      const rect = node.getBoundingClientRect();
      if (rect.height > window.innerHeight - topbarH - 270) {
        const compactNode = document.querySelector(step.compactTarget);
        if (isVisibleNode(compactNode)) return compactNode;
      }
    }
    return node;
  }

  function positionTourSpotlightAndPopover() {
    if (!tourState.active) return;
    const step = tourState.steps[tourState.stepIndex];
    const backdrop = el("tourBackdrop");
    const spotlight = el("tourSpotlight");
    const popover = el("tourPopover");
    if (!step || !backdrop || !spotlight || !popover) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 12;
    const gap = 12;
    const targetEl = getTourTargetElement(step);

    if (!targetEl) {
      backdrop.classList.add("is-centered");
      spotlight.classList.add("hidden");
      const popRect = popover.getBoundingClientRect();
      const left = Math.max(margin, Math.round((vw - popRect.width) / 2));
      const top = Math.max(margin, Math.round((vh - popRect.height) / 2));
      popover.style.left = `${left}px`;
      popover.style.top = `${top}px`;
      return;
    }

    backdrop.classList.remove("is-centered");
    spotlight.classList.remove("hidden");

    const pad = 6;
    const raw = targetEl.getBoundingClientRect();
    const spotLeft = Math.max(4, raw.left - pad);
    const spotTop = Math.max(4, raw.top - pad);
    const spotRight = Math.min(vw - 4, raw.right + pad);
    const spotBottom = Math.min(vh - 4, raw.bottom + pad);
    const spotW = Math.max(24, spotRight - spotLeft);
    const spotH = Math.max(24, spotBottom - spotTop);

    spotlight.style.left = `${Math.round(spotLeft)}px`;
    spotlight.style.top = `${Math.round(spotTop)}px`;
    spotlight.style.width = `${Math.round(spotW)}px`;
    spotlight.style.height = `${Math.round(spotH)}px`;

    const popRect = popover.getBoundingClientRect();
    const popW = popRect.width;
    const popH = popRect.height;

    const spaceBelow = vh - spotBottom - gap - margin;
    const spaceAbove = spotTop - gap - margin;
    const spaceLeft = spotLeft - gap - margin;
    const spaceRight = vw - spotRight - gap - margin;

    let left;
    let top;

    if (vw <= 720) {
      left = Math.max(margin, Math.round((vw - popW) / 2));
      if (spaceBelow >= popH && (spotTop < vh / 2 || spaceBelow >= spaceAbove)) {
        top = Math.min(vh - popH - margin, Math.round(spotBottom + gap));
      } else if (spaceAbove >= popH) {
        top = Math.max(margin, Math.round(spotTop - gap - popH));
      } else if (spaceBelow >= spaceAbove) {
        top = Math.max(margin, vh - popH - margin);
      } else {
        top = margin;
      }
    } else {
      const centeredX = Math.round(spotLeft + (spotW - popW) / 2);
      const rtlAlignedX = Math.round(spotRight - popW);
      const preferredX = spotW > popW ? centeredX : rtlAlignedX;
      const clampedX = Math.min(vw - popW - margin, Math.max(margin, preferredX));

      if (spaceBelow >= popH) {
        left = clampedX;
        top = Math.round(spotBottom + gap);
      } else if (spaceAbove >= popH) {
        left = clampedX;
        top = Math.round(spotTop - gap - popH);
      } else if (spaceLeft >= popW) {
        left = Math.round(spotLeft - gap - popW);
        top = Math.min(vh - popH - margin, Math.max(margin, Math.round(spotTop)));
      } else if (spaceRight >= popW) {
        left = Math.round(spotRight + gap);
        top = Math.min(vh - popH - margin, Math.max(margin, Math.round(spotTop)));
      } else {
        left = clampedX;
        top = spaceBelow >= spaceAbove ? Math.max(margin, vh - popH - margin) : margin;
      }
    }

    left = Math.min(Math.max(margin, vw - popW - margin), Math.max(margin, left));
    top = Math.min(Math.max(margin, vh - popH - margin), Math.max(margin, top));
    popover.style.left = `${left}px`;
    popover.style.top = `${top}px`;
  }

  function renderTourStep() {
    if (!tourState.active) return;
    const total = tourState.steps.length;
    const step = tourState.steps[tourState.stepIndex];
    if (!step) return;

    const counterEl = el("tourStepCounter");
    const titleEl = el("tourTitle");
    const bodyEl = el("tourBody");
    const dotsEl = el("tourDots");
    const prevBtn = el("btnTourPrev");
    const nextBtn = el("btnTourNext");
    const skipBtn = el("btnTourSkip");

    if (counterEl) counterEl.textContent = `${tourState.stepIndex + 1} / ${total}`;
    if (titleEl) titleEl.textContent = step.title;
    if (bodyEl) bodyEl.innerHTML = step.html;
    if (dotsEl) {
      dotsEl.innerHTML = tourState.steps
        .map((_, idx) => `<span class="tour-dot${idx === tourState.stepIndex ? " active" : ""}"></span>`)
        .join("");
    }
    if (prevBtn) prevBtn.disabled = tourState.stepIndex === 0;
    if (nextBtn) nextBtn.textContent = tourState.stepIndex === total - 1 ? "סיום!" : "הבא";
    if (skipBtn) skipBtn.classList.toggle("hidden", tourState.stepIndex === total - 1);

    const targetEl = getTourTargetElement(step);
    if (targetEl && !targetEl.closest(".topbar")) {
      const rect = targetEl.getBoundingClientRect();
      const topbarEl = document.querySelector(".topbar");
      const topbarH = topbarEl ? topbarEl.getBoundingClientRect().height : 0;
      const inView = rect.top >= topbarH + 12 && rect.bottom <= window.innerHeight - 16;
      if (!inView) {
        const availableH = window.innerHeight - topbarH;
        const desiredTop = rect.height <= availableH - 160
          ? window.scrollY + rect.top - topbarH - Math.max(16, (availableH - rect.height) / 2)
          : window.scrollY + rect.top - topbarH - 12;
        window.scrollTo({ top: Math.max(0, Math.round(desiredTop)), behavior: "smooth" });
      }
    }

    if (tourScrollTimer) {
      clearTimeout(tourScrollTimer);
      tourScrollTimer = null;
    }
    requestAnimationFrame(() => positionTourSpotlightAndPopover());
    tourScrollTimer = setTimeout(() => {
      tourScrollTimer = null;
      if (tourState.active) positionTourSpotlightAndPopover();
    }, 260);
  }

  function nextTourStep() {
    if (!tourState.active) return;
    if (tourState.stepIndex < tourState.steps.length - 1) {
      tourState.stepIndex += 1;
      renderTourStep();
    } else {
      closeOnboardingTour({ markSeen: true });
    }
  }

  function prevTourStep() {
    if (!tourState.active) return;
    if (tourState.stepIndex > 0) {
      tourState.stepIndex -= 1;
      renderTourStep();
    }
  }

  function startOnboardingTour({ manual = false } = {}) {
    if (simState.active) {
      if (manual) showToast("⏱️ לא ניתן לפתוח את המדריך בזמן סימולציית מבחן פעילה.");
      return false;
    }
    if (isAnyBlockingModalOpen()) return false;
    closeOnlineUsersPopover();

    const previousMode = currentMode;
    if (currentMode !== "practice") {
      switchMode("practice", { persist: false });
    }

    const steps = getTourSteps().filter((s) => !s.target || Boolean(getTourTargetElement(s)));
    if (steps.length === 0) {
      if (previousMode !== currentMode) switchMode(previousMode, { persist: false });
      return false;
    }

    tourState.active = true;
    tourState.stepIndex = 0;
    tourState.steps = steps;
    tourState.returnMode = previousMode !== "practice" ? previousMode : null;
    tourState.pendingAfterSyncModal = false;
    tourState.manual = Boolean(manual);

    const layer = el("tourLayer");
    if (layer) {
      layer.classList.remove("hidden");
      layer.setAttribute("aria-hidden", "false");
    }

    renderTourStep();
    requestAnimationFrame(() => {
      el("btnTourNext")?.focus({ preventScroll: true });
    });
    return true;
  }

  function closeOnboardingTour({ markSeen = true } = {}) {
    if (!tourState.active) return;
    if (tourScrollTimer) {
      clearTimeout(tourScrollTimer);
      tourScrollTimer = null;
    }
    const wasReturnMode = tourState.returnMode;
    const wasManual = tourState.manual;

    tourState.active = false;
    tourState.stepIndex = 0;
    tourState.steps = [];
    tourState.returnMode = null;
    tourState.manual = false;

    const layer = el("tourLayer");
    if (layer) {
      layer.classList.add("hidden");
      layer.setAttribute("aria-hidden", "true");
    }
    if (markSeen) {
      markOnboardingSeen();
    }
    if (wasReturnMode && wasReturnMode !== currentMode) {
      switchMode(wasReturnMode, { persist: false });
    }
    if (wasManual) {
      el("btnHelpTour")?.focus();
    }
    maybeShowPendingSiteAnnouncement();
  }

  // Init
  const initialMagicSyncCode = extractMagicSyncCodeFromHash();
  initTheme();
  initTopbarVisibility();
  initLightbox();
  updateIdentityUI();
  updateSyncStatusUI();
  renderFilterChips();
  initExamSetup();
  updateDrillBadge();
  bindEvents();
  initSupportDonation();
  initDrawBoardBridge();
  if (progress.studySession) {
    const s = progress.studySession;
    const f = s.filters || {};
    const df = s.drillFilters || {};
    const curModeKey = s.mode || "practice";
    const hasNonDefault =
      (s.mode && s.mode !== "practice") ||
      (Array.isArray(f.exams) && f.exams.length > 0) ||
      (Array.isArray(f.subjects) && f.subjects.length > 0) ||
      (Array.isArray(f.statuses) && f.statuses.length > 0) ||
      (typeof f.search === "string" && f.search.trim().length > 0) ||
      (Array.isArray(df.exams) && df.exams.length > 0) ||
      (Array.isArray(df.subjects) && df.subjects.length > 0) ||
      (typeof df.search === "string" && df.search.trim().length > 0) ||
      Boolean(s.filterCollapsed) ||
      (s.lastIndexByMode?.[curModeKey] || 0) > 0;
    applyStudySessionState(s, { showToastInfo: hasNonDefault, fromOtherDevice: false });
  } else {
    applyFilters();
  }
  syncDrawBoardAvailability();
  renderResumeSimBanner();
  checkServer();

  (async () => {
    await bootstrapCloudState(false);
    const linkedMagic = initialMagicSyncCode ? await handleMagicSyncOnStartup(initialMagicSyncCode) : false;
    if (!linkedMagic && hasCloudRegistrationEligibility()) {
      await registerIdentityPing(false);
      await ensureSyncCodeRegistered();
      await pullCloudProgress({ silent: true });
    }
    lastCloudPollAt = Date.now();
    if (!hasSeenOnboarding() && !tourState.active && !simState.active) {
      if (!el("syncModal")?.classList.contains("hidden")) {
        tourState.pendingAfterSyncModal = true;
      } else if (!isAnyBlockingModalOpen()) {
        startOnboardingTour({ manual: false });
      }
    }
  })();

  initAdminAuth();

  function markUserActivity() {
    hasHumanInteractionSignal = true;
    scheduleLazyCloudRegistration();
    const now = Date.now();
    if (now - lastActivityThrottleAt < 5000) return;
    lastActivityThrottleAt = now;
    const wasIdle = now - lastUserActivityAt > USER_IDLE_TIMEOUT_MS;
    lastUserActivityAt = now;
    if (
      wasIdle &&
      document.visibilityState !== "hidden" &&
      isCloudApiConfigured() &&
      now - lastCloudPollAt > CLOUD_POLL_INTERVAL_MS
    ) {
      pollCloudState({ touchPresence: true });
    }
  }

  ["pointerdown", "keydown", "touchstart", "scroll"].forEach((evt) => {
    document.addEventListener(evt, markUserActivity, { passive: true, capture: true });
  });

  function flushPendingCloudSyncOnExit() {
    if (simState.active) {
      persistActiveSimulation({ syncCloud: false });
      cloudProgressDirty = true;
    }
    if (cloudProgressDirty || cloudProgressPushTimer) {
      if (cloudProgressPushTimer) {
        clearTimeout(cloudProgressPushTimer);
        cloudProgressPushTimer = null;
      }
      cloudProgressFirstDirtyAt = 0;
      const snapshot = JSON.stringify(progress);
      const now = Date.now();
      if (snapshot === lastKeepaliveFlushSnapshot && now - lastKeepaliveFlushAt < 2500) {
        return;
      }
      lastKeepaliveFlushSnapshot = snapshot;
      lastKeepaliveFlushAt = now;
      pushCloudProgress({ keepalive: true });
    }
  }

  function triggerReturnToTabPoll() {
    if (document.visibilityState !== "visible") return;
    const now = Date.now();
    lastUserActivityAt = now;
    if (hasHumanInteractionSignal && !identityRegisteredInCloud) {
      scheduleLazyCloudRegistration();
    }
    const lastRelevantPollAt = Math.max(lastVisibilityPullAt, lastCloudPollAt);
    if (now - lastRelevantPollAt > VISIBILITY_POLL_COOLDOWN_MS) {
      lastVisibilityPullAt = now;
      pollCloudState({ touchPresence: true });
    }
  }

  document.addEventListener("visibilitychange", () => {
    tickSimClock();
    if (document.visibilityState === "hidden") {
      clearLazyRegistrationTimer();
      flushPendingCloudSyncOnExit();
    } else if (document.visibilityState === "visible") {
      triggerReturnToTabPoll();
    }
  });

  window.addEventListener("focus", () => {
    triggerReturnToTabPoll();
  });

  window.addEventListener("pagehide", () => {
    flushPendingCloudSyncOnExit();
  });

  setInterval(() => {
    if (document.visibilityState === "hidden") return;
    const now = Date.now();
    if (now - lastUserActivityAt <= USER_IDLE_TIMEOUT_MS) {
      pollCloudState({ touchPresence: true });
      return;
    }
    if (now - lastPassivePollAt >= CLOUD_IDLE_POLL_INTERVAL_MS) {
      lastPassivePollAt = now;
      pollCloudState({ touchPresence: false });
    }
  }, CLOUD_POLL_INTERVAL_MS);
})();
