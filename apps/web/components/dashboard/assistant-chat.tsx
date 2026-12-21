"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Search,
    X,
    Send,
    Sparkles,
    Bot,
    User,
    Loader2,
    Zap,
    Target,
    Mail,
    BarChart3,
    Users,
    MessageSquare,
    Lightbulb,
    ArrowRight,
    RefreshCw,
    Copy,
    Check,
    ChevronDown,
    Mic,
    Paperclip,
    Clock,
    TrendingUp,
    Calendar,
    FileText,
    Database,
    HelpCircle,
    Activity
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { chatWithAgent, fetchUser } from "@/lib/api";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface AssistantChatProps {
    isOpen: boolean;
    onClose: () => void;
    initialQuery?: string;
    pathname?: string;
}

interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
    isTyping?: boolean;
}



const getSuggestionsByPath = (path: string = "") => {
    if (path.includes('/targeting')) {
        return [
            { icon: Search, text: "Best time to send emails?", category: "Discovery" },
            { icon: Users, text: "Can you list all manually added creators?", category: "System" },
            { icon: TrendingUp, text: "Generate follow-up template", category: "Operations" },

        ];
    }
    if (path.includes('/inbox')) {
        return [
            { icon: Users, text: "Show me all active campaign leads", category: "Operations" },
            { icon: Search, text: "Best time to send emails?", category: "Search" },
            { icon: Activity, text: "What was my most recent activity?", category: "Activity" },
            { icon: BarChart3, text: "How are my campaigns performing?", category: "Analytics" },
        ];
    }
    if (path.includes('/campaigns')) {
        return [
            { icon: BarChart3, text: "How are my campaigns performing?", category: "Optimization" },
            { icon: Users, text: "Generate follow-up template", category: "Analytics" },
            { icon: Activity, text: "What was my most recent activity?", category: "Activity" },
            { icon: Users, text: "Can you list all manually added creators?", category: "General" },
        ];
    }
    if (path.includes('/analytics')) {
        return [
            { icon: BarChart3, text: "How are my campaigns performing?", category: "Insights" },
            { icon: TrendingUp, text: "Generate follow-up template", category: "Discovery" },
            { icon: Activity, text: "What was my most recent activity?", category: "Activity" },
        ];
    }
    return [
        { icon: BarChart3, text: "How are my campaigns performing?", category: "Analytics" },
        { icon: Users, text: "Can you list all manually added creators?", category: "System" },
        { icon: Activity, text: "What was my most recent activity?", category: "Activity" },
    ]

};

const defaultInitialMessage: Message = {
    id: '1',
    role: 'assistant',
    content: "Hi, I'm your AI Operations Assistant. I am connected to your platform to help you manage campaigns, optimize outreach sequences, and troubleshoot system performance.\n\nHow can I assist with your growth operations today?",
    timestamp: new Date(),
};

