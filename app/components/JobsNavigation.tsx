import Link from "next/link";
import { logout } from "@/app/dashboard/actions";

const views = [
  { id: "recommended", label: "Recommended Jobs", href: "/dashboard" },
  { id: "all", label: "All Jobs", href: "/jobs" },
  { id: "profile", label: "My Profile", href: "/profile" },
] as const;

export default function JobsNavigation({ active }: { active: (typeof views)[number]["id"] }) {
  return (
    <nav aria-label="Job views" className="flex flex-wrap items-center gap-3">
      {views.map(({ id, label, href }) => (
        <Link
          key={id}
          href={href}
          aria-current={id === active ? "page" : undefined}
          className={`rounded-lg border border-[#214E3D] px-4 py-2.5 text-sm font-semibold ${
            id === active ? "bg-[#214E3D] text-white" : "bg-white text-[#214E3D] hover:bg-[#DCE7D8]"
          }`}
        >
          {label}
        </Link>
      ))}
      <form action={logout} className="sm:ml-auto">
        <button type="submit" className="rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50">
          Log out
        </button>
      </form>
    </nav>
  );
}
