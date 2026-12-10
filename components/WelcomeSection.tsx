"use client";

import { useEffect, useState } from "react";

// Reuse the existing local fellowship photos for the section backdrop.
const BACKGROUND_IMAGES = [
  "/welcome/IMG_20260708_134447_415.jpg", // Example: Campus/Education theme
  "/welcome/photo_2026-07-08_21-00-44.jpg", // Example: Fellowship/Group theme
  "/welcome/photo_2026-07-08_21-01-01.jpg",  // Example: University building theme
  "/welcome/20260929_081029.jpg"
];

const TEAMS = [
  {
    number: "001",
    name: "Prayers Team",
    image: "/welcome/IMG_20260708_134447_415.jpg",
    description: "ይህ የJUAC EvaSUE ማኅበር አካል የሆነ ቡድን ነው። ስለ ቡድኑ ዓላማና ተግባር የበለጠ መረጃ በዚህ ቦታ ይገለጻል።",
  },
  {
    number: "002",
    name: "Worship Team",
    image: "/welcome/20260929_081029.jpg",
    description: "ይህ የJUAC EvaSUE ማኅበር አካል የሆነ ቡድን ነው። ስለ ቡድኑ ዓላማና ተግባር የበለጠ መረጃ በዚህ ቦታ ይገለጻል።",
  },
  {
    number: "003",
    name: "Nataneums Team",
    image: "/welcome/photo_2026-07-08_21-00-44.jpg",
    description: "ይህ የJUAC EvaSUE ማኅበር አካል የሆነ ቡድን ነው። ስለ ቡድኑ ዓላማና ተግባር የበለጠ መረጃ በዚህ ቦታ ይገለጻል።",
  },
  {
    number: "004",
    name: "DS Team",
    image: "/welcome/photo_2026-07-08_21-01-01.jpg",
    description: "ይህ የJUAC EvaSUE ማኅበር አካል የሆነ ቡድን ነው። ስለ ቡድኑ ዓላማና ተግባር የበለጠ መረጃ በዚህ ቦታ ይገለጻል።",
  },
  {
    number: "005",
    name: "Hermon Operation",
    image: "/welcome/IMG_20260708_134447_415.jpg",
    description: "ይህ የJUAC EvaSUE ማኅበር አካል የሆነ ቡድን ነው። ስለ ቡድኑ ዓላማና ተግባር የበለጠ መረጃ በዚህ ቦታ ይገለጻል።",
  },
];

