import React, { useState } from 'react';
import {
  ArrowLeft,
  Plus,
  X,
  Rocket,
  Sparkles,
  Trash2,
  CheckSquare,
  Flame,
  Tag,
  Flag,
} from 'lucide-react';
import { useLifeData } from '../context/LifeDataContext';
import { useLanguage } from '../context/LanguageContext';
import { getStatusLight } from '../utils/dateHelpers';
import '../styles/Career.css';

const CATEGORIES = [
  'Project',
  'Skill / Learning',
  'Placement / Internship',
  'Certification',
];

const PRIORITIES = ['High', 'Medium', 'Low'];

const PRIORITY_COLORS = {
  High: '#ef4444',
  Medium: '#f59e0b',
  Low: '#22c55e',
};

export default function Career({ onBack }) {
  const {
    careerGoals,
    addCareerGoal,
    updateCareerGoal,
    updateCareerProgress,
    deleteCareerGoal,
    todos = [],
    toggleTodo,
  } = useLifeData();
  const { t } = useLanguage();

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [category, setCategory] = useState('Project');
  const [priority, setPriority] = useState('High');
  const [subtaskInputs, setSubtaskInputs] = useState({});

  const todayStr = new Date().toISOString().split('T')[0];

  // Calculate progress from Subtasks + Linked To-Dos (falls back to manual goal.progress if none)
  const getComputedProgress = (goal) => {
    const subtasks = Array.isArray(goal.subtasks) ? goal.subtasks : [];
    const linkedTodos = todos.filter((item) => item.linkedGoalId === goal.id);
    const totalItems = subtasks.length + linkedTodos.length;

    if (totalItems === 0) {
      return goal.progress || 0;
    }

    const doneSubtasks = subtasks.filter((s) => s.completed).length;
    const doneTodos = linkedTodos.filter((item) => item.completed).length;
    return Math.round(((doneSubtasks + doneTodos) / totalItems) * 100);
  };

  // Calculate Streak
  const getNextStreak = (goal) => {
    const currentStreak = goal.streak || 0;
    if (goal.lastUpdatedDate === todayStr) return currentStreak;

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    return goal.lastUpdatedDate === yesterdayStr ? currentStreak + 1 : 1;
  };

  const getCatchUpAdvice = (goal, progress) => {
    const remaining = 100 - progress;
    if (remaining <= 0) return `100% ${t('achievedLabel')}!`;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(goal.targetDate);
    target.setHours(0, 0, 0, 0);
    const daysLeft = Math.ceil((target - today) / (1000 * 60 * 60 * 24));

    if (daysLeft <= 0) {
      return `Catch-up: ${remaining}% pending today!`;
    }
    const perDay = Math.ceil(remaining / daysLeft);
    return `Catch-up Plan: ${remaining}% left in ${daysLeft}d (~${perDay}% / day)`;
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!title.trim() || !targetDate) return;
    addCareerGoal({
      title: title.trim(),
      targetDate,
      category,
      priority,
      streak: 0,
      lastUpdatedDate: null,
      subtasks: [],
    });
    setTitle('');
    setTargetDate('');
    setCategory('Project');
    setPriority('High');
    setOpen(false);
  };

  const handleAddSubtask = (e, goal) => {
    e.preventDefault();
    const text = (subtaskInputs[goal.id] || '').trim();
    if (!text) return;

    const currentSubtasks = Array.isArray(goal.subtasks) ? goal.subtasks : [];
    const updatedSubtasks = [
      ...currentSubtasks,
      { id: `st-${Date.now()}`, text, completed: false },
    ];

    if (updateCareerGoal) {
      updateCareerGoal(goal.id, { subtasks: updatedSubtasks });
    }
    setSubtaskInputs((prev) => ({ ...prev, [goal.id]: '' }));
  };

  const handleToggleSubtask = (goal, subtaskId) => {
    const currentSubtasks = Array.isArray(goal.subtasks) ? goal.subtasks : [];
    const updatedSubtasks = currentSubtasks.map((st) =>
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    );

    const isChecking = updatedSubtasks.find((s) => s.id === subtaskId)?.completed;
    const linkedTodos = todos.filter((item) => item.linkedGoalId === goal.id);
    const totalItems = updatedSubtasks.length + linkedTodos.length;
    const doneSubtasks = updatedSubtasks.filter((s) => s.completed).length;
    const doneTodos = linkedTodos.filter((item) => item.completed).length;
    const newProgress =
      totalItems > 0 ? Math.round(((doneSubtasks + doneTodos) / totalItems) * 100) : goal.progress;

    if (updateCareerGoal) {
      updateCareerGoal(goal.id, {
        subtasks: updatedSubtasks,
        progress: newProgress,
        streak: isChecking ? getNextStreak(goal) : goal.streak || 0,
        lastUpdatedDate: isChecking ? todayStr : goal.lastUpdatedDate,
      });
    } else {
      updateCareerProgress(goal.id, newProgress);
    }
  };

  const handleDeleteSubtask = (goal, subtaskId) => {
    const currentSubtasks = Array.isArray(goal.subtasks) ? goal.subtasks : [];
    const updatedSubtasks = currentSubtasks.filter((s) => s.id !== subtaskId);
    if (updateCareerGoal) {
      updateCareerGoal(goal.id, { subtasks: updatedSubtasks });
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title-group">
          <button className="btn-secondary" onClick={onBack}>
            <ArrowLeft size={18} />
          </button>
          <h1 className="page-title">{t('careerTitle')}</h1>
        </div>
        <button className="btn-primary" onClick={() => setOpen(true)}>
          <Plus size={18} />
          <span>{t('addBtn')}</span>
        </button>
      </div>

      {careerGoals.length === 0 ? (
        <div className="career-empty">
          <Rocket size={44} style={{ marginBottom: '10px', opacity: 0.6 }} />
          <p style={{ fontWeight: 600, color: 'var(--text-platinum)' }}>{t('noCareerTitle')}</p>
          <p style={{ fontSize: '13px', marginTop: '4px' }}>{t('noCareerSub')}</p>
        </div>
      ) : (
        <div className="career-list">
          {careerGoals.map((goal) => {
            const progress = getComputedProgress(goal);
            const subtasks = Array.isArray(goal.subtasks) ? goal.subtasks : [];
            const linkedTodos = todos.filter((item) => item.linkedGoalId === goal.id);
            const hasTasks = subtasks.length + linkedTodos.length > 0;

            const status =
              progress >= 100
                ? { rawHex: '#22c55e', label: t('achievedLabel') }
                : getStatusLight(goal.targetDate);

            return (
              <div key={goal.id} className="career-card">
                <div className="career-top">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <h3 className="career-title">{goal.title}</h3>

                    {/* Category Tag */}
                    {goal.category && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '11px',
                          fontWeight: 600,
                          padding: '2px 9px',
                          borderRadius: '999px',
                          background: 'rgba(59, 130, 246, 0.16)',
                          color: '#60a5fa',
                          border: '1px solid rgba(59, 130, 246, 0.35)',
                        }}
                      >
                        <Tag size={11} />
                        {goal.category}
                      </span>
                    )}

                    {/* Priority Badge */}
                    {goal.priority && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '11px',
                          fontWeight: 600,
                          padding: '2px 9px',
                          borderRadius: '999px',
                          background: `${PRIORITY_COLORS[goal.priority] || '#f59e0b'}22`,
                          color: PRIORITY_COLORS[goal.priority] || '#f59e0b',
                          border: `1px solid ${PRIORITY_COLORS[goal.priority] || '#f59e0b'}55`,
                        }}
                      >
                        <Flag size={11} />
                        {goal.priority}
                      </span>
                    )}

                    {/* Daily Streak Badge */}
                    {(goal.streak || 0) > 0 && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '2px 9px',
                          borderRadius: '999px',
                          background: 'rgba(249, 115, 22, 0.18)',
                          color: '#fb923c',
                          border: '1px solid rgba(249, 115, 22, 0.4)',
                        }}
                      >
                        <Flame size={12} />
                        {goal.streak}-day streak
                      </span>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span className="status-pill" style={{ color: status.rawHex || 'var(--text-muted)' }}>
                      <span
                        className="status-dot"
                        style={{ backgroundColor: status.rawHex || 'var(--accent-primary)' }}
                      />
                      {status.label}
                    </span>
                    <button
                      type="button"
                      className="btn-delete-icon"
                      onClick={() => deleteCareerGoal(goal.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div className="career-target">
                  {t('targetDateLabel')}: {goal.targetDate}
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${progress}%`,
                      backgroundColor: progress >= 100 ? 'var(--light-green)' : 'var(--accent-primary)',
                    }}
                  />
                </div>

                <div className="career-controls">
                  <span className="career-percent">
                    {progress}% {t('achievedLabel')}
                    {hasTasks && (
                      <span style={{ fontSize: '12px', opacity: 0.7, marginLeft: '8px' }}>
                        ({subtasks.filter((s) => s.completed).length + linkedTodos.filter((t) => t.completed).length}/
                        {subtasks.length + linkedTodos.length} tasks)
                      </span>
                    )}
                  </span>

                  {/* Show manual -10%/+10% only if no subtasks/linked todos are added */}
                  {!hasTasks && (
                    <div className="step-btn-group">
                      <button
                        className="step-btn"
                        onClick={() => updateCareerProgress(goal.id, Math.max(0, progress - 10))}
                      >
                        -10%
                      </button>
                      <button
                        className="step-btn"
                        onClick={() => updateCareerProgress(goal.id, Math.min(100, progress + 10))}
                      >
                        +10%
                      </button>
                    </div>
                  )}
                </div>

                {/* Sub-tasks & Linked To-Dos Section */}
                <div
                  style={{
                    marginTop: '14px',
                    paddingTop: '12px',
                    borderTop: '1px solid var(--border-subtle, rgba(148,163,184,0.2))',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '12px',
                      fontWeight: 700,
                      color: 'var(--text-muted)',
                      marginBottom: '8px',
                    }}
                  >
                    <CheckSquare size={14} />
                    <span>Milestones & Sub-tasks</span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '10px' }}>
                    {subtasks.map((st) => (
                      <div
                        key={st.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '7px 10px',
                          borderRadius: '8px',
                          background: 'rgba(148, 163, 184, 0.08)',
                          border: '1px solid rgba(148, 163, 184, 0.18)',
                        }}
                      >
                        <label
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            cursor: 'pointer',
                            flex: 1,
                            fontSize: '13.5px',
                            textDecoration: st.completed ? 'line-through' : 'none',
                            opacity: st.completed ? 0.6 : 1,
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={Boolean(st.completed)}
                            onChange={() => handleToggleSubtask(goal, st.id)}
                          />
                          <span>{st.text}</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => handleDeleteSubtask(goal, st.id)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#ef4444',
                            cursor: 'pointer',
                            fontSize: '12px',
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    ))}

                    {/* Linked Tasks from To-Do Tab */}
                    {linkedTodos.map((todo) => (
                      <div
                        key={todo.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '7px 10px',
                          borderRadius: '8px',
                          background: 'rgba(59, 130, 246, 0.1)',
                          border: '1px solid rgba(59, 130, 246, 0.28)',
                        }}
                      >
                        <label
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            cursor: 'pointer',
                            flex: 1,
                            fontSize: '13.5px',
                            textDecoration: todo.completed ? 'line-through' : 'none',
                            opacity: todo.completed ? 0.6 : 1,
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={Boolean(todo.completed)}
                            onChange={() => toggleTodo && toggleTodo(todo.id)}
                          />
                          <span>{todo.title}</span>
                        </label>
                        <span
                          style={{
                            fontSize: '10.5px',
                            fontWeight: 700,
                            padding: '2px 7px',
                            borderRadius: '999px',
                            background: 'rgba(59, 130, 246, 0.2)',
                            color: '#60a5fa',
                          }}
                        >
                          To-Do
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Add Subtask Input */}
                  <form
                    onSubmit={(e) => handleAddSubtask(e, goal)}
                    style={{ display: 'flex', gap: '8px' }}
                  >
                    <input
                      type="text"
                      className="form-input"
                      style={{ marginBottom: 0, padding: '7px 10px', fontSize: '13px' }}
                      placeholder="+ Add sub-task (e.g., Frontend UI, Backend API)..."
                      value={subtaskInputs[goal.id] || ''}
                      onChange={(e) =>
                        setSubtaskInputs((prev) => ({ ...prev, [goal.id]: e.target.value }))
                      }
                    />
                    <button
                      type="submit"
                      className="btn-secondary"
                      style={{ padding: '7px 14px', fontSize: '12.5px', whiteSpace: 'nowrap' }}
                    >
                      + Add
                    </button>
                  </form>
                </div>

                <div className="catchup-box" style={{ marginTop: '12px' }}>
                  <Sparkles size={15} />
                  <span>{getCatchUpAdvice(goal, progress)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {open && (
        <div className="modal-backdrop" onClick={() => setOpen(false)}>
          <form className="modal-box" onClick={(e) => e.stopPropagation()} onSubmit={handleSave}>
            <div className="modal-header">
              <h3 className="modal-title">{t('addCareerModal')}</h3>
              <button type="button" className="btn-secondary" onClick={() => setOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <input
              type="text"
              className="form-input"
              placeholder={t('goalPlaceholder')}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>
              Category
            </label>
            <select
              className="form-input"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>
              Priority
            </label>
            <select
              className="form-input"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>
              {t('targetDeadlineLabel')}
            </label>
            <input
              type="date"
              className="form-input"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              required
            />

            <button type="submit" className="btn-primary" style={{ width: '100%' }}>
              {t('saveCareerBtn')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}