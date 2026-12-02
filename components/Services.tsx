"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { services } from "@/lib/content";
import Container from "./ui/Container";
import Eyebrow from "./ui/Eyebrow";
import Button from "./ui/Button";
import SmartImage from "./ui/SmartImage";

const ease = [0.22, 1, 0.36, 1] as const;

export default function Services() {
  return (
    <section id="leistungen" className="bg-paper py-24 md:py-32">
      <Container>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Sticky left column */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <Eyebrow>{services.eyebrow}</Eyebrow>
              <h2 className="mt-5 text-balance text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
                {services.title}
              </h2>
              <p className="mt-6 max-w-md text-pretty text-lg leading-relaxed text-slate">{services.text}</p>

              <ol className="mt-10 hidden border-t border-black/10 lg:block">
                {services.items.map((s, i) => (
                  <li key={s.title}>
                    <a
                      href={`#leistung-${i + 1}`}
                      className="group flex items-center gap-4 border-b border-black/10 py-3.5 text-sm font-medium text-slate transition-colors hover:text-ink"
                    >
                      <span className="w-6 font-mono text-xs text-accent">{String(i + 1).padStart(2, "0")}</span>
                      {s.title}
                    </a>
                  </li>
                ))}
              </ol>

              <Button href={services.cta.href} variant="outline" className="mt-10">
                {services.cta.label}
              </Button>
            </div>
          </div>

          {/* Scrolling service blocks */}
          <div className="space-y-20 md:space-y-28 lg:col-span-7">
            {services.items.map((s, i) => (
              <motion.article
                key={s.title}
                id={`leistung-${i + 1}`}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.8, ease }}
                className="scroll-mt-28"
              >
                <div className="group overflow-hidden rounded-xl border border-black/10 bg-surface">
                  <SmartImage
                    src={s.image}
                    alt={s.title}
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="mt-8 grid gap-6 sm:grid-cols-[auto_1fr] sm:gap-8">
                  <span className="text-5xl font-extrabold leading-none tracking-tight text-accent/90">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">{s.title}</h3>
                    <p className="mt-3 text-pretty leading-relaxed text-slate">{s.text}</p>
                    <ul className="mt-6 grid gap-3 sm:grid-cols-1">
                      {s.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-3 text-[15px] text-ink">
                          <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent/10 text-accent">
                            <Check className="h-3.5 w-3.5" strokeWidth={3} />
                          </span>
                          {b}
                        </li>
                      ))}
                    </ul>
                    <Button href="#angebot" className="mt-8">
                      Angebot anfragen
                    </Button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
