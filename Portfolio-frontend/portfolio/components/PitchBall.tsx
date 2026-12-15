'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

// Easter egg on the home hero: a small ball on the pitch's centre spot. Drag it
// (or focus it and press Enter) into either six-yard box to score; if those are
// cropped off screen, the visible part of the penalty box counts instead.
// Targets are read from the drawn pitch in PitchMarks.tsx (data-pitch-centre,
// data-goal, data-goal-area), because the drawing is scaled with
// preserveAspectRatio="slice". canvas-confetti loads on the first goal only.

type Point = { x: number; y: number };
type Box = { left: number; top: number; right: number; bottom: number };
type Side = 'left' | 'right';
type Layout = { centre: Point; goals: Record<Side, Box>; obstacles: Box[]; width: number; height: number };

const SIZE = 28;
const R = SIZE / 2;
const MIN_WIDTH = 768;
const STORAGE_KEY = 'amn-goals';
// Hero elements the ball must never come to rest on.
const OBSTACLES = 'h1, h2, p, a, dt, dd';

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function toBox(rect: DOMRect, origin: DOMRect): Box {
  return {
    left: rect.left - origin.left,
    top: rect.top - origin.top,
    right: rect.right - origin.left,
    bottom: rect.bottom - origin.top,
  };
}

const overlaps = (a: Box, b: Box) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
const inside = (p: Point, b: Box) => p.x >= b.left && p.x <= b.right && p.y >= b.top && p.y <= b.bottom;
const ballBox = (p: Point): Box => ({ left: p.x - R, top: p.y - R, right: p.x + R, bottom: p.y + R });
const boxCentre = (b: Box): Point => ({ x: (b.left + b.right) / 2, y: (b.top + b.bottom) / 2 });

function readGoals(): number {
  try {
    return Number(sessionStorage.getItem(STORAGE_KEY)) || 0;
  } catch {
    return 0;
  }
}

