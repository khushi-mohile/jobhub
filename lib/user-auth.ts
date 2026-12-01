import {
    createHmac,
    randomBytes,
    scrypt,
    timingSafeEqual,
} from "node:crypto";

import { cookies } from "next/headers";

const COOKIE_NAME = "jobhub_user_session";
const SESSION_DURATION = 60 * 60 * 24 * 365;

type UserSession = {
    id: string;
    name: string;
    email: string;
};

function getSecret() {
    const secret = process.env.USER_SESSION_SECRET;

    if (!secret || secret.length < 32) {
        throw new Error(
            "USER_SESSION_SECRET must contain at least 32 characters."
        );
    }

    return secret;
}

// Password hashing using scrypt
function hashWithScrypt(password: string, salt: string): Promise<Buffer> {
    return new Promise((resolve, reject) => {
        scrypt(password, salt, 64, (error, derivedKey) => {
            if (error) {
                reject(error);
            } else {
                resolve(derivedKey);
            }
        });
    });
}

export async function hashPassword(password: string) {
    const salt = randomBytes(16).toString("hex");
    const hash = await hashWithScrypt(password, salt);

    return `${salt}:${hash.toString("hex")}`;
}

export async function verifyPassword(
    password: string,
    storedPassword: string
) {
    try {
        const [salt, storedHash] = storedPassword.split(":");

        if (!salt || !storedHash) return false;

        const storedBuffer = Buffer.from(storedHash, "hex");

        if (storedBuffer.length !== 64) return false;

        const generatedHash = await hashWithScrypt(password, salt);

        return timingSafeEqual(storedBuffer, generatedHash);
    } catch {
        return false;
    }
}

// Sign session data
function sign(value: string) {
    return createHmac("sha256", getSecret())
        .update(value)
        .digest("base64url");
}

// Create login session
export async function createUserSession(user: UserSession) {
    const expiresAt =
        Math.floor(Date.now() / 1000) + SESSION_DURATION;

    const payload = Buffer.from(
        JSON.stringify({
            ...user,
            expiresAt,
        })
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

// Get logged-in user
export async function getUserSession(): Promise<UserSession | null> {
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
            typeof decoded.id !== "string" ||
            typeof decoded.name !== "string" ||
            typeof decoded.email !== "string" ||
            typeof decoded.expiresAt !== "number" ||
            decoded.expiresAt <= Math.floor(Date.now() / 1000)
        ) {
            return null;
        }

        return {
            id: decoded.id,
            name: decoded.name,
            email: decoded.email,
        };
    } catch {
        return null;
    }
}

// Logout
export async function destroyUserSession() {
    const cookieStore = await cookies();
    cookieStore.delete(COOKIE_NAME);
}
