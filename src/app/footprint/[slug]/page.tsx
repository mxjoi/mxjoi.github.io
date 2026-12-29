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
    <PageShell current="footprint">
      <main id="main" tabIndex={-1} className="shell min-h-[78svh] pt-8 pb-20 outline-none lg:pt-14">
        <Link
          href="/#footprint"
          className="group inline-flex min-h-11 items-center gap-2.5 font-display text-[0.9375rem] text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft aria-hidden className="size-4 transition-transform group-hover:-translate-x-1" />
          Back to Footprint
        </Link>
        <header className="mt-8 mb-10 flex items-center gap-5 lg:mt-12 lg:mb-14">
          <GroupMark group={group} className="size-12 lg:size-14" />
          <h1 className="font-data text-3xl leading-tight font-semibold tracking-tight text-accent lg:text-4xl">
            <LiveText text={group.title} />
          </h1>
        </header>
        <EntryList group={group} />
      </main>
    </PageShell>
  );
}
