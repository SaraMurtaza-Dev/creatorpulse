"use client";

import { useState, useEffect } from "react";
import {
    Search,
    ChevronDown,
    ChevronRight,
    List,
    User,
    Briefcase,
    Users,
    MapPin,
    Building2,
    LayoutGrid,
    Settings,
    Wand2,
    Globe,
    CheckCircle2,
    MoreHorizontal,
    Plus,
    Filter,
    ArrowUpDown,

    Download,
    Mail,
    Phone,
    Linkedin,
    Instagram,
    Youtube,
    Twitter,
    Import,
    Zap,
    Save,
    SlidersHorizontal,
    X,
    Lock,
    Award,
    Factory,
    PieChart,
    Binary,
    Sparkles,
    BarChart3,
    Trophy,
    UserCircle,
    Cpu,
    DollarSign,
    PiggyBank,
    Radio,
    MailOpen,
    Trash2,
    HelpCircle,
    Play,
    Send,
    ListPlus,
    SquareArrowOutUpRight,
    Share2,
    Hash,
    Activity,
    Calendar,
    ExternalLink,
    Video,
    TrendingUp,
    Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import Link from "next/link";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CreateContactDialog } from "@/components/dashboard/create-contact-dialog";
import { AddToSequenceDialog } from "@/components/dashboard/add-to-sequence-dialog";
import { addLead, fetchLevantaCreators, fetchCreators, generateSequence, type LevantaCreator, type SavedCreator } from "@/lib/api";

// Display type for table rows (mapped from Levanta or saved creators)
interface Creator {
    id: string;
    name: string;
    handle: string;
    platform: "instagram" | "youtube" | "tiktok" | "linkedin" | "levanta" | "direct" | "agency" | "mcn" | "twitter" | "pinterest";
    avatar: string;
    niche: string[];
    location: string;
    email_status: "verified" | "unavailable";
    email?: string;
    /** Job title / role from Levanta (e.g. Publisher, Deal Site, Media Buyer) */
    roleOrType?: string;
    phone?: string;
    /** Company or brand name for Company column */
    company?: string;
    /** Marketplace (e.g. amazon.com, amazon.co.uk) */
    marketplace?: string;
    bio?: string;
    stage?: string;
    socialUrl?: string;
    followers?: number | string;
    matchReason?: string;
    timezone?: string;
}

// --- Components ---

const filterOptions: Record<string, string[]> = {
    "Social Platforms": ["Levanta", "Instagram", "YouTube", "TikTok", "Twitter", "LinkedIn", "Pinterest", "Snapchat"],
    "Niche & Keywords": [
        "Lifestyle",
        "Fashion & Style",
        "Beauty",
        "Health & Fitness",
        "Marketing",
        "Technology",
        "Gaming",
        "Business & Finance",
        "Sports",
        "Art & Design",
    ],
    "Job Title": ["Content Creator", "Publisher", "Deal Site", "Media Buyer", "Agency", "MCN", "Blogger"],
    "Contact Info": ["Has Email"]
};

