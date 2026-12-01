import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import { parseJobProfile } from "@/lib/job-profile";
import { getMongoClient } from "@/lib/mongodb";
import { getUserSession } from "@/lib/user-auth";

export async function PUT(request: Request) {
  const user = await getUserSession();
  if (!user || !ObjectId.isValid(user.id)) {
    return NextResponse.json({ message: "Please log in again." }, { status: 401 });
  }

  const profile = parseJobProfile(await request.json().catch(() => null));
  if (!profile) {
    return NextResponse.json(
      { message: "Enter a preferred role and 1–20 skills of up to 60 characters each. Keep other fields within their character limits." },
      { status: 400 },
    );
  }

  try {
    const db = (await getMongoClient()).db("jobhub");
    const result = await db.collection("users").updateOne(
      { _id: new ObjectId(user.id) },
      { $set: { jobProfile: profile }, $unset: { jobPreferences: "" } },
      { ignoreUndefined: true },
    );
    if (!result.matchedCount) {
      return NextResponse.json({ message: "Please log in again." }, { status: 401 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Unable to save job profile:", error);
    return NextResponse.json({ message: "Unable to save your profile. Try again." }, { status: 503 });
  }
}
