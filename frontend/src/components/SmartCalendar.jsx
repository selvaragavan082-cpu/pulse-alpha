import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Search,
  Calendar as CalendarIcon,
  AlertTriangle,
  X,
} from 'lucide-react';
import { formatDateKey, getStatusLight } from '../utils/dateHelpers';
import { useLanguage } from '../context/LanguageContext';
import '../styles/SmartCalendar.css';

const DROPDOWN_LABELS = {
  en: {
    month: 'Month',
    year: 'Year',
    search: 'Search',
    all: 'All',
    manualSearch: 'Manual Search',
    searchPlaceholder: 'Type task, document, goal, or health note...',
    typeToSearch: 'Type above to search across your calendar entries.',
    noMatches: 'No matching entries found.',
    emptyMonth: 'No records in this module for this month.',
    expiringSuffix: 'expiring on',
    completed: 'Completed',
    pending: 'Pending',
  },
  ta: {
    month: 'மாதம்',
    year: 'வருடம்',
    search: 'தேடல்',
    all: 'அனைத்தும்',
    manualSearch: 'மேனுவல் சர்ச்',
    searchPlaceholder: 'டாஸ்க், டாக்குமெண்ட், கெரியர் அல்லது ஹெல்த் பெயர் டைப் பண்ணுங்க...',
    typeToSearch: 'தேடுவதற்கு மேலே பெயரை டைப் பண்ணுங்க.',
    noMatches: 'பொருந்தும் டேட்டா எதுவும் கிடைக்கல.',
    emptyMonth: 'இந்த மாசத்துல இந்த மாட்யூல்ல டேட்டா இல்ல.',
    expiringSuffix: 'எக்ஸ்பைரி ஆகப் போகுது:',
    completed: 'முடிந்தது',
    pending: 'நிலுவையில் உள்ளது',
  },
  hi: {
    month: 'महीना',
    year: 'साल',
    search: 'खोजें',
    all: 'सभी',
    manualSearch: 'मैनुअल सर्च',
    searchPlaceholder: 'टास्क, डॉक्यूमेंट, करियर या हेल्थ लिखें...',
    typeToSearch: 'कैलेंडर में खोजने के लिए ऊपर टाइप करें।',
    noMatches: 'कोई मेल खाने वाला डेटा नहीं मिला।',
    emptyMonth: 'इस महीने इस मॉड्यूल में कोई डेटा नहीं है।',
    expiringSuffix: 'एक्सपायर होने की तारीख:',
    completed: 'पूरा हुआ',
    pending: 'बाकी है',
  },
  te: {
    month: 'నెల',
    year: 'సంవత్సరం',
    search: 'వెతకండి',
    all: 'అన్నీ',
    manualSearch: 'మాన్యువల్ సెర్చ్',
    searchPlaceholder: 'టాస్క్, డాక్యుమెంట్, కెరీర్ పేరు టైప్ చేయండి...',
    typeToSearch: 'వెతకడానికి పైన టైప్ చేయండి.',
    noMatches: 'సరిపోయే డేటా కనుగొనబడలేదు.',
    emptyMonth: 'ఈ నెలలో ఈ మాడ్యూల్‌లో డేటా లేదు.',
    expiringSuffix: 'గడువు ముగిసే తేదీ:',
    completed: 'పూర్తయింది',
    pending: 'పెండింగ్',
  },
  kn: {
    month: 'ತಿಂಗಳು',
    year: 'ವರ್ಷ',
    search: 'ಹುಡುಕಿ',
    all: 'ಎಲ್ಲಾ',
    manualSearch: 'ಮ್ಯಾನುಯಲ್ ಸರ್ಚ್',
    searchPlaceholder: 'ಟಾಸ್ಕ್, ಡಾಕ್ಯುಮೆಂಟ್, ಕೆರಿಯರ್ ಹೆಸರನ್ನು ಟೈಪ್ ಮಾಡಿ...',
    typeToSearch: 'ಹುಡುಕಲು ಮೇಲೆ ಟೈಪ್ ಮಾಡಿ.',
    noMatches: 'ಯಾವುದೇ ಹೊಂದಾಣಿಕೆಯ ಡೇಟಾ ಕಂಡುಬಂದಿಲ್ಲ.',
    emptyMonth: 'ಈ ತಿಂಗಳು ಈ ಮಾಡ್ಯೂಲ್‌ನಲ್ಲಿ ಡೇಟಾ ಇಲ್ಲ.',
    expiringSuffix: 'ಮುಕ್ತಾಯ ದಿನಾಂಕ:',
    completed: 'ಪೂರ್ಣಗೊಂಡಿದೆ',
    pending: 'ಬಾಕಿ ಇದೆ',
  },
  ml: {
    month: 'മാസം',
    year: 'വർഷം',
    search: 'തിരയുക',
    all: 'എല്ലാം',
    manualSearch: 'മാനുവൽ സെർച്ച്',
    searchPlaceholder: 'ടാസ്ക്, ഡോക്യുമെന്റ്, കരിയർ പേര് ടൈപ്പ് ചെയ്യുക...',
    typeToSearch: 'തിരയാനായി മുകളിൽ ടൈപ്പ് ചെയ്യുക.',
    noMatches: 'പൊരുത്തപ്പെടുന്ന വിവരങ്ങളൊന്നും കണ്ടെത്തിയില്ല.',
    emptyMonth: 'ഈ മാസം ഈ മൊഡ്യൂളിൽ ഡാറ്റയില്ല.',
    expiringSuffix: 'കാലാവധി തീരുന്ന തീയതി:',
    completed: 'പൂർത്തിയായി',
    pending: 'ബാക്കിയുണ്ട്',
  },
};

