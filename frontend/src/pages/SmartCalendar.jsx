import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatDateKey } from '../utils/dateHelpers';
import { useLanguage } from '../context/LanguageContext';
import '../styles/SmartCalendar.css';

const DROPDOWN_LABELS = {
  en: { month: 'Month', year: 'Year' },
  hi: { month: 'महीना', year: 'साल' },
  ta: { month: 'மாதம்', year: 'வருடம்' },
  te: { month: 'నెల', year: 'సంవత్సరం' },
  kn: { month: 'ತಿಂಗಳು', year: 'ವರ್ಷ' },
  ml: { month: 'മാസം', year: 'വർഷം' },
  bn: { month: 'মাস', year: 'বছর' },
  mr: { month: 'महिना', year: 'वर्ष' },
  gu: { month: 'મહિનો', year: 'વર્ષ' },
  pa: { month: 'ਮਹੀਨਾ', year: 'ਸਾਲ' },
  or: { month: 'ମାସ', year: 'ବର୍ଷ' },
  as: { month: 'মাহ', year: 'বছৰ' },
  ur: { month: 'مہینہ', year: 'سال' },
};

const YEAR_OPTIONS = Array.from({ length: 101 }, (_, i) => 1970 + i);

export default function SmartCalendar({ dateMarkers, onSelectDate }) {
  const { t, language, preferredLang } = useLanguage();
  const [currentDate, setCurrentDate] = useState(new Date());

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

  const handleMonthChange = (e) => {
    const selectedMonth = Number(e.target.value);
    setCurrentDate(new Date(year, selectedMonth, 1));
  };

  const handleYearChange = (e) => {
    const selectedYear = Number(e.target.value);
    setCurrentDate(new Date(selectedYear, month, 1));
  };

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < firstDayOfMonth; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

  return (
    <div className="calendar-card">
      {/* Month & Year Dropdown Boxes */}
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
      </div>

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
          const lightColor = marker?.color;

          return (
            <button
              key={dateKey}
              type="button"
              className={`calendar-day ${isToday ? 'today' : ''}`}
              style={
                lightColor
                  ? { borderColor: marker.rawHex, boxShadow: `0 0 8px ${marker.rawHex}40` }
                  : undefined
              }
              onClick={() => onSelectDate(dateKey)}
            >
              <span>{dateObj.getDate()}</span>
              {lightColor && (
                <span
                  className="traffic-dot"
                  style={{ backgroundColor: marker.rawHex, boxShadow: `0 0 6px ${marker.rawHex}` }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}