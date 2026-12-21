import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Secure Checkout | Upgrade to AI SDR Pro",
    description: "Complete your upgrade to AI SDR and start scaling your outbound outreach automatically.",
    robots: {
        index: false,
    }
};

export default function CheckoutLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}
