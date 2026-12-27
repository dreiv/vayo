import { createDatabase, databaseUrlFromEnv } from './client.ts';
import { hotels } from './schema.ts';

const { db, close } = createDatabase(databaseUrlFromEnv());

try {
  await db
    .insert(hotels)
    .values([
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
    ])
    .onConflictDoNothing();
} finally {
  await close();
}
