import { getUserSession } from "@/lib/user-auth";
import JobBrowser from "./JobBrowser";

export default async function JobsPage({ searchParams }: PageProps<"/jobs">) {
  const [user, params] = await Promise.all([getUserSession(), searchParams]);
  const search = typeof params.search === "string" ? params.search : "";
  const category = typeof params.category === "string" ? params.category : "";
  const type = typeof params.type === "string" ? params.type : "";

  return (
    <JobBrowser
      key={JSON.stringify([search, category, type])}
      signedIn={Boolean(user)}
      initialSearch={search}
      initialCategory={category}
      initialType={type}
    />
  );
}
