// ─────────────────────────────────────────────────────────────────────────
// SITE CONFIG
// Everything here is what you'll want to change first: organization name,
// logo, contact details, and the partner/supporter logos.
// ─────────────────────────────────────────────────────────────────────────

export const site = {
  name: "CAREER GUIDANCE",
  // Three-part tagline shown under the logo, each word in its own accent
  // color — matches the original's "meine Stärken meine Wege meine Ziele"
  // treatment. Replace freely; keep 3 short phrases for the same effect.
  taglineWords: ["my strengths", "my path", "my goals"],

  // Path to your logo file. Drop your own file into /public/logo/
  // and point this at it, e.g. "/logo/your-logo.svg"
  logoSrc: "/logo/space-academy-logo.png",

  organization: "Space Academy",
  contactEmail: "Info.SpaceAcademy@azercosmos.az",

  legalLinks: [
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Imprint", href: "/privacy-policy#who-we-are" },
  ],

  // The "is an initiative of" band — usually the organization(s) that
  // own/publish the site. 1-3 logos works best. Files go in /public/logo/
  // Empty for now, so the band is hidden. To show it, add entries like
  //   { name: "Space Academy", src: "/logo/your-logo-white.png", href: "https://…" }
  // (use a light/white version, since this band has a dark navy background).
  initiativePartners: [],

  // The "supported by" grid further down — sponsors, partner employers, etc.
  // Logo files live in /public/logo/supporters/ (transparent PNGs, trimmed
  // to the logo's edges). `height` is the display height in px: wide
  // wordmarks get less height and compact emblems more, so every logo
  // carries about the same visual weight. `href` is optional — leave it
  // out and the logo shows without a link.
  supporters: [
    { name: "Lab of Future", src: "/logo/supporters/lab-of-future.png", height: 50, href: "https://laboffuture.com/" },
    { name: "GUHEM – Gökmen Space & Aviation Training Center", src: "/logo/supporters/guhem.png", height: 51, href: "https://guhem.org.tr/" },
    { name: "Mohammed Bin Rashid Space Centre", src: "/logo/supporters/mbrsc.png", height: 64, href: "https://www.mbrsc.ae" },
    { name: "Leonardo", src: "/logo/supporters/leonardo.png", height: 42, href: "https://www.leonardo.com" },
    { name: "JAXA", src: "/logo/supporters/jaxa.png", height: 72, href: "https://global.jaxa.jp" },
    { name: "Israel Space Agency", src: "/logo/supporters/isa.png", height: 76, href: "https://www.gov.il/en/departments/units/most_isa1" },
    { name: "IdeiaSpace", src: "/logo/supporters/ideia.png", height: 80, href: "https://www.ideiaspace.com.br/en" },
    { name: "NASA", src: "/logo/supporters/nasa.png", height: 74, href: "https://www.nasa.gov/" },
    { name: "Kennedy Space Center Visitor Complex", src: "/logo/supporters/kennedy.svg", height: 60, href: "https://www.kennedyspacecenter.com/" },
    { name: "SpaceX", src: "/logo/supporters/spacex.svg", height: 34, href: "https://www.spacex.com/" },
    { name: "Space Camp Turkey", src: "/logo/supporters/camp.png", height: 74, href: "https://www.spacecampturkey.com/" },
    { name: "ESBAŞ", src: "/logo/supporters/esbas.png", height: 38, href: "https://www.esbas.com.tr/" },
    { name: "Vilnius Gediminas Technical University (VILNIUS TECH)", src: "/logo/supporters/vilnius-tech.png", height: 60, href: "https://vilniustech.lt/en/" },
  ],

  copyrightHolder: "Space Academy",

  // Hero photos shown next to the bold headline on each page. Drop your
  // own photos into /public/photos/ and point these at them, e.g.
  // "/photos/home-hero.jpg". Recommended size: at least 1200x800px,
  // landscape orientation — it's cropped to fill the box automatically.
  // Leave as null to show the "Add your own photo" placeholder.
  // Each entry can also be { src, alt, position } — `position` is a CSS
  // object-position that keeps faces in frame when the photo is cropped.
  //
  // Current photos are from Unsplash (free to use under the Unsplash
  // License, no attribution required):
  //   home        https://unsplash.com/photos/iQPr1XkF5F0
  //   practical   https://unsplash.com/photos/yEgqA9WydWU
  //   training    https://unsplash.com/photos/r-W9R70iY5c
  //   conclusion  https://unsplash.com/photos/138SbPvRzaQ
  //   getStarted  https://unsplash.com/photos/8VRfnLvCryY
  //   documents   https://unsplash.com/photos/n4_Q2dDYy80
  //   potential   supplied by the site owner
  heroImages: {
    home: {
      src: "/photos/home-hero.jpg",
      alt: "Students in a classroom, one standing with her textbooks and backpack",
      position: "center 35%",
    },
    getStarted: {
      src: "/photos/get-started-hero.jpg",
      alt: "Teenage students sitting around a table, listening during a class session",
      position: "center",
    },
    potential: {
      src: "/photos/potential-hero.jpg",
      alt: "Pupils gathered around a table watching a hands-on science experiment",
      position: "center 35%",
    },
    practicalPhases: {
      src: "/photos/practical-hero.jpg",
      alt: "A young student doing a lab experiment alongside a mentor",
      position: "center 35%",
    },
    training: {
      src: "/photos/training-hero.jpg",
      alt: "A student with a laptop talking with an advisor",
      position: "center 35%",
    },
    documents: {
      src: "/photos/documents-hero.jpg",
      alt: "A student in a suit reviewing documents in his folder",
      position: "center 30%",
    },
    conclusion: {
      src: "/photos/conclusion-hero.jpg",
      alt: "Graduating students throwing their caps into the air",
      position: "center 40%",
    },
  },
};

export const contactUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(site.contactEmail)}`;

const careerSections = [
  { id: "roadmap", label: "My Career Roadmap" },
  { id: "books", label: "My Career Toolkit" },
  { id: "evaluation", label: "My Evaluation" },
];

// Main navigation — one entry per stage, each with its own accent color
// token (defined in src/index.css under @theme). Reorder, rename, recolor,
// or trim these and the navbar + homepage will follow.
export const nav = [
  { to: "/get-started", label: "Get Started", sections: [
    { id: "roadmap", label: "My Career Roadmap" },
    { id: "toolkit", label: "My Career Toolkit" },
    { id: "evaluation", label: "My Evaluation" },
  ], color: "stage-1" },
  { to: "/potential", label: "My Potential", sections: careerSections, color: "stage-2" },
  { to: "/practical-phases", label: "My Career Fields", sections: careerSections, color: "stage-3" },
  { to: "/training", label: "Apprenticeship", sections: careerSections, color: "stage-4" },
  { to: "/documents", label: "Documents", color: "stage-5" },
  { to: "/conclusion", label: "Conclusion", color: "stage-6" },
];
