import { ObjectId } from "mongodb";
import { redirect } from "next/navigation";
import JobsNavigation from "@/app/components/JobsNavigation";
import { loadJobProfile } from "@/lib/load-job-profile";
import { getMongoClient } from "@/lib/mongodb";
import { getUserSession } from "@/lib/user-auth";
import ProfileForm from "./ProfileForm";

export default async function ProfilePage() {
  const user = await getUserSession();
  if (!user || !ObjectId.isValid(user.id)) redirect("/login");

  let profile;
  let unavailable = false;
  try {
    profile = await loadJobProfile((await getMongoClient()).db("jobhub"), user.id);
  } catch (error) {
    console.error("Unable to load job profile:", error);
    unavailable = true;
  }

  return (
    <main className="flex-1 bg-[#F7F4EC] px-4 py-10 text-[#292F28]">
      <div className="mx-auto max-w-5xl">
        <JobsNavigation active="profile" />
        <h1 className="mt-8 text-3xl font-bold text-[#214E3D]">My Profile</h1>
        <p className="mt-2 text-sm text-[#647067]">JobHub uses these details to personalize your job recommendations.</p>
        {unavailable ? (
          <p role="alert" className="mt-6 text-red-700">Your profile is temporarily unavailable. Refresh the page to try again.</p>
        ) : <ProfileForm initialProfile={profile ?? null} />}
      </div>
    </main>
  );
}
