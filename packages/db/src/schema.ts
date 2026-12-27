import { index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const hotels = pgTable(
  'hotel',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    address: text('address').notNull(),
    location: text('location').notNull(),
    description: text('description').notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('hotel_name_trgm_idx').using('gin', table.name.op('gin_trgm_ops')),
    index('hotel_location_trgm_idx').using('gin', table.location.op('gin_trgm_ops')),
  ],
);
