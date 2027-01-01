import Image from "next/image";
import type { FootprintGroup } from "@/content/footprint-groups";

/**
 * A platform's own logo, or an icon for CVEs and projects. Decorative: the title is always beside it.
 * The logos are drawn for dark backgrounds, so each one sits on a dark tile in both themes.
 */
export function GroupMark({
  group: { logo, icon: Icon },
  className,
}: {
  group: FootprintGroup;
  className: string;
}) {
  if (logo) {
    return (
      <Image
        src={logo}
        alt=""
        width={48}
        height={48}
        className={`dark-screen shrink-0 bg-ground p-[0.15em] ${className}`}
      />
    );
  }
  return Icon ? <Icon aria-hidden strokeWidth={1.6} className={`shrink-0 ${className}`} /> : null;
}
