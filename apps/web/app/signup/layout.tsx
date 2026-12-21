import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Get Started | Automate Influencer Recruiting",
    description: "Join 2,500+ brands using CreatorPulse AI to automate their influencer outreach. No credit card required to start your free trial.",
    openGraph: {
        title: "Get Started | CreatorPulse AI",
        description: "Start your free trial with CreatorPulse AI today.",
    }
};

export default function SignupLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}
