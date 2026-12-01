import { z } from "zod";

export const profileFields = [
  { name: "headline", label: "Headline", limit: 120, placeholder: "Frontend developer building accessible web apps" },
  { name: "experience", label: "Experience", limit: 1500, placeholder: "Roles, internships, volunteer work, and achievements" },
  { name: "education", label: "Education", limit: 1000, placeholder: "Degrees, coursework, and certifications" },
  { name: "projects", label: "Projects", limit: 1500, placeholder: "What you built, the tools you used, and your contribution" },
  { name: "expectations", label: "Job expectations", limit: 1000, placeholder: "Preferred location, remote or on-site work, job type, or career goals" },
] as const;

const skillsSchema = z.array(z.string().max(60).trim().min(1))
  .min(1, "Enter at least one skill.")
  .max(20, "Enter up to 20 skills.")
  .transform((skills) => skills.filter((skill, index) =>
    skills.findIndex((other) => other.toLowerCase() === skill.toLowerCase()) === index,
  ));

const optionalText = ({ limit }: (typeof profileFields)[number]) =>
  z.string().max(limit).trim().optional().transform((text) => text || undefined);

const jobProfileSchema = z.object({
  role: z.string().max(100).trim().min(1, "Enter your preferred role."),
  skills: skillsSchema,
  headline: optionalText(profileFields[0]),
  experience: optionalText(profileFields[1]),
  education: optionalText(profileFields[2]),
  projects: optionalText(profileFields[3]),
  expectations: optionalText(profileFields[4]),
});

export const profileFormSchema = jobProfileSchema.extend({
  skills: z.string().transform((text) => text.split(",").map((skill) => skill.trim()).filter(Boolean))
    .pipe(skillsSchema),
});

export type JobProfile = z.output<typeof jobProfileSchema>;
export type ProfileFormInput = z.input<typeof profileFormSchema>;

export function parseJobProfile(value: unknown): JobProfile | null {
  const parsed = jobProfileSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}
