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
  Sparkles,
  Loader2,
  HardDrive,
} from 'lucide-react';
import { useLifeData } from '../context/LifeDataContext';
import { useLanguage } from '../context/LanguageContext';
import { getStatusLight } from '../utils/dateHelpers';
import DocumentVaultLockModal, {
  resolveCurrentUserKey,
  getVaultStorageKey,
} from '../components/DocumentVaultLockModal';

const RENDER_BACKEND_URL = 'https://pulse-alpha-z67o.onrender.com';
const TOTAL_CLOUD_STORAGE_BYTES = 512 * 1024 * 1024; // 512 MB MongoDB Atlas Free Tier

const DOC_TEXT = {
  en: {
    back: 'Back',
    pageTitle: 'Cloud Documents & Media',
    pageSub: 'Auto-detects Document Name & Expiry Date • Per-account PIN / Pattern lock',
    storageTitle: 'Cloud Storage',
    storageUsedLabel: 'used',
    storageFreeLabel: 'free',
    storageFullErr: 'Cloud storage limit (512 MB) reached! Please delete old files before uploading.',
    titleLabel: 'Title / Document Name (Auto-Detected)',
    titlePlaceholder: 'e.g., Passport, Driving License, College ID, Notes PDF...',
    fileLabel: 'Choose Photo, Video, or Document (Auto-Scans Name & Expiry Date)',
    pickFileBtn: 'Select Photo / Video / File',
    changeFileBtn: 'Change File',
    scanningText: 'Scanning document for Name & Expiry Date...',
    autoDetectedBadge: 'Auto-filled from document',
    expiryLabel: 'Expiry / Reminder Date (Auto-Detected)',
    notesLabel: 'Notes / ID Details (Optional)',
    notesPlaceholder: 'Auto-extracted ID number or extra details...',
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
    pageTitle: 'டாக்குமெண்ட்ஸ் & மீடியா (Cloud + Auto-Scan)',
    pageSub: 'டாக்குமெண்ட் பெயர் & Expiry Date தானாக எடுக்கும் • ஒவ்வொரு ஈமெயிலுக்கும் தனி PIN / Pattern லாக்',
    storageTitle: 'கிளவுட் ஸ்டோரேஜ் (Cloud Storage)',
    storageUsedLabel: 'பயன்படுத்தியது',
    storageFreeLabel: 'மீதம் உள்ளது',
    storageFullErr: 'கிளவுட் ஸ்டோரேஜ் (512 MB) நிறைந்துவிட்டது! பழைய ஃபைல்களை டெலீட் செய்துவிட்டு அப்லோட் பண்ணுங்க.',
    titleLabel: 'டாக்குமெண்ட் பெயர் (தானாக எடுக்கும்)',
    titlePlaceholder: 'உதா: Passport, Driving License, ID Card, Notes PDF...',
    fileLabel: 'போட்டோ, வீடியோ அல்லது டாக்குமெண்ட் தேர்ந்தெடுங்க (பெயர் & Expiry Date தானாக ஸ்கேன் ஆகும்)',
    pickFileBtn: 'Photo / Video / File தேர்வு செய்',
    changeFileBtn: 'ஃபைல் மாற்று',
    scanningText: 'டாக்குமெண்ட் பெயர் & Expiry Date ஸ்கேன் ஆகிறது...',
    autoDetectedBadge: 'டாக்குமெண்டிலிருந்து தானாக எடுக்கப்பட்டது',
    expiryLabel: 'காலாவதி தேதி / Expiry Date (தானாக எடுக்கும்)',
    notesLabel: 'குறிப்புகள் / ID விவரம் (விருப்பப்பட்டால்)',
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
    pageSub: 'दस्तावेज़ का नाम और समाप्ति तिथि अपने आप स्कैन करें • प्रत्येक ईमेल के लिए अलग PIN / Pattern लॉक',
    storageTitle: 'क्लाउड स्टोरेज (Cloud Storage)',
    storageUsedLabel: 'उपयोग किया गया',
    storageFreeLabel: 'शेष उपलब्ध',
    storageFullErr: 'क्लाउड स्टोरेज सीमा (512 MB) पूरी हो गई है! अपलोड करने से पहले पुरानी फ़ाइलें हटाएं।',
    titleLabel: 'दस्तावेज़ का नाम (ऑटो-स्कैन)',
    titlePlaceholder: 'जैसे: पासपोर्ट, ड्राइविंग लाइसेंस, आईडी कार्ड, PDF...',
    fileLabel: 'फ़ोटो, वीडियो या दस्तावेज़ चुनें (नाम और Expiry Date अपने आप स्कैन होगा)',
    pickFileBtn: 'फ़ोटो / वीडियो / फ़ाइल चुनें',
    changeFileBtn: 'फ़ाइल बदलें',
    scanningText: 'दस्तावेज़ से नाम और समाप्ति तिथि स्कैन हो रही है...',
    autoDetectedBadge: 'दस्तावेज़ से अपने आप भरा गया',
    expiryLabel: 'समाप्ति तिथि / Expiry Date (ऑटो-स्कैन)',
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
  if (!num || Number.isNaN(num) || num <= 0) return '0 B';
  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
  return `${(num / (1024 * 1024)).toFixed(2)} MB`;
}

function inferTitleFromTextOrName(rawText = '', fileName = '') {
  const combined = `${rawText} ${fileName}`.toLowerCase();
  const knownDocs = [
    { keys: ['passport'], label: 'Passport' },
    { keys: ['driving', 'licence', 'license', 'dl no'], label: 'Driving License' },
    { keys: ['aadhaar', 'aadhar', 'uidai'], label: 'Aadhaar Card' },
    { keys: ['permanent account', 'income tax', 'pan card'], label: 'PAN Card' },
    { keys: ['voter', 'election commission'], label: 'Voter ID Card' },
    { keys: ['registration certificate', 'rc book', 'chassis'], label: 'Vehicle RC Book' },
    { keys: ['insurance', 'policy'], label: 'Insurance Policy' },
    { keys: ['college', 'student id', 'university', 'identity card'], label: 'ID Card' },
    { keys: ['marksheet', 'mark sheet', 'grade card', 'semester'], label: 'Marksheet' },
    { keys: ['certificate', 'internship', 'completion'], label: 'Certificate' },
    { keys: ['electricity', 'eb bill', 'tneb'], label: 'Electricity Bill' },
    { keys: ['warranty', 'invoice', 'tax invoice', 'receipt'], label: 'Invoice / Warranty' },
  ];

  for (const item of knownDocs) {
    if (item.keys.some((k) => combined.includes(k))) {
      return item.label;
    }
  }

  return fileName ? fileName.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim() : '';
}

function getExpiryBadgeInfo(expiryDateStr) {
  if (!expiryDateStr) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const parts = String(expiryDateStr).split('-').map(Number);
  if (parts.length !== 3) return null;

  const target = new Date(parts[0], parts[1] - 1, parts[2]);
  if (Number.isNaN(target.getTime())) return null;

  const diffDays = Math.ceil((target - today) / (1000 * 60 * 60 * 24));
  const lightStatus =
    typeof getStatusLight === 'function' ? getStatusLight(expiryDateStr) : null;

  if (diffDays < 0 || lightStatus === 'red') {
    return {
      tone: 'expired',
      label: `Expired ${Math.abs(diffDays)}d ago (${expiryDateStr})`,
    };
  }
  if (diffDays <= 30 || lightStatus === 'yellow') {
    return {
      tone: 'soon',
      label:
        diffDays === 0
          ? `Expires Today (${expiryDateStr})`
          : `Expires in ${diffDays}d (${expiryDateStr})`,
    };
  }
  return {
    tone: 'valid',
    label: `Valid • ${diffDays}d left (${expiryDateStr})`,
  };
}

export default function Documents({ onBack }) {
  const lifeData = useLifeData() || {};
  const { documents, addDocument, deleteDocument } = lifeData;
  const { language, preferredLang } = useLanguage();
  const fileInputRef = useRef(null);

  const currentUserKey = useMemo(() => resolveCurrentUserKey(lifeData), [lifeData]);

  const [title, setTitle] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [scanningOcr, setScanningOcr] = useState(false);
  const [autoDetectedInfo, setAutoDetectedInfo] = useState('');

  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');

  const [activeFilter, setActiveFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewItem, setPreviewItem] = useState(null);
  const [brokenIds, setBrokenIds] = useState({});
  const [downloadingId, setDownloadingId] = useState(null);

  const [lockConfig, setLockConfig] = useState({ hasLock: false });
  const [pendingAction, setPendingAction] = useState(null);

  const activeLang = language || preferredLang || 'en';
  const copy = DOC_TEXT[activeLang] || DOC_TEXT.en;
  const backendOrigin = getBackendOrigin();

  // Calculate Used & Total Cloud Storage
  const storageStats = useMemo(() => {
    const usedBytes = (documents || []).reduce((acc, doc) => {
      const sz = Number(doc.fileSize) || 0;
      return acc + (sz > 0 ? sz : 0);
    }, 0);

    const remainingBytes = Math.max(0, TOTAL_CLOUD_STORAGE_BYTES - usedBytes);
    const percentUsed = Math.min(
      100,
      Number(((usedBytes / TOTAL_CLOUD_STORAGE_BYTES) * 100).toFixed(1))
    );

    let barColor = '#22c55e'; // Green
    if (percentUsed >= 90) barColor = '#ef4444'; // Red
    else if (percentUsed >= 70) barColor = '#f59e0b'; // Amber

    return {
      usedBytes,
      remainingBytes,
      totalBytes: TOTAL_CLOUD_STORAGE_BYTES,
      percentUsed,
      barColor,
    };
  }, [documents]);

  useEffect(() => {
    try {
      localStorage.removeItem('pulse_doc_vault_lock_v1');
    } catch {
      // Ignore
    }

    const perUserStorageKey = getVaultStorageKey(currentUserKey);
    let localInitial = { hasLock: false };
    try {
      const saved = localStorage.getItem(perUserStorageKey);
      if (saved) {
        localInitial = JSON.parse(saved);
      }
    } catch {
      localInitial = { hasLock: false };
    }
    setLockConfig(localInitial);

    const fetchCloudLockForUser = async () => {
      try {
        const token =
          localStorage.getItem('token') ||
          localStorage.getItem('authToken') ||
          localStorage.getItem('pulse_token');

        const url = `${backendOrigin}/api/files/lock?ownerKey=${encodeURIComponent(
          currentUserKey
        )}`;

        const res = await fetch(url, {
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            'x-user-key': currentUserKey,
          },
        });
        if (!res.ok) return;
        const data = await res.json();

        const synced = data.hasLock
          ? {
              ...localInitial,
              hasLock: true,
              ownerKey: currentUserKey,
              lockType: data.lockType,
              questions: data.questions || localInitial.questions,
            }
          : { hasLock: false };

        setLockConfig(synced);
        try {
          if (synced.hasLock) {
            localStorage.setItem(perUserStorageKey, JSON.stringify(synced));
          } else {
            localStorage.removeItem(perUserStorageKey);
          }
        } catch {
          // Ignore
        }
      } catch {
        // Keep per-user local config if offline
      }
    };

    fetchCloudLockForUser();
  }, [backendOrigin, currentUserKey]);

  const markBroken = (id) => {
    setBrokenIds((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  const autoScanDocumentMetadata = async (file) => {
    setScanningOcr(true);
    setAutoDetectedInfo('');

    let detectedTitle = '';
    let detectedDate = '';
    let detectedNotes = '';

    try {
      const ocrMod = await import('../utils/ocrDateExtractor');
      const extractorFn =
        ocrMod.default ||
        ocrMod.extractDocumentInfo ||
        ocrMod.extractDocumentDetails ||
        ocrMod.extractExpiryDate ||
        ocrMod.scanDocument ||
        Object.values(ocrMod).find((fn) => typeof fn === 'function');

      if (typeof extractorFn === 'function') {
        const localResult = await extractorFn(file);
        if (typeof localResult === 'string') {
          if (/^\d{4}-\d{2}-\d{2}$/.test(localResult.trim())) {
            detectedDate = localResult.trim();
          } else {
            detectedTitle = inferTitleFromTextOrName(localResult, file.name);
          }
        } else if (localResult && typeof localResult === 'object') {
          detectedTitle =
            localResult.title ||
            localResult.documentName ||
            localResult.docName ||
            localResult.name ||
            localResult.type ||
            '';
          detectedDate =
            localResult.expiryDate ||
            localResult.date ||
            localResult.expiry ||
            '';
          if (!detectedTitle && (localResult.text || localResult.rawText)) {
            detectedTitle = inferTitleFromTextOrName(
              localResult.text || localResult.rawText,
              file.name
            );
          }
        }
      }
    } catch {
      // Proceed to backend smart OCR
    }

    const isScannable =
      file.type.startsWith('image/') || file.type === 'application/pdf';
    if (isScannable && (!detectedTitle || !detectedDate)) {
      try {
        const fd = new FormData();
        fd.append('file', file);
        const token =
          localStorage.getItem('token') ||
          localStorage.getItem('authToken') ||
          localStorage.getItem('pulse_token');

        const res = await fetch(`${backendOrigin}/api/files/scan-ocr`, {
          method: 'POST',
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: fd,
        });

        if (res.ok) {
          const aiData = await res.json();
          if (!detectedTitle && aiData.title) detectedTitle = aiData.title;
          if (!detectedDate && aiData.expiryDate) detectedDate = aiData.expiryDate;
          if (aiData.notes) detectedNotes = aiData.notes;
        }
      } catch {
        // Fallback to filename inference
      }
    }

    if (!detectedTitle) {
      detectedTitle = inferTitleFromTextOrName('', file.name);
    }

    if (detectedTitle) setTitle(detectedTitle);
    if (detectedDate) setExpiryDate(detectedDate);
    if (detectedNotes && !notes.trim()) setNotes(detectedNotes);

    const foundParts = [];
    if (detectedTitle) foundParts.push(`Name: ${detectedTitle}`);
    if (detectedDate) foundParts.push(`Expiry: ${detectedDate}`);
    if (foundParts.length > 0) {
      setAutoDetectedInfo(`${copy.autoDetectedBadge} (${foundParts.join(' • ')})`);
    }

    setScanningOcr(false);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setSelectedFile(file);
    autoScanDocumentMetadata(file);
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
    if (uploading || scanningOcr) return;

    const cleanTitle = title.trim() || (selectedFile ? selectedFile.name : '');
    if (!cleanTitle && !selectedFile) return;

    if (
      selectedFile &&
      storageStats.usedBytes + selectedFile.size > TOTAL_CLOUD_STORAGE_BYTES
    ) {
      setUploadError(copy.storageFullErr);
      return;
    }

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
      setAutoDetectedInfo('');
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
      const expiryBadge = getExpiryBadgeInfo(doc.expiryDate);
      return {
        ...doc,
        rawUrl,
        resolvedUrl,
        category,
        expiryBadge,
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
          margin-bottom: 14px;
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

        .docs-storage-card {
          padding: 13px 16px;
          border-radius: 15px;
          border: 1px solid var(--border-subtle, rgba(148, 163, 184, 0.28));
          background: var(--bg-card, rgba(255, 255, 255, 0.04));
          margin-bottom: 16px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .docs-storage-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
        }

        .docs-storage-left {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 13.5px;
          font-weight: 800;
        }

        .docs-storage-numbers {
          font-size: 12.5px;
          font-weight: 700;
          opacity: 0.88;
        }

        .docs-storage-track {
          width: 100%;
          height: 9px;
          border-radius: 999px;
          background: rgba(148, 163, 184, 0.2);
          overflow: hidden;
        }

        .docs-storage-fill {
          height: 100%;
          border-radius: 999px;
          transition: width 0.3s ease, background-color 0.3s ease;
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

        .docs-hidden-input {
          display: none;
        }

        .docs-ocr-banner {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 8px 12px;
          border-radius: 10px;
          background: rgba(59, 130, 246, 0.14);
          border: 1px solid rgba(59, 130, 246, 0.35);
          color: #3b82f6;
          font-size: 12.5px;
          font-weight: 700;
        }

        .docs-ocr-success {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 8px 12px;
          border-radius: 10px;
          background: rgba(22, 163, 74, 0.14);
          border: 1px solid rgba(22, 163, 74, 0.35);
          color: #16a34a;
          font-size: 12.5px;
          font-weight: 700;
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

        .docs-empty-msg {
          text-align: center;
          opacity: 0.75;
          padding: 28px 12px;
          margin: 0;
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

        .doc-protected-sublabel {
          font-size: 11.5px;
          color: #cbd5e1;
          font-weight: 600;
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

        .doc-missing-text {
          color: #d97706;
          font-weight: 600;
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
          opacity: 0.9;
        }

        .doc-cloud-synced-text {
          display: inline-flex;
          align-items: center;
          gap: 3px;
          color: #16a34a;
          font-weight: 600;
        }

        .doc-expiry-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 3px 9px;
          border-radius: 999px;
          font-size: 11.5px;
          font-weight: 700;
          align-self: flex-start;
        }

        .doc-expiry-pill.valid {
          background: rgba(22, 163, 74, 0.16);
          color: #16a34a;
          border: 1px solid rgba(22, 163, 74, 0.35);
        }

        .doc-expiry-pill.soon {
          background: rgba(234, 88, 12, 0.16);
          color: #ea580c;
          border: 1px solid rgba(234, 88, 12, 0.35);
        }

        .doc-expiry-pill.expired {
          background: rgba(239, 68, 68, 0.16);
          color: #ef4444;
          border: 1px solid rgba(239, 68, 68, 0.35);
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
          text-decoration: none;
        }

        .doc-btn-view:hover {
          background: rgba(59, 130, 246, 0.24);
        }

        .doc-btn-newtab {
          color: #60a5fa;
          text-decoration: none;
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

        .doc-preview-missing-text {
          margin: 0;
          font-size: 14px;
        }

        .spin-icon {
          animation: spin360 1s linear infinite;
        }

        @keyframes spin360 {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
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
          {lockConfig && lockConfig.hasLock ? <ShieldCheck size={14} /> : <Lock size={14} />}
          <span>
            {lockConfig && lockConfig.hasLock
              ? `${copy.lockActiveBadge} (${lockConfig.lockType})`
              : copy.lockNotSetBadge}
          </span>
        </span>
      </div>

      {/* Cloud Storage Usage & Total Capacity Bar */}
      <div className="docs-storage-card">
        <div className="docs-storage-top">
          <span className="docs-storage-left">
            <HardDrive size={16} color={storageStats.barColor} />
            <span>{copy.storageTitle}</span>
          </span>

          <span className="docs-storage-numbers">
            <strong>{formatBytes(storageStats.usedBytes)}</strong> {copy.storageUsedLabel} /{' '}
            <strong>512 MB</strong> Total ({formatBytes(storageStats.remainingBytes)}{' '}
            {copy.storageFreeLabel} • {storageStats.percentUsed}%)
          </span>
        </div>

        <div className="docs-storage-track">
          <div
            className="docs-storage-fill"
            style={{
              width: `${Math.max(storageStats.usedBytes > 0 ? 2 : 0, storageStats.percentUsed)}%`,
              backgroundColor: storageStats.barColor,
            }}
          />
        </div>
      </div>

      <form className="docs-upload-card" onSubmit={handleSubmit}>
        <div className="docs-field full-span">
          <label className="docs-label">{copy.fileLabel}</label>
          <div
            className="docs-file-dropzone"
            onClick={() => fileInputRef.current && fileInputRef.current.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && fileInputRef.current) {
                fileInputRef.current.click();
              }
            }}
          >
            <div className="docs-file-info">
              <Upload color="#3b82f6" size={20} />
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
              className="docs-hidden-input"
              onChange={handleFileChange}
            />
          </div>
        </div>

        {scanningOcr && (
          <div className="docs-ocr-banner">
            <Loader2 className="spin-icon" size={15} />
            <span>{copy.scanningText}</span>
          </div>
        )}

        {!scanningOcr && autoDetectedInfo && (
          <div className="docs-ocr-success">
            <Sparkles size={15} />
            <span>{autoDetectedInfo}</span>
          </div>
        )}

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
          disabled={uploading || scanningOcr || (!title.trim() && !selectedFile)}
        >
          <Upload size={16} />
          <span>
            {uploading
              ? `${copy.uploadingBtn} ${uploadProgress > 0 ? `(${uploadProgress}%)` : ''}`
              : copy.uploadBtn}
          </span>
        </button>
      </form>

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
          <Search opacity={0.7} size={15} />
          <input
            type="text"
            className="docs-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={copy.searchPlaceholder}
          />
        </div>
      </div>

      {filteredDocs.length === 0 ? (
        <p className="docs-empty-msg">{copy.emptyMsg}</p>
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
                        <AlertCircle color="#f59e0b" size={28} />
                        <span>{copy.missingBadge}</span>
                      </div>
                    ) : item.category === 'VIDEO' ? (
                      <>
                        <Film color="#a855f7" size={40} />
                        <span className="doc-protected-sublabel">Protected Video</span>
                      </>
                    ) : (
                      <>
                        <FileText color="#38bdf8" size={40} />
                        <span className="doc-protected-sublabel">Protected Document</span>
                      </>
                    )}
                  </div>

                  <div className="doc-card-body">
                    <h3 className="doc-card-title">{item.title}</h3>

                    {item.expiryBadge && (
                      <span className={`doc-expiry-pill ${item.expiryBadge.tone}`}>
                        <Calendar size={12} />
                        <span>{item.expiryBadge.label}</span>
                      </span>
                    )}

                    <div className="doc-card-meta">
                      {hasFile && !isBroken ? (
                        <span className="doc-cloud-synced-text">
                          <CloudCheck size={13} />
                          <span>{copy.cloudBadge}</span>
                        </span>
                      ) : isBroken ? (
                        <span className="doc-missing-text">{copy.missingBadge}</span>
                      ) : null}

                      {item.fileSize > 0 && <span>• {formatBytes(item.fileSize)}</span>}
                    </div>

                    {item.notes && <p className="doc-card-notes">{item.notes}</p>}
                  </div>
                </div>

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

      <DocumentVaultLockModal
        isOpen={Boolean(pendingAction)}
        actionType={pendingAction ? pendingAction.type : 'VIEW'}
        userKey={currentUserKey}
        backendOrigin={backendOrigin}
        lockConfig={lockConfig}
        onLockUpdated={(updated) => setLockConfig(updated)}
        onUnlocked={handleVaultUnlocked}
        onClose={() => setPendingAction(null)}
      />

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
                  className="doc-btn-view doc-btn-newtab"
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
                  <AlertCircle color="#f59e0b" size={40} />
                  <p className="doc-preview-missing-text">{copy.missingBadge}</p>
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