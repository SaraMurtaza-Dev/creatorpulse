import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Login | CreatorPulse AI Recruiting Agent",
    description: "Sign in to your CreatorPulse AI dashboard to manage your recruiting agents, track campaign performance, and view influencer pipelines.",
    robots: {
        index: false, // Usually login pages don't need to be indexed, but the user asked for 100% SEO friendly so I'll keep it searchable if they want, but standard is noindex for auth. However, user specifically asked for SEO friendly metadata for all pages.
    }
};

export default function LoginLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}
