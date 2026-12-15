import React, { useState, useMemo, useRef } from 'react';
import { ChevronLeft, ChevronRight, Search, X, Calendar } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { formatDateKey } from '../utils/dateHelpers';
import '../styles/SmartCalendar.css';

const MONTHS_BY_LANG = {
  en: [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ],
  ta: [
    'ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்',
    'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்',
  ],
  hi: [
    'जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून',
    'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर',
  ],
};

const WEEKDAYS_BY_LANG = {
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  ta: ['ஞாயி', 'திங்', 'செவ்', 'புத', 'வியா', 'வெள்', 'சனி'],
  hi: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'],
};

const LABELS_BY_LANG = {
  en: {
    month: 'Month',
    year: 'Year',
    search: 'Search',
    all: 'All',
    manualSearch: 'Manual Search',
    tasks: 'Tasks',
    documents: 'Documents',
    important: 'Important Dates',
    career: 'Career Goals',
    health: 'Health & Diet',
    searchPlaceholder: 'Search tasks, dates, documents...',
    clear: 'Clear',
    noMatches: 'No matching entries found.',
    prevMonth: 'Previous Month',
    nextMonth: 'Next Month',
  },
  ta: {
    month: 'மாதம்',
    year: 'வருடம்',
    search: 'தேடல்',
    all: 'All',
    manualSearch: 'Manual Search',
    tasks: 'Tasks',
    documents: 'Documents',
    important: 'Important Dates',
    career: 'Career Goals',
    health: 'Health & Diet',
    searchPlaceholder: 'டாஸ்க், டாக்குமெண்ட், தேதி தேடுங்க...',
    clear: 'நீக்கு',
    noMatches: 'பொருந்தும் விவரங்கள் எதுவும் இல்லை.',
    prevMonth: 'முந்தைய மாதம்',
    nextMonth: 'அடுத்த மாதம்',
  },
  hi: {
    month: 'महीना',
    year: 'वर्ष',
    search: 'खोजें',
    all: 'All',
    manualSearch: 'Manual Search',
    tasks: 'Tasks',
    documents: 'Documents',
    important: 'Important Dates',
    career: 'Career Goals',
    health: 'Health & Diet',
    searchPlaceholder: 'टास्क, दस्तावेज़ या तारीख खोजें...',
    clear: 'साफ़ करें',
    noMatches: 'कोई परिणाम नहीं मिला।',
    prevMonth: 'पिछला महीना',
    nextMonth: 'अगला महीना',
  },
};

