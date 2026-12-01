import { ObjectId, type Db } from "mongodb";
import { parseJobProfile } from "./job-profile";

export async function loadJobProfile(db: Db, userId: string) {
  const user = await db.collection("users").findOne(
    { _id: new ObjectId(userId) },
    { projection: { jobProfile: 1, jobPreferences: 1 } },
  );
  return parseJobProfile(user?.jobProfile ?? user?.jobPreferences);
}
