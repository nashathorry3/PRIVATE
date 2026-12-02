import { brand } from "@/lib/content";

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <a href="#top" className="flex items-center gap-2.5" aria-label={`${brand.name} ${brand.suffix} – Startseite`}>
      <span className="grid h-9 w-9 place-items-center rounded-lg bg-accent text-white">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 20V9l8-5 8 5v11" />
          <path d="M9 20v-6h6v6" />
        </svg>
      </span>
      <span className={`text-lg font-extrabold tracking-tight ${light ? "text-white" : "text-ink"}`}>
        {brand.name}
        <span className={`font-medium ${light ? "text-white/70" : "text-slate"}`}> {brand.suffix}</span>
      </span>
    </a>
  );
}
