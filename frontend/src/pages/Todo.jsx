import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Plus,
  CheckCircle2,
  Circle,
  AlertTriangle,
  Calendar,
  Trash2,
  CalendarClock,
  ListTodo,
} from 'lucide-react';
import { useLifeData } from '../context/LifeDataContext';
import { useLanguage } from '../context/LanguageContext';
import { formatDateKey } from '../utils/dateHelpers';

const TODO_TEXT = {
  en: {
    back: 'Back',
    pageTitle: 'To-Do Board',
    pageSub: 'Organize your daily tasks, completed items & overdue work',
    placeholder: 'What needs to be done? (e.g., Pay bill, Submit assignment)...',
    todayBtn: 'Today',
    tomorrowBtn: 'Tomorrow',
    addBtn: 'Add Task',
    colTasks: 'Tasks',
    colDone: 'Done',
    colOverdue: 'Overdue',
    allCols: 'All (3)',
    todayBadge: 'Today',
    noDateBadge: 'Anytime',
    overdueBadge: 'Date Passed',
    moveTodayBtn: 'Move to Today',
    emptyTasks: 'No pending tasks. Add a task above!',
    emptyDone: 'No completed tasks yet.',
    emptyOverdue: 'Great! No overdue tasks.',
    deleteTitle: 'Delete task',
  },
  ta: {
    back: 'பின்செல்',
    pageTitle: 'டு-டூ லிஸ்ட் (To-Do)',
    pageSub: 'இன்றைய டாஸ்க், முடிச்சவை & டேட் தள்ளிப் போனவை',
    placeholder: 'இன்னைக்கு என்ன பண்ணணும்? (உதா: Assignment, Bill)...',
    todayBtn: 'இன்று',
    tomorrowBtn: 'நாளை',
    addBtn: 'சேர்க்க',
    colTasks: 'Tasks (செய்ய வேண்டியவை)',
    colDone: 'Done (முடிச்சவை)',
    colOverdue: 'Overdue (டேட் தள்ளி போனவை)',
    allCols: 'எல்லாம் (3)',
    todayBadge: 'இன்று (Today)',
    noDateBadge: 'தேதி இல்லை',
    overdueBadge: 'தேதி முடிந்தது',
    moveTodayBtn: 'இன்றுக்கு மாற்று',
    emptyTasks: 'செய்ய வேண்டிய டாஸ்க் எதுவும் இல்ல. மேல ஆட் பண்ணுங்க!',
    emptyDone: 'முடிச்ச டாஸ்க் இன்னும் எதுவும் இல்ல.',
    emptyOverdue: 'சூப்பர்! டேட் தள்ளிப் போன டாஸ்க் எதுவும் இல்ல.',
    deleteTitle: 'நீக்கு',
  },
  hi: {
    back: 'वापस',
    pageTitle: 'टू-डू बोर्ड',
    pageSub: 'आज के काम, पूरे हुए काम और बकाया टास्क',
    placeholder: 'क्या करना है? यहाँ लिखें...',
    todayBtn: 'आज',
    tomorrowBtn: 'कल',
    addBtn: 'जोड़ें',
    colTasks: 'Tasks (बाकी)',
    colDone: 'Done (पूरा हुआ)',
    colOverdue: 'Overdue (तारीख निकली)',
    allCols: 'सभी (3)',
    todayBadge: 'आज',
    noDateBadge: 'कोई तारीख नहीं',
    overdueBadge: 'तारीख निकल गई',
    moveTodayBtn: 'आज पर लाएं',
    emptyTasks: 'कोई बाकी टास्क नहीं है।',
    emptyDone: 'अभी तक कोई टास्क पूरा नहीं हुआ।',
    emptyOverdue: 'कोई बकाया टास्क नहीं है।',
    deleteTitle: 'हटाएं',
  },
};

