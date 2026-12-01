import { redirect } from "next/navigation";
import { getUserSession } from "@/lib/user-auth";
import RegisterForm from "./RegisterForm";

export default async function RegisterPage() {
  if (await getUserSession()) redirect("/dashboard");
  return <RegisterForm />;
}
