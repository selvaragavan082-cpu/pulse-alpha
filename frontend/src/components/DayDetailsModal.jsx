import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  X,
  Trash2,
  Calendar as CalendarIcon,
  CheckCircle2,
  FileText,
  Star,
  TrendingUp,
  HeartPulse,
  Check,
} from 'lucide-react';
import { useLifeData } from '../context/LifeDataContext';
import { useLanguage } from '../context/LanguageContext';

const MODAL_TEXT = {
  en: {
    selectedPlan: 'Selected Date Plan',
    emptyText: 'No tasks, birthdays, or expiries on this date.',
    addTitle: 'Add to This Date',
    moduleLabel: 'Category',
    titlePlaceholder: 'Enter title or task name...',
    docPlaceholder: 'Document name (e.g., Passport, License)...',
    healthPlaceholder: 'Health note / symptom (e.g., Fever, Checkup)...',
    notesPlaceholder: 'Notes or details (optional)...',
    dietPlaceholder: 'Diet plan (optional)...',
    waterLabel: 'Water Target (Liters)',
    progressLabel: 'Initial Progress (%)',
    saveBtn: 'Save Entry',
    savingBtn: 'Saving...',
    cancelBtn: 'Cancel',
    addTooltip: 'Add details to this date',
    deleteTooltip: 'Delete entry',
    modules: {
      todo: 'To-Do Task',
      important: 'Important Date',
      document: 'Document Expiry',
      career: 'Career Goal',
      health: 'Health & Diet',
    },
  },
  ta: {
    selectedPlan: 'தேர்ந்தெடுத்த தேதி திட்டம்',
    emptyText: 'இந்த தேதியில் டாஸ்க், பிறந்தநாள் அல்லது எக்ஸ்பைரி எதுவும் இல்லை.',
    addTitle: 'புதிய விவரம் சேர்க்க',
    moduleLabel: 'பிரிவு',
    titlePlaceholder: 'தலைப்பு அல்லது டாஸ்க் பெயர்...',
    docPlaceholder: 'டாக்குமெண்ட் பெயர் (உதா: License, ID)...',
    healthPlaceholder: 'ஹெல்த் குறிப்பு...',
    notesPlaceholder: 'கூடுதல் விவரம் (விருப்பப்பட்டால்)...',
    dietPlaceholder: 'டயட் பிளான் (விருப்பப்பட்டால்)...',
    waterLabel: 'தண்ணீர் அளவு (லிட்டர்)',
    progressLabel: 'தற்போதைய முன்னேற்றம் (%)',
    saveBtn: 'சேமி',
    savingBtn: 'சேமிக்கிறது...',
    cancelBtn: 'ரத்து',
    addTooltip: 'இந்த தேதியில் விவரம் சேர்க்க',
    deleteTooltip: 'நீக்கு',
    modules: {
      todo: 'டாஸ்க் (To-Do)',
      important: 'முக்கிய நாள்',
      document: 'டாக்குமெண்ட் எக்ஸ்பைரி',
      career: 'கெரியர் இலக்கு',
      health: 'ஹெல்த் & டயட்',
    },
  },
  hi: {
    selectedPlan: 'चयनित तिथि योजना',
    emptyText: 'इस तारीख को कोई टास्क, जन्मदिन या एक्सपायरी नहीं है।',
    addTitle: 'इस तारीख में जोड़ें',
    moduleLabel: 'श्रेणी',
    titlePlaceholder: 'शीर्षक या टास्क का नाम लिखें...',
    docPlaceholder: 'दस्तावेज़ का नाम...',
    healthPlaceholder: 'स्वास्थ्य नोट...',
    notesPlaceholder: 'विवरण (वैकल्पिक)...',
    dietPlaceholder: 'डाइट प्लान (वैकल्पिक)...',
    waterLabel: 'पानी का लक्ष्य (लीटर)',
    progressLabel: 'प्रगति (%)',
    saveBtn: 'सेव करें',
    savingBtn: 'सेव हो रहा है...',
    cancelBtn: 'रद्द करें',
    addTooltip: 'विवरण जोड़ें',
    deleteTooltip: 'हटाएं',
    modules: {
      todo: 'टास्क (To-Do)',
      important: 'महत्वपूर्ण दिन',
      document: 'दस्तावेज़ एक्सपायरी',
      career: 'करियर लक्ष्य',
      health: 'हेल्थ और डाइट',
    },
  },
};

