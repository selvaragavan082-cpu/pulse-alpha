import React, { useState } from 'react';
import { ArrowLeft, Plus, X, Rocket, Sparkles, Trash2 } from 'lucide-react';
import { useLifeData } from '../context/LifeDataContext';
import { useLanguage } from '../context/LanguageContext';
import { getStatusLight } from '../utils/dateHelpers';
import '../styles/Career.css';

export default function Career({ onBack }) {
  const { careerGoals, addCareerGoal, updateCareerProgress, deleteCareerGoal } = useLifeData();
  const { t } = useLanguage();

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [targetDate, setTargetDate] = useState('');

  const getCatchUpAdvice = (goal) => {
    const remaining = 100 - goal.progress;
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
    addCareerGoal({ title: title.trim(), targetDate });
    setTitle('');
    setTargetDate('');
    setOpen(false);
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
            const status =
              goal.progress >= 100
                ? { rawHex: '#6b7280', label: t('achievedLabel') }
                : getStatusLight(goal.targetDate);

            return (
              <div key={goal.id} className="career-card">
                <div className="career-top">
                  <h3 className="career-title">{goal.title}</h3>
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
                      width: `${goal.progress}%`,
                      backgroundColor: goal.progress >= 100 ? 'var(--light-green)' : 'var(--accent-primary)',
                    }}
                  />
                </div>

                <div className="career-controls">
                  <span className="career-percent">
                    {goal.progress}% {t('achievedLabel')}
                  </span>
                  <div className="step-btn-group">
                    <button
                      className="step-btn"
                      onClick={() => updateCareerProgress(goal.id, Math.max(0, goal.progress - 10))}
                    >
                      -10%
                    </button>
                    <button
                      className="step-btn"
                      onClick={() => updateCareerProgress(goal.id, Math.min(100, goal.progress + 10))}
                    >
                      +10%
                    </button>
                  </div>
                </div>

                <div className="catchup-box">
                  <Sparkles size={15} />
                  <span>{getCatchUpAdvice(goal)}</span>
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