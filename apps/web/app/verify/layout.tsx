import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Verify Your Account",
    description: "Secure your AI SDR account by verifying your email address. One last step to start booking meetings.",
    robots: {
        index: false,
    }
};

export default function VerifyLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}
