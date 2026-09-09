import React from "react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    Cell,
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
        <div className="w-full h-64 bg-white p-4 rounded-3xl border border-hairline shadow-subtle">
            <h4 className="font-display font-semibold text-sm text-ink mb-2">
                Top Flagged Document Types
            </h4>
            <ResponsiveContainer width="100%" height="85%">
                <BarChart
                    layout="vertical"
                    data={data}
                    margin={{ top: 5, right: 20, left: 30, bottom: 5 }}
                >
                    <XAxis type="number" tick={{ fontSize: 11, fill: "#64748b" }} />
                    <YAxis
                        dataKey="docType"
                        type="category"
                        tick={{ fontSize: 11, fill: "#1e293b" }}
                        width={90}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: "#0B1F3A",
                            color: "#F6F4EE",
                            borderRadius: "12px",
                            fontSize: "12px",
                        }}
                    />
                    <Bar dataKey="count" fill="#C8850F" radius={[0, 6, 6, 0]}>
                        {data.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={index === 0 ? "#B3261E" : "#C8850F"} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};
