import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import AdminLayoutClient from "./adminlayoutclient";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  // console.log("[admin/layout] getCurrentUser:", user);

  if (!user) {
    // console.log("[admin/layout] No user, redirecting to /login");
    redirect("/login");
  }

  // TEMPORARY: Bypassing admin check to test auth
  // TODO: Remove after debugging
  // console.log("[admin/layout] TEMPORARY: Bypassing is_admin check");
  
  // if (!user.profile?.is_admin) {
  //   console.log("[admin/layout] Not admin, redirecting to /");
  //   redirect("/");
  // }

  return <AdminLayoutClient>{children}</AdminLayoutClient>;
}
