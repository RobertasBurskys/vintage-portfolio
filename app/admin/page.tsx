import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AdminLogin } from "@/components/admin-login";
import { AdminDashboard } from "@/components/admin-dashboard";
export const metadata = { title: "Private access" };
export default async function AdminPage() {
  const supabase = await createClient(); const {data:{user}} = await supabase.auth.getUser();
  if (!user) return <main className="admin-shell"><div className="admin-login-wrap"><p className="eyebrow">LIUSTRA / PRIVATE ACCESS</p><h1>Welcome back<span>.</span></h1><p>Sign in to curate the archive.</p><AdminLogin/></div></main>;
  const [{data:collections},{data:items}] = await Promise.all([
    supabase.from("collections").select("*").order("sort_order"),
    supabase.from("items").select("*, collections(title)").order("created_at",{ascending:false})
  ]);
  return <AdminDashboard email={user.email || ""} collections={collections || []} items={items || []}/>;
}
