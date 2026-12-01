
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Application = {
    _id: string;
    jobTitle: string;
    company: string;
    fullName: string;
    email: string;
    phone: string;
    resumeUrl: string;
    coverLetter: string;
    status: string;
    createdAt: string;
};

const statuses = ["Submitted", "Reviewing", "Shortlisted", "Rejected"];

export default function ApplicationsDashboard() {
    const router = useRouter();

    const [applications, setApplications] = useState<Application[]>([]);
    const [filter, setFilter] = useState("All");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingId, setUpdatingId] = useState("");

    const fetchApplications = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await fetch("/api/applications");
            const result = await response.json();

            if (response.status === 401) {
                router.replace("/admin/login");
                return;
            }

            if (!response.ok) {
                throw new Error(result.message || "Unable to load applications.");
            }

            setApplications(result.data);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Unable to load applications."
            );
        } finally {
            setLoading(false);
        }
    }, [router]);

    useEffect(() => {
        fetchApplications();
    }, [fetchApplications]);

    async function updateStatus(id: string, status: string) {
        setUpdatingId(id);
        setError("");

        try {
            const response = await fetch(`/api/applications/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status }),
            });

            const result = await response.json();

            if (response.status === 401) {
                router.replace("/admin/login");
                return;
            }

            if (!response.ok) {
                throw new Error(result.message || "Unable to update status.");
            }

            setApplications((current) =>
                current.map((application) =>
                    application._id === id
                        ? { ...application, status }
                        : application
                )
            );
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Unable to update status."
            );
        } finally {
            setUpdatingId("");
        }
    }

    async function handleLogout() {
        try {
            const response = await fetch("/api/admin/logout", {
                method: "POST",
            });

            if (!response.ok) {
                throw new Error("Logout failed.");
            }

            router.replace("/admin/login");
            router.refresh();
        } catch {
            setError("Unable to log out. Please try again.");
        }
    }

    const filteredApplications = useMemo(() => {
        if (filter === "All") return applications;

        return applications.filter((application) => application.status === filter);
    }, [applications, filter]);

    const counts = useMemo(() => ({
        total: applications.length,
        submitted: applications.filter((a) => a.status === "Submitted").length,
        reviewing: applications.filter((a) => a.status === "Reviewing").length,
        shortlisted: applications.filter((a) => a.status === "Shortlisted").length,
        rejected: applications.filter((a) => a.status === "Rejected").length,
    }), [applications]);

    return (
        <main className="flex-1 bg-[#F7F4EC] px-6 py-10 text-[#292F28]">
            <div className="mx-auto max-w-7xl">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <Link href="/" className="text-sm font-semibold text-[#214E3D] hover:underline">
                            ← Back to Home
                        </Link>

                        <h1 className="mt-5 text-3xl font-bold text-[#214E3D]">
                            Applications Dashboard
                        </h1>

                        <p className="mt-2 text-[#647067]">
                            Manage and track job applications.
                        </p>
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={fetchApplications}
                            disabled={loading}
                            className="rounded-xl border border-[#214E3D] px-5 py-3 font-semibold text-[#214E3D] hover:bg-[#DCE7D8] disabled:opacity-50"
                        >
                            Refresh
                        </button>

                        <button
                            onClick={handleLogout}
                            className="rounded-xl bg-[#214E3D] px-5 py-3 font-semibold text-white hover:bg-[#183B2E]"
                        >
                            Logout
                        </button>
                    </div>
                </div>

                <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    {[
                        { label: "Total", value: counts.total },
                        { label: "Submitted", value: counts.submitted },
                        { label: "Reviewing", value: counts.reviewing },
                        { label: "Shortlisted", value: counts.shortlisted },
                        { label: "Rejected", value: counts.rejected },
                    ].map((item) => (
                        <div key={item.label} className="rounded-2xl border border-[#DCE7D8] bg-white p-5">
                            <p className="text-sm text-[#647067]">{item.label}</p>
                            <p className="mt-2 text-3xl font-bold text-[#214E3D]">{item.value}</p>
                        </div>
                    ))}
                </div>

                <div className="mt-8 flex flex-wrap gap-2">
                    {["All", ...statuses].map((status) => (
                        <button
                            key={status}
                            onClick={() => setFilter(status)}
                            className={`rounded-full px-4 py-2 text-sm font-semibold ${filter === status
                                    ? "bg-[#214E3D] text-white"
                                    : "border border-[#DCE7D8] bg-white text-[#214E3D] hover:bg-[#DCE7D8]"
                                }`}
                        >
                            {status}
                        </button>
                    ))}
                </div>

                {error && (
                    <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-red-700">
                        {error}
                    </p>
                )}

                {loading ? (
                    <p className="mt-10 text-[#647067]" role="status">
                        Loading applications...
                    </p>
                ) : filteredApplications.length === 0 ? (
                    <div className="mt-8 rounded-2xl border border-[#DCE7D8] bg-white p-10 text-center">
                        <h2 className="text-xl font-bold text-[#214E3D]">
                            No applications found
                        </h2>
                        <p className="mt-2 text-[#647067]">
                            Applications matching this filter will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="mt-8 space-y-5">
                        {filteredApplications.map((application) => (
                            <article key={application._id} className="rounded-2xl border border-[#DCE7D8] bg-white p-6">
                                <div className="flex flex-col justify-between gap-4 md:flex-row">
                                    <div>
                                        <h2 className="text-xl font-bold text-[#214E3D]">
                                            {application.fullName}
                                        </h2>

                                        <p className="mt-1 text-sm text-[#647067]">
                                            {application.email} · {application.phone}
                                        </p>

                                        <h3 className="mt-4 font-semibold text-[#214E3D]">
                                            {application.jobTitle}
                                        </h3>

                                        <p className="text-sm text-[#647067]">
                                            {application.company}
                                        </p>
                                    </div>

                                    <div className="flex flex-col gap-2 md:items-end">
                                        <span className="text-xs text-[#647067]">
                                            Applied: {new Date(application.createdAt).toLocaleDateString()}
                                        </span>

                                        <select
                                            value={application.status}
                                            disabled={updatingId === application._id}
                                            onChange={(event) =>
                                                updateStatus(application._id, event.target.value)
                                            }
                                            className="rounded-lg border border-[#DCE7D8] bg-white px-3 py-2 text-sm font-semibold text-[#214E3D] disabled:opacity-50"
                                        >
                                            {statuses.map((status) => (
                                                <option key={status} value={status}>{status}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="mt-5 border-t border-[#DCE7D8] pt-4">
                                    <a
                                        href={application.resumeUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="font-semibold text-[#214E3D] underline"
                                    >
                                        View Resume
                                    </a>

                                    {application.coverLetter && (
                                        <div className="mt-4">
                                            <h4 className="font-semibold text-[#214E3D]">
                                                Cover Letter
                                            </h4>
                                            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#647067]">
                                                {application.coverLetter}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}
