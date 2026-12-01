import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";

import { getMongoClient } from "@/lib/mongodb";
import { getUserSession } from "@/lib/user-auth";
import { loadJobProfile } from "@/lib/load-job-profile";
import { matchJobs, recommendJobs, type RecommendationJob } from "@/lib/job-recommendations";

export const runtime = "nodejs";

export async function GET() {
  const user = await getUserSession();
  if (!user || !ObjectId.isValid(user.id)) {
    return NextResponse.json({ message: "Please log in again." }, { status: 401 });
  }

  try {
    const db = (await getMongoClient()).db("jobhub");
    const profile = await loadJobProfile(db, user.id);
    if (!profile) return NextResponse.json({ source: "profile-required", recommendations: [], related: [] });

    const jobs = db.collection<Omit<RecommendationJob, "_id">>("jobs").find({}, {
      projection: { title: 1, category: 1, skills: 1, company: 1, location: 1, salary: 1, type: 1, description: 1 },
    }).map((job) => ({ ...job, _id: job._id.toString(), skills: job.skills ?? [] }));
    const { shortlist, related } = await matchJobs(jobs, profile);
    return NextResponse.json({ ...await recommendJobs(shortlist, profile), related });
  } catch (error) {
    console.error("Job recommendations failed:", error);
    return NextResponse.json({ message: "Unable to load recommendations. Try again." }, { status: 500 });
  }
}
