import { requireAdmin } from "@/lib/server/admin-auth";
import { listAdminSubmissions } from "@/lib/server/admin-submissions";
import { getDatabase } from "@/lib/server/database";
import { getAllChecklists } from "@/lib/checklists";
import { SiteHeader } from "@/components/site-header";
import { AdminControls } from "@/components/admin-controls";
import { AdminDirectory } from "@/components/admin-directory";

export default async function AdminPage() {
  await requireAdmin();
  const data = await (async () => {
    try {
      const [initial, domains, saved] = await Promise.all([
        listAdminSubmissions({ checklist: "", name: "", from: "", to: "", page: 1 }), getAllChecklists(),
        getDatabase().submission.findMany({ distinct: ["checklistSlug"], select: { checklistSlug: true } }),
      ]);
      const checklists = domains.map(({ slug, title }) => ({ slug, title }));
      for (const { checklistSlug } of saved) if (!checklists.some(({ slug }) => slug === checklistSlug)) checklists.push({ slug: checklistSlug, title: checklistSlug });
      return { initial, checklists };
    } catch { return null; }
  })();
  return <><SiteHeader /><main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-6 py-10 sm:px-10"><div className="flex flex-wrap items-center justify-between gap-4"><h1 className="text-3xl font-bold">Submissions</h1><AdminControls /></div>{data ? <AdminDirectory {...data} /> : <p role="alert" className="mt-6">Submissions are temporarily unavailable. Please try again later.</p>}</main></>;
}
