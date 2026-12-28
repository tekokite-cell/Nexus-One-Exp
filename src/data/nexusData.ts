import {
  AlarmToneConfig,
  AppDefinition,
  CallLogEntry,
  Contact,
  DeviceStateSettings,
  MessageThread,
  NotificationItem,
  SoundKey,
  WallpaperConfig,
} from '../types';

export const NEXUS_FRAME_SRC = '/assets/aistudio/Nexus_One_e219fb9d.png';
export const NEXUS_DRAWER_ICON_SRC = '/assets/aistudio/imagen_ff709774.png';

export const PHONE_ASSETS = {
  contactAvatar: '/assets/aistudio/Captura_de_pantalla_2026-12-23_163752_b8c1157c.png',
  tabPhone: '/assets/aistudio/Captura_de_pantalla_2026-12-23_163807_d9ca0dea.png',
  tabLog: '/assets/aistudio/Captura_de_pantalla_2026-12-23_163814_fb3b9d11.png',
  tabContacts: '/assets/aistudio/Captura_de_pantalla_2026-12-23_163818_5029b64e.png',
  tabFavorites: '/assets/aistudio/Captura_de_pantalla_2026-12-23_163824_49425118.png',
  callGreen: '/assets/aistudio/Captura_de_pantalla_2026-12-23_163839_9674abfb.png',
  activeAvatar: '/assets/aistudio/Captura_de_pantalla_2026-12-23_163907_9a3d333c.png',
  addCall: '/assets/aistudio/Captura_de_pantalla_2026-12-23_163922_72802b30.png',
  endCall: '/assets/aistudio/Captura_de_pantalla_2026-12-23_163925_594bc7c2.png',
  keypad: '/assets/aistudio/Captura_de_pantalla_2026-12-23_163929_51258e0a.png',
};

export const LOCK_ASSETS = {
  unlock: '/assets/aistudio/Captura_de_pantalla_2026-12-23_174442_1622d61f.png',
  sound: '/assets/aistudio/Captura_de_pantalla_2026-12-23_174447_609533a8.png',
  emergencyCross: '/assets/aistudio/Captura_de_pantalla_2026-12-23_211641_72d752b9.png',
};

export const LAUNCHER_ASSETS = {
  drawerIdle: '/assets/aistudio/Captura_de_pantalla_2026-12-23_195958_ba4313a5.png',
  drawerPressed: '/assets/aistudio/Captura_de_pantalla_2026-12-23_200009_7041f2b4.png',
  homeIdle: '/assets/aistudio/Captura_de_pantalla_2026-12-23_200018_0d74117c.png',
  homePressed: '/assets/aistudio/Captura_de_pantalla_2026-12-23_200025_44d50f42.png',
};

export const CLOCK_ASSETS = {
  alarm: '/assets/aistudio/Captura_de_pantalla_2026-12-23_205037_2341d833.png',
  gallery: '/assets/aistudio/Captura_de_pantalla_2026-12-23_205046_930c1cd4.png',
  music: '/assets/aistudio/Captura_de_pantalla_2026-12-23_205050_89adbdc0.png',
  home: '/assets/aistudio/Captura_de_pantalla_2026-12-23_205053_7a26b8e8.png',
  dim: '/assets/aistudio/Captura_de_pantalla_2026-12-23_205103_dcf1f03d.png',
};

export const STATUS_BAR_ASSETS = {
  sprite: '/assets/aistudio/Screenshot_20261224_085924_Chrome_accf284a.png',
  width: 3062,
  height: 685,
  regions: {
    data3g: { x: 0, y: 0, w: 705, h: 685 },
    signal: { x: 822, y: 0, w: 675, h: 685 },
    battery: { x: 1623, y: 88, w: 692, h: 502 },
    alarm: { x: 2481, y: 5, w: 581, h: 680 },
  },
};

export const MUSIC_ASSETS = {
  artists: '/assets/aistudio/Screenshot_20261224_082633_Chrome_67d2cb25.png',
  albums: '/assets/aistudio/Screenshot_20261224_082913_Chrome_bb790e83.png',
  songs: '/assets/aistudio/Screenshot_20261224_083244_Chrome_b11cf97d.png',
  playlists: '/assets/aistudio/Screenshot_20261224_084059_Chrome_538f94d7.png',
};

export const MARKET_ASSETS = {
  bagIcon: '/assets/aistudio/imagen_b1afaefa.png',
  searchIcon: '/assets/aistudio/Screenshot_20261225_010036_Chrome_af4c87dc.png',
};

