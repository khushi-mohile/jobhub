"use client";

import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { profileFields, profileFormSchema, type JobProfile, type ProfileFormInput } from "@/lib/job-profile";

const inputStyle = "w-full rounded-lg border border-[#DCE7D8] bg-white px-3 py-2 text-[#292F28] focus-visible:outline-2 focus-visible:outline-[#214E3D]";

export default function ProfileForm({ initialProfile }: { initialProfile: JobProfile | null }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } =
    useForm<ProfileFormInput, unknown, JobProfile>({
      resolver: zodResolver(profileFormSchema),
      defaultValues: {
        ...initialProfile,
        role: initialProfile?.role ?? "",
        skills: initialProfile?.skills.join(", ") ?? "",
      },
    });

  async function saveProfile(profile: JobProfile) {
    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      if (!response.ok) {
        const data = await response.json();
        setError("root", { message: data.message ?? "Unable to save your profile. Try again." });
        return;
      }
      await queryClient.invalidateQueries({ queryKey: ["recommendations"] });
      router.replace("/dashboard");
      router.refresh();
    } catch {
      setError("root", { message: "Unable to save your profile. Try again." });
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(saveProfile)} className="mt-6 rounded-2xl border border-[#DCE7D8] bg-white p-5 sm:p-8">
      <fieldset disabled={isSubmitting} className="grid gap-5 sm:grid-cols-2">
        <label className="space-y-2 text-sm font-semibold sm:col-span-2">
          <span className="block">Headline</span>
          <input {...register("headline")} maxLength={profileFields[0].limit} aria-invalid={!!errors.headline}
            placeholder={profileFields[0].placeholder} className={inputStyle} />
          {errors.headline && <span className="block text-red-700" role="alert">{errors.headline.message}</span>}
        </label>
        <label className="space-y-2 text-sm font-semibold">
          <span className="block">Preferred role</span>
          <input {...register("role")} required maxLength={100} aria-invalid={!!errors.role}
            aria-describedby={errors.role ? "profile-role-error" : undefined}
            placeholder="Frontend Developer" className={inputStyle} />
          {errors.role && <span id="profile-role-error" className="block text-red-700" role="alert">{errors.role.message}</span>}
        </label>
        <label className="space-y-2 text-sm font-semibold">
          <span className="block">Skills (comma-separated)</span>
          <input {...register("skills")} required maxLength={1238} aria-invalid={!!errors.skills}
            aria-describedby={errors.skills ? "profile-skills-error" : undefined}
            placeholder="React, Next.js, TypeScript" className={inputStyle} />
          {errors.skills && <span id="profile-skills-error" className="block text-red-700" role="alert">
            {errors.skills.message ?? "Each skill must be 60 characters or fewer."}
          </span>}
        </label>
        {profileFields.slice(1).map(({ name, label, limit, placeholder }) => (
          <label key={name} className="space-y-2 text-sm font-semibold">
            <span className="block">{label}</span>
            <textarea {...register(name)} maxLength={limit} placeholder={placeholder} aria-invalid={!!errors[name]}
              rows={4} className={inputStyle} />
            {errors[name] && <span className="block text-red-700" role="alert">{errors[name]?.message}</span>}
          </label>
        ))}
      </fieldset>
      {errors.root && <p role="alert" className="mt-4 text-sm text-red-700">{errors.root.message}</p>}
      <button type="submit" disabled={isSubmitting} className="mt-6 rounded-lg bg-[#214E3D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#193D30] disabled:opacity-60">
        {isSubmitting ? "Saving…" : "Save profile and see recommendations"}
      </button>
    </form>
  );
}
