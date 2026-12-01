"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import JobsNavigation from "@/app/components/JobsNavigation";

type Application = {
    _id: string;
    jobId: string;
    jobTitle: string;
    company: string;
    status: string;
    createdAt: string;
};

type User = {
    name: string;
    email: string;
};

export default function MyApplications({
    user,
    recommendations,
}: {
    user: User;
    recommendations: ReactNode;
}) {
    const [applications, setApplications] = useState<Application[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchApplications() {
            try {
                const response = await fetch("/api/my-applications", {
                    cache: "no-store",
                });

                const data = await response.json();

                if (!response.ok) {
                    setError(data.message || "Unable to load applications.");
                    return;
                }

                setApplications(data.data);
            } catch {
                setError("Unable to connect to the server.");
            } finally {
                setLoading(false);
            }
        }

        fetchApplications();
    }, []);

    function getStatusStyle(status: string) {
        switch (status) {
            case "Shortlisted":
                return "bg-green-100 text-green-700";

            case "Rejected":
                return "bg-red-100 text-red-700";

            case "Reviewing":
                return "bg-yellow-100 text-yellow-700";

            default:
                return "bg-gray-100 text-gray-700";
        }
    }

    return (
        <main className="flex-1 bg-[#f7f6ef] px-4 py-10">
            <div className="mx-auto max-w-5xl">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <Link
                            href="/"
                            className="text-2xl font-bold text-[#315c45]"
                        >
                            JobHub
                        </Link>

                        <h1 className="mt-6 text-3xl font-bold text-gray-900">
                            My Dashboard
                        </h1>

                        <p className="mt-2 text-gray-600">
                            Welcome, {user.name}
                        </p>

                        <p className="text-sm text-gray-500">
                            {user.email}
                        </p>
                    </div>

                </div>

                <div className="mt-8"><JobsNavigation active="recommended" /></div>

                {recommendations}

                <section className="mt-10">
                    <div className="mb-6 flex items-center justify-between">
                        <h2 className="text-xl font-bold text-gray-900">
                            My Applications
                        </h2>

                        <Link
                            href="/jobs"
                            className="rounded-lg bg-[#315c45] px-4 py-2 text-sm font-medium text-white hover:bg-[#244936]"
                        >
                            Explore Jobs
                        </Link>
                    </div>

                    {loading && (
                        <p className="py-10 text-center text-gray-500">
                            Loading your applications...
                        </p>
                    )}

                    {error && (
                        <p className="rounded-lg bg-red-50 p-4 text-red-600">
                            {error}
                        </p>
                    )}

                    {!loading && !error && applications.length === 0 && (
                        <div className="rounded-xl bg-white p-10 text-center shadow-sm">
                            <h3 className="text-lg font-semibold text-gray-800">
                                No applications yet
                            </h3>

                            <p className="mt-2 text-gray-500">
                                Explore available jobs and submit your first application.
                            </p>

                            <Link
                                href="/jobs"
                                className="mt-5 inline-block rounded-lg bg-[#315c45] px-6 py-3 font-medium text-white"
                            >
                                Browse Jobs
                            </Link>
                        </div>
                    )}

                    {!loading && applications.length > 0 && (
                        <div className="space-y-4">
                            {applications.map((application) => (
                                <div
                                    key={application._id}
                                    className="rounded-xl bg-white p-6 shadow-sm"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-4">
                                        <div>
                                            <h3 className="text-lg font-semibold text-gray-900">
                                                {application.jobTitle}
                                            </h3>

                                            <p className="mt-1 text-gray-600">
                                                {application.company}
                                            </p>

                                            <p className="mt-3 text-sm text-gray-500">
                                                Applied on{" "}
                                                {new Date(
                                                    application.createdAt
                                                ).toLocaleDateString()}
                                            </p>
                                        </div>

                                        <span
                                            className={`rounded-full px-3 py-1.5 text-sm font-medium ${getStatusStyle(
                                                application.status
                                            )}`}
                                        >
                                            {application.status}
                                        </span>
                                    </div>

                                    <div className="mt-5 border-t border-gray-100 pt-4">
                                        <p className="text-sm text-gray-500">
                                            Application ID: {application._id}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}
