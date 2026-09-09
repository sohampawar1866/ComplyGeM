import React from "react";

interface MarqueeProps {
    items: string[];
    speed?: number;
    className?: string;
}

export const Marquee: React.FC<MarqueeProps> = ({
    items,
    className = "",
}) => {
    return (
        <div className={`overflow-hidden whitespace-nowrap bg-navy-deep py-3 border-y border-white/10 ${className}`}>
            <div className="inline-flex animate-marquee space-x-8">
                {items.concat(items).map((item, idx) => (
                    <span
                        key={idx}
                        className="inline-flex items-center space-x-2 text-xs font-mono text-paper"
                    >
                        <span className="w-2 h-2 rounded-full bg-amber-accent inline-block" />
                        <span>{item}</span>
                    </span>
                ))}
            </div>
        </div>
    );
};
