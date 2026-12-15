'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

// The ball (and Motion with it) is decorative and client-only, so load it after
// the page instead of in the home page's first-load JavaScript, and only on
// screens wide enough to show it: phones never download it.
const PitchBall = dynamic(() => import('./PitchBall'), { ssr: false });

const WIDE_ENOUGH = '(min-width: 768px)';

export default function PitchBallLazy() {
  const [wide, setWide] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(WIDE_ENOUGH);
    const update = () => setWide(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return wide ? <PitchBall /> : null;
}
