import Image from "next/image";
import Link from "next/link";

export function SiteHeader({ title }: { title?: string }) {
  return (
    <header className="border-b border-primary/10 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-4 px-6 py-5 sm:px-10">
        <Link href="/" aria-label="KTI Health home" className="shrink-0 rounded-sm">
          <Image
            src="/images/kti-health-logo.png"
            alt="KTI Health"
            width={165}
            height={104}
            priority
            className="h-auto w-28"
          />
        </Link>
        {title && <p className="min-w-0 flex-1 break-words text-lg font-bold sm:text-xl">{title}</p>}
        <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-2 sm:gap-5">
          <Link href="/#checklists" className="inline-flex min-h-11 items-center rounded-lg bg-accent px-4 py-2 text-sm font-bold text-primary-dark hover:bg-accent-hover">Checklists</Link>
          <a href="#contact" className="inline-flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-bold hover:bg-primary-light">Contact</a>
        </nav>
      </div>
    </header>
  );
}
