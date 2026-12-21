import { cn } from "@/lib/utils";

interface SectionProps extends React.HTMLAttributes<HTMLElement> {
    container?: boolean;
}

export function Section({
    children,
    className,
    container = true,
    ...props
}: SectionProps) {
    return (
        <section
            className={cn("py-20 md:py-32 overflow-hidden", className)}
            {...props}
        >
            {container ? (
                <div className="container px-4 md:px-6 mx-auto">{children}</div>
            ) : (
                children
            )}
        </section>
    );
}

export function SectionHeader({
    title,
    subtitle,
    description,
    alignment = "center",
    className,
}: {
    title?: string;
    subtitle?: string;
    description?: string;
    alignment?: "left" | "center";
    className?: string;
}) {
    return (
        <div
            className={cn(
                "flex flex-col gap-4 mb-12 md:mb-16",
                alignment === "center" ? "items-center text-center mx-auto max-w-3xl" : "items-start text-left",
                className
            )}
        >
            {subtitle && (
                <span className="text-zinc-500 font-medium tracking-widest uppercase text-xs">
                    {subtitle}
                </span>
            )}
            {title && (
                <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                    {title}
                </h2>
            )}
            {description && (
                <p className="text-lg text-zinc-500 dark:text-zinc-400 leading-relaxed">
                    {description}
                </p>
            )}
        </div>
    );
}