function FilterSection({
    title,
    icon: Icon,
    defaultOpen = false,
    isLocked = false,
    badge = null,
    hasHelp = false,
    selectedFilters = [],
    onFiltersChange
}: {
    title: string,
    icon: any,
    defaultOpen?: boolean,
    isLocked?: boolean,
    badge?: string | null,
    hasHelp?: boolean,
    selectedFilters?: string[],
    onFiltersChange?: (selected: string[]) => void
}) {
    const [isOpen, setIsOpen] = useState(defaultOpen);
    const [inputValue, setInputValue] = useState("");
    const options = filterOptions[title] || [];
    const toggleFilter = (option: string) => {
        const newFilters = selectedFilters.includes(option)
            ? selectedFilters.filter((f: string) => f !== option)
            : [...selectedFilters, option];
        onFiltersChange?.(newFilters);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && inputValue.trim()) {
            e.preventDefault();
            const term = inputValue.trim();
            if (!selectedFilters.includes(term)) {
                onFiltersChange?.([...selectedFilters, term]);
            }
            setInputValue("");
        }
    };

    return (
        <div className={cn("px-2 py-1", isLocked && "opacity-60")}>
            <button
                onClick={() => !isLocked && setIsOpen(!isOpen)}
                className={cn(
                    "flex items-center justify-between w-full px-2 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 rounded-md transition-all group",
                    isLocked && "cursor-not-allowed"
                )}
            >
                <div className="flex items-center gap-2.5 text-[13px] font-medium text-zinc-600 dark:text-zinc-400 group-hover:text-foreground transition-colors">
                    <Icon className="w-3.5 h-3.5 text-zinc-400 group-hover:text-foreground" />
                    <span>{title}</span>
                    {badge && (
                        <span className="bg-emerald-500/10 text-emerald-600 text-[9px] px-1.5 py-0.5 rounded-full font-bold ml-1 border border-emerald-500/20">{badge}</span>
                    )}
                    {selectedFilters.length > 0 && !isOpen && (
                        <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground px-1 shadow-sm">
                            {selectedFilters.length}
                        </span>
                    )}
                </div>
                {isLocked ? (
                    <Lock className="w-3 h-3 text-zinc-300" />
                ) : (
                    <ChevronDown className={cn("w-3.5 h-3.5 text-zinc-400 transition-transform duration-200", isOpen && "rotate-180")} />
                )}
            </button>
            {!isLocked && isOpen && (
                <div className="pl-2 pr-2 pb-2 pt-1 animate-in slide-in-from-top-1 fade-in duration-200">
                    <div className="relative mb-2 flex items-center gap-1.5 p-1 ring-1 ring-zinc-200 dark:ring-zinc-800 rounded-md bg-white dark:bg-zinc-950/50 min-h-[32px] flex-wrap shadow-sm">
                        {/* Selected Filters Chips */}
                        {selectedFilters.map((filter) => (
                            <span key={filter} className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-[10px] font-medium text-foreground border border-zinc-200 dark:border-zinc-700 animate-in zoom-in-50 duration-200">
                                {filter}
                                <button
                                    onClick={(e) => { e.stopPropagation(); toggleFilter(filter); }}
                                    className="hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-sm p-0.5 transition-colors"
                                >
                                    <X className="w-2.5 h-2.5 text-muted-foreground" />
                                </button>
                            </span>
                        ))}

                        <div className="flex-1 min-w-[60px] flex items-center px-1">
                            {selectedFilters.length === 0 && (
                                <Search className="w-3 h-3 text-zinc-400 mr-2 shrink-0" />
                            )}
                            <input
                                type="text"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder={selectedFilters.length === 0 ? `Search...` : ""}
                                className="w-full bg-transparent border-none p-0 text-[11px] focus:outline-none placeholder:text-zinc-400 h-6"
                            />
                        </div>

                        {/* Clear All Button inside input */}
                        {selectedFilters.length > 0 && (
                            <button
                                onClick={() => onFiltersChange?.([])}
                                className="ml-auto p-1 text-zinc-400 hover:text-foreground transition-colors"
                            >
                                <X className="w-3 h-3" />
                            </button>
                        )}
                    </div>

                    {options.length > 0 && (
                        <div className="space-y-0.5 max-h-[200px] overflow-y-auto custom-scrollbar pl-1">
                            {options.map((opt, i) => (
                                <div
                                    key={i}
                                    className="flex items-center gap-2 px-2 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-md cursor-pointer group/item transition-colors"
                                    onClick={() => toggleFilter(opt)}
                                >
                                    <div className={cn(
                                        "w-3.5 h-3.5 rounded-[3px] border items-center justify-center flex transition-all",
                                        selectedFilters.includes(opt)
                                            ? "bg-primary border-primary text-primary-foreground"
                                            : "border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 group-hover/item:border-zinc-400"
                                    )}>
                                        {selectedFilters.includes(opt) && <CheckCircle2 className="w-2.5 h-2.5" />}
                                    </div>
                                    <label className="text-[11px] text-zinc-600 dark:text-zinc-400 group-hover/item:text-foreground cursor-pointer select-none flex-1 truncate font-medium">{opt}</label>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

function mapLevantaToCreator(c: LevantaCreator): Creator {
    // Try to extract social URL from explicit fields or bio
    let socialUrl = c.social_url || c.website || c.instagram || c.youtube || c.tiktok || c.twitter || c.linkedin;

    if (!socialUrl && c.bio) {
        const urlMatch = c.bio.match(/(https?:\/\/[^\s]+)|(www\.[^\s]+)/);
        if (urlMatch) socialUrl = urlMatch[0];
    }

    // --- AI Bio Extraction (Location & Followers) ---
    let location = c.location || "";
    let followers = c.followers || undefined;

    if (c.bio) {
        const bio = c.bio.toLowerCase();

        // 1. Extract Location Hint
        if (!location || location === "—") {
            const locMatch = c.bio.match(/(?:based in|located in|living in|from)\s+([A-Z][a-z]+(?:\s[A-Z][a-z]+)?)/);
            if (locMatch) {
                location = locMatch[1];
            } else if (bio.includes("uk based") || bio.includes("london")) {
                location = "London, UK";
            } else if (bio.includes("us based") || bio.includes("usa")) {
                location = "USA";
            } else if (bio.includes("la based") || bio.includes("los angeles")) {
                location = "Los Angeles, CA";
            }
        }

        // 2. Extract Follower Hint
        if (!followers) {
            const followerMatch = c.bio.match(/(\d+(?:\.\d+)?)\s?(k|m|million|thousand)\s?(followers|subs|following)?/i);
            if (followerMatch) {
                followers = `${followerMatch[1]}${followerMatch[2].charAt(0).toUpperCase()}`;
            }
        }
    }

    // 3. Determine Primary Platform Icon
    let platform: Creator["platform"] = "levanta";
    if (c.instagram) platform = "instagram";
    else if (c.youtube) platform = "youtube";
    else if (c.tiktok) platform = "tiktok";
    else if (c.linkedin) platform = "linkedin";
    else if (socialUrl?.includes("instagram.com")) platform = "instagram";
    else if (socialUrl?.includes("youtube.com")) platform = "youtube";
    else if (socialUrl?.includes("tiktok.com")) platform = "tiktok";

    const niche = c.bio
        ? c.bio.split(/\s+/).filter((w) => w.length > 3 && !w.includes("http") && !w.includes("www")).slice(0, 4)
        : [];
    const roleOrType = [c.type, c.role].find(Boolean) as string | undefined;

    return {
        id: c.id,
        name: c.name || "—",
        handle: "",
        platform,
        avatar: "",
        niche: niche.length ? niche : ["Creator"],
        location: location || "—",
        email_status: c.email ? "verified" : "unavailable",
        email: c.email || undefined,
        followers: followers,
        roleOrType,
        phone: c.phone,
        company: c.company,
        marketplace: c.marketplace,
        bio: c.bio || "",
        stage: "Cold",
        socialUrl,
        timezone: (c as any).timezone
    };
}

function mapSavedToCreator(s: SavedCreator): Creator {
    const platform = (["instagram", "youtube", "tiktok", "linkedin", "levanta", "direct", "agency", "mcn", "twitter", "pinterest"].includes(s.platform)
        ? s.platform
        : "direct") as Creator["platform"];
    return {
        id: `saved-${s.id}`,
        name: s.name || "—",
        handle: "",
        platform,
        avatar: "",
        niche: s.role ? [s.role] : ["Creator"],
        location: s.location ?? "—",
        email_status: s.email ? "verified" : "unavailable",
        email: s.email || undefined,
        roleOrType: s.role || undefined,
        phone: s.phone || undefined,
        company: s.platform_name || undefined,
        bio: s.notes || "",
        stage: s.stage || "Cold",
        socialUrl: s.social_url || undefined,
        followers: s.followers || undefined,
        timezone: s.timezone || undefined,
    };
}

function SocialIcon({ platform }: { platform: string }) {
    switch (platform) {
        case "instagram": return <Instagram className="w-3 h-3 text-pink-500" />;
        case "youtube": return <Youtube className="w-3 h-3 text-red-500" />;
        case "tiktok": return <div className="w-3 h-3 bg-black text-white rounded-full flex items-center justify-center text-[8px] font-bold">T</div>;
        case "linkedin": return <Linkedin className="w-3 h-3 text-blue-600" />;
        case "twitter": return <Twitter className="w-3 h-3 text-sky-500" />;
        case "levanta": return <Globe className="w-3 h-3 text-primary" />;
        case "direct": case "agency": case "mcn": return <Globe className="w-3 h-3 text-muted-foreground" />;
        default: return <Globe className="w-3 h-3 text-muted-foreground" />;
    }
}

export default function TargetingClientPage() {
    const [hasSearched, setHasSearched] = useState(false);
    const [isCreateContactOpen, setIsCreateContactOpen] = useState(false);
    const [isAddToSequenceOpen, setIsAddToSequenceOpen] = useState(false);
    const [selectedContact, setSelectedContact] = useState<Creator | null>(null);
    const [isFiltersVisible, setIsFiltersVisible] = useState(true);
    const [isMoreFiltersOpen, setIsMoreFiltersOpen] = useState(false);
    const [placeholderText, setPlaceholderText] = useState("");
    const [creators, setCreators] = useState<Creator[]>([]);
    const [savedCreators, setSavedCreators] = useState<Creator[]>([]);
    const [cursor, setCursor] = useState<string | null>(null);
    const [selectedBioCreator, setSelectedBioCreator] = useState<Creator | null>(null);
    const [isBioDialogOpen, setIsBioDialogOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [selectedCreatorIds, setSelectedCreatorIds] = useState<Set<string>>(new Set());
    const [searchTerm, setSearchTerm] = useState("");
    const [activeFilters, setActiveFilters] = useState<Record<string, string[]>>({});
    const [recentSearches, setRecentSearches] = useState<{ term: string, timestamp: number }[]>([]);
    const [, setTick] = useState(0);

    const [isAiSearching, setIsAiSearching] = useState(false);
    const [lastResultCount, setLastResultCount] = useState(0);

    const loadSavedCreators = () => {
        fetchCreators()
            .then((list) => setSavedCreators(list.map(mapSavedToCreator)))
            .catch(() => setSavedCreators([]));
    };

    // Ticker for real-time timestamps
    useEffect(() => {
        const timer = setInterval(() => setTick(t => t + 1), 10000);
        return () => clearInterval(timer);
    }, []);

    // Load recent searches from localStorage
    useEffect(() => {
        const saved = localStorage.getItem("creatorpulse_recent_searches");
        if (saved) {
            try {
                setRecentSearches(JSON.parse(saved));
            } catch (e) {
                console.error("Failed to parse recent searches", e);
            }
        }
    }, []);

    const addToRecentSearches = (term: string) => {
        if (!term.trim()) return;
        setRecentSearches(prev => {
            const filtered = prev.filter(s => s.term.toLowerCase() !== term.toLowerCase());
            const updated = [{ term, timestamp: Date.now() }, ...filtered].slice(0, 3);
            localStorage.setItem("creatorpulse_recent_searches", JSON.stringify(updated));
            return updated;
        });
    };

    const handleSearch = (term: string) => {
        if (!term.trim()) return;

        const isNL = term.split(' ').length > 2 || term.includes('>') || term.includes('followers');

        if (isNL) {
            setIsAiSearching(true);
            setTimeout(() => {
                setSearchTerm(term);
                setHasSearched(true);
                addToRecentSearches(term);
                setIsAiSearching(false);
            }, 800);
        } else {
            setSearchTerm(term);
            setHasSearched(true);
            addToRecentSearches(term);
        }
    };

    useEffect(() => {
        const text = "Example: Show Gaming Reviewers on YouTube in London";
        let index = 0;
        const intervalId = setInterval(() => {
            setPlaceholderText(text.slice(0, index + 1));
            index++;
            if (index > text.length) {
                clearInterval(intervalId);
            }
        }, 40);

        return () => clearInterval(intervalId);
    }, []);

    useEffect(() => {
        loadSavedCreators();
    }, []);

    // Automatically trigger data loading if filters are active
    useEffect(() => {
        const hasActiveFilters = Object.values(activeFilters).some(v => v.length > 0);
        if (hasActiveFilters && !hasSearched) {
            setHasSearched(true);
        }
    }, [activeFilters, hasSearched]);

    useEffect(() => {
        if (!hasSearched) return;
        setError(null);
        setLoading(true);
        loadSavedCreators();
        fetchLevantaCreators({ limit: 25 })
            .then((res) => {
                setCreators(res.creators.map(mapLevantaToCreator));
                setCursor(res.cursor);
            })
            .catch((err: Error) => {
                setError(err.message || "Could not load creators. Check Levanta configuration.");
                setCreators([]);
                setCursor(null);
            })
            .finally(() => setLoading(false));
    }, [hasSearched]);

    const handleLoadMore = () => {
        if (!cursor || loadingMore) return;
        setLoadingMore(true);
        fetchLevantaCreators({ limit: 25, cursor })
            .then((res) => {
                setCreators((prev) => [...prev, ...res.creators.map(mapLevantaToCreator)]);
                setCursor(res.cursor);
            })
            .catch((err: Error) => setError(err.message || "Failed to load more creators."))
            .finally(() => setLoadingMore(false));
    };

    const handleOpenAddToSequence = (creator: Creator) => {
        setSelectedContact(creator);
        setIsAddToSequenceOpen(true);
    };

    const toggleCreator = (id: string) => {
        const newSet = new Set(selectedCreatorIds);
        if (newSet.has(id)) {
            newSet.delete(id);
        } else {
            newSet.add(id);
        }
        setSelectedCreatorIds(newSet);
    };

    const allCreators = [...savedCreators, ...creators];

    // --- Smart NL Parser ---
    const parseNLQuery = (query: string) => {
        const q = query.toLowerCase();
        let minFollowers = 0;
        let maxFollowers = Infinity;
        let location = "";

        // Follower count parsing (e.g., >100k, <1M, 10k+)
        const followerMatch = q.match(/(>|<|more than|less than|over|under)?\s?(\d+(?:\.\d+)?)\s?(k|m|million|thousand)?\s?followers?/i);
        if (followerMatch) {
            let val = parseFloat(followerMatch[2]);
            const unit = followerMatch[3]?.toLowerCase();
            if (unit === 'k' || unit === 'thousand') val *= 1000;
            if (unit === 'm' || unit === 'million') val *= 1000000;

            const operator = followerMatch[1];
            if (operator === '>' || q.includes('more than') || q.includes('over')) {
                minFollowers = val;
            } else if (operator === '<' || q.includes('less than') || q.includes('under')) {
                maxFollowers = val;
            } else {
                minFollowers = val; // Default to min
            }
        }

        // Location parsing (e.g., "in Los Angeles", "in London")
        const locationMatch = q.match(/in ([a-z\s]{2,20})(?: with| for| and|$)/i);
        if (locationMatch) {
            location = locationMatch[1].trim();
        }

        // Niche keywords (words that aren't stop words)
        const stopWords = [
            "show", "shows", "find", "me", "influencers", "creakers", "creators",
            "bloggers", "vloggers", "in", "with", "greater", "than", "less",
            "followers", "over", "under", "a", "the", "at", "is", "are", "of",
            "influence", "influencer", "influnce", "influencers", "correct", "answer", "give", "who", "have", "about",
            "any", "some", "all", "each", "every", "search", "looking", "for", "please"
        ];

        const originalNiches = q.split(/\s+/).filter(w =>
            w.length > 2 &&
            !stopWords.includes(w) &&
            !w.includes('>') &&
            !w.includes('<') &&
            !/\d/.test(w)
        );

        // Grouping logic: each original keyword gets an expansion group
        const nicheGroups = originalNiches.map(n => {
            const group = new Set([n]);
            if (["gaming", "gamer", "games", "playstation", "xbox", "nintendo"].includes(n)) {
                ["esports", "gamer", "gaming", "streaming", "twitch", "gameplay"].forEach(e => group.add(e));
            }
            if (["fashion", "style", "clothing", "outfit"].includes(n)) {
                ["fashion", "style", "outfit", "clothing", "beauty", "aesthetic", "modeling"].forEach(e => group.add(e));
            }
            if (["tech", "technology", "software", "coding", "ai", "gadgets"].includes(n)) {
                ["tech", "technology", "ai", "reviews", "gadgets", "coding", "software"].forEach(e => group.add(e));
            }
            return Array.from(group);
        });

        return { minFollowers, maxFollowers, location, nicheGroups };
    };

    // Filter creators based on search term and sidebar filters
    const displayCreators: Creator[] = allCreators.reduce((acc: Creator[], creator) => {
        let isMatch = true;
        let matchReason = "";

        // Search term logic
        if (searchTerm) {
            const searchLower = searchTerm.toLowerCase();

            // 1. Quick Status Matching
            const isStatusSearch = (searchLower === "new" && (creator.stage === "Cold" || creator.stage === "New")) ||
                (searchLower === "contacted" && (creator.stage === "In Progress" || creator.stage === "Contacted")) ||
                (searchLower === "replied" && creator.stage === "Replied") ||
                (searchLower === "qualified" && (creator.stage === "Qualified" || creator.stage === "Interested")) ||
                (searchLower === "interested" && (creator.stage === "Qualified" || creator.stage === "Interested")) ||
                (searchLower === "hot" && (creator.stage === "Qualified" || creator.stage === "Interested"));

            if (isStatusSearch) {
                acc.push({ ...creator, matchReason: `Matched status: ${creator.stage}` });
                return acc;
            }

            // 2. Smart NL Parsing (if query looks NL)
            const isNL = searchTerm.split(' ').length > 2 || searchLower.includes('followers') || searchLower.includes('>') || searchLower.includes('<') || searchLower.includes('influence') || searchLower.includes('show');

            if (isNL) {
                const { minFollowers, maxFollowers, location, nicheGroups } = parseNLQuery(searchTerm);

                // Follower check
                const creatorFollowers = typeof creator.followers === 'number'
                    ? creator.followers
                    : typeof creator.followers === 'string'
                        ? parseFloat(creator.followers.replace(/[kKmM,]/g, '')) * (creator.followers.toLowerCase().includes('k') ? 1000 : creator.followers.toLowerCase().includes('m') ? 1000000 : 1)
                        : 0;

                if (creatorFollowers < minFollowers || creatorFollowers > maxFollowers) isMatch = false;

                // Location check
                if (location && !creator.location.toLowerCase().includes(location)) isMatch = false;

                // Niche check (must match ALL keywords if niches provided for higher accuracy)
                if (isMatch && nicheGroups.length > 0) {
                    const matchedGroups = nicheGroups.filter(group => {
                        // Use whole-word boundary check for short words like "pro"
                        return group.some((k: string) => {
                            const pattern = (k.length <= 4 || k === "gamer" || k === "style") ? `\\b${k}\\b` : k;
                            try {
                                const regex = new RegExp(pattern, 'i');
                                return regex.test(creator.bio || "") ||
                                    regex.test(creator.name) ||
                                    creator.niche.some(n => regex.test(n)) ||
                                    regex.test(creator.roleOrType || "");
                            } catch (e) {
                                return (creator.bio || "").toLowerCase().includes(k.toLowerCase());
                            }
                        });

                    });

                    // Required matches: AND logic for all extracted groups (up to 2 for better UX)
                    const requiredCount = Math.min(nicheGroups.length, nicheGroups.length > 2 ? 2 : nicheGroups.length);
                    if (matchedGroups.length < requiredCount) {
                        isMatch = false;
                    } else {
                        // Display the first matched niche group term
                        matchReason = `Matched bio: ${matchedGroups[0][0]}`;
                    }
                }
            } else {
                // 3. Fallback to Deep Bio & Keyword matching for short queries
                const keywords = searchLower.split(/\s+/).filter(k => k.length > 2);
                const results = (
                    creator.name.toLowerCase().includes(searchLower) ||
                    creator.handle.toLowerCase().includes(searchLower) ||
                    creator.location.toLowerCase().includes(searchLower) ||
                    creator.roleOrType?.toLowerCase().includes(searchLower) ||
                    creator.bio?.toLowerCase().includes(searchLower) ||
                    creator.niche.some(n => n.toLowerCase().includes(searchLower)) ||
                    (creator.stage?.toLowerCase().includes(searchLower) ?? false) ||
                    (keywords.length > 0 && keywords.every(k =>
                        creator.bio?.toLowerCase().includes(k) ||
                        creator.name.toLowerCase().includes(k) ||
                        creator.niche.some(n => n.toLowerCase().includes(k))
                    ))
                );
                if (!results) isMatch = false;
            }
        }

        // Sidebar filters logic
        if (isMatch) {
            for (const [title, selected] of Object.entries(activeFilters)) {
                if (selected.length === 0) continue;

                if (title === "Social Platforms") {
                    if (!selected.some(s => creator.platform.toLowerCase() === s.toLowerCase())) { isMatch = false; break; }
                }

                if (title === "Niche & Keywords") {
                    const bio = creator.bio?.toLowerCase() ?? "";
                    const niches = creator.niche.map(n => n.toLowerCase());

                    if (!selected.some(s => {
                        // Split combined keywords (e.g., "Fashion & Style" -> ["fashion", "style"])
                        const keywords = s.split(/[&/]/).map(k => k.trim().toLowerCase());
                        return keywords.some(k =>
                            niches.some(n => n.includes(k)) || bio.includes(k)
                        );
                    })) {
                        isMatch = false;
                        break;
                    }
                }
                if (title === "Job Title") {
                    const role = creator.roleOrType || "Content Creator";
                    if (!selected.some(s => {
                        const search = s.toLowerCase();
                        const target = role.toLowerCase();
                        if (search === "creator" && target.includes("content creator")) return true;
                        return target.includes(search);
                    })) { isMatch = false; break; }
                }
                if (title === "Contact Info") {
                    if (selected.includes("Has Email") && !creator.email) { isMatch = false; break; }
                    if (selected.includes("Has Phone Number") && !creator.phone) { isMatch = false; break; }
                }
            }
        }

        if (isMatch) {
            acc.push({ ...creator, matchReason });
        }
        return acc;
    }, []);

    const toggleAll = () => {
        if (selectedCreatorIds.size === displayCreators.length) {
            setSelectedCreatorIds(new Set());
        } else {
            setSelectedCreatorIds(new Set(displayCreators.map(c => c.id)));
        }
    };

    const handleBulkAddToSequence = () => {
        if (selectedCreatorIds.size === 0) return;
        setSelectedContact(null); // Clear single contact
        setIsAddToSequenceOpen(true);
    };

    const handleAddToSequence = async (
        sequenceId: string,
        sequenceName?: string
    ): Promise<{ email_sent?: boolean; email_skip_reason?: string } | void> => {
        // If we have selected contacts, process them all
        if (selectedCreatorIds.size > 0) {
            const targets = displayCreators.filter(c => selectedCreatorIds.has(c.id));

            for (const contact of targets) {
                const email =
                    contact.email ||
                    contact.name.toLowerCase().replace(/\s/g, ".") + "@example.com";

                const numericId = parseInt(sequenceId, 10);
                if (!Number.isNaN(numericId)) {
                    await addLead({
                        sequence_id: numericId,
                        name: contact.name,
                        email,
                        platform: contact.platform === "direct" || contact.platform === "agency" || contact.platform === "mcn" ? "levanta" : contact.platform,
                        avatar: contact.avatar || undefined,
                        stage: "Cold",
                        last_activity: "Just added",
                        timezone: contact.timezone,
                        location: contact.location !== "—" ? contact.location : undefined
                    });
                }
            }
            setSelectedCreatorIds(new Set()); // Clear selection after processing
            return { email_sent: true }; // Assume sent if session is active (backend handles it)
        }

        if (!selectedContact) return;

        const email =
            selectedContact.email ||
            selectedContact.name.toLowerCase().replace(/\s/g, ".") + "@example.com";
        if (!selectedContact.email && email.endsWith("@example.com")) {
            throw new Error("This creator has no email. Add an email first.");
        }

        const numericId = parseInt(sequenceId, 10);
        if (!Number.isNaN(numericId)) {
            await addLead({
                sequence_id: numericId,
                name: selectedContact.name,
                email,
                platform: selectedContact.platform === "direct" || selectedContact.platform === "agency" || selectedContact.platform === "mcn" ? "levanta" : selectedContact.platform,
                avatar: selectedContact.avatar || undefined,
                stage: "Cold",
                last_activity: "Just added",
                timezone: selectedContact.timezone,
                location: selectedContact.location !== "—" ? selectedContact.location : undefined
            });
        }

        return { email_sent: true };
    };

    return (
        <div className="h-[calc(100vh-72px)] flex flex-col bg-background/50 -m-6 md:-m-8">
            <CreateContactDialog
                open={isCreateContactOpen}
                onOpenChange={setIsCreateContactOpen}
                onCreated={(created) => {
                    if (created) setSavedCreators((prev) => [mapSavedToCreator(created), ...prev]);
                    setHasSearched(true);
                    loadSavedCreators();
                }}
            />
            <AddToSequenceDialog
                open={isAddToSequenceOpen}
                onOpenChange={setIsAddToSequenceOpen}
                contactName={selectedContact?.name || ""}
                count={selectedCreatorIds.size > 0 ? selectedCreatorIds.size : 1}
                onAddToSequence={handleAddToSequence}
            />

            {/* Apollo-Style Header */}
            <div className="bg-background border-b border-border/40 flex-none z-30">
                {/* Top Row: Title & Import */}
                <div className="h-16 px-5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg shadow-primary/20">
                            <Search className="w-4 h-4 text-primary-foreground" />
                        </div>
                        <div>
                            <h1 className="text-lg font-black tracking-tight">Find creators</h1>
                            <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-[0.15em]">Search & Discovery Engine</p>
                        </div>
                    </div>

                </div>

                {/* Second Row: Controls & Search */}
                <div className="px-5 pb-3 flex items-center gap-2 overflow-x-auto no-scrollbar min-h-[44px]">
                    {selectedCreatorIds.size > 0 ? (
                        <div className="flex-1 flex items-center gap-3 animate-in fade-in slide-in-from-left-2 duration-200">
                            <span className="text-sm font-semibold text-primary bg-primary/10 px-2.5 py-1 rounded-md flex items-center gap-2 border border-primary/20">
                                <Users className="w-3.5 h-3.5" />
                                {selectedCreatorIds.size} selected
                            </span>
                            <div className="h-4 w-px bg-border/40 mx-1" />
                            <Button
                                size="sm"
                                onClick={handleBulkAddToSequence}
                                className="h-8 gap-1.5 text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm"
                            >
                                <ListPlus className="w-3.5 h-3.5" />
                                Add to Sequence
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-8 gap-1.5 text-xs font-medium border-border/60 hover:bg-muted/50"
                                onClick={() => setSelectedCreatorIds(new Set())}
                            >
                                Cancel
                            </Button>
                        </div>
                    ) : (
                        <>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground px-2"
                                onClick={() => setIsFiltersVisible(!isFiltersVisible)}
                            >
                                <Filter className="w-3.5 h-3.5" />
                                {isFiltersVisible ? "Hide Filters" : "Show Filters"}
                            </Button>

                            <div className="h-4 w-px bg-border/40 mx-1" />

                            <div className="relative w-[280px]">
                                <div className="absolute left-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                                    {isAiSearching ? (
                                        <Loader2 className="w-3.5 h-3.5 text-primary animate-spin" />
                                    ) : (
                                        <Wand2 className="w-3.5 h-3.5 text-primary" />
                                    )}
                                </div>
                                <input
                                    type="text"
                                    placeholder="Ask AI to find creators..."
                                    className="w-full h-8 bg-muted/30 border border-border/40 rounded-lg pl-8 pr-8 text-xs focus:outline-none focus:border-primary/40 focus:bg-background transition-all shadow-inner"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            handleSearch(searchTerm);
                                        }
                                    }}
                                />
                                {searchTerm && (
                                    <button
                                        onClick={() => setSearchTerm("")}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                )}
                            </div>

                            <div className="flex items-center gap-1.5 ml-auto">



                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs font-medium border-border/60 hover:bg-muted/50">
                                            Import <ChevronDown className="w-3 h-3 opacity-50" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-[150px]">
                                        <DropdownMenuItem className="text-xs font-medium cursor-pointer" onClick={() => setIsCreateContactOpen(true)}>
                                            Single contact
                                        </DropdownMenuItem>
                                        <Link href="/dashboard/import">
                                            <DropdownMenuItem className="text-xs font-medium cursor-pointer">
                                                CSV
                                            </DropdownMenuItem>
                                        </Link>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </>
                    )}
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
                {/* Left Sidebar - Refactored to Match Screenshot */}
                {isFiltersVisible && (
                    <div className="w-[280px] border-r border-border/40 bg-background flex flex-col shrink-0">



                        {/* Scrollable Filters */}
                        <div className="flex-1 overflow-y-auto custom-scrollbar">


                            <FilterSection
                                title="Social Platforms"
                                icon={Share2}
                                defaultOpen
                                selectedFilters={activeFilters["Social Platforms"] || []}
                                onFiltersChange={(s: string[]) => setActiveFilters(prev => ({ ...prev, "Social Platforms": s }))}
                            />

                            <FilterSection
                                title="Niche & Keywords"
                                icon={Hash}
                                selectedFilters={activeFilters["Niche & Keywords"] || []}
                                onFiltersChange={(s: string[]) => setActiveFilters(prev => ({ ...prev, "Niche & Keywords": s }))}
                            />
                            <FilterSection
                                title="Job Title"
                                icon={Video}
                                selectedFilters={activeFilters["Job Title"] || []}
                                onFiltersChange={(s: string[]) => setActiveFilters(prev => ({ ...prev, "Job Title": s }))}
                            />

                            <FilterSection
                                title="Contact Info"
                                icon={Mail}
                                selectedFilters={activeFilters["Contact Info"] || []}
                                onFiltersChange={(s: string[]) => setActiveFilters(prev => ({ ...prev, "Contact Info": s }))}
                            />


                        </div>

                        {/* Footer - Clear / More Filters */}
                        <div className="p-3 pb-6 border-t border-border/40 bg-background flex items-center justify-between gap-3 shadow-[0_-2px_6px_-2px_rgba(0,0,0,0.05)] z-10">
                            <button
                                onClick={() => {
                                    setSearchTerm("");
                                    setActiveFilters({});
                                    setHasSearched(false);
                                }}
                                className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
                            >
                                Clear all
                            </button>

                        </div>
                    </div>
                )}

                {/* Main Content Area */}
                <div className="flex-1 flex flex-col overflow-hidden bg-background relative">

                    {/* Content: Empty State OR Table */}
                    <div className="flex-1 overflow-auto bg-muted/5 p-4">
                        {(!hasSearched && !Object.values(activeFilters).some(v => v.length > 0)) ? (
                            /* Empty State - Compact Version */
                            <div className="max-w-[1000px] mx-auto mt-5 flex flex-col items-center px-6">
                                <h2 className="text-lg font-bold text-foreground mb-5">Use CreatorPulse AI to find the right creators</h2>

                                {/* Search Bar */}
                                <div className="w-full relative mb-5">
                                    <div className="absolute left-4 top-1/2 -translate-y-1/2">
                                        {isAiSearching ? (
                                            <Loader2 className="w-4 h-4 text-primary animate-spin" />
                                        ) : (
                                            <Wand2 className="w-4 h-4 text-primary" />
                                        )}
                                    </div>
                                    <input
                                        type="text"
                                        placeholder={placeholderText}
                                        className="w-full h-11 pl-11 pr-11 bg-background border border-border rounded-lg shadow-md text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all placeholder:text-muted-foreground/60 font-medium"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                handleSearch(searchTerm);
                                            }
                                        }}
                                    />
                                    {isAiSearching && (
                                        <div className="absolute right-12 top-1/2 -translate-y-1/2 px-2 py-1 bg-primary/10 rounded text-[10px] font-bold text-primary animate-pulse">
                                            AI SEARCHING...
                                        </div>
                                    )}
                                    {searchTerm && !isAiSearching && (
                                        <button
                                            onClick={() => setSearchTerm("")}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>

                                {/* Recently Searched Card */}
                                {recentSearches.length > 0 && (
                                    <div className="w-full bg-background border border-border/60 rounded-xl p-3 mb-4 shadow-sm">
                                        <div className="flex items-center gap-2 mb-3">
                                            <button className="px-3 py-1.5 bg-primary text-primary-foreground text-xs font-bold rounded-md shadow-sm">Recently searched</button>
                                        </div>
                                        <div className="space-y-2">
                                            {recentSearches.map((search, idx) => {
                                                const secondsAgo = Math.floor((Date.now() - search.timestamp) / 1000);
                                                const timeText = secondsAgo < 60 ? `${secondsAgo} seconds ago` : `${Math.floor(secondsAgo / 60)} minutes ago`;

                                                return (
                                                    <div
                                                        key={idx}
                                                        onClick={() => handleSearch(search.term)}
                                                        className="border border-border/40 rounded-lg p-2.5 flex items-center justify-between hover:bg-muted/10 cursor-pointer transition-colors group"
                                                    >
                                                        <div className="flex flex-col gap-1">
                                                            <span className="text-[10px] font-bold text-foreground flex items-center gap-1">
                                                                Search <span className="text-muted-foreground font-medium">• {timeText}</span>
                                                            </span>
                                                            <span className="text-xs text-muted-foreground flex items-center gap-1.5 group-hover:text-primary transition-colors">
                                                                <Search className="w-3 h-3" />
                                                                Keyword: <span className="font-medium text-foreground">{search.term}</span>
                                                            </span>
                                                        </div>
                                                        <ArrowUpDown className="w-3 h-3 text-muted-foreground -rotate-90" />
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}


                            </div>
                        ) : (
                            <div className="bg-background rounded-lg border border-border/40 shadow-sm overflow-hidden text-sm flex flex-col h-full">
                                <div className="overflow-x-auto custom-scrollbar flex-1">
                                    <Table className="border-collapse border-spacing-0 min-w-[1400px]">
                                        <TableHeader className="bg-background border-b border-border/40 sticky top-0 z-30 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                                            <TableRow className="hover:bg-transparent border-b border-border/40 text-[10px] uppercase font-semibold text-muted-foreground/70 tracking-wider h-10">
                                                <TableHead className="w-[40px] pl-4 border-r border-border/40 bg-background sticky left-0 z-20">
                                                    <div className="flex items-center gap-1">
                                                        <Checkbox
                                                            className="border-border/60 rounded-[2px]"
                                                            checked={displayCreators.length > 0 && selectedCreatorIds.size === displayCreators.length}
                                                            onCheckedChange={toggleAll}
                                                        />
                                                        <ChevronDown className="w-3 h-3 opacity-50" />
                                                    </div>
                                                </TableHead>
                                                <TableHead className="min-w-[200px] font-semibold text-muted-foreground/60 border-r border-border/40 pl-4 bg-background sticky left-[40px] z-20 shadow-[5px_0_10px_-5px_rgba(0,0,0,0.05)]">Name</TableHead>
                                                <TableHead className="min-w-[200px] font-semibold text-muted-foreground/60 border-r border-border/40 pl-4 bg-background">JOB TITLE</TableHead>
                                                <TableHead className="min-w-[180px] font-semibold text-muted-foreground/60 border-r border-border/40 pl-4 bg-background">COMPANY</TableHead>
                                                <TableHead className="min-w-[140px] font-semibold text-muted-foreground/60 border-r border-border/40 pl-4 bg-background">EMAILS</TableHead>
                                                <TableHead className="min-w-[150px] font-semibold text-muted-foreground/60 border-r border-border/40 pl-4 bg-background">LOCATION</TableHead>
                                                <TableHead className="min-w-[120px] font-semibold text-muted-foreground/60 border-r border-border/40 pl-4 bg-background">FOLLOWERS</TableHead>
                                                <TableHead className="min-w-[200px] font-semibold text-muted-foreground/60 border-r border-border/40 pl-4 bg-background">Keywords / Industry</TableHead>
                                                <TableHead className="min-w-[120px] font-semibold text-muted-foreground/60 border-r border-border/40 pl-4 bg-background">Actions</TableHead>
                                                <TableHead className="text-right pr-4 font-semibold text-primary cursor-pointer hover:text-primary/80 transition-colors flex items-center justify-end gap-1 pl-4 h-10 bg-background">
                                                    <Plus className="w-3 h-3" /> Add Column
                                                </TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {loading ? (
                                                <TableRow>
                                                    <TableCell colSpan={8} className="h-64 text-center">
                                                        <div className="flex flex-col items-center justify-center gap-2">
                                                            <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                                                            <p className="text-sm text-muted-foreground">Loading creators from Levanta...</p>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ) : error ? (
                                                <TableRow>
                                                    <TableCell colSpan={8} className="h-48 text-center">
                                                        <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                                                            <p className="text-sm font-medium">{error}</p>
                                                            <Button variant="outline" size="sm" onClick={() => setHasSearched(true)}>Retry</Button>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ) : displayCreators.length === 0 ? (
                                                <TableRow>
                                                    <TableCell colSpan={8} className="h-64 text-center">
                                                        <div className="flex flex-col items-center justify-center gap-3 animate-in fade-in duration-500">
                                                            <div className="w-12 h-12 rounded-full bg-muted/30 flex items-center justify-center">
                                                                <Search className="w-6 h-6 text-muted-foreground/50" />
                                                            </div>
                                                            <div className="space-y-1">
                                                                <p className="text-sm font-bold text-foreground">No matching creators found</p>
                                                                <p className="text-xs text-muted-foreground px-10">Try adjusting your filters or search term to find what you're looking for.</p>
                                                            </div>
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                className="mt-2 h-8 text-xs font-bold"
                                                                onClick={() => {
                                                                    setSearchTerm("");
                                                                    setActiveFilters({});
                                                                }}
                                                            >
                                                                Clear all filters
                                                            </Button>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ) : (
                                                displayCreators.map((creator) => (
                                                    <TableRow key={creator.id} className="group hover:bg-muted/5 border-b border-border/40 transition-colors h-[50px]">
                                                        <TableCell className="pl-4 py-0 border-r border-border/40 bg-background sticky left-0 z-20">
                                                            <Checkbox
                                                                className="border-border/60 rounded-[2px]"
                                                                checked={selectedCreatorIds.has(creator.id)}
                                                                onCheckedChange={() => toggleCreator(creator.id)}
                                                            />
                                                        </TableCell>
                                                        <TableCell className="py-0 border-r border-border/40 pl-4 bg-background sticky left-[40px] z-20 shadow-[5px_0_10px_-5px_rgba(0,0,0,0.05)]">
                                                            <div className="flex items-center gap-3">
                                                                <Avatar className="w-8 h-8">
                                                                    <AvatarImage src={creator.avatar} />
                                                                    <AvatarFallback>{creator.name.charAt(0)}</AvatarFallback>
                                                                </Avatar>
                                                                <span
                                                                    className="font-bold text-sm text-foreground hover:text-primary cursor-pointer transition-colors border-b border-foreground/20 hover:border-primary group-hover:border-foreground/40 pb-0.5"
                                                                    onClick={() => {
                                                                        setSelectedBioCreator(creator);
                                                                        setIsBioDialogOpen(true);
                                                                    }}
                                                                >
                                                                    {creator.name}
                                                                </span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="py-0 border-r border-border/40 pl-4 bg-background group-hover:bg-muted/5">
                                                            <div className="flex items-center gap-1.5 overflow-hidden text-ellipsis">
                                                                <div className="flex flex-col gap-0.5 min-w-0">
                                                                    <span className="text-[13px] text-foreground/90 truncate">
                                                                        {creator.roleOrType || "Content Creator"}
                                                                    </span>
                                                                    {creator.matchReason && (
                                                                        <span className="text-[10px] text-primary/80 font-medium flex items-center gap-1">
                                                                            <Sparkles className="w-2.5 h-2.5" />
                                                                            {creator.matchReason}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="py-0 border-r border-border/40 pl-4 bg-background group-hover:bg-muted/5">
                                                            <div className="flex items-center gap-2">
                                                                <div className="w-5 h-5 rounded-sm overflow-hidden flex items-center justify-center bg-transparent">
                                                                    <SocialIcon platform={creator.platform} />
                                                                </div>
                                                                <span className="text-[13px] font-medium text-foreground/90 truncate">
                                                                    {creator.company || "Levanta"}
                                                                </span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="py-0 border-r border-border/40 pl-4 bg-background group-hover:bg-muted/5">
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                className="h-7 px-2.5 text-[11px] font-bold bg-background border border-border/60 text-foreground/80 hover:text-foreground hover:border-border transition-all gap-1.5 rounded-md shadow-sm group/btn box-content"
                                                                title={creator.email || undefined}
                                                                disabled={!creator.email}
                                                            >
                                                                <div className={cn("w-3.5 h-3.5 rounded-full flex items-center justify-center border", creator.email ? "bg-emerald-100 border-emerald-200" : "bg-muted border-border")}>
                                                                    <CheckCircle2 className={cn("w-2.5 h-2.5", creator.email ? "text-emerald-600" : "text-muted-foreground")} />
                                                                </div>
                                                                <span className="truncate max-w-[150px]">
                                                                    {creator.email ? creator.email : "Unavailable"}
                                                                </span>
                                                            </Button>
                                                        </TableCell>
                                                        <TableCell className="py-0 border-r border-border/40 pl-4 bg-background group-hover:bg-muted/5">
                                                            <div className="flex items-center gap-2 text-[13px] text-foreground/80">
                                                                <MapPin className="w-3.5 h-3.5 text-muted-foreground/60" />
                                                                <span className="truncate">{creator.location || "—"}</span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="py-0 border-r border-border/40 pl-4 bg-background group-hover:bg-muted/5">
                                                            <div className="flex items-center gap-2 text-[13px] font-bold text-foreground/80">
                                                                <Users className="w-3.5 h-3.5 text-muted-foreground/60" />
                                                                <span>{typeof creator.followers === 'number' ? (creator.followers > 1000000 ? `${(creator.followers / 1000000).toFixed(1)}M` : creator.followers > 1000 ? `${(creator.followers / 1000).toFixed(1)}K` : creator.followers) : creator.followers || "—"}</span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="py-0 border-r border-border/40 pl-4 bg-background group-hover:bg-muted/5">
                                                            <div className="flex flex-wrap gap-1 max-w-[180px]">
                                                                {creator.niche.map((tag, i) => (
                                                                    <span key={i} className="px-1.5 py-0.5 rounded-full bg-muted/50 text-[10px] font-medium text-foreground/70 border border-border/40 whitespace-nowrap">
                                                                        {tag}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="py-0 border-r border-border/40 pl-4 bg-background group-hover:bg-muted/5">
                                                            <div className="flex items-center gap-3">
                                                                <ListPlus
                                                                    className="w-4 h-4 text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
                                                                    onClick={() => handleOpenAddToSequence(creator)}
                                                                />
                                                                {creator.socialUrl && (
                                                                    <a
                                                                        href={creator.socialUrl.startsWith('http') ? creator.socialUrl : `https://${creator.socialUrl}`}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                    >
                                                                        <Globe className="w-4 h-4 text-muted-foreground hover:text-primary cursor-pointer transition-colors" />
                                                                    </a>
                                                                )}
                                                                {/* <Send className="w-4 h-4 text-muted-foreground hover:text-foreground cursor-pointer transition-colors" />
                                                                <SquareArrowOutUpRight className="w-4 h-4 text-muted-foreground hover:text-foreground cursor-pointer transition-colors" />
                                                                <MoreHorizontal className="w-4 h-4 text-muted-foreground hover:text-foreground cursor-pointer transition-colors" /> */}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="text-right py-0 pr-4 pl-4 bg-background border-l border-border/40 group-hover:bg-muted/5">
                                                            {/* Spacer */}
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                                {!loading && !error && displayCreators.length > 0 && cursor && (
                                    <div className="flex justify-center py-4 border-t border-border/40 bg-background">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={handleLoadMore}
                                            disabled={loadingMore}
                                            className="gap-2"
                                        >
                                            {loadingMore ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                    Loading...
                                                </>
                                            ) : (
                                                "Load more"
                                            )}
                                        </Button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <Dialog open={isBioDialogOpen} onOpenChange={setIsBioDialogOpen}>
                <DialogContent className="max-w-md bg-background border-border/60">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold flex items-center gap-3">
                            <Avatar className="w-10 h-10">
                                <AvatarImage src={selectedBioCreator?.avatar} />
                                <AvatarFallback>{selectedBioCreator?.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col text-left">
                                <div className="flex items-center gap-2">
                                    <span>{selectedBioCreator?.name}</span>
                                    {selectedBioCreator?.socialUrl && (
                                        <a
                                            href={selectedBioCreator.socialUrl.startsWith('http') ? selectedBioCreator.socialUrl : `https://${selectedBioCreator.socialUrl}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-muted-foreground hover:text-primary transition-colors"
                                        >
                                            <ExternalLink className="w-4 h-4" />
                                        </a>
                                    )}
                                </div>
                                <div className="flex items-center gap-2 mt-1 flex-wrap">
                                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground border border-border/50 px-2 py-0.5 rounded-md bg-muted/20">
                                        <Briefcase className="w-3 h-3" />
                                        <span>{selectedBioCreator?.roleOrType || "Creator"}</span>
                                        {selectedBioCreator?.company && <span className="text-muted-foreground/60">at {selectedBioCreator.company}</span>}
                                    </div>
                                    {selectedBioCreator?.platform && selectedBioCreator.platform !== "levanta" && selectedBioCreator.platform !== "direct" && (
                                        <>
                                            <span className="text-muted-foreground/30">•</span>
                                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                <SocialIcon platform={selectedBioCreator.platform} />
                                                <span className="capitalize">{selectedBioCreator.platform}</span>
                                            </div>
                                        </>
                                    )}
                                    {selectedBioCreator?.followers && (
                                        <>
                                            <span className="text-muted-foreground/30">•</span>
                                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                <Users className="w-3 h-3" />
                                                <span>{typeof selectedBioCreator.followers === 'number' ? (selectedBioCreator.followers > 1000000 ? `${(selectedBioCreator.followers / 1000000).toFixed(1)}M` : selectedBioCreator.followers > 1000 ? `${(selectedBioCreator.followers / 1000).toFixed(1)}K` : selectedBioCreator.followers) : selectedBioCreator.followers}</span>
                                            </div>
                                        </>
                                    )}
                                </div>
                                {selectedBioCreator?.email && (
                                    <div className="flex items-center gap-1.5 mt-1.5 text-xs text-muted-foreground/80 bg-muted/40 px-2 py-1 rounded w-fit">
                                        <Mail className="w-3 h-3" />
                                        <span>{selectedBioCreator.email}</span>
                                    </div>
                                )}
                            </div>
                        </DialogTitle>
                    </DialogHeader>
                    <div className="py-4">
                        <h4 className="text-sm font-bold text-foreground mb-2">Creator Bio</h4>
                        <div className="text-sm text-muted-foreground leading-relaxed bg-muted/30 p-4 rounded-lg border border-border/40 whitespace-pre-wrap max-h-[300px] overflow-y-auto">
                            {selectedBioCreator?.bio || "No biography available for this creator."}
                        </div>
                    </div>
                    <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => setIsBioDialogOpen(false)}>Close</Button>
                        <Button size="sm" onClick={() => {
                            if (selectedBioCreator) handleOpenAddToSequence(selectedBioCreator);
                            setIsBioDialogOpen(false);
                        }}>Add to Sequence</Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}

