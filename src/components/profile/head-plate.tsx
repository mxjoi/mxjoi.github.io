import { HeadCanvas } from "./head-canvas";

/** The bright identity sheet with the turning head. */
export function HeadPlate() {
  return (
    <div className="plate absolute inset-0 overflow-hidden">
      <div className="absolute inset-y-0 left-1/2 aspect-square -translate-x-1/2">
        <HeadCanvas />
      </div>
      <div className="plate-lines absolute inset-0" />
    </div>
  );
}
