import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Onboarding | Set Up Your AI SDR Agent",
    description: "Train your AI SDR, configure your sales preferences, and prepare your first outreach campaign.",
    robots: {
        index: false,
    }
};

export default function OnboardingLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}