const MODULE_OPTIONS = [
  { key: 'todo', color: '#f59e0b', Icon: CheckCircle2 },
  { key: 'important', color: '#ec4899', Icon: Star },
  { key: 'document', color: '#0284c7', Icon: FileText },
  { key: 'career', color: '#7c3aed', Icon: TrendingUp },
  { key: 'health', color: '#10b981', Icon: HeartPulse },
];

export default function DayDetailsModal({ visible, selectedDate, events = [], onClose }) {
  const { language, preferredLang } = useLanguage();
  const {
    healthLogs,
    addTodo,
    deleteTodo,
    addImportantDate,
    deleteImportantDate,
    addDocument,
    deleteDocument,
    addCareerGoal,
    deleteCareerGoal,
    addHealthLog,
    deleteHealthLog,
  } = useLifeData();

  const [showAddForm, setShowAddForm] = useState(false);
  const [moduleType, setModuleType] = useState('todo');
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [waterTarget, setWaterTarget] = useState('2.5');
  const [progress, setProgress] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const activeLang = language || preferredLang || 'en';
  const copy = MODAL_TEXT[activeLang] || MODAL_TEXT.en;

  useEffect(() => {
    setShowAddForm(false);
    setModuleType('todo');
    setTitle('');
    setNotes('');
    setWaterTarget('2.5');
    setProgress(0);
    setSubmitting(false);
    setDeletingId(null);
  }, [selectedDate, visible]);

  const combinedDayEvents = useMemo(() => {
    if (!selectedDate) return [];
    const dayHealth = (healthLogs || [])
      .filter((log) => log.date === selectedDate)
      .map((log) => ({
        id: `health-${log.id}`,
        date: log.date,
        title: log.issueText || log.dietPlan || 'Health Log',
        category: 'Health & Diet',
        detail: [log.dietPlan, log.waterTarget ? `${log.waterTarget}L water` : '']
          .filter(Boolean)
          .join(' • '),
        status: { rawHex: '#10b981', label: 'Logged' },
      }));
    return [...events, ...dayHealth];
  }, [events, healthLogs, selectedDate]);

  if (!visible || !selectedDate) return null;

  const handleSaveEntry = async (e) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle || submitting) return;

    setSubmitting(true);
    try {
      if (moduleType === 'todo') {
        await addTodo({
          title: cleanTitle,
          dueDate: selectedDate,
        });
      } else if (moduleType === 'important') {
        await addImportantDate({
          title: cleanTitle,
          date: selectedDate,
          notes: notes.trim(),
        });
      } else if (moduleType === 'document') {
        await addDocument({
          title: cleanTitle,
          expiryDate: selectedDate,
          notes: notes.trim(),
          photoUrl: '',
        });
      } else if (moduleType === 'career') {
        await addCareerGoal({
          title: cleanTitle,
          targetDate: selectedDate,
          progress: Number(progress) || 0,
        });
      } else if (moduleType === 'health') {
        await addHealthLog({
          date: selectedDate,
          issueText: cleanTitle,
          dietPlan: notes.trim(),
          waterTarget: waterTarget || '2.5',
          voiceUrl: '',
        });
      }

      setTitle('');
      setNotes('');
      setProgress(0);
      setShowAddForm(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteEntry = async (ev) => {
    if (!ev?.id || deletingId) return;
    setDeletingId(ev.id);
    try {
      const idStr = String(ev.id);
      if (idStr.startsWith('todo-')) {
        await deleteTodo(idStr.slice(5));
      } else if (idStr.startsWith('doc-')) {
        await deleteDocument(idStr.slice(4));
      } else if (idStr.startsWith('imp-')) {
        await deleteImportantDate(idStr.slice(4));
      } else if (idStr.startsWith('car-')) {
        await deleteCareerGoal(idStr.slice(4));
      } else if (idStr.startsWith('health-')) {
        await deleteHealthLog(idStr.slice(7));
      }
    } finally {
      setDeletingId(null);
    }
  };

  const getTitlePlaceholder = () => {
    if (moduleType === 'document') return copy.docPlaceholder;
    if (moduleType === 'health') return copy.healthPlaceholder;
    return copy.titlePlaceholder;
  };

  return (
    <div className="day-modal-backdrop" onClick={onClose}>
      <style>{`
        .day-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 1000;
          background: rgba(2, 6, 23, 0.72);
          backdrop-filter: blur(6px);
          -webkit-backdrop-filter: blur(6px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
          box-sizing: border-box;
        }

        /* Default (Dark Mode) */
        .day-modal-card {
          width: 100%;
          max-width: 450px;
          max-height: 86vh;
          overflow-y: auto;
          border-radius: 18px;
          padding: 20px;
          background: var(--bg-card, #111827);
          color: var(--text-main, var(--text-color, inherit));
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.28));
          box-shadow: 0 20px 45px rgba(0, 0, 0, 0.45);
          box-sizing: border-box;
        }

        /* Explicit Light Mode Contrast Fix */
        [data-theme='light'] .day-modal-card,
        .light-theme .day-modal-card,
        .light .day-modal-card {
          background: #ffffff !important;
          color: #0f172a !important;
          border: 1px solid #cbd5e1 !important;
          box-shadow: 0 20px 45px rgba(15, 23, 42, 0.18) !important;
        }

        /* Explicit Dark Mode Contrast Fix */
        [data-theme='dark'] .day-modal-card,
        .dark-theme .day-modal-card,
        .dark .day-modal-card {
          background: #111827 !important;
          color: #f8fafc !important;
          border: 1px solid rgba(148, 163, 184, 0.28) !important;
        }

        .day-modal-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 16px;
        }

        .day-modal-sub {
          font-size: 12.5px;
          font-weight: 600;
          opacity: 0.75;
          margin: 0 0 3px 0;
        }

        .day-modal-date {
          font-size: 20px;
          font-weight: 800;
          margin: 0;
          letter-spacing: 0.2px;
        }

        .day-modal-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }

        .day-modal-plus-btn {
          width: 34px;
          height: 34px;
          border-radius: 10px;
          border: none;
          background: #2563eb;
          color: #ffffff !important;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.35);
          transition: transform 0.15s ease;
        }

        .day-modal-plus-btn:hover {
          transform: scale(1.06);
        }

        .day-modal-plus-btn.active {
          background: #ef4444;
          box-shadow: 0 4px 12px rgba(239, 68, 68, 0.35);
        }

        .day-modal-close-btn {
          width: 34px;
          height: 34px;
          border-radius: 10px;
          border: 1px solid rgba(148, 163, 184, 0.35);
          background: rgba(148, 163, 184, 0.14);
          color: inherit !important;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        [data-theme='light'] .day-modal-close-btn,
        .light-theme .day-modal-close-btn,
        .light .day-modal-close-btn {
          background: #f1f5f9 !important;
          color: #0f172a !important;
          border-color: #cbd5e1 !important;
        }

        /* Quick Add Form */
        .day-quick-add-box {
          padding: 14px;
          margin-bottom: 16px;
          border-radius: 14px;
          border: 1px solid rgba(59, 130, 246, 0.45);
          background: rgba(148, 163, 184, 0.1);
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        [data-theme='light'] .day-quick-add-box,
        .light-theme .day-quick-add-box,
        .light .day-quick-add-box {
          background: #f8fafc !important;
          border-color: #93c5fd !important;
        }

        .day-quick-add-title {
          font-size: 13px;
          font-weight: 700;
          margin: 0;
          color: #2563eb;
        }

        .day-module-pills {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }

        .day-module-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 6px 10px;
          border-radius: 999px;
          border: 1px solid rgba(148, 163, 184, 0.35);
          background: transparent;
          color: inherit;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }

        [data-theme='light'] .day-module-pill,
        .light-theme .day-module-pill,
        .light .day-module-pill {
          background: #ffffff !important;
          color: #1e293b !important;
          border-color: #cbd5e1 !important;
        }

        .day-module-pill.selected {
          background: #2563eb !important;
          border-color: #2563eb !important;
          color: #ffffff !important;
        }

        .day-quick-input {
          width: 100%;
          padding: 10px 12px;
          border-radius: 10px;
          border: 1px solid rgba(148, 163, 184, 0.4);
          background: rgba(15, 23, 42, 0.35);
          color: inherit;
          font-size: 13.5px;
          box-sizing: border-box;
          outline: none;
        }

        [data-theme='light'] .day-quick-input,
        .light-theme .day-quick-input,
        .light .day-quick-input {
          background: #ffffff !important;
          color: #0f172a !important;
          border-color: #cbd5e1 !important;
        }

        .day-quick-input:focus {
          border-color: #2563eb !important;
        }

        .day-quick-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          font-size: 12.5px;
          font-weight: 600;
        }

        .day-quick-btns {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 8px;
          margin-top: 2px;
        }

        .day-btn-cancel {
          padding: 8px 14px;
          border-radius: 10px;
          border: 1px solid rgba(148, 163, 184, 0.4);
          background: transparent;
          color: inherit;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }

        [data-theme='light'] .day-btn-cancel,
        .light-theme .day-btn-cancel,
        .light .day-btn-cancel {
          background: #ffffff !important;
          color: #334155 !important;
          border-color: #cbd5e1 !important;
        }

        .day-btn-save {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 16px;
          border-radius: 10px;
          border: none;
          background: #2563eb;
          color: #ffffff !important;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }

        .day-btn-save:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        /* Empty & Events List */
        .day-empty-box {
          padding: 28px 12px;
          text-align: center;
          opacity: 0.78;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          font-size: 13.5px;
          font-weight: 500;
        }

        .day-events-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .day-event-card {
          padding: 12px;
          border-radius: 12px;
          border: 1px solid rgba(148, 163, 184, 0.28);
          background: rgba(148, 163, 184, 0.1);
          display: flex;
          align-items: center;
          gap: 10px;
        }

        [data-theme='light'] .day-event-card,
        .light-theme .day-event-card,
        .light .day-event-card {
          background: #f8fafc !important;
          border-color: #cbd5e1 !important;
          color: #0f172a !important;
        }

        .day-event-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          flex-shrink: 0;
        }

        .day-event-body {
          flex: 1;
          min-width: 0;
        }

        .day-event-cat {
          font-size: 11px;
          font-weight: 700;
          opacity: 0.75;
          text-transform: uppercase;
        }

        .day-event-title {
          font-size: 14px;
          font-weight: 700;
          margin: 2px 0;
          word-break: break-word;
        }

        .day-event-detail {
          font-size: 12px;
          opacity: 0.8;
        }

        .day-event-delete-btn {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          border: 1px solid rgba(239, 68, 68, 0.35);
          background: rgba(239, 68, 68, 0.12);
          color: #dc2626 !important;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          cursor: pointer;
          transition: background 0.15s ease, transform 0.15s ease;
        }

        .day-event-delete-btn:hover {
          background: rgba(239, 68, 68, 0.22);
          transform: scale(1.05);
        }

        .day-event-delete-btn:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }

        @media (max-width: 640px) {
          .day-modal-backdrop {
            padding: 12px;
          }

          .day-modal-card {
            padding: 16px 14px;
            max-height: 88vh;
            border-radius: 16px;
          }

          .day-modal-date {
            font-size: 18px;
          }

          .day-module-pill {
            font-size: 11.5px;
            padding: 5px 9px;
          }
        }
      `}</style>

      <div className="day-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header with + Icon & Close Button */}
        <div className="day-modal-header">
          <div>
            <p className="day-modal-sub">{copy.selectedPlan}</p>
            <h3 className="day-modal-date">{selectedDate}</h3>
          </div>

          <div className="day-modal-actions">
            <button
              type="button"
              className={`day-modal-plus-btn ${showAddForm ? 'active' : ''}`}
              onClick={() => setShowAddForm((prev) => !prev)}
              title={copy.addTooltip}
              aria-label={copy.addTooltip}
            >
              <Plus
                size={18}
                style={{
                  transform: showAddForm ? 'rotate(45deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s ease',
                }}
              />
            </button>

            <button
              type="button"
              className="day-modal-close-btn"
              onClick={onClose}
              aria-label="Close"
            >
              <X size={17} />
            </button>
          </div>
        </div>

        {/* + Icon Touch Panna Open Aagura Quick Add Form */}
        {showAddForm && (
          <form className="day-quick-add-box" onSubmit={handleSaveEntry}>
            <p className="day-quick-add-title">
              + {copy.addTitle} ({selectedDate})
            </p>

            <div className="day-module-pills">
              {MODULE_OPTIONS.map((mod) => {
                const IconComp = mod.Icon;
                const isSelected = moduleType === mod.key;
                return (
                  <button
                    key={mod.key}
                    type="button"
                    className={`day-module-pill ${isSelected ? 'selected' : ''}`}
                    onClick={() => setModuleType(mod.key)}
                  >
                    <IconComp size={13} style={{ color: isSelected ? '#ffffff' : mod.color }} />
                    <span>{copy.modules[mod.key]}</span>
                  </button>
                );
              })}
            </div>

            <input
              type="text"
              className="day-quick-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={getTitlePlaceholder()}
              required
              autoFocus
            />

            {(moduleType === 'important' ||
              moduleType === 'document' ||
              moduleType === 'health') && (
              <input
                type="text"
                className="day-quick-input"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={
                  moduleType === 'health' ? copy.dietPlaceholder : copy.notesPlaceholder
                }
              />
            )}

            {moduleType === 'health' && (
              <div className="day-quick-row">
                <span>{copy.waterLabel}:</span>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="10"
                  className="day-quick-input"
                  style={{ width: '90px', padding: '6px 10px' }}
                  value={waterTarget}
                  onChange={(e) => setWaterTarget(e.target.value)}
                />
              </div>
            )}

            {moduleType === 'career' && (
              <div className="day-quick-row">
                <span>
                  {copy.progressLabel}: <strong>{progress}%</strong>
                </span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={progress}
                  onChange={(e) => setProgress(Number(e.target.value))}
                />
              </div>
            )}

            <div className="day-quick-btns">
              <button
                type="button"
                className="day-btn-cancel"
                onClick={() => setShowAddForm(false)}
              >
                {copy.cancelBtn}
              </button>
              <button
                type="submit"
                className="day-btn-save"
                disabled={!title.trim() || submitting}
              >
                <Check size={15} />
                <span>{submitting ? copy.savingBtn : copy.saveBtn}</span>
              </button>
            </div>
          </form>
        )}

        {/* Selected Date Events List with Delete Button */}
        {combinedDayEvents.length === 0 ? (
          <div className="day-empty-box">
            <CalendarIcon size={30} />
            <span>{copy.emptyText}</span>
          </div>
        ) : (
          <div className="day-events-list">
            {combinedDayEvents.map((ev) => {
              const dotColor = ev.status?.rawHex || '#3b82f6';
              const isDeleting = deletingId === ev.id;
              return (
                <div key={ev.id} className="day-event-card">
                  <span
                    className="day-event-dot"
                    style={{ backgroundColor: dotColor, boxShadow: `0 0 8px ${dotColor}` }}
                  />
                  <div className="day-event-body">
                    <div className="day-event-cat">{ev.category}</div>
                    <div className="day-event-title">{ev.title}</div>
                    {ev.detail && <div className="day-event-detail">{ev.detail}</div>}
                  </div>
                  <button
                    type="button"
                    className="day-event-delete-btn"
                    onClick={() => handleDeleteEntry(ev)}
                    disabled={isDeleting}
                    title={copy.deleteTooltip}
                    aria-label={copy.deleteTooltip}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}