import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { GROK_PROVIDERS, authClient, authEnabled, signIn } from "@/lib/auth/client";
import { Logo } from "@/components/site/logo";
import { ownerExists } from "@/lib/gym/public-api";

export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>) => ({
    next: typeof search.next === "string" && search.next.startsWith("/admin") ? search.next : "/admin",
  }),
  component: LoginPage,
});

function LoginPage() {
  const { next } = Route.useSearch();
  const [mode, setMode] = useState<"sign-in" | "setup">("sign-in");
  const [hasOwner, setHasOwner] = useState(true);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  useEffect(() => {
    void ownerExists()
      .then((result) => {
        setHasOwner(result.exists);
        if (!result.exists) setMode("setup");
      })
      .catch(() => setHasOwner(false));
  }, []);

  async function onEmail(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      if (password.length < 8) throw new Error("Use at least 8 characters.");
      if (mode === "setup") {
        if (!name.trim()) throw new Error("Add the owner name.");
        const result = await authClient.signUp.email({
          email,
          password,
          name: name.trim(),
          callbackURL: next,
        });
        if (result.error) throw new Error(result.error.message ?? "Could not create the owner account.");
      } else {
        const result = await authClient.signIn.email({ email, password, callbackURL: next });
        if (result.error) throw new Error(result.error.message ?? "Sign-in failed.");
      }
      window.location.href = next;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Sign-in failed.");
      setPending(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-ink lg:grid-cols-2">
      <section className="flex flex-col justify-between border-b border-line px-6 py-8 lg:border-r lg:border-b-0 lg:px-12 lg:py-12">
        <Logo />
        <div className="py-12">
          <p className="text-xs font-semibold tracking-brand text-lime">OWNER ACCESS</p>
          <h1 className="mt-3 font-display text-4xl font-extrabold uppercase italic sm:text-5xl">
            Run the gym from here.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
            Enquiries, programs, membership plans, photographs and the public pages are edited after sign-in. The first account becomes the owner. Later accounts do not get access unless they are that owner.
          </p>
        </div>
        <Link to="/" className="text-sm text-muted hover:text-lime">
          Back to the website
        </Link>
      </section>
      <section className="flex items-center px-6 py-10 lg:px-12">
        <div className="w-full max-w-md space-y-4">
          {!authEnabled ? <p className="text-sm text-muted">Sign-in is disabled.</p> : null}
          {GROK_PROVIDERS.map((provider) => (
            <button
              key={provider.providerId}
              type="button"
              className="pill pill-ghost w-full"
              onClick={() => void signIn(provider.providerId, { callbackURL: next }).catch((caught) => setError(caught instanceof Error ? caught.message : "Sign-in failed."))}
            >
              Continue with {provider.label}
            </button>
          ))}
          <p className="text-center text-xs tracking-brand text-muted">OR EMAIL</p>
          <form onSubmit={onEmail} className="grid gap-3">
            {mode === "setup" ? (
              <label>
                <span className="field-label">Owner name</span>
                <input className="admin-input" value={name} onChange={(event) => setName(event.target.value)} />
              </label>
            ) : null}
            <label>
              <span className="field-label">Email</span>
              <input className="admin-input" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </label>
            <label>
              <span className="field-label">Password</span>
              <input className="admin-input" type="password" autoComplete={mode === "setup" ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} required />
            </label>
            {error ? <p className="text-sm text-danger">{error}</p> : null}
            <button type="submit" className="pill pill-solid" disabled={pending}>
              {pending ? "Please wait…" : mode === "setup" ? "Create owner account" : "Sign in"}
            </button>
          </form>
          {!hasOwner && mode === "sign-in" ? (
            <button type="button" className="text-sm text-lime" onClick={() => setMode("setup")}>
              Set up the owner account
            </button>
          ) : null}
          {hasOwner && mode === "setup" ? (
            <button type="button" className="text-sm text-lime" onClick={() => setMode("sign-in")}>
              I already have access
            </button>
          ) : null}
        </div>
      </section>
    </main>
  );
}
