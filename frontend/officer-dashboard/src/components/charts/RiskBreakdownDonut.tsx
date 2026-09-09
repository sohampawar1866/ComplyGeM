import React from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface RiskItem {
    name: string;
    value: number;
    color: string;
}

interface RiskBreakdownDonutProps {
    data: RiskItem[];
}

export const RiskBreakdownDonut: React.FC<RiskBreakdownDonutProps> = ({ data }) => {
    const totalValue = data.reduce((acc, curr) => acc + curr.value, 0);

    return (
        <div className="w-full h-full bg-white p-6 rounded-3xl border border-hairline shadow-subtle flex flex-col justify-between">
            <div>
                <div className="flex items-center justify-between mb-1">
                    <h4 className="font-display font-bold text-lg text-ink">
                        Risk Share Breakdown
                    </h4>
                    <span className="font-mono text-xs font-semibold px-2.5 py-1 bg-teal-50 text-teal-800 border border-teal-200 rounded-full">
                        Automated AI Triaging
                    </span>
                </div>
                <p className="text-xs text-slate-500 mb-2">
                    Distribution of bidder risk profiles across low, medium, and high risk tiers
                </p>
            </div>

            <div className="w-full h-[260px] relative">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="45%"
                            innerRadius={65}
                            outerRadius={95}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} stroke="#ffffff" strokeWidth={2} />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{
                                backgroundColor: "#001428",
                                color: "#F6F4EE",
                                borderRadius: "12px",
                                fontSize: "12px",
                                border: "1px solid rgba(255,255,255,0.1)",
                            }}
                            formatter={(value: any) => [
                                `${value ?? 0}% Share`,
                                "Share",
                            ]}
                        />
                        <Legend
                            verticalAlign="bottom"
                            height={40}
                            formatter={(value: string | number | boolean) => (
                                <span className="text-xs font-semibold text-slate-700 mx-2">{String(value)}</span>
                            )}
                        />
                    </PieChart>
                </ResponsiveContainer>

                {/* Central Count Label Overlay */}
                <div className="absolute top-[38%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                    <span className="text-2xl font-black font-mono text-slate-900 block leading-none">
                        {data.reduce((acc, c) => acc + (c.value || 0), 0)}
                    </span>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-semibold mt-1 block">Total Submissions</span>
                </div>
            </div>

            <div className="mt-2 pt-3 border-t border-hairline bg-slate-50 px-4 py-3 rounded-2xl flex items-center justify-between text-xs text-slate-600">
                <span className="font-medium">
                    <strong className="text-teal-700 font-bold">Risk Assessment:</strong> {data.length > 0 ? `${Math.round(((data.find(d => d.name.toLowerCase().includes('low'))?.value || 0) / (data.reduce((acc, c) => acc + (c.value || 0), 0) || 1)) * 100)}% of submissions classified as low risk.` : 'No risk data recorded.'}
                </span>
                <span className="font-mono text-[11px] text-slate-400">Section 1 Auto-Pass</span>
            </div>
        </div>
    );
};
