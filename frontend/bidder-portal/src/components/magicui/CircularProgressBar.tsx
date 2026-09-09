import React from "react";

interface CircularProgressBarProps {
    value: number; // 0 to 100
    size?: number;
    strokeWidth?: number;
    className?: string;
    label?: string;
    riskLevel?: "Low" | "Medium" | "High" | "LOW" | "MEDIUM" | "HIGH" | string;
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

    const normalizedRisk = (riskLevel || "").toUpperCase();
    const getColor = () => {
        if (normalizedRisk === "HIGH" || clampedValue < 50) return "#DC2626";
        if (normalizedRisk === "MEDIUM" || clampedValue < 80) return "#D97706";
        return "#059669";
    };

    const strokeColor = getColor();
    const scoreFontSize = Math.max(12, Math.round(size * 0.28));
    const subFontSize = Math.max(8, Math.round(size * 0.13));

    return (
        <div className={`relative inline-flex flex-col items-center justify-center ${className}`}>
            <svg width={size} height={size} className="transform -rotate-90">
                {/* Background circle */}
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke="#E2E8F0"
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

            {/* Scaled inner score badge */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none select-none">
                <span
                    className="font-mono font-bold leading-none tracking-tight"
                    style={{ fontSize: `${scoreFontSize}px`, color: strokeColor }}
                >
                    {clampedValue}
                </span>
                {size >= 44 && (
                    <span
                        className="font-mono font-semibold leading-none tracking-tight text-slate-400 mt-0.5"
                        style={{ fontSize: `${subFontSize}px` }}
                    >
                        /100
                    </span>
                )}
            </div>

            {label && (
                <span className="mt-2 text-xs font-semibold text-slate-700">{label}</span>
            )}
        </div>
    );
};
