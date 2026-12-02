"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, ImagePlus, MessageCircle, Send, X } from "lucide-react";
import { brand, upload } from "@/lib/content";
import Container from "./ui/Container";
import Eyebrow from "./ui/Eyebrow";
import Reveal from "./ui/Reveal";
import SmartImage from "./ui/SmartImage";

const MAX_BYTES = 10 * 1024 * 1024;

function formatSize(bytes: number) {
  return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
}

export default function UploadBanner() {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const [sent, setSent] = useState(false);

  // Revoke object URLs to avoid leaking memory.
  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const accept = (f?: File | null) => {
    setSent(false);
    if (!f) return;
    if (!f.type.startsWith("image/") && !/\.(heic|heif)$/i.test(f.name)) {
      setError("Bitte wählen Sie eine Bilddatei aus.");
      return;
    }
    if (f.size > MAX_BYTES) {
      setError("Die Datei ist größer als 10 MB.");
      return;
    }
    setError(null);
    setFile(f);
  };

  const reset = () => {
    setFile(null);
    setSent(false);
    if (input.current) input.current.value = "";
  };

  return (
    <section className="relative isolate overflow-hidden py-24 md:py-32">
      <SmartImage
        src={upload.image}
        alt=""
        aria-hidden
        loading="lazy"
        className="absolute inset-0 -z-20 h-full w-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/85 via-black/70 to-black/50" />

      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <Eyebrow light>{upload.eyebrow}</Eyebrow>
            <h2 className="mt-5 text-balance text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl">
              {upload.title}
            </h2>
            <p className="mt-6 max-w-lg text-pretty text-lg leading-relaxed text-white/75">{upload.text}</p>
            <a
              href={brand.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-9 inline-flex items-center gap-2.5 rounded-lg bg-[#25D366] px-5 py-3 text-sm font-semibold text-[#0b2e17] transition-colors hover:bg-[#1fbe5b]"
            >
              <MessageCircle className="h-4 w-4" />
              {upload.whatsapp}
            </a>
          </Reveal>

          <Reveal delay={0.15} className="lg:col-span-5 lg:col-start-8">
            <form
              className="rounded-xl border border-white/15 bg-white/10 p-5 backdrop-blur-md sm:p-6"
              onSubmit={(e) => {
                e.preventDefault();
                if (!file) {
                  setError("Bitte wählen Sie zuerst ein Foto aus.");
                  return;
                }
                // Hook up your upload endpoint here (e.g. fetch("/api/upload", { body: FormData })).
                setSent(true);
              }}
            >
              <input
                ref={input}
                id="photo-upload"
                type="file"
                accept="image/*,.heic,.heif"
                className="sr-only"
                onChange={(e) => accept(e.target.files?.[0])}
              />

              <AnimatePresence mode="wait" initial={false}>
                {!file ? (
                  <motion.label
                    key="drop"
                    htmlFor="photo-upload"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setOver(true);
                    }}
                    onDragLeave={() => setOver(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setOver(false);
                      accept(e.dataTransfer.files?.[0]);
                    }}
                    className={`flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed px-6 text-center transition-colors ${
                      over ? "border-white bg-white/15" : "border-white/30 hover:border-white/60 hover:bg-white/5"
                    }`}
                  >
                    <span className="grid h-14 w-14 place-items-center rounded-full bg-accent text-white">
                      <ImagePlus className="h-6 w-6" />
                    </span>
                    <span className="text-base font-semibold text-white">{upload.dropLabel}</span>
                    <span className="text-xs text-white/60">{upload.dropHint}</span>
                  </motion.label>
                ) : (
                  <motion.div
                    key="preview"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="relative aspect-[4/3] overflow-hidden rounded-lg border border-white/20 bg-black/30"
                  >
                    {preview && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={preview} alt="Vorschau des ausgewählten Fotos" className="h-full w-full object-cover" />
                    )}
                    <button
                      type="button"
                      onClick={reset}
                      aria-label="Foto entfernen"
                      className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-black/60 text-white hover:bg-black/80"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {file && (
                <div className="mt-4 flex items-center justify-between gap-3 rounded-lg bg-white/10 px-4 py-3 text-sm text-white">
                  <span className="truncate font-medium" title={file.name}>
                    {file.name}
                  </span>
                  <span className="shrink-0 text-xs text-white/60">{formatSize(file.size)}</span>
                </div>
              )}

              {error && (
                <p role="alert" className="mt-3 text-sm font-medium text-red-300">
                  {error}
                </p>
              )}

              <AnimatePresence>
                {sent && (
                  <motion.p
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    role="status"
                    className="mt-3 flex items-center gap-2 text-sm font-medium text-emerald-300"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {upload.success}
                  </motion.p>
                )}
              </AnimatePresence>

              <button
                type="submit"
                disabled={sent}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-accent-dark disabled:cursor-default disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {upload.submit}
              </button>
            </form>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
