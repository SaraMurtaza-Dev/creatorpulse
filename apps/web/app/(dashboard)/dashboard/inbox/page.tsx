
import { Metadata } from "next";
import InboxClientPage from "./inbox-view";

export const metadata: Metadata = {
    title: "Recruitment Inbox & Messages | CreatorPulse AI",
    description: "Centralized communications hub for influencer recruiting. Manage negotiations and partnerships with AI assistance.",
    openGraph: {
        title: "Recruitment Inbox & Messages | CreatorPulse AI",
        description: "Centralized communications hub for influencer recruiting.",
    }
};

export default function InboxPage() {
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
                            "name": "Inbox",
                            "item": "https://creatorpulse.ai/dashboard/inbox"
                        }]
                    })
                }}
            />
            <InboxClientPage />
        </>
    );
}