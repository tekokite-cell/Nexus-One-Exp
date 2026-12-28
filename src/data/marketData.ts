import { AppId, Locale } from '../types';
import { APPS } from './nexusData';

export type MarketCategoryId =
  | 'comics'
  | 'communication'
  | 'entertainment'
  | 'finance'
  | 'health'
  | 'lifestyle'
  | 'multimedia'
  | 'tools'
  | 'travel';

export interface MarketCategory {
  id: MarketCategoryId;
  label: Record<Locale, string>;
}

export interface MarketAppEntry {
  id: AppId;
  name: Record<Locale, string>;
  developer: string;
  developerWebsite: string;
  developerEmail: string;
  category: MarketCategoryId;
  rating: number;
  ratingsCount: number;
  downloads: string;
  version: string;
  sizeMb: string;
  tagline: Record<Locale, string>;
  description: Record<Locale, string>;
  featured?: boolean;
  iconSrc?: string;
  iconKind: 'image' | 'svg';
}

function getAppMeta(id: AppId) {
  return APPS.find((app) => app.id === id);
}

export const MARKET_CATEGORIES: MarketCategory[] = [
  { id: 'comics', label: { es: 'Comics', en: 'Comics' } },
  { id: 'communication', label: { es: 'Communication', en: 'Communication' } },
  { id: 'entertainment', label: { es: 'Entertainment', en: 'Entertainment' } },
  { id: 'finance', label: { es: 'Finance', en: 'Finance' } },
  { id: 'health', label: { es: 'Health', en: 'Health' } },
  { id: 'lifestyle', label: { es: 'Lifestyle', en: 'Lifestyle' } },
  { id: 'multimedia', label: { es: 'Multimedia', en: 'Multimedia' } },
  { id: 'tools', label: { es: 'Tools', en: 'Tools' } },
  { id: 'travel', label: { es: 'Travel', en: 'Travel' } },
];