function safeDateKey(dateObj) {
  if (typeof formatDateKey === 'function') {
    return formatDateKey(dateObj);
  }
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function SmartCalendar({
  dateMarkers = {},
  tasks = [],
  documents = [],
  importantDates = [],
  careerGoals = [],
  healthLogs = [],
  onSelectDate,
}) {
  const { language, preferredLang } = useLanguage();
  const activeLang = language || preferredLang || 'en';
  const monthsList = MONTHS_BY_LANG[activeLang] || MONTHS_BY_LANG.en;
  const weekdaysList = WEEKDAYS_BY_LANG[activeLang] || WEEKDAYS_BY_LANG.en;
  const copy = LABELS_BY_LANG[activeLang] || LABELS_BY_LANG.en;

  const todayKey = useMemo(() => safeDateKey(new Date()), []);
  const [viewDate, setViewDate] = useState(() => new Date());
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [slideAnim, setSlideAnim] = useState('');

  // Touch & Swipe Refs
  const touchStartXRef = useRef(null);
  const touchStartYRef = useRef(null);
  const touchEndXRef = useRef(null);
  const touchEndYRef = useRef(null);
  const didSwipeRef = useRef(false);
  const animTimerRef = useRef(null);

  const viewYear = viewDate.getFullYear();
  const viewMonth = viewDate.getMonth();

  const triggerSlideAnimation = (directionClass) => {
    if (animTimerRef.current) clearTimeout(animTimerRef.current);
    setSlideAnim('');
    requestAnimationFrame(() => {
      setSlideAnim(directionClass);
      animTimerRef.current = setTimeout(() => {
        setSlideAnim('');
      }, 240);
    });
  };

  const goToPrevMonth = () => {
    setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
    triggerSlideAnimation('cal-slide-prev');
  };

  const goToNextMonth = () => {
    setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
    triggerSlideAnimation('cal-slide-next');
  };

  // Finger / Touch Swipe Handlers
  const handleTouchStart = (e) => {
    if (!e.touches || e.touches.length === 0) return;
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
    touchEndXRef.current = null;
    touchEndYRef.current = null;
  };

  const handleTouchMove = (e) => {
    if (!e.touches || e.touches.length === 0) return;
    touchEndXRef.current = e.touches[0].clientX;
    touchEndYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = () => {
    if (touchStartXRef.current === null || touchEndXRef.current === null) return;

    const deltaX = touchStartXRef.current - touchEndXRef.current;
    const deltaY = (touchStartYRef.current ?? 0) - (touchEndYRef.current ?? 0);

    // கிடைமட்ட ஸ்வைப் (Horizontal swipe) 45px-க்கு மேல இருந்து, செங்குத்து ஸ்க்ரோலை விட அதிகமா இருந்தால் மட்டும் மாறும்
    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY) * 1.15) {
      didSwipeRef.current = true;
      if (deltaX > 0) {
        goToNextMonth(); // Right-to-Left swipe -> Next Month
      } else {
        goToPrevMonth(); // Left-to-Right swipe -> Previous Month
      }
      setTimeout(() => {
        didSwipeRef.current = false;
      }, 150);
    }

    touchStartXRef.current = null;
    touchStartYRef.current = null;
    touchEndXRef.current = null;
    touchEndYRef.current = null;
  };

  // Desktop Mouse Drag Swipe Support (Optional smooth drag on laptop)
  const mouseDownXRef = useRef(null);
  const handleMouseDown = (e) => {
    mouseDownXRef.current = e.clientX;
  };
  const handleMouseUp = (e) => {
    if (mouseDownXRef.current === null) return;
    const deltaX = mouseDownXRef.current - e.clientX;
    mouseDownXRef.current = null;
    if (Math.abs(deltaX) > 70) {
      didSwipeRef.current = true;
      if (deltaX > 0) {
        goToNextMonth();
      } else {
        goToPrevMonth();
      }
      setTimeout(() => {
        didSwipeRef.current = false;
      }, 150);
    }
  };

  // Years Dropdown List (1970 to 2100 + current viewYear)
  const yearsList = useMemo(() => {
    const start = Math.min(1970, viewYear);
    const end = Math.max(2100, viewYear);
    const arr = [];
    for (let y = start; y <= end; y += 1) {
      arr.push(y);
    }
    return arr;
  }, [viewYear]);

  // All Unified Items for Search & Filtering
  const unifiedItems = useMemo(() => {
    const items = [];

    (tasks || []).forEach((t) => {
      if (t.dueDate) {
        items.push({
          id: `task-${t.id}`,
          category: 'TASKS',
          categoryLabel: copy.tasks,
          title: t.title,
          date: t.dueDate,
          color: t.completed ? '#6b7280' : '#fbbf24',
        });
      }
    });

    (documents || []).forEach((d) => {
      if (d.expiryDate) {
        items.push({
          id: `doc-${d.id}`,
          category: 'DOCUMENTS',
          categoryLabel: copy.documents,
          title: d.title,
          date: d.expiryDate,
          color: '#38bdf8',
        });
      }
    });

    (importantDates || []).forEach((imp) => {
      if (imp.date) {
        items.push({
          id: `imp-${imp.id}`,
          category: 'IMPORTANT',
          categoryLabel: copy.important,
          title: imp.title,
          date: imp.date,
          color: '#f472b6',
        });
      }
    });

    (careerGoals || []).forEach((c) => {
      if (c.targetDate) {
        items.push({
          id: `car-${c.id}`,
          category: 'CAREER',
          categoryLabel: copy.career,
          title: c.title,
          date: c.targetDate,
          color: '#a78bfa',
        });
      }
    });

    (healthLogs || []).forEach((h) => {
      if (h.date) {
        items.push({
          id: `health-${h.id}`,
          category: 'HEALTH',
          categoryLabel: copy.health,
          title: h.issueText || h.dietPlan || 'Health Log',
          date: h.date,
          color: '#34d399',
        });
      }
    });

    return items.sort((a, b) => a.date.localeCompare(b.date));
  }, [tasks, documents, importantDates, careerGoals, healthLogs, copy]);

  const isFilterActive =
    selectedCategory !== 'ALL' &&
    !(selectedCategory === 'MANUAL' && !searchQuery.trim());

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'ALL') return unifiedItems;
    if (selectedCategory === 'MANUAL') {
      const q = searchQuery.trim().toLowerCase();
      if (!q) return [];
      return unifiedItems.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.categoryLabel.toLowerCase().includes(q) ||
          item.date.includes(q)
      );
    }
    return unifiedItems.filter((item) => item.category === selectedCategory);
  }, [unifiedItems, selectedCategory, searchQuery]);

  const highlightedDatesSet = useMemo(() => {
    const set = new Set();
    filteredItems.forEach((item) => set.add(item.date));
    return set;
  }, [filteredItems]);

  // Calendar Cells for Current Month
  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstDayOfMonth; i += 1) {
      cells.push({ type: 'empty', key: `empty-${i}` });
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateObj = new Date(viewYear, viewMonth, day);
      const dateKey = safeDateKey(dateObj);
      cells.push({
        type: 'day',
        key: dateKey,
        day,
        dateKey,
      });
    }

    return cells;
  }, [viewYear, viewMonth]);

  const handleDayClick = (dateKey) => {
    if (didSwipeRef.current) return;
    if (onSelectDate) onSelectDate(dateKey);
  };

  const handleResultJump = (item) => {
    if (item?.date) {
      const parts = item.date.split('-').map(Number);
      if (parts.length === 3 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
        setViewDate(new Date(parts[0], parts[1] - 1, 1));
      }
      if (onSelectDate) onSelectDate(item.date);
    }
  };

  return (
    <div className="calendar-card">
      {/* Top 3 Dropdowns: Month, Year, Search */}
      <div className="calendar-dropdown-row">
        <div className="calendar-dropdown-group">
          <label className="calendar-dropdown-label" htmlFor="cal-month-select">
            {copy.month}
          </label>
          <select
            id="cal-month-select"
            className="calendar-select-box"
            value={viewMonth}
            onChange={(e) => setViewDate(new Date(viewYear, Number(e.target.value), 1))}
          >
            {monthsList.map((mName, idx) => (
              <option key={mName} value={idx}>
                {mName}
              </option>
            ))}
          </select>
        </div>

        <div className="calendar-dropdown-group">
          <label className="calendar-dropdown-label" htmlFor="cal-year-select">
            {copy.year}
          </label>
          <select
            id="cal-year-select"
            className="calendar-select-box"
            value={viewYear}
            onChange={(e) => setViewDate(new Date(Number(e.target.value), viewMonth, 1))}
          >
            {yearsList.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
        </div>

        <div className="calendar-dropdown-group">
          <label className="calendar-dropdown-label" htmlFor="cal-search-select">
            {copy.search}
          </label>
          <select
            id="cal-search-select"
            className="calendar-select-box"
            value={selectedCategory}
            onChange={(e) => {
              const val = e.target.value;
              setSelectedCategory(val);
              if (val !== 'MANUAL') setSearchQuery('');
            }}
          >
            <option value="ALL">
              {copy.all} ({unifiedItems.length})
            </option>
            <option value="MANUAL">🔍 {copy.manualSearch}</option>
            <option value="TASKS">
              {copy.tasks} ({tasks.length})
            </option>
            <option value="DOCUMENTS">
              {copy.documents} ({documents.length})
            </option>
            <option value="IMPORTANT">
              {copy.important} ({importantDates.length})
            </option>
            <option value="CAREER">
              {copy.career} ({careerGoals.length})
            </option>
            <option value="HEALTH">
              {copy.health} ({healthLogs.length})
            </option>
          </select>
        </div>
      </div>

      {/* Inline Manual Search Input Box */}
      {selectedCategory === 'MANUAL' && (
        <div className="manual-search-box-wrapper">
          <Search size={16} className="manual-search-icon" />
          <input
            type="text"
            className="manual-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={copy.searchPlaceholder}
            autoFocus
          />
          {searchQuery && (
            <button
              type="button"
              className="manual-search-clear"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>
      )}

      {/* Calendar Header with Left (<) and Right (>) Arrow Buttons */}
      <div className="calendar-header">
        <button
          type="button"
          className="calendar-nav-btn"
          onClick={goToPrevMonth}
          title={copy.prevMonth}
          aria-label={copy.prevMonth}
        >
          <ChevronLeft size={19} />
        </button>

        <h3 className="calendar-month-title">
          {monthsList[viewMonth]} {viewYear}
        </h3>

        <button
          type="button"
          className="calendar-nav-btn"
          onClick={goToNextMonth}
          title={copy.nextMonth}
          aria-label={copy.nextMonth}
        >
          <ChevronRight size={19} />
        </button>
      </div>

      {/* Swipeable Calendar Area (Touch Swipe Left/Right + Click Dates) */}
      <div
        className={`calendar-swipe-area ${slideAnim}`}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
      >
        <div className="calendar-weekdays">
          {weekdaysList.map((dayName) => (
            <div key={dayName} className="weekday-label">
              {dayName}
            </div>
          ))}
        </div>

        <div className="calendar-grid">
          {calendarCells.map((cell) => {
            if (cell.type === 'empty') {
              return <div key={cell.key} className="calendar-day-empty" />;
            }

            const marker = dateMarkers?.[cell.dateKey];
            const dotColor =
              marker?.rawHex ||
              marker?.color ||
              (typeof marker === 'string' ? marker : null);

            const isToday = cell.dateKey === todayKey;
            const isDimmed = isFilterActive && !highlightedDatesSet.has(cell.dateKey);

            return (
              <button
                key={cell.key}
                type="button"
                className={`calendar-day ${isToday ? 'today' : ''} ${
                  isDimmed ? 'dimmed-day' : ''
                }`}
                onClick={() => handleDayClick(cell.dateKey)}
              >
                <span>{cell.day}</span>
                {dotColor && (
                  <span
                    className="traffic-dot"
                    style={{
                      backgroundColor: dotColor,
                      boxShadow: `0 0 6px ${dotColor}`,
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filtered / Searched Results List */}
      {isFilterActive && (
        <div className="category-results-panel">
          <div className="category-results-header">
            <span className="category-results-title">
              {selectedCategory === 'MANUAL'
                ? `${copy.manualSearch} (${filteredItems.length})`
                : `${
                    copy[
                      selectedCategory === 'TASKS'
                        ? 'tasks'
                        : selectedCategory === 'DOCUMENTS'
                        ? 'documents'
                        : selectedCategory === 'IMPORTANT'
                        ? 'important'
                        : selectedCategory === 'CAREER'
                        ? 'career'
                        : 'health'
                    ]
                  } (${filteredItems.length})`}
            </span>

            <button
              type="button"
              className="category-clear-btn"
              onClick={() => {
                setSelectedCategory('ALL');
                setSearchQuery('');
              }}
            >
              <X size={13} />
              <span>{copy.clear}</span>
            </button>
          </div>

          {filteredItems.length === 0 ? (
            <p className="category-empty-text">{copy.noMatches}</p>
          ) : (
            <div className="category-results-list">
              {filteredItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`category-result-item ${
                    item.category === 'DOCUMENTS' ? 'doc-expiry-item' : ''
                  }`}
                  onClick={() => handleResultJump(item)}
                >
                  <span
                    className="category-result-dot"
                    style={{ backgroundColor: item.color }}
                  />
                  <div className="category-result-info">
                    <span className="category-result-name">{item.title}</span>
                    <span className="category-result-date">
                      <Calendar size={11} />
                      <span>
                        {item.categoryLabel} • {item.date}
                      </span>
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}