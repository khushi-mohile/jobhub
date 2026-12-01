import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getMongoClient } from "@/lib/mongodb";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        if (!ObjectId.isValid(id)) {
            return NextResponse.json(
                { success: false, message: "Job not found" },
                { status: 404 }
            );
        }

        const client = await getMongoClient();
        const db = client.db("jobhub");

        const job = await db.collection("jobs").findOne({
            _id: new ObjectId(id),
        });

        if (!job) {
            return NextResponse.json(
                { success: false, message: "Job not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            data: {
                ...job,
                _id: job._id.toString(),
            },
        });
    } catch (error) {
        console.error("Error fetching job:", error);

        return NextResponse.json(
            { success: false, message: "Failed to fetch job" },
            { status: 500 }
        );
    }
}