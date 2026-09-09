import React from "react";
import { FileText, Cpu, ShieldCheck, Database, Award, CheckCircle } from "lucide-react";

export const AnimatedBeam: React.FC = () => {
    const steps = [
        { label: "Document Upload", desc: "PDF/Scan Upload", stage: "Stage 01", icon: <FileText className="w-5 h-5" /> },
        { label: "OCR Engine", desc: "Layout & Text Parsing", stage: "Stage 02", icon: <Cpu className="w-5 h-5" /> },
        { label: "AI Cross-Check", desc: "LLM Discrepancy Matrix", stage: "Stage 03", icon: <ShieldCheck className="w-5 h-5" /> },
        { label: "Gov Records", desc: "GSTN/PAN Live Lookup", stage: "Stage 04", icon: <Database className="w-5 h-5" /> },
        { label: "Compliance Score", desc: "3-Section Scorecard", stage: "Stage 05", icon: <Award className="w-5 h-5" /> },
    ];

    return (
        <div className="w-full max-w-6xl mx-auto p-8 sm:p-12 rounded-3xl bg-navy-deep text-paper border border-amber-accent/30 shadow-elevated relative overflow-hidden">
            {/* Subtle ambient glows */}
            <div className="absolute -top-24 -right-24 w-80 h-80 bg-amber-accent/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="text-center mb-12 space-y-3 relative z-10">
                <span className="font-mono text-xs uppercase tracking-widest text-amber-accent font-semibold px-4 py-1.5 bg-navy/90 rounded-full border border-amber-accent/30 shadow-sm">
                    Automated Processing Pipeline
                </span>
                <h3 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
                    End-to-End Verification Pipeline
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 max-w-lg mx-auto font-sans leading-relaxed">
                    How ComplyGeM transforms raw contractor PDF submissions into deterministic compliance scorecards in under 45 seconds.
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-6 relative z-10">
                {steps.map((step, idx) => (
                    <div
                        key={step.label}
                        className="relative flex flex-col items-center text-center group bg-navy/80 p-5 rounded-3xl border border-white/15 hover:border-amber-accent/70 transition-all duration-300 shadow-card hover:scale-105"
                    >
                        <span className="text-[10px] font-mono text-amber-accent uppercase font-semibold mb-2">
                            {step.stage}
                        </span>

                        <div className="w-16 h-16 rounded-2xl bg-navy border-2 border-amber-accent/60 flex items-center justify-center text-amber-accent group-hover:scale-110 group-hover:bg-amber-accent group-hover:text-navy transition-all duration-300 shadow-[0_0_15px_rgba(200,133,15,0.3)]">
                            {step.icon}
                        </div>

                        <span className="mt-4 font-display text-sm font-bold text-white group-hover:text-amber-accent transition-colors">
                            {step.label}
                        </span>
                        <span className="mt-1 font-mono text-[11px] text-slate-400">
                            {step.desc}
                        </span>

                        <div className="mt-3 inline-flex items-center gap-1 text-[10px] font-mono font-semibold text-emerald-400 bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                            <CheckCircle className="w-3 h-3 text-emerald-400" />
                            <span>Active</span>
                        </div>

                        {idx < steps.length - 1 && (
                            <div className="hidden md:block absolute top-14 left-[calc(100%-12px)] w-6 h-[2px] bg-gradient-to-r from-amber-accent to-amber-accent/20 z-20" />
                        )}
                    </div>
                ))}
            </div>

            <div className="mt-10 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between text-xs font-mono text-slate-400 px-2">
                <span>&bull; Real-time OCR layout analysis</span>
                <span>&bull; LLM cross-discrepancy matrix</span>
                <span>&bull; Zero manual data entry required</span>
            </div>
        </div>
    );
};
