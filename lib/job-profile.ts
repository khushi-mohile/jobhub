import { parsePreferences, type JobPreferences } from "./job-recommendations";

export const profileFields = [
  { name: "headline", label: "Headline", limit: 120, placeholder: "Frontend developer building accessible web apps" },
  { name: "experience", label: "Experience", limit: 1500, placeholder: "Roles, internships, volunteer work, and achievements" },
  { name: "education", label: "Education", limit: 1000, placeholder: "Degrees, coursework, and certifications" },
  { name: "projects", label: "Projects", limit: 1500, placeholder: "What you built, the tools you used, and your contribution" },
  { name: "expectations", label: "Job expectations", limit: 1000, placeholder: "Preferred location, remote or on-site work, job type, or career goals" },
] as const;

export type JobProfile = JobPreferences & Partial<Record<(typeof profileFields)[number]["name"], string>>;

export function parseJobProfile(value: unknown): JobProfile | null {
  const preferences = parsePreferences(value);
  if (!preferences || !value || typeof value !== "object") return null;

  const profile: JobProfile = { ...preferences };
  const fields = value as Record<string, unknown>;
  for (const { name, limit } of profileFields) {
    const text = fields[name];
    if (text === undefined) continue;
    if (typeof text !== "string" || text.length > limit) return null;
    if (text.trim()) profile[name] = text.trim();
  }
  return profile;
}
