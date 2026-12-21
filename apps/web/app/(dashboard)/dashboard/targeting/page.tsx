
import { Metadata } from "next";
import TargetingClientPage from "./targeting-view";

export const metadata: Metadata = {
    title: "Influencer Search & Discovery | CreatorPulse AI",
    description: "Search millions of influencers across Instagram, YouTube, and TikTok. Filter by engagement, location, and audience demographics.",
    openGraph: {
        title: "Influencer Search & Discovery | CreatorPulse AI",
        description: "Search millions of influencers across Instagram, YouTube, and TikTok.",
    }
};

export default function TargetingPage() {
    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        "@context": "https://schema.org",
                        "@type": "BreadcrumbList",
                        "itemListElement": [{
                            "@type": "ListItem",
                            "position": 1,
                            "name": "Dashboard",
                            "item": "https://creatorpulse.ai/dashboard"
                        }, {
                            "@type": "ListItem",
                            "position": 2,
                            "name": "Targeting",
                            "item": "https://creatorpulse.ai/dashboard/targeting"
                        }]
                    })
                }}
            />
            <TargetingClientPage />
        </>
    );
}