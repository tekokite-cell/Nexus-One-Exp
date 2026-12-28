import { Locale, WallpaperId } from '../types';
import { WALLPAPERS } from './nexusData';

export type GalleryAlbumId = 'camera' | 'wallpapers';

export interface GalleryPhoto {
  id: string;
  albumId: GalleryAlbumId;
  src: string;
  title: Record<Locale, string>;
  subtitle: Record<Locale, string>;
  date: Record<Locale, string>;
  resolution: string;
  wallpaperId?: WallpaperId;
}

export interface GalleryAlbum {
  id: GalleryAlbumId;
  title: Record<Locale, string>;
  badgeKind: 'camera' | 'wallpaper';
  photos: GalleryPhoto[];
}

export const CAMERA_PHOTOS: GalleryPhoto[] = [
  {
    id: 'cam-1',
    albumId: 'camera',
    src: '/assets/aistudio/1798276589832_e9d49777.jpg',
    title: {
      es: 'Tarde de café con Nexus One',
      en: 'Coffee Break with Nexus One',
    },
    subtitle: {
      es: 'Foto tomada en la terraza del café',
      en: 'Shot on the sidewalk café terrace',
    },
    date: {
      es: '25 de dic, 2026',
      en: 'Dec 25, 2026',
    },
    resolution: '864 × 1152',
  },
  {
    id: 'cam-2',
    albumId: 'camera',
    src: '/assets/aistudio/1798276578895_86343d74.jpg',
    title: {
      es: 'Regalo de Navidad · Nexus One',
      en: 'Christmas Gift · Nexus One',
    },
    subtitle: {
      es: 'Abriendo la caja original de Google',
      en: 'Unboxing the original Google box',
    },
    date: {
      es: '25 de dic, 2026',
      en: 'Dec 25, 2026',
    },
    resolution: '864 × 1152',
  },
];

export function buildGalleryAlbums(): GalleryAlbum[] {
  const wallpaperPhotos: GalleryPhoto[] = WALLPAPERS.map((wp) => ({
    id: `wp-${wp.id}`,
    albumId: 'wallpapers',
    src: wp.src,
    title: wp.name,
    subtitle: wp.subtitle,
    date: {
      es: 'Fondo del sistema',
      en: 'System wallpaper',
    },
    resolution: `${wp.naturalWidth} × ${wp.naturalHeight}`,
    wallpaperId: wp.id,
  }));

  return [
    {
      id: 'camera',
      title: { es: 'Cámara', en: 'Camera' },
      badgeKind: 'camera',
      photos: CAMERA_PHOTOS,
    },
    {
      id: 'wallpapers',
      title: { es: 'Fondos', en: 'Wallpapers' },
      badgeKind: 'wallpaper',
      photos: wallpaperPhotos,
    },
  ];
}
