import { Mail, MapPin, Phone } from "lucide-react";
import { brand, footer } from "@/lib/content";
import Container from "./ui/Container";

export default function Footer() {
  return (
    <footer className="border-t border-black/10 bg-ink text-white">
      <Container className="py-16">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="text-2xl font-extrabold tracking-tight">
              {brand.name} <span className="font-medium text-white/60">{brand.suffix}</span>
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/60">{brand.description}</p>
            <ul className="mt-8 space-y-3 text-sm text-white/80">
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-white/50" />
                <a href={brand.phoneHref} className="hover:text-white">{brand.phone}</a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-white/50" />
                <a href={`mailto:${brand.email}`} className="hover:text-white">{brand.email}</a>
              </li>
              <li className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-white/50" />
                {brand.address}
              </li>
            </ul>
          </div>
          {footer.columns.map((col) => (
            <div key={col.title} className="md:col-span-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/50">{col.title}</p>
              <ul className="mt-5 space-y-3 text-sm">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} className="text-white/75 transition-colors hover:text-white">{l.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-14 flex flex-col justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/50 sm:flex-row">
          <p>© {new Date().getFullYear()} {brand.name} {brand.suffix}. Alle Rechte vorbehalten.</p>
          <div className="flex gap-6">
            {footer.legal.map((l) => (
              <a key={l.label} href={l.href} className="hover:text-white">{l.label}</a>
            ))}
          </div>
        </div>
      </Container>
    </footer>
  );
}
