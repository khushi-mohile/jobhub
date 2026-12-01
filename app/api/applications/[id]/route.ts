
import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getMongoClient } from "@/lib/mongodb";
import { getAdminSession } from "@/lib/admin-auth";

export const runtime = "nodejs";

const allowedStatuses = [
    "Submitted",
    "Reviewing",
    "Shortlisted",
    "Rejected",
];

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getAdminSession();

        if (!session) {
            return NextResponse.json(
                { success: false, message: "Unauthorized. Please log in." },
                { status: 401 }
            );
        }

        const { id } = await params;
        const body = await request.json();

        if (!ObjectId.isValid(id)) {
            return NextResponse.json(
                { success: false, message: "Invalid application ID." },
                { status: 400 }
            );
        }

        const status = body.status;

        if (
            typeof status !== "string" ||
            !allowedStatuses.includes(status)
        ) {
            return NextResponse.json(
                { success: false, message: "Invalid application status." },
                { status: 400 }
            );
        }

        const client = await getMongoClient();
        const db = client.db("jobhub");

        const result = await db.collection("applications").updateOne(
            { _id: new ObjectId(id) },
            { $set: { status, updatedAt: new Date() } }
        );

        if (result.matchedCount === 0) {
            return NextResponse.json(
                { success: false, message: "Application not found." },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            message: "Application status updated successfully.",
        });
    } catch (error) {
        console.error("Error updating application:", error);

        return NextResponse.json(
            { success: false, message: "Failed to update application status." },
            { status: 500 }
        );
    }
}
