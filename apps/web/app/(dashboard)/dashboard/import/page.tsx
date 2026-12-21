"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
    Search,
    Users,
    Building2,
    Upload,
    Download,
    Info,
    ChevronDown,
    ExternalLink,
    FileText,
    HelpCircle,
    Sparkles,
    Loader2,
    ArrowLeft
} from "lucide-react";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { toast } from "sonner";
import { batchCreateCreators } from "@/lib/api";
import Link from "next/link";

export default function ImportPage() {
    const [isUploading, setIsUploading] = useState(false);
    const creatorFileInputRef = useRef<HTMLInputElement>(null);
    const brandFileInputRef = useRef<HTMLInputElement>(null);

    const handleCreatorFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        // Check file extension case-insensitively
        if (!file.name.toLowerCase().endsWith('.csv')) {
            toast.error("Please upload a CSV file");
            return;
        }

        setIsUploading(true);
        const reader = new FileReader();

        reader.onload = async (e) => {
            try {
                const text = e.target?.result as string;

                // Robust CSV Line Parser
                const parseCSVLine = (line: string): string[] => {
                    const values: string[] = [];
                    let currentVal = '';
                    let inQuotes = false;

                    for (let i = 0; i < line.length; i++) {
                        const char = line[i];
                        if (char === '"') {
                            // Toggle quotes state, handle escaped quotes
                            if (inQuotes && line[i + 1] === '"') {
                                currentVal += '"';
                                i++; // Skip next quote
                            } else {
                                inQuotes = !inQuotes;
                            }
                        } else if (char === ',' && !inQuotes) {
                            // Value separator
                            values.push(currentVal.trim());
                            currentVal = '';
                        } else {
                            currentVal += char;
                        }
                    }
                    // Push last value
                    values.push(currentVal.trim());

                    // Cleanup quotes
                    return values.map(val => {
                        if (val.startsWith('"') && val.endsWith('"')) {
                            return val.slice(1, -1).replace(/""/g, '"');
                        }
                        return val;
                    });
                };

                const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');

                if (lines.length < 2) {
                    toast.error("CSV file appears to be empty");
                    setIsUploading(false);
                    return;
                }

                // Parse headers
                const headers = parseCSVLine(lines[0]).map(h => h.toLowerCase());

                // Parse rows
                const data = lines.slice(1).map(line => {
                    const row = parseCSVLine(line);
                    // Allow for slight mismatch if the last column is empty (trailing comma)
                    // or just check if we have enough columns for the keys we care about
                    if (row.length === 0) return null;

                    const obj: any = {};
                    headers.forEach((header, index) => {
                        const val = row[index] || '';

                        // Mapping common headers to backend fields
                        if (header.includes('name')) obj.name = val;
                        else if (header.includes('email')) obj.email = val;
                        else if (header.includes('role') || header.includes('title')) obj.role = val;
                        else if (header.includes('platform')) {
                            obj.platform = val.toLowerCase();
                            if (!obj.platform_name) obj.platform_name = val; // Default company name to platform if not set
                        }
                        else if (header.includes('company')) obj.platform_name = val;
                        else if (header.includes('location')) obj.location = val;
                        else if (header.includes('social') || header.includes('url') || header.includes('handle')) obj.social_url = val;
                        else if (header.includes('phone')) obj.phone = val;
                        else if (header.includes('note')) obj.notes = val;
                    });

                    // Fallback: If Platform Name is still empty but Platform exists, use capitalized platform
                    if (!obj.platform_name && obj.platform) {
                        obj.platform_name = obj.platform.charAt(0).toUpperCase() + obj.platform.slice(1);
                    }

                    // Fallback for required fields if name/email weren't explicitly found but might be in other columns
                    if (!obj.name && row[0]) obj.name = row[0];
                    if (!obj.email && row[1]?.includes('@')) obj.email = row[1];

                    return obj;
                }).filter(o => o && o.name && o.email);

                if (data.length === 0) {
                    toast.error("No valid creator data found in CSV. Ensure you have 'Name' and 'Email' columns.");
                    setIsUploading(false);
                    return;
                }

                await batchCreateCreators(data);
                toast.success(`Successfully imported ${data.length} creators!`);
            } catch (err: any) {
                console.error("Upload error:", err);
                toast.error(`Import failed: ${err.message}`);
            } finally {
                setIsUploading(false);
                if (creatorFileInputRef.current) creatorFileInputRef.current.value = "";
            }
        };

        reader.readAsText(file);
    };

    const downloadTemplate = (type: 'creator' | 'brand') => {
        const headers = type === 'creator'
            ? "Name,Email,Role,Platform,Location,Social URL,Phone,Notes"
            : "Brand Name,Website,Industry,Location,Summary,Budget";

        const blob = new Blob([headers], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${type}_template.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
    };

    return (
        <div className="flex flex-col h-[calc(100vh-32px)] overflow-y-auto bg-background -m-6 md:-m-8 p-8">
            <div className="max-w-6xl mx-auto w-full space-y-8">

                <div className="flex items-center justify-between gap-4">
                    {/* Back Button */}
                    <Link
                        href="/dashboard/targeting"
                        className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-lg transition-all"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Find Creators
                    </Link>
                </div>

                {/* Hidden File Inputs */}
                <input
                    type="file"
                    ref={creatorFileInputRef}
                    className="hidden"
                    accept=".csv"
                    onChange={handleCreatorFileUpload}
                />
                <input
                    type="file"
                    ref={brandFileInputRef}
                    className="hidden"
                    accept=".csv"
                />

                {/* Import Options Cards */}
                <div className="max-w-2xl mx-auto">
                    {/* Import Creators Card */}
                    <div className="bg-card border border-border/60 rounded-xl p-8 flex flex-col items-center text-center shadow-sm">
                        <div className="relative mb-6">
                            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
                                <Users className="w-10 h-10 text-primary" />
                            </div>
                            <div className="absolute -right-1 -bottom-1 bg-accent rounded-full p-1.5 border-2 border-white dark:border-card">
                                {isUploading ? (
                                    <Loader2 className="w-4 h-4 text-white animate-spin" />
                                ) : (
                                    <Upload className="w-4 h-4 text-white" />
                                )}
                            </div>
                        </div>

                        <h2 className="text-xl font-bold text-foreground mb-2">Import creators</h2>
                        <p className="text-muted-foreground text-sm mb-6">
                            You can import up to 100,000 rows at a time.
                        </p>

                        <div className="bg-muted/30 border border-border/40 rounded-lg p-4 mb-8 text-left flex gap-3 text-xs text-muted-foreground">
                            <Info className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
                            <div className="space-y-2">
                                <p>
                                    For accurate mapping, please include at least one of these fields: <span className="font-medium text-foreground">Social Handle</span>, <span className="font-medium text-foreground">Profile URL</span>, <span className="font-medium text-foreground">Creator Name</span>, and/or <span className="font-medium text-foreground">Email</span>.
                                </p>
                                <p>
                                    By clicking "Select CSV File" below, you acknowledge that creator data submitted will be processed to populate your dashboard.
                                </p>
                            </div>
                        </div>

                        <Button
                            className="w-full max-w-[240px] bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-11 mb-6"
                            onClick={() => creatorFileInputRef.current?.click()}
                            disabled={isUploading}
                        >
                            {isUploading ? "Importing..." : "Select CSV File"}
                        </Button>

                        <button
                            onClick={() => downloadTemplate('creator')}
                            className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                        >
                            <Download className="w-4 h-4" />
                            Download sample template
                        </button>
                    </div>
                </div>

                {/* FAQ Section */}
                <div className="grid md:grid-cols-3 gap-8 pt-8 pb-12">
                    <div className="md:col-span-2">
                        <h3 className="text-lg font-bold text-foreground mb-4">Frequently asked questions</h3>
                        <Accordion type="single" collapsible className="w-full">
                            <AccordionItem value="item-1" className="border-border/40">
                                <AccordionTrigger className="text-sm font-semibold text-foreground/80 hover:no-underline hover:text-foreground">
                                    Can I filter my uploaded CSV in the searcher?
                                </AccordionTrigger>
                                <AccordionContent className="text-sm text-muted-foreground">
                                    Yes, once uploaded, you can use the filters to narrow down your CSV list based on various criteria.
                                </AccordionContent>
                            </AccordionItem>
                            <AccordionItem value="item-2" className="border-border/40">
                                <AccordionTrigger className="text-sm font-semibold text-foreground/80 hover:no-underline hover:text-foreground">
                                    How do I properly format CSV files for import?
                                </AccordionTrigger>
                                <AccordionContent className="text-sm text-muted-foreground">
                                    Use standard UTF-8 CSV format. Ensure headers like "Name" and "Email" are in the first row.
                                </AccordionContent>
                            </AccordionItem>
                        </Accordion>
                    </div>
                </div>
            </div>

            {/* Help Button Footer (Floating) */}
            <div className="fixed bottom-6 right-6">
                <button className="w-10 h-10 bg-black text-white rounded-full flex items-center justify-center shadow-lg hover:bg-black/90 transition-colors">
                    <HelpCircle className="w-6 h-6" />
                </button>
            </div>
        </div>
    );
}

