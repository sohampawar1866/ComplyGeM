import React from "react";

export interface BentoItemProps {
    title: string;
    description?: string;
    header?: React.ReactNode;
    icon?: React.ReactNode;
    className?: string;
    children?: React.ReactNode;
}

export const BentoGrid: React.FC<{ className?: string; children: React.ReactNode }> = ({
    className = "",
    children,
}) => {
    return (
        <div className={`grid grid-cols-1 md:grid-cols-3 gap-6 max-w-7xl mx-auto ${className}`}>
            {children}
        </div>
    );
};

export const BentoCard: React.FC<BentoItemProps> = ({
    title,
    description,
    header,
    icon,
    className = "",
    children,
}) => {
    return (
        <div
            className={`group/bento row-span-1 rounded-3xl p-6 bg-white border border-hairline shadow-subtle hover:shadow-card transition-all duration-300 flex flex-col justify-between space-y-4 ${className}`}
        >
            {header}
            <div className="group-hover/bento:translate-x-1 transition duration-200">
                {icon && <div className="mb-2 text-amber-accent">{icon}</div>}
                <h3 className="font-display font-semibold text-lg text-ink">{title}</h3>
                {description && (
                    <p className="font-sans text-xs text-slate-500 mt-1 leading-relaxed">
                        {description}
                    </p>
                )}
                {children}
            </div>
        </div>
    );
};
