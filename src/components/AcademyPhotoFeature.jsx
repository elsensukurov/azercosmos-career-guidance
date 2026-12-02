import Reveal from "./Reveal";

export default function AcademyPhotoFeature({ title, description, photos = [] }) {
  if (!photos.length) return null;
  return (
    <section className="bg-page-bg bg-space-grid" aria-label={title}>
      <div className="mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-16">
        <Reveal>
          <h2 className="font-display text-2xl font-bold tracking-tight text-ink md:text-4xl">{title}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate md:text-base">{description}</p>
        </Reveal>
        <div className={`mt-6 grid gap-4 ${photos.length > 1 ? "md:grid-cols-2" : "md:max-w-4xl"}`}>
          {photos.map((p, i) => (
            <Reveal key={p.file} delay={i * 60}>
              <figure className="overflow-hidden rounded-[22px] border border-line bg-paper shadow-sm md:rounded-[28px]">
                <img src={`/photos/academy-event-${p.file}.webp`} alt={p.alt} loading="lazy" decoding="async" className="aspect-[16/9] w-full object-cover" />
                {p.caption && <figcaption className="px-5 py-4 text-sm text-slate">{p.caption}</figcaption>}
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
