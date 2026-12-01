
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminLoginPage() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleLogin(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setLoading(true);
        setError("");

        try {
            const response = await fetch("/api/admin/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ email, password }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Login failed.");
            }

            router.replace("/admin/applications");
            router.refresh();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Unable to log in."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="flex flex-1 items-center justify-center bg-[#F7F4EC] px-6 py-12">
            <section className="w-full max-w-md rounded-3xl border border-[#DCE7D8] bg-white p-8 shadow-sm">
                <Link
                    href="/"
                    className="text-sm font-semibold text-[#214E3D] hover:underline"
                >
                    ← Back to Home
                </Link>

                <h1 className="mt-8 text-3xl font-bold text-[#214E3D]">
                    Admin Login
                </h1>

                <p className="mt-2 text-[#647067]">
                    Sign in to manage JobHub applications.
                </p>

                <form onSubmit={handleLogin} className="mt-8 space-y-5">
                    <div>
                        <label
                            htmlFor="email"
                            className="mb-2 block text-sm font-semibold text-[#214E3D]"
                        >
                            Admin Email
                        </label>

                        <input
                            id="email"
                            type="email"
                            required
                            autoComplete="username"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            placeholder="admin@jobhub.com"
                            className="w-full rounded-xl border border-[#DCE7D8] px-4 py-3 outline-none focus:border-[#214E3D]"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="password"
                            className="mb-2 block text-sm font-semibold text-[#214E3D]"
                        >
                            Password
                        </label>

                        <input
                            id="password"
                            type="password"
                            required
                            autoComplete="current-password"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            placeholder="Enter admin password"
                            className="w-full rounded-xl border border-[#DCE7D8] px-4 py-3 outline-none focus:border-[#214E3D]"
                        />
                    </div>

                    {error && (
                        <p
                            role="alert"
                            className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
                        >
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-xl bg-[#214E3D] px-6 py-3 font-semibold text-white transition hover:bg-[#183B2E] disabled:opacity-60"
                    >
                        {loading ? "Signing in..." : "Login"}
                    </button>
                </form>
            </section>
        </main>
    );
}
