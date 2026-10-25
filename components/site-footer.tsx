import Link from "next/link";

export function SiteFooter() {
  return (
    <footer id="contact" className="border-t border-primary/15 bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-10 sm:grid-cols-2 sm:px-10">
        <div>
          <h2 className="text-lg font-bold">Contact KTI Health</h2>
          <p className="mt-2 text-sm text-slate-600">Healthcare staffing &amp; services</p>
          <address className="mt-4 space-y-1 text-sm leading-relaxed text-slate-600 not-italic">
            <p>Email: <a href="mailto:hr@ktihealth.com" className="underline underline-offset-4 hover:text-primary-dark">hr@ktihealth.com</a></p>
            <p>Phone: <a href="tel:+18322515160" className="underline underline-offset-4 hover:text-primary-dark">832-251-5160</a></p>
            <p>Office address: KNITTECH INC, 2901 Wilcrest Dr, Houston, TX 77042</p>
          </address>
          <p className="mt-3 text-xs text-slate-600">Placeholder contact details.</p>
        </div>
        <div className="sm:text-right">
          <Link href="/privacy" className="inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-4 hover:text-primary-dark">Privacy notice</Link>
          <p className="mt-2 text-sm text-slate-600">KTI Health Skills Checklists</p>
        </div>
      </div>
    </footer>
  );
}
