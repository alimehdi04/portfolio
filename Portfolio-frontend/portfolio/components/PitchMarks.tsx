// A faint football pitch drawn into the background, as an easter egg for
// people who look closely. Original line drawing in real proportions
// (105 x 68 m); no club marks. Decorative only, so hidden from screen readers.

const D = 9.15; // centre circle and penalty arc radius
const ARC_DY = Math.sqrt(D * D - 5.5 * 5.5); // where the "D" meets the box edge

export default function PitchMarks({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 105 68"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      fill="none"
      stroke="#24313F"
      strokeOpacity={0.6}
      strokeWidth={1}
    >
      {/* vector-effect isn't inherited, so each shape sets it to keep lines 1px at any size */}
      <g>
        {/* touchlines, goal lines and halfway line */}
        <rect x="0" y="0" width="105" height="68" vectorEffect="non-scaling-stroke" />
        <line x1="52.5" y1="0" x2="52.5" y2="68" vectorEffect="non-scaling-stroke" />
        {/* centre circle and spot */}
        <circle cx="52.5" cy="34" r={D} vectorEffect="non-scaling-stroke" />
        <circle data-pitch-centre cx="52.5" cy="34" r="0.35" fill="#24313F" fillOpacity={0.6} stroke="none" />
        {/* penalty boxes */}
        <rect data-goal-area="left" x="0" y="13.84" width="16.5" height="40.32" vectorEffect="non-scaling-stroke" />
        <rect data-goal-area="right" x="88.5" y="13.84" width="16.5" height="40.32" vectorEffect="non-scaling-stroke" />
        {/* six-yard boxes: the goal targets for PitchBall (data-goal) */}
        <rect data-goal="left" x="0" y="24.84" width="5.5" height="18.32" vectorEffect="non-scaling-stroke" />
        <rect data-goal="right" x="99.5" y="24.84" width="5.5" height="18.32" vectorEffect="non-scaling-stroke" />
        {/* penalty spots */}
        <circle cx="11" cy="34" r="0.35" fill="#24313F" fillOpacity={0.6} stroke="none" />
        <circle cx="94" cy="34" r="0.35" fill="#24313F" fillOpacity={0.6} stroke="none" />
        {/* the "D" outside each box */}
        <path
          d={`M16.5 ${34 - ARC_DY} A${D} ${D} 0 0 1 16.5 ${34 + ARC_DY}`}
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={`M88.5 ${34 - ARC_DY} A${D} ${D} 0 0 0 88.5 ${34 + ARC_DY}`}
          vectorEffect="non-scaling-stroke"
        />
      </g>
    </svg>
  );
}
