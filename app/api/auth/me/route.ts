import { NextResponse } from "next/server";
import { getUserSession } from "@/lib/user-auth";

export const runtime = "nodejs";

export async function GET() {
    const user = await getUserSession();

    if (!user) {
        return NextResponse.json(
            {
                success: false,
                message: "Not authenticated.",
            },
            { status: 401 }
        );
    }

    return NextResponse.json({
        success: true,
        user,
    });
}