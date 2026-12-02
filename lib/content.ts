/**
 * All copy, branding and imagery lives here so the page can be re-branded
 * or translated without touching component code.
 *
 * Images point to Unsplash. If an image cannot be loaded (offline, blocked,
 * removed), <SmartImage> renders a generated SVG placeholder instead, so every
 * section still renders.
 */

const u = (id: string, w = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export const brand = {
  name: "Lindner",
  suffix: "Werkstatt",
  tagline: "Maler & Innenausbau",
  description:
    "Malerarbeiten, Innenausbau und Renovierung aus einer Hand – sauber geplant, termintreu umgesetzt.",
  phone: "+49 30 1234 5678",
  phoneHref: "tel:+493012345678",
  email: "hallo@lindner-werkstatt.de",
  whatsapp: "https://wa.me/4930123456780?text=Hallo%2C%20ich%20h%C3%A4tte%20gern%20ein%20Angebot.",
  address: "Handwerkerhof 12, 10115 Berlin",
};

export const nav = [
  { label: "Leistungen", href: "#leistungen" },
  { label: "Über uns", href: "#ueber-uns" },
  { label: "Projekte", href: "#projekte" },
  { label: "Ablauf", href: "#ablauf" },
];

export const hero = {
  eyebrow: "Meisterbetrieb seit 1998",
  title: "Räume, die mit Sorgfalt gebaut sind.",
  text: "Von der Wandgestaltung bis zum kompletten Innenausbau: Wir planen, koordinieren und setzen um – mit festen Ansprechpartnern und verbindlichen Terminen.",
  primaryCta: { label: "Kostenloses Angebot", href: "#angebot" },
  secondaryCta: { label: "Projekte ansehen", href: "#projekte" },
  image: u("photo-1600210492486-724fe5c67fb0", 2400),
  badge: { value: "4.9", label: "aus 380+ Bewertungen" },
  stats: [
    { value: "25+", label: "Jahre Erfahrung" },
    { value: "1.200", label: "Projekte" },
    { value: "100 %", label: "Festpreis-Garantie" },
  ],
};

export const services = {
  eyebrow: "Leistungen",
  title: "Alles aus einer Hand. Sauber koordiniert.",
  text: "Ein Ansprechpartner, ein Zeitplan, ein Festpreis. Unsere Gewerke greifen ineinander – so entstehen keine Lücken zwischen Planung und Ausführung.",
  cta: { label: "Beratung vereinbaren", href: "#angebot" },
  items: [
    {
      title: "Malerarbeiten & Wandgestaltung",
      short: "Malerarbeiten",
      text: "Präzise Kanten, gleichmäßige Flächen und Farbtöne, die zum Licht Ihres Raumes passen.",
      bullets: ["Innen- & Fassadenanstrich", "Kalk-, Lehm- & Effektputze", "Tapezier- und Spachteltechniken"],
      image: u("photo-1562259949-e8e7689d7828"),
    },
    {
      title: "Trockenbau & Innenausbau",
      short: "Trockenbau",
      text: "Neue Raumaufteilungen, abgehängte Decken und Einbauten – schnell, staubarm und maßgenau.",
      bullets: ["Wände, Decken & Vorsatzschalen", "Schall- und Wärmedämmung", "Integrierte Beleuchtung"],
      image: u("photo-1503387762-592deb58ef4e"),
    },
    {
      title: "Bodenbeläge",
      short: "Bodenbeläge",
      text: "Parkett, Vinyl oder Fliese: Wir bereiten den Untergrund vor und verlegen langlebig.",
      bullets: ["Parkett schleifen & versiegeln", "Designbeläge & Fliesen", "Sockelleisten & Übergänge"],
      image: u("photo-1581858726788-75bc0f6a952d"),
    },
    {
      title: "Bad- & Küchenrenovierung",
      short: "Bad & Küche",
      text: "Komplettsanierung mit allen Gewerken – von der Planung bis zur letzten Silikonfuge.",
      bullets: ["3D-Planung vorab", "Koordination aller Gewerke", "Barrierearme Lösungen"],
      image: u("photo-1556911220-bff31c812dba"),
    },
    {
      title: "Komplettsanierung",
      short: "Komplettsanierung",
      text: "Wohnung oder Haus: Wir übernehmen das Projektmanagement und übergeben schlüsselfertig.",
      bullets: ["Fester Projektleiter", "Wöchentliche Statusberichte", "Schlüsselfertige Übergabe"],
      image: u("photo-1600607687939-ce8a6c25118c"),
    },
  ],
};

export const story = {
  eyebrow: "Warum Lindner",
  image: u("photo-1504307651254-35680f356dfd", 1400),
  caption: { name: "Jonas Lindner", role: "Malermeister & Inhaber" },
  beats: [
    {
      title: "Ein fester Ansprechpartner – vom ersten Termin bis zur Übergabe.",
      text: "Kein Weiterreichen, keine Missverständnisse. Ihr Projektleiter kennt jedes Detail.",
    },
    {
      title: "Festpreise, die halten. Ohne versteckte Nachträge.",
      text: "Sie erhalten ein transparentes, positionsgenaues Angebot – und genau das zahlen Sie.",
    },
    {
      title: "Saubere Baustellen. Jeden Tag.",
      text: "Abdeckung, Staubschutzwände und tägliche Endreinigung gehören bei uns zum Standard.",
    },
    {
      title: "Termintreue, auf die Sie planen können.",
      text: "Verbindlicher Zeitplan mit Meilensteinen – und wöchentliche Updates per Foto.",
    },
  ],
};

export const beforeAfter = {
  eyebrow: "Vorher / Nachher",
  title: "Der Unterschied liegt im Detail.",
  text: "Altbauwohnung in Prenzlauer Berg: Wände neu verputzt, Decke abgehängt, Dielen aufgearbeitet. Ziehen Sie den Regler, um den Raum vor und nach der Renovierung zu vergleichen.",
  // The "before" state is derived from the same photo with a CSS treatment so
  // both halves always show the identical room. Replace `before` with a real
  // photo of the unrenovated space when available.
  after: u("photo-1513694203232-719a280e022f", 2000),
  before: null as string | null,
  labels: { before: "Vorher", after: "Nachher" },
  facts: [
    { value: "86 m²", label: "Wohnfläche" },
    { value: "6 Wochen", label: "Bauzeit" },
    { value: "4", label: "Gewerke" },
  ],
};

export const gallery = {
  eyebrow: "Projekte",
  title: "Ausgewählte Arbeiten.",
  text: "Ein Auszug aus abgeschlossenen Projekten in Wohnungen, Häusern und Gewerbeflächen.",
  items: [
    { src: u("photo-1600585154340-be6161a56a0c", 1200), title: "Einfamilienhaus, Potsdam", tag: "Fassade", ratio: "aspect-[4/5]" },
    { src: u("photo-1600566753190-17f0baa2a6c3", 1200), title: "Küche, Charlottenburg", tag: "Küche", ratio: "aspect-[4/3]" },
    { src: u("photo-1586023492125-27b2c045efd7", 1200), title: "Wohnzimmer, Mitte", tag: "Malerarbeiten", ratio: "aspect-square" },
    { src: u("photo-1595526114035-0d45ed16cfbf", 1200), title: "Schlafzimmer, Pankow", tag: "Innenausbau", ratio: "aspect-[3/4]" },
    { src: u("photo-1484154218962-a197022b5858", 1200), title: "Wohnküche, Friedrichshain", tag: "Komplettsanierung", ratio: "aspect-[4/3]" },
    { src: u("photo-1560448204-e02f11c3d0e2", 1200), title: "Apartment, Kreuzberg", tag: "Boden", ratio: "aspect-[4/5]" },
    { src: u("photo-1502005229762-cf1b2da7c5d6", 1200), title: "Loft, Moabit", tag: "Trockenbau", ratio: "aspect-[4/3]" },
    { src: u("photo-1507089947368-19c1da9775ae", 1200), title: "Altbau, Schöneberg", tag: "Wandgestaltung", ratio: "aspect-square" },
  ],
};

export const upload = {
  eyebrow: "Schnell-Einschätzung",
  title: "Foto hochladen. Einschätzung in 24 Stunden.",
  text: "Schicken Sie uns ein Foto Ihres Raumes – wir melden uns mit einer ersten Kostenschätzung, kostenlos und unverbindlich.",
  image: u("photo-1600607687939-ce8a6c25118c", 2400),
  dropLabel: "Foto hierher ziehen oder auswählen",
  dropHint: "JPG, PNG oder HEIC · max. 10 MB",
  submit: "Foto senden",
  whatsapp: "Per WhatsApp schreiben",
  success: "Danke! Wir melden uns innerhalb von 24 Stunden.",
};

export const process = {
  eyebrow: "Ablauf",
  title: "In vier Schritten zum fertigen Raum.",
  steps: [
    {
      title: "Erstgespräch",
      text: "Telefonisch oder vor Ort: Wir klären Wünsche, Budget und Zeitrahmen.",
      image: u("photo-1556761175-b413da4baf72", 900),
    },
    {
      title: "Aufmaß & Angebot",
      text: "Wir messen exakt auf und senden ein transparentes Festpreisangebot.",
      image: u("photo-1503387762-592deb58ef4e", 900),
    },
    {
      title: "Ausführung",
      text: "Ihr Projektleiter koordiniert alle Gewerke – sauber und termintreu.",
      image: u("photo-1562259949-e8e7689d7828", 900),
    },
    {
      title: "Abnahme",
      text: "Gemeinsame Begehung, Endreinigung und 5 Jahre Gewährleistung.",
      image: u("photo-1600210492486-724fe5c67fb0", 900),
    },
  ],
};

export const quote = {
  eyebrow: "Angebot anfragen",
  title: "Ihr Projekt in drei kurzen Schritten.",
  text: "Beantworten Sie ein paar Fragen – wir melden uns innerhalb eines Werktags mit einem Terminvorschlag.",
  image: u("photo-1560185007-cde436f6a4d0", 1600),
  perks: ["Kostenlos & unverbindlich", "Antwort innerhalb von 24 h", "Festpreis-Angebot"],
  serviceOptions: [
    { id: "maler", label: "Malerarbeiten" },
    { id: "trockenbau", label: "Trockenbau" },
    { id: "boden", label: "Bodenbeläge" },
    { id: "bad", label: "Bad / Küche" },
    { id: "komplett", label: "Komplettsanierung" },
    { id: "sonstiges", label: "Sonstiges" },
  ],
  sizeOptions: ["< 30 m²", "30–80 m²", "80–150 m²", "> 150 m²"],
  timingOptions: ["So schnell wie möglich", "In 1–3 Monaten", "In 3–6 Monaten", "Noch offen"],
  steps: ["Leistung", "Details", "Kontakt"],
  success: {
    title: "Vielen Dank für Ihre Anfrage!",
    text: "Wir haben Ihre Angaben erhalten und melden uns innerhalb eines Werktags bei Ihnen.",
  },
};

export const footer = {
  columns: [
    { title: "Leistungen", links: services.items.map((s) => ({ label: s.short, href: "#leistungen" })) },
    { title: "Unternehmen", links: [...nav, { label: "Angebot", href: "#angebot" }] },
  ],
  legal: [
    { label: "Impressum", href: "#" },
    { label: "Datenschutz", href: "#" },
  ],
};
