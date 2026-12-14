import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Search,
  Calendar as CalendarIcon,
  AlertTriangle,
  X,
} from 'lucide-react';
import { formatDateKey } from '../utils/dateHelpers';
import { useLanguage } from '../context/LanguageContext';
import '../styles/SmartCalendar.css';

const DROPDOWN_LABELS = {
  en: {
    month: 'Month',
    year: 'Year',
    search: 'Search',
    all: 'All',
    manualSearch: 'Manual Search',
    searchPlaceholder: 'Type task, document, or event name...',
    typeToSearch: 'Type above to search across your calendar entries.',
    noMatches: 'No matching entries found.',
    emptyMonth: 'No records in this category for this month.',
    expiringSuffix: 'expiring on',
  },
  hi: {
    month: 'महीना',
    year: 'साल',
    search: 'खोजें',
    all: 'सभी',
    manualSearch: 'मैनुअल सर्च',
    searchPlaceholder: 'टास्क, डॉक्यूमेंट या इवेंट का नाम लिखें...',
    typeToSearch: 'कैलेंडर में खोजने के लिए ऊपर टाइप करें।',
    noMatches: 'कोई मेल खाने वाला डेटा नहीं मिला।',
    emptyMonth: 'इस महीने इस श्रेणी में कोई डेटा नहीं है।',
    expiringSuffix: 'एक्सपायर होने की तारीख:',
  },
  ta: {
    month: 'மாதம்',
    year: 'வருடம்',
    search: 'தேடல்',
    all: 'அனைத்தும்',
    manualSearch: 'மேனுவல் சர்ச்',
    searchPlaceholder: 'டாஸ்க், டாக்குமெண்ட் அல்லது ஈவென்ட் பெயரை டைப் பண்ணுங்க...',
    typeToSearch: 'தேடுவதற்கு மேலே பெயரை டைப் பண்ணுங்க.',
    noMatches: 'பொருந்தும் டேட்டா எதுவும் கிடைக்கல.',
    emptyMonth: 'இந்த மாசத்துல இந்த பிரிவுல டேட்டா இல்ல.',
    expiringSuffix: 'எக்ஸ்பைரி ஆகப் போகுது:',
  },
  te: {
    month: 'నెల',
    year: 'సంవత్సరం',
    search: 'వెతకండి',
    all: 'అన్నీ',
    manualSearch: 'మాన్యువల్ సెర్చ్',
    searchPlaceholder: 'టాస్క్, డాక్యుమెంట్ లేదా ఈవెంట్ పేరు టైప్ చేయండి...',
    typeToSearch: 'వెతకడానికి పైన టైప్ చేయండి.',
    noMatches: 'సరిపోయే డేటా కనుగొనబడలేదు.',
    emptyMonth: 'ఈ నెలలో ఈ విభాగంలో డేటా లేదు.',
    expiringSuffix: 'గడువు ముగిసే తేదీ:',
  },
  kn: {
    month: 'ತಿಂಗಳು',
    year: 'ವರ್ಷ',
    search: 'ಹುಡುಕಿ',
    all: 'ಎಲ್ಲಾ',
    manualSearch: 'ಮ್ಯಾನುಯಲ್ ಸರ್ಚ್',
    searchPlaceholder: 'ಟಾಸ್ಕ್, ಡಾಕ್ಯುಮೆಂಟ್ ಅಥವಾ ಈವೆಂಟ್ ಹೆಸರನ್ನು ಟೈಪ್ ಮಾಡಿ...',
    typeToSearch: 'ಹುಡುಕಲು ಮೇಲೆ ಟೈಪ್ ಮಾಡಿ.',
    noMatches: 'ಯಾವುದೇ ಹೊಂದಾಣಿಕೆಯ ಡೇಟಾ ಕಂಡುಬಂದಿಲ್ಲ.',
    emptyMonth: 'ಈ ತಿಂಗಳು ಈ ವಿಭಾಗದಲ್ಲಿ ಡೇಟಾ ಇಲ್ಲ.',
    expiringSuffix: 'ಮುಕ್ತಾಯ ದಿನಾಂಕ:',
  },
  ml: {
    month: 'മാസം',
    year: 'വർഷം',
    search: 'തിരയുക',
    all: 'എല്ലാം',
    manualSearch: 'മാനുവൽ സെർച്ച്',
    searchPlaceholder: 'ടാസ്ക്, ഡോക്യുമെന്റ് അല്ലെങ്കിൽ ഇവന്റ് പേര് ടൈപ്പ് ചെയ്യുക...',
    typeToSearch: 'തിരയാനായി മുകളിൽ ടൈപ്പ് ചെയ്യുക.',
    noMatches: 'പൊരുത്തപ്പെടുന്ന വിവരങ്ങളൊന്നും കണ്ടെത്തിയില്ല.',
    emptyMonth: 'ഈ മാസം ഈ വിഭാഗത്തിൽ ഡാറ്റയില്ല.',
    expiringSuffix: 'കാലാവധി തീരുന്ന തീയതി:',
  },
  bn: {
    month: 'মাস',
    year: 'বছর',
    search: 'খুঁজুন',
    all: 'সব',
    manualSearch: 'ম্যানুয়াল সার্চ',
    searchPlaceholder: 'টাস্ক, ডকুমেন্ট বা ইভেন্টের নাম লিখুন...',
    typeToSearch: 'খুঁজতে উপরে টাইপ করুন।',
    noMatches: 'কোনো মিল খুঁজে পাওয়া যায়নি।',
    emptyMonth: 'এই মাসে এই বিভাগে কোনো তথ্য নেই।',
    expiringSuffix: 'মেয়াদ শেষ হবে:',
  },
  mr: {
    month: 'महिना',
    year: 'वर्ष',
    search: 'शोधा',
    all: 'सर्व',
    manualSearch: 'मॅन्युअल सर्च',
    searchPlaceholder: 'टास्क, डॉक्युमेंट किंवा इव्हेंटचे नाव टाइप करा...',
    typeToSearch: 'शोधण्यासाठी वर टाइप करा.',
    noMatches: 'जुळणारा डेटा सापडला नाही.',
    emptyMonth: 'या महिन्यात या श्रेणीत डेटा नाही.',
    expiringSuffix: 'कालबाह्य तारीख:',
  },
  gu: {
    month: 'મહિનો',
    year: 'વર્ષ',
    search: 'શોધો',
    all: 'બધા',
    manualSearch: 'મેન્યુઅલ સર્ચ',
    searchPlaceholder: 'ટાસ્ક, ડોક્યુમેન્ટ અથવા ઇવેન્ટનું નામ લખો...',
    typeToSearch: 'શોધવા માટે ઉપર ટાઇપ કરો.',
    noMatches: 'કોઈ મેળ ખાતો ડેટા મળ્યો નથી.',
    emptyMonth: 'આ મહિને આ શ્રેણીમાં કોઈ ડેટા નથી.',
    expiringSuffix: 'એક્સપાયરી તારીખ:',
  },
  pa: {
    month: 'ਮਹੀਨਾ',
    year: 'ਸਾਲ',
    search: 'ਖੋਜੋ',
    all: 'ਸਾਰੇ',
    manualSearch: 'ਮੈਨੁਅਲ ਸਰਚ',
    searchPlaceholder: 'ਟਾਸਕ, ਡਾਕੂਮੈਂਟ ਜਾਂ ਈਵੈਂਟ ਦਾ ਨਾਮ ਲਿਖੋ...',
    typeToSearch: 'ਖੋਜਣ ਲਈ ਉੱਪਰ ਟਾਈਪ ਕਰੋ।',
    noMatches: 'ਕੋਈ ਮੇਲ ਖਾਂਦਾ ਡੇਟਾ ਨਹੀਂ ਮਿਲਿਆ।',
    emptyMonth: 'ਇਸ ਮਹੀਨੇ ਇਸ ਸ਼੍ਰੇणी ਵਿੱਚ ਕੋਈ ਡੇਟਾ ਨਹੀਂ ਹੈ।',
    expiringSuffix: 'ਮਿਆਦ ਪੁੱਗਣ ਦੀ ਤਾਰੀਖ:',
  },
  or: {
    month: 'ମାସ',
    year: 'ବର୍ଷ',
    search: 'ଖୋଜନ୍ତୁ',
    all: 'ସବୁ',
    manualSearch: 'ମାନୁଆଲ୍ ସର୍ଚ୍ଚ',
    searchPlaceholder: 'ଟାସ୍କ, ଡକ୍ୟୁମେଣ୍ଟ କିମ୍ବା ଇଭେଣ୍ଟ ନାମ ଟାଇପ୍ କରନ୍ତୁ...',
    typeToSearch: 'ଖୋଜିବା ପାଇଁ ଉପରେ ଟାଇପ୍ କରନ୍ତୁ।',
    noMatches: 'କୌଣସି ମେଳ ଖାଉଥିବା ତଥ୍ୟ ମିଳିଲା ନାହିଁ।',
    emptyMonth: 'ଏହି ମାସରେ ଏହି ବର୍ଗରେ କୌଣସି ତଥ୍ୟ ନାହିଁ।',
    expiringSuffix: 'ଶେଷ ତାରିଖ:',
  },
  as: {
    month: 'মাহ',
    year: 'বছৰ',
    search: 'বিচাৰক',
    all: 'সকলো',
    manualSearch: 'মেনুৱেল চাৰ্চ',
    searchPlaceholder: 'টাস্ক, ডকুমেণ্ট বা ইভেণ্টৰ নাম টাইপ কৰক...',
    typeToSearch: 'বিচাৰিবলৈ ওপৰত টাইপ কৰক।',
    noMatches: 'কোনো মিল থকা তথ্য পোৱা নগ’ল।',
    emptyMonth: 'এই মাহত এই শ্ৰেণীত কোনো তথ্য নাই।',
    expiringSuffix: 'ম্যাদ উকলিব:',
  },
  ur: {
    month: 'مہینہ',
    year: 'سال',
    search: 'تلاش',
    all: 'سب',
    manualSearch: 'مینوئل سرچ',
    searchPlaceholder: 'ٹاسک، دستاویز یا ایونٹ کا نام لکھیں...',
    typeToSearch: 'تلاش کرنے کے لیے اوپر ٹائپ کریں۔',
    noMatches: 'کوئی مماثل ڈیٹا نہیں ملا۔',
    emptyMonth: 'اس مہینے اس زمرے میں کوئی ڈیٹا نہیں ہے۔',
    expiringSuffix: 'ایکسپائری تاریخ:',
  },
};

