import { Navbar } from "@/components/landing/navbar";
import { Hero } from "@/components/landing/hero";
import { FeaturesSection } from "@/components/landing/features-section";
import { LifecycleBento } from "@/components/landing/lifecycle-bento";
import { IntegrationsSection } from "@/components/landing/integrations-section";
import { AiEngineDark } from "@/components/landing/ai-engine-dark";
import { GovernanceStrip } from "@/components/landing/governance-strip";
import { Footer } from "@/components/landing/footer";

export const metadata = {
  title: "CreatorPulse AI | Find & Partner With the Right Creators",
  description:
    "Discover YouTube, Instagram, and TikTok creators, see instant Brand-Fit scores, and send personal emails you approve first — all in one calm workspace.",
  keywords: [
    "CreatorPulse AI",
    "Influencer Discovery",
    "Brand-Fit Scoring",
    "Creator Outreach",
  ],
  openGraph: {
    title: "CreatorPulse AI | Find & Partner With the Right Creators",
    description:
      "Discover creators who fit your brand and launch personal outreach campaigns in one workspace.",
    type: "website",
  },
};

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F3F0E6] text-[#0C132E] selection:bg-[#1E37CC]/30 selection:text-[#0C132E]">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <FeaturesSection />
        <LifecycleBento />
        <IntegrationsSection />
        <AiEngineDark />
        <GovernanceStrip />
      </main>
      <Footer />
    </div>
  );
}
