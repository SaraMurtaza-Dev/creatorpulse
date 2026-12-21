
"use client";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Trash2, AlertTriangle } from "lucide-react";

interface ArchiveConfirmDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onConfirm: () => void;
    sequenceName?: string;
    count?: number;
    isLoading?: boolean;
}

export function ArchiveConfirmDialog({
    open,
    onOpenChange,
    onConfirm,
    sequenceName,
    count,
    isLoading
}: ArchiveConfirmDialogProps) {
    const isBulk = !!count && count > 1;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[400px] rounded-[32px] border-none shadow-2xl p-0 overflow-hidden">
                <div className="bg-amber-500/10 p-8 flex flex-col items-center justify-center border-b border-amber-500/10">
                    <div className="w-16 h-16 rounded-[24px] bg-amber-500 flex items-center justify-center shadow-lg shadow-amber-500/20 mb-4 animate-in zoom-in duration-300">
                        <AlertTriangle className="w-8 h-8 text-white" />
                    </div>
                </div>

                <div className="p-8 space-y-4">
                    <DialogHeader className="space-y-2 text-center sm:text-center">
                        <DialogTitle className="text-2xl font-black tracking-tight text-foreground">
                            {isBulk ? `Archive ${count} Campaigns?` : "Archive Campaign?"}
                        </DialogTitle>
                        <DialogDescription className="text-sm font-bold text-muted-foreground/60 leading-relaxed">
                            {isBulk ? (
                                <>Are you sure you want to archive <span className="text-foreground inline-block px-1.5 py-0.5 rounded-md bg-muted/50">{count} selected campaigns</span>? This will stop all active automation and hide them from your dashboard.</>
                            ) : (
                                <>Are you sure you want to archive <span className="text-foreground inline-block px-1.5 py-0.5 rounded-md bg-muted/50">"{sequenceName}"</span>? This will stop all active automation and hide it from your dashboard.</>
                            )}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="flex flex-col gap-3 pt-6">
                        <Button
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            className="w-full h-12 rounded-2xl border-border/40 font-black text-[11px] uppercase tracking-widest hover:bg-muted/50 transition-all border-2"
                            disabled={isLoading}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={onConfirm}
                            className="w-full h-12 rounded-2xl bg-red-500 hover:bg-red-600 text-white font-black text-[11px] uppercase tracking-widest shadow-lg shadow-red-500/20 transition-all active:scale-95 border-none"
                            disabled={isLoading}
                        >
                            {isLoading ? "Archiving..." : isBulk ? `Yes, Archive ${count} Campaigns` : "Yes, Archive Campaign"}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
