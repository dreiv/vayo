import type { Hotel } from '@vayo/contracts';

import { LOCATIONS } from '#/features/search/search-query.ts';

// The three seeded hotels (packages/db/src/seed.ts), then enough guesthouses for three pages.
const seeded: Hotel[] = [
  {
    id: '5b0c8f0e-2a4d-4a52-9d5e-6b1f0c3a7e11',
    name: 'Harbour View',
    address: '1 Quay Street',
    location: 'Constanța',
    description: 'Sea-facing rooms a short walk from the old port.',
  },
  {
    id: '9e3a1d72-6c58-4f0b-8a21-4d7c2b9f5e22',
    name: 'Old Town Lofts',
    address: '24 Council Square',
    location: 'Brașov',
    description: 'Quiet lofts in a restored merchant house.',
  },
  {
    id: 'c41f7b9a-83d5-4e6c-b0f2-1a9d5c8e3f33',
    name: 'Green Courtyard',
    address: '8 Garden Lane',
    location: 'Cluj-Napoca',
    description: 'Small family hotel around a planted courtyard.',
  },
];

const guesthouses = Array.from({ length: 27 }, (_, index): Hotel => {
  const number = String(index + 1).padStart(2, '0');
  return {
    id: `00000000-0000-4000-8000-0000000000${number}`,
    name: `Guesthouse ${number}`,
    address: `${index + 1} Station Road`,
    location: LOCATIONS[index % LOCATIONS.length] ?? LOCATIONS[0],
    description: 'A made-up guesthouse for development and tests.',
  };
});

/** In the API's order: by name. */
export const hotels = [...seeded, ...guesthouses].toSorted((a, b) => a.name.localeCompare(b.name));
