import { redirect } from "next/navigation";
import { adminSession } from "@/lib/server/admin-auth";
import { SiteHeader } from "@/components/site-header";
import { AdminLogin } from "@/components/admin-login";

export default async function AdminLoginPage() {
  if (await adminSession()) redirect("/admin");
  return <><SiteHeader /><main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-lg flex-1 px-6 py-14"><div className="rounded-xl border border-slate-300 bg-white p-6"><h1 className="text-3xl font-bold">Admin sign in</h1><p className="mt-3 text-slate-600">KTI Health recruiting access.</p><AdminLogin /></div></main></>;
}