export const MAIL_ASSETS = {
  reply: '/assets/aistudio/Screenshot_20261225_031907_Chrome_869f0969.png',
  replyAll: '/assets/aistudio/Screenshot_20261225_031926_Chrome_041f867a.png',
  forward: '/assets/aistudio/Screenshot_20261225_031941_Chrome_317388d3.png',
};

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationSec: number;
  src: string;
  recentlyAdded?: boolean;
}

export const MUSIC_TRACKS: MusicTrack[] = [
  {
    id: 'tr1',
    title: 'Horizon Tune 2008',
    artist: 'Nexus Sound Lab',
    album: 'Nexus Eclair OST',
    durationSec: 26,
    src: '/assets/aistudio/samsung_tune_2008_f8bfafca.mp3',
    recentlyAdded: true,
  },
  {
    id: 'tr2',
    title: 'Argon Pulse',
    artist: 'Eclair Audio Lab',
    album: 'Eclair Elements',
    durationSec: 6,
    src: '/assets/aistudio/Alarms_Argon_dfdd2596.mp3',
    recentlyAdded: true,
  },
  {
    id: 'tr3',
    title: 'Barium Morning',
    artist: 'Eclair Audio Lab',
    album: 'Eclair Elements',
    durationSec: 5,
    src: '/assets/aistudio/Alarms_Barium_719e406c.mp3',
    recentlyAdded: true,
  },
  {
    id: 'tr4',
    title: 'Carbon Loop',
    artist: 'Eclair Audio Lab',
    album: 'Eclair Elements',
    durationSec: 5,
    src: '/assets/aistudio/Alarms_Carbon_4880a017.mp3',
  },
  {
    id: 'tr5',
    title: 'Helium Drift',
    artist: 'Eclair Audio Lab',
    album: 'Eclair Elements',
    durationSec: 4,
    src: '/assets/aistudio/Alarms_Helium_04787059.mp3',
  },
  {
    id: 'tr6',
    title: 'Adara Chime',
    artist: 'Nexus Sound Lab',
    album: 'System Signals',
    durationSec: 2,
    src: '/assets/aistudio/Notifications_Adara_c0e3ad8c.mp3',
    recentlyAdded: true,
  },
];

// Exact pixel cutout derived from Nexus_One_e219fb9d.png (454 x 903)
export const FRAME_GEOMETRY = {
  imageWidth: 454,
  imageHeight: 903,
  screen: {
    leftPct: (40 / 454) * 100,   // 8.81%
    topPct: (102 / 903) * 100,   // 11.30%
    widthPct: (375 / 454) * 100, // 82.60%
    heightPct: (623 / 903) * 100, // 68.99%
  },
  capacitiveRowTopPct: (736 / 903) * 100,
  capacitiveRowHeightPct: (34 / 903) * 100,
  buttons: {
    back: { centerXPct: (85.5 / 454) * 100 },
    menu: { centerXPct: (179 / 454) * 100 },
    home: { centerXPct: (272.5 / 454) * 100 },
    search: { centerXPct: (365.5 / 454) * 100 },
  },
  trackball: {
    centerXPct: 50,
    centerYPct: (832 / 903) * 100,
    sizePct: (44 / 454) * 100,
  },
};

export const WALLPAPERS: WallpaperConfig[] = [
  {
    id: 'nexus',
    name: { es: 'Nexus', en: 'Nexus' },
    subtitle: {
      es: 'Fondo animado · Bucle continuo',
      en: 'Animated live wallpaper · Seamless loop',
    },
    src: '/assets/aistudio/nexus_live_poster.jpg',
    videoSrc: '/assets/aistudio/nexus_live_boomerang.mp4',
    naturalWidth: 450,
    naturalHeight: 636,
    zoom: 1.55,
    liveEffect: 'nexus',
    accentHex: '#7fb800',
  },
  {
    id: 'grass',
    name: { es: 'Hierba', en: 'Grass' },
    subtitle: { es: 'Cielo nocturno parallax 960×800', en: 'Night sky parallax 960×800' },
    src: '/assets/aistudio/imagen_d195d5ea.png',
    naturalWidth: 960,
    naturalHeight: 800,
    liveEffect: 'grass',
    accentHex: '#4b8fe2',
  },
  {
    id: 'vumeter',
    name: { es: 'Vúmetro', en: 'VU Meter' },
    subtitle: { es: 'Medidor analógico reactivo al audio', en: 'Audio-reactive analog needle' },
    src: '/assets/aistudio/imagen_1090cf69.png',
    naturalWidth: 1000,
    naturalHeight: 655,
    liveEffect: 'vumeter',
    accentHex: '#d4a64a',
  },
];

