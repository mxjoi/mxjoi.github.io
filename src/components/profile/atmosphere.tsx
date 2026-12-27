/** A dark, foggy room fixed behind the whole page. Pure CSS, defined in globals.css. */
export function Atmosphere() {
  return (
    <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden">
      <div className="room absolute inset-0" />
      <div className="fog fog-far absolute" />
      <div className="fog fog-near absolute" />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-ground to-transparent" />
    </div>
  );
}
