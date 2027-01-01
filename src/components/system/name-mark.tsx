import { identity } from "@/content/profile";

/** The name beside its red initial. */
export function NameMark() {
  return (
    <>
      <span
        aria-hidden
        className="grid size-7 shrink-0 place-items-center rounded-md bg-[#d93a36] text-sm font-bold text-white uppercase"
      >
        {identity.name[0]}
      </span>
      <span className="text-[1.0625rem] font-medium">{identity.name}</span>
    </>
  );
}
