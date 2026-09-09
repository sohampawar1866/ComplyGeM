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
        <div className="fixed right-5 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-1.5 items-center bg-white/90 backdrop-blur-xl py-3.5 px-1 rounded-full border border-slate-200/90 shadow-subtle transition-all duration-300 w-[22px]">
            {panels.map((panel, idx) => {
                const isActive = activeIndex === idx;
                return (
                    <button
                        key={panel.id}
                        onClick={() => scrollToPanel(panel.id)}
                        className="group relative flex items-center justify-center py-1 focus:outline-none cursor-pointer"
                        aria-label={`Jump to ${panel.label}`}
                    >
                        <span
                            className={`block rounded-full transition-all duration-300 ease-out ${
                                isActive
                                    ? "w-1.5 h-7 bg-amber-accent shadow-[0_0_8px_rgba(200,133,15,0.6)] ring-2 ring-amber-accent/30"
                                    : "w-1 h-3 bg-slate-300 group-hover:bg-slate-500 group-hover:h-4"
                            }`}
                        />
                        <span className="absolute right-7 px-2.5 py-1 bg-slate-900/95 text-white text-[11px] rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-200 whitespace-nowrap pointer-events-none border border-slate-700 font-medium tracking-wide font-sans translate-x-1 group-hover:translate-x-0 z-50">
                            {panel.label}
                        </span>
                    </button>
                );
            })}
        </div>
    );
};
