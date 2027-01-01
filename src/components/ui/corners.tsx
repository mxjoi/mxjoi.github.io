const places = [
  "top-0 left-0 rounded-tl-md border-t-2 border-l-2",
  "top-0 right-0 rounded-tr-md border-t-2 border-r-2",
  "bottom-0 left-0 rounded-bl-md border-b-2 border-l-2",
  "right-0 bottom-0 rounded-br-md border-r-2 border-b-2",
];

/** Four corner marks in the text colour. The parent must be positioned. */
export function Corners() {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0">
      {places.map((place) => (
        <span key={place} className={`absolute size-5 border-current ${place}`} />
      ))}
    </span>
  );
}
