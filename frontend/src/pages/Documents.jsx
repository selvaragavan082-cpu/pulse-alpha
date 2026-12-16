import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  Upload,
  Eye,
  Download,
  Trash2,
  FileText,
  Film,
  X,
  Calendar,
  Search,
  CloudCheck,
  ExternalLink,
  AlertCircle,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { useLifeData } from '../context/LifeDataContext';
import { useLanguage } from '../context/LanguageContext';
import DocumentVaultLockModal, {
  LOCAL_VAULT_LOCK_KEY,
} from '../components/DocumentVaultLockModal';

const RENDER_BACKEND_URL = 'https://pulse-alpha-z67o.onrender.com';

const DOC_TEXT = {
  en: {
    back: 'Back',
    pageTitle: 'Cloud Documents & Media',
    pageSub: 'Upload photos, videos & documents — protected with PIN / Pattern lock across devices',
    titleLabel: 'Title / Document Name',
    titlePlaceholder: 'e.g., Passport, College ID, Trip Video, Notes PDF...',
    fileLabel: 'Choose Photo, Video, or Document (Max 50MB)',
    pickFileBtn: 'Select Photo / Video / File',
    changeFileBtn: 'Change File',
    expiryLabel: 'Expiry / Reminder Date (Optional)',
    notesLabel: 'Notes (Optional)',
    notesPlaceholder: 'Add any details or description...',
    uploadBtn: 'Upload & Save to Cloud',
    uploadingBtn: 'Uploading to Cloud...',
    searchPlaceholder: 'Search uploaded photos, videos, documents...',
    filterAll: 'All',
    filterPhotos: 'Photos',
    filterVideos: 'Videos',
    filterDocs: 'Documents',
    viewBtn: 'View',
    downloadBtn: 'Download',
    downloadingBtn: 'Downloading...',
    deleteTitle: 'Delete',
    cloudBadge: 'Saved in Cloud',
    missingBadge: 'Old / Missing File — Re-upload',
    emptyMsg: 'No files uploaded yet. Upload a photo, video, or document above!',
    openNewTab: 'Open in New Tab',
    lockActiveBadge: 'Vault Lock Active',
    lockNotSetBadge: 'Set Lock on First View/Download',
  },
  ta: {
    back: 'பின்செல்',
    pageTitle: 'டாக்குமெண்ட்ஸ் & மீடியா (Cloud)',
    pageSub: 'போட்டோ, வீடியோ & டாக்குமெண்ட் அப்லோட் பண்ணுங்க — PIN / Pattern லாக் பாதுகாப்புடன்',
    titleLabel: 'பெயர் / தலைப்பு',
    titlePlaceholder: 'உதா: Passport, ID Card, Video, Notes PDF...',
    fileLabel: 'போட்டோ, வீடியோ அல்லது டாக்குமெண்ட் தேர்ந்தெடுங்க (Max 50MB)',
    pickFileBtn: 'Photo / Video / File தேர்வு செய்',
    changeFileBtn: 'ஃபைல் மாற்று',
    expiryLabel: 'காலாவதி தேதி (விருப்பப்பட்டால்)',
    notesLabel: 'குறிப்புகள் (விருப்பப்பட்டால்)',
    notesPlaceholder: 'கூடுதல் விவரம்...',
    uploadBtn: 'Cloud-ல் அப்லோட் & சேமி',
    uploadingBtn: 'Cloud-ல் அப்லோட் ஆகிறது...',
    searchPlaceholder: 'போட்டோ, வீடியோ, டாக்குமெண்ட் தேடுங்க...',
    filterAll: 'All',
    filterPhotos: 'Photos',
    filterVideos: 'Videos',
    filterDocs: 'Documents',
    viewBtn: 'View',
    downloadBtn: 'Download',
    downloadingBtn: 'டவுன்லோட்...',
    deleteTitle: 'நீக்கு',
    cloudBadge: 'Cloud Synced',
    missingBadge: 'பழைய ஃபைல் — மீண்டும் அப்லோட் செய்',
    emptyMsg: 'இன்னும் எதுவும் அப்லோட் பண்ணல. மேல போட்டோ, வீடியோ அல்லது டாக்குமெண்ட் அப்லோட் பண்ணுங்க!',
    openNewTab: 'புதிய டேப்பில் திற',
    lockActiveBadge: 'PIN / Pattern Lock ON',
    lockNotSetBadge: 'முதல் View/Download-ல் லாக் செட் ஆகும்',
  },
  hi: {
    back: 'वापस',
    pageTitle: 'क्लाउड दस्तावेज़ और मीडिया',
    pageSub: 'फ़ोटो, वीडियो और दस्तावेज़ अपलोड करें — PIN / Pattern लॉक के साथ सुरक्षित',
    titleLabel: 'शीर्षक / दस्तावेज़ का नाम',
    titlePlaceholder: 'जैसे: पासपोर्ट, आईडी कार्ड, वीडियो, PDF...',
    fileLabel: 'फ़ोटो, वीडियो या दस्तावेज़ चुनें (अधिकतम 50MB)',
    pickFileBtn: 'फ़ोटो / वीडियो / फ़ाइल चुनें',
    changeFileBtn: 'फ़ाइल बदलें',
    expiryLabel: 'समाप्ति तिथि (वैकल्पिक)',
    notesLabel: 'नोट्स (वैकल्पिक)',
    notesPlaceholder: 'विवरण लिखें...',
    uploadBtn: 'क्लाउड में अपलोड और सेव करें',
    uploadingBtn: 'क्लाउड में अपलोड हो रहा है...',
    searchPlaceholder: 'फ़ोटो, वीडियो या दस्तावेज़ खोजें...',
    filterAll: 'All',
    filterPhotos: 'Photos',
    filterVideos: 'Videos',
    filterDocs: 'Documents',
    viewBtn: 'View',
    downloadBtn: 'Download',
    downloadingBtn: 'डाउनलोड...',
    deleteTitle: 'हटाएं',
    cloudBadge: 'Cloud Synced',
    missingBadge: 'पुरानी फ़ाइल — फिर से अपलोड करें',
    emptyMsg: 'अभी तक कोई फ़ाइल अपलोड नहीं की गई है।',
    openNewTab: 'नए टैब में खोलें',
    lockActiveBadge: 'PIN / Pattern Lock ON',
    lockNotSetBadge: 'पहले View/Download पर लॉक सेट करें',
  },
};

