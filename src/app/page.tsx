import { CapabilitiesSection } from "@/components/profile/capabilities-section";
import { ContactSection } from "@/components/profile/contact-section";
import { FootprintSection } from "@/components/profile/footprint-section";
import { IdentitySection } from "@/components/profile/identity-section";
import { PersonalSection } from "@/components/profile/personal-section";
import { ScanProvider } from "@/components/profile/scan-provider";
import { Hud } from "@/components/system/hud";
import { PageShell } from "@/components/system/page-shell";

export default function ProfilePage() {
  return (
    <PageShell>
      <ScanProvider>
        <main id="main" tabIndex={-1} className="outline-none">
          <IdentitySection />
          <PersonalSection />
          <CapabilitiesSection />
          <FootprintSection />
          <ContactSection />
        </main>
        <Hud />
      </ScanProvider>
    </PageShell>
  );
}