const MODULE_CONFIG = [
  { key: 'tasks', en: 'Tasks', ta: 'டாஸ்க்', color: '#fbbf24' },
  { key: 'documents', en: 'Documents', ta: 'டாக்குமெண்ட்', color: '#38bdf8' },
  { key: 'important', en: 'Important Dates', ta: 'முக்கிய நாட்கள்', color: '#f472b6' },
  { key: 'career', en: 'Career Goals', ta: 'கெரியர்', color: '#a78bfa' },
  { key: 'health', en: 'Health & Diet', ta: 'ஹெல்த்', color: '#34d399' },
];

const YEAR_OPTIONS = Array.from({ length: 101 }, (_, i) => 1970 + i);

export default function SmartCalendar({
  dateMarkers = {},
  tasks = [],
  documents = [],
  importantDates = [],
  careerGoals = [],
  healthLogs = [],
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

  // LifeDataContext-la irukkura ella 5 modules-oda entries-ayum clean-aa build panrom
  const combinedEntries = useMemo(() => {
    const list = [];

    // 1. Tasks (todos)
    (tasks || []).forEach((todo) => {
      if (!todo?.dueDate) return;
      const statusHex = todo.completed
        ? '#6b7280'
        : getStatusLight(todo.dueDate)?.rawHex || '#fbbf24';
      list.push({
        id: `todo-${todo.id}`,
        dateKey: todo.dueDate,
        moduleKey: 'tasks',
        title: todo.title,
        subtitle: todo.completed ? labels.completed : labels.pending,
        rawHex: statusHex,
      });
    });

    // 2. Documents (expiryDate)
    (documents || []).forEach((doc) => {
      if (!doc?.expiryDate) return;
      const statusHex = getStatusLight(doc.expiryDate)?.rawHex || '#38bdf8';
      list.push({
        id: `doc-${doc.id}`,
        dateKey: doc.expiryDate,
        moduleKey: 'documents',
        title: doc.title,
        subtitle: doc.notes || '',
        rawHex: statusHex,
      });
    });

    // 3. Important Dates
    (importantDates || []).forEach((item) => {
      if (!item?.date) return;
      const statusHex = getStatusLight(item.date)?.rawHex || '#f472b6';
      list.push({
        id: `imp-${item.id}`,
        dateKey: item.date,
        moduleKey: 'important',
        title: item.title,
        subtitle: item.notes || '',
        rawHex: statusHex,
      });
    });

    // 4. Career Goals
    (careerGoals || []).forEach((goal) => {
      if (!goal?.targetDate) return;
      const statusHex =
        goal.progress >= 100
          ? '#6b7280'
          : getStatusLight(goal.targetDate)?.rawHex || '#a78bfa';
      list.push({
        id: `car-${goal.id}`,
        dateKey: goal.targetDate,
        moduleKey: 'career',
        title: goal.title,
        subtitle: `${goal.progress || 0}%`,
        rawHex: statusHex,
      });
    });

    // 5. Health & Diet Logs
    (healthLogs || []).forEach((log) => {
      if (!log?.date) return;
      const extra = [log.dietPlan, log.waterTarget ? `${log.waterTarget}L` : '']
        .filter(Boolean)
        .join(' • ');
      list.push({
        id: `health-${log.id}`,
        dateKey: log.date,
        moduleKey: 'health',
        title: log.issueText || log.dietPlan || 'Health Log',
        subtitle: log.issueText ? extra : '',
        rawHex: '#34d399',
      });
    });

    return list.sort((a, b) => a.dateKey.localeCompare(b.dateKey));
  }, [tasks, documents, importantDates, careerGoals, healthLogs, labels]);

  // Select panna indha maasathukku mattum ulla entries (e.g. 2026-12)
  const currentMonthEntries = useMemo(() => {
    return combinedEntries.filter((entry) => entry.dateKey.startsWith(currentMonthPrefix));
  }, [combinedEntries, currentMonthPrefix]);

  // Search Dropdown-la ovvoru module-oda indha maasa count
  const dropdownModuleOptions = useMemo(() => {
    return MODULE_CONFIG.map((mod) => ({
      key: mod.key,
      label: activeLang === 'ta' ? mod.ta : mod.en,
      color: mod.color,
      count: currentMonthEntries.filter((entry) => entry.moduleKey === mod.key).length,
    }));
  }, [currentMonthEntries, activeLang]);

  // Manual Search Keyword Filter
  const manualSearchResults = useMemo(() => {
    const q = manualQuery.trim().toLowerCase();
    if (!q) return [];
    return combinedEntries.filter((entry) => {
      const mod = MODULE_CONFIG.find((m) => m.key === entry.moduleKey);
      const modLabel = mod ? (activeLang === 'ta' ? mod.ta : mod.en).toLowerCase() : '';
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.subtitle.toLowerCase().includes(q) ||
        entry.dateKey.includes(q) ||
        modLabel.includes(q)
      );
    });
  }, [combinedEntries, manualQuery, activeLang]);

  // Selected Module-oda indha maasa entries mattum
  const moduleMonthResults = useMemo(() => {
    if (searchFilter === 'ALL' || searchFilter === 'MANUAL') return [];
    return currentMonthEntries.filter((entry) => entry.moduleKey === searchFilter);
  }, [currentMonthEntries, searchFilter]);

  // Date-wise map (calendar grid cells highlight panna)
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
  const activeModConfig = isModuleMode
    ? MODULE_CONFIG.find((m) => m.key === searchFilter)
    : null;
  const activeModuleLabel = activeModConfig
    ? activeLang === 'ta'
      ? activeModConfig.ta
      : activeModConfig.en
    : '';

  return (
    <div className="calendar-card">
      {/* Month, Year & Search Dropdown Row */}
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

      {/* Manual Search Input Box */}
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
              const mod = MODULE_CONFIG.find((m) => m.key === item.moduleKey);
              const modLabel = mod ? (activeLang === 'ta' ? mod.ta : mod.en).toLowerCase() : '';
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
            ? matchingEntries[0].rawHex
            : !isFilteringActive
            ? marker?.rawHex || dayEntries[0]?.rawHex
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

      {/* Filtered / Searched Results Panel */}
      {(isModuleMode || isManualMode) && (
        <div className="category-results-panel">
          <div className="category-results-header">
            <span className="category-results-title">
              {isManualMode
                ? `${labels.manualSearch} (${displayedResults.length})`
                : `${activeModuleLabel} — ${months[month]} ${year} (${displayedResults.length})`}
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
                const mod = MODULE_CONFIG.find((m) => m.key === item.moduleKey);
                const modLabel = mod ? (activeLang === 'ta' ? mod.ta : mod.en) : '';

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
                        {isManualMode && modLabel ? ` • ${modLabel}` : ''}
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