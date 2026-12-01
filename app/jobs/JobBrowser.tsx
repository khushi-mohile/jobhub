
"use client";

import { useEffect, useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { emptyJobFilters, useJobFilters } from "@/app/components/AppProviders";
import Link from "next/link";
import JobCard from "@/app/components/JobCard";
import JobsNavigation from "@/app/components/JobsNavigation";
import type { Job } from "@/app/data/jobs";

export default function JobBrowser({ signedIn, initialSearch, initialCategory, initialType }: {
  signedIn: boolean;
  initialSearch: string;
  initialCategory: string;
  initialType: string;
}) {
  const source = initialSearch || initialCategory || initialType
    ? JSON.stringify([initialSearch, initialCategory, initialType])
    : null;
  const saved = useJobFilters((state) => state.filters);
  const savedSource = useJobFilters((state) => state.source);
  const update = useJobFilters((state) => state.update);
  const filters = source && source !== savedSource
    ? { search: initialSearch, category: initialCategory, type: initialType }
    : saved;
  const { search, category, type } = filters;
  const [debouncedSearch, setDebouncedSearch] = useState(search);

  useEffect(() => {
    if (source && source !== savedSource) {
      update({ search: initialSearch, category: initialCategory, type: initialType }, source);
    }
  }, [source, savedSource, initialSearch, initialCategory, initialType, update]);

  useEffect(() => {
    if (search === debouncedSearch) return;
    const timer = setTimeout(() => setDebouncedSearch(search), 500);
    return () => clearTimeout(timer);
  }, [search, debouncedSearch]);

  const query = useInfiniteQuery({
    queryKey: ["jobs", debouncedSearch.trim(), category, type],
    initialPageParam: 1,
    queryFn: async ({ pageParam, signal }): Promise<{
      data: Job[];
      currentPage: number;
      hasMore: boolean;
    }> => {
      const params = new URLSearchParams({ page: String(pageParam) });
      if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
      if (category) params.set("category", category);
      if (type) params.set("type", type);

      const response = await fetch(`/api/jobs?${params}`, { signal });
      if (!response.ok) throw new Error("Unable to load jobs. Please try again.");
      return response.json();
    },
    getNextPageParam: (lastPage) => lastPage.hasMore ? lastPage.currentPage + 1 : undefined,
  });

  const jobs = query.data?.pages.flatMap((page) => page.data) ?? [];
  const loading = query.isPending;
  const error = query.error?.message;
  const hasMore = query.hasNextPage;
  const loadingMore = query.isFetchingNextPage;

  function clearFilters() {
    update(emptyJobFilters, source);
    setDebouncedSearch("");
  }

  return (
    <main className="flex-1 bg-[#F7F4EC] px-6 py-12 text-[#292F28]">
      <div className="mx-auto max-w-6xl">
        {signedIn ? <JobsNavigation active="all" /> : <Link
          href="/"
          className="font-semibold text-[#214E3D] hover:underline"
        >
          ← Back to Home
        </Link>}

        <header className="mt-8">
          <h1 className="text-4xl font-bold text-[#214E3D]">
            {signedIn ? "All Jobs" : "Explore Jobs"}
          </h1>

          <p className="mt-3 text-[#647067]">
            Discover opportunities that match your skills and goals.
          </p>
        </header>

        {/* Search and filters */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={search}
            onChange={(event) => update({ ...filters, search: event.target.value }, source)}
            placeholder="Search job title, company, or skills..."
            aria-label="Search jobs"
            className="min-h-12 flex-1 rounded-xl border border-[#DCE7D8] bg-white px-4 outline-none focus:border-[#214E3D]"
          />

          <select
            value={category}
            onChange={(event) => {
              update({ ...filters, category: event.target.value }, source);
            }}
            aria-label="Filter by category"
            className="min-h-12 rounded-xl border border-[#DCE7D8] bg-white px-4 outline-none focus:border-[#214E3D]"
          >
            <option value="">All categories</option>
            <option value="Frontend Development">
              Frontend Development
            </option>
            <option value="Backend Development">
              Backend Development
            </option>
            <option value="AI & Machine Learning">
              AI &amp; Machine Learning
            </option>
            <option value="UI/UX Design">UI/UX Design</option>
          </select>

          <select
            value={type}
            onChange={(event) => {
              update({ ...filters, type: event.target.value }, source);
            }}
            aria-label="Filter by job type"
            className="rounded-lg border border-[#D8D5C9] bg-white px-4 py-3"
          >
            <option value="">All Job Types</option>
            <option value="Full-time">Full-time</option>
            <option value="Remote">Remote</option>
          </select>
        </div>

        {/* Loading state */}
        {loading && (
          <p className="mt-10 text-[#647067]" role="status">
            Loading jobs...
          </p>
        )}

        {/* Error state */}
        {!loading && error && (
          <div
            className="mt-10 rounded-xl border border-red-200 bg-white p-6"
            role="alert"
          >
            <p className="text-red-700">{error}</p>

            <button
              onClick={() => void (query.isFetchNextPageError ? query.fetchNextPage() : query.refetch())}
              className="mt-3 font-semibold text-[#214E3D] underline"
            >
              Please try again
            </button>
          </div>
        )}

        {/* Job listings */}
        {!loading && (!error || jobs.length > 0) && (
          <>
            <div className="mt-10 flex items-center justify-between gap-4">
              <h2 className="text-xl font-bold text-[#214E3D]">
                Available Jobs
              </h2>

              <p className="text-sm text-[#647067]">
                {jobs.length} {jobs.length === 1 ? "job" : "jobs"} found
              </p>
            </div>

            {jobs.length > 0 ? (
              <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {jobs.map((job) => (
                  <JobCard
                    key={job._id ?? job.id}
                    _id={job._id}
                    id={job.id}
                    title={job.title}
                    company={job.company}
                    location={job.location}
                    salary={job.salary}
                    type={job.type}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-2xl border border-[#DCE7D8] bg-white p-10 text-center">
                <h3 className="text-lg font-semibold text-[#214E3D]">
                  No jobs found
                </h3>

                <p className="mt-2 text-[#647067]">
                  Try a different search or category.
                </p>

                <button
                  onClick={clearFilters}
                  className="mt-5 font-semibold text-[#214E3D] underline"
                >
                  Clear filters
                </button>
              </div>
            )}

            {/* Load More button */}
            {hasMore && (
              <div className="mt-10 flex justify-center">
                <button
                  onClick={() => void query.fetchNextPage()}
                  disabled={loadingMore}
                  className="rounded-xl bg-[#214E3D] px-8 py-3 font-semibold text-white transition hover:bg-[#183B2E] disabled:opacity-50"
                >
                  {loadingMore ? "Loading..." : "Load More Jobs"}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
