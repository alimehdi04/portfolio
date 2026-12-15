'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { LazyMotion, animate, m, useMotionValue, useTransform, type Transition } from 'motion/react';

// Easter egg on the home hero: a small ball on the pitch's centre spot. Drag it
// into either six-yard box to score; if those are cropped off screen, the
// visible part of the penalty box counts instead. Targets are read from the
// drawn pitch in PitchMarks.tsx (data-pitch-centre, data-goal, data-goal-area),
// because the drawing is scaled with preserveAspectRatio="slice".
//
// Motion (motion/react) handles drag, momentum, the spring back to the spot,
// the rolling spin and the "GOAL!" pop; its features load via ./motionFeatures.
// PitchBallLazy loads this whole component after the page, on wide screens only.
// canvas-confetti loads on the first goal only.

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
const RETURN_SPRING = { type: 'spring', stiffness: 260, damping: 22 } as const;

const loadFeatures = () => import('./motionFeatures').then((mod) => mod.default);

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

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
  const hintRef = useRef<HTMLParagraphElement>(null);
  const layoutRef = useRef<Layout | null>(null);
  const busyRef = useRef(false);

  // Top-left of the ball, relative to the hero section.
  const bx = useMotionValue(0);
  const by = useMotionValue(0);
  // Roll: the ball turns by the distance it travels (arc length / radius).
  const rotate = useTransform([bx, by], ([x, y]: number[]) => ((x + y) / R) * (180 / Math.PI));

  const [layout, setLayout] = useState<Layout | null>(null);
  const [busy, setBusy] = useState(false);
  const [goals, setGoals] = useState(0);
  // Where the hint sits relative to the ball (null = nowhere clear, so hidden).
  const [hintAt, setHintAt] = useState<Point | null>(null);
  const [celebrating, setCelebrating] = useState(0);
  const [announcement, setAnnouncement] = useState('');
  // Only read in the browser: the ball renders after measuring, never on the server.
  const reduced = layout ? reducedMotion() : false;

  const setBusyBoth = (value: boolean) => {
    busyRef.current = value;
    setBusy(value);
  };

  const pos = useCallback((): Point => ({ x: bx.get() + R, y: by.get() + R }), [bx, by]);

  const place = useCallback(
    (p: Point) => {
      bx.stop();
      by.stop();
      bx.set(p.x - R);
      by.set(p.y - R);
    },
    [bx, by],
  );

  const animateTo = useCallback(
    async (to: Point, transition: Transition = RETURN_SPRING, maxMs = 1200) => {
      if (reducedMotion()) return place(to);
      const runs = [animate(bx, to.x - R, transition), animate(by, to.y - R, transition)];
      // Don't let game logic wait on frames: throttled tabs can stall animations.
      await Promise.race([Promise.all(runs), wait(maxMs)]);
      place(to);
    },
    [bx, by, place],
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

    const next = usable ? { centre, goals: { left: left!, right: right! }, obstacles, width, height } : null;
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

  // The hint goes under the ball's rest spot: centred, else left- or
  // right-aligned to it, whichever clears all hero text. Otherwise hidden.
  useLayoutEffect(() => {
    if (!layout) return;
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
  }, [layout, goals]);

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
        await wait(700);
      }
      await animateTo(lay.centre);
    },
    [animateTo],
  );

  // Decide what happens where the ball stops.
  const settle = useCallback(async () => {
    const lay = layoutRef.current;
    if (!lay) return;
    const p = pos();
    const side = (['left', 'right'] as Side[]).find((s) => inside(p, lay.goals[s]));
    if (side) return score(side);
    if (lay.obstacles.some((o) => overlaps(ballBox(p), o))) await animateTo(lay.centre);
  }, [animateTo, pos, score]);

  async function onDragEnd() {
    setBusyBoth(true);
    try {
      // Follow Motion's momentum glide (capped). Score the moment the ball
      // crosses into a goal instead of waiting for the glide to stop; otherwise
      // judge where it comes to rest.
      const lay = layoutRef.current;
      const inGoal = () => !!lay && (['left', 'right'] as Side[]).some((s) => inside(pos(), lay.goals[s]));
      const start = performance.now();
      do {
        if (inGoal()) break;
        await wait(16);
      } while ((bx.isAnimating() || by.isAnimating()) && performance.now() - start < 900);
      await settle(); // settle() stops the glide when it moves the ball itself
    } finally {
      setBusyBoth(false);
    }
  }

  return (
    <LazyMotion features={loadFeatures} strict>
      <div ref={rootRef} className="pointer-events-none absolute inset-0 hidden md:block">
        {layout && (
          <>
            {/* Mouse/touch-only toy, so it's decorative: hidden from screen readers
                and not in the tab order. Goals are still announced below. */}
            <m.div
              aria-hidden="true"
              data-pitch-ball
              drag={!busy}
              // Limits in the same space as the x/y motion values (the ball's
              // top-left inside the hero). A ref here made Motion measure the
              // ball *with* its centre-spot offset, shifting the allowed area
              // left and up by about half the hero.
              dragConstraints={{ left: 0, top: 0, right: layout.width - SIZE, bottom: layout.height - SIZE }}
              dragElastic={0}
              dragMomentum={!reduced}
              dragTransition={{ power: 0.25, timeConstant: 160 }}
              onDragEnd={onDragEnd}
              whileHover={reduced ? undefined : { scale: 1.08 }}
              whileDrag={reduced ? undefined : { scale: 1.15 }}
              className="pointer-events-auto absolute left-0 top-0 cursor-grab touch-none select-none rounded-full active:cursor-grabbing"
              style={{ width: SIZE, height: SIZE, x: bx, y: by }}
            >
              <m.svg
                viewBox="0 0 28 28"
                width={SIZE}
                height={SIZE}
                aria-hidden="true"
                style={reduced ? undefined : { rotate }}
              >
                <circle cx="14" cy="14" r="13" fill="#E8E3D5" stroke="#0E1621" strokeWidth="1.5" />
                <path d="M14 8.5 18.6 11.8 16.9 17.2H11.1L9.4 11.8Z" fill="#0E1621" />
                <path
                  d="M14 8.5V2M18.6 11.8 24.8 9.8M16.9 17.2 20.7 22.4M11.1 17.2 7.3 22.4M9.4 11.8 3.2 9.8"
                  stroke="#0E1621"
                  strokeWidth="1.2"
                />
              </m.svg>
            </m.div>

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
              {celebrating > 0 && (
                <m.p
                  key={celebrating}
                  className="font-extrabold tracking-[-0.03em] text-accent"
                  style={{ fontSize: 'clamp(5rem, 14vw, 11rem)' }}
                  initial={{ opacity: 0, scale: reduced ? 1 : 0.6 }}
                  animate={{ opacity: [0, 1, 1, 0], scale: reduced ? 1 : [0.6, 1.08, 1, 1] }}
                  transition={{ duration: 1.5, times: [0, 0.15, 0.8, 1], ease: 'easeOut' }}
                >
                  GOAL!
                </m.p>
              )}
            </div>
          </>
        )}
        <p role="status" aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </div>
    </LazyMotion>
  );
}
