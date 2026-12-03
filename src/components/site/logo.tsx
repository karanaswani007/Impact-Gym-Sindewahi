import { Link } from "@tanstack/react-router";
import { DumbbellMark } from "./icons";

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 text-fg">
      <DumbbellMark className="h-8 w-11 text-lime" />
      <span className="leading-none">
        <span className="block font-display text-logo font-extrabold italic tracking-tight">IMPACT</span>
        <span className="mt-1 block text-xs font-semibold tracking-brand text-muted">UNISEX GYM</span>
      </span>
    </Link>
  );
}