export const APPS: AppDefinition[] = [
  {
    id: 'phone',
    label: { es: 'Teléfono', en: 'Phone' },
    iconSrc: '/assets/aistudio/imagen_8d320678.png',
    iconKind: 'image',
    accentColor: '#3b73c5',
    showInDrawer: true,
  },
  {
    id: 'contacts',
    label: { es: 'Contactos', en: 'Contacts' },
    iconSrc: '/assets/aistudio/imagen_439621ef.png',
    iconKind: 'image',
    accentColor: '#7fb800',
    showInDrawer: true,
  },
  {
    id: 'messaging',
    label: { es: 'Mensajes', en: 'Messaging' },
    iconSrc: '/assets/aistudio/imagen_04ad0f27.png',
    iconKind: 'image',
    accentColor: '#84b838',
    showInDrawer: true,
  },
  {
    id: 'browser',
    label: { es: 'Navegador', en: 'Browser' },
    iconSrc: '/assets/aistudio/imagen_460f754e.png',
    iconKind: 'image',
    accentColor: '#2d5fb3',
    showInDrawer: true,
  },
  {
    id: 'search',
    label: { es: 'Google', en: 'Google' },
    iconSrc: '/assets/aistudio/imagen_4cd3343c.png',
    iconKind: 'image',
    accentColor: '#2b66d9',
    showInDrawer: true,
  },
  {
    id: 'gallery',
    label: { es: 'Galería', en: 'Gallery' },
    iconSrc: '/assets/aistudio/Android-gallery_ecdd5eb3.webp',
    iconKind: 'image',
    accentColor: '#d49a1a',
    showInDrawer: true,
  },
  {
    id: 'clock',
    label: { es: 'Reloj', en: 'Clock' },
    iconSrc: '/assets/aistudio/imagen_dd17b599.png',
    iconKind: 'image',
    accentColor: '#5c5f63',
    showInDrawer: true,
  },
  {
    id: 'settings',
    label: { es: 'Ajustes', en: 'Settings' },
    iconSrc: '/assets/aistudio/imagen_f14f1e23.png',
    iconKind: 'image',
    accentColor: '#63686f',
    showInDrawer: true,
  },
  {
    id: 'market',
    label: { es: 'Market', en: 'Market' },
    iconSrc: '/assets/aistudio/imagen_b1afaefa.png',
    iconKind: 'image',
    accentColor: '#8fb42e',
    showInDrawer: true,
  },
  {
    id: 'maps',
    label: { es: 'Maps', en: 'Maps' },
    iconSrc: '/assets/aistudio/imagen_acb198db.png',
    iconKind: 'image',
    accentColor: '#4c9b5b',
    showInDrawer: true,
  },
  {
    id: 'mail',
    label: { es: 'Correo', en: 'Email' },
    iconSrc: '/assets/aistudio/imagen_ae6d7796.png',
    iconKind: 'image',
    accentColor: '#c9a227',
    showInDrawer: true,
  },
  {
    id: 'music',
    label: { es: 'Música', en: 'Music' },
    iconSrc: '/assets/aistudio/imagen_ad0d0b94.png',
    iconKind: 'image',
    accentColor: '#4ea3c7',
    showInDrawer: true,
  },
];

export const INITIAL_CONTACTS: Contact[] = [
  {
    id: 'c1',
    name: 'Andy Rubin',
    phone: '650-555-0101',
    email: 'andy@android.example',
    organization: 'Android Team',
    label: 'Trabajo',
    favorite: true,
  },
  {
    id: 'c2',
    name: 'Elena Vargas',
    phone: '555-0194',
    email: 'elena.v@correo.example',
    organization: 'Diseño Industrial',
    label: 'Móvil',
    favorite: true,
  },
  {
    id: 'c3',
    name: 'Hugo Navarro',
    phone: '555-0142',
    email: 'hugo@estudio.example',
    organization: 'HTC Hardware Lab',
    label: 'Móvil',
  },
  {
    id: 'c4',
    name: 'Lucía Serrano',
    phone: '555-0168',
    email: 'lucia.s@correo.example',
    organization: 'Fotografía',
    label: 'Casa',
    favorite: true,
  },
  {
    id: 'c5',
    name: 'Martín Morales',
    phone: '555-0129',
    email: 'martin@correo.example',
    organization: 'Audio & Sintetizadores',
    label: 'Móvil',
  },
  {
    id: 'c6',
    name: 'Soporte T-Mobile',
    phone: '611',
    email: 'ayuda@tmobile.example',
    organization: 'Operador GSM',
    label: 'Servicio',
  },
];

