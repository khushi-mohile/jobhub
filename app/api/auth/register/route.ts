import { NextRequest, NextResponse } from "next/server";
import { MongoNetworkError, MongoServerSelectionError } from "mongodb";
import { getMongoClient } from "@/lib/mongodb";
import {
    createUserSession,
    hashPassword,
} from "@/lib/user-auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const name =
            typeof body.name === "string" ? body.name.trim() : "";

        const email =
            typeof body.email === "string"
                ? body.email.trim().toLowerCase()
                : "";

        const password =
            typeof body.password === "string" ? body.password : "";

        if (!name || !email || !password) {
            return NextResponse.json(
                {
                    success: false,
                    message: "All fields are required.",
                },
                { status: 400 }
            );
        }

        if (name.length > 80) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Name must be 80 characters or fewer.",
                },
                { status: 400 }
            );
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please enter a valid email address.",
                },
                { status: 400 }
            );
        }

        if (password.length < 8 || password.length > 128) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Password must contain 8–128 characters.",
                },
                { status: 400 }
            );
        }

        const client = await getMongoClient();
        const db = client.db("jobhub");
        const users = db.collection("users");

        await users.createIndex({ email: 1 }, { unique: true });

        const existingUser = await users.findOne({ email });

        if (existingUser) {
            return NextResponse.json(
                {
                    success: false,
                    message: "An account with this email already exists.",
                },
                { status: 409 }
            );
        }

        const passwordHash = await hashPassword(password);

        const result = await users.insertOne({
            name,
            email,
            passwordHash,
            createdAt: new Date(),
        });

        await createUserSession({
            id: result.insertedId.toString(),
            name,
            email,
        });

        return NextResponse.json({
            success: true,
            message: "Account created successfully.",
        });
    } catch (error: unknown) {
        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === 11000
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "An account with this email already exists.",
                },
                { status: 409 }
            );
        }

        console.error("Registration error:", error);

        if (error instanceof MongoServerSelectionError || error instanceof MongoNetworkError) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Registration is temporarily unavailable because JobHub cannot reach the database. Please try again shortly.",
                },
                { status: 503 }
            );
        }

        return NextResponse.json(
            {
                success: false,
                message: "Something went wrong during registration.",
            },
            { status: 500 }
        );
    }
}
