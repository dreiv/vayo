import type { HotelListQuery } from '@vayo/contracts';
import { schema, type Database } from '@vayo/db';
import { pageOffset } from '@vayo/domain';
import { asc, eq, ilike, or } from 'drizzle-orm';

const { hotels } = schema;

const columns = {
  id: hotels.id,
  name: hotels.name,
  address: hotels.address,
  location: hotels.location,
  description: hotels.description,
};

const escapeLike = (term: string) => term.replaceAll(/[\\%_]/g, String.raw`\$&`);

export async function searchHotels(db: Database, query: HotelListQuery) {
  const pattern = `%${escapeLike(query.query)}%`;
  const where = query.query
    ? or(ilike(hotels.name, pattern), ilike(hotels.location, pattern))
    : undefined;

  const [items, total] = await Promise.all([
    db
      .select(columns)
      .from(hotels)
      .where(where)
      .orderBy(asc(hotels.name), asc(hotels.id))
      .limit(query.pageSize)
      .offset(pageOffset(query)),
    db.$count(hotels, where),
  ]);

  return { items, total };
}

export async function findHotelById(db: Database, id: string) {
  const [hotel] = await db.select(columns).from(hotels).where(eq(hotels.id, id)).limit(1);
  return hotel;
}
