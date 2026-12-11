"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

// Add your professional background images here
const BACKGROUND_IMAGES = [
  "/welcome/IMG_20260708_134447_415.jpg", // Example: Campus/Education theme
  "/welcome/photo_2026-07-08_21-00-44.jpg", // Example: Fellowship/Group theme
  "/welcome/photo_2026-07-08_21-01-01.jpg",  // Example: University building theme
  "/welcome/20260929_081029.jpg"
];

const AMHARIC_WELCOME_MESSAGES = [
  "የ ሰላም አምላክ ራሱ ሁለንተናቹን ይቀድስ ፤ መንፈሳቹ ፤ነፍሳቹና ስጋቹ ጌታችን እየሱስ ክርስቶስ በምመጣበት ግዘ ያለ ነቀፋ ይጠበቁ።",
  "እነሆ፥ ወንድሞች በአንድነት መኖር እንዴት መልካምና ደስ የሚያሰኝ ነው።",
  "በክርስቶስ አንድ ሆነን በእምነት፣ በፍቅርና በአገልግሎት እናድጋለን።",
];

export default function WelcomeSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [typedCharacters, setTypedCharacters] = useState(0);
  const [welcomeRevealed, setWelcomeRevealed] = useState(false);

  // 1. Handle Background Slideshow Interval
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % BACKGROUND_IMAGES.length);
    }, 7000); // Changes image every 5 seconds

    return () => clearInterval(timer);
  }, []);

  // Type each Amharic message, pause, then erase it before moving to the next.
  useEffect(() => {
    if (!welcomeRevealed) return;

    const message = AMHARIC_WELCOME_MESSAGES[currentMessageIndex];
    let timer: number;
    let character = 0;

    setTypedCharacters(0);

    const typeNextCharacter = () => {
      character += 1;
      setTypedCharacters(character);

      if (character < message.length) {
        timer = window.setTimeout(typeNextCharacter, 42);
      } else {
        timer = window.setTimeout(eraseNextCharacter, 2600);
      }
    };

    const eraseNextCharacter = () => {
      character -= 1;
      setTypedCharacters(character);

      if (character > 0) {
        timer = window.setTimeout(eraseNextCharacter, 20);
      } else {
        setCurrentMessageIndex((index) => (index + 1) % AMHARIC_WELCOME_MESSAGES.length);
      }
    };

    timer = window.setTimeout(typeNextCharacter, 1000);
    return () => window.clearTimeout(timer);
  }, [currentMessageIndex, welcomeRevealed]);

  // 2. Core GSAP Animations
  useEffect(() => {
    if (!containerRef.current) return;

    const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set(".welcome-text-fade", { opacity: 1, y: 0 });
        setWelcomeRevealed(true);
        return;
      }

      const mainTimeline = gsap.timeline({
        defaults: {
          ease: "power3.out",
        },
      });

      // Text/content reveal
      mainTimeline.fromTo(
        ".welcome-text-fade",
        {
          opacity: 0,
          y: 12,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.15,
          ease: "power2.out",
        }
      );

      mainTimeline.call(() => setWelcomeRevealed(true));

    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full py-16 sm:py-20 px-4 sm:px-6 lg:px-8 border-b border-slate-900 overflow-hidden flex flex-col items-center justify-center min-h-[58vh]"
    >
      {/* ================= BACKGROUND SLIDESHOW LAYER ================= */}
      <div className="absolute inset-0 z-0">
        {BACKGROUND_IMAGES.map((src, index) => (
          <div
            key={src}
            className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ease-in-out ${
              index === currentImageIndex ? "opacity-100 scale-100" : "opacity-0 scale-105"
            } transform duration-[2000ms]`} // Added a slight scale transition for extra elegance
            style={{ backgroundImage: `url(${src})` }}
          />
        ))}
      </div>

      {/* ================= PROFESSIONAL BLUE OVERLAY LAYER ================= */}
      {/* Combines a rich dark blue/slate tone with low opacity (85%) to let images through elegantly */}
      <div className="absolute inset-0 z-10 bg-gradient-to-br from-[#09152e]/90 via-[#050c1b]/75 to-[#02050c]/95 mix-blend-multiply" />

      {/* ================= CONTENT LAYER ================= */}
      {/* Added relative and z-20 to ensure text stays cleanly above the background layer */}
      <div className="relative z-20 max-w-5xl w-full mx-auto flex flex-col items-center justify-center">
        {/* Vision Announcement Text Hook */}
        <div className="text-center max-w-2xl px-4">
          <h1 className="welcome-text-fade opacity-0 text-3xl md:text-5xl font-black tracking-tight text-white leading-tight">
            Welcome to <span className="text-[#d6a019]">JUAC EvaSUE</span>
          </h1>
          <p
            aria-live="polite"
            className="mt-5 min-h-20 text-sm md:text-base text-[#d6a019] leading-relaxed max-w-xl mx-auto drop-shadow-sm"
          >
            {AMHARIC_WELCOME_MESSAGES[currentMessageIndex].slice(0, typedCharacters)}
            <span aria-hidden="true" className="ml-0.5 animate-pulse">|</span>
          </p>
        </div>
      </div>
    </div>
  );
}
