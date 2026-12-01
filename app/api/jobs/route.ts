
import { NextRequest, NextResponse } from "next/server";
import { getMongoClient } from "@/lib/mongodb";
import { Document, Filter } from "mongodb";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search")?.trim() ?? "";
    const category = searchParams.get("category") ?? "";
    const type = searchParams.get("type") ?? "";

    // MongoDB connection
    const client = await getMongoClient();
    const db = client.db("jobhub");

    // Build MongoDB filter
    const filter: Filter<Document> = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { company: { $regex: search, $options: "i" } },
        { skills: { $regex: search, $options: "i" } },
      ];
    }

    if (category) {
      filter.category = category;
    }

    if (type) {
      filter.type = type;
    }

    // Fetch jobs from MongoDB
    const requestedPage = Number(searchParams.get("page")) || 1;
    const page = Math.max(1, Math.floor(requestedPage));
    const limit = 6;
    const skip = (page - 1) * limit;

    const jobs = await db
      .collection("jobs")
      .find(filter)
      .skip(skip)
      .limit(limit)
      .toArray();

    const totalJobs = await db.collection("jobs").countDocuments(filter);

    const formattedJobs = jobs.map((job) => ({
      ...job,
      _id: job._id.toString(),
    }));

    return NextResponse.json({
      success: true,
      count: formattedJobs.length,
      totalJobs,
      currentPage: page,
      totalPages: Math.ceil(totalJobs / limit),
      hasMore: skip + formattedJobs.length < totalJobs,
      data: formattedJobs,
    });
  } catch (error) {
    console.error("Error fetching jobs:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch jobs",
      },
      { status: 500 }
    );
  }
}
