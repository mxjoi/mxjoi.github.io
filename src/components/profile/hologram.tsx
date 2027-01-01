import type { LucideIcon } from "lucide-react";

const faces = [
  "translateZ(3.25rem)",
  "rotateY(90deg) translateZ(3.25rem)",
  "rotateY(180deg) translateZ(3.25rem)",
  "rotateY(270deg) translateZ(3.25rem)",
  "rotateX(90deg) translateZ(3.25rem)",
  "rotateX(-90deg) translateZ(3.25rem)",
];

type Props = {
  icon: LucideIcon;
  /** Changing this value projects the hologram again. */
  projection: string;
};

/** A cube of light above its projector, holding the selected icon. Decorative. */
export function Hologram({ icon: Icon, projection }: Props) {
  return (
    <div aria-hidden data-hologram className="hologram relative mx-auto mb-7 h-60 w-full max-w-72 text-accent">
      <div key={projection} className="holo-projection absolute inset-x-0 top-0 bottom-9 origin-bottom">
        <div className="holo-cone absolute inset-0" />
        <div className="absolute top-8 left-1/2 size-26 -translate-x-1/2 perspective-[36rem]">
          <div className="holo-cube absolute inset-0">
            {faces.map((transform) => (
              <span key={transform} className="holo-face" style={{ transform }} />
            ))}
          </div>
          <Icon className="absolute inset-0 m-auto size-11 drop-shadow-[0_0_0.75rem_currentColor]" strokeWidth={1.2} />
        </div>
      </div>
      <svg viewBox="0 0 240 48" className="absolute bottom-0 left-1/2 h-12 w-60 -translate-x-1/2">
        {/* Three stacked boxes, lowest first. The card's own colour hides the lines behind each one. */}
        <g fill="var(--color-inset)" stroke="var(--color-ink)" strokeLinejoin="round">
          <path d="M22 37 36 30h168l14 7v10H22zM22 37h196" />
          <path d="M50 25 62 18h116l12 7v9H50zM50 25h140" />
          <path d="M78 13 88 6h64l10 7v9H78zM78 13h84" />
        </g>
        <ellipse cx="120" cy="9.5" rx="17" ry="3" fill="currentColor" className="holo-light" />
        <ellipse cx="120" cy="9.2" rx="9" ry="1.5" fill="#fff" />
      </svg>
    </div>
  );
}
