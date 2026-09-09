import React from "react";
import { ShieldCheck, Database, FileCheck, CheckCircle2, Lock, Landmark } from "lucide-react";

export const OrbitingCircles: React.FC = () => {
    const outerNodes = [
        { name: "GSTN", label: "GST Portal", icon: <FileCheck className="w-5 h-5 text-amber-accent" /> },
        { name: "PAN", label: "Income Tax", icon: <ShieldCheck className="w-5 h-5 text-amber-accent" /> },
        { name: "Udyam", label: "MSME Udyam", icon: <CheckCircle2 className="w-5 h-5 text-amber-accent" /> },
    ];

    const innerNodes = [
        { name: "EPFO", label: "PF Authority", icon: <Database className="w-4 h-4 text-teal-300" /> },
        { name: "ESIC", label: "ESI Portal", icon: <Lock className="w-4 h-4 text-teal-300" /> },
        { name: "DigiLocker", label: "Gov Vault", icon: <Landmark className="w-4 h-4 text-teal-300" /> },
    ];

    return (
        <div className="relative flex min-h-[480px] max-h-[560px] h-auto lg:h-[520px] w-full max-w-5xl mx-auto flex-col items-center justify-between overflow-hidden rounded-3xl bg-navy-deep p-4 sm:p-8 shadow-elevated border border-amber-accent/30 text-paper">
            {/* Header Content */}
            <div className="relative z-20 text-center space-y-2 pointer-events-none mb-2 mt-2">
                <span className="font-mono text-xs uppercase tracking-widest text-amber-accent font-semibold px-4 py-1.5 bg-navy/90 rounded-full border border-amber-accent/40 shadow-sm">
                    Sovereign Registry Integrations
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight pt-1">
                    Integrated Government Data Sources
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 max-w-lg mx-auto font-sans leading-relaxed">
                    Automated API cross-validation against official national registries for GSTN, PAN, MSME Udyam, EPFO, ESIC, and DigiLocker.
                </p>
            </div>

            {/* Orbiting Ring Stage */}
            <div className="relative flex-1 w-full flex items-center justify-center min-h-[300px] sm:min-h-[340px] scale-[0.75] xs:scale-[0.85] sm:scale-100 origin-center">
                {/* Background Dash Pulses (Inward data flow representation) */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-40">
                    <defs>
                        <radialGradient id="pulse-grad" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor="#C8850F" stopOpacity="0.8" />
                            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
                        </radialGradient>
                    </defs>
                    <circle cx="50%" cy="50%" r="180" fill="none" stroke="url(#pulse-grad)" strokeWidth="1" strokeDasharray="4 8" className="animate-pulse-dash" />
                    <circle cx="50%" cy="50%" r="120" fill="none" stroke="url(#pulse-grad)" strokeWidth="1" strokeDasharray="4 8" className="animate-pulse-dash" style={{ animationDirection: "reverse" }} />
                    
                    {/* Radial lines */}
                    {[0, 60, 120, 180, 240, 300].map((angle) => (
                        <line
                            key={angle}
                            x1="50%"
                            y1="50%"
                            x2={`${50 + Math.cos(angle * Math.PI / 180) * 30}%`}
                            y2={`${50 + Math.sin(angle * Math.PI / 180) * 50}%`}
                            stroke="url(#pulse-grad)"
                            strokeWidth="1.5"
                            strokeDasharray="6 6"
                            className="animate-pulse-dash"
                        />
                    ))}
                </svg>

                {/* Central Hub */}
                <div className="z-10 flex flex-col items-center justify-center h-32 w-32 rounded-full bg-navy border-[3px] border-amber-accent text-amber-accent font-display font-bold shadow-[0_0_50px_rgba(200,133,15,0.6)] ring-[12px] ring-amber-accent/10 relative">
                    <div className="absolute inset-0 rounded-full bg-amber-accent/20 animate-ping opacity-50" style={{ animationDuration: '3s' }} />
                    <ShieldCheck className="w-10 h-10 text-amber-accent mb-1 animate-pulse" />
                    <span className="text-sm font-extrabold tracking-wide text-white">ComplyGeM</span>
                    <span className="text-[10px] font-mono text-amber-accent font-semibold uppercase">Core API</span>
                </div>

                {/* Outer Orbit Ring */}
                <div
                    className="absolute h-[360px] w-[360px] rounded-full border border-dashed border-amber-accent/40 animate-spin"
                    style={{ animationDuration: "35s" }}
                >
                    {outerNodes.map((node, i) => {
                        const angle = (i * 360) / outerNodes.length;
                        const radius = 180;
                        const x = Math.cos((angle * Math.PI) / 180) * radius;
                        const y = Math.sin((angle * Math.PI) / 180) * radius;
                        return (
                            <div
                                key={node.name}
                                className="absolute top-1/2 left-1/2 flex items-center justify-center animate-spin-reverse"
                                style={{
                                    transform: `translate(-50%, -50%) translate(${x}px, ${y}px)`,
                                    animationDuration: "35s"
                                }}
                            >
                                <div className="flex flex-col items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-navy/95 border border-amber-accent text-paper font-mono shadow-xl backdrop-blur-md hover:scale-110 transition-transform cursor-pointer">
                                    {node.icon}
                                    <span className="text-white font-bold text-xs">{node.name}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Inner Orbit Ring */}
                <div
                    className="absolute h-[240px] w-[240px] rounded-full border border-teal-500/30 animate-[spin_22s_linear_infinite_reverse]"
                >
                    {innerNodes.map((node, i) => {
                        const angle = (i * 360) / innerNodes.length;
                        const radius = 120;
                        const x = Math.cos((angle * Math.PI) / 180) * radius;
                        const y = Math.sin((angle * Math.PI) / 180) * radius;
                        return (
                            <div
                                key={node.name}
                                className="absolute top-1/2 left-1/2 flex items-center justify-center animate-[spin_22s_linear_infinite]"
                                style={{
                                    transform: `translate(-50%, -50%) translate(${x}px, ${y}px)`,
                                }}
                            >
                                <div className="flex flex-col items-center gap-1 px-3 py-2 rounded-xl bg-navy-light/95 border border-teal-400/80 text-teal-300 font-mono shadow-lg backdrop-blur-md hover:scale-110 transition-transform cursor-pointer">
                                    {node.icon}
                                    <span className="text-teal-100 font-bold text-[11px]">{node.name}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Footer badge */}
            <div className="relative z-20 text-xs font-mono text-slate-400 tracking-wider mt-4 px-6 py-2 bg-black/20 rounded-full border border-white/5">
                100% Real-Time API Verification &bull; IT Act 2000 &amp; GFR 2017 Compliant
            </div>
        </div>
    );
};
