import React, { useState, useEffect } from 'react';

export default function SplashScreen({ children }) {
  const [stage, setStage] = useState('visible'); // 'visible' | 'fading' | 'done'

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      setStage('fading');
    }, 1500);

    const doneTimer = setTimeout(() => {
      setStage('done');
    }, 1950);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  return (
    <>
      {stage !== 'done' && (
        <div
          className={`pa-splash-overlay ${stage === 'fading' ? 'pa-splash-fade' : ''}`}
          role="status"
          aria-label="Loading PulseAlpha"
        >
          <style>{`
            .pa-splash-overlay {
              position: fixed;
              inset: 0;
              z-index: 99999;
              background: radial-gradient(circle at center, #140c24 0%, #070913 75%);
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              gap: 22px;
              opacity: 1;
              transition: opacity 0.45s ease-out, transform 0.45s ease-out;
            }

            .pa-splash-overlay.pa-splash-fade {
              opacity: 0;
              transform: scale(1.03);
              pointer-events: none;
            }

            .pa-splash-logo-ring {
              width: 190px;
              height: 190px;
              border-radius: 50%;
              padding: 4px;
              background: linear-gradient(135deg, #3b82f6, #a855f7, #ec4899);
              box-shadow:
                0 0 35px rgba(168, 85, 247, 0.55),
                0 0 70px rgba(236, 72, 153, 0.3);
              display: flex;
              align-items: center;
              justify-content: center;
              overflow: hidden;
              animation: paLogoPop 0.65s cubic-bezier(0.22, 1, 0.36, 1) forwards;
            }

            .pa-splash-logo-img {
              width: 100%;
              height: 100%;
              object-fit: cover;
              border-radius: 50%;
              transform: scale(1.08);
              background: #070913;
            }

            .pa-splash-loader-bar {
              width: 140px;
              height: 4px;
              border-radius: 999px;
              background: rgba(255, 255, 255, 0.12);
              overflow: hidden;
            }

            .pa-splash-loader-fill {
              width: 100%;
              height: 100%;
              background: linear-gradient(90deg, #3b82f6, #ec4899);
              transform-origin: left;
              animation: paBarFill 1.5s ease-in-out forwards;
            }

            @keyframes paLogoPop {
              0% {
                opacity: 0;
                transform: scale(0.78);
              }
              100% {
                opacity: 1;
                transform: scale(1);
              }
            }

            @keyframes paBarFill {
              0% {
                transform: scaleX(0);
              }
              100% {
                transform: scaleX(1);
              }
            }

            @media (max-width: 640px) {
              .pa-splash-logo-ring {
                width: 165px;
                height: 165px;
              }
            }
          `}</style>

          <div className="pa-splash-logo-ring">
            <img src="/logo.png" alt="PulseAlpha Logo" className="pa-splash-logo-img" />
          </div>

          <div className="pa-splash-loader-bar">
            <div className="pa-splash-loader-fill" />
          </div>
        </div>
      )}

      {children}
    </>
  );
}