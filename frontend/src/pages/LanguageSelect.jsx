import React, { useState } from 'react';
import { Globe, Check, ArrowRight, Sun, Moon } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { TRANSLATIONS } from '../utils/translations';
import '../styles/LanguageSelect.css';

const MAJOR_INDIAN_LANGUAGES = [
  { code: 'en', native: 'English', region: 'All India' },
  { code: 'hi', native: 'हिन्दी', region: 'Hindi • North & Central India' },
  { code: 'ta', native: 'தமிழ்', region: 'Tamil • Tamil Nadu & Puducherry' },
  { code: 'te', native: 'తెలుగు', region: 'Telugu • Andhra Pradesh & Telangana' },
  { code: 'kn', native: 'ಕನ್ನಡ', region: 'Kannada • Karnataka' },
  { code: 'ml', native: 'മലയാളം', region: 'Malayalam • Kerala' },
  { code: 'bn', native: 'বাংলা', region: 'Bengali • West Bengal & Tripura' },
  { code: 'mr', native: 'मराठी', region: 'Marathi • Maharashtra & Goa' },
  { code: 'gu', native: 'ગુજરાતી', region: 'Gujarati • Gujarat' },
  { code: 'pa', native: 'ਪੰਜਾਬੀ', region: 'Punjabi • Punjab & Delhi' },
  { code: 'or', native: 'ଓଡ଼ିଆ', region: 'Odia • Odisha' },
  { code: 'as', native: 'অসমীয়া', region: 'Assamese • Assam' },
  { code: 'ur', native: 'اردو', region: 'Urdu • Pan-India' },
];

export default function LanguageSelect({ onComplete }) {
  const { preferredLang, selectLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [selected, setSelected] = useState(preferredLang || 'en');

  const activeLabels = TRANSLATIONS[selected] || TRANSLATIONS.en;

  const handleContinue = () => {
    selectLanguage(selected);
    onComplete();
  };

  return (
    <div className="lang-wrapper">
      <div className="lang-card">
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '6px' }}>
          <button
            type="button"
            className="btn-secondary"
            style={{ padding: '6px 10px', fontSize: '12px' }}
            onClick={toggleTheme}
          >
            {theme === 'dark' ? <Sun size={14} color="#facc15" /> : <Moon size={14} />}
            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
        </div>

        <div className="lang-header">
          <div className="lang-badge">
            <Globe size={15} />
            <span>PulseAlpha • India Languages</span>
          </div>
          <h1 className="lang-title">{activeLabels.chooseLanguage}</h1>
          <p className="lang-sub">{activeLabels.chooseLangSub}</p>
        </div>

        <div className="lang-options-grid">
          {MAJOR_INDIAN_LANGUAGES.map((item) => {
            const isSelected = selected === item.code;
            return (
              <button
                key={item.code}
                type="button"
                className={`lang-option-btn ${isSelected ? 'selected' : ''}`}
                onClick={() => setSelected(item.code)}
              >
                <div>
                  <div className="lang-name">{item.native}</div>
                  <div className="lang-desc">{item.region}</div>
                </div>

                {isSelected && (
                  <div className="lang-check">
                    <Check size={14} strokeWidth={3} />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="btn-primary"
          style={{ width: '100%', padding: '13px' }}
          onClick={handleContinue}
        >
          <span>{activeLabels.continueBtn}</span>
          <ArrowRight size={17} />
        </button>
      </div>
    </div>
  );
}