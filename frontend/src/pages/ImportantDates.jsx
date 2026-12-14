import React, { useState } from 'react';
import { ArrowLeft, Plus, X, Gift, Trash2 } from 'lucide-react';
import { useLifeData } from '../context/LifeDataContext';
import { useLanguage } from '../context/LanguageContext';
import { getStatusLight } from '../utils/dateHelpers';
import '../styles/ImportantDates.css';

export default function ImportantDates({ onBack }) {
  const { importantDates, addImportantDate, deleteImportantDate } = useLifeData();
  const { t } = useLanguage();

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    if (!title.trim() || !date) return;
    addImportantDate({
      title: title.trim(),
      date,
      notes: notes.trim(),
    });
    setTitle('');
    setDate('');
    setNotes('');
    setOpen(false);
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title-group">
          <button className="btn-secondary" onClick={onBack}>
            <ArrowLeft size={18} />
          </button>
          <h1 className="page-title">{t('impTitle')}</h1>
        </div>
        <button className="btn-primary" onClick={() => setOpen(true)}>
          <Plus size={18} />
          <span>{t('addBtn')}</span>
        </button>
      </div>

      {importantDates.length === 0 ? (
        <div className="imp-empty">
          <Gift size={44} style={{ marginBottom: '10px', opacity: 0.6 }} />
          <p style={{ fontWeight: 600, color: 'var(--text-platinum)' }}>{t('noImpTitle')}</p>
          <p style={{ fontSize: '13px', marginTop: '4px' }}>{t('noImpSub')}</p>
        </div>
      ) : (
        <div className="imp-list">
          {importantDates.map((item) => {
            const status = getStatusLight(item.date);
            return (
              <div key={item.id} className="imp-card">
                <div className="imp-top">
                  <h3 className="imp-title">{item.title}</h3>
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
                      onClick={() => deleteImportantDate(item.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
                <div className="imp-date">
                  {t('dateLabel')}: {item.date}
                </div>
                {item.notes && <p className="imp-notes">{item.notes}</p>}
              </div>
            );
          })}
        </div>
      )}

      {open && (
        <div className="modal-backdrop" onClick={() => setOpen(false)}>
          <form className="modal-box" onClick={(e) => e.stopPropagation()} onSubmit={handleSave}>
            <div className="modal-header">
              <h3 className="modal-title">{t('addImpModal')}</h3>
              <button type="button" className="btn-secondary" onClick={() => setOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <input
              type="text"
              className="form-input"
              placeholder={t('impTitlePlaceholder')}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <input
              type="date"
              className="form-input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />

            <input
              type="text"
              className="form-input"
              placeholder={t('impNotesPlaceholder')}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />

            <button type="submit" className="btn-primary" style={{ width: '100%' }}>
              {t('saveSyncBtn')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}