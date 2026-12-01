
import Link from "next/link";

type JobCardProps = {
  id?: number;
  _id?: string;
  title: string;
  company: string;
  location: string;
  salary: string;
  type: string;
  matchReason?: string;
};

export default function JobCard({
  id,
  _id,
  title,
  company,
  location,
  salary,
  type,
  matchReason,
}: JobCardProps) {
  const jobId = _id ?? id;

  return (
    <article className="flex h-full flex-col rounded-2xl border border-[#DCE7D8] bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg">
      <span className="w-fit rounded-full bg-[#DCE7D8] px-3 py-1 text-xs font-semibold text-[#214E3D]">
        {type}
      </span>

      <h3 className="mt-4 text-xl font-bold text-[#214E3D]">
        {title}
      </h3>

      <p className="mt-2 text-sm text-[#647067]">
        {company} · {location}
      </p>

      <p className="mt-4 font-semibold text-[#8C4F2E]">
        {salary}
      </p>

      {matchReason && (
        <p className="mt-3 text-sm leading-6 text-[#647067]">{matchReason}</p>
      )}

      <Link
        href={`/jobs/${jobId}`}
        className="mt-6 inline-flex w-fit items-center rounded-lg bg-[#214E3D] px-4 py-2 font-semibold text-white transition hover:bg-[#193D30]"
      >
        View Job →
      </Link>
    </article>
  );
}
