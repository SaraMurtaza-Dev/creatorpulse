import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Pricing | Transparent Plans for Every Sales Team",
    description: "Choose the perfect AI SDR plan for your business. From individual starters to enterprise-scale sales teams. Start your 14-day free trial today.",
    openGraph: {
        title: "Pricing | AI SDR",
        description: "Choose the perfect AI SDR plan for your business. Start your 14-day free trial today.",
        url: "https://ai-sdr.com/pricing",
    }
};

export default function PricingLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        "@context": "https://schema.org",
                        "@type": "Product",
                        "name": "AI SDR Agent",
                        "description": "AI-powered SDR agent for automated sales outreach.",
                        "offers": {
                            "@type": "AggregateOffer",
                            "offerCount": "3",
                            "lowPrice": "39",
                            "highPrice": "499",
                            "priceCurrency": "USD",
                            "offers": [
                                {
                                    "@type": "Offer",
                                    "name": "Starter",
                                    "price": "39",
                                    "priceCurrency": "USD"
                                },
                                {
                                    "@type": "Offer",
                                    "name": "Professional",
                                    "price": "159",
                                    "priceCurrency": "USD"
                                },
                                {
                                    "@type": "Offer",
                                    "name": "Enterprise",
                                    "price": "399",
                                    "priceCurrency": "USD"
                                }
                            ]
                        }
                    })
                }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        "@context": "https://schema.org",
                        "@type": "FAQPage",
                        "mainEntity": [
                            {
                                "@type": "Question",
                                "name": "How does the free trial work?",
                                "acceptedAnswer": {
                                    "@type": "Answer",
                                    "text": "Start with a 14-day free trial on any plan. No credit card required. Full access to all features included in your chosen plan."
                                }
                            },
                            {
                                "@type": "Question",
                                "name": "How are emails counted?",
                                "acceptedAnswer": {
                                    "@type": "Answer",
                                    "text": "Only successfully sent emails count toward your quota. Bounced or failed emails don't deduct credits. Rollover not included."
                                }
                            },
                            {
                                "@type": "Question",
                                "name": "Can I switch plans anytime?",
                                "acceptedAnswer": {
                                    "@type": "Answer",
                                    "text": "Yes! Upgrade or downgrade at any time. Upgrades take effect immediately. Downgrades apply at the next billing cycle."
                                }
                            }
                        ]
                    })
                }}
            />
            {children}
        </>
    );
}
