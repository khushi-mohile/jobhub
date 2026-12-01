import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";

import { getUserSession } from "@/lib/user-auth";
import MyApplications from "./MyApplications";
import RecommendedJobs from "./RecommendedJobs";

export const runtime = "nodejs";

export default async function DashboardPage() {
    const user = await getUserSession();

    if (!user || !ObjectId.isValid(user.id)) {
        redirect("/login");
    }

    return (
        <MyApplications
            recommendations={<RecommendedJobs userId={user.id} />}
            user={{
                name: user.name,
                email: user.email,
            }}
        />
    );
}
