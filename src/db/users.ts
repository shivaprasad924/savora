import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  commissionSettings,
  foodListings,
  orders,
  safetyReports,
  shops,
  users,
} from './schema.ts';

export async function getOrCreateUser(uid: string, email: string, displayName = '') {
  try {
    const result = await db
      .insert(users)
      .values({ uid, email, displayName })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email, displayName, updatedAt: new Date() },
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function getMarketplaceSnapshot() {
  try {
    const [allShops, allListings, allReports, settings] = await Promise.all([
      db.select().from(shops),
      db.select().from(foodListings),
      db.select().from(safetyReports),
      db.select().from(commissionSettings).limit(1),
    ]);
    return {
      shops: allShops,
      listings: allListings,
      reports: allReports,
      commissionRules: settings[0]
        ? {
            commissionPct: settings[0].commissionPct,
            minFlatFeeInr: settings[0].minFlatFeeInr,
          }
        : { commissionPct: 15, minFlatFeeInr: 3 },
    };
  } catch (error) {
    console.error('Database marketplace read failed:', error);
    throw new Error('Unable to load marketplace data right now.', { cause: error });
  }
}

export async function getOrdersForUser(uid: string) {
  try {
    return await db.select().from(orders).where(eq(orders.userUid, uid));
  } catch (error) {
    console.error('Database orders read failed:', error);
    throw new Error('Unable to load orders right now.', { cause: error });
  }
}
