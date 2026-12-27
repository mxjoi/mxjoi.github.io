import { CapabilitiesSection } from "@/components/profile/capabilities-section";
import { ContactSection } from "@/components/profile/contact-section";
import { Atmosphere } from "@/components/profile/atmosphere";
import { FootprintSection } from "@/components/profile/footprint-section";
import { IdentitySection } from "@/components/profile/identity-section";
import { PersonalSection } from "@/components/profile/personal-section";
import { ScanProvider } from "@/components/profile/scan-provider";
import { TimelineSection } from "@/components/profile/timeline-section";
import { ScreenEffects } from "@/components/system/screen-effects";
import { Hud } from "@/components/system/hud";
import { SystemHeader } from "@/components/system/system-header";

export default function ProfilePage() {
  return (
    <ScreenEffects>
      <a
        href="#main"
        className="fixed top-2 left-2 z-40 -translate-y-20 bg-accent px-4 py-2 text-ground focus:translate-y-0"
      >
        Skip to profile
      </a>
      <Atmosphere />
      <SystemHeader />
      <ScanProvider>
        <main id="main" tabIndex={-1} className="outline-none">
          <IdentitySection />
          <PersonalSection />
          <CapabilitiesSection />
          <FootprintSection />
          <TimelineSection />
          <ContactSection />
        </main>
        <Hud />
      </ScanProvider>
      <footer className="border-t border-line/60 bg-ground/78 pb-[calc(3.75rem+env(safe-area-inset-bottom))] lg:pb-12">
        <p className="shell py-6 text-sm text-muted">
          The identity scan is a visual effect. This page has no login.
        </p>
      </footer>
    </ScreenEffects>
  );
}
