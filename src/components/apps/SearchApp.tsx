import React, { useState } from 'react';
import { AppId, Contact, Locale } from '../../types';
import { APPS } from '../../data/nexusData';
import { filterByQuery } from '../../utils/nexusLogic';
import { AppIcon } from '../AppIcon';

interface SearchAppProps {
  locale: Locale;
  contacts: Contact[];
  onOpenApp: (id: AppId) => void;
  onCall: (phone: string) => void;
}

export const SearchApp: React.FC<SearchAppProps> = ({ locale, contacts, onOpenApp, onCall }) => {
  const [query, setQuery] = useState('');

  const matchingApps = filterByQuery(APPS, query, (a) => `${a.label.es} ${a.label.en}`);
  const matchingContacts = filterByQuery(contacts, query, (c) => `${c.name} ${c.organization}`);

  return (
    <div className="animate-app-open flex h-full w-full flex-col bg-[#141518] text-white">
      <div className="border-b border-white/15 bg-gradient-to-b from-[#d8dce2] to-[#b2b7bf] p-2">
        <div className="flex items-center gap-2 rounded-[4px] border border-[#6e737b] bg-white px-2 py-1.5">
          <img
            src="/assets/aistudio/imagen_4cd3343c.png"
            alt="Google"
            width={20}
            height={20}
            className="h-5 w-5 object-contain"
          />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={locale === 'es' ? 'Búsqueda rápida...' : 'Quick Search Box...'}
            className="w-full bg-transparent text-[12.5px] text-[#1c1e21] placeholder-[#70757c] focus:outline-none"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-white/10">
        <div className="bg-[#23252a] px-3 py-1 text-[10.5px] font-semibold text-[#c2f25c]">
          {locale === 'es' ? 'Aplicaciones' : 'Apps'}
        </div>
        {matchingApps.slice(0, 5).map((app) => (
          <button
            key={app.id}
            type="button"
            onClick={() => onOpenApp(app.id)}
            className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-white/10"
          >
            <AppIcon app={app} size={28} />
            <span className="text-[12.5px]">{app.label[locale]}</span>
          </button>
        ))}

        <div className="bg-[#23252a] px-3 py-1 text-[10.5px] font-semibold text-[#c2f25c]">
          {locale === 'es' ? 'Contactos' : 'Contacts'}
        </div>
        {matchingContacts.length === 0 ? (
          <div className="px-3 py-3 text-[11.5px] text-white/45">
            {locale === 'es' ? 'Sin coincidencias' : 'No matching contacts'}
          </div>
        ) : (
          matchingContacts.slice(0, 4).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onCall(c.phone)}
              className="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-white/10"
            >
              <div>
                <div className="text-[12.5px] font-medium">{c.name}</div>
                <div className="font-mono-tech text-[10.5px] text-white/55">{c.phone}</div>
              </div>
              <span className="text-[10.5px] text-[#9ee046]">
                {locale === 'es' ? 'Llamar' : 'Call'}
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  );
};
