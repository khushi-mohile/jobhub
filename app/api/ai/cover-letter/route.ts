import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import type { Job } from "@/app/data/jobs";
import { draftCoverLetter } from "@/lib/cover-letter";
import { loadJobProfile } from "@/lib/load-job-profile";
import { getMongoClient } from "@/lib/mongodb";
import { getUserSession } from "@/lib/user-auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await getUserSession();
  if (!user || !ObjectId.isValid(user.id)) {
    return NextResponse.json({ message: "Sign in to draft a cover letter." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (typeof body?.jobId !== "string" || !ObjectId.isValid(body.jobId)) {
    return NextResponse.json({ message: "Select a valid job." }, { status: 400 });
  }

  try {
    const db = (await getMongoClient()).db("jobhub");
    const [job, profile] = await Promise.all([
      db.collection<Pick<Job, "title" | "company" | "description" | "skills">>("jobs").findOne({ _id: new ObjectId(body.jobId) }, {
        projection: { title: 1, company: 1, description: 1, skills: 1 },
      }),
      loadJobProfile(db, user.id),
    ]);
    if (!job) return NextResponse.json({ message: "This job is unavailable." }, { status: 404 });
    if (!profile) {
      return NextResponse.json({ message: "Add your preferred role and skills in My Profile first." }, { status: 422 });
    }

    const draft = await draftCoverLetter(profile, job, request.signal);
    return NextResponse.json({ draft });
  } catch (error) {
    console.error("Unable to draft cover letter:", error);
    return NextResponse.json(
      { message: "The AI draft is temporarily unavailable. Try again or write your cover letter below." },
      { status: 503 },
    );
  }
}
