import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EntryList } from "@/components/profile/entry-list";
import { LiveText } from "@/components/ui/live-text";
import { GroupMark } from "@/components/profile/group-mark";
import { PageShell } from "@/components/system/page-shell";
import { footprintGroups } from "@/content/footprint-groups";
import { identity } from "@/content/profile";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return footprintGroups.map(({ slug }) => ({ slug }));
}

async function findGroup(params: Props["params"]) {
  const { slug } = await params;
  return footprintGroups.find((group) => group.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const group = await findGroup(params);
  const title = `${group.title}, ${identity.name}`;
  const description =
    group.kind === "write-up"
      ? `${group.title} write-ups by ${identity.name}.`
      : `${group.title} by ${identity.name}.`;
  const url = `/footprint/${group.slug}/`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", url, title, description },
  };
}

export default async function FootprintPage({ params }: Props) {
  const group = await findGroup(params);

  return (
    <PageShell group={group.slug}>
      <main id="main" tabIndex={-1} className="shell pt-4 pb-10 outline-none">
        <Link
          href="/#footprint"
          className="group inline-flex min-h-11 items-center gap-2 text-[0.9375rem] text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft aria-hidden className="size-4 transition-transform group-hover:-translate-x-1" />
          Back to Footprint
        </Link>
        <header className="mt-3 mb-6 flex items-center gap-3.5">
          <GroupMark group={group} className={group.logo ? "size-10 rounded-xl" : "size-8 text-accent"} />
          <h1 className="font-display text-2xl leading-tight font-semibold lg:text-[1.75rem]">
            <LiveText text={group.title} />
          </h1>
        </header>
        <EntryList group={group} />
      </main>
    </PageShell>
  );
}
