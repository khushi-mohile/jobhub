
import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { createAdminSession } from "@/lib/admin-auth";

export const runtime = "nodejs";

function safeCompare(a: string, b: string) {
    const first = Buffer.from(a);
    const second = Buffer.from(b);

    return (
        first.length === second.length &&
        timingSafeEqual(first, second)
    );
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const email =
            typeof body.email === "string"
                ? body.email.trim().toLowerCase()
                : "";

        const password =
            typeof body.password === "string"
                ? body.password
                : "";

        const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const adminPassword = process.env.ADMIN_PASSWORD;

        if (!adminEmail || !adminPassword) {
            return NextResponse.json(
                { success: false, message: "Admin credentials are not configured." },
                { status: 500 }
            );
        }

        if (
            !email ||
            !password ||
            !safeCompare(email, adminEmail) ||
            !safeCompare(password, adminPassword)
        ) {
            return NextResponse.json(
                { success: false, message: "Invalid email or password." },
                { status: 401 }
            );
        }

        await createAdminSession(adminEmail);

        return NextResponse.json({
            success: true,
            message: "Login successful.",
        });
    } catch (error) {
        console.error("Admin login error:", error);

        return NextResponse.json(
            { success: false, message: "Unable to log in." },
            { status: 500 }
        );
    }
}
