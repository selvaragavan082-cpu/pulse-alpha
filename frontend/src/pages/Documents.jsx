import React, { useState } from 'react';
import {
  ArrowLeft,
  Plus,
  X,
  FileText,
  Camera,
  Image,
  Trash2,
  ChevronRight,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { useLifeData } from '../context/LifeDataContext';
import { useLanguage } from '../context/LanguageContext';
import { getStatusLight } from '../utils/dateHelpers';
import { scanDocumentImage } from '../utils/ocrDateExtractor';
import '../styles/Documents.css';

export default function Documents({ onBack }) {
  const { documents, addDocument, deleteDocument } = useLifeData();
  const { t } = useLanguage();

  const [addOpen, setAddOpen] = useState(false);
  const [viewDoc, setViewDoc] = useState(null);

  const [title, setTitle] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [notes, setNotes] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');

  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanNotice, setScanNotice] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result;
      setPhotoUrl(dataUrl);
      setScanNotice(null);

      try {
        setScanning(true);
        setScanProgress(0);

        const { expiryDate: detectedDate, suggestedTitle } = await scanDocumentImage(
          dataUrl,
          (pct) => setScanProgress(pct)
        );

        if (suggestedTitle && !title.trim()) {
          setTitle(suggestedTitle);
        }

        if (detectedDate) {
          setExpiryDate(detectedDate);
          setScanNotice({
            type: 'success',
            text: `${t('expiryLabel')}: ${detectedDate}`,
          });
        } else {
          setScanNotice({
            type: 'warn',
            text: t('validityDateLabel'),
          });
        }
      } catch (err) {
        console.error('OCR scan error:', err);
      } finally {
        setScanning(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const resetForm = () => {
    setTitle('');
    setExpiryDate('');
    setNotes('');
    setPhotoUrl('');
    setScanNotice(null);
    setScanning(false);
    setAddOpen(false);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!title.trim() || !expiryDate) return;
    addDocument({
      title: title.trim(),
      expiryDate,
      notes: notes.trim(),
      photoUrl,
    });
    resetForm();
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title-group">
          <button className="btn-secondary" onClick={onBack}>
            <ArrowLeft size={18} />
          </button>
          <h1 className="page-title">{t('docsTitle')}</h1>
        </div>
        <button className="btn-primary" onClick={() => setAddOpen(true)}>
          <Plus size={18} />
          <span>{t('addBtn')}</span>
        </button>
      </div>

      {documents.length === 0 ? (
        <div className="docs-empty">
          <FileText size={44} style={{ marginBottom: '10px', opacity: 0.6 }} />
          <p style={{ fontWeight: 600, color: 'var(--text-platinum)' }}>{t('noDocsTitle')}</p>
          <p style={{ fontSize: '13px', marginTop: '4px' }}>{t('noDocsSub')}</p>
        </div>
      ) : (
        <div className="docs-list">
          {documents.map((doc) => {
            const status = getStatusLight(doc.expiryDate);
            return (
              <div key={doc.id} className="doc-card" onClick={() => setViewDoc(doc)}>
                {doc.photoUrl ? (
                  <img src={doc.photoUrl} alt={doc.title} className="doc-thumb" />
                ) : (
                  <div className="doc-thumb-placeholder">
                    <FileText size={24} />
                  </div>
                )}

                <div className="doc-info">
                  <div className="doc-title">{doc.title}</div>
                  <div className="doc-expiry">
                    {t('expiryLabel')}: {doc.expiryDate}
                  </div>
                  <span className="status-pill" style={{ color: status.rawHex || 'var(--text-muted)' }}>
                    <span
                      className="status-dot"
                      style={{ backgroundColor: status.rawHex || 'var(--accent-primary)' }}
                    />
                    {status.label}
                  </span>
                </div>

                <button
                  type="button"
                  className="btn-delete-icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteDocument(doc.id);
                  }}
                >
                  <Trash2 size={16} />
                </button>

                <ChevronRight size={18} color="var(--text-muted)" />
              </div>
            );
          })}
        </div>
      )}

      {addOpen && (
        <div className="modal-backdrop" onClick={resetForm}>
          <form className="modal-box" onClick={(e) => e.stopPropagation()} onSubmit={handleSave}>
            <div className="modal-header">
              <h3 className="modal-title">{t('addDocModal')}</h3>
              <button type="button" className="btn-secondary" onClick={resetForm}>
                <X size={18} />
              </button>
            </div>

            <div className="doc-upload-row">
              <label className="doc-upload-label">
                <Camera size={18} />
                <span>{t('cameraBtn')}</span>
                <input type="file" accept="image/*" capture="environment" hidden onChange={handleFileChange} />
              </label>

              <label className="doc-upload-label">
                <Image size={18} />
                <span>{t('uploadPhotoBtn')}</span>
                <input type="file" accept="image/*" hidden onChange={handleFileChange} />
              </label>
            </div>

            {scanning && (
              <div className="ocr-status-box">
                <Loader2 size={16} className="spin-icon" />
                <span>
                  {t('scanningText')} {scanProgress}%
                </span>
              </div>
            )}

            {!scanning && scanNotice && (
              <div className={`ocr-status-box ${scanNotice.type}`}>
                <Sparkles size={16} />
                <span>{scanNotice.text}</span>
              </div>
            )}

            {photoUrl && <img src={photoUrl} alt="Preview" className="doc-preview-img" />}

            <input
              type="text"
              className="form-input"
              placeholder={t('docNamePlaceholder')}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>
              {t('validityDateLabel')}
            </label>
            <input
              type="date"
              className="form-input"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              required
            />

            <input
              type="text"
              className="form-input"
              placeholder={t('notesPlaceholder')}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />

            <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={scanning}>
              {scanning ? `${scanProgress}%...` : t('saveSyncBtn')}
            </button>
          </form>
        </div>
      )}

      {viewDoc && (() => {
        const status = getStatusLight(viewDoc.expiryDate);
        return (
          <div className="modal-backdrop" onClick={() => setViewDoc(null)}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3 className="modal-title">{viewDoc.title}</h3>
                <button className="btn-secondary" onClick={() => setViewDoc(null)}>
                  <X size={18} />
                </button>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <span className="status-pill" style={{ color: status.rawHex || 'var(--text-platinum)' }}>
                  <span
                    className="status-dot"
                    style={{ backgroundColor: status.rawHex || 'var(--accent-primary)' }}
                  />
                  {t('expiryLabel')}: {viewDoc.expiryDate} ({status.label})
                </span>
              </div>

              {viewDoc.notes && (
                <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                  {viewDoc.notes}
                </p>
              )}

              {viewDoc.photoUrl && (
                <img src={viewDoc.photoUrl} alt={viewDoc.title} className="doc-preview-img" />
              )}

              <button
                className="btn-secondary"
                style={{ width: '100%', color: 'var(--light-red)', borderColor: 'var(--light-red)' }}
                onClick={() => {
                  deleteDocument(viewDoc.id);
                  setViewDoc(null);
                }}
              >
                <Trash2 size={16} />
                <span>{t('deleteDocBtn')}</span>
              </button>
            </div>
          </div>
        );
      })()}
    </div>
  );
}