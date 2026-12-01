
"use client";

import { useEffect, useState } from "react";
import JobCard from "@/app/components/JobCard";
import type { Job } from "@/app/data/jobs";

const categories = [
  {
    name: "Frontend Development",
    skills: "React, Next.js, TypeScript",
    icon: "⌘",
  },
  {
    name: "Backend Development",
    skills: "Node.js, APIs, Databases",
    icon: "◈",
  },
  {
    name: "AI & Machine Learning",
    skills: "Python, AI, LLMs",
    icon: "✳",
  },
  {
    name: "UI/UX Design",
    skills: "Figma, Design Systems",
    icon: "✧",
  },
];

export default function Home() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchJobs() {
      try {
        const response = await fetch("/api/jobs");

        if (!response.ok) {
          throw new Error("Failed to fetch jobs");
        }

        const result: {
          success: boolean;
          count: number;
          data: Job[];
        } = await response.json();

        setJobs(result.data);
      } catch {
        setError("Unable to load featured jobs. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    fetchJobs();
  }, []);

  return (
    <main className="flex-1 bg-[#F7F4EC] text-[#292F28]">
      {/* Navigation */}
      <nav className="sticky top-0 z-20 border-b border-[#DCE7D8] bg-[#F7F4EC]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <a href="/" className="text-2xl font-extrabold tracking-tight">
            Job<span className="text-[#214E3D]">Hub</span>
          </a>

          <div className="hidden items-center gap-8 text-sm font-medium text-[#647067] md:flex">
            <a href="/jobs" className="transition hover:text-[#214E3D]">
              Find Jobs
            </a>
            <a href="#categories" className="transition hover:text-[#214E3D]">
              Categories
            </a>
            <a href="#featured" className="transition hover:text-[#214E3D]">
              Featured Jobs
            </a>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="/login"
              className="hidden rounded-lg px-4 py-2 text-sm font-semibold transition hover:bg-[#DCE7D8] sm:block"
            >
              Log in
            </a>

            <a
              href="/register"
              className="rounded-xl bg-[#214E3D] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#193D30]"
            >
              Sign up
            </a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#F7F4EC] via-white to-[#DCE7D8]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-28">
          <div>
            <span className="inline-flex rounded-full border border-[#DCE7D8] bg-white px-4 py-2 text-sm font-medium text-[#214E3D] shadow-sm">
              ✦ Your next opportunity starts here
            </span>

            <h1 className="mt-7 text-5xl font-extrabold leading-tight tracking-tight sm:text-6xl">
              Discover work
              <br />
              that moves you
              <span className="block text-[#214E3D]">forward.</span>
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-8 text-[#647067]">
              Explore opportunities, connect with great teams, and find a role
              that fits your skills and ambitions.
            </p>

            <form
              action="/jobs"
              className="mt-9 flex max-w-xl flex-col gap-3 rounded-2xl border border-[#DCE7D8] bg-white p-3 shadow-lg shadow-[#214E3D]/10 sm:flex-row"
            >
              <input
                name="search"
                type="search"
                placeholder="Job title, skill, or company"
                className="min-w-0 flex-1 rounded-xl bg-transparent px-3 py-3 text-sm text-[#292F28] outline-none placeholder:text-[#879087] focus:ring-2 focus:ring-[#DCE7D8]"
              />

              <button
                type="submit"
                className="rounded-xl bg-[#214E3D] px-6 py-3 font-semibold text-white transition hover:bg-[#193D30]"
              >
                Search jobs →
              </button>
            </form>

            <p className="mt-4 text-sm text-[#647067]">
              Popular:{" "}
              <span className="font-medium text-[#292F28]">
                React.js · Next.js · Python · Remote
              </span>
            </p>

            <div className="mt-8 flex flex-wrap gap-8">
              <div>
                <p className="text-2xl font-extrabold text-[#214E3D]">500+</p>
                <p className="mt-1 text-sm text-[#647067]">
                  Sample opportunities
                </p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-[#214E3D]">50+</p>
                <p className="mt-1 text-sm text-[#647067]">
                  Sample companies
                </p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-[#214E3D]">Easy</p>
                <p className="mt-1 text-sm text-[#647067]">
                  Job discovery
                </p>
              </div>
            </div>
          </div>

          {/* Decorative job preview */}
          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute -right-4 -top-5 h-40 w-40 rounded-full bg-[#DCE7D8] blur-3xl" />
            <div className="absolute -bottom-6 -left-5 h-40 w-40 rounded-full bg-[#EBD8C5] blur-3xl" />

            <div className="relative rounded-3xl border border-white bg-white/90 p-6 shadow-2xl shadow-[#214E3D]/10 sm:p-8">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[#647067]">
                    Career opportunities
                  </p>
                  <h2 className="mt-1 text-xl font-bold">Find your fit</h2>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCE7D8] text-2xl text-[#214E3D]">
                  ↗
                </div>
              </div>

              <div className="mt-7 space-y-4">
                <div className="rounded-2xl border border-[#E8E9E0] p-4 transition hover:border-[#214E3D]">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#DCE7D8] font-bold text-[#214E3D]">
                      T
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">Frontend Developer</h3>
                      <p className="mt-1 text-sm text-[#647067]">
                        Technology · Remote
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#214E3D]">
                      New
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E8E9E0] p-4 transition hover:border-[#214E3D]">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F3E2D2] font-bold text-[#8C4F2E]">
                      W
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">Product Designer</h3>
                      <p className="mt-1 text-sm text-[#647067]">
                        Design · Hybrid
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#8C4F2E]">
                      Hiring
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#214E3D] p-5 text-white">
                  <p className="text-sm text-[#DCE7D8]">
                    Your next chapter begins with
                  </p>
                  <p className="mt-1 text-2xl font-bold">
                    one great opportunity.
                  </p>
                  <a
                    href="/jobs"
                    className="mt-4 inline-block text-sm font-semibold text-[#F3C69F] transition hover:underline"
                  >
                    Explore open jobs →
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-20">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-[#8C4F2E]">
              Find your direction
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Explore by <span className="text-[#214E3D]">category</span>
            </h2>
          </div>

          <a
            href="/jobs"
            className="text-sm font-semibold text-[#214E3D] hover:underline"
          >
            Browse all jobs →
          </a>
        </div>

        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <a
              key={category.name}
              href={`/jobs?category=${encodeURIComponent(category.name)}`}
              className="group rounded-2xl border border-[#DCE7D8] bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-[#214E3D] hover:shadow-xl hover:shadow-[#214E3D]/10"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#DCE7D8] text-2xl font-bold text-[#214E3D] transition group-hover:bg-[#214E3D] group-hover:text-white">
                {category.icon}
              </div>

              <h3 className="mt-5 font-bold text-[#292F28]">
                {category.name}
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#647067]">
                {category.skills}
              </p>

              <p className="mt-5 text-sm font-semibold text-[#214E3D]">
                Explore roles →
              </p>
            </a>
          ))}
        </div>
      </section>

      {/* Featured Jobs */}
      <section id="featured" className="scroll-mt-20 bg-[#F0F0E6] py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-[#8C4F2E]">
              Handpicked for you
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Featured jobs
            </h2>
            <p className="mt-3 text-[#647067]">
              Explore opportunities to take your career forward.
            </p>
          </div>

          <div className="mt-9 grid gap-5 lg:grid-cols-2">
            {loading ? (
              <p className="text-[#647067]">Loading featured jobs...</p>
            ) : error ? (
              <p className="text-red-600">{error}</p>
            ) : jobs.length > 0 ? (
              jobs.slice(0, 4).map((job) => (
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
              ))
            ) : (
              <p className="text-[#647067]">
                No jobs available right now.
              </p>
            )}
          </div>

          <div className="mt-10 text-center">
            <a
              href="/jobs"
              className="inline-flex rounded-xl border border-[#214E3D] bg-white px-6 py-3 font-semibold text-[#214E3D] transition hover:bg-[#214E3D] hover:text-white"
            >
              View all jobs →
            </a>
          </div>
        </div>
      </section>

    </main>
  );
}
