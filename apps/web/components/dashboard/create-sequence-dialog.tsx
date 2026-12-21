"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription
} from "@/components/ui/dialog";
import { Sparkles, Send } from "lucide-react";

interface CreateSequenceDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onFromScratch?: () => void;
    onAiAssisted?: () => void;
}

export function CreateSequenceDialog({ open, onOpenChange, onFromScratch, onAiAssisted }: CreateSequenceDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[700px] p-0 overflow-hidden bg-background">
                <div className="p-8">
                    <DialogHeader className="mb-6">
                        <DialogTitle className="text-xl font-bold">Create a campaign</DialogTitle>
                        <DialogDescription className="text-sm text-muted-foreground mt-2">
                            Campaigns are a series of automated or manual touchpoints and activities, designed to drive deeper engagement with your contacts.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid grid-cols-2 gap-6">
                        {/* AI Assisted */}
                        <button
                            onClick={onAiAssisted}
                            className="flex flex-col items-center text-center p-8 rounded-xl border border-border/60 hover:border-primary hover:shadow-lg hover:shadow-primary/5 transition-all group bg-card cursor-pointer"
                        >
                            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300">
                                <Sparkles className="w-8 h-8 text-primary" />
                            </div>
                            <h3 className="text-base font-bold text-foreground mb-2">AI-assisted</h3>
                            <p className="text-xs text-muted-foreground leading-relaxed max-w-[200px]">
                                Create a simple outbound campaign with one click.
                            </p>
                        </button>

                        {/* From Scratch */}
                        <button
                            onClick={onFromScratch}
                            className="flex flex-col items-center text-center p-8 rounded-xl border border-border/60 hover:border-red-500/50 hover:shadow-lg hover:shadow-red-500/5 transition-all group bg-card cursor-pointer"
                        >
                            <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300">
                                <Send className="w-8 h-8 text-red-500" />
                            </div>
                            <h3 className="text-base font-bold text-foreground mb-2">From scratch</h3>
                            <p className="text-xs text-muted-foreground leading-relaxed max-w-[200px]">
                                Create a new campaign from scratch.
                            </p>
                        </button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
