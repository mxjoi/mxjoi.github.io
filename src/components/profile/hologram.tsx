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
        <path d="M22 40 46 20h148l24 20-10 6H32z" fill="#0a0a0a" stroke="currentColor" strokeWidth="0.75" />
        <path d="M74 20 88 9h64l14 11z" fill="#1a1a1a" stroke="currentColor" strokeWidth="0.75" />
        <ellipse cx="120" cy="10" rx="17" ry="4.5" fill="currentColor" className="holo-light" />
        <ellipse cx="120" cy="9" rx="9" ry="2.2" fill="#fff" />
        {[86, 120, 154].map((x) => (
          <path
            key={x}
            d={`M${x - 8} 38l5-10m0 10 5-10m0 10 5-10`}
            stroke="currentColor"
            strokeWidth="1.25"
            className="holo-light"
          />
        ))}
      </svg>
    </div>
  );
}
