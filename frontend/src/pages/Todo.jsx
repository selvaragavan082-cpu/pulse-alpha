import React, { useState } from 'react';
import { ArrowLeft, Plus, X, CheckSquare, Square, CheckCircle2, Trash2 } from 'lucide-react';
import { useLifeData } from '../context/LifeDataContext';
import { useLanguage } from '../context/LanguageContext';
import { formatDateKey, getStatusLight } from '../utils/dateHelpers';
import '../styles/Todo.css';

export default function Todo({ onBack }) {
  const { todos, addTodo, toggleTodo, deleteTodo } = useLifeData();
  const { t } = useLanguage();

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState(formatDateKey(new Date()));

  const handleSave = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTodo({
      title: title.trim(),
      dueDate: dueDate || formatDateKey(new Date()),
    });
    setTitle('');
    setDueDate(formatDateKey(new Date()));
    setOpen(false);
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title-group">
          <button className="btn-secondary" onClick={onBack}>
            <ArrowLeft size={18} />
          </button>
          <h1 className="page-title">{t('todoTitle')}</h1>
        </div>
        <button className="btn-primary" onClick={() => setOpen(true)}>
          <Plus size={18} />
          <span>{t('addBtn')}</span>
        </button>
      </div>

      {todos.length === 0 ? (
        <div className="todo-empty">
          <CheckCircle2 size={44} style={{ marginBottom: '10px', opacity: 0.6 }} />
          <p style={{ fontWeight: 600, color: 'var(--text-platinum)' }}>{t('noTodoTitle')}</p>
          <p style={{ fontSize: '13px', marginTop: '4px' }}>{t('noTodoSub')}</p>
        </div>
      ) : (
        <div className="todo-list">
          {todos.map((todo) => {
            const status = todo.completed
              ? { rawHex: '#6b7280', label: 'Done' }
              : getStatusLight(todo.dueDate);

            return (
              <div key={todo.id} className="todo-card" onClick={() => toggleTodo(todo.id)}>
                {todo.completed ? (
                  <CheckSquare size={22} color="var(--light-green)" />
                ) : (
                  <Square size={22} color="var(--accent-primary)" />
                )}

                <div className="todo-info">
                  <div className={`todo-title ${todo.completed ? 'done' : ''}`}>{todo.title}</div>
                  <div className="todo-due">
                    {t('dateLabel')}: {todo.dueDate}
                  </div>
                </div>

                <span
                  className="status-dot"
                  style={{ backgroundColor: status.rawHex || 'var(--accent-primary)' }}
                />

                <button
                  type="button"
                  className="btn-delete-icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteTodo(todo.id);
                  }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {open && (
        <div className="modal-backdrop" onClick={() => setOpen(false)}>
          <form className="modal-box" onClick={(e) => e.stopPropagation()} onSubmit={handleSave}>
            <div className="modal-header">
              <h3 className="modal-title">{t('newTodoModal')}</h3>
              <button type="button" className="btn-secondary" onClick={() => setOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <input
              type="text"
              className="form-input"
              placeholder={t('taskPlaceholder')}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <input
              type="date"
              className="form-input"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              required
            />

            <button type="submit" className="btn-primary" style={{ width: '100%' }}>
              {t('addTaskBtn')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}