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

interface FlaggedDocItem {
    docType: string;
    count: number;
}

interface FlaggedDocBarChartProps {
    data: FlaggedDocItem[];
}

export const FlaggedDocBarChart: React.FC<FlaggedDocBarChartProps> = ({ data }) => {
    return (
        <div className="w-full h-full bg-white p-6 rounded-3xl border border-hairline shadow-subtle flex flex-col justify-between">
            <div>
                <div className="flex items-center justify-between mb-1">
                    <h4 className="font-display font-bold text-lg text-ink">
                        Top Flagged Document Types
                    </h4>
                    <span className="font-mono text-xs font-semibold px-2.5 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-full">
                        OCR Discrepancy Frequencies
                    </span>
                </div>
                <p className="text-xs text-slate-500 mb-4">
                    Most common missing or mismatched statutory documents across flagged bid submissions
                </p>
            </div>

            <div className="w-full h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        layout="vertical"
                        data={data}
                        margin={{ top: 10, right: 35, left: 20, bottom: 5 }}
                    >
                        <XAxis type="number" tick={{ fontSize: 12, fill: "#64748b" }} />
                        <YAxis
                            dataKey="docType"
                            type="category"
                            tick={{ fontSize: 12, fill: "#1e293b", fontWeight: 600 }}
                            width={120}
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: "#001428",
                                color: "#F6F4EE",
                                borderRadius: "12px",
                                fontSize: "12px",
                                border: "1px solid rgba(255,255,255,0.1)",
                            }}
                            formatter={(value: any) => [
                                `${value ?? 0} Flagged Instances`,
                                "Count",
                            ]}
                        />
                        <Bar dataKey="count" radius={[0, 8, 8, 0]}>
                            {data.map((_, index) => (
                                <Cell
                                    key={`cell-${index}`}
                                    fill={index === 0 ? "#B3261E" : index === 1 ? "#B7791F" : "#0D9488"}
                                />
                            ))}
                            <LabelList dataKey="count" position="right" fill="#1e293b" fontSize={13} fontWeight="bold" />
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {data.length > 0 ? (
                <div className="mt-4 pt-3 border-t border-hairline bg-slate-50 px-4 py-3 rounded-2xl flex items-center justify-between text-xs text-slate-600">
                    <span className="font-medium">
                        <strong className="text-amber-800 font-bold">Primary Compliance Flag:</strong> {data[0].docType} ({data[0].count} manual review cases)
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">Rule 144(xi) Audit</span>
                </div>
            ) : null}
        </div>
    );
};
