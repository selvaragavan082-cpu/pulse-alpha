import React, { useState, useMemo, useRef } from 'react';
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
  Target,
} from 'lucide-react';
import { useLifeData } from '../context/LifeDataContext';
import { useLanguage } from '../context/LanguageContext';
import { formatDateKey } from '../utils/dateHelpers';

const TODO_TEXT = {
  en: {
    back: 'Back',
    pageTitle: 'To-Do List',
    pageSub: 'Manage your daily tasks, completed items & overdue work',
    placeholder: 'Type your task here first (e.g., Pay bill, Study)...',
    emptyInputWarn: 'Please type a task name in the box above first, then click Add Task.',
    todayBtn: 'Today',
    tomorrowBtn: 'Tomorrow',
    addBtn: 'Add Task',
    addingBtn: 'Adding...',
    tabAll: 'All Tasks',
    tabDone: 'Done',
    tabOverdue: 'Overdue',
    todayBadge: 'Today',
    noDateBadge: 'Anytime',
    overdueBadge: 'Overdue',
    doneBadge: 'Done',
    moveTodayBtn: 'Move to Today',
    emptyAll: 'No tasks yet. Type a task above and click + Add Task!',
    emptyDone: 'No completed tasks yet.',
    emptyOverdue: 'No overdue tasks. Everything is on track!',
    deleteTitle: 'Delete task',
    noGoalOption: 'No Career Goal (General)',
  },
  ta: {
    back: 'பின்செல்',
    pageTitle: 'டு-டூ லிஸ்ட் (To-Do)',
    pageSub: 'இன்றைய டாஸ்க், முடிச்சவை & டேட் தள்ளிப் போனவை',
    placeholder: 'முதல்ல இங்க டாஸ்க் பெயரை டைப் பண்ணுங்க (உதா: Assignment)...',
    emptyInputWarn: 'முதல்ல மேல இருக்குற பாக்ஸ்ல டாஸ்க் பெயரை டைப் பண்ணிட்டு + Add Task அழுத்துங்க!',
    todayBtn: 'இன்று',
    tomorrowBtn: 'நாளை',
    addBtn: 'Add Task',
    addingBtn: 'சேர்க்கிறது...',
    tabAll: 'All Tasks',
    tabDone: 'Done',
    tabOverdue: 'Overdue',
    todayBadge: 'இன்று (Today)',
    noDateBadge: 'தேதி இல்லை',
    overdueBadge: 'டேட் முடிந்தது',
    doneBadge: 'முடிந்தது',
    moveTodayBtn: 'இன்றுக்கு மாற்று',
    emptyAll: 'டாஸ்க் எதுவும் இல்ல. மேல டைப் பண்ணி + Add Task அழுத்துங்க!',
    emptyDone: 'முடிச்ச டாஸ்க் இன்னும் எதுவும் இல்ல.',
    emptyOverdue: 'டேட் தள்ளிப் போன டாஸ்க் எதுவும் இல்ல!',
    deleteTitle: 'நீக்கு',
    noGoalOption: 'Career Goal இல்லை (General)',
  },
  hi: {
    back: 'वापस',
    pageTitle: 'टू-डू लिस्ट',
    pageSub: 'आज के काम, पूरे हुए काम और बकाया टास्क',
    placeholder: 'पहले यहाँ टास्क का नाम लिखें...',
    emptyInputWarn: 'कृपया पहले ऊपर बॉक्स में टास्क का नाम लिखें, फिर Add Task दबाएं।',
    todayBtn: 'आज',
    tomorrowBtn: 'कल',
    addBtn: 'Add Task',
    addingBtn: 'जोड़ रहा है...',
    tabAll: 'All Tasks',
    tabDone: 'Done',
    tabOverdue: 'Overdue',
    todayBadge: 'आज',
    noDateBadge: 'कोई तारीख नहीं',
    overdueBadge: 'तारीख निकल गई',
    doneBadge: 'पूरा हुआ',
    moveTodayBtn: 'आज पर लाएं',
    emptyAll: 'अभी कोई टास्क नहीं है। ऊपर लिखकर + Add Task दबाएं!',
    emptyDone: 'अभी तक कोई टास्क पूरा नहीं हुआ।',
    emptyOverdue: 'कोई बकाया टास्क नहीं है।',
    deleteTitle: 'हटाएं',
    noGoalOption: 'कोई Career Goal नहीं',
  },
};

