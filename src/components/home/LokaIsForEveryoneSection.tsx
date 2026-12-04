"use client";

import Image from "next/image";

type ShapeType = "diamond" | "tilted-left" | "tilted-right" | "squircle";

interface CreatorNiche {
  name: string;
  image: string;
  shape: ShapeType;
}

const row1: CreatorNiche[] = [
  { name: "Creators", image: "/Creators.jpg", shape: "squircle" },
  { name: "Influencers", image: "/Influencer.jpg", shape: "diamond" },
  { name: "Streamers", image: "/Streamers.jpg", shape: "tilted-left" },
  { name: "Comedians", image: "/Comedians.jpg", shape: "tilted-right" },
  { name: "Musicians", image: "/Musicians.jpg", shape: "squircle" },
  { name: "Artists", image: "/Artists.jpg", shape: "tilted-left" },
];

const row2: CreatorNiche[] = [
  { name: "Businesses", image: "/Brands.jpg", shape: "squircle" },
  { name: "Educators", image: "/Coaches.jpg", shape: "diamond" },
  { name: "Podcasters", image: "/Podcasters.jpg", shape: "tilted-left" },
  { name: "Agencies", image: "/Agencies.jpg", shape: "diamond" },
  { name: "Athletes", image: "/Athletes.jpg", shape: "tilted-right" },
  { name: "Gamers", image: "/Gamers.jpg", shape: "squircle" },
];

const duplicatedRow1 = [...row1, ...row1, ...row1, ...row1];
const duplicatedRow2 = [...row2, ...row2, ...row2, ...row2];

const shapeStyles: Record<
  ShapeType,
  {
    container: string;
    inner: string;
  }
> = {
  diamond: {
    container:
      "scale-[0.74] rotate-45 rounded-[20px] sm:rounded-[24px] group-hover:scale-100 group-hover:rotate-0 group-hover:!rounded-full",
    inner:
      "-rotate-45 scale-[1.42] group-hover:rotate-0 group-hover:scale-100",
  },
  "tilted-left": {
    container:
      "scale-[0.92] -rotate-6 rounded-[22px] sm:rounded-[26px] group-hover:scale-100 group-hover:rotate-0 group-hover:!rounded-full",
    inner:
      "rotate-6 scale-110 group-hover:rotate-0 group-hover:scale-100",
  },
  "tilted-right": {
    container:
      "scale-[0.92] rotate-6 rounded-[22px] sm:rounded-[26px] group-hover:scale-100 group-hover:rotate-0 group-hover:!rounded-full",
    inner:
      "-rotate-6 scale-110 group-hover:rotate-0 group-hover:scale-100",
  },
  squircle: {
    container:
      "scale-[0.92] rotate-0 rounded-[22px] sm:rounded-[26px] group-hover:scale-100 group-hover:!rounded-full",
    inner:
      "scale-100 group-hover:scale-100",
  },
};

function NicheCard({ item }: { item: CreatorNiche }) {
  const style = shapeStyles[item.shape];

  return (
    <div className="flex items-center gap-3.5 sm:gap-5 shrink-0 group select-none cursor-pointer py-1">
      {/* Outer sizing box */}
      <div className="relative w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 shrink-0 flex items-center justify-center">
        {/* Shape Container: clips inner image and morphs to full circle on hover */}
        <div
          className={`relative w-full h-full overflow-hidden border border-white/25 group-hover:border-primary/80 shadow-lg group-hover:shadow-[0_0_24px_rgba(var(--primary-rgb),0.35)] transition-all duration-500 ease-out flex items-center justify-center bg-black/40 ${style.container}`}
        >
          {/* Inner Image Wrapper: counter-rotates and scales back to 0deg on hover */}
          <div
            className={`w-full h-full transition-transform duration-500 ease-out flex items-center justify-center ${style.inner}`}
          >
            <Image
              src={item.image}
              alt={item.name}
              width={160}
              height={160}
              unoptimized
              className="w-full h-full object-cover object-center select-none pointer-events-none"
            />
          </div>
        </div>
      </div>
      <span
        className="text-lg sm:text-2xl md:text-3xl font-medium tracking-wide text-white whitespace-nowrap transition-colors duration-300 group-hover:text-primary"
        style={{ fontFamily: "'Clash Display', sans-serif" }}
      >
        {item.name}
      </span>
    </div>
  );
}

