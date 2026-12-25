"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Loader2, ShieldCheck, XCircle } from "lucide-react";
import { Logo } from "@/components/dashboard/logo";
import { Button } from "@/components/ui/button";
import { confirmUnsubscribe } from "@/lib/api";

function UnsubscribeContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");
  const [creatorName, setCreatorName] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Missing unsubscribe token.");
      return;
    }
    confirmUnsubscribe(token)
      .then((res) => {
        setStatus("success");
        setCreatorName(res.creator_name || null);
        setMessage(res.message || "You have been unsubscribed from future outreach emails.");
      })
      .catch((err: any) => {
        setStatus("error");
        setMessage(err.message || "Invalid or expired unsubscribe link.");
      });
  }, [token]);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full bg-card border border-border rounded-3xl p-8 text-center shadow-xl space-y-5">
        <div className="flex justify-center">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center p-1.5">
              <Logo className="w-full h-full" />
            </div>
            <span className="font-bold text-xl text-foreground">CreatorPulse AI</span>
          </Link>
        </div>

        {status === "loading" && (
          <div className="py-6 space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
            <p className="text-sm text-muted-foreground">Processing your 1-click opt-out request...</p>
          </div>
        )}

        {status === "success" && (
          <div className="space-y-3 py-2">
            <div className="w-14 h-14 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">Unsubscribed</h1>
            {creatorName && (
              <p className="text-sm font-medium text-primary">{creatorName}</p>
            )}
            <p className="text-sm text-muted-foreground">{message}</p>
            <div className="pt-2 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              All scheduled follow-ups have been paused immediately.
            </div>
          </div>
        )}

        {status === "error" && (
          <div className="space-y-3 py-2">
            <div className="w-14 h-14 rounded-full bg-rose-500/10 text-rose-600 flex items-center justify-center mx-auto">
              <XCircle className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">Unable to Unsubscribe</h1>
            <p className="text-sm text-muted-foreground">{message}</p>
          </div>
        )}

        <div className="pt-2">
          <Link href="/">
            <Button variant="outline" className="w-full">
              Return to CreatorPulse AI
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function UnsubscribePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <Loader2 className="w-7 h-7 animate-spin text-primary" />
        </div>
      }
    >
      <UnsubscribeContent />
    </Suspense>
  );
}
