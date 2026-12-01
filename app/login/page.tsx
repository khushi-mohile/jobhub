import { redirect } from "next/navigation";
import { getUserSession } from "@/lib/user-auth";
import LoginForm from "./LoginForm";

export default async function LoginPage() {
  if (await getUserSession()) redirect("/dashboard");
  return <LoginForm />;
}