export default function PitchBall() {
  const rootRef = useRef<HTMLDivElement>(null);
  const ballRef = useRef<HTMLButtonElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);
  const goalTextRef = useRef<HTMLParagraphElement>(null);

  const layoutRef = useRef<Layout | null>(null);
  const posRef = useRef<Point>({ x: 0, y: 0 });
  const dragRef = useRef<{ id: number; offset: Point; samples: { x: number; y: number; t: number }[] } | null>(null);
  const busyRef = useRef(false);

  const [layout, setLayout] = useState<Layout | null>(null);
  const [goals, setGoals] = useState(0);
  // Where the hint sits relative to the ball (null = nowhere clear, so hidden).
  const [hintAt, setHintAt] = useState<Point | null>(null);
  const [celebrating, setCelebrating] = useState(0);
  const [announcement, setAnnouncement] = useState('');

  const place = useCallback((p: Point) => {
    posRef.current = p;
    if (ballRef.current) ballRef.current.style.transform = `translate(${p.x - R}px, ${p.y - R}px)`;
  }, []);

  const animateTo = useCallback(
    async (to: Point, duration: number, easing = 'cubic-bezier(.2,.8,.2,1)') => {
      const ball = ballRef.current;
      const from = posRef.current;
      if (!ball || reducedMotion() || duration === 0) {
        place(to);
        return;
      }
      const anim = ball.animate(
        [
          { transform: `translate(${from.x - R}px, ${from.y - R}px)` },
          { transform: `translate(${to.x - R}px, ${to.y - R}px)` },
        ],
        { duration, easing },
      );
      place(to); // final position, so the ball stays there after the animation
      // Don't let game logic wait on frames: background or throttled tabs can
      // stall animations, so continue after the planned duration regardless.
      await Promise.race([
        anim.finished.catch(() => undefined),
        new Promise((r) => setTimeout(r, duration + 50)),
      ]);
    },
    [place],
  );

  // Measure the pitch and the hero content. Re-run on resize.
  const measure = useCallback(() => {
    const root = rootRef.current;
    const section = root?.parentElement;
    if (!root || !section) return;
    const origin = section.getBoundingClientRect();
    const centreEl = section.querySelector('[data-pitch-centre]');
    if (!centreEl) return setLayout(null);
    const centre = boxCentre(toBox(centreEl.getBoundingClientRect(), origin));
    const width = origin.width;
    const height = origin.height;
    const onScreen = (b: Box) => b.left >= -1 && b.right <= width + 1 && b.top >= 0 && b.bottom <= height;

    // Target the six-yard box when it's fully on screen. When the hero is tall
    // for its width, the "slice" scaling crops the pitch's ends off, so fall
    // back to the visible part of the penalty box if enough of it shows.
    const target = (side: Side): Box | null => {
      const goalEl = section.querySelector(`[data-goal="${side}"]`);
      const areaEl = section.querySelector(`[data-goal-area="${side}"]`);
      if (goalEl) {
        const g = toBox(goalEl.getBoundingClientRect(), origin);
        if (onScreen(g)) return g;
      }
      if (areaEl) {
        const a = toBox(areaEl.getBoundingClientRect(), origin);
        const clipped = {
          left: Math.max(a.left, 0),
          top: Math.max(a.top, 0),
          right: Math.min(a.right, width),
          bottom: Math.min(a.bottom, height),
        };
        if (clipped.right - clipped.left >= 48 && clipped.bottom - clipped.top >= 120) return clipped;
      }
      return null;
    };
    const left = target('left');
    const right = target('right');
    const obstacles = Array.from(section.querySelectorAll(OBSTACLES))
      .filter((el) => !root.contains(el))
      .map((el) => toBox(el.getBoundingClientRect(), origin));

    const usable =
      window.innerWidth >= MIN_WIDTH &&
      !!left &&
      !!right &&
      !obstacles.some((o) => overlaps(ballBox(centre), o));
    const goalsBoxes = { left: left!, right: right! };

    const next = usable ? { centre, goals: goalsBoxes, obstacles, width, height } : null;
    layoutRef.current = next;
    setLayout(next);
    if (next) place(centre);
  }, [place]);

  useEffect(() => {
    setGoals(readGoals());
    measure();
    const section = rootRef.current?.parentElement;
    const ro = new ResizeObserver(() => measure());
    if (section) ro.observe(section);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [measure]);

  // Put the ball on the spot once it renders. The hint goes under the ball:
  // centred, else left- or right-aligned to it, whichever clears all hero text.
  // If none does (narrow column gutter), it stays hidden.
  useLayoutEffect(() => {
    if (!layout) return;
    place(posRef.current);
    const hint = hintRef.current;
    if (!hint) return;
    const w = hint.offsetWidth;
    const h = hint.offsetHeight;
    const { x, y } = layout.centre;
    const top = y + R + 6;
    const lefts = [x - w / 2, x - R, x + R - w];
    const fits = (left: number) => {
      const box = { left, top, right: left + w, bottom: top + h };
      return box.left >= 0 && box.right <= layout.width && !layout.obstacles.some((o) => overlaps(box, o));
    };
    const left = lefts.find(fits);
    setHintAt(left === undefined ? null : { x: left, y: top });
  }, [layout, place, goals]);

  // Pop the "GOAL!" text in and out.
  useEffect(() => {
    const el = goalTextRef.current;
    if (!celebrating || !el) return;
    const frames = reducedMotion()
      ? [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }]
      : [
          { opacity: 0, transform: 'scale(0.6)' },
          { opacity: 1, transform: 'scale(1.08)', offset: 0.15 },
          { opacity: 1, transform: 'scale(1)', offset: 0.8 },
          { opacity: 0, transform: 'scale(1)' },
        ];
    el.animate(frames, { duration: 1500, easing: 'ease-out', fill: 'forwards' });
  }, [celebrating]);

  const score = useCallback(
    async (side: Side) => {
      const lay = layoutRef.current;
      if (!lay) return;
      const total = readGoals() + 1;
      try {
        sessionStorage.setItem(STORAGE_KEY, String(total));
      } catch {
        /* storage blocked: the counter just won't persist */
      }
      setGoals(total);
      setAnnouncement(`Goal! ${total} ${total === 1 ? 'goal' : 'goals'}.`);
      setCelebrating((n) => n + 1);

      if (!reducedMotion()) {
        const section = rootRef.current?.parentElement?.getBoundingClientRect();
        const c = boxCentre(lay.goals[side]);
        if (section) {
          const { default: confetti } = await import('canvas-confetti');
          confetti({
            particleCount: 90,
            spread: 65,
            angle: side === 'left' ? 30 : 150,
            startVelocity: 40,
            origin: {
              x: (section.left + c.x) / window.innerWidth,
              y: (section.top + c.y) / window.innerHeight,
            },
            colors: ['#EF5A5F', '#E8E3D5'],
            disableForReducedMotion: true,
          });
        }
        await new Promise((r) => setTimeout(r, 700));
      }
      await animateTo(lay.centre, 550);
    },
    [animateTo],
  );

  // Decide what happens where the ball stops.
  const settle = useCallback(async () => {
    const lay = layoutRef.current;
    if (!lay) return;
    const p = posRef.current;
    const side = (['left', 'right'] as Side[]).find((s) => inside(p, lay.goals[s]));
    if (side) return score(side);
    if (lay.obstacles.some((o) => overlaps(ballBox(p), o))) await animateTo(lay.centre, 400);
  }, [animateTo, score]);

  const clamp = (p: Point, lay: Layout): Point => ({
    x: Math.min(Math.max(p.x, R), lay.width - R),
    y: Math.min(Math.max(p.y, R), lay.height - R),
  });

  function sectionPoint(e: React.PointerEvent): Point {
    const origin = rootRef.current!.parentElement!.getBoundingClientRect();
    return { x: e.clientX - origin.left, y: e.clientY - origin.top };
  }

  function onPointerDown(e: React.PointerEvent<HTMLButtonElement>) {
    // preventDefault stops text selection while dragging, but it also stops the
    // button taking focus on click. Focus it ourselves so Enter/Space work after
    // clicking or dragging the ball.
    e.preventDefault();
    e.currentTarget.focus({ preventScroll: true });
    if (busyRef.current || !layoutRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = sectionPoint(e);
    dragRef.current = {
      id: e.pointerId,
      offset: { x: p.x - posRef.current.x, y: p.y - posRef.current.y },
      samples: [{ ...p, t: e.timeStamp }],
    };
  }

  function onPointerMove(e: React.PointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current;
    const lay = layoutRef.current;
    if (!drag || drag.id !== e.pointerId || !lay) return;
    const p = sectionPoint(e);
    drag.samples = [...drag.samples.filter((s) => e.timeStamp - s.t < 100), { ...p, t: e.timeStamp }];
    place(clamp({ x: p.x - drag.offset.x, y: p.y - drag.offset.y }, lay));
  }

  async function onPointerUp(e: React.PointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current;
    const lay = layoutRef.current;
    if (!drag || drag.id !== e.pointerId || !lay) return;
    dragRef.current = null;
    busyRef.current = true;
    try {
      // A little follow-through, so a quick flick toward goal carries on.
      const first = drag.samples[0];
      const last = drag.samples[drag.samples.length - 1];
      const dt = last.t - first.t;
      if (!reducedMotion() && dt > 0) {
        const vx = (last.x - first.x) / dt;
        const vy = (last.y - first.y) / dt;
        const glide = Math.min(Math.hypot(vx, vy) * 150, 120);
        if (glide > 4) {
          const speed = Math.hypot(vx, vy);
          const to = clamp(
            { x: posRef.current.x + (vx / speed) * glide, y: posRef.current.y + (vy / speed) * glide },
            lay,
          );
          await animateTo(to, 150, 'ease-out');
        }
      }
      await settle();
    } finally {
      busyRef.current = false;
    }
  }

  async function onKeyDown(e: React.KeyboardEvent<HTMLButtonElement>) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    const lay = layoutRef.current;
    if (busyRef.current || !lay) return;
    busyRef.current = true;
    try {
      const p = posRef.current;
      const dist = (b: Box) => Math.hypot(boxCentre(b).x - p.x, boxCentre(b).y - p.y);
      const side: Side = dist(lay.goals.left) <= dist(lay.goals.right) ? 'left' : 'right';
      await animateTo(boxCentre(lay.goals[side]), 450, 'cubic-bezier(.3,.7,.4,1)');
      await score(side);
    } finally {
      busyRef.current = false;
    }
  }

  return (
    <div ref={rootRef} className="pointer-events-none absolute inset-0 hidden md:block">
      {layout && (
        <>
          <button
            ref={ballRef}
            type="button"
            aria-label="Football: drag it into a goal, or press Enter to shoot"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onKeyDown={onKeyDown}
            className="pointer-events-auto absolute left-0 top-0 cursor-grab touch-none select-none rounded-full active:cursor-grabbing"
            style={{ width: SIZE, height: SIZE, transform: `translate(${layout.centre.x - R}px, ${layout.centre.y - R}px)` }}
          >
            <svg viewBox="0 0 28 28" width={SIZE} height={SIZE} aria-hidden="true">
              <circle cx="14" cy="14" r="13" fill="#E8E3D5" stroke="#0E1621" strokeWidth="1.5" />
              <path d="M14 8.5 18.6 11.8 16.9 17.2H11.1L9.4 11.8Z" fill="#0E1621" />
              <path
                d="M14 8.5V2M18.6 11.8 24.8 9.8M16.9 17.2 20.7 22.4M11.1 17.2 7.3 22.4M9.4 11.8 3.2 9.8"
                stroke="#0E1621"
                strokeWidth="1.2"
              />
            </svg>
          </button>

          <p
            ref={hintRef}
            aria-hidden="true"
            className={`absolute whitespace-nowrap font-mono text-[11px] leading-tight text-muted ${
              hintAt ? '' : 'invisible'
            }`}
            style={{ left: hintAt?.x ?? 0, top: hintAt?.y ?? 0 }}
          >
            {goals > 0 ? (
              `goals: ${goals}`
            ) : (
              <>
                psst,
                <br />
                try scoring
              </>
            )}
          </p>

          <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
            <p
              key={celebrating}
              ref={goalTextRef}
              className="font-extrabold tracking-[-0.03em] text-accent opacity-0"
              style={{ fontSize: 'clamp(5rem, 14vw, 11rem)' }}
            >
              GOAL!
            </p>
          </div>
        </>
      )}
      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}
