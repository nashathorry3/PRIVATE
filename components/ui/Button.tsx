import { ArrowRight } from "lucide-react";

type Variant = "primary" | "outline" | "ghost-light" | "white";

const styles: Record<Variant, string> = {
  primary: "bg-accent text-white hover:bg-accent-dark",
  outline: "border border-black/15 text-ink hover:border-black/40 bg-white/60",
  "ghost-light": "border border-white/30 text-white hover:bg-white/10",
  white: "bg-white text-ink hover:bg-white/90",
};

export default function Button({
  href,
  children,
  variant = "primary",
  arrow = true,
  className = "",
  ...rest
}: {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  arrow?: boolean;
  className?: string;
} & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      href={href}
      className={`group inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${styles[variant]} ${className}`}
      {...rest}
    >
      {children}
      {arrow && (
        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
      )}
    </a>
  );
}
