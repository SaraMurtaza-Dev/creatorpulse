
import { Metadata } from "next";
import { Suspense } from "react";
import TargetingClientPage from "./targeting-view";

export const metadata: Metadata = {
    title: "Creator Discovery Hub | CreatorPulse AI",
    description: "Search and filter indexed YouTube, Instagram, and TikTok creators by niche, followers, engagement rate, country, and AI Brand-Fit Score.",
    openGraph: {
        title: "Creator Discovery Hub | CreatorPulse AI",
        description: "Multi-criteria creator discovery and campaign assignment.",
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
                            "name": "Creator Discovery Hub",
                            "item": "https://creatorpulse.ai/dashboard/targeting"
                        }]
                    })
                }}
            />
            <Suspense fallback={<div className="flex items-center justify-center h-64 text-muted-foreground">Loading Creator Discovery Hub...</div>}>
                <TargetingClientPage />
            </Suspense>
        </>
    );
}