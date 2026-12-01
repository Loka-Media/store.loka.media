"use client";

import Image from "next/image";

const topRowAudiences = [
  { label: "Comedians", img: "/images/1.jpeg" },
  { label: "Musicians", img: "/images/2.jpeg" },
  { label: "Influencers", img: "/images/3.jpeg" },
  { label: "Streamers", img: "/images/4.jpeg" },
  { label: "Podcasters", img: "/images/5.jpeg" },
  { label: "Artists", img: "/images/6.jpeg" },
];

const bottomRowAudiences = [
  { label: "Agencies", img: "/images/7.jpeg" },
  { label: "Athletes", img: "/images/8.jpeg" },
  { label: "Gamers", img: "/images/9.jpeg" },
  { label: "Coaches", img: "/images/10.jpeg" },
  { label: "Brands", img: "/images/11.jpeg" },
  { label: "Creators", img: "/images/12.jpeg" },
];

const categoryCircles = [
  { label: "Skincare", img: "/skincare.svg" },
  { label: "Cosmetics", img: "/cosmetic.svg" },
  { label: "Wellness", img: "/wellness.svg" },
  { label: "Fitness", img: "/fitness.svg" },
  { label: "Supplements", img: "/suplements.svg" },
  { label: "Snacks", img: "/snacks.svg" },
  { label: "Beverages", img: "/beverages.svg" },
  { label: "Fashion", img: "/fashion.svg" },
  { label: "Baby & Kids", img: "/baby&kids.svg" },
];

export function LokaIsForEveryoneSection() {
  return (
    <section className="relative py-12 sm:py-16 bg-black text-white overflow-hidden">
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
          animation: marqueeLeft 32s linear infinite;
        }
        .animate-marquee-right {
          display: flex;
          width: max-content;
          animation: marqueeRight 32s linear infinite;
        }
        .marquee-container:hover .animate-marquee-left,
        .marquee-container:hover .animate-marquee-right {
          animation-play-state: paused;
        }
      `}</style>

      {/* Section Title */}
      <div className="max-w-4xl mx-auto px-4 text-center mb-10 sm:mb-12">
        <h2
          className="font-extrabold tracking-tight leading-tight"
          style={{
            fontSize: "clamp(1.9rem, 4.5vw, 3.2rem)",
            fontFamily: "Clash Display, system-ui, sans-serif",
            background: "linear-gradient(90deg, #FFFFFF 0%, #F5D076 60%, #D4A13E 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          Loka is For Everyone
        </h2>
      </div>

      {/* 2-Row Audience Marquee */}
      <div className="relative w-full marquee-container overflow-hidden space-y-6 sm:space-y-8 mb-12">
        {/* Left & Right Edge Fades */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-28 bg-gradient-to-r from-black to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-28 bg-gradient-to-l from-black to-transparent z-10" />

        {/* Row 1 */}
        <div className="animate-marquee-left items-center gap-8 sm:gap-12">
          {[...topRowAudiences, ...topRowAudiences].map((item, idx) => (
            <div key={`top-${idx}`} className="flex items-center gap-4 sm:gap-5 flex-shrink-0">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border border-white/15 bg-neutral-900 flex-shrink-0 shadow-lg">
                <Image
                  src={item.img}
                  alt={item.label}
                  width={80}
                  height={80}
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-xl sm:text-3xl font-bold text-white/90 tracking-tight whitespace-nowrap">
                {item.label}
              </span>
            </div>
          ))}
        </div>

        {/* Row 2 */}
        <div className="animate-marquee-right items-center gap-8 sm:gap-12">
          {[...bottomRowAudiences, ...bottomRowAudiences].map((item, idx) => (
            <div key={`bot-${idx}`} className="flex items-center gap-4 sm:gap-5 flex-shrink-0">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border border-white/15 bg-neutral-900 flex-shrink-0 shadow-lg">
                <Image
                  src={item.img}
                  alt={item.label}
                  width={80}
                  height={80}
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-xl sm:text-3xl font-bold text-white/90 tracking-tight whitespace-nowrap">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Category Circles Row - Horizontal Slider on Mobile */}
      <div className="w-[95%] md:w-[70%] mx-auto px-2">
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
