"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { profileFields, type JobProfile } from "@/lib/job-profile";

const inputStyle = "w-full rounded-lg border border-[#DCE7D8] bg-white px-3 py-2 text-[#292F28] focus-visible:outline-2 focus-visible:outline-[#214E3D]";

export default function ProfileForm({ initialProfile }: { initialProfile: JobProfile | null }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const skills = String(form.get("skills")).split(",").map((skill) => skill.trim()).filter(Boolean);
    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(form), skills }),
      });
      if (!response.ok) {
        const data = await response.json();
        setError(data.message ?? "Unable to save your profile. Try again.");
        return;
      }
      router.replace("/dashboard");
      router.refresh();
    } catch {
      setError("Unable to save your profile. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={saveProfile} className="mt-6 rounded-2xl border border-[#DCE7D8] bg-white p-5 sm:p-8">
      <fieldset disabled={saving} className="grid gap-5 sm:grid-cols-2">
        <label className="space-y-2 text-sm font-semibold sm:col-span-2">
          <span className="block">Headline</span>
          <input name="headline" defaultValue={initialProfile?.headline} maxLength={profileFields[0].limit}
            placeholder={profileFields[0].placeholder} className={inputStyle} />
        </label>
        <label className="space-y-2 text-sm font-semibold">
          <span className="block">Preferred role</span>
          <input name="role" defaultValue={initialProfile?.role} required maxLength={100}
            placeholder="Frontend Developer" className={inputStyle} />
        </label>
        <label className="space-y-2 text-sm font-semibold">
          <span className="block">Skills (comma-separated)</span>
          <input name="skills" defaultValue={initialProfile?.skills.join(", ")} required maxLength={1238}
            placeholder="React, Next.js, TypeScript" className={inputStyle} />
        </label>
        {profileFields.slice(1).map(({ name, label, limit, placeholder }) => (
          <label key={name} className="space-y-2 text-sm font-semibold">
            <span className="block">{label}</span>
            <textarea name={name} defaultValue={initialProfile?.[name]} maxLength={limit} placeholder={placeholder}
              rows={4} className={inputStyle} />
          </label>
        ))}
      </fieldset>
      {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={saving} className="mt-6 rounded-lg bg-[#214E3D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#193D30] disabled:opacity-60">
        {saving ? "Saving…" : "Save profile and see recommendations"}
      </button>
    </form>
  );
}
