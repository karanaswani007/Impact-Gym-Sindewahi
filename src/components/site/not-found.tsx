import { Link } from "@tanstack/react-router";

export function NotFound() {
  return (
    <main className="grid min-h-[70vh] place-items-center bg-ink px-6 text-center">
      <div>
        <p className="font-display text-xs font-bold tracking-brand text-lime">404</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold uppercase italic">
          This page is not on the floor.
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted">
          The link may be old, or the page has not been published.
        </p>
        <Link to="/" className="pill pill-solid mt-8">
          Back to the gym
        </Link>
      </div>
    </main>
  );
}
