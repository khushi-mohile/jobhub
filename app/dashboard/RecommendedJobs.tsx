"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import JobCard from "@/app/components/JobCard";
import type { JobRecommendation } from "@/lib/job-recommendations";

type Result = {
  source: "ai" | "skills" | "profile-required";
  recommendations: JobRecommendation[];
  related: JobRecommendation[];
};

export default function RecommendedJobs({ userId }: { userId: string }) {
  const { data: result, error, isFetching, refetch } = useQuery({
    queryKey: ["recommendations", userId],
    queryFn: async ({ signal }): Promise<Result> => {
      const response = await fetch("/api/ai/recommendations", { signal, cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Unable to load recommendations. Try again.");
      return data;
    },
  });

  return (
    <section className="mt-8 rounded-2xl border border-[#DCE7D8] bg-[#F0F0E6] p-5 sm:p-6" aria-labelledby="recommended-jobs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="recommended-jobs" className="text-xl font-bold text-gray-900">Recommended for you</h2>
        <Link href="/profile" className="text-sm font-semibold text-[#214E3D] underline-offset-4 hover:underline">
          {result?.source === "profile-required" ? "Complete my profile" : "Edit my profile"}
        </Link>
      </div>
      {error && !isFetching ? (
        <div role="alert" className="mt-4 text-sm text-red-700">
          <p>{error.message}</p>
          <button type="button" className="mt-2 font-semibold underline" onClick={() => void refetch()}>Try again</button>
        </div>
      ) : (
        <p role="status" className="mt-3 text-sm text-[#647067]">
          {!result ? "Finding jobs based on your profile…"
            : result.source === "profile-required" ? "Add a preferred role and skills in My Profile to get recommendations."
            : !result.recommendations.length ? "No open jobs match your preferred role and every skill listed in your profile yet."
            : result.source === "ai" ? "Ranked with AI using your profile"
            : "Ranked by your preferred role and skills"}
        </p>
      )}
      {!!result?.recommendations.length && (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {result.recommendations.map(({ job, reason }) => (
            <li key={job._id}><JobCard {...job} matchReason={reason} /></li>
          ))}
        </ul>
      )}
      {!!result?.related.length && (
        <section className="mt-8 border-t border-[#DCE7D8] pt-6" aria-labelledby="related-jobs">
          <h2 id="related-jobs" className="text-xl font-bold text-gray-900">Related Jobs</h2>
          <p className="mt-2 text-sm text-[#647067]">Explore openings that match your preferred role or some of your skills.</p>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {result.related.map(({ job, reason }) => (
              <li key={job._id}><JobCard {...job} matchReason={reason} /></li>
            ))}
          </ul>
        </section>
      )}
    </section>
  );
}