export default function Todo({ onBack }) {
  const { todos, addTodo, toggleTodo, deleteTodo } = useLifeData();
  const { language, preferredLang } = useLanguage();

  const todayKey = useMemo(() => formatDateKey(new Date()), []);
  const tomorrowKey = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return formatDateKey(d);
  }, []);

  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState(todayKey);
  const [mobileFilter, setMobileFilter] = useState('ALL');
  const [reschedulingId, setReschedulingId] = useState(null);

  const activeLang = language || preferredLang || 'en';
  const copy = TODO_TEXT[activeLang] || TODO_TEXT.en;

  // 3 Columns-ஆ டாஸ்க்குகளைப் பிரிக்கிறோம்: Tasks (Active), Done (Completed), Overdue (Date Passed)
  const { activeTasks, doneTasks, overdueTasks } = useMemo(() => {
    const active = [];
    const done = [];
    const overdue = [];

    (todos || []).forEach((item) => {
      if (item.completed) {
        done.push(item);
      } else if (item.dueDate && item.dueDate < todayKey) {
        overdue.push(item);
      } else {
        active.push(item);
      }
    });

    // Active Tasks: Today முதல்ல, அப்புறம் upcoming dates வரிசையா
    active.sort((a, b) => {
      const aToday = a.dueDate === todayKey ? 0 : 1;
      const bToday = b.dueDate === todayKey ? 0 : 1;
      if (aToday !== bToday) return aToday - bToday;
      return (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31');
    });

    // Overdue Tasks: சமீபத்துல தவறியது முதல்ல
    overdue.sort((a, b) => (b.dueDate || '').localeCompare(a.dueDate || ''));

    return {
      activeTasks: active,
      doneTasks: done,
      overdueTasks: overdue,
    };
  }, [todos, todayKey]);

  const handleAdd = async (e) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    await addTodo({
      title: cleanTitle,
      dueDate: dueDate || todayKey,
    });

    setTitle('');
    setDueDate(todayKey);
  };

  const handleMoveToToday = async (item) => {
    if (reschedulingId) return;
    setReschedulingId(item.id);
    try {
      await addTodo({
        title: item.title,
        dueDate: todayKey,
      });
      await deleteTodo(item.id);
    } finally {
      setReschedulingId(null);
    }
  };

  const renderTaskCard = (item, columnType) => {
    const isToday = item.dueDate === todayKey;
    const isOverdue = columnType === 'overdue';
    const isDone = columnType === 'done';

    return (
      <div
        key={item.id}
        className={`todo-board-card ${isToday && !isDone ? 'today-highlight' : ''} ${
          isOverdue ? 'overdue-card' : ''
        } ${isDone ? 'done-card' : ''}`}
      >
        <button
          type="button"
          className="todo-check-btn"
          onClick={() => toggleTodo(item.id)}
          aria-label="Toggle task status"
        >
          {isDone ? (
            <CheckCircle2 size={20} color="#22c55e" />
          ) : (
            <Circle size={20} color={isOverdue ? '#ef4444' : isToday ? '#3b82f6' : '#94a3b8'} />
          )}
        </button>

        <div className="todo-card-content">
          <div className={`todo-card-title ${isDone ? 'strikethrough' : ''}`}>{item.title}</div>

          <div className="todo-card-meta">
            <span
              className={`todo-date-pill ${
                isOverdue ? 'pill-overdue' : isToday && !isDone ? 'pill-today' : ''
              }`}
            >
              <Calendar size={11} />
              <span>
                {!item.dueDate
                  ? copy.noDateBadge
                  : isToday
                  ? `${copy.todayBadge} (${item.dueDate})`
                  : item.dueDate}
              </span>
            </span>

            {isOverdue && (
              <button
                type="button"
                className="todo-reschedule-btn"
                disabled={reschedulingId === item.id}
                onClick={() => handleMoveToToday(item)}
              >
                <CalendarClock size={12} />
                <span>{copy.moveTodayBtn}</span>
              </button>
            )}
          </div>
        </div>

        <button
          type="button"
          className="todo-del-btn"
          onClick={() => deleteTodo(item.id)}
          title={copy.deleteTitle}
          aria-label={copy.deleteTitle}
        >
          <Trash2 size={15} />
        </button>
      </div>
    );
  };

  return (
    <div className="todo-board-page">
      <style>{`
        .todo-board-page {
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
          padding-bottom: 32px;
          box-sizing: border-box;
        }

        .todo-top-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 16px;
          flex-wrap: wrap;
        }

        .todo-title-wrap {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .todo-page-heading {
          margin: 0;
          font-size: 22px;
          font-weight: 800;
        }

        .todo-page-sub {
          margin: 2px 0 0 0;
          font-size: 13px;
          opacity: 0.75;
        }

        /* Quick Add Form */
        .todo-add-panel {
          padding: 14px;
          border-radius: 16px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.25));
          background: var(--bg-card, rgba(255, 255, 255, 0.04));
          margin-bottom: 16px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .todo-add-row {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }

        .todo-text-input {
          flex: 1 1 240px;
          min-width: 0;
          padding: 11px 14px;
          border-radius: 12px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.35));
          background: var(--bg-secondary, rgba(148, 163, 184, 0.1));
          color: var(--text-primary, inherit);
          font-size: 14px;
          outline: none;
        }

        .todo-text-input:focus {
          border-color: var(--accent-primary, #2563eb);
        }

        .todo-date-controls {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
        }

        .todo-quick-day-btn {
          padding: 8px 11px;
          border-radius: 10px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.35));
          background: var(--bg-secondary, rgba(148, 163, 184, 0.1));
          color: var(--text-primary, inherit);
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }

        .todo-quick-day-btn.active {
          background: var(--accent-primary, #2563eb);
          border-color: var(--accent-primary, #2563eb);
          color: #ffffff;
        }

        .todo-date-input {
          padding: 8px 10px;
          border-radius: 10px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.35));
          background: var(--bg-secondary, rgba(148, 163, 184, 0.1));
          color: var(--text-primary, inherit);
          font-size: 13px;
          outline: none;
        }

        .todo-submit-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 10px 18px;
          border-radius: 12px;
          border: none;
          background: var(--accent-primary, #2563eb);
          color: #ffffff;
          font-size: 13.5px;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
        }

        .todo-submit-btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        /* Mobile Column Switcher (Hidden on Desktop) */
        .todo-mobile-tabs {
          display: none;
          gap: 6px;
          overflow-x: auto;
          padding-bottom: 4px;
          margin-bottom: 12px;
        }

        .todo-mob-tab {
          flex: 0 0 auto;
          padding: 7px 12px;
          border-radius: 999px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.35));
          background: var(--bg-secondary, rgba(148, 163, 184, 0.1));
          color: var(--text-primary, inherit);
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }

        .todo-mob-tab.active {
          background: var(--accent-primary, #2563eb);
          border-color: var(--accent-primary, #2563eb);
          color: #ffffff;
        }

        /* 3-Column Board Layout */
        .todo-three-columns {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 14px;
          align-items: start;
          width: 100%;
        }

        .todo-column {
          border-radius: 16px;
          padding: 14px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.25));
          background: var(--bg-card, rgba(255, 255, 255, 0.03));
          min-width: 0;
          box-sizing: border-box;
        }

        .todo-column.col-tasks {
          border-top: 3px solid #3b82f6;
        }

        .todo-column.col-done {
          border-top: 3px solid #22c55e;
        }

        .todo-column.col-overdue {
          border-top: 3px solid #ef4444;
        }

        .todo-col-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-bottom: 12px;
          padding-bottom: 8px;
          border-bottom: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.2));
        }

        .todo-col-title-group {
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 14.5px;
          font-weight: 800;
        }

        .todo-col-badge {
          font-size: 12px;
          font-weight: 700;
          padding: 2px 9px;
          border-radius: 999px;
          background: var(--bg-secondary, rgba(148, 163, 184, 0.16));
        }

        .todo-col-list {
          display: flex;
          flex-direction: column;
          gap: 9px;
          max-height: 62vh;
          overflow-y: auto;
        }

        .todo-empty-msg {
          text-align: center;
          font-size: 13px;
          opacity: 0.68;
          padding: 22px 8px;
          margin: 0;
        }

        /* Task Card */
        .todo-board-card {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 11px;
          border-radius: 12px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.25));
          background: var(--bg-secondary, rgba(148, 163, 184, 0.08));
          transition: transform 0.15s ease;
        }

        .todo-board-card.today-highlight {
          border-color: rgba(59, 130, 246, 0.5);
          background: rgba(59, 130, 246, 0.08);
        }

        .todo-board-card.overdue-card {
          border-color: rgba(239, 68, 68, 0.45);
          background: rgba(239, 68, 68, 0.07);
        }

        .todo-board-card.done-card {
          opacity: 0.82;
        }

        .todo-check-btn {
          border: none;
          background: transparent;
          padding: 2px 0 0 0;
          cursor: pointer;
          flex-shrink: 0;
          display: inline-flex;
        }

        .todo-card-content {
          flex: 1;
          min-width: 0;
        }

        .todo-card-title {
          font-size: 14px;
          font-weight: 600;
          line-height: 1.35;
          word-break: break-word;
        }

        .todo-card-title.strikethrough {
          text-decoration: line-through;
          opacity: 0.72;
        }

        .todo-card-meta {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 6px;
        }

        .todo-date-pill {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 11px;
          font-weight: 600;
          padding: 2px 8px;
          border-radius: 999px;
          background: rgba(148, 163, 184, 0.16);
          opacity: 0.85;
        }

        .todo-date-pill.pill-today {
          background: rgba(59, 130, 246, 0.2);
          color: #60a5fa;
          opacity: 1;
        }

        .todo-date-pill.pill-overdue {
          background: rgba(239, 68, 68, 0.2);
          color: #f87171;
          opacity: 1;
        }

        .todo-reschedule-btn {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 3px 8px;
          border-radius: 999px;
          border: 1px solid rgba(59, 130, 246, 0.45);
          background: rgba(59, 130, 246, 0.14);
          color: #60a5fa;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        .todo-del-btn {
          border: none;
          background: transparent;
          color: #ef4444;
          opacity: 0.75;
          padding: 3px;
          cursor: pointer;
          flex-shrink: 0;
          display: inline-flex;
        }

        .todo-del-btn:hover {
          opacity: 1;
        }

        /* Mobile Responsive Adjustments */
        @media (max-width: 900px) {
          .todo-mobile-tabs {
            display: flex;
          }

          .todo-three-columns {
            grid-template-columns: 1fr;
            gap: 12px;
          }

          .todo-column.hidden-on-mobile {
            display: none;
          }

          .todo-col-list {
            max-height: none;
          }

          .todo-submit-btn {
            width: 100%;
          }
        }
      `}</style>

      {/* Top Header */}
      <div className="todo-top-bar">
        <div className="todo-title-wrap">
          {onBack && (
            <button type="button" className="btn-secondary" onClick={onBack}>
              <ArrowLeft size={16} />
              <span>{copy.back}</span>
            </button>
          )}
          <div>
            <h1 className="todo-page-heading">{copy.pageTitle}</h1>
            <p className="todo-page-sub">{copy.pageSub}</p>
          </div>
        </div>
      </div>

      {/* Add Day-to-Day Task Form */}
      <form className="todo-add-panel" onSubmit={handleAdd}>
        <div className="todo-add-row">
          <input
            type="text"
            className="todo-text-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={copy.placeholder}
            required
          />

          <div className="todo-date-controls">
            <button
              type="button"
              className={`todo-quick-day-btn ${dueDate === todayKey ? 'active' : ''}`}
              onClick={() => setDueDate(todayKey)}
            >
              {copy.todayBtn}
            </button>
            <button
              type="button"
              className={`todo-quick-day-btn ${dueDate === tomorrowKey ? 'active' : ''}`}
              onClick={() => setDueDate(tomorrowKey)}
            >
              {copy.tomorrowBtn}
            </button>
            <input
              type="date"
              className="todo-date-input"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          <button type="submit" className="todo-submit-btn" disabled={!title.trim()}>
            <Plus size={16} />
            <span>{copy.addBtn}</span>
          </button>
        </div>
      </form>

      {/* Mobile Quick Filter Tabs */}
      <div className="todo-mobile-tabs">
        <button
          type="button"
          className={`todo-mob-tab ${mobileFilter === 'ALL' ? 'active' : ''}`}
          onClick={() => setMobileFilter('ALL')}
        >
          {copy.allCols}
        </button>
        <button
          type="button"
          className={`todo-mob-tab ${mobileFilter === 'TASKS' ? 'active' : ''}`}
          onClick={() => setMobileFilter('TASKS')}
        >
          Tasks ({activeTasks.length})
        </button>
        <button
          type="button"
          className={`todo-mob-tab ${mobileFilter === 'DONE' ? 'active' : ''}`}
          onClick={() => setMobileFilter('DONE')}
        >
          Done ({doneTasks.length})
        </button>
        <button
          type="button"
          className={`todo-mob-tab ${mobileFilter === 'OVERDUE' ? 'active' : ''}`}
          onClick={() => setMobileFilter('OVERDUE')}
        >
          Overdue ({overdueTasks.length})
        </button>
      </div>

      {/* 3 Columns Board: 1. Tasks (Active) | 2. Done (Completed) | 3. Overdue (Date Passed) */}
      <div className="todo-three-columns">
        {/* Column 1: Tasks (All Active / Day-to-Day excluding Done & Overdue) */}
        <section
          className={`todo-column col-tasks ${
            mobileFilter !== 'ALL' && mobileFilter !== 'TASKS' ? 'hidden-on-mobile' : ''
          }`}
        >
          <div className="todo-col-header">
            <div className="todo-col-title-group">
              <ListTodo size={17} color="#3b82f6" />
              <span>{copy.colTasks}</span>
            </div>
            <span className="todo-col-badge">{activeTasks.length}</span>
          </div>

          <div className="todo-col-list">
            {activeTasks.length === 0 ? (
              <p className="todo-empty-msg">{copy.emptyTasks}</p>
            ) : (
              activeTasks.map((item) => renderTaskCard(item, 'tasks'))
            )}
          </div>
        </section>

        {/* Column 2: Done (Completed) */}
        <section
          className={`todo-column col-done ${
            mobileFilter !== 'ALL' && mobileFilter !== 'DONE' ? 'hidden-on-mobile' : ''
          }`}
        >
          <div className="todo-col-header">
            <div className="todo-col-title-group">
              <CheckCircle2 size={17} color="#22c55e" />
              <span>{copy.colDone}</span>
            </div>
            <span className="todo-col-badge">{doneTasks.length}</span>
          </div>

          <div className="todo-col-list">
            {doneTasks.length === 0 ? (
              <p className="todo-empty-msg">{copy.emptyDone}</p>
            ) : (
              doneTasks.map((item) => renderTaskCard(item, 'done'))
            )}
          </div>
        </section>

        {/* Column 3: Overdue (Date Passed) */}
        <section
          className={`todo-column col-overdue ${
            mobileFilter !== 'ALL' && mobileFilter !== 'OVERDUE' ? 'hidden-on-mobile' : ''
          }`}
        >
          <div className="todo-col-header">
            <div className="todo-col-title-group">
              <AlertTriangle size={17} color="#ef4444" />
              <span>{copy.colOverdue}</span>
            </div>
            <span className="todo-col-badge">{overdueTasks.length}</span>
          </div>

          <div className="todo-col-list">
            {overdueTasks.length === 0 ? (
              <p className="todo-empty-msg">{copy.emptyOverdue}</p>
            ) : (
              overdueTasks.map((item) => renderTaskCard(item, 'overdue'))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}