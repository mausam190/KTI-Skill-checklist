"use client";

import { JSON_REQUEST_HEADERS } from "@/lib/request-security";
import { useState, type FormEvent } from "react";

export function AdminLogin() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/admin/login", { method: "POST", headers: JSON_REQUEST_HEADERS, body: JSON.stringify({ username: fields.get("username"), password: fields.get("password") }) });
      const result = await response.json();
      if (!response.ok) { setMessage(result.message); return; }
      form.reset();
      window.location.replace("/admin");
    } catch { setMessage("Unable to sign in. Please try again."); }
    finally { setBusy(false); }
  }
  return <form method="post" action="/api/admin/login" onSubmit={login} className="mt-8 space-y-5">
    <div><label htmlFor="username" className="mb-2 block font-bold">Username</label><input id="username" name="username" autoComplete="username" required maxLength={100} className="min-h-12 w-full rounded-lg border border-slate-500 p-3" /></div>
    <div><label htmlFor="password" className="mb-2 block font-bold">Password</label><input id="password" name="password" type="password" autoComplete="current-password" required maxLength={256} className="min-h-12 w-full rounded-lg border border-slate-500 p-3" /></div>
    {message && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">{message}</p>}
    <button disabled={busy} className="min-h-12 rounded-lg bg-accent px-6 py-3 font-bold text-primary-dark disabled:opacity-60">{busy ? "Signing in…" : "Sign in"}</button>
  </form>;
}
