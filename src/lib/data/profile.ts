import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { userProfiles, users } from "@/lib/db/schema";

export async function getUserWithProfile(userId: string) {
  const [row] = await db
    .select({ user: users, profile: userProfiles })
    .from(users)
    .leftJoin(userProfiles, eq(userProfiles.userId, users.id))
    .where(eq(users.id, userId));
  return row ?? null;
}

export async function getUserProfile(userId: string) {
  const [profile] = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId));
  return profile ?? null;
}
