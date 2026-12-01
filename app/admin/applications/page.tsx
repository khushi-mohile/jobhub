
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import ApplicationsDashboard from "./ApplicationsDashboard";

export const runtime = "nodejs";

export default async function ApplicationsPage() {
    const session = await getAdminSession();

    if (!session) {
        redirect("/admin/login");
    }

    return <ApplicationsDashboard />;
}