export default function Todo({ onBack, goals = [] }) {
  const { todos, addTodo, toggleTodo, deleteTodo } = useLifeData();
  const { language, preferredLang } = useLanguage();
  const inputRef = useRef(null);

  const todayKey = useMemo(() => formatDateKey(new Date()), []);
  const tomorrowKey = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return formatDateKey(d);
  }, []);

  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState(todayKey);
  const [selectedGoalId, setSelectedGoalId] = useState('');
  const [activeTab, setActiveTab] = useState('ALL');
  const [isAdding, setIsAdding] = useState(false);
  const [inputError, setInputError] = useState(false);
  const [reschedulingId, setReschedulingId] = useState(null);

  const activeLang = language || preferredLang || 'en';
  const copy = TODO_TEXT[activeLang] || TODO_TEXT.en;

  const { allTasks, doneTasks, overdueTasks } = useMemo(() => {
    const list = Array.isArray(todos) ? [...todos] : [];

    const sortedAll = [...list].sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const aToday = a.dueDate === todayKey ? 0 : 1;
      const bToday = b.dueDate === todayKey ? 0 : 1;
      if (aToday !== bToday) return aToday - bToday;
      return (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31');
    });

    const completed = list.filter((item) => Boolean(item.completed));

    const overdue = list
      .filter((item) => !item.completed && item.dueDate && item.dueDate < todayKey)
      .sort((a, b) => (b.dueDate || '').localeCompare(a.dueDate || ''));

    return {
      allTasks: sortedAll,
      doneTasks: completed,
      overdueTasks: overdue,
    };
  }, [todos, todayKey]);

  const displayedTasks = useMemo(() => {
    if (activeTab === 'DONE') return doneTasks;
    if (activeTab === 'OVERDUE') return overdueTasks;
    return allTasks;
  }, [activeTab, allTasks, doneTasks, overdueTasks]);

  const handleAdd = async (e) => {
    if (e) e.preventDefault();
    if (isAdding) return;

    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setInputError(true);
      if (inputRef.current) inputRef.current.focus();
      return;
    }

    setInputError(false);
    setIsAdding(true);
    try {
      await addTodo({
        title: cleanTitle,
        dueDate: dueDate || todayKey,
        linkedGoalId: selectedGoalId || null,
      });
      setTitle('');
      setDueDate(todayKey);
      setSelectedGoalId('');
      setActiveTab('ALL');
    } catch (err) {
      console.error('Failed to add task:', err);
    } finally {
      setIsAdding(false);
    }
  };

  const handleMoveToToday = async (item) => {
    if (reschedulingId) return;
    setReschedulingId(item.id);
    try {
      await addTodo({
        title: item.title,
        dueDate: todayKey,
        linkedGoalId: item.linkedGoalId || null,
      });
      await deleteTodo(item.id);
    } finally {
      setReschedulingId(null);
    }
  };

  const getEmptyMessage = () => {
    if (activeTab === 'DONE') return copy.emptyDone;
    if (activeTab === 'OVERDUE') return copy.emptyOverdue;
    return copy.emptyAll;
  };

  return (
    <div className="todo-single-page">
      <style>{`
        .todo-single-page {
          width: 100%;
          max-width: 820px;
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
        .todo-add-panel {
          padding: 14px;
          border-radius: 16px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.25));
          background: var(--bg-card, rgba(255, 255, 255, 0.04));
          margin-bottom: 16px;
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
          border: 1.5px solid var(--border-subtle, rgba(148, 163, 184, 0.35));
          background: var(--bg-secondary, rgba(148, 163, 184, 0.1));
          color: var(--text-primary, inherit);
          font-size: 14px;
          outline: none;
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
        }
        .todo-text-input:focus {
          border-color: var(--accent-primary, #2563eb);
        }
        .todo-text-input.input-warn {
          border-color: #ef4444;
          box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.18);
        }
        .todo-warn-text {
          margin: 8px 2px 0 2px;
          font-size: 12.5px;
          font-weight: 600;
          color: #f87171;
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
          position: relative;
          z-index: 2;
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
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
        }
        .todo-submit-btn:active {
          transform: scale(0.98);
        }
        .todo-submit-btn:disabled {
          opacity: 0.65;
          cursor: wait;
        }
        .todo-filter-buttons {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 8px;
          margin-bottom: 14px;
          width: 100%;
        }
        .todo-filter-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 11px 10px;
          border-radius: 12px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.3));
          background: var(--bg-card, rgba(255, 255, 255, 0.04));
          color: var(--text-primary, inherit);
          font-size: 13.5px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.15s ease;
          white-space: nowrap;
        }
        .todo-filter-btn:hover {
          border-color: var(--accent-primary, #3b82f6);
        }
        .todo-filter-btn.active-all {
          background: #2563eb;
          border-color: #2563eb;
          color: #ffffff;
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
        }
        .todo-filter-btn.active-done {
          background: #16a34a;
          border-color: #16a34a;
          color: #ffffff;
          box-shadow: 0 4px 12px rgba(22, 163, 74, 0.3);
        }
        .todo-filter-btn.active-overdue {
          background: #dc2626;
          border-color: #dc2626;
          color: #ffffff;
          box-shadow: 0 4px 12px rgba(220, 38, 38, 0.3);
        }
        .todo-count-pill {
          font-size: 11.5px;
          padding: 1px 7px;
          border-radius: 999px;
          background: rgba(148, 163, 184, 0.22);
        }
        .todo-filter-btn.active-all .todo-count-pill,
        .todo-filter-btn.active-done .todo-count-pill,
        .todo-filter-btn.active-overdue .todo-count-pill {
          background: rgba(255, 255, 255, 0.24);
          color: #ffffff;
        }
        .todo-list-container {
          border-radius: 16px;
          padding: 14px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.25));
          background: var(--bg-card, rgba(255, 255, 255, 0.03));
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .todo-empty-msg {
          text-align: center;
          font-size: 13.5px;
          opacity: 0.72;
          padding: 28px 12px;
          margin: 0;
        }
        .todo-row-card {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 14px;
          border-radius: 12px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.25));
          background: var(--bg-secondary, rgba(148, 163, 184, 0.08));
        }
        .todo-row-card.today-highlight {
          border-color: rgba(59, 130, 246, 0.5);
          background: rgba(59, 130, 246, 0.08);
        }
        .todo-row-card.overdue-card {
          border-color: rgba(239, 68, 68, 0.45);
          background: rgba(239, 68, 68, 0.08);
        }
        .todo-row-card.done-card {
          opacity: 0.82;
        }
        .todo-check-btn {
          border: none;
          background: transparent;
          padding: 0;
          cursor: pointer;
          flex-shrink: 0;
          display: inline-flex;
          align-items: center;
        }
        .todo-card-content {
          flex: 1;
          min-width: 0;
        }
        .todo-card-title {
          font-size: 14.5px;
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
          margin-top: 5px;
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
          opacity: 0.88;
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
        .todo-date-pill.pill-done {
          background: rgba(34, 197, 94, 0.2);
          color: #4ade80;
          opacity: 1;
        }
        .todo-date-pill.pill-goal {
          background: rgba(14, 165, 233, 0.2);
          color: #38bdf8;
          opacity: 1;
        }
        .todo-reschedule-btn {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 3px 9px;
          border-radius: 999px;
          border: 1px solid rgba(59, 130, 246, 0.45);
          background: rgba(59, 130, 246, 0.14);
          color: #60a5fa;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }
        .todo-del-btn {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          border: 1px solid rgba(239, 68, 68, 0.28);
          background: rgba(239, 68, 68, 0.1);
          color: #ef4444;
          padding: 0;
          cursor: pointer;
          flex-shrink: 0;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .todo-del-btn:hover {
          background: rgba(239, 68, 68, 0.22);
        }
        @media (max-width: 640px) {
          .todo-submit-btn {
            width: 100%;
          }
          .todo-filter-buttons {
            gap: 6px;
          }
          .todo-filter-btn {
            padding: 9px 6px;
            font-size: 12px;
            gap: 4px;
          }
          .todo-filter-btn svg {
            width: 13px;
            height: 13px;
          }
          .todo-list-container {
            padding: 10px;
          }
          .todo-row-card {
            padding: 10px 11px;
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

      {/* Add Task Form */}
      <div className="todo-add-panel">
        <div className="todo-add-row">
          <input
            ref={inputRef}
            type="text"
            className={`todo-text-input ${inputError ? 'input-warn' : ''}`}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (inputError && e.target.value.trim()) setInputError(false);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAdd();
              }
            }}
            placeholder={copy.placeholder}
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

            {/* Career Goal Link Dropdown */}
            <select
              value={selectedGoalId}
              onChange={(e) => setSelectedGoalId(e.target.value)}
              className="todo-date-input"
            >
              <option value="">{copy.noGoalOption}</option>
              {goals.map((g) => (
                <option key={g.id} value={g.id}>
                  🎯 {g.title}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="todo-submit-btn"
            disabled={isAdding}
            onClick={handleAdd}
          >
            <Plus size={16} />
            <span>{isAdding ? copy.addingBtn : copy.addBtn}</span>
          </button>
        </div>

        {inputError && <p className="todo-warn-text">{copy.emptyInputWarn}</p>}
      </div>

      {/* 3 Filter Buttons */}
      <div className="todo-filter-buttons" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'ALL'}
          className={`todo-filter-btn ${activeTab === 'ALL' ? 'active-all' : ''}`}
          onClick={() => setActiveTab('ALL')}
        >
          <ListTodo size={15} />
          <span>{copy.tabAll}</span>
          <span className="todo-count-pill">{allTasks.length}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'DONE'}
          className={`todo-filter-btn ${activeTab === 'DONE' ? 'active-done' : ''}`}
          onClick={() => setActiveTab('DONE')}
        >
          <CheckCircle2 size={15} />
          <span>{copy.tabDone}</span>
          <span className="todo-count-pill">{doneTasks.length}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'OVERDUE'}
          className={`todo-filter-btn ${activeTab === 'OVERDUE' ? 'active-overdue' : ''}`}
          onClick={() => setActiveTab('OVERDUE')}
        >
          <AlertTriangle size={15} />
          <span>{copy.tabOverdue}</span>
          <span className="todo-count-pill">{overdueTasks.length}</span>
        </button>
      </div>

      {/* Filtered Tasks List */}
      <div className="todo-list-container">
        {displayedTasks.length === 0 ? (
          <p className="todo-empty-msg">{getEmptyMessage()}</p>
        ) : (
          displayedTasks.map((item) => {
            const isDone = Boolean(item.completed);
            const isToday = item.dueDate === todayKey;
            const isOverdue = !isDone && Boolean(item.dueDate) && item.dueDate < todayKey;
            const linkedGoal = goals.find((g) => g.id === item.linkedGoalId);

            return (
              <div
                key={item.id}
                className={`todo-row-card ${isToday && !isDone ? 'today-highlight' : ''} ${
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
                    <CheckCircle2 size={21} color="#22c55e" />
                  ) : (
                    <Circle
                      size={21}
                      color={isOverdue ? '#ef4444' : isToday ? '#3b82f6' : '#94a3b8'}
                    />
                  )}
                </button>

                <div className="todo-card-content">
                  <div className={`todo-card-title ${isDone ? 'strikethrough' : ''}`}>
                    {item.title}
                  </div>

                  <div className="todo-card-meta">
                    <span
                      className={`todo-date-pill ${
                        isDone
                          ? 'pill-done'
                          : isOverdue
                          ? 'pill-overdue'
                          : isToday
                          ? 'pill-today'
                          : ''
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

                    {linkedGoal && (
                      <span className="todo-date-pill pill-goal">
                        <Target size={11} />
                        <span>{linkedGoal.title}</span>
                      </span>
                    )}

                    {isOverdue && (
                      <span className="todo-date-pill pill-overdue">{copy.overdueBadge}</span>
                    )}

                    {isDone && <span className="todo-date-pill pill-done">{copy.doneBadge}</span>}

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
          })
        )}
      </div>
    </div>
  );
}