const MODULE_CONFIG = [
  { key: 'tasks', en: 'Tasks', ta: 'டாஸ்க்', color: '#3b82f6' },
  { key: 'documents', en: 'Documents', ta: 'டாக்குமெண்ட்', color: '#f59e0b' },
  { key: 'important', en: 'Important', ta: 'முக்கிய நாட்கள்', color: '#ef4444' },
  { key: 'events', en: 'Events', ta: 'ஈவென்ட்', color: '#10b981' },
  { key: 'career', en: 'Career', ta: 'கெரியர்', color: '#8b5cf6' },
  { key: 'health', en: 'Health & Diet', ta: 'ஹெல்த்', color: '#ec4899' },
  { key: 'sleep', en: 'Sleep', ta: 'ஸ்லீப்', color: '#06b6d4' },
];

const YEAR_OPTIONS = Array.from({ length: 101 }, (_, i) => 1970 + i);

function normalizeModuleKey(rawType = '') {
  const val = String(rawType).trim().toLowerCase();
  if (!val) return 'events';
  if (val.includes('task') || val.includes('todo') || val.includes('to-do')) return 'tasks';
  if (val.includes('doc') || val.includes('expir') || val.includes('id') || val.includes('certificate')) return 'documents';
  if (val.includes('imp') || val.includes('birth') || val.includes('anniv') || val.includes('special')) return 'important';
  if (val.includes('career') || val.includes('goal') || val.includes('skill') || val.includes('exam')) return 'career';
  if (val.includes('health') || val.includes('diet') || val.includes('workout') || val.includes('gym')) return 'health';
  if (val.includes('sleep') || val.includes('nap') || val.includes('rest')) return 'sleep';
  if (val.includes('event') || val.includes('meeting') || val.includes('remind')) return 'events';
  return val;
}

