import React from "react";
import { ShieldCheck, Database, FileCheck, CheckCircle2, Lock, Landmark } from "lucide-react";

export const OrbitingCircles: React.FC = () => {
    const outerNodes = [
        { name: "GSTN", label: "GST Portal", icon: <FileCheck className="w-3.5 h-3.5 text-amber-accent" /> },
        { name: "PAN", label: "Income Tax", icon: <ShieldCheck className="w-3.5 h-3.5 text-amber-accent" /> },
        { name: "Udyam", label: "MSME Udyam", icon: <CheckCircle2 className="w-3.5 h-3.5 text-amber-accent" /> },
    ];

    const innerNodes = [
        { name: "EPFO", label: "PF Authority", icon: <Database className="w-3.5 h-3.5 text-teal-300" /> },
        { name: "ESIC", label: "ESI Portal", icon: <Lock className="w-3.5 h-3.5 text-teal-300" /> },
        { name: "DigiLocker", label: "Gov Vault", icon: <Landmark className="w-3.5 h-3.5 text-teal-300" /> },
    ];

    return (
        <div className="relative flex h-[500px] w-full max-w-5xl mx-auto flex-col items-center justify-between overflow-hidden rounded-3xl bg-navy-deep p-8 shadow-elevated border border-amber-accent/30 text-paper">
            {/* Header Content with High Z-Index & Distinct Spacing */}
            <div className="relative z-20 text-center space-y-2 pointer-events-none mb-2">
                <span className="font-mono text-xs uppercase tracking-widest text-amber-accent font-semibold px-3.5 py-1 bg-navy/90 rounded-full border border-amber-accent/40 shadow-sm">
                    Sovereign Registry Integrations
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight pt-1">
                    Integrated Government Data Sources
                </h3>
                <p className="text-xs text-slate-300 max-w-md mx-auto font-sans leading-relaxed">
                    Automated API cross-validation against official national registries for GSTN, PAN, MSME Udyam, EPFO, ESIC, and DigiLocker.
                </p>
            </div>

            {/* Orbiting Ring Stage */}
            <div className="relative flex-1 w-full flex items-center justify-center min-h-[280px]">
                {/* Central Hub */}
                <div className="z-10 flex flex-col items-center justify-center h-22 w-22 rounded-full bg-navy border-2 border-amber-accent text-amber-accent font-display font-bold text-xs shadow-[0_0_30px_rgba(200,133,15,0.4)] ring-8 ring-amber-accent/15 group hover:scale-105 transition-transform duration-300">
                    <ShieldCheck className="w-7 h-7 text-amber-accent mb-0.5 animate-pulse" />
                    <span className="text-[11px] font-extrabold tracking-wide text-white">ComplyGeM</span>
                    <span className="text-[9px] font-mono text-amber-accent font-medium">Core API</span>
                </div>

                {/* Outer Orbit Ring */}
                <div
                    className="absolute h-80 w-80 rounded-full border border-dashed border-amber-accent/35 animate-spin"
                    style={{ animationDuration: "35s" }}
                >
                    {outerNodes.map((node, i) => {
                        const angle = (i * 360) / outerNodes.length;
                        const radius = 160;
                        const x = Math.cos((angle * Math.PI) / 180) * radius;
                        const y = Math.sin((angle * Math.PI) / 180) * radius;
                        return (
                            <div
                                key={node.name}
                                className="absolute top-1/2 left-1/2 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-navy/95 border border-amber-accent text-paper font-mono font-semibold text-xs shadow-lg backdrop-blur-md hover:scale-110 transition-transform cursor-pointer"
                                style={{
                                    transform: `translate(-50%, -50%) translate(${x}px, ${y}px)`,
                                }}
                            >
                                {node.icon}
                                <span className="text-white font-bold text-[11px]">{node.name}</span>
                            </div>
                        );
                    })}
                </div>

                {/* Inner Orbit Ring */}
                <div
                    className="absolute h-52 w-52 rounded-full border border-teal-500/30 animate-spin"
                    style={{ animationDuration: "22s", animationDirection: "reverse" }}
                >
                    {innerNodes.map((node, i) => {
                        const angle = (i * 360) / innerNodes.length;
                        const radius = 104;
                        const x = Math.cos((angle * Math.PI) / 180) * radius;
                        const y = Math.sin((angle * Math.PI) / 180) * radius;
                        return (
                            <div
                                key={node.name}
                                className="absolute top-1/2 left-1/2 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-navy-light/95 border border-teal-400 text-teal-300 font-mono font-semibold text-[11px] shadow-md backdrop-blur-md hover:scale-110 transition-transform cursor-pointer"
                                style={{
                                    transform: `translate(-50%, -50%) translate(${x}px, ${y}px)`,
                                }}
                            >
                                {node.icon}
                                <span className="text-teal-200 font-bold">{node.name}</span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Footer badge */}
            <div className="relative z-20 text-[11px] font-mono text-slate-400 tracking-wider">
                100% Real-Time API Verification &bull; IT Act 2000 &amp; GFR 2017 Compliant
            </div>
        </div>
    );
};