export default function WelcomeSection() {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [activeTeamIndex, setActiveTeamIndex] = useState(0);

  // Pause the slideshow when visitors prefer reduced motion.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % BACKGROUND_IMAGES.length);
    }, 7000);

    return () => clearInterval(timer);
  }, []);

  const activeTeam = TEAMS[activeTeamIndex];

  const handleTeamKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number, idPrefix: string) => {
    let nextIndex = index;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (index + 1) % TEAMS.length;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (index - 1 + TEAMS.length) % TEAMS.length;
    if (nextIndex !== index) {
      event.preventDefault();
      setActiveTeamIndex(nextIndex);
      document.getElementById(`${idPrefix}-${nextIndex}`)?.focus();
    }
  };

  return (
    <section aria-labelledby="welcome-teams-heading" className="relative w-full overflow-hidden border-b border-slate-900 px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
      {/* ================= BACKGROUND SLIDESHOW LAYER ================= */}
      <div className="absolute inset-0 z-0">
        {BACKGROUND_IMAGES.map((src, index) => (
          <div
            key={src}
            className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ease-in-out ${
              index === currentImageIndex ? "opacity-100 scale-100" : "opacity-0 scale-105"
            } transform duration-[2000ms] motion-reduce:transition-none`}
            style={{ backgroundImage: `url(${src})` }}
          />
        ))}
      </div>

      {/* ================= PROFESSIONAL BLUE OVERLAY LAYER ================= */}
      {/* Combines a rich dark blue/slate tone with low opacity (85%) to let images through elegantly */}
      <div className="absolute inset-0 z-10 bg-gradient-to-br from-[#09152e]/90 via-[#050c1b]/75 to-[#02050c]/95 mix-blend-multiply" />

      {/* ================= CONTENT LAYER ================= */}
      <div className="relative z-20 mx-auto w-full max-w-7xl">
        <header className="mb-8 flex flex-col items-center text-center text-white sm:mb-10">
          <span className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-[#e4ba55]">JUAC EvaSUE</span>
          <h2 id="welcome-teams-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">Our Teams</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-white/75 sm:text-base">Meet the teams that make up our fellowship.</p>
        </header>

        {/* Expandable desktop and tablet panels */}
        <div role="group" aria-label="JUAC EvaSUE teams" className="hidden h-[420px] gap-2 md:flex lg:h-[480px]">
          {TEAMS.map((team, index) => {
            const isActive = index === activeTeamIndex;
            return (
              <button
                key={team.number}
                id={`welcome-team-desktop-${index}`}
                type="button"
                aria-pressed={isActive}
                onMouseEnter={() => setActiveTeamIndex(index)}
                onFocus={() => setActiveTeamIndex(index)}
                onClick={() => setActiveTeamIndex(index)}
                onKeyDown={(event) => handleTeamKeyDown(event, index, "welcome-team-desktop")}
                className={`group relative min-w-0 overflow-hidden rounded-2xl border border-white/15 text-left text-white shadow-xl transition-[flex-grow,flex-basis] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e4ba55] ${isActive ? "flex-[5_1_0%]" : "flex-[0.75_1_0%]"}`}
                style={{
                  backgroundImage: `linear-gradient(180deg, rgba(3,8,19,.10) 0%, rgba(3,8,19,.18) 35%, rgba(3,8,19,.94) 100%), url("${team.image}")`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              >
                {isActive ? (
                  <span aria-live="polite" className="absolute inset-x-0 bottom-0 block p-6 sm:p-8 lg:p-10">
                    <span className="mb-3 block text-sm font-semibold tracking-[0.25em] text-[#e4ba55]">{team.number}</span>
                    <span className="block max-w-2xl text-2xl font-bold leading-tight sm:text-3xl lg:text-4xl">{team.name}</span>
                    <span className="mt-4 block max-w-2xl text-sm leading-7 text-white/90 sm:text-base">{team.description}</span>
                  </span>
                ) : (
                  <span className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[#09152e]/55 transition-colors duration-500 group-hover:bg-[#09152e]/25">
                    <span className="text-xs font-semibold tracking-[0.2em] text-[#e4ba55]">{team.number}</span>
                    <span className="text-sm font-semibold tracking-wide [writing-mode:vertical-rl] rotate-180">{team.name}</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Touch-friendly mobile layout */}
        <div className="md:hidden">
          <div
            id="welcome-team-details"
            role="tabpanel"
            aria-live="polite"
            aria-labelledby={`welcome-team-mobile-${activeTeamIndex}`}
            className="relative flex min-h-[390px] items-end overflow-hidden rounded-2xl border border-white/15 bg-cover bg-center text-white shadow-xl"
            style={{
              backgroundImage: `linear-gradient(180deg, rgba(3,8,19,.08) 0%, rgba(3,8,19,.3) 36%, rgba(3,8,19,.96) 100%), url("${activeTeam.image}")`,
            }}
          >
            <div className="p-6">
              <span className="mb-3 block text-sm font-semibold tracking-[0.25em] text-[#e4ba55]">{activeTeam.number}</span>
              <h3 className="text-2xl font-bold leading-tight">{activeTeam.name}</h3>
              <p className="mt-4 text-sm leading-7 text-white/90">{activeTeam.description}</p>
            </div>
          </div>
          <div role="tablist" aria-label="Choose a team" className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {TEAMS.map((team, index) => {
              const isActive = index === activeTeamIndex;
              return (
                <button
                  key={team.number}
                  id={`welcome-team-mobile-${index}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls="welcome-team-details"
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setActiveTeamIndex(index)}
                  onFocus={() => setActiveTeamIndex(index)}
                  onKeyDown={(event) => handleTeamKeyDown(event, index, "welcome-team-mobile")}
                  className={`rounded-xl border px-3 py-3 text-left transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e4ba55] ${isActive ? "border-[#e4ba55] bg-[#d6a019] text-[#111b2d]" : "border-white/20 bg-[#09152e]/75 text-white hover:bg-white/15"}`}
                >
                  <span className="block text-[10px] font-semibold tracking-[0.2em] opacity-75">{team.number}</span>
                  <span className="mt-1 block text-xs font-semibold sm:text-sm">{team.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
