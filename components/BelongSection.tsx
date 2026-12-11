"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";

const galleryImages = [
  { src: "/gallery/download (1).jpeg", alt: "i blong to jessus" },
  { src: "/gallery/download (2).jpeg", alt: "i blong to jessus" },
  { src: "/gallery/download (3).jpeg", alt: "i blong to jessus" },
  { src: "/gallery/download (4).jpeg", alt: "i blong to jessus" },
  { src: "/gallery/download (5).jpeg", alt: "i blong to jessus" },
  { src: "/gallery/download (6).jpeg", alt: "i blong to jessus" },
  { src: "/gallery/download (7).jpeg", alt: "i blong to jessus" },
  { src: "/gallery/download (8).jpeg", alt: "The King Of King JESUS" },
  { src: "/gallery/download (9).jpeg", alt: "i blong to jessus" },
  { src: "/gallery/download (10).jpeg", alt: "Lord Jesus Christ" },
  { src: "/gallery/images.jpeg", alt: "Student Prayer Circle" },
  { src: "/gallery/images (1).jpeg", alt: "Team Ministry Leadership" },
];

const step = 360 / galleryImages.length;

export default function BelongSection() {
  const ringRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const angleRef = useRef(0);
  const velocityRef = useRef(0);
  const frameRef = useRef<number | null>(null);
  const lastTimeRef = useRef(0);
  const lastXRef = useRef(0);
  const lastPointerTimeRef = useRef(0);
  const draggingRef = useRef(false);
  const draggedRef = useRef(false);
  const visibleRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragging, setDragging] = useState(false);

  const renderAngle = useCallback(() => {
    if (ringRef.current) ringRef.current.style.transform = `translateY(var(--belong-axis-offset)) rotateX(-20deg) rotateY(${angleRef.current}deg)`;
  }, []);

  const focusIndex = useCallback((index: number) => {
    const current = ((index % galleryImages.length) + galleryImages.length) % galleryImages.length;
    visibleRef.current = true;
    angleRef.current = -current * step;
    velocityRef.current = 0;
    setActiveIndex(current);
    if (ringRef.current) ringRef.current.style.transition = "transform 850ms cubic-bezier(.22,1,.36,1)";
    renderAngle();
  }, [renderAngle]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = query.matches;
    const onMotionChange = () => { reducedMotionRef.current = query.matches; };
    query.addEventListener("change", onMotionChange);
    const updateVisibility = () => {
      const bounds = viewportRef.current?.getBoundingClientRect();
      visibleRef.current = Boolean(
        bounds && bounds.bottom > 0 && bounds.top < window.innerHeight && document.visibilityState === "visible",
      );
    };
    const observer = new IntersectionObserver(() => {
      updateVisibility();
    }, { threshold: 0.15 });
    if (viewportRef.current) observer.observe(viewportRef.current);
    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    window.addEventListener("resize", updateVisibility);
    document.addEventListener("visibilitychange", updateVisibility);

    const autoplay = window.setInterval(() => {
      if (!visibleRef.current || reducedMotionRef.current || draggingRef.current || Math.abs(velocityRef.current) > 0.015) return;
      const nextIndex = ((Math.round(-angleRef.current / step) + 1) % galleryImages.length + galleryImages.length) % galleryImages.length;
      angleRef.current = -nextIndex * step;
      setActiveIndex(nextIndex);
      if (ringRef.current) ringRef.current.style.transition = "transform 1300ms cubic-bezier(.22,1,.36,1)";
      renderAngle();
    }, 2400);

    let running = true;
    const animate = (time: number) => {
      if (!running) return;
      if (lastTimeRef.current) {
        const delta = Math.min((time - lastTimeRef.current) / 16.67, 2);
        if (!draggingRef.current && visibleRef.current) {
          if (Math.abs(velocityRef.current) > 0.015) {
            angleRef.current += velocityRef.current * delta;
            velocityRef.current *= Math.pow(0.94, delta);
          } else {
            const target = Math.round(angleRef.current / step) * step;
            const distance = target - angleRef.current;
            if (Math.abs(distance) > 0.03) angleRef.current += distance * Math.min(0.12 * delta, 1);
            else angleRef.current = target;
            if (Math.abs(distance) <= 0.03 && ringRef.current) ringRef.current.style.transition = "transform 650ms cubic-bezier(.22,1,.36,1)";
          }
          const centeredIndex = ((Math.round(-angleRef.current / step) % galleryImages.length) + galleryImages.length) % galleryImages.length;
          setActiveIndex((previous) => previous === centeredIndex ? previous : centeredIndex);
          renderAngle();
        }
      }
      lastTimeRef.current = time;
      frameRef.current = window.requestAnimationFrame(animate);
    };
    frameRef.current = window.requestAnimationFrame(animate);
    return () => {
      running = false;
      if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current);
      window.clearInterval(autoplay);
      observer.disconnect();
      window.removeEventListener("scroll", updateVisibility);
      window.removeEventListener("resize", updateVisibility);
      document.removeEventListener("visibilitychange", updateVisibility);
      query.removeEventListener("change", onMotionChange);
    };
  }, [renderAngle]);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    const card = target.closest(".belong-carousel__card");
    if (target.closest("button") && !card) return;
    draggingRef.current = true;
    visibleRef.current = true;
    if (ringRef.current) ringRef.current.style.transition = "none";
    draggedRef.current = false;
    setDragging(true);
    lastXRef.current = event.clientX;
    lastPointerTimeRef.current = event.timeStamp;
    velocityRef.current = 0;
    // Keep normal click targeting on cards so click-to-focus still fires.
    // Pointer movement continues bubbling through the viewport while inside it.
    if (!card) event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = event.clientX - lastXRef.current;
    const elapsed = Math.max(event.timeStamp - lastPointerTimeRef.current, 16.67);
    lastXRef.current = event.clientX;
    lastPointerTimeRef.current = event.timeStamp;
    if (Math.abs(dx) > 2) draggedRef.current = true;
    const scale = window.innerWidth < 640 ? 0.48 : 0.32;
    const movement = dx * scale;
    angleRef.current += movement;
    velocityRef.current = Math.max(-2.5, Math.min(2.5, movement * (16.67 / elapsed)));
    renderAngle();
  };
  const onPointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragging(false);
    const nearestIndex = ((Math.round(-angleRef.current / step) % galleryImages.length) + galleryImages.length) % galleryImages.length;
    setActiveIndex(nearestIndex);
  };

  return (
    <section className="w-full overflow-hidden border-t border-slate-100 bg-white py-16 sm:py-20">
      <div className="mx-auto mb-8 max-w-7xl px-4 text-center sm:mb-10 sm:px-6 lg:px-8">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-fellowship-gold">Our community</p>
        <h2 className="mx-auto max-w-4xl text-xl font-bold leading-relaxed tracking-tight text-fellowship-blue sm:text-2xl">
          ለ እግዝዓብሄር ክብርን ሲጡ፤ ግርማው በ እስራአል ላይ፤ ኃይሉም በደመናት ላይ ነው።
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">ክብር ለ እየሱስ ይሁን</p>
      </div>

      <div
        ref={viewportRef}
        role="region"
        aria-label="Fellowship photo stories"
        aria-roledescription="carousel"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") { event.preventDefault(); focusIndex(activeIndex - 1); }
          if (event.key === "ArrowRight") { event.preventDefault(); focusIndex(activeIndex + 1); }
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={`belong-carousel relative mx-auto h-[330px] max-w-7xl touch-pan-y select-none overflow-hidden outline-none sm:h-[430px] ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
      >
        <div className="belong-carousel__stage absolute inset-0 flex items-center justify-center">
          <div ref={ringRef} className="belong-carousel__ring relative">
            {galleryImages.map((image, index) => (
              <button
                key={image.src}
                type="button"
                aria-label={`Focus photo ${index + 1}: ${image.alt}`}
                aria-current={index === activeIndex ? "true" : undefined}
                onClick={(event) => {
                  if (draggedRef.current) { event.preventDefault(); draggedRef.current = false; return; }
                  focusIndex(index);
                }}
                className="belong-carousel__card absolute overflow-hidden rounded-2xl bg-slate-100 text-left shadow-[0_22px_60px_-20px_rgba(15,23,42,0.48)] ring-1 ring-white/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fellowship-blue"
                style={{ transform: `rotateY(${index * step}deg) translateZ(var(--belong-radius))` }}
              >
                <Image src={image.src} alt={image.alt} fill draggable={false} priority={index < 4} sizes="(max-width: 639px) 66vw, 330px" className="object-cover" />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent px-4 pb-4 pt-12 text-sm font-semibold text-white sm:px-5 sm:pb-5 sm:text-base">{image.alt}</span>
              </button>
            ))}
          </div>
        </div>

        <button type="button" onClick={() => focusIndex(activeIndex - 1)} aria-label="Show previous photo" className="absolute left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/70 bg-white/85 text-slate-700 shadow-lg backdrop-blur transition hover:scale-105 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fellowship-blue sm:left-8">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="m15 18-6-6 6-6" /></svg>
        </button>
        <button type="button" onClick={() => focusIndex(activeIndex + 1)} aria-label="Show next photo" className="absolute right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/70 bg-white/85 text-slate-700 shadow-lg backdrop-blur transition hover:scale-105 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fellowship-blue sm:right-8">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="m9 18 6-6-6-6" /></svg>
        </button>
        <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 gap-1.5" aria-label={`Photo ${activeIndex + 1} of ${galleryImages.length}`}>
          {galleryImages.map((image, index) => <button key={image.src} type="button" onClick={() => focusIndex(index)} aria-label={`Show photo ${index + 1}`} aria-current={index === activeIndex ? "true" : undefined} className={`h-1.5 rounded-full transition-all duration-300 ${index === activeIndex ? "w-6 bg-fellowship-blue" : "w-1.5 bg-slate-300 hover:bg-slate-400"}`} />)}
        </div>
      </div>
      <p className="mt-5 text-center text-xs font-medium tracking-wide text-slate-400 sm:mt-7">Growing together in faith and fellowship</p>

      <style jsx>{`
        .belong-carousel__stage { perspective: 250vw; perspective-origin: 50% 46%; transform-style: preserve-3d; }
        .belong-carousel__ring {
          --belong-radius: 78vw; --belong-axis-offset: -26.7vw;
          width: min(44vw, 170px); height: 128px;
          position: relative; transform-style: preserve-3d; will-change: transform;
        }
        .belong-carousel__card {
          left: 0; top: 0; width: 100%; height: 100%;
          backface-visibility: hidden; transform-style: preserve-3d;
          transition: filter 400ms ease, box-shadow 400ms ease;
          animation: belong-enter 800ms cubic-bezier(.2,.8,.2,1) both;
        }
        .belong-carousel__card:nth-child(2n) { animation-delay: 50ms; }
        @media (min-width: 640px) {
          .belong-carousel__stage { perspective: 1500px; }
          .belong-carousel__ring { --belong-radius: 530px; --belong-axis-offset: -181px; }
          .belong-carousel__ring { width: 270px; height: 195px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .belong-carousel__card { animation: none; transition: none; }
        }
        @keyframes belong-enter {
          from { opacity: 0; filter: blur(5px); }
          to { opacity: 1; filter: blur(0); }
        }
      `}</style>
    </section>
  );
}
