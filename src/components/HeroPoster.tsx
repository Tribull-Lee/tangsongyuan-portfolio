import { site } from "../content/site";

export function HeroPoster() {
  const { hero } = site;

  return (
    <section
      className="hero-poster theme-dark relative w-full overflow-hidden bg-mist text-white"
      aria-labelledby="hero-title"
    >
      <h1 id="hero-title" className="sr-only">
        {`${site.name}，${site.school}${site.major}专业${site.degree}，${site.direction}`}
      </h1>

      <img
        src={hero.background}
        alt=""
        fetchPriority="high"
        decoding="async"
        draggable={false}
        className="anim-fade-in pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
      />

      <div
        aria-hidden="true"
        className="hero-shade-top pointer-events-none absolute inset-x-0 top-0 z-[9] h-64"
      />
      <div
        aria-hidden="true"
        className="hero-shade-bottom pointer-events-none absolute inset-x-0 bottom-0 z-[9] h-56"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 select-none overflow-hidden text-white"
      >
        <div className="hero-word-line anim-word-line absolute inset-x-0 top-[max(16svh,8.5rem)] whitespace-nowrap text-center font-display font-semibold uppercase sm:top-[max(17svh,10.5rem)]">
          {hero.words.join(" ")}
        </div>
      </div>

      <div
        aria-hidden="true"
        className="anim-line absolute inset-x-6 bottom-[5.5rem] z-10 h-px origin-left bg-white sm:inset-x-10 sm:bottom-28"
        style={{ animationDelay: "1200ms" }}
      />

      <img
        src={hero.portrait}
        alt={hero.portraitAlt}
        fetchPriority="high"
        decoding="async"
        draggable={false}
        className="anim-rise-in pointer-events-none absolute inset-0 z-20 h-full w-full select-none object-cover"
        style={{ animationDelay: "300ms" }}
      />

      <div className="absolute inset-x-0 bottom-0 z-30 flex items-end justify-between gap-6 px-6 pb-5 text-xs leading-[1.625] text-white sm:px-10 sm:pb-8 sm:text-sm sm:leading-[1.625]">
        <div
          className="anim-fade-up whitespace-nowrap"
          style={{ animationDelay: "1400ms" }}
        >
          {hero.copy.left.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <div
          className="anim-fade-up whitespace-nowrap text-right"
          style={{ animationDelay: "1550ms" }}
        >
          {hero.copy.right.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
