"use server";

import { redirect } from "next/navigation";
import { destroyUserSession } from "@/lib/user-auth";

export async function logout() {
  await destroyUserSession();
  redirect("/login");
}