export const INITIAL_THREADS: MessageThread[] = [
  {
    id: 't1',
    contactId: 'c2',
    contactName: 'Elena Vargas',
    phone: '555-0194',
    unread: true,
    messages: [
      {
        id: 'm1',
        from: 'them',
        text: '¿Ya probaste el fondo animado de Nexus? El brillo sobre el chasis AMOLED se ve increíble.',
        time: '19:42',
      },
      {
        id: 'm2',
        from: 'me',
        text: 'Sí, y el trackball parpadeando cuando llega un mensaje es puro 2010.',
        time: '19:44',
      },
      {
        id: 'm3',
        from: 'them',
        text: 'Desliza hacia los lados para ver el desplazamiento parallax del fondo.',
        time: '19:45',
      },
    ],
  },
  {
    id: 't2',
    contactId: 'c3',
    contactName: 'Hugo Navarro',
    phone: '555-0142',
    unread: false,
    messages: [
      {
        id: 'm4',
        from: 'them',
        text: 'Android 2.1 Eclair compilación ERE27 lista en el laboratorio.',
        time: '17:12',
      },
    ],
  },
];

export const INITIAL_CALL_LOG: CallLogEntry[] = [
  {
    id: 'cl1',
    name: 'Elena Vargas',
    number: '555-0194',
    label: 'Móvil',
    type: 'outgoing',
    time: 'hace 2 h',
    duration: '04:12',
  },
  {
    id: 'cl2',
    name: '+18056377243',
    number: '+18056377243',
    type: 'outgoing',
    time: 'hace 3 días',
    duration: '01:08',
  },
  {
    id: 'cl3',
    name: 'Elena Vargas',
    number: '555-0194',
    label: 'Móvil',
    type: 'missed',
    time: 'hace 3 días',
    duration: '—',
  },
  {
    id: 'cl4',
    name: 'Lucía Serrano',
    number: '555-0168',
    label: 'Casa',
    type: 'outgoing',
    time: 'hace 4 días',
    duration: '06:24',
  },
  {
    id: 'cl5',
    name: 'Andy Rubin',
    number: '650-555-0101',
    label: 'Trabajo',
    type: 'incoming',
    time: 'hace 5 días',
    duration: '09:35',
  },
  {
    id: 'cl6',
    name: 'Martín Morales',
    number: '555-0129',
    label: 'Móvil',
    type: 'incoming',
    time: 'hace 6 días',
    duration: '02:19',
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    appId: 'messaging',
    title: 'Elena Vargas',
    subtitle: 'Desliza hacia los lados para ver el desplazamiento parallax...',
    time: '19:45',
    unread: true,
  },
  {
    id: 'n2',
    appId: 'settings',
    title: 'Conectado a USB',
    subtitle: 'Nexus One · Android 2.1-update1 (ERE27)',
    time: '19:40',
    unread: false,
  },
];

export const SYSTEM_AUDIO_SOURCES: Partial<Record<SoundKey, string>> = {
  lock: '/assets/aistudio/Ui_Lock_12a2a427.mp3',
  unlock: '/assets/aistudio/Ui_Undock_8962e54d.mp3',
  notification: '/assets/aistudio/Notifications_Adara_c0e3ad8c.mp3',
  sms: '/assets/aistudio/Notifications_Adara_c0e3ad8c.mp3',
  ring: '/assets/aistudio/samsung_tune_2008_f8bfafca.mp3',
};

export const ALARM_TONES: AlarmToneConfig[] = [
  { id: 'argon', label: 'Argon', src: '/assets/aistudio/Alarms_Argon_dfdd2596.mp3' },
  { id: 'barium', label: 'Barium', src: '/assets/aistudio/Alarms_Barium_719e406c.mp3' },
  { id: 'carbon', label: 'Carbon', src: '/assets/aistudio/Alarms_Carbon_4880a017.mp3' },
  { id: 'helium', label: 'Helium', src: '/assets/aistudio/Alarms_Helium_04787059.mp3' },
  { id: 'beep01', label: 'Alarm Beep 01', src: '/assets/aistudio/Alarms_Alarm_Beep_01_c95369c8.mp3' },
  { id: 'buzzer', label: 'Alarm Buzzer', src: '/assets/aistudio/Alarms_Alarm_Buzzer_d9d3877c.mp3' },
  { id: 'rooster', label: 'Rooster 02', src: '/assets/aistudio/Alarms_Alarm_Rooster_02_b8f1f695.mp3' },
];

export const DEFAULT_SETTINGS: DeviceStateSettings = {
  wifi: true,
  bluetooth: false,
  gps: true,
  sync: true,
  brightness: 2,
  volume: 0.72,
  muted: false,
  silentMode: false,
  liveWallpaper: true,
  hapticVisual: true,
  alarmEnabled: true,
  alarmTime: '07:30',
  alarmToneId: 'argon',
  locale: 'es',
  patternEnabled: false,
  unlockPattern: [],
  patternVisible: true,
  patternTactile: false,
  airplaneMode: false,
  vibrateOnRing: false,
  use24Hour: true,
};
