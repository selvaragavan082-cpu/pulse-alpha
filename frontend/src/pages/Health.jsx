import React, { useState, useRef } from 'react';
import { ArrowLeft, Plus, X, Bell, Mic, Square, HeartPulse, Trash2 } from 'lucide-react';
import { useLifeData } from '../context/LifeDataContext';
import { useLanguage } from '../context/LanguageContext';
import { formatDateKey } from '../utils/dateHelpers';
import '../styles/Health.css';

export default function Health({ onBack }) {
  const { healthLogs, addHealthLog, deleteHealthLog } = useLifeData();
  const { t } = useLanguage();

  const [open, setOpen] = useState(false);
  const [issueText, setIssueText] = useState('');
  const [dietPlan, setDietPlan] = useState('');
  const [waterTarget, setWaterTarget] = useState('');

  const [isRecording, setIsRecording] = useState(false);
  const [voiceUrl, setVoiceUrl] = useState('');
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => setVoiceUrl(reader.result);
        reader.readAsDataURL(blob);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      alert('Microphone permission allow pannunga.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const enableMealReminders = async () => {
    if (!('Notification' in window)) return;
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      new Notification(`PulseAlpha • ${t('healthTitle')}`, {
        body: t('mealSub'),
      });
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!issueText.trim() && !voiceUrl) return;

    addHealthLog({
      date: formatDateKey(new Date()),
      issueText: issueText.trim() || 'Voice Health Log',
      dietPlan: dietPlan.trim() || t('mealSub'),
      waterTarget: waterTarget.trim() || '3 Liters / day',
      voiceUrl,
    });

    setIssueText('');
    setDietPlan('');
    setWaterTarget('');
    setVoiceUrl('');
    setOpen(false);
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title-group">
          <button className="btn-secondary" onClick={onBack}>
            <ArrowLeft size={18} />
          </button>
          <h1 className="page-title">{t('healthTitle')}</h1>
        </div>
        <button className="btn-primary" onClick={() => setOpen(true)}>
          <Plus size={18} />
          <span>{t('addBtn')}</span>
        </button>
      </div>

      <div className="health-banner" onClick={enableMealReminders}>
        <div className="health-banner-left">
          <Bell size={22} color="var(--light-green)" />
          <div>
            <div style={{ fontSize: '14px', fontWeight: 700 }}>{t('activateReminders')}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{t('mealSub')}</div>
          </div>
        </div>
        <span style={{ fontSize: '12px', color: 'var(--light-green)', fontWeight: 700 }}>
          {t('enableBtn')}
        </span>
      </div>

      {healthLogs.length === 0 ? (
        <div className="health-empty">
          <HeartPulse size={44} style={{ marginBottom: '10px', opacity: 0.6 }} />
          <p style={{ fontWeight: 600, color: 'var(--text-platinum)' }}>{t('noHealthTitle')}</p>
          <p style={{ fontSize: '13px', marginTop: '4px' }}>{t('noHealthSub')}</p>
        </div>
      ) : (
        <div className="health-list">
          {healthLogs.map((log) => (
            <div key={log.id} className="health-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <div className="health-date">{log.date}</div>
                <button
                  type="button"
                  className="btn-delete-icon"
                  onClick={() => deleteHealthLog(log.id)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <h3 className="health-issue">{log.issueText}</h3>
              <div className="health-diet">
                {t('foodSchedule')}: {log.dietPlan}
              </div>
              <div className="health-water">
                {t('waterGoal')}: {log.waterTarget}
              </div>
              {log.voiceUrl && <audio controls src={log.voiceUrl} className="health-audio" />}
            </div>
          ))}
        </div>
      )}

      {open && (
        <div className="modal-backdrop" onClick={() => setOpen(false)}>
          <form className="modal-box" onClick={(e) => e.stopPropagation()} onSubmit={handleSave}>
            <div className="modal-header">
              <h3 className="modal-title">{t('logHealthModal')}</h3>
              <button type="button" className="btn-secondary" onClick={() => setOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <input
              type="text"
              className="form-input"
              placeholder={t('issuePlaceholder')}
              value={issueText}
              onChange={(e) => setIssueText(e.target.value)}
            />

            <button
              type="button"
              className={`mic-record-btn ${isRecording ? 'recording' : ''}`}
              onClick={isRecording ? stopRecording : startRecording}
            >
              {isRecording ? <Square size={18} /> : <Mic size={18} />}
              <span>
                {isRecording
                  ? t('stopRecBtn')
                  : voiceUrl
                  ? t('voiceSavedBtn')
                  : t('recordMicBtn')}
              </span>
            </button>

            {voiceUrl && <audio controls src={voiceUrl} className="health-audio" style={{ marginBottom: '12px' }} />}

            <input
              type="text"
              className="form-input"
              placeholder={t('dietPlaceholder')}
              value={dietPlan}
              onChange={(e) => setDietPlan(e.target.value)}
            />

            <input
              type="text"
              className="form-input"
              placeholder={t('waterPlaceholder')}
              value={waterTarget}
              onChange={(e) => setWaterTarget(e.target.value)}
            />

            <button type="submit" className="btn-primary" style={{ width: '100%' }}>
              {t('saveHealthBtn')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}