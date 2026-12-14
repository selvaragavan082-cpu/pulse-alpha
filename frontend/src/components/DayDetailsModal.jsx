import React from 'react';
import { X, Calendar } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import '../styles/DayDetailsModal.css';

export default function DayDetailsModal({ visible, selectedDate, events, onClose }) {
  const { t } = useLanguage();
  if (!visible) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{t('selectedDatePlan')}</p>
            <h3 className="modal-title">{selectedDate}</h3>
          </div>
          <button className="btn-secondary" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {events.length === 0 ? (
          <div className="day-empty">
            <Calendar size={36} style={{ marginBottom: '8px', opacity: 0.6 }} />
            <p>{t('noEventsDate')}</p>
          </div>
        ) : (
          events.map((ev) => (
            <div key={ev.id} className="day-event-card">
              <div className="day-event-top">
                <span className="day-event-category">{ev.category}</span>
                <span className="status-pill" style={{ color: ev.status?.rawHex || 'var(--text-platinum)' }}>
                  <span
                    className="status-dot"
                    style={{ backgroundColor: ev.status?.rawHex || 'var(--accent-primary)' }}
                  />
                  {ev.status?.label}
                </span>
              </div>

              <h4 className="day-event-title">{ev.title}</h4>
              <p className="day-event-detail">{ev.detail}</p>

              {ev.photoUrl && <img src={ev.photoUrl} alt={ev.title} className="day-event-photo" />}
            </div>
          ))
        )}
      </div>
    </div>
  );
}