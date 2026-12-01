import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { getMongoClient } from "@/lib/mongodb";
import { getUserSession } from "@/lib/user-auth";

export const runtime = "nodejs";

export async function GET() {
    try {
        const user = await getUserSession();

        if (!user) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please log in to view your applications.",
                },
                { status: 401 }
            );
        }

        const client = await getMongoClient();
        const db = client.db("jobhub");

        const applications = await db
            .collection("applications")
            .find({
                userId: new ObjectId(user.id),
            })
            .sort({ createdAt: -1 })
            .toArray();

        const formattedApplications = applications.map((application) => ({
            ...application,
            _id: application._id.toString(),
            jobId: application.jobId.toString(),
            createdAt: application.createdAt.toISOString(),
        }));

        return NextResponse.json({
            success: true,
            data: formattedApplications,
        });
    } catch (error) {
        console.error("My applications error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to fetch your applications.",
            },
            { status: 500 }
        );
    }
}