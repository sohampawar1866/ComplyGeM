import React, { useEffect, useState, useRef } from "react";
import { FileText, Cpu, ShieldCheck, Database, Award, CheckCircle, ScanLine, BrainCircuit, Wand2 } from "lucide-react";

export const AnimatedBeam: React.FC = () => {
    const [isVisible, setIsVisible] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                }
            },
            { threshold: 0.2 }
        );
        if (containerRef.current) {
            observer.observe(containerRef.current);
        }
        return () => observer.disconnect();
    }, []);

    const steps = [
        { label: "Document Ingestion", desc: "Digital Dossier Ingestion", stage: "Stage 01", icon: <FileText className="w-5 h-5 sm:w-6 sm:h-6" /> },
        { label: "Statutory Digitization", desc: "Automated Certificate Parsing", stage: "Stage 02", icon: <Cpu className="w-5 h-5 sm:w-6 sm:h-6" /> },
        { label: "Compliance Validation", desc: "Statutory Integrity Matrix", stage: "Stage 03", icon: <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6" /> },
        { label: "Registry Verification", desc: "GSTN/PAN/Udyam Live Lookup", stage: "Stage 04", icon: <Database className="w-5 h-5 sm:w-6 sm:h-6" /> },
        { label: "Eligibility Score", desc: "Statutory Compliance Scorecard", stage: "Stage 05", icon: <Award className="w-5 h-5 sm:w-6 sm:h-6" /> },
    ];

    return (
        <div ref={containerRef} className="w-full max-w-6xl mx-auto p-6 sm:p-8 lg:p-10 rounded-3xl bg-navy-deep text-paper border border-amber-accent/30 shadow-elevated relative overflow-hidden">
            {/* Subtle ambient glows */}
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-amber-accent/15 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-teal-500/10 rounded-full blur-[100px] pointer-events-none" />

            <div className="text-center mb-8 sm:mb-10 space-y-2 relative z-10">
                <span className="font-mono text-xs uppercase tracking-widest text-amber-accent font-semibold px-4 py-1.5 bg-navy/90 rounded-full border border-amber-accent/30 shadow-sm">
                    Automated Statutory Pipeline
                </span>
                <h3 className="font-display text-2xl sm:text-4xl font-bold text-white tracking-tight">
                    End-to-End Statutory Verification
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 max-w-lg mx-auto font-sans leading-relaxed">
                    How ComplyGeM transforms vendor document submissions into deterministic compliance scorecards in under 45 seconds.
                </p>
            </div>

            <div className="relative z-10 w-full mb-8">
                {/* Connecting Animated Beam SVG Background */}
                <div className="hidden md:block absolute top-[4.5rem] left-[10%] right-[10%] h-1 z-0">
                    <svg className="w-full h-full overflow-visible" preserveAspectRatio="none">
                        <line x1="0" y1="0" x2="100%" y2="0" stroke="rgba(200, 133, 15, 0.2)" strokeWidth="3" />
                        <line
                            x1="0"
                            y1="0"
                            x2="100%"
                            y2="0"
                            stroke="url(#beam-gradient)"
                            strokeWidth="3"
                            strokeDasharray="40 1000"
                            className="animate-pulse-dash"
                        />
                        <defs>
                            <linearGradient id="beam-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stopColor="transparent" />
                                <stop offset="50%" stopColor="#C8850F" />
                                <stop offset="100%" stopColor="transparent" />
                            </linearGradient>
                        </defs>
                    </svg>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-5 gap-6 sm:gap-4 relative z-10">
                    {steps.map((step, idx) => (
                        <div
                            key={step.label}
                            className={`relative flex flex-col items-center text-center group bg-navy/80 p-6 rounded-3xl border border-white/10 hover:border-amber-accent/70 hover:shadow-[0_0_25px_rgba(200,133,15,0.2)] transition-all duration-300 shadow-card hover:-translate-y-2 transform ${
                                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
                            }`}
                            style={{ transitionDelay: `${idx * 150}ms` }}
                        >
                            <span className="text-[10px] font-mono text-amber-accent uppercase font-semibold mb-3 tracking-widest">
                                {step.stage}
                            </span>

                            <div className="w-20 h-20 rounded-2xl bg-navy border-2 border-amber-accent/40 flex items-center justify-center text-amber-accent group-hover:scale-110 group-hover:bg-amber-accent group-hover:text-navy group-hover:border-transparent transition-all duration-300 shadow-[0_0_15px_rgba(200,133,15,0.1)] relative z-10">
                                {step.icon}
                            </div>

                            <span className="mt-5 font-display text-base font-bold text-white group-hover:text-amber-accent transition-colors">
                                {step.label}
                            </span>
                            <span className="mt-1.5 font-mono text-xs text-slate-400">
                                {step.desc}
                            </span>

                            <div className="mt-4 inline-flex items-center gap-1.5 text-[10px] font-mono font-semibold text-emerald-400 bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-500/30">
                                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                                <span>Active</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Prominent Bottom Features Row */}
            <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                <div className="flex flex-col items-center gap-1.5">
                    <div className="p-2 bg-white/5 rounded-full text-slate-300"><ScanLine className="w-4 h-4 sm:w-5 sm:h-5" /></div>
                    <span className="text-xs sm:text-sm font-semibold text-white">Statutory Document Ingestion</span>
                    <p className="text-[11px] text-slate-400 font-mono">High-fidelity certificate parsing</p>
                </div>
                <div className="flex flex-col items-center gap-1.5">
                    <div className="p-2 bg-white/5 rounded-full text-slate-300"><BrainCircuit className="w-4 h-4 sm:w-5 sm:h-5" /></div>
                    <span className="text-xs sm:text-sm font-semibold text-white">Statutory Integrity Matrix</span>
                    <p className="text-[11px] text-slate-400 font-mono">Cross-registry field validation</p>
                </div>
                <div className="flex flex-col items-center gap-1.5">
                    <div className="p-2 bg-white/5 rounded-full text-slate-300"><Wand2 className="w-4 h-4 sm:w-5 sm:h-5" /></div>
                    <span className="text-xs sm:text-sm font-semibold text-white">Zero Manual Rekeying</span>
                    <p className="text-[11px] text-slate-400 font-mono">End-to-end verification</p>
                </div>
            </div>
        </div>
    );
};
