import { CategoryItem } from '../types';

export const INITIAL_CATEGORIES: CategoryItem[] = [
  {
    id: 'switches',
    name: 'Llaves y Tomas',
    description: 'Bastidores, módulos, interruptores de 1 y 2 puntos, tomacorrientes y placas decorativas.',
    order: 1,
  },
  {
    id: 'protection',
    name: 'Protección DIN',
    description: 'Interruptores termomagnéticos, disyuntores diferenciales, protectores de tensión y cajas.',
    order: 2,
  },
  {
    id: 'lighting',
    name: 'Iluminación LED',
    description: 'Paneles de embutir, plafones, campanas industriales highbay, proyectores y lámparas.',
    order: 3,
  },
  {
    id: 'cabling',
    name: 'Conductores y Cables',
    description: 'Cables unipolares y subterráneos de cobre electrolítico normalizados IRAM.',
    order: 4,
  },
  {
    id: 'automation',
    name: 'Domótica y Electrónica',
    description: 'Sensores de movimiento, fotocélulas crepusculares, dimmers y módulos inteligentes.',
    order: 5,
  },
];
