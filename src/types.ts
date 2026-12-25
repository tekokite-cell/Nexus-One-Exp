export type WallpaperId = 'nexus' | 'grass' | 'vumeter';

export type AppId =
  | 'phone'
  | 'contacts'
  | 'messaging'
  | 'browser'
  | 'search'
  | 'settings'
  | 'clock'
  | 'gallery'
  | 'market'
  | 'maps'
  | 'mail'
  | 'music';

export type SoundKey =
  | 'tick'
  | 'lock'
  | 'unlock'
  | 'notification'
  | 'sms'
  | 'ring'
  | 'alarm'
  | 'camera'
  | 'key'
  | 'boot';

export type AlarmToneId =
  | 'beep01'
  | 'buzzer'
  | 'rooster'
  | 'argon'
  | 'barium'
  | 'carbon'
  | 'helium';

export interface AlarmToneConfig {
  id: AlarmToneId;
  label: string;
  src: string;
}

export type Locale = 'es' | 'en';

export interface WallpaperConfig {
  id: WallpaperId;
  name: Record<Locale, string>;
  subtitle: Record<Locale, string>;
  src: string;
  videoSrc?: string;
  naturalWidth: number;
  naturalHeight: number;
  zoom?: number;
  liveEffect: 'nexus' | 'grass' | 'vumeter';
  accentHex: string;
}

export interface AppDefinition {
  id: AppId;
  label: Record<Locale, string>;
  iconSrc?: string;
  iconKind: 'image' | 'svg';
  accentColor: string;
  showInDrawer: boolean;
}

export interface Contact {
  id: string;
  name: string;
  phone: string;
  email: string;
  organization: string;
  label: string;
  favorite?: boolean;
}

export interface MessageEntry {
  id: string;
  from: 'me' | 'them';
  text: string;
  time: string;
}

export interface MessageThread {
  id: string;
  contactId: string;
  contactName: string;
  phone: string;
  unread: boolean;
  messages: MessageEntry[];
}

export interface CallLogEntry {
  id: string;
  name: string;
  number: string;
  label?: string;
  type: 'incoming' | 'outgoing' | 'missed';
  time: string;
  duration: string;
}

export interface NotificationItem {
  id: string;
  appId: AppId;
  title: string;
  subtitle: string;
  time: string;
  unread: boolean;
}

export interface DeviceStateSettings {
  wifi: boolean;
  bluetooth: boolean;
  gps: boolean;
  sync: boolean;
  brightness: number; // 0..2
  volume: number; // 0..1
  muted: boolean;
  silentMode: boolean;
  liveWallpaper: boolean;
  hapticVisual: boolean;
  alarmEnabled: boolean;
  alarmTime: string;
  alarmToneId: AlarmToneId;
  locale: Locale;
  patternEnabled?: boolean;
  unlockPattern?: number[];
  patternVisible?: boolean;
  patternTactile?: boolean;
  airplaneMode?: boolean;
  vibrateOnRing?: boolean;
  use24Hour?: boolean;
}

export interface PersistedState {
  wallpaperId: WallpaperId;
  homeScreenIndex: number;
  settings: DeviceStateSettings;
  threads: MessageThread[];
  callLog: CallLogEntry[];
}
