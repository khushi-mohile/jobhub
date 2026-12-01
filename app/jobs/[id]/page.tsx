
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import type { Job } from "@/app/data/jobs";

type ApplicationForm = {
    fullName: string;
    email: string;
    phone: string;
    resumeUrl: string;
    coverLetter: string;
};

const initialForm: ApplicationForm = {
    fullName: "",
    email: "",
    phone: "",
    resumeUrl: "",
    coverLetter: "",
};

export default function JobDetailsPage() {
    const { id } = useParams<{ id: string }>();
    return <JobDetails key={id} id={id} />;
}

function JobDetails({ id }: { id: string }) {
    const [job, setJob] = useState<Job | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showApplicationForm, setShowApplicationForm] = useState(false);
    const [form, setForm] = useState<ApplicationForm>(initialForm);
    const [submitting, setSubmitting] = useState(false);
    const [applicationMessage, setApplicationMessage] = useState("");
    const [applicationError, setApplicationError] = useState("");
    const [drafting, setDrafting] = useState(false);
    const [draftReady, setDraftReady] = useState(false);
    const [draftError, setDraftError] = useState<{ message: string; status?: number } | null>(null);

    useEffect(() => {
        const controller = new AbortController();

        async function fetchJob() {
            setLoading(true);
            setError("");
            setJob(null);

            try {
                const response = await fetch(`/api/jobs/${id}`, {
                    signal: controller.signal,
                });

                if (response.status === 404) {
                    setError("Job not found.");
                    return;
                }

                if (!response.ok) {
                    throw new Error("Failed to fetch job details.");
                }

                const result: { success: boolean; data: Job } =
                    await response.json();

                setJob(result.data);
            } catch (err) {
                if (err instanceof Error && err.name === "AbortError") {
                    return;
                }

                setError("Unable to load job details. Please try again.");
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        fetchJob();

        return () => controller.abort();
    }, [id]);

    function handleInputChange(
        field: keyof ApplicationForm,
        value: string
    ) {
        setForm((currentForm) => ({
            ...currentForm,
            [field]: value,
        }));
    }

    async function handleApplicationSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (drafting || submitting) return;

        setSubmitting(true);
        setApplicationMessage("");
        setApplicationError("");

        try {
            const response = await fetch("/api/applications", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    jobId: job?._id ?? id,
                    ...form,
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Unable to submit your application."
                );
            }

            setApplicationMessage(
                "Your application has been submitted successfully!"
            );
            setForm(initialForm);
            setDraftReady(false);
            setDraftError(null);
            setShowApplicationForm(false);
        } catch (err) {
            setApplicationError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    }

    async function generateDraft() {
        if (drafting || submitting || form.coverLetter.trim()) return;
        setDrafting(true);
        setDraftReady(false);
        setDraftError(null);
        try {
            const response = await fetch("/api/ai/cover-letter", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ jobId: job?._id ?? id }),
            });
            const data = await response.json();
            if (!response.ok) {
                setDraftError({ message: data.message, status: response.status });
                return;
            }
            handleInputChange("coverLetter", data.draft);
            setDraftReady(true);
        } catch {
            setDraftError({ message: "Unable to draft a cover letter. Try again." });
        } finally {
            setDrafting(false);
        }
    }

    return (
        <main className="flex-1 bg-[#F7F4EC] px-6 py-12 text-[#292F28]">
            <div className="mx-auto max-w-4xl">
                <Link
                    href="/jobs"
                    className="font-semibold text-[#214E3D] hover:underline"
                >
                    ← Back to Jobs
                </Link>

                {loading ? (
                    <p className="mt-10 text-[#647067]" role="status">
                        Loading job details...
                    </p>
                ) : error ? (
                    <section className="mt-8 rounded-3xl border border-[#DCE7D8] bg-white p-8">
                        <h1 className="text-2xl font-bold text-[#214E3D]">
                            {error}
                        </h1>
                        <Link
                            href="/jobs"
                            className="mt-5 inline-block font-semibold text-[#214E3D] underline"
                        >
                            Browse all jobs
                        </Link>
                    </section>
                ) : job ? (
                    <>
                        <section className="mt-8 rounded-3xl border border-[#DCE7D8] bg-white p-8 sm:p-10">
                            <span className="rounded-full bg-[#DCE7D8] px-3 py-1 text-sm font-semibold text-[#214E3D]">
                                {job.type}
                            </span>

                            <h1 className="mt-5 text-3xl font-bold text-[#214E3D] sm:text-4xl">
                                {job.title}
                            </h1>

                            <p className="mt-3 text-lg text-[#647067]">
                                {job.company} · {job.location}
                            </p>

                            <p className="mt-5 text-xl font-bold text-[#8C4F2E]">
                                {job.salary}
                            </p>

                            <div className="my-8 border-t border-[#DCE7D8]" />

                            <h2 className="text-xl font-bold text-[#214E3D]">
                                About this role
                            </h2>

                            <p className="mt-3 leading-7 text-[#647067]">
                                {job.description}
                            </p>

                            <h2 className="mt-8 text-xl font-bold text-[#214E3D]">
                                Skills required
                            </h2>

                            <div className="mt-4 flex flex-wrap gap-2">
                                {job.skills.map((skill) => (
                                    <span
                                        key={skill}
                                        className="rounded-lg bg-[#F0F0E6] px-3 py-2 text-sm font-medium text-[#214E3D]"
                                    >
                                        {skill}
                                    </span>
                                ))}
                            </div>

                            <button
                                type="button"
                                onClick={() => {
                                    setShowApplicationForm((current) => !current);
                                    setApplicationError("");
                                    setApplicationMessage("");
                                }}
                                className="mt-8 rounded-xl bg-[#214E3D] px-6 py-3 font-semibold text-white transition hover:bg-[#183B2E]"
                            >
                                {showApplicationForm ? "Close Form" : "Apply Now"}
                            </button>

                            {applicationMessage && (
                                <p
                                    className="mt-5 rounded-xl bg-[#DCE7D8] p-4 font-medium text-[#214E3D]"
                                    role="status"
                                >
                                    {applicationMessage}
                                </p>
                            )}
                        </section>

                        {showApplicationForm && (
                            <section className="mt-8 rounded-3xl border border-[#DCE7D8] bg-white p-8 sm:p-10">
                                <h2 className="text-2xl font-bold text-[#214E3D]">
                                    Submit Your Application
                                </h2>

                                <p className="mt-2 text-sm text-[#647067]">
                                    Applying for {job.title} at {job.company}
                                </p>

                                <form
                                    onSubmit={handleApplicationSubmit}
                                    className="mt-8 space-y-5"
                                >
                                    <div>
                                        <label
                                            htmlFor="fullName"
                                            className="mb-2 block text-sm font-semibold text-[#214E3D]"
                                        >
                                            Full Name *
                                        </label>
                                        <input
                                            id="fullName"
                                            type="text"
                                            required
                                            minLength={2}
                                            maxLength={100}
                                            value={form.fullName}
                                            onChange={(event) =>
                                                handleInputChange("fullName", event.target.value)
                                            }
                                            placeholder="Enter your full name"
                                            className="w-full rounded-xl border border-[#DCE7D8] px-4 py-3 outline-none focus:border-[#214E3D]"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="email"
                                            className="mb-2 block text-sm font-semibold text-[#214E3D]"
                                        >
                                            Email Address *
                                        </label>
                                        <input
                                            id="email"
                                            type="email"
                                            required
                                            maxLength={254}
                                            value={form.email}
                                            onChange={(event) =>
                                                handleInputChange("email", event.target.value)
                                            }
                                            placeholder="you@example.com"
                                            className="w-full rounded-xl border border-[#DCE7D8] px-4 py-3 outline-none focus:border-[#214E3D]"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="phone"
                                            className="mb-2 block text-sm font-semibold text-[#214E3D]"
                                        >
                                            Phone Number *
                                        </label>
                                        <input
                                            id="phone"
                                            type="tel"
                                            required
                                            minLength={7}
                                            maxLength={20}
                                            value={form.phone}
                                            onChange={(event) =>
                                                handleInputChange("phone", event.target.value)
                                            }
                                            placeholder="Enter your phone number"
                                            className="w-full rounded-xl border border-[#DCE7D8] px-4 py-3 outline-none focus:border-[#214E3D]"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="resumeUrl"
                                            className="mb-2 block text-sm font-semibold text-[#214E3D]"
                                        >
                                            Resume URL *
                                        </label>
                                        <input
                                            id="resumeUrl"
                                            type="url"
                                            required
                                            value={form.resumeUrl}
                                            onChange={(event) =>
                                                handleInputChange("resumeUrl", event.target.value)
                                            }
                                            placeholder="https://your-resume-link.com"
                                            className="w-full rounded-xl border border-[#DCE7D8] px-4 py-3 outline-none focus:border-[#214E3D]"
                                        />
                                        <p className="mt-2 text-xs text-[#647067]">
                                            Add a shareable link to your resume (Google Drive, Dropbox, etc.).
                                        </p>
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="coverLetter"
                                            className="mb-2 block text-sm font-semibold text-[#214E3D]"
                                        >
                                            Cover Letter (Optional)
                                        </label>
                                        <textarea
                                            id="coverLetter"
                                            rows={5}
                                            maxLength={3000}
                                            readOnly={drafting}
                                            value={form.coverLetter}
                                            onChange={(event) =>
                                                handleInputChange("coverLetter", event.target.value)
                                            }
                                            placeholder="Tell the employer why you are a good fit..."
                                            className="w-full resize-y rounded-xl border border-[#DCE7D8] px-4 py-3 outline-none focus:border-[#214E3D]"
                                        />
                                        {!form.coverLetter.trim() && (
                                            <button type="button" onClick={generateDraft} disabled={drafting || submitting}
                                                className="mt-2 rounded-lg border border-[#214E3D] px-3 py-2 text-sm font-semibold text-[#214E3D] hover:bg-[#DCE7D8] disabled:opacity-60">
                                                Draft with AI
                                            </button>
                                        )}
                                        {drafting && <p role="status" className="mt-2 text-sm text-[#647067]">Drafting from your profile…</p>}
                                        {draftReady && form.coverLetter.trim() && (
                                            <p role="status" className="mt-2 text-sm text-[#647067]">Review and edit the draft before submitting.</p>
                                        )}
                                        {draftError && (
                                            <p role="alert" className="mt-2 text-sm text-red-700">
                                                {draftError.message}{" "}
                                                {draftError.status === 401 && <Link href="/login" className="underline">Sign in</Link>}
                                                {draftError.status === 422 && <Link href="/profile" className="underline">My Profile</Link>}
                                            </p>
                                        )}
                                    </div>

                                    {applicationError && (
                                        <p
                                            className="rounded-xl bg-red-50 p-4 text-sm text-red-700"
                                            role="alert"
                                        >
                                            {applicationError}
                                        </p>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={submitting || drafting}
                                        className="w-full rounded-xl bg-[#214E3D] px-6 py-3 font-semibold text-white transition hover:bg-[#183B2E] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                                    >
                                        {submitting
                                            ? "Submitting..."
                                            : "Submit Application"}
                                    </button>
                                </form>
                            </section>
                        )}
                    </>
                ) : null}
            </div>
        </main>
    );
}
