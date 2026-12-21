
import { Metadata } from "next";
import { Suspense } from "react";
import CampaignsClientPage from "./campaigns-view";

export const metadata: Metadata = {
    title: "Outreach Campaigns & Sequences | CreatorPulse AI",
    description: "Automate your influencer outreach with multi-channel sequences. Track opens, clicks, and replies in real-time.",
    openGraph: {
        title: "Outreach Campaigns & Sequences | CreatorPulse AI",
        description: "Automate influencer outreach with intelligent sequences.",
    }
};

export default function CampaignsPage() {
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
                            "name": "Campaigns",
                            "item": "https://creatorpulse.ai/dashboard/campaigns"
                        }]
                    })
                }}
            />
            <Suspense fallback={<div className="flex items-center justify-center h-screen">Loading campaigns...</div>}>
                <CampaignsClientPage />
            </Suspense>
        </>
    );
}