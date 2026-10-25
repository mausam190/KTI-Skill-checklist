"use client";

import { JSON_REQUEST_HEADERS } from "@/lib/request-security";
import { useState } from "react";

export function AdminControls({ print = false }: { print?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function logout() {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/admin/logout", { method: "POST", headers: JSON_REQUEST_HEADERS, body: "{}" });
      if (response.ok || response.status === 401) window.location.replace("/admin/login");
      else setError("Could not sign out. Please retry.");
    } catch { setError("Could not sign out. Please retry."); }
    finally { setBusy(false); }
  }
  return <div className="screen-only flex flex-wrap items-center gap-3">
    {print && <button onClick={() => window.print()} className="min-h-11 rounded-lg border border-primary px-4 py-2 font-bold">Print checklist</button>}
    <button onClick={logout} disabled={busy} className="min-h-11 rounded-lg border border-primary px-4 py-2 font-bold disabled:opacity-60">Sign out</button>
    {error && <p role="alert" className="text-red-800">{error}</p>}
  </div>;
}
