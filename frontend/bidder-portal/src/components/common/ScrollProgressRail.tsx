import React, { useEffect, useState } from "react";

interface PanelItem {
    id: string;
    label: string;
}

interface ScrollProgressRailProps {
    panels: PanelItem[];
    containerId?: string;
}

export const ScrollProgressRail: React.FC<ScrollProgressRailProps> = ({
    panels,
    containerId,
}) => {
    const [activeIndex, setActiveIndex] = useState(0);

    useEffect(() => {
        const getContainer = () => {
            if (containerId) {
                const el = document.getElementById(containerId);
                if (el) return el;
            }
            return document.querySelector(".snap-container") as HTMLElement | null;
        };

        const container = getContainer();

        const handleScroll = () => {
            if (!panels.length) return;

            let closestIdx = 0;
            let minDistance = Infinity;

            const containerRect = container ? container.getBoundingClientRect() : { top: 0, height: window.innerHeight };
            const targetCenter = containerRect.top + containerRect.height / 3;

            panels.forEach((panel, idx) => {
                const el = document.getElementById(panel.id);
                if (el) {
                    const rect = el.getBoundingClientRect();
                    const panelTop = rect.top;
                    const distance = Math.abs(panelTop - targetCenter);
                    if (distance < minDistance) {
                        minDistance = distance;
                        closestIdx = idx;
                    }
                }
            });

            setActiveIndex(closestIdx);
        };

        const targetEl = container || window;
        targetEl.addEventListener("scroll", handleScroll, { passive: true });
        handleScroll();

        return () => {
            targetEl.removeEventListener("scroll", handleScroll);
        };
    }, [panels, containerId]);

    const scrollToPanel = (id: string) => {
        const el = document.getElementById(id);
        if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    };

    return (
        <div className="fixed right-6 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-3.5 items-center bg-navy/90 backdrop-blur-xl p-3 rounded-full border border-amber-accent/40 shadow-elevated transition-all duration-300">
            {panels.map((panel, idx) => {
                const isActive = activeIndex === idx;
                return (
                    <button
                        key={panel.id}
                        onClick={() => scrollToPanel(panel.id)}
                        className="group relative flex items-center justify-center p-1.5 focus:outline-none cursor-pointer"
                        aria-label={`Jump to ${panel.label}`}
                    >
                        <span
                            className={`block rounded-full transition-all duration-300 ${
                                isActive
                                    ? "w-4 h-4 bg-amber-accent ring-4 ring-amber-accent/40 shadow-[0_0_12px_rgba(200,133,15,0.6)] scale-110"
                                    : "w-2.5 h-2.5 bg-white/40 group-hover:bg-white/90 group-hover:scale-125"
                            }`}
                        />
                        <span className="absolute right-12 px-3.5 py-1.5 bg-navy-deep text-paper text-xs rounded-xl shadow-2xl opacity-0 group-hover:opacity-100 transition-all duration-200 whitespace-nowrap pointer-events-none border border-amber-accent/30 font-medium tracking-wide font-sans translate-x-2 group-hover:translate-x-0">
                            {panel.label}
                        </span>
                    </button>
                );
            })}
        </div>
    );
};
