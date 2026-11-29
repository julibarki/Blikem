import { CategoryItem } from '../types';

export const INITIAL_CATEGORIES: CategoryItem[] = [
  {
    id: 'paneles-2en1',
    name: 'Paneles LED 2 en 1',
    description: 'Plafones LED cuadrados y redondos con sistema dual (embutir y superficial) de 10W, 18W, 24W y 30W.',
    order: 1,
  },
  {
    id: 'lighting',
    name: 'Paneles 60x60 y 120x30',
    description: 'Paneles arquitectónicos de 40W (3600 lm) para oficinas, locales comerciales y grandes superficies.',
    order: 2,
  },
  {
    id: 'reflectores',
    name: 'Reflectores LED IP65',
    description: 'Proyectores estancos de exterior de 20W y 30W en luz fría 6500K de alta eficiencia.',
    order: 3,
  },
  {
    id: 'marcos',
    name: 'Marcos y Accesorios',
    description: 'Marcos de aluminio blanco para montaje sobrepuesto de paneles LED 60x60 y 300x1200 sin cielorraso.',
    order: 4,
  },
];
