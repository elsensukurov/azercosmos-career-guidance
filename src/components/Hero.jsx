import { ImagePlus } from "lucide-react";

export default function Hero({ lines, accentIndex = -1, bgClass = "bg-hero-dark", compact = false, image = null }) {
  const src = typeof image === "string" ? image : image?.src;
  const alt = (typeof image === "object" && image?.alt) || "";
  const position = (typeof image === "object" && image?.position) || "center";
  const isLightBg = bgClass.includes("bg-stage-3") || bgClass.includes("bg-stage-4");
  const textCls = isLightBg ? "text-[#022d51]" : "text-white";
  const accentCls = isLightBg ? "font-light text-[#022d51]/80" : "font-light text-white/85";

  return (
    <section className={`${bgClass} relative overflow-hidden ${textCls}`}>
      <div
        className={`mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-5 md:flex-row md:items-center md:gap-12 md:px-8 ${
          compact ? "py-10 md:py-14" : "py-14 md:py-20"
        }`}
      >
        <h1 className={`font-display font-bold leading-[1.05] tracking-tight ${compact ? "text-4xl sm:text-5xl md:text-[54px]" : "text-4xl sm:text-5xl md:text-6xl"}`}>
          {lines.map((line, i) => (
            <span key={line} className={`block ${i === accentIndex ? accentCls : ""}`}>
              {line}
            </span>
          ))}
        </h1>

        <div
          className={`flex w-full shrink-0 items-center justify-center overflow-hidden rounded-3xl bg-black/15 shadow-xl ring-1 ring-white/15 md:w-[440px] ${
            compact ? "h-48 md:h-56" : "h-56 md:h-72"
          }`}
        >
          {src ? (
            <img src={src} alt={alt} className="h-full w-full object-cover" style={{ objectPosition: position }} />
          ) : (
            <div className="flex flex-col items-center gap-2 opacity-60">
              <ImagePlus size={32} strokeWidth={1.5} />
              <span className="font-display text-xs">Add your own photo</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
