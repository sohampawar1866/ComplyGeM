import React from "react";

interface CircularProgressBarProps {
    value: number; // 0 to 100
    size?: number;
    strokeWidth?: number;
    className?: string;
    label?: string;
    riskLevel?: "Low" | "Medium" | "High" | string;
}

export const CircularProgressBar: React.FC<CircularProgressBarProps> = ({
    value,
    size = 140,
    strokeWidth = 12,
    className = "",
    label,
    riskLevel,
}) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const clampedValue = Math.min(100, Math.max(0, value));
    const strokeDashoffset = circumference - (clampedValue / 100) * circumference;

    const getColor = () => {
        if (riskLevel === "High" || clampedValue < 50) return "#B3261E";
        if (riskLevel === "Medium" || clampedValue < 80) return "#B7791F";
        return "#0F766E";
    };

    const strokeColor = getColor();

    return (
        <div className={`relative inline-flex flex-col items-center justify-center ${className}`}>
            <svg width={size} height={size} className="transform -rotate-90">
                {/* Background circle */}
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke="#E4E0D5"
                    strokeWidth={strokeWidth}
                    fill="transparent"
                />
                {/* Progress arc */}
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    fill="transparent"
                    className="transition-all duration-1000 ease-out"
                />
            </svg>

            {/* Inner score badge */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-display font-bold text-2xl tracking-tight text-ink">
                    {clampedValue}
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    / 100
                </span>
            </div>

            {label && (
                <span className="mt-2 text-xs font-semibold text-slate-700">{label}</span>
            )}
        </div>
    );
};
