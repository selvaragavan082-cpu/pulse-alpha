import React, { useState, useRef, useEffect } from 'react';
import {
  Lock,
  KeyRound,
  Grid,
  ShieldCheck,
  HelpCircle,
  X,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
} from 'lucide-react';

export const LOCAL_VAULT_LOCK_KEY = 'pulse_doc_vault_lock_v1';

const DEFAULT_QUESTIONS = [
  'What is your favorite movie? (உங்களுக்குப் பிடித்த படம் எது?)',
  'What is your hometown / birth city? (உங்கள் சொந்த ஊர் எது?)',
  'What is your best friend name? (உங்கள் நெருங்கிய நண்பர் பெயர் என்ன?)',
];

const DOT_POSITIONS = [
  { id: 0, x: 40, y: 40 },
  { id: 1, x: 120, y: 40 },
  { id: 2, x: 200, y: 40 },
  { id: 3, x: 40, y: 120 },
  { id: 4, x: 120, y: 120 },
  { id: 5, x: 200, y: 120 },
  { id: 6, x: 40, y: 200 },
  { id: 7, x: 120, y: 200 },
  { id: 8, x: 200, y: 200 },
];

function getSkippedDot(a, b) {
  const rowA = Math.floor(a / 3);
  const colA = a % 3;
  const rowB = Math.floor(b / 3);
  const colB = b % 3;
  if ((rowA + rowB) % 2 === 0 && (colA + colB) % 2 === 0) {
    const midRow = (rowA + rowB) / 2;
    const midCol = (colA + colB) / 2;
    const mid = midRow * 3 + midCol;
    if (mid !== a && mid !== b) return mid;
  }
  return null;
}

function normalizeLocalHash(str) {
  return String(str || '').trim().toLowerCase();
}

function PatternPad({ onComplete, disabled = false, hintText = 'Draw Pattern (Connect at least 4 dots)' }) {
  const svgRef = useRef(null);
  const [path, setPath] = useState([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [cursorPos, setCursorPos] = useState(null);

  const getRelativePoint = (clientX, clientY) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return null;
    const scaleX = 240 / rect.width;
    const scaleY = 240 / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const findHitDot = (pt) => {
    if (!pt) return null;
    for (const dot of DOT_POSITIONS) {
      const dist = Math.hypot(pt.x - dot.x, pt.y - dot.y);
      if (dist <= 26) return dot.id;
    }
    return null;
  };

  const appendDot = (prevPath, dotId) => {
    if (prevPath.includes(dotId)) return prevPath;
    const next = [...prevPath];
    if (next.length > 0) {
      const last = next[next.length - 1];
      const skipped = getSkippedDot(last, dotId);
      if (skipped !== null && !next.includes(skipped)) {
        next.push(skipped);
      }
    }
    next.push(dotId);
    return next;
  };

  const handlePointerDown = (e) => {
    if (disabled) return;
    e.preventDefault();
    const pt = getRelativePoint(e.clientX, e.clientY);
    const hit = findHitDot(pt);
    setIsDrawing(true);
    setCursorPos(pt);
    setPath(hit !== null ? [hit] : []);
  };

  const handlePointerMove = (e) => {
    if (!isDrawing || disabled) return;
    e.preventDefault();
    const pt = getRelativePoint(e.clientX, e.clientY);
    setCursorPos(pt);
    const hit = findHitDot(pt);
    if (hit !== null) {
      setPath((prev) => appendDot(prev, hit));
    }
  };

  const finishStroke = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    setCursorPos(null);
    if (path.length > 0) {
      onComplete(path);
    }
  };

  const clearPad = () => {
    setPath([]);
    setIsDrawing(false);
    setCursorPos(null);
  };

  return (
    <div className="vault-pattern-wrap">
      <p className="vault-pattern-hint">{hintText}</p>
      <svg
        ref={svgRef}
        viewBox="0 0 240 240"
        className="vault-pattern-svg"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishStroke}
        onPointerLeave={finishStroke}
      >
        {/* Lines between selected dots */}
        {path.map((dotId, idx) => {
          if (idx === 0) return null;
          const prevDot = DOT_POSITIONS[path[idx - 1]];
          const currDot = DOT_POSITIONS[dotId];
          return (
            <line
              key={`${prevDot.id}-${currDot.id}`}
              x1={prevDot.x}
              y1={prevDot.y}
              x2={currDot.x}
              y2={currDot.y}
              stroke="#3b82f6"
              strokeWidth="4"
              strokeLinecap="round"
            />
          );
        })}

        {/* Active line following finger/mouse */}
        {isDrawing && path.length > 0 && cursorPos && (
          <line
            x1={DOT_POSITIONS[path[path.length - 1]].x}
            y1={DOT_POSITIONS[path[path.length - 1]].y}
            x2={cursorPos.x}
            y2={cursorPos.y}
            stroke="rgba(59, 130, 246, 0.55)"
            strokeWidth="3"
            strokeLinecap="round"
          />
        )}

        {/* 9 Pattern Dots */}
        {DOT_POSITIONS.map((dot) => {
          const isSelected = path.includes(dot.id);
          return (
            <g key={dot.id}>
              <circle
                cx={dot.x}
                cy={dot.y}
                r={isSelected ? 18 : 13}
                fill={isSelected ? 'rgba(59, 130, 246, 0.25)' : 'rgba(148, 163, 184, 0.15)'}
                stroke={isSelected ? '#3b82f6' : 'rgba(148, 163, 184, 0.45)'}
                strokeWidth="2"
              />
              <circle
                cx={dot.x}
                cy={dot.y}
                r={5.5}
                fill={isSelected ? '#60a5fa' : '#94a3b8'}
              />
            </g>
          );
        })}
      </svg>

      {path.length > 0 && (
        <button type="button" className="vault-clear-pad-btn" onClick={clearPad}>
          <RotateCcw size={13} />
          <span>Redraw Pattern ({path.length} dots)</span>
        </button>
      )}
    </div>
  );
}