function getBackendOrigin() {
  const raw =
    RENDER_BACKEND_URL ||
    import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_BACKEND_URL ||
    '';
  return raw.replace(/\/api\/?$/, '').replace(/\/$/, '');
}

function resolveCloudUrl(url) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  const origin = getBackendOrigin();
  return `${origin}${url.startsWith('/') ? '' : '/'}${url}`;
}

function getFileCategory(mimeType = '', fileName = '', url = '') {
  const m = String(mimeType).toLowerCase();
  const n = `${fileName} ${url}`.toLowerCase();
  if (m.startsWith('image/') || /\.(png|jpe?g|gif|webp|bmp|svg)(\?|$)/.test(n)) {
    return 'PHOTO';
  }
  if (m.startsWith('video/') || /\.(mp4|webm|ogg|mov|mkv|avi)(\?|$)/.test(n)) {
    return 'VIDEO';
  }
  return 'DOCUMENT';
}

function formatBytes(bytes) {
  const num = Number(bytes);
  if (!num || Number.isNaN(num)) return '';
  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
  return `${(num / (1024 * 1024)).toFixed(1)} MB`;
}

export default function Documents({ onBack }) {
  const { documents, addDocument, deleteDocument } = useLifeData();
  const { language, preferredLang } = useLanguage();
  const fileInputRef = useRef(null);

  const [title, setTitle] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');

  const [activeFilter, setActiveFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewItem, setPreviewItem] = useState(null);
  const [brokenIds, setBrokenIds] = useState({});
  const [downloadingId, setDownloadingId] = useState(null);

  // Document Vault Lock States (PIN / Pattern + Security Questions)
  const [lockConfig, setLockConfig] = useState(() => {
    try {
      const saved = localStorage.getItem(LOCAL_VAULT_LOCK_KEY);
      return saved ? JSON.parse(saved) : { hasLock: false };
    } catch {
      return { hasLock: false };
    }
  });
  const [pendingAction, setPendingAction] = useState(null); // { type: 'VIEW' | 'DOWNLOAD' | 'DELETE', item }

  const activeLang = language || preferredLang || 'en';
  const copy = DOC_TEXT[activeLang] || DOC_TEXT.en;
  const backendOrigin = getBackendOrigin();

  // Sync Lock Status from MongoDB Cloud on Load
  useEffect(() => {
    const fetchCloudLock = async () => {
      try {
        const token =
          localStorage.getItem('token') ||
          localStorage.getItem('authToken') ||
          localStorage.getItem('pulse_token');

        const res = await fetch(`${backendOrigin}/api/files/lock`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) return;
        const data = await res.json();
        setLockConfig((prev) => {
          const merged = {
            ...prev,
            hasLock: Boolean(data.hasLock),
            lockType: data.lockType || prev.lockType,
            questions: data.questions || prev.questions,
          };
          try {
            localStorage.setItem(LOCAL_VAULT_LOCK_KEY, JSON.stringify(merged));
          } catch {
            // Ignore
          }
          return merged;
        });
      } catch {
        // Keep local lock config if offline
      }
    };
    fetchCloudLock();
  }, [backendOrigin]);

  const markBroken = (id) => {
    setBrokenIds((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setSelectedFile(file);
    if (!title.trim()) {
      const nameWithoutExt = file.name.replace(/\.[^/.]+$/, '');
      setTitle(nameWithoutExt);
    }
  };

  const uploadFileToCloud = (file) =>
    new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append('file', file);

      const xhr = new XMLHttpRequest();
      const uploadEndpoint = `${backendOrigin}/api/files/upload`;

      xhr.open('POST', uploadEndpoint, true);

      const token =
        localStorage.getItem('token') ||
        localStorage.getItem('authToken') ||
        localStorage.getItem('pulse_token');
      if (token) {
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      }

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const pct = Math.round((event.loaded / event.total) * 100);
          setUploadProgress(pct);
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const parsed = JSON.parse(xhr.responseText);
            if (!parsed.fileUrl) {
              reject(new Error('Cloud upload URL missing'));
              return;
            }
            resolve(parsed);
          } catch {
            reject(new Error('Server response error'));
          }
        } else {
          reject(new Error(`Upload failed (${xhr.status})`));
        }
      };

      xhr.onerror = () => reject(new Error('Network error while uploading to cloud'));
      xhr.send(formData);
    });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (uploading) return;

    const cleanTitle = title.trim() || (selectedFile ? selectedFile.name : '');
    if (!cleanTitle && !selectedFile) return;

    setUploading(true);
    setUploadProgress(0);
    setUploadError('');

    try {
      let uploadedMeta = {
        fileUrl: '',
        fileName: '',
        mimeType: '',
        fileSize: 0,
      };

      if (selectedFile) {
        const res = await uploadFileToCloud(selectedFile);
        uploadedMeta = {
          fileUrl: res.fileUrl,
          fileName: res.fileName || selectedFile.name,
          mimeType: res.mimeType || selectedFile.type,
          fileSize: res.fileSize || selectedFile.size,
        };
      }

      await addDocument({
        title: cleanTitle,
        expiryDate: expiryDate || '',
        notes: notes.trim(),
        photoUrl: uploadedMeta.fileUrl,
        fileUrl: uploadedMeta.fileUrl,
        fileName: uploadedMeta.fileName,
        mimeType: uploadedMeta.mimeType,
        fileSize: uploadedMeta.fileSize,
      });

      setTitle('');
      setExpiryDate('');
      setNotes('');
      setSelectedFile(null);
      setUploadProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      setUploadError(err.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const executeDownload = async (item) => {
    const rawUrl = item.fileUrl || item.photoUrl;
    if (!rawUrl || downloadingId === item.id) return;

    const fullUrl = resolveCloudUrl(rawUrl);
    const downloadUrl = fullUrl.includes('/api/files/')
      ? `${fullUrl}${fullUrl.includes('?') ? '&' : '?'}download=1`
      : fullUrl;

    setDownloadingId(item.id);
    try {
      const response = await fetch(downloadUrl);
      const contentType = response.headers.get('content-type') || '';

      if (!response.ok || contentType.includes('text/html')) {
        markBroken(item.id);
        alert('இந்த பழைய ஃபைல் சர்வர்ல இல்ல. இதை டெலீட் பண்ணிட்டு புதுசா அப்லோட் பண்ணுங்க!');
        return;
      }

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = item.fileName || `${item.title || 'pulse-file'}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 2000);
    } catch {
      window.open(downloadUrl, '_blank', 'noopener,noreferrer');
    } finally {
      setDownloadingId(null);
    }
  };

  const executeDelete = async (item) => {
    const rawUrl = item.fileUrl || item.photoUrl || '';
    const match = rawUrl.match(/\/api\/files\/([a-fA-F0-9]{24})/);
    if (match?.[1]) {
      fetch(`${backendOrigin}/api/files/${match[1]}`, { method: 'DELETE' }).catch(
        () => {}
      );
    }
    await deleteDocument(item.id);
  };

  // Require PIN or Pattern before View, Download, or Delete
  const requestProtectedAction = (type, item) => {
    setPendingAction({ type, item });
  };

  const handleVaultUnlocked = () => {
    if (!pendingAction) return;
    const { type, item } = pendingAction;
    setPendingAction(null);

    if (type === 'VIEW') {
      setPreviewItem(item);
    } else if (type === 'DOWNLOAD') {
      executeDownload(item);
    } else if (type === 'DELETE') {
      executeDelete(item);
    }
  };

  const normalizedDocs = useMemo(() => {
    return (documents || []).map((doc) => {
      const rawUrl = doc.fileUrl || doc.photoUrl || '';
      const resolvedUrl = resolveCloudUrl(rawUrl);
      const category = getFileCategory(doc.mimeType, doc.fileName || doc.title, rawUrl);
      return {
        ...doc,
        rawUrl,
        resolvedUrl,
        category,
      };
    });
  }, [documents]);

  const filteredDocs = useMemo(() => {
    return normalizedDocs.filter((item) => {
      if (activeFilter !== 'ALL' && item.category !== activeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = `${item.title} ${item.fileName || ''} ${item.notes || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [normalizedDocs, activeFilter, searchQuery]);

  const counts = useMemo(() => {
    let photo = 0;
    let video = 0;
    let doc = 0;
    normalizedDocs.forEach((d) => {
      if (d.category === 'PHOTO') photo += 1;
      else if (d.category === 'VIDEO') video += 1;
      else doc += 1;
    });
    return { all: normalizedDocs.length, photo, video, doc };
  }, [normalizedDocs]);

  return (
    <div className="cloud-docs-page">
      <style>{`
        .cloud-docs-page {
          width: 100%;
          max-width: 960px;
          margin: 0 auto;
          padding-bottom: 36px;
          box-sizing: border-box;
        }

        .docs-top-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 16px;
          flex-wrap: wrap;
        }

        .docs-title-wrap {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .docs-heading {
          margin: 0;
          font-size: 22px;
          font-weight: 800;
        }

        .docs-sub {
          margin: 2px 0 0 0;
          font-size: 13px;
          opacity: 0.78;
        }

        .docs-lock-status-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 7px 12px;
          border-radius: 999px;
          border: 1px solid rgba(59, 130, 246, 0.45);
          background: rgba(59, 130, 246, 0.14);
          color: #3b82f6;
          font-size: 12px;
          font-weight: 700;
        }

        .docs-upload-card {
          padding: 16px;
          border-radius: 16px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.28));
          background: var(--bg-card, rgba(255, 255, 255, 0.04));
          margin-bottom: 18px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .docs-form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
        }

        .docs-field {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .docs-field.full-span {
          grid-column: 1 / -1;
        }

        .docs-label {
          font-size: 12.5px;
          font-weight: 700;
          opacity: 0.85;
        }

        .docs-input {
          width: 100%;
          padding: 10px 12px;
          border-radius: 11px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.35));
          background: var(--bg-secondary, rgba(148, 163, 184, 0.1));
          color: var(--text-primary, inherit);
          font-size: 13.5px;
          box-sizing: border-box;
          outline: none;
        }

        .docs-input:focus {
          border-color: var(--accent-primary, #2563eb);
        }

        .docs-file-dropzone {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 12px 14px;
          border-radius: 12px;
          border: 1.5px dashed rgba(59, 130, 246, 0.55);
          background: rgba(59, 130, 246, 0.07);
          cursor: pointer;
          flex-wrap: wrap;
        }

        .docs-file-info {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
          flex: 1;
        }

        .docs-file-name {
          font-size: 13.5px;
          font-weight: 700;
          word-break: break-all;
        }

        .docs-file-size {
          font-size: 11.5px;
          opacity: 0.75;
        }

        .docs-pick-btn {
          padding: 7px 12px;
          border-radius: 9px;
          border: 1px solid rgba(59, 130, 246, 0.5);
          background: rgba(59, 130, 246, 0.16);
          color: #3b82f6;
          font-size: 12.5px;
          font-weight: 700;
          white-space: nowrap;
        }

        .docs-progress-wrap {
          width: 100%;
          height: 8px;
          border-radius: 999px;
          background: rgba(148, 163, 184, 0.2);
          overflow: hidden;
        }

        .docs-progress-bar {
          height: 100%;
          background: linear-gradient(90deg, #2563eb, #a855f7);
          transition: width 0.2s ease;
        }

        .docs-error-msg {
          margin: 0;
          font-size: 12.5px;
          font-weight: 600;
          color: #ef4444;
        }

        .docs-submit-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 11px 20px;
          border-radius: 12px;
          border: none;
          background: #2563eb;
          color: #ffffff;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          align-self: flex-start;
          box-shadow: 0 4px 14px rgba(37, 99, 235, 0.35);
        }

        .docs-submit-btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .docs-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 14px;
          flex-wrap: wrap;
        }

        .docs-filter-pills {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
        }

        .docs-pill {
          padding: 7px 12px;
          border-radius: 999px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.35));
          background: var(--bg-card, rgba(255, 255, 255, 0.04));
          color: var(--text-primary, inherit);
          font-size: 12.5px;
          font-weight: 700;
          cursor: pointer;
        }

        .docs-pill.active {
          background: #2563eb;
          border-color: #2563eb;
          color: #ffffff;
        }

        .docs-search-wrap {
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 7px 12px;
          border-radius: 11px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.35));
          background: var(--bg-secondary, rgba(148, 163, 184, 0.1));
          flex: 1 1 220px;
          max-width: 320px;
        }

        .docs-search-input {
          border: none;
          outline: none;
          background: transparent;
          color: inherit;
          font-size: 13px;
          width: 100%;
        }

        .docs-cards-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(275px, 1fr));
          gap: 14px;
        }

        .doc-item-card {
          border-radius: 16px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.28));
          background: var(--bg-card, rgba(255, 255, 255, 0.04));
          overflow: hidden;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .doc-thumb-box {
          width: 100%;
          height: 150px;
          background: #1e293b;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 6px;
          overflow: hidden;
          position: relative;
          cursor: pointer;
        }

        .doc-thumb-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          filter: blur(7px) brightness(0.75);
          transform: scale(1.06);
        }

        .doc-locked-overlay {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 5px;
          background: rgba(15, 23, 42, 0.45);
          color: #f8fafc;
          font-size: 12px;
          font-weight: 700;
        }

        .doc-type-badge {
          position: absolute;
          top: 8px;
          left: 8px;
          z-index: 2;
          padding: 3px 9px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 700;
          background: rgba(15, 23, 42, 0.85);
          color: #f8fafc;
        }

        .doc-missing-fallback {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 6px;
          color: #94a3b8;
          font-size: 11.5px;
          font-weight: 600;
          padding: 12px;
          text-align: center;
        }

        .doc-card-body {
          padding: 12px 14px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          flex: 1;
        }

        .doc-card-title {
          margin: 0;
          font-size: 15px;
          font-weight: 700;
          word-break: break-word;
        }

        .doc-card-meta {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 6px;
          font-size: 11.5px;
          opacity: 0.85;
        }

        .doc-cloud-synced-text {
          display: inline-flex;
          align-items: center;
          gap: 3px;
          color: #16a34a;
          font-weight: 600;
        }

        .doc-card-notes {
          margin: 2px 0 0 0;
          font-size: 12.5px;
          opacity: 0.78;
          line-height: 1.35;
        }

        .doc-card-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px 12px 14px;
          border-top: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.2));
        }

        .doc-btn-view {
          flex: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          padding: 8px 10px;
          border-radius: 10px;
          border: 1px solid rgba(59, 130, 246, 0.5);
          background: rgba(59, 130, 246, 0.14);
          color: #2563eb;
          font-size: 12.5px;
          font-weight: 700;
          cursor: pointer;
        }

        .doc-btn-view:hover {
          background: rgba(59, 130, 246, 0.24);
        }

        .doc-btn-download {
          flex: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          padding: 8px 10px;
          border-radius: 10px;
          border: none;
          background: #16a34a;
          color: #ffffff;
          font-size: 12.5px;
          font-weight: 700;
          cursor: pointer;
        }

        .doc-btn-download:disabled {
          opacity: 0.6;
          cursor: wait;
        }

        .doc-btn-download:hover {
          background: #15803d;
        }

        .doc-btn-delete {
          width: 34px;
          height: 34px;
          border-radius: 10px;
          border: 1px solid rgba(239, 68, 68, 0.35);
          background: rgba(239, 68, 68, 0.12);
          color: #ef4444;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
        }

        /* Full File Preview Modal */
        .doc-preview-backdrop {
          position: fixed;
          inset: 0;
          z-index: 2000;
          background: rgba(2, 6, 23, 0.82);
          backdrop-filter: blur(6px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
        }

        .doc-preview-modal {
          width: 100%;
          max-width: 820px;
          max-height: 90vh;
          border-radius: 18px;
          background: #0f172a;
          color: #f8fafc;
          border: 1px solid rgba(148, 163, 184, 0.3);
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .doc-preview-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 14px 16px;
          border-bottom: 1px solid rgba(148, 163, 184, 0.22);
        }

        .doc-preview-title {
          margin: 0;
          font-size: 16px;
          font-weight: 700;
          word-break: break-word;
        }

        .doc-preview-btns {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .doc-preview-body {
          flex: 1;
          overflow: auto;
          padding: 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background: #020617;
          min-height: 240px;
        }

        .doc-preview-media {
          max-width: 100%;
          max-height: 68vh;
          border-radius: 10px;
        }

        .doc-preview-iframe {
          width: 100%;
          height: 68vh;
          border: none;
          border-radius: 10px;
          background: #ffffff;
        }

        @media (max-width: 640px) {
          .docs-form-grid {
            grid-template-columns: 1fr;
          }

          .docs-submit-btn {
            width: 100%;
          }

          .docs-search-wrap {
            max-width: 100%;
          }
        }
      `}</style>

      {/* Top Header */}
      <div className="docs-top-bar">
        <div className="docs-title-wrap">
          {onBack && (
            <button type="button" className="btn-secondary" onClick={onBack}>
              <ArrowLeft size={16} />
              <span>{copy.back}</span>
            </button>
          )}
          <div>
            <h1 className="docs-heading">{copy.pageTitle}</h1>
            <p className="docs-sub">{copy.pageSub}</p>
          </div>
        </div>

        <span className="docs-lock-status-pill">
          {lockConfig?.hasLock ? <ShieldCheck size={14} /> : <Lock size={14} />}
          <span>
            {lockConfig?.hasLock
              ? `${copy.lockActiveBadge} (${lockConfig.lockType})`
              : copy.lockNotSetBadge}
          </span>
        </span>
      </div>

      {/* Cloud Upload Form */}
      <form className="docs-upload-card" onSubmit={handleSubmit}>
        <div className="docs-field full-span">
          <label className="docs-label">{copy.fileLabel}</label>
          <div
            className="docs-file-dropzone"
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter') fileInputRef.current?.click();
            }}
          >
            <div className="docs-file-info">
              <Upload size={20} color="#3b82f6" />
              <div>
                <div className="docs-file-name">
                  {selectedFile ? selectedFile.name : copy.pickFileBtn}
                </div>
                {selectedFile && (
                  <div className="docs-file-size">
                    {formatBytes(selectedFile.size)} • {selectedFile.type || 'File'}
                  </div>
                )}
              </div>
            </div>

            <span className="docs-pick-btn">
              {selectedFile ? copy.changeFileBtn : copy.pickFileBtn}
            </span>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip"
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />
          </div>
        </div>

        <div className="docs-form-grid">
          <div className="docs-field">
            <label className="docs-label">{copy.titleLabel}</label>
            <input
              type="text"
              className="docs-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={copy.titlePlaceholder}
              required={!selectedFile}
            />
          </div>

          <div className="docs-field">
            <label className="docs-label">{copy.expiryLabel}</label>
            <input
              type="date"
              className="docs-input"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
            />
          </div>

          <div className="docs-field full-span">
            <label className="docs-label">{copy.notesLabel}</label>
            <input
              type="text"
              className="docs-input"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={copy.notesPlaceholder}
            />
          </div>
        </div>

        {uploading && (
          <div className="docs-progress-wrap">
            <div
              className="docs-progress-bar"
              style={{ width: `${Math.max(12, uploadProgress)}%` }}
            />
          </div>
        )}

        {uploadError && <p className="docs-error-msg">{uploadError}</p>}

        <button
          type="submit"
          className="docs-submit-btn"
          disabled={uploading || (!title.trim() && !selectedFile)}
        >
          <Upload size={16} />
          <span>
            {uploading
              ? `${copy.uploadingBtn} ${uploadProgress > 0 ? `(${uploadProgress}%)` : ''}`
              : copy.uploadBtn}
          </span>
        </button>
      </form>

      {/* Filter Pills + Search */}
      <div className="docs-toolbar">
        <div className="docs-filter-pills">
          <button
            type="button"
            className={`docs-pill ${activeFilter === 'ALL' ? 'active' : ''}`}
            onClick={() => setActiveFilter('ALL')}
          >
            {copy.filterAll} ({counts.all})
          </button>
          <button
            type="button"
            className={`docs-pill ${activeFilter === 'PHOTO' ? 'active' : ''}`}
            onClick={() => setActiveFilter('PHOTO')}
          >
            {copy.filterPhotos} ({counts.photo})
          </button>
          <button
            type="button"
            className={`docs-pill ${activeFilter === 'VIDEO' ? 'active' : ''}`}
            onClick={() => setActiveFilter('VIDEO')}
          >
            {copy.filterVideos} ({counts.video})
          </button>
          <button
            type="button"
            className={`docs-pill ${activeFilter === 'DOCUMENT' ? 'active' : ''}`}
            onClick={() => setActiveFilter('DOCUMENT')}
          >
            {copy.filterDocs} ({counts.doc})
          </button>
        </div>

        <div className="docs-search-wrap">
          <Search size={15} opacity={0.7} />
          <input
            type="text"
            className="docs-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={copy.searchPlaceholder}
          />
        </div>
      </div>

      {/* Cloud Saved Items List (Protected by PIN / Pattern Lock) */}
      {filteredDocs.length === 0 ? (
        <p style={{ textAlign: 'center', opacity: 0.75, padding: '28px 12px' }}>
          {copy.emptyMsg}
        </p>
      ) : (
        <div className="docs-cards-grid">
          {filteredDocs.map((item) => {
            const hasFile = Boolean(item.resolvedUrl);
            const isBroken = Boolean(brokenIds[item.id]);

            return (
              <div key={item.id} className="doc-item-card">
                <div>
                  <div
                    className="doc-thumb-box"
                    onClick={() => hasFile && requestProtectedAction('VIEW', item)}
                  >
                    <span className="doc-type-badge">
                      {item.category === 'PHOTO'
                        ? 'Photo'
                        : item.category === 'VIDEO'
                        ? 'Video'
                        : 'Document'}
                    </span>

                    {item.category === 'PHOTO' && hasFile && !isBroken ? (
                      <>
                        <img
                          src={item.resolvedUrl}
                          alt=""
                          className="doc-thumb-img"
                          loading="lazy"
                          onError={() => markBroken(item.id)}
                        />
                        <div className="doc-locked-overlay">
                          <Lock size={22} />
                          <span>Protected • Tap View</span>
                        </div>
                      </>
                    ) : isBroken ? (
                      <div className="doc-missing-fallback">
                        <AlertCircle size={28} color="#f59e0b" />
                        <span>{copy.missingBadge}</span>
                      </div>
                    ) : item.category === 'VIDEO' ? (
                      <>
                        <Film size={40} color="#a855f7" />
                        <span style={{ fontSize: 11.5, color: '#cbd5e1', fontWeight: 600 }}>
                          Protected Video
                        </span>
                      </>
                    ) : (
                      <>
                        <FileText size={40} color="#38bdf8" />
                        <span style={{ fontSize: 11.5, color: '#cbd5e1', fontWeight: 600 }}>
                          Protected Document
                        </span>
                      </>
                    )}
                  </div>

                  <div className="doc-card-body">
                    <h3 className="doc-card-title">{item.title}</h3>

                    <div className="doc-card-meta">
                      {hasFile && !isBroken ? (
                        <span className="doc-cloud-synced-text">
                          <CloudCheck size={13} />
                          <span>{copy.cloudBadge}</span>
                        </span>
                      ) : isBroken ? (
                        <span style={{ color: '#d97706', fontWeight: 600 }}>
                          {copy.missingBadge}
                        </span>
                      ) : null}

                      {item.fileSize > 0 && <span>• {formatBytes(item.fileSize)}</span>}

                      {item.expiryDate && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                          <Calendar size={12} />
                          <span>{item.expiryDate}</span>
                        </span>
                      )}
                    </div>

                    {item.notes && <p className="doc-card-notes">{item.notes}</p>}
                  </div>
                </div>

                {/* Protected View, Download & Delete Buttons */}
                <div className="doc-card-actions">
                  {hasFile && (
                    <>
                      <button
                        type="button"
                        className="doc-btn-view"
                        onClick={() => requestProtectedAction('VIEW', item)}
                      >
                        <Eye size={15} />
                        <span>{copy.viewBtn}</span>
                      </button>

                      <button
                        type="button"
                        className="doc-btn-download"
                        disabled={downloadingId === item.id}
                        onClick={() => requestProtectedAction('DOWNLOAD', item)}
                      >
                        <Download size={15} />
                        <span>
                          {downloadingId === item.id ? copy.downloadingBtn : copy.downloadBtn}
                        </span>
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    className="doc-btn-delete"
                    onClick={() => requestProtectedAction('DELETE', item)}
                    title={copy.deleteTitle}
                    aria-label={copy.deleteTitle}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* PIN / Pattern Setup, Unlock & Forgot Password Modal */}
      <DocumentVaultLockModal
        isOpen={Boolean(pendingAction)}
        actionType={pendingAction?.type || 'VIEW'}
        backendOrigin={backendOrigin}
        lockConfig={lockConfig}
        onLockUpdated={(updated) => setLockConfig(updated)}
        onUnlocked={handleVaultUnlocked}
        onClose={() => setPendingAction(null)}
      />

      {/* Full In-App Preview Modal (Shown only after PIN/Pattern unlock) */}
      {previewItem && (
        <div className="doc-preview-backdrop" onClick={() => setPreviewItem(null)}>
          <div className="doc-preview-modal" onClick={(e) => e.stopPropagation()}>
            <div className="doc-preview-header">
              <h3 className="doc-preview-title">{previewItem.title}</h3>
              <div className="doc-preview-btns">
                <button
                  type="button"
                  className="doc-btn-download"
                  onClick={() => executeDownload(previewItem)}
                >
                  <Download size={14} />
                  <span>{copy.downloadBtn}</span>
                </button>

                <a
                  href={previewItem.resolvedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="doc-btn-view"
                  style={{ textDecoration: 'none', color: '#60a5fa' }}
                >
                  <ExternalLink size={14} />
                  <span>{copy.openNewTab}</span>
                </a>

                <button
                  type="button"
                  className="doc-btn-delete"
                  onClick={() => setPreviewItem(null)}
                  aria-label="Close preview"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="doc-preview-body">
              {brokenIds[previewItem.id] ? (
                <div className="doc-missing-fallback">
                  <AlertCircle size={40} color="#f59e0b" />
                  <p style={{ margin: 0, fontSize: 14 }}>{copy.missingBadge}</p>
                </div>
              ) : previewItem.category === 'PHOTO' ? (
                <img
                  src={previewItem.resolvedUrl}
                  alt={previewItem.title}
                  className="doc-preview-media"
                  onError={() => markBroken(previewItem.id)}
                />
              ) : previewItem.category === 'VIDEO' ? (
                <video
                  src={previewItem.resolvedUrl}
                  controls
                  autoPlay
                  playsInline
                  className="doc-preview-media"
                  onError={() => markBroken(previewItem.id)}
                />
              ) : (
                <iframe
                  src={previewItem.resolvedUrl}
                  title={previewItem.title}
                  className="doc-preview-iframe"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}