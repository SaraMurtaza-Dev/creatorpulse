import { Navbar } from "@/components/landing/navbar";
import { Hero } from "@/components/landing/hero";
import { ApolloShowcase } from "@/components/landing/apollo-showcase";
import { ApolloLayers } from "@/components/landing/apollo-layers";
import { ApolloAgentsGovernance } from "@/components/landing/apollo-agents-governance";
import { Footer } from "@/components/landing/footer";

export const metadata = {
  title: "CreatorPulse AI | Grow Partnerships With One Connected Creator System",
  description:
    "Discover YouTube, Instagram, and TikTok creators, see instant Brand-Fit scores, and approve personal 3-step emails — all in one connected AI workspace.",
  keywords: [
    "CreatorPulse AI",
    "Influencer Discovery",
    "Brand-Fit Scoring",
    "Creator Outreach",
  ],
  openGraph: {
    title: "CreatorPulse AI | Grow Partnerships With One Connected Creator System",
    description:
      "Discover creators who fit your brand and launch human-approved outreach campaigns in one workspace.",
    type: "website",
  },
};

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FDFCF8] text-[#0C132E] selection:bg-[#1E37CC]/25 selection:text-[#0C132E]">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <ApolloShowcase />
        <ApolloLayers />
        <ApolloAgentsGovernance />
      </main>
      <Footer />
    </div>
  );
}