export default function DocumentVaultLockModal({
  isOpen,
  actionType, // 'VIEW' | 'DOWNLOAD' | 'DELETE'
  backendOrigin,
  lockConfig, // { hasLock, lockType, questions, localSecret, localAnswers }
  onLockUpdated,
  onUnlocked,
  onClose,
}) {
  const [step, setStep] = useState('SETUP_CHOICE');
  const [selectedType, setSelectedType] = useState('PIN');

  // PIN setup & unlock states
  const [pinInput, setPinInput] = useState('');
  const [confirmPinInput, setConfirmPinInput] = useState('');

  // Pattern setup states
  const [firstPattern, setFirstPattern] = useState('');
  const [confirmedPattern, setConfirmedPattern] = useState('');

  // Security Questions states
  const [answers, setAnswers] = useState(['', '', '']);
  const [forgotAnswers, setForgotAnswers] = useState(['', '', '']);

  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    setPinInput('');
    setConfirmPinInput('');
    setFirstPattern('');
    setConfirmedPattern('');
    setAnswers(['', '', '']);
    setForgotAnswers(['', '', '']);

    if (lockConfig?.hasLock) {
      setStep('UNLOCK');
      setSelectedType(lockConfig.lockType || 'PIN');
    } else {
      setStep('SETUP_CHOICE');
    }
  }, [isOpen, lockConfig]);

  if (!isOpen) return null;

  const getAuthHeaders = () => {
    const token =
      localStorage.getItem('token') ||
      localStorage.getItem('authToken') ||
      localStorage.getItem('pulse_token');
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const actionLabel =
    actionType === 'DOWNLOAD'
      ? 'Download File'
      : actionType === 'DELETE'
      ? 'Delete File'
      : 'View File';

  // Step: Save PIN or Pattern + Security Questions to Cloud & LocalStorage
  const handleCompleteSetup = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const secretToSave = selectedType === 'PIN' ? pinInput.trim() : confirmedPattern;
    if (!secretToSave) {
      setErrorMsg('Please set your PIN or Pattern first.');
      return;
    }

    const cleanAnswers = answers.map((a) => a.trim());
    if (cleanAnswers.some((a) => !a)) {
      setErrorMsg('Please answer all 3 security questions (needed for Forgot Password).');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    const payloadQuestions = DEFAULT_QUESTIONS.map((q, i) => ({
      question: q,
      answer: cleanAnswers[i],
    }));

    const nextConfig = {
      hasLock: true,
      lockType: selectedType,
      questions: DEFAULT_QUESTIONS,
      localSecret: normalizeLocalHash(secretToSave),
      localAnswers: cleanAnswers.map(normalizeLocalHash),
    };

    try {
      const res = await fetch(`${backendOrigin}/api/files/lock/setup`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          lockType: selectedType,
          secret: secretToSave,
          securityQuestions: payloadQuestions,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        nextConfig.questions = data.questions || DEFAULT_QUESTIONS;
      }
    } catch {
      // Offline / network fallback still saves locally
    } finally {
      try {
        localStorage.setItem(LOCAL_VAULT_LOCK_KEY, JSON.stringify(nextConfig));
      } catch {
        // Ignore storage errors
      }
      setSubmitting(false);
      onLockUpdated(nextConfig);
      onUnlocked();
    }
  };

  // Step: Verify PIN or Pattern on Unlock
  const verifySecret = async (candidateSecret) => {
    const clean = String(candidateSecret || '').trim();
    if (!clean || submitting) return;

    setSubmitting(true);
    setErrorMsg('');

    try {
      const res = await fetch(`${backendOrigin}/api/files/lock/verify`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ secret: clean }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.verified) {
          setSubmitting(false);
          onUnlocked();
          return;
        }
      } else if (res.status === 401) {
        const errData = await res.json().catch(() => ({}));
        setSubmitting(false);
        setErrorMsg(errData.message || 'Wrong password! Try again.');
        setPinInput('');
        return;
      }
    } catch {
      // Fallback to local verification if network unavailable
    }

    // Local fallback check
    if (
      lockConfig?.localSecret &&
      normalizeLocalHash(clean) === lockConfig.localSecret
    ) {
      setSubmitting(false);
      onUnlocked();
      return;
    }

    setSubmitting(false);
    setErrorMsg(
      lockConfig?.lockType === 'PATTERN'
        ? 'Wrong Pattern! Please try again.'
        : 'Wrong PIN! Please try again.'
    );
    setPinInput('');
  };

  // Step: Forgot Password -> Check Security Questions & Reset to Setup from Scratch
  const handleForgotResetSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const questionsList = lockConfig?.questions?.length
      ? lockConfig.questions
      : DEFAULT_QUESTIONS;

    const trimmed = forgotAnswers.slice(0, questionsList.length).map((a) => a.trim());
    if (trimmed.some((a) => !a)) {
      setErrorMsg('Please answer all security questions.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    let verifiedReset = false;

    try {
      const res = await fetch(`${backendOrigin}/api/files/lock/forgot-reset`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ answers: trimmed }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.reset) verifiedReset = true;
      } else if (res.status === 401) {
        const errData = await res.json().catch(() => ({}));
        setSubmitting(false);
        setErrorMsg(errData.message || 'Incorrect answers! Please try again.');
        return;
      }
    } catch {
      // Check local fallback answers if offline
    }

    if (!verifiedReset && Array.isArray(lockConfig?.localAnswers)) {
      const localOk = lockConfig.localAnswers.every(
        (ansHash, idx) => normalizeLocalHash(trimmed[idx]) === ansHash
      );
      if (localOk) verifiedReset = true;
    }

    setSubmitting(false);

    if (!verifiedReset) {
      setErrorMsg('Security answers do not match! Please try again.');
      return;
    }

    // Clear old lock and go straight to Set Password (PIN or Pattern) from scratch
    try {
      localStorage.removeItem(LOCAL_VAULT_LOCK_KEY);
    } catch {
      // Ignore
    }
    onLockUpdated({ hasLock: false });
    setPinInput('');
    setConfirmPinInput('');
    setFirstPattern('');
    setConfirmedPattern('');
    setAnswers(['', '', '']);
    setErrorMsg('');
    setStep('SETUP_CHOICE');
  };

  const activeQuestions = lockConfig?.questions?.length
    ? lockConfig.questions
    : DEFAULT_QUESTIONS;

  return (
    <div className="vault-modal-backdrop" onClick={onClose}>
      <style>{`
        .vault-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 99999;
          background: rgba(2, 6, 23, 0.84);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
        }

        .vault-modal-card {
          width: 100%;
          max-width: 430px;
          max-height: 92vh;
          overflow-y: auto;
          border-radius: 20px;
          padding: 22px 20px;
          background: #0f172a;
          color: #f8fafc;
          border: 1.5px solid rgba(59, 130, 246, 0.55);
          box-shadow: 0 20px 50px rgba(2, 6, 23, 0.7);
          display: flex;
          flex-direction: column;
          gap: 14px;
          box-sizing: border-box;
        }

        .vault-modal-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        .vault-modal-title-row {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .vault-modal-title {
          margin: 0;
          font-size: 17px;
          font-weight: 800;
        }

        .vault-close-btn {
          width: 32px;
          height: 32px;
          border-radius: 9px;
          border: 1px solid rgba(148, 163, 184, 0.3);
          background: rgba(148, 163, 184, 0.12);
          color: #cbd5e1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .vault-sub-text {
          margin: 0;
          font-size: 13px;
          color: #cbd5e1;
          line-height: 1.45;
        }

        .vault-choice-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-top: 4px;
        }

        .vault-choice-btn {
          padding: 18px 12px;
          border-radius: 16px;
          border: 1.5px solid rgba(59, 130, 246, 0.45);
          background: rgba(59, 130, 246, 0.12);
          color: #f8fafc;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          transition: transform 0.15s ease, background 0.15s ease;
        }

        .vault-choice-btn:hover {
          background: rgba(59, 130, 246, 0.24);
          transform: translateY(-2px);
        }

        .vault-choice-label {
          font-size: 15px;
          font-weight: 800;
        }

        .vault-choice-desc {
          font-size: 11.5px;
          color: #94a3b8;
        }

        .vault-field {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .vault-label {
          font-size: 12px;
          font-weight: 700;
          color: #cbd5e1;
        }

        .vault-pin-input {
          width: 100%;
          padding: 12px 14px;
          border-radius: 12px;
          border: 1.5px solid rgba(59, 130, 246, 0.5);
          background: rgba(15, 23, 42, 0.85);
          color: #ffffff;
          font-size: 20px;
          font-weight: 800;
          letter-spacing: 6px;
          text-align: center;
          outline: none;
          box-sizing: border-box;
        }

        .vault-text-input {
          width: 100%;
          padding: 10px 12px;
          border-radius: 11px;
          border: 1px solid rgba(148, 163, 184, 0.35);
          background: rgba(30, 41, 59, 0.85);
          color: #ffffff;
          font-size: 13.5px;
          outline: none;
          box-sizing: border-box;
        }

        .vault-primary-btn {
          width: 100%;
          padding: 12px 16px;
          border-radius: 12px;
          border: none;
          background: #2563eb;
          color: #ffffff;
          font-size: 14px;
          font-weight: 800;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          cursor: pointer;
        }

        .vault-primary-btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .vault-link-btn {
          background: transparent;
          border: none;
          color: #60a5fa;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          padding: 4px;
          align-self: center;
        }

        .vault-error {
          margin: 0;
          font-size: 12.5px;
          font-weight: 700;
          color: #f87171;
          text-align: center;
        }

        /* 3x3 Pattern Pad */
        .vault-pattern-wrap {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        }

        .vault-pattern-hint {
          margin: 0;
          font-size: 12.5px;
          font-weight: 700;
          color: #93c5fd;
        }

        .vault-pattern-svg {
          width: 240px;
          height: 240px;
          border-radius: 18px;
          background: rgba(30, 41, 59, 0.7);
          border: 1px solid rgba(148, 163, 184, 0.25);
          touch-action: none;
          user-select: none;
          cursor: pointer;
        }

        .vault-clear-pad-btn {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 5px 10px;
          border-radius: 8px;
          border: 1px solid rgba(148, 163, 184, 0.3);
          background: rgba(148, 163, 184, 0.12);
          color: #e2e8f0;
          font-size: 11.5px;
          font-weight: 700;
          cursor: pointer;
        }
      `}</style>

      <div className="vault-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="vault-modal-top">
          <div className="vault-modal-title-row">
            <Lock size={18} color="#3b82f6" />
            <h3 className="vault-modal-title">
              {step === 'UNLOCK'
                ? `Unlock to ${actionLabel}`
                : step === 'FORGOT_QUESTIONS'
                ? 'Forgot Password Recovery'
                : 'Set Document Password'}
            </h3>
          </div>
          <button type="button" className="vault-close-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {/* =======================================================
            1. FIRST-TIME SETUP: CHOOSE PIN OR PATTERN
            ======================================================= */}
        {step === 'SETUP_CHOICE' && (
          <>
            <p className="vault-sub-text">
              உங்க Documents-ல இருக்குற Photo, Video, Files-ஐ பாதுகாக்க முதல்ல <strong>PIN</strong> அல்லது <strong>Pattern</strong> செட் பண்ணுங்க:
            </p>

            <div className="vault-choice-grid">
              <button
                type="button"
                className="vault-choice-btn"
                onClick={() => {
                  setSelectedType('PIN');
                  setErrorMsg('');
                  setStep('SETUP_PIN');
                }}
              >
                <KeyRound size={28} color="#3b82f6" />
                <span className="vault-choice-label">PIN</span>
                <span className="vault-choice-desc">4 to 6 Digit Number</span>
              </button>

              <button
                type="button"
                className="vault-choice-btn"
                onClick={() => {
                  setSelectedType('PATTERN');
                  setErrorMsg('');
                  setStep('SETUP_PATTERN');
                }}
              >
                <Grid size={28} color="#3b82f6" />
                <span className="vault-choice-label">Pattern</span>
                <span className="vault-choice-desc">Draw 3x3 Dot Lock</span>
              </button>
            </div>
          </>
        )}

        {/* =======================================================
            2A. SETUP PIN
            ======================================================= */}
        {step === 'SETUP_PIN' && (
          <>
            <p className="vault-sub-text">Set a 4 to 6 digit numeric PIN for all your documents:</p>

            <div className="vault-field">
              <label className="vault-label">Enter New PIN (4–6 digits)</label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                className="vault-pin-input"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                placeholder="••••"
                autoFocus
              />
            </div>

            <div className="vault-field">
              <label className="vault-label">Confirm PIN</label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                className="vault-pin-input"
                value={confirmPinInput}
                onChange={(e) => setConfirmPinInput(e.target.value.replace(/\D/g, ''))}
                placeholder="••••"
              />
            </div>

            {errorMsg && <p className="vault-error">{errorMsg}</p>}

            <button
              type="button"
              className="vault-primary-btn"
              onClick={() => {
                if (!/^\d{4,6}$/.test(pinInput)) {
                  setErrorMsg('Please enter 4 to 6 digits.');
                  return;
                }
                if (pinInput !== confirmPinInput) {
                  setErrorMsg('PINs do not match! Enter the same PIN.');
                  return;
                }
                setErrorMsg('');
                setStep('SETUP_QUESTIONS');
              }}
            >
              <span>Next: Security Questions</span>
              <ArrowRight size={16} />
            </button>

            <button
              type="button"
              className="vault-link-btn"
              onClick={() => setStep('SETUP_CHOICE')}
            >
              Switch to Pattern instead
            </button>
          </>
        )}

        {/* =======================================================
            2B. SETUP PATTERN
            ======================================================= */}
        {step === 'SETUP_PATTERN' && (
          <>
            <PatternPad
              hintText={
                !firstPattern
                  ? 'Step 1: Draw your new Pattern (min 4 dots)'
                  : 'Step 2: Draw the same Pattern again to confirm'
              }
              onComplete={(dots) => {
                if (dots.length < 4) {
                  setErrorMsg('Connect at least 4 dots!');
                  return;
                }
                const encoded = dots.join('-');
                if (!firstPattern) {
                  setFirstPattern(encoded);
                  setErrorMsg('');
                } else if (firstPattern !== encoded) {
                  setErrorMsg('Pattern did not match! Draw again.');
                  setFirstPattern('');
                  setConfirmedPattern('');
                } else {
                  setConfirmedPattern(encoded);
                  setErrorMsg('');
                  setStep('SETUP_QUESTIONS');
                }
              }}
            />

            {errorMsg && <p className="vault-error">{errorMsg}</p>}

            <button
              type="button"
              className="vault-link-btn"
              onClick={() => setStep('SETUP_CHOICE')}
            >
              Switch to PIN instead
            </button>
          </>
        )}

        {/* =======================================================
            3. SETUP 3 SECURITY QUESTIONS (FOR FORGOT PASSWORD)
            ======================================================= */}
        {step === 'SETUP_QUESTIONS' && (
          <form onSubmit={handleCompleteSetup} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <p className="vault-sub-text">
              <ShieldCheck size={15} color="#3b82f6" style={{ verticalAlign: 'middle', marginRight: 5 }} />
              பாஸ்வேர்ட் மறந்துட்டா ரீசெட் பண்றதுக்கு இந்த 3 கேள்விகளுக்கு பதில் கொடுங்க:
            </p>

            {DEFAULT_QUESTIONS.map((qText, idx) => (
              <div key={idx} className="vault-field">
                <label className="vault-label">
                  Q{idx + 1}. {qText}
                </label>
                <input
                  type="text"
                  className="vault-text-input"
                  value={answers[idx]}
                  onChange={(e) => {
                    const copy = [...answers];
                    copy[idx] = e.target.value;
                    setAnswers(copy);
                  }}
                  placeholder="Type your answer..."
                  required
                />
              </div>
            ))}

            {errorMsg && <p className="vault-error">{errorMsg}</p>}

            <button type="submit" className="vault-primary-btn" disabled={submitting}>
              <CheckCircle2 size={16} />
              <span>{submitting ? 'Saving Lock...' : `Save Password & ${actionLabel}`}</span>
            </button>
          </form>
        )}

        {/* =======================================================
            4. UNLOCK SCREEN (PIN OR PATTERN)
            ======================================================= */}
        {step === 'UNLOCK' && (
          <>
            <p className="vault-sub-text">
              {selectedType === 'PATTERN'
                ? `Draw your Pattern to ${actionLabel.toLowerCase()}:`
                : `Enter your PIN to ${actionLabel.toLowerCase()}:`}
            </p>

            {selectedType === 'PIN' ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  verifySecret(pinInput);
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
              >
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  className="vault-pin-input"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="••••"
                  autoFocus
                />

                {errorMsg && <p className="vault-error">{errorMsg}</p>}

                <button
                  type="submit"
                  className="vault-primary-btn"
                  disabled={submitting || pinInput.length < 4}
                >
                  <Lock size={15} />
                  <span>{submitting ? 'Checking...' : `Unlock & ${actionLabel}`}</span>
                </button>
              </form>
            ) : (
              <>
                <PatternPad
                  disabled={submitting}
                  hintText="Draw your saved Pattern"
                  onComplete={(dots) => verifySecret(dots.join('-'))}
                />
                {errorMsg && <p className="vault-error">{errorMsg}</p>}
              </>
            )}

            <button
              type="button"
              className="vault-link-btn"
              onClick={() => {
                setErrorMsg('');
                setForgotAnswers(['', '', '']);
                setStep('FORGOT_QUESTIONS');
              }}
            >
              <HelpCircle size={14} />
              <span>Forgot Password?</span>
            </button>
          </>
        )}

        {/* =======================================================
            5. FORGOT PASSWORD -> SECURITY QUESTIONS -> RESET
            ======================================================= */}
        {step === 'FORGOT_QUESTIONS' && (
          <form onSubmit={handleForgotResetSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <p className="vault-sub-text">
              நீங்க முதல்ல செட் பண்ண Security Questions-க்கு சரியான பதில் கொடுத்தா, புதுசா PIN / Pattern செட் பண்ணிக்கலாம்:
            </p>

            {activeQuestions.map((qText, idx) => (
              <div key={idx} className="vault-field">
                <label className="vault-label">
                  Q{idx + 1}. {qText}
                </label>
                <input
                  type="text"
                  className="vault-text-input"
                  value={forgotAnswers[idx] || ''}
                  onChange={(e) => {
                    const copy = [...forgotAnswers];
                    copy[idx] = e.target.value;
                    setForgotAnswers(copy);
                  }}
                  placeholder="Enter your saved answer..."
                  required
                />
              </div>
            ))}

            {errorMsg && <p className="vault-error">{errorMsg}</p>}

            <button type="submit" className="vault-primary-btn" disabled={submitting}>
              <RotateCcw size={15} />
              <span>{submitting ? 'Verifying...' : 'Verify & Set New Password'}</span>
            </button>

            <button
              type="button"
              className="vault-link-btn"
              onClick={() => {
                setErrorMsg('');
                setStep('UNLOCK');
              }}
            >
              Back to Unlock
            </button>
          </form>
        )}
      </div>
    </div>
  );
}