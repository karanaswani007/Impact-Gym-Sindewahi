import {
  Activity,
  Dumbbell,
  HeartPulse,
  Shield,
  Star,
  Users,
  VenusAndMars,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  dumbbell: Dumbbell,
  shield: Shield,
  star: Star,
  heart: HeartPulse,
  users: Users,
  activity: Activity,
  venus: VenusAndMars,
};

export function BrandIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? Dumbbell;
  return <Icon className={className} strokeWidth={1.75} aria-hidden="true" />;
}

export function DumbbellMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 28" className={className} aria-hidden="true">
      <rect x="1" y="6" width="8" height="16" rx="1.4" fill="currentColor" />
      <rect x="9" y="9" width="4" height="10" fill="currentColor" />
      <rect x="13" y="12.2" width="22" height="3.6" fill="currentColor" />
      <rect x="35" y="9" width="4" height="10" fill="currentColor" />
      <rect x="39" y="6" width="8" height="16" rx="1.4" fill="currentColor" />
    </svg>
  );
}
