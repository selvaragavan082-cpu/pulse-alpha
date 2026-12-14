import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar, ChevronDown } from 'lucide-react';
import { formatDateKey } from '../utils/dateHelpers';
import { useLanguage } from '../context/LanguageContext';
import '../styles/SmartCalendar.css';

const PICKER_LABELS = {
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

export default function SmartCalendar({ dateMarkers, onSelectDate }) {
  const { t, language, preferredLang } = useLanguage();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [pickerMode, setPickerMode] = useState(null); // 'month' | 'year' | null
  const [yearStart, setYearStart] = useState(() => new Date().getFullYear() - 4);

  const activeLang = language || preferredLang || 'en';
  const labels = PICKER_LABELS[activeLang] || PICKER_LABELS.en;
  const months = t('months');
  const days = t('days');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const todayKey = formatDateKey(new Date());

  const toggleMonthPicker = () => {
    setPickerMode((prev) => (prev === 'month' ? null : 'month'));
  };

  const toggleYearPicker = () => {
    setYearStart(year - 4);
    setPickerMode((prev) => (prev === 'year' ? null : 'year'));
  };

  const handleSelectMonth = (monthIndex) => {
    setCurrentDate(new Date(year, monthIndex, 1));
    setPickerMode(null);
  };

  const handleSelectYear = (selectedYear) => {
    setCurrentDate(new Date(selectedYear, month, 1));
    setPickerMode(null);
  };

  const yearList = Array.from({ length: 12 }, (_, idx) => yearStart + idx);

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < firstDayOfMonth; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

  return (
    <div className="calendar-card">
      {/* Month & Year Buttons Above Calendar */}
      <div className="calendar-quick-selectors">
        <button
          type="button"
          className={`selector-trigger-btn ${pickerMode === 'month' ? 'active' : ''}`}
          onClick={toggleMonthPicker}
        >
          <span className="selector-trigger-left">
            <Calendar size={15} />
            <span>{labels.month}</span>
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span className="selector-trigger-value">{months[month]}</span>
            <ChevronDown size={15} />
          </span>
        </button>

        <button
          type="button"
          className={`selector-trigger-btn ${pickerMode === 'year' ? 'active' : ''}`}
          onClick={toggleYearPicker}
        >
          <span className="selector-trigger-left">
            <Calendar size={15} />
            <span>{labels.year}</span>
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span className="selector-trigger-value">{year}</span>
            <ChevronDown size={15} />
          </span>
        </button>
      </div>

      {/* Month Picker Grid (January - December) */}
      {pickerMode === 'month' && (
        <div className="picker-panel">
          <div className="picker-grid">
            {months.map((mName, idx) => (
              <button
                key={mName}
                type="button"
                className={`picker-item-btn ${idx === month ? 'selected' : ''}`}
                onClick={() => handleSelectMonth(idx)}
              >
                {mName}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Year Picker Grid */}
      {pickerMode === 'year' && (
        <div className="picker-panel">
          <div className="picker-year-bar">
            <button
              type="button"
              className="calendar-nav-btn"
              onClick={() => setYearStart((prev) => prev - 12)}
            >
              <ChevronLeft size={16} />
            </button>
            <span className="picker-year-range">
              {yearList[0]} – {yearList[yearList.length - 1]}
            </span>
            <button
              type="button"
              className="calendar-nav-btn"
              onClick={() => setYearStart((prev) => prev + 12)}
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="picker-grid">
            {yearList.map((yr) => (
              <button
                key={yr}
                type="button"
                className={`picker-item-btn ${yr === year ? 'selected' : ''}`}
                onClick={() => handleSelectYear(yr)}
              >
                {yr}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Calendar Header & Days */}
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

      <div className="calendar-weekdays">
        {days.map((day) => (
          <span key={day} className="weekday-label">
            {day}
          </span>
        ))}
      </div>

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