function getModuleMeta(moduleKey, activeLang) {
  const found = MODULE_CONFIG.find((m) => m.key === moduleKey);
  if (found) {
    return {
      key: found.key,
      label: activeLang === 'ta' ? found.ta : found.en,
      color: found.color,
    };
  }
  return {
    key: moduleKey,
    label: moduleKey.charAt(0).toUpperCase() + moduleKey.slice(1),
    color: '#3b82f6',
  };
}

function extractEntriesForDate(dateKey, marker) {
  if (!marker) return [];
  const results = [];

  const listKeys = ['items', 'events', 'tasks', 'documents', 'records', 'entries'];
  let foundArray = false;

  listKeys.forEach((listKey) => {
    if (Array.isArray(marker[listKey]) && marker[listKey].length > 0) {
      foundArray = true;
      marker[listKey].forEach((item, idx) => {
        const rawMod =
          item.module ||
          item.category ||
          item.type ||
          (listKey !== 'items' && listKey !== 'records' && listKey !== 'entries'
            ? listKey
            : marker.module || marker.category || marker.type || 'events');
        const moduleKey = normalizeModuleKey(rawMod);
        const defaultColor = MODULE_CONFIG.find((m) => m.key === moduleKey)?.color || '#3b82f6';

        results.push({
          id: item._id || item.id || `${dateKey}-${listKey}-${idx}`,
          dateKey,
          moduleKey,
          title:
            item.title ||
            item.docName ||
            item.documentName ||
            item.name ||
            item.label ||
            item.note ||
            item.description ||
            'Scheduled Item',
          subtitle: item.subtitle || item.status || item.time || item.notes || '',
          rawHex: item.rawHex || marker.rawHex || defaultColor,
        });
      });
    }
  });

  if (foundArray) return results;

  const rawMod = marker.module || marker.category || marker.type || marker.tag || 'events';
  const moduleKey = normalizeModuleKey(rawMod);
  const defaultColor = MODULE_CONFIG.find((m) => m.key === moduleKey)?.color || '#3b82f6';

  return [
    {
      id: marker._id || marker.id || dateKey,
      dateKey,
      moduleKey,
      title:
        marker.title ||
        marker.docName ||
        marker.documentName ||
        marker.name ||
        marker.label ||
        marker.note ||
        marker.description ||
        'Scheduled Date',
      subtitle: marker.subtitle || marker.status || marker.time || '',
      rawHex: marker.rawHex || defaultColor,
    },
  ];
}

