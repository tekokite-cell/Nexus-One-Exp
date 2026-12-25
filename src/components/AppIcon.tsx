import React from 'react';
import { AppDefinition } from '../types';

interface AppIconProps {
  app: AppDefinition;
  size?: number;
  className?: string;
}

export const AppIcon: React.FC<AppIconProps> = ({ app, size = 48, className = '' }) => {
  if (app.iconKind === 'image' && app.iconSrc) {
    return (
      <img
        src={app.iconSrc}
        alt=""
        aria-hidden="true"
        width={size}
        height={size}
        draggable={false}
        referrerPolicy="no-referrer"
        className={`object-contain select-none drop-shadow-[0_2px_3px_rgba(0,0,0,0.65)] ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  // Faithful skeuomorphic 2010 Android 2.1 SVG icons for companion stock apps
  const renderSvg = () => {
    switch (app.id) {
      case 'gallery':
        return (
          <svg viewBox="0 0 64 64" width={size} height={size} className="drop-shadow-[0_2px_3px_rgba(0,0,0,0.65)]">
            <defs>
              <linearGradient id="galBg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#9cd159" />
                <stop offset="100%" stopColor="#588f27" />
              </linearGradient>
              <linearGradient id="galSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#265f9e" />
                <stop offset="100%" stopColor="#6eb4e5" />
              </linearGradient>
            </defs>
            <rect x="6" y="12" width="46" height="36" rx="3" transform="rotate(-6 29 30)" fill="#f4f4f2" stroke="#555" strokeWidth="1.5" />
            <rect x="10" y="12" width="46" height="36" rx="3" fill="#ffffff" stroke="#666" strokeWidth="1.5" />
            <rect x="13" y="15" width="40" height="27" fill="url(#galSky)" />
            <circle cx="43" cy="23" r="4.5" fill="#fff2a6" />
            <path d="M13 42 L25 27 L34 36 L41 29 L53 42 Z" fill="url(#galBg)" />
            <path d="M13 42 L22 33 L31 42 Z" fill="#3f6e18" />
          </svg>
        );
      case 'clock':
        return (
          <svg viewBox="0 0 64 64" width={size} height={size} className="drop-shadow-[0_2px_3px_rgba(0,0,0,0.65)]">
            <defs>
              <radialGradient id="clkRim" cx="50%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#e5e8ec" />
                <stop offset="70%" stopColor="#7a8088" />
                <stop offset="100%" stopColor="#35383d" />
              </radialGradient>
              <radialGradient id="clkFace" cx="50%" cy="40%" r="65%">
                <stop offset="0%" stopColor="#2c3035" />
                <stop offset="100%" stopColor="#101214" />
              </radialGradient>
            </defs>
            <circle cx="32" cy="32" r="25" fill="url(#clkRim)" stroke="#1c1e21" strokeWidth="1.5" />
            <circle cx="32" cy="32" r="20" fill="url(#clkFace)" />
            <circle cx="32" cy="16" r="1.5" fill="#d0d4d8" />
            <circle cx="48" cy="32" r="1.5" fill="#d0d4d8" />
            <circle cx="32" cy="48" r="1.5" fill="#d0d4d8" />
            <circle cx="16" cy="32" r="1.5" fill="#d0d4d8" />
            <line x1="32" y1="32" x2="32" y2="20" stroke="#f0f2f4" strokeWidth="2.8" strokeLinecap="round" />
            <line x1="32" y1="32" x2="43" y2="32" stroke="#f0f2f4" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="32" y1="32" x2="23" y2="41" stroke="#a4c639" strokeWidth="1.4" strokeLinecap="round" />
            <circle cx="32" cy="32" r="2.8" fill="#a4c639" />
          </svg>
        );
      case 'settings':
        return (
          <svg viewBox="0 0 64 64" width={size} height={size} className="drop-shadow-[0_2px_3px_rgba(0,0,0,0.65)]">
            <defs>
              <linearGradient id="setBg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#858b94" />
                <stop offset="100%" stopColor="#3c4046" />
              </linearGradient>
              <linearGradient id="setGear" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f1f3f5" />
                <stop offset="100%" stopColor="#9aa1aa" />
              </linearGradient>
            </defs>
            <rect x="8" y="8" width="48" height="48" rx="8" fill="url(#setBg)" stroke="#23262b" strokeWidth="1.5" />
            <g transform="translate(32,32)">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <rect
                  key={deg}
                  x="-3.5"
                  y="-19"
                  width="7"
                  height="8"
                  rx="1.5"
                  transform={`rotate(${deg})`}
                  fill="url(#setGear)"
                />
              ))}
              <circle r="13.5" fill="url(#setGear)" />
              <circle r="6" fill="#2c3036" stroke="#a0a7b0" strokeWidth="1.2" />
            </g>
          </svg>
        );
      case 'market':
        return (
          <svg viewBox="0 0 64 64" width={size} height={size} className="drop-shadow-[0_2px_3px_rgba(0,0,0,0.65)]">
            <defs>
              <linearGradient id="mktBag" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#b9d643" />
                <stop offset="100%" stopColor="#6a8f1f" />
              </linearGradient>
            </defs>
            <path d="M22 20 C22 10 42 10 42 20" fill="none" stroke="#c8ced4" strokeWidth="4" strokeLinecap="round" />
            <path d="M12 20 L52 20 L50 54 L14 54 Z" fill="url(#mktBag)" stroke="#486114" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M25 36 A7 7 0 0 1 39 36 L39 42 L25 42 Z" fill="#ffffff" opacity="0.92" />
            <circle cx="29" cy="36.5" r="1.2" fill="#6a8f1f" />
            <circle cx="35" cy="36.5" r="1.2" fill="#6a8f1f" />
            <line x1="27" y1="30" x2="25" y2="27" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="37" y1="30" x2="39" y2="27" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        );
      case 'maps':
        return (
          <svg viewBox="0 0 64 64" width={size} height={size} className="drop-shadow-[0_2px_3px_rgba(0,0,0,0.65)]">
            <rect x="8" y="8" width="48" height="48" rx="6" fill="#d9e5ce" stroke="#455046" strokeWidth="1.5" />
            <path d="M8 22 L56 16 L56 26 L8 32 Z" fill="#66a7d4" opacity="0.7" />
            <path d="M18 8 L28 56" stroke="#f0c24b" strokeWidth="6" />
            <path d="M8 40 L56 34" stroke="#ffffff" strokeWidth="5" />
            <path d="M40 8 C32 8 28 14 28 21 C28 31 40 45 40 45 C40 45 52 31 52 21 C52 14 48 8 40 8 Z" fill="#d93f33" stroke="#7d1f18" strokeWidth="1.5" />
            <circle cx="40" cy="20" r="4.5" fill="#4f120e" />
          </svg>
        );
      case 'mail':
        return (
          <svg viewBox="0 0 64 64" width={size} height={size} className="drop-shadow-[0_2px_3px_rgba(0,0,0,0.65)]">
            <defs>
              <linearGradient id="mailEnv" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fff8dc" />
                <stop offset="100%" stopColor="#d9c68d" />
              </linearGradient>
            </defs>
            <rect x="7" y="14" width="50" height="36" rx="4" fill="url(#mailEnv)" stroke="#6e5e32" strokeWidth="1.5" />
            <path d="M9 16 L32 34 L55 16" fill="none" stroke="#8b7640" strokeWidth="2.2" />
            <path d="M9 48 L25 31 M55 48 L39 31" stroke="#b39c5f" strokeWidth="1.5" />
            <circle cx="47" cy="40" r="10" fill="#a4c639" stroke="#4d6115" strokeWidth="1.2" />
            <text x="47" y="44" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700">@</text>
          </svg>
        );
      case 'music':
      default:
        return (
          <svg viewBox="0 0 64 64" width={size} height={size} className="drop-shadow-[0_2px_3px_rgba(0,0,0,0.65)]">
            <defs>
              <linearGradient id="musBg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#5cc4e8" />
                <stop offset="100%" stopColor="#1e6c99" />
              </linearGradient>
            </defs>
            <rect x="8" y="8" width="48" height="48" rx="8" fill="url(#musBg)" stroke="#144461" strokeWidth="1.5" />
            <circle cx="24" cy="42" r="6" fill="#fff" />
            <circle cx="42" cy="38" r="6" fill="#fff" />
            <path d="M29 42 L29 20 L47 16 L47 38" fill="none" stroke="#fff" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="29" y1="26" x2="47" y2="22" stroke="#fff" strokeWidth="3" />
          </svg>
        );
    }
  };

  return <span className={`inline-flex items-center justify-center shrink-0 ${className}`}>{renderSvg()}</span>;
};
