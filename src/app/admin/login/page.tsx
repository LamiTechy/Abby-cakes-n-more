"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Loader2, Lock, ShieldCheck } from "lucide-react";
import { Mark } from "@/components/brand";

function LoginForm({ defaultEmail }: { defaultEmail: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/admin";

  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const res = await signIn("credentials", { email, password, redirect: false });
    if (res?.error) {
      setBusy(false);
      setError("Those details didn't work — try again.");
      return;
    }
    router.push(next);
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="w-full max-w-sm">
      <div className="flex flex-col items-center text-center">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white ring-1 ring-champagne-soft shadow-soft">
          <Mark className="h-9 w-9" />
        </span>
        <p className="label-caps mt-4 text-gold-dark">Abby Cakes &amp; More</p>
        <h1 className="display mt-1 text-[1.7rem]">Studio admin</h1>
        <p className="mt-1 text-sm text-cocoa-faint">Orders, requests and the catalogue.</p>
      </div>

      <label className="mt-6 block">
        <span className="label-caps mb-1.5 block text-cocoa-faint">Email</span>
        <input
          type="email"
          required
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl border border-champagne-soft bg-white px-4 py-3 text-sm text-cocoa focus:border-raspberry focus:outline-none focus:ring-2 focus:ring-raspberry/20"
        />
      </label>
      <label className="mt-3 block">
        <span className="label-caps mb-1.5 block text-cocoa-faint">Password</span>
        <input
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="w-full rounded-xl border border-champagne-soft bg-white px-4 py-3 text-sm text-cocoa placeholder:text-cocoa-faint/60 focus:border-raspberry focus:outline-none focus:ring-2 focus:ring-raspberry/20"
        />
      </label>

      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-raspberry-soft px-4 py-2.5 text-sm font-semibold text-raspberry-dark">
          {error}
        </p>
      )}

      <button type="submit" disabled={busy} className="btn btn-primary mt-5 w-full">
        {busy ? (
          <>
            <Loader2 size={16} className="animate-spin" /> Signing in…
          </>
        ) : (
          <>
            <Lock size={15} /> Sign in
          </>
        )}
      </button>

      <p className="mt-4 flex items-start gap-2 text-center text-[0.7rem] leading-relaxed text-cocoa-faint">
        <ShieldCheck size={13} className="mt-0.5 shrink-0" />
        Set <code className="font-bold text-cocoa-soft">ADMIN_EMAIL</code> and{" "}
        <code className="font-bold text-cocoa-soft">ADMIN_PASSWORD</code> in .env.local to
        enable access.
      </p>
    </form>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="grain relative grid min-h-dvh place-items-center overflow-hidden bg-cream px-5 py-10">
      <div className="blob -left-16 top-10 h-56 w-56 bg-blush" />
      <div className="blob -right-16 bottom-10 h-52 w-52 bg-champagne-soft" />
      <div className="relative z-10 w-full max-w-sm rounded-sheet border border-champagne-soft bg-white/85 p-7 shadow-lift backdrop-blur">
        <Suspense
          fallback={
            <div className="grid py-16 place-items-center text-sm text-cocoa-faint">Loading…</div>
          }
        >
          <LoginForm defaultEmail={process.env.ADMIN_EMAIL ?? "admin@abbycakes.ng"} />
        </Suspense>
      </div>
    </div>
  );
}