export default function SmartCalendar({
  dateMarkers = {},
  tasks = [],
  documents = [],
  importantDates = [],
  careerGoals = [],
  healthLogs = [],
  sleepLogs = [],
  events = [],
  onSelectDate,
}) {
  const { t, language, preferredLang } = useLanguage();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [searchFilter, setSearchFilter] = useState('ALL');
  const [manualQuery, setManualQuery] = useState('');

  const activeLang = language || preferredLang || 'en';
  const labels = DROPDOWN_LABELS[activeLang] || DROPDOWN_LABELS.en;

  const months = Array.isArray(t('months'))
    ? t('months')
    : [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December',
      ];

  const days = Array.isArray(t('days'))
    ? t('days')
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const todayKey = formatDateKey(new Date());
  const currentMonthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;

  // எல்லா மாட்யூல்களின் டேட்டாவையும் ஒண்ணா சேர்க்குறோம்
  const combinedEntries = useMemo(() => {
    const list = [];

    Object.entries(dateMarkers || {}).forEach(([dateKey, marker]) => {
      list.push(...extractEntriesForDate(dateKey, marker));
    });

    const pushDirectArray = (arr, moduleKey, dateFields) => {
      if (!Array.isArray(arr)) return;
      const defaultColor = MODULE_CONFIG.find((m) => m.key === moduleKey)?.color || '#3b82f6';
      arr.forEach((item, idx) => {
        const rawDate = dateFields.map((f) => item[f]).find(Boolean);
        if (!rawDate) return;
        const parsedKey =
          typeof rawDate === 'string' && /^\d{4}-\d{2}-\d{2}/.test(rawDate)
            ? rawDate.slice(0, 10)
            : formatDateKey(new Date(rawDate));
        if (!parsedKey || parsedKey.includes('NaN')) return;

        list.push({
          id: item._id || item.id || `${moduleKey}-${parsedKey}-${idx}`,
          dateKey: parsedKey,
          moduleKey,
          title:
            item.title ||
            item.docName ||
            item.documentName ||
            item.goal ||
            item.name ||
            item.label ||
            'Entry',
          subtitle: item.status || item.time || item.category || '',
          rawHex: item.rawHex || defaultColor,
        });
      });
    };

    pushDirectArray(tasks, 'tasks', ['dueDate', 'date', 'scheduledDate']);
    pushDirectArray(documents, 'documents', ['expiryDate', 'expiresAt', 'date']);
    pushDirectArray(importantDates, 'important', ['date', 'eventDate']);
    pushDirectArray(events, 'events', ['date', 'startDate']);
    pushDirectArray(careerGoals, 'career', ['targetDate', 'deadline', 'date']);
    pushDirectArray(healthLogs, 'health', ['date', 'loggedAt']);
    pushDirectArray(sleepLogs, 'sleep', ['date', 'sleepDate']);

    return list.sort((a, b) => a.dateKey.localeCompare(b.dateKey));
  }, [dateMarkers, tasks, documents, importantDates, events, careerGoals, healthLogs, sleepLogs]);

  // இப்போ செலக்ட் பண்ணியிருக்கிற மாசத்துக்கான டேட்டா மட்டும்
  const currentMonthEntries = useMemo(() => {
    return combinedEntries.filter((entry) => entry.dateKey.startsWith(currentMonthPrefix));
  }, [combinedEntries, currentMonthPrefix]);

  // Search Dropdown Options (All, Manual Search + எல்லா மாட்யூல்கள் + அந்த மாசத்துக்கான count)
  const dropdownModuleOptions = useMemo(() => {
    const map = new Map();

    MODULE_CONFIG.forEach((mod) => {
      map.set(mod.key, {
        key: mod.key,
        label: activeLang === 'ta' ? mod.ta : mod.en,
        color: mod.color,
        count: 0,
      });
    });

    currentMonthEntries.forEach((entry) => {
      if (map.has(entry.moduleKey)) {
        map.get(entry.moduleKey).count += 1;
      } else {
        const meta = getModuleMeta(entry.moduleKey, activeLang);
        map.set(entry.moduleKey, { ...meta, count: 1 });
      }
    });

    return Array.from(map.values());
  }, [currentMonthEntries, activeLang]);

  // Manual Search Keyword Matching
  const manualSearchResults = useMemo(() => {
    const q = manualQuery.trim().toLowerCase();
    if (!q) return [];
    return combinedEntries.filter((entry) => {
      const modLabel = getModuleMeta(entry.moduleKey, activeLang).label.toLowerCase();
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.subtitle.toLowerCase().includes(q) ||
        entry.dateKey.includes(q) ||
        modLabel.includes(q)
      );
    });
  }, [combinedEntries, manualQuery, activeLang]);

  // Selected Module-க்கான அந்த மாசத்து டேட்டா மட்டும்
  const moduleMonthResults = useMemo(() => {
    if (searchFilter === 'ALL' || searchFilter === 'MANUAL') return [];
    return currentMonthEntries.filter((entry) => entry.moduleKey === searchFilter);
  }, [currentMonthEntries, searchFilter]);

  // Date-wise map (கேலண்டர் கட்டங்களை ஹைலைட் பண்ண)
  const entriesByDate = useMemo(() => {
    const map = {};
    combinedEntries.forEach((entry) => {
      if (!map[entry.dateKey]) map[entry.dateKey] = [];
      map[entry.dateKey].push(entry);
    });
    return map;
  }, [combinedEntries]);

  const handleSearchDropdownChange = (e) => {
    const val = e.target.value;
    setSearchFilter(val);
    if (val !== 'MANUAL') {
      setManualQuery('');
    }
  };

  const handleJumpToDate = (dateKey) => {
    const [y, m] = dateKey.split('-').map(Number);
    if (y && m) {
      setCurrentDate(new Date(y, m - 1, 1));
    }
    if (onSelectDate) {
      onSelectDate(dateKey);
    }
  };

  const handleMonthChange = (e) => {
    setCurrentDate(new Date(year, Number(e.target.value), 1));
  };

  const handleYearChange = (e) => {
    setCurrentDate(new Date(Number(e.target.value), month, 1));
  };

  const formatReadableDate = (dateKey) => {
    const [y, m, d] = dateKey.split('-').map(Number);
    if (!y || !m || !d) return dateKey;
    const monthName = months[m - 1] || '';
    return `${monthName.slice(0, 3)} ${d}, ${y}`;
  };

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < firstDayOfMonth; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

  const isManualMode = searchFilter === 'MANUAL';
  const isModuleMode = searchFilter !== 'ALL' && searchFilter !== 'MANUAL';
  const activeQuery = manualQuery.trim().toLowerCase();

  const displayedResults = isManualMode ? manualSearchResults : moduleMonthResults;
  const activeModuleMeta = isModuleMode ? getModuleMeta(searchFilter, activeLang) : null;

  return (
    <div className="calendar-card">
      {/* Month, Year & Search Dropdown Boxes */}
      <div className="calendar-dropdown-row">
        <div className="calendar-dropdown-group">
          <label htmlFor="cal-month-select" className="calendar-dropdown-label">
            {labels.month}
          </label>
          <select
            id="cal-month-select"
            className="calendar-select-box"
            value={month}
            onChange={handleMonthChange}
          >
            {months.map((mName, idx) => (
              <option key={idx} value={idx}>
                {mName}
              </option>
            ))}
          </select>
        </div>

        <div className="calendar-dropdown-group">
          <label htmlFor="cal-year-select" className="calendar-dropdown-label">
            {labels.year}
          </label>
          <select
            id="cal-year-select"
            className="calendar-select-box"
            value={year}
            onChange={handleYearChange}
          >
            {YEAR_OPTIONS.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
        </div>

        <div className="calendar-dropdown-group">
          <label htmlFor="cal-search-select" className="calendar-dropdown-label">
            {labels.search}
          </label>
          <select
            id="cal-search-select"
            className="calendar-select-box"
            value={searchFilter}
            onChange={handleSearchDropdownChange}
          >
            <option value="ALL">
              {labels.all} ({currentMonthEntries.length})
            </option>
            <option value="MANUAL">🔍 {labels.manualSearch}</option>
            {dropdownModuleOptions.map((mod) => (
              <option key={mod.key} value={mod.key}>
                {mod.label} ({mod.count})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Manual Search தொட்டால் ஓபன் ஆகும் Search Input Box */}
      {isManualMode && (
        <div className="manual-search-box-wrapper">
          <Search size={15} className="manual-search-icon" />
          <input
            type="text"
            className="manual-search-input"
            value={manualQuery}
            onChange={(e) => setManualQuery(e.target.value)}
            placeholder={labels.searchPlaceholder}
            autoFocus
          />
          {manualQuery && (
            <button
              type="button"
              className="manual-search-clear"
              onClick={() => setManualQuery('')}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>
      )}

      {/* Calendar Header */}
      <div className="calendar-header">
        <button
          type="button"
          className="calendar-nav-btn"
          onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
        >
          <ChevronLeft size={18} />
        </button>

        <h2 className="calendar-month-title">
          {months[month]} {year}
        </h2>

        <button
          type="button"
          className="calendar-nav-btn"
          onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Weekdays */}
      <div className="calendar-weekdays">
        {days.map((day) => (
          <span key={day} className="weekday-label">
            {day}
          </span>
        ))}
      </div>

      {/* Days Grid */}
      <div className="calendar-grid">
        {cells.map((dateObj, idx) => {
          if (!dateObj) return <div key={`empty-${idx}`} className="calendar-day-empty" />;

          const dateKey = formatDateKey(dateObj);
          const marker = dateMarkers[dateKey];
          const isToday = dateKey === todayKey;
          const dayEntries = entriesByDate[dateKey] || [];

          let matchingEntries = dayEntries;
          let isFilteringActive = false;

          if (isModuleMode) {
            isFilteringActive = true;
            matchingEntries = dayEntries.filter((item) => item.moduleKey === searchFilter);
          } else if (isManualMode && activeQuery) {
            isFilteringActive = true;
            matchingEntries = dayEntries.filter((item) => {
              const modLabel = getModuleMeta(item.moduleKey, activeLang).label.toLowerCase();
              return (
                item.title.toLowerCase().includes(activeQuery) ||
                item.subtitle.toLowerCase().includes(activeQuery) ||
                item.dateKey.includes(activeQuery) ||
                modLabel.includes(activeQuery)
              );
            });
          }

          const hasMatch = matchingEntries.length > 0;
          const activeHex = hasMatch
            ? matchingEntries[0].rawHex || marker?.rawHex
            : !isFilteringActive
            ? marker?.rawHex
            : null;

          return (
            <button
              key={dateKey}
              type="button"
              className={`calendar-day ${isToday ? 'today' : ''} ${
                isFilteringActive && !hasMatch ? 'dimmed-day' : ''
              }`}
              style={
                activeHex
                  ? { borderColor: activeHex, boxShadow: `0 0 8px ${activeHex}40` }
                  : undefined
              }
              onClick={() => onSelectDate && onSelectDate(dateKey)}
            >
              <span>{dateObj.getDate()}</span>
              {activeHex && (
                <span
                  className="traffic-dot"
                  style={{ backgroundColor: activeHex, boxShadow: `0 0 6px ${activeHex}` }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Filtered / Searched Results List */}
      {(isModuleMode || isManualMode) && (
        <div className="category-results-panel">
          <div className="category-results-header">
            <span className="category-results-title">
              {isManualMode
                ? `${labels.manualSearch} (${displayedResults.length})`
                : `${activeModuleMeta?.label} — ${months[month]} ${year} (${displayedResults.length})`}
            </span>
            <button
              type="button"
              className="category-clear-btn"
              onClick={() => {
                setSearchFilter('ALL');
                setManualQuery('');
              }}
            >
              <X size={13} />
              <span>{labels.all}</span>
            </button>
          </div>

          {isManualMode && !activeQuery ? (
            <p className="category-empty-text">{labels.typeToSearch}</p>
          ) : displayedResults.length === 0 ? (
            <p className="category-empty-text">
              {isManualMode ? labels.noMatches : labels.emptyMonth}
            </p>
          ) : (
            <div className="category-results-list">
              {displayedResults.map((item) => {
                const isDoc = item.moduleKey === 'documents';
                const readableDate = formatReadableDate(item.dateKey);
                const modMeta = getModuleMeta(item.moduleKey, activeLang);

                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`category-result-item ${isDoc ? 'doc-expiry-item' : ''}`}
                    onClick={() => handleJumpToDate(item.dateKey)}
                  >
                    {isDoc ? (
                      <AlertTriangle size={15} style={{ color: '#f59e0b', flexShrink: 0 }} />
                    ) : (
                      <span
                        className="category-result-dot"
                        style={{ backgroundColor: item.rawHex }}
                      />
                    )}

                    <div className="category-result-info">
                      <span className="category-result-name">
                        {isDoc
                          ? `${item.title} — ${labels.expiringSuffix} ${readableDate}`
                          : item.title}
                      </span>
                      <span className="category-result-date">
                        <CalendarIcon size={12} /> {readableDate}
                        {isManualMode ? ` • ${modMeta.label}` : ''}
                        {item.subtitle ? ` • ${item.subtitle}` : ''}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}