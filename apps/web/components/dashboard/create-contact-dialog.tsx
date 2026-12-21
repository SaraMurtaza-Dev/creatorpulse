"use client";

import React, { useState } from "react";
import { createCreator, type SavedCreator } from "@/lib/api";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, User, Info, Save, Instagram, Youtube, Twitter, Building2, User2, Globe, Laptop, Share2 } from "lucide-react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    SelectGroup,
    SelectLabel,
    SelectSeparator
} from "@/components/ui/select";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

interface CreateContactDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onCreated?: (created?: SavedCreator) => void;
}

const TikTokIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
    </svg>
);

const TwitchIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M21 2H3v16h5v4l4-4h5l4-4V2zm-10 9V7m5 4V7" />
    </svg>
);

export function CreateContactDialog({ open, onOpenChange, onCreated }: CreateContactDialogProps) {
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        role: "",
        platform: "",
        platformName: "",
        stage: "",
        location: "",
        timezone: "",
        notes: "",
        socialUrl: "",
        phone: "",
    });
    const [saving, setSaving] = useState(false);

    const isFormValid =
        formData.firstName.trim() !== "" &&
        formData.lastName.trim() !== "" &&
        formData.email.trim() !== "" &&
        formData.role.trim() !== "" &&
        formData.platformName.trim() !== "";

    const handleInputChange = (field: keyof typeof formData, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSaveCreator = async () => {
        if (!isFormValid || saving) return;
        setSaving(true);
        try {
            const created = await createCreator({
                name: [formData.firstName, formData.lastName].filter(Boolean).join(" ").trim() || formData.email,
                email: formData.email,
                role: formData.role || undefined,
                platform: formData.platform || "direct",
                platform_name: formData.platformName || undefined,
                stage: "Cold",
                location: formData.location || undefined,
                timezone: formData.timezone || undefined,
            });
            onOpenChange(false);
            setFormData({
                firstName: "", lastName: "", email: "", role: "", platform: "", platformName: "",
                stage: "", location: "", timezone: "", notes: "", socialUrl: "", phone: "",
            });
            onCreated?.(created);
        } catch (err) {
            console.error("Failed to save creator:", err);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[800px] p-0 gap-0 border-border/50 bg-background/95 backdrop-blur-2xl shadow-2xl">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 pointer-events-none" />

                <DialogHeader className="relative p-6 bg-transparent border-b border-border/30 flex flex-row items-center justify-between space-y-0">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                            <User className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <DialogTitle className="text-xl font-black tracking-tight">Add New Creator</DialogTitle>
                            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Prospect Enrichment</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onOpenChange(false)}
                            className="text-muted-foreground hover:text-foreground font-bold text-[10px] uppercase tracking-widest"
                        >
                            Cancel
                        </Button>
                        <Button
                            size="sm"
                            className={cn(
                                "font-black text-[10px] uppercase tracking-widest px-4 h-9 shadow-sm transition-all duration-300",
                                isFormValid && !saving
                                    ? "bg-primary text-primary-foreground hover:bg-primary/90"
                                    : "bg-primary/10 text-primary/50 cursor-not-allowed"
                            )}
                            disabled={!isFormValid || saving}
                            onClick={handleSaveCreator}
                        >
                            <Save className="w-3.5 h-3.5 mr-2" />
                            {saving ? "Saving..." : "Save Creator"}
                        </Button>
                    </div>
                </DialogHeader>

                <div className="overflow-y-auto max-h-[80vh] p-6 space-y-6 relative">
                    <Accordion type="multiple" defaultValue={["basic"]} className="w-full space-y-4">

                        {/* Basic Information */}
                        <AccordionItem value="basic" className="bg-card/40 border border-border/50 shadow-sm rounded-2xl overflow-hidden px-1">
                            <AccordionTrigger className="px-5 py-4 text-foreground hover:text-primary/80 font-bold hover:no-underline text-sm uppercase tracking-wider group transition-all">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-background/50 border border-border/50 flex items-center justify-center group-hover:scale-110 transition-transform">
                                        <Info className="w-4 h-4 text-primary" />
                                    </div>
                                    Basic Information
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="px-5 pb-6 pt-2 space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground ml-1">First name</Label>
                                        <Input
                                            placeholder="Type the creator's first name"
                                            className="h-11 rounded-xl bg-background/50 border-border/50 focus:border-primary/50"
                                            value={formData.firstName}
                                            onChange={(e) => handleInputChange("firstName", e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground ml-1">Last name</Label>
                                        <Input
                                            placeholder="Type the creator's last name"
                                            className="h-11 rounded-xl bg-background/50 border-border/50 focus:border-primary/50"
                                            value={formData.lastName}
                                            onChange={(e) => handleInputChange("lastName", e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground ml-1">Primary email</Label>
                                    <Input
                                        placeholder="Type their email address"
                                        className="h-11 rounded-xl bg-background/50 border-border/50 focus:border-primary/50"
                                        value={formData.email}
                                        onChange={(e) => handleInputChange("email", e.target.value)}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground ml-1">Job title / Keywords</Label>
                                    <Input
                                        placeholder="e.g. Content Creator, Fashion or Tech Reviewer, Lifestyle"
                                        className="h-11 rounded-xl bg-background/50 border-border/50 focus:border-primary/50"
                                        value={formData.role}
                                        onChange={(e) => handleInputChange("role", e.target.value)}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground ml-1">Platform</Label>
                                        <Select value={formData.platform} onValueChange={(val) => handleInputChange("platform", val)}>
                                            <SelectTrigger className="w-full h-11 rounded-xl bg-background/50 border-border/50 focus:ring-primary/20">
                                                <SelectValue placeholder="Choose Platform or Agency" />
                                            </SelectTrigger>
                                            <SelectContent position="popper" className="rounded-xl border-border/50 bg-popover/95 backdrop-blur-xl max-h-[300px] z-[9999]">
                                                <SelectGroup>
                                                    <SelectLabel className="text-[9px] font-black uppercase tracking-widest text-muted-foreground px-2 py-1.5">Social Platforms</SelectLabel>
                                                    <SelectItem value="instagram">
                                                        <div className="flex items-center gap-2">
                                                            <Instagram className="w-3.5 h-3.5 text-pink-500" />
                                                            <span>Instagram</span>
                                                        </div>
                                                    </SelectItem>
                                                    <SelectItem value="tiktok">
                                                        <div className="flex items-center gap-2">
                                                            <TikTokIcon className="w-3.5 h-3.5 text-foreground" />
                                                            <span>TikTok</span>
                                                        </div>
                                                    </SelectItem>
                                                    <SelectItem value="youtube">
                                                        <div className="flex items-center gap-2">
                                                            <Youtube className="w-3.5 h-3.5 text-red-600" />
                                                            <span>YouTube</span>
                                                        </div>
                                                    </SelectItem>
                                                    <SelectItem value="twitter">
                                                        <div className="flex items-center gap-2">
                                                            <Twitter className="w-3.5 h-3.5 text-blue-400" />
                                                            <span>X (Twitter)</span>
                                                        </div>
                                                    </SelectItem>
                                                    <SelectItem value="twitch">
                                                        <div className="flex items-center gap-2">
                                                            <TwitchIcon className="w-3.5 h-3.5 text-purple-500" />
                                                            <span>Twitch</span>
                                                        </div>
                                                    </SelectItem>
                                                </SelectGroup>

                                                <SelectSeparator className="bg-border/30" />

                                                <SelectGroup>
                                                    <SelectLabel className="text-[9px] font-black uppercase tracking-widest text-muted-foreground px-2 py-1.5">Management Type</SelectLabel>
                                                    <SelectItem value="direct">
                                                        <div className="flex items-center gap-2">
                                                            <User2 className="w-3.5 h-3.5 text-primary" />
                                                            <span>Direct / Independent</span>
                                                        </div>
                                                    </SelectItem>
                                                    <SelectItem value="agency">
                                                        <div className="flex items-center gap-2">
                                                            <Building2 className="w-3.5 h-3.5 text-amber-500" />
                                                            <span>Talent Agency</span>
                                                        </div>
                                                    </SelectItem>
                                                    <SelectItem value="mcn">
                                                        <div className="flex items-center gap-2">
                                                            <Globe className="w-3.5 h-3.5 text-green-500" />
                                                            <span>MCN Network</span>
                                                        </div>
                                                    </SelectItem>
                                                </SelectGroup>

                                                <SelectSeparator className="bg-border/30" />

                                                <SelectGroup>
                                                    <SelectLabel className="text-[9px] font-black uppercase tracking-widest text-muted-foreground px-2 py-1.5">Partner Sources</SelectLabel>
                                                    <SelectItem value="levanta">
                                                        <div className="flex items-center gap-2">
                                                            <Share2 className="w-3.5 h-3.5 text-indigo-500" />
                                                            <span>Levanta</span>
                                                        </div>
                                                    </SelectItem>
                                                    <SelectItem value="modash">
                                                        <div className="flex items-center gap-2">
                                                            <Laptop className="w-3.5 h-3.5 text-cyan-500" />
                                                            <span>Modash</span>
                                                        </div>
                                                    </SelectItem>
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground ml-1">Company</Label>
                                        <Input
                                            placeholder="e.g. YouTube, Levanta, or agency name"
                                            className="h-11 rounded-xl bg-background/50 border-border/50 focus:border-primary/50"
                                            value={formData.platformName}
                                            onChange={(e) => handleInputChange("platformName", e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground ml-1">Location</Label>
                                        <Input
                                            placeholder="e.g. London, UK"
                                            className="h-11 rounded-xl bg-background/50 border-border/50 focus:border-primary/50"
                                            value={formData.location}
                                            onChange={(e) => handleInputChange("location", e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground ml-1">Timezone</Label>
                                        <Select value={formData.timezone} onValueChange={(val) => handleInputChange("timezone", val)}>
                                            <SelectTrigger className="w-full h-11 rounded-xl bg-background/50 border-border/50 focus:ring-primary/20">
                                                <SelectValue placeholder="Detect timezone" />
                                            </SelectTrigger>
                                            <SelectContent position="popper" className="rounded-xl border-border/50 bg-popover/95 backdrop-blur-xl max-h-[300px] z-[9999]">
                                                <SelectItem value="UTC">UTC (Universal)</SelectItem>
                                                <SelectItem value="America/New_York">Eastern Time (ET)</SelectItem>
                                                <SelectItem value="America/Chicago">Central Time (CT)</SelectItem>
                                                <SelectItem value="America/Denver">Mountain Time (MT)</SelectItem>
                                                <SelectItem value="America/Los_Angeles">Pacific Time (PT) - LA</SelectItem>
                                                <SelectItem value="Europe/London">London (GMT/BST)</SelectItem>
                                                <SelectItem value="Europe/Paris">Central European (CET)</SelectItem>
                                                <SelectItem value="Asia/Dubai">Gulf Standard (GST)</SelectItem>
                                                <SelectItem value="Asia/Kolkata">India Standard (IST)</SelectItem>
                                                <SelectItem value="Asia/Tokyo">Japan Standard (JST)</SelectItem>
                                                <SelectItem value="Australia/Sydney">Australian Eastern (AEST)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>
                </div>
            </DialogContent>
        </Dialog>
    );
}
