import { ChecklistDirectory } from "@/components/checklist-directory";
import { getAllChecklists } from "@/lib/checklists";
import { SiteHeader } from "@/components/site-header";

export default async function HomePage() {
  const checklists = await getAllChecklists();
  const summaries = checklists.map(({ id, slug, title, category, description }) => ({
    id, slug, title, category, description,
  }));

  return (
    <>
    <SiteHeader />
    <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-6 py-12 sm:px-10 sm:py-16">
      <div className="mb-10 max-w-2xl">
        <div className="mb-5 h-1 w-12 rounded-full bg-accent" />
        <p className="mb-4 text-xs font-bold tracking-[0.16em] uppercase text-slate-600">KTI Health / Skills &amp; competencies</p>
        <h1 className="text-4xl leading-tight font-bold tracking-tight sm:text-5xl">Skills Checklists</h1>
        <p className="mt-5 text-lg leading-relaxed text-slate-600">Find the skills checklist for your specialty. Browse by category or search by name to get started.</p>
      </div>
      <ChecklistDirectory checklists={summaries} />
    </main>
    </>
  );
}
