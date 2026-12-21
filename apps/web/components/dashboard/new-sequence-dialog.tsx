"use client";

import React, { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Clock, Calendar, Globe, X, Plus, Check } from "lucide-react";
import { cn } from "@/lib/utils";

// --- Schedule Dialog Component ---
interface ScheduleDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (schedule: ScheduleData) => void;
    initialData?: ScheduleData;
}

export interface ScheduleData {
    name: string;
    timezone: string;
    selectedDays: string[];
    startTime: string; // "HH:mm" 24h format
    endTime: string;   // "HH:mm" 24h format
}

const DEFAULT_SCHEDULE: ScheduleData = {
    name: "Normal Business Hours",
    timezone: "Pacific Time",
    selectedDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    startTime: "08:00",
    endTime: "17:00"
};

export function CreateScheduleDialog({ open, onOpenChange, onSave, initialData }: ScheduleDialogProps) {
    const [name, setName] = useState(initialData?.name || "Custom Schedule");
    const [timezone, setTimezone] = useState(initialData?.timezone || "Pacific Time");
    const [selectedDays, setSelectedDays] = useState<string[]>(initialData?.selectedDays || ["Mon", "Tue", "Wed", "Thu", "Fri"]);
    const [startTime, setStartTime] = useState(initialData?.startTime || "09:00");
    const [endTime, setEndTime] = useState(initialData?.endTime || "17:00");

    // Reset state when dialog opens or initialData changes
    React.useEffect(() => {
        if (open && initialData) {
            setName(initialData.name);
            setTimezone(initialData.timezone);
            setSelectedDays(initialData.selectedDays);
            setStartTime(initialData.startTime);
            setEndTime(initialData.endTime);
        }
    }, [open, initialData]);

    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const timezoneData: Record<string, string> = {
        "Pacific Time": "America/Los_Angeles",
        "Mountain Time": "America/Denver",
        "Central Time": "America/Chicago",
        "Eastern Time": "America/New_York",
        "UTC": "UTC",
        "London": "Europe/London",
        "Paris/Berlin": "Europe/Paris",
        "Dubai": "Asia/Dubai",
        "Mumbai": "Asia/Kolkata",
        "Pakistan": "Asia/Karachi",
        "Tokyo": "Asia/Tokyo",
        "Sydney": "Australia/Sydney"
    };

    const toggleDay = (day: string) => {
        setSelectedDays(prev =>
            prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
        );
    };

    const formatInTimeZone = (tzName: string) => {
        try {
            return new Intl.DateTimeFormat('en-US', {
                timeStyle: 'short',
                timeZone: timezoneData[tzName] || 'UTC',
            }).format(new Date());
        } catch (e) {
            return "12:00 PM";
        }
    };

    const getTimezoneOffset = (tzName: string) => {
        try {
            const date = new Date();
            const format = new Intl.DateTimeFormat('en-US', {
                timeZoneName: 'shortOffset',
                timeZone: timezoneData[tzName] || 'UTC'
            }).formatToParts(date);
            return format.find(p => p.type === 'timeZoneName')?.value || "GMT";
        } catch (e) {
            return "GMT";
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[480px] p-0 gap-0 border-border/50 bg-background/95 backdrop-blur-2xl shadow-2xl overflow-hidden rounded-[2.5rem]">
                <DialogHeader className="p-8 pb-4 border-b border-border/20">
                    <DialogTitle className="text-2xl font-black tracking-tight flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center">
                            <Clock className="w-5 h-5 text-primary" />
                        </div>
                        New Schedule
                    </DialogTitle>
                </DialogHeader>

                <div className="p-8 space-y-8">
                    <div className="space-y-3">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1">Schedule Name</Label>
                        <Input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="h-12 border-border/40 focus-visible:ring-primary/20 rounded-2xl bg-background/50 text-sm font-medium"
                            placeholder="e.g. Pacific Standard"
                        />
                    </div>

                    <div className="space-y-3">
                        <div className="flex items-center justify-between ml-1">
                            <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Time Zone</Label>
                            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20">
                                <Clock className="w-3 h-3 text-primary animate-pulse" />
                                <span className="text-[10px] font-black text-primary uppercase tracking-tight">{formatInTimeZone(timezone)} Now</span>
                            </div>
                        </div>
                        <Select value={timezone} onValueChange={setTimezone}>
                            <SelectTrigger className="h-12 border-border/40 focus:ring-primary/20 rounded-2xl bg-background/50 text-sm font-medium">
                                <div className="flex items-center gap-2">
                                    <Globe className="w-4 h-4 text-muted-foreground" />
                                    <SelectValue placeholder="Select Time Zone" />
                                </div>
                            </SelectTrigger>
                            <SelectContent className="rounded-2xl border-border/50 bg-popover/95 backdrop-blur-xl z-[9999]">
                                {Object.keys(timezoneData).map(tz => (
                                    <SelectItem key={tz} value={tz}>
                                        <div className="flex items-center justify-between w-full min-w-[200px]">
                                            <span className="font-semibold">{tz}</span>
                                            <span className="text-[10px] text-muted-foreground ml-4">{getTimezoneOffset(tz)}</span>
                                        </div>
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="pt-6 border-t border-border/10 space-y-6">
                        <div className="space-y-4">
                            <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1">Active Days</Label>
                            <div className="flex justify-between gap-2">
                                {days.map(day => (
                                    <button
                                        key={day}
                                        onClick={() => toggleDay(day)}
                                        className={cn(
                                            "flex-1 h-11 rounded-2xl text-[11px] font-black transition-all border flex flex-col items-center justify-center gap-1",
                                            selectedDays.includes(day)
                                                ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20 scale-[1.05]"
                                                : "bg-background/50 text-muted-foreground border-border/50 hover:border-primary/30"
                                        )}
                                    >
                                        <span>{day[0]}</span>
                                        <div className={cn(
                                            "w-1 h-1 rounded-full",
                                            selectedDays.includes(day) ? "bg-primary-foreground" : "bg-transparent"
                                        )} />
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-4">
                            <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1">Delivery Hours</Label>
                            <div className="flex items-center gap-4 p-5 rounded-3xl bg-primary/5 border border-primary/10 shadow-inner">
                                <div className="flex-1 space-y-2">
                                    <p className="text-[9px] font-black uppercase text-primary/60 ml-1">Starts at</p>
                                    <Input
                                        type="time"
                                        value={startTime}
                                        onChange={(e) => setStartTime(e.target.value)}
                                        className="h-10 bg-background/80 border-border/40 rounded-xl text-xs font-black"
                                    />
                                </div>
                                <div className="pt-6 text-primary/30 font-bold">
                                    <Clock className="w-4 h-4" />
                                </div>
                                <div className="flex-1 space-y-2">
                                    <p className="text-[9px] font-black uppercase text-primary/60 ml-1">Ends at</p>
                                    <Input
                                        type="time"
                                        value={endTime}
                                        onChange={(e) => setEndTime(e.target.value)}
                                        className="h-10 bg-background/80 border-border/40 rounded-xl text-xs font-black"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-6 border-t border-border/20 bg-muted/20 flex justify-end gap-3 shrink-0">
                    <Button variant="ghost" onClick={() => onOpenChange(false)} className="rounded-2xl h-11 px-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                        Cancel
                    </Button>
                    <Button
                        onClick={() => {
                            onSave({ name, timezone, selectedDays, startTime, endTime });
                            onOpenChange(false);
                        }}
                        className="rounded-2xl h-11 px-8 bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                    >
                        Save Schedule
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}

// --- Main NewSequenceDialog Component ---
interface NewSequenceDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onBack: () => void;
    onCreate: (name: string, schedule?: ScheduleData) => void;
}

export function NewSequenceDialog({ open, onOpenChange, onBack, onCreate }: NewSequenceDialogProps) {
    const [name, setName] = useState("");
    const [scheduleName, setScheduleName] = useState("normal_business_hours");
    const [scheduleData, setScheduleData] = useState<ScheduleData>(DEFAULT_SCHEDULE);
    const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false);

    const [savedSchedules, setSavedSchedules] = useState<Record<string, ScheduleData>>({
        "normal_business_hours": { ...DEFAULT_SCHEDULE, name: "Normal Business Hours" },
        "24_7": {
            name: "24/7 (Always On)",
            timezone: "UTC",
            selectedDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
            startTime: "00:00",
            endTime: "23:59"
        }
    });

    // Helper to format time (09:00 -> 9 AM)
    const formatTime = (time: string) => {
        if (!time) return "";
        const [hours, minutes] = time.split(':');
        const h = parseInt(hours, 10);
        const ampm = h >= 12 ? 'PM' : 'AM';
        const h12 = h % 12 || 12;
        return `${h12} ${ampm}`; // simplified
    };

    // Helper to get full day name
    const getFullDayName = (day: string) => {
        const map: Record<string, string> = {
            "Mon": "Monday", "Tue": "Tuesday", "Wed": "Wednesday",
            "Thu": "Thursday", "Fri": "Friday", "Sat": "Saturday", "Sun": "Sunday"
        };
        return map[day] || day;
    };

    const daysOrder = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

    const sortedDays = [...scheduleData.selectedDays].sort((a, b) => {
        return daysOrder.indexOf(a) - daysOrder.indexOf(b);
    });

    return (
        <>
            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent className="sm:max-w-[650px] min-h-[500px] p-0 gap-0 overflow-hidden flex flex-col bg-background/95 backdrop-blur-2xl border border-border/50 shadow-2xl rounded-[2.5rem]">
                    <DialogHeader className="p-10 pb-4 shrink-0">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-[1.25rem] bg-primary/10 flex items-center justify-center">
                                <Plus className="w-6 h-6 text-primary" />
                            </div>
                            <div>
                                <DialogTitle className="text-3xl font-black tracking-tight">New Campaign</DialogTitle>
                                <p className="text-[11px] text-muted-foreground font-bold uppercase tracking-[0.25em]">Global Outreach Campaign</p>
                            </div>
                        </div>
                    </DialogHeader>

                    <div className="px-10 pb-10 flex-1 overflow-y-auto">
                        <p className="text-base text-muted-foreground mb-10 leading-relaxed font-medium">
                            Customize this campaign's name, permission settings, sending schedule, and more.
                        </p>

                        <div className="space-y-10">
                            <div className="space-y-4">
                                <Label className="text-[11px] font-black uppercase tracking-[0.25em] text-muted-foreground ml-1">Campaign Name</Label>
                                <Input
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="h-14 border-border/40 focus-visible:ring-primary/20 rounded-[1.25rem] bg-background/50 text-lg font-bold transition-all px-6"
                                    placeholder="e.g. Outbound Campaign Q1"
                                    autoFocus
                                />
                            </div>

                            <div className="p-8 rounded-[2rem] border border-border/40 bg-card/40 backdrop-blur-md shadow-sm space-y-6">
                                <Label className="text-[11px] font-black uppercase tracking-[0.25em] text-muted-foreground block mb-2">Schedule</Label>
                                <div className="flex flex-col lg:flex-row gap-10">
                                    <div className="space-y-4 flex-1">
                                        <Select
                                            value={scheduleName}
                                            onValueChange={(val) => {
                                                setScheduleName(val);
                                                if (val === "custom") {
                                                    // Keep current data or reset? Let's just keep current for custom
                                                } else if (savedSchedules[val]) {
                                                    setScheduleData(savedSchedules[val]);
                                                }
                                            }}
                                        >
                                            <SelectTrigger className="h-12 w-full bg-background/60 border-border/40 rounded-[1.25rem] text-sm font-black focus:ring-primary/20">
                                                <div className="flex items-center gap-3">
                                                    <Clock className="w-5 h-5 text-primary" />
                                                    <SelectValue placeholder="Select schedule" />
                                                </div>
                                            </SelectTrigger>
                                            <SelectContent className="rounded-[1.25rem] border-border/50 bg-popover/95 backdrop-blur-xl">
                                                {Object.entries(savedSchedules).map(([key, data]) => (
                                                    <SelectItem key={key} value={key}>{data.name}</SelectItem>
                                                ))}
                                                <SelectItem value="custom" className="font-bold text-primary">
                                                    + Create Custom Schedule
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <p className="text-[12px] text-muted-foreground leading-relaxed font-medium">
                                            Select a preset or <span
                                                onClick={() => setIsScheduleDialogOpen(true)}
                                                className="text-primary font-black underline cursor-pointer hover:text-primary/80 transition-colors"
                                            >create a new schedule</span>.
                                        </p>
                                    </div>

                                    <div className="space-y-2.5 py-1 px-6 border-l-2 border-primary/10 lg:min-w-[200px]">
                                        {sortedDays.length > 0 ? (
                                            sortedDays.map((day) => (
                                                <div key={day} className="flex justify-between items-center text-[12px]">
                                                    <span className="font-black text-muted-foreground uppercase tracking-tighter">{getFullDayName(day)}:</span>
                                                    <span className="font-black text-foreground/90">
                                                        {formatTime(scheduleData.startTime)} – {formatTime(scheduleData.endTime)}
                                                    </span>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="text-[12px] text-muted-foreground font-medium italic">
                                                No active days selected
                                            </div>
                                        )}
                                        <div className="pt-2 text-[10px] uppercase font-bold text-primary/60 text-right">
                                            {scheduleData.timezone}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="p-8 border-t border-border/30 bg-muted/10 gap-4 flex flex-row justify-end items-center shrink-0 w-full mt-auto backdrop-blur-md">
                        <Button
                            variant="ghost"
                            onClick={onBack}
                            className="h-12 px-8 font-black text-[11px] uppercase tracking-[0.25em] text-muted-foreground hover:text-foreground rounded-[1.25rem]"
                        >
                            Back
                        </Button>
                        <Button
                            onClick={() => onCreate(name, scheduleData)}
                            disabled={!name.trim()}
                            className={cn(
                                "h-12 px-10 font-black text-[11px] uppercase tracking-[0.25em] shadow-2xl transition-all rounded-[1.25rem]",
                                name.trim()
                                    ? "bg-primary text-primary-foreground hover:shadow-primary/40 hover:scale-[1.03] active:scale-[0.97]"
                                    : "bg-primary/20 text-primary/40 cursor-not-allowed"
                            )}
                        >
                            Create Campaign
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            <CreateScheduleDialog
                open={isScheduleDialogOpen}
                onOpenChange={setIsScheduleDialogOpen}
                initialData={scheduleData}
                onSave={(data) => {
                    console.log("Saving new schedule:", data);
                    // Create a slug for the key
                    const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '_');

                    // Add to saved schedules
                    const newSchedules = {
                        ...savedSchedules,
                        [slug]: data
                    };
                    setSavedSchedules(newSchedules);

                    // Select it
                    setScheduleData(data);
                    setScheduleName(slug);
                }}
            />
        </>
    );
}