const RAW_MARKET_ENTRIES: Array<Omit<MarketAppEntry, 'name' | 'iconSrc' | 'iconKind'>> = [
  {
    id: 'browser',
    developer: 'Android Open Source',
    developerWebsite: 'https://developer.android.example/browser',
    developerEmail: 'support@android.example',
    category: 'communication',
    rating: 4,
    ratingsCount: 412,
    downloads: '250,000 - 1,000,000',
    version: '2.1.0',
    sizeMb: '1.8 MB',
    tagline: {
      es: 'Explora la web móvil desde tu Nexus One.',
      en: 'Browse the mobile web from your Nexus One.',
    },
    description: {
      es: 'Navegador web preinstalado con soporte para pestañas, marcadores y vista rápida en pantalla WVGA.',
      en: 'Preinstalled web browser with fast page navigation, bookmarks, and crisp WVGA rendering.',
    },
    featured: true,
  },
  {
    id: 'music',
    developer: 'Android Open Source',
    developerWebsite: 'https://developer.android.example/music',
    developerEmail: 'audio@android.example',
    category: 'multimedia',
    rating: 4,
    ratingsCount: 285,
    downloads: '250,000 - 1,000,000',
    version: '2.1.0',
    sizeMb: '1.4 MB',
    tagline: {
      es: 'Tu banda sonora para una tarde tranquila.',
      en: 'Your soundtrack for a quiet afternoon.',
    },
    description: {
      es: 'Reproductor de música clásico de Android 2.1 con vistas por artistas, álbumes, canciones y listas de reproducción.',
      en: 'Classic Android 2.1 music player organized by artists, albums, songs, and playlists.',
    },
    featured: true,
  },
  {
    id: 'maps',
    developer: 'Google Inc.',
    developerWebsite: 'https://maps.google.example',
    developerEmail: 'maps-support@android.example',
    category: 'travel',
    rating: 5,
    ratingsCount: 640,
    downloads: '500,000 - 1,000,000',
    version: '3.4.0',
    sizeMb: '3.1 MB',
    tagline: {
      es: 'Ubica calles y puntos clave al instante.',
      en: 'Locate streets and landmarks in an instant.',
    },
    description: {
      es: 'Consulta mapas vectoriales y tu ubicación aproximada con el módulo GPS integrado.',
      en: 'View street maps and your approximate location with the built-in GPS module.',
    },
    featured: true,
  },
  {
    id: 'messaging',
    developer: 'Android Open Source',
    developerWebsite: 'https://developer.android.example/messaging',
    developerEmail: 'support@android.example',
    category: 'communication',
    rating: 4,
    ratingsCount: 194,
    downloads: '250,000 - 1,000,000',
    version: '2.1.0',
    sizeMb: '0.9 MB',
    tagline: {
      es: 'Conversaciones SMS rápidas y organizadas.',
      en: 'Fast, threaded SMS conversations.',
    },
    description: {
      es: 'Envía y recibe mensajes de texto en hilos organizados con aviso luminoso en el trackball.',
      en: 'Send and receive text messages in clean threads with trackball alert notifications.',
    },
    featured: true,
  },
  {
    id: 'phone',
    developer: 'HTC & Android Team',
    developerWebsite: 'https://developer.android.example/phone',
    developerEmail: 'support@android.example',
    category: 'communication',
    rating: 5,
    ratingsCount: 518,
    downloads: '500,000 - 1,000,000',
    version: '2.1.0',
    sizeMb: '1.2 MB',
    tagline: {
      es: 'Marcador clásico y registro de llamadas.',
      en: 'Classic dialer and call log.',
    },
    description: {
      es: 'Realiza llamadas de voz, revisa el registro reciente y accede a tus contactos favoritos.',
      en: 'Place voice calls, review recent call logs, and reach your favorite contacts.',
    },
  },
  {
    id: 'contacts',
    developer: 'HTC & Android Team',
    developerWebsite: 'https://developer.android.example/contacts',
    developerEmail: 'support@android.example',
    category: 'communication',
    rating: 4,
    ratingsCount: 156,
    downloads: '250,000 - 1,000,000',
    version: '2.1.0',
    sizeMb: '0.8 MB',
    tagline: {
      es: 'Toda tu agenda sincronizada en un lugar.',
      en: 'Your entire address book in one place.',
    },
    description: {
      es: 'Administra números, correos y favoritos de forma rápida desde tu Nexus One.',
      en: 'Manage phone numbers, emails, and favorites effortlessly on your Nexus One.',
    },
  },
  {
    id: 'mail',
    developer: 'Android Open Source',
    developerWebsite: 'https://developer.android.example/email',
    developerEmail: 'support@android.example',
    category: 'communication',
    rating: 4,
    ratingsCount: 112,
    downloads: '250,000 - 1,000,000',
    version: '2.1.0',
    sizeMb: '1.1 MB',
    tagline: {
      es: 'Bandeja de entrada ligera y directa.',
      en: 'Lightweight, straightforward inbox.',
    },
    description: {
      es: 'Consulta tus correos electrónicos y avisos del operador sin salir de la pantalla principal.',
      en: 'Check your email messages and carrier alerts right from your device.',
    },
  },
  {
    id: 'gallery',
    developer: 'Android Open Source',
    developerWebsite: 'https://developer.android.example/wallpapers',
    developerEmail: 'support@android.example',
    category: 'multimedia',
    rating: 5,
    ratingsCount: 230,
    downloads: '250,000 - 1,000,000',
    version: '2.1.0',
    sizeMb: '2.4 MB',
    tagline: {
      es: 'Álbumes en 3D y fondos animados.',
      en: '3D albums and live wallpapers.',
    },
    description: {
      es: 'Explora tus fotos y aplica los fondos animados clásicos de Nexus One: Nexus, Hierba y Vúmetro.',
      en: 'Browse your photos and apply the classic Nexus One live wallpapers: Nexus, Grass, and VU Meter.',
    },
  },
  {
    id: 'clock',
    developer: 'Android Open Source',
    developerWebsite: 'https://developer.android.example/clock',
    developerEmail: 'support@android.example',
    category: 'tools',
    rating: 4,
    ratingsCount: 120,
    downloads: '250,000 - 1,000,000',
    version: '1.0.0',
    sizeMb: '0.7 MB',
    tagline: {
      es: 'Reloj de escritorio y alarmas configurables.',
      en: 'Desk clock and configurable alarms.',
    },
    description: {
      es: 'Convierte tu Nexus One en un reloj de escritorio con accesos directos y tonos de alarma clásicos.',
      en: 'Turn your Nexus One into a desk clock with quick shortcuts and classic alarm tones.',
    },
  },
  {
    id: 'settings',
    developer: 'HTC & Android Team',
    developerWebsite: 'https://developer.android.example/settings',
    developerEmail: 'support@android.example',
    category: 'tools',
    rating: 4,
    ratingsCount: 175,
    downloads: '500,000 - 1,000,000',
    version: '2.1.0',
    sizeMb: '1.5 MB',
    tagline: {
      es: 'Control total de red, sonido y seguridad.',
      en: 'Full control over wireless, sound, and security.',
    },
    description: {
      es: 'Configura Wi-Fi, Bluetooth, pantalla, fecha y hora, y el patrón de desbloqueo de Android 2.1.',
      en: 'Configure Wi-Fi, Bluetooth, display, date and time, and the Android 2.1 unlock pattern.',
    },
  },
  {
    id: 'search',
    developer: 'Google Inc.',
    developerWebsite: 'https://www.google.example',
    developerEmail: 'search-support@android.example',
    category: 'tools',
    rating: 5,
    ratingsCount: 389,
    downloads: '500,000 - 1,000,000',
    version: '2.1.0',
    sizeMb: '1.0 MB',
    tagline: {
      es: 'Encuentra aplicaciones y contactos rápido.',
      en: 'Find apps and contacts fast.',
    },
    description: {
      es: 'Búsqueda universal de Google integrada con el botón capacitivo de lupa del Nexus One.',
      en: 'Universal Google search wired directly to the Nexus One capacitive search key.',
    },
  },
];

// Only expose apps that actually exist in the preinstalled APPS registry.
export const MARKET_APPS: MarketAppEntry[] = RAW_MARKET_ENTRIES.flatMap((entry) => {
  const appMeta = getAppMeta(entry.id);
  if (!appMeta) return [];
  return [
    {
      ...entry,
      name: appMeta.label,
      iconSrc: appMeta.iconSrc,
      iconKind: appMeta.iconKind,
    },
  ];
});

export function getMarketAppsByCategory<T extends { category: string }>(
  apps: T[],
  categoryId: string
): T[] {
  return apps.filter((app) => app.category === categoryId);
}

export function buildMarketCategorySummary<
  T extends { category: string; name: Record<Locale, string> }
>(apps: T[], categoryId: string, locale: Locale): string {
  const matches = getMarketAppsByCategory(apps, categoryId);
  return matches.map((app) => app.name[locale]).join(', ');
}
