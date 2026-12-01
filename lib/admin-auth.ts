
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "jobhub_admin_session";
const SESSION_DURATION = 60 * 60 * 24; // 1 day

function getSecret() {
    const secret = process.env.ADMIN_SESSION_SECRET;

    if (!secret || secret.length < 32) {
        throw new Error("ADMIN_SESSION_SECRET must contain at least 32 characters.");
    }

    return secret;
}

function sign(value: string) {
    return createHmac("sha256", getSecret())
        .update(value)
        .digest("base64url");
}

export async function createAdminSession(email: string) {
    const expiresAt = Math.floor(Date.now() / 1000) + SESSION_DURATION;

    const payload = Buffer.from(
        JSON.stringify({ email, expiresAt })
    ).toString("base64url");

    const token = `${payload}.${sign(payload)}`;

    const cookieStore = await cookies();

    cookieStore.set(COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
        maxAge: SESSION_DURATION,
    });
}

export async function getAdminSession() {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get(COOKIE_NAME)?.value;

        if (!token) return null;

        const [payload, signature] = token.split(".");

        if (!payload || !signature) return null;

        const expectedSignature = sign(payload);

        const receivedBuffer = Buffer.from(signature);
        const expectedBuffer = Buffer.from(expectedSignature);

        if (
            receivedBuffer.length !== expectedBuffer.length ||
            !timingSafeEqual(receivedBuffer, expectedBuffer)
        ) {
            return null;
        }

        const decoded = JSON.parse(
            Buffer.from(payload, "base64url").toString("utf8")
        );

        if (
            typeof decoded.email !== "string" ||
            typeof decoded.expiresAt !== "number" ||
            decoded.expiresAt <= Math.floor(Date.now() / 1000) ||
            decoded.email !== process.env.ADMIN_EMAIL
        ) {
            return null;
        }

        return { email: decoded.email };
    } catch {
        return null;
    }
}

export async function destroyAdminSession() {
    const cookieStore = await cookies();
    cookieStore.delete(COOKIE_NAME);
}
