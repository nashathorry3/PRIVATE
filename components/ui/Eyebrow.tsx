export default function Eyebrow({
  children,
  light = false,
  className = "",
}: {
  children: React.ReactNode;
  light?: boolean;
  className?: string;
}) {
  return (
    <p
      className={`inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] ${
        light ? "text-white/80" : "text-slate"
      } ${className}`}
    >
      <span className={`h-px w-8 ${light ? "bg-white/60" : "bg-accent"}`} />
      {children}
    </p>
  );
}
