import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllChecklists, getChecklistBySlug } from "@/lib/checklists";
import { ChecklistForm } from "@/components/checklist-form";
import { SiteHeader } from "@/components/site-header";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
// Fail the build if request-specific data is accidentally introduced here.
export const dynamic = "error";
export const revalidate = false;

export async function generateStaticParams() {
  return (await getAllChecklists()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const checklist = await getChecklistBySlug((await params).slug);
  return { title: checklist ? `${checklist.title} Skills Checklist` : "Checklist not found" };
}

export default async function ChecklistPage({ params }: Props) {
  const checklist = await getChecklistBySlug((await params).slug);
  if (!checklist) notFound();

  return (
    <>
    <SiteHeader title={`${checklist.title} Skills Checklist`} />
    <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-6 py-12 sm:px-10">
      <Link href="/#checklists" className="screen-only inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-4">&larr; All checklists</Link>
      <p className="mt-6 text-sm font-bold text-slate-600">{checklist.category}</p>
      <h1 className="mt-3 break-words text-3xl font-bold tracking-tight sm:text-4xl">{checklist.title} Skills Checklist</h1>
      <p className="mt-4 max-w-2xl leading-relaxed text-slate-600">{checklist.description}</p>
      <ChecklistForm key={checklist.id} checklist={checklist} />
    </main>
    </>
  );
}