export function AssistantChat({ isOpen, onClose, initialQuery, pathname }: AssistantChatProps) {
    const suggestions = getSuggestionsByPath(pathname);
    const [inputValue, setInputValue] = useState("");
    const [messages, setMessages] = useState<Message[]>([defaultInitialMessage]);
    const [isTyping, setIsTyping] = useState(false);
    const [user, setUser] = useState<{ full_name: string } | null>(null);
    const [copied, setCopied] = useState<string | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const hasProcessedQuery = useRef(false);

    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleEsc);
        return () => window.removeEventListener("keydown", handleEsc);
    }, [onClose]);


    useEffect(() => {
        fetchUser().then(data => {
            setUser(data);
            const firstName = data.full_name?.split(' ')[0] || "there";
            setMessages(prev => {
                const newMessages = [...prev];
                if (newMessages.length > 0 && newMessages[0].id === '1') {
                    newMessages[0].content = `Hi ${firstName}! 👋 I'm your AI Operations Assistant. I am connected to your platform to help you manage campaigns, optimize outreach sequences, and troubleshoot system performance.\n\nHow can I assist with your growth operations today?`;
                }
                return newMessages;
            });
        }).catch(console.error);
    }, []);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async (content?: string) => {
        const messageContent = content || inputValue.trim();
        if (!messageContent) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: messageContent,
            timestamp: new Date(),
        };

        setMessages(prev => [...prev, userMessage]);
        setInputValue("");
        setIsTyping(true);

        try {
            // Construct context from recent messages to provide memory
            const recentMessages = messages.slice(-10);
            const contextString = recentMessages.map(m =>
                `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`
            ).join('\n');

            const response = await chatWithAgent(messageContent, contextString);

            const aiMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: response.response || "I'm sorry, I couldn't process that request.",
                timestamp: new Date(),
            };

            setMessages(prev => [...prev, aiMessage]);
        } catch (error) {
            console.error("Failed to get response:", error);
            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: "Sorry, I'm having trouble connecting to the system right now. Please try again later.",
                timestamp: new Date(),
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsTyping(false);
        }
    };

    useEffect(() => {
        if (isOpen) {
            if (initialQuery && !hasProcessedQuery.current) {
                handleSend(initialQuery);
                hasProcessedQuery.current = true;
            } else if (inputRef.current) {
                setTimeout(() => inputRef.current?.focus(), 300);
            }
        } else {
            hasProcessedQuery.current = false;
        }
    }, [isOpen, initialQuery]);

    const handleCopy = (content: string, id: string) => {
        navigator.clipboard.writeText(content);
        setCopied(id);
        setTimeout(() => setCopied(null), 2000);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-background/30 backdrop-blur-sm z-40"
                        onClick={onClose}
                    />

                    {/* Panel */}
                    <motion.div
                        initial={{ x: "100%", opacity: 0.8 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: "100%", opacity: 0.8 }}
                        transition={{ type: "spring", damping: 28, stiffness: 300 }}
                        className="fixed right-0 top-0 h-screen w-full sm:w-[420px] bg-gradient-to-b from-card to-card/95 border-l border-border/50 shadow-2xl z-50 flex flex-col"
                    >
                        {/* Header */}
                        <div className="px-4 py-3 border-b border-border/50 bg-card/80 backdrop-blur-xl">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="relative">
                                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg shadow-primary/25">
                                            <Sparkles className="w-5 h-5 text-primary-foreground" />
                                        </div>
                                        <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-card" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-sm leading-none">AI Assistant</h3>
                                        <div className="flex items-center gap-1.5 mt-1">
                                            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                                            <span className="text-[9px] font-bold text-green-600 uppercase tracking-widest">Online</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 rounded-lg hover:bg-muted"
                                        onClick={() => {
                                            const firstName = user?.full_name?.split(' ')[0] || "there";
                                            setMessages([{
                                                ...defaultInitialMessage,
                                                content: `Hi ${firstName}! 👋 I'm your AI Operations Assistant. I am connected to your platform to help you manage campaigns, optimize outreach sequences, and troubleshoot system performance.\n\nHow can I assist with your growth operations today?`
                                            }]);
                                        }}
                                    >
                                        <RefreshCw className="w-4 h-4 text-muted-foreground" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 rounded-lg hover:bg-muted"
                                        onClick={onClose}
                                    >
                                        <X className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        </div>



                        {/* Messages Area */}
                        <div
                            className="flex-1 overflow-y-auto px-4 scroll-smooth"
                            ref={scrollRef}
                        >
                            <div className="py-4 space-y-4">
                                {messages.map((message, index) => (
                                    <motion.div
                                        key={message.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.2 }}
                                        className={cn(
                                            "flex gap-2.5",
                                            message.role === 'user' ? "flex-row-reverse" : "flex-row"
                                        )}
                                    >
                                        {/* Avatar */}
                                        <div className={cn(
                                            "shrink-0 w-7 h-7 rounded-lg flex items-center justify-center shadow-sm",
                                            message.role === 'user'
                                                ? "bg-primary text-primary-foreground"
                                                : "bg-muted border border-border/50"
                                        )}>
                                            {message.role === 'user' ? (
                                                <User className="w-3.5 h-3.5" />
                                            ) : (
                                                <Bot className="w-3.5 h-3.5 text-primary" />
                                            )}
                                        </div>

                                        {/* Message Bubble */}
                                        <div className={cn(
                                            "flex flex-col max-w-[85%] min-w-0",
                                            message.role === 'user' ? "items-end" : "items-start"
                                        )}>
                                            <div className={cn(
                                                "px-3.5 py-2.5 text-[12px] leading-[1.6] relative group max-w-full overflow-hidden",
                                                message.role === 'user'
                                                    ? "bg-primary text-primary-foreground rounded-2xl rounded-tr-sm"
                                                    : "bg-card border border-border/50 text-foreground rounded-2xl rounded-tl-sm shadow-sm"
                                            )}>
                                                <div className="markdown-body max-w-full overflow-x-auto">
                                                    <ReactMarkdown
                                                        remarkPlugins={[remarkGfm]}
                                                        components={{
                                                            table: ({ node, ...props }) => (
                                                                <div className="overflow-x-auto my-3 border border-border/50 rounded-lg bg-background/50">
                                                                    <table className="min-w-full divide-y divide-border/50 text-[11px]" {...props} />
                                                                </div>
                                                            ),
                                                            thead: ({ node, ...props }) => <thead className="bg-muted/50" {...props} />,
                                                            th: ({ node, ...props }) => <th className="px-3 py-2 text-left font-medium text-muted-foreground whitespace-nowrap" {...props} />,
                                                            td: ({ node, ...props }) => <td className="px-3 py-2 whitespace-nowrap border-t border-border/50" {...props} />,
                                                            p: ({ node, ...props }) => <p className="mb-2 last:mb-0 whitespace-pre-wrap" {...props} />,
                                                            ul: ({ node, ...props }) => <ul className="list-disc ml-4 mb-2 space-y-1" {...props} />,
                                                            ol: ({ node, ...props }) => <ol className="list-decimal ml-4 mb-2 space-y-1" {...props} />,
                                                            li: ({ node, ...props }) => <li className="" {...props} />,
                                                            strong: ({ node, ...props }) => <strong className="font-semibold text-inherit" {...props} />,
                                                            a: ({ node, ...props }) => <a className="text-primary hover:underline font-medium" target="_blank" rel="noopener noreferrer" {...props} />,
                                                            code: ({ node, className, children, ...props }: any) => {
                                                                const match = /language-(\w+)/.exec(className || '');
                                                                const isInline = !match && !children?.toString().includes('\n');
                                                                if (isInline) {
                                                                    return <code className="bg-muted/50 px-1.5 py-0.5 rounded text-[11px] font-mono border border-border/30" {...props}>{children}</code>;
                                                                }
                                                                return (
                                                                    <div className="rounded-lg bg-muted text-foreground border border-border/50 my-2 overflow-hidden shadow-sm">
                                                                        <div className="bg-muted-foreground/10 px-3 py-1.5 text-[10px] text-muted-foreground font-mono border-b border-border/50">{match?.[1] || 'Code'}</div>
                                                                        <pre className="p-3 overflow-x-auto text-[11px] font-mono leading-relaxed"><code {...props}>{children}</code></pre>
                                                                    </div>
                                                                );
                                                            }
                                                        }}
                                                    >
                                                        {message.content}
                                                    </ReactMarkdown>
                                                </div>

                                                {/* Copy button for assistant messages */}
                                                {message.role === 'assistant' && (
                                                    <button
                                                        onClick={() => handleCopy(message.content, message.id)}
                                                        className="absolute -bottom-2 -right-2 h-6 w-6 rounded-md bg-card border border-border/50 shadow-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-muted"
                                                    >
                                                        {copied === message.id ? (
                                                            <Check className="w-3 h-3 text-green-500" />
                                                        ) : (
                                                            <Copy className="w-3 h-3 text-muted-foreground" />
                                                        )}
                                                    </button>
                                                )}
                                            </div>

                                            {/* Timestamp */}
                                            <div className={cn(
                                                "flex items-center gap-1.5 mt-1 px-1",
                                                message.role === 'user' ? "flex-row-reverse" : "flex-row"
                                            )}>
                                                <Clock className="w-2.5 h-2.5 text-muted-foreground/40" />
                                                <span className="text-[9px] text-muted-foreground/50 font-medium">
                                                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}

                                {/* Typing Indicator */}
                                <AnimatePresence>
                                    {isTyping && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            className="flex gap-2.5"
                                        >
                                            <div className="w-7 h-7 rounded-lg bg-muted border border-border/50 flex items-center justify-center">
                                                <Bot className="w-3.5 h-3.5 text-primary" />
                                            </div>
                                            <div className="px-4 py-3 bg-card border border-border/50 rounded-2xl rounded-tl-sm shadow-sm">
                                                <div className="flex items-center gap-1">
                                                    <motion.div
                                                        animate={{ scale: [1, 1.2, 1] }}
                                                        transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                                                        className="w-1.5 h-1.5 rounded-full bg-primary/60"
                                                    />
                                                    <motion.div
                                                        animate={{ scale: [1, 1.2, 1] }}
                                                        transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                                                        className="w-1.5 h-1.5 rounded-full bg-primary/60"
                                                    />
                                                    <motion.div
                                                        animate={{ scale: [1, 1.2, 1] }}
                                                        transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                                                        className="w-1.5 h-1.5 rounded-full bg-primary/60"
                                                    />
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Suggestions (only show when few messages) */}
                                {messages.length <= 2 && !isTyping && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.3 }}
                                        className="pt-4"
                                    >
                                        <div className="flex items-center gap-2 mb-3">
                                            <Lightbulb className="w-3 h-3 text-muted-foreground" />
                                            <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Suggestions</span>
                                        </div>
                                        <div className="space-y-2">
                                            {suggestions.map((suggestion, i) => (
                                                <motion.button
                                                    key={i}
                                                    initial={{ opacity: 0, x: -10 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    transition={{ delay: 0.4 + i * 0.1 }}
                                                    onClick={() => handleSend(suggestion.text)}
                                                    className="w-full flex items-center gap-3 p-3 rounded-xl bg-muted/30 border border-border/30 hover:bg-muted/50 hover:border-primary/20 transition-all group text-left"
                                                >
                                                    <div className="w-7 h-7 rounded-lg bg-card border border-border/50 flex items-center justify-center group-hover:bg-primary/10 group-hover:border-primary/20 transition-colors">
                                                        <suggestion.icon className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-[11px] font-medium text-foreground truncate">{suggestion.text}</p>
                                                        <p className="text-[9px] text-muted-foreground font-medium">{suggestion.category}</p>
                                                    </div>
                                                    <ArrowRight className="w-3.5 h-3.5 text-muted-foreground/40 group-hover:text-primary transition-colors" />
                                                </motion.button>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}
                            </div>
                        </div>

                        {/* Input Area */}
                        <div className="p-4 border-t border-border/50 bg-card/90 backdrop-blur-xl">
                            <div className="relative">
                                <div className="flex items-center gap-2 p-1.5 pl-3 bg-muted/40 border border-border/50 rounded-xl focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-primary/10 transition-all">

                                    <input
                                        ref={inputRef}
                                        type="text"
                                        placeholder="Ask about creators, campaigns, or trends..."
                                        className="flex-1 bg-transparent text-[13px] font-medium text-foreground placeholder:text-muted-foreground/60 outline-none py-2"
                                        value={inputValue}
                                        onChange={(e) => setInputValue(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                        disabled={isTyping}
                                    />

                                    <Button
                                        size="icon"
                                        onClick={() => handleSend()}
                                        disabled={!inputValue.trim() || isTyping}
                                        className={cn(
                                            "h-9 w-9 rounded-lg transition-all",
                                            inputValue.trim()
                                                ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                                                : "bg-muted text-muted-foreground"
                                        )}
                                    >
                                        {isTyping ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <Send className="w-4 h-4" />
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}