"use client";

import { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ListPlus, ChevronDown } from "lucide-react";
import { fetchSequences as apiFetchSequences } from "@/lib/api";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

interface Sequence {
    id: string;
    name: string;
    activeLeads: number;
}

interface AddToSequenceDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    contactName?: string; // Optional if using count
    count?: number; // Number of selected contacts
    onAddToSequence?: (
        sequenceId: string,
        sequenceName?: string
    ) => void | Promise<{ email_sent?: boolean; email_skip_reason?: string } | void>;
}

export function AddToSequenceDialog({
    open,
    onOpenChange,
    contactName,
    count = 1,
    onAddToSequence
}: AddToSequenceDialogProps) {
    const [selectedSequence, setSelectedSequence] = useState<string>("");
    const [sequences, setSequences] = useState<Sequence[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Fetch sequences when dialog opens
    useEffect(() => {
        if (open) {
            console.log("AddToSequenceDialog: Dialog opened, triggering fetch for", contactName);
            fetchSequences();
        }
    }, [open]);

    const fetchSequences = async () => {
        setIsLoading(true);
        setError(null);
        try {
            console.log("FETCH_DEBUG: Calling apiFetchSequences...");
            const data = await apiFetchSequences();
            console.log("FETCH_DEBUG: Raw Data Received:", data);

            if (!Array.isArray(data)) {
                console.error("FETCH_DEBUG: Data is not an array!", data);
                setError("Invalid server response");
                setSequences([]);
                return;
            }

            const mappedData = data.map((seq: any) => ({
                id: String(seq.id || ""),
                name: seq.name || "Unnamed Sequence",
                activeLeads: seq.leads_count || 0
            }));

            console.log("FETCH_DEBUG: Setting sequences:", mappedData);
            setSequences(mappedData);
        } catch (error: any) {
            console.error("FETCH_DEBUG: Catch block error:", error);
            setError("Failed to connect to server");
            setSequences([]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddToSequence = async () => {
        if (!selectedSequence || !onAddToSequence) return;
        const sequenceName = sequences.find((s) => s.id === selectedSequence)?.name;
        setIsSubmitting(true);
        setError(null);
        setSuccessMessage(null);
        try {
            const result = await onAddToSequence(selectedSequence, sequenceName);
            const res = result as { email_sent?: boolean; email_skip_reason?: string } | undefined;
            if (res?.email_sent) {
                setSuccessMessage("Creator added. Outreach email sent to their inbox.");
            } else if (res?.email_skip_reason === "smtp_not_configured") {
                setSuccessMessage(
                    "Creator added to sequence. Email not sent: configure SMTP in the backend .env (SMTP_HOST, SMTP_USER, SMTP_PASSWORD) and restart the server."
                );
            } else if (res?.email_skip_reason) {
                setSuccessMessage("Creator added. Outreach email was not sent (no draft or recipient).");
            } else {
                setSuccessMessage("Creator added to campaign.");
            }
            setSelectedSequence("");
            setTimeout(() => {
                onOpenChange(false);
                setSuccessMessage(null);
            }, 3500);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to add to campaign.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px] p-0 gap-0 bg-white border border-border/60 shadow-xl">
                {/* Header */}
                <DialogHeader className="px-6 pt-6 pb-4 space-y-3">
                    <DialogTitle className="text-xl font-bold text-foreground">
                        Add to Campaign
                    </DialogTitle>
                    <p className="text-sm text-muted-foreground">
                        Add <span className="font-bold text-foreground">
                            {count > 1 ? `${count} creators` : contactName}
                        </span> to an outreach campaign.
                    </p>
                </DialogHeader>

                {/* Content */}
                <div className="px-6 pb-6 space-y-6">
                    {/* Sequence Selector */}
                    <div className="space-y-3">
                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground/80">
                            Select Campaign
                        </label>
                        <Select value={selectedSequence} onValueChange={setSelectedSequence}>
                            <SelectTrigger className="w-full h-12 bg-background border border-border/60 rounded-lg hover:border-border transition-colors">
                                <SelectValue placeholder={isLoading ? "Loading..." : "Choose a campaign..."} />
                            </SelectTrigger>
                            <SelectContent className="z-[9999]">

                                {sequences.map((sequence) => (
                                    <SelectItem key={sequence.id} value={sequence.id}>
                                        {sequence.name}
                                    </SelectItem>
                                ))}
                                {isLoading && <SelectItem value="loading" disabled>Syncing...</SelectItem>}
                            </SelectContent>
                        </Select>
                    </div>

                    {successMessage && (
                        <p className="text-sm text-green-600 dark:text-green-400 font-medium">{successMessage}</p>
                    )}
                    {error && (
                        <p className="text-sm text-destructive font-medium">{error}</p>
                    )}
                    {/* Action Buttons */}
                    <div className="flex items-center justify-end gap-3 pt-2">
                        <Button
                            variant="ghost"
                            onClick={() => onOpenChange(false)}
                            disabled={isSubmitting}
                            className="h-10 px-6 text-sm font-medium text-muted-foreground hover:text-foreground"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleAddToSequence}
                            disabled={!selectedSequence || isSubmitting}
                            className="h-10 px-6 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-sm shadow-md disabled:opacity-50 disabled:cursor-not-allowed gap-2"
                        >
                            <ListPlus className="w-4 h-4" />
                            {isSubmitting ? "Sending…" : "Add to Campaign"}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
