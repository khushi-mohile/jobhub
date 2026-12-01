import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { getMongoClient } from "@/lib/mongodb";
import { getAdminSession } from "@/lib/admin-auth";
import { getUserSession } from "@/lib/user-auth";

export const runtime = "nodejs";

// Admin: Get all applications
export async function GET() {
    const session = await getAdminSession();

    if (!session) {
        return NextResponse.json(
            {
                success: false,
                message: "Unauthorized. Please log in.",
            },
            { status: 401 }
        );
    }

    try {
        const client = await getMongoClient();
        const db = client.db("jobhub");

        const applications = await db
            .collection("applications")
            .find({})
            .sort({ createdAt: -1 })
            .toArray();

        const formattedApplications = applications.map((application) => ({
            ...application,
            _id: application._id.toString(),
            jobId: application.jobId?.toString() ?? "",
            userId: application.userId?.toString() ?? null,
        }));

        return NextResponse.json({
            success: true,
            data: formattedApplications,
        });
    } catch (error) {
        console.error("Applications fetch error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to fetch applications.",
            },
            { status: 500 }
        );
    }
}

// Job seeker: Submit an application
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const {
            jobId,
            fullName,
            email,
            phone,
            resumeUrl,
            coverLetter,
        } = body;

        if (
            typeof jobId !== "string" ||
            !ObjectId.isValid(jobId) ||
            typeof fullName !== "string" ||
            !fullName.trim() ||
            typeof email !== "string" ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
            typeof phone !== "string" ||
            !phone.trim()
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please provide valid application details.",
                },
                { status: 400 }
            );
        }

        if (
            resumeUrl &&
            (typeof resumeUrl !== "string" ||
                resumeUrl.length > 2000 ||
                !/^https?:\/\//i.test(resumeUrl))
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please provide a valid resume URL.",
                },
                { status: 400 }
            );
        }

        if (
            typeof coverLetter === "string" &&
            coverLetter.length > 5000
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Cover letter is too long.",
                },
                { status: 400 }
            );
        }

        const client = await getMongoClient();
        const db = client.db("jobhub");

        const job = await db.collection("jobs").findOne({
            _id: new ObjectId(jobId),
        });

        if (!job) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Job not found.",
                },
                { status: 404 }
            );
        }

        // Attach the logged-in user's ID when available.
        // Guest applications remain supported.
        const user = await getUserSession();

        const application = {
            jobId: new ObjectId(jobId),
            jobTitle: job.title,
            company: job.company,
            fullName: fullName.trim(),
            email: email.trim().toLowerCase(),
            phone: phone.trim(),
            resumeUrl:
                typeof resumeUrl === "string" ? resumeUrl.trim() : "",
            coverLetter:
                typeof coverLetter === "string" ? coverLetter.trim() : "",
            status: "Submitted",
            createdAt: new Date(),
            ...(user && ObjectId.isValid(user.id)
                ? { userId: new ObjectId(user.id) }
                : {}),
        };

        await db.collection("applications").insertOne(application);

        return NextResponse.json(
            {
                success: true,
                message: "Application submitted successfully.",
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("Application submission error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to submit your application.",
            },
            { status: 500 }
        );
    }
}