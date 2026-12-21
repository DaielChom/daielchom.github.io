// Photographs of the cities where each job happened, found in open collections.
// They show the city, never the employer. Credits are printed in the footer.

import type { LocalizedString } from '../types/resume';

export interface CityPhoto {
  src: string;
  width: number;
  height: number;
  alt: LocalizedString;
  title: string;
  creator: string;
  license: string;
  licenseUrl: string;
  page: string;
}

export const CITY_PHOTOS: Record<string, CityPhoto> = {
  Bogotá: {
    src: '/images/places/bogota.jpg',
    width: 1024,
    height: 759,
    alt: {
      es: 'Calle de La Candelaria en Bogotá al atardecer, con los cerros al fondo',
      en: 'A street in La Candelaria, Bogotá, at sunset with the mountains behind',
    },
    title: 'Warmer Bogotá',
    creator: 'FerTravelPhoto',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    page: 'https://www.flickr.com/photos/50058562@N07/4597096467',
  },
  Medellín: {
    src: '/images/places/medellin.jpg',
    width: 1920,
    height: 531,
    alt: {
      es: 'Panorámica de Medellín desde el cerro El Volador',
      en: 'Medellín seen from the El Volador hill',
    },
    title: 'Panorámica desde el Cerro El Volador hacia el centro de la ciudad - 2',
    creator: 'XalD',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    page: 'https://commons.wikimedia.org/w/index.php?curid=67692887',
  },
  Bucaramanga: {
    src: '/images/places/bucaramanga.jpg',
    width: 1600,
    height: 687,
    alt: {
      es: 'Bucaramanga vista desde la montaña al atardecer',
      en: 'Bucaramanga seen from the mountains at dusk',
    },
    title: 'Bucaramanga Yuri Romero Picon',
    creator: 'Yrp',
    license: 'Dominio público',
    licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
    page: 'https://commons.wikimedia.org/wiki/File:Bucaramanga_Yuri_Romero_Picon.JPG',
  },
};

/** Pictures the fixed half of the page can show: the portrait, then the cities. */
export type StageKey = 'portrait' | keyof typeof CITY_PHOTOS;

/** "Bogotá, Colombia" → "Bogotá". */
export function cityOf(location: string): string {
  return location.split(',')[0].trim();
}

/** "Bogotá, Colombia" → the Bogotá photo. */
export function photoForLocation(location: string): CityPhoto | undefined {
  return CITY_PHOTOS[cityOf(location)];
}
