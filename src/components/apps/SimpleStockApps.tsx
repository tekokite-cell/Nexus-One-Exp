import React from 'react';
import { Mail, MapPin } from 'lucide-react';
import { Locale } from '../../types';

interface SimpleStockAppProps {
  id: 'maps' | 'mail';
  locale: Locale;
}

export const SimpleStockApps: React.FC<SimpleStockAppProps> = ({ id, locale }) => {
  if (id === 'maps') {
    return (
      <div className="animate-app-open relative flex h-full w-full flex-col bg-[#dce4cf] text-[#222] overflow-hidden">
        <div className="z-10 flex items-center gap-2 bg-[#25272b]/95 px-3 py-2 text-white">
          <MapPin className="h-4 w-4 text-[#d93f33]" />
          <span className="text-[12.5px] font-semibold">Mountain View, CA</span>
        </div>
        <svg viewBox="0 0 320 500" className="flex-1 w-full h-full">
          <rect width="320" height="500" fill="#e6eadc" />
          <path d="M-10 120 Q120 90 330 170" fill="none" stroke="#9ac6e3" strokeWidth="26" />
          <path d="M40 0 L120 500" stroke="#f5cb5c" strokeWidth="10" />
          <path d="M0 280 L320 210" stroke="#ffffff" strokeWidth="12" />
          <path d="M210 0 L260 500" stroke="#ffffff" strokeWidth="8" />
          <circle cx="158" cy="242" r="24" fill="#3b82f6" fillOpacity="0.2" />
          <circle cx="158" cy="242" r="8" fill="#2563eb" stroke="#ffffff" strokeWidth="3" />
          <text x="160" y="290" textAnchor="middle" fill="#2b2d30" fontSize="12" fontWeight="700">
            Googleplex · 2010
          </text>
        </svg>
      </div>
    );
  }

  if (id === 'mail') {
    const mails = [
      { from: 'Android Team', subject: 'Bienvenido a tu Nexus One', time: '09:15' },
      { from: 'T-Mobile', subject: 'Plan 3G activo', time: 'Ayer' },
    ];
    return (
      <div className="animate-app-open flex h-full w-full flex-col bg-white text-[#222]">
        <div className="flex items-center gap-2 border-b border-black bg-gradient-to-b from-[#3d4047] to-[#23252a] px-3 py-2.5 text-white">
          <Mail className="h-4 w-4" />
          <span className="text-[13px] font-semibold">
            {locale === 'es' ? 'Correo' : 'Email'}
          </span>
        </div>
        <div className="flex-1 divide-y divide-[#ddd]">
          {mails.map((m) => (
            <div key={m.subject} className="px-3 py-3">
              <div className="flex items-center justify-between">
                <span className="text-[12.5px] font-semibold">{m.from}</span>
                <span className="font-mono-tech text-[10px] text-[#666]">{m.time}</span>
              </div>
              <div className="mt-0.5 text-[12px] text-[#444]">{m.subject}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
};
