type Props = { size?: string; weight?: "border" | "border-2" };

const weights = {
  border: ["border-t border-l", "border-t border-r", "border-b border-l", "border-b border-r"],
  "border-2": ["border-t-2 border-l-2", "border-t-2 border-r-2", "border-b-2 border-l-2", "border-b-2 border-r-2"],
};
const places = ["top-0 left-0", "top-0 right-0", "bottom-0 left-0", "right-0 bottom-0"];

/** Four corner marks in the current text colour. The parent must be positioned. */
export function Corners({ size = "size-4", weight = "border" }: Props) {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0">
      {places.map((place, index) => (
        <span key={place} className={`absolute border-current ${place} ${size} ${weights[weight][index]}`} />
      ))}
    </span>
  );
}
