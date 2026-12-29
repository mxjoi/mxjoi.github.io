import Image from "next/image";
import type { FootprintGroup } from "@/content/footprint-groups";

/**
 * A platform's own logo, or an icon for CVEs and projects. Decorative: the title is always beside it.
 * The logos are drawn for dark backgrounds, so the light theme puts each mark on a black tile.
 */
export function GroupMark({
  group: { logo, icon: Icon },
  className,
}: {
  group: FootprintGroup;
  className: string;
}) {
  const tile = `dark-screen shrink-0 light:bg-ground light:p-1.5 ${className}`;
  if (logo) return <Image src={logo} alt="" width={48} height={48} className={tile} />;
  return Icon ? <Icon aria-hidden strokeWidth={1.5} className={`text-accent ${tile}`} /> : null;
}
