import React from "react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    Cell,
    LabelList,
} from "recharts";

interface HistogramData {
    band: string;
    count: number;
}

interface ScoreHistogramChartProps {
    data: HistogramData[];
}

export const ScoreHistogramChart: React.FC<ScoreHistogramChartProps> = ({ data }) => {
    const colors = ["#B3261E", "#B7791F", "#D97706", "#0D9488", "#0F766E"];

    return (
        <div className="w-full h-full bg-white p-6 rounded-3xl border border-hairline shadow-subtle flex flex-col justify-between">
            <div>
                <div className="flex items-center justify-between mb-1">
                    <h4 className="font-display font-bold text-lg text-ink">
                        Bidder Score Distribution
                    </h4>
                    <span className="font-mono text-xs font-semibold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full">
                        {data.reduce((acc, c) => acc + (c.count || 0), 0)} Total Bidders
                    </span>
                </div>
                <p className="text-xs text-slate-500 mb-4">
                    Automated compliance scores across active CPCL turnaround and supply tenders
                </p>
            </div>

            <div className="w-full h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} margin={{ top: 25, right: 20, left: 0, bottom: 5 }}>
                        <XAxis dataKey="band" tick={{ fontSize: 12, fill: "#475569", fontWeight: 600 }} />
                        <YAxis tick={{ fontSize: 12, fill: "#64748b" }} allowDecimals={false} />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: "#001428",
                                color: "#F6F4EE",
                                borderRadius: "12px",
                                fontSize: "12px",
                                border: "1px solid rgba(255,255,255,0.1)",
                            }}
                            formatter={(value: any) => [
                                `${value ?? 0} Bidders`,
                                "Count",
                            ]}
                        />
                        <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                            {data.map((_, index) => (
                                <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                            ))}
                            <LabelList dataKey="count" position="top" fill="#1e293b" fontSize={13} fontWeight="bold" />
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>

            <div className="mt-4 pt-3 border-t border-hairline bg-slate-50 px-4 py-3 rounded-2xl flex items-center justify-between text-xs text-slate-600">
                <span className="font-medium">
                    <strong className="text-emerald-700 font-bold">AI Insight:</strong> {(() => {
                        const total = data.reduce((acc, c) => acc + (c.count || 0), 0)
                        const high = data.find(d => d.band === '81-100')?.count || 0
                        return total > 0 ? `${Math.round((high / total) * 100)}% of bidders (${high}/${total}) scored in the 81-100 band.` : 'Awaiting evaluated bidder submissions.'
                    })()}
                </span>
                <span className="font-mono text-[11px] text-slate-400">Updated Real-Time</span>
            </div>
        </div>
    );
};
