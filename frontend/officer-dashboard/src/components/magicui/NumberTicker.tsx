import React, { useEffect, useState } from "react";

interface NumberTickerProps {
    value: number;
    direction?: "up" | "down";
    delay?: number;
    className?: string;
    suffix?: string;
    prefix?: string;
}

export const NumberTicker: React.FC<NumberTickerProps> = ({
    value,
    className = "",
    suffix = "",
    prefix = "",
}) => {
    const [displayValue, setDisplayValue] = useState(0);

    useEffect(() => {
        let start = 0;
        const duration = 1200; // ms
        const steps = 30;
        const stepTime = duration / steps;
        const increment = (value - start) / steps;

        let currentStep = 0;
        const timer = setInterval(() => {
            currentStep++;
            if (currentStep >= steps) {
                setDisplayValue(value);
                clearInterval(timer);
            } else {
                setDisplayValue(Math.floor(start + increment * currentStep));
            }
        }, stepTime);

        return () => clearInterval(timer);
    }, [value]);

    return (
        <span className={`inline-flex items-center font-mono tabular-nums ${className}`}>
            {prefix}
            {displayValue.toLocaleString()}
            {suffix}
        </span>
    );
};
