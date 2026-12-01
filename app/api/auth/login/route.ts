 import { NextRequest, NextResponse } from "next/server";
import { getMongoClient } from "@/lib/mongodb";
import {
    createUserSession,
    verifyPassword,
} from "@/lib/user-auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const email =
            typeof body.email === "string"
                ? body.email.trim().toLowerCase()
                : "";

        const password =
            typeof body.password === "string" ? body.password : "";

        if (!email || !password) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Email and password are required.",
                },
                { status: 400 }
            );
        }

        const client = await getMongoClient();
        const db = client.db("jobhub");

        const user = await db.collection("users").findOne({ email });

        if (!user || typeof user.passwordHash !== "string") {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid email or password.",
                },
                { status: 401 }
            );
        }

        const isPasswordValid = await verifyPassword(
            password,
            user.passwordHash
        );

        if (!isPasswordValid) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid email or password.",
                },
                { status: 401 }
            );
        }

        await createUserSession({
            id: user._id.toString(),
            name: user.name,
            email: user.email,
        });

        return NextResponse.json({
            success: true,
            message: "Login successful.",
        });
    } catch (error) {
        console.error("Login error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Something went wrong during login.",
            },
            { status: 500 }
        );
    }
}