const categoryCircles = [
  { label: "Skincare", img: "/skincare.webp" },
  { label: "Cosmetics", img: "/cosmetic.webp" },
  { label: "Wellness", img: "/wellness.webp" },
  { label: "Fitness", img: "/fitness.webp" },
  { label: "Supplements", img: "/suplements.webp" },
  { label: "Snacks", img: "/snacks.webp" },
  { label: "Beverages", img: "/beverages.webp" },
  { label: "Fashion", img: "/fashion.webp" },
  { label: "Baby & Kids", img: "/baby&kids.webp" },
];

export function LokaIsForEveryoneSection() {
  return (
    <section
      style={{
        backgroundImage: "url('/Frame2.webp')",
        backgroundSize: "contain",
        backgroundPosition: "center",
        backgroundRepeat: "repeat",
      }}
      className="relative overflow-hidden py-12 sm:py-16 md:py-20 w-full bg-black text-white"
    >
      <style>{`
        @keyframes marqueeLeft {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes marqueeRight {
          0% { transform: translateX(-50%); }
          100% { transform: translateX(0); }
        }
        .animate-marquee-left {
          display: flex;
          width: max-content;
           animation: marqueeLeft 120s linear infinite;
        }
        .animate-marquee-right {
          display: flex;
          width: max-content;
          animation: marqueeRight 120s linear infinite;
        }
      `}</style>

      {/* Background radial glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(var(--primary-rgb), 0.12) 0%, transparent 70%)",
        }}
      />

      {/* Left and Right Edge Gradient Fade Masks for seamless loop */}
      <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-16 sm:w-32 md:w-56 bg-gradient-to-r from-black via-black/80 to-transparent z-20" />
      <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-16 sm:w-32 md:w-56 bg-gradient-to-l from-black via-black/80 to-transparent z-20" />

      {/* Section Heading */}
      <div className="relative z-10 mx-auto px-4 text-center mb-8 sm:mb-12 md:mb-14">
        <h2 className="text-[32px] sm:text-[38px] md:text-[46px] lg:text-[52px] xl:text-[60px] font-black leading-[1.1] tracking-tight font-clash">
          <span
            className="text-transparent bg-clip-text"
            style={{
              background:
                "linear-gradient(273.09deg, var(--primary-dark, #9E7D1A) 0.41%, #FFFFFF 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Loka For Everyone
          </span>
        </h2>
      </div>

      <div className="relative w-full mb-12">
        {/* ROW 1: Slides Left to Right (Pauses on hover for easy inspection) */}
        <div className="relative w-full overflow-hidden flex py-1 mb-[5px]">
          <div className="flex items-center gap-10 sm:gap-16 md:gap-24 w-max shrink-0 animate-marquee-left hover:[animation-play-state:paused]">
            {duplicatedRow1.map((item, idx) => (
              <NicheCard key={`row1-${item.name}-${idx}`} item={item} />
            ))}
          </div>
        </div>

        {/* ROW 2: Slides in Opposite Direction (Pauses on hover for easy inspection) */}
        <div className="relative w-full overflow-hidden flex py-1 mb-[5px]">
          <div className="flex items-center gap-10 sm:gap-16 md:gap-24 w-max shrink-0 animate-marquee-right hover:[animation-play-state:paused]">
            {duplicatedRow2.map((item, idx) => (
              <NicheCard key={`row2-${item.name}-${idx}`} item={item} />
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Category Circles Row - Horizontal Slider on Mobile */}
      <div className="relative z-10 w-[95%] md:w-[70%] mx-auto px-2">
        <div className="flex flex-nowrap md:flex-wrap items-center justify-start md:justify-between gap-5 sm:gap-6 overflow-x-auto md:overflow-visible scrollbar-hide pb-2 md:pb-0 snap-x snap-mandatory">
          {categoryCircles.map((cat) => (
            <div key={cat.label} className="flex flex-col items-center gap-1.5 group flex-shrink-0 snap-start">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full overflow-hidden border border-white/20 group-hover:border-amber-400/70 transition-all bg-neutral-900 shadow-md">
                <Image
                  src={cat.img}
                  alt={cat.label}
                  width={48}
                  height={48}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
              </div>
              <span className="text-[10px] sm:text-[11px] font-medium text-white/65 group-hover:text-white transition-colors">
                {cat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
