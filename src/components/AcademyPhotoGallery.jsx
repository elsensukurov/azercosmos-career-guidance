import Reveal from "./Reveal";

const photos = [
  { file: 1, alt: "Space Academy career guidance session with participants", label: "Explore your future" },
  { file: 2, alt: "Space Academy presentation on career options", label: "Discover career paths" },
  { file: 3, alt: "Students learning about the six career guidance stages", label: "Plan your next steps" },
  { file: 4, alt: "Students participating in a hands-on robotics workshop", label: "Learn by doing" },
  { file: 5, alt: "Group taking part in a STEM learning session", label: "Build new skills" },
  { file: 6, alt: "A career guidance workshop at Space Academy", label: "Reflect together" },
];

export default function AcademyPhotoGallery() {
  return (
    <section aria-labelledby="academy-gallery-title" className="border-y border-line bg-paper/70">
      <div className="mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-20">
        <Reveal>
          <p className="font-display text-xs font-bold uppercase tracking-[0.18em] text-stage-2">Space Academy</p>
          <h2 id="academy-gallery-title" className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-ink md:text-5xl">Career Guidance in Action</h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate md:text-base">A glimpse into real career guidance, collaborative learning and hands-on activities at Space Academy.</p>
        </Reveal>
        <div className="mt-8 grid grid-cols-2 gap-3 md:mt-10 md:grid-cols-3 md:gap-5">
          {photos.map((p, i) => (
            <Reveal key={p.file} delay={i * 35}>
              <figure className="group overflow-hidden rounded-[20px] border border-line bg-white shadow-sm md:rounded-[26px]">
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={`/photos/academy-event-${p.file}.webp`}
                    alt={p.alt}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.045]"
                  />
                </div>
                <figcaption className="min-h-14 px-3 py-3 font-display text-xs font-semibold leading-snug text-ink sm:px-5 sm:py-4 sm:text-sm">
                  {p.label}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
