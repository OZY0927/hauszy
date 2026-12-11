"use client";

import React, { useEffect, useRef, useState } from "react";

// A vertical timeline whose line draws itself as you scroll: the line fills down to the middle of the screen, and each
// milestone lights up (its dot fills, its text rises to full strength) once the line reaches it. Milestones alternate
// left and right of the line on wide screens and sit to its right on narrow ones.
// Adapted for Hauszy's developer pages: colours come from the page's own variables (--dv-line, --dv-accent, --dv-ink,
// --dv-dim, --dv-bg) rather than a fixed light/dark palette, the page font is kept, scroll work is throttled to one
// update per frame, and with reduced motion everything shows at once with the line already drawn.

export interface Milestone {
  id: string;
  title: string;
  description?: string;
  date?: string;
}

export interface TimelineProps {
  milestones: Milestone[];
  className?: string;
}

export default function ScrollTimeline({ milestones, className = "" }: TimelineProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const measure = () => {
      frame = 0;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      // Progress is how far the middle of the screen has travelled down the timeline.
      const progress = (window.innerHeight / 2 - rect.top) / (rect.height || 1);
      setScrollProgress(Math.max(0, Math.min(1, progress)));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const update = () => setStill(reduced.matches);
    update();
    reduced.addEventListener("change", update);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      reduced.removeEventListener("change", update);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  const progress = still ? 1 : scrollProgress;

  return (
    <div className={`w-full max-w-5xl mx-auto py-12 ${className}`} ref={containerRef}>
      <div className="relative">
        {/* Background line (faded) */}
        <div aria-hidden="true" className="absolute left-4 md:left-1/2 top-0 bottom-0 w-[2px] bg-[var(--dv-line)] -translate-x-1/2" />

        {/* Foreground line, drawn as you scroll */}
        <div
          aria-hidden="true"
          className="absolute left-4 md:left-1/2 top-0 w-[2px] bg-[var(--dv-accent)] -translate-x-1/2 transition-[height] duration-100 ease-out z-0"
          style={{ height: `${progress * 100}%` }}
        />

        <ol className="m-0 p-0 list-none flex flex-col gap-16 md:gap-24 relative z-10">
          {milestones.map((milestone, index) => {
            // Lit once the line has (nearly) reached this milestone.
            const itemThreshold = index / (milestones.length - 1 || 1);
            const isActive = progress >= itemThreshold - 0.05;
            const isEven = index % 2 === 0;

            const dotClasses = isActive
              ? "border-[var(--dv-accent)] bg-[var(--dv-bg)] scale-125"
              : "border-[var(--dv-line)] bg-[var(--dv-line)] scale-100";

            return (
              <li key={milestone.id} className={`relative flex flex-col md:flex-row ${isEven ? "md:flex-row-reverse" : ""} items-start w-full`}>
                {/* The dot */}
                <div aria-hidden="true" className={`absolute left-4 md:left-1/2 top-0 w-4 h-4 rounded-full border-2 -translate-x-1/2 mt-1.5 transition-all duration-500 z-20 ${dotClasses}`} />

                {/* Empty half that pushes the text to one side on wide screens */}
                <div className="hidden md:block w-1/2" />

                {/* Text */}
                <div
                  className={`w-full md:w-1/2 pl-12 md:pl-0 ${isEven ? "md:pr-12 md:text-right" : "md:pl-12 md:text-left"} transition-all duration-700 ease-out ${isActive ? "opacity-100 translate-y-0" : "opacity-30 translate-y-8"}`}
                >
                  {milestone.date && (
                    <div className="inline-block px-3 py-1 mb-3 rounded-full border border-[var(--dv-line)] text-xs font-mono tracking-widest text-[var(--dv-accent)]">
                      {milestone.date}
                    </div>
                  )}
                  <h3 className="m-0 text-2xl font-bold tracking-tight text-[var(--dv-ink)]">{milestone.title}</h3>
                  {milestone.description && (
                    <p className="mt-3 mb-0 text-base leading-relaxed text-[var(--dv-dim)]">{milestone.description}</p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
