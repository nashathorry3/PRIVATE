"use client";

import { useEffect, useRef, useState } from "react";

/**
 * <img> with a graceful, generated SVG fallback. If the remote photo fails to
 * load (offline, blocked host, removed asset) a tonal "architectural" placeholder
 * is rendered instead, so layouts never collapse.
 */
type Props = React.ImgHTMLAttributes<HTMLImageElement> & {
  src: string;
  alt: string;
  /** Seed for the placeholder palette (defaults to alt). */
  seed?: string;
};

const palettes = [
  ["#d9d4c9", "#b9b1a2", "#8f8676"],
  ["#dcdfe2", "#b8bec5", "#8a929c"],
  ["#e4ddd2", "#c7b9a5", "#9c8b74"],
  ["#d6d9d0", "#b3b8aa", "#868c7d"],
  ["#e2dcd6", "#c4b8ad", "#958779"],
];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function placeholderSrc(seed: string) {
  const h = hash(seed);
  const [a, b, c] = palettes[h % palettes.length];
  const x = 380 + (h % 240);
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 900' preserveAspectRatio='xMidYMid slice'>
<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${a}'/><stop offset='1' stop-color='${b}'/></linearGradient>
<linearGradient id='f' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${b}'/><stop offset='1' stop-color='${c}'/></linearGradient></defs>
<rect width='1200' height='900' fill='url(#g)'/>
<polygon points='0,640 1200,600 1200,900 0,900' fill='url(#f)'/>
<rect x='${x}' y='170' width='260' height='360' fill='#ffffff' opacity='.35'/>
<rect x='${x + 10}' y='180' width='240' height='340' fill='none' stroke='${c}' stroke-opacity='.35' stroke-width='3'/>
<line x1='${x + 130}' y1='180' x2='${x + 130}' y2='520' stroke='${c}' stroke-opacity='.3' stroke-width='3'/>
<rect x='${x + 420}' y='470' width='240' height='150' rx='10' fill='${c}' opacity='.45'/>
<rect x='${x - 260}' y='520' width='120' height='110' rx='8' fill='${c}' opacity='.3'/>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export default function SmartImage({ src, alt, seed, className, ...rest }: Props) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  // Catch images that errored before React hydrated (onError would be missed).
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, [src]);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={failed ? placeholderSrc(seed ?? alt) : src}
      alt={alt}
      onError={() => setFailed(true)}
      decoding="async"
      className={className}
      {...rest}
    />
  );